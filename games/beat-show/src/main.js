import {imageURL} from '../../shared/files.js';
import {songs,looks,keys,clock,points,FINALE} from './collection.mjs';
import {chart,Session} from './engine.mjs';
import {openSave,cleared,completed,canPlay,showOrder,settle} from './save.mjs';
import {home,closet,album,result,lanes,lessonWords,icon,popMarkup} from './ui.js';
import {studioSound} from './sound.js';
import {highway} from './highway.js';
import {stage} from './scene.js'; import {frame} from './performer.js';

const $=id=>document.getElementById(id);
const {body}=document;
const program=JSON.parse($('program').textContent);
const screen=$('screen'),popup=$('popup'),area=$('frame'),loader=$('loader');
const save=openSave(),state=save.data,cfg=state.options,audio=studioSound(cfg);
const song=()=>songs[state.track],spec=()=>program.songs[state.track];
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const shortMotion=()=>cfg.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
let board,view='loading',dialog='',focusBefore,locked=true,selected=0,stageRequest=0;
let perf=null,training=null,deck=null,previews=0,timer,calibration,latest=null;
let drag=0,lostGL=false,openingLight=cfg.light;
let lastRender=performance.now();
const contacts=new Map();
const errorMessage='演出资源加载不完整，请刷新后重试。';

function notice(message,ms=2200){
  clearTimeout(timer);$('toast').textContent=message;
  if(message)timer=setTimeout(()=>$('toast').textContent='',ms);
}
function persist(){
  if(!save.write())notice('当前浏览器无法保存进度，本次可继续游玩。',4800);
}
function loading(n,title){
  $('percent').textContent=Math.round(n*100)+'%';$('loadTitle').textContent=title;
  $('loadBar').style.transform='scaleX('+n+')';
}
let curtainId=0;
function curtain(label){
  curtainId++;
  locked=true;loader.hidden=false;loader.classList.remove('out');screen.inert=true;
  loading(.02,label);notice('');
}
async function reveal(){
  const id=curtainId;
  loading(1,'准备就绪');await frame();
  if(id!==curtainId)return;
  loader.classList.add('out');locked=false;screen.inert=false;
  body.dataset.ready='true';
  setTimeout(()=>{if(curtainId===id)loader.hidden=true;},360);
}
function updateMotion(){
  body.dataset.motion=shortMotion()?'reduced':'full';
  if(board)board.reduced=shortMotion();
}
const text=(el,word)=>{if(el&&el.textContent!==String(word))el.textContent=word;};
const action=h=>screen.querySelector('[data-do="'+h+'"]');
function previewUI(active){
  const el=action('preview');
  if(!el)return;
  el.setAttribute('aria-label',(active?'停止试听':'试听')+song().name);
  el.setAttribute('aria-pressed',String(active));
  el.querySelector('.listen').innerHTML=icon(active?'Pause':'Play');
}
function stopPreview(){previews++;audio.endPreview();previewUI(false);}
async function preview(){
  if(audio.previewing){stopPreview();return;}
  const own=++previews,current=song();
  if(cfg.mute){cfg.mute=false;audio.setVolume();persist();updateSound();}
  if(cfg.music===0){notice('音乐音量为零，请在设置中调整。');return;}
  const buffer=await audio.load(current);
  if(own!==previews||view!=='home'||dialog)return;
  audio.hear(buffer,60/current.bpm*20,()=>previewUI(false));
  previewUI(true);
}
function updateSound(){
  const btn=action('mute');if(!btn)return;
  btn.innerHTML=icon(cfg.mute?'SpeakerSlash':'SpeakerHigh');
  btn.title=cfg.mute?'打开声音':'静音';btn.setAttribute('aria-label',btn.title);
}
function theme(s){
  document.documentElement.style.setProperty('--pink',s.pink);
  document.documentElement.style.setProperty('--mint',s.mint);
  board.theme(s);
}
function clearInputs(){
  contacts.clear();
  for(let i=0;i<4;i++)deck?.input(i,false);
  perf?.session?.releaseInputs();
}
function endPerformance(){
  clearInputs();deck?.destroy();deck=null;perf=null;training=null;
  audio.end();board.frozen=false;delete body.dataset.paused;
}
function mount(next,html,pose=next){
  screen.classList.toggle('refresh',view===next);
  view=next;body.dataset.screen=next;
  screen.innerHTML=html;
  board.changeMode(pose);
  board.turn(0);drag=0;
}
async function dress(id){
  const own=++stageRequest;
  if(board.look!==id){
    await frame();if(own!==stageRequest)return;
    await board.tryOn(id,()=>own===stageRequest);
  }
}
function showHome(){
  stopPreview();endPerformance();closeDialog();
  latest=null;theme(song());
  mount('home',home(state,song(),spec()));
  return dress(state.outfit[state.track]);
}
async function selectSong(id){
  if(!canPlay(state,songs[id])){notice('通过前六首，再来参加特别返场。');return;}
  state.track=id;persist();await showHome();
}
function step(dir){
  const n=completed(state)===FINALE?songs.length:FINALE;
  return selectSong((state.track+n+dir)%n);
}
function library(){
  stopPreview();endPerformance();theme(song());
  mount('album',album(state,program.songs),'home');
  action('track:'+state.track)?.scrollIntoView({block:'nearest'});
  return dress(state.outfit[state.track]);
}
async function dressing(id=state.outfit[state.track],preserve=false){
  stopPreview();endPerformance();
  const top=screen.querySelector('.closet-grid')?.scrollTop||0;
  selected=id;theme(songs[looks[id].track]);
  mount('closet',closet(state,id,program.items));
  const scroller=screen.querySelector('.closet-grid');
  if(preserve)scroller.scrollTop=top;
  else action('look:'+id).scrollIntoView({block:'nearest'});
  await dress(id);
}
function modal(id,info){
  cancelCalibration();
  dialog=id;
  if(!popup.open)focusBefore=document.activeElement;
  popup.innerHTML=popMarkup(id,state,info);
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;popup.dataset.view=id;
  const focus=popup.querySelector('[data-do="'+(id==='paused'?'continue':id==='trained'?'start':id==='calibrate'?'pulse':'close')+'"]');
  focus?.focus({preventScroll:true});
}
function closeDialog(){
  if(!popup.open)return;
  cancelCalibration();
  dialog='';popup.close();popup.innerHTML='';delete popup.dataset.view;
  if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
  focusBefore=null;
}
function dismiss(){
  if(dialog==='paused')return resume();
  if(dialog==='trained'){closeDialog();return showHome();}
  if(dialog==='restart'||dialog==='quit'){modal('paused',song());return;}
  if(dialog==='calibrate'||dialog==='help'){modal('settings');return;}
  closeDialog();
  if(cfg.light!==openingLight)location.reload();
}
function cancelCalibration(){
  if(calibration){clearInterval(calibration.interval);calibration=null;}
}
async function calibrate(){
  if(cfg.mute||!cfg.sounds){
    cfg.mute=false;cfg.sounds=cfg.sounds||56;audio.setVolume();persist();updateSound();
  }
  modal('calibrate');
  await audio.arm();
  if(dialog!=='calibrate')return;
  const cal=calibration={taps:[],next:audio.now+.22,start:audio.now+.22,index:0,last:-1};
  const button=popup.querySelector('.pulse-pad');
  cal.interval=setInterval(()=>{
    if(cal.done||cal.next>audio.now+.048)return;
    const d=Math.max(0,cal.next-audio.now);
    audio.beep(846,.122,.184,d);
    const tick=cal.index++;
    setTimeout(()=>{
      if(calibration!==cal||cal.done)return;
      button.classList.add('lit');
      setTimeout(()=>button.classList.remove('lit'),97);
      if(tick<2)text($('pulseValue'),'准备');
      else text($('pulseValue'),cal.taps.length+' / 8');
    },d*1000);
    cal.next+=.62;
  },17);
}
function tapCalibration(){
  const c=calibration;
  if(!c||c.done)return;
  const phase=(audio.now-c.start)/.62,k=Math.round(phase);
  if(k<2||k===c.last)return;
  c.last=k;
  c.taps.push((phase-k)*620);
  text($('pulseValue'),c.taps.length+' / 8');
  if(c.taps.length===8){
    clearInterval(c.interval);c.done=true;
    const v=c.taps.sort((a,b)=>a-b);
    const soundDelay=Math.min(.24,(audio.context.baseLatency||0)+(audio.context.outputLatency||0));
    c.value=clamp(Math.round(((v[3]+v[4])*.5-soundDelay*1000)/5)*5,-260,260);
    text($('feedback'),'建议判定偏移 '+(c.value>0?'+':'')+c.value+' 毫秒');
    popup.querySelector('[data-do="apply"]').disabled=false;
  }
}
function flatStage(){
  $('stage').hidden=true;const wrap=$('fallback');wrap.hidden=false;
  const photo=new Image(),pic=new Image();
  photo.alt=pic.alt='';photo.className='plate';pic.className='doll';wrap.replaceChildren(photo,pic);
  let look=-1;
  function resize(){
    const r=area.getBoundingClientRect(),cx=r.left+r.width/2;
    const h=Math.min(r.height,r.width*1.11);
    photo.style.left=cx+'px';photo.style.top=(r.top+(r.height-h)/2)+'px';
    photo.style.width=h*1.5+'px';photo.style.height=h+'px';
    pic.style.left=cx+'px';pic.style.height=(h*.697)+'px';
    pic.style.top=(r.top+r.height/2-.384*h)+'px';
  }
  const show=id=>{look=id;pic.src=imageURL('cast/'+id+'.webp');body.dataset.look=id;};
  const theme=s=>{
    photo.src=imageURL('cast/'+s.id+'.webp');wrap.style.backgroundImage='url("'+photo.src+'")';resize();
  };
  new ResizeObserver(resize).observe(area);window.addEventListener('resize',resize);
  theme(song());show(state.outfit[state.track]);
  body.dataset.light='true';
  return {get look(){return look;},changeMode:resize,theme,resize,turn(){},greet(){},update(){},hit(){},
    tryOn:show,flash:show,async preload(ids,start,onLoad){
      await Promise.all(ids.map(async id=>{const img=new Image();img.src=imageURL('cast/'+id+'.webp');await img.decode();}));
      show(start);onLoad?.(1,looks[start].name);
    }};
}
function recoverContext(event){
  event.preventDefault();lostGL=true;
  if(!board)return;
  if(perf&&!training&&!perf.paused)pause();
  const active=board.look;
  board=flatStage();board.tryOn(active);board.theme(song());
  notice('已切换到轻量舞台，节拍和换装照常进行。');
}
async function boot(){
  updateMotion();curtain('乐队准备中');
  $('stage').addEventListener('webglcontextlost',recoverContext);
  if(!cfg.light){
    // Paint the loading artwork before constructing the WebGL scene.
    await frame();await frame();
    try{
      board=await stage($('stage'),area,song(),state.outfit[state.track],program.sizes,loading);
    }catch(e){lostGL=true;console.warn('3D stage unavailable:',e.message);}
  }
  if(cfg.light||lostGL)board=flatStage();
  updateMotion();
  await showHome();
  requestAnimationFrame(tick);
  await reveal();
  if(!save.available)notice('当前浏览器无法保存进度。',4200);
  else if(lostGL)notice('此设备已使用轻量舞台，仍可正常打拍和换装。',5200);
}

function updateHUD(){
  const {session,cells}=perf;
  const value=training?training.step+' / 4':points(session.score);
  text(cells.score,value);text(cells.combo,session.combo);
  text(cells.swaps,session.swaps.length+' / '+(training?1:song().changes.length));
}
function judge(event){
  if(!perf)return;
  const {n,grade}=event;
  const {session,order}=perf;
  deck.burst(event);audio.playHit(grade,n.lane,n.cue);
  const hit=!['miss','empty','hold'].includes(grade);
  if(hit){
    board.hit(session.combo);
    if(n.cue>=0){
      const id=order[n.cue+1];board.flash(id);
      perf.cells.swap.innerHTML=icon('TShirt')+' 换装成功 <b>'+looks[id].name+'</b>';
      perf.swapUntil=performance.now()+1690;
    }
  }
  updateHUD();
  if(training&&session.done){
    if(grade==='miss'){training.fail=true;training.finished=performance.now()+690;}
    else training.finished=performance.now()+810;
  }
}
function linkDeck(notes,level){
  clearInputs();deck?.destroy();
  const feedback=$('reaction');
  feedback.getAnimations().forEach(a=>a.cancel());feedback.textContent='';
  text($('count'),'');
  const session=perf.session=new Session(notes,level,judge);
  deck=highway(screen,cfg,session,song().bpm);
  perf.cells={score:$('score'),swaps:$('swaps'),combo:$('combo'),time:$('time'),count:$('count'),
    coach:$('coach'),swap:$('swapTag'),progress:$('progress').firstElementChild};
  updateHUD();
}
async function launch(practice=false){
  const s=song();
  if(!canPlay(state,s))return;
  ++stageRequest;
  closeDialog();endPerformance();stopPreview();
  curtain(practice?'准备练习':'舞台准备中');
  const order=showOrder(state,s);
  const music=practice?audio.arm():audio.load(s);
  const notes=chart(spec(),state.level);
  theme(s);
  await frame();await frame();
  const [buffer]=await Promise.all([music,board.preload(practice?order.slice(0,2):order,order[0],
    (f,name)=>loading(.12+f*.78,'准备造型 · '+name))]);
  mount(practice?'demo':'play',lanes(state,s,practice));
  perf={buffer,order,paused:false,swapUntil:0,session:null,ended:false,
    changeNotes:notes.filter(n=>n.cue>=0),final:spec().seconds-.29};
  if(practice)lesson(0);
  else linkDeck(notes,state.level);
  board.update(.016,0,true);
  deck.draw(0,0);loading(.98,'准备就绪');
  await reveal();
  if(!practice){
    audio.start(buffer);
    if(document.hidden)pause();
  }
}
function lesson(step){
  if(step>=4){
    state.tutorial=true;persist();text($('score'),'4 / 4');perf.cells.progress.style.transform='scaleX(1)';
    audio.endSound(true);perf.paused=true;modal('trained');return;
  }
  const at=1.84;
  const tracks=[[0],[1],[0,3],[2]][step];
  training={step,time:0,at,finished:0,fail:false,nextTick:.59};
  const sheet=tracks.map((lane,id)=>({lane,cue:step===3?0:-1,
    at,id,end:step===1?at+.91:at,bar:0}));
  linkDeck(sheet,0);
  text(screen.querySelector('.track-label strong'),(step+1)+' / 4');
  const [head,mouse,tap]=lessonWords[step];
  perf.cells.coach.innerHTML='<b>'+head+'</b><span>'+(touch?tap:mouse)+'</span>';
  perf.cells.progress.style.transform='scaleX('+(step/4)+')';
}
function practiceTick(dt,now){
  const a=training;
  if(a.finished&&now>=a.finished){lesson(a.step+(a.fail?0:1));return;}
  if(!a.finished){
    a.time+=dt;
    if(!perf.session.holds.some(Boolean))a.time=Math.min(a.time,a.at);
    if(a.time>=a.nextTick){
      audio.beep(704,.078,.119);a.nextTick+=.62;
    }
    perf.session.tick(a.time);
    if(a.time===a.at&&!a.finished)text(perf.cells.count,a.step===1?'按住':a.step===2?'一起按':'现在按');
    else text(perf.cells.count,'');
  }
  if(a.finished){
    text(perf.cells.count,'');
    if(a.fail)text(perf.cells.coach,'松早了，再来一次。');
    if(!a.fail)text(perf.cells.score,(a.step+1)+' / 4');
    if(a.step===3)text(perf.cells.coach,'');
  }
  deck.draw(a.time,a.time/.62);
}
function pause(){
  if(!perf||perf.paused||training||perf.ended||locked)return;
  perf.paused=true;perf.pauseAt=audio.pause();
  body.dataset.paused='true';board.frozen=true;
  clearInputs();modal('paused',song());
}
async function resume(){
  const p=perf;
  if(!p?.paused||training)return;
  await audio.arm();
  if(p!==perf||!p.paused)return;
  closeDialog();board.frozen=false;p.paused=false;delete body.dataset.paused;
  audio.start(p.buffer,p.pauseAt,1.92);text(p.cells.count,'3');
}
function finish(){
  if(perf.ended)return;
  perf.ended=true;
  const {session,order}=perf;
  const res=session.result(),s=song();
  const award=settle(state,s,state.level,res,order);
  persist();
  let next;
  if(res.pass&&s.i!==FINALE){
    if(award.encore)next=songs[FINALE];
    else if(completed(state)<FINALE)next=Array.from({length:FINALE},(_,i)=>songs[(s.i+i+1)%FINALE]).find(k=>!cleared(state,k));
    else next=songs[s.i+1];
  }
  latest={next,award};
  endPerformance();audio.endSound(res.pass);
  mount('result',result(state,s,res,award,next),res.pass?'win':'lose');
}
function performanceTick(now){
  const {session,final,cells,swapUntil,changeNotes}=perf;
  const heard=audio.time(),t=audio.transport();
  const beat=heard*song().bpm/60;
  if(audio.remaining>0&&perf.pauseAt!==undefined){
    text(cells.count,clamp(Math.ceil(audio.remaining/.64),1,3));
    return;
  }
  session.tick(t);
  text(cells.count,beat<3.91?String(4-Math.floor(beat)):'');
  text(cells.time,clock(heard)+' / '+clock(spec().seconds));
  cells.progress.style.transform='scaleX('+clamp(heard/final,0,1)+')';
  if(now>swapUntil)text(cells.swap,'');
  let tip='';
  if(beat<8)tip=touch?'到亮线时，点对应音轨':'到亮线时，按 D、F、J、K';
  const next=changeNotes.find(n=>n.at>t&&n.at-t<2.39);
  if(next)tip='金色衣服是换装拍';
  if(session.notes.some(n=>n.end>n.at&&n.state!=='done'&&n.at-t<1.69&&n.end>t))tip='长条按住，直到尾端过线';
  if(session.holds.some(Boolean))tip='保持按住';
  if(now<perf.swapUntil)tip='';
  text(cells.coach,tip);
  deck.draw(t,beat);
  if(heard>=final&&session.done)finish();
}
function tick(now){
  requestAnimationFrame(tick);
  const dt=Math.max(0,Math.min(.09,(now-lastRender)/1000));lastRender=now;
  if(locked||document.hidden||perf?.paused||perf&&!perf.session)return;
  if(perf){
    if(training)practiceTick(dt,now);
    else performanceTick(now);
  }
  board.update(dt,training?now/1000:audio.time());
}

function press(i,id,e){
  if(!perf||perf.paused||locked||dialog||training?.finished||audio.remaining>.025||contacts.has(id))return;
  if([...contacts.values()].includes(i))return;
  contacts.set(id,i);
  deck.input(i,true);
  // Do not teach a player to resolve a chord as two separate taps. The first
  // finger lights its key and the pair is judged together on the second one.
  if(training?.step===2&&(i===0||i===3)){
    if(![...contacts.values()].includes(3-i))return;
    perf.session.press(3-i,training.time);
  }
  perf.session.press(i,training?training.time:audio.transport(e));
}
function lift(id,e){
  if(!contacts.has(id)||!perf)return;
  const i=contacts.get(id);contacts.delete(id);
  deck.input(i,false);
  if(!perf.paused)perf.session.lift(i,training?training.time:audio.transport(e));
}
screen.addEventListener('pointerdown',e=>{
  const bed=e.target.closest('#bed');
  if(!bed||e.button!==0)return;
  e.preventDefault();
  const r=bed.getBoundingClientRect();
  const lane=clamp(Math.floor(4*(e.clientX-r.left)/r.width),0,3);
  bed.setPointerCapture(e.pointerId);
  press(lane,e.pointerId,e);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>lift(e.pointerId,e));
}
let point;
area.addEventListener('pointerdown',e=>{
  if(locked||perf||e.button!==0)return;
  point={x:e.clientX,angle:drag,id:e.pointerId};
  area.setPointerCapture(e.pointerId);
});
area.addEventListener('pointermove',e=>{
  if(!point||e.pointerId!==point.id||view!=='closet')return;
  drag=point.angle+(e.clientX-point.x)*.014;
  board.turn(drag);
});
area.addEventListener('pointerup',e=>{
  if(!point||e.pointerId!==point.id)return;
  if(view==='home'&&!shortMotion())board.greet();
  else if(view==='closet'&&Math.abs(e.clientX-point.x)<4){drag=0;board.turn(0);}
  point=null;
});
area.addEventListener('pointercancel',()=>{point=null;});

async function run(code){
  if(!code||locked)return;
  const [op,num]=code.split(':'),n=Number(num);
  if(op==='pad')return;
  if(!['pulse','start','lesson','preview','continue','next','mute'].includes(op)){
    audio.arm().then(()=>audio.tap()).catch(()=>{});
  }
  switch(op){
    case 'home':case 'back':return showHome();
    case 'songs':return library();
    case 'track':return selectSong(n);
    case 'step':return step(n);
    case 'preview':return preview();
    case 'looks':return dressing();
    case 'look':return dressing(n,true);
    case 'rewards':return dressing(latest.award.added[0]);
    case 'equip':
      if(!state.unlocked.includes(selected))return;
      state.outfit[state.track]=selected;persist();await showHome();
      notice(looks[selected].name+'将在《'+song().name+'》开场。');return;
    case 'level':{
      const y=screen.querySelector('.playlist')?.scrollTop;
      state.level=n;persist();
      if(view==='album'){
        await library();
        screen.querySelector('.playlist').scrollTop=y??0;
      }else{
        screen.classList.add('refresh');
        screen.innerHTML=home(state,song(),spec());previewUI(audio.previewing);
      }
      action(code)?.focus({preventScroll:true});return;
    }
    case 'lesson':return launch(true);
    case 'start':return launch();
    case 'pause':return pause();
    case 'continue':return resume();
    case 'restart':case 'quit':return modal(op);
    case 'returnPause':return modal('paused',song());
    case 'next':
      if(!latest?.next)return showHome();
      state.track=latest.next.i;persist();return launch();
    case 'mute':
      cfg.mute=!cfg.mute;updateSound();persist();audio.setVolume();
      if(!cfg.mute){await audio.arm();audio.tap();}
      return;
    case 'help':case 'settings':
      stopPreview();return modal(op);
    case 'calibrate':return calibrate();
    case 'pulse':return tapCalibration();
    case 'apply':
      if(calibration?.done){cfg.timing=calibration.value;persist();modal('settings');}
      return;
    case 'toggle':
      if(!['light','reduced'].includes(num))return;
      cfg[num]=!cfg[num];persist();updateMotion();
      popup.querySelector('[data-do="toggle:'+num+'"]').setAttribute('aria-checked',cfg[num]);
      if(num==='light'){
        text(popup.querySelector('.context'),cfg.light!==openingLight?'点完成后重新加载舞台，记录会保留。':
          '轻量舞台使用实机定格，节奏和换装照常进行。');
      }
      return;
    case 'screen':
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      return;
    case 'reload':return location.reload();
    case 'close':return dismiss();
  }
}

function fail(error){
  console.error(error);
  body.dataset.error=error?.message||'load';
  locked=false;
  if(perf){endPerformance();showHome().catch(()=>{});}
  loader.hidden=true;screen.inert=false;
  modal('error',errorMessage);
}
const dispatch=code=>run(code).catch(e=>{
  if(code==='screen'){notice('请使用浏览器的全屏按钮。');return;}
  fail(e);
});
body.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled)return;
  if(b.dataset.do==='pulse'&&e.detail!==0)return;
  // Native accessibility click or Enter can activate a focused pad too.
  if(b.hasAttribute('data-lane')&&e.detail===0){
    const i=Number(b.dataset.lane),token='assist:'+i;
    press(i,token,e);lift(token,e);return;
  }
  dispatch(b.dataset.do);
});
popup.addEventListener('input',e=>{
  const el=e.target;if(!el.matches('input[type=range]'))return;
  const k=el.id,value=el.valueAsNumber;
  if(!['sounds','music','speed','timing'].includes(k))return;
  cfg[k]=value;
  text(el.nextElementSibling,k==='speed'?value.toFixed(2)+'×':k==='timing'?value+' ms':value+'%');
  audio.setVolume();persist();
});
popup.addEventListener('pointerdown',e=>{if(e.target.closest('[data-do="pulse"]'))tapCalibration();});
popup.addEventListener('cancel',e=>{e.preventDefault();dispatch('close');});
popup.addEventListener('click',e=>{
  if(e.target!==popup)return;
  const r=popup.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dispatch('close');
});
window.addEventListener('keydown',e=>{
  if(locked||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
  const lane=keys.findIndex(k=>e.code==='Key'+k);
  if(dialog){
    if(dialog==='calibrate'&&e.code==='Space'){
      e.preventDefault();if(!e.repeat)tapCalibration();
    }else if(dialog==='paused'&&e.code==='Space'){
      e.preventDefault();if(!e.repeat)dispatch('continue');
    }
    return;
  }
  if(perf){
    if(lane!==-1){
      e.preventDefault();if(!e.repeat)press(lane,e.code,e);
    }else if(e.code==='Space'||e.key==='Escape'){
      e.preventDefault();
      if(!e.repeat)dispatch(training?'back':'pause');
    }
    return;
  }
  if(e.repeat)return;
  const b=e.target.closest('button');
  if(e.key==='Escape'&&view!=='home'){dispatch('back');return;}
  if(view==='home'){
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();dispatch('step:'+(e.key==='ArrowRight'?1:-1));}
    if(!b&&(e.key==='Enter'||e.code==='Space')){e.preventDefault();dispatch('start');}
  }
});
window.addEventListener('keyup',e=>lift(e.code,e));
function loseFocus(){
  if(training&&!perf?.paused){
    if(perf?.session?.holds.some(Boolean))lesson(training.step);
    clearInputs();return;
  }
  if(perf)pause();
  else stopPreview();
  if(dialog==='calibrate')modal('settings');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();});
window.addEventListener('blur',loseFocus);
window.addEventListener('pagehide',loseFocus);
document.addEventListener('fullscreenchange',()=>{
  const btn=action('screen');
  if(btn){
    btn.title=document.fullscreenElement?'退出全屏':'全屏';
    btn.setAttribute('aria-label',btn.title);btn.innerHTML=icon(document.fullscreenElement?'CornersIn':'CornersOut');
  }
  board?.resize();
});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',updateMotion);
boot().catch(fail);

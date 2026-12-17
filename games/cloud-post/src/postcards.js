import {photography,poses} from './studio.js';
import {compose,messages} from './paper.js';
import {levels,dateKey,biomes,two,cap} from './journey.mjs';
import {cleared,shelfSize,cleanNote} from './save.mjs';
import {I,B,primary,ghost,tool,head,escapeText} from './ui.js';

const canvasAt=(w)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=w*2/3;
  return canvas;
};
const cardKey=o=>[o.place,o.pose,o.turn,o.zoom,o.frame,o.frame===2?'':o.text,o.name,o.day,o.friend,o.badge||'',+o.gold,...Object.values(o.look).sort()].join('|');
const frames=['航空信','手账','原片'];
const symbols=['HandTap','Smiley','Sparkle','Heart','PaperPlaneTilt','Star'];
const frameArt=['Envelope','Notebook','Camera'];
const ctrl=(k,t,icon)=>B(k,t,I(icon)+t,'choice');
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

export function photoDesk({app,ui,player,audio,save,leave,place,look,from}){
  const {menu,toast}=ui;
  const source=player.cards[from];
  const card=source?{...source}:{place,pose:0,turn:-.113,frame:0,zoom:1,look:{...look},name:player.name,day:dateKey(),friend:player.friend,badge:player.badge,gold:cleared(player)===12,text:messages[place]};
  const enabled=new Set([0,card.place,...Object.keys(player.records).map(Number)]);
  const places=Array.from(enabled).sort((a,b)=>a-b);
  const studio=photography(app.studio);
  let drag=null,dirty=false,saved=false,saving=false,ended=false,requested=0,lastKey=cardKey(card);
  document.body.dataset.mode='photo';
  menu.innerHTML=`<section class="studio">
    <header>${ghost('back','返回','CaretLeft')}<h2>${I('CameraF')}旅行明信片</h2><span id="shelf"></span></header>
    <div class="light-table">
      <div class="easel">
        <div class="print"><canvas width="1800" height="1200" id="photo" aria-label="明信片预览，左右拖动让阿噗转身"></canvas></div>
        <div class="photo-move">${tool('turn:-1','向左转','ArrowCounterClockwise')}${tool('turn:1','向右转','ArrowClockwise')}<span>拖动可转身</span><div class="magnifier">
        ${tool('magnify:-1','拉远','Minus')}<input aria-label="调整取景距离" id="size" type="range" min="86" max="129" step="1" value="${Math.round(card.zoom*100)}">${tool('magnify:1','拉近','Plus')}</div></div>
      </div>
      <section class="writer">
        <nav class="where">${tool('scene:-1','上一个地点','CaretLeft')}${B('scenes','选择拍摄地点','','dest')}${tool('scene:1','下一个地点','CaretRight')}</nav>
        <div class="styles" id="attitude">${poses.map(([title],i)=>ctrl('feel:'+i,title,symbols[i])).join('')}</div>
        <div class="styles" id="format">${frames.map((title,i)=>ctrl('paper:'+i,title,frameArt[i])).join('')}</div>
        <label class="caption">${I('PencilSimple')}<input placeholder="写一句想寄出的话" id="wish" maxlength="44" autocomplete="off" aria-label="明信片留言" value="${escapeText(card.text)}"><small></small></label>
        <footer>${ghost('download','保存图片','DownloadSimple')}${primary('keep','存进邮册','BookOpen')}</footer>
      </section>
    </div></section>`;
  const $=s=>menu.querySelector(s);
  const print=$('#photo'),box=$('#wish'),zoom=$('#size');
  const shot=canvasAt(1248),dest=shot.getContext('2d',{alpha:false});
  dest.imageSmoothingQuality='high';
  const keep=$('[data-act="keep"]');
  function label(){
    const key=cardKey(card);
    saved=player.cards.some(v=>cardKey(v)===key);
    dirty=key!==lastKey&&!saved;
    const state=saved?'已存好':source?'另存一张':'存进邮册';
    if(keep.dataset.state!==state){
      keep.innerHTML=state+I(saved?'Check':'BookOpen');keep.dataset.state=state;
      keep.classList.toggle('kept',saved);keep.setAttribute('aria-label',state);
    }
    $('#shelf').innerHTML=I('BookOpen')+player.cards.length+' / '+shelfSize;
    $('.caption small').textContent=Array.from(card.text).length+'/22';
  }
  function selection(){
    const l=levels[card.place],b=biomes[l.region];
    $('.studio').dataset.season=l.region;
    $('.where .dest').innerHTML=`${I(b.icon+'F')}<span><small>${b.name} · ${two(card.place+1)}</small>${l.name}</span>${I('MapTrifold')}`;
    for(const a of menu.querySelectorAll('#attitude button'))a.setAttribute('aria-pressed',a.dataset.act==='feel:'+card.pose);
    for(const a of menu.querySelectorAll('#format button'))a.setAttribute('aria-pressed',a.dataset.act==='paper:'+card.frame);
    box.disabled=card.frame===2;
    box.placeholder=box.disabled?'原片会保留完整画面':'写一句想寄出的话';
    box.value=box.disabled?'':card.text;
    zoom.value=Math.round(card.zoom*100);
    label();
  }
  function paint(w=1248){
    if(ended)return;
    if(requested)cancelAnimationFrame(requested);
    requested=0;
    studio.draw(card,dest,w);
    compose(print,shot,card);
  }
  function repaint(){
    if(!requested)requested=requestAnimationFrame(()=>paint(drag?864:1248));
    label();
  }
  function turn(amount){card.turn=wrap(card.turn+amount);repaint();}
  function changeSize(n){card.zoom=cap(Math.round(n)/100,.86,1.29);zoom.value=Math.round(card.zoom*100);repaint();}
  function updateCaption(){
    card.text=cleanNote(box.value);
    if(box.value!==card.text)box.value=card.text;
    compose(print,shot,card);label();
  }
  box.addEventListener('input',e=>{if(!e.isComposing)updateCaption();});
  box.addEventListener('compositionend',updateCaption);
  print.addEventListener('pointerdown',ev=>{
    if(drag||ev.button)return;
    drag={id:ev.pointerId,x:ev.clientX};print.setPointerCapture(ev.pointerId);
  });
  print.addEventListener('pointermove',ev=>{
    if(drag?.id!==ev.pointerId)return;
    const dx=ev.clientX-drag.x;
    drag.x=ev.clientX;turn(dx*5.1/print.clientWidth);
  });
  print.addEventListener('lostpointercapture',()=>{drag=null;repaint();});
  zoom.addEventListener('input',()=>changeSize(+zoom.value));
  function changePlace(id){
    if(!enabled.has(id))return toast('送达第 '+(id+1)+' 关后解锁这处风景');
    if(card.text===messages[card.place])card.text=messages[id];
    card.place=id;ui.close();selection();paint();
  }
  function placesDialog(){
    ui.modal('photo-places',head('选择拍摄地点','MapPin','dismiss')+
      `<div class="scenic-grid">${levels.map(l=>B('location:'+l.id,l.name,ui.isleImg(l)+'<small>'+(enabled.has(l.id)?'':I('LockSimpleF'))+l.name+'</small>',
        'region-'+l.region+(l.id===card.place?' here':'')+(enabled.has(l.id)?'':' locked'))).join('')}</div>
      <p>每送达一条新邮路，就能把那里的风景印在明信片上。</p>`,'scenic-panel');
  }
  function keepCard(){
    if(saved){toast('这张明信片已在集邮册里');return true;}
    if(player.cards.length>=shelfSize){toast('明信片已满，先保存图片或到邮册整理');return false;}
    if(requested)paint();
    const tiny=canvasAt(222);
    const ctx=tiny.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(print,0,0,tiny.width,tiny.height);
    player.cards.unshift({...card,thumb:tiny.toDataURL('image/jpeg',.74)});
    if(!save()){
      player.cards.shift();toast('浏览器空间不足，请先保存图片');return false;
    }
    lastKey=cardKey(card);audio.play('dress');label();
    toast('已收入「集邮册 · 明信片」');return true;
  }
  async function download(){
    if(saving)return;
    saving=true;
    try{
      const canvas=canvasAt(1800),full=canvasAt(1800);
      const a=document.createElement('a');
      a.download='云朵邮局-'+levels[card.place].name+'-'+Date.now()+'.png';
      studio.draw(card,full.getContext('2d',{alpha:false}),1800);compose(canvas,full,card);
      const data=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!data)throw Error('PNG');
      a.href=URL.createObjectURL(data);document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),15000);
      if(!ended)toast('已生成 1800 × 1200 高清图片');
    }finally{saving=false;}
  }
  function close(){
    if(ended)return;
    ended=true;
    if(requested)cancelAnimationFrame(requested);
    ui.close();studio.close();
  }
  async function action(k,arg){
    if(ended)return;
    if(k==='dismiss'||k==='back'&&ui.sheet.open)return ui.close();
    if(k==='back'){
      if(!dirty)return leave();
      ui.modal('unsent',head('带走这张明信片？','EnvelopeOpen','dismiss')+
        `<p>返回后，这次还没保存的改动将会丢失。</p><footer>${ghost('discard','放弃改动')}${primary('file-away','保存并返回','BookOpen')}</footer>`);
      return;
    }
    if(k==='discard')return leave();
    if(k==='file-away'){ui.close();if(keepCard())return leave();return;}
    if(k==='keep')return keepCard();
    if(k==='download')return download();
    if(k==='turn')return turn(+arg*Math.PI/6);
    if(k==='magnify')return changeSize(card.zoom*100+arg*5);
    if(k==='scenes')return placesDialog();
    if(k==='scene')return places.length===1?placesDialog():changePlace(places[(places.indexOf(card.place)+places.length+(+arg))%places.length]);
    if(k==='location')return changePlace(+arg);
    if(k==='feel')card.pose=+arg;
    if(k==='paper')card.frame=+arg;
    selection();repaint();
  }
  try{selection();paint();}
  catch(err){close();throw err;}
  return {action,close};
}

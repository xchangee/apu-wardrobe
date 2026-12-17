import {photoDesk} from './postcards.js';
import {stage} from './stage.js';
import {cityItems,pieces,slots} from './actor.js';
import {daily,levels,dateKey,relay,Journey} from './journey.mjs';
import {pinFor,openStore,newPlayer,safeName,validate,record,cleared,stamps,indexCities,snapshot,resume,lock,cost,unlocked,pendingLevel,stampIds} from './save.mjs';
import {interfaceFor,capturePortrait} from './ui.js';
import {controls} from './controls.js';
import {soundscape} from './audio.js';

export async function init(){
  indexCities(cityItems);
  const store=openStore(pieces);
  let player=store.player;
  const audio=soundscape(store);
  const loading=document.getElementById('loading'),canvas=document.getElementById('world');
  const progress=(name,width)=>{
    loading.querySelector('span').textContent=name;
    loading.querySelector('b').style.width=width+'%';
  };
  progress('正在铺好云上的邮路…',45);
  const app=await stage(canvas);
  function sceneOptions(){
    app.fine(store.fine);app.reduce(store.reduce);
    document.body.classList.toggle('simple-motion',!!store.reduce);
  }
  sceneOptions();
  progress('阿噗正在穿戴行装…',73);
  await app.actor.wear(player.look);
  const ui=interfaceFor(app.renderer,store);
  const {sheet,menu,toast}=ui;
  let mode='home',run,meter,ward,decor,inputs,activeLook,busy=false,borrow=false;
  let time=0,prev=0,when=0,celebrate=0,lastSave=0,carry=0,pet=0,portraitAt=0;
  const commit=()=>{
    if(!store.write())toast('浏览器无法保存进度，请到个人档案备份');
  };
  function checkpoint(){
    if(run?.started&&!run.finished){
      player.run=snapshot(run,activeLook);
      lastSave=run.elapsed;commit();
    }
  }
  function home(){
    inputs?.release();mode='home';run=meter=ward=null;
    if(player.run&&!pendingLevel(player.run))player.run=null;
    decor=null;
    app.personalize(player.season,player.friend,player.guide);
    app.setup('home');app.actor.emotion('');
    audio.song(false,player.season);ui.home();
    portraitAt=time+.26;
    if(!store.saved)toast('当前浏览器限制了本机存档，请注意备份');
  }
  function pause(){
    if(mode!=='play')return;
    mode='pause';inputs.release();checkpoint();ui.pause(run);audio.song(false,run.world.level.region);
  }
  function event(type,p,gain){
    if(type==='finish'){
      record(player,p,run.mail);commit();
      mode='result';inputs.release();
      audio.song(false,p.level.region);app.setup('result');
      app.actor.emotion(p.win?'laugh':'plead',7);
      if(p.win&&!store.reduce){
        mode='delivering';ui.delivering();
        audio.play('send');when=time+1.66;celebrate=time+1.;
      }else{
        ui.menu.innerHTML='';audio.play(p.win?'win':'fail');
        when=time+(store.reduce?.06:.42);
      }
      return;
    }
    audio.play(type,run.combo);
    if(['mail','stamp','star','clear','ring'].includes(type)){
      app.fx.burst(p,type==='mail'?'#fff2d0':type==='stamp'?'#ff91d8':'#ffbe27',type==='star'?4:21);
      if(type==='mail')meter.say((run.mail===run.world.totalMail?'收齐啦！去红邮筒送信':'飞信 +'+gain)+(run.world.level.relay?' · +2 秒':''));
      if(type==='ring')meter.say('穿过星环 +120');
      if(type==='stamp')meter.say('纪念邮票 +300');
      if(type==='clear')meter.say('冲散雨云 +80');
    }
    if(type==='ready'){
      meter.say('连击充能！下次冲刺开启双倍星分');
      app.fx.burst(p,'#ffdf24',18);
    }
    if(type==='light'){
      meter.say('双倍星分 · 5 秒');app.fx.burst(p,'#ffdc32',31,1.67);
    }
    if(type==='hurt'){meter.say('小心！失去一颗心');app.fx.burst(p,'#ff7959',10);}
    if(type==='guard'){meter.say('晴天守护抵挡了伤害');app.fx.burst(p,'#75ecf5',14);}
    if(type==='dash')app.fx.burst(p,'#aefff4',10,.83);
    if(type==='spring')app.fx.burst(p,'#fbaaee',16);
  }
  async function start(level,restore=false){
    if(!level||!level.daily&&!level.relay&&level.id>unlocked(player)||busy)return;
    busy=true;
    try{
      const s=restore&&player.run;
      activeLook={...(s?s.look:player.look)};
      if(level.daily&&borrow&&!s)activeLook[pieces.get(level.loan).slot]=level.loan;
      await app.actor.wear(activeLook);app.actor.emotion('');
      inputs.release();ui.close();mode='play';
      run=new Journey(level,activeLook,event);
      const fastest=level.daily?(player.today?.date===level.id?player.today:null):player.records[level.id];
      if(store.ghost&&fastest?.trace)run.ghost=atob(fastest.trace);
      if(s)resume(run,s);else player.run=null;
      if(level.relay)player.run=snapshot(run,activeLook);
      else if(!level.daily)player.selected=level.id;
      when=0;carry=0;lastSave=run.elapsed;commit();
      app.setup('play',run);
      meter=ui.hud(run);
      audio.song(true,level.region);
      meter.update(app);
    }finally{busy=false;}
  }
  function pick(id){return id==='relay'?relay():String(id).includes('-')?daily():levels[+id];}
  function fittingSets(p){
    // Start with wearable items only. One local city design rotates each day.
    const cities=cityItems.filter(it=>it.slot==='body'&&!lock(p,it));
    const today=cities[Math.floor(Date.parse(dateKey())/86400000)%cities.length];
    const assemble=(name,...items)=>({name,look:Object.fromEntries(items.map(id=>[pieces.get(id).slot,id]))});
    return [
      assemble('乘风小队','cap','sailor','pack','wand','sneakers'),
      assemble('草莓野餐','straw','gingham','satchel','sunflower','boots'),
      assemble(today.city+'来信','beret',today.id,'scarf','handballoon','rain')
    ];
  }
  function wardrobe(level){
    mode='wardrobe';run=meter=null;when=0;
    inputs.release();app.setup('wardrobe');app.actor.emotion('');
    ward={tab:'body',suggestions:fittingSets(player),filter:{type:'',power:-1,available:false},look:{...player.look},busy:false,level,last:player.look.body,seq:0};
    ui.wardrobe(ward);
  }
  async function dress(next,last=''){
    const w=ward;
    if(!w)return;
    const seq=++w.seq;
    w.busy=true;w.last=last;w.look=next;ui.grid(w,true);ui.wInfo(w);
    try{
      if(Object.values(next).some(k=>k.startsWith('city')))await new Promise(requestAnimationFrame);
      if(w!==ward||w.seq!==seq)return;
      await app.actor.wear(next);
      if(w===ward&&w.seq===seq){
        audio.play('dress');app.actor.emotion('wink',1.35);
      }
    }catch(err){
      console.error(err);
      if(w===ward&&w.seq===seq){
        w.look={...player.look};w.last='';await app.actor.wear(w.look);
        ui.grid(w,true);toast('这件暂时无法试穿，已还原');
      }
    }finally{
      if(w===ward&&w.seq===seq){w.busy=false;ui.wInfo(w);}
    }
  }
  const needs=look=>Object.values(look).map(id=>pieces.get(id));
  async function exitWard(wear){
    const w=ward;
    if(!w||busy)return;
    if(wear){
      if(w.busy)return;
      const list=needs(w.look),gate=Math.max(0,...list.map(o=>lock(player,o)));
      if(gate)return toast('通关 '+gate+' 关后就能穿出门');
      const pay=list.reduce((s,o)=>s+cost(player,o),0);
      if(pay>player.coins)return toast('还差 '+(pay-player.coins)+' 星币，投递后再来吧');
      player.coins-=pay;
      player.owned.push(...list.filter(o=>cost(player,o)>0).map(o=>o.id));
      player.look={...w.look};commit();
      if(pay)audio.play('buy');
    }
    busy=true;
    try{
      ward=null;
      await app.actor.wear(player.look);home();
      if(w.level?.relay)ui.relayBoard();
      else if(w.level)ui.briefing(w.level);
    }finally{busy=false;}
  }
  async function switchUser(p){
    busy=true;
    try{
      await app.actor.wear(p.look);
      player=store.player=p;home();commit();toast('你好，'+p.name);
    }finally{busy=false;}
  }
  function backup(){
    const data=JSON.stringify({format:'apu.cloudpost.v1',player},null,2);
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
    a.download='云朵邮局-'+dateKey()+'-'+Date.now()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),6000);
  }
  function loadBackup(){
    if(store.users.length>=20)return toast('本机已有 20 份档案');
    const el=document.createElement('input');
    el.type='file';el.accept='.json,application/json';
    el.onchange=async()=>{
      const file=el.files?.[0];
      if(!file)return;
      try{
        if(file.size>1280000)throw Error('size');
        const record=JSON.parse(await file.text());
        if(record.format!=='apu.cloudpost.v1')throw Error('format');
        const p=validate(record.player,pieces,true);
        store.users.push(p);await switchUser(p);toast('已作为独立存档导入');
      }catch{toast('文件无法读取，请选择云朵邮局备份');}
    };
    el.click();
  }
  function arrive(){
    if(mode==='delivering'&&celebrate)audio.play('win');
    when=celebrate=0;mode='result';ui.result(run.result);
  }
  let desk;
  async function openCamera(place,from){
    if(ward?.busy)return toast('等衣服穿好就能拍照啦');
    busy=true;
    const previous=mode,origin=sheet.dataset.panel,index=sheet.scrollTop;
    const look=ward?.look||(previous==='result'?activeLook:player.look);
    const source=player.cards[from],panel=document.createDocumentFragment();
    const close=async()=>{
      busy=true;
      try{
        desk?.close();desk=null;
        if(source)await app.actor.wear(look);
      }finally{
        mode=previous;busy=false;menu.replaceChildren(panel);
        document.body.dataset.mode=mode;
        if(mode==='result'){app.actor.emotion('laugh',3);ui.result(run.result);}
        if(mode==='home'){
          if(origin==='album'||origin==='cards')ui.album('cards');
          if(origin==='read')ui.read(levels[place]);
          sheet.scrollTop=origin==='album'?0:index;
        }
      }
    };
    try{
      if(source)await app.actor.wear(source.look);
      inputs.release();ui.close();mode='photo';
      panel.append(...Array.from(menu.childNodes));
      desk=photoDesk({app,ui,player,audio,save:()=>store.write(),leave:close,place,look,from});
    }catch(error){
      if(mode==='photo')await close();
      throw error;
    }finally{busy=false;}
  }
  async function action(code){
    if(busy)return;
    const [k,arg]=code.split(':');
    if(mode==='delivering'){
      if(k==='skip'||k==='back'){app.skipArrival();arrive();}
      return;
    }
    if(k==='jump'||k==='dash')return;
    if(k!=='pet')audio.play('tap');
    if(mode==='photo')return desk.action(k,arg);
    if(k==='breakdown')return ui.itemized(run.result);
    if(k==='settled'||k==='back'&&sheet.dataset.panel==='receipt')return ui.result(run.result);
    if(k==='prize'&&mode==='result'){
      const {scenery,partner}=run.result;
      await action('finish-home');
      await action(scenery?'garden':'courier');
      if(scenery)await action('landscape:'+scenery);
      if(partner)await action('friend:'+partner);
      return;
    }
    if(k==='garden'||k==='courier'){
      if(!decor){
        ui.close();inputs.release();
        decor={season:player.season,friend:player.friend,guide:player.guide};
      }
      if(k==='courier'&&decor.season*3>cleared(player))decor.season=player.season;
      if(k==='garden'&&decor.friend*3>stamps(player))decor.friend=player.friend;
      app.personalize(decor.season,decor.friend,decor.guide);
      mode=k;app.setup(k);audio.song(false,decor.season);ui.decorView(decor,mode);return;
    }
    if(decor){
      if(k==='back')return home();
      if(k==='keep-yard'){
        if(decor.season*3>cleared(player))return toast('送达第 '+decor.season*3+' 关后可以布置这里');
        if(decor.friend*3>stamps(player))return toast('集齐 '+decor.friend*3+' 枚纪念邮票就能邀请这位伙伴');
        Object.assign(player,decor);commit();
        home();app.dance();audio.play('dress');return;
      }
      if(k==='landscape')decor.season=+arg;
      if(k==='friend')decor.friend=+arg;
      if(k==='follow')decor.guide=!decor.guide;
      app.personalize(decor.season,decor.friend,decor.guide);
      audio.song(false,decor.season);audio.play('dress');ui.decorView(decor,mode);return;
    }
    if(k==='camera'||k==='snap'){
      const place=arg!==undefined&&k==='camera'?+arg:Math.max(0,Object.keys(player.records).length-1);
      await openCamera(place,k==='snap'?+arg:undefined);return;
    }
    if(k==='cards')return ui.album('cards');
    if(k==='remove-card')return ui.eraseCard(+arg);
    if(k==='erase-card'){
      player.cards.splice(+arg,1);commit();ui.album('cards');toast('已移出集邮册');return;
    }
    if(k==='back'){
      if(mode==='pause')return action('continue');
      if(mode==='result')return action('finish-home');
      if(sheet.open)return ui.close();
      if(mode==='wardrobe')return exitWard(false);
      if(mode==='play')return pause();
      return;
    }
    if(k==='close')return ui.close();
    if(k==='pet'||k==='pose'){
      app.actor.emotion(['love','wink','laugh','spark','wow','kiss'][pet++%6]);app.dance();audio.play('dress');return;
    }
    if(k==='audio'){
      if(store.music||store.sound){store.sound=false;store.music=false;}
      else{store.music=store.sound=true;audio.play('tap');}
      commit();audio.song(false,player.season);ui.home();
    }
    if(k==='settings')ui.settings();
    if(k==='fine'||k==='reduce'){
      store[k]=!store[k];sceneOptions();commit();ui.settings();
    }
    if(k==='music'||k==='sound'||k==='ghost'){
      store[k]=!store[k];commit();audio.song(false,player.season);ui.settings();
    }
    if(k==='fullscreen'){
      if(document.fullscreenElement)await document.exitFullscreen();
      else{ui.close();await document.documentElement.requestFullscreen();}
    }
    if(k==='map')ui.showMap();
    if(k==='area')ui.showMap(+arg);
    if(k==='choose'){
      if(+arg>unlocked(player))return toast('先完成第 '+arg+' 关');
      ui.briefing(levels[+arg]);
    }
    if(k==='daily')ui.briefing(daily());
    if(k==='relay')ui.relayBoard();
    if(k==='reward'&&run?.result?.win){
      const l=run.world.level;
      const id=run.result.gift||stampIds[l.id],item=pieces.get(id);
      if(!item||lock(player,item)||cost(player,item))return;
      const next=!l.daily&&levels[l.id+1];
      wardrobe(next||null);
      ward.tab=item.city?'city':item.slot;
      ward.pin=id;ui.tab(ward);
      await dress({...ward.look,[item.slot]:id},id);
    }
    if(k==='borrow'){
      const button=document.getElementById('borrow');
      button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
    }
    if(k==='album')ui.album();
    if(k==='read'){
      if(player.records[+arg])ui.read(levels[+arg]);
      else if(+arg===unlocked(player))ui.briefing(levels[+arg]);
      else toast('完成第 '+(+arg+1)+' 关后就能收到回信');
    }
    if(k==='player')ui.player();
    if(k==='inspect')return ui.inspect(arg);
    if(k==='pin'){
      const badge=pinFor(arg);
      if(!badge?.earned(player))return;
      player.badge=player.badge===arg?'':arg;
      commit();audio.play(player.badge?'stamp':'dress');
      ui.syncPin(arg);
      return;
    }
    if(k==='profiles')ui.profiles();
    if(k==='rename'||k==='new-user')ui.nameBox(k==='new-user');
    if(k==='save-name'){
      const value=safeName(document.getElementById('nickname').value);
      if(!value)return toast('请输入邮差昵称');
      if(sheet.dataset.panel==='rename'){
        player.name=value;commit();ui.home();ui.player();
      }else{
        if(store.users.length>=20)return toast('本机已有 20 份档案');
        const p=newPlayer(value);store.users.push(p);await switchUser(p);
      }
    }
    if(k==='user')await switchUser(store.users[+arg]);
    if(k==='backup')backup();
    if(k==='import')loadBackup();
    if(k==='start')await start(levels[player.selected]);
    if(k==='resume-run'){
      const l=pendingLevel(player.run);
      if(!l){home();toast('航线已更新，欢迎挑战新路线');return;}
      await start(l,true);
    }
    if(k==='begin'||k==='replace'){
      const l=pick(arg);
      if(k==='begin')borrow=document.getElementById('borrow')?.getAttribute('aria-pressed')==='true';
      if(k==='begin'&&player.run)return ui.replaceRun(l);
      await start(l);
    }
    if(k==='north')app.turn(-app.angle);
    if(k==='pause'||k==='route-view')pause();
    if(k==='continue'){ui.close();mode='play';audio.song(true,run.world.level.region);}
    if(k==='retry'){
      if(run.world.level.daily)borrow=Object.values(activeLook).includes(run.world.level.loan);
      await start(run.world.level.relay?relay():run.world.level.daily?daily():run.world.level);
    }
    if(k==='next')await start(levels[run.world.level.id+1]);
    if(k==='exit'||k==='finish-home'||k==='finish-album'||k==='finish-board'){
      checkpoint();
      if(run?.world.level.daily||JSON.stringify(player.look)!==JSON.stringify(activeLook)){
        busy=true;
        try{await app.actor.wear(player.look);}finally{busy=false;}
      }
      home();
      if(k==='finish-album')ui.album();
      if(k==='finish-board')ui.relayBoard();
    }
    if(k==='wardrobe'||k==='dress'){
      if(mode==='result')await app.actor.wear(player.look);
      wardrobe(arg?pick(arg):null);
    }
    if(k==='go-city')return action('tab:city');
    if(k==='tab'){
      if(ward.tab===arg)return;
      ward.tab=arg;ward.last=ward.look[arg]||'';ui.tab(ward);
    }
    if(k==='preset')await dress({...ward.suggestions[+arg].look});
    if(k==='revert')await dress({...player.look},player.look.body);
    if(k==='available'){
      ward.filter.available=!ward.filter.available;
      ui.grid(ward);
    }
    if(k==='filter'){
      ward.draft={...ward.filter};ui.filters(ward);
    }
    if(k==='kind'||k==='power'||k==='reset-filter'){
      if(k==='kind')ward.draft.type=arg||'';
      if(k==='power')ward.draft.power=+arg;
      if(k==='reset-filter')ward.draft={type:'',power:-1,available:false};
      ui.filters(ward);
    }
    if(k==='apply-filter'){
      ward.filter=ward.draft;
      ui.close();ui.grid(ward);
    }
    if(k==='expand'||k==='extend'||k==='fold'){
      ward.expanded=k==='expand'?!ward.expanded:k==='extend';
      ward.zoom=false;app.detail(false);ui.expand(ward);app.expand(ward.expanded);
    }
    if(k==='zoom'){
      if(ward.expanded){ward.expanded=false;ui.expand(ward);app.expand(false);}
      app.detail(ward.zoom=!ward.zoom);
    }
    if(k==='spin')app.spin(Math.PI);
    if(k==='abilities')ui.abilities(ward.look);
    if(k==='try'){
      const o=pieces.get(arg),next={...ward.look};
      if(next[o.slot]===arg)delete next[o.slot];else next[o.slot]=arg;
      await dress(next,next[o.slot]);
    }
    if(k==='random'){
      const next={};
      for(const {id} of slots){
        const list=[...pieces.values()].filter(o=>o.slot===id&&!cost(player,o)&&!lock(player,o));
        next[id]=list[Math.floor(Math.random()*list.length)].id;
      }
      await dress(next);
    }
    if(k==='favorite'){
      const items=needs(ward.look);
      if(!items.length||ward.busy)return;
      if(items.some(o=>cost(player,o)||lock(player,o)))return toast('先兑换或解锁这身装扮');
      const key=o=>Object.values(o).sort().join('|');
      player.outfits=[{...ward.look},...player.outfits.filter(o=>key(o)!==key(ward.look))].slice(0,10);
      commit();toast('已收藏整套搭配，保留最近 10 套');
      if(ward.tab==='saved')ui.grid(ward);
    }
    if(k==='outfit')await dress({...player.outfits[+arg]});
    if(k==='remove'){player.outfits.splice(+arg,1);commit();ui.grid(ward,true);}
    if(k==='wear'||k==='exit-ward')await exitWard(k==='wear');
  }
  inputs=controls(app,key=>action(key).catch(e=>{console.error(e);toast('操作未完成，请重试');}),()=>mode,audio);
  menu.addEventListener('input',ev=>{if(ev.target.id==='query')ui.grid(ward);});
  let grab=null;
  menu.addEventListener('pointerdown',e=>{
    if(mode!=='wardrobe'||!e.target.closest('.closet header')||e.target.closest('button'))return;
    grab={id:e.pointerId,y:e.clientY};
    e.target.setPointerCapture(e.pointerId);
  });
  menu.addEventListener('pointerup',e=>{
    if(!grab||grab.id!==e.pointerId)return;
    const dy=e.clientY-grab.y;grab=null;
    if(ward&&mode==='wardrobe'&&Math.abs(dy)>20)action(dy<0?'extend':'fold');
  });
  menu.addEventListener('pointercancel',()=>{grab=null;});
  window.addEventListener('resize',app.resize);
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{
    prev=0;
    if(document.hidden)pause();
    else if(mode==='home'&&!sheet.open)home();
  });
  window.addEventListener('pagehide',checkpoint);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();toast('画面已暂停，正在恢复');});
  const dt=1/120;
  function frame(now){
    const elapsed=prev?Math.max(0,Math.min((now-prev)/1000,.1)):0;
    prev=now;time+=elapsed;
    if(mode==='play'){
      const input=inputs.read();carry+=elapsed;
      while(carry>=dt&&!run.finished){
        run.step(dt,input);input.jump=input.dash=false;carry-=dt;
      }
      if(run.elapsed-lastSave>1.5)checkpoint();
    }
    if(mode!=='photo')app.render(elapsed,mode==='pause');
    if(mode==='home'&&portraitAt&&time>=portraitAt){portraitAt=0;capturePortrait(app,player);}
    if(mode==='play')meter.update(app);
    if(mode==='delivering'&&celebrate&&time>=celebrate){audio.play('win');celebrate=0;}
    if((mode==='result'||mode==='delivering')&&when&&time>=when)arrive();
    audio.update();requestAnimationFrame(frame);
  }
  progress('准备出发！',98);
  if(store.saved)store.write();
  home();frame(0);
  loading.hidden=true;
  document.body.dataset.ready='true';

}

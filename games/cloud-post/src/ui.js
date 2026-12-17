import {imageURL} from '../../shared/files.js';
import {biomes,daily,dateKey,levels,perks,powerFor,powersFor,targetTime,two,weekKey,relay} from './journey.mjs';
import {awards,pinFor,guideNames,cleared,cost,lock,rank,stampIds,stamps,totalMedals,unlocked,pendingLevel} from './save.mjs';
import {pieces,regular,cityItems,slots} from './actor.js';
import {courseChart} from './chart.js';
import {titleArt,paintBadges} from './art.js';
import {islandCard,birdCard} from './destinations.js';

const icons=new Map(Array.from(document.querySelector('#icons').content.children,n=>[n.dataset.i,n.outerHTML]));
export const I=name=>icons.get(name)||'';
export const escapeText=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>x.toLocaleString('en-US');
export const B=(key,label,content,cls='')=>`<button type="button" class="${cls}" data-act="${key}" aria-label="${label}" title="${label}">${content}</button>`;
export const tool=(key,label,icon,cls='')=>B(key,label,I(icon),'tool '+cls);
export const primary=(key,label,icon='ArrowRight')=>B(key,label,label+I(icon),'primary');
export const ghost=(key,label,icon)=>B(key,label,(I(icon)||'')+label,'ghost');
const num=x=>two(x+1);
const seconds=t=>t.toFixed(1)+' 秒';
const tag=(i,cls='')=>`<span class="power ${cls}" title="${perks[i][3]}">${I(perks[i][2]+'F')}${perks[i][1]}</span>`;
const pic=id=>`<img class="piece" draggable="false" loading="lazy" alt="" src="${imageURL('thumb/'+id+'.webp')}">`;
const dot=on=>on?'<u class="dot"></u>':'';
export const head=(title,icon,back='close')=>`<header><h2>${I(icon)}${title}</h2>${tool(back,'关闭','X')}</header>`;
const menu=document.querySelector('#ui'),sheet=document.querySelector('#sheet'),note=document.querySelector('#note');
// A small local photo from the dressed 3D avatar. It is only a regenerable
// thumbnail, kept out of progress backups and the simulation save loop.
const faces=new WeakMap();
const portraitKey=p=>'apu.cloudpost.face.'+p.id;
function medallion(id,dim=false){
  return '<span class="medallion pin-'+id+(dim?' unlit':'')+'" aria-hidden="true"><i></i><b>'+I(id+'F')+'</b></span>';
}
function portraitFor(p){
  if(!faces.has(p)){
    let cached=null;
    try{
      const v=JSON.parse(localStorage.getItem(portraitKey(p)));
      if(v?.url?.length<80000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(v.url))cached=v;
    }catch{}
    faces.set(p,cached);
  }
  const url=faces.get(p)?.url||imageURL('face.webp');
  const badge=pinFor(p.badge);
  return '<span class="face-wrap"><img class="portrait" data-owner="'+p.id+'" draggable="false" src="'+url+'" alt="">'+
    (badge?medallion(badge.id):'')+'</span>';
}
export function capturePortrait(stage,p){
  const look=JSON.stringify([p.look,p.season]);
  if(faces.get(p)?.look===look)return;
  const source=stage.renderer.domElement;
  const center=stage.project({x:0,z:0},1.52);
  const top=stage.project({x:0,z:0},2.63+Math.min(.33,stage.actor.extra*.51));
  const size=stage.project({x:0,z:0},.32).y-top.y;
  const ratio=source.width/innerWidth;
  const photo=document.createElement('canvas');
  photo.width=photo.height=152;
  try{
    photo.getContext('2d').drawImage(source,(center.x-size*.5)*ratio,top.y*ratio,size*ratio,size*ratio,0,0,152,152);
    const url=photo.toDataURL('image/jpeg',.91);
    faces.set(p,{look,url});
    for(const el of document.querySelectorAll('.portrait'))if(el.dataset.owner===p.id)el.src=url;
    localStorage.setItem(portraitKey(p),JSON.stringify({look,url}));
  }catch{}
}
export function interfaceFor(renderer,store){
  const sprites=paintBadges(renderer),title=titleArt();
  const art=(id,cls='')=>`<img draggable="false" src="${sprites[id]}" alt="" class="sprite ${cls}">`;
  const coins=(amt,cls='')=>`<span class="coins ${cls}">${art('coin')}${n(amt)}</span>`;
  function medals(count){return '<span class="medals">'+[0,1,2].map(i=>i<count?art('star'):I('StarF')).join('')+'</span>';}
  let tipDelay;
  function toast(message){
    if(sheet.open)sheet.append(note);else document.body.append(note);
    note.textContent=message;note.classList.add('show');clearTimeout(tipDelay);
    tipDelay=setTimeout(()=>note.classList.remove('show'),2400);
  }
  function modal(key,html,cls=''){
    if(key!==sheet.dataset.panel)note.classList.remove('show');
    if(sheet.contains(note))document.body.append(note);
    sheet.dataset.panel=key;sheet.className=cls;
    sheet.innerHTML=html;
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
    const input=sheet.querySelector('input');
    if(input)input.focus();else sheet.focus({preventScroll:true});
  }
  function close(){
    note.classList.remove('show');
    if(sheet.contains(note))document.body.append(note);
    sheet.close();sheet.innerHTML='';sheet.dataset.panel='';
  }
  function home(){
    close();document.body.dataset.mode='home';
    const p=store.player,r=rank(p);
    const continueRun=pendingLevel(p.run);
    const l=continueRun||levels[p.selected];
    const card=`${portraitFor(p)}<span class="identity"><strong>${escapeText(p.name)}</strong><span><em>Lv.${r.lv}</em><i><b style="width:${r.rem*100/r.max}%"></b></i></span></span>`;
    const dock=(key,name,icon,flag=false)=>B(key,name,art(icon)+`<strong>${name}</strong>${dot(flag)}`,'dock');
    menu.innerHTML=`<div class="home-top">${B('player','个人档案',card,'profile')}
      <div class="top-right">${coins(p.coins,'balance')}${tool('audio',store.sound||store.music?'关闭声音':'开启声音',store.sound||store.music?'SpeakerHighF':'SpeakerSlashF','round')}
      ${tool('settings','设置与玩法','GearSixF','round')}</div></div>
      <div class="extras">
        ${B('garden','布置邮局',I(biomes[p.season].icon+'F')+'<span>'+biomes[p.season].name+'</span>'+I('CaretRight'),'scenic-link')}
        ${B('camera','拍明信片',I('CameraF')+'<span>拍照</span>','scenic-link')}
      </div>
      <h1><img class="title-art" draggable="false" src="${title}" alt="小阿噗 · 云朵邮局"></h1>
      <div class="home-foot"><div class="launch">
        ${B('map','选择关卡',I('FlagF')+(l.relay?l.name:l.daily?'今日特快':'第 '+num(l.id)+' 关　'+l.name)+I('CaretRight'),'current-level')}
        ${B(continueRun?'resume-run':'start',continueRun?'继续投递':'开始投递',`${I('PlayF')}<span>${continueRun?'继续投递':'开始投递'}</span>`,'launch-btn')}
      </div>
      <div class="dock-set left">${dock('map','邮路地图','map')}${dock('wardrobe','变装衣橱','wardrobe')}</div>
      <div class="dock-set right">${dock('daily','每日特快','daily',p.lastDaily!==dateKey())}${dock('album','集邮册','book')}</div></div>
      <button class="pet" data-act="pet" type="button" title="和阿噗打招呼" aria-label="和阿噗打招呼"></button>`;
  }
  function decorView(decor,mode){
    const p=store.player,focus=mode==='courier';
    document.body.dataset.mode='decor';
    const lockSeason=decor.season*3>cleared(p),lockFriend=decor.friend*3>stamps(p);
    const selected=focus?decor.friend:decor.season;
    const names=focus?guideNames:biomes.map(b=>b.name);
    const items=names.map((name,i)=>{
      const locked=i*3>(focus?stamps(p):cleared(p));
      const src=focus?birdCard(renderer,i):islandCard(renderer,levels[[0,4,7,9][i]]);
      const text=locked?I('LockSimpleF')+(focus?i*3+' 张邮票':'第 '+i*3+' 关'):i===selected?I('CheckCircleF')+' 已选':'可用';
      return B((focus?'friend:':'landscape:')+i,name,`<img draggable="false" alt="" src="${src}"><div>${name}<small>${text}</small></div>`,
        'region-'+Math.min(i,3)+(selected===i?' selected':'')+(locked?' preview':''));
    }).join('');
    const help=focus?['麦芽喜欢麦香，能闻到藏起来的邮票。','海盐听到海浪就会拍起翅膀。','枫栗的帽子上永远别着两颗红果子。','蓝莓戴着耳罩，也听得到你的脚步声。','集齐四季邮票的你，收到了星愿的邀请。'][selected]:
      ['第一封信，从开满雏菊的草坡寄出。','在海风里，等最后一艘小船归来。','屋旁的南瓜熟了，正好煮一锅甜汤。','雪一落下来，小窗里就亮起了暖灯。'][selected];
    const title=lockSeason?'通关 '+decor.season*3+' 关启用':lockFriend?'收集 '+decor.friend*3+' 枚邮票':'布置好了';
    menu.innerHTML=`<header class="decor-head">${ghost('back','返回','CaretLeft')}<nav>${B('garden','邮局布景',I('HouseF')+'邮局布景',focus?'':'active')}${B('courier','领航伙伴',I('BirdF')+'领航伙伴',focus?'active':'')}</nav>
        <span>${focus?I('StampF')+stamps(p):I('FlagF')+cleared(p)} / 12</span></header>
      <section class="display-case">
        <div class="decor-info"><strong>${names[selected]}</strong><span>${help}</span>
        ${B('follow','伙伴带路',I('BirdF')+'陪我送信<i class="switch '+(decor.guide?'on':'')+'"></i>','follow-switch')}</div>
        <div class="decor-row"><nav class="collection ${focus?'birds':''}">${items}</nav>
        ${B('keep-yard',title,title+I(lockSeason||lockFriend?'LockSimpleF':'Check'),'primary '+(lockSeason||lockFriend?'dim':''))}</div>
      </section>`;
  }
  const relayLink=()=>{
    const p=store.player;
    const week=p.weekly?.week===weekKey()?p.weekly:null;
    const msg=week?'本周最佳　'+n(week.score)+' 分':'每周一换新路线';
    return B('relay','云端接力',I('TrophyF')+'<strong>云端接力</strong><small>'+msg+'</small>'+I('CaretRight'),'relay-link');
  };
  function relayBoard(){
    const p=store.player,l=relay(),week=l.week,active=pendingLevel(p.run)?.relay;
    const top=store.users.filter(u=>u.weekly?.week===week).sort((a,b)=>b.weekly.score-a.weekly.score);
    const begin=active?ghost('begin:relay','从头挑战','ArrowCounterClockwise')+primary('resume-run','继续第 '+p.run.round+' 站','PlayF'):
      ghost('dress:relay','换装','CoatHanger')+primary('begin:relay','开始接力','PlayF');
    const end=new Date(Date.parse(week)+6*86400000).toISOString().slice(0,10);
    modal('relay',head('云端接力','TrophyF')+`<div class="relay-banner">${art('letter')}
      <div><small>${week.slice(5).replace('-','.')} — ${end.slice(5).replace('-','.')}　·　每周一更新</small><h3>${active?'已送达 '+(p.run.round-1)+' 站 · '+n(p.run.bank)+' 分':'第一站　'+biomes[l.region].name}</h3></div></div>
      <div class="relay-how"><span>${I('ClockF')}在倒计时结束前送达，每封飞信加 2 秒。</span>
      <span>${I('HeartF')}爱心带到下一站，带着邮票送达可补一颗。</span>
      <span>${I('LightningF')}越往后越快。每站送达就能存下积分和奖励。</span></div>
      <div class="board-title"><h4>本机周榜</h4><small>我的历史最高　${n(p.relayBest.score)} 分</small></div>
      <div class="rankings">${top.map((u,i)=>`<div class="ranking ${p===u?'mine':''}"><em>${i+1}</em>${portraitFor(u)}<b>${escapeText(u.name)}${p===u?' · 我':''}</b><small>${u.weekly.legs} 站</small><strong>${n(u.weekly.score)} 分</strong></div>`).join('')||'<p>本周还没人上榜。送达第一站，就能留下成绩。</p>'}</div>
      <footer>${begin}</footer>`,'relay-panel');
  }
  const isleImg=l=>`<img class="islet" draggable="false" alt="" src="${islandCard(renderer,l)}">`;
  function showMap(tab=Math.floor(store.player.selected/3)){
    const p=store.player,places=levels.slice(tab*3,tab*3+3);
    const path=`<svg class="flight-path" viewBox="0 0 900 375" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 254 C115 347 127 217 155 182 S245 32 359 99 S553 211 651 226 S757 128 914 112"/></svg>
      <svg class="flight-path folded" viewBox="0 0 322 366" preserveAspectRatio="none" aria-hidden="true"><path d="M-15 25 Q47 5 85 92 Q97 113 227 101 C337 91 274 201 205 215 S26 163 82 285 Q106 336 333 253"/></svg>`;
    const tracks=places.map(l=>{
      const id=l.id,r=p.records[id],locked=id>unlocked(p),aim=!locked&&p.selected===id;
      const progress=locked?I('LockSimpleF')+' 尚未解锁':r?medals(r.medals):'待投递';
      return B('choose:'+id,l.name,`<div class="location">${isleImg(l)}
        ${aim?art('letter','here'):''}
        <div class="pin"><strong><em>${num(id)}</em>${l.name}</strong><small>${progress}</small></div>
        </div>`,'waypoint '+(aim?'active':locked?'closed':'open'));
    }).join('');
    modal('map',`<header><h2>${I('MapTrifold')}邮路地图</h2><span class="atlas-total">${art('star')} ${totalMedals(p)} / 36</span>${tool('close','关闭','X')}</header>
      <nav class="route-tabs">${biomes.map((v,i)=>B('area:'+i,v.name,I(v.icon+(i===tab?'F':''))+v.name,i===tab?'selected':'')).join('')}</nav>
      <section class="atlas region-${tab}">
        <div class="vapour"></div><div class="vapour v2"></div><div class="vapour v3"></div>
        <div class="sun-disk"></div>${path}<div class="map-islands">${tracks}</div>
      </section>
      <footer><div class="progress-line"><strong>${cleared(p)} / 12 条邮路已送达</strong><i><b style="width:${cleared(p)/12*100}%"></b></i></div>${relayLink()}</footer>`,'map-panel');
  }
  function briefing(l){
    const p=store.player,info=l.daily?p.today?.date===l.id?p.today:null:p.records[l.id];
    const b=biomes[l.region];
    const target=targetTime(l);
    const borrow=l.daily&&pieces.get(l.loan)&&!p.owned.includes(l.loan);
    modal('brief',head(l.daily?'每日特快':'第 '+num(l.id)+' 关','Flag',l.daily?'close':'map')+`<div class="letter region-${l.region}">${l.daily?art('daily'):isleImg(l)}
      <div><small>${b.name} · ${l.daily?l.id:l.title}</small><h3>${l.daily?'今日特快':l.name}</h3></div></div>
      <p class="story">${l.story}</p>
      ${borrow?`<button id="borrow" data-act="borrow" aria-pressed="true">${pic(l.loan)}<span><strong>借穿 · ${pieces.get(l.loan).name}</strong> ${tag(powerFor(l.loan))}<small>穿着它找到邮票并送达，永久收入衣橱。</small></span>${I('CheckCircleF')}</button>`:''}
      <div class="goals">${['找齐飞信，送到红邮筒','收集支路上的纪念邮票',target+' 秒内送达'].map((s,i)=>`<span>${art('star')}${s}</span>`).join('')}</div>
      ${l.daily?`<p class="daily-offer">${p.lastDaily===l.id?'今日奖励已领取，继续挑战个人纪录':'今日首次限时送达，额外获得 '+coins(80)}</p>`:''}
      ${info?`<p>个人最高 ${n(info.score)} 分　最快 ${seconds(info.time)}</p>`:''}
      <footer>${ghost('dress:'+l.id,'换装','CoatHanger')}${primary('begin:'+l.id,'出发送信','PlayF')}</footer>`,'brief-panel');
  }
  function inspect(id){
    const p=store.player,b=pinFor(id);
    if(!b||sheet.dataset.panel!=='player')return;
    const chosen=p.badge===id,earned=b.earned(p);
    const have=Math.min(b.target,b.current(p)),width=100*have/b.target;
    const jump={map:'看邮路',wardrobe:'去衣橱',daily:'去特快',relay:'去接力'};
    for(const el of sheet.querySelectorAll('.achievement')){
      const mark=el.dataset.act.slice(8);
      el.setAttribute('aria-pressed',String(mark===id));
      el.classList.toggle('worn',mark===p.badge);
    }
    const text=earned?(chosen?'新航空信将印上徽章名':'可展示在头像和航空信上'):b.description;
    const act=earned?(chosen?ghost('pin:'+id,'取下','Minus'):primary('pin:'+id,'佩戴','MedalF')):
      ghost(b.destination,jump[b.destination],'ArrowUpRight');
    sheet.querySelector('.badge-detail').innerHTML=`${medallion(id,!earned)}<div class="badge-text">
      <div><b>${b.name}</b><em>${earned?I('CheckCircleF')+' 已获得':have+' / '+b.target}</em></div>
      <small>${text}</small>${earned?'':'<i><b style="width:'+width+'%"></b></i>'}
      </div>${act}`;
  }
  function syncPin(id){
    const p=store.player;
    for(const portrait of document.querySelectorAll('.face-wrap')){
      if(portrait.querySelector('.portrait')?.dataset.owner===p.id)portrait.outerHTML=portraitFor(p);
    }
    inspect(id);
    sheet.querySelector('[data-act="pin:'+id+'"]')?.focus({preventScroll:true});
  }
  function player(){
    const p=store.player,r=rank(p);
    const badges=awards.map(o=>{
      const earned=o.earned(p);
      const title=o.name+'，'+(earned?'已获得':o.description);
      return B('inspect:'+o.id,title,medallion(o.id,!earned)+'<span>'+ (o.id==='EnvelopeOpen'?'首封回信':o.name) +'</span>','achievement'+(earned?' earned':''));
    }).join('');
    modal('player',head('个人档案','UserCircle')+`<div class="id-card">${portraitFor(p)}<div><h3>${escapeText(p.name)} ${tool('rename','修改昵称','PencilSimple')}</h3>
      <p>Lv.${r.lv} · ${r.name} · <span>${r.rem} / ${r.max} 经验</span></p>
      <i class="level-ink"><b style="width:${100*r.rem/r.max}%"></b></i></div>${coins(p.coins)}</div>
      <div class="stats">${[[n(p.points),'累计积分'],[p.mail,'已寄信件'],[p.lastDay&&Date.parse(dateKey())-Date.parse(p.lastDay)<=86400000?p.streak:0,'连续天数'],[p.combo,'最佳连击']].map(([v,k])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div>
      ${relayLink()}<h4>邮差徽章　${awards.filter(a=>a.earned(p)).length} / ${awards.length}<small>点徽章查看进度</small></h4>
      <div class="achievements">${badges}</div><div class="badge-detail" aria-live="polite"></div>
      <footer>${ghost('profiles','切换存档','Users')}${primary('album','我的集邮册','BookOpen')}</footer>`,'player-panel');
    inspect(p.badge||awards.findLast(o=>o.earned(p))?.id||awards[0].id);
  }
  function profiles(){
    modal('profiles',head('本机存档','FloppyDisk','player')+`<p>进度自动保存在当前浏览器。更换浏览器或清理数据前，请先备份。</p>
      ${store.users.map((p,i)=>B('user:'+i,'切换到 '+escapeText(p.name),portraitFor(p)+'<span>'+escapeText(p.name)+'</span><small>Lv.'+rank(p).lv+' · '+n(p.points)+' 分</small>'+(p===store.player?I('Check'):' '),'user-row')).join('')}
      <div class="actions">${ghost('backup','备份当前','DownloadSimple')}${ghost('import','导入存档','UploadSimple')}</div>
      <footer>${primary('new-user','新建邮差','Plus')}</footer>`);
  }
  function nameBox(make){
    modal(make?'new-user':'rename',head(make?'新建邮差':'修改昵称','PencilSimple',make?'profiles':'player')+
      `<label>邮差昵称<input id="nickname" maxlength="10" autocomplete="off" placeholder="给自己起个名字" value="${make?'':escapeText(store.player.name)}"></label>
      <footer>${primary('save-name','保存','Check')}</footer>`);
  }
  function album(page='stamps'){
    const p=store.player,photos=page==='cards';
    const book=`<header><h2>${I('BookOpen')}集邮册</h2>${cleared(p)===12?'<span class="seal-gold">'+I('CrownF')+' 四季巡邮</span>':''}${tool('close','关闭','X')}</header>
      <nav class="book-tabs">${B('album','邮票与回信',I('Stamp')+'邮票与回信 <small>'+stamps(p)+'/12</small>',photos?'':'selected')}
      ${B('cards','明信片',I('Camera')+'明信片 <small>'+p.cards.length+'/24</small>',photos?'selected':'')}</nav>`;
    const printed=p.cards.map((card,i)=>{
      const l=levels[card.place];
      return `<article class="postcard-entry region-${l.region}">${B('snap:'+i,'打开'+l.name+'明信片',card.thumb?'<img alt="" draggable="false" src="'+card.thumb+'">':isleImg(l))}
      <div><strong>${l.name}</strong>${tool('remove-card:'+i,'移出邮册','Trash')}</div></article>`;
    }).join('');
    const cards=`<div class="print-grid">${printed}</div>`;
    const empty=`<div class="empty-book">${isleImg(levels[0])}<h3>第一张，从风车草坡出发</h3><p>给阿噗选个表情，写一句想寄出的话。<br>每到一个新地方，就多一处可以拍照的风景。</p></div>`;
    const stampsPage=`<div class="album">${levels.map(l=>{
      const r=p.records[l.id];
      const next=!r&&l.id===unlocked(p);
      const symbol=r?.stamp?pic(stampIds[l.id]):pic(stampIds[l.id])+'<i>'+I(r?'EnvelopeOpenF':next?'FlagF':'LockSimpleF')+'</i>';
      return B('read:'+l.id,l.name,`<div class="stamp region-${l.region} ${r?.stamp?'':'blank-print'}">${symbol}</div><small>${num(l.id)} · ${l.name}</small>`,r?'collected':next?'next-letter':'waiting');
    }).join('')}</div>`;
    const hint=photos?'点开明信片可以调整、另存或导出图片':'支路收集邮票，送达后点击邮票读回信';
    modal(photos?'cards':'album',book+(photos?printed?cards:empty:stampsPage)+
      `<footer><small>${hint}</small>${primary('camera','拍明信片','CameraF')}</footer>`,'album-panel');
  }
  function eraseCard(i){
    const o=store.player.cards[i];if(!o)return;
    modal('erase',head('移出这张明信片？','Trash','cards')+`<p>来自「${levels[o.place].name}」的明信片将从本机邮册中移除，已经下载的图片会保留。</p>
      <footer>${ghost('cards','取消')}${primary('erase-card:'+i,'确认移出','Trash')}</footer>`);
  }
  function read(l){
    const p=store.player,r=p.records[l.id];
    modal('read',head('来自'+l.name+'的回信','EnvelopeOpen','album')+
      `<article class="mail-card region-${l.region}">
      <div class="enclosed">${isleImg(l)}<div class="stamp ${r.stamp?'':'empty'}">${r.stamp?pic(stampIds[l.id]):I('Stamp')}</div></div>
      <div class="greeting"><b>给 ${escapeText(p.name)}：</b><p>${l.reply}</p><strong>${l.name} · ${l.title}</strong></div>
      <div class="postscript">${medals(r.medals)}<small>${r.stamp?'纪念邮票 · '+pieces.get(stampIds[l.id]).name:'支路上还有一枚邮票等你发现'}</small></div></article>
      <footer>${ghost('camera:'+l.id,'拍明信片','Camera')}${primary('choose:'+l.id,'再走一次')}</footer>`,'read-panel');
  }
  function settings(){
    const toggle=(key,name,value)=>B(key,name,`<span>${name}</span><i class="switch ${value?'on':''}"></i>`,'setting').replace('<button ','<button aria-pressed="'+String(value)+'" ');
    modal('settings',head('设置与玩法','GearSix')+`<div class="inline-options">${toggle('sound','音效',store.sound)}${toggle('music','音乐',store.music)}</div>${toggle('ghost','重玩时显示最快路线纸飞机',store.ghost)}
      <div class="inline-options visuals">${toggle('fine','精细光影',store.fine)}${toggle('reduce','减少动效',store.reduce)}</div>
      <h4>如何投递</h4>
      <p>沿着星星找到所有飞信，靠近红邮筒完成投递。绕到旁边的小岛找邮票，限时送达还能多拿一颗星。</p>
      <ul class="keys"><li><b>移动</b>方向键 / WASD，或拖动左侧摇杆</li><li><b>跳跃</b>空格键，跳过断桥与雨云</li>
      <li><b>冲刺</b>按 Shift 或 J 撞散雨云</li><li><b>视角</b>拖动画面转向，按 R 回正</li><li><b>暂停</b>按 Esc，或点右上角暂停</li></ul>
      <p>跌落或撞到雨云会失去一颗心。连续收 10 颗星后，下次冲刺会开启 5 秒双倍星分。点右上角小地图可以暂停，查看完整邮路。</p>
      <footer>${document.fullscreenEnabled?ghost('fullscreen',document.fullscreenElement?'退出全屏':'全屏','CornersOut'):''}${primary('player','个人档案','UserCircle')}</footer>`);
  }

  function wardrobe(w){
    close();document.body.dataset.mode='wardrobe';
    menu.innerHTML=`<div class="ward-head">${B('exit-ward','返回',I('CaretLeft')+'返回','ghost')}${coins(store.player.coins,'balance')}</div>
    <div class="ward-tools">${tool('zoom','查看细节','MagnifyingGlass','round')}${tool('spin','转身','ArrowClockwise','round')}${tool('pose','换个表情','Smiley','round')}${tool('camera','拍明信片','CameraF','round')}</div>
    <section class="closet"><header><h2>${I('CoatHanger')}变装衣橱</h2>${B('expand','展开衣橱',I('ArrowUp')+'展开','closet-size')}
      <div>${tool('revert','恢复出门装扮','ArrowCounterClockwise')}${tool('random','随机搭配','Shuffle')}${tool('favorite','收藏这套','Heart')}</div></header>
      <div id="tabs"></div><div id="search"></div><div id="grid"></div><div id="item"></div><footer id="wear"></footer></section>`;
    tab(w);
  }
  function expand(w){
    const btn=menu.querySelector('.closet-size'),el=menu.querySelector('.closet');
    el.classList.toggle('expanded',!!w.expanded);
    btn.innerHTML=w.expanded?I('ArrowDown')+'收起':I('ArrowUp')+'展开';
    btn.setAttribute('aria-expanded',String(!!w.expanded));
    btn.setAttribute('aria-label',w.expanded?'收起衣橱':'展开衣橱');
  }
  function tab(w){
    const tabs=[['body','衣服'],['city','城市'],['head','头饰'],['accessory','配饰'],['hand','手持'],['feet','鞋子'],['saved','收藏']];
    document.getElementById('tabs').innerHTML=tabs.map(([k,name])=>B('tab:'+k,name,name,w.tab===k?'selected':'')).join('');
    document.getElementById('search').innerHTML=w.tab==='city'?`<div class="search-line">
      <input type="search" autocomplete="off" placeholder="城市、款式或面料" aria-label="搜索城市衣服" id="query">
      ${B('available','只看已解锁','可穿')}${B('filter','按能力和款式筛选',I('DotsThree')+'筛选')}</div>`:'';
    grid(w);wInfo(w);
  }
  function cityOptions(p,f){
    const query=(document.getElementById('query')?.value||'').trim().toLowerCase();
    return cityItems.filter(q=>(!query||q.search.toLowerCase().includes(query))&&
      (!f.available||!lock(p,q))&&(!f.type||q.type===f.type)&&(f.power<0||powerFor(q.id)===f.power));
  }
  function filters(w){
    const f=w.draft;
    const pick=(k,label,current)=>B(k,label,label,current?'chosen':'');
    const types=[...new Set(cityItems.map(c=>c.type))];
    modal('filters',head('挑选城市装扮','CoatHanger')+`<h4>装扮能力</h4><div class="picks">${pick('power:-1','全部',f.power<0)}
      ${perks.map((v,i)=>pick('power:'+i,v[1],f.power===i)).join('')}</div>
      <h4>服装款式</h4><div class="picks">${pick('kind:','全部',!f.type)}${types.map(t=>pick('kind:'+t,t,f.type===t)).join('')}</div>
      <footer>${ghost('reset-filter','重置','ArrowCounterClockwise')}${primary('apply-filter','查看 '+cityOptions(store.player,f).length+' 件')}</footer>`,'filter-panel');
  }
  function grid(w,keep=false){
    const root=document.getElementById('grid'),p=store.player,y=keep?root.scrollTop:0;
    const flag=it=>lock(p,it)?I('LockSimpleF'):cost(p,it)?coins(cost(p,it)):'';
    if(keep&&w.tab!=='saved'&&root.dataset.tab===w.tab){
      // Preserve keyboard focus and scroll inertia while browsing hundreds of
      // city pieces. Only the old and new selections need a DOM change.
      const changed=new Set([...root.querySelectorAll('.garment.selected')]);
      for(const id of Object.values(w.look)){
        const next=root.querySelector('[data-act="try:'+id+'"]');if(next)changed.add(next);
      }
      for(const b of changed){
        const it=pieces.get(b.dataset.act.slice(4)),selected=w.look[it.slot]===it.id;
        b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));
        b.querySelector('i').innerHTML=selected?I('Check'):flag(it);
      }
      return;
    }
    root.dataset.tab=w.tab;
    root.className=w.tab==='saved'?'outfits':w.tab==='body'?'basics':w.tab==='city'?'local-styles':'';
    if(w.tab==='saved'){
      root.innerHTML=p.outfits.map((o,i)=>`<div>${B('outfit:'+i,'试穿搭配 '+(i+1),Object.values(o).map(pic).join(''))}${tool('remove:'+i,'移除这套收藏','X')}</div>`).join('')||'<p>穿好喜欢的衣服，点右上角爱心收藏整套搭配。</p>';
    }else{
      if(w.tab==='city'){
        document.querySelector('[data-act=available]').classList.toggle('on',w.filter.available);
        document.querySelector('[data-act=filter]').classList.toggle('on',w.filter.power>=0||!!w.filter.type);
      }
      const items=(w.tab==='city'?cityOptions(p,w.filter):regular.filter(q=>q.slot===w.tab))
        .sort((a,b)=>(Number(b.id===w.pin)-Number(a.id===w.pin))||(lock(p,a)-lock(p,b))||(cost(p,a)-cost(p,b)));
      const rack=items.map(it=>{
        const sel=w.look[it.slot]===it.id;
        const title=it.city?`<em>${it.city}</em>${it.title}`:it.name;
        return B('try:'+it.id,it.name,`${pic(it.id)}<small>${title}</small><i>${sel?I('Check'):flag(it)}</i>`,'garment '+(sel?'selected':''));
      }).join('');
      const looks=w.tab==='body'?`<div class="sets"><strong>${I('SparkleF')}一键搭配</strong>${B('go-city','浏览城市装扮',cityItems.length+' 件城市装扮'+I('CaretRight'))}</div>
        <div class="today-styles">${w.suggestions.map(({name,look},i)=>{
          const note=i===0?'冲刺更快恢复，沿途自动吸星':i===1?'空中再跳一次，过桥更轻松':'每日换一款，穿着它去寄信';
          return B('preset:'+i,name,`<div><strong>${name}</strong><small>${note}</small></div>
            <span>${[look.head,look.body,look.hand].map(pic).join('')}</span>${I('CaretRight')}`,'styled set-'+i);
        }).join('')}</div>`:'';
      root.innerHTML=rack+looks||'<p>没有符合条件的装扮，试试其他城市或筛选条件。</p>';
      for(const el of root.querySelectorAll('.garment'))el.setAttribute('aria-pressed',String(el.classList.contains('selected')));
    }
    root.scrollTop=y;
  }
  function wInfo(w){
    const it=pieces.get(w.last),p=store.player;
    const owned=Object.values(w.look).map(id=>pieces.get(id));
    const needed=owned.reduce((sum,it)=>sum+cost(p,it),0);
    const maxLock=Math.max(0,...owned.map(it=>lock(p,it)));
    const flags=[...powersFor(w.look)];
    const power=it?powerFor(it.id):-1;
    document.querySelector('#item').innerHTML=it?`<div><strong>${it.name}</strong>${tag(power)}</div><small>${perks[power][3]}${lock(p,it)?' · 通关 '+lock(p,it)+' 关解锁':''}</small>`:
      `<div><strong>已穿 ${owned.length} 件</strong>${flags.map(key=>tag(perks.findIndex(a=>a[0]===key))).join('')}</div><small>再次点选可以脱下，同类能力只生效一次。</small>`;
    const cta=maxLock?'需通关 '+maxLock+' 关':needed?'兑换并穿上 '+coins(needed):'穿好啦 '+I('Check');
    document.querySelector('#wear').innerHTML=ghost('abilities','能力 '+flags.length,'Sparkle')+B('wear','穿好啦',w.busy?'试穿中…':cta,'primary '+(w.busy||maxLock||needed>p.coins?'dim':''));
    menu.querySelector('.ward-head .coins').outerHTML=coins(p.coins,'balance');
  }
  function abilities(look){
    const powers=powersFor(look);
    modal('abilities',head('装扮能力','Sparkle')+`<p>每件单品自带一种能力。同类能力生效一次，不同能力可以同时使用。</p>
    <div class="goals">${perks.map(([k,name,icon,text],i)=>`<span>${tag(i)}${text}${powers.has(k)?I('CheckCircleF'):''}</span>`).join('')}</div>
    <footer>${primary('close','知道了','Check')}</footer>`);
  }
  function hud(run){
    close();document.body.dataset.mode='play';
    const {level,target,totalMail}=run.world,b=biomes[level.region];
    menu.innerHTML=`<div class="hud-top"><div class="hud-left">
      <div class="route-name">${I(b.icon+'F')}${level.relay?level.name:level.daily?'每日特快':num(level.id)+'　'+level.name}</div>
      <div id="lives"></div>
      <div id="score">0 分</div><div class="chain" id="chain" hidden><span id="combo"></span><i><b></b></i></div>
      <div id="bonus-clock" hidden></div>
    </div><div class="mission"><span>${art('letter')}<b id="count">0 / ${totalMail}</b></span>
      <span>${art('star')}<b id="collected">0</b></span>
      <span id="postmark">${I('StampF')}</span>
      <div id="clock"></div></div>
      <div class="hud-right">${tool('north','视角回正','CompassF','round')}${tool('pause','暂停','PauseF','round')}</div>
    </div>
    <div id="marker">${I('ArrowUp')}<span></span></div>
    ${B('route-view','暂停并查看完整邮路','<canvas id="radar" width="256" height="256" aria-label="邮路小地图"></canvas>','chart-button')}
    <div id="hint"></div><div id="praise"></div>
    <div id="pad"><i></i>${I('CaretLeft')}${I('CaretRight')}</div>
    <div id="buttons">${B('dash','冲刺',I('LightningF')+I('StarF')+'<span>冲刺</span><b>Shift</b>','dash')}
    ${B('jump','跳跃',I('ArrowUp')+'<span>跳跃</span><b>空格</b>','jump')}</div>
    <div class="lesson" id="intro"><div class="order">${art('letter')}${run.mail===totalMail?'飞信收齐，前往红邮筒':run.mail?'继续投递 · 还差 '+(totalMail-run.mail)+' 封飞信':level.daily?'今日特快 · 找回 '+totalMail+' 封飞信':'收齐 '+totalMail+' 封飞信，送到红邮筒'}</div>
    ${level.story&&!level.daily&&!run.elapsed&&!run.ghost?'<div class="request">'+level.story+'</div>':''}
    <small><span class="desktop"><kbd>WASD</kbd> / 方向键移动　<kbd>空格</kbd> 跳跃　<kbd>Shift</kbd> 冲刺</span><span class="mobile">左手移动　·　右手跳跃和冲刺</span></small>
    <small>${level.relay?'倒计时 '+target+' 秒，每封飞信加 2 秒':run.ghost?'蓝色纸飞机会沿你的最快路线飞行':run.elapsed>0?'从最近的浮岛继续，移动后恢复计时':'移动后开始计时，目标 '+target+' 秒'}</small></div>`;
    return new Meter(menu,run);
  }
  function pause(run){
    const {level,totalMail,target}=run.world;
    modal('pause',head('暂时停靠','PauseF','continue')+
      `<div class="course-let"><h3>${level.name}</h3><small>${n(run.points+(level.bank||0))} 分</small></div>
      <canvas id="course" width="864" height="302" aria-label="完整路线图"></canvas>
      <div class="map-key"><span>${I('NavigationArrowF')}我</span><span>${I('EnvelopeF')}飞信</span><span>${I('StampF')}邮票</span><span>${I('CloudRainF')}雨云</span><span>${I('MailboxF')}终点</span></div>
      <div class="goals"><span>${art('letter')} 飞信　${run.mail} / ${totalMail}</span><span>${I('StampF')} 纪念邮票　${run.stamp?'已找到':'去支路看看'}</span>
      <span>${I('Clock')} ${level.relay?'剩余 '+seconds(run.limit-run.elapsed):seconds(run.elapsed)+' / '+target+' 秒'}</span></div>
      <p>${run.bright?'双倍星分还剩 '+Math.ceil(run.bright*10)/10+' 秒。':run.ready?'下次冲刺可开启 5 秒双倍星分。':'连续收 10 颗星，再冲刺可开启 5 秒双倍星分。'}进度会留在最近的浮岛上。${level.relay?'重新挑战会从第一站出发。':''}</p>
      <footer>${ghost('exit','回邮局','House')}${tool('retry','重新挑战','ArrowCounterClockwise')}${primary('continue','继续','PlayF')}</footer>`,'pause-panel');
    courseChart(document.getElementById('course'),run,0,true);
  }
  function delivering(){
    document.body.dataset.mode='delivering';
    menu.innerHTML=`<div class="delivering">${B('skip','跳过投递动画','跳过'+I('CaretRight'),'round')}</div>`;
  }
  function itemized(r){
    const fixed=r.mail*200+Number(r.stamp)*300+r.rings*120+r.clears*80;
    const hearts=r.win?r.hearts*50:0,stars=r.points-fixed-r.speed-hearts-r.doubled;
    const rows=[
      ['StarF','收星与连击',r.stars+' 颗',stars],
      ['LightningF','双倍星分','额外奖励',r.doubled],
      ['EnvelopeF','回收飞信',r.mail+' 封',r.mail*200],
      ['StampF','纪念邮票',r.stamp?'已获得':'未找到',r.stamp?300:0],
      ['SparkleF','穿过星环',r.rings+' 次',r.rings*120],
      ['CloudRainF','冲散雨云',r.clears+' 朵',r.clears*80],
      ['ClockF','提前送达','每秒 12 分',r.speed],
      ['HeartF','剩余爱心',r.hearts+' 颗',hearts]
    ];
    const best=r.level.relay?store.player.relayBest.score:r.level.daily?store.player.today?.score:store.player.records[r.level.id]?.score;
    const hint=r.doubled?'双倍时间内的额外分数已计入本次投递。':'连续收 10 颗星，下次冲刺可获得 5 秒双倍星分。';
    modal('receipt',head('投递明细','Notebook','settled')+`<article class="receipt">
      <div><span>${r.level.name}<small>${seconds(r.time)} · 最高 ${r.combo} 连击</small></span><strong>${n(r.points)} 分</strong></div>
      ${rows.map(([icon,name,v,points])=>`<div class="line ${points?'':'blank'}">${I(icon)}<span>${name}</span><small>${v}</small><b data-points="${points}">+${n(points)}</b></div>`).join('')}
      <div class="earnings">${coins(r.coins+(r.bonus||0))}<span>+${r.exp} 经验</span><span>${r.level.relay?'接力纪录':'个人最高'} ${n(best||0)} 分</span></div>
      </article><p>${r.win?hint:'这次投递没有完成，分数和奖励未计入档案。'}</p>
      <footer>${primary('settled','返回结算','Check')}</footer>`,'receipt-panel');
  }
  function result(r){
    const p=store.player;
    document.body.dataset.mode='result';
    menu.innerHTML='';
    const info=B('breakdown','投递明细','<strong>'+(r.level.relay?'+':'')+n(r.points)+' 分</strong>'+I('Info'),'score-link');
    const shoot=r.win?tool('camera:'+(r.level.region*3+r.level.variant),'拍明信片','CameraF','souvenir'):'';
    if(r.level.relay){
      const legs=r.level.round-Number(!r.win);
      const title=r.win?'接力成功！':r.timeout?'时间到啦':'先歇一歇';
      const msg=r.win?(r.healed?'邮票为你补了一颗心。':'')+'下一站 · '+biomes[relay(legs+1).region].name+'，还剩 '+Math.min(r.hearts+Number(r.healed),3)+' 颗心。':
        '已送达的站点都保留了积分和星币。'+(r.timeout?'收集飞信能延长倒计时。':'带着邮票送达可以补一颗心。');
      modal('result',`<div class="settle"><small>云端接力 · 第 ${r.level.round} 站 · ${seconds(r.time)}</small>
        <h2>${title}</h2><div class="relay-total">${I('TrophyF')}<strong>${n(r.total)} 分</strong><span>已送达 ${legs} 站</span></div>
        ${r.win?`<div class="tally">${info}${coins(r.coins)}<span>+${r.exp} 经验</span></div>`:''}
        <p>${msg}</p><small>${r.best?'刷新个人纪录　':''}历史最高 ${n(p.relayBest.score)} 分</small>
        <footer>${tool('finish-home','回邮局','House')}${ghost('finish-board','周榜','Trophy')}${shoot}${r.win?primary('resume-run','下一站'):primary('retry','从头挑战','ArrowCounterClockwise')}</footer></div>`,'result-panel');
      return;
    }
    const award=r.gift||r.fresh&&stampIds[r.level.id];
    const reveal=award?B('reward','试穿 '+pieces.get(award).name,pic(award)+'<span><small>'+(r.gift?'特快赠礼':'城市新装')+'</small><strong>'+pieces.get(award).name+'</strong></span><b>试穿</b>'+I('CaretRight'),'reveal'):'';
    const final=r.level.id===11&&r.fresh;
    const gifts=[];
    if(r.scenery)gifts.push(biomes[r.scenery].name);
    if(r.partner)gifts.push('伙伴「'+guideNames[r.partner]+'」');
    const extra=gifts.length?B('prize','查看新解锁的邮局奖励',I('GiftF')+'解锁 '+gifts.join('、')+I('CaretRight'),'prize'):'';
    const title=final?'四季巡邮达成！':r.win?(r.medals===3?'完美投递！':'信件已送达！'):'先歇一歇';
    const badges=r.win?`<div class="result-stars">${[true,r.stamp,r.fast].map((ok,i)=>`<div>${ok?art('star'):I('StarF')}<small>${['送达','邮票','限时'][i]}</small></div>`).join('')}</div>`:'';
    modal('result',`<div class="settle"><small>${r.level.name} · ${seconds(r.time)}</small><h2>${title}</h2>${badges}
      <div class="tally">${info}${r.win?coins(r.coins+r.bonus)+'<span>+'+r.exp+' 经验</span>':''}</div>
      ${r.win?`<p>${final?'亲爱的'+escapeText(p.name)+'，十二封信都已送到。你的明信片有了四季专属金色邮戳。':r.level.reply}</p><small>${[r.best?'个人新纪录':'',r.levelUp?'升到 Lv.'+rank(p).lv:'',r.bonus?'特快奖励 +80':'',...r.awards.map(a=>a.name)].filter(Boolean).join(' · ')}</small>`:
      '<p>冲刺可以撞散雨云。穿上柠檬雨靴能抵挡一次伤害，带上小熊热气球可以在空中再跳一次。</p>'}
      ${extra}${reveal}<footer>${tool('finish-home','回邮局','House')}${r.win?tool('retry','再玩一次','ArrowCounterClockwise'):ghost('dress:'+r.level.id,'换装','CoatHanger')}
      ${shoot}${!r.win?primary('retry','再试一次'):r.level.daily||r.level.id===11?primary('finish-album','看集邮册','BookOpen'):primary('next','下一关')}</footer>
      </div>`,'result-panel');
  }
  function replaceRun(l){
    modal('replace',head('开始新邮路','MapTrifold')+'<p>还有一次未完成的投递。开始「'+l.name+'」会替换这次中途进度，已通关的纪录和衣橱都会保留。</p><footer>'+ghost('resume-run','继续上次')+primary('replace:'+l.id,'开始新邮路')+'</footer>');
  }
  return {home,toast,modal,isleImg,decorView,filters,showMap,relayBoard,briefing,player,inspect,syncPin,profiles,nameBox,album,eraseCard,read,settings,wardrobe,expand,tab,grid,wInfo,abilities,hud,pause,delivering,result,itemized,close,replaceRun,menu,sheet};
}


class Meter{
  constructor(menu,run){
    this.run=run;
    for(const node of menu.querySelectorAll('[id]'))this[node.id]=node;
    this.dash=menu.querySelector('.dash');
    this.bar=this.chain.querySelector('b');
    this.timer=menu.querySelector('#bonus-clock');
    this.last=-10;this.until=0;
    this.arrows=this.marker.querySelector('svg');this.place=this.marker.querySelector('span');
  }

  say(text){
    this.praise.textContent=text;this.until=this.run.elapsed+1.5;
  }
  update(stage){
    const r=this.run,w=r.world,t=r.elapsed;
    const write=(e,s)=>{if(e.textContent!==String(s))e.textContent=s;};
    this.intro.hidden=r.started;
    if(this.last<0||this.hp!==r.lives||this.ward!==r.guard){
      this.hp=r.lives;this.ward=r.guard;
      this.lives.innerHTML=I('HeartF').repeat(r.lives)+'<span>'+I('HeartF').repeat(3-r.lives)+'</span>'+(r.guard?I('CloudSunF'):'');
    }
    if(this.points!==undefined&&r.points>this.points&&!document.body.classList.contains('simple-motion')){
      this.score.getAnimations().forEach(a=>a.cancel());
      this.score.animate([{transform:'scale(1.14)',color:'#ffe379'},{transform:'scale(1)'}],{duration:235,easing:'ease-out'});
    }
    this.points=r.points;
    write(this.score,n((w.level.bank||0)+r.points)+' 分');write(this.count,r.mail+' / '+w.totalMail);write(this.collected,r.stars);
    this.chain.hidden=r.combo<2;
    write(this.combo,r.combo+' 连击');
    this.bar.style.transform='scaleX('+Math.min(1,r.streak/2.4)+')';
    this.timer.hidden=!r.ready&&!r.bright;
    this.timer.className=r.bright?'active':'';
    write(this.timer,r.bright?'星分 ×2 · '+(Math.ceil(r.bright*10)/10).toFixed(1)+'s':'冲刺得双倍星分');
    this.dash.classList.toggle('armed',r.ready);
    this.dash.classList.toggle('shine',!!r.bright);
    write(this.clock,w.level.relay?'剩 '+Math.ceil(Math.max(0,r.limit-t))+' s':Math.floor(t)+' s / '+w.target+' s');
    this.clock.className=(w.level.relay?r.limit-t<=6:t>w.target)?'overtime':'';
    this.postmark.className=r.stamp?'got':'';
    this.praise.className=t<this.until?'show':'';
    this.dash.classList.toggle('cold',r.cool>0);
    write(this.dash.querySelector('span'),r.cool?(Math.ceil(r.cool*10)/10).toFixed(1):r.ready?'双倍':'冲刺');
    if(t-this.last>.05||!r.started){
      courseChart(this.radar,r,stage.angle);this.last=t;
    }
    const target=r.target(),h=r.hero;
    const dx=target.x-h.x,dz=target.z-h.z;
    const delta=Math.hypot(dx,dz);
    const point=stage.project(target,target===w.end?3.48:2.38);
    const W=innerWidth,H=innerHeight;
    const top=W<730?111:H<550?73:107;
    const edge=point.behind||point.x<54||point.x>W-54||point.y<top||point.y>H-115;
    const a=Math.atan2(dx,-dz)+stage.angle;
    let x=edge?Math.min(W-65,Math.max(65,W*.5+Math.sin(a)*W*.53)):point.x;
    const anchor=stage.project(target,1.37);
    if(edge&&Math.abs(x-anchor.x)<78&&Math.abs(top-anchor.y)<54)x+=x>W/2?-88:88;
    x=Math.min(W-58,Math.max(x,58));
    let y=edge?Math.min(H-126,Math.max(top,H*.51-Math.cos(a)*H*.51)):point.y;
    // Keep course guidance outside the mini-map and score in narrow views.
    if(y<182&&W<=700){
      if(W<360||x<172||x>W-149){x=W*.5;y=H<500?144:179;}
    }else if(y<top+116&&x>W-195)x=Math.max(W*.5,W-196);
    this.marker.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;
    this.marker.hidden=delta<2.8;
    this.arrows.style.transform='rotate('+(edge?a:Math.PI)+'rad)';
    write(this.place,(target===w.end?'邮筒':target.r?'沿桥':'飞信')+' '+Math.ceil(delta)+' m');
    let prompt='';
    if(!r.stamp&&w.pickups.some(p=>p.type==='stamp'&&Math.hypot(h.x-p.x,h.z-p.z)<13))prompt='紫色标记是支路邮票';
    if(w.pickups.some(p=>p.type==='ring'&&!p.taken&&p.y<3&&Math.hypot(h.x-p.x,h.z-p.z)<5.7))prompt='跳进金色星环，加 120 分';
    if(w.springs.some(p=>Math.hypot(h.x-p.x,h.z-p.z)<5.2))prompt='踩上弹跳花，向前飞跃';
    if(w.hazards.some(p=>!p.cleared&&Math.hypot(h.x-p.x,h.z-p.z)<6.3))prompt='跳过雨云，也能冲刺撞散它';
    for(const b of w.bridges){
      if(b.style==='gap'&&Math.hypot(h.x-(b.a.x+b.b.x)/2,h.z-(b.a.z+b.b.z)/2)<5.5)prompt='前方断桥，起跳！';
    }
    write(this.hint,r.started?prompt:'');
  }
}

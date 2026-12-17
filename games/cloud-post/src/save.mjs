import {dateKey,daily,levels,cap,weekKey,relay} from './journey.mjs';
export const firstLook={head:'beret',body:'denim',feet:'rain',accessory:'satchel'};
const start=['wand','handsuitcase','handballoon','sunflower','straw','sailor','gingham','boots','sneakers','scarf','cap','camera','pack','cape','coat',...Object.values(firstLook)];
const key='apu.cloudpost.player.1';
export const stampIds=['city022','city308','city330','city240','city149','city497','city537','city009','city356','city056','city318','city323'];
const ranks=['见习邮差','花田邮差','空中信使','邮路向导','首席信使','邮局长','星空邮使','云端领航员'];
export function rank(p){
  let rem=p.exp,lv=1;
  while(rem>=100+lv*25){rem-=100+lv*25;lv++;}
  return {lv,name:ranks[Math.min(ranks.length-1,Math.floor(lv/2))],rem,max:100+lv*25};
}
export const guideNames=['麦芽','海盐','枫栗','蓝莓','星愿'];
export const cleared=p=>Object.keys(p.records).length;
export const totalMedals=p=>Object.values(p.records).reduce((a,v)=>a+v.medals,0);
export const stamps=p=>Object.values(p.records).filter(r=>r.stamp).length;
export const unlocked=p=>Math.min(cleared(p),levels.length-1);
// Badge IDs are stable across reordering. Conditions, progress bars and
// the eligibility check when importing a save share one source of truth.
const award=(id,name,description,current,target,destination)=>({
  id,name,description,current,target,destination,earned:p=>current(p)>=target
});
export const awards=[
  award('EnvelopeOpen','第一封回信','首次成功投递',p=>p.deliveries,1,'map'),
  award('Heart','毫发无伤','带着三颗爱心送达',p=>Number(p.flawless),1,'map'),
  award('Star','连星成串','连续收集 15 颗星星',p=>p.combo,15,'map'),
  award('Stamp','集邮新手','收集 3 枚主线邮票',stamps,3,'map'),
  award('MagicWand','百变达人','通过兑换或特快获得 5 件装扮',p=>p.owned.length,5,'wardrobe'),
  award('CalendarCheck','风雨无阻','连续 3 天完成投递',p=>p.bestStreak,3,'daily'),
  award('Lightning','闪电特快','限时完成一次每日特快',p=>Number(!!p.lastDaily),1,'daily'),
  award('MapTrifold','四季巡游','送完全部 12 条邮路',cleared,12,'map'),
  award('PaperPlaneTilt','穿越四季','一次接力连续送达 4 站',p=>p.relayBest.legs,4,'relay'),
  award('Trophy','金牌邮差','主线收齐 36 颗星',totalMedals,36,'map')
];
export const pinFor=id=>awards.find(o=>o.id===id);
export const price=item=>start.includes(item.id)?0:({head:40,accessory:55,hand:45,body:25,feet:35})[item.slot]||40;
const regionOrder=new Map();
export function indexCities(all){
  const ids=[...new Set([...stampIds,...all.map(x=>x.id)])];
  for(let k=0;k<ids.length;k++){
    if(k<stampIds.length)regionOrder.set(ids[k],k+1);
    else regionOrder.set(ids[k],Math.floor((k-stampIds.length)%13));
  }
}
export function lock(p,item){
  const n=regionOrder.get(item.id);
  if(n!==undefined)return n<=cleared(p)?0:n;
  return 0;
}
export const cost=(p,item)=>regionOrder.has(item.id)||p.owned.includes(item.id)?0:price(item);
export function newPlayer(name='小邮差'){
  return {id:crypto.randomUUID(),name,look:{...firstLook},coins:0,points:0,exp:0,combo:0,mail:0,
    deliveries:0,records:{},owned:[],outfits:[],cards:[],streak:0,bestStreak:0,lastDay:'',lastDaily:'',today:null,
    selected:0,season:0,friend:0,badge:'',guide:true,flawless:false,run:null,relayBest:{score:0,legs:0},weekly:null};
}
const safeTrace=s=>typeof s==='string'&&s.length<=6500&&s.length%4===0&&/^[A-Za-z0-9+/]*={0,2}$/.test(s)?s:'';
const number=(n,max=1e8)=>Number.isFinite(n)?cap(Math.floor(n),0,max):0;
const day=str=>/^\d{4}-\d\d-\d\d$/.test(str)?String(str):'';
export const safeName=name=>typeof name==='string'?Array.from(name.trim().replace(/[\u0000-\u001f<>]/g,'')).slice(0,10).join(''):'';
export const shelfSize=24;
export const cleanNote=s=>typeof s==='string'?Array.from(s.replace(/[\u0000-\u001f\u007f<>]/g,'')).slice(0,22).join(''):'';
function readCard(o,items){
  if(!o||!day(o.day)||!safeName(o.name)||!Number.isInteger(o.place)||!levels[o.place])return null;
  const look={};
  // A postcard may show a borrowed uniform or a fitting-room look.
  // It is never used as the list of clothes owned by the player.
  for(const id of Object.values(o.look||{})){
    const item=items.get(id);if(item)look[item.slot]=id;
  }
  const thumb=typeof o.thumb==='string'&&o.thumb.length<=24000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(o.thumb)?o.thumb:'';
  return {place:o.place,pose:number(o.pose,5),frame:number(o.frame,2),turn:cap(+o.turn||0,-Math.PI,Math.PI),
    zoom:cap(+o.zoom||1,.86,1.29),friend:number(o.friend,4),look,name:safeName(o.name),day:o.day,text:cleanNote(o.text),gold:o.gold===true,badge:pinFor(o.badge)?.id||'',thumb};
}
export function validate(data,items,backup=false){
  if(!data||typeof data!=='object'||!safeName(data.name)||!data.records||typeof data.records!=='object')throw Error('存档格式不正确');
  const p=newPlayer(safeName(data.name));
  if(!backup&&typeof data.id==='string'&&/^[\w-]{10,48}$/.test(data.id))p.id=data.id;
  for(const key of ['coins','points','exp','combo','mail','deliveries','streak','bestStreak'])p[key]=number(data[key]);
  p.flawless=!!data.flawless;
  p.relayBest={score:number(data.relayBest?.score),legs:number(data.relayBest?.legs)};
  if(data.weekly?.week===weekKey())p.weekly={week:weekKey(),score:number(data.weekly.score),legs:number(data.weekly.legs)};
  for(const l of levels){
    const r=data.records[l.id];if(!r)break;
    p.records[l.id]={medals:1+Number(!!r.stamp)+Number(!!r.fast),stamp:!!r.stamp,fast:!!r.fast,
      score:number(r.score),trace:safeTrace(r.trace),time:cap(+r.time||9999,.01,9999)};
  }
  p.selected=Math.min(number(data.selected),unlocked(p));
  p.season=Math.min(number(data.season,3),Math.floor(cleared(p)/3));
  p.friend=Math.min(number(data.friend,4),Math.floor(stamps(p)/3));
  p.guide=data.guide!==false;
  p.lastDay=day(data.lastDay);p.lastDaily=day(data.lastDaily);
  if(data.today?.date===dateKey())p.today={date:data.today.date,trace:safeTrace(data.today.trace),score:number(data.today.score),time:cap(+data.today.time||9999,.1,9999)};
  p.owned=Array.isArray(data.owned)?[...new Set(data.owned.filter(id=>items.has(id)&&!regionOrder.has(id)&&price(items.get(id))))]:[];
  if(pinFor(data.badge)?.earned(p))p.badge=data.badge;
  function look(o){
    const outfit={};
    if(o&&typeof o==='object')for(const id of Object.values(o)){
      const item=items.get(id);
      if(!item||lock(p,item)||cost(p,item))continue;
      outfit[item.slot]=id;
    }
    return outfit;
  }
  if(data.look)p.look=look(data.look);
  if(Array.isArray(data.outfits))p.outfits=data.outfits.slice(0,10).map(look);
  if(Array.isArray(data.cards))p.cards=data.cards.slice(0,shelfSize).map(o=>readCard(o,items)).filter(Boolean);
  for(const card of p.cards)if(!pinFor(card.badge)?.earned(p))card.badge='';
  const r=data.run;
  if(r&&((Number.isInteger(r.id)&&r.id>=0&&r.id<=unlocked(p))||r.id===dateKey()||r.id==='relay'&&r.week===weekKey())&&Array.isArray(r.taken)){
    const outfit=look(r.look);
    if(r.id===dateKey()){
      const item=items.get(daily().loan);
      if(item&&r.look?.[item.slot]===item.id)outfit[item.slot]=item.id;
    }
    p.run={id:r.id,look:outfit,trace:safeTrace(r.trace),elapsed:cap(+r.elapsed||0,0,86400),
      checkpoint:number(r.checkpoint,15),lives:Math.max(1,number(r.lives,3)),guard:!!r.guard,points:number(r.points),
      combo:number(r.combo,200),ready:!!r.ready,bright:cap(+r.bright||0,0,5),
      doubled:number(r.doubled),clears:number(r.clears),cool:cap(+r.cool||0,0,3),
      storms:Array.isArray(r.storms)?r.storms.slice(0,32).filter(i=>Number.isInteger(i)&&i>=0&&i<32):[],
      chain:number(r.chain,200),timer:cap(+r.timer||0,0,2.4),taken:r.taken.slice(0,200).map(i=>number(i,200))};
    if(r.id==='relay')Object.assign(p.run,{week:r.week,round:Math.max(1,number(r.round)),bank:number(r.bank)});
  }
  return p;
}
export function openStore(items){
  let saved=true,data;
  try{data=JSON.parse(localStorage.getItem(key));}catch{saved=false;}
  let users=[];
  if(Array.isArray(data?.users)){
    for(const user of data.users.slice(0,20)){
      try{users.push(validate(user,items));}catch{saved=false;}
    }
  }
  if(!users.length)users=[newPlayer()];
  return {users,player:users.find(p=>p.id===data?.current)||users[0],
    sound:data?.sound!==false,music:data?.music!==false,ghost:data?.ghost!==false,
    fine:data?.fine!==false,reduce:data?.reduce??(globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches||false),
    get saved(){return saved;},
    write(){
      const data={current:this.player.id,users:this.users,sound:this.sound,music:this.music,ghost:this.ghost,fine:this.fine,reduce:this.reduce};
      try{
        localStorage.setItem(key,JSON.stringify(data));
        saved=true;
      }catch{
        // Drop regenerable JPEG previews first, keeping every recipe and score.
        try{localStorage.setItem(key,JSON.stringify(data,(k,v)=>k==='thumb'?undefined:v));saved=true;}
        catch{saved=false;}
      }
      return saved;
    }
  };
}
export function record(p,res,mail,date=dateKey()){
  p.run=null;
  if(!res.win)return;
  const {level,coins,points,exp,time,stamp,combo,fast,hearts}=res;
  const prevRank=rank(p).lv,oldStamps=stamps(p);
  const before=awards.map(a=>a.earned(p));
  if(p.lastDay!==date){
    p.streak=Date.parse(date)-Date.parse(p.lastDay)===86400000?p.streak+1:1;
    p.bestStreak=Math.max(p.streak,p.bestStreak);p.lastDay=date;
  }
  let bonus=0;
  if(level.relay){
    const {week,round}=level;
    const score=res.total;
    res.best=score>p.relayBest.score;
    p.relayBest={score:Math.max(score,p.relayBest.score),legs:Math.max(round,p.relayBest.legs)};
    if(!p.weekly||p.weekly.week!==week||score>p.weekly.score)p.weekly={week,score,legs:round};
    // Clearing a station secures its rewards immediately. A player can
    // leave on the celebration screen without losing the next departure.
    p.run={id:'relay',week,round:round+1,bank:score,look:{...res.look},elapsed:0,
      lives:Math.min(3,hearts+Number(stamp)),trace:'',checkpoint:0,points:0,combo:0,taken:[]};
  }else if(level.daily){
    const today=p.today?.date===level.id?p.today:null;
    res.best=!today||today.score<points;
    if(stamp&&Object.values(res.look).includes(level.loan)&&!p.owned.includes(level.loan)){
      p.owned.push(level.loan);res.gift=level.loan;
    }
    p.today={date:level.id,trace:!today||time<today.time?res.trace:today.trace,time:Math.min(time,today?.time??Infinity),score:Math.max(points,today?.score||0)};
    if(fast&&p.lastDaily!==level.id){bonus=80;p.lastDaily=level.id;}
  }else{
    const old=p.records[level.id];
    res.best=!old||points>old.score;
    const gotStamp=stamp||!!old?.stamp,gotFast=fast||!!old?.fast;
    p.records[level.id]={trace:!old||time<old.time?res.trace:old.trace,medals:1+Number(gotStamp)+Number(gotFast),stamp:gotStamp,fast:gotFast,
      time:Math.min(time,old?.time??Infinity),score:Math.max(old?.score||0,points)};
    p.selected=Math.min(level.id+1,unlocked(p));
    res.fresh=!old;
    if(res.fresh&&[2,5,8].includes(level.id))res.scenery=(level.id+1)/3;
    if(stamps(p)>oldStamps&&stamps(p)%3===0)res.partner=stamps(p)/3;
  }
  p.exp+=exp;p.points+=points;p.coins+=coins+bonus;
  p.combo=Math.max(p.combo,combo);p.flawless||=hearts===3;
  p.deliveries++;p.mail+=mail;
  res.bonus=bonus;
  res.levelUp=rank(p).lv>prevRank;
  res.awards=awards.filter((a,i)=>a.earned(p)&&!before[i]);
}
export function snapshot(run,look){
  const {elapsed,world,checkpoint,lives,guard,points,bestCombo}=run;
  const {week,round,bank}=world.level;
  return {id:world.level.id,week,round,bank,trace:btoa(run.trace),elapsed,checkpoint:checkpoint.id,lives,guard,points,combo:bestCombo,look,
    ready:run.ready,bright:run.bright,doubled:run.doubled,clears:run.clears,cool:run.cool,chain:run.combo,timer:run.streak,
    storms:world.hazards.flatMap((h,i)=>h.cleared?[i]:[]),
    taken:world.pickups.flatMap((p,i)=>p.taken?[i]:[])};
}
export function pendingLevel(r){
  if(!r)return null;
  if(r.id==='relay')return r.week===weekKey()?relay(r.round,r.bank,r.lives,r.week):null;
  return typeof r.id==='string'?(r.id===dateKey()?daily():null):levels[r.id];
}
export function resume(run,r){
  const {world,hero}=run;
  for(const i of r.taken){
    const p=world.pickups[i];if(!p||p.taken)continue;
    p.taken=true;
    if(p.type==='mail')run.mail++;
    else if(p.type==='star')run.stars++;
    else if(p.type==='ring')run.rings++;
    else run.stamp=true;
  }
  for(const i of r.storms||[])if(world.hazards[i])world.hazards[i].cleared=true;
  run.cool=Math.min(run.charge,r.cool||0);
  run.trace=atob(r.trace||'');run.elapsed=r.elapsed;run.lives=r.lives;if(r.elapsed>0)run.guard=r.guard;run.points=r.points;run.bestCombo=r.combo;
  run.bright=r.bright||0;run.ready=!!r.ready;run.doubled=r.doubled||0;run.clears=r.clears||0;
  run.combo=r.chain||0;run.streak=r.timer||0;
  run.checkpoint=world.islands[r.checkpoint]||world.start;
  if(r.elapsed>0){hero.x=run.checkpoint.x;hero.z=run.checkpoint.z;}
  run.invincible=1.5;
}

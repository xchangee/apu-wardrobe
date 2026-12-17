export const biomes=[
  {name:'春风花田',icon:'Flower',sky:['#209be1','#9fe7f7','#ffedbb'],fog:'#fffae1',turf:'#97cd60',rim:'#58a753',soil:'#c98b56',grass:'#5aac52',leaves:['#56b86a','#9fda54','#239f76'],flowers:['#fffbea','#ff95ac','#ffca21'],roof:'#e45936',trail:'#ffda94'},
  {name:'珊瑚海湾',icon:'Waves',sky:['#087dcc','#54d9f1','#fffbdb'],fog:'#d3fcff',turf:'#ffdf94',rim:'#ffb76b',soil:'#cf8556',grass:'#54c593',leaves:['#2db594','#98d854','#36cf9a'],flowers:['#fffefd','#ff7877','#ffab23'],roof:'#16b5be',trail:'#ffefbd'},
  {name:'枫糖山谷',icon:'Leaf',sky:['#806ed4','#ff9f76','#ffda94'],fog:'#ffdca4',turf:'#ffbc4a',rim:'#d37439',soil:'#a15540',grass:'#cf8534',leaves:['#f57036','#ffad30','#ed5040'],flowers:['#f7ff92','#fff4ca','#ff5960'],roof:'#a73336',trail:'#ffe39f'},
  {name:'极光雪乡',icon:'Snowflake',sky:['#101259','#434997','#87caeb'],fog:'#aea1f3',turf:'#e7f8ff',rim:'#98c7fe',soil:'#747abe',grass:'#8fb7fb',leaves:['#358b9d','#6766a7','#50abaa'],flowers:['#f1deff','#f7affb','#8efff3'],roof:'#8d559e',trail:'#b8e3ff'}
];
const letters=[
  ['风车草坡','第一封信','请把蒲公英的种子，寄给住在风里的朋友。','风把信吹到了窗台。明年春天，这里也会开满小黄花。'],
  ['雏菊岔路','双生花','两朵雏菊住在不同的岛上，替它们交换一张春天的照片吧。','照片拼在一起，原来我们看的是同一片天空。'],
  ['云上秋千','会飞的约定','小燕子把地址写在云背上。借着弹跳花的力气追上它吧。','秋千的另一边一直空着，等你来一起荡。'],
  ['汽水浅滩','海盐汽水','寄给远航的小船。信封里装着一声冰块的叮当响。','汽水还是凉的，连海风都尝到了柠檬味。'],
  ['贝壳双湾','潮声来信','收齐两座小岛的贝壳信，听听大海今天说了什么。','我把耳朵贴上去，听到了你在桥上跑过的脚步声。'],
  ['灯塔航线','点亮灯塔','守塔人把星光缝在邮票上，请在云雾散开前送达。','最后一艘小船也回家了。谢谢你送来的光。'],
  ['蜂蜜斜坡','一勺秋天','小熊的早餐少了一点甜。去枫叶深处找回它的配方。','原来秋天的味道，是一勺蜂蜜加一个大大的拥抱。'],
  ['南瓜环岛','晚餐请柬','热汤已经煮好，藏在山谷里的朋友还没收到请柬。','每把小凳子都坐满啦，我们也给你留了一碗。'],
  ['落日长桥','最后一片叶','给没有见过秋天的雪人，寄去一片最红的枫叶。','我把它别在胸前。白色的冬天也有了颜色。'],
  ['初雪松林','雪花邮戳','第一场雪落在松针上。把这份安静寄去远方。','我小心打开信，看见六角形的星星落在手心。'],
  ['月亮回廊','晚安曲','收集散落在浮岛上的音符，给睡不着的小鲸唱一首歌。','海面上升起一串气泡。小鲸已经做了一个甜甜的梦。'],
  ['北极星之约','给小邮差','最后一封信没有写收件人，只有一对橙色小芽。','亲爱的阿噗，谢谢你走过四季。明天，云上还有新的来信。']
];
export const levels=letters.map(([name,title,story,reply],i)=>({id:i,name,title,story,reply,region:Math.floor(i/3),variant:i%3,seed:175+i*71}));
export const two=x=>String(x).padStart(2,'0');
export const cap=(v,min,max)=>Math.min(max,Math.max(min,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function random(seed){
  let s=seed>>>0;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
}
export function dateKey(time=Date.now()){
  return new Date(time+28800000).toISOString().slice(0,10);
}
const loanPool='rosebuds butterfly cherry daisychain mushroom aviator sailorhat cloche newsboy witch shortcake pudding bunnybonnet pumpkin macaron tiara seashell moon plumfan koi cherryPurse lilyCollar moonWatch foxWrap tulipBasket regatta pearlShell morpho roseSash rabbitPouch collegeTie trailPack jadeKnot cloudPurse snowMantle acornCharm koiPouch berryBib sunCorsage starGazer handtulips handkoi handpinwheel handhydrangea handbutterfly handgelato handboba handdango handcandy handpopsicle handbasket handlantern handwatering handradio handmoonbell handrocket handmicrophone handwhale rally court orbit trek skate ballet oxford loafer pearl tartan meadow fraise iris lotus apiary cub penguin tabby frog panda'.split(' ');
export function daily(date=dateKey()){
  const seed=Math.round(Date.parse(date+'T00:00:00Z')/86400000);
  return {id:date,name:'今日特快',title:'限时邮差',region:seed%4,variant:seed%3,seed:seed*7919,daily:true,loan:loanPool[seed*23%loanPool.length],
    story:'每天一条新航线。在目标时间内送达，赢取今日首份特快奖励。',reply:'今天的邮件已全部签收。明天同一时间，换一片天空再见。'};
}
// Everyone on this device sees the same course for a given week and leg.
// The season turns each Monday at midnight in China, like the daily route.
export function weekKey(date=dateKey()){
  const t=Date.parse(date+'T00:00:00Z');
  return new Date(t-((new Date(t).getUTCDay()+6)%7)*86400000).toISOString().slice(0,10);
}
export function relay(round=1,bank=0,hearts=3,week=weekKey()){
  const epoch=Date.parse(week+'T00:00:00Z')/86400000;
  const seed=(Math.imul(epoch,48271)+Math.imul(round,7867))>>>0;
  const region=(epoch+round+1)%4,variant=round===1?0:seed%3;
  return {id:'relay',relay:true,name:'接力第 '+round+' 站',title:'云端接力',region,variant,seed,round,bank,hearts,week};
}
export const perks=[
  ['rush','疾风','Lightning','冲刺冷却缩短至 1.8 秒'],
  ['guard','晴天','Heart','抵挡一次雨云或跌落伤害'],
  ['pull','星引','Star','自动吸取 3.5 米内的星星'],
  ['float','轻盈','Wind','能在空中再跳一次'],
  ['bonus','丰收','Coins','送达时额外获得 25% 星币']
];
const groups=[
  'aviator cap handrocket handpinwheel court rally skate sneakers orbit trailPack handradio handmicrophone',
  'rain frog boots trek penguin knit bunnybonnet coat snowMantle scarf foxWrap pack handwatering',
  'wand moonbell handmoonbell moon starGazer handlantern moonWatch tiara pearlShell cloudPurse handwhale',
  'straw iris ballet morpho handballoon rosebuds butterfly seashell cloche cape handbutterfly bunny',
  'denim satchel beret sailor gingham cardigan'
];
export function powerFor(id){
  if(!id)return -1;
  const index=groups.findIndex(list=>list.split(' ').includes(id));
  if(index>=0)return index;
  return Array.from(id).reduce((n,ch)=>n*31+ch.charCodeAt(0)>>>0,0)%perks.length;
}
export const powersFor=look=>new Set(Object.values(look).filter(Boolean).map(id=>perks[powerFor(id)][0]));

// Coordinates are in metres. All crossings share the same support tests for
// physics, star placement, the mini-map and the visible planks.
export function targetTime(level){
  const {region:r,variant:v}=level;
  if(level.relay)return Math.max(10,27-Math.floor((level.round-1)*1.5))+v;
  return level.daily?32+v*4:[32,41,48][v]+r*3+(r>1&&v===0?5:0);
}
export function layOut(level){
  const rand=random(level.seed),r=level.region,v=level.variant,daily=level.daily;
  const side=(level.seed%2?1:-1);
  const islands=[],bridges=[],pickups=[],hazards=[],springs=[];
  const add=(x,z,radius=4.8,kind='green')=>{
    const point={x:x*side,z:-z,r:radius,id:islands.length,kind};
    islands.push(point);return point;
  };
  const start=add(0,0,5,'start');
  const star=(pos,y=.75)=>pickups.push({...pos,y,type:'star'});
  const pickup=(pos,type,y)=>pickups.push({x:pos.x,z:pos.z,y,type});
  const storm=(pos,a=0,reach=1.9)=>{
    const h={origin:pos,x:pos.x,z:pos.z,phase:rand()*6.28,speed:1.25+r*.29+rand()*.35,dx:Math.cos(a)*reach,dz:Math.sin(a)*reach};
    hazards.push(h);
  };
  const connect=(a,b,style='wood',width=3.55-r*.23)=>{
    const length=distance(a,b),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
    const from=a.r-.63,to=length-b.r+.63;
    const link={from,to,a,b,dx,dz,length,width,style};
    bridges.push(link);
    const point=(u,x=0)=>({x:a.x+dx*u-dz*x,z:a.z+dz*u+dx*x});
    const n=Math.max(3,Math.round((length-2.4)/2.03));
    for(let i=1;i<=n;i++){
      const u=1.2+(length-2.4)*i/(n+1);
      const peak=style==='gap'&&Math.abs((from+to)/2-u)<1.75;
      star(point(u,style==='wood'?.28*Math.sin(i*1.5):0),peak?2.15:.77);
    }
    if(style==='spring'){
      springs.push({...point(from+.9),dx,dz});
    }
    if(style==='gap'||style==='spring'||(style==='cloud'&&b.kind!=='stamp'&&r>0)){
      const u=style==='spring'?from+.9+4.76:(from+to)/2;
      pickups.push({...point(u),y:style==='spring'?4.07:2.27,angle:Math.atan2(dx,dz),type:'ring'});
    }
    if(style==='storm')storm(point(.5*(to+from)),Math.atan2(-dx,dz),width*.76);
    return link;
  };
  const letter=(p,x=0,z=0)=>pickup({x:p.x+x*side,z:p.z+z},'mail',1.37);
  const seal=(base,dir,x=10.7)=>{
    const island=add((base.x*side)+x*dir,-base.z+1,3.1,'stamp');
    connect(base,island,'cloud',2.55);
    pickup(island,'stamp',1.23);
    for(const sign of [-1,1])star({x:island.x,z:island.z+sign*1.65});
  };
  const sway=()=>rand()*3-1.5;
  let end;
  if(daily||level.relay){
    // Build a fresh slalom every local day. The stamp branch goes towards
    // the outside of a bend, and wide landings separate successive hazards.
    const count=5+v,order=['wood','spring','gap','storm','cloud','storm','gap','wood'];
    const fork=2+Math.floor(rand()*(count-2));
    let prev=start;
    for(let i=1;i<=count+1;i++){
      const kind=i>count?'end':'green';
      const shift=cap(-prev.x*side*.45+rand()*18-9,-10,10);
      const next=add(cap(prev.x*side+shift,-10,10),-prev.z+13.6+rand()*2,kind==='end'?5.4:4.9,kind);
      const type=i===1?'wood':order[1+((level.seed%7+i-2)%7)];
      connect(prev,next,type,level.relay?Math.max(2.68,3.45-level.round*.06):3.05);
      if(level.relay&&i>1&&i<count&&i%2===0&&level.round>=3)storm({x:next.x,z:next.z-1.6},.25,2.73);
      if(kind==='green'){
        letter(next);
        if(i===fork)seal(next,next.x*side<0?-1:1);
      }
      prev=next;
    }
    end=prev;
  }else if(v===0){
    const a=add(sway(),14),b=add(7+sway(),27),c=add(-1+sway(),41);
    connect(start,a);
    connect(a,b,r>0?'storm':'wood');
    connect(b,c,r===0?'wood':r===1?'cloud':'gap');
    letter(a);letter(b);letter(c);
    seal(b,1);
    if(r>1){const t=add(-7,54);connect(c,t,'spring');letter(t);end=add(-3,68,5.5,'end');connect(t,end,'storm');}
    else{end=add(-6,55,5.5,'end');connect(c,end,r?'gap':'storm');}
    if(r>0)storm({x:a.x,z:a.z-2.3},.3,2.7);
    if(r===3)storm({x:c.x,z:c.z+.7},-.54,3.2);
  }else if(v===1){
    const a=add(sway(),13,5.5),l=add(-10+sway(),25),b=add(10+sway(),25),c=add(sway(),37,5.2);
    connect(start,a,r?'storm':'wood');connect(a,l,r>=2?'gap':'cloud');
    connect(a,b,r?'storm':'wood');connect(l,b,'spring',3.2);
    connect(l,c,'storm');connect(b,c,r>0?'gap':'wood');
    letter(l);letter(b);letter(c);seal(l,-1);
    if(r>0)letter(a);
    if(r>1)storm({x:c.x,z:c.z+1},.25,3.4);
    end=add(-3,52,5,'end');connect(c,end,r===3?'storm':'cloud');
  }else{
    const a=add(-6+sway(),13),b=add(-3,28),c=add(11,34),d=add(10+sway(),49);
    connect(start,a,'wood');connect(a,b,'spring');connect(b,c,'storm');
    connect(c,d,r?'gap':'cloud');letter(a);letter(b);letter(c);letter(d);
    seal(r%2?c:b,r%2?1:-1);
    const e=add(-4,56);connect(d,e,r>=2?'storm':'spring');
    if(r){letter(e);storm({x:e.x,z:e.z+1},.3,2.8);}
    if(r>=2)storm({x:a.x,z:a.z-2},.36,2.85);
    end=add(-6+sway(),70,5.5,'end');connect(e,end,r?'gap':'wood');
  }
  if(daily||level.relay)storm({x:end.x,z:end.z+2.3},0,3);
  if(level.relay)for(const h of hazards)h.speed*=1+Math.min(.4,(level.round-1)*.03);
  const count=type=>pickups.filter(p=>p.type===type).length;
  const target=targetTime(level);
  return {islands,bridges,pickups,hazards,springs,start,end,level,totalMail:count('mail'),totalStars:count('star'),target:Math.round(target)};
}
export function floorAt(world,p){
  for(const a of world.islands)if(distance(a,p)<a.r+.1)return a;
  for(const b of world.bridges){
    const x=p.x-b.a.x,z=p.z-b.a.z;
    const u=x*b.dx+z*b.dz;
    if(u<b.from||u>b.to||Math.abs(x*b.dz-z*b.dx)>b.width/2+.07)continue;
    if(b.style==='gap'&&Math.abs(u-(b.from+b.to)/2)<1.03)continue;
    return b;
  }
  return null;
}
const decay=(from,to,t)=>from+(to-from)*(1-Math.exp(-t));
// A personal time trial uses four bytes per sample, local to this profile.
// A 3-minute race fits in 6.4 KB. It never stores identity or input events.
const pace=.15;
function sample(h){
  const z=cap(Math.round((h.z+180)*100),0,65535);
  return String.fromCharCode(cap(Math.round(h.x*4)+128,0,255),z>>8,z&255,cap(Math.round((h.y+4)*22),0,255));
}
export function ghostAt(track,time){
  const i=Math.floor(time/pace);
  if(!track||i*4+7>=track.length)return null;
  const blend=time/pace-i;
  const value=k=>track.charCodeAt(i*4+k)*(1-blend)+track.charCodeAt(i*4+k+4)*blend;
  return {x:(value(0)-128)/4,z:(value(1)*256+value(2))/100-180,y:value(3)/22-4};
}
export class Journey{
  constructor(level,look,onEvent){
    this.world=layOut(level);
    this.look=look;this.trace='';this.ghost='';
    this.power=powersFor(look);
    this.onEvent=onEvent;
    this.hero={x:0,z:1,y:0,vx:0,vz:0,vy:0,yaw:Math.PI,grounded:true,dx:0,dz:-1};
    this.checkpoint=this.world.start;
    this.lives=level.hearts??3;this.guard=this.power.has('guard');this.charge=this.power.has('rush')?1.8:3;
    this.elapsed=this.stars=this.mail=this.combo=this.bestCombo=this.points=this.hits=0;
    this.boost=this.cool=this.invincible=this.streak=this.launch=this.coyote=this.buffer=0;
    this.ready=false;this.bright=0;this.doubled=0;this.clears=0;
    this.stamp=false;this.rings=0;this.finished=false;this.started=false;this.jumpCount=0;
  }
  get limit(){
    return this.world.target+(this.world.level.relay?2*this.mail:0);
  }
  target(){
    // Route through connected landing pads, never straight off the stamp spur.
    const w=this.world,h=this.hero;
    const best=new Map(),queue=[];
    const offer=(node,cost,first)=>{
      if((best.get(node)?.cost??Infinity)<=cost)return;
      const record={node,cost,first};
      best.set(node,record);queue.push(record);
    };
    const ground=floorAt(w,h)||this.checkpoint;
    if(ground.r)offer(ground,0,null);
    else for(const node of [ground.a,ground.b])offer(node,distance(h,node),node);
    while(queue.length){
      queue.sort((a,b)=>b.cost-a.cost);
      const {node,cost,first}=queue.pop();
      const letter=w.pickups.find(p=>!p.taken&&p.type==='mail'&&distance(p,node)<node.r);
      if(letter||node===w.end&&this.mail===w.totalMail){
        if(first&&first!==node&&distance(h,first)>2.7)return first;
        return letter||w.end;
      }
      for(const b of w.bridges){
        if(node!==b.a&&node!==b.b)continue;
        const next=node===b.a?b.b:b.a;
        offer(next,cost+(first?b.length:distance(h,next)),first||next);
      }
    }
    return w.end;
  }
  take(p){
    p.taken=true;
    let bonus;
    if(p.type==='star'){
      this.stars++;this.combo++;this.streak=2.4;
      this.bestCombo=Math.max(this.bestCombo,this.combo);
      bonus=10+Math.min(this.combo-1,10)*2;
      // A streak primes a single charge. The player decides where to
      // trigger it by dashing, without adding a third action button.
      if(this.bright>0){this.doubled+=bonus;bonus*=2;}
      else if(!this.ready&&this.combo%10===0){
        this.ready=true;this.onEvent('ready',p);
      }
    }else if(p.type==='ring'){bonus=120;this.rings++;}
    else if(p.type==='stamp'){this.stamp=true;bonus=300;}
    else{this.mail++;bonus=200;}
    this.points+=bonus;
    this.onEvent(p.type,p,bonus);
  }
  hit(fell){
    const h=this.hero;
    if(!this.invincible){
      if(this.guard){this.guard=false;this.onEvent('guard',h);}
      else{this.lives--;this.hits++;this.onEvent('hurt',h);}
      this.invincible=2.4;this.combo=0;
    }
    if(fell){
      const {x,z}=this.checkpoint;
      Object.assign(h,{x,z,y:.25,vx:0,vy:0,vz:0,grounded:false});
      this.boost=this.launch=0;this.jumpCount=0;
      this.onEvent('return',h);
    }
    if(!this.lives)this.finish(false);
  }
  finish(win){
    if(this.finished)return;
    this.finished=true;
    const {level}=this.world,target=this.limit;
    const fast=this.elapsed<=target;
    const speed=win?Math.max(0,Math.floor((target-this.elapsed)*12)):0;
    const medals=win?1+Number(this.stamp)+Number(fast):0;
    const coins=win?Math.floor((this.stars+15+medals*5)*(this.power.has('bonus')?1.25:1)):0;
    const points=this.points+speed+(win?this.lives*50:0);
    this.result={level,rings:this.rings,win,fast,medals,coins,points,speed,look:this.look,trace:this.elapsed<180?btoa(this.trace):'',stamp:this.stamp,stars:this.stars,combo:this.bestCombo,
      time:this.elapsed,hearts:this.lives,exp:win?Math.round(points/12):0};
    this.result.doubled=this.doubled;
    this.result.clears=this.clears;
    this.result.mail=this.mail;
    if(level.relay){
      this.result.total=level.bank+(win?points:0);
      this.result.timeout=this.elapsed>target;
      this.result.healed=win&&this.stamp&&this.lives<3;
    }
    this.onEvent('finish',this.result);
  }
  // No movement during the first look around. Semi-implicit Euler at 120 Hz.
  step(dt,input){
    if(this.finished)return;
    const h=this.hero,{hazards,pickups,springs,end}=this.world;
    let x=input.x||0,z=input.z||0,len=Math.hypot(x,z);
    if(!this.started){
      if(!len&&!input.jump&&!input.dash)return;
      this.started=true;
    }
    if(this.elapsed<180&&this.trace.length/4*pace<=this.elapsed)this.trace+=sample(h);
    this.elapsed+=dt;
    if(this.world.level.relay&&this.elapsed>this.limit){this.finish(false);return;}
    for(const key of ['boost','cool','launch','invincible','streak','buffer','coyote','bright'])this[key]=Math.max(0,this[key]-dt);
    if(!this.streak)this.combo=0;
    if(len>.05){
      // A thumbstick or 8-way keyboard should be able to follow a slightly
      // diagonal span. Blend only when already heading along a nearby bridge.
      const magnitude=Math.min(1,len);
      x/=len;z/=len;
      let best=.865,match;
      for(const b of this.world.bridges){
        const u=h.x-b.a.x,v=h.z-b.a.z;
        const along=u*b.dx+v*b.dz,off=u*b.dz-v*b.dx;
        if(along<1.8||along>b.length-1.8||Math.abs(off)>b.width*.5+1.02)continue;
        const dot=x*b.dx+z*b.dz;
        if(Math.abs(dot)>best){best=Math.abs(dot);match={b,sign:Math.sign(dot),off};}
      }
      if(match){
        const {b,sign,off}=match;
        const steer=cap(off*.44,-.54,.54);
        x=.13*x+.87*(sign*b.dx-steer*b.dz);
        z=.13*z+.87*(sign*b.dz+steer*b.dx);
      }
      const scale=Math.hypot(x,z);
      h.dx=x/scale;h.dz=z/scale;
      x=h.dx*magnitude;z=h.dz*magnitude;len=magnitude;
      // Turning sharply is an intentional brake, especially at a fork.
      if(this.boost>0&&this.boost<.19&&h.dx*this.dashX+h.dz*this.dashZ<.64)this.boost=0;
    }
    if(input.jump)this.buffer=.14;
    const canAir=this.power.has('float')&&this.jumpCount===1;
    if(this.buffer&&(h.grounded||this.coyote||canAir)&&h.y>=-.25){
      this.jumpCount=canAir?2:1;
      h.vy=canAir?7.9:8.9;
      h.grounded=false;
      this.buffer=this.coyote=0;
      this.onEvent('jump',h);
    }
    if(input.dash&&!this.cool&&h.y>=0){
      this.boost=.27;this.cool=this.charge;
      this.dashX=h.dx;this.dashZ=h.dz;
      if(this.ready){
        this.bright=5;this.ready=false;this.onEvent('light',h);
      }else this.onEvent('dash',h);
    }
    if(this.launch){h.vx=this.launchX;h.vz=this.launchZ;}
    else if(this.boost){h.vx=this.dashX*14;h.vz=this.dashZ*14;}
    else{
      const gain=dt*(h.grounded?16:9),speed=6.5/Math.max(1,len);
      h.vx=decay(h.vx,x*speed,gain);
      h.vz=decay(h.vz,z*speed,gain);
    }
    const angle=Math.atan2(h.vx,h.vz)-h.yaw;
    if(Math.hypot(h.vx,h.vz)>.34)h.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*20));
    h.x+=h.vx*dt;h.z+=h.vz*dt;
    const floor=floorAt(this.world,h),prevY=h.y;
    h.vy-=23.5*dt;h.y+=h.vy*dt;
    h.grounded=false;
    if(floor&&h.y<=0&&prevY>=-.14&&h.vy<=0){
      h.y=h.vy=0;h.grounded=true;this.coyote=.12;this.jumpCount=0;
      if(floor.r&&distance(h,floor)<floor.r*.72)this.checkpoint=floor;
      for(const s of springs){
        if(distance(h,s)<.86&&h.vx*s.dx+h.vz*s.dz>.6){
          h.vy=12.7;this.launch=.76;this.launchX=s.dx*9.6;this.launchZ=s.dz*9.6;
          this.coyote=0;h.grounded=false;this.jumpCount=1;
          this.onEvent('spring',h);break;
        }
      }
    }
    if(h.y< -3){this.hit(true);return;}
    for(const cloud of hazards){
      // Each storm is a one-time obstacle, just like a collectible. A
      // cleared bridge remains safe when travelling back from a stamp.
      if(cloud.cleared)continue;
      const u=Math.sin(this.elapsed*cloud.speed+cloud.phase);
      cloud.x=cloud.origin.x+cloud.dx*u;
      cloud.z=cloud.origin.z+cloud.dz*u;
      if(h.y>-.2&&h.y<1.05&&!this.invincible&&distance(h,cloud)<1.02){
        if(this.boost){cloud.cleared=true;this.points+=80;this.clears++;this.onEvent('clear',cloud,80);}
        else this.hit(false);
      }
      if(this.finished)return;
    }
    if(h.y<-.25)return;
    for(const p of pickups){
      if(p.taken)continue;
      const d=distance(h,p);
      if(p.type==='ring'){
        if(d<1.06&&Math.abs(h.y+.77-p.y)<.98)this.take(p);
      }else if(p.type!=='star'){
        if(d<1.62&&h.y<p.y+1.12)this.take(p);
      }else{
        const gap=Math.hypot(d,p.y-h.y-.77);
        if(gap<1.18)this.take(p);
        else if(gap<(this.power.has('pull')?3.5:1.87)||this.boost&&gap<2.75){
          const t=Math.min(1,dt*13);
          p.x+=(h.x-p.x)*t;p.z+=(h.z-p.z)*t;p.y+=(h.y+.8-p.y)*t;
        }
      }
    }
    if(this.mail===this.world.totalMail&&distance(h,end)<1.96&&h.y<2.3)this.finish(true);
  }
}

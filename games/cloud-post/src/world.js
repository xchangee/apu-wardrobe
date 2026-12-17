import * as T from 'three';
import {Art,mailbox,envelope,cottage,tree,bush,flower,fence,wild,balloon,windmill,beacon,harvest,snowFriend,parcel,wayPost} from './craft.js';
import {isle} from './craft.js';
import {courier,companion} from './carrier.js';
import {landmark,boat,snowGlobe} from './destinations.js';
import {biomes} from './journey.mjs';
const {sin,cos,PI}=Math;
const tau=2*PI;
const lerp=T.MathUtils.lerp;

export {sky as gradient} from './weather.js';
export function cloud(a,x,y,z,r,col='#fffef5',far=false){
  const R=a.rand;
  a.at(x,y,z,0,r,()=>{
    for(let i=0;i<7;i++){
      const h=i===3?1.41:.37+R()*.64;
      a.add('ball',col,(i-3)*.72,.28*h-.18,R()*.64,h*.94+.28,h*.8,h*.94,0,0,0,far?'silk':'lit');
    }
  });
}
export function ambient(a,b,world,span,addTurn){
  const R=a.rand;
  const night=b===biomes[3];
  for(let i=0;i<(world?63:25);i++){
    const r=1.32+R()*2.03,x=(i%2?-1:1)*(world?10+R()*39:2+R()*51);
    const y=world?-8.61+R()*3.1: -4+R()*6.8;
    const z=world?9-R()*span-18:-27-R()*30;
    cloud(a,x,y,z,r,night?'#c4b1fa':i%3?'#fffef7':'#edfeff',!world);
  }
  for(let i=0;i<(world?20:9);i++){
    const x=(i%2?-1:1)*(world?20+R()*14:1.9+R()*31);
    const y=-3.2+R()*5.5,z=world?-4-R()*span:-24-R()*13,r=1.2+R()*2.1;
    isle(a,b,x,y,z,r,1.42,false);
    tree(a,b,x-.15*r,y,z,.36*r,night?'fir':b===biomes[1]?'palm':'round');
    if(i%3===1&&(!world||b===biomes[0]))addTurn(windmill(a,b,x+.5*r,y,z+.19*r,r*.27));
  }
  if(!world){
    for(let i=0;i<12;i++){
      const x=(i%2?-1:1)*(6+R()*43),y=3.6+R()*6.4;
      cloud(a,x,y,-47-R()*14,R()*2+1.2,'#ffffff',true);
    }
    for(let i=0;i<13;i++){
      const x=(i-6)*6.4+R()*3;
      const s=2+R()*3.4;
      a.add('puff',i%2?'#46bba8':'#6acfae',x,-7,-29+R()*7,s,6+R()*4,s);
    }
  }
}
function grassBits(a,b,x,z,r,count=132){
  const R=a.rand;
  for(let k=0;k<count;k++){
    const t=R()*tau,v=Math.sqrt(R())*r*.97;
    const u=x+v*cos(t),w=z+v*sin(t);
    const s=(.033+R()*.08)*(r>6?1.5:1);
    const c=k%3===0?'#fff9bd':b.grass;
    a.add('bud',k%5===0?b.rim:c,u,.004,w,s,.008,s*.45,0,t);
    if(k%7===0){
      for(let n=-1;n<=1;n++)a.add('bud',n?b.rim:b.grass,u+s*n*.45,s*.53,w,s*.19,s*.92,s*.24,0,0,n*-.48);
    }
  }
}
function trail(a,b,x,z,u,v,w){
  const d=Math.hypot(u-x,v-z),rot=Math.atan2(u-x,v-z);
  const n=Math.ceil(d/.58);
  for(let i=0;i<=n;i++){
    const t=i/n,p=lerp(x,u,t),q=lerp(z,v,t);
    a.add('ball',b.trail,p,.002,q,w*(.89+.12*a.rand()),.014,.93*w,0,rot,0,'moss');
    for(let k=0;k<2;k++){
      const e=(a.rand()-.5)*1.74*w;
      a.add('bud',k?'#ffeeb7':'#edba73',p+cos(rot)*e,.017,q-sin(rot)*e,.043+a.rand()*.062,.007,.03,0,rot);
    }
  }
}
export function flags(a,start,end,n){
  const [x,y,z]=start,[u,v,w]=end;
  const f=t=>[lerp(x,u,t),lerp(y,v,t)-4*t*(1-t)*.57,lerp(z,w,t)];
  for(let i=0;i<n;i++){
    const [px,py,pz]=f((i+.5)/n);
    a.line('#976435',...f(i/n),...f((i+1)/n),.014);
    a.add('cone',['#fb5441','#fff1b0','#48ceb9','#ffb532','#ff9088'][i%5],px,py-.165,pz,.152,.193,.028,PI,Math.atan2(z-w,u-x),.17*cos(i));
  }
}
export function lobby(compact,region=0,uniform=0){
  const group=new T.Group(),b=biomes[region],a=new Art(245),rotors=[],floaters=[];
  const ratio=compact?.68:1;
  const shore=region===1,autumn=region===2,snow=region===3;
  const species=stock=>shore?'palm':snow?'fir':autumn?'round':stock;
  ambient(a,b,false,0,w=>rotors.push(w));
  const far=new Art(167);
  cloud(far,-4.64,2.817,-16.4,.86,snow?'#bbbfea':'#fffaf0',true);
  cloud(far,5.3,2.04,-14.6,1.22,snow?'#bbd5fa':'#fffdf4',true);
  // Detached forms in front of the high cloud bank.
  for(const [x,y,z,r] of [[-8.35,2.69,-15.1,1.9],[8.8,3.58,-17.7,2.1],[-17,3.2,-20,1.36]]){
    isle(far,b,x*ratio,y,z,r,1.24);
    for(let i=-1;i<=1;i++)tree(far,b,x*ratio+i*r*.56,y,z+i*.1,(i?.24:.43)*r,species('round'));
    if(x>0){
      if(shore)boat(far,x*ratio,y,z,.96);
      else if(snow)snowGlobe(far,x*ratio,y,z,.885);
      else rotors.push(windmill(far,b,x*ratio+.64,y,z+.4,.69));
    }
  }
  for(const [x,y,z,s,c] of [[-4.67,4.55,-9.5,.561,'#ff7942'],[6.98,5.14,-14,.417,'#16bdbc'],[13,4.5,-12,.66,'#ff6b6a'],[-15.5,5.8,-16,.44,'#ffb339']]){
    const art=new Art();
    if(snow){
      for(let j=0;j<5;j++){
        const a=j*2.399;
        art.add('star',j%2?'#fff6b8':'#ffca60',j*.529*sin(a),j*.457*cos(a),.326*j,.81*s,.83*s,.931*s,0,.219,a,'silk');
      }
    }else balloon(art,0,0,0,s,autumn?'#b94533':c);
    const g=art.done(false);g.position.set(x*ratio,y,z);
    floaters.push([g,y]);group.add(g);
  }
  const yard=new Art(63);
  isle(yard,b,0,-.003,-1,8.6,.85);
  grassBits(yard,b,0,0,7.4,snow?208:shore?370:800);
  trail(yard,b,0,-.41,1.08,5,1.35);
  trail(yard,b,-.02,-.48,-2.94*ratio,-2.5,1.09);
  yard.add('ball',b.trail,0,.005,0,1.68,.018,1.28,0,0,0,'moss');
  for(let j=0;j<17;j++){
    const t=2.4*j,r=.13+.1*Math.sin(j);
    yard.add('bud',snow?'#e9faff':j%2?'#ecbc77':'#ffefbe',1.47*cos(t),.024,1.18*sin(t),.09+r*.55,.016,.064,.04,0,t);
  }
  const hx=compact?-3.29:-4.98,hz=-5.14;
  cottage(yard,b,hx,0,hz,.885,.315);
  parcel(yard,-2.58,0,-1.17,.548,.175,0);
  parcel(yard,-2.63,.387,-1.147,.357,-.145,1);
  parcel(yard,-2.04,.015,-1.31,.353,-.316,2);
  for(const [x,y,z,s,k] of [[-7.12,0,-3.08,1.32,'round'],[-7.4,0,.05,1.36,'blossom'],[5.9,0,-3.9,1.41,'round'],[5.9,0,-.84,1.36,'blossom'],[7.2,0,.88,1.61,'round'],[-2.93,0,-6.4,.69,'round'],[6.22,0,2.23,.73,'round']])tree(yard,b,x*(compact?.82:1.114),y,z,s,species(k));
  for(const [x,z,s] of [[-1.9,-4,.6],[2.27,-4.4,.94],[4.66,-.8,1.38],[-5,-.6,.94],[-4.22,-1,.66],[3.44,-.466,.84],[-3.8,1,.75],[-5,1,1.14],[-1.23,-4.04,.41]])bush(yard,b,x,0,z,s);
  fence(yard,.45,-3.96,5.83,-1.48,7,1.23);
  fence(yard,-5.66,.12,-2.1,-1.71,5,1.15);
  fence(yard,-1.57,-3.85,.38,-3.83,3,.85);
  const mx=compact?1.48:2.12;
  mailbox(yard,mx,.02,compact?-2:-1.04,compact?.805:.97,-.31);
  parcel(yard,mx+.512,.02,compact?-1.63:-.519,.363,-.26,1);
  parcel(yard,mx+.968,.02,compact?-1.89:-.77,.55,.192,2);
  if(shore){
    yard.at(5.23,0,-5.95,-.13,.733,()=>beacon(yard,0,0));
    boat(yard,-2.58,.03,.418,.505);
    for(let j=0;j<29;j++){
      const x=(j%2?1:-1)*(1.48+yard.rand()*3.12),z=-1.17+yard.rand()*4.;
      const s=.095+.177*yard.rand();
      if(j%4===1)yard.add('star','#fc7744',x,.069,z,s,s,.12,-1.36,.22,j*.81);
      else{
        for(let k=-2;k<=2;k++)yard.add('bud',j%2?'#ffb0af':'#fff9ed',x+k*.271*s,.051,z+.14*s*Math.abs(k),.354*s,1.03*s,.328*s,1.46,0,-k*.293);
      }
    }
  }else if(autumn){
    landmark(yard,6,5.145,-5.17,1.33,rotors);
    for(const [x,z,r] of [[-2.38,-.17,.859],[-2.866,.377,.556],[2.747,.139,.678],[3.69,-1.19,.863],[-5.1,-1.3,.965]])harvest(yard,x,z,r);
    for(let i=0;i<35;i++){
      const sign=i%2?1:-1,x=sign*(1.86+yard.rand()*3.411),z=.21+yard.rand()*2.67;
      const rot=yard.rand()*5.6;
      for(let j=0;j<5;j++)yard.add('bud',i%2?'#ef732c':'#d3412d',x,.062,z,.069,.207,.036,1.45,0,rot+j*.96);
    }
  }else if(snow){
    snowFriend(yard,-2.44,.036,.936);
    snowGlobe(yard,4.72,-4.468,1.354);
    const pines=[[-4.695,-2.13,1.03],[-2.23,-3.84,.647],[3.64,-4.,.79],[5.89,-4.16,1.31]];
    for(const [x,z,r] of pines)tree(yard,b,x,0,z,r,'fir');
    for(let i=0;i<42;i++){
      const x=(i%2?1:-1)*(1.5+yard.rand()*3.5),z=-1.55+yard.rand()*4.36,s=.11+yard.rand()*.441;
      yard.add('puff','#fff9ff',x,.056,z,s,s*.6,s*.89);
      if(i%3===0)yard.add('star','#ffc04a',x,s*.7,z,s*.56,s*.56,s*.59,-.37,.26,i,'silk');
    }
    for(const side of [-1,1]){
      const pt=[side*1.12,2.72,-3.98],end=[side*5.51,3.78,-.5];
      for(let j=0;j<=24;j++){
        const f=j/24,args=[lerp(pt[0],end[0],f),lerp(pt[1],end[1],f)-sin(f*PI)*.702,lerp(pt[2],end[2],f)];
        yard.add('ball',j%2?'#ffa942':'#fff5ab',...args,j%2?.051:.091,undefined,undefined,0,0,0,'silk');
        if(j%6===3)yard.add('star','#ffe48c',args[0],args[1]-.194,args[2],.131,.131,.19,0,-.21,f,'silk');
      }
    }
  }else rotors.push(windmill(yard,b,4.55,0,-6.78,.887));
  const pole=compact?3.42:4.56;
  yard.add('tube','#ae6530',pole,1.78,-.16,.053,1.78,.053);
  yard.add('ball','#ffd563',pole,3.62,-.16,.11);
  flags(yard,[2.28,3.81,-6.42],[pole,3.58,-.16],8);
  flags(yard,[pole,3.58,-.16],[6.6,4.48,2.29],7);
  flags(yard,[-7,4.2,.7],[hx-1.4,3.46,hz+1],8);
  for(let i=0;i<(snow?14:shore?32:65);i++){
    const t=i*2.399,v=2.03+yard.rand()*4.74;
    const x=v*cos(t),z=v*sin(t);
    if((Math.abs(x)<1.66&&z>0)||z>4.42)continue;
    wild(yard,b,x,z,.7+yard.rand()*.53,9);
  }
  for(const side of [-1,1]){
    for(let j=0;j<(snow?5:shore?7:15);j++){
      const x=side*(1.42+yard.rand()*3.9),z=.65+yard.rand()*2.03;
      const s=.108+.133*yard.rand();
      flower(yard,x,0,z,s,b.flowers[j%3],.53,j*.185);
    }
  }
  const post=new Art();envelope(post,0,0,0,.4,0,true);
  const letter=post.done();letter.position.set(-1.69,1.88,-.44);letter.rotation.z=.19;
  if(compact){letter.position.x=-1.26;letter.position.z=-1.12;}
  const postie=courier(mx-.038,compact?1.497:1.802,compact?-2:-1.04,compact?.292:.366,uniform);
  group.add(postie.group,letter,...rotors,a.done(false),far.done(false),yard.done());
  return {group,update(t){
    postie.animate(t);
    letter.position.y=1.9+.103*sin(t*1.67);
    letter.rotation.y=.19+.33*sin(.81*t);
    for(const w of rotors)w.rotation.z=.32+t*.43;
    floaters.forEach(([g,y],k)=>{g.position.y=y+.22*sin(.59*t+k);g.rotation.z=.074*sin(.61*t+k);});
  }};
}
function bridge(a,b,link){
  const {a:p,b:q,from,to,width,style,dx,dz}=link;
  const count=Math.ceil((to-from)/.494),step=(to-from)/count,ang=Math.atan2(dx,dz);
  for(const [island,sign] of [[p,1],[q,-1]]){
    const span=island.r-1.06;
    trail(a,b,island.x,island.z,island.x+dx*sign*span,island.z+dz*sign*span,width*.39);
  }
  for(let j=0;j<count;j++){
    const u=from+step*(j+.5),x=p.x+dx*u,z=p.z+dz*u;
    if(style==='gap'&&Math.abs(u-(from+to)/2)<1.03)continue;
    if(style==='cloud'){
      a.add('ball','#effbff',x,-.251,z,width*.53,.271,.61,0,ang);
      for(let t of [-1,1])a.add('ball','#f7fcff',x+t*dz*width*.39,-.216,z-t*dx*width*.39,width*.19,.245,.39,0,ang);
      continue;
    }
    const w=width*.49+.07*sin(j*2.33);
    a.add('block',style==='gap'&&Math.abs(u-(from+to)/2)<1.71?'#f0763a':['#db8e48','#f2b264','#ffc574','#e79b52'][j%4],
      x,-.105,z,w,.106,step*.486,0,ang,0,'wood');
    for(let t of [-1,1]){
      const off=t*(w-.165),v=x+dz*off,y=z-dx*off;
      a.add('bud','#a5694a',v,.003,y,.043,.012,.043);
      if(j===0||j===count-1||j%5===2){
        a.add('tube','#985133',v,.04,y,.094,.33,.094);
        a.add('cylinder','#ffe395',v,.283,y,.11,.053,.11);
      }
      if(j>0&&!(style==='gap'&&Math.abs(u-.5*step-(from+to)/2)<1.38)){
        const d=t*width*.45;
        a.add('tube','#cd8950',x+dz*d-dx*step/2,.207,z-dx*d-dz*step/2,.025,step*.525,.025,PI/2,ang);
      }
    }
  }
}
function makeToken(key){
  const g=new Art();
  if(key==='mail')envelope(g,0,0,0,.94,0,true);
  if(key==='star'){
    g.add('star','#fc9518',0,0,0,.384,.384,.53);
    g.add('star','#ffdc22',0,0,.062,.34,.34,.374,0,0,0,'silk');
    g.add('ball','#fffab4',-.07,.15,.159,.044,.067,.015,0,0,-.32,'silk');
  }
  if(key==='ring'){
    g.add('ring','#ff891a',0,0,0,1.41,1.41,1.4);
    g.add('ring','#ffdf41',0,0,.035,1.35,1.35,1.42,0,0,0,'silk');
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      g.add('star','#fff5a2',1.27*sin(a),1.27*cos(a),.118,.124,.124,.16,0,0,a,'silk');
    }
  }
  if(key==='stamp'){
    g.add('block','#fffae9',0,0,0,.555,.68,.091);
    g.add('block','#cc549a',0,0,.095,.46,.59,.035);
    g.add('star','#ffe435',0,.04,.15,.347,.347,.3);
    for(let t of [-1,1])for(let i=-3;i<=3;i++)g.add('ball','#fff8d9',t*.537,i*.196,0,.088,.079,.084);
  }
  if(key==='storm'){
    for(let i=-1;i<=1;i++)g.add('ball',i?'#7669a3':'#685387',i*.455,i?-.106:.029,0,.534,.544-.112*Math.abs(i),.531);
    for(const d of [-1,1]){
      g.add('ball','#fff5f3',.236*d,0,.5,.096,.132,.054);
      g.add('ball','#31273c',.22*d,0,.543,.05,.079,.026);
      g.add('loaf','#412c59',.234*d,.125,.534,.149,.041,.034,0,0,.38*d);
      g.add('ball','#f690b1',.432*d,-.093,.461,.09,.047,.035);
    }
    g.add('block','#ffdd1e',0,-.51,.48,.077,.183,.065,0,0,-.33,'silk');
    g.add('block','#ffdc1e',-.07,-.74,.48,.078,.149,.045,0,0,-.6,'silk');
  }
  return g.done(false);
}
export function route(world,uniform=0,guide=true){
  const {islands,bridges,pickups,hazards,springs,level,end}=world;
  const b=biomes[level.region],group=new T.Group(),a=new Art(level.seed),R=a.rand;
  const rotors=[],tokens=[],bad=[];
  const backdrop=new Art(level.seed);
  ambient(backdrop,b,true,-end.z+37,w=>rotors.push(w));
  for(let i=0;i<6;i++)balloon(backdrop,(i%2?-1:1)*(10+R()*23),1+R()*5,-i*16,.65+R()*.41,i%2?b.roof:'#fa8b69');
  // Put the landmark clear of the playable bridges, visible from take-off.
  const destination=level.region*3+level.variant;
  const side=islands[1].x>0?-1:1;
  let closeX=side*11.47;
  const closeZ=islands[1].z-2.43;
  while(islands.some(p=>Math.hypot(closeX-p.x,closeZ-p.z)<p.r+6.4))closeX+=side*.71;
  isle(backdrop,b,closeX,.04,closeZ,3.32,1.3);
  landmark(backdrop,destination,closeX,closeZ,1.39,rotors);
  for(let i=0;i<9;i++){
    const a=i*tau/9;
    wild(backdrop,b,closeX+2.23*cos(a),closeZ+2.23*sin(a),1.44,4);
  }
  const local=courier(end.x-.041,2.648,end.z-.02,.52,level.region);
  const partner=guide?companion(world,uniform):null;
  if(partner)group.add(partner.group,partner.shadow);
  group.add(local.group,backdrop.done(false),...rotors);
  for(const p of islands){
    const {x,z,r}=p;
    isle(a,b,x,0,z,r,.964);
    grassBits(a,b,x,z,r,96);
    const links=bridges.filter(t=>t.a===p||t.b===p);
    for(let j=0;j<18;j++){
      const t=j*tau/18,dx=cos(t),dz=sin(t);
      if(links.some(e=>(e.a===p?1:-1)*(dx*e.dx+dz*e.dz)>.809))continue;
      const x1=x+(r-.46)*dx,z1=z+(r-.46)*dz;
      if(level.region===2&&j%4===1){
        harvest(a,x1,z1,.45+R()*.58);
      }else if(level.region===3&&j===9&&p.kind==='green'){
        snowFriend(a,x1,z1,.87);
      }else if(j%4===0&&Math.abs(dx)>.45&&r>4){
        tree(a,b,x1,0,z1,.74+R()*.21,['round','palm','round','fir'][level.region]);
      }else if(j%3===0)bush(a,b,x1,0,z1,.51+R()*.39);
      else wild(a,b,x1,z1,1,9);
    }
    if(p.kind==='end'){
      parcel(a,x+1.02,0,z+.71,.62,.38,1);
      parcel(a,x+1.095,.434,z+.71,.42,-.22,2);
      parcel(a,x+1.754,0,z+.52,.53,-.124);
      mailbox(a,x,0,z,1.46,-.14);
      fence(a,x-3.73,z-2,x+3.74,z-2,8);
      for(let t of [-1,1]){
        a.add('tube','#a46232',x+t*3,2,z-2,.08,2,.08);
        a.add('ball','#ffd53e',x+t*3,4,z-2,.139);
      }
      flags(a,[x-3,4,z-2],[x+3,4,z-2],14);
      if(level.region===1)beacon(a,x-2.55,z-3.03);
      else if(level.region===2){
        cottage(a,b,x-2.3,0,z-3.25,.73,.47);
        harvest(a,x+2.66,z-1.03,1.32);harvest(a,x+1.85,z-.67,.67);
      }else if(level.region===3){
        snowFriend(a,x-2.37,z-.7,1.14);snowFriend(a,x+2.26,z-.39,.84);
        tree(a,b,x-2.84,0,z-3.1,1,'fir');
      }else{
        const w=windmill(a,b,x-2.45,0,z-3.12,1.04);
        rotors.push(w);group.add(w);
      }
    }
  }
  for(const v of bridges){
    bridge(a,b,v);
    const {a:p,b:q,dx,dz,from,width,style}=v;
    const type=q.kind==='stamp'?'stamp':q.kind==='end'?'end':style==='gap'?'gap':'';
    if(type){
      const side=dx<-.45?-1:1,lip=from-.935,off=side*width*.56;
      wayPost(a,p.x+dx*lip-dz*off,p.z+dz*lip+dx*off,Math.atan2(-dx,-dz)*.56,type,1.12);
    }
    if(style==='gap'){
      for(const sign of [-1,1]){
        const angle=Math.atan2(dx,dz)+(sign>0?PI:0),u=(v.from+v.to)*.5+sign*1.584;
        for(const d of [-1,1]){
          a.add('loaf','#fff4bb',p.x+dx*u+d*dz*.256,.038,p.z+dz*u-d*dx*.256,.327,.026,.082,0,angle-.448*d,.0);
        }
      }
    }
  }
  for(const p of springs){
    for(let k=0;k<10;k++){
      const t=k*.2*PI;
      a.add('ball','#f36f5c',p.x+.736*cos(t),.133,p.z+.736*sin(t),.411,.163,.284,0,-t);
    }
    a.add('ball','#ffdb40',p.x,.186,p.z,.724,.22,.724);
    for(let s of [-1,1])a.add('block','#fffad9',p.x+.155*s,.416,p.z,.222,.03,.056,0,-.79*s);
  }
  const tokenGeo=new Map();
  for(const p of [...pickups,...hazards]){
    const key=p.type||'storm';
    if(!tokenGeo.has(key))tokenGeo.set(key,makeToken(key));
    const g=tokenGeo.get(key).clone();group.add(g);
    const rad=key==='star'?.409:1;
    const shadow=new Art();shadow.shade(0,0,rad,rad*.68);
    const sh=shadow.done(false);group.add(sh);
    const record={p,g,sh};
    if(key==='storm')bad.push(record);else tokens.push(record);
  }
  group.add(a.done(true));
  return {group,update(t,h,walking,clock=t,cheer=0,dt=0,angle=0,short=false){
    local.animate(clock,cheer);
    if(partner){
      partner.group.visible=partner.shadow.visible=walking;
      if(walking)partner.update(clock,dt,h,angle,short);
    }
    for(const w of rotors)w.rotation.z=.42+clock*.63;
    let i=0;
    for(const {p,g,sh} of tokens){
      const visible=walking&&!p.taken&&Math.abs(p.z-h.z)<37;
      g.visible=sh.visible=visible;
      if(!visible)continue;
      i++;
      g.position.set(p.x,p.y+sin(3*clock+i*.64)*.104,p.z);
      g.rotation.set(-.39,.47*sin(clock*2.16+i*.45),.12*sin(2*clock+i*.67));
      sh.position.set(p.x,.024,p.z);
      if(p.type==='ring'){
        g.rotation.set(0,p.angle,clock*.66);
        sh.visible=false;
      }
    }
    for(const {p,g,sh} of bad){
      g.visible=sh.visible=walking&&!p.cleared;
      g.position.set(p.x,.84+.124*sin(t*3.77),p.z);
      sh.position.set(p.x,.025,p.z);
      g.rotation.set(-.43,.18*sin(t*1.6),.14*sin(t*4.08));
    }
  }};
}
export {dissolve} from './craft.js';

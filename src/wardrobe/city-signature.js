import * as T from 'three';
import {textile} from './city-drape.js';
import {shade,ball} from './tailor.js';
import {panel,sew} from './sewing.js';
import {cord,floss,stitch,seq,sides,blend,push,facing,tau} from './city-seams.js';
import {pocket,clothBow,needle,frog,tassel,milk,gold,ivory} from './city-needle.js';
const {PI,abs,max,min,pow,cos,sin,sqrt}=Math;
const under=new Set([1,4,8,16,17,22,27,29,34,35,38,39,40,41,43,46,58,59,61,62,63,64,65,66,69,71,73,80,82,88,89,91,100,105,115,117,124,135,136,137,149,151,152,159,168,169,170,176,188,210,213,223,227,228,233,234,245,250,261,267,276,283,286,290,291,301,302,303,304,305,306,307,308,309,310,311,312,316,319,320,321,322,323,324,326,327,328,330,331,333,334,335,337,340,341,342,344,345,347,348,349,350,351,352,353,354,355,356,357,358,359]);
// The later travel photographs use separately devised pattern pieces.
const travelPrints=new Set([]);
export const recutFront=n=>n>360?!travelPrints.has(n):under.has(n);

function egg(B){
  const {g,patch,tack,at,mat,tilt}=B;
  const shell=mat('#fce4c6','flannel','恐龙蛋壳贴布'),freckle=mat('#e5a869','satin','蛋壳绣点');
  const coords=(u,v,h=0)=>{
    const k=2*u-1,a=abs(k);
    const x=400+k*(158-25*(2*v-1)**2);
    const z=min(1,abs(a-.511)*1.95);
    const yTop=91-54*z+35*a**7;
    const yHem=240-57*a**1.91;
    const y=yTop+(yHem-yTop)*v;
    return [x,y,.026+.018*(1-a*a)*sin(v*PI)+h];
  };
  patch(shell,(u,v)=>coords(u,v),.032,48,22);
  const thread=floss('#ca9263');
  for(const v of [.062,.939])tack(thread,u=>coords(.027+.946*u,v,.0029),32,.00225);
  for(const u of [.027,.973])tack(thread,v=>coords(u,.066+.864*v,.0029),10,.00225);
  const ecru=floss('#ffe6c2');
  for(const u of [.004,.996])B.line(ecru,v=>coords(u,v,.0014),.00268,29);
  for(const v of [.008,.992])B.line(ecru,u=>coords(u,v,.0014),.00268,69);
  for(const [u,v] of [[.121,.438],[.212,.572],[.802,.464],[.902,.358]]){
    const [x,y,z]=coords(u,v,.0045);
    const mount=new T.Group();g.add(mount);
    mount.position.set(...at(x,y,z));
    mount.rotation.set(0,tilt(x,y),u>.5?-.22:.28,'YXZ');
    const pin=ball(mount,freckle,[0,0,0],[.0178,.0239,.007]);
    shade(pin,(_,y,z)=>.804+.136*z+.05*y);
    // Satin fill, with each pass turning down around the padded dot.
    const strand=floss('#e7ac71');
    for(let i=-8;i<=8;i++){
      const w=i/8.51,l=sqrt(1-w*w);
      cord(mount,strand,t=>[.0182*l*cos(t*PI),.024*w+.0018*l*sin(t*PI)*(.77+.38*w),.00695*l*sin(t*PI)],.00145,8);
    }
    cord(mount,floss('#d4975d'),t=>[.0183*cos(tau*t),.0244*sin(tau*t),.0007],.00229,24,true);
  }
}
function pinkSkirt(B){
  const {g,cut:{basis,pos}}=B;
  const trim=textile('#cf1328','satin','红色锁边'),blue=textile('#90b8db','satin','水蓝绦带');
  const coral=textile('#f47c8c','petalTwill','粉色裙片'),cream=textile('#ffeddd','gauze','荷叶饰边');
  const wave=(u,t,h=0)=>{
    const a=tau*(u-.5);
    const p=basis(a,.138*t,.025+.012*cos(31*a)*(.87-.6*t)+h);
    p[1]-=.023*(1-t)+.007*sin(31*a)*(.97-.55*t);
    return p;
  };
  facing(g,cream,wave,.022,.117,{cols:206,rows:6});
  cord(g,trim,u=>wave(u,0,.005),.0094,215,true);
  for(let k=0;k<8;k++){
    const turn=(u,v,h=0)=>{
      const a=((k+.998*(u-.5))%8)*tau/8;
      const q=a>PI?a-tau:a;
      const scallop=cos(PI*u)**2;
      return basis(q,.133+(.608-.269*sin(q)**6)*v+.041*scallop*(1-v)**2,
        .021+.014*sin(PI*u)+.007*cos(PI*u*2+.1)+.006*(k%2)+h);
    };
    const skirt=panel(g,coral,22,12,(u,v)=>turn(u,v));
    shade(skirt,(x,y,z,k)=>1-.14*cos(PI*(k%23)/22)**6);
    sew(skirt,.023,{radial:true,steps:4});
    cord(g,trim,u=>turn(u,0,.004),.009,26);
    if(k%2===0)for(const u of [0,1])cord(g,trim,t=>turn(u,t,.002),.0054,18);
    stitch(g,floss('#ffbfbb'),u=>turn(u,.046,.003),14,.0019);
  }
  const collar=(u,t,h=0)=>{
    const gather=.014*cos(32*tau*u);
    const p=pos(u,.703+.289*t+.218*sin(tau*u)**4*(1-t),.054+.009*cos(PI*2*t)+gather*cos(PI*t)**2+h);
    p[1]-=.006*sin(32*tau*u);
    return p;
  };
  facing(g,cream,collar,.025,.149,{cols:165,rows:10});
  for(const t of [.038,.94])cord(g,trim,u=>collar(u,t,.003),.0082,189,true);
  cord(g,blue,u=>collar(u,.497,.006),.011,122,true);
}
function peony(B){
  const {rope,bead,flower,ribbon,g,at}=B;
  const pink='#ee8597',dark='#c91b3c',sun='#e6ad54';
  clothBow(B,390,36,116,pink,.028,'satin',.492);
  for(const s of sides){
    for(let k=0;k<3;k++){
      const x=390+s*(18+7*k),y=67+k*11;
      rope(dark,.0045,[[390,y-13],[x,y-.5],[x+s*5,y+3],[x,y+9],[390-s*23,y+6]],.073);
    }
    for(const [x,y] of [[390+53*s,92],[390+47*s,123],[390+44*s,152]]){
      bead(sun,x,y,.039,.016,.2);
    }
    bead('#ffedc7',390+43*s,164,.041,.017,.06);
  }
  tassel(B,390,92,92,'#ef7e87',.068);
  bead('#fff2d5',390,116,.092,.025,.16);
  for(const [x,y,w] of [[286,187,49],[526,190,38],[316,151,25],[511,161,23]])flower(x,y,w,'#f8abb0',sun,.021,6);
}
function panda(B){
  const {g,cut,mat,row,at}=B;
  pocket(B,'#828054',394,59,295,131,.026,'#edd6a1',.183);
  const back=mat('#77774c','cord','背带后接片'),linen=floss('#ccb47a');
  for(const s of sides){
    const path=(u,t,h=0)=>{
      const a=s*(PI-.60+(u-.5)*.24);
      return cut.basis(a,.819+.18*t,.011+h);
    };
    const patch=panel(g,back,10,5,(u,v)=>path(s<0?1-u:u,v));
    sew(patch,.017,{radial:true,steps:3});
    for(const k of [0,1])stitch(g,linen,t=>path(.08+.84*t,.1+.77*(k?t:1-t),.004),5,.00265);
  }
}
function gate(B){
  for(const s of sides){
    B.line('#f5c181',t=>[400+s*(6+39*t**8),-8+133*t,.012],.00415,21);
  }
  for(const y of [35,89])frog(B,401,y,57,'#f4b831',.027);
  const {g,cut:{basis},row}=B;
  const velvet=textile(row.dye,'velvet','上襦叠层'),stitching=floss('#eaa93c');
  for(const sign of sides){
    const shape=(u,t,h=0)=>{
      const a=sign*(.017+1.253*u);
      return basis(a,.376+.025*t+.046*cos(u*PI*.5)**30,.005+.005*sin(PI*t)+h);
    };
    cord(g,velvet,u=>shape(u,.5),.013,58);
    stitch(g,stitching,u=>shape(u,.87,.013),30,.0021);
  }
}
function goldBinding({g,cut:{basis}}){
  const trim=textile('#eea339','satin','马甲背面滚绳'),line=floss('#ffdc75');
  const path=(t,v,h=0)=>{
    const a=1.021+t*(tau-2.042);
    const p=basis(a>PI?a-tau:a,v+(1-Math.min(1,Math.min(t,1-t)*7))*.009,h+.002);
    return p;
  };
  cord(g,trim,t=>path(t,.038),.017,93);
  stitch(g,line,t=>path(t,.038,.017),63,.0022);
}
function satchelSnow(B){
  const {row:{n},g,cut:{pos},ribbon,patch,tack,bead,mat}=B;
  const x=n===58?524:539;
  const band=(u,v,h=0)=>pos(u,.035+.167*v,.018+.006*sin(v*PI)+h);
  facing(g,mat('#c61b14','ginger','雪花罗纹'),band,.022,.104,{cols:109,rows:6});
  const strap=ribbon('#cb9262',[[333,4],[367,50],[435,96],[x-28,144]],18,.021,'#e5c599','twill');
  const needle=floss('#8f5c3d');
  tack(needle,t=>strap(.28,t,.004),21);
  const pocketTone='#e5ba89';
  pocket(B,pocketTone,x,124,114,98,.042,'#f6e2bb',.214);
  const top=(u,v,h=0)=>[x+112*(u-.5),119+v*(36+10*sin(PI*u)),.063+.011*sin(PI*v)+h];
  patch('#ebc391',(u,v)=>top(u,v),.017,16,7,'twill','口袋翻盖');
  tack(needle,u=>top(u,.82,.004),15);
  bead('#daa442',x,165,.078,.017,.43);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    B.line('#bd1c18',t=>[x+18*cos(a)*t,139+17*sin(a)*t,.084],.0046,7);
  }
}
export function signature(g,row,cut){
  const fn=({9:peony,13:gate,22:panda,58:satchelSnow,59:satchelSnow,308:egg,326:goldBinding,350:pinkSkirt})[row.n];
  if(fn)fn(needle(g,row,cut));
}

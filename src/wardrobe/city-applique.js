// An original inscription can extend beyond the photographed torso.
// Give such a motif its own piece, curved around the bag rather than the coat.
import * as T from 'three';
import {tassel} from './city-needle.js';
import {labels} from './city-labels.mjs';
import {textile} from './city-drape.js';
import {panel} from './sewing.js';
import {faceAndLining} from './city-binding.js';
import {pocket} from './city-needle.js';
import {ball,solid} from './tailor.js';
import {blend,sides,tau} from './city-seams.js';
const {abs,sin,cos,PI,sqrt,max,min}=Math;
export function emblem(B,form,dye,role,index=0,depth=.012,project=false){
  const {g,row,at,mat}=B;
  const art=textile('#ffffff',row.finish.fabric,role,true);
  art.userData.flap=true;
  const {left,top,w,h}=labels(row.n)[index];
  const outer=panel(g,art,22,16,(u,t)=>project?form(u,1-t):at(...form(u,1-t)));
  faceAndLining(outer,mat(dye,'twill','绣标折边'),depth,{steps:3,lining:.77},geo=>{
    const {uv}=geo.attributes;
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i);
      uv.setXY(i,2*(left+u*w)/1536,1-2*(top+v*h)/320);
    }
  });
}
function pier(B){
  const {mat,patch,line,bead,tack,rope}=B;
  const knot='#0e508a';
  const x=279;
  rope('#348abd',.011,[[254,-26,-.011],[254,-7,.012],[253,21,.023],[261,82,.029]],.023);
  patch('#f8f5ea',(u,t)=>[x+(u-.5)*(37+24*t),33+t*42,.036],.02,10,8,'velvet','灯楼');
  bead('#005082',x,32,.041,.036);
  bead('#fe9826',x,15,.048,.017);
  bead('#18253c',x,47,.05,.007);
  const red=mat('#e8270a','velvet','栈桥小阁');
  patch(red,(u,t)=>[x+(u-.5)*105,79+t*86,.046],.039,22,7);
  for(let i=-2;i<=2;i++){
    line('#451411',t=>[x+19*i,94+t*24,.048],.01,5);
    line('#472321',t=>[x+19*i,139+t*22,.048],.012,5);
  }
  for(const [y,w] of [[77,54],[117,72]]){
    const roof=(u,t)=>[x+w*(2*u-1),y+13*t-22*(1-t)*(1-abs(2*u-1))**1.3-4*abs(2*u-1)**5,.061+.009*sin(u*PI)];
    patch(red,roof,.024,22,6);
    line('#ff5632',u=>roof(u,.91),.0062,24);
  }
  pocket(B,mat('#065193','twill','栈桥字袋'),x,153,147,98,.067,knot);
  const label=(u,t)=>[x+116*(u-.5),166+69*t,.08+.004*sin(u*PI)*sin(t*PI)];
  emblem(B,label,'#085197','栈桥 1891 原绣');
  tack('#5186b9',t=>[x+119*(t-.5),239,.082],19);
}
function jar(B){
  const {g,bead,line,patch,mat,at,tilt,rope,tack}=B;
  const x=274;
  const clay=mat('#8b421e','flannel','酒坛斜挎包');
  const form=(u,v,h=0)=>{
    const w=136*(.686+.321*sin(v*PI));
    return [x+w*(u-.5),79+163*v-6*cos(u*PI)**4,.05+.041*sin(u*PI)*sin(v*PI)+h];
  };
  patch(clay,(u,v)=>form(u,v),.048,27,19);
  const label=(u,t)=>[x+107*(u-.5),107+123*t,.091+.016*sin(u*PI)*sin(t*PI)];
  emblem(B,label,'#8d451f','绍兴黄酒绣签',0,.019);
  const neck=mat('#eabe75','linen','坛口棉布');
  ball(g,neck,at(x,70,.041),[.102,.037,.044],[0,tilt(x,76),.017]);
  for(const s of sides)rope('#e3aa58',.018,[[x,75],[x+24*s,85],[x+51*s,104]],.064);
  for(let i=0;i<2;i++)line('#a76b38',t=>[331+205*t,133+31*sin(PI*t)+4*sin(t*tau*10+PI*i),.018+.004*cos(t*tau*10+PI*i)],.009,89);
}
function tram(B){
  const {mat,line,tack,patch,bead}=B;
  const brown=mat('#944a28','canvas','棕色邮差包');
  pocket(B,brown,512,124,158,125,.058,'#ce9061',.17);
  const flap=(u,v,h=0)=>[512+139*(u-.5)*(1-.099*v**5),122+59*v-17*(u-.5)+6*sin(u*PI),.079+.012*sin(PI*v)*sin(PI*u)+h];
  patch(brown,(u,v)=>flap(u,v),.024,19,8);
  tack('#ecae89',t=>flap(t,.92,.005),19);
  bead('#a45128',511,165,.097,.019,.16);
  emblem(B,(u,v)=>[511+85*(u-.5),190+42*v-5*(u-.5),.077+.005*sin(PI*u)],'#944a28','电车绣片');
}
function purse(B){
  const {g,at,tilt,line,patch,bead,tack,rope,mat}=B;
  const x=536;
  const body=mat('#ffe0aa','velvet','褶裥小包');
  const fold=(u,t)=>[x+(104+48*t)*(u-.5),136+t*(117-14*cos(PI*u)**4),.067+.027*sin(PI*u)+(.006+.007*t)*sin(u*tau*8)];
  patch(body,fold,.045,49,12);
  line('#e4aa47',t=>[x+118*(t-.5),143-4*cos(t*PI)**2,.094],.017,25);
  rope('#d79535',.012,[[490,121],[483,100],[501,87],[515,103],[499,132],[495,153]],.093);
  const label=(u,t)=>[x-37+48*(u-.5),143+t*92,.124+.004*sin(t*PI)];
  emblem(B,label,'#f5b844','刀削面绣牌',0,.022);
  for(const u of [0,1])line('#ffcf61',t=>label(u,t),.006,15);
  for(const t of [0,1])line('#ffc459',u=>label(u,t),.006,13);
  // Hang the disc on its own axis. A round charm must not inherit the
  // horizontal stretch of the side seam as the coat curves away.
  const c=569,centre=at(c,183,.147),a=.442;
  const coin=solid('#dc9732',.38,.23);
  for(let i=0;i<6;i++)bead('#d8973c',537+6*i,123+i*7,.13,.012,.26);
  ball(g,coin,centre,[.068,.068,.017],[0,a,0]);
  const point=(x,y,d)=>[centre[0]+cos(a)*x+sin(a)*d,centre[1]+y,centre[2]-sin(a)*x+cos(a)*d];
  emblem(B,(u,t)=>point((u-.5)*.11,(.5-t)*.094,.022),'#dfa64d','圆形吊坠绣片',1,.014,true);
  const rim=new T.Mesh(new T.TorusGeometry(.059,.009,8,32),solid('#ffd07b',.45,.33));
  rim.position.set(...point(0,0,.022));rim.rotation.y=a;g.add(rim);
}
export function bagInsignia(B){
  switch(B.row.n){
    case 161:return pier(B);
    case 180:return jar(B);
    case 189:return tram(B);
    case 200:return purse(B);
    case 201:return noodleBowl(B);
    case 202:return lotusBag(B);
    case 208:return sail(B);
    case 213:return diamondBag(B);
  }
}
function noodleBowl(B){
  const {mat,patch,bead,rope,line,tack,ribbon}=B;
  const bag=mat('#a00b16','velvet','面篮包'),edge='#ecae46';
  const strap=ribbon('#d39439',[[482,-17],[510,42],[521,108]],19,.026,'#ffdc6f','satin');
  tack('#ffcf6d',t=>strap(.5,t,.004),14);
  line(edge,t=>[521+12*cos(t*tau),107+13*sin(t*tau),.039],.0082,25,true);
  const base=(u,t,h=0)=>[521+146*(u-.5)*(1-.28*t*t),154+83*t+6*sin(PI*u)-9*(u-.5),.053+.039*sin(PI*u)+h];
  patch(bag,(u,t)=>base(u,t),.042,22,10);
  for(const v of [0,1])line(edge,t=>base(t,v,.004),.011,26);
  for(const u of [0,1])line(edge,t=>base(u,t,.004),.01,11);
  for(let i=0;i<5;i++)line('#f7e4b8',t=>[521+(66-i*7)*(2*t-1),154-(36-i*5)*sin(t*PI)**.82,.053+i*.007],.0094,24);
  line(edge,t=>[521+73*cos(t*PI),155-43*sin(t*PI),.057],.0095,27);
  emblem(B,(u,t)=>[523+(u-.5)*81,171+57*t-5*(u-.5),.092+.004*sin(u*PI)],'#a31118','面篮绣字');
}
function lotusBag(B){
  const {mat,patch,tack,line,bead}=B;
  pocket(B,mat('#dc9b56','flannel','杏色袋身'),525,78,141,129,.046,'#eeb87a',.255);
  const lid=(u,t,h=0)=>[524+136*(u-.5)*(1-.11*t**4),76+86*t+8*t*sin(PI*u)-15*(u-.5),.068+.014*sin(PI*u)+h];
  patch('#edb56e',(u,t)=>lid(u,t),.023,19,10,'flannel','杏色翻盖');
  tack('#fee1a0',t=>lid(t,.933,.004),23);
  bead('#814521',525,172,.059,.015);
  emblem(B,(u,t)=>lid(.209+.604*u,.173+.623*t,.005),'#eab068','包盖原绣');
}
function sail(B){
  const {patch,tack,mat,line,bead}=B;
  const cotton=mat('#faecd7','twill','帆船绣袋');
  pocket(B,cotton,510,89,160,134,.052,'#d5b896');
  const front=(u,t,h=0)=>[511+(u-.5)*147*(1-.078*cos(t*PI)**5),97+115*t+3*sin(PI*u),.079+.013*sin(u*PI)+h];
  patch(cotton,(u,v)=>front(u,v),.023,18,15);
  emblem(B,(u,v)=>front(.061+.883*u,.093+.81*v,.006),'#f9eddb','风帆海浪绣片');
  for(const t of [.026,.969])tack('#d5bda0',u=>front(u,t,.005),19);
  line('#e1ab52',t=>[590+8*cos(t*tau),126+12*sin(t*tau),.063],.0062,22,true);
  bead('#f4c777',592,133,.072,.018,.32);
  tassel(B,589,131,89,'#c00f19',.068);
}
function diamondBag(B){
  const {mat,tack,line,patch,bead}=B;
  pocket(B,mat('#10245b','twill','菱纹挎包'),511,138,156,112,.048,'#365078',.211);
  emblem(B,(u,t)=>[516+(u-.5)*130,184+t*52-8*(u-.5),.069+.004*sin(u*PI)],'#14245b','橘白菱纹织片');
  const lid=(u,t,h=0)=>[510+134*(u-.5)*(1-.112*t**6),132+55*t+8*t*sin(u*PI)-10*(u-.5),.073+.009*sin(t*PI)+h];
  patch('#f4ac20',(u,t)=>lid(u,t),.026,18,7,'flannel','黄色袋盖');
  tack('#ffd86d',t=>lid(t,.899,.003),20);
  bead('#eeaf43',512,162,.098,.026,.35);
  line('#fbd068',t=>[511+14*cos(t*tau),162+14*sin(t*tau),.106],.0032,24,true);
}

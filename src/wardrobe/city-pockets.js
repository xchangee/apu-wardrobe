// Padded bags and sleeve tabs. The welt, flap and thread follow separate
// surfaces. Fasteners are placed from the same seam so they move as one.
import * as T from 'three';
import {ivory,milk,gold,pocket,tassel} from './city-needle.js';
import {sides,tau,floss,cord,stitch,blend} from './city-seams.js';
import {solid,ball} from './tailor.js';
import {frontCord} from './city-handwork.js';
const {sin,cos,PI,abs,max,min,sqrt,pow}=Math;
function sling(B,c,points,w,d,edge,fabric='twill'){
  const r=B.ribbon(c,points,w,d,edge,fabric);
  for(const u of [.18,.82])B.tack(blend(edge,milk,.32),t=>r(u,t,.005),29,.00188);
  return r;
}
function beach(B){
  const {row:{n},mat,line,patch,tack}=B;
  const right=n===171?535:518;
  for(const s of sides){
    const jacket=(u,v,d=0)=>{
      const end=400+s*(118+38*v);
      const w=34+34*v;
      return [end+w*(u-.5),v*(119+14*u*s)-19,.016+.006*sin(v*PI)+d];
    };
    patch('#efd3ae',(u,v)=>jacket(u,v),.019,14,13,'linen','米色开衫前片');
    const a=s===1?.06:.94;
    tack('#c1925f',t=>jacket(a,t,.005),16);
    line('#f9e1c0',u=>jacket(u,.972,.004),.006,15);
  }
  sling(B,'#a9773e',[[right-45,-18],[right-16,55],[right,126]],14,.056,'#e1ae6d','linen');
  const wicker=mat('#c98c4b','linen','手编草袋'),straw=mat('#edbd80','twill','交叉编织');
  const shape=(u,v,h=0)=>{
    const bend=1-.22*v**4,angle=n===171?13:7;
    return [right+(u-.5)*117*bend,117+v*111-8*v*cos(u*PI)**2-angle*(u-.5),.04+.029*sin(u*PI)*sin(v*PI)+h];
  };
  patch(wicker,(u,t)=>shape(u,t),.034,17,14);
  for(let i=-6;i<10;i++)for(const s of sides){
    const v0=max(0,-i/6),v1=min(1,(9-i)/6);
    if(v1<=v0)continue;
    line(straw,t=>{
      const v=v0+(v1-v0)*t,u=(i+6*v)/9;
      return shape(s<0?1-u:u,v,.005+.004*s*cos(v*12*PI+i*PI));
    },.0068,16);
  }
  for(const v of [.02,.957])line('#dfac68',u=>shape(u,v,.003),.0094,21);
}
function chainBag(B){
  const {g,patch,line,bead,tack,tilt,at,mat}=B;
  const ink=mat('#29232a','shell','菱格挎包');
  const yellow=solid('#e6a446',.37,.41);
  const form=(u,t,h=0)=>{
    const w=137-13*cos(t*PI)**6;
    const x=274+(u-.5)*w-19*t,y=107+103*t+16*(u-.5)-6*t*cos(PI*u)**6;
    const d=.061+.006*cos(PI*5*u)*cos(PI*4*t)+.011*sin(PI*u)*sin(PI*t);
    return [x,y,d+h];
  };
  patch(ink,(u,t)=>form(u,t),.049,36,26);
  for(const s of sides){
    for(let i=-4;i<5;i++){
      const v0=max(0,-i/4),v1=min(1,(5-i)/4);
      if(v0>=v1)continue;
      const cut=t=>{
        const v=v0+(v1-v0)*t,u=(i+4*v)/5;
        return form(s<0?1-u:u,v,.004);
      };
      line('#0c0a0f',cut,.0039,16);
      tack('#443b44',cut,10,.0017);
    }
  }
  line(ink,u=>form(u,.46+.074*sin(PI*u),.011),.0093,23);
  for(const s of sides)line(yellow,t=>[269+s*5+10*cos(t*tau),167+11*sin(t*tau),.088],.0045,21,true);
  const path=t=>[328+157*t,111-100*t+6*sin(PI*t),.043-.017*t];
  line(yellow,path,.0054,23);
  for(let j=0;j<22;j++){
    const [x,y,z]=path(j/21);
    line(yellow,t=>{
      const a=t*tau,dx=6*cos(a),dy=(j%2?4:2)*sin(a);
      return [x+dx+dy,y-dx+dy,z+.005*sin(a)];
    },.0031,12,true);
  }
  for(const s of sides){
    const flap=(u,v,d=0)=>[400+s*(21+94*(s>0?u:1-u)),4+18*v+37*(1-.87*(s>0?u:1-u))*(1-.12*v),.018+.016*sin(v*PI)+d];
    patch('#edcaa4',(u,v)=>flap(u,v),.017,15,6,'twill','风衣翻领');
    tack('#bb8f62',u=>flap(u,.93,.004),14);
  }
}
function cityGate(B){
  const {patch,line,tack,mat,bead}=B;
  const c=mat('#dd8726','canvas','绣星挎包');
  pocket(B,c,524,109,150,135,.049,'#ffc674',.191);
  const lid=(u,v,h=0)=>[522+144*(u-.5)*(1-.057*v**6),104+59*v+6*sin(u*PI)-5*(u-.5),.071+.009*sin(v*PI)+h];
  patch('#e89730',(u,v)=>lid(u,v),.02,21,7,'canvas','挎包盖');
  tack('#ffdc91',t=>lid(t,.87,.006),21);
  sling(B,'#dc8a28',[[211,-17],[327,62],[458,133]],17,.031,'#efa543');
  const red=mat('#b81118','flannel','红星贴布');
  const tip=i=>[527+(i%2?19:46)*sin(i*PI/5),168-(i%2?21:52)*cos(i*PI/5)];
  for(let k=0;k<5;k++){
    const [x,y]=tip(2*k);
    const a=tip(2*k-1),b=tip(2*k+1);
    const face=(u,t)=>[x*(1-t)+t*(a[0]*(1-u)+b[0]*u),y*(1-t)+t*(a[1]*(1-u)+b[1]*u),.094+.006*sin(t*PI)];
    patch(red,(u,v)=>face(u,.032+.968*v),.017,7,7);
  }
  bead(red,527,168,.093,.043);
}
function jacketBobbles(B){
  const {g,at,mat,line,bead,tack}=B;
  for(const s of sides){
    const x=403+s*38;
    line('#e7b172',t=>[x,42+168*t,.012],.007,25);
    tack('#f7df9d',t=>[x-3*s,46+164*t,.016],21,.003);
  }
  for(let j=0;j<6;j++){
    const x=528+5*j,y=79+10*j;
    line(solid('#d9a446',.37,.28),t=>[x+(j%2?3:6)*sin(t*tau),y+7*cos(t*tau),.022+.006*sin(t*tau)],.0039,15,true);
  }
  const c=mat('#f7ad21','boucle','金黄绒球');
  bead(c,558,157,.064,.077);
  for(let i=0;i<30;i++){
    const a=tau*i/30;
    ball(g,c,at(558+27*cos(a),157+33*sin(a),.081+.018*cos(a*4)),[.017,.019,.02]);
  }
}
export function accessories(B){
  switch(B.row.n){
    case 171:case 172:return beach(B);
    case 175:return chainBag(B);
    case 190:return cityGate(B);
    case 217:return jacketBobbles(B);
    case 219:case 224:case 226:return drum(B);
  }
}

function drum(B){
  const {g,row:{n},at,tilt,mat,bead,line}=B;
  const upright=n===219, x=upright?518:n===224?536:529, y=upright?171:n===224?156:179;
  const drum=new T.Group(),r=upright?.097:.083,L=upright?.119:.174;
  drum.position.set(...at(x,y,upright?.101:.093));
  drum.rotation.order='YXZ';drum.rotation.y=tilt(x,y)*.63;
  drum.rotation.x=upright?.63:.88;drum.rotation.z=upright?-.06:1.294;
  g.add(drum);
  const side=mat('#ba1320','velvet','小鼓侧围'),head=mat('#ffeac6','twill','鼓面绣片');
  const amber=solid('#e4aa3f',.484,.32),cording=mat('#f6ca65','satin','鼓身镶绳');
  drum.add(new T.Mesh(new T.CylinderGeometry(r,r,L,36,1,true),side));
  for(const s of sides){
    const end=new T.Mesh(new T.CylinderGeometry(r,r,.014,36),head);end.position.y=s*L/2;drum.add(end);
    const rim=new T.Mesh(new T.TorusGeometry(r,.011,9,34),cording);
    rim.position.y=s*L/2;rim.rotation.x=PI/2;drum.add(rim);
    for(let k=0;k<12;k++){
      const a=tau*k/12;
      ball(drum,amber,[r*cos(a),s*L/2,r*sin(a)],[.013,.013,.013]);
    }
  }
  for(let k=0;k<5;k++){
    const a=tau*k/5+.257;
    cord(drum,cording,t=>[r*sin(a),(t-.5)*L,r*cos(a)],.009,8);
  }
  for(let i=0;i<4;i++)bead('#d01922',x-54+6*i,y-41+9*i,.043+i*.011,.015);
  if(!upright)line('#e9ad40',t=>[338+t*158,y-21+10*t,.016],.0064,19);
}

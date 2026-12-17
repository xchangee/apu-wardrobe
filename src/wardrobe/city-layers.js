import {castOn,pileEdge} from './city-yarn.js';
import {loosePart} from './city-swing.js';
import * as T from 'three';
import {textile} from './city-drape.js';
import {panel,sew} from './sewing.js';
import {shade,ball} from './tailor.js';
import {cord,facing,stitch,floss,seq,mix,sides,tau,sp,blend,push,ease} from './city-seams.js';
import {ivory,milk,gold} from './city-needle.js';
const {PI,abs,round,min,max,sin,cos,sign,pow}=Math;
const clamp=(x,a,b)=>min(b,max(x,a));
const angle=a=>a>PI?a-tau:a;
const colour=(value,def)=>value&&value!=='-'?'#'+value:def;

// Continue a photographed waist band around the sides, graduating the
// turned ends into the measured front. The belt does not cover the motif.
export function sash(B,data){
  const {g,row,cut:{basis,top}}=B;
  const [y,width,hex,lip,kind]=data;
  const c=colour(hex,row.trim),edge=colour(lip,blend(c,milk,.32));
  const cloth=textile(c,kind||'satin','腰封与背面接片');
  const height=+width/256/(top>.91?1.126:1),middle=(1-y/256)/(top>.91?1.126:1);
  const range=row.n===69?.663:middle>.48?1.107:1.012;
  const fn=(u,t,h=0)=>{
    const a=angle(mix(range,tau-range,u)),insert=.018*(1-sin(PI*u)**.14);
    const v=clamp(middle+height*(t-.5)+.014*sin(2*a+.33),.012,.955);
    const p=basis(a,v,(row.n===69?.033:.014)+.008*sin(PI*t)-insert+h-.004*cos(12*a));
    return p;
  };
  facing(g,cloth,fn,.021,.75*height,{loop:false,cols:77,rows:5});
  const thread=floss(edge);
  for(const v of [.09,.89]){
    if(lip)cord(g,thread,t=>fn(t,v,.002),.005,78);
    else stitch(g,thread,t=>fn(t,v,.0031),64,.0021);
  }
}
export function shoulderCape(B,data){
  const {g,row}=B;
  const [tone,accent,drop,style]=data;
  const color=colour(tone,row.trim),main=row.n===270?textile(color,'gauze','透纱披帛'):textile(color,row.finish.fabric,'披肩外层');
  const bias=textile(colour(accent,row.dye),'satin','披肩滚边'),edge=floss(colour(accent,row.dye));
  const d=drop?Number(drop)*.001:.546;
  const form=(u,t,h=0)=>{
    const reach=1-t;
    const a=mix(1.628+.483*t,tau-1.628-.483*t,u);
    const s=sin(a),z=cos(a);
    const gather=(.028*cos(a*11+.33*t)+.014*sin(16*a-.12))*reach;
    const r=.504+.372*reach+.106*sin(PI*t)+gather;
    return [(r+h)*s,.975-reach*d+.022*sin(PI*t)+.018*reach*cos(6*a)-.012*(1-z),
      (.446+.201*reach+gather+h)*z-.114*reach-.053*sin(PI*t)+.013*sin(7*a)];
  };
  if(row.n===267){
    const tassel=textile('#f9b717','velvet','披风流苏');
    for(let i=0;i<29;i++){
      const u=(.5+i)/29;
      const [x,y,z]=form(u,0,.008);
      ball(g,bias,[x,y,z],[.021,.021,.021]);
      for(let j=-2;j<=2;j++)cord(g,tassel,t=>[x+.007*j*(1+t)+.017*x*t,y-t*(.065+.03*cos(u*PI)**2),z+.009*cos(j)+.018*t*z],.0083,7);
    }
  }
  const cape=panel(g,main,96,18,form,3.88,d);
  shade(cape,(x,y,z,k)=>.907+.086*cos(11*4.33*(k%97)/96));
  sew(cape,.038,{radial:true,steps:5});
  const border=(c,cut,r=.012)=>cord(g,c,cut,r,94);
  border(bias,t=>form(t,.018,.003),.014);
  stitch(g,edge,t=>form(t,.082,.002),112,.00263);
  for(const side of [0,1])cord(g,bias,t=>form(side,t,.002),.011,26);
  if(style==='sea'){
    const foam=textile('#d3f1e1','jersey','海浪滚绳');
    const wave=textile('#68d9d2','plush','海水纹');
    const band=(u,t,h=0)=>form(u,.09+.314*t+.039*sin(17*PI*u),.009+h);
    facing(g,wave,band,.019,.19,{cols:126,rows:5,loop:false});
    const inside=(u,t,h=0)=>form(u,.09+.314*t+.039*sin(17*PI*u),-.054-h);
    facing(g,wave,inside,.012,.19,{cols:126,rows:5,loop:false});
    for(const h of [.125,.235,.36])border(foam,t=>inside(t,h,.011),.0071);
    for(const h of [.125,.235,.36])border(foam,t=>band(t,h,.006),.0071);
  }
  if(style==='brocade'){
    for(const side of [0,1]){
      const braid=t=>form(side+(side?-1:1)*.017,t,.009);
      cord(g,bias,braid,.007,32);
      const pattern=(u,v)=>form(side+(side?-1:1)*(.026+u*.024),v,.009);
      for(let k=0;k<5;k++){
        const vv=.158*k+.079;
        cord(g,bias,[[0,0],[1,0],[1,.12],[.17,.12],[.17,.048],[.623,.048],[.623,.083]]
          .map(([x,y])=>pattern(x,y+vv)),.0039,14);
      }
    }
  }
}
// A wrapped knitted collar follows both shoulders. A bound loose end is
// lifted at the knot, then drops against the surface of the actual coat.
export function neckWrap(B,data){
  const {g,row,at,mat,cut:{basis}}=B;
  const [tone,x0,x1,top,length,width,pattern,accent]=data;
  const c=colour(tone,row.collar),y=Number(top||57),yEnd=Number(length||152),w=Number(width||78);
  const yarn=mat(c,pattern||'knit','针织围巾');
  const seam=floss(blend(c,ivory,.16));
  const start=clamp((1-y/256)/1.126,.49,.776);
  const roll=(u,v,h=0)=>{
    const a=tau*(u-.5);
    const [x,Y,z]=basis(a,mix(start,.98,v));
    const s=sin(a),k=cos(a);
    const r=.034+.017*sin(PI*v)+.006*cos(3*a+1.8*v)+.012*cos(v*4*PI-.6*cos(a));
    const under=max(0,.555-abs(x*sp(s))-abs(z*sp(k)))*.38;
    const shift=.072*s*s+.013*sin(a*2+.31)-.017*k;
    const seat=row.finish.sleeve==='none'?.79*s**6*max(0,.917-Y-shift):0;
    return [x+(r+h+.014*s*s+under)*sp(s),Y+shift+seat,z+(r+h+under)*sp(k)];
  };
  const tube=panel(g,yarn,108,11,roll,3.88,.18,true);
  shade(tube,(x,y,z,i)=>1-.185*Math.exp(-(((Math.floor(i/109)-5)/1.28)**2)));
  sew(tube,.051,{radial:true,steps:5,lining:.69});
  if(row.n===408)castOn(g,c,(u,v,d)=>roll(u,.059+.809*v,d+.004),51,2,.0126);
  if(accent){
    const contrast=mat(colour(accent,milk),'rib','围巾嵌条');
    for(const v of [.16,.81])cord(g,contrast,u=>roll(u,v,.004),.007,107,true);
  }
  stitch(g,seam,t=>roll(t,.09,.0043),96,.0023);
  if(!x0||x0==='-')return;
  const drop=(u,t,h=0)=>{
    const x=mix(+x0,+x1,t)+(u-.5)*w*(1-.064*cos(PI*t))+(+x1-+x0)*.163*sin(PI*t);
    const Y=mix(y-27,yEnd,t)+(u-.5)*(.27*(+x0-+x1))-.007*w*cos(3*PI*u);
    const p=at(x,Y,.046+.049*(1-t)**1.222+.016*sin(PI*t)+.004*cos(4*PI*u)+h);
    return p;
  };
  const first=g.children.length;
  const tail=panel(g,yarn,12,19,(u,v)=>drop(u,1-v));
  sew(tail,.043,{steps:5,lining:.55});
  const felt=mat(c,'rib','围巾锁边');
  cord(g,felt,u=>drop(u,.941,.003),.0076,18);
  if(row.n===87||row.n===43||row.n===57||row.n===83){
    const white=floss(row.n===83?'#2863a2':'#f4efe3');
    for(let j=0;j<6;j++){
      const a=PI*j/3+.21;
      const loc=(t,d=0)=>drop(.5+.324*(t*cos(a)-d*sin(a)),.681+.166*(t*sin(a)+d*cos(a)),.006);
      cord(g,white,t=>loc(t),.0038,7);
      for(const s of sides)cord(g,white,t=>loc(.55+.255*t,s*.214*t),.00296,6);
    }
  }
  const count=clamp(round(w/10),6,13);
  for(let i=0;i<count;i++){
    const u=(i+.5)/count;
    const [x,Y,z]=drop(u,1,-.021),d=(+x1-+x0)*.00023+(u-.5)*.026;
    const fringe=u=>[x+d*u,Y+.012-u*(.061+.007*cos(4*i+.31)),z+.01*sin(PI*u)+.004*cos(i*2)];
    cord(g,yarn,fringe,.0085,7,false,7);
    cord(g,seam,t=>{const [q,r,s]=fringe(t*.89);return [q-.002*cos(6*t),r,s+.008]},.002,7);
  }
  loosePart(g,first,'wrap',drop(.5,.16,-.021),drop(.5,1,-.021));
}

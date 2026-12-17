// Front coordinates refer to the registered 800 × 256 photograph chart.
// Embroidery is attached to the deformed outer panel in the bind pose.
import * as T from 'three';
import {loosePart} from './city-swing.js';
import {textile} from './city-drape.js';
import {shade,ball,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,floss,seq,mix,tau,sp,blend,sides,point} from './city-seams.js';
const {abs,cos,sin,PI,pow,min,max,sqrt,atan2}=Math;
export const milk='#fff0d6',gold='#ecb858',brown='#784625',ivory='#f6e4c9';
export function needle(g,row,cut){
  const {basis,top,scale}=cut;
  const m=row.finish.fabric;
  const pitch=(top>.91?1.126:1);
  const angle=x=>{
    const ratio=abs(x-400)/208,edge=scale*sin(1.21)**.85;
    return Math.sign(x-400)*(ratio<=edge?Math.asin((ratio/scale)**(1/.85)):
      1.21+(PI-1.21)*(ratio-edge)/(1.92308-edge));
  };
  const at=(x,y,d=0)=>{
    const a=angle(x),v=min(1,max(0,(1-y/256)/pitch));
    const p=basis(a,v,0);
    p[2]+=d;
    return p;
  };
  const tilt=(x,y)=>{
    const a=at(x-4,y),b=at(x+4,y);
    return atan2(a[2]-b[2],b[0]-a[0]);
  };
  const mat=(dye,fabric=m,name='贴布绣')=>dye?.isMaterial?dye:textile(dye,fabric,name);
  const silk=color=>color?.isMaterial?color:floss(color);
  const rope=(dye,r,path,h=.013,loop=false,steps=0)=>{
    const reach=path.reduce((sum,[x,y],i)=>i?sum+Math.hypot(x-path[i-1][0],y-path[i-1][1]):0,0);
    // Fit long cords in pattern space before draping, so that a sparse
    // embroidery path cannot tunnel through a side seam or a curved hem.
    if(reach>82&&path.length*17<reach){
      const curve=new T.CatmullRomCurve3(path.map(([x,y,d=h])=>new T.Vector3(x,y,d)),loop);
      return cord(g,silk(dye),t=>{const p=curve.getPoint(t);return at(p.x,p.y,p.z)},r,max(steps,Math.ceil(reach/9)),loop,r>.013?9:6);
    }
    const p=path.map(([x,y,d=h])=>at(x,y,d));
    return cord(g,silk(dye),p,r,steps||max(7,path.length*3),loop,r>.013?9:6);
  };
  const bead=(c,x,y,z=.025,r=.018,metal=0)=>{
    const material=c?.isMaterial?c:metal?solid(c,.37,metal):mat(c,'satin','扣珠');
    return ball(g,material,at(x,y,z),[r,r,r*.78],[0,tilt(x,y),0]);
  };
  const patch=(c,fn,thick=.013,w=18,h=8,fabric=m,role='贴布绣')=>{
    // fn takes u=left→right and t=top→bottom
    const face=(u,v)=>at(...fn(u,1-v));
    const p=panel(g,mat(c,fabric,role),w,h,face);
    shade(p,(x,y,z,k)=>.995-.094*cos(PI*(k%(w+1))/w)**10-.071*cos(PI*Math.floor(k/(w+1))/h)**8);
    sew(p,thick,{steps:3,roll:.77,lining:.59});
    return face;
  };
  const line=(c,fn,r=.005,steps=24,loop=false)=>cord(g,silk(c),t=>at(...fn(t)),r,steps,loop);
  const tack=(c,fn,count=16,r=.00235)=>stitch(g,silk(c),t=>at(...fn(t)),count,r,.64,.0059);
  // A short return through the cloth, with a second leg through the
  // centre of the ornament. Preserve the relief of a hand-sewn button.
  const fasten=(c,x,y,lift,r=.005,foot=-.003)=>{
    const p=at(x,y,0),q=at(x,y,lift),gap=.79*r;
    p[2]+=foot;
    const yarn=mat(c,'floss','固定绣脚');
    cord(g,yarn,[[p[0]-gap,p[1],p[2]],[q[0]-gap,q[1],q[2]-.27*r],
      [q[0],q[1]+.3*r,q[2]],[q[0]+gap,q[1],q[2]-.27*r],[p[0]+gap,p[1],p[2]]],r,9);
  };
  const ribbon=(c,path,width,h=.021,edge=null,fabric='satin')=>{
    const curve=new T.CatmullRomCurve3(path.map(([x,y,z=h])=>new T.Vector3(x,y,z)));
    const fn=(u,t,d=0)=>{
      const p=curve.getPoint(t),v=curve.getTangent(t);
      const w=(u-.5)*(typeof width==='function'?width(t):width);
      return [p.x+v.y*w,p.y-v.x*w,p.z+.0036*sin(PI*u)+d];
    };
    patch(c,(u,t)=>fn(u,t),.015,5,max(12,path.length*5),fabric,'贴襟与丝带');
    if(edge)for(const u of [.05,.95])line(edge,t=>fn(u,t,.0027),.0037,18);
    return fn;
  };
  const flower=(x,y,diameter,c,core=gold,h=.036,petals=5)=>{
    const thread=mat(c,'satin','花瓣绣');
    fasten(c,x,y,h+.002,min(.011,.00017*diameter));
    for(let i=0;i<petals;i++){
      const a=tau*i/petals+.22,X=x+.229*diameter*cos(a),Y=y+.229*diameter*sin(a);
      ball(g,thread,at(X,Y,h),[diameter*.000682,diameter*.00037,.0063],[0,tilt(X,Y),-a]);
    }
    bead(core,x,y,h+.005,.000305*diameter);
  };
  return {g,row,cut,at,angle,tilt,mat,silk,rope,bead,patch,line,tack,ribbon,flower,fasten};
}

// An oval fabric pocket with a rolled mouth, supported sides and a double
// pass of thread along the bottom curve. Its seam lands below the opening.
export function pocket(B,c,cx,top,w,h,level=.03,edge=ivory,corner=.23){
  const {patch,line,tack}=B;
  const outline=(u,t,lift=0)=>{
    const inset=corner*w*(1-sqrt(max(0,1-(max(0,t-.62)/.38)**2)));
    const x=cx+(u-.5)*(w-2*inset);
    const y=top+t*h-.054*h*cos(PI*u)**4;
    return [x,y,level+.012*sin(PI*u)*sin(PI*t)+.004*cos(PI*t)+lift];
  };
  patch(c,(u,t)=>outline(u,t),.022,23,15);
  line(c,t=>outline(t,.014,.006),.0082,26);
  tack(edge,u=>outline(.038+.924*u,.093,.002),21);
  for(const u of [.044,.956])tack(edge,t=>outline(u,t*.914+.028,.002),10,.00278);
  tack(edge,u=>outline(.041+.918*u,.949,.002),16,.00275);
}
export function clothBow(B,x,y,w,c,h=.043,kind='satin',tails=.57){
  const {g,at,patch,mat,bead,line}=B;
  if(B.row.n!==67)B.fasten(c,x,y,h+.02,.009);
  const fabric=mat(c,kind,'蝴蝶结');
  for(const s of sides){
    const ear=(u,v,z=0)=>{
      const r=.135+.264*sin(PI*u*.625)**1.5;
      const arc=(u*.52+.07*(sin(v*PI)-1)*u**2)*w;
      return [x+s*arc,y+w*((v-.5)*r-.075*u+.031*sin(PI*u)),h+.015*u+.017*sin(v*PI)+.012*sin(PI*u)+z];
    };
    patch(fabric,(u,v)=>ear(s<0?1-u:u,v),.023,13,6);
    line(blend(c,milk,.14),u=>ear(u,.56,.002),.0035,15);
    if(tails){
      const end=(u,t)=>[x+w*(s*(.037+t*.248)+.144*(u-.5)+.014*sin(t*PI)),
        y+w*(.013+t*tails+.079*(u-.5)*s+.04*cos(PI*u)**2*t**4),
        h-.004+.011*sin(PI*u)+.012*sin(PI*t)];
      const first=g.children.length;
      patch(fabric,end,.014,6,12);
      loosePart(g,first,'ribbon',at(...end(.5,0)),at(...end(.5,1)));
    }
  }
  const r=w*.000284;
  ball(g,fabric,at(x,y,h+.035),[r,r*1.19,.022]);
}
export function tassel(B,x,y,len,c,base=.04){
  const {line,bead}=B;
  B.fasten(c,x,y,base,.0047);
  const first=B.g.children.length;
  line(c,t=>[x+4*sin(PI*t),y+len*.46*t,base+.004*t],.0086,12);
  bead(0xffefc7,x+1,y+len*.25,base+.008,.015,.12);
  bead(0xf4bd62,x,y+len*.43,base+.011,.013,.31);
  for(let i=0;i<9;i++){
    const t=(i-4)/4;
    line(blend(c,milk,.043*abs(i%3)),u=>[x+t*len*(.038+.113*u)-.023*len*sin(PI*u),y+len*(.48+u*.52)+.85*cos(i),base+.004+(.012-.009*t*t)*sin(u*PI)],.0046,7);
  }
  bead(c,x,y+len*.5,base+.008,.016);
  loosePart(B.g,first,'tassel',B.at(x,y,base),B.at(x,y+len,base+.004));
}
export function frog(B,x,y,w,c,h=.027){
  const {rope,bead}=B;
  const r=min(.0115,w*.000182);
  for(const s of sides){
    B.fasten(c,x+s*.497*w,y,h,.68*r);
    const path=[[.03,-.071],[.46,-.071],[.69,-.19],[.882,-.176],[1,.001],[.886,.157],[.706,.171],[.47,.064],[.029,.071]];
    rope(c,r,path.map(([u,v])=>[x+s*w*u,y+v*w,h+.006*cos(u*PI)]));
    rope(c,r*.7,[[x+s*.7*w,y-.118*w,h],[x+s*.83*w,y,h+.009],[x+s*.705*w,y+.108*w,h]]);
  }
  B.fasten(c,x,y,h+.93*r,.82*r);
  bead(c,x,y,h+1.16*r,2.21*r);
  for(const s of sides)rope(blend(c,milk,.18),r*.46,
    [[x-420*r*s,y-420*r,h+2.19*r],[x,y,h+3.07*r],[x+420*r*s,y+420*r,h+2.19*r+(s<0?.43*r:0)]]);
}

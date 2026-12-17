// Curved appliqué patterns. Measurements of the front pieces use the same
// chart as the needle. The colour, lining, stuffing and thread are independent.
import * as T from 'three';
import {ball,put,solid} from './tailor.js';
import {floss,cord,sides,tau,stitch,facing,blend,sp,mix} from './city-seams.js';
import {pocket,frog,clothBow,tassel,ivory,gold,milk} from './city-needle.js';
import {girdle,frontCord} from './city-handwork.js';
import {emblem} from './city-applique.js';
const {PI,sin,cos,min,max,pow,atan2,hypot,sqrt,abs,ceil,round}=Math;
export function atelier(B){
  const {row,g,at,tilt,mat,rope,bead,flower,line,tack,patch,fasten,ribbon}=B;
  const {dye,trim,finish,n}=row;
  const {fabric}=finish;
  // Keep all embroidery on the warp. The centre bulges away from the
  // cloth, but the boundary still returns to the substrate.
  function oval(c,x,y,rx,ry,z=.014,edge=null,stuff=.009,weave='velvet',a=0,title='绣贴'){
    const rot=(u,v,d)=>[x+cos(a)*rx*u-sin(a)*ry*v,y+sin(a)*rx*u+cos(a)*ry*v,z+d];
    const shape=(u,t)=>{
      const v=(t*2-1)*.998,w=(u*2-1)*sqrt(1-v*v);
      return rot(w,v,stuff*(1-w*w-v*v));
    };
    const rim=(t,q=1,h=0)=>rot(q*cos(t*tau),q*sin(t*tau),h+stuff*(1-q*q));
    patch(c,shape,min(.021,max(.006,z+.001)),max(7,min(28,ceil(rx/3))),max(12,min(30,ceil(ry/2))),weave,title);
    if(edge)line(edge,t=>rim(t,.987,.001),min(.0065,.00032*min(rx,ry)),max(17,ceil(.95*max(rx,ry))),true);
    return rim;
  }
  function loop(c,x,y,rx,ry,z=.021,r=.005,a=0){
    const f=t=>[x+cos(a)*rx*cos(t*tau)-sin(a)*ry*sin(t*tau),y+sin(a)*rx*cos(t*tau)+cos(a)*ry*sin(t*tau),z];
    line(c,f,r,max(17,ceil(max(rx,ry)*.96)),true);return f;
  }
  function square(c,x,y,w,h,z=.019,edge=null,corner=4,kind='twill',a=0,stuff=.004,title='贴布'){
    const path=(u,t,d=0)=>{
      const R=min(w*.41,h*.444,corner);
      const inset=R-sqrt(max(0,R*R-max(0,R-h*min(t,1-t))**2));
      const X=(u-.5)*(w-2*inset),Y=(t-.5)*h;
      return [x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a),z+stuff*sin(PI*u)*sin(PI*t)+d];
    };
    patch(c,(u,v)=>path(u,v),min(.023,max(.007,z+.001)),min(35,max(6,ceil(w/6))),min(26,max(8,ceil(h/6))),kind,title);
    if(edge){
      for(const v of [.014,.986])line(edge,u=>path(u,v,.001),.0043,max(6,ceil(w/9)));
      for(const u of [.007,.993])line(edge,t=>path(u,t,.001),.0043,max(9,ceil(h/6)));
    }
    return path;
  }
  // Rounded textile leaf on a straight or curved midrib. Endpoints retain
  // a tiny edge for a closed return seam, including the pointed leaves.
  function leaf(c,x0,y0,x1,y1,w,z=.015,vein=null,curl=0,kind='satin',roundness=.72){
    const len=hypot(x1-x0,y1-y0),nx=(y1-y0)/len,ny=(x0-x1)/len;
    const form=(u,t,d=0)=>{
      const v=(u-.5)*w*(.044+.956*sin(t*PI)**roundness)+curl*sin(t*PI);
      return [mix(x0,x1,t)+nx*v,mix(y0,y1,t)+ny*v,z+.008*sin(PI*u)*sin(t*PI)+d];
    };
    patch(c,(u,t)=>form(u,t),min(.014,max(.006,z)),max(4,min(11,round(w/4))),max(8,min(20,round(len/4))),kind,'叶瓣与羽片');
    if(vein)line(vein,t=>form(.5,t*.91,.002),min(.0037,w*.00023),10);
    return form;
  }
  function padded(c,x,y,rx,ry,z,d,kind='plush',angle=0,label='填绒绣饰'){
    const fabric=mat(c,kind,label);
    return ball(g,fabric,at(x,y,z),[rx,ry,d],[0,tilt(x,y),-angle]);
  }
  function button(c,x,y,r=.034,z=.029,thread='#fff0cf',kind='canvas'){
    const hub=new T.Group();hub.position.set(...at(x,y,z));hub.rotation.y=tilt(x,y);g.add(hub);
    const m=mat(c,kind,'包布纽扣'),dark=mat(blend(c,'#21130b',.59),'floss','扣眼');
    fasten(c,x,y,z,min(.009,r*.34));
    ball(hub,m,[0,0,0],[r,r,.41*r]);
    cord(hub,m,t=>[.836*r*cos(t*tau),.836*r*sin(t*tau),.302*r],r*.137,25,true,7);
    for(const u of sides)for(const v of sides)
      ball(hub,dark,[r*.223*u,r*.214*v,r*.374],[r*.133,r*.133,.075*r]);
    for(const s of sides)cord(hub,floss(thread),[[-.229*r,s*.221*r,r*.395],[0,0,r*(.56+s*.033)],[.229*r,-s*.221*r,r*.398]],r*.072,7);
  }
  function corner(c,x,y,w,h,z,trim){
    const k=square(c,x,y,w,h,z,null,6);
    for(const v of [.063,.937])tack(trim,t=>k(.042+t*.916,v,.002),max(5,round(w/8)),.0024);
    for(const u of [.046,.954])tack(trim,t=>k(u,.068+t*.864,.002),max(5,round(h/8)),.0024);
    return k;
  }
  function strap(c,path,w=21,h=.026,edge=null,kind='twill'){
    const seam=frontCord(B,path,c,edge||blend(c,ivory,.17),w,h,kind);
    for(const [x,y] of [path[0],path.at(-1)])fasten(c,x,y,h,.006);
    return seam;
  }
  function cross(c,trim,w=25,end=270,bend=70,kind='twill'){
    const top=strap(c,[[263,-23],[338,28],[392,56]],w,.017,trim,kind);
    const low=strap(c,[[541,-23],[430,39],[end+24,bend],[end,175],[end-4,246]],w,.031,trim,kind);
    return [top,low];
  }
  function collar(c,edge,w=196,h=71,level=.038,fold=0,kind='twill',slope=0){
    const shapes=[];
    for(const s of sides){
      const form=(u,t,d=0)=>{
        const b=sin(u*PI),lo=4+h*(.472+.568*b**.689)-slope*u;
        const X=400+s*(3+u*w+7*(1-t)-5*b*t);
        return [X,-23+(lo+23)*t-7*b*(1-t),level+.012*b-.008*(1-t)+d+.009*sin(t*PI)];
      };
      shapes.push(form);
      patch(c,(u,t)=>form(s<0?1-u:u,t),.031,27,11,kind,'翻领裁片');
      line(edge,u=>form(u,.997,.002),.0077,34);
      tack(blend(c,edge,.6),u=>form(u,.882,.002),24,.00235);
      if(fold)line(edge,u=>form(u,.744,.002),.0056,32);
      for(const u of [.05,.94]){const [x,y,z]=form(u,.715);fasten(c,x,y,z,.006)}
    }
    return shapes;
  }
  function bib(c,x=400,y=54,w=143,h=102,edge=ivory,buttons=milk){
    const dx=208*B.cut.scale*sp(sin(.417));
    for(const s of sides)button(buttons,400+s*dx,19,.052,.029,'#764329','velvet');
    pocket(B,c,x,y,w,h,.023,edge,.257);
    tack(edge,t=>[400+398*(t-.5),6+2*sin(t*8),.006],28,.00355);
    for(const s of sides)tack(edge,t=>[400+s*(dx+15+t*82),29+80*t,.004],10,.0029);
  }
  function front(c,lip,x=400,w=12,z=.022,start=-14,end=247){
    return strap(c,[[x,start],[x+1.2,98],[x,end]],w,z,lip,fabric);
  }
  function tuft(c,x,y,r,z=.04){
    fasten(c,x,y,z,.006);
    padded(c,x,y,r,r*.982,z,r*.89,'boucle',0,'绒球');
  }
  function fringe(c,x,y,width,len,lift=.025,bend=0,pitch=9){
    const count=round(width/pitch);
    for(let k=0;k<count;k++){
      const d=(k+.5)/count-.5;
      line(c,t=>[x+width*d+t*(d*6+bend)+1.29*sin(7*t+k),y+t*len*(.96+.056*cos(k*2.41)),lift+.003*sin(k+3*t)],.0048,8);
    }
  }
  // A continuous patterned border follows a real sash around the side
  // seams. Register each diamond on the sash, never on a planar projection.
  function diamonds(y,height,base,lip,colours,rep=38,kind='brocade',inset=0){
    const band=girdle(B,y,height,base,lip,kind,inset);
    const place=(a,t,d)=>band(a>PI?a-tau:a<-PI?a+tau:a,t,d);
    const thread=floss(lip);
    for(let i=0;i<rep;i++){
      const at=(u,v,d=0)=>place((i+u)*tau/rep,.5+v,d);
      const rhombus=(x,rise,width,z,c)=>{
        const tip=(u,v)=>at(x+width*(u-.5)*(1-.97*abs(2*v-1)),(v-.5)*rise,z);
        facing(g,mat(c,kind,'嵌织菱纹'),tip,.004,height*.002,{loop:false,radial:true,cols:3,rows:4});
      };
      rhombus(0,.685,.774,.006,colours[i%colours.length]);
      rhombus(0,.289,.321,.011,lip);
      for(const s of sides)cord(g,thread,t=>at(t-.5,s*(.378-.735*abs(t-.5)),.007),.0027,7);
    }
  }
  // Join the front part of a cross-body strap at the neckline. Pass the
  // strap behind one armhole, across the back and under the opposite arm.
  function sling(c,start,end,w=20,lip=ivory,kind='canvas',lift=.019){
    const [x,y]=start,[tx,ty]=end,s=Math.sign(x-400),pitch=B.cut.top>.91?288.26:256;
    const points=[[abs(B.angle(x)),(256-y)/pitch,.026],[1.23,.959,.024],[1.76,.947,.018],[2.23,.854,.02],
      [3.02,.621,.018],[4,.392,.024],[4.78,.238,.035],[tau-abs(B.angle(tx)),(256-ty)/pitch,lift]];
    const p=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(s*x,y,z)));
    const form=(u,t,h=0)=>{
      const a=p.getPoint(t),v=p.getTangent(t),d=(u-.5)*w*.00248;
      let theta=a.x+d*v.y/.54;
      if(abs(theta)>PI)theta-=Math.sign(theta)*tau;
      return B.cut.basis(theta,min(1.005,a.y-d*v.x/.65),a.z+(n===500?.044*sin(t*PI):0)+.005*sin(PI*u)+h);
    };
    facing(g,mat(c,kind,'挎包背带'),form,.018,1.6,{loop:false,cols:6,rows:88});
    for(const u of [.105,.895]){
      cord(g,floss(c),t=>form(u,t,.001),.0045,88);
      stitch(g,floss(lip),t=>form(u,t,.004),122,.00196);
    }
  }
  return {...B,diamonds,sling,n,dye,trim,fabric,oval,loop,square,leaf,padded,button,corner,strap,cross,collar,bib,front,tuft,fringe,
    waist:(...p)=>girdle(B,...p),pocket:(...p)=>pocket(B,...p),bow:(...p)=>clothBow(B,...p),
    knot:(...p)=>frog(B,...p),tassel:(...p)=>tassel(B,...p),emblem:(...p)=>emblem(B,...p)};
}

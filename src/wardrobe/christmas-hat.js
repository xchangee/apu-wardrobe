import * as T from "three";
import {ball,shade,tube} from "./tailor.js";
import {crown,textile} from "./hat-shapes.js";
import {markTrim} from "./head-trim.js";
import {finish,gold,nap} from "./head-finishes.js";

const {sin,cos,PI,pow,max}=Math,tau=PI*2;
const ring=points=>new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,"catmullrom",.46);

// A folded double layer of felt. Pin the leaves and the berry cluster to
// the front of the shearling cuff, independently of the swinging tip.
function holly(parent){
  const pin=new T.Group();
  parent.add(pin);
  pin.position.set(.239,.132,.412);
  pin.rotation.set(-.095,.49,-.121,"ZXY");
  const gilt=gold(),berry=finish("enamel","#db213b");
  for(const [angle,length,dye] of [[1.03,.182,"#145440"],[-1.252,.164,"#145440"],[-.235,.208,"#24704c"]]){
    const leaf=new T.Group();
    pin.add(leaf);
    leaf.rotation.z=angle;
    const ridge=t=>.031*sin(t*PI)+.005*t-.014*t*t;
    textile(leaf,nap("felt",dye),32,48,(u,t)=>{
      const a=tau*u,w=pow(sin(PI*t),.73);
      const lobe=.045+.018*pow(max(0,cos(6*PI*t)),3);
      return [w*lobe*sin(a),t*length,ridge(t)+.017*w*cos(a)-.019*w*sin(a)**2];
    },.35,.43);
    tube(leaf,gilt,Array.from({length:7},(_,k)=>{
      const t=.12+.117*k;
      return [0,t*length,ridge(t)+.017*pow(sin(PI*t),.73)];
    }),.0036);
  }
  for(const [x,y,z] of [[-.044,.017,.041],[.039,.023,.042],[-.002,-.045,.044]]){
    ball(pin,berry,[x,y,z],[.046,.044,.044]);
    ball(pin,gilt,[x*1.2,y*1.2,z+.043],[.009,.009,.006]);
  }
}

// Sweep between the short inside fold and the longer outer edge. The
// sections turn gradually past horizontal so the tapered end hangs down.
function velvet(parent){
  const inside=ring([[-.435,.099,0],[-.421,.238,0],[-.393,.386,.004],
    [-.348,.536,.012],[-.322,.638,.029],[-.334,.683,.049],[-.365,.694,.071],
    [-.408,.674,.1],[-.448,.618,.13],[-.484,.535,.17],[-.526,.464,.223],
    [-.56,.424,.252]]);
  const outside=ring([[.435,.099,.394],[.409,.26,.375],[.339,.414,.331],
    [.236,.57,.284],[.097,.717,.232],[-.034,.807,.188],[-.176,.86,.15],
    [-.332,.875,.125],[-.47,.821,.097],[-.56,.718,.07],[-.605,.573,.046],
    [-.56,.424,0]]);
  const red=nap("velvet","#b51f36");
  function surface(u,t){
    const a=tau*(u-.5),l=inside.getPoint(t),r=outside.getPoint(t);
    const roll=1+.014*cos(8*a+6*t)+.011*sin(5*a-4*t)
      -.051*max(0,cos(5*a+.63-4*t))**8*sin(PI*t)**2;
    const f=.5*(1+sin(a)*roll);
    return [l.x+(r.x-l.x)*f,l.y+(r.y-l.y)*f,l.z+r.z*cos(a)*roll];
  }
  const split=7/11;
  // Split along the seam at the bend. Only the fabric on the far side
  // of that seam shares the pom's spring joint.
  for(const [from,to] of [[0,split],[split,1]]){
    const mesh=textile(parent,red,112,Math.round((to-from)*88),
      (u,v)=>surface(u,from+v*(to-from)),4/.73,1.88*(to-from));
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)+1.88*from);
    shade(mesh,(x,y,z)=>.74+.26*T.MathUtils.smoothstep(y,.182,.35));
  }
}

function pom(parent,wool){
  const where=[-.575,.42,.244];
  textile(parent,wool,104,66,(u,t)=>{
    const a=tau*u,b=PI*(t-.5),x=cos(b)*sin(a),y=sin(b),z=cos(b)*cos(a);
    const r=.145+.008*cos(17*x+12*y)*sin(18*z+13*x)
      +.006*sin(22*y-17*z)*cos(19*x+25*z)+.004*sin(38*x+32*z)*cos(37*y);
    return [where[0]+x*r,where[1]+y*r,where[2]+z*r];
  },1.21,.58);
  markTrim(parent,parent.children.length-2,[-.454,.646,.117],where,"puff");
}

export function christmasHat(parent){
  const wool=nap("wool","#fff3de");
  velvet(parent);
  pom(parent,wool);
  crown(parent,wool,[
    [.021,.36,.305],[.006,.434,.38],[.02,.493,.439],[.063,.521,.461],
    [.131,.519,.46],[.194,.498,.445],[.219,.454,.405],[.206,.369,.302],
    [.135,.348,.286],[.021,.36,.305]
  ],{rise:0,segments:160,rows:48,arc:true,patternU:5/.59,patternV:1.34,
    shape:([x,y,z],a,t)=>{
      const ridge=1+.007*cos(23*a+2*t)+.004*cos(37*a+18*t)*cos(43*t+5*a);
      return [x*ridge,y+.011*cos(3*a+.5)+.004*sin(15*a+3*t),z*ridge];
    }});
  holly(parent);
}

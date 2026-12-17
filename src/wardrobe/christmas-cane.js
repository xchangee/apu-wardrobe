import * as T from "three";
import {ball} from "./tailor.js";
import {ribbon} from "./hat-shapes.js";
import {panel} from "./sewing.js";
import {finish} from "./hand-materials.js";

const {PI,sin,cos,min,max}=Math;
export function handCane(g){
  const cane=new T.Group();
  g.add(cane);
  cane.position.set(-.666,.505,.056);
  cane.rotation.set(.635,-.155,.429);
  // Sweep continuous sugar stripes by arc length from the grip, around
  // the hook and onto the rounded end, sharing a normal along each seam.
  const stem=.55,bend=.119,r=.039,arc=PI*bend,end=stem+arc+.064;
  const height=end+PI*r;
  function point(u,v){
    const q=v*height-PI*r/2;
    const s=min(end,max(0,q));
    const a=min(PI,max(0,(s-stem)/bend));
    const b=2*PI*(u+6.65*s),cap=(q-s)/r;
    const x=bend*(cos(a)-1),y=min(stem,s)+bend*sin(a)-max(0,s-stem-arc);
    const side=sin(b)*cos(cap),along=sin(cap);
    return [x+r*(cos(a)*side-sin(a)*along),y+r*(sin(a)*side+cos(a)*along),r*cos(b)*cos(cap)];
  }
  const red=finish("candy","#d31a36"),white=finish("candy","#fff5da");
  const n=48,m=228;
  const candy=panel(cane,white,n,m,point,1,1,true);
  const c=new Float32Array((n+1)*(m+1)*3);
  const berry=new T.Color("#cf112b"),cream=new T.Color("#fff5db");
  for(let j=0,k=0;j<=m;j++)for(let i=0;i<=n;i++,k++){
    const color=(i>6&&i<25||i>31&&i<35)?berry:cream;
    color.toArray(c,3*k);
  }
  candy.geometry.setAttribute("color",new T.BufferAttribute(c,3));
  ribbon(cane,finish("silk","#176043"),[0,.315,.032],.365,[-.29,.21,-.35]);
  for(const s of [-1,1])ball(cane,red,[s*.019,.322,.067],[.022,.022,.021]);
  ball(cane,finish("brass","#ffd06b"),[0,.294,.077],[.017,.017,.017]);
}

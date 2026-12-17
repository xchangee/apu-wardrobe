// Millimetre-scale findings share the local frame of the upper. +Z points
// out of the leather, +X follows the cut and +Y points towards the ankle.
import * as T from 'three';
import {put,shade} from './tailor.js';
import {panel} from './sewing.js';
import {roundUV,sizeUV} from './shoe-materials.js';

const {PI,cos,sin}=Math,tau=2*PI;
export function seat({p,mount},a,y,d,tilt=0){
  const V=(a,y)=>new T.Vector3(...p(a,y,d));
  const x=V(a+.003,y).sub(V(a-.003,y)).normalize();
  const z=x.clone().cross(V(a,y+.001).sub(V(a,y-.001))).normalize();
  const joint=mount(p(a,y,d));
  joint.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z));
  joint.rotateZ(tilt);
  return joint;
}
export function bead(parent,m,pos,r,w=r,h=r,n=12,rot){
  const obj=put(parent,new T.SphereGeometry(1,n,Math.max(5,Math.ceil(n*.58))),m,pos,rot);
  obj.scale.set(r,w,h);
  return roundUV(obj,r,w,h);
}
export function ring(g,m,pos,r,w,n=24){
  return put(g,new T.TorusGeometry(r,w,7,n),m,pos);
}

// Sweep a drawn contour with a variable thread gauge. Restore the normal
// across the UV seam and turn both cut ends into the work. For small closed
// links the start and end have a shared rotation-minimising frame.
export function strand(g,m,curve,r,steps=16,closed=false,sides=6){
  const pts=Array.isArray(curve)?curve:Array.from({length:steps+(closed?0:1)},(_,i)=>curve(i/steps));
  const spline=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed);
  const geo=new T.TubeGeometry(spline,steps,1,sides,closed);
  const {position:P,normal:N}=geo.attributes;
  const radius=t=>typeof r==='function'?r(t):r;
  for(let j=0;j<=steps;j++){
    const t=j/steps,o=spline.getPointAt(t),width=radius(t);
    for(let i=0;i<=sides;i++){
      const k=j*(sides+1)+i;
      P.setXYZ(k,o.x+N.getX(k)*width,o.y+N.getY(k)*width,o.z+N.getZ(k)*width);
    }
  }
  if(!closed){
    const ix=Array.from(geo.index.array),last=(sides+1)*steps;
    for(let i=1;i<sides-1;i++)ix.push(0,i,i+1,last,last+i+1,last+i);
    geo.setIndex(ix);
  }
  return sizeUV(put(g,geo,m),spline.getLength(),tau*radius(.5),closed);
}

// Flared rolled flange, compressed underside and the darker bored wall.
// A leather punch has a low unplated lip. The collar and the well both
// face forwards, so there is no Z-fighting with the continuous vamp.
export function bore(g,lip,inside,r,plated=false){
  const n=plated?22:r<.0046?9:13;
  const section=plated?
    [[.625,.06],[.63,.22],[.694,.323],[.783,.338],[.903,.255],[1,.23],[1.053,.157],[1.04,.067],[.96,-.128]]:
    [[.665,.043],[.756,.142],[.913,.16],[1.124,.031],[1.179,-.344],[1.08,-.755]];
  const dish=panel(g,lip,n,section.length-1,(u,v)=>{
    const [w,h]=section[Math.round(v*(section.length-1))];
    return [sin(tau*u)*w*r,cos(tau*u)*w*r,h*r];
  },1,1,true);
  sizeUV(dish,tau*r,.78*r,true);
  shade(dish,(x,y,z)=>.56+.47*T.MathUtils.smoothstep(z/r,-.05,plated?.255:.156));
  const well=put(g,new T.CircleGeometry(.72*r,n),inside,[0,0,r*.051]);
  shade(well,(x,y)=>.56-.33*y/r);
}

// A row of tightly gathered thread arcs, e.g. the binding around a woven
// patch. Feed a tangent-local origin and a front-facing elliptical rim.
export function overcast(g,m,rx,ry,z,count,r,lift=.0025,from=0,to=tau){
  for(let j=0;j<count;j++){
    const a=from+(to-from)*(j+.5)/count;
    strand(g,m,t=>{
      const h=lift*cos(PI*t),q=a+.29*(t-.5)*(to-from)/count;
      return [(rx+h)*cos(q),(ry+h)*sin(q),z+lift*(sin(PI*t)-.62)];
    },r,4,false,5);
  }
}

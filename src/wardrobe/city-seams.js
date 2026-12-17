import * as T from 'three';
import {put,shade} from './tailor.js';
import {textile} from './city-drape.js';
import {panel,sew} from './sewing.js';
const {PI,cos,sin,abs,hypot,floor,max,min,round,pow}=Math;
export const tau=PI*2;
export const mix=T.MathUtils.lerp,ease=T.MathUtils.smoothstep;
export const sp=(x,k=.85)=>Math.sign(x)*pow(abs(x),k);
export const sides=[-1,1];
export const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
export const point=a=>a.isVector3?a.clone():new T.Vector3(...a);
export const push=([x,y,z],depth)=>{const r=1+depth/max(.12,hypot(x,z));return [x*r,y,z*r]};
export const seq=(n,fn,end=false)=>Array.from({length:n+(end?1:0)},(_,k)=>fn(k/n));

// Dense roll geometry only where the piping turns. Endcaps are closed.
export function cord(root,mat,fn,r=.006,steps=36,loop=false,segments=6){
  const list=Array.isArray(fn)?fn:seq(steps,fn,!loop);
  const path=new T.CatmullRomCurve3(list.map(point),loop);
  const n=max(steps,round(list.length*1.36),6);
  // Roll the exposed ends under, within the previous end planes. The cap
  // and the standing part share a ring, including at the texture seam.
  const bent=!loop&&r>.0021&&n>=6&&path.getLength()>r*3;
  const count=n+(bent?2:0);
  const geom=new T.TubeGeometry(path,count,r,segments,loop);
  if(!loop){
    const triangles=Array.from(geom.index.array),last=count*(segments+1);
    if(bent){
      const {position,normal,uv}=geom.attributes;
      const tangent=new T.Vector3(),p=new T.Vector3(),radial=new T.Vector3();
      const inset=min(r*.83,path.getLength()/count*.86);
      for(const s of [0,1]){
        const start=path.getPointAt(s);
        tangent.copy(path.getTangentAt(s)).multiplyScalar(s?1:-1);
        for(let j=0;j<=segments;j++){
          const i=s*last+j,adj=i+(s?-1:1)*(segments+1);
          radial.fromBufferAttribute(normal,i);
          p.copy(start).addScaledVector(radial,r*.416);
          position.setXYZ(i,...p);
          p.copy(start).addScaledVector(tangent,-inset).addScaledVector(radial,r*.985);
          position.setXYZ(adj,...p);
          normal.setXYZ(i,...radial.addScaledVector(tangent,1.76).normalize());
          normal.setXYZ(adj,...radial.fromBufferAttribute(normal,adj).addScaledVector(tangent,.127).normalize());
          uv.setX(adj,s+(s?-1:1)*inset/path.getLength());
        }
      }
    }
    for(let i=1;i<segments-1;i++)triangles.push(0,i,i+1,last,last+i+1,last+i);
    geom.setIndex(triangles);
  }
  return put(root,geom,mat);
}

// A blind stitch dips through the fabric at each end and catches the light
// in the middle. Thread pitch is measured on the arc, even over pleats.
export function stitch(g,m,fn,count=72,r=.00265,fullness=.64,sink=0){
  const p=[],n=[],uv=[],tri=[],light=[];
  // A pre-cut path includes the exact intersections with the folded
  // pattern's triangle edges. Resampling it here could skip a short fold.
  const samples=Array.isArray(fn)?fn.map(point):seq(max(22,count*2),t=>point(fn(t)),true);
  const distances=[0];
  for(let i=1;i<samples.length;i++)distances.push(distances.at(-1)+samples[i-1].distanceTo(samples[i]));
  const length=distances.at(-1);
  if(!(length>.001))return;
  let k=0;
  const at=u=>{
    const d=u*length;
    while(k+2<samples.length&&distances[k+1]<d)k++;
    return samples[k].clone().lerp(samples[k+1],(d-distances[k])/max(.000001,distances[k+1]-distances[k]));
  };
  const up=new T.Vector3(0,1,0),side=new T.Vector3(1,0,0);
  for(let i=0;i<count;i++){
    const w=fullness+.031*cos(23*i);
    const a=at((i+.5-w*.5)/count),b=at((i+.5+w*.5)/count);
    const d=b.clone().sub(a),span=d.length();if(span<.0001)continue;
    d.normalize();
    const u=d.clone().cross(abs(d.y)<.9?up:side).normalize();
    const v=d.clone().cross(u).normalize();
    const o=p.length/3;
    // Three cross-sections describe the strained ends and fuller centre.
    // Do not bridge the circumference of the UV chart in a single face.
    const loops=3,radial=6,stride=radial+1;
    const shade=t=>light.push(t,t**1.02,t**1.045);
    const pitch=span/max(.019,10.7*r);
    p.push(a.x,a.y,a.z-sink);n.push(-d.x,-d.y,-d.z);uv.push(0,.5);shade(.54);
    const turn=min(.218,max(.10,r*.94/span));
    for(let band=0;band<loops;band++){
      const t=band===0?turn:band===1?.5:1-turn;
      const mid=a.clone().lerp(b,t);
      mid.z-=sink*(band===1?.025:.153);
      const rise=band===1?1.02:.87;
      for(let j=0;j<=radial;j++){
        const alpha=tau*(j%radial)/radial;
        const normal=u.clone().multiplyScalar(cos(alpha)).addScaledVector(v,sin(alpha));
        p.push(...mid.clone().addScaledVector(normal,r*rise));
        n.push(...normal.addScaledVector(d,.359*(band-1)).normalize());
        uv.push(t*pitch,1-j/radial);
        shade(band===1?1:.868);
        if(j===radial)continue;
        const q=o+1+band*stride+j;
        if(!band)tri.push(o,q+1,q);
        if(band<loops-1)tri.push(q,q+1,q+1+stride,q,q+1+stride,q+stride);
        else tri.push(q,q+1,o+1+loops*stride);
      }
    }
    p.push(b.x,b.y,b.z-sink);n.push(...d);uv.push(pitch,.5);shade(.54);
  }
  if(!tri.length)return;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(tri);geom.userData.grain=true;
  geom.userData.pileCount=0;
  geom.setAttribute('color',new T.Float32BufferAttribute(light,3));
  geom.userData.stitchSpan=23;
  return put(g,geom,m);
}

// A padded fabric strip has a shallow channel below the topstitch and a
// rounded fold on its two free edges. lift is local to the pattern.
export function facing(g,mat,fn,depth,width,options={}){
  const {loop=true,cols=88,rows=5,light=.14,cx=0,cz=0,radial=true}=options;
  const band=panel(g,mat,cols,rows,(u,v)=>fn(u,v,0),1,width,loop);
  shade(band,(x,y,z,k)=>1-light*cos(PI*floor(k/(cols+1))/rows)**6);
  sew(band,depth,{radial,cx,cz,steps:4,lining:.65,roll:.79});
  return band;
}
export function darken(hex,n){return new T.Color(hex).multiplyScalar(n)}
export function floss(hex){return textile(hex,'floss','绣线与缉线')}

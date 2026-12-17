// Turned wooden buttons. Four real bores meet the recessed face and
// underside. A quarter of the face is ruled from each hole to the outer
// lip, welding opposite axes and the rim so the thread can pass through.
import * as T from 'three';
import {put} from './tailor.js';
import {cord,tau,sides} from './city-seams.js';
const {sin,cos,PI,hypot}=Math;
function turned(r){
  const p=[],tri=[],uv=[],rgb=[],weld=new Map();
  function vertex(x,y,z,k=1){
    const key=[x,y,z].map(t=>Math.round(t*1e6)).join(',');
    if(weld.has(key))return weld.get(key);
    const i=p.length/3;weld.set(key,i);
    p.push(r*x,r*y,r*z);uv.push(.5+.5*x,.5+.5*y);
    const q=y+.18*x-.103*sin(3*x+1.7*y)+.044*cos(6*x+1.9*y);
    const light=k*(.917+.038*sin(27*q+.37*cos(y*5))+.031*cos(64*q)+.014*sin(103*q+.66*x));
    rgb.push(light,light**1.17,light**1.36);
    return i;
  }
  function join(a,b){
    if(!a)return;
    for(let i=1;i<a.length;i++)tri.push(a[i-1],b[i-1],b[i],a[i-1],b[i],a[i]);
  }
  const steps=16,rim=.66;
  for(let segment=0;segment<4;segment++){
    const a=PI*.5*segment,X=cos(a),Y=sin(a);
    let prev;
    // From back to front, roll the rim around the inside of each hole.
    for(const [h,t,z,k] of [[0,1,-.19,.71],[.17,.66,-.19,.78],[.17,.33,-.19,.76],[.17,0,-.19,.63],
      [.139,0,-.176,.45],[.128,0,-.129,.23],[.128,0,.089,.25],[.138,0,.125,.46],[.169,0,.143,.72],
      [.17,.17,.145,.95],[.17,.4,.147,1],[.17,.63,.15,1],[.17,.825,.155,.99],[0,1,.16,.965]]){
      const next=[];
      for(let i=0;i<=3*steps;i++){
        const u=i/steps;
        const x=rim*(u<=1?u:u<=2?cos((u-1)*PI*.5):0),y=rim*(u<=1?0:u<=2?sin((u-1)*PI*.5):3-u);
        const dx=x-.248,dy=y-.248;
        const f=t+(1-t)*h/hypot(dx,dy);
        const q=.248+dx*f,b=.248+dy*f;
        next.push(vertex(q*X-b*Y,b*X+q*Y,z,k));
      }
      join(prev,next);prev=next;
    }
  }
  let prev;
  for(const [radius,z,k] of [[rim,.16,.965],[.702,.153,.77],[.736,.158,.735],[.774,.212,.899],[.799,.247,.957],
    [.862,.267,1],[.922,.241,1],[.977,.18,.965],[1,.101,.929],[1,-.081,.835],[.974,-.151,.73],[.921,-.19,.71],[rim,-.19,.71]]){
    const next=[];
    for(let i=0;i<=4*steps;i++){
      const a=tau*i/(4*steps);
      next.push(vertex(radius*cos(a),radius*sin(a),z,k));
    }
    join(prev,next);prev=next;
  }
  const geo=new T.BufferGeometry();
  for(const [key,values,size] of [['position',p,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new T.Float32BufferAttribute(values,size));
  geo.setIndex(tri);geo.computeVertexNormals();
  return geo;
}
export function woodButton(g,point,r,wood,thread,tilt=0,twist=0){
  const root=new T.Group();g.add(root);
  root.position.set(...point);root.rotation.set(0,tilt,twist,'YXZ');
  put(root,turned(r),wood);
  // Two parallel thread passes under the face, continuing into the placket.
  for(const s of sides)for(const d of sides){
    const x=r*(s*.248+.038*d);
    cord(root,thread,[[x,-.13*r,-.44*r],[x,-.253*r,.04*r],[x,-.214*r,.192*r],
      [x,0,.236*r],[x,.214*r,.192*r],[x,.253*r,.04*r],[x,.13*r,-.44*r]],r*.0431,17,false,6);
  }
  return root;
}

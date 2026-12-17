// An upright stem can swing into the cheek when a high arm pose rolls
// the whole hand inwards. Let the round mitten turn it outward while
// the stem continues to press into the palm. Swinging baskets and cameras
// already have their own handle joints and do not need a second hinge.
import * as T from 'three';
import {mid} from './binding.js';
const {abs,sin,cos,max}=Math;
const {smoothstep}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const palm=V(mid-.641,.686,.059),axis=V(),joint=V(),sample=V();
const transform=new T.Matrix4();
const cache=new WeakMap();
function reaches(item){
  if(cache.has(item))return cache.get(item);
  const cells=new Map();
  for(const m of item.children){
    if(!m.isMesh)continue;
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      sample.fromBufferAttribute(p,i).sub(palm);
      if(sample.y<-.012||sample.lengthSq()<.135*.135)continue;
      const bin=(Math.floor(36*sample.x)*96+Math.floor(36*sample.y))*96+Math.floor(36*sample.z);
      const old=cells.get(bin);
      if(!old||sample.x+sample.y*.6>old.x+old.y*.6)cells.set(bin,sample.clone());
    }
  }
  const pts=[...cells.values()];
  cache.set(item,pts);
  return pts;
}
// Cross section of the near side of the hood in head space. Allow the
// stem to settle into the soft pile, with more room for the moving ear.
function side(y,z){
  const Z=abs(z);
  const hood=.795-1.79*max(0,1.32-y)**2-.48*Z*Z;
  const ear=.314*smoothstep(y,1.286,1.478)*(1-smoothstep(abs(z-.061),.145,.289));
  return hood+ear;
}
export function wrist(item,head){
  transform.multiplyMatrices(head.bone.matrixWorld,head.inverse).invert().multiply(item.parent.matrixWorld);
  joint.copy(palm).applyMatrix4(transform);
  const e=transform.elements;
  let theta=0,c=1,s=0;
  for(const p of reaches(item)){
    const x=p.x*e[0]+p.y*e[4]+p.z*e[8],y=p.x*e[1]+p.y*e[5]+p.z*e[9];
    if(y<.015)continue;
    const z=joint.z+p.x*e[2]+p.y*e[6]+p.z*e[10];
    if(joint.x+c*x-s*y+side(joint.y+s*x+c*y,z)<=0)continue;
    // Find the least extra rotation that lets this point pass. Once the
    // arm drops, the unrestricted pose returns without accumulated drift.
    let lo=theta,hi=1.17;
    for(let i=0;i<11;i++){
      const a=(lo+hi)*.5,C=cos(a),S=sin(a);
      if(joint.x+C*x-S*y+side(joint.y+S*x+C*y,z)>0)lo=a;
      else hi=a;
    }
    theta=hi;c=cos(hi);s=sin(hi);
  }
  axis.set(e[2],e[6],e[10]).normalize();
  item.quaternion.setFromAxisAngle(axis,theta);
  item.position.copy(palm).applyQuaternion(item.quaternion).negate().add(palm);
  item.updateMatrixWorld(true);
}

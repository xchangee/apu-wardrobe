// Read the pose of the toy. Only the wardrobe receives corrections:
// the collar clears the chin, the sleeves clear the hands and the hem
// and hanging bags ride over the moving shoes.
import * as T from 'three';
import {hemClearance,collarClearance} from './hem-clearance.js';
import {wrist} from './wrist-clearance.js';
import {posePoint} from './cloth-grid.js';
import {sectors,mid} from './binding.js';
const {min,max,sqrt,ceil,floor}=Math;
const V=(...args)=>new T.Vector3(...args);
const cache=new WeakMap();
const scratch=V(),second=V(),trim=V();

// Geometric samples are shared by successive frames and evicted with the
// piece. Cover wide triangles as well as dense areas of stitching.
function samples(item){
  if(cache.has(item))return cache.get(item);
  const cells=new Map();
  const slot=item.stock?'Wardrobe_feet':item.parent.name;
  const pitch=slot==='Wardrobe_feet'?.019:.018;
  const span=1.45*pitch;
  for(const mesh of item.children){
    if(!mesh.isMesh)continue;
    const geo=mesh.geometry,a=geo.attributes,p=a.position,d=a.drape,cell=a.clothCell;
    const indices=geo.index.array;
    const nap=mesh.material?.userData?.pile||0;
    function take(x,y,z,i){
      if(slot==='Wardrobe_feet'&&y<.058)return;
      const key=(floor(x/pitch)*512+floor(y/pitch))*512+floor(z/pitch);
      if(cells.has(key))return;
      const trim=d?.itemSize>3?d.getW(i):0;
      cells.set(key,{rest:V(x,y,z),offset:4*i,nap,
        joints:a.skinIndex?.array,weights:a.skinWeight?.array,
        index:d?d.getX(i)%sectors:0,t:d?d.getY(i)/255:0,weight:d?d.getZ(i)/255:0,
        extra:trim?sectors+1+(trim>>5):0,amount:(trim&31)/31,
        a:cell?4*cell.getX(i):0,b:cell?4*cell.getY(i):0,
        u:cell?cell.getZ(i)/65535:0,v:cell?cell.getW(i)/65535:0});
    }
    for(let i=0;i<p.count;i++)take(p.getX(i),p.getY(i),p.getZ(i),i);
    for(let k=0;k<indices.length;k+=3){
      const i=indices[k],j=indices[k+1],l=indices[k+2];
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const X=p.getX(j)-x,Y=p.getY(j)-y,Z=p.getZ(j)-z;
      const U=p.getX(l)-x,H=p.getY(l)-y,W=p.getZ(l)-z;
      const e=max(X*X+Y*Y+Z*Z,U*U+H*H+W*W,(X-U)**2+(Y-H)**2+(Z-W)**2);
      if(e<=span*span)continue;
      const n=min(20,ceil(sqrt(e)/span));
      for(let r=0;r<n;r++)for(let t=r?0:1;t<=n-r;t++){
        const u=r/n,v=t/n;
        take(x+u*X+v*U,y+u*Y+v*H,z+u*Z+v*W,u>=v&&r+r+t>=n?j:r+t+t>=n?l:i);
      }
    }
  }
  const result=[...cells.values()];
  cache.set(item,result);
  return result;
}
function position(out,q,item,bones){
  const p=q.rest;
  const {weight,t,index}=q;
  const palette=item.drapePalette;
  let rest=p;
  if(q.extra)rest=trim.copy(p).applyMatrix4(palette[q.extra]).lerp(p,1-q.amount);
  if(weight){
    scratch.copy(rest).applyMatrix4(palette[index]);
    if(t)scratch.lerp(second.copy(rest).applyMatrix4(palette[index+1]),t);
    rest=scratch.lerp(rest,1-weight);
  }
  if(bones)posePoint(out,rest,q,bones,q.offset);
  else out.copy(rest).applyMatrix4(item.matrixWorld);
  if(item.stock)out.multiplyScalar(item.unit);
  if(q.a){
    const {texture,stride}=item.collisionGrid;
    const f=texture.image.data,s=stride*4,{a,b,u,v}=q;
    const A=(1-u)*(1-v),B=u*(1-v),C=(1-u)*v,D=u*v;
    out.x+=A*f[a]+B*f[b]+C*f[a+s]+D*f[b+s];
    out.y+=A*f[a+1]+B*f[b+1]+C*f[a+s+1]+D*f[b+s+1];
    out.z+=A*f[a+2]+B*f[b+2]+C*f[a+s+2]+D*f[b+s+2];
  }
}

// A rigid shoulder bag can ride up on a raised toe. Project the two
// shoes along the diagonal on which the bag is free to slide. Keep the
// deepest contact over the base of the case, so the clasps, lining and
// wickerwork move as one. Reuse the same scratch field on the next frame.
const size=50,pitch=40,up=.64,forward=Math.sqrt(1-up*up);
const heights=new Float32Array(size*size),hipSpace=new T.Matrix4(),point=V();
let travel=0;
function resetSling(feet){
  const rig=feet.children[0].skeleton;
  const i=rig.bones.findIndex(b=>b.name==='Apu_Hips');
  hipSpace.multiplyMatrices(rig.bones[i].matrixWorld,rig.boneInverses[i]).invert();
  heights.fill(0);
  travel=0;
}
function upper(p,{nap,rest}){
  const {x,y,z}=point.copy(p).applyMatrix4(hipSpace);
  if(x<-.04||y<.092||z<-.067)return;
  const h=y*up+z*forward;
  travel=max(travel,h-rest.y*up-rest.z*forward);
  const u=x*pitch+4,v=(z*up-y*forward)*pitch+size/2;
  const x0=max(0,ceil(u-3)),x1=min(size-1,floor(u+3)),z1=min(size-1,floor(v+3));
  for(let j=max(0,ceil(v-3));j<=z1;j++){
    const row=j*size,top=h+nap+.022-.005*(j-v)**2;
    for(let i=x0;i<=x1;i++)heights[row+i]=max(heights[row+i],top-.005*(i-u)**2);
  }
}
function supportSling(item,shoes,bones){
  const palette=item.drapePalette;
  // Never add a new correction to last frame's offset.
  palette[2].copy(palette[0]);
  palette[4].identity();
  if(!shoes||travel<.0001)return;
  let lift=0;
  for(const q of samples(item)){
    if(q.index!==2||q.rest.y>.59)continue;
    position(point,q,item,bones);
    const {x,y,z}=point.applyMatrix4(hipSpace);
    const u=x*pitch+4,v=(z*up-y*forward)*pitch+size/2;
    if(u<0||v<0||u>=size-1||v>=size-1)continue;
    const i=floor(u),j=floor(v),a=i+j*size,s=u-i,t=v-j;
    const h=(1-t)*((1-s)*heights[a]+s*heights[a+1])+t*((1-s)*heights[a+size]+s*heights[a+size+1]);
    lift=max(lift,h-y*up-z*forward);
  }
  if(lift>0){
    const d=min(.257,lift,1.55*travel);
    palette[4].makeTranslation(0,d*up,d*forward);
    palette[2].premultiply(palette[4]);
  }
}
const fold=new T.Matrix4(),rotate=new T.Matrix4(),world=V(),anchor=V();
const rest=[
  ['Head',mid,1.54,-.006],['Abdomen',mid,.712,.005],
  ['Sleeve_L',mid-.523,.867,.06],['Sleeve_R',mid+.523,.867,.06],
  ['Hand_L',mid-.641,.686,.059],['Hand_R',mid+.641,.686,.059]
];
export function landmarks(skeleton){
  return rest.map(([name,x,y,z])=>{
    const j=skeleton.bones.findIndex(b=>b.name==='Apu_'+name);
    if(j===-1)throw Error('Missing garment anchor '+name);
    return {bone:skeleton.bones[j],inverse:skeleton.boneInverses[j],matrix:new T.Matrix4(),rest:V(x,y,z),center:V()};
  });
}

export function solve(charts,mounts,bind,stock){
  const worn=i=>(bind||mounts[i].visible)&&mounts[i].children[0];
  const dress=worn(1),accessory=worn(2),hand=worn(3),feet=worn(4);
  const hem=dress?.hemClearance&&(bind?hemClearance():dress.hemClearance);
  const collar=accessory?.collarClearance&&(bind?collarClearance():accessory.collarClearance);
  const sling=!bind&&accessory?.drapeShape?.sling;
  for(const c of charts){
    const m=c.matrix;
    if(bind)m.identity();
    else m.multiplyMatrices(c.bone.matrixWorld,c.inverse);
    c.center.copy(c.rest).applyMatrix4(m);
    rotate.extractRotation(m);
    m.copy(rotate).setPosition(c.center);
  }
  hem?.prepare(charts,dress.userData.freeEdges);
  collar?.prepare(charts,true);
  if(!bind&&hand&&!hand.drapeShape)wrist(hand,charts[0]);
  if(!bind&&accessory?.wingPin){
    // Swing the wings away from the ears when the toy rests on its
    // belly. The pin and centre embroidery stay on the harness.
    const pin=accessory.wingPin;
    const a=charts[0].matrix.elements,b=charts[1].matrix.elements;
    const lean=1-T.MathUtils.smoothstep(a[4]*b[4]+a[5]*b[5]+a[6]*b[6],.319,.98);
    for(let j=0;j<=2;j+=2){
      const direction=j?1:-1;
      const turn=accessory.drapePalette[j].makeRotationZ(-direction*lean*.62)
        .multiply(fold.makeRotationY(direction*lean*.157));
      anchor.copy(pin).applyMatrix4(turn).negate().add(pin);
      anchor.y-=lean*.03;
      turn.setPosition(anchor);
    }
  }

  const shoes=feet||(stock.children.length?stock:null);
  if(sling&&feet)resetSling(feet);
  if(hem||sling&&feet){
    hem?.start();
    if(shoes){
      const sk=shoes.children[0].skeleton;
      if(!bind)sk?.update();
      for(const q of samples(shoes)){
        if(bind)world.copy(q.rest);
        else position(world,q,shoes,sk?.boneMatrices);
        if(sling&&feet)upper(world,q);
        hem?.add(world,q.nap);
      }
    }
    hem?.finish();
  }
  if(sling){
    const sk=accessory.children[0].skeleton;
    sk?.update();
    supportSling(accessory,feet,sk?.boneMatrices);
  }
  if(bind)return {hem,collar};
}

// Pinned rigid parts exchange contact impulses with the animated body and
// the deforming panels. The strap, holding hand and eyelets stay attached.
import * as T from 'three';
import {posePoint,skinAt} from './cloth-grid.js';
const V=()=>new T.Vector3();
const {min,max,abs,sqrt,floor}=Math;
const axis=V(),lever=V(),moment=V(),n=V(),delta=V(),closest=V(),bary=V(),up=V().set(0,1,0);
const triangle=new T.Triangle();
const cache=new WeakMap();

// Reduce the actual case, handle or pack surface to representative samples.
// Keep extrema on both sides instead of enclosing an entire curved handle
// (and the air below it) in a rigid box.
function surface(item){
  if(cache.has(item))return cache.get(item);
  const shape=item.drapeShape,loose=shape?.kind==='handle',held=!item.children[0].isSkinnedMesh;
  const step=held?.081:shape?.kind==='pendant'?.039:.059;
  const bins=new Map();
  for(const m of item.children){
    if(!m.isMesh)continue;
    const a=m.geometry.attributes,{position:p,drape:d}=a;
    for(let i=0;i<p.count;i++){
      if(d&&d.getZ(i)!==255)continue;
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(loose&&y>shape.pivot.y-.072)continue;
      if(!shape&&!held&&y>.83)continue;
      const key=(floor(x/step)*128+floor(y/step))*128+floor(z/step);
      const score=held?abs(x)+z*.22+y*.13:z;
      const bin=bins.get(key);
      if(!bin)bins.set(key,{lo:score,hi:score,low:i,high:i,a,b:a});
      else if(score<bin.lo){bin.lo=score;bin.low=i;bin.a=a;}
      else if(score>bin.hi){bin.hi=score;bin.high=i;bin.b=a;}
    }
  }
  const points=[];
  function add(a,i){
    const q={rest:V().fromBufferAttribute(a.position,i)};
    if(!held)skinAt(q,a,i);
    points.push(q);
  }
  for(const bin of bins.values()){
    add(bin.a,bin.low);
    if(bin.hi-bin.lo>step*.5)add(bin.b,bin.high);
  }
  cache.set(item,points);
  return points;
}
export function hardware(item,solver){
  const shape=item.drapeShape;
  const samples=surface(item).map(q=>({...q,p:V()}));
  if(!samples.length)return;
  const pin=V(),pitch=V(),roll=V(),box=new T.Box3(),movable=!!solver;
  const held=!item.children[0].isSkinnedMesh;
  const pivot=shape?.pivot,oneAxis=shape?.kind==='bag';
  let torque=0,tilt=0,hits=0;
  // Build small spatially coherent blocks once. Refit them as a rigid
  // object moves, so a backpack strap never scans the opposite skirt.
  const blocks=[];
  function partition(batch){
    if(batch.length<=14){
      blocks.push({samples:batch,bounds:new T.Box3()});
      return;
    }
    const size=new T.Box3().setFromPoints(batch.map(p=>p.rest)).getSize(V());
    const k=size.x>max(size.y,size.z)?'x':size.y>size.z?'y':'z';
    batch.sort((a,b)=>a.rest[k]-b.rest[k]);
    const j=batch.length>>1;
    partition(batch.slice(0,j));partition(batch.slice(j));
  }
  partition(samples.slice());
  function update(matrix){
    const bones=item.children[0].skeleton?.boneMatrices,frame=item.parent.matrixWorld;
    const transform=(v,p,q)=>held?v.copy(p).applyMatrix4(frame):posePoint(v,p,q,bones);
    box.makeEmpty();
    for(const s of samples){
      // The rigid stem can turn about the palm independently of the
      // gravity-driven handles. Apply the same turn to its cloth samples.
      const p=movable||held?delta.copy(s.rest).applyMatrix4(matrix):s.rest;
      transform(s.p,p,s);box.expandByPoint(s.p);
    }
    for(const {samples:group,bounds} of blocks){
      bounds.makeEmpty();
      for(const s of group)bounds.expandByPoint(s.p);
    }
    box.expandByScalar(.023);
    if(movable){
      const a=samples[0];
      transform(pin,pivot,a);
      axis.copy(shape.axis||axis.set(1,0,0)).negate().add(pivot);
      transform(pitch,axis,a).sub(pin).normalize();
      axis.set(0,0,1).transformDirection(matrix).add(pivot);
      transform(roll,axis,a).sub(pin).normalize();
    }
    torque=tilt=hits=0;
  }
  function impulse(point,N,depth){
    if(!movable)return;
    moment.crossVectors(lever.subVectors(point,pin),N);
    const x=moment.dot(pitch),z=oneAxis?0:moment.dot(roll);
    const k=min(.045,depth)/(x*x+z*z+.0024);
    tilt+=x*k;torque+=z*k;hits++;
  }
  function resolve(){
    if(hits)solver.contact(tilt/hits,torque/hits);
  }
  function body(colliders,ground,stats){
    if(!movable)return;
    for(const s of samples){
      const p=s.p;
      for(const c of colliders){
        if(held&&(c.name==='Mitten_L'||c.name==='Sleeve_L'))continue;
        const depth=c.project(p,.005,n);
        if(depth>0){impulse(p,n,depth);stats.rigidBody++;}
      }
      if(p.y<ground+.005){impulse(p,up,ground+.005-p.y);stats.rigidFloor++;}
    }
  }
  function cloth(panel,stats){
    if(!movable&&!panel.links.length)return;
    const {triangles:t,nodes}=panel;
    for(let i=0;i<t.length;i+=3){
      const a=nodes[t[i]],b=nodes[t[i+1]],c=nodes[t[i+2]];
      const A=a.p,B=b.p,C=c.p;
      const x=min(A.x,B.x,C.x)-.029,X=max(A.x,B.x,C.x)+.029;
      if(X<box.min.x||x>box.max.x)continue;
      const y=min(A.y,B.y,C.y)-.029,Y=max(A.y,B.y,C.y)+.029;
      if(Y<box.min.y||y>box.max.y)continue;
      const z=min(A.z,B.z,C.z)-.029,Z=max(A.z,B.z,C.z)+.029;
      if(Z<box.min.z||z>box.max.z)continue;
      triangle.set(A,B,C);triangle.getNormal(n);
      if(!n.lengthSq())continue;
      for(const block of blocks){
        const {min:lo,max:hi}=block.bounds;
        if(x>hi.x||X<lo.x||y>hi.y||Y<lo.y||z>hi.z||Z<lo.z)continue;
        for(const {p} of block.samples){
          if(p.x<x||p.x>X||p.y<y||p.y>Y||p.z<z||p.z>Z)continue;
          triangle.closestPointToPoint(p,closest);
          delta.subVectors(p,closest);
          const d2=delta.lengthSq(),side=delta.dot(n),margin=.008+a.r;
          if(d2>.029**2||d2-side*side>margin*margin||side>margin)continue;
          if(!triangle.getBarycoord(closest,bary))continue;
          const depth=margin-side;
          const {x:u,y:v,z:w}=bary;
          const sum=u*u*a.w+v*v*b.w+w*w*c.w;
          const deform=sum>0?(movable?.52:1):0;
          impulse(p,n,depth*(1-deform));
          if(deform){
            const amount=min(.009,depth*deform/(sum+.035));
            a.p.addScaledVector(n,-amount*u*a.w);b.p.addScaledVector(n,-amount*v*b.w);c.p.addScaledVector(n,-amount*w*c.w);
          }
          stats.hardware++;
        }
      }
    }
  }
  function pair(other,stats){
    if(!box.intersectsBox(other.box))return;
    for(const a of samples){
      if(!other.box.containsPoint(a.p))continue;
      for(const b of other.samples){
        const d2=a.p.distanceToSquared(b.p);
        if(d2>.023**2||d2<1e-12)continue;
        const d=sqrt(d2);
        n.subVectors(a.p,b.p).divideScalar(d);
        impulse(a.p,n,.023-d);other.impulse(b.p,n.negate(),.023-d);stats.rigidPair++;
      }
    }
  }
  return {samples,box,update,impulse,resolve,body,cloth,pair,held};
}

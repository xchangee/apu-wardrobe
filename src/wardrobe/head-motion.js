// Spring-supported spherical joints in the hat's fitted bind space.
// Each profile specifies stiffness, damping, max rotation (radians),
// gravity response and the fraction of weight supported by the original cut.
import * as T from 'three';
const profiles={
  ear:    [ 86, 8.1,.37, .99,.73],
  ribbon: [114, 8.9,.36, .74,.70],
  wing:   [231,13.5,.16, .34,.86],
  drop:   [ 47, 6.7,.48, .88,.64],
  stem:   [248,13.8,.18, .35,.88],
  tip:    [104, 8.6,.29, .91,.83],
  puff:   [172, 9.3,.42, .89,.86]
};
const V=(...v)=>new T.Vector3(...v);
const axes=[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)];
const {min,max,ceil}=Math,{clamp}=T.MathUtils;
const cache=new WeakMap();

// Sample the outer edges of the moving detail. In head coordinates the
// sewn hat always has the same shape, so its nearby supports can be fitted
// once. Exclude the sewn base and respect the designed overlap at rest.
function contactPoints(item){
  if(cache.has(item))return cache.get(item);
  const parts=item.drapeShape.parts,lookup=[];
  const sets=parts.map((part,i)=>{
    lookup[part.index]=i;
    return axes.map(()=>({score:-Infinity,point:V()}));
  });
  const temp=V(),still=[];
  for(const mesh of item.children){
    if(!mesh.isMesh)continue;
    const {position:p,drape:d}=mesh.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const w=d.getZ(i);
      if(!w&&i%8===0)still.push(p.getX(i),p.getY(i),p.getZ(i));
      if(w<215)continue;
      const set=sets[lookup[d.getX(i)]];
      temp.fromBufferAttribute(p,i);
      for(let j=0;j<axes.length;j++){
        const score=temp.dot(axes[j]);
        if(score<=set[j].score)continue;
        const r=set[j];
        r.score=score;r.point.copy(temp);r.t=d.getY(i)/255;r.w=w/255;
      }
    }
  }
  const points=sets.map((set,k)=>set.filter(q=>isFinite(q.score)&&q.point.distanceTo(parts[k].pivot)>.022));
  for(const samples of points)for(const q of samples){
    const p=q.point;
    let d=.088**2,at=-1;
    for(let j=0;j<still.length;j+=3){
      const dx=p.x-still[j],dy=p.y-still[j+1],dz=p.z-still[j+2],r=dx*dx+dy*dy+dz*dz;
      if(r<d){at=j;d=r;}
    }
    if(at!==-1&&d>.000025){
      q.normal=p.clone().sub(temp.fromArray(still,at)).normalize();
      q.gap=max(.002,Math.sqrt(d)-.004);
    }
  }
  cache.set(item,points);
  return points;
}

const axis=V(),dir=V(),torque=V(),bias=V(),shift=V(),scratch=V(),moved=V(),normal=V(),arm=V();
const rotation=new T.Quaternion(),scale=V(1,1,1);
const parentInverse=new T.Quaternion(),bendMatrix=new T.Matrix4();
function joint(m,pivot,angle){
  rotation.setFromAxisAngle(axis.copy(angle).normalize(),angle.length());
  shift.copy(pivot).applyQuaternion(rotation).negate().add(pivot);
  m.compose(shift,rotation,scale);
}
function swing(a,v,r,force,rest,k,damping,limit,gain,preload,h){
  rotation.setFromAxisAngle(axis.copy(a).normalize(),a.length());
  dir.copy(r).applyQuaternion(rotation);
  torque.crossVectors(dir,force).addScaledVector(bias.crossVectors(r,rest),-preload).multiplyScalar(gain);
  torque.addScaledVector(a,-k).addScaledVector(v,-damping);
  v.addScaledVector(torque,h);
  a.addScaledVector(v,h);
  if(a.lengthSq()>limit*limit){
    a.setLength(limit);
    v.addScaledVector(a,-max(0,v.dot(a))/(limit*limit));
  }
}
export function headMotion(item,Probe,gravity){
  const samples=contactPoints(item);
  const palette=item.drapePalette.map(()=>new T.Matrix4());
  const states=item.drapeShape.parts.map((part,i)=>{
    const {pivot,tip,kind,length}=part;
    const [k,damping,limit,response,preload]=profiles[kind];
    const rest=pivot.clone().lerp(tip,kind==='puff'?1:.77);
    const second=pivot.clone().lerp(tip,.46);
    // A tiny pearl is supported by the thread above it. Bound its angular
    // frequency separately from the complex geometry of its setting.
    const gain=response/max(length,.079);
    return {part,k,damping,limit,gain,preload,rest,second,probe:new Probe(rest.clone()),
      a:V(),v:V(),b:V(),w:V(),stretch:0,speed:0,samples:samples[i]};
  });
  // The fruit and pendants pivot on fixed eyelets. Only keep pairs whose
  // angular travel allows the two rounded ends to meet.
  const pairs=[];
  for(const [i,left] of states.entries()){
    const a=left.part.bob;
    if(!a)continue;
    for(let j=0;j<i;j++){
      const right=states[j],b=right.part.bob;
      if(!b)continue;
      const rest=a.center.distanceTo(b.center),gap=min(rest,a.radius+b.radius);
      if(rest-gap>left.limit*a.center.distanceTo(left.part.pivot)+right.limit*b.center.distanceTo(right.part.pivot))continue;
      pairs.push({left,right,gap,x:V(),y:V(),gx:V(),gy:V()});
    }
  }
  function compose(s){
    const {part:p,a,b,second,stretch}=s,m=palette[p.index];
    joint(m,p.pivot,a);
    if(p.parent)m.premultiply(palette[p.parent.index]);
    if(p.bend){
      if(p.kind==='puff'){
        // Axial give starts above the stitched collar. Its root must be
        // stationary even during a hard landing.
        bendMatrix.makeTranslation(shift.copy(p.axis).multiplyScalar(stretch));
      }else joint(bendMatrix,second,b);
      palette[p.index+1].multiplyMatrices(m,bendMatrix);
    }
  }
  function separate({left,right,gap,x,y,gx,gy}){
    // Project separation onto the two tangent planes. Translating the
    // meshes directly would pull the cords loose from the knot.
    x.copy(left.part.bob.center).applyMatrix4(palette[left.part.index]);
    y.copy(right.part.bob.center).applyMatrix4(palette[right.part.index]);
    normal.subVectors(x,y);
    const d=normal.length();
    if(d>=gap-1e-7)return false;
    if(d<1e-7)normal.subVectors(left.part.bob.center,right.part.bob.center);
    normal.normalize();
    gx.crossVectors(x.sub(left.part.pivot),normal);
    gy.crossVectors(normal,y.sub(right.part.pivot));
    const den=gx.lengthSq()+gy.lengthSq();
    if(den<1e-9)return false;
    const amount=(gap-d)/den;
    const impulse=-1.06*min(0,left.v.dot(gx)+right.v.dot(gy))/den;
    left.v.addScaledVector(gx,impulse);
    right.v.addScaledVector(gy,impulse);
    left.a.addScaledVector(gx,amount).clampLength(0,left.limit);
    right.a.addScaledVector(gy,amount).clampLength(0,right.limit);
    compose(left);compose(right);
    return true;
  }
  function contact(s,frame,hood,stats){
    const {part:p,samples}=s,m=palette[p.index];
    let correction=0;
    for(const q of samples){
      const point=q.point;
      moved.copy(point).applyMatrix4(m);
      if(p.bend&&q.t)moved.lerp(scratch.copy(point).applyMatrix4(palette[p.index+1]),q.t);
      moved.lerp(point,1-q.w);
      let depth=0;
      if(hood){
        const initial=hood.project(scratch.copy(point).applyMatrix4(frame.matrix),.004,normal);
        depth=hood.project(scratch.copy(moved).applyMatrix4(frame.matrix),.004,normal)-initial;
        if(depth>0)normal.applyQuaternion(frame.inverse);
      }
      if(q.normal){
        const intrusion=scratch.subVectors(point,moved).dot(q.normal)-q.gap;
        if(intrusion>depth){depth=intrusion;normal.copy(q.normal);}
      }
      if(depth<=correction)continue;
      arm.subVectors(moved,p.pivot);
      if(p.parent){
        const parent=palette[p.parent.index];
        arm.subVectors(moved,scratch.copy(p.pivot).applyMatrix4(parent));
        parentInverse.setFromRotationMatrix(parent).invert();
        arm.applyQuaternion(parentInverse);normal.applyQuaternion(parentInverse);
      }
      torque.crossVectors(arm,normal);
      const d=torque.lengthSq();
      if(d<1e-6)continue;
      correction=depth;
      bias.copy(torque).multiplyScalar(depth/(d+.00012)).clampLength(0,.09);
    }
    if(correction>0){
      stats.headTrim++;
      s.a.add(bias).clampLength(0,s.limit);
      bias.normalize();
      s.v.addScaledVector(bias,-min(0,s.v.dot(bias)));
      compose(s);
    }
  }
  return {
    advance(frame,dt,hood,stats){
      const steps=max(1,ceil(dt*120)),h=dt/steps;
      for(const s of states){
        const {part:p,probe,a,v,b,w,k,damping,limit,gain,preload}=s;
        probe.point.copy(s.rest);
        if(p.parent)probe.point.applyMatrix4(palette[p.parent.index]);
        const force=probe.update(frame,dt);
        if(p.parent)force.applyQuaternion(parentInverse.setFromRotationMatrix(palette[p.parent.index]).invert());
        for(let i=0;i<steps;i++){
          swing(a,v,p.axis,force,gravity,k,damping,limit,gain,preload,h);
          if(p.bend&&p.kind!=='puff'){
            // The free half follows with its own angular momentum.
            scratch.crossVectors(v,p.axis).multiplyScalar(-.24).add(force);
            swing(b,w,p.axis,scratch,gravity,k*1.46,damping*1.23,limit*.63,gain*.88,preload,h);
          }
          if(p.kind==='puff'){
            // A small axial spring represents the wool beneath the pom.
            const load=force.dot(p.axis)-gravity.dot(p.axis);
            s.speed+=h*(.45*load-395*s.stretch-14*s.speed);
            s.stretch=clamp(s.stretch+h*s.speed,-.009,.016);
          }
        }
        compose(s);
        if(dt>0)contact(s,frame,hood,stats);
      }
      for(let pass=0;pass<8&&pairs.length;pass++){
        let touched=false;
        for(const pair of pairs)if(separate(pair)){
          if(!pass)stats.pendantPair++;
          touched=true;
        }
        if(!touched)break;
      }
    },
    write(out,enabled){
      for(let i=0;i<out.length;i++)enabled?out[i].copy(palette[i]):out[i].identity();
    }
  };
}

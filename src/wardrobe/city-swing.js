import * as T from 'three';

// Register each loose part as it is sewn. Its lining, highlights, fringe
// and yarn then share one pivot even when batched by material.
export function loosePart(group,start,kind,base,end){
  if(start>=group.children.length)return;
  const p=new T.Vector3(...base),q=new T.Vector3(...end);
  if(!(p.distanceTo(q)>.032))return;
  const parts=group.userData.loose??=[];
  const index=parts.length;
  if(index>=8)throw Error('Too many loose parts on '+group.name);
  parts.push({kind,p,q});
  for(let i=start;i<group.children.length;i++){
    group.children[i].traverse(o=>{if(o.isMesh)o.userData.looseIndex=index});
  }
}

export function trimJoints(root){
  return root.userData.loose?.map(({kind,p,q})=>{
    const pivot=p.clone().applyMatrix4(root.matrixWorld),tip=q.clone().applyMatrix4(root.matrixWorld);
    const axis=tip.clone().sub(pivot),length=axis.length();
    return {kind,pivot,tip,axis:axis.normalize(),length};
  });
}

// One extra byte only on garments with swinging parts. Upper three bits
// select the joint, lower five soften the transition at the sewn edge.
export function trimWeight(parts,o,x,y,z){
  const j=o.userData.looseIndex;
  if(j===undefined)return 0;
  const {pivot:p,axis:a,length,kind}=parts[j];
  const s=((x-p.x)*a.x+(y-p.y)*a.y+(z-p.z)*a.z)/length;
  const w=T.MathUtils.smoothstep(s,.04,kind==='tassel'?.32:kind==='ribbon'?.63:.83);
  return j*32+Math.round(w*31);
}

// The shape already supports its own weight in the bind pose. Compute
// additional torque from acceleration and the change in gravity. A knot
// may swing along the bodice or lift away from it, never sink into it.
export function trimSwing(parts,Probe,down){
  const rotation=new T.Quaternion(),axis=new T.Vector3(),shift=new T.Vector3();
  const delta=new T.Vector3(),lever=new T.Vector3(),torque=new T.Vector3();
  const unit=new T.Vector3(1,1,1);
  const states=parts.map(part=>{
    const {kind,length,tip}=part;
    const [stiff,drag,limit,weight]={
      tassel:[43,7.4,.38,.89],ribbon:[83,9.4,.235,.76],wrap:[58,10.1,.236,.92],
      fin:[58,8.2,.245,.93],tail:[55,8.6,.20,.93],wing:[82,11,.16,.81]
    }[kind];
    const flat=['tassel','ribbon','wrap'].includes(kind);
    // The local surface normal is radial near the side of the chest.
    const normal=new T.Vector3(part.pivot.x*.78,0,part.pivot.z).normalize();
    const across=new T.Vector3(normal.z,0,-normal.x);
    return {...part,flat,normal,across,stiff,drag,limit,gain:weight/Math.max(.102,length*.80),
      probe:new Probe(tip),angle:new T.Vector3(),speed:new T.Vector3()};
  });
  return {
    advance(frame,dt){
      const steps=Math.ceil(dt*120)||1,h=dt/steps;
      for(const s of states){
        const {probe,angle,speed,stiff,drag,limit,gain,flat,across,normal}=s;
        const force=probe.update(frame,dt);
        for(let j=0;j<steps;j++){
          rotation.setFromAxisAngle(axis.copy(angle).normalize(),angle.length());
          lever.copy(s.axis).applyQuaternion(rotation);
          torque.crossVectors(lever,force).sub(delta.crossVectors(s.axis,down));
          if(flat){
            const slide=torque.dot(normal),out=Math.min(0,torque.dot(across)-Math.abs(slide)*.125);
            torque.copy(normal).multiplyScalar(slide).addScaledVector(across,out);
          }
          speed.addScaledVector(torque,gain*h).addScaledVector(angle,-stiff*h).multiplyScalar(Math.exp(-drag*h));
          angle.addScaledVector(speed,h);
          if(flat&&angle.dot(across)>0){
            angle.addScaledVector(across,-angle.dot(across));
            speed.addScaledVector(across,-Math.max(0,speed.dot(across)));
          }
          if(angle.lengthSq()>limit*limit){
            angle.setLength(limit);
            speed.addScaledVector(angle,-Math.max(0,angle.dot(speed))/(limit*limit));
          }
        }
      }
    },
    write(out,offset,gain){
      for(const [i,{pivot,angle}] of states.entries()){
        rotation.setFromAxisAngle(axis.copy(angle).normalize(),angle.length()*gain);
        shift.copy(pivot).applyQuaternion(rotation).negate().add(pivot);
        out[offset+i].compose(shift,rotation,unit);
      }
    }
  };
}

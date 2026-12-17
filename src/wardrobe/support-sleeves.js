import * as T from 'three';

// The palms travel well beyond the length of the toy's arms when it
// lies down and reaches overhead. Roll each cuff with its hand without
// winding the whole sleeve around the forearm. The dressed skeleton
// shares every bone and bind pose with the original. Only its shader
// matrices differ, so expressions and hand-held items keep their pose.
export function supportSleeves(skeleton,{names,left,right}){
  const ground=skeleton.bones[names.Ground];
  if(!ground)return skeleton;
  const chest=new T.Matrix4(),matrix=new T.Matrix4();
  const shoulder=new T.Vector3(),palm=new T.Vector3(),wrist=new T.Vector3();
  const from=new T.Vector3(),to=new T.Vector3(),origin=new T.Vector3();
  const anchor=new T.Vector3(),scale=new T.Vector3(),ease=new T.Vector3();
  const base=new T.Quaternion(),swing=new T.Quaternion(),rotation=new T.Quaternion();
  const dressed=new T.Skeleton(skeleton.bones,skeleton.boneInverses);
  function turn(M,side,sign,t){
    shoulder.set(.00792+.500*sign,.848,.052).applyMatrix4(chest);
    palm.set(.00792+.641*sign,.686,.059);
    wrist.copy(palm).applyMatrix4(matrix.fromArray(M,side.hand*16));
    from.set(.51*sign,-.86,.057).normalize().applyQuaternion(base);
    to.subVectors(wrist,shoulder).normalize();
    swing.setFromUnitVectors(from,to).multiply(base).slerp(base,.04);
    ease.setScalar(1.06);
    orient(M,side.sleeve,t);
    orient(M,side.elbow,t);
    orient(M,side.hand,t);
  }
  function orient(M,i,t){
    matrix.fromArray(M,i*16);
    anchor.copy(palm).applyMatrix4(matrix).lerp(wrist,t);
    matrix.decompose(origin,rotation,scale);
    rotation.slerp(swing,t);
    scale.lerp(ease,t);
    origin.copy(palm).multiply(scale).applyQuaternion(rotation);
    matrix.compose(anchor.sub(origin),rotation,scale).toArray(M,i*16);
  }
  dressed.update=function(){
    T.Skeleton.prototype.update.call(this);
    const {x,z}=ground.quaternion;
    const t=T.MathUtils.smoothstep(2*(x*x+z*z),.006,.46);
    if(!t)return;
    const M=this.boneMatrices;
    chest.fromArray(M,names.Chest*16).decompose(origin,base,scale);
    turn(M,left,-1,t);
    turn(M,right,1,t);
  };
  return dressed;
}

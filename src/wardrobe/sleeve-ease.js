import * as T from 'three';

const {sin,cos,abs,PI,hypot,max,exp}=Math;
const ease=T.MathUtils.smoothstep;
// These patterns have a second layer across the upper arms. Leave the
// outlines of separate props (wings, instrument, tail, etc.) intact.
const capes=new Set([324,330,431,456,472,475,483,489,492,502,515,516,526,535,548,560,567]);

// Approximate the convex surface of each *finished* sleeve and its
// mitten with support planes. Use more meridians near the equator.
const planes=[];
for(let i=0;i<=9;i++){
  const a=PI*i/9,steps=Math.max(1,Math.round(19*sin(a)));
  for(let k=0;k<steps;k++){
    const b=2*PI*k/steps;
    planes.push(cos(a),sin(a)*cos(b),sin(a)*sin(b));
  }
}

function envelope(faces,sign,row){
  const cx=.671,cy=.762,cz=.055;
  const limits=new Float64Array(planes.length);
  for(let i=0;i<planes.length;i+=3){
    const a=planes[i],b=planes[i+1],c=planes[i+2];
    let d=(.641-cx)*a+(.686-cy)*b+(.059-cz)*c+hypot(.119*a,.116*b,.132*c);
    for(const m of faces){
      const P=m.geometry.attributes.position.array;
      for(let j=0;j<P.length;j+=3){
        const value=(sign*P[j]-cx)*a+(P[j+1]-cy)*b+(P[j+2]-cz)*c;
        if(value>d)d=value;
      }
    }
    // Allow for the binding, pile and chords between adjacent vertices.
    d+=.010;
    limits[i]=a/d;limits[i+1]=b/d;limits[i+2]=c/d;
  }
  return p=>{
    // Keep collar folds above the armhole. The lace on the pink dress
    // sits much lower on the front than the padded winter collars.
    const X=sign*p.x,Z=abs(p.z-cz);
    const shoulder=ease(X,.35,.528)*(1-ease(X,.535,.78))*(1-ease(Z,.095,.32));
    const lift=(row.n===350?.052:.127)*shoulder*ease(p.y,.619,.795)*(1-ease(p.y,.782,1.125));
    p.y+=lift;

    // Project out from an interior point, easing in from the outside
    // so that seams, facing and topstitching stay on separate layers.
    const x=sign*p.x-cx,y=p.y-cy,z=p.z-cz;
    const radius=hypot(x,y,z);
    let h=0;
    for(let i=0;i<limits.length;i+=3){
      const s=x*limits[i]+y*limits[i+1]+z*limits[i+2];
      if(s>h)h=s;
    }
    if(h<=0||radius<1e-8)return lift>0;
    const depth=radius*(1/h-1);
    if(depth<-.038)return lift>0;
    const excess=depth<0?.016*(1+depth/.038)**2:depth+.016*exp(-depth/.101);
    const k=excess/radius;
    p.set(p.x+sign*x*k,p.y+y*k,p.z+z*k);
    return true;
  };
}

// Round the fall over the outer arm in both the front and side views.
// A soft limit keeps each trim's thickness instead of flattening the top.
function layCape(p){
  const x=abs(p.x);
  if(x<=.436)return false;
  const over=max(0,x-.704)*ease(p.y,.533,.696);
  if(over)p.x=Math.sign(p.x)*(x-over+Math.tanh(over/.186)*.186);
  const dist=hypot(p.x,(p.z-.055)*.884)-.56;
  const high=1.040-dist*(.577+1.135*dist);
  const h=p.y-high+.066;
  if(h>0)p.y-=(h+.066*Math.expm1(-h/.066))*ease(x,.436,.558);
  return over>0||h>0;
}

// This runs before lighting, UV calculation and rigging. The armhole,
// sleeve, its sewn-in details and the actual lining never move here.
export function fitOverSleeves(group,start,row){
  const targets=group.children.filter(m=>m.userData.sleevePart);
  if(!targets.length)return;
  const left=envelope(targets.filter(o=>o.geometry.attributes.position.getX(0)<0),-1,row);
  const right=envelope(targets.filter(o=>o.geometry.attributes.position.getX(0)>0),1,row);
  const cape=capes.has(row.n);
  group.updateMatrixWorld(true);
  const origin=group.matrixWorld.clone().invert(),M=new T.Matrix4(),inv=new T.Matrix4(),p=new T.Vector3();
  // Shared buttons and applique must not carry adjustments to their copies.
  const used=new Set();
  group.traverse(obj=>{
    if(!obj.isMesh)return;
    if(used.has(obj.geometry))obj.geometry=obj.geometry.clone();
    used.add(obj.geometry);
  });
  for(let i=start;i<group.children.length;i++){
    const piece=group.children[i];
    if(piece.userData.sleeveAssembly!=null||piece.material?.userData?.role==='背带内搭')continue;
    piece.traverse(obj=>{
      if(!obj.isMesh)return;
      M.multiplyMatrices(origin,obj.matrixWorld);inv.copy(M).invert();
      const geo=obj.geometry,P=geo.attributes.position;
      let changed=false;
      for(let k=0;k<P.count;k++){
        p.fromBufferAttribute(P,k).applyMatrix4(M);
        if(abs(p.x)<.315||p.y<.392)continue;
        const moved=(p.x<0?left:right)(p);
        const draped=cape&&layCape(p);
        if(!moved&&!draped)continue;
        if(cape)obj.userData.shoulderWrap=true;
        p.applyMatrix4(inv);
        P.setXYZ(k,p.x,p.y,p.z);
        changed=true;
      }
      if(changed){
        geo.computeVertexNormals();
        if(geo.boundingBox)geo.computeBoundingBox();
        if(geo.boundingSphere)geo.computeBoundingSphere();
      }
    });
  }
}

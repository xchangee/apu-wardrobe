// The part names here belong to the unbatched pattern, not to a shader
// material. Preserve the original hierarchy for the previews and GLB.
import * as T from 'three';
const bindings=new WeakMap();
const V=(...p)=>new T.Vector3(...p);
const {smoothstep,clamp}=T.MathUtils;
export function markTrim(frame,first,anchor,end,kind,last=frame.children.length){
  const trim={frame,anchor,end,kind};
  for(let i=first;i<last;i++)bindings.set(frame.children[i],trim);
  return trim;
}

// Convert from each cutter's own coordinates only after fitting. Mirrored
// bows and the angled, depth-compressed hat mounts use the same process.
export function headPattern(root,capacity){
  const charts=new Map(),byMesh=new WeakMap(),parts=[];
  function register(entry){
    if(charts.has(entry))return charts.get(entry);
    const {kind,frame,height}=entry;
    const parent=entry.parent?register(entry.parent).part:null;
    const world=frame.matrixWorld;
    const point=p=>(p.isVector3?p.clone():V(...p)).applyMatrix4(world);
    const pivot=point(entry.anchor),tip=point(entry.end);
    const length=pivot.distanceTo(tip);
    const axis=tip.clone().sub(pivot).normalize();
    const part={kind,parent,pivot,tip,axis,length};
    if(entry.bob)part.bob={center:point(entry.bob.center),radius:entry.bob.radius*world.getMaxScaleOnAxis()};
    const chart={part,height,inv:height?world.clone().invert():null};
    charts.set(entry,chart);parts.push(part);
    return chart;
  }
  root.traverse(o=>{
    if(!o.isMesh)return;
    for(let g=o;g&&g!==root;g=g.parent){
      const entry=bindings.get(g);
      if(entry){byMesh.set(o,register(entry));break;}
    }
  });
  if(!parts.length)return;
  let spare=capacity-parts.length,slot=0;
  for(const part of parts){
    part.index=slot++;
    part.bend=spare>0&&['ear','ribbon','puff'].includes(part.kind);
    if(part.bend){slot++;spare--;}
  }
  if(slot>capacity)throw Error('Too many independent trim joints in headwear');
  const v=V();
  return {kind:'head',parts,weights(obj,x,y,z,out){
    const chart=byMesh.get(obj);
    if(!chart)return;
    const {part,height,inv}=chart;
    const {kind,pivot,axis,length,index,bend}=part;
    v.set(x,y,z);
    const u=height?smoothstep(v.applyMatrix4(inv).y,height[0],height[1]):
      clamp(v.sub(pivot).dot(axis)/length,0,1);
    const w=kind==='drop'?1:height?u:kind==='puff'?smoothstep(u,0,.43):
      kind==='ear'?smoothstep(u,.055,.56):smoothstep(u,.04,.74);
    out[0]=index;
    out[1]=bend?Math.round(255*(kind==='puff'?smoothstep(u,.04,.52):smoothstep(u,.42,.92))):0;
    out[2]=Math.round(255*w);
  }};
}

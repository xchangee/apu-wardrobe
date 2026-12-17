import * as T from "three";
import {put} from "./tailor.js";

// Pattern grid. A circular piece has a UV cut down the back, but the two
// sides of that cut are sewn together. Only the top and bottom need hems.
export function panel(parent,material,n,m,sample,us=1,vs=1,wrapped=false){
  const count=(n+1)*(m+1),xyz=new Float32Array(count*3),uv=new Float32Array(count*2),tri=[];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=j*(n+1)+i,u=i/n,v=j/m;
    xyz.set(sample(u,v),3*k);
    uv[2*k]=u*us;uv[2*k+1]=v*vs;
    if(i<n&&j<m)tri.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute("position",new T.BufferAttribute(xyz,3));
  geom.setAttribute("uv",new T.BufferAttribute(uv,2));
  geom.setIndex(tri);
  geom.computeVertexNormals();
  geom.userData.cut={cols:n+1,wrapped};
  if(wrapped){
    const N=geom.attributes.normal;
    for(let j=0;j<=m;j++){
      const a=j*(n+1),b=a+n;
      const mid=new T.Vector3().fromBufferAttribute(N,a).add(new T.Vector3().fromBufferAttribute(N,b)).normalize();
      N.setXYZ(a,...mid);N.setXYZ(b,...mid);
    }
  }
  return put(parent,geom,material);
}

// Unroll a sewn tube at its middle row. Measure along the actual curved
// surface, so a check at centre front stays the same size as one at the side.
// All rows share the same warp threads, even when fabric gathers at the waist.
export function wrapUV(mesh,rows,repeats,offset=0){
  const {position,uv}=mesh.geometry.attributes;
  const cols=position.count/rows,mid=Math.floor(rows/2)*cols;
  const pos=i=>new T.Vector3().fromBufferAttribute(position,i);
  const arc=[0];
  for(let i=1;i<cols;i++)arc.push(arc[i-1]+pos(mid+i).distanceTo(pos(mid+i-1)));
  let rise=0;
  for(let j=0;j<rows;j++){
    const k=j*cols;
    if(j){
      for(let i=0;i<cols;i++)rise+=pos(k+i).distanceTo(pos(k+i-cols))/cols;
    }
    for(let i=0;i<cols;i++)uv.setXY(k+i,arc[i]*repeats/arc.at(-1)+1/24,rise/.8+offset);
  }
}

// Fold a real piece of fabric around a rounded edge. Keep the topstitching
// on the pattern face, add the reverse face and turn the binding through 180°.
// All turns are made in object space before the piece is posed and batched.
export function sew(mesh,depth,{out=0,lining=.58,roll=1,radial=false,cx=0,cz=0,steps=6,holes=[]}={}){
  const geometry=mesh.geometry,{cols,wrapped}=geometry.userData.cut;
  const {position:P,normal:N,uv:UV,color:C}=geometry.attributes;
  const length=P.count,rows=length/cols,outer=geometry.index.array;
  const idx=Array.from(outer),xyz=[],norm=[],uv=[],color=[];
  const p=new T.Vector3(),n=new T.Vector3(),dir=new T.Vector3();
  if(wrapped){
    // Puffed sleeves and knits recalculate normals after shaping. Share the
    // seam normal again before offsetting so the two rounded rims coincide.
    for(let i=0;i<length;i+=cols){
      const last=i+cols-1;
      n.fromBufferAttribute(N,i).add(dir.fromBufferAttribute(N,last)).normalize();
      N.setXYZ(i,...n);N.setXYZ(last,...n);
      P.setXYZ(last,P.getX(i),P.getY(i),P.getZ(i));
    }
  }
  const append=(i,theta,side,along=0,across=0)=>{
    p.fromBufferAttribute(P,i);
    n.fromBufferAttribute(N,i);
    // Radial lining follows the same pleats without converging or crossing
    // at their sharp valleys. Ordinary pieces offset along the local normal.
    if(radial)dir.set(p.x-cx,0,p.z-cz).normalize();
    else dir.copy(n);
    const c=Math.cos(theta),s=Math.sin(theta);
    p.addScaledVector(dir,out-depth*.5*(1-c));
    if(side)p.addScaledVector(side,s*.5*depth*roll);
    xyz.push(...p);
    n.multiplyScalar(c);
    if(side)n.addScaledVector(side,s);
    norm.push(...n.normalize());
    const tone=1-(1-lining)*(.5-.5*c)**1.16;
    color.push(tone*(C?.getX(i)??1),tone**1.04*(C?.getY(i)??1),tone**1.12*(C?.getZ(i)??1));
    uv.push(UV.getX(i)+along,UV.getY(i)+across);
  };
  for(let i=0;i<length;i++)append(i,0);
  for(let i=0;i<length;i++)append(i,Math.PI);
  for(let k=0;k<outer.length;k+=3)idx.push(length+outer[k],length+outer[k+2],length+outer[k+1]);

  const border=(ids,cut=wrapped)=>{
    // ids wind in the same order as the outside triangles. For each edge
    // the exposed direction is tangent × normal. Average at free corners.
    const count=ids.length,turns=[],adj=cut?count-1:count;
    const delta=new T.Vector3(),tmp=new T.Vector3();
    const ends=ids.map((id,j)=>{
      const prev=ids[(j-1+adj)%adj],next=ids[(j+1)%adj];
      const vector=k=>new T.Vector3().fromBufferAttribute(P,k);
      const side=vector(id).sub(vector(prev)).normalize()
        .add(vector(next).sub(vector(id)).normalize())
        .cross(tmp.fromBufferAttribute(N,id)).normalize();
      // Continue the local thread direction along the turned edge.
      const row=Math.floor(id/cols),col=id%cols;
      let u=0,v=0;
      for(const shift of [col===cols-1?-1:1,row===rows-1?-cols:cols]){
        delta.subVectors(vector(id+shift),vector(id));
        const f=depth*Math.PI*.5*side.dot(delta)/Math.max(.00000001,delta.lengthSq());
        u+=f*(UV.getX(id+shift)-UV.getX(id));
        v+=f*(UV.getY(id+shift)-UV.getY(id));
      }
      return {side,u,v};
    });
    turns.push(ids);
    for(let k=1;k<steps;k++){
      const row=[];
      for(let j=0;j<count;j++){
        const {side,u,v}=ends[j],t=k/steps;
        row.push(xyz.length/3);
        append(ids[j],t*Math.PI,side,u*t,v*t);
      }
      turns.push(row);
    }
    turns.push(ids.map(i=>i+length));
    for(let k=0;k<steps;k++){
      const a=turns[k],b=turns[k+1];
      for(let j=0;j<(cut?count-1:count);j++){
        const next=(j+1)%count;
        idx.push(a[j],b[j],a[next],a[next],b[j],b[next]);
      }
    }
  };
  const span=(n,i,d)=>Array.from({length:n},(_,j)=>i+j*d);
  if(wrapped){
    border(span(cols,0,1));
    border(span(cols,length-1,-1));
  }else{
    border([...span(cols-1,0,1),...span(rows-1,cols-1,cols),
      ...span(cols-1,length-1,-1),...span(rows-1,length-cols,-cols)]);
  }
  // Clockwise interior boundaries turn the other way round from the hem.
  for(const hole of holes)border(hole,false);
  const set=(name,items,n)=>geometry.setAttribute(name,new T.Float32BufferAttribute(items,n));
  set("position",xyz,3);set("uv",uv,2);set("normal",norm,3);set("color",color,3);
  geometry.setIndex(idx);
  geometry.userData.pileCount=outer.length;
  geometry.userData.faceVertices=length;
  return mesh;
}

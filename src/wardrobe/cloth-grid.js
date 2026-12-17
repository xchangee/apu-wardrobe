// A simulation surface sampled from the cut garment, in the same coordinates
// as its skin. Keep both faces of a lined panel, its edging and the nap sewn
// together. Each free scarf end gets its own open mesh.
import * as T from 'three';
const {min,max,round,abs,sin,cos,PI,sqrt}=Math;
const {clamp,lerp,smoothstep}=T.MathUtils;
const tau=2*PI,mid=.00792;
const V=()=>new T.Vector3();
const angle=(x,z)=>(Math.atan2(x-mid,z)/tau+1)%1;

export function skinAt(node,attr,i){
  node.joints=attr.skinIndex.array.subarray(i*4,i*4+4);
  node.weights=attr.skinWeight.array.subarray(i*4,i*4+4);
}
export function posePoint(out,v,node,bones,offset=0){
  const {joints,weights}=node,{x,y,z}=v;
  let X=0,Y=0,Z=0;
  for(let j=offset;j<offset+4;j++){
    const w=weights[j];
    if(!w)continue;
    const i=joints[j]*16;
    X+=w*(bones[i]*x+bones[i+4]*y+bones[i+8]*z+bones[i+12]);
    Y+=w*(bones[i+1]*x+bones[i+5]*y+bones[i+9]*z+bones[i+13]);
    Z+=w*(bones[i+2]*x+bones[i+6]*y+bones[i+10]*z+bones[i+14]);
  }
  return out.set(X,Y,Z);
}
function grid(item,shape,end,layer,start){
  const hem=shape.kind==='hem',fixed=shape.fixed;
  const columns=hem?28:5,rows=hem?(fixed?5:end?5:7):8;
  const waist=hem?shape.waist:shape.pivot.y;
  const top=hem&&!shape.cape&&!end?.889:waist;
  const head=top>waist?2:0;
  let bottom=hem?(shape.double&&!end?.317:shape.edge):Infinity;
  const inputs=item.children.filter(m=>m.isMesh).map(m=>m.geometry.attributes);
  function each(fn){
    for(const a of inputs){
      const {position:p,drape:d}=a;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i);
        if(y>top+.018)continue;
        if(shape.double&&(d.getX(i)>=12)!==!!end)continue;
        if(!hem&&(!d.getZ(i)||d.getX(i)!==end*2))continue;
        if(hem&&!fixed&&y<waist-.022&&!d.getZ(i))continue;
        fn(p.getX(i),y,p.getZ(i),a,i);
      }
    }
  }
  each((x,y,z)=>{
    if(!hem||(!fixed&&!shape.snug&&y>shape.edge-.095))bottom=min(bottom,y);
  });
  if(!(waist-bottom>.036))return;
  const level=y=>head+clamp(y>waist&&head?(waist-y)*head/(top-waist):(waist-y)*(rows-head)/(waist-bottom),-head,rows-head);
  const limits=Array.from({length:rows+1},()=>({lo:Infinity,hi:-Infinity}));
  if(!hem){
    each((x,y)=>{
      const row=limits[round(level(y))];
      row.lo=min(x,row.lo);row.hi=max(x,row.hi);
    });
    for(let j=0;j<=rows;j++){
      const row=limits[j];
      if(row.hi-row.lo>.008)continue;
      const other=limits.find((r,i)=>i>=j&&r.hi-r.lo>.008)||limits.slice(0,j).reverse().find(r=>r.hi-r.lo>.008);
      if(!other)return;
      Object.assign(row,other);
    }
  }
  const across=(x,z,v)=>{
    if(hem)return angle(x,z)*columns;
    const j=min(v|0,rows-1),t=v-j;
    const a=limits[j],b=limits[j+1],lo=lerp(a.lo,b.lo,t);
    return clamp((x-lo)/(lerp(a.hi,b.hi,t)-lo),0,1)*(columns-1);
  };
  const nodes=[],edges=[],triangles=[],links=[];
  const id=(i,j)=>j*columns+i%columns;
  for(let j=0;j<=rows;j++){
    const free=fixed||shape.snug&&j===rows?0:smoothstep(j,head,head+(hem?2:1.6));
    const y=j<head?lerp(top,waist,j/head):lerp(waist,bottom,(j-head)/(rows-head));
    for(let i=0;i<columns;i++){
      const f=hem?i*12/columns:end*2;
      const t=hem?f-(f|0):smoothstep((waist-y)/shape.length,.45,.95);
      const blend=fixed?0:hem?smoothstep(waist-y,0,waist-shape.edge)*(shape.snug?smoothstep(y,shape.edge,shape.edge+.074):1):smoothstep((waist-y)/shape.length,0,.43);
      nodes.push({rest:V().set(0,y,0),
        w:free,r:shape.double?(end?.0075:.011):(shape.thickness||.009),free,index:f|0,t,blend,score:Infinity,i,j,friction:shape.friction||.45});
    }
  }
  // For every point select the nearest actual skin sample, including foot
  // and upper-arm influences. Interpolate radius in the pattern chart to
  // keep a regular mesh even where the trim has many more vertices.
  each((x,y,z,a,k)=>{
    if(y<bottom-.025)return;
    const v=level(y),u=across(x,z,v),i=round(u),j=round(v);
    const n=nodes[id(i,j)],r=sqrt((x-mid)**2+z*z);
    if(hem&&(r<.25||r>(shape.cape?.94:.79)))return;
    const score=(v-j)**2+(u-i)**2+((y-n.rest.y)*10)**2-(hem?r:z)*.17;
    if(score<n.score){
      n.score=score;n.radius=hem?r:z;
      skinAt(n,a,k);
    }
  });
  const valid=nodes.filter(n=>n.joints);
  if(!valid.length)return;
  for(const n of nodes){
    if(!n.joints){
      let d=Infinity;
      for(const q of valid){
        let dx=abs(n.i-q.i);
        if(hem)dx=min(dx,columns-dx);
        const dist=dx*dx+(n.j-q.j)**2;
        if(dist<d){d=dist;n.joints=q.joints;n.weights=q.weights;n.radius=q.radius;}
      }
    }
    const {rest,i,j,radius:r}=n;
    if(hem){
      const a=i/columns*tau;
      rest.x=mid+sin(a)*r;rest.z=cos(a)*r;
    }else{
      rest.x=lerp(limits[j].lo,limits[j].hi,i/(columns-1));rest.z=r;
    }
  }
  function link(a,b,type){
    if(type===0)edges.push(a,b);
    const A=nodes[a],B=nodes[b];
    // At a tapered tassel or tight fold the contact radius must be
    // smaller than the local spacing, including across a diagonal.
    if(!type){
      const cap=.34*A.rest.distanceTo(B.rest);
      A.r=min(A.r,cap);B.r=min(B.r,cap);
    }
    if(!A.w&&!B.w)return;
    links.push({a:A,b:B,length:A.rest.distanceTo(B.rest),type,lambda:0});
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<columns;i++){
    const a=id(i,j),b=id(i+1,j),c=id(i,j+1),d=id(i+1,j+1);
    const side=hem||i<columns-1;
    if(side)link(a,b,0);
    if(j<rows)link(a,c,0);
    if(j<rows&&side){
      triangles.push(a,c,b,b,c,d);
      link(a,d,1);link(b,c,1);
    }
    if(hem||i<columns-2)link(a,id(i+2,j),2);
    if(j<rows-1)link(a,id(i,j+2),2);
  }
  function bind(array,k,p,d,i){
    if(!d.getZ(i)||(!hem&&d.getX(i)!==end*2))return;
    const v=level(p.getY(i)),u=across(p.getX(i),p.getZ(i),v);
    const x=min(u|0,hem?columns-1:columns-2),y=min(v|0,rows-1);
    array[k]=start+id(x,y);array[k+1]=start+id(x+1,y);
    array[k+2]=round((u-x)*65535);array[k+3]=round((v-y)*65535);
  }
  return {nodes,edges,triangles,links,layer,start,columns,rows,hem,bind};
}

export function clothGrid(item,shape,layer){
  const meshes=[];
  // Slot zero is reserved for fully attached seams.
  let width=1;
  for(let side=0;side<(shape.paired||shape.double?2:1);side++){
    const surface=grid(item,shape,side,shape.double&&side?layer-1:layer,width);
    if(!surface)continue;
    meshes.push(surface);width+=surface.nodes.length;
  }
  if(!meshes.length||shape.fixed)return {meshes};
  const stride=meshes[0].columns;
  for(const obj of item.children){
    const geo=obj.geometry,{position:p,drape:d}=geo.attributes;
    const cell=new Uint16Array(p.count*4);
    for(let i=0;i<p.count;i++){
      if(!d.getZ(i))continue;
      const root=obj.isLineSegments?i-i%2:i;
      meshes[meshes.length>1&&(meshes[0].hem?d.getX(i)>=12:d.getX(i)===2)?1:0].bind(cell,4*i,p,d,root);
    }
    geo.setAttribute('clothCell',new T.BufferAttribute(cell,4));
  }
  for(const surface of meshes)delete surface.bind;
  const texture=new T.DataTexture(new Float32Array(width*8),width,2,T.RGBAFormat,T.FloatType);
  texture.needsUpdate=true;
  return {meshes,texture,stride};
}

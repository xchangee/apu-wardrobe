// Offline, per-pattern ambient occlusion. Rasterise the actual finished piece
// (thread, petals, cuffs, lining and all) from a sphere of directions. This
// follows the lamb's pose without a postprocessing pass or a ground shadow.
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {items} from "./catalog.mjs";

import {patterns,cutsFor,pieceKey} from "./patterns.js";

export function flatten(group){
  const meshes=[];
  let count=0,vertices=0;
  group.updateMatrixWorld(true);
  group.traverse(part=>{
    if(!part.isMesh)return;
    const g=part.geometry.clone().applyMatrix4(part.matrixWorld);
    if(!g.attributes.normal)g.computeVertexNormals();
    vertices+=g.attributes.position.count;
    count+=g.index?.count??g.attributes.position.count;
    meshes.push(g);
  });
  const pos=new Float32Array(vertices*3),normal=new Float32Array(vertices*3),tris=new Uint32Array(count);
  let start=0,next=0;
  for(const g of meshes){
    const n=g.attributes.position.count;
    pos.set(g.attributes.position.array,start*3);
    normal.set(g.attributes.normal.array,start*3);
    const idx=g.index?.array;
    for(let k=0;k<(idx?.length??n);k++)tris[next++]=start+(idx?idx[k]:k);
    start+=n;
  }
  for(const data of [pos,normal])if(!data.every(Number.isFinite))throw new Error("Non-finite pattern coordinates");
  return {pos,normal,tris,vertices};
}

function rasterize(x,y,z,tri,depth,w){
  for(let k=0;k<tri.length;k+=3){
    const a=tri[k],b=tri[k+1],c=tri[k+2];
    const x0=x[a],x1=x[b],x2=x[c],y0=y[a],y1=y[b],y2=y[c];
    const left=Math.ceil(Math.min(x0,x1,x2)),right=Math.max(x0,x1,x2);
    if(left>right)continue;
    const low=Math.ceil(Math.min(y0,y1,y2)),high=Math.max(y0,y1,y2);
    if(low>high)continue;
    const abx=x1-x0,aby=y1-y0,acx=x2-x0,acy=y2-y0;
    const area=abx*acy-acx*aby;
    if(Math.abs(area)<.000001)continue;
    const du=acy/area,dv=-aby/area,dz1=z[b]-z[a],dz2=z[c]-z[a];
    for(let j=low;j<=high;j++){
      let u=((left-x0)*acy-(j-y0)*acx)/area,v=((j-y0)*abx-(left-x0)*aby)/area;
      for(let i=left;i<=right;i++,u+=du,v+=dv){
        if(u<0||v<0||u+v>1)continue;
        const d=z[a]+u*dz1+v*dz2,at=i+j*w;
        if(depth[at]<d)depth[at]=d;
      }
    }
  }
}

export function bake({pos,normal,tris,vertices},samples){
  const f=()=>new Float32Array(vertices);
  const x=f(),y=f(),z=f(),blocked=f(),weight=f();
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,n=Infinity,a=-Infinity;
  for(let k=0;k<pos.length;k+=3){
    l=Math.min(l,pos[k]);r=Math.max(r,pos[k]);b=Math.min(b,pos[k+1]);
    t=Math.max(t,pos[k+1]);n=Math.min(n,pos[k+2]);a=Math.max(a,pos[k+2]);
  }
  const cx=(l+r)*.5,cy=(b+t)*.5,cz=(n+a)*.5;
  const diameter=Math.hypot(r-l,t-b,a-n),w=Math.min(688,Math.ceil(diameter/.0024)+6);
  const depth=new Float32Array(w*w),scale=(w-5)/diameter;
  for(let i=0;i<samples;i++){
    const phi=i*Math.PI*(3-Math.sqrt(5)),ly=2*(i+.5)/samples-1,rr=Math.sqrt(1-ly*ly);
    const sin=Math.sin(phi),cos=Math.cos(phi),lx=cos*rr,lz=sin*rr;
    depth.fill(-100);
    for(let j=0,k=0;j<vertices;j++,k+=3){
      const X=pos[k]-cx,Y=pos[k+1]-cy,Z=pos[k+2]-cz;
      const H=X*cos+Z*sin;
      x[j]=(X*sin-Z*cos)*scale+w*.5;
      y[j]=(Y*rr-H*ly)*scale+w*.5;
      z[j]=X*lx+Y*ly+Z*lz;
    }
    rasterize(x,y,z,tris,depth,w);
    for(let j=0,k=0;j<vertices;j++,k+=3){
      const dot=lx*normal[k]+ly*normal[k+1]+lz*normal[k+2];
      if(dot<.05)continue;
      const at=Math.round(x[j])+w*Math.round(y[j]),distance=depth[at]-z[j];
      weight[j]+=dot;
      if(distance*scale*dot<.84)continue;
      // A nearby lip casts a deeper contact shadow than a distant surface.
      blocked[j]+=dot*(.18+.82/(1+52*distance*distance));
    }
  }
  const out=Buffer.alloc(vertices);
  for(let j=0;j<vertices;j++){
    const shadow=blocked[j]/Math.max(1,weight[j]);
    out[j]=Math.min(175,Math.round(255*1.23*shadow));
  }
  return out;
}

// Match flatten's vertex order. The sleeve can lift clear of the torso during
// a spin, so its rest-pose silhouette must not be baked into the knit below.
function sleeveMask(group,vertices){
  if(!group.children.some(child=>child.userData.movingSleeve))return null;
  const mask=new Uint8Array(vertices);
  let start=0;
  for(const child of group.children){
    child.traverse(part=>{
      if(!part.isMesh)return;
      const end=start+part.geometry.attributes.position.count;
      if(child.userData.movingSleeve)mask.fill(1,start,end);
      start=end;
    });
  }
  if(start!==vertices)throw new Error("Sleeve vertex order mismatch");
  return mask;
}

function bakePattern(geometry,sleeves,samples){
  const shade=bake(geometry,samples);
  if(!sleeves)return shade;
  // Faces never span meshes. Preserve the original sampling bounds and all
  // cuff shading, but let only fixed garment details occlude the body.
  const tris=geometry.tris.filter(i=>!sleeves[i]);
  const body=bake({...geometry,tris},samples);
  for(let i=0;i<shade.length;i++)if(!sleeves[i])shade[i]=body[i];
  return shade;
}

export function packContact(){
  const src=fs.readFileSync(fileURLToPath(import.meta.url));
  const cache=fileURLToPath(new URL("../../.cache/contact/",import.meta.url));
  fs.mkdirSync(cache,{recursive:true});
  const blocks=[];
  const samples=80;
  for(const {slot,id} of items.values()){
    for(const variant of cutsFor(slot,id)){
      const key=pieceKey(id,variant);
      const piece=patterns[slot](id,variant);
      const geometry=flatten(piece);
      const sleeves=sleeveMask(piece,geometry.vertices);
      const hash=createHash("sha256").update(src).update(geometry.pos).update(geometry.normal).update(geometry.tris).update(sleeves??"").digest("hex");
      const file=path.join(cache,key+"-"+hash+".gz");
      if(!fs.existsSync(file)){
        const data=bakePattern(geometry,sleeves,samples);
        fs.writeFileSync(file,gzipSync(data,{level:8}));
      }
      blocks.push('<script type="application/octet-stream" data-contact="'+key+'">'+fs.readFileSync(file).toString("base64")+'</script>');
    }
  }
  return blocks.join("");
}

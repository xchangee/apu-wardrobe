import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

// Fibre scans are shared across all colourways. Scale refers to the pattern
// piece's UV layout, e.g. six checks across the width of a .8 unit swatch.
const profiles={
  // source, UV repeat, normal strength, sheen, length of loose pile
  denim:["denmin_fabric_02",.52,1.38,.24,.0045],
  check:["gingham_check",2/3,2.4,.30,.003],
  lace:["cotton_jersey",.37,3.4,.43,.006],
  petal:["caban",.73,2.6,.48,.009],
  seed:["terry_cloth",.34,1.65,.46,.010],
  felt:["caban",.48,3.0,.52,.009],
  fleece:["terry_cloth",.59,1.62,.64,.014],
  strand:["knitted_fleece",.42,1.38,.43,.008],
  knit:["stockinette",2.75,.9,.41,.012],
  chunky:["stockinette",1,.96,.45,.013],
  rib:["welt",3.25,.89,.43,.009],
  wideRib:["welt",1,.95,.53,.012],
  straw:["plait",1,.91,.24,.002],
  dots:["caban",.42,3.0,.53,.006]
};
const swatches=new Map(),textures=new Map(),materials=new Map();
export const getSwatch=id=>swatches.get(id);
// The concert can stream only the maps needed for the next costume.
export async function prepareCloth(files){
  const sources=files ?? document.getElementById("closet-art").content.querySelectorAll("[data-fabric]");
  await Promise.all(Array.from(sources,async src=>{
    const img=new Image();
    img.src=src.src;
    await img.decode();
    const {fabric,pass}=src.dataset;
    if(!swatches.has(fabric))swatches.set(fabric,{});
    swatches.get(fabric)[pass]=img;
  }));
}
const tau=Math.PI*2;
const rgb=color=>new T.Color(color).convertLinearToSRGB().toArray();
function tile(source,repeat,srgb=false){
  const tex=new T.Texture(source);
  if(srgb)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.setScalar(repeat);
  tex.anisotropy=4;
  tex.needsUpdate=true;
  return tex;
}
// Printed fabric is dyed through a mask, preserving variation in the fibres.
function finish(weave,pattern,dye,accent,repeat){
  const size=weave.width;
  const surface=document.createElement("canvas");
  surface.width=surface.height=size;
  const ctx=surface.getContext("2d");
  ctx.drawImage(weave,0,0);
  const pixels=ctx.getImageData(0,0,size,size),data=pixels.data;
  const printed=pattern==="check"||pattern==="dots";
  const base=rgb(printed?dye:0xffffff),light=rgb(accent);
  for(let y=0;y<size;y++){
    const v=y/size;
    for(let x=0;x<size;x++){
      const u=x/size,k=(x+y*size)*4;
      let tone=0,shade=data[k]/255;
      if(pattern==="check"){
        tone=.052+.90*Math.pow(shade,.96);
        // Preserve local variation in the scanned cotton threads, including
        // the palest yarn where the two white bands overlap.
        shade=.933+.24*(shade-Math.round(shade*2)*.5);
      }else if(pattern==="dots"){
        const a=u*14+Math.floor(v*14)*.5,b=v*14;
        tone=Math.hypot(a%1-.5,b%1-.5)<.16?1:0;
        shade*=1.12;
      }
      for(let c=0;c<3;c++)data[k+c]=255*shade*((1-tone)*base[c]+tone*light[c]);
    }
  }
  ctx.putImageData(pixels,0,0);
  return tile(surface,repeat,true);
}
export function cloth(color,pattern="felt",accent="#fff5e5"){
  // The offline occlusion pass needs only the shape, before texture decoding.
  if(typeof document==="undefined"){
    // Geometry-only builds still need the swatch and its undimmed dye for
    // embedded materials. Do not alias two different fabrics of one colour.
    const id="source/"+pattern+"/"+color;
    if(!materials.has(id)){
      const material=new T.MeshStandardMaterial({color,vertexColors:true});
      material.userData={fabric:pattern,thread:new T.Color(color),pile:profiles[pattern][4]};
      materials.set(id,material);
    }
    return materials.get(id);
  }
  const key=[pattern,color,accent].join(":");
  if(materials.has(key))return materials.get(key);
  const [id,repeat,strength,sheen,pile]=profiles[pattern];
  const {weave,normal,surface}=swatches.get(id);
  const printed=pattern==="check"||pattern==="dots";
  const paint=printed?key:id+":"+repeat;
  const source=id+":"+repeat;
  if(!textures.has(source)){
    const orm=tile(surface,repeat);
    textures.set(source,{normalMap:tile(normal,repeat),roughnessMap:orm,aoMap:orm});
  }
  if(!textures.has("map:"+paint)){
    const map=printed?
      finish(weave,pattern,color,accent,repeat):tile(weave,repeat,true);
    textures.set("map:"+paint,map);
  }
  const tint=new T.Color(color);
  const material=new T.MeshPhysicalMaterial({
    color:printed?0xffffff:tint.clone().multiplyScalar(1.29),
    map:textures.get("map:"+paint),...textures.get(source),
    normalScale:new T.Vector2(strength,strength),roughness:1,aoMapIntensity:.87,
    side:T.DoubleSide,vertexColors:true,sheen,sheenRoughness:.89,
    sheenColor:tint.clone().lerp(new T.Color(0xfff1de),.14)
  });
  material.userData.pile=pile;
  material.userData.fabric=pattern;
  material.userData.thread=printed?tint.clone().lerp(new T.Color(accent),.64):tint;
  materials.set(key,material);
  return material;
}
// Attenuate the diffuse colour where fabric folds under another panel.
// Values live on the cut piece, so they follow the grain during breathing.
export function shade(mesh,light){
  const p=mesh.geometry.attributes.position;
  const colors=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const v=light(p.getX(i),p.getY(i),p.getZ(i),i);
    colors[3*i]=v;
    colors[3*i+1]=v**1.05;
    colors[3*i+2]=v**1.12;
  }
  mesh.geometry.setAttribute("color",new T.BufferAttribute(colors,3));
  return mesh;
}
export function solid(color,roughness=.6,metalness=0){
  const key=[color,roughness,metalness].join("/");
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness,vertexColors:true}));
  return materials.get(key);
}
export function put(parent,geometry,mat,pos=[0,0,0],rot=[0,0,0]){
  const obj=new T.Mesh(geometry,mat);
  obj.position.set(...pos);
  obj.rotation.set(...rot);
  parent.add(obj);
  return obj;
}
export function ball(parent,mat,pos,r,rot){
  const n=Math.max(...r)>.08?36:20;
  const mesh=put(parent,new T.SphereGeometry(1,n,n*.6|0),mat,pos,rot);
  mesh.scale.set(...r);
  return mesh;
}
export function box(parent,mat,pos,dims,radius=.01,rot){
  return put(parent,new RoundedBoxGeometry(...dims,4,radius),mat,pos,rot);
}
export function tube(parent,mat,points,radius,closed=false){
  const line=new T.CatmullRomCurve3(points.map(p=>p.isVector3?p:new T.Vector3(...p)),closed);
  const rings=Math.max(4,points.length*5),n=radius>.018?16:8;
  const geometry=new T.TubeGeometry(line,rings,radius,n,closed);
  if(!closed){
    const triangles=Array.from(geometry.index.array),start=rings*(n+1);
    for(let j=1;j<n-1;j++)triangles.push(0,j,j+1,start,start+j+1,start+j);
    geometry.setIndex(triangles);
  }
  return put(parent,geometry,mat);
}
export function loft(parent,mat,rings,power=1,n=72){
  const xyz=[],uv=[],tri=[],arc=[0];
  const sp=x=>Math.sign(x)*Math.pow(Math.abs(x),power);
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    arc.push(arc[i-1]+Math.hypot(b[0]-a[0],(b[1]-a[1]+b[2]-a[2])*.5));
  }
  rings.forEach(([y,rx,rz,cx=0,cz=0],row)=>{
    for(let i=0;i<=n;i++){
      const angle=tau*(i/n-.5),index=row*(n+1)+i;
      xyz.push(cx+rx*sp(Math.sin(angle)),y,cz+rz*sp(Math.cos(angle)));
      uv.push(i/n,arc[row]/(arc.at(-1)||1));
      if(i<n&&row)tri.push(index-n-1,index-n,index,index-n,index+1,index);
    }
  });
  const geom=new T.BufferGeometry();
  geom.setIndex(tri);
  geom.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geom.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geom.computeVertexNormals();
  const normals=geom.attributes.normal;
  for(let j=0;j<normals.count;j+=n+1){
    const mid=new T.Vector3().fromBufferAttribute(normals,j)
      .add(new T.Vector3().fromBufferAttribute(normals,j+n)).normalize();
    normals.setXYZ(j,mid.x,mid.y,mid.z);
    normals.setXYZ(j+n,mid.x,mid.y,mid.z);
  }
  geom.userData.cut={cols:n+1,wrapped:true};
  return put(parent,geom,mat);
}

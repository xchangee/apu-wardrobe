import * as T from "three";
import {cloth} from "./tailor.js";
import {grain} from "./head-grain.js";

// Local to the miniature head pieces. Use glTF materials and ordinary UVs so
// the swatches, relief, lacquer and iridescence also travel with a dressed GLB.
const recipes={
  // roughness, metalness, swatch, relief, optical properties
  gold:   [.224,.989,"metal",.611,{anisotropy:.247}],
  brass:  [.366,.976,"metal",.796,{anisotropy:.533}],
  bronze: [.391,.917,"metal",.839,{anisotropy:.32}],
  leather:[.57,.00,"hide",1.02,{clearcoat:.223,clearcoatRoughness:.375,ior:1.48}],
  piping: [.438,.01,null,0,{clearcoat:.14,clearcoatRoughness:.36}],
  lens:   [.13,.43,null,0,{ior:1.66,clearcoat:.886,clearcoatRoughness:.117,iridescence:.139,iridescenceIOR:1.31,iridescenceThicknessRange:[220,340]}],
  pearl:  [.317,.364,"nacre",.712,{ior:1.591,clearcoat:.649,clearcoatRoughness:.157,iridescence:.552,iridescenceIOR:1.374,iridescenceThicknessRange:[213,631]}],
  shell:  [.357,.28,"shell",.85,{ior:1.62,iridescence:.67,iridescenceIOR:1.46,iridescenceThicknessRange:[222,518],clearcoat:.41,clearcoatRoughness:.176}],
  jade:   [.27,.185,"jade",.64,{ior:1.61,clearcoat:.78,clearcoatRoughness:.112}],
  crystal:[.124,.453,null,0,{ior:1.68,clearcoat:.87,clearcoatRoughness:.085}],
  enamel: [.249,.19,null,0,{ior:1.59,clearcoat:.87,clearcoatRoughness:.13}],
  scale:  [.302,.438,"guilloche",.918,{ior:1.55,clearcoat:.91,clearcoatRoughness:.149}],
  foil:   [.356,.239,"cloisonne",.88,{ior:1.58,clearcoat:.87,clearcoatRoughness:.138}],
  lapis:  [.299,.285,"stardust",.56,{clearcoat:.72,clearcoatRoughness:.161}],
  glaze:  [.301,0,"glaze",.835,{ior:1.49,clearcoat:.74,clearcoatRoughness:.139}],
  fruit:  [.382,0,"rind",1.04,{ior:1.405,clearcoat:.539,clearcoatRoughness:.151}],
  bloom:  [.75,0,"rind",.71,{sheen:.24,sheenRoughness:.7}],
  cream:  [.621,0,"aerated",.91,{ior:1.42,clearcoat:.106,clearcoatRoughness:.419}],
  jam:    [.371,0,"preserve",.915,{ior:1.437,clearcoat:.647,clearcoatRoughness:.206}],
  custard:[.435,0,"glaze",.612,{ior:1.39,clearcoat:.389,clearcoatRoughness:.209}],
  sponge: [.976,0,"sponge",1.24],
  sugar:  [.82,0,"sugar",.98],
  tweed:  [.982,0,"tweed",1.08,{sheen:.417,sheenRoughness:.731}],
  twill:  [.952,0,"twill",1.044,{sheen:.221,sheenRoughness:.8}],
  cord:   [.861,0,"wale",.85,{sheen:.54,sheenRoughness:.62}],
  satin:  [.532,0,"silk",.959,{anisotropy:.683,sheen:.638,sheenRoughness:.418}],
  ribbon: [.622,0,"silk",1.38,{anisotropy:.587,sheen:.536,sheenRoughness:.469}],
  wing:   [.479,.314,"plume",.966,{anisotropy:.706,iridescence:.717,iridescenceIOR:1.362,iridescenceThicknessRange:[197,453],sheen:.37,sheenRoughness:.416}],
  damask: [.636,.071,"brocade",1.062,{anisotropy:.586,sheen:.471,sheenRoughness:.501}],
  thread: [.693,0,"floss",.718,{sheen:.329,sheenRoughness:.467}],
  gilt:   [.427,.701,"metal",.821,{anisotropy:.352,sheen:.294,sheenRoughness:.493}]
};
const cache=new Map();
// glTF exposes sheenColorFactor and no separate gain. Store the already
// weighted tint for parity with the standard three.js shader on reimport.
function keep(key,mat){
  if(mat.sheen){
    mat.sheenColor.multiplyScalar(mat.sheen);
    mat.sheen=1;
  }
  cache.set(key,mat);
  return mat;
}
export function finish(type,color){
  const key=type+"/"+color;
  if(cache.has(key))return cache.get(key);
  const [roughness,metalness,weave,relief,optics]=recipes[type];
  const mat=new T.MeshPhysicalMaterial({name:"Headwear "+key,color,vertexColors:true,
    side:T.DoubleSide,roughness,metalness,...optics});
  if(weave){
    Object.assign(mat,grain(weave));
    mat.normalScale.setScalar(relief);
    if(metalness>0)mat.metalnessMap=mat.roughnessMap;
    if(type==="leather"||type==="fruit"){
      mat.clearcoatNormalMap=mat.normalMap;
      mat.clearcoatNormalScale.setScalar(type==="leather"?.71:.39);
    }
  }
  if(mat.sheen)mat.sheenColor.copy(mat.color).lerp(new T.Color("#fff1df"),type==="bloom"?.61:.21);
  if(type==="tweed"||type==="cord"){
    mat.userData={pile:type==="tweed"?.00316:.00243,fabric:"felt",thread:new T.Color(type==="tweed"?"#966346":color)};
  }
  return keep(key,mat);
}
export const gold=()=>finish("gold","#f6ca7b");
export const pearl=()=>finish("pearl","#fff3e4");
export const thread=color=>finish("thread",color);
export const silk=color=>finish("satin",color);

// Existing garment scans are sized for the body. Shorten the nap on a tiny
// hat, with longer loops only at sherpa bindings and plush ears. Preserve the
// yarn's actual Color object and never change the cached body material.
const fibres={
  felt:   ["felt",.00363,1.79,.922,.49,.685],
  velvet: ["petal",.00257,1.67,.844,.817,.456],
  wool:   ["fleece",.0064,1.85,.988,.52,.85],
  cloud:  ["fleece",.00353,1.41,.952,.5,.81],
  knit:   ["chunky",.00368,1.38,.94,.46,.79],
  rib:    ["rib",.00292,1.04,.94,.46,.79],
  gingham:["check",.00085,1.6,.84,.36,.64],
  braid:  ["strand",.00148,1.41,.85,.36,.725]
};
export function nap(kind,color,accent){
  const key=[kind,color,accent].join("/");
  if(cache.has(key))return cache.get(key);
  const [scan,pile,relief,roughness,sheen,sheenRoughness]=fibres[kind];
  const source=cloth(color,scan,accent),m=source.clone();
  m.name="Headwear "+key;
  m.userData={...source.userData,pile,repeat:{felt:.48,petal:.73,fleece:.59}[scan]||1};
  if(m.isMeshPhysicalMaterial){
    m.normalScale.setScalar(relief);
    Object.assign(m,{roughness,sheen,sheenRoughness});
  }
  return keep(key,m);
}

// Tint the actual cut surface before AO and batching. The value comes from
// local form, never a camera direction, and stays with the accessory in motion.
export function tint(mesh,fn){
  const p=mesh.geometry.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const rgb=fn(p.getX(i),p.getY(i),p.getZ(i),i);
    c.set(rgb,i*3);
  }
  mesh.geometry.setAttribute("color",new T.BufferAttribute(c,3));
  return mesh;
}

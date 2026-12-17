// Surface recipes are local to the cobbler. Never change the shared wardrobe
// material, or the same ribbing on a sweater would acquire a different gauge.
import * as T from 'three';
import {cloth} from './tailor.js';
import {grain} from './shoe-grain.js';

const {PI,max,round,hypot}=Math;
const surfaces=new Map();
const finishes={
  // tile width in rest-pose model units, normal scale, peak roughness
  calf:      {tile:.204,field:'hide',strength:.46,rough:.44,coat:.13,polish:.27},
  grain:     {tile:.247,field:'hide',strength:.70,rough:.53,coat:.09,polish:.32},
  glazed:    {tile:.200,field:'hide',strength:.35,rough:.335,coat:.4,polish:.195},
  nappa:     {tile:.190,field:'hide',strength:.52,rough:.55,coat:.06,polish:.30},
  lining:    {tile:.155,field:'hide',strength:.41,rough:.79},
  split:     {tile:.22,field:'brushed',strength:.76,rough:.98},
  suede:     {tile:.248,field:'brushed',strength:.87,rough:.95,sheen:.51,pile:.0025,nap:'denim'},
  nubuck:    {tile:.22,field:'brushed',strength:.66,rough:.85,sheen:.31,pile:.0019,nap:'denim'},
  velvet:    {tile:.28,field:'brushed',strength:.92,rough:.97,sheen:.72,pile:.004,nap:'felt'},
  rubber:    {tile:.218,field:'rubber',strength:.42,rough:.77},
  foam:      {tile:.282,field:'rubber',strength:.76,rough:.9},
  moulded:   {tile:.224,field:'rubber',strength:.17,rough:.391,coat:.23,polish:.24},
  edge:      {tile:.188,field:'edge',strength:.48,rough:.63},
  canvas:    {tile:.18,field:'threads',strength:.83,rough:.94,sheen:.24,pile:.0017,nap:'check'},
  mesh:      {tile:.15,field:'mesh',strength:.92,rough:.97,sheen:.36,pile:.0016,nap:'denim'},
  satin:     {tile:.196,field:'satin',strength:.39,rough:.5,sheen:.67,lustre:.57},
  brocade:   {tile:.224,field:'brocade',strength:.53,rough:.55,sheen:.59,lustre:.64},
  weave:     {tile:.163,field:'twill',strength:1,rough:.95,sheen:.22},
  lace:      {tile:.054,field:'braid',strength:.99,rough:.91,sheen:.34},
  wax:       {tile:.042,field:'braid',strength:.65,rough:.65,sheen:.23},
  trail:     {tile:.065,field:'trail',strength:1.12,rough:.84,sheen:.33},
  rope:      {tile:.057,field:'braid',strength:1.22,rough:.95,sheen:.27},
  tartan:    {tile:.182,field:'tartan',strength:.83,rough:.99,sheen:.43,pile:.0026,nap:'check'},
  enamel:    {rough:.29,coat:.42,polish:.18},
  nacre:     {rough:.247,metal:.1,coat:.64,polish:.14,sheen:.36,lustre:.47,film:.42},
  brass:     {tile:.122,field:'polish',strength:.34,rough:.335,metal:.84},
  nickel:    {tile:.122,field:'polish',strength:.26,rough:.296,metal:.78},
  cloisonne: {rough:.234,coat:.64,polish:.133,film:.19},
  silk:      {rough:.54,sheen:.48,lustre:.59},
  thread:    {rough:.73,sheen:.27},
  // Existing knitted swatches have their own texture transforms. Compensate
  // for this in the UV cut so the same size stitch is used on both shoes.
  jersey:    {tile:.298,source:'lace',strength:2.05,repeat:.37,pile:.0024,sheen:.25},
  rib:       {tile:.123,source:'rib',strength:.82,repeat:3.25,pile:.003,sheen:.34},
  ribbed:    {tile:.201,source:'wideRib',strength:.94,repeat:1,pile:.0044,sheen:.45},
  knit:      {tile:.151,source:'knit',strength:.89,repeat:2.75,pile:.0037,sheen:.41},
  terry:     {tile:.621,source:'seed',strength:1.07,repeat:.34,pile:.004,sheen:.38},
  teddy:     {tile:.892,source:'fleece',strength:1.12,repeat:.59,pile:.0078,sheen:.61},
  plush:     {tile:.716,source:'fleece',strength:1.04,repeat:.59,pile:.0055,sheen:.54},
  gingham:   {tile:.326,source:'check',strength:1.94,repeat:2/3,pile:.0014,sheen:.26}
};
export function finish(kind,dye,accent){
  const key=[kind,dye,accent].join('/');
  if(surfaces.has(key))return surfaces.get(key);
  const f=finishes[kind],tint=new T.Color(dye);
  let m;
  if(f.source){
    m=cloth(dye,f.source,accent).clone();
    m.normalScale.setScalar(f.strength);
    m.sheen=f.sheen;
  }else{
    const base={color:tint,vertexColors:true,roughness:f.rough,metalness:f.metal||0};
    if(f.field&&typeof document!=='undefined'){
      Object.assign(base,grain(f.field),{normalScale:new T.Vector2(f.strength,f.strength),aoMapIntensity:.81});
    }
    if(f.sheen){
      const glint=accent?new T.Color(accent):tint.clone().lerp(new T.Color(0xfff1e5),kind==='velvet'?.32:.18);
      Object.assign(base,{sheen:f.sheen,sheenRoughness:f.lustre||.82,sheenColor:glint});
    }
    if(f.coat)Object.assign(base,{clearcoat:f.coat,clearcoatRoughness:f.polish});
    if(f.film)Object.assign(base,{iridescence:f.film,iridescenceIOR:1.46,iridescenceThicknessRange:[160,385]});
    m=f.sheen||f.coat?new T.MeshPhysicalMaterial(base):new T.MeshStandardMaterial(base);
  }
  m.name='Footwear / '+kind+' / '+tint.getHexString();
  m.userData={finish:kind,pile:f.pile||0,fabric:f.nap||f.source,thread:kind==='gingham'?tint.clone().lerp(new T.Color(accent),.5):tint};
  surfaces.set(key,m);
  return m;
}

// Unroll each cut before turning its edges. A thin strip and a whole shaft
// share thread pitch, and closed lengths meet after a whole number of tiles.
export function measure(mesh,wrapped=false,shaped=false){
  const {geometry,material}=mesh,info=finishes[material.userData.finish];
  if(!info?.tile)return mesh;
  const {position:p,uv}=geometry.attributes,cols=geometry.userData.cut.cols,rows=p.count/cols;
  const {tile,repeat=1}=info,dist=(a,b)=>hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b));
  const arc=[0],rise=new Float32Array(cols),middle=cols*Math.floor(rows*.5);
  for(let i=1;i<cols;i++)arc[i]=arc[i-1]+dist(middle+i,middle+i-1);
  const length=max(arc.at(-1),.00001);
  const cycles=wrapped?max(1,round(length/tile)):length/tile;
  const phase=wrapped?.5*(round(cycles)%2):.2;
  // Where the upper flows over the toe the material travels much further
  // than it does at the heel. Allow a little bias across these compound cuts.
  let mean=0;
  for(let j=0;j<rows;j++){
    const start=j*cols;
    if(j)for(let i=0;i<cols;i++){
      const step=dist(start+i,start+i-cols);
      rise[i]+=step;mean+=step/cols;
    }
    for(let i=0;i<cols;i++){
      const v=shaped?.88*rise[i]+.12*mean:mean;
      uv.setXY(start+i,(phase+arc[i]*cycles/length)/repeat,v/(tile*repeat));
    }
  }
  return mesh;
}
export function sizeUV(mesh,w,h,wrap=false){
  const f=finishes[mesh.material.userData.finish];
  if(!f?.tile)return mesh;
  const uv=mesh.geometry.attributes.uv;
  const u=(wrap?max(1,round(w/f.tile)):w/f.tile)/(f.repeat||1);
  const v=f.field==='trail'?1:h/(f.tile*(f.repeat||1));
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
  return mesh;
}
export function roundUV(mesh,x,y,z){return sizeUV(mesh,PI*(x+z),PI*(y+z)*.5,true)}

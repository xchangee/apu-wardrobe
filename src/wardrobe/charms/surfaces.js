// The accessories use the same scene lights and exposure as the wool.
// Give only polished pieces a tighter reflection of a jewellery light tent.
import * as T from "three";
import {cloth} from "../tailor.js";
import {swatch} from "./weaves.js";

const cache=new Map();
const reflections=new Map();
function softboxes(softLight){
  if(reflections.has(softLight))return reflections.get(softLight);
  const w=256,h=128,px=new Uint16Array(4*w*h);
  const {sin,cos,PI,exp}=Math;
  const rect=(x,y,w,h)=>exp(-((x/w)**6+(y/h)**6));
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=((i+.5)/w-.5)*2*PI,b=((j+.5)/h-.5)*PI;
    const x=cos(a)*cos(b),y=sin(b),z=sin(a)*cos(b);
    const left=rect(x+.51+.21*y,y-.31,.237,.46)*Math.max(0,z);
    const right=rect(x-.61+.17*y,y-.13,.088,.66)*Math.max(0,z);
    const strip=rect(y-.68-.148*z,x+.055,.104,.897);
    const edge=rect(z+.67-.2*y,y-.08,.13,.7);
    const low=rect(y+.61+.09*x,x-.08,.126,.79);
    const floor=.098+.225*(y+1)+.11*cos(2*a+.38)*cos(b);
    const soft=floor+4.2*left+1.86*low+3.45*strip;
    const cool=2.65*right+2.24*edge;
    // A diffused umbrella and a narrow rim on curved glazed surfaces.
    // Keep reflections off the centre and away from the lower hemisphere.
    let rgb;
    if(softLight){
      const broad=exp(5.1*(-.60*x+.65*y+.46*z-1));
      const key=exp(30*(-.54*x+.59*y+.595*z-1));
      const coolRim=exp(12*(.92*x+.36*y-.15*z-1));
      const fill=.077+.226*(1+y)+.58*broad+.13*low;
      const glint=4.6*key+1.27*left+.52*strip;
      const sky=1.8*coolRim+.78*edge+.33*right;
      rgb=[fill+glint+.68*sky,fill+.986*glint+.89*sky,.97*fill+.932*glint+sky,1];
    }else rgb=[soft+cool*.85,soft*.978+cool*.96,soft*.94+cool*1.09,1];
    for(let c=0;c<4;c++)px[(j*w+i)*4+c]=T.DataUtils.toHalfFloat(rgb[c]);
  }
  const reflection=new T.DataTexture(px,w,h,T.RGBAFormat,T.HalfFloatType);
  reflection.mapping=T.EquirectangularReflectionMapping;
  reflection.minFilter=reflection.magFilter=T.LinearFilter;
  reflection.needsUpdate=true;
  reflections.set(softLight,reflection);
  return reflection;
}

// One shared set of texture maps per surface, even across dye colours.
// Tinted PBR materials are standard glTF properties, including the coat,
// sheen and thin-film interference on lustrous shell and pearls.
const finishes={
  gold:      {metalness:.975,roughness:.197,coat:.11,env:1.09},
  highlight: {metalness:.96,roughness:.151,coat:.16,env:1.20},
  brass:     {metalness:.88,roughness:.32,env:.9},
  nickel:    {metalness:.92,roughness:.21,env:1.04},
  enamel:    {metalness:.06,roughness:.221,coat:.98,env:1.14},
  pearl:     {metalness:.295,roughness:.263,coat:.45,env:1.12,film:.73,ior:1.63,grain:"pearl",bump:.165},
  shell:     {metalness:.215,roughness:.32,coat:.54,env:.95,film:.67,grain:"nacre",bump:.39},
  jade:      {metalness:.06,roughness:.32,coat:.92,env:1.09,ior:1.62,grain:"jade",bump:.12},
  stone:     {metalness:.20,roughness:.175,coat:.86,env:1.24,ior:1.76},
  lens:      {metalness:.57,roughness:.103,coat:.93,env:1.30,film:.73,ior:1.65},
  dial:      {metalness:.48,roughness:.29,coat:.28,env:.86,grain:"dial",bump:.54},
  leather:   {roughness:.57,coat:.16,env:.75,grain:"leather",bump:.83},
  edge:      {roughness:.43,coat:.31,env:.84},
  grip:      {roughness:.78,grain:"grip",bump:1.23},
  rubber:    {roughness:.58},
  cane:      {roughness:.58,coat:.19,env:.75,grain:"cane",bump:.82},
  wood:      {roughness:.47,coat:.33,env:.80,grain:"wood",bump:.44},
  cotton:    {roughness:.91,sheen:.21,grain:"cotton",bump:.81,pile:.0019},
  canvas:    {roughness:.89,sheen:.20,grain:"canvas",bump:.72,pile:.0022},
  twill:     {roughness:.79,sheen:.27,grain:"twill",bump:.99,pile:.0017},
  linen:     {roughness:.94,sheen:.24,grain:"linen",bump:.84,pile:.0023},
  satin:     {roughness:.48,sheen:.54,grain:"satin",bump:.64},
  silk:      {roughness:.55,sheen:.56,grain:"silk",bump:.61},
  brocade:   {roughness:.53,sheen:.52,grain:"brocade",bump:.87},
  velvet:    {roughness:.88,sheen:.89,grain:"velvet",bump:.90,pile:.0042},
  wing:      {metalness:.14,roughness:.443,sheen:.43,film:.69,grain:"wing",bump:.75},
  floss:     {roughness:.49,sheen:.44,grain:"floss",bump:.84},
  bullion:   {metalness:.66,roughness:.39,sheen:.24,grain:"floss",bump:.78,env:.97},
  wool:      {roughness:.91,sheen:.52,grain:"wool",bump:1.02,pile:.0052},
  fur:       {roughness:.94,sheen:.65,grain:"fur",bump:.83,pile:.0105},
};

export function finish(type,color){
  const key=type+":"+color;
  if(cache.has(key))return cache.get(key);
  const recipe=finishes[type];
  if(!recipe)throw Error("Missing accessory finish "+type);
  const {metalness=0,roughness,grain,env,coat,film,ior,sheen,bump,pile}=recipe;
  const tint=new T.Color(color),params={color:tint,roughness,metalness,vertexColors:true,side:T.DoubleSide};
  if(ior)params.ior=ior;
  if(sheen){
    params.sheen=sheen;params.sheenRoughness=type==="velvet"?.63:type==="fur"?.87:.52;
    params.sheenColor=tint.clone().lerp(new T.Color("#fff0de"),type==="velvet"?.069:.23);
  }
  if(film){
    params.iridescence=film;params.iridescenceIOR=1.39;
    params.iridescenceThicknessRange=type==="wing"?[230,475]:type==="pearl"?[228,439]:[210,386];
  }
  if(coat){
    params.clearcoat=coat;
    params.clearcoatRoughness=type==="leather"?.42:type==="wood"?.27:type==="pearl"?.218:.125;
  }
  if(typeof document!=="undefined"){
    if(env){
      params.envMap=softboxes(["pearl","shell","enamel","jade","wood"].includes(type));
      params.envMapIntensity=env;
    }
    if(grain){
      Object.assign(params,swatch(grain));
      if(coat&&type!=="jade"&&type!=="pearl")params.clearcoatRoughnessMap=params.roughnessMap;
      params.normalScale=new T.Vector2(bump,bump);
      params.aoMapIntensity=.68;
    }
  }
  const m=new T.MeshPhysicalMaterial(params);
  m.name="APU "+type+" "+color;
  m.userData.woven=!!grain&&!["pearl","nacre","jade","wood","dial","grip"].includes(grain);
  if(pile){
    m.userData.fabric=type==="fur"?"petal":type==="velvet"?"felt":"denim";
    m.userData.pile=pile;m.userData.thread=tint.clone();
  }
  cache.set(key,m);return m;
}
export const gold=()=>finish("gold","#ffc465"),shine=()=>finish("highlight","#ffe4a1");
export const brass=()=>finish("brass","#bc743d"),pearl=()=>finish("pearl","#fff3e6");
export const espresso=()=>finish("enamel","#452219");
export const silk=color=>finish("silk",color),floss=color=>finish("floss",color);
export const gilt=()=>finish("bullion","#ffcb68");
export const hide=color=>finish("leather",color);
export function soft(color,pattern,accent){
  return finishes[pattern]?finish(pattern,color):cloth(color,pattern,accent);
}

import * as T from 'three';
import {studioFloor} from './studio-floor.js';

// Each practical set has its own key angle, reflected light and negative
// fill. Sky and ground affect the model through irradiance, never a colour
// overlay on the face, embroidery or selected outfit.
const sets={
  cream:{
    ambient:.62,sky:0xfffbf7,ground:0xffd2a9,position:[-3.9,4.6,4.3],
    key:[0xfff5ea,2.46],rim:[0xffe8cf,1.44],edge:[0xfff7ea,.67],
    ink:0x562c1f,density:.91,throw:.26,soft:4.7
  },
  window:{
    ambient:.55,sky:0xfffaf3,ground:0xffbd7c,position:[-5.3,3.7,3.4],
    key:[0xffefd7,3.12],rim:[0xffefd7,1.02],edge:[0xffe3ad,1.88],
    ink:0x422017,density:1.1,throw:.66,soft:2.9
  },
  forest:{
    ambient:.50,sky:0xeff8ff,ground:0xd9e594,position:[-4.3,5.2,3.2],
    key:[0xfff5df,2.68],rim:[0xeaf3be,1.04],edge:[0xffe097,2.86],
    ink:0x121905,density:1.18,throw:.45,soft:3.6
  },
  shelf:{
    ambient:.54,sky:0xffedd9,ground:0xffb070,position:[-2.8,5.8,3.5],
    key:[0xffeed2,2.78],rim:[0xffcf87,2.04],edge:[0xffe6bf,1.36],
    ink:0x361309,density:1.12,throw:.18,soft:4.2
  },
  travel:{
    ambient:.62,sky:0xd3ecff,ground:0xffe7c6,position:[3.9,4.7,4.2],
    key:[0xfff8ec,2.42],rim:[0xffefc9,1.8],edge:[0xe3f5ff,1.18],
    ink:0x543a29,density:.9,throw:-.35,soft:4.5
  },
  moon:{
    ambient:.39,sky:0xb8caff,ground:0xa29fe8,position:[-4.7,3.6,4.1],
    key:[0xffefd9,2.04],rim:[0x94afff,3.64],edge:[0xffcb81,1.59],
    ink:0x110f38,density:1.13,throw:.39,soft:5.2
  }
};

export function portraitLighting(scene,renderer,model,{sky,key,rim,bounce},edge){
  const direction=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(0,1,0);
  const movable=[key,rim,bounce,edge].map(lamp=>({lamp,offset:lamp.position.clone()}));
  const original={
    lamps:[sky,key,rim,bounce,edge].map(lamp=>({
      lamp,color:lamp.color.clone(),position:lamp.position.clone(),intensity:lamp.intensity
    })),
    ground:sky.groundColor.clone(),ambient:scene.environmentIntensity,yaw:scene.environmentRotation.y,
    radius:key.shadow.radius,intensity:key.shadow.intensity
  };
  let shade=null,lastYaw,active=false;
  const shadows=[],surfaces=new Map();
  function dress(){
    // Existing clothing already casts its own shadows. Broad solid forms
    // cast once and the tiny stitched detail and fibre tips only receive.
    for(const part of shadows){
      const {mesh,shell}=part;
      part.cast=mesh.castShadow;
      part.receive=mesh.receiveShadow;
      if(shell)mesh.castShadow=true;
      mesh.receiveShadow=true;
    }
  }
  function undress(){
    for(const {mesh,cast,receive} of shadows){
      mesh.castShadow=cast;
      mesh.receiveShadow=receive;
    }
  }
  const gold=new T.Color(0xffc279),ice=new T.Color(0xb4d7ff);
  // The original fleece has separate core, root, middle and tip geometries.
  // Light entering the pile is occluded progressively. Attenuate the layers
  // neutrally and keep the existing tint, combing shader and garment swatches.
  function trackFibre(material){
    if(!material.isMeshPhysicalMaterial||surfaces.has(material))return;
    const wool=material.name.match(/^Lambswool curls \/ (root|middle|tip)$/);
    const {sheen,sheenRoughness}=material;
    if(wool){
      const color=material.color.clone();
      const [falloff,gain,roughness]={
        root:[.68,.36,.86],middle:[.886,.72,.75],tip:[1,1,.64]
      }[wool[1]];
      surfaces.set(material,on=>{
        material.color.copy(color).multiplyScalar(on?falloff:1);
        material.sheen=on?sheen*gain:sheen;
        material.sheenRoughness=on?roughness:sheenRoughness;
      });
    }else{
      const boucle=material.name.includes('Boucle / vanilla');
      if(!boucle&&!material.name.includes('Short pile / milk'))return;
      const normal=material.normalScale.clone();
      surfaces.set(material,on=>{
        material.normalScale.copy(normal).multiplyScalar(on?(boucle?1.16:1.08):1);
        material.sheen=on?sheen*(boucle?.62:.8):sheen;
      });
    }
  }
  function light(mode,place){
    const warm=mode==='warm',cool=mode==='cool',night=place==='moon';
    if(place==='none'){
      if(active){
        shade.hide();
        undress();
        for(const apply of surfaces.values())apply(false);
        scene.environmentIntensity=original.ambient;
        scene.environmentRotation.y=original.yaw;
        key.shadow.radius=original.radius;
        key.shadow.intensity=original.intensity;
        active=false;
      }
      // A manually selected colour temperature can also light plain paper.
      for(const {lamp,color,position,intensity} of original.lamps){
        lamp.position.copy(position);
        lamp.color.copy(color);
        if(warm||cool)lamp.color.lerp(warm?gold:ice,warm?.58:.76);
        lamp.intensity=intensity;
      }
      sky.groundColor.copy(original.ground);
      renderer.shadowMap.needsUpdate=true;
      return;
    }
    if(!shade){
      shade=studioFloor(scene,model);
      model.traverse(m=>{
        if(!m.isMesh)return;
        const name=m.userData.name||m.parent?.userData.name||m.name;
        trackFibre(m.material);
        const shell=/^(Joined fleece|Spiral horn|Fleece ear|Mitten |Boot [LR]|Tangerine sprout)/.test(name);
        if(shell||/^(Milk plush|Lambswool curls|Honey velour|Mandarin nap|Inner ear velvet|Face - inset|Horn stitches|Folded ear)/.test(name))
          shadows.push({mesh:m,shell});
      });
    }
    if(!active){
      active=true;
      for(const apply of surfaces.values())apply(true);
      dress();
    }
    const profile=sets[place];
    const mix=(lamp,[hex,energy],strength=1)=>{
      lamp.color.setHex(hex);
      if(warm||cool)lamp.color.lerp(warm?gold:ice,(warm?.58:.76)*strength);
      lamp.intensity=energy;
    };
    scene.environmentIntensity=profile.ambient*(warm?.89:cool?.94:1);
    mix(sky,[profile.sky,night?.42:.50],.7);
    mix(bounce,[profile.ground,night?.57:.42],.5);
    sky.groundColor.copy(bounce.color);
    mix(key,profile.key);
    mix(rim,profile.rim,night?.27:.7);
    mix(edge,profile.edge,night?.55:.86);
    key.intensity*=warm?1.25:cool?1.14:1;
    const pos=movable[0].offset.set(...profile.position);
    if(warm)pos.y*=.73;
    if(cool)pos.y*=1.19;
    pos.setLength(7.1);
    movable[1].offset.set(4.2,night?1.8:3.1,-3.9);
    movable[3].offset.set(-3.3,2.7,-4.6);
    key.shadow.radius=profile.soft*(warm?.72:1);
    key.shadow.intensity=warm?.86:.76;
    shade.configure(profile,warm,cool);
    lastYaw=undefined;
    renderer.shadowMap.needsUpdate=true;
  }
  function frame(lens,prone){
    // The camera orbits the rig to simulate the toy rotating on the table.
    // Lamps stay aligned with the visible window, spotlights and moon.
    direction.set(0,0,1).applyQuaternion(lens.quaternion);
    right.set(1,0,0).applyQuaternion(lens.quaternion);
    const yaw=Math.atan2(direction.x,direction.z);
    if(yaw!==lastYaw){
      for(const {lamp,offset} of movable)lamp.position.copy(offset).applyAxisAngle(up,yaw);
      scene.environmentRotation.y=yaw;
      renderer.shadowMap.needsUpdate=true;
      lastYaw=yaw;
    }
    shade.frame(lens,prone,direction,right);
  }
  return {light,dress,undress,frame,get active(){return active}};
}

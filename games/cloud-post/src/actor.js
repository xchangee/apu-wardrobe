import {initExpressions} from '../../../src/expressions.js';
import {mountWardrobe} from '../../../src/wardrobe/dressing.js';
import {prepareCloth} from '../../../src/wardrobe/tailor.js';
import {cityDye,cityItems,cityMap} from '../../../src/wardrobe/cities.js';
import {slots as wardrobeSlots,christmas} from '../../../src/wardrobe/catalog.mjs';
import {take} from './assets.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';


// Preserve the 105 core items from the original postal game. Seasonal
// wardrobe additions should not silently change the shop or older saves.
const slots=wardrobeSlots.map(slot=>({...slot,items:slot.items.filter(([id])=>!christmas.includes(id))}));
export const regular=slots.flatMap(({id:slot,items})=>items.map(([id,name])=>({id,name,slot})));
export const pieces=new Map([...regular,...cityItems].map(item=>[item.id,item]));
export {cityItems,slots};
export async function lightStudio(scene,renderer){
  const {data,width,height,type}=new HDRLoader().parse(take('studio.hdr'));
  const hdr=new T.DataTexture(data,width,height,T.RGBAFormat,type);
  hdr.colorSpace=T.LinearSRGBColorSpace;
  hdr.minFilter=hdr.magFilter=T.LinearFilter;
  hdr.flipY=hdr.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer);
  scene.environment=pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity=.64;
  pmrem.dispose();hdr.dispose();
}
export async function makeActor(){
  const raw=take('apu.glb.gz');
  const [gltf]=await Promise.all([new GLTFLoader().parseAsync(gunzipSync(new Uint8Array(raw)).buffer,''),prepareCloth()]);
  const model=gltf.scene;
  const mixer=new T.AnimationMixer(model),actions={};
  for(const clip of gltf.animations){
    // Vertical displacement is integrated by the platform controller.
    if(clip.name==='Jump')clip.tracks=clip.tracks.filter(t=>t.name!=='Apu_Ground.position');
    actions[clip.name]=mixer.clipAction(clip);
  }
  model.traverse(node=>{
    if(!node.isMesh)return;
    const name=node.userData.name||node.parent?.userData.name||node.name;
    node.frustumCulled=false;
    node.geometry.computeBoundingSphere();
    node.boundingSphere=node.geometry.boundingSphere.clone();
    node.castShadow=/^(Joined fleece|Fleece ear|Spiral horn|Boot [LR]|Mitten|Tangerine)/.test(name);
    node.receiveShadow=node.castShadow||/^Face/.test(name);
  });
  let express,clear=0;
  const face=initExpressions(model,()=>{},T,(_,choose)=>{express=choose;},{isPlaying:()=>true});
  function emotion(id,life=2.4){express?.(id);clear=id?life:0;}
  const dress=mountWardrobe(model);
  const actor=new T.Group();actor.add(model);
  let request=0,prev='',extra=0,active;
  async function wear(look){
    const id=++request;
    const cities=Object.values(look).filter(x=>cityMap.has(x));
    if(cities.length)await Promise.all(cities.map(id=>cityDye(id).promise));
    if(id!==request)return false;
    const key=JSON.stringify(look);
    if(prev===key)return true;
    extra=dress(new Map(Object.entries(look).filter(([k,x])=>x&&pieces.get(x)?.slot===k)));
    prev=key;return true;
  }
  function pose(name,speed=1){
    const next=actions[name];
    if(!next)return;
    if(next!==active){
      active?.fadeOut(.18);next.reset().fadeIn(.17).play();active=next;
    }
    next.timeScale=speed;
  }
  pose('Soft Breathing');mixer.update(.2);
  function still(clip,phase,feeling){
    mixer.stopAllAction();active=null;
    pose(clip);active.stopFading().setEffectiveWeight(1);
    active.time=phase*active.getClip().duration;
    mixer.update(0);
    emotion(feeling,0);face?.capture(0)?.draw(0);
    actor.updateMatrixWorld(true);
  }
  return {group:actor,model,wear,pose,emotion,still,update(dt){mixer.update(dt);face?.frame(dt);if(clear>0&&(clear-=dt)<=0)express?.('');},get extra(){return extra;}};
}

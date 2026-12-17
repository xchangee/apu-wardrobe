import {loadBytes,imageURL} from '../../shared/files.js';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {initExpressions} from '../../../src/expressions.js';
import {mountWardrobe} from '../../../src/wardrobe/dressing.js';
import {prepareCloth} from '../../../src/wardrobe/tailor.js';
import {cityDye,cityMap} from '../../../src/wardrobe/cities.js';
import {garmentFit} from '../../../src/wardrobe/pile-pressure.js';
import {wardrobeDynamics} from '../../../src/wardrobe/dynamics.js';
import {looks} from './collection.mjs';

// Each phrase is two bars, and every move repeats over an integer number
// of beats. Lowercase d is the second half of the sixteen-beat dance.
const phrases=['DdMS','MDdJ','WDdS','MSDd','MWDd','DdJS','SDdW'];
const moves={D:['Dance',16,0],d:['Dance',16,8],M:['March',8,0],
  W:['Wave',8,0],S:['Spin',4,0],J:['Jump',4,0]};

const unzip=async raw=>typeof DecompressionStream!=='undefined'
  ?new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  :gunzipSync(new Uint8Array(raw)).buffer;
export const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

function stageLights(scene,renderer,bytes){
  const {data,width,height,type}=new HDRLoader().parse(bytes);
  const tex=new T.DataTexture(data,width,height,T.RGBAFormat,type);
  tex.colorSpace=T.LinearSRGBColorSpace;
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.flipY=tex.needsUpdate=true;
  const pm=new T.PMREMGenerator(renderer);
  scene.environment=pm.fromEquirectangular(tex).texture;
  pm.dispose();tex.dispose();
  scene.environmentIntensity=.68;
  const key=new T.DirectionalLight(0xfff0df,2.48);
  key.position.set(-3.8,5.5,4);key.target.position.set(0,1.15,0);
  key.castShadow=true;key.shadow.mapSize.set(768,768);
  Object.assign(key.shadow.camera,{left:-1.9,right:1.9,top:1.85,bottom:-1.85,near:3,far:10});
  key.shadow.camera.updateProjectionMatrix();
  Object.assign(key.shadow,{bias:-.00029,normalBias:.012,radius:2.4,intensity:.65});
  const rim=new T.DirectionalLight('#9feaff',2.25);rim.position.set(4,3,-3);
  const fill=new T.DirectionalLight('#ff7db6',1.87);fill.position.set(-3,1,-4);
  const lower=new T.DirectionalLight('#ffbaaf',.4);lower.position.set(1,-4,2);
  scene.add(new T.HemisphereLight(0xfffafe,0xffc4e2,1.1),key,key.target,rim,fill,lower);
}

// Only fetch the first look's original cloth scans at startup. Share in-flight
// decode promises, including when stepping rapidly through the dressing room.
export function loadCostumes({textiles,...sizes},start,onLoad){
  const {plans,fabrics}=textiles,seen={},maps=new Map();
  const pile=k=>fabrics[k].reduce((n,s)=>n+s.bytes,0);
  const total=Object.values(sizes).reduce((a,b)=>a+b)+plans[start].reduce((n,k)=>n+pile(k),0);
  const progress=(file,n)=>{
    seen[file]=n;onLoad(Object.values(seen).reduce((a,b)=>a+b)/total*.54,'搬好乐器');
  };
  const bytes=file=>loadBytes(file,n=>progress(file,n));
  function cloth(id){
    return Promise.all(plans[id].map(name=>{
      if(!maps.has(name)){
        const files=fabrics[name].map(({src,pass})=>({src:imageURL(src),dataset:{fabric:name,pass}}));
        const job=prepareCloth(files).then(()=>{
          if(id===start)progress(name,pile(name));
        }).catch(e=>{maps.delete(name);throw e;});
        maps.set(name,job);
      }
      return maps.get(name);
    }));
  }
  const materials=Promise.all([
    bytes('lamb.glb.gz').then(unzip),bytes('seams.gz').then(unzip),bytes('light.hdr'),cloth(start)
  ]);
  return {materials,cloth};
}

export async function performer(scene,renderer,kit,onLoad){
  const [glb,fabric,env]=await kit.materials;
  onLoad(.56,'铺好舞台');await frame();
  const t=document.createElement('template');
  t.innerHTML=new TextDecoder().decode(fabric);
  document.getElementById('closet-art').content.append(t.content);
  const asset=await new GLTFLoader().parseAsync(glb,'');
  onLoad(.66,'整理绒毛');await frame();
  stageLights(scene,renderer,env);
  const model=asset.scene;
  model.traverse(m=>{
    if(!m.isMesh)return;
    m.geometry.computeBoundingSphere();
    m.boundingSphere=m.geometry.boundingSphere.clone();
    m.frustumCulled=false;
    const name=m.userData.name||m.parent.userData.name||m.name;
    m.castShadow=/^(Joined fleece|Spiral horn|Fleece ear|Boot [LR]|Mitten |Tangerine)/.test(name);
    m.receiveShadow=m.castShadow||/^Face/.test(name);
  });
  const root=new T.Group();root.add(model);scene.add(root);
  const mixer=new T.AnimationMixer(model);
  const actions=new Map(asset.animations.map(a=>[a.name,mixer.clipAction(a)]));
  const dress=mountWardrobe(model,{cachePerSlot:7});
  const fit=garmentFit(model);
  const dynamics=wardrobeDynamics(model);
  let choose,feeling=0,action,look=-1,extra=0;
  const expressions=initExpressions(model,()=>{},T,(_,select)=>{choose=select;},{isPlaying:()=>true});
  let reaction=0;
  const pose=(id,speed=1,phase=0)=>{
    const next=actions.get(id);
    if(next===action){next.timeScale=speed;return;}
    if(action)action.fadeOut(.24);
    const first=!action;action=next;
    next.reset().setEffectiveWeight(1);
    if(!first)next.fadeIn(.24);
    next.time=phase*next.getClip().duration;
    next.timeScale=speed;next.play();
  };
  function emote(id,life=1.2){
    choose(id);feeling=id?life:0;
  }
  async function prepare(id){
    const body=looks[id].parts.body;
    await Promise.all([kit.cloth(id),cityMap.has(body)?cityDye(body).promise:null]);
  }
  function wear(id){
    if(id===look)return;
    const parts=looks[id].parts;
    extra=dress(new Map(Object.entries(parts)));
    dynamics?.fit();
    look=id;
    document.body.dataset.look=String(id);
  }
  // The animation timeline follows audio beats even after a slow render.
  // Physics is subdivided so buckles and hems do not integrate giant steps.
  function dance(dt,clock,mode,bpm,beat,reduced,section){
    let yaw=-.135;
    const bps=bpm/60;
    const live=mode==='play'||mode==='demo';
    reaction=Math.max(0,reaction-dt);
    if(reduced){
      pose('Soft Breathing',.47);
    }else if(mode==='win'){
      if(clock<3.1)pose('Bow',1.24);
      else pose('Wave',.82);
    }else if(mode==='lose')pose('Soft Breathing',.88);
    else if(live){
      if(beat<4)pose('Wave',Math.min(1.5,bps),.1);
      else{
        const elapsed=beat-4,index=Math.floor(elapsed/8)%4;
        const code=phrases[section][index];
        const [move,span,offset]=moves[code];
        const phase=((elapsed%8+offset)%span)/span;
        const duration=actions.get(move).getClip().duration;
        const speed=bps*duration/span;
        pose(move,speed,phase);
        // Rejoin the soundtrack on every frame, including the first frame
        // after a suspended tab. Avoid stepping back over an action's seam.
        action.time=(phase*duration+duration-speed*Math.min(dt,.067))%duration;
      }
      yaw=Math.sin(beat*Math.PI/4)*.175;
    }else if(mode==='closet'){
      pose('Soft Breathing',1.1);
      yaw=0;
    }else if(reaction>0){
      pose('Spin',1.52);yaw=-.06;
    }else{
      const c=clock%21;
      if(c<5.5)pose('Wave',.715);
      else if(c<16)pose('Dance',.765);
      else pose('Soft Breathing',1.1);
      yaw+=Math.sin(clock*.83)*.08;
    }
    root.rotation.y+=T.MathUtils.clamp(dt*8,0,1)*(yaw-root.rotation.y);
    if(feeling>0&&(feeling-=dt)<=0)choose('');
    const h=Math.min(dt,.067);
    const steps=Math.max(1,Math.ceil(h*42));
    for(let i=0;i<steps;i++){
      mixer.update(h/steps);
      expressions?.frame(h/steps);
      root.updateMatrixWorld(true);
      dynamics?.advance(h/steps);
    }
    fit?.update();
  }
  function posePicture(id,phase,face){
    mixer.stopAllAction();action=null;
    pose(id,1,phase);mixer.update(0);
    emote(face,0);
    expressions?.capture(0)?.draw(0);
    root.updateMatrixWorld(true);
    dynamics?.fit();
    fit?.update();
  }
  onLoad(.74,'调好话筒');await frame();
  // Prepare the embroideries before they are first needed by a hit reaction.
  for(const e of ['wink','laugh','spark','love','wow','plead'])emote(e);
  emote('');
  pose('Wave',.72);mixer.update(.16);
  expressions?.frame(.52);
  return {root,model,prepare,wear,dance,emote,posePicture,
    get look(){return look;},get extra(){return extra;},
    greet(){reaction=1.94;emote('wink',1.3);}};
}

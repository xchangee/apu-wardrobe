import {unpackGeometry} from './model-codec.mjs';
import {garmentFit} from './wardrobe/pile-pressure.js';
import {demoLook,attachComparison} from './collision-preview.js';
import {mountTilt} from './tilt.js';
import {wardrobeDynamics} from './wardrobe/dynamics.js';
import {mountMotions} from './motions.js';
import {inspectCloth} from './wardrobe/cloth-view.js';
import {cityMap,cityDye} from "./wardrobe/cities.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { gunzipSync } from "three/addons/libs/fflate.module.js";
import { fittingReaction } from './fitting-reaction.js';
import { mountStudio } from './photo-studio.js';
import { prepareSets } from './studio-paper.js';
import { portraitLighting } from './studio-rig.js';
import { currentLook, initWardrobe } from "./wardrobe/wardrobe.js";
import { mountWardrobe } from "./wardrobe/dressing.js";
import { prepareCloth } from "./wardrobe/tailor.js";
import { fittedGLB } from "./outfit-glb.js";
import { initExport } from "./export.js";
import { initIdentity, exportProfile, assertCurrentProfile } from "./identity.js";
import { signatureMark } from "./signature.js";
import { initExpressions } from "./expressions.js";
import { mountExpressionPicker } from "./expressions-ui.js";

const $ = id => document.getElementById(id);
const canvas = document.querySelector("canvas");
const upright = Math.PI / 2 - .009;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function bytes(id) {
  const el = $(id), text = el.textContent;
  el.remove();
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text).buffer;
  const out = new Uint8Array(text.length * .75 - (text.endsWith("==")?2:text.endsWith("=")?1:0));
  let n = 0;
  for (let i=0; i<text.length; i+=65536) {
    const bin = atob(text.slice(i,i+65536));
    for (let j=0; j<bin.length; j++) out[n++] = bin.charCodeAt(j);
  }
  return out.buffer;
}

async function unpackModel(){
  const layout=JSON.parse($("model-layout").textContent);
  const length=Number($("asset").dataset.size);
  const zipped=$("asset").compressed ?? new Uint8Array(bytes("asset"));
  $("asset")?.remove();
  // Stream compressed chunks into one GLB buffer; avoid keeping a second
  // uncompressed copy alive during texture uploads.
  const result=new Uint8Array(length);
  if(typeof DecompressionStream!=="undefined"){
    const source=new Blob([zipped]).stream().pipeThrough(new DecompressionStream("gzip"));
    const reader=source.getReader();
    let offset=0;
    for(;;){
      const {value,done}=await reader.read();
      if(done) break;
      result.set(value,offset);
      offset+=value.length;
    }
    if(offset!==length) throw Error("Compressed GLB is incomplete");
    return unpackGeometry(result,layout).buffer;
  }
  return unpackGeometry(gunzipSync(zipped,{out:result}),layout).buffer;
}

function studio(scene,renderer) {
  const {data,width,height,type} = new HDRLoader().parse(bytes("studio"));
  const hdr = new T.DataTexture(data,width,height,T.RGBAFormat,type);
  hdr.colorSpace = T.LinearSRGBColorSpace;
  hdr.minFilter = hdr.magFilter = T.LinearFilter;
  hdr.flipY = hdr.needsUpdate = true;
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  pmrem.dispose(); hdr.dispose();
  scene.environmentIntensity = 1;
  const sky=new T.HemisphereLight(0xffffff,0xffddbf,.63);
  scene.add(sky);
  const key = new T.DirectionalLight(0xffffff,2.2);
  const rim = new T.DirectionalLight(0xfffcf6,.6);
  const bounce = new T.DirectionalLight(0xffcca1,.76);
  key.position.set(-3,5,4); rim.position.set(4,3,-2);
  // Fabric self-shadowing and the soft contact patches are independent.
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  key.castShadow=true;
  key.shadow.mapSize.set(768,768);
  Object.assign(key.shadow.camera,{left:-1.65,right:1.65,top:1.8,bottom:-1.8,near:4,far:10});
  key.shadow.camera.updateProjectionMatrix();
  Object.assign(key.shadow,{bias:-.00035,normalBias:.009,radius:3.5,intensity:.7});
  bounce.position.set(.5,-4,1.25);
  scene.add(key,rim,bounce);
  return {sky,key,rim,bounce};
}

// A turntable holds one pose for the whole export. Avoid capturing a blink
// from a running idle, but respect a pose the user has explicitly paused.
function holdEyesForCapture(model,playing) {
  const saved=[];
  if(playing) model.traverse(mesh=>{
    const slot=mesh.morphTargetDictionary?.Blink;
    if(slot===undefined) return;
    const weights=mesh.morphTargetInfluences;
    saved.push([weights,slot,weights[slot]]);
    weights[slot]=0;
  });
  return ()=>{for(const [weights,slot,value] of saved) weights[slot]=value};
}

async function init() {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new T.Scene();
  // A long lens keeps the face, shoulders and feet on the same scale.
  const camera = new T.PerspectiveCamera(5,1,.1,300);
  const [raw] = await Promise.all([unpackModel(),prepareCloth(),prepareSets()]);
  const {scene:model,animations} = await new GLTFLoader().parseAsync(raw,"");
  // GLB coordinates are in the bind pose. Reuse the bounds from glTF so
  // framing does not require re-skinning the individual fibres on the CPU.
  model.traverse(obj=>{
    if (!obj.isSkinnedMesh) return;
    const geom=obj.geometry;
    if (!geom.boundingBox) geom.computeBoundingBox();
    if (!geom.boundingSphere) geom.computeBoundingSphere();
    obj.boundingBox=geom.boundingBox.clone();
    obj.boundingSphere=geom.boundingSphere.clone();
    // A turning or airborne bone can move the eyes, boots and ears
    // outside their individual rest bounds, especially in close-ups.
    obj.frustumCulled=false;
  });
  const bbox = new T.Box3().setFromObject(model);
  if (bbox.isEmpty()) throw Error("GLB contains no geometry");
  const size=bbox.getSize(new T.Vector3());
  model.position.sub(bbox.getCenter(new T.Vector3()));
  scene.add(model);
  const lamps=studio(scene,renderer);
  const outfit=mountWardrobe(model);
  const fit=garmentFit(model);
  if(fit)scene.onBeforeRender=fit.update;
  const floorY=model.position.y;
  const dynamics=wardrobeDynamics(model);
  const fitting=fittingReaction(model,scene);
  const portrait=portraitLighting(scene,renderer,model,lamps,fitting.edge);
  let extraHeight=0;

  const clip=T.AnimationClip.findByName(animations,"Soft Breathing");
  const mixer=clip ? new T.AnimationMixer(model) : null;
  const jump=T.AnimationClip.findByName(animations,"Jump");
  const spin=T.AnimationClip.findByName(animations,"Spin");
  function excursion(clip,axis){
    const root=clip?.tracks.find(t=>t.name==="Apu_Ground.position");
    return root?Math.max(...root.values.filter((_,i)=>i%3===axis)):0;
  }
  const jumpHeight=excursion(jump,1);
  // The pivot is under one boot. Allow for the arc and an outstretched prop.
  const spinWidth=(size.x+2*excursion(spin,0))/.92;
  const action=mixer?.clipAction(clip).setLoop(T.LoopRepeat,Infinity).play();
  let playing=false;
  let motions=null,tilt;
  let expressions=null;
  const controls = new OrbitControls(camera,canvas);
  controls.enableDamping = false;
  controls.enablePan = true;
  controls.maxTargetRadius = size.y*.42;
  controls.minPolarAngle = .015;
  controls.maxPolarAngle = Math.PI-.015;
  controls.rotateSpeed = .78;
  controls.zoomSpeed = .86;
  let base=0,transition=null,wakeId=0,previous=null;
  let pending=true,contextLost=false,exporting=false;

  // Keep the original GLB track name for compatibility with existing rigs.
  const prone=T.AnimationClip.findByName(animations,"Cry");

  // Follow the roll onto the belly without changing the user's orbit.
  // The same lens and shadows are used for paused shots and video frames.
  const ground=model.getObjectByName("Apu_Ground");
  const prop=model.getObjectByName("Wardrobe_hand");
  const proneLens=camera.clone(),orbit=new T.Spherical(),pivotPoint=new T.Vector3();
  let contacts;
  function makeContacts(){
    const texture=document.createElement("canvas");
    texture.width=texture.height=128;
    const ctx=texture.getContext("2d"),falloff=ctx.createRadialGradient(64,64,0,64,64,64);
    falloff.addColorStop(0,"#fff");
    falloff.addColorStop(.53,"#ffffff68");
    falloff.addColorStop(1,"#ffffff00");
    ctx.fillStyle=falloff;
    ctx.fillRect(0,0,128,128);
    const map=new T.CanvasTexture(texture),plane=new T.PlaneGeometry(2,2);
    const patches=new T.Group();
    scene.add(patches);
    for(const part of ["Head","Hips","Hand_L","Hand_R"]){
      const bone=model.getObjectByName("Apu_"+part);
      const spot=new T.Mesh(plane,new T.MeshBasicMaterial({
        map,color:0x80452a,transparent:true,depthWrite:false,toneMapped:false
      }));
      spot.rotation.x=-Math.PI/2;
      patches.add(spot);
      spot.updateContact=amount=>{
        bone.getWorldPosition(spot.position);
        const y=spot.position.y-floorY;
        spot.position.y=floorY;
        const hand=part.startsWith("Hand");
        const lift=T.MathUtils.smoothstep(y,.16,.52);
        const radius=hand ? .24+.1*lift : part==="Head" ? .98 : .86;
        spot.scale.set(radius,radius,1);
        spot.material.opacity=amount*(hand ? .34-.29*lift : .18);
      };
    }
    return patches;
  }
  function renderStage(lens,target=controls.target){
    const q=ground?.quaternion;
    const amount=weight(prone)?Math.min(1,2*(q.x*q.x+q.z*q.z)):0;
    if(amount>0){
      if(!portrait.active){
        contacts??=makeContacts();
        for(const spot of contacts.children)spot.updateContact(amount);
      }
      proneLens.copy(lens);
      orbit.setFromVector3(proneLens.position.sub(target));
      orbit.phi=Math.max(.015,orbit.phi-.24*amount);
      pivotPoint.copy(target);
      pivotPoint.y-=.27*amount-(model.position.y-floorY)*.64;
      proneLens.position.setFromSpherical(orbit).add(pivotPoint);
      proneLens.lookAt(pivotPoint);
      lens=proneLens;
    }
    // Free both hands for the downstrokes. Leave the outfit selection intact.
    if(prop)prop.visible=amount<.08;
    if(contacts)contacts.visible=amount>0&&!portrait.active;
    fitting.render(renderer,lens,amount,portrait);
  }

  function schedule(){
    if (!wakeId && !contextLost && !exporting && !document.hidden) wakeId=requestAnimationFrame(frame);
  }
  function wake(){
    pending=true;
    schedule();
  }
  function resetTime(){
    previous=null;
    if(wakeId) cancelAnimationFrame(wakeId);
    wakeId=0;
    wake();
  }
  function setPlaying(on){
    if(!action) return;
    fitting.stop();
    playing=on;
    if(!motions)action.paused=!on;
    motions?.status();
    previous=null;
    wake();
  }
  reduced.addEventListener("change",e=>setPlaying(!e.matches));
  motions=mountMotions(mixer,animations,action,setPlaying,()=>playing);
  setPlaying(!reduced.matches);

  function frame(time){
    wakeId=0;
    if(document.hidden || contextLost) return;
    const elapsed=previous===null ? 0 : Math.max(0,time-previous);
    // Only cap the idle animation. Direct manipulation renders at display rate.
    if(!pending && !transition && elapsed<32){
      if(playing||tilt?.moving) schedule();
      return;
    }
    pending=false;
    // A held pose can still carry moving fabric. Keep the animation mixer
    // paused, then stop requesting frames once the last impulse settles.
    if(playing||tilt?.moving){
      const dt=Math.min(.16,elapsed*.001);
      const steps=Math.max(1,Math.ceil(dt*60));
      for(let i=0;i<steps;i++){
        if(playing){
          if(motions)motions.advance(dt/steps);
          else mixer.update(dt/steps);
        }
        tilt?.step(dt/steps);
        dynamics?.advance(dt/steps);
      }
    }
    if(tightFit||spinZoom<1)frameMotion();
    if(transition){
      const t=transition;
      const f=T.MathUtils.clamp((time-t.start)/440,0,1);
      const a=f*f*(3-2*f);
      controls.target.copy(t.origin).multiplyScalar(1-a);
      camera.position.setFromSphericalCoords(
        T.MathUtils.lerp(t.distance,base,a),T.MathUtils.lerp(t.polar,upright,a),t.angle*(1-a)
      ).add(controls.target);
      controls.update();
      if(f===1) transition=null;
    }
    previous=time;
    expressions?.frame(playing?Math.min(.16,elapsed*.001):0);
    renderStage(camera);
    if(transition || playing || tilt?.moving) schedule();
  }
  function home(){
    controls.target.set(0,0,0);
    camera.position.setFromSphericalCoords(base,upright,0);
    controls.update();
    transition=null;
    wake();
  }
  function reset(){
    if(reduced.matches) return home();
    transition={start:performance.now(),origin:controls.target.clone(),
      angle:controls.getAzimuthalAngle(),polar:controls.getPolarAngle(),distance:controls.getDistance()};
    wake();
  }
  // Frame the entire arc once, blending the extra space with the action.
  // Keeping a fixed camera through takeoff makes the rise visible.
  let tightFit=0,spinZoom=1;
  function weight(clip){
    const active=clip&&mixer?.existingAction(clip);
    return active?.isScheduled()?active.getEffectiveWeight():0;
  }
  function frameMotion(w=camera.view.fullWidth,h=camera.view.fullHeight){
    const rise=tightFit?jumpHeight*weight(jump):0;
    const height=size.y+extraHeight+rise;
    const zoom=(size.y+extraHeight)/height*T.MathUtils.lerp(1,spinZoom,weight(spin));
    const offset=-h*tightFit*(extraHeight+rise)/(2*height);
    if(camera.zoom===zoom&&camera.view?.offsetY===offset&&camera.view.fullWidth===w&&camera.view.fullHeight===h)return;
    camera.zoom=zoom;
    camera.setViewOffset(w,h,0,offset,w,h);
  }
  function resize(){
    if(exporting)return;
    const {clientWidth:w,clientHeight:h}=canvas.parentElement;
    if(!w || !h) return;
    // Subpixel stitches and the open hairs along a curl need more than
    // one sample even when the print is viewed on a 1x desktop monitor.
    const density=document.body.classList.contains('photo-mode')?Math.max(1.6,devicePixelRatio):devicePixelRatio;
    renderer.setPixelRatio(Math.min(density,2,Math.sqrt(4500000/(w*h))));
    renderer.setSize(w,h);
    const layout=getComputedStyle(canvas.parentElement);
    const fit=Number(layout.getPropertyValue("--fit-height"));
    tightFit=fit>.78?fit:0;
    const rise=tightFit?extraHeight:0;
    const fitHeight=fit*size.y/(size.y+rise);
    const prev=base;
    const aperture=2*Math.tan(T.MathUtils.degToRad(camera.fov/2));
    const distanceFor=(height,aspect)=>Math.max(size.y/height,Math.max(size.x,size.z)/(.885*aspect))/aperture+size.z*.16;
    base=distanceFor(fitHeight,w/h);
    spinZoom=Math.min(1,base*aperture*w/h/spinWidth);
    frameMotion(w,h);
    // Opening the side panel must not limit an existing close-up.
    const fullWidth=document.documentElement.clientWidth;
    controls.minDistance=Math.max(size.y*.8,distanceFor(fullWidth<=520 && h<=520 ? .77 : .84,fullWidth/h)*.23);
    controls.maxDistance=base*1.8;
    if(!prev || transition) return home();
    camera.position.sub(controls.target).multiplyScalar(base/prev).add(controls.target);
    controls.update();
    wake();
  }
  canvas.ondblclick=reset;
  controls.addEventListener("start",()=>{transition=null});
  controls.addEventListener("change",wake);
  function zoomBy(factor){
    if(exporting||!base)return;
    transition=null;
    camera.position.sub(controls.target).multiplyScalar(1/factor).add(controls.target);
    controls.update();
    wake();
  }
  addEventListener("keydown",e=>{
    if(exporting||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.target.closest?.("#closet,#closet-open,#motion-tools,#tilt-controls,#export-tools,#identity,#signature-editor,#card-editor,#photo-studio,dialog,input")) return;
    const step={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.14],ArrowDown:[0,.14]}[e.key];
    if(e.key==="Home") reset();
    else if(e.code==="Space"){
      if(!e.repeat) setPlaying(!playing);
    }else if(step){
      transition=null;
      camera.position.setFromSphericalCoords(controls.getDistance(),
        T.MathUtils.clamp(controls.getPolarAngle()+step[1],.015,Math.PI-.015),
        controls.getAzimuthalAngle()+step[0]).add(controls.target);
      controls.update();wake();
    }else if(["+","=","-"].includes(e.key)){
      zoomBy(e.key==="-"?1/1.14:1.14);
    }else return;
    e.preventDefault();
  });
  document.addEventListener("visibilitychange",resetTime);
  canvas.addEventListener("webglcontextlost",()=>{contextLost=true;resetTime()});
  canvas.addEventListener("webglcontextrestored",()=>{contextLost=false;resetTime()});
  new ResizeObserver(resize).observe(canvas.parentElement);
  const set=mountStudio(currentLook,{
    resize,reset,zoomBy,
    lighting(mode,place){
      portrait.light(mode,place);
      renderer.shadowMap.autoUpdate=!!chosen.size||portrait.active;
      wake();
    },
    watchZoom(report){
      const read=()=>{
        const d=controls.getDistance();
        if(base)report(base/d,d>=controls.maxDistance-1e-5,d<=controls.minDistance+1e-5);
      };
      controls.addEventListener("change",read);
      read();
    }
  });
  let pendingDye;
  updateOutfit = () => {
    const body=chosen.get("body");
    const accessory=chosen.get("accessory");
    const dyes=[body,accessory].filter(id=>cityMap.has(id)).map(cityDye);
    if(dyes.some(dye=>!dye.ready)){
      const loading=Promise.all(dyes.map(d=>d.promise));
      pendingDye=loading;
      document.body.dataset.dressing=body||accessory;
      loading.then(()=>{
        if(loading===pendingDye)updateOutfit();
      }).catch(err=>{
        console.error(err);
        if (loading !== pendingDye) return;
        if ($("lamb-progress")) document.body.dataset.transferFailed="true";
        $("closet-status").textContent="衣料载入失败，请重新选择";
        const notice=$("export-notice");
        notice.textContent="衣料载入失败，请检查网络后重新选择。";
        notice.hidden=false;
        setTimeout(()=>{if(notice.textContent.startsWith("衣料"))notice.hidden=true},4500);
      });
      return;
    }
    pendingDye=null;
    delete document.body.dataset.dressing;
    // Capture the current outfit's shadow flags, even if it changed on a set.
    if(portrait.active)portrait.undress();
    const height=outfit(chosen);
    dynamics?.fit();
    tilt?.refit();
    fitting.change(chosen,playing&&!reduced.matches&&weight(clip)>.99);
    set.outfit();
    document.body.dataset.garment=body||"";
    document.body.dataset.accessory=accessory||"";
    renderer.shadowMap.autoUpdate=!!chosen.size||portrait.active;
    if(portrait.active)portrait.dress();
    renderer.shadowMap.needsUpdate=true;
    if(height!==extraHeight){
      extraHeight=height;
      if(Number(getComputedStyle(canvas.parentElement).getPropertyValue("--fit-height"))>.78)resize();
    }
    wake();
  };
  updateOutfit();
  resize();
  renderStage(camera);
  function lockForExport(){
    const surfaces=["closet","closet-open","identity","motion-tools","stage","photo-studio","studio-open"].map($).filter(Boolean);
    const previous=surfaces.map(node=>node.inert);
    exporting=true;
    controls.enabled=false;
    resetTime();
    surfaces.forEach(node=>node.inert=true);
    return ()=>{
      surfaces.forEach((node,i)=>node.inert=previous[i]);
      exporting=false;
      controls.enabled=true;
      resize();
      resetTime();
    };
  }
  initExport(async (video,encode,signal,perform,card)=>{
    while(pendingDye)await pendingDye;
    fitting.stop();
    if(contextLost)throw Error("模型暂时不可用，请稍后重试。");
    signal.throwIfAborted();
    const aspect=card?1:set.ratio;
    const width=card?1536:video?1080:Math.round(2048*aspect);
    const height=card?1536:video?Math.round(1080/aspect):2048;
    let stamp,retained=false;
    const result=document.createElement("canvas");
    result.width=width;result.height=height;
    const ctx=result.getContext("2d",{alpha:false});
    let paper;
    const full=video||card;
    const lens=camera.clone();
    if(full)lens.zoom=1;
    const offsetY=camera.view.offsetY/camera.view.fullHeight;
    lens.setViewOffset(width,height,0,full?0:offsetY*height,width,height);
    // In the studio, use exactly the visible crop. When exporting directly
    // from the wardrobe, keep the user's orbit and zoom relative to fit.
    if(!full&&!set.active){
      const halfFov=Math.tan(T.MathUtils.degToRad(lens.fov/2));
      const framing=Math.max((size.y+extraHeight)/.72,Math.max(size.x,size.z)/(.885*aspect));
      const fitted=framing/(2*halfFov)+size.z*.16;
      lens.position.sub(controls.target).multiplyScalar(fitted/base).add(controls.target);
    }
    const polar=controls.getPolarAngle(),start=controls.getAzimuthalAngle();
    let motion=perform?motions.capture():null;
    if(motion&&dynamics)motion=dynamics.capture(motion);
    const rise=motion?jumpHeight*weight(jump):weight(prone)?0:(ground?.position.y||0);
    const pivot=new T.Vector3(0,(extraHeight+rise)/2,0);
    // For a full turn, frame the entire toy even when starting from a close-up.
    const span=Math.max(size.y+extraHeight+rise+.05,Math.hypot(size.x,size.z));
    // Full-body captures include the reach of a prop and the arc of a spin.
    const reach=motion&&weight(spin)?spinWidth:Math.max(size.x,size.z)*(chosen.has("hand")?1.16:1);
    const room=Math.max(span/.79,reach/(aspect*.86));
    const distance=room/(2*Math.tan(T.MathUtils.degToRad(lens.fov/2)))+size.z*.16;
    const draw=f=>{
      if(contextLost||renderer.getContext().isContextLost())throw Error("模型渲染中断，请重试。");
      if(full){
        lens.position.setFromSphericalCoords(distance,polar,start+(motion?0:f*Math.PI*2)).add(pivot);
        lens.lookAt(pivot);
        motion?.draw(f);
        if(motion)faces?.draw(f);
      }
      renderStage(lens,full?pivot:controls.target);
      ctx.drawImage(paper,0,0);
      ctx.drawImage(canvas,0,0);
      stamp?.(ctx);
    };
    // Reuse the original WebGL context, including its lights, shadows and
    // antialiasing. Turntable export still holds the selected pose.
    const unlock=lockForExport();
    const autoShadows=renderer.shadowMap.autoUpdate;
    const restoreEyes=holdEyesForCapture(model,playing&&!motion);
    const faces=expressions?.capture(motion?.duration);
    try {
      // Hold the shutter pose even if a set was changed a moment ago and
      // its print-resolution plate still needs to finish decoding.
      paper=await set.paper(width,height);
      signal.throwIfAborted();
      const profile=await exportProfile(signal);
      signal.throwIfAborted();
      if(!card)stamp=signatureMark(profile,width,height);
      const frameHeight=Math.min(canvas.parentElement.clientHeight,canvas.parentElement.clientWidth/aspect);
      canvas.style.setProperty("--frame-side",frameHeight+"px");
      canvas.style.setProperty("--frame-width",frameHeight*aspect+"px");
      canvas.classList.add("export-frame");
      renderer.setDrawingBufferSize(width,height,1);
      // Update clothing shadows for each pose in a performance.
      renderer.shadowMap.autoUpdate=!!motion&&autoShadows;
      renderer.shadowMap.needsUpdate=true;
      if(card){
        draw(0);
        assertCurrentProfile(profile);
        retained=true;
        return {picture:result,look:currentLook(),profile,scene:set.sceneName};
      }
      if(video)draw(0);
      const file=await encode(result,draw,motion?.duration);
      assertCurrentProfile(profile);
      return file;
    } finally {
      motion?.restore();
      restoreEyes();
      faces?.restore();
      renderer.shadowMap.needsUpdate=true;
      renderer.shadowMap.autoUpdate=autoShadows;
      canvas.classList.remove("export-frame");
      canvas.style.removeProperty("--frame-side");
      canvas.style.removeProperty("--frame-width");
      if(!retained)result.width=result.height=0;
      if(paper)paper.width=paper.height=0;
      unlock();
      if(!contextLost)renderStage(camera);
    }
  },motions?async(signal,progress)=>{
    while(pendingDye)await pendingDye;
    signal.throwIfAborted();
    if(document.body.dataset.dressing)throw Error("请等待穿搭完成。");
    fitting.stop();
    const unlock=lockForExport();
    try{
      return await fittedGLB(model,raw,signal,progress);
    }finally{
      unlock();
    }
  }:null);
  expressions=initExpressions(model,wake,{
    Mesh:T.Mesh, MeshStandardMaterial:T.MeshStandardMaterial,
    BufferGeometry:T.BufferGeometry, Float32BufferAttribute:T.Float32BufferAttribute
  },mountExpressionPicker,{renderer,scene,camera,isPlaying:()=>playing});
  attachComparison(dynamics,wake,reduced.matches,camera,controls,resize);
  if(dynamics)tilt=mountTilt(dynamics,wake,controls,reduced);
  const params=new URLSearchParams(location.search);
  if(params.get('studio')==='1')set.open(params.get('scene'));
  $("cover").remove();
  document.body.dataset.ready="true";
}
let chosen,updateOutfit;
if(new URLSearchParams(location.search).get('cloth')==='1'){
  inspectCloth(canvas,studio).catch(e=>{
    console.error(e);
    document.body.dataset.unavailable='true';
    const status=$('cloth-progress');
    if(status){status.hidden=false;status.textContent='暂时无法显示 3D，请检查浏览器图形加速或刷新重试。'}
  });
}else{
initWardrobe(selection=>{
  chosen=selection;
  updateOutfit?.();
},demoLook()?.items||[]);
initIdentity();
init().catch(err=>{
  console.error(err);
  document.body.dataset.unavailable="true";
  canvas.hidden=true;
  $("cover").alt="卷毛小羊阿噗正面图。当前浏览器未能显示 3D 模型。";
});
}

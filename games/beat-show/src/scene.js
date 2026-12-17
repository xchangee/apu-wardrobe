import * as T from 'three';
import {performer,frame,loadCostumes} from './performer.js';
import {buildSet} from './studio.js';
import {looks,FINALE} from './collection.mjs';

export async function stage(canvas,area,song,start,sizes,progress){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.08,50);
  const kit=loadCostumes(sizes,start,progress);
  const band=buildSet(scene,song);
  const actor=await performer(scene,renderer,kit,progress);
  const aim=new T.Vector3();
  let w,h,r,dpr,ratio,freeze=false,mode='home',elapsed=0,t=0,bpm=song.bpm,beat=0,last=-9;
  let quality=1.6,lag=0,energy=0,current=song;
  let reduced=false;
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(w<=0||h<=0)return;
    r=area.getBoundingClientRect();
    dpr=Math.max(.67,Math.min(quality,devicePixelRatio,Math.sqrt(2420000/(w*h))));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w,h,false);
    ratio=r.width/r.height;
    camera.aspect=w/h;
    last=-9;
  }
  function compose(){
    if(!r?.height)return;
    const compact=w/h<1.04,aw=ratio;
    const extra=Math.max(0,actor.extra);
    const height=Math.max((compact?3.86:4.03)+extra*1.02,(compact?3.51:3.68)/aw);
    const y=1.11+extra*.49;
    const orbit=reduced?0:.061*Math.sin(t*.427);
    aim.set(0,y,0);
    camera.position.set(orbit,2.47+y*.18,7.67);
    camera.lookAt(aim);
    camera.fov=2*Math.atan(height*h/r.height/(2*camera.position.distanceTo(aim)))*180/Math.PI;
    const cx=r.left+r.width*.5,cy=r.top+r.height*.491;
    camera.setViewOffset(w,h,w*.5-cx,h*.5-cy,w,h);
    camera.updateProjectionMatrix();
  }
  function update(dt,at=0,force=false){
    if(freeze&&!force)return;
    if(!r||w!==canvas.clientWidth||h!==canvas.clientHeight)resize();
    const play=mode==='play'||mode==='demo';
    // A busy compile may finish after the next animation-frame timestamp.
    const step=Math.max(0,Math.min(dt,.1));
    t+=step;elapsed+=step;
    beat=play?Math.max(0,at)*bpm/60:(beat+step*bpm/60);
    energy=Math.max(0,energy-step*2.4);
    if(!force){
      if(!play&&t-last<(reduced?.095:.024))return;
      if(play&&t-last<(reduced?.063:.012))return;
    }
    const delta=Math.max(0,Math.min(t-last,.071));
    last=t;
    const part=current.i===FINALE&&mode==='play'?Math.min(6,Math.max(0,Math.floor((beat-4)/32))):current.i;
    band.highlight(part);
    actor.dance(delta,elapsed,mode,bpm,beat,reduced,part);
    band.update(delta,t,beat,energy,reduced);
    compose();
    renderer.render(scene,camera);
    if(!reduced&&play&&!force){
      lag=dt>.034?lag+1:Math.max(0,lag-.27);
      if(lag>12&&quality>.88){
        quality=Math.max(.84,quality*.76);lag=0;resize();
      }
    }
  }
  resize();
  await actor.prepare(start);
  progress(.81,'换上演出服');await frame();actor.wear(start);
  progress(.92,'舞台亮灯');await frame();
  compose();
  await renderer.compileAsync(scene,camera);
  update(.016,0,true);progress(1,'准备就绪');
  const observer=new ResizeObserver(resize);observer.observe(area);
  window.addEventListener('resize',resize);
  async function preload(indices,first,loaded){
    const all=[...new Set(indices)].filter(id=>id!==first);
    all.push(first);
    for(const [i,id] of all.entries()){
      await actor.prepare(id);await frame();actor.wear(id);
      actor.root.rotation.y=0;
      update(0,0,true);
      loaded?.((i+1)/all.length,looks[id].name);
      await frame();
    }
  }
  return {
    resize,preload,update,actor,renderer,camera,scene,band,
    get look(){return actor.look;},
    set reduced(v){reduced=v;},
    set frozen(v){freeze=v;},
    changeMode(next){
      mode=next;elapsed=0;lag=0;last=-9;
      if(next==='win'){
        actor.emote('laugh',1.96);
        if(!reduced)band.cheer(2.1);
      }else if(next==='lose')actor.emote('plead',1.3);
      else if(next==='home')actor.emote('');
      resize();
    },
    theme(next){
      if(current.id!==next.id){band.rebrand(next);current=next;}
      bpm=next.bpm;
    },
    turn(angle){actor.model.rotation.y=angle;last=-9;},
    async tryOn(id,stillSelected=()=>true){
      await actor.prepare(id);
      if(!stillSelected())return;
      actor.wear(id);last=-9;
    },
    flash(id){
      actor.wear(id);actor.emote('spark',1.17);energy=1;
      if(!reduced)band.cheer(1.42);
      last=-9;
    },
    hit(combo){
      energy=.86;
      if(combo>0&&combo%20===0){
        actor.emote(combo%40?'wink':'love',1.12);
        if(!reduced)band.cheer(.54);
      }
    },
    greet(){actor.greet();if(!reduced)band.cheer(.67);},
  };
}

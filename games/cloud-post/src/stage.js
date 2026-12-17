import * as T from 'three';
import {lens} from './lens.js';
import {unroll} from './cloth-light.js';
import {driftField} from './weather.js';
import {mailTrail} from './ribbon.js';
import {arrival} from './carrier.js';
import {biomes,cap,ghostAt,random} from './journey.mjs';
import {gradient,lobby,route,dissolve} from './world.js';
import {contact,halo,air} from './craft.js';
import {lightStudio,makeActor} from './actor.js';
const V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI}=Math;
const lerp=T.MathUtils.lerp;
function motes(scene){
  const spots=[],R=random(624);
  const mat=new T.SpriteMaterial({map:halo,color:'#fff8a1',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const plane=new T.OctahedronGeometry(1);
  const gold=new T.MeshBasicMaterial({color:'#fff6b4',toneMapped:false});
  for(let i=0;i<64;i++){
    const m=new T.Mesh(plane,gold),glow=new T.Sprite(mat);glow.scale.set(6,3,6);
    m.add(glow);
    scene.add(m);
    spots.push({m,x:(R()-.5)*16,y:R()*5,z:R()*-9+3,r:.009+R()*.032});
  }
  const sparks=[];
  function burst(p,c='#ffdb4a',n=9,v=.8){
    for(let i=0;i<n;i++){
      const m=sparks.find(s=>!s.life)||add();
      m.mesh.material.color.set(c);
      m.life=.36+R()*.51;m.mesh.visible=true;
      m.mesh.position.set(p.x,(p.y||0)+.43,p.z);
      const u=R()*PI*2;
      m.vel.set(cos(u)*v*(1+R()),2.1+R()*2.6,sin(u)*v*(1+R()));
      m.start=.06+R()*.058;
    }
  }
  function add(){
    const mesh=new T.Mesh(plane,gold.clone());
    scene.add(mesh);
    const s={mesh,vel:V()};
    sparks.push(s);return s;
  }
  return {burst,update(t,dt,h){
    for(const {m,x,y,z,r} of spots){
      const size=r*(.65+.48*sin(t*2.2+z*6));
      m.scale.set(size,size*1.65,size);
      m.visible=!!h.yaw||z<-.93||Math.abs(x)>1.8;
      m.position.set(x+sin(t*.46+z)*.61+h.x,y+.27*cos(t*.81+x)+.31,z+h.z);
    }
    for(const s of sparks){
      if(!s.life)continue;
      s.life=Math.max(0,s.life-dt);
      s.mesh.visible=!!s.life;
      s.mesh.position.addScaledVector(s.vel,dt);
      s.vel.y-=10*dt;
      s.mesh.rotation.x+=dt*8;
      s.mesh.rotation.z+=dt*6;
      const r=s.start*Math.min(1,s.life*3);
      s.mesh.scale.set(r,r*1.6,r);
    }
  }};
}
function paperPlane(){
  // Folded delta wing with a raised centre crease, nose toward local +Z.
  const g=new T.BufferGeometry();
  const nose=[0,.05,.68],tail=[0,-.16,-.44],left=[-.1,.12,-.37],right=[.1,.12,-.37];
  g.setAttribute('position',new T.Float32BufferAttribute([
    ...nose,...left,-.56,.14,-.49, ...nose,.56,.14,-.49,...right,
    ...nose,...tail,...left, ...nose,...right,...tail
  ],3));
  g.computeVertexNormals();
  const mat=new T.MeshPhongMaterial({color:0x2fd1ff,emissive:0x1277af,side:T.DoubleSide,transparent:true,opacity:.78,depthWrite:false});
  const m=new T.Mesh(g,mat);
  const light=new T.Sprite(new T.SpriteMaterial({map:halo,color:0x32cbff,transparent:true,opacity:.42,depthWrite:false}));
  light.scale.set(1.8,1.8,1.8);m.add(light);m.visible=false;
  return m;
}
export async function stage(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=1;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const optic=lens(renderer);
  let fine=true,speedGlow=0;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.08,170);
  const hemi=new T.HemisphereLight('#fff9eb','#ffd2b0',1.87);
  const key=new T.DirectionalLight('#fff8e1',2.14);
  key.position.set(-5,9,4);key.castShadow=true;
  const shadow=key.shadow;
  shadow.mapSize.set(1536,1536);
  Object.assign(shadow,{bias:-.00039,normalBias:.019,intensity:.69,radius:3});
  Object.assign(shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:32});
  shadow.camera.updateProjectionMatrix();
  const rim=new T.DirectionalLight('#fff5cc',.81);rim.position.set(4,5,-6);
  scene.add(hemi,key,key.target,rim);
  const [actor]=await Promise.all([makeActor(),lightStudio(scene,renderer),unroll()]);
  const feet=contact(1.056,.642);
  const heel=contact(.772,.38,.59);
  const root=actor.group;
  scene.add(root,feet,heel);
  const fall=driftField(scene),ribbon=mailTrail(scene);
  const send=arrival();scene.add(send.group);
  let short=false,arrivalAt=-20,vantage,pan,prizeAt,startedCheer=false;
  const fx=motes(scene),plane=paperPlane();scene.add(plane);
  let season=0,uniform=0,guide=true,albumFocus=0,expanded=false,shelf=0;
  let home,map,run,clock=0,compact,mode='home',yaw=0,focus=0,danceUntil=0;
  let orbit=0,tilt=0,zoom=1,parallax={x:0,y:0};
  const camAim=V(),goal=V(),camPos=V(),view=V(),sun=V(-5,9,4);
  const origin={x:0,z:0,y:0};
  let quality=Math.min(1.8,devicePixelRatio),lag=0;
  function resize(){
    const w=innerWidth,h=innerHeight;
    camera.aspect=w/h;
    renderer.setPixelRatio(Math.min(quality,Math.sqrt(3500000/(w*h))));
    renderer.setSize(w,h,false);
    if((camera.aspect<1.02)!==compact){
      compact=camera.aspect<1.02;
      if(home)dissolve(home.group);
      home=lobby(compact,season,uniform);scene.add(home.group);home.group.visible=!map;
    }
    camera.updateProjectionMatrix();
  }
  function personalSky(){
    const b=biomes[season];
    gradient(scene,b);scene.fog=new T.Fog(season===0?'#d5f6ff':b.fog,8.6,38);
    key.color.set(['#fff8e1','#fffbe5','#ffedcf','#e2deff'][season]);
    rim.color.set(season===3?'#f5fcff':season===2?'#ffd492':'#fff5cc');
  }
  function personalize(style,friend,follow){
    guide=follow;
    if(season===style&&friend===uniform)return;
    season=style;uniform=friend;
    if(home)dissolve(home.group);
    home=lobby(compact,season,uniform);scene.add(home.group);home.group.visible=!map;
    if(!map)personalSky();
  }
  function setup(which,journey){
    const old=mode;mode=which;send.group.visible=false;
    if(which==='play'&&run!==journey){
      if(map)dissolve(map.group);
      orbit=0;run=journey;
      map=route(run.world,uniform,guide);scene.add(map.group);home.group.visible=false;
      const b=biomes[run.world.level.region];
      scene.fog=new T.Fog(b.fog,13,47);gradient(scene,b);
      root.scale.setScalar(.598);
      camAim.set(0,0,1);yaw=PI;
      rim.color.set('#fff5cc');
      key.color.set(b===biomes[3]?'#e5dfff':'#fff5d9');
    }else if(which==='home'||which==='wardrobe'||which==='garden'||which==='courier'){
      if(map){dissolve(map.group);map=run=null;}
      home.group.visible=true;
      if(old==='play'||old==='result'||!scene.background)personalSky();
      if(which!=='courier'&&which!=='garden')albumFocus=0;
      root.scale.setScalar(1);
      orbit=0;yaw=0;zoom=1;tilt=0;expanded=false;shelf=0;
    }
    if(mode==='result'){
      orbit=0;
      const p=run.result.win?run.world.end:run.checkpoint;
      run.podium={x:p.x-1.23,y:0,z:p.z+1.56};
      camAim.set(run.podium.x,.25,run.podium.z);
      yaw=-.4;
      arrivalAt=clock;
      startedCheer=false;
      if(run.result.win&&!short){
        vantage=camPos.clone();pan=view.clone();
        prizeAt={x:run.hero.x,y:run.hero.y,z:run.hero.z};
      }else{vantage=pan=prizeAt=null;}
    }
    plane.visible=false;
    camera.clearViewOffset();
  }
  resize();setup('home');
  const drift=(n,t,dt)=>lerp(n,t,1-Math.exp(-dt*12));
  function render(dt,paused=false){
    if(!paused)clock+=dt;
    const t=clock,asp=camera.aspect;
    let h=run?.podium||run?.hero||origin;
    const landing=mode==='result'&&!!vantage;
    const elapsed=clock-arrivalAt;
    if(landing){
      const blend=T.MathUtils.smootherstep(elapsed,0,.62);
      h={x:lerp(prizeAt.x,h.x,blend),z:lerp(prizeAt.z,h.z,blend),y:lerp(prizeAt.y,0,blend)};
      send.animate(elapsed,h,run.world.end);
      if(elapsed>=1.04&&!startedCheer){
        fx.burst({x:run.world.end.x-.143,y:1.31,z:run.world.end.z+.651},'#ffef85',28,2.24);
        startedCheer=true;
      }
    }
    const walking=mode==='play';
    const speed=walking?Math.hypot(h.vx,h.vz):0;
    if(map){
      map.update(run.elapsed,h,walking,t,landing?cap((elapsed-1.03)/.78,0,1):0,paused?0:dt,orbit,short);
      const ghost=walking&&run.started&&ghostAt(run.ghost,run.elapsed);
      plane.visible=!!ghost;
      if(ghost){
        const next=ghostAt(run.ghost,run.elapsed+.08)||ghost;
        plane.position.set(ghost.x,ghost.y+1.89+.09*sin(5*t),ghost.z);
        plane.rotation.y=Math.atan2(next.x-ghost.x,next.z-ghost.z);
        plane.rotation.z=.13*sin(3*t);
      }
      const s=.598;
      root.position.set(h.x,h.y,h.z);
      const won=run.result?.win;
      if(mode==='result'){
        yaw=drift(yaw,Math.round(yaw/(PI*2))*PI,dt*.6);
        actor.pose(landing&&elapsed<1.02?'Wave':won?'Dance':'Bow');
      }else{
        yaw=h.yaw;
        if(!h.grounded){
          actor.pose('Jump',1.79);
        }else if(speed>.32)actor.pose('March',cap(speed*.29,1,2.65));
        else actor.pose('Soft Breathing');
      }
      root.rotation.y=yaw;
      root.rotation.z=drift(root.rotation.z,walking&&run.boost?-.18:0,dt);
      root.scale.setScalar(s);
      root.visible=!walking||!run.invincible||run.invincible<.45||sin(t*32)>-.34;
      if(!paused&&walking&&speed>2&&h.grounded&&Math.floor(t*11)!==Math.floor((t-dt)*11))fx.burst({x:h.x,y:-.35,z:h.z},run.boost?'#62fff5':'#fff3cc',run.boost?5:1,.32);
      const q=1-Math.exp(-dt*8.5);
      const smallResult=innerWidth<=930||asp<=1;
      const topResult=smallResult&&!(innerHeight<=600&&asp>1);
      const high=mode==='result'?1.08:asp<.86?8.1:5.81;
      const back=mode==='result'?(topResult?8.75:5.09)+actor.extra:asp<.86?10.3:8.5;
      const delta=asp<.86?1.76:2.23;
      const forward=mode==='result'?0:delta;
      goal.set(h.x,.25+Math.max(h.y*.28,0),h.z);
      if(camAim.distanceTo(goal)>9)camAim.copy(goal);else if(!paused)camAim.lerp(goal,q);
      const c=cos(orbit),n=sin(orbit);
      const targetFov=mode==='result'?32:(asp<.86?48:46)+(run.boost&&!short?4:0);
      camera.fov=drift(camera.fov,targetFov,dt);
      camPos.copy(camAim).add(view.set(n*back,high,c*back));
      view.copy(camAim).add(V(-n*forward,.34,-c*forward));
      if(mode==='result'){
        view.y=.71+actor.extra*.29;
        const frame=landing?T.MathUtils.smootherstep(elapsed,1.05,1.76):1;
        if(landing&&frame<1){
          const close=T.MathUtils.smootherstep(elapsed,0,.52);
          const portrait=asp<.83;
          const end=run.world.end;
          const slot=V(end.x-.52,1.74,end.z+.66);
          const shoot=V(end.x-.076,2.37,end.z+(portrait?10.7:8.54));
          camPos.lerpVectors(vantage,shoot,close).lerp(V(run.podium.x,1.33,run.podium.z+back),frame);
          view.lerpVectors(pan,slot,close).lerp(V(run.podium.x,.71+actor.extra*.29,run.podium.z),frame);
        }
        camera.setViewOffset(innerWidth,innerHeight,topResult?0:innerWidth*.214*frame,topResult?innerHeight*.292*frame:0,innerWidth,innerHeight);
      }
    }else{
      home.update(short?.766:t);
      root.visible=true;root.position.set(0,0,0);
      root.rotation.z=0;
      const closet=mode==='wardrobe',portrait=asp<.94;
      const dressing=mode==='garden'||mode==='courier';
      albumFocus=short?Number(mode==='courier'):drift(albumFocus,Number(mode==='courier'),dt*.8);
      if(!closet)yaw=drift(yaw,short?-.094:-.094+parallax.x*.1+sin(t*.67)*.069,dt*.27);
      root.rotation.y=yaw;
      if(t<danceUntil)actor.pose('Dance',1.21);
      else if(!closet&&t%16>10&&t%16<14)actor.pose('Wave');
      else actor.pose('Soft Breathing');
      const xf=closet&&!portrait?-.205:0;
      focus=drift(focus,xf,dt);
      camera.fov=35;
      const w=portrait?Math.max(10.45,4.97/asp):8.49;
      const distance=closet?(portrait?Math.max(10.9,4.16/asp):6.44):w;
      const wantShelf=Number(closet&&portrait&&expanded);
      shelf=short?wantShelf:drift(shelf,wantShelf,dt);
      const length=(distance+actor.extra*1.36)/zoom;
      // A wider lens makes room for the shelf while keeping the sheep in
      // front of the fog plane, including when wearing a tall headdress.
      camera.fov=35+shelf*20.4;
      const eye=1.27+actor.extra*.45;
      camPos.set(parallax.x*.146,eye+1.09+parallax.y*.076,length);
      view.set(0,eye+tilt,0);
      if(dressing){
        root.position.x=-albumFocus*1.96;
        const x=compact?1.48:2.12,y=compact?1.69:2.02,z=compact?-2:-1.04;
        const offsetLength=(portrait?Math.max(11.2,5.6/asp):8.9)+actor.extra;
        camPos.set(lerp(0,x-.821,albumFocus),lerp(2.66,y+.57,albumFocus),lerp(offsetLength,z+(portrait?3.645:3.348),albumFocus));
        view.set(x*albumFocus,lerp(1.32,y+.075,albumFocus),z*albumFocus);
      }
      const offset=closet&&portrait?-.201-shelf*.113:dressing?(portrait?-.128:-.11):0;
      camera.setViewOffset(innerWidth,innerHeight,-focus*innerWidth,-offset*innerHeight,innerWidth,innerHeight);
    }
    camera.position.copy(camPos);camera.lookAt(view);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    feet.position.set(root.position.x+.066,.043,h.z+.01);heel.position.set(root.position.x,.049,h.z+.04);
    for(const [obj,k] of [[feet,.52],[heel,.59]]){
      obj.material.opacity=h.y<-.02?0:k/(1+2*h.y);
      const s=map?.638:1;
      obj.scale.set(s*(obj===feet?1.08:.716),1,s*(obj===feet?.627:.379));
    }
    key.target.position.set(h.x,0,h.z);key.position.copy(key.target.position).add(sun);
    fx.update(t,paused?0:dt,h);
    ribbon(walking?run:null,paused?0:dt,orbit,short);
    const region=run?.world.level.region??season;
    fall(t,h,region,walking,short);
    if(!paused)actor.update(dt);
    air(scene.background,canvas.height,canvas.width);
    speedGlow=drift(speedGlow,!short&&walking&&run.boost?1:0,dt);
    if(fine)optic.draw(scene,camera,canvas.width,canvas.height,mode==='courier'?camPos.distanceTo(view):camPos.distanceTo(root.position.clone().add(V(0,map?.71:1.37,0))),mode,region,speedGlow);
    else renderer.render(scene,camera);
    if(dt>.039&&dt<.12&&walking)lag+=dt;
    else lag=Math.max(0,lag-dt*.21);
    if(lag>2&&quality>.85){quality=Math.max(.85,quality-.25);lag=0;resize();}
  }
  function project(p,y){
    const q=V(p.x,y??p.y??0,p.z).project(camera);
    return {x:(q.x*.5+.5)*innerWidth,y:(.5-q.y*.5)*innerHeight,behind:q.z>1};
  }
  return {render,setup,actor,resize,project,fx,personalize,
    get renderer(){return renderer;},
    get studio(){return {renderer,actor,optic,scene,resize,fine};},
    fine(on){fine=!!on;if(!fine)optic.release();},
    reduce(on){short=!!on;},
    skipArrival(){vantage=null;send.group.visible=false;},
    set parallax(p){parallax=p;},
    spin(d){yaw+=d;},
    turn(d){orbit+=d;},
    get angle(){return orbit;},
    expand(on){expanded=on;},
    detail(on){zoom=on?1.42:1;tilt=on?-.254:0;},
    dance(){danceUntil=clock+2.6;fx.burst({x:0,y:1,z:0},'#ffd039',22,1.13);}
  };
}

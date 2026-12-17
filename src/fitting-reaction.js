import * as T from 'three';

const {smoothstep}=T.MathUtils;
const {sin,PI}=Math;
const pulse=(t,start,peak,hold,end)=>smoothstep(t,start,peak)*(1-smoothstep(t,hold,end));

// The floor belongs to the scene, not to the rig. Both feet project onto
// the same plane even as the weight shifts, a boot leaves it or the toy spins.
function footShadows(scene,model,bones){
  const feet=[bones.Foot_L,bones.Foot_R];
  if(!feet.every(Boolean))return ()=>{};
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const pen=canvas.getContext('2d');
  const ink=pen.createRadialGradient(64,64,0,64,64,64);
  for(const [r,a] of [[0,1],[.22,.92],[.46,.56],[.66,.21],[.86,.04],[1,0]])
    ink.addColorStop(r,'rgba(255,255,255,'+a+')');
  pen.fillStyle=ink;
  pen.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(canvas);
  const plane=new T.PlaneGeometry(2,2).rotateX(-PI/2);
  const group=new T.Group();
  group.name='Soft foot contact';
  scene.add(group);
  function patch(){
    const spot=new T.Mesh(plane,new T.MeshBasicMaterial({
      map,color:0x713e26,transparent:true,depthWrite:false,toneMapped:false
    }));
    group.add(spot);
    return spot;
  }
  const halo=patch(),pads=feet.map(patch);
  const forward=new T.Vector3();
  return (lens,prone,portrait)=>{
    const floor=model.position.y-.002;
    const gain=portrait?0:(1-smoothstep(prone,0,.83))*smoothstep(lens.position.y-floor,0,.27);
    group.visible=gain>0;
    if(!group.visible)return;
    // Local ankle to sole distance in the original Apu rig is .19.
    let air=0;
    for(let i=0;i<feet.length;i++){
      const pad=pads[i],foot=feet[i];
      foot.localToWorld(pad.position.set(0,-.19,.01));
      const lift=smoothstep(pad.position.y-floor,.004,.28);
      air+=lift*.5;
      pad.position.y=floor;
      forward.set(0,0,1).transformDirection(foot.matrixWorld);
      pad.rotation.y=Math.atan2(forward.x,forward.z);
      pad.scale.set(.48+.17*lift,1,.66+.14*lift);
      pad.material.opacity=gain*.31*(1-.94*lift);
    }
    halo.position.lerpVectors(pads[0].position,pads[1].position,.5);
    halo.scale.set(1.06+.19*air,1,1.12+.24*air);
    halo.material.opacity=gain*(.105-.061*air);
  };
}

// Lift the corners of the original embroidery, including its loose thread
// and both dimples. A selected expression hides these meshes and always wins.
function smile(model){
  const parts=[];
  model.traverse(obj=>{
    if(!obj.isMesh)return;
    const name=obj.userData.name||obj.parent.userData.name||obj.name;
    if(!/^(Little embroidered smile|Dimple |Satin and lock stitches )/.test(name))return;
    const geo=obj.geometry,rest=geo.attributes.position,raised=rest.clone();
    parts.push({obj,geo,rest,raised});
  });
  return amount=>{
    for(const {obj,geo,rest,raised} of parts){
      if(!amount||!obj.visible){
        if(geo.attributes.position===raised)geo.setAttribute('position',rest);
        continue;
      }
      for(let i=0;i<rest.count;i++){
        const x=rest.getX(i),y=rest.getY(i),z=rest.getZ(i);
        const dx=(x-.025)*amount*.14,dy=amount*(.01*smoothstep(Math.abs(x-.025),.012,.066)-.002);
        // Track the curved milk-fleece face as the stitches move.
        raised.setXYZ(i,x+dx,y+dy,z-.646*(x-.022)*dx-1.416*(y-1.338)*dy);
      }
      raised.needsUpdate=true;
      geo.setAttribute('position',raised);
    }
  };
}

// These short, non-looping gestures sit on top of Soft Breathing. The mixer,
// existing expression clock, GLB export and cloth simulation retain their
// own pose. The boot is articulated at the hip, knee, ankle and toes.
export function fittingReaction(model,scene){
  const bones={};
  model.traverse(node=>{
    if(node.isBone&&node.name.startsWith('Apu_'))bones[node.name.slice(4)]=node;
  });
  const shade=footShadows(scene,model,bones);
  const grin=smile(model);
  const edge=new T.DirectionalLight(0xdceaff,.47);
  edge.position.set(-2.8,1.7,-4);
  scene.add(edge);
  const rotations=new Map(),touched=[],euler=new T.Euler(),turn=new T.Quaternion();
  function tilt(key,x,y=0,z=0){
    const joint=bones[key];
    if(!joint)return;
    let saved=rotations.get(joint);
    if(!saved)rotations.set(joint,saved=new T.Quaternion());
    saved.copy(joint.quaternion);
    touched.push(joint);
    joint.quaternion.multiply(turn.setFromEuler(euler.set(x,y,z)));
  }
  function react(key,t){
    if(key==='head'){
      const sway=u=>pulse(u,0,.22,.66,1.02)*sin(2*PI*u/.73);
      const side=sway(t),lag=sway(t-.076)-side;
      tilt('Head',.025*side*side,.13*side,.071*side);
      tilt('Sprout',0,0,.11*lag);
      for(const s of ['L','R'])tilt('Ear_'+s,0,0,.11*lag);
    }else if(key==='feet'){
      const balance=pulse(t,0,.24,.72,1.08);
      const lift=pulse(t,.13,.42,.56,.88);
      // Opposite leg stays planted. Negative pitch raises the toe.
      tilt('Spine',0,0,-.048*balance);
      tilt('Hip_L',-.82*lift,0,-.085*lift);
      tilt('Knee_L',1.08*lift);
      tilt('Foot_L',-.38*lift,-.13*lift,.085*lift);
      tilt('Toe_L',.03*lift);
      tilt('Head',.067*balance,-.044*lift,.053*balance);
    }else{
      const down=pulse(t,0,.37,.53,.92),up=pulse(t,.65,.94,.99,1.31);
      tilt('Spine',.073*down);
      tilt('Head',.098*down-.052*up,0,.034*up);
      tilt('Sprout',.055*(pulse(t,.08,.45,.61,1)-down)-.018*up);
      grin(pulse(t,.58,.94,1.13,1.46));
    }
  }
  const slots=['body','head','feet'];
  let previous,active='',start=0;
  function stop(){active='';}
  return {
    stop,edge,
    change(selected,allowed){
      const changed=previous&&slots.find(k=>selected.has(k)&&selected.get(k)!==previous.get(k));
      previous=new Map(selected);
      if(!allowed||(!changed&&active&&!selected.has(active))){stop();return;}
      if(!changed)return;
      active=changed;
      start=performance.now();
    },
    render(renderer,lens,prone=0,portrait){
      const t=(performance.now()-start)/1000;
      if(t>=1.46)stop();
      try{
        if(active)react(active,t);
        shade(lens,prone,portrait?.active);
        if(portrait?.active)portrait.frame(lens,prone);
        renderer.render(scene,lens);
      }finally{
        for(const joint of touched)joint.quaternion.copy(rotations.get(joint));
        touched.length=0;
        if(active==='body')grin(0);
      }
    }
  };
}

import * as T from 'three';

const {smoothstep}=T.MathUtils;
const V=()=>new T.Vector3();

// The lens is almost horizontal. A perfectly flat receiver would collapse
// into a line. Match the angle of the photographed floor at eye level, then
// gradually use the real foreshortening as the camera rises above the toy.
export function studioFloor(scene,model){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d'),falloff=ctx.createRadialGradient(96,96,0,96,96,96);
  for(let i=0;i<=32;i++){
    const x=i/32;
    falloff.addColorStop(x,'rgba(255,255,255,'+Math.max(0,Math.exp(-5.7*x*x)-.0034)+')');
  }
  ctx.fillStyle=falloff;ctx.fillRect(0,0,192,192);
  const map=new T.CanvasTexture(canvas);
  const plane=new T.PlaneGeometry(2,2);
  const group=new T.Group();
  group.name='Studio floor';
  scene.add(group);
  function patch(){
    const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({
      map,transparent:true,depthWrite:false,toneMapped:false
    }));
    mesh.renderOrder=-4;
    group.add(mesh);
    return mesh;
  }
  const bone=name=>model.getObjectByName('Apu_'+name);
  const pads=['Foot_L','Foot_R'].map(name=>({
    joint:bone(name),anchor:V(),occlusion:patch(),soft:patch()
  }));
  const rest=['Head','Hips','Hand_L','Hand_R'].map(name=>({
    joint:bone(name),pad:patch(),radius:name.startsWith('Hand')?.37:name==='Head'?1.16:.91
  }));
  const shadow=patch(),cast=patch(),pool=patch(),centre=V(),point=V(),yAxis=V(),back=V(),up=new T.Vector3(0,1,0);
  let density,throwX;
  function configure(set,warm,cool){
    const ink=new T.Color(set.ink);
    if(cool)ink.lerp(new T.Color(0x20203c),.58);
    if(warm)ink.lerp(new T.Color(0x4c190b),.29);
    for(const part of group.children)part.material.color.copy(ink);
    density=set.density*(warm?1.11:1);
    throwX=set.throw*(warm?1.29:cool?.83:1);
  }
  function frame(lens,prone,eye,right){
    const floor=model.position.y-.002;
    const gain=density*smoothstep(lens.position.y-floor,.04,.52);
    group.visible=gain>0;
    if(!group.visible)return;
    const angle=Math.max(0,eye.y);
    const slope=Math.hypot(.165,angle*.986);
    yAxis.set(0,1,0).applyQuaternion(lens.quaternion);
    back.crossVectors(right,up);
    function place(mesh,p,x,y,rx,ry,alpha){
      mesh.visible=alpha>.001;
      if(!mesh.visible)return;
      mesh.position.copy(p).addScaledVector(right,x).addScaledVector(yAxis,y);
      // Moving the entire card along its sight line keeps the pad behind
      // the sloping toe of the boot, even at maximum zoom.
      const k=1+1.75/lens.position.distanceTo(mesh.position);
      mesh.position.sub(lens.position).multiplyScalar(k).add(lens.position);
      mesh.quaternion.copy(lens.quaternion);
      mesh.scale.set(rx*k,ry*k*slope,1);
      mesh.material.opacity=Math.min(.92,gain*alpha);
    }
    const upright=1-smoothstep(prone,0,.81);
    let air=0;
    for(const {joint,anchor,occlusion,soft} of pads){
      if(!joint)continue;
      joint.localToWorld(anchor.set(0,-.19,.045));
      const lift=smoothstep(anchor.y-floor,.003,.205);
      air+=lift*.5;
      anchor.y=floor;
      const weight=upright*(1-lift);
      place(occlusion,anchor,0,-.004,.428,.295,weight*.69);
      place(soft,anchor,.063*throwX,.006,.546+lift*.27,.69+lift*.31,weight*.31);
    }
    centre.lerpVectors(pads[0].anchor,pads[1].anchor,.5);
    for(const {pad,joint,radius} of rest){
      pad.visible=false;
      if(!prone||!joint)continue;
      joint.getWorldPosition(point);
      const lift=smoothstep(point.y-floor,.15,.62);
      point.y=floor;
      const hand=radius<.6;
      if(!hand)centre.lerp(point,prone*.54);
      place(pad,point,0,.02,radius,radius,prone*(hand?.54*(1-lift):.4));
    }
    const width=1.18+air*.29+prone*.45;
    place(pool,centre,0,.025,width,width*1.04,.23-air*.11);
    // The body and the larger head throw overlapping shadows. A higher
    // source in the cabinet produces a shorter cast than the side window.
    const reach=(1-.69*prone)*(1+.38*air);
    point.copy(centre).addScaledVector(back,-.39*reach);
    place(shadow,point,throwX*.89*reach,.054*(1-angle)*reach,width+.25,width*1.16,
      (.21+Math.abs(throwX)*.12)*(1-air*.51));
    point.copy(centre).addScaledVector(back,-.88*reach);
    place(cast,point,throwX*1.86*reach,.118*(1-angle)*reach,width+.38,width*1.42,
      (.085+Math.abs(throwX)*.34)*(1-air*.56));
  }
  return {configure,frame,hide(){group.visible=false}};
}

import * as T from 'three';
import {Art,air,contact,isle,tree,bush,wild,flower,fence,parcel,balloon,mailbox,harvest,dissolve,snowFriend,envelope} from './craft.js';
import {biomes} from './journey.mjs';
import {ambient,cloud,flags} from './world.js';
import {courier} from './carrier.js';
import {sky,driftField} from './weather.js';
import {landmark} from './destinations.js';

export const poses=[
  ['招手','Wave',.46,''],
  ['眨眼','Wave',.32,'wink'],
  ['欢呼','Dance',.25,'laugh'],
  ['爱心','Soft Breathing',.21,'love'],
  ['飞吻','Dance',.73,'kiss'],
  ['星星眼','Soft Breathing',.74,'spark']
];
function setPiece(id,uniform){
  const region=Math.floor(id/3),b=biomes[region];
  const a=new Art(674+id),g=new T.Group(),scenic=new Art(879+id),wheels=[];
  const side=id%2?-1:1;
  const flora=['round','palm','blossom','fir'][region];
  ambient(scenic,b,false,0,w=>wheels.push(w));
  for(const sign of [-1,1]){
    cloud(scenic,sign*4.9,2.41,-15.9,1.17,region===3?'#bddbff':'#fffbf2',true);
    tree(scenic,b,sign*6.51,0,-6.4,1.41,flora);
    tree(scenic,b,sign*7.06,0,-3.2,1.25,region===3?'fir':region===1?'palm':'round');
    tree(scenic,b,sign*5.04,0,-9.1,.8,flora);
    balloon(scenic,sign*(3.2+sign*.57),4.76,-13,.569,sign===side?'#e87a45':'#22c5c1');
    bush(a,b,sign*3.85,0,-.76,1.42);
    bush(a,b,sign*4.68,0,-1.88,1.37);
    bush(a,b,sign*2.79,0,-3.15,.62);
    fence(a,sign*.73,-3.51,sign*4.82,-1.64,6,1.02);
    a.add('tube','#ac5a25',sign*4.84,1.734,-1.56,.063,1.738,.063);
    a.add('ball','#ffc854',sign*4.84,3.49,-1.56,.115);
    flags(a,[sign*4.84,3.52,-1.56],[sign*2.02,4.3,-7.25],9);
  }
  const q=id===5?.567:id===0?.81:id===11?.78:id===6?.83:1.;
  landmark(a,id,-side*(id===5?2.99:3.26),-4.28,1.069*q,wheels);
  for(const [i,w] of wheels.entries())w.rotation.z=.452+i*.13;
  tree(scenic,b,side*3.91,0,-6.7,1.149,flora);
  isle(a,b,0,-.01,-2.52,8.66,.9);
  a.add('ball',b.trail,0,.003,.12,2.17,.025,1.7,0,.24,0,'moss');
  const px=side*(region===0?1.96:2.14);
  if(region===0){
    mailbox(a,px,0,-1.17,1.02,-side*.26);
    parcel(a,px+.28*side,0,-.636,.493,.17,1);
    parcel(a,px+.78*side,0,-.91,.55,.11,2);
  }else if(region===1){
    a.add('ring','#ff623d',px,.36,-1.23,.92,.92,1.75,1.16,.3,.04);
    for(let k of [0,1,2,3]){
      const t=k*Math.PI/2;
      a.add('loaf','#fff4d5',px+.84*Math.cos(t),.381+.32*Math.sin(t),-1.23+.76*Math.sin(t),.196,.121,.193,0,t);
    }
    for(let k=0;k<7;k++)a.add('star',k%2?'#fc7745':'#ffcf39',px+.45-.138*k,.064,-.4+k*.11,.151,.158,.164,-1.23,.36*k);
    parcel(a,px-.05,0,-1.44,.824,.25,1);
    a.add('ball','#ffedd5',px,.68,-1.41,.42,.094,.379);
  }else if(region===2){
    harvest(a,px,-1.03,1.18);harvest(a,px+side*.733,-.454,.722);
    parcel(a,px+.282,0,-2.,.698,.19,3);
  }else{
    snowFriend(a,px,-1.12,.768);
    parcel(a,px+.513*side,0,-.69,.58,.36,2);
  }
  const friend=courier(px,region===0?1.88:region===1?.74:region===3?1.552:1.425,region===0?-1.17:region===1?-1.429:-1.109,region===1?.61:.429,uniform);
  friend.animate(1.35,.5,false);
  if(side===-1)friend.group.rotation.y=.16;
  const letter=new Art();
  envelope(letter,0,0,0,.438,0,true);
  const mail=letter.done(false);mail.position.set(-side*(id===5?2.58:1.754),id===5?1.296:1.86,-.454);mail.rotation.set(.08,.21*side,-.12*side);
  for(let k=0;k<34;k++){
    const d=(k%2?1:-1)*(1.46+a.rand()*3.79),v=-2.72+a.rand()*4.33;
    if(Math.abs(d)<3.05&&v<-.03&&Math.sign(d)===side)continue;
    wild(a,b,d,v,.89+a.rand()*.56,5);
  }
  for(let k=0;k<22;k++){
    const t=(k%2?1:-1)*(1.49+a.rand()*1.92);
    flower(a,t,.01,1.45+.51*a.rand(),.107+a.rand()*.178,b.flowers[k%3],.3,k*1.3);
  }
  if(region===3){
    for(let i=0;i<21;i++)a.add('star',i%2?'#ffdf82':'#fffdde',(a.rand()-.5)*13,1.7+a.rand()*2.84,-3-a.rand()*7.5,.079,.081,.082,0,.16,i,'silk');
  }
  g.add(...wheels,mail,friend.group,a.done(true),scenic.done(false));
  return g;
}

// The same skinned figure and material maps are temporarily mounted in the
// studio. Nothing is sampled from an old screenshot or from the player's UI.
export function photography({renderer,actor,optic,scene:live,resize,fine}){
  const w=new T.Scene(),camera=new T.PerspectiveCamera(35,1.5,.08,145);
  const root=actor.group;
  const saved={pos:root.position.clone(),size:root.scale.clone(),rot:root.rotation.clone(),visible:root.visible};
  w.environment=live.environment;w.environmentIntensity=.686;
  const light=new T.DirectionalLight('#fff5ce',2.186);light.position.set(-4,8,4.8);light.castShadow=true;
  light.shadow.mapSize.setScalar(1536);
  Object.assign(light.shadow,{bias:-.00032,normalBias:.019,intensity:.63});
  Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.26,far:27});
  light.shadow.camera.updateProjectionMatrix();
  const fill=new T.HemisphereLight('#fffeee','#ffd7b8',1.863);
  const rim=new T.DirectionalLight('#fff5ce',.815);rim.position.set(4,5,-6);
  const south=contact(1.04,.53,.57),heel=contact(.68,.32,.58);
  south.position.set(.06,.038,.017);heel.position.set(0,.045,.075);
  root.position.set(0,0,0);root.scale.setScalar(1);root.visible=true;
  w.add(light,light.target,fill,rim,south,heel,root);
  const field=driftField(w);
  let last=-1,bg,pose=-1;
  function draw(card,dest,width=1080){
    const height=width*2/3,region=Math.floor(card.place/3);
    if(last!==card.place){
      if(bg)dissolve(bg);
      bg=setPiece(card.place,card.friend);w.add(bg);last=card.place;
      const b=biomes[region];sky(w,b);
      w.fog=new T.Fog(b.fog,8.84,34);
      light.color.set(region===3?'#f3ecff':'#fff3dc');
      field(2.742+card.place,{x:0,z:0},region,false);
    }
    if(pose!==card.pose){
      actor.still(...poses[card.pose].slice(1));pose=card.pose;
    }
    root.rotation.set(0,card.turn,0);
    const wide=card.frame===2;
    const length=((wide?5.49:6.67)+1.35*actor.extra)/card.zoom;
    const cy=1.26+actor.extra*.43+(card.zoom-1)*.83;
    camera.position.set(.113,cy+1.01,length);
    camera.lookAt(0,cy,0);
    camera.setViewOffset(width,height,0,wide?0:height*(card.frame===0?.089:.064),width,height);
    camera.updateProjectionMatrix();
    if(renderer.domElement.width!==width||renderer.domElement.height!==height)renderer.setDrawingBufferSize(width,height,1);
    air(w.background,height,width);
    if(fine)optic.draw(w,camera,width,height,length,'photo',region,0);
    else renderer.render(w,camera);
    dest.drawImage(renderer.domElement,0,0,dest.canvas.width,dest.canvas.height);
  }
  function close(){
    live.add(root);
    root.position.copy(saved.pos);root.rotation.copy(saved.rot);root.scale.copy(saved.size);root.visible=saved.visible;
    actor.emotion('');actor.pose('Soft Breathing');actor.update(.51);
    dissolve(w);light.shadow.dispose();
    for(const sh of [heel,south])sh.material.dispose();
    w.traverse(obj=>{
      if(obj.isInstancedMesh&&obj.instanceMatrix.usage===T.DynamicDrawUsage){obj.geometry.dispose();obj.material.dispose();}
    });
    resize();
  }
  return {draw,close};
}

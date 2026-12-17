import * as T from 'three';
import {Art,mailbox,envelope,cottage,tree,bush,flower,fence,wild,balloon,windmill,beacon,harvest,snowFriend,parcel,kite} from './craft.js';
import {isle,dissolve} from './craft.js';
import {biomes} from './journey.mjs';
import {courier} from './carrier.js';

function swing(a,x,z){
  for(const t of [-1,1]){
    a.line('#b66935',x+t*1.1,.08,z-.73,x+t*1.,2.58,z,.096);
    a.line('#c17a37',x+t*1.1,.08,z+.73,x+t*1.,2.58,z,.096);
    a.line('#a66937',x+t*.52,2.47,z,x+t*.52,.81,z+.48,.032);
  }
  a.add('block','#e58435',x,2.5,z,1.28,.09,.108);
  a.add('block','#f65432',x,.846,z+.48,.79,.102,.299,-.2);
  for(let i=0;i<8;i++)flower(a,x-1.+i*.294,2.53,z,.15,i%2?'#ffe37b':'#ff9485',.2,i*.65);
}
export function boat(a,x,y,z,s=1){
  a.at(x,y,z,-.22,s,()=>{
    a.add('loaf','#b94125',0,.275,0,1.19,.25,.47);
    a.add('block','#fff8cb',0,.521,0,1.27,.084,.55);
    a.add('tube','#a96735',0,1.61,0,.048,1.14,.048);
    for(let k of [-1,1]){
      a.add('cone',k<0?'#ff6f46':'#fff9da',k*.45,1.63,0,.599,.895,.125,.2,.34,k*.25);
      a.add('cylinder','#128492',k*.47,.271,.49,.118,.03,.118,Math.PI/2);
    }
    a.add('block','#ffb917',.19,2.64,0,.235,.132,.036);
  });
}
export function snowGlobe(a,x,z,s=1){
  a.at(x,0,z,.13,s,()=>{
    a.add('cylinder','#3a779c',0,.143,0,1.28,.15,1.28);
    a.add('puff','#ebfaff',0,.321,0,1.36,.284,1.36);
    a.add('puff','#9fdde2',0,1.235,0,1.1,1.1,1.1);
    a.add('ring','#ffe8aa',0,1.71,.83,.458,.461,.82,-.6,.19,.32);
    a.add('ball','#9fdde2',.178,1.818,.943,.424,.433,.339);
    for(let i=0;i<6;i++){
      const t=i*1.047;
      a.add('star','#ffe08e',1.18*Math.cos(t),.97+Math.sin(t)*.188,1.07*Math.sin(t),.189,.189,.16,0,1.57-t,.19);
    }
    a.add('ball','#fff6f6',-.73,1.582,.716,.095);
  });
}
function toadstool(a,x,z,s){
  a.at(x,0,z,-.16,s,()=>{
    a.add('pot','#f7db9d',0,.723,0,.52,.747,.58);
    a.add('puff','#ffdca1',0,1.27,0,1.09,.257,1.09);
    a.add('puff','#d64622',0,1.47,0,1.109,.77,1.109);
    for(let j=0;j<12;j++){
      const r=j%2?.506:.895;
      a.add('ball','#fff7df',Math.cos(j)*r,j%2?2.134:1.87,Math.sin(j)*r,.136,.092,.136);
    }
    a.add('loaf','#97582d',0,.451,.485,.256,.415,.097);
    a.add('ball','#ffbe34',.14,.37,.58,.049);
  });
}

// Twelve hand-arranged landmarks. The same models appear as miniature
// islands on the map and as scenery behind the player in photo mode.
export function landmark(a,id,x,z,s,rotors=[]){
  const b=biomes[Math.floor(id/3)];
  const house=(u,v,k,yaw)=>cottage(a,b,x+u*s,0,z+v*s,s*k,yaw);
  const fir=(u,v,k)=>tree(a,b,x+u*s,0,z+v*s,s*k,'fir');
  switch(id){
    case 0:
      rotors.push(windmill(a,b,x-.35*s,0,z-.23*s,s*.785));
      tree(a,b,x+1.24*s,0,z+.61*s,s*.442,'blossom');
      break;
    case 1:
      tree(a,b,x+.27*s,0,z-.24*s,s*.75,'blossom');
      for(let i=0;i<7;i++)flower(a,x+(i-3)*.39*s,0,z+1.05*s,(.18+.12*Math.cos(i))*s,i%2?'#fffff1':'#ffcf50',.52,i*.42);
      break;
    case 2:
      a.at(x,0,z,0,s,()=>{swing(a,0,0);kite(a,-1.19,2.72,-.29,.75);});
      break;
    case 3:
      a.at(x,0,z,0,s,()=>{
        tree(a,b,-.53,0,-.19,.828,'palm');
        tree(a,b,.72,0,-.58,.57,'palm');
        a.add('ring','#f35435',.68,.376,.61,.66,.66,.94,1.22,.15,.4);
        a.add('star','#fff4b6',.07,.28,.96,.41,.41,.37,-1.19);
      });break;
    case 4:
      boat(a,x,0,z,s*1.1);
      a.at(x,0,z,0,s,()=>{for(let j=0;j<7;j++)a.add('ball','#65dded',Math.sin(j)*1.12,.12,Math.cos(j),.53,.22,.592);});
      break;
    case 5:
      a.at(x,0,z,0,s,()=>{beacon(a,-.14,-.33);tree(a,b,-1.27,0,.5,.472,'palm');});break;
    case 6:
      toadstool(a,x-.16*s,z-.31*s,s*1.39);toadstool(a,x+1.16*s,z+.92*s,s*.72);break;
    case 7:
      harvest(a,x-.21*s,z-.22*s,s*1.96);
      harvest(a,x+1.05*s,z+1.04*s,s*.94);
      tree(a,b,x+1.07*s,0,z-.97*s,s*.575);break;
    case 8:
      house(0,0,.788,-.14);tree(a,b,x-1.7*s,0,z+.34*s,s*.57);break;
    case 9:
      fir(-1.08,-.673,.829);fir(.99,-.58,.58);
      snowFriend(a,x+.17*s,z+1.08*s,s*1.02);break;
    case 10:
      fir(-1.18,-1.11,.537);snowGlobe(a,x,z,s*1.16);break;
    default:
      fir(1.3,-.75,.851);fir(-1.28,-.9,.587);mailbox(a,x,0,z+.35*s,s*1.54,.22);
      a.add('star','#ffd548',x,3.32*s,z+.35*s,.58*s,.58*s,.62*s,0,.29,-.04);
  }
}

function littleIsland(level){
  const {id,region}=level,b=biomes[region];
  const g=new T.Group(),a=new Art(1341+id),rotors=[];
  const s=id===5?.808:id===2?1.115:1;
  isle(a,b,0,0,0,2.58,.97,true);
  landmark(a,id,-.07,-.12,s,rotors);
  const trail=region===3?'#c2dbfd':region===1?'#ffc589':'#f8d391';
  for(let k=0;k<6;k++)a.add('ball',trail,.46*Math.sin(k*.36),.013,.34+k*.31,.645,.039,.62);
  for(let j=0;j<24;j++){
    if(j===5||j===6||j===4)continue;
    const x=Math.cos(j*.2618)*2.11,z=Math.sin(j*.2618)*2.11;
    if(j%4===0)bush(a,b,x,0,z,.684);
    else wild(a,b,x,z,.963,4);
  }
  if(region!==3&&id%3!==1)fence(a,-1.825,1.18,-.48,1.761,3,.726);
  if(id!==11)parcel(a,1.237,0,1.34,.578,.46,id%4);
  for(const w of rotors)w.rotation.z=.34;
  g.add(...rotors,a.done(true));
  return g;
}

const cache=new Map();
export function islandCard(renderer,level){return miniature(renderer,level.id,()=>littleIsland(level));}
export function birdCard(renderer,id){
  return miniature(renderer,'bird-'+id,()=>{
    const bird=courier(0,-1.64,0,2.71,id);
    bird.group.rotation.y=.086;bird.animate(.318,0);
    return bird.group;
  },true);
}
function miniature(renderer,key,build,bird=false){
  if(cache.has(key))return cache.get(key);
  const scene=new T.Scene();
  const cam=new T.OrthographicCamera(-3.3,3.3,3.65,-3.65,.01,36);
  cam.position.set(3.56,bird?3.24:7.5,11.4);cam.lookAt(0,.908,0);
  const lamp=new T.DirectionalLight('#ffefd0',2.68);
  lamp.position.set(-4,9,4);lamp.castShadow=true;
  lamp.shadow.mapSize.set(512,512);lamp.shadow.normalBias=.032;
  lamp.shadow.camera.near=.15;lamp.shadow.camera.far=25;
  Object.assign(lamp.shadow.camera,{left:-4,right:4,top:4,bottom:-4});
  lamp.shadow.camera.updateProjectionMatrix();
  const glow=new T.DirectionalLight('#ffedac',1.48);glow.position.set(3,4,-4);
  const g=build();
  scene.add(g,lamp,glow,new T.HemisphereLight('#fffcf5','#d29b9a',1.69));
  const width=bird?210:388,height=bird?231:430;
  const target=new T.WebGLRenderTarget(width,height,{samples:4});
  target.texture.colorSpace=T.SRGBColorSpace;
  const previous=renderer.getRenderTarget(),color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
  renderer.setRenderTarget(target);
  renderer.setClearColor(0,0);renderer.render(scene,cam);
  const pixels=new Uint8ClampedArray(width*height*4);
  renderer.readRenderTargetPixels(target,0,0,width,height,new Uint8Array(pixels.buffer));
  renderer.setRenderTarget(previous);renderer.setClearColor(color,alpha);
  const pane=document.createElement('canvas');pane.width=width;pane.height=height;
  const ctx=pane.getContext('2d');
  const img=ctx.createImageData(width,height);
  for(let y=0;y<height;y++)img.data.set(pixels.subarray(4*width*y,4*width*(y+1)),4*width*(height-y-1));
  ctx.putImageData(img,0,0);
  target.dispose();lamp.shadow.dispose();dissolve(g);
  cache.set(key,pane.toDataURL());
  return cache.get(key);
}

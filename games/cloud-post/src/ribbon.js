import * as T from 'three';
import {Art} from './craft.js';
import {cap} from './journey.mjs';

// Track two stitched streams in world space. Trail segments keep their
// original position through corners, spring jumps and camera turns.
export function mailTrail(scene){
  const count=19;
  const strip=new T.BufferGeometry(),points=new Float32Array(count*3*2),colors=new Float32Array(count*4*2);
  const position=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
  const chroma=new T.BufferAttribute(colors,4).setUsage(T.DynamicDrawUsage);
  strip.setAttribute('position',position);strip.setAttribute('color',chroma);
  const indices=[];
  for(let i=0;i<count-1;i++){const a=i*2;indices.push(a,a+1,a+2,a+2,a+1,a+3);}
  strip.setIndex(indices);
  const pigment=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const g=new T.Group();scene.add(g);g.visible=false;
  const tracks=[-1,1].map(sign=>{
    const geo=sign===1?strip.clone():strip;
    const obj=new T.Mesh(geo,pigment);obj.frustumCulled=false;
    obj.renderOrder=3;g.add(obj);
    return {sign,v:geo.attributes.position,c:geo.attributes.color};
  });
  const glow=new Art(),temp=new T.Object3D();
  for(let i=0;i<9;i++)glow.add('star',i%2?'#fff492':'#ffce31',0,0,0,.1,.1,.1,0,0,0,'silk');
  const stars=glow.done(false).children[0];stars.frustumCulled=false;
  stars.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(stars);
  const paths=Array.from({length:count},()=>new T.Vector4());
  let linger=0,gold=false,previous=null;
  const firstColor=new T.Color(),endColor=new T.Color(),mix=new T.Color();
  return function draw(run,dt,angle,reduced){
    if(!run||reduced){g.visible=false;previous=null;linger=0;return;}
    const h=run.hero,active=run.boost>0||run.bright>0||run.launch>0;
    if(active){linger=.25;gold=!!run.bright;}
    else linger=Math.max(0,linger-dt);
    if(run!==previous||!linger){
      for(const p of paths)p.set(h.x,h.y,h.z,h.yaw);
      g.visible=false;previous=run;
      if(!linger)return;
    }
    if(!dt)return;
    const last=paths[0];
    if(Math.hypot(h.x-last.x,h.z-last.z)>2.7){
      g.visible=false;previous=null;return;
    }
    const t=run.elapsed;
    // Fixed trail lifetime at any display refresh rate.
    const steps=Math.max(1,Math.min(count,Math.round(dt*60)));
    for(let i=count-1;i>=steps;i--)paths[i].copy(paths[i-steps]);
    const diff=h.yaw-last.w,dAngle=Math.atan2(Math.sin(diff),Math.cos(diff));
    for(let j=steps-1;j>=0;j--){
      const p=paths[j],f=1-j/steps;
      p.set(last.x+f*(h.x-last.x),last.y+f*(h.y-last.y),last.z+f*(h.z-last.z),last.w+f*dAngle);
    }
    g.visible=true;stars.visible=gold;
    const fade=cap(linger*4,0,1),swirl=run.boost?1.47:1;
    firstColor.set(gold?'#fffac2':'#e4ffff');
    endColor.set(gold?'#ff8618':'#31ecee');
    for(let i=0;i<count;i++){
      const {x,y,z,w}=paths[i],f=i/(count-1);
      const u=Math.cos(w),v=-Math.sin(w),s=Math.sin(t*12-5*f);
      const reach=.248+.193*f+.048*s;
      const width=.065*(1-.86*f)*swirl*fade;
      mix.lerpColors(firstColor,endColor,f);
      for(const q of tracks){
        const {sign,v:vertices,c}=q,X=x+u*reach*sign,Z=z+v*reach*sign,Y=y+.351+.129*s*sign+f*.134;
        vertices.setXYZ(i*2,X+u*width,Y+width*.34,Z+v*width);
        vertices.setXYZ(i*2+1,X-u*width,Y-width*.34,Z-v*width);
        for(let k=0;k<2;k++)c.setXYZW(i*2+k,mix.r,mix.g,mix.b,.83*(1-f)*fade);
      }
      if(i%2===1&&gold){
        const j=(i-1)/2,side=j%2?-1:1,r=.082+.032*Math.cos(j+t*8);
        temp.position.set(x+side*u*(reach+.163),y+.48+.147*Math.sin(j+t*5),z+side*v*(reach+.163));
        temp.rotation.set(-.36,angle,j+t*4);temp.scale.setScalar(r*fade*(1-f*.551));temp.updateMatrix();
        stars.setMatrixAt(j,temp.matrix);
      }
    }
    for(const q of tracks)q.v.needsUpdate=q.c.needsUpdate=true;
    if(gold)stars.instanceMatrix.needsUpdate=true;
  };
}

// The music set is built in stage units. Use one draw call for each shared
// material on the fixed cabinets and marquee; the drivers animate separately.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const {sin,cos,PI}=Math,TAU=PI*2;
export const random=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
export function group(root,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);return g;
}
export function texture(w,h,draw){
  const page=document.createElement('canvas');page.width=w;page.height=h;
  draw(page.getContext('2d'),w,h);
  const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}
function radial(r,col,stops){
  return texture(2*r,2*r,(ctx,w,h)=>{
    const g=ctx.createRadialGradient(r,r,0,r,r,r);
    for(const [p,a] of stops)g.addColorStop(p,'rgba('+col+','+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  });
}
const lightMap=radial(64,'255,255,255',[[0,1],[.11,.78],[.25,.38],[.54,.1],[1,0]]);
export const contactMap=radial(80,'12,4,34',[[0,.94],[.3,.84],[.62,.33],[1,0]]);

export function mergeStatic(g){
  g.updateWorldMatrix(true,true);
  const inv=g.matrixWorld.clone().invert(),piles=new Map();
  g.traverse(obj=>{
    if(!obj.isMesh||obj.material.transparent)return;
    const mat=obj.material;
    if(!piles.has(mat))piles.set(mat,[]);
    piles.get(mat).push(obj);
  });
  for(const [mat,list] of piles){
    if(list.length<2)continue;
    const geometries=[];
    for(const obj of list){
      const geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));
      geometries.push(geo);obj.removeFromParent();
    }
    const merged=mergeGeometries(geometries);
    if(!merged)throw Error('Stage batching failed');
    g.add(new T.Mesh(merged,mat));
    for(const geo of geometries)geo.dispose();
  }
}

export function vinylSurface(){
  return texture(1024,1024,(ctx,w)=>{
    ctx.translate(w*.5,w*.5);
    const radial=ctx.createConicGradient(0,0,0);
    for(let i=0;i<=64;i++){
      const phi=TAU*i/64,a=Math.pow(Math.abs(cos(phi+.86)),11),b=Math.pow(Math.abs(cos(phi-1)),17);
      const k=[27+50*a+45*b,21+47*a+27*b,49+75*a+42*b];
      radial.addColorStop(i/64,'rgb('+k.join(',')+')');
    }
    ctx.fillStyle=radial;ctx.fillRect(-512,-512,1024,1024);
    const R=random(733);
    for(let r=44;r<512;r+=2.7){
      ctx.lineWidth=R()*1.2+.8;ctx.strokeStyle='rgba(7,5,26,'+(.28+.39*R())+')';
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke();
    }
    for(let i=0;i<5;i++){
      ctx.lineWidth=i===0?5:2.3;ctx.strokeStyle='#c1c6ff52';
      ctx.beginPath();ctx.arc(0,0,295+i*49,0,TAU);ctx.stroke();
    }
  });
}
export function skyPrint(p){
  return texture(2048,1120,(ctx,w,h)=>{
    const R=random(4811);
    const gradient=ctx.createRadialGradient(1024,599,18,1024,480,950);
    gradient.addColorStop(0,p.pink);gradient.addColorStop(.38,p.sky);
    gradient.addColorStop(.76,p.night);gradient.addColorStop(1,'#110f2b');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<52;i++){
      const x=R()*w,y=R()*.91*h,r=24+R()*133;
      const glow=ctx.createRadialGradient(x,y,0,x,y,r);
      const hue=[p.pink,p.mint,'#8268e9'][i%3];
      glow.addColorStop(0,hue+'44');glow.addColorStop(1,hue+'00');
      ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0;i<42;i++){
      const x=R()*w,y=R()*h,r=5+R()*34;
      ctx.fillStyle=[p.pink,p.mint,'#ffc387'][i%3]+'28';
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    }
    for(let i=0;i<530;i++){
      const x=R()*w,y=R()*h,r=.7+R()**3*3.9;
      ctx.fillStyle='#ffd2b0'+(['1f','3d','87','b0'][i%4]);
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    }
    for(let y=0;y<h;y+=14)for(let x=0;x<w;x+=14){
      const r=(1-cos(x/142+y/121))*1.65;
      ctx.fillStyle='#cdaeff21';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();
    }
  });
}
export function portalPrint(p){
  return texture(1024,1024,(ctx,w,h)=>{
    const gradient=ctx.createLinearGradient(0,0,0,904);
    gradient.addColorStop(0,p.sky);gradient.addColorStop(.29,p.pink);
    gradient.addColorStop(.54,p.sky);gradient.addColorStop(.83,p.night);gradient.addColorStop(1,'#0e1024');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<30;i++){
      const a=i*TAU/30-.035;
      ctx.beginPath();ctx.moveTo(512,548);ctx.lineTo(512+720*cos(a),548+720*sin(a));
      ctx.lineTo(512+720*cos(a+.065),548+720*sin(a+.065));
      ctx.fillStyle='rgba(255,219,172,'+(.051+.04*(i%2))+')';ctx.fill();
    }
    for(let y=3;y<h;y+=12)for(let x=3;x<w;x+=12){
      const r=1.8+1.8*sin(y/89+x/98);
      ctx.fillStyle='#ffe1df49';ctx.beginPath();ctx.arc(x,y,r+.3,0,TAU);ctx.fill();
    }
    for(const r of [218,238,368,418,472]){
      ctx.beginPath();ctx.arc(512,512,r,0,TAU);ctx.lineWidth=r===472?9:3;
      ctx.strokeStyle=r===472?p.mint+'8b':'#ffe2fc5e';ctx.stroke();
    }
  });
}
const geometries=new Map();
export function geometry(type,args){
  const id=type+args.join(',');
  if(geometries.has(id))return geometries.get(id);
  const Ctor={ball:T.SphereGeometry,ring:T.TorusGeometry,can:T.CylinderGeometry,
    plane:T.PlaneGeometry,box:RoundedBoxGeometry,disc:T.CircleGeometry,strip:T.RingGeometry}[type];
  const geo=new Ctor(...args);
  geometries.set(id,geo);return geo;
}
export const mesh=(root,geo,mat,x=0,y=0,z=0)=>{
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;
};
export const ball=(root,mat,x,y,z,r,s=1,t=1)=>{
  const m=mesh(root,geometry('ball',[1,16,10]),mat,x,y,z);m.scale.set(r,r*s,r*t);return m;
};
export const box=(root,mat,x,y,z,w,h,d,r=.06)=>mesh(root,geometry('box',[w,h,d,3,r]),mat,x,y,z);
export const ring=(root,mat,x,y,z,r,w,horiz=false)=>{
  const m=mesh(root,geometry('ring',[r,w,9,112]),mat,x,y,z);
  if(horiz)m.rotation.x=-PI/2;
  return m;
};
export const can=(root,mat,x,y,z,r,h,face=false,segments=112)=>{
  const m=mesh(root,geometry('can',[r,r,h,segments]),mat,x,y,z);
  if(face)m.rotation.x=PI/2;
  return m;
};
export const glow=(root,c,x,y,z,w,opacity=.6)=>{
  const mat=new T.SpriteMaterial({color:c,map:lightMap,opacity,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  const sp=new T.Sprite(mat);sp.position.set(x,y,z);sp.scale.set(w,w,1);root.add(sp);return sp;
};
function puff(sides=5){
  const shape=new T.Shape(),r=sides===4?.40:.53;
  for(let i=0;i<sides*2;i++){
    const a=i*PI/sides+PI/2;
    shape[i?'lineTo':'moveTo'](cos(a)*(i%2?r:1),sin(a)*(i%2?r:1));
  }
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{bevelSegments:7,steps:1,depth:.185,bevelSize:.131,bevelThickness:.145});
  return geo.center();
}
export const star5=puff(),star4=puff(4);
export function spotTexture(){
  return texture(160,512,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,w,0);
    for(const [p,a] of [[0,0],[.09,.28],[.25,.74],[.5,.92],[.75,.72],[.91,.23],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const tail=ctx.createLinearGradient(0,0,0,h);
    tail.addColorStop(0,'#ffffff00');tail.addColorStop(.64,'#ffffff66');tail.addColorStop(1,'#ffffffff');
    ctx.globalCompositeOperation='destination-in';ctx.fillStyle=tail;ctx.fillRect(0,0,w,h);
  });
}

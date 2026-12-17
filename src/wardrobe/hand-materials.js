// Surface library for the twenty handheld miniatures. All microstructure is
// tileable, seeded and made at first use. The same canvases are embedded in
// glTF. The geometry-only build needs neither a DOM nor cached textiles.
import * as T from 'three';
import {cloth} from './tailor.js';

const materials=new Map(),textures=new Map();
const tau=Math.PI*2,{sin,cos,abs,max,min,floor}=Math;
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const clamp=x=>min(1,max(0,x));
const size=192;
const grid=new Float32Array(size*size);
let seed=73439;
for(let i=0;i<grid.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  grid[i]=seed/2147483648-1;
}
function noise(u,v,n,m=n){
  const x=u*n,y=v*m,i=floor(x),j=floor(y),x1=(i+1)%n,y1=(j+1)%m;
  const a=smooth(x-i),b=smooth(y-j);
  return mix(mix(grid[j*size+i],grid[j*size+x1],a),mix(grid[y1*size+i],grid[y1*size+x1],a),b);
}

// Profiles describe height, pigment loss and variation in microsurface polish.
// Grooves run along U on cane, along V on petals. Keep coarse colour changes
// separate from the normals so the finish still reads at thumbnail scale.
const relief={
  wood(u,v,g,f,b){
    const q=v+.013*sin(tau*u)+.009*noise(u,v,3,6),line=sin(32*tau*q+2*b+.85*f);
    const p=noise(u,v,3,78),fibres=.52*p+.31*line+.17*g;
    return [.35*fibres,.073-.075*p+.068*line+.038*b,.16+.09*fibres];
  },
  petal(u,v,g,f,b){
    const q=u+.0026*sin(2*tau*v)+.004*b;
    const a=sin(tau*44*q),r=noise(u,v,91,5);
    return [.072*a+.14*r+.04*f,.044+.039*a+.04*r+.025*b,.13+.1*r];
  },
  silk(u,v,g,f,b){
    const warp=cos(tau*58*u),weft=cos(tau*48*v);
    const n=.32*warp+.29*weft+.21*warp*weft+.18*sin(tau*(32*u-48*v));
    return [.23*n+.04*f,.027-.042*n+.012*b,.13+.08*n];
  },
  canvas(u,v,g,f,b){
    const a=cos(tau*32*u),c=cos(tau*32*v),t=cos(tau*16*u)*cos(tau*16*v);
    const yarn=(.5+.5*t)*a+(.5-.5*t)*c;
    return [.29*yarn+.09*g+.06*f,.06-.08*yarn+.023*g+.015*b,.09+.08*yarn];
  },
  grille(u,v,g,f,b){
    const x=cos(24*tau*u),y=cos(24*tau*v),z=sin(12*tau*u)*sin(12*tau*v);
    const wire=max(x+.48*z,y-.48*z);
    return [.5*wire,.57-.52*wire,.18+.1*wire];
  },
  leather(u,v,g,f,b){
    // Pebbled grain with irregular valleys, finer pores across the crowns.
    const h=abs(noise(u,v,35)+.42*f+.16*b);
    const peak=1-Math.exp(-5*h);
    return [.42*peak+.06*g+.075*f,.024+.101*(1-peak)+.015*g+.021*b,.08+.18*peak];
  },
  biscuit(u,v,g,f,b){
    const pore=max(0,-f-.31);
    return [.34*f+.24*g+.31*b-pore,.072+.062*b+.051*g+.28*pore,.065+.047*f];
  },
  ice(u,v,g,f,b){
    const p=noise(u,v,16,41),flake=max(0,.48*g-f-.64);
    return [.33*f+.24*p+.17*g+.29*b-.34*flake,.052+.057*p+.05*b+.028*g+.21*flake,.11+.072*f];
  },
  dust(u,v,g,f,b){
    return [.12*g+.086*f+.08*b,.028+.024*g+.018*f+.01*b,.109+.085*f];
  },
  fruit(u,v,g,f,b){
    const dimple=max(0,-.6-f);
    return [.064*g+.074*f-.47*dimple,.022+.017*f+.01*g+.018*b+.17*dimple,.12+.071*f+.042*g];
  },
  brush(u,v,g,f,b){
    const line=noise(u,v,3,121);
    return [.042*line+.012*g,.015+.017*line,.18+.14*line+.037*g];
  },
  paper(u,v,g,f,b){
    return [.09*g+.08*f+.045*b,.027+.024*f+.014*g+.014*b,.09+.062*f];
  }
};
function textureSet(key){
  if(textures.has(key))return textures.get(key);
  const render=relief[key],h=new Float32Array(grid.length);
  const albedo=new Uint8ClampedArray(grid.length*4),normal=albedo.slice(),orm=albedo.slice();
  for(let i=0;i<grid.length;i++){
    const u=(i%size)/size,v=floor(i/size)/size;
    const [depth,loss,shine]=render(u,v,grid[i],noise(u,v,64),noise(u,v,9));
    h[i]=depth;
    const k=i*4;
    albedo[k]=albedo[k+1]=albedo[k+2]=255*(1-loss);
    orm[k]=orm[k+2]=255;orm[k+1]=255*(1-shine);
    albedo[k+3]=normal[k+3]=orm[k+3]=255;
  }
  for(let i=0;i<h.length;i++){
    const x=i%size,k=4*i;
    const dx=h[x===0?i+size-1:i-1]-h[x===size-1?i+1-size:i+1];
    const dy=h[(i+size)%h.length]-h[(i-size+h.length)%h.length];
    const d=127/Math.hypot(dx,dy,1);
    normal[k]=128+dx*d;normal[k+1]=128+dy*d;normal[k+2]=128+d;
  }
  function paint(data,suffix){
    const c=document.createElement('canvas');
    c.width=c.height=size;
    c.getContext('2d').putImageData(new ImageData(data,size,size),0,0);
    const map=new T.CanvasTexture(c);
    map.name='hand/'+key+'/'+suffix;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;
    if(suffix==='color')map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  const group={map:paint(albedo,'color'),normalMap:paint(normal,'normal'),roughnessMap:paint(orm,'surface')};
  textures.set(key,group);
  return group;
}

// Roughness and grain are independent. Only textile and paper edges scatter
// light. Smooth shells use dielectrics with a second, polished outer coat.
const finishes={
  maple:{grain:'wood',roughness:.54,strength:.44,clearcoat:.12,clearcoatRoughness:.34},
  wicker:{grain:'wood',roughness:.71,strength:.72},
  petal:{grain:'petal',roughness:.57,strength:.46,sheen:.27},
  leaf:{grain:'petal',roughness:.5,strength:.56,clearcoat:.12,clearcoatRoughness:.34},
  paper:{grain:'paper',roughness:.81,strength:.57,sheen:.09},
  silk:{grain:'silk',roughness:.52,strength:.69,sheen:.46},
  lampsilk:{grain:'silk',roughness:.52,strength:.69,sheen:.26,emissive:0xf84e0b,emissiveIntensity:.057},
  linen:{grain:'canvas',roughness:.79,strength:.64,sheen:.21},
  mesh:{grain:'grille',roughness:.59,strength:.91,metalness:.48},
  leather:{grain:'leather',roughness:.61,strength:.55,clearcoat:.17,clearcoatRoughness:.41},
  brass:{grain:'brush',roughness:.374,strength:.33,metalness:.84,clearcoat:.18,clearcoatRoughness:.27},
  brassThread:{grain:'silk',roughness:.48,strength:.65,metalness:.42,sheen:.26},
  enamel:{roughness:.345,clearcoat:.53,clearcoatRoughness:.22},
  glaze:{roughness:.28,clearcoat:.74,clearcoatRoughness:.15},
  vinyl:{roughness:.46,clearcoat:.24,clearcoatRoughness:.34},
  glass:{roughness:.152,clearcoat:.78,clearcoatRoughness:.08},
  crystal:{roughness:.17,clearcoat:.95,clearcoatRoughness:.09,transparent:true,opacity:.17,depthWrite:false,side:T.FrontSide},
  glint:{roughness:.17,clearcoat:.95,clearcoatRoughness:.09,transparent:true,opacity:.46,depthWrite:false,side:T.FrontSide},
  // Pigmented enamel in a sealed capsule. The contact atlas is generated
  // from an opaque depth pass that cannot see through a clear dome.
  cameo:{roughness:.44,clearcoat:.22,clearcoatRoughness:.24,vertexColors:false},
  tapioca:{roughness:.23,clearcoat:.63,clearcoatRoughness:.14,vertexColors:false},
  waffle:{grain:'biscuit',roughness:.84,strength:.85},
  scoop:{grain:'ice',roughness:.68,strength:.8},
  mochi:{grain:'dust',roughness:.63,strength:.58,sheen:.12},
  fruit:{grain:'fruit',roughness:.4,strength:.77,clearcoat:.25,clearcoatRoughness:.29},
  chocolate:{roughness:.32,clearcoat:.47,clearcoatRoughness:.21},
  candy:{roughness:.23,clearcoat:.63,clearcoatRoughness:.14},
  cream:{roughness:.47,clearcoat:.13,clearcoatRoughness:.31}
};

export function finish(kind,color){
  const key='hand/'+kind+'/'+color;
  if(materials.has(key))return materials.get(key);
  const {grain,strength,sheen=0,...params}=finishes[kind];
  const m=new T.MeshPhysicalMaterial({color,side:T.DoubleSide,vertexColors:true,...params});
  if(sheen){
    m.sheen=sheen;m.sheenRoughness=.61;
    m.sheenColor.copy(m.color).lerp(new T.Color(0xfff2df),.28);
  }
  if(grain&&typeof document!=='undefined'){
    Object.assign(m,textureSet(grain));
    m.normalScale.setScalar(strength);
    if(m.metalness)m.metalnessMap=m.roughnessMap;
  }
  m.name=key;
  materials.set(key,m);
  return m;
}

// Keep the lamb's actual pile only on deliberately stuffed miniatures.
// Never shorten the shared garment swatches themselves.
export function plush(color,nap=.0038){
  const key='hand/plush/'+color+'/'+nap;
  if(!materials.has(key)){
    const m=cloth(color,'petal').clone();
    m.name=key;m.userData.thread=new T.Color(color);m.userData.pile=nap;
    m.normalScale.setScalar(1.26);
    materials.set(key,m);
  }
  return materials.get(key);
}

// Deliberate gradients are carried in linear vertex colour. They survive
// changing camera angles, animation, contact shadows and export.
export function tint(mesh,low,high,weight){
  const a=new T.Color(low),b=new T.Color(high);
  const p=mesh.geometry.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){
    const t=clamp(weight(p.getX(i),p.getY(i),p.getZ(i),i));
    c[3*i]=mix(a.r,b.r,t);c[3*i+1]=mix(a.g,b.g,t);c[3*i+2]=mix(a.b,b.b,t);
  }
  mesh.geometry.setAttribute('color',new T.BufferAttribute(c,3));
  return mesh;
}

// Amber syrup marbles the tea near the bottom. The cup wall is optically
// clear, so its contents do not take the contact baker's opaque-shell shade.
export function milkTea(){
  const key='hand/milk-tea';
  if(materials.has(key))return materials.get(key);
  const m=finish('cream','#ffffff').clone();
  m.name=key;m.vertexColors=false;
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas');
    c.width=size;c.height=size;
    const ctx=c.getContext('2d'),img=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=x/size,v=1-y/size;
      const w=noise(u,v,13,2)+.28*sin(tau*(u*9+v*.42))+.14*noise(u,v,44,6);
      const syrup=smooth(clamp(v*1.05+.25*w+.15))*.59+.41*smooth(clamp(v+.18*w));
      const k=(y*size+x)*4;
      img.data[k]=mix(172,255,syrup);
      img.data[k+1]=mix(83,221,syrup);
      img.data[k+2]=mix(38,163,syrup);
      img.data[k+3]=255;
    }
    ctx.putImageData(img,0,0);
    m.map=new T.CanvasTexture(c);
    m.map.colorSpace=T.SRGBColorSpace;
    m.map.wrapS=T.RepeatWrapping;
  }
  materials.set(key,m);return m;
}

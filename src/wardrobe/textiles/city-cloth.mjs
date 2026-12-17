// Weave the repeatable swatches once. Re-use the exact encoded tile in the
// dresser and in independent glTFs, including the tiny reverses of bindings.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {motifs,pigment} from './jacquard.mjs';
import {loomHeight} from './yarns.mjs';
import {course} from './loops.mjs';
import {fibres,dyeSize as W} from '../city-fabric.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
const base=fileURLToPath(new URL('../../../.cache/swatches/',import.meta.url));
const {PI,sin,cos,floor,abs,sqrt,pow,min,max,round}=Math;
const tau=PI*2,n=W*W,clamp=x=>min(255,max(0,round(x)));
const cache=new Map();
async function fibre(sharp,scan){
  if(cache.has(scan))return cache.get(scan);
  const read=async(f,rgb=false,crop=false)=>{
    const im=sharp(path.join(root,scan+f+'.jpg'));
    if(crop)im.extract({top:160,left:280,width:512,height:512});
    else im.resize(W,W);
    if(crop)im.resize(W,W);
    return (rgb?im.toColourspace('srgb'):im.greyscale()).raw().toBuffer();
  };
  const keys=await Promise.all([read(''),read('_nor_gl',true),read('_ao'),read('_rough'),read('',false,true)]);
  const center=data=>{
    let mean=0,variance=0;
    for(const x of data){mean+=x;variance+=x*x;}
    mean/=n;const scale=1/sqrt(max(1,variance/n-mean*mean));
    return Float32Array.from(data,x=>max(-3.5,min(3.5,(x-mean)*scale)));
  };
  const [value,normal,ao,rough,grain]=keys;
  const data=[center(value),normal,center(ao),center(rough),center(grain)];
  cache.set(scan,data);
  return data;
}
function warp(weave,u,v){
  const x=u+.0016*sin(tau*3*v+.35*sin(10*PI*u))+.00096*cos(tau*(v-7*u));
  const y=v+.0014*cos(tau*3*u+.35*sin(10*PI*v))-.001*cos(tau*(2*u-5*v));
  const cloth=loomHeight(weave,x,y,course);
  if(cloth!==null)return cloth;
  switch(weave){
  case 'chunky':{
    const a=x*8+.069*sin(tau*(2*x+3*y)),b=y*9+.034*cos(tau*7*x);
    return 2.98*course(a,b,'stockinette')+.145+.079*sin(tau*(a*2+b));
  }
  case 'curls':{
    let pile=-.22;
    const width=10,rows=11;
    const U=x*width+.23*sin(7*tau*y),V=y*rows+.21*sin(7*tau*x);
    for(let i=floor(U)-1;i<=floor(U)+1;i++)for(let j=floor(V)-1;j<=floor(V)+1;j++){
      const theta=tau*(i/width*3-j/rows*5);
      const a=U-i-.5-.162*sin(theta),b=V-j-.5-.178*cos(2*theta);
      const q=Math.atan2(a,b),distance=Math.hypot(a,b);
      const r=.313+.094*sin(3*q+theta)+.071*cos(5*q-theta);
      const ring=Math.exp(-((distance-r)**2)/.041);
      const loop=.59*ring+.235*cos(q*3+theta)*ring+.283*Math.exp(-distance*distance/.164);
      pile=max(pile,loop);
    }
    return pile+.16;
  }
  case 'knit':case 'rib':{
    const a=x*(weave==='rib'?12:10),b=y*(weave==='rib'?15:12);
    const h=course(a,b,weave==='rib'?'welt':'stockinette');
    return 2.68*h+.16+(weave==='rib'?.13*cos(PI*a):0);
  }
  }
  throw Error(weave);
}
async function weave(sharp,id,profile){
  const [label,span,rough,sheen,nap,scan,depth]=profile;
  const [base,normal,ao,r,grain]=await fibre(sharp,scan);
  const print=motifs[id],source=print?.[0]||id;
  const soft=['flannel','velvet','plush','cloudPile','boucle','suede','curls'].includes(source);
  const coarse=['knit','rib','cord','boucle','chunky','curls','ramie','burlap'].includes(source);
  const H=new Float32Array(n),rgb=Buffer.alloc(print?3*n:n),nor=Buffer.alloc(n*3),orm=Buffer.alloc(n*3);
  const mean=[0,0];
  for(let j=0;j<n;j++){mean[0]+=normal[3*j]/n;mean[1]+=normal[3*j+1]/n}
  for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++){
    const blend=sin(PI*x/W)**2*sin(PI*y/W)**2;
    const nap=(base[i]*(1-.46*blend)+grain[i]*.52*blend)*.82+ao[i]*.18;
    const wt=source==='suede'?.109:source==='curls'?.11:source==='boucle'?.175:
      source==='cloudPile'?.033:source==='plush'?.113:source==='flannel'?.132:source==='velvet'?.092:
      source==='plied'?.024:source==='petalTwill'?.033:coarse?.066:.055;
    H[i]=warp(source,x/W,y/W)-.5+wt*nap;
  }
  // Calibrate contrast on the finished repeat, before dyeing it. This
  // keeps a satin float from burning out and leaves the recessed weft
  // visible, including on ivory and near black.
  let average=0,variance=0;
  for(const t of H){average+=t;variance+=t*t}
  average/=n;
  const dev=sqrt(max(.0001,variance/n-average*average));
  const gain=({shell:9.1,satin:8,brocade:11.2,linen:13.7,canvas:14.3,crepe:12,slub:13.3,jersey:12.8,
    floss:10.2,plied:8.9,petalTwill:12.8,twill:11.2,gauze:10.5,suede:12.9,velvet:14.2,
    cloudPile:14.3,flannel:14.8,plush:15.1,boucle:16.4,knit:17.2,rib:18.7,cord:16.3,chunky:21,curls:18})[source]??19;
  const h=(x,y)=>H[((y+W)%W)*W+(x+W)%W];
  const wool=['knit','rib','chunky','curls'].includes(source);
  const satin=['brocade','satin','floss','plied'].includes(source);
  const wax=satin?.011:soft?.015:.0082;
  const slope=depth*(wool?4.18:source==='plied'?6.17:source==='petalTwill'?3.81:coarse?3.15:soft?2.04:2.16);
  const mid=wool||source==='cord'?242:source==='gauze'?235:237;
  for(let y=0,i=0;y<W;y++)for(let x=0;x<W;x++,i++){
    const k=3*i,b=max(-3.2,min(2.81,(H[i]-average)/dev));
    const gap=max(0,-b-.19);
    const A=(h(x-1,y)-h(x+1,y))*slope+(normal[k]-mean[0])*wax;
    // UVs and the image share glTF's downward V axis.
    const B=(h(x,y-1)-h(x,y+1))*slope-(normal[k+1]-mean[1])*wax;
    const unit=127/sqrt(1+A*A+B*B);
    nor[k]=clamp(128+A*unit);nor[k+1]=clamp(128+B*unit);nor[k+2]=clamp(128+unit);
    const brightness=clamp(mid+gain*b+base[i]*(soft?3.2:2.1)-gap*1.7);
    if(print){
      const tone=pigment(id,x/W,y/W);
      for(let j=0;j<3;j++)rgb[k+j]=clamp(tone[j]*brightness/244);
    }else rgb[i]=brightness;
    orm[k]=clamp(250-gap*(coarse?31:soft?26:24)+ao[i]*2.2);
    orm[k+1]=clamp(rough*255+(satin?7:9)*r[i]-(satin?17:7)*b);
    orm[k+2]=0;
  }
  const encode=(data,c,quality)=>sharp(data,{raw:{width:W,height:W,channels:c}})
    .jpeg({quality,chromaSubsampling:'4:4:4',optimiseCoding:true}).toBuffer();
  return {weave:await encode(rgb,print?3:1,print?95:93),normal:await encode(nor,3,94),surface:await encode(orm,3,88)};
}
export async function textiles(sharp){
  fs.mkdirSync(base,{recursive:true});
  const digest=createHash('sha256');
  for(const f of [fileURLToPath(import.meta.url),path.join(root,'../city-fabric.mjs'),path.join(root,'loops.mjs'),path.join(root,'yarns.mjs'),path.join(root,'jacquard.mjs'),
      ...fs.readdirSync(root).filter(n=>n.endsWith('.jpg')).sort().map(f=>path.join(root,f))])digest.update(fs.readFileSync(f));
  const hash=digest.digest('hex'),marker=path.join(base,'digest');
  const compiled=fs.existsSync(marker)&&fs.readFileSync(marker,'utf8')===hash;
  const result={};
  for(const [name,profile] of Object.entries(fibres)){
    const files=['weave','normal','surface'].map(key=>[key,path.join(base,name+'-'+key+'.jpg')]);
    if(compiled&&files.every(([,f])=>fs.existsSync(f)))result[name]=Object.fromEntries(files.map(([k,f])=>[k,fs.readFileSync(f)]));
    else{
      result[name]=await weave(sharp,name,profile);
      for(const [key,file] of files)fs.writeFileSync(file,result[name][key]);
    }
  }
  fs.writeFileSync(marker,hash);
  return result;
}
export async function packTextiles(sharp){
  const set=await textiles(sharp);
  return Object.entries(set).map(([name,passes])=>Object.entries(passes).filter(([pass])=>!motifs[name]||pass==='weave').map(([pass,bytes])=>
    '<img alt="" data-fabric="city-'+name+'" data-pass="'+pass+'" src="data:image/jpeg;base64,'+bytes.toString('base64')+'">').join('')).join('');
}

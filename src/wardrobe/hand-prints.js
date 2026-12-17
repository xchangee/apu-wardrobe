// Small dyed repeats for curved surfaces. Each print uses the existing stock's
// normal and roughness maps, so glancing light still picks up the weave.
// No image downloads, external fonts or generated UVs at export time.
import * as T from 'three';
import {finish} from './hand-materials.js';

const sheets=new Map(),tau=2*Math.PI;
const {sin,cos}=Math;
function oval(ctx,x,y,rx,ry,angle,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);ctx.fill();
}
function line(ctx,color,w,...p){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();
  ctx.moveTo(...p[0]);
  for(const a of p.slice(1)){
    if(a.length===6)ctx.bezierCurveTo(...a);
    else if(a.length===4)ctx.quadraticCurveTo(...a);
    else ctx.lineTo(...a);
  }
  ctx.stroke();
}
function petal(ctx,x,y,len,w,angle,color){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,0);
  ctx.bezierCurveTo(w,-.28*len,w,-.84*len,0,-len);
  ctx.bezierCurveTo(-w,-.76*len,-w,-.32*len,0,0);
  ctx.fill();ctx.restore();
}
function bloom(ctx,x,y,r,n,a,c,heart){
  for(let i=0;i<n;i++)petal(ctx,x,y,r,.39*r,a+tau*i/n,c);
  oval(ctx,x,y,.21*r,.21*r,0,heart);
}
function diamond(ctx,x,y,size,c){
  ctx.save();ctx.translate(x,y);ctx.fillStyle=c;ctx.beginPath();
  for(let i=0;i<4;i++){ctx.moveTo(0,0);ctx.lineTo(0,-size);ctx.quadraticCurveTo(0,0,size*.78,0);ctx.fill();ctx.rotate(tau/4)}
  ctx.restore();
}
function repeat(ctx,cols,rows,draw){
  for(let j=-1;j<=rows;j++)for(let i=-1;i<=cols;i++){
    ctx.save();ctx.translate((i+Math.abs(j%2)*.5)*256/cols,j*256/rows);
    draw(i,j);ctx.restore();
  }
}
const prints={
  bouquet(ctx){
    // Two sprigs in opposite directions. Leave some of the celadon paper bare.
    repeat(ctx,2,2,(i,j)=>{
      ctx.rotate(j%2?-.51:.37);
      const cream='#fff0cbb8',sage='#317e7894';
      line(ctx,sage,2,[0,48],[-8,10,12,2,0,-30]);
      for(const s of [-1,1]){
        line(ctx,sage,1.6,[0,s*8+14],[s*20,12,s*24,-3]);
        petal(ctx,s*5,10+s*9,28,6,s*1.26,sage);
        petal(ctx,s*25,-2,17,5,s*.55,cream);
        oval(ctx,s*31,-15,3,3,0,cream);
      }
      bloom(ctx,0,-26,21,6,.4,cream,'#e4b573');
      oval(ctx,0,-26,2,2,0,'#935f40');
    });
    for(const [x,y] of [[38,54],[159,79],[92,187],[216,207]])diamond(ctx,x,y,9,'#ffedb4');
  },
  pinwheel(ctx){
    repeat(ctx,3,4,(_,j)=>{
      ctx.rotate(j%2?.15:-.2);
      diamond(ctx,0,0,15,'#fff1cbba');
      diamond(ctx,25,-9,6,'#fff4b682');
      oval(ctx,-20,-8,2.7,2.7,0,'#fff2ccd9');
      oval(ctx,19,18,3.4,3.4,0,'#fff4b682');
    });
  },
  ripples(ctx){
    repeat(ctx,3,6,()=>{
      for(let i=0;i<4;i++){
        ctx.beginPath();ctx.arc(0,0,14+i*9.3,Math.PI,tau);
        ctx.lineWidth=i===3?3.2:2;ctx.strokeStyle=i===3?'#fff2d580':'#509c953d';ctx.stroke();
      }
      oval(ctx,0,-7,3,3,0,'#ffefbdba');
    });
  },
  peonies(ctx){
    // Damask scaled to individual silk panels. Pale thread on red satin.
    repeat(ctx,2,2,()=>{
      const gold='#feaf598f',dark='#7d163c69';
      for(const s of [-1,1]){
        line(ctx,dark,3,[0,53],[53*s,25,51*s,-3,18*s,-31],[0,-46,28*s,-60,31*s,-41]);
        line(ctx,gold,1.8,[0,50],[45*s,23,49*s,-1,13*s,-30]);
        petal(ctx,27*s,23,21,6,s*1.3,gold);
        petal(ctx,19*s,33,18,6,-s*.53,gold);
      }
      bloom(ctx,0,-6,29,8,0,dark,gold);
      bloom(ctx,0,-6,19,8,.39,gold,dark);
    });
  },
  confetti(ctx){
    repeat(ctx,2,2,()=>{
      bloom(ctx,0,0,22,5,.18,'#fff0ccb9','#ffbb6b');
      petal(ctx,-25,23,26,6,-1.77,'#f5fff594');
      petal(ctx,-22,24,18,6,-2.74,'#f5fff594');
      petal(ctx,18,-23,19,6,1.1,'#fff1ce8a');
      oval(ctx,36,36,5,5,0,'#fdf0c4bd');
      oval(ctx,51,24,3,3,0,'#fff1ce89');
    });
  },
  stars(ctx){
    repeat(ctx,2,2,()=>{
      diamond(ctx,0,0,19,'#ffeab9cc');
      diamond(ctx,37,-24,10,'#ffe7a5bb');
      oval(ctx,25,34,4,4,0,'#ffe8b9c9');
      oval(ctx,-39,-27,2.5,2.5,0,'#ffefc989');
    });
  },
  dial(ctx){
    const sky=ctx.createLinearGradient(0,0,0,256);
    sky.addColorStop(0,'#0c3f53');sky.addColorStop(.6,'#147a78');sky.addColorStop(1,'#0e525a');
    ctx.fillStyle=sky;ctx.fillRect(0,0,256,256);
    // Numerals use small vector strokes. No font rasterisation differences
    // between the offline catalogue and the browser.
    ctx.scale(1,2.25);
    const ink='#fff2c8',sun='#ffbd66';
    for(let i=0;i<=40;i++){
      const x=15+5.65*i;
      line(ctx,i%10?ink:sun,i%5?1:1.8,[x,13],[x,i%10?i%5?22:27:33]);
      line(ctx,i%2?sun:ink,1,[x,97],[x,i%5?91:86]);
    }
    line(ctx,sun,1.4,[14,74],[242,74]);
    const strokes=[[[0,0],[8,0]],[[8,0],[8,7]],[[8,7],[8,15]],[[0,15],[8,15]],[[0,7],[0,15]],[[0,0],[0,7]],[[0,7],[8,7]]];
    const codes=['012345','12','01643','01623','5612','05623','054326','012','0123456','015623'];
    for(const [idx,label] of ['88','92','96','102','108'].entries()){
      const x=24+idx*51.3;
      for(const [k,c] of [...label].entries()){
        ctx.save();ctx.translate(x+(k-label.length*.5)*12,43);
        for(const i of codes[+c])line(ctx,ink,2.1,...strokes[+i]);
        ctx.restore();
      }
    }
  }
};

export function printed(kind,color,pattern){
  const key='hand/'+kind+'/'+color+'/'+pattern;
  if(sheets.has(key))return sheets.get(key);
  const base=finish(kind,color),m=base.clone();
  m.name=key;
  if(typeof document!=='undefined'){
    const image=document.createElement('canvas');
    const w=pattern==='dial'?512:256,h=256;
    image.width=w;image.height=h;
    const ctx=image.getContext('2d',{alpha:false});
    ctx.lineCap=ctx.lineJoin='round';
    ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
    ctx.scale(w/256,h/256);
    prints[pattern](ctx);
    if(base.map){
      ctx.globalCompositeOperation='multiply';
      ctx.drawImage(base.map.image,0,0,256,256);
    }
    const ink=new T.CanvasTexture(image);
    ink.name=key+'/color';ink.colorSpace=T.SRGBColorSpace;
    ink.wrapS=ink.wrapT=T.RepeatWrapping;ink.anisotropy=4;
    m.map=ink;m.color.set(0xffffff);
  }
  sheets.set(key,m);
  return m;
}

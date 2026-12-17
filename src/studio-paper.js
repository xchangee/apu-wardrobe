// All the sets have a square negative and a separately composed portrait.
// The wardrobe's plain background is drawn directly, without a photo.
const previews=new Map(),masters=new Map();
export function plateKey(id,w,h){
  if(id==='none')return '';
  return id+(w/h<.84?'-tall':'');
}

async function decoded(url){
  const img=new Image();
  img.src=url;
  try{await img.decode();return img}
  catch{return null} // The vector set remains usable without a WebP decoder.
}
let preparing;
export function prepareSets(){
  return preparing??=Promise.all(Array.from(
    document.getElementById('studio-art')?.content.querySelectorAll('[data-plate]')||[],
    async el=>{
      const proof={el,image:null};
      previews.set(el.dataset.plate,proof);
      proof.image=await decoded(el.getAttribute('src'));
    }
  ));
}
export const proofOf=key=>previews.get(key)?.image;

export function negative(key){
  const proof=previews.get(key);
  if(!proof)return null;
  let entry=masters.get(key);
  if(entry)masters.delete(key);
  else{
    entry={image:null,loaded:false};
    entry.ready=decoded(proof.el.dataset.full).then(image=>{
      entry.image=image||proof.image;
      entry.loaded=true;
      return entry.image;
    });
  }
  masters.set(key,entry);
  if(masters.size>3)masters.delete(masters.keys().next().value);
  return entry;
}

export function drawPlate(ctx,w,h,id,img){
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const width=img.naturalWidth*scale,height=img.naturalHeight*scale;
  // Keep the top of the cabinet, the cloud mobile and the paper sun in shot.
  const anchor=h>w?({moon:.64,shelf:.21,travel:.52}[id]??.56):
    ({moon:.18,shelf:.11,travel:.3}[id]??.55);
  const x=(w-width)*({moon:.48,travel:.63}[id]??.5);
  const portrait=img.naturalHeight>img.naturalWidth;
  const horizon=portrait?
    ({cream:.71,window:.69,shelf:.69,travel:.654,moon:.703}[id]??.65):
    ({cream:.742,window:.728,shelf:.73,travel:.658,moon:.723}[id]??.62);
  const y=(h-height)*anchor;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,x,y,width,height);
  return (y+height*horizon)/h;
}

// An aperture disc blurs only the scenery. Use a small working surface,
// with duplicate edge pixels so that there are no translucent dark borders.
// The strip in focus stays sharp where the shoes touch the set. This path
// also works in WebKit without support for CanvasRenderingContext2D.filter.
export function softenSet(ctx,w,h){
  const k=Math.min(1,600/h,840/w);
  const u=Math.ceil(w*k),v=Math.ceil(h*k);
  const r=Math.max(2,v*.012),p=Math.ceil(r)+1;
  const src=document.createElement('canvas'),blur=document.createElement('canvas');
  src.width=u+2*p;src.height=v+2*p;blur.width=u;blur.height=v;
  const a=src.getContext('2d'),b=blur.getContext('2d');
  a.imageSmoothingQuality='high';
  a.drawImage(ctx.canvas,p,p,u,v);
  a.drawImage(src,p,p,1,v,0,p,p,v);
  a.drawImage(src,p+u-1,p,1,v,p+u,p,p,v);
  a.drawImage(src,0,p,src.width,1,0,0,src.width,p);
  a.drawImage(src,0,p+v-1,src.width,1,0,p+v,src.width,p);
  for(let i=0;i<36;i++){
    const angle=i*2.39996323,rad=r*Math.sqrt((i+.5)/36);
    b.globalAlpha=1/(i+1);
    b.drawImage(src,-p+Math.cos(angle)*rad,-p+Math.sin(angle)*rad);
  }
  b.globalAlpha=1;
  b.globalCompositeOperation='destination-in';
  const band=b.createLinearGradient(0,0,0,v);
  for(const [y,a] of [[0,1],[.5,1],[.62,.92],[.71,.36],[.774,0],[.88,0],[1,.78]])
    band.addColorStop(y,'rgba(0,0,0,'+a+')');
  b.fillStyle=band;b.fillRect(0,0,u,v);
  ctx.drawImage(blur,0,0,w,h);
  src.width=blur.width=1;
}

// Light falls off at the edges of the set. Keeping the light wash in
// soft-light preserves the grain in the wood, velvet and paper highlights.
export function printLight(ctx,w,h,id,light){
  ctx.save();
  if(light!=='soft'){
    const warm=light==='warm';
    const fill=ctx.createLinearGradient(warm?0:w,0,warm?w:0,h);
    fill.addColorStop(0,warm?'#ffa343be':'#75bdffdf');
    fill.addColorStop(.68,warm?'#ffb97975':'#739ff6a3');
    fill.addColorStop(1,warm?'#ef835940':'#6682e779');
    ctx.globalCompositeOperation='soft-light';
    ctx.fillStyle=fill;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
  }
  ctx.translate(w*.5,h*.47);ctx.scale(w,h);
  const shade=ctx.createRadialGradient(0,0,.26,0,0,.74);
  shade.addColorStop(0,'#190d1600');
  shade.addColorStop(.51,'#190d1608');
  shade.addColorStop(1,id==='moon'?'#04062945':id==='forest'?'#15170e32':'#39190824');
  ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

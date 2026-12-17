// Procedural, periodic weave samples for miniature sewing. Albedo, height,
// roughness and occlusion are derived from the same yarn or grain field.
import * as T from "three";
const {PI,sin,cos,sqrt,floor,abs,min,max,pow,hypot,atan2}=Math,tau=PI*2;
const clamp=x=>min(1,max(0,x));
const cache=new Map();
function hash(i,j){
  let n=Math.imul(i,2531011)^Math.imul(j,1597334677);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
const mod=(x,p)=>((x%p)+p)%p;
const smooth=x=>x*x*(3-2*x);
function noise(u,v,n,m=n){
  const x=mod(u*n,n),y=mod(v*m,m),i=floor(x),j=floor(y),a=(i+1)%n,b=(j+1)%m;
  const f=smooth(x-i),g=smooth(y-j);
  return (1-g)*((1-f)*hash(i,j)+f*hash(a,j))+g*((1-f)*hash(i,b)+f*hash(a,b));
}
// Fine pebbling. The folded lines between irregular cells take both
// a darker dye and less polish than the crowns of the leather grain.
function pebble(u,v,n,m){
  const x=u*n,y=v*m,i=floor(x),j=floor(y);
  let d=5,e=5;
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const l=mod(a,n),k=mod(b,m);
    const dx=x-a-.09-.82*hash(l,k),dy=y-b-.09-.82*hash(k+41,l);
    const q=dx*dx+dy*dy;
    if(q<d){e=d;d=q}else if(q<e)e=q;
  }
  return smooth(clamp(5.2*(sqrt(e)-sqrt(d))));
}
const kinds={
  // Fraction of a UV tile, resolution. The watch and natural stone use
  // object UVs, while cloth panels are measured against a .64-unit swatch.
  pearl:[1,192],nacre:[1,256],jade:[1,384],dial:[1,512],wing:[1.6,256],
  leather:[2,256],grip:[2,256],cane:[1,256],wood:[1,256],
  cotton:[3.3,192],canvas:[4.08,256],linen:[5.6,256],twill:[3.5,256],
  satin:[1.9,192],silk:[1.97,256],brocade:[2.17,256],floss:[1.67,192],
  velvet:[2.16,192],wool:[1.28,256],fur:[1.78,256]
};
function sample(kind,u,v,random){
  const grit=random-.5;
  if(kind==="jade"){
    const a=noise(u,v,5,3),b=noise(u+.079*a,v,15,10);
    const s=u+.26*a+.074*b,t=v+.32*a+.014*b;
    const d=noise(s,t,3,4)*.61+noise(s,t,9,6)*.27+noise(s,t,27,16)*.12;
    const cloud=smooth(clamp((d-.27)*2.15)),fleck=noise(s,t,51,44);
    const seam=pow(clamp(1-abs(d-.61)*30),2)*fleck;
    const lace=smooth(clamp(1-abs(noise(s,t,8,6)+.082*b-.55)*36));
    const plume=noise(s+.013*fleck,t,76,20)-.49;
    const l=.085*(fleck-.45)+.27*seam+.155*lace+.147*plume;
    return [.12*cloud+.025*grit+.07*seam,.22+.77*cloud+l,.443+.535*cloud+l*.78,
      .5+.43*cloud+l*.68,.691+.24*cloud+.071*fleck];
  }
  if(kind==="pearl"||kind==="nacre"){
    const pearl=kind==="pearl",a=noise(u,v,4,6);
    const line=v*15+.78*a+.55*noise(u,v,9,10);
    const band=sin(tau*line)*(pearl?.17:1);
    const f=sin(tau*(v*2+.46*a+.31*sin(tau*u)));
    const wave=noise(u,v,3,3),l=.955+.031*a+.023*band;
    const layer=pearl?.22+.31*wave+.08*f+.21*v:.52+.18*f+.17*band+.15*wave;
    return [.107*band+.134*f+.051*grit,l+.052*f,l-.048*f,l-.09*f,.66+.22*a+.049*band+(pearl?.09:0),layer];
  }
  if(kind==="dial"){
    const x=u-.5,y=v-.5,r=hypot(x,y)*2,phi=atan2(y,x);
    const sun=.5+.5*cos(phi*4-.9),ring=cos(144*r);
    const ray=cos(phi*120+2.61*sin(6.9*r));
    const twist=cos(77*r+4*sin(phi*12+3*r))*cos(73*r-5*sin(phi*12-4.4*r));
    const fall=smooth(clamp((r-.14)*2.6));
    const w=.71+.193*sun+.058*ray+.05*ring+.124*fall*twist;
    return [.175*ray+.126*ring+.22*fall*twist+.028*grit,w*.87,w+.08*sun,w+.114,.735+.106*ring+.06*ray];
  }
  if(kind==="wing"){
    const q=.34*sin(tau*v*3)+.68*noise(u,v,9,7);
    const ridge=sin(tau*(36*u+q-.41*cos(22*tau*v)));
    const tint=.48+.19*sin(tau*(u+q))+.29*noise(u,v,4,5);
    const f=.943+.035*ridge+.036*grit;
    return [.184*ridge+.11*grit,f-.106*tint,f-.084*(1-tint),f,.86+.115*ridge,tint];
  }
  if(kind==="leather"||kind==="grip"){
    const grip=kind==="grip";
    const cloud=noise(u,v,8),grain=pebble(u+.007*cloud,v,grip?42:26,grip?42:34);
    const h=.43*grain+.20*noise(u,v,63)+.13*grit+.18*cloud;
    const f=.842+.178*h+.044*grit;
    return [h,f,f*.989,f*.977,1-.39*h+.047*grit];
  }
  if(kind==="cane"){
    const wave=v+.016*sin(u*tau*2)+.012*noise(u,v,6,10);
    const p=noise(u,wave,7,87),g=noise(u,wave,4,31);
    const slit=clamp(.57-p)*clamp(1.19-g);
    const f=.811+.204*g+.079*p+.071*grit-.312*slit;
    return [.48*p+.27*g+.06*grit,f+.043,f-.012,f-.05,.71+.26*p];
  }
  if(kind==="wood"){
    const x=u+.044*noise(u,v,7,3)+.022*noise(u,v,18,6);
    const ring=cos(tau*(x*38+.108*sin(6*PI*v)));
    const p=noise(x,v,80,7),cloud=noise(x,v,18,4);
    const f=.767+.236*cloud+.121*p+.04*ring+.047*grit-.140*(1-p)**3;
    return [.116*ring+.204*p+.061*grit,f+.055,f-.013,f-.085,.77+.18*p];
  }
  return fabric(kind,u,v,grit);
}

const plain={cotton:[32,32],canvas:[22,20],linen:[24,22],silk:[46,40],satin:[40,32],twill:[36,36],wool:[32,36],brocade:[56,56]};
function fabric(kind,u,v,grit){
  if(kind==="fur"||kind==="velvet"){
    const n=kind==="fur"?16:68;
    const a=noise(u,v,7),dx=.034*a+.009*noise(u,v,17,23);
    const f=noise(u+dx,v,112,n),w=noise(u+dx,v,42,n*.5);
    const c=.76+.202*f+.116*w+.132*grit+.053*a;
    return [.672*f+.21*w+.24*grit,c,c,c,.891+.13*grit];
  }
  if(kind==="floss"){
    const ply=abs(sin(PI*(32*u+12*v))),twist=sin(tau*(61*u+41*v));
    const f=.839+.16*ply+.03*grit+.025*twist;
    return [.396*ply+.102*twist,f,f,f,.787+.18*ply];
  }
  const [nx,ny]=plain[kind];
  const linen=kind==="linen",silk=kind==="silk"||kind==="satin",herring=kind==="wool";
  const irregular=linen?.33:silk?.036:.14;
  const x=u*nx+irregular*noise(u,v,nx,6),y=v*ny+irregular*noise(u,v,5,ny);
  const i=floor(x),j=floor(y);
  const s=cos(tau*x),t=cos(tau*y);
  const warp=.5-.5*s,weft=.5-.5*t;
  const crossing=((i+j)&1)?warp:weft;
  const slub=(noise(u,v,5,ny)+noise(u,v,nx,6)-1);
  let h=.63*crossing+.29*warp*weft+.077*grit+slub*(linen?.36:.12),f=.80+.217*h+.108*slub+.04*grit;
  if(kind==="twill"||herring||kind==="brocade"){
    const lane=herring?abs(mod(x,8)-4):x;
    const ridge=cos(tau*(lane-y)/4);
    h+=.247*ridge;f+=.053*ridge;
    if(kind==="brocade"){
      // Rows of paired arcs woven into the silk, staggered like fish scales.
      const X=mod(4*u+.5*floor(6*v),1)-.5,Y=mod(6*v,1);
      const scallop=cos(tau*(Y+1.78*X*X));
      const pattern=smooth(clamp((scallop-.45)*2.1));
      f=.78+.108*f+.105*pattern;
      h=.26*h+.184*pattern;
      return [h,f,f-.10+.18*pattern,f-.05,.92-.24*pattern];
    }
  }else if(silk){
    h=.21*h+.138*cos(tau*x)+.084*slub+.018*sin(PI*(x-y));
    f=.942+.119*h+.038*slub+.023*grit;
  }
  if(kind==='canvas')f=.285+.71*f;
  return [h,f,f,f,.96-h*.17+grit*.065];
}

function texture(size,repeat,data,srgb){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  ctx.putImageData(new ImageData(data,size,size),0,0);
  const tex=new T.CanvasTexture(canvas);
  if(srgb)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.repeat.setScalar(repeat);
  tex.anisotropy=4;
  return tex;
}
export function swatch(kind){
  if(cache.has(kind))return cache.get(kind);
  const [repeat,n]=kinds[kind],height=new Float32Array(n*n);
  const film=["wing","nacre","pearl"].includes(kind)?new Uint8ClampedArray(n*n*4):null;
  const color=new Uint8ClampedArray(n*n*4),norm=new Uint8ClampedArray(n*n*4),orm=new Uint8ClampedArray(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=i+j*n;
    const [h,r,g,b,roughness,layer]=sample(kind,i/n,j/n,hash(i+509,j+7));
    height[k]=h;
    if(film)film.set([255,255*layer,255,255],4*k);
    color.set([255*r,255*g,255*b,255],4*k);
    orm.set([255-20*clamp(1-1.4*h),255*roughness,255,255],4*k);
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const dx=height[j*n+(i+n-1)%n]-height[j*n+(i+1)%n];
    const dy=height[i+((j+1)%n)*n]-height[i+((j+n-1)%n)*n];
    const d=127/sqrt(dx*dx+dy*dy+1);
    norm.set([128+dx*d,128+dy*d,128+d,255],(i+j*n)*4);
  }
  const packed=texture(n,repeat,orm,false);
  const maps={map:texture(n,repeat,color,true),normalMap:texture(n,repeat,norm,false),
    roughnessMap:packed,metalnessMap:packed,aoMap:packed};
  if(film)maps.iridescenceThicknessMap=texture(n,repeat,film,false);
  cache.set(kind,maps);return maps;
}

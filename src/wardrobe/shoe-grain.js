// One tile per construction. The dye, pores and surface response agree because
// we derive colour, tangent-space normals, occlusion and roughness together.
// Canvas-backed maps are shared by all sizes/colours and survive GLB export.
import * as T from 'three';

const {floor,sin,cos,PI,abs,exp,max,min,sqrt}=Math,tau=2*PI;
const cache=new Map();
const unit=x=>x-floor(x),mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x*x*(3-2*x);
const ridge=t=>.5+.5*cos(tau*t);
const gauss=x=>exp(-x*x);
const mod=(i,n)=>(i%n+n)%n;
function hash(x,y,seed){
  let h=Math.imul(37337+x,1597334677)^Math.imul(y+8681,3812015801)^Math.imul(seed,1103515245);
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
function noise(u,v,w,h=w,seed=0){
  const a=u*w,b=v*h,i=floor(a),j=floor(b),x=smooth(a-i),y=smooth(b-j);
  const l=mod(i,w),r=(l+1)%w,t=mod(j,h),s=(t+1)%h;
  return mix(mix(hash(l,t,seed),hash(r,t,seed),x),mix(hash(l,s,seed),hash(r,s,seed),x),y)-.5;
}

// The narrow valleys between irregular lobes collect the dressing. Varying
// their width and breaking up the boundary keeps the leather supple at zoom.
function pore(a,b,w,h){
  const i=floor(a),j=floor(b);
  let near=10,next=10;
  for(let row=j-1;row<=j+1;row++)for(let col=i-1;col<=i+1;col++){
    const x=mod(col,w),y=mod(row,h);
    const dx=col+.12+.76*hash(x,y,61)-a,dy=row+.12+.76*hash(x,y,92)-b;
    const d=dx*dx+dy*dy;
    if(d<near){next=near;near=d}else if(d<next)next=d;
  }
  return sqrt(next)-sqrt(near);
}
function hide(u,v,fine){
  const n=noise(u,v,6),wash=noise(u,v,13,10,4);
  const k=noise(u,v,43,57,5),l=noise(u,v,61,43,9);
  const a=u*26+.93*n+.45*k+.18*fine,b=v*34+1.16*wash+.43*l+.18*fine;
  const fold=gauss(pore(a,b,26,34)/(.114+.12*n));
  const relief=.48*wash+.4*k+.25*l+.4*fine-.68*fold;
  return [relief,245+23*n+13*wash+8*relief-8*fold,.82+.16*fold-.12*n+.1*l,1-.12*fold];
}
function brushed(u,v,fine){
  const cloud=.59*noise(u,v,5,7,1)+.41*noise(u,v,14,19,42);
  const nap=noise(u+.018*cloud,v,125,37,4);
  const fleck=noise(u,v,72,91,6);
  const h=.51*nap+.46*fleck+.54*fine+.17*cloud;
  return [h,238+40*cloud+48*h,.91-.14*cloud+.08*nap,.97+.11*h];
}
function rubber(u,v,fine){
  const bloom=noise(u,v,9),s=noise(u,v,93),dot=max(0,(s+fine-.54)*2.8);
  return [.54*s+.54*fine-.64*dot,248+8*bloom+10*fine-20*dot,.89-.14*bloom+.1*fine+.1*dot,1-.12*dot];
}
function edge(u,v,fine){
  const a=24*v+.12*noise(u,v,5,9),line=gauss((unit(a)-.5)*8);
  const cut=noise(u,v,7,91,1);
  return [.36*fine+.68*cut-.62*line,235+30*cut+13*fine-12*line,.83+.15*line+.17*cut,1-.13*line];
}

// At a crossing, only the upper thread of the twill sees direct light.
function threads(u,v,fine){
  const warp=36*u+.054*noise(u,v,16),weft=36*v+.049*noise(v,u,16);
  const a=ridge(warp),b=ridge(weft),over=cos(PI*(warp+weft));
  const h=.45*(a+b-1)+.42*(a-b)*over+.23*fine;
  return [h,232+36*h+11*fine,.85+.14*h,.947+.13*h];
}
function mesh(u,v,fine){
  // Staggered elliptical vents with a raised loop on the long sides.
  const i=floor(10*v),x=unit(9*u+.5*i)-.5,y=unit(10*v)-.5;
  const r=sqrt(x*x*1.15+y*y*.73);
  const hole=1-smooth(min(1,max(0,(r-.118)/.142)));
  // The slant on the two courses reverses beside a vent. The staggered
  // links carry on to the next opening, like a tiny knitted honeycomb.
  const rim=gauss((r-.296)*19);
  const loop=cos(tau*(54*u-3*abs(y)*abs(x)));
  const cross=cos(tau*(40*v+1.42*abs(x)*sin(20*PI*v)));
  const tuft=.22*cross+.2*fine+.23*loop;
  const h=-1.68*hole+.69*rim+tuft;
  return [h,227-53*hole+22*rim+66*tuft,.88+.11*hole+tuft*.09,.926-.45*hole+.045*rim+tuft*.14];
}
function satin(u,v,fine){
  const warp=cos(tau*(69*u+2*v+.044*noise(u,v,19)));
  const twill=cos(tau*(19*u-25*v)),slub=noise(u,v,69,9,5);
  const h=.32*warp+.09*twill+.36*slub+.09*fine;
  return [h,245+19*h+10*slub,.81+.155*h+.13*slub,.995+.039*h];
}
function brocade(u,v,fine){
  // Stacked scallops in two yarn directions for a tone-on-tone water motif.
  const x=unit(u*3+.5*floor(v*6))-.5,y=unit(v*6),z=abs(x)-.5;
  const r1=Math.hypot(x*2,y),r2=Math.hypot(z*2,y-1);
  const r=r1<1?r1:r2;
  const gold=gauss((r-.932)*34)+.73*gauss((r-.766)*37)+.53*gauss((r-.594)*40);
  const p=satin(u,v,fine);
  return [p[0]+gold*.68,p[1]-16+gold*32,.92-.33*gold,.984-.02*gold];
}
function braid(u,v,fine){
  const a=u*7,b=6*v,dir=floor(b)%2?1:-1;
  const twist=a+.47*dir*(unit(b)-.5);
  const h=.26*cos(tau*b)+.26*cos(tau*twist)+.19*cos(tau*(twist*3+b))+.24*fine;
  return [h,231+38*h+11*fine,.86+.12*h,.96+.14*h];
}
function trail(u,v,fine){
  const a=8*u+8*v,b=8*u-8*v;
  const i=floor(a),j=floor(b);
  const over=mod(i+j,4)<2;
  const t=over?unit(a):unit(b);
  const crest=sin(t*PI)**.65,ply=cos(6*PI*t);
  const tracer=over&&mod(i,4)===0;
  const h=.56*crest+.09*ply+.14*fine;
  const col=tracer?[255,223,132]:[255,109,47];
  return [h,col.map(c=>c*(.77+.4*h)),.86+.14*h,.84+.24*h];
}
function twill(u,v,fine){
  const dir=floor(6*u)%2?1:-1;
  const h=.32*cos(tau*(32*v+dir*12*u))+.24*cos(tau*48*u)+.22*fine;
  return [h,234+39*h,.88+.08*h,.95+.14*h];
}
function tartan(u,v,fine){
  // A narrow gold overcheck and a lighter barley stripe interlace with
  // deep claret. Dyed warp and weft alternate in a two-over-two twill.
  function stripe(x){
    const d=abs(x-.5);
    if(d<.022)return [243,197,117];
    if(d<.105)return [91,32,41];
    if(d<.131)return [177,73,54];
    if(d<.157)return [77,37,43];
    if(d<.262)return [217,157,109];
    if(d<.304)return [117,41,44];
    if(d<.382)return [145,44,55];
    if(d<.398)return [244,201,142];
    return [102,29,48];
  }
  const a=stripe(u),b=stripe(v),t=.5+.31*sin(PI*(floor(64*u)+floor(64*v))*.5+.75);
  const h=.25*cos(64*PI*(u+v))+.19*cos(tau*64*u)+.34*fine;
  return [h,a.map((x,i)=>mix(x,b[i],t)*(1+h*.14)),.89+.13*fine,.971+.1*h];
}
// Soft directional polish on cast findings. An even metal channel keeps
// the highlights metallic at the dark side of the brushed finish.
function polish(u,v,fine){
  const line=noise(u,v,4,96,13),turn=noise(u,v,7,27,21);
  return [line*.34+fine*.12,249+8*line+7*turn,.81+.31*line+.14*turn+.06*fine,.994+.016*fine];
}
const fields={hide,brushed,rubber,edge,threads,mesh,satin,brocade,braid,trail,twill,tartan,polish};
function texture(name,size,bytes,color){
  const surface=document.createElement('canvas');
  surface.width=surface.height=size;
  surface.getContext('2d').putImageData(new ImageData(bytes,size,size),0,0);
  const tex=new T.CanvasTexture(surface);
  tex.name=name;
  if(color)tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=6;
  return tex;
}
export function grain(id){
  if(cache.has(id))return cache.get(id);
  const size=256,n=size*size,make=()=>new Uint8ClampedArray(n*4);
  const height=new Float32Array(n),color=make(),norm=make(),orm=make(),sample=fields[id];
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
    const [h,rgb,rough,ao]=sample((x+.5)/size,(y+.5)/size,hash(x,y,39)-.5);
    height[i]=h;
    const p=4*i;
    if(typeof rgb==='number')color[p]=color[p+1]=color[p+2]=rgb;
    else color.set(rgb,p);
    orm[p]=255*ao;orm[p+1]=255*rough;orm[p+2]=id==='polish'?255:0;
    color[p+3]=norm[p+3]=orm[p+3]=255;
  }
  const at=(x,y)=>height[mod(y,size)*size+mod(x,size)];
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
    // Canvas Y is downwards; normal maps and model UVs are Y up.
    const dx=(at(x-1,y)-at(x+1,y))*.5,dy=(at(x,y+1)-at(x,y-1))*.5;
    const s=127.5/Math.hypot(dx,dy,1);
    norm[i]=127.5+dx*s;norm[i+1]=127.5+dy*s;norm[i+2]=127.5+s;
  }
  const surface=texture(id+' ORM',size,orm,false);
  const maps={map:texture(id+' albedo',size,color,true),normalMap:texture(id+' relief',size,norm,false),
    roughnessMap:surface,aoMap:surface};
  if(id==='polish')maps.metalnessMap=surface;
  cache.set(id,maps);
  return maps;
}

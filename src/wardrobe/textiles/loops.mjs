import fs from "node:fs";

// A periodic yarn course. Sweep the two legs of each stitch around the next
// course, then take the upper envelope, so the strand going under its
// neighbour leaves the characteristic recessed notch. Units are stitch widths.
const {sin,cos,PI,sqrt,abs,min,max,floor}=Math, tau=PI*2;
const clip=x=>min(255,max(0,Math.round(x)));
export function course(u,v,kind){
  const weave=kind==="plait",rib=kind==="welt";
  const col=floor(u),row=floor(v),x=u-col-.5;
  const pitch=weave?.83:.73;
  const radius=weave?.207:rib?.196:.208;
  let front=-.2,tone=0;
  for(let line=row-1;line<=row+1;line++){
    const y=(line+1-v)*pitch;
    for(const s of [-1,1]){
      // Project to the axis of this length of thread in the swatch.
      const jitter=.011*sin(2*PI*(3*col+line)/8);
      const base=(weave?.061:.087)+jitter,dx=(weave?.388:.278)-jitter;
      const t=min(1.13,max(-.12,((s*x-base)*dx+y*pitch)/(dx*dx+pitch*pitch)));
      const f=t*(1-t);
      const sideways=x-s*(base+dx*t+(weave?.005:-.064)*f);
      const vertical=y-t*pitch;
      const r2=sideways*sideways+vertical*vertical;
      if(r2>radius*radius)continue;
      const edge=sqrt(1-r2/(radius*radius));
      const fold=weave?.27*f-.032+.026*s*sin(t*PI):.395*f-.064;
      const angle=Math.atan2(sideways-s*vertical*dx/pitch,radius*edge);
      // Three plies on the knitted yarn, finer parallel ridges in the straw.
      const ply=weave?sideways*101+vertical*20*s:4*angle+t*10+.54*sin(t*PI);
      const profile=weave?.021+.218*edge:.26*edge;
      const filaments=.006*sin(17*angle+26*t)+.006*sin(11*angle+13*t+line*PI);
      const depth=fold+profile+filaments-.034*(.5+.5*cos(ply))**3;
      if(depth>front){
        front=depth;
        tone=.5+.5*cos(ply);
      }
    }
  }
  // A purl valley between the raised wales of the turned rib.
  const valley=rib?.065*(.5-.5*cos(tau*x))**2:0;
  return max(-.072,front-valley-.017*tone);
}

async function loops(sharp,kind){
  const size=512,n=size*size,straw=kind==="plait";
  const source=straw?"wool_boucle":"knitted_fleece";
  const read=async(suffix,rgb=false)=>{
    const tex=sharp(fs.readFileSync(new URL(source+suffix+".jpg",import.meta.url))).resize(size,size);
    return (rgb?tex.toColourspace("srgb"):tex.greyscale()).raw().toBuffer();
  };
  const [weave,micro,rough,fuzz]=await Promise.all([read(""),read("_nor_gl",true),read("_rough"),
    sharp(fs.readFileSync(new URL("caban.jpg",import.meta.url))).resize(size,size).greyscale().raw().toBuffer()]);
  const height=new Float32Array(n),albedo=Buffer.alloc(n),normal=Buffer.alloc(n*3),orm=Buffer.alloc(n*3);
  const uCount=straw?12:8,vCount=straw?8:10;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size;
    const a=u*uCount+.016*sin(6*PI*v+sin(8*PI*u)),b=v*vCount+.018*sin(tau*3*u+cos(tau*2*v));
    height[y*size+x]=course(straw?b:a,straw?a:b,kind);
  }
  const sample=(x,y)=>height[(y+size)%size*size+(x+size)%size];
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x,k=i*3,h=height[i];
    const fibre=weave[i]-(straw?110:78);
    const cavity=max(0,.223-h);
    const nx=(sample(x-1,y)-sample(x+1,y))*size/uCount*.29+(micro[k]-127)/185;
    const ny=(sample(x,y+1)-sample(x,y-1))*size/vCount*.31+(micro[k+1]-127)/185;
    const length=127.4/Math.hypot(nx,ny,1);
    normal[k]=clip(128+nx*length);normal[k+1]=clip(128+ny*length);normal[k+2]=clip(128+length);
    const down=(fuzz[i]-122)*(straw?.72:1.94);
    albedo[i]=clip(176+122*h+fibre*(straw?.115:1.13)-cavity*56+down);
    orm[k]=clip(242-243*cavity);orm[k+1]=clip(rough[i]*.44+(straw?104:144));
  }
  const output=async(data,pass,channels,quality)=>{
    const encoded=await sharp(data,{raw:{width:size,height:size,channels}})
      .webp({quality,smartSubsample:true,effort:3}).toBuffer();
    return '<img data-fabric="'+kind+'" data-pass="'+pass+'" alt="" src="data:image/webp;base64,'+encoded.toString("base64")+'">';
  };
  return (await Promise.all([output(albedo,"weave",1,94),output(normal,"normal",3,94),output(orm,"surface",3,88)])).join("");
}
export async function packLoops(sharp){
  return (await Promise.all(["stockinette","welt","plait"].map(id=>loops(sharp,id)))).join("");
}

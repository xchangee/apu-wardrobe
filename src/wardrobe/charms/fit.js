import {MathUtils} from "three";
import {surface} from "../city-pin.js";
import {depth} from "./fittings.js";

// Fit on the stitched mesh, including raised buttons, bibs, pockets and
// appliqués. A pendant is supported across its span, not at one vertex.
// A few wide samples keep the sling smooth over a narrow button.
const fields=new WeakMap();
const {abs,min,max}=Math;
function garment(body){
  if(fields.has(body))return fields.get(body);
  const read=surface(body);
  const bands=[];
  for(let i=0;i<7;i++){
    const y=.312+.089*i;
    let z=depth(false);
    for(let j=-19;j<=19;j++){
      const x=j*.019;
      for(let k=-4;k<=4;k++){
        const surfaceZ=read(x+.00792,y+.011*k);
        if(surfaceZ>.25)z=max(z,surfaceZ+.55*x*x+.016);
      }
    }
    bands.push(min(z,.742));
  }
  // The garment back can be much deeper at the hem of a full skirt.
  let back=.417,nape=.407;
  const flanks=[.543,.543];
  // Trace the lower body around to the back where a flared skirt can
  // be wider than either the waist or the center-back measurement.
  const outline=[new Float32Array(33),new Float32Array(33)];
  for(const m of body.children){
    if(!m.isMesh)continue;
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i+=3){
      const y=p.getY(i);
      if(y<.353||y>.875)continue;
      const dx=p.getX(i)-.00792,x=abs(dx),z=p.getZ(i);
      if(x<.325)back=max(back,-z+.014);
      if(x<.237&&y>.746)nape=max(nape,-z+.012);
      if(y>.41&&y<.546&&x>.205&&z<.43){
        const r=Math.hypot(x,z),k=Math.round(16+Math.atan2(z,x)*32/Math.PI);
        const arc=outline[Number(dx>0)];
        arc[k]=max(arc[k],r);
      }
      if(y<.543&&y>.458&&abs(z)<.18){
        const side=Number(dx>0);
        flanks[side]=max(flanks[side],x+.015);
      }
    }
  }
  // Tuck the strap under an asymmetric pocket or dinosaur tail.
  const limit=min(.714,min(...flanks)+.012);
  // Reject isolated protrusions on just one side, e.g. a tail. Fill
  // narrow sample gaps and soften the transition over a pleat.
  const radius=outline.map((arc,s)=>arc.map((r,i)=>{
    const peak=(a,j)=>max(a[j]||0,(a[j-1]||0)-.009,(a[j+1]||0)-.009);
    const sample=j=>min(.766,peak(arc,j),peak(outline[1-s],j)+.018);
    return .238*(sample(i-1)+sample(i+1))+.524*sample(i);
  }));
  const field={bands,back:min(.68,back),nape:min(.572,nape),flanks:flanks.map(x=>min(limit,x)),radius};
  fields.set(body,field);
  return field;
}
const patches=new Set(["cherryPurse","tulipBasket","koiPouch","rabbitPouch","cloudPurse"]);
const collars=new Set(["regatta","foxWrap","lilyCollar","snowMantle"]);
export function fitAccessory(body,id){
  const {bands,back,nape,flanks,radius}=garment(body);
  const bag=patches.has(id),harness=id==="trailPack"||id==="morpho";
  const low=bag?0:harness?4:id==="sunCorsage"?2:1;
  const neck=max(...bands.slice(4)),lower=max(...bands.slice(low,6));
  const z0=depth(true);
  const top=max(neck,lower-.078)-z0,bottom=max(lower,neck-.069)-z0;
  // Fit the hanging part over buttons and pockets. Near the neck,
  // let the fabric settle against the chest, even when an ornament
  // on the front of a thick coat projects past the chin.
  const high=collars.has(id)||id==='sunCorsage'||id==='roseSash'||id==='collegeTie'||id==='berryBib';
  const tuck=high ? max(0,top-(id==='collegeTie' ? .010 : -.031)) : 0;
  const lowBack=back-(harness||collars.has(id)?z0:.492);
  const upperBack=nape-(harness||collars.has(id)?z0:bag?.492:.46);
  return (geo,obj)=>{
    const p=geo.attributes.position;
    const pin=obj.userData.pinHeight;
    const webbing=obj.userData.webbing&&(bag||harness);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const f=MathUtils.smoothstep(pin??y,bag?.691:.625,.907);
      const d=bottom+(top-bottom)*f;
      const w=pin?1:MathUtils.smoothstep(abs(z),.08,.373);
      const rear=pin||harness?lowBack:MathUtils.lerp(lowBack,upperBack,MathUtils.smoothstep(y,.50,.824));
      const fold=tuck&&z>0 ? w*tuck*MathUtils.smoothstep(pin??y,.49,.77) : 0;
      p.setZ(i,z+w*(z>=0?d:-rear)-.84*fold);
      if(fold)p.setY(i,y-.35*fold);
      // Straps pass underneath the arm. Do not scale the case, clasp
      // or butterfly with the width of the skirt.
      if(webbing&&y<.695&&abs(z)<.394&&abs(x)>.45){
        const side=flanks[Number(x>.00792)]-.609;
        const scale=MathUtils.smoothstep(abs(x),.45,.594)*
          (1-MathUtils.smoothstep(abs(z),.095,.394))*(1-MathUtils.smoothstep(y,.529,.695));
        p.setX(i,x+Math.sign(x)*side*scale);
      }
      if(webbing&&y<.65&&z<.42&&abs(x)>.27){
        const dx=p.getX(i)-.00792,dz=p.getZ(i),r=Math.hypot(dx,dz);
        const k=16+Math.atan2(dz,abs(dx))*32/Math.PI,j=Math.floor(k);
        const arc=radius[Number(dx>0)];
        const bodyRadius=MathUtils.lerp(arc[j],arc[j+1],k-j);
        const ease=MathUtils.smoothstep(abs(dx),.277,.414)*
          (1-MathUtils.smoothstep(y,.515,.645))*(1-MathUtils.smoothstep(dz,.102,.425));
        // Keep relief between the painted edge, the strap and its stitches.
        const gap=bodyRadius+.028-r;
        const lift=min(.103,.4*(gap+Math.hypot(gap,.014)))*ease/r;
        p.setX(i,.00792+dx*(1+lift));p.setZ(i,dz*(1+lift));
      }
    }
  };
}

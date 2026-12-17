// Find a flat patch on the actual dressed surface. A fixed transform can hide
// a small embroidered pin under a hood, a raised appliqué or a scarf end.
import * as T from 'three';
const {min,max,floor,ceil,round,abs,hypot}=Math;
const pitch=155,w=264,h=134,top=.24;
const u=x=>x*pitch+w/2, v=y=>(y-top)*pitch;
const heightFields=new WeakMap();
export function surface(body){
  if(heightFields.has(body))return heightFields.get(body);
  // Body mesh coordinates are already in bind space. Exclude loose fibres.
  const z=new Float32Array(w*h);
  for(const mesh of body.children){
    if(!mesh.isMesh)continue;
    const {position:p}=mesh.geometry.attributes,indices=mesh.geometry.index.array;
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i],b=indices[i+1],c=indices[i+2];
      const za=p.getZ(a),zb=p.getZ(b),zc=p.getZ(c);
      if(max(za,zb,zc)<.135)continue;
      const ax=u(p.getX(a)),bx=u(p.getX(b)),cx=u(p.getX(c));
      const ay=v(p.getY(a)),by=v(p.getY(b)),cy=v(p.getY(c));
      const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)));
      const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)));
      const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,det=ux*vy-uy*vx;
      if(abs(det)<1e-8)continue;
      for(let j=y0;j<=y1;j++)for(let k=x0;k<=x1;k++){
        const dx=k-ax,dy=j-ay,s=(dx*vy-dy*vx)/det,t=(ux*dy-uy*dx)/det;
        if(s<0||t<0||s+t>1)continue;
        const q=j*w+k;
        z[q]=max(z[q],za+(zb-za)*s+(zc-za)*t);
      }
    }
  }
  const get=(x,y)=>z[round(v(y))*w+round(u(x))]??0;
  heightFields.set(body,get);
  return get;
}
export function pinToJacket(pin,body){
  const read=surface(body);
  const short=/^city(117|152|250)/.test(body.name);
  const small=short?.71:1;
  const probes=[];
  let su=0,sv=0;
  for(let j=-3;j<=3;j++)for(let i=-6;i<=6;i++){
    if(abs(i)===6&&abs(j)===3)continue;
    const dx=i*.017*small,dy=j*.019*small;
    probes.push([dx,dy]);su+=dx*dx;sv+=dy*dy;
  }
  let chosen,best=Infinity;
  for(const side of [1,-1]){
    for(let y=short?.704:.404;y<(short?.917:.873);y+=.021)for(let x0=short?.287:.178;x0<=(short?.718:.363);x0+=.03){
      const x=.008+x0*side;
      let sx=0,sy=0,sz=0,missing=0;
      for(const [dx,dy] of probes){
        const z=read(x+dx,y+dy);
        if(z<.226)missing++;
        sx+=dx*z;sy+=dy*z;sz+=z;
      }
      const a=sx/su,b=sy/sv,c=sz/probes.length;
      let peak=0,varSum=0;
      for(const [dx,dy] of probes){
        const delta=read(x+dx,y+dy)-c-dx*a-dy*b;
        peak=max(peak,delta);varSum+=delta*delta;
      }
      const score=varSum*.57+peak*.87+missing*.12+.016*hypot(a,b)+max(0,hypot(a,b)-.89)
        +.12*abs(y-(short?.834:.674))+.13*abs(x0-(short?.532:.285))+(side<0?.006:0)+max(0,(short?.20:.317)-c)
        +(short&&side>0?.04:0);
      if(score<best){best=score;chosen={x,y,a,b,c}}
    }
  }
  const {x,y,a,b,c}=chosen;
  pin.scale.setScalar(.26*small);
  pin.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-a,-b,1).normalize());
  const centre=new T.Vector3(0,.603,.467).multiply(pin.scale).applyQuaternion(pin.quaternion);
  pin.position.set(x,y,c).sub(centre);
  // Sit the back of the fitted pin just above the highest neighbouring
  // thread. Keeping it rigid preserves the rolled edge and the embroidery.
  const p=new T.Vector3();
  pin.updateMatrixWorld(true);
  let offset=-Infinity;
  pin.traverse(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
      offset=max(offset,read(p.x,p.y)-p.z);
    }
  });
  pin.position.z+=max(-.015,min(offset,.116))+.001;
}

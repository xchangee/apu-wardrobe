// Small sewn shapes live in the same bind coordinates as the lamb. The
// budget for a running stitch is much smaller than for an exposed cord.
import * as T from "three";
import {box as rounded,loft as turned,put,shade,solid} from "../tailor.js";
import {shine} from "./surfaces.js";
export {finish,soft as cloth,gold,shine,brass,pearl,espresso,silk,floss,hide,gilt} from "./surfaces.js";
import {panel,sew} from "../sewing.js";

export {T,put,shade,solid,panel,sew};
export const {sin,cos,sqrt,abs,PI}=Math, TAU=PI*2, sides=[-1,1];
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
export const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));
export const vec=p=>p.isVector3?p:new T.Vector3(...p);
export const curve=(points,closed=false)=>new T.CatmullRomCurve3(points.map(vec),closed);
export const signPow=(x,p)=>Math.sign(x)*abs(x)**p;
export const ivory=()=>solid("#fff0ce",.54);
export function group(g,p=[0,0,0],a=[0,0,0],scale=1){
  const b=new T.Group();
  b.position.set(...p);b.rotation.set(...a);
  if(Array.isArray(scale))b.scale.set(...scale);
  else b.scale.setScalar(scale);
  g.add(b);return b;
}
export function feature(g,...args){
  const b=group(g,...args);
  b.userData.catalogueFace=true;
  return b;
}
export function bead(g,m,p,r,rot=[0,0,0],n=12){
  const b=put(g,new T.SphereGeometry(1,n,Math.max(6,n*2/3|0)),m,p,rot);
  if(Array.isArray(r))b.scale.set(...r);else b.scale.setScalar(r);
  if(m.userData.woven){
    const {x,y,z}=b.scale,uv=b.geometry.attributes.uv;
    const circumference=PI*(x+z)/.64,rise=PI*(x+z+2*y)/2.56;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*circumference,uv.getY(i)*rise);
  }
  return b;
}
export function ball(g,m,p,r,rot){
  return bead(g,m,p,r,rot,Math.max(...r)>.08?36:20);
}
export function box(g,m,p,d,r,rot){
  const mesh=rounded(g,m,p,d,r,rot);
  if(m.userData.woven){
    const uv=mesh.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const side=Math.floor(3*i/uv.count);
      uv.setXY(i,uv.getX(i)*d[side===0?2:0]/.64,uv.getY(i)*d[side===1?2:1]/.64);
    }
  }
  return mesh;
}
export function loft(g,m,rows,power,steps){
  const mesh=turned(g,m,rows,power,steps);
  if(m.userData.woven){
    const uv=mesh.geometry.attributes.uv;
    const run=PI*Math.max(...rows.map(row=>row[1]+row[2]))/.64;
    const rise=(rows.at(-1)[0]-rows[0][0])/.64;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*run,uv.getY(i)*rise);
  }
  return mesh;
}
export function hoop(g,m,p,r,d=.006,rot=[0,0,0],n=32){
  const thick=d>.021?24:d>.009?14:8;
  return put(g,new T.TorusGeometry(r,d,thick,r>.12?Math.max(64,n):n),m,p,rot);
}
// A cut stone with a table, crown, thin girdle and pavilion. Each
// triangular facet has a separate normal to catch light as the toy turns.
export function gem(g,m,p,r,ratio=1,rot=[0,0,0],steps=10){
  const a=group(g,p,rot,[r,r*ratio,r]);
  const xyz=[],uv=[];
  const vertex=(j,d,z)=>{
    const k=j*TAU/steps;
    return [cos(k)*d,sin(k)*d,z];
  };
  const tri=(...v)=>{
    for(const q of v){xyz.push(...q);uv.push(q[0]*.5+.5,q[1]*.5+.5)}
  };
  for(let i=0;i<steps;i++){
    const rim=vertex(i,1,.042),next=vertex(i+1,1,.042),
      t=vertex(i+.5,.56,.48),end=vertex(i+1.5,.56,.48);
    tri([0,0,.48],t,end);
    tri(rim,next,t);tri(t,next,end);
    const b=vertex(i,.96,-.045),c=vertex(i+1,.96,-.045);
    tri(b,c,next);tri(b,next,rim);tri(b,[0,0,-.62],c);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.setIndex(Array.from({length:xyz.length/3},(_,i)=>i));
  geo.computeVertexNormals();
  put(a,geo,m);
  return a;
}
// Beaded settings and rolled gold rims around cabochons.
export function setting(g,p,r,n,d,m=shine()){
  for(let j=0;j<n;j++){
    const t=TAU*j/n;
    bead(g,m,[p[0]+r*cos(t),p[1]+r*sin(t),p[2]],d,undefined,8);
  }
}
export function disc(g,m,p,r,depth,rot=[0,0,0],n=48){
  const a=new T.CylinderGeometry(r,r,depth,n).rotateX(PI/2);
  return put(g,a,m,p,rot);
}
export function cord(g,m,pts,r=.006,loop=false,detail=0,slices=r>.016?12:7){
  const path=pts.isCurve||pts.getPointAt?pts:curve(pts,loop);
  path.arcLengthDivisions=Math.min(500,Math.max(20,(path.points?.length||20)*4));
  const rows=detail||Math.max(4,Math.round((path.points?.length||8)*2.2));
  const geo=new T.TubeGeometry(path,rows,r,slices,loop);
  if(!loop){
    const ix=Array.from(geo.index.array),k=rows*(slices+1);
    for(let j=1;j<slices-1;j++)ix.push(0,j,j+1,k,k+j+1,k+j);
    geo.setIndex(ix);
  }
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*path.getLength()/.63,uv.getY(j)*TAU*r/.63);
  return put(g,geo,m);
}
// A continuous index buffer for separate stitches keeps both skinning
// and the contact pass cheap. Stitch ends dip back into the textile.
export function stitch(g,m,fn,n,r=.003,fill=.63) {
  const pts=[],norm=[],uv=[],idx=[];
  const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3();
  const R=new T.Vector3(),O=new T.Vector3();
  for(let i=0;i<n;i++){
    const lo=(i+.5-.5*fill)/n,hi=(i+.5+.5*fill)/n;
    A.fromArray(fn(lo));B.fromArray(fn(hi));C.subVectors(B,A);
    if(C.lengthSq()<1e-12)continue;
    C.normalize();
    X.set(0,abs(C.y)>.9?0:1,abs(C.y)>.9?1:0).cross(C).normalize();
    Y.crossVectors(C,X).normalize();
    for(let l=0;l<4;l++){
      O.lerpVectors(A,B,l/3);
      for(let j=0;j<6;j++){
        const a=TAU*j/6,k=pts.length/3;
        R.copy(X).multiplyScalar(cos(a)).addScaledVector(Y,sin(a));
        if(l===0||l===3)R.multiplyScalar(.4).addScaledVector(C,l===0?-.92:.92);
        norm.push(...R);uv.push(j/6,(i+l/3)/n);
        pts.push(O.x+r*R.x,O.y+r*R.y,O.z+r*R.z);
        if(l){
          const t=j===5?k-5:k+1;
          idx.push(k-6,t-6,k,k,t-6,t);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,data,d] of [["position",pts,3],["normal",norm,3],["uv",uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,d));
  geo.setIndex(idx);
  return put(g,geo,m);
}
export function oval(rx,ry,z=0,p=1,cx=0,cy=0){
  return t=>[cx+rx*signPow(cos(t*TAU),p),cy+ry*signPow(sin(t*TAU),p),z];
}
// Puff an outline from both sides. The rim is shared, and the return
// curves all the way around the perimeter rather than extruding a wafer.
export function cushion(g,m,outline,h,n=56,rings=8,centre=[0,0],fullness=.7){
  const positions=[],indices=[],uv=[];
  const edge=seq(n,outline);
  let area=0;
  for(let j=0;j<n;j++){
    const p=edge[j],q=edge[(j+1)%n];area+=p[0]*q[1]-q[0]*p[1];
  }
  if(area<0)edge.reverse();
  const [cx,cy]=centre;
  for(let row=0;row<=2*rings;row++){
    const a=PI*.5*(1-row/rings),z=h*signPow(sin(a),fullness);
    const f=cos(a)**fullness;
    for(let j=0;j<n;j++){
      const k=row*n+j,t=row*n+(j+1)%n,[x0,y0,z0=0]=edge[j];
      const x=cx+(x0-cx)*f,y=cy+(y0-cy)*f;
      positions.push(x,y,z+f*z0);uv.push(.5+x/.64,.5+y/.64);
      if(row>0&&row<2*rings)indices.push(k-n,k,t);
      if(row>1)indices.push(k-n,t,t-n);
    }
  }
  // At each pole exactly one of the two triangles has area.
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const normal=geo.attributes.normal;
  for(let j=0;j<n;j++){normal.setXYZ(j,0,0,1);normal.setXYZ(n*2*rings+j,0,0,-1);}
  return put(g,geo,m);
}
export function pad(g,m,pts,h,n=64,rings=9,centre,fullness){
  const path=curve(pts.map(([x,y,z=0])=>[x,y,z]),true);
  return cushion(g,m,t=>path.getPointAt(t).toArray(),h,n,rings,centre,fullness);
}
export function star(g,m,p,r,rot=.18,tips=5,h=r*.21,inner=.51){
  const a=group(g,p,[0,0,rot]);
  const pts=seq(tips*2,(t,j)=>[r*(j%2?inner:1)*-sin(TAU*t),r*(j%2?inner:1)*cos(TAU*t)]);
  return pad(a,m,pts,h,tips*8,4);
}
export function drop(g,m,p,r,rot=0){
  const d=group(g,p,[0,0,rot]);
  return pad(d,m,[[0,r*1.53],[-.68*r,.42*r],[-.83*r,-.33*r],[-.54*r,-.84*r],[0,-r],[.54*r,-.84*r],[.83*r,-.33*r],[.68*r,.42*r]],r*.56,32,7);
}
// A dart runs up the center of a curved leaf with raised side veins.
export function leaf(g,m,vein,p,len,width,rot,tilt=.12){
  const sprig=group(g,p,[tilt,0,rot]);
  const shape=(s,t)=>{
    const w=width*(.024+.976*sin(PI*t)**.78)*(1.12-.24*t);
    return [s*w,t*len,width*(.42*sin(t*PI)-.18*abs(s)*sin(t*PI)+.16*s*t)];
  };
  const face=panel(sprig,m,8,12,(u,v)=>shape(u*2-1,v),width*3,len*1.5);
  shade(face,(x,y,z,i)=>.86+.18*(i%9)/8);
  sew(face,Math.min(.009,width*.36),{steps:3});
  cord(sprig,vein,sample(10,t=>shape(0,t*.96)),width*.064,false,13,5);
  if(width>.024)for(const s of sides)for(const t of [.2,.425,.64]){
    cord(sprig,vein,sample(3,v=>shape(s*v*.83,t+.15*v)),width*.034,false,4,5);
  }
  return sprig;
}
export function bloom(g,petals,heart,p,r,n=6,rot=0){
  const b=group(g,p,[0,0,rot]);
  for(let i=0;i<n;i++){
    const a=TAU*i/n;
    bead(b,petals,[.565*r*cos(a),.565*r*sin(a),0],[.48*r,r*1.79/n,.204*r],[0,-.105,a],16);
  }
  bead(b,heart,[0,0,.16*r],[.28*r,.28*r,.24*r],undefined,16);
  return b;
}
export function bow(g,m,thread,p,size,angle=0,finishRim){
  const b=group(g,p,[0,0,angle],size);
  for(const s of sides){
    const wing=group(b,[0,0,0],[0,s*.15,s*.10]);
    const section=(t,v)=>{
      const a=v*TAU;
      return [s*(.014+.244*t-.019*cos(a)**2*t**4),(.038+.081*t)*cos(a),
        (.019+.047*t)*sin(a)+.015*sin(9.42*v*2+.6)*(1-t)+.024*sin(t*PI)];
    };
    const face=panel(wing,m,48,24,(u,v)=>section(v,s<0?1-u:u),.75,.44,true);
    shade(face,(x,y,z)=>.75+.3*Math.min(1,abs(x)*5));sew(face,.014,{roll:.79,steps:4});
    if(thread){
      cord(wing,thread,seq(40,t=>section(1,t)),.005,true,60);
      stitch(wing,thread,t=>section(.917,t),15,.0027);
      if(finishRim)finishRim(wing,section,s);
    }
  }
  const knot=box(b,m,[0,0,.01],[.113,.151,.136],.051);
  shade(knot,(x,y,z)=>.89+.11*cos(x*99));
  return b;
}

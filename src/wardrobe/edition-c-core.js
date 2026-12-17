// Sew on the outside triangles of the existing appliqué. Pattern coordinates
// are percentages of a particular cut, including its curved edges and darts.
// For stuffed fruit we instead follow the front of the fitted ellipsoid.
import * as T from 'three';
import {cord,stitch,tau} from './city-seams.js';
import {needle} from './city-needle.js';
import {textile} from './city-drape.js';
const {sin,cos,PI,round,hypot,max,min,floor,sqrt}=Math;
export const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/max(1,n-1)));
const clamp=(x,b=1)=>max(0,min(x,b));
const V=(...v)=>new T.Vector3(...v);
function project(g,mesh){
  const m=mesh.geometry,{position:P,normal:N}=m.attributes;
  const {cut,faceVertices}=m.userData;
  mesh.updateWorldMatrix(true,false);
  const world=new T.Matrix4().copy(g.matrixWorld).invert().multiply(mesh.matrixWorld);
  const normal=new T.Matrix3().getNormalMatrix(world);
  if(m.type==='SphereGeometry')return (x,y,h)=>{
    const u=(x-50)/50,v=(50-y)/50;
    const p=V(u,v,sqrt(max(.0001,1-u*u-v*v))).normalize();
    const n=p.clone().applyNormalMatrix(normal);
    return p.applyMatrix4(world).addScaledVector(n,h);
  };
  // Lathed bowls use the profile as the inner index and an angular seam
  // around the outside. Read their vertex grid directly, like sewn panels.
  const C=m.type==='LatheGeometry'?m.parameters.points.length:cut.cols;
  const R=(faceVertices||P.count)/C;
  if(!Number.isInteger(R))throw Error('Invalid travel embroidery panel');
  return (x,y,h)=>{
    const u=clamp(x/100)*(C-1),v=clamp(1-y/100)*(R-1);
    const i=min(C-2,floor(u)),j=min(R-2,floor(v)),a=u-i,b=v-j;
    const p=V(),n=V(),q=V(),k=j*C+i;
    // Use the same diagonal as sewing.panel, including the last row.
    const add=(l,t)=>{p.addScaledVector(q.fromBufferAttribute(P,l),t);n.addScaledVector(q.fromBufferAttribute(N,l),t)};
    if(a+b<=1){add(k,1-a-b);add(k+1,a);add(k+C,b)}
    else{add(k+1,1-b);add(k+C,1-a);add(k+C+1,a+b-1)}
    return p.applyMatrix4(world).addScaledVector(n.applyNormalMatrix(normal),h);
  };
}
export function handwork(g,row,cut,spec){
  const [title,surface,hues,which,draft]=spec;
  const role=surface==='@'?null:surface,chart=surface==='@'&&needle(g,row,cut);
  const colours=hues.split(' ').map(hex=>textile('#'+hex,'floss',title));
  const all=[],strokes=[];
  if(role)g.traverse(o=>{
    if(o.material?.userData.role===role&&(o.geometry.userData.cut||o.geometry.type==='SphereGeometry'||o.geometry.type==='LatheGeometry'))all.push(o);
  });
  const pieces=role?(Array.isArray(which)?which.map(k=>all.at(k)):which?all.slice(0,which):all):[null];
  if(!pieces.length||role&&pieces.some(o=>!o))throw Error(row.n+' 找不到绣面 '+role);
  for(const [i,mesh] of pieces.entries()){
    const at=mesh?project(g,mesh):chart?(x,y,h)=>V(...chart.at(x,y,h)):(x,y,h)=>V(...cut.basis(x,y,h));
    const add=(f,c=0,r=3,dash=0)=>{
      const points=each(25,(_,t)=>{
        const [x,y,up=0]=f(t);
        return at(x,y,.001*r*(.66+.092*sin(PI*t))+.001*up);
      });
      let length=0;
      for(let j=1;j<points.length;j++)length+=points[j].distanceTo(points[j-1]);
      if(length>.003)strokes.push({mesh,points,length,c,r,dash});
    };
    const draw=(p,c=0,r=3,d=0)=>{
      const path=new T.CatmullRomCurve3(p.map(([u,v,h=0])=>V(u,v,h)));
      add(t=>path.getPoint(t).toArray(),c,r,d);
    };
    // One freehand path in the local chart, with optional return stitches.
    const line=(...xy)=>each(xy.length/2,i=>xy.slice(i*2,i*2+2));
    const pen=(...xy)=>draw(line(...xy)),light=(...xy)=>draw(line(...xy),1,2.4);
    const seam=(count,...xy)=>draw(line(...xy),1,2.45,count);
    const arc=(x,y,w,h,a=0,b=1,c=0,r=3,d=0)=>add(t=>[x+w*cos(tau*(a+t*(b-a))),y+h*sin(tau*(a+t*(b-a)))],c,r,d);
    const fork=(n=4,w=35,k=0,a=12,b=87)=>{
      add(t=>[50+k*sin(PI*t),a+(b-a)*t]);
      for(const s of [-1,1])each(n,(j,t)=>{
        const u=.105+.63*t,X=50+k*sin(PI*u),Y=a+(b-a)*u;
        draw([[X,Y],[X+s*w*.55,Y+5],[X+s*w,Y+12+4*t]],j%2,2.35);
      });
    };
    const glint=(x=33,y=28,w=14,h=12)=>{
      arc(x,y,w,h,.44,.76,0,3.15);
      arc(x,y,w*.67,h*.62,.45,.72,1,2.6);
    };
    const fan=(n,x,y,w,a,b,c=0)=>each(n,(j,t)=>{
      const q=t*2-1;
      add(f=>[x+q*w*(.06+.94*f),y+(a-y)*f+q*q*b*f+5*q*sin(PI*f)],(j+c)%2,2.38);
    });
    draft({add,draw,pen,light,seam,arc,fork,glint,fan,i,each,n:pieces.length});
  }
  const total=strokes.reduce((sum,p)=>sum+p.length,0);
  if(!total)throw Error(row.n+' 无有效绣线');
  // Keep the mesh small on the numerous repeated petals. Preserve longer
  // curves with extra samples per unit of travel on a large folded panel.
  for(const {mesh,points,length,c,r,dash} of strokes){
    const mat=colours[c%colours.length],rad=min(r*.001,length*.135);
    const spans=max(6,min(130,round(225*length/total)),round(length/.025));
    const guide=new T.CatmullRomCurve3(points);
    const m=dash?stitch(g,mat,points,dash,rad,.69,.004):
      cord(g,mat,guide.getPoints(min(24,max(4,round(spans*.65)))),rad,spans,false,6);
    if(m&&mesh?.userData.looseIndex!==undefined)m.userData.looseIndex=mesh.userData.looseIndex;
  }
  return title;
}

import * as T from "three";
import {put} from "./tailor.js";
import {crown as cut, ribbon as tie} from "./hat-shapes.js";
import {tint,thread} from "./head-finishes.js";

const {sin,cos,hypot,PI,abs,sqrt,max}=Math,tau=2*PI;

// Reparameterise the actual pattern instead of spacing the threads by row
// number. A pleat or a rolled brim can travel much farther than its neighbour.
// A moulded felt dome has no seam, a tailored crown has independent grain on
// each cut, and a straight band meets after a whole number of pattern repeats.
function weave(mesh,n,m,tile,layout,gores,phase){
  const g=mesh.geometry,{position:p,normal,uv}=g.attributes;
  const cols=n+1,dist=(i,j)=>hypot(p.getX(i)-p.getX(j),p.getY(i)-p.getY(j),p.getZ(i)-p.getZ(j));
  const u=new Float32Array(p.count),v=new Float32Array(p.count);
  let length=0;
  for(let j=0;j<=m;j++){
    for(let i=0;i<=n;i++){
      const k=j*cols+i;
      if(i)u[k]=u[k-1]+dist(k,k-1);
      if(j)v[k]=v[k-cols]+dist(k,k-cols);
    }
    length=max(length,u[j*cols+n]);
  }
  const repeat=max(1,Math.round(length/tile)),pitch=length/repeat;
  const scale=mesh.material.userData.repeat||1;
  // Use an azimuthal cut around the top. The pile on the button never narrows
  // to a single pixel, and the crown's centre is a continuous patch.
  if(layout==="dome"||layout==="base"){
    const apex=layout==="dome"?m*cols:0;
    for(let i=0;i<=n;i++){
      const a=(i/n-.5)*tau;
      for(let j=0;j<=m;j++){
        const k=i+j*cols,d=abs(v[k]-v[apex+i])/(tile*scale);
        uv.setXY(k,.35+d*sin(a),.27+d*cos(a));
      }
    }
  }else if(gores){
    // Duplicate just the shared boundary row of each gore. The surface
    // normals stay welded, the weave direction turns with the pattern.
    if(n%(gores*2))throw Error("Non-integral crown pattern");
    const w=n/gores,q=w+1,l=q*gores*(m+1),xyz=new Float32Array(3*l);
    const N=new Float32Array(3*l),UV=new Float32Array(2*l),indices=[];
    for(let f=0;f<gores;f++)for(let j=0;j<=m;j++){
      const center=j*cols+f*w+w/2;
      for(let i=0;i<=w;i++){
        const k=j*cols+f*w+i,b=(f*(m+1)+j)*q+i;
        xyz[3*b]=p.getX(k);xyz[3*b+1]=p.getY(k);xyz[3*b+2]=p.getZ(k);
        N[3*b]=normal.getX(k);N[3*b+1]=normal.getY(k);N[3*b+2]=normal.getZ(k);
        const x=(u[k]-u[center])/tile,y=(.37*v[k]+.63*v[center])/tile;
        UV[2*b]=x+phase+(f%2)*.5;UV[2*b+1]=y+.055;
        if(i<w&&j<m)indices.push(b,b+1,b+q,b+q,b+1,b+q+1);
      }
    }
    g.setIndex(indices);
    g.setAttribute("position",new T.BufferAttribute(xyz,3));
    g.setAttribute("normal",new T.BufferAttribute(N,3));
    g.setAttribute("uv",new T.BufferAttribute(UV,2));
    delete g.userData.cut;
  }else{
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const k=j*cols+i,line=u[j*cols+n];
      const s=line>.001?u[k]/line:i/n;
      uv.setXY(k,(phase+repeat*s)/scale,v[k]/(scale*pitch));
    }
  }
}

export function crown(parent,mat,profile,settings={}){
  const at=cut(parent,mat,profile,settings);
  const {tile,layout,gores,phase=.13,segments=96,rows=4*(profile.length-1)}=settings;
  const surface=parent.children.at(-1);
  if(tile)weave(surface,segments,rows,tile,layout,gores,phase);
  if(settings.dye){
    const w=gores?segments/gores:segments;
    tint(surface,(x,y,z,i)=>{
      const j=Math.floor(i/(w+1)),u=(i%(w+1)+w*Math.floor(j/(rows+1)))/segments;
      return settings.dye(tau*(u-.5),j%(rows+1)/rows,x,y,z);
    });
  }
  return at;
}

// One spindle-shaped stitch with a rounded, shaded entry and exit. Work in
// the trim's own frame so the line shortens with the crown at the top.
const axis=new T.Vector3(0,1,0);
let stitch;
function spool(){
  if(stitch)return stitch;
  const g=new T.SphereGeometry(1,7,6);
  const {position:p,uv}=g.attributes,colors=[];
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),a=tau*uv.getX(i);
    const l=1+.23*y*y+.064*cos(2*a+9*y);
    p.setXYZ(i,l*p.getX(i),y*(1.24-.24*y*y),l*p.getZ(i));
    const tone=1-.54*abs(y)**4-.083*(1-cos(2*a+9*y));
    colors.push(tone,tone**1.17,tone**1.35);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  stitch=g;
  return g;
}
export function dashes(parent,mat,n,at,r=.0026){
  const g=spool();
  for(let i=0;i<n;i++){
    const start=new T.Vector3(...at((i+.088)/n));
    const end=new T.Vector3(...at((i+.841)/n));
    const tangent=end.clone().sub(start),d=tangent.length();
    if(d<1e-7)continue;
    const mid=start.add(end).multiplyScalar(.5);
    const pin=put(parent,g,mat,mid.toArray());
    pin.scale.set(r,d*.5,r*.966);
    pin.quaternion.setFromUnitVectors(axis,tangent.normalize());
  }
}

// Work a slightly raised selvedge into each loop, using the existing ribbon
// surface as the pattern. The two sides are mirrored by the original mount.
export function ribbon(parent,mat,pos,scale,rot,tails=true){
  tie(parent,mat,pos,scale,rot,tails);
  const bow=parent.children.at(-1),edge=thread("#ffedc9");
  for(const fold of bow.children){
    if(!fold.isGroup)continue;
    const loop=fold.children[0],g=loop.geometry,{position:p}=g.attributes;
    const n=g.userData.cut.cols,m=p.count/n;
    tint(loop,(x,y,z,i)=>{
      const u=(i%n)/(n-1),t=Math.floor(i/n)/(m-1);
      const q=.738+.252*sin(t*2.12)+.025*cos(4*PI*u);
      return [q,q**1.14,q**1.35];
    });
    for(const side of [1,-1]){
      const points=[];
      for(let j=3;j<m-1;j++){
        const index=n*j+(side>0?8:32);
        const v=new T.Vector3().fromBufferAttribute(p,index);
        v.z+=.0018;
        points.push(v);
      }
      const curve=new T.CatmullRomCurve3(points);
      put(fold,new T.TubeGeometry(curve,32,.0027,6),edge);
    }
  }
}

// A cut thread or wire follows the surface at a prescribed resolution. Taper
// the actual section rather than reducing the opacity towards the ends.
export function strand(parent,mat,at,steps,r,loop=false,sides=6){
  const points=Array.from({length:loop?steps:steps+1},(_,i)=>new T.Vector3(...at(i/steps)));
  const path=new T.CatmullRomCurve3(points,loop);
  if(typeof r==="number")return put(parent,new T.TubeGeometry(path,steps,r,sides,loop),mat);
  const section=path.computeFrenetFrames(steps,loop);
  const p=[],uv=[],tri=[];
  for(let j=0;j<=steps;j++){
    const t=j/steps,o=path.getPointAt(t),n=section.normals[j],b=section.binormals[j],d=r(t);
    for(let i=0;i<=sides;i++){
      const a=i/sides*tau,k=j*(sides+1)+i;
      p.push(...o.clone().addScaledVector(n,-d*cos(a)).addScaledVector(b,d*sin(a)));
      uv.push(t,i/sides);
      if(j<steps&&i<sides)tri.push(k,k+sides+1,k+1,k+sides+1,k+sides+2,k+1);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);
  g.computeVertexNormals();
  const N=g.attributes.normal;
  for(let i=0;i<N.count;i+=sides+1){
    const n=new T.Vector3().fromBufferAttribute(N,i).add(new T.Vector3().fromBufferAttribute(N,i+sides)).normalize();
    N.setXYZ(i,...n);N.setXYZ(i+sides,...n);
  }
  if(!loop)g.userData.openCord=[steps,sides];
  return put(parent,g,mat);
}

// Ten independent planes meet on five polished creases. The chamfer is a
// separate closed backing so both sides of a dangling charm catch the light.
export function foldedStar(group,material,at,r,angle=0){
  const corners=Array.from({length:10},(_,i)=>{
    const a=i*PI/5,s=i%2?.493:.917;
    return new T.Vector2(-s*sin(a),s*cos(a));
  });
  const backing=new T.Shape(corners);
  backing.closePath();
  const rim=put(group,new T.ExtrudeGeometry(backing,{depth:.095,bevelSegments:2,bevelSize:.057,bevelThickness:.052}),material,at,[0,0,angle]);
  rim.scale.setScalar(r);
  const p=[],uv=[],color=[];
  for(let i=0;i<10;i++){
    const a=corners[i],b=corners[(i+1)%10];
    for(const [x,y,z,q] of [[0,0,.489,1],[a.x,a.y,.142,.89],[b.x,b.y,.142,.89]]){
      p.push(x,y,z);uv.push(.5+x*.5,.5+y*.5);color.push(q,q**1.29,q**1.84);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  g.setAttribute("color",new T.Float32BufferAttribute(color,3));
  g.computeVertexNormals();
  put(rim,g,material);
  return rim;
}

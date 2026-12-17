import * as T from "three";
import {put,ball} from "./tailor.js";
import {panel} from "./sewing.js";
import {crown,dashes,strand} from "./head-needlework.js";
import {finish,gold,thread,tint} from "./head-finishes.js";

const {PI,sin,cos,abs,sqrt,max}=Math,tau=PI*2;
const round=(x,p)=>Math.sign(x)*abs(x)**p;
const inset=(parent,at,angle,s=1)=>{
  const g=new T.Group();
  g.position.set(...at);g.rotation.set(...angle,"ZXY");g.scale.setScalar(s);
  parent.add(g);
  return g;
};

// Roll the ends of open wire sections back across their section plane.
// Use separate rim vertices so the cut end never flattens the side normals.
function endCaps(geo,n,m){
  const index=geo.index;
  if(!index||index.count!==6*n*m)return;
  const {position:p,uv,normal:N}=geo.attributes;
  if(p.count!==(n+1)*(m+1))return;
  const xyz=Array.from(p.array),norm=Array.from(N.array),st=Array.from(uv.array),faces=Array.from(index.array);
  for(const sign of [-1,1]){
    const first=sign===-1?0:n*(m+1),center=new T.Vector3(),normal=new T.Vector3();
    const v=i=>new T.Vector3().fromBufferAttribute(p,first+i);
    for(let j=0;j<m;j++)center.add(v(j));
    center.multiplyScalar(1/m);
    normal.crossVectors(v(0).sub(center),v(1).sub(center)).normalize().multiplyScalar(-sign);
    const k=xyz.length/3;
    xyz.push(...center);norm.push(...normal);st.push(.5,.5);
    for(let j=0;j<m;j++){
      const a=tau*j/m;
      xyz.push(...v(j));norm.push(...normal);st.push(.5+.48*cos(a),.5+.48*sin(a));
      const next=k+1+(j+1)%m;
      if(sign===-1)faces.push(k,k+1+j,next);
      else faces.push(k,next,k+1+j);
    }
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute("normal",new T.Float32BufferAttribute(norm,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(st,2));
  geo.setIndex(faces);
}

// Keep surface detail bound to the head catalogue. Tubes with a sewn or
// closed termination, and all geometry shared by the first five hats, are
// left alone. Cap before tinting so the baked arrays have identical lengths.
export function finished(cuts){
  for(const id of Object.keys(cuts)){
    const make=cuts[id];
    cuts[id]=group=>{
      make(group);
      group.traverse(o=>{
        if(!o.isMesh)return;
        const geo=o.geometry;
        if(geo.attributes.color)return;
        if(geo.type==="TubeGeometry"&&!geo.parameters.closed){
          const {tubularSegments,radialSegments}=geo.parameters;
          endCaps(geo,tubularSegments,radialSegments);
        }else if(geo.userData.openCord){
          endCaps(geo,...geo.userData.openCord);
        }
        if(geo.type!=="SphereGeometry")return;
        if(o.material.name.startsWith("Headwear pearl/")){
          const size=geo.parameters.radius;
          tint(o,(x,y,z)=>{
            const v=.5+.5*y/size;
            return [.856+.136*v,.756+.208*v,.785+.202*v];
          });
        }
      });
    };
  }
  return cuts;
}

// The small two-leaf mark is pressed into the leather or the underside of
// the clasp. Orient the two halves independently around their common root.
export function sprout(parent,where,r,material,angle=[0,0,0]){
  const g=inset(parent,where,angle,r);
  for(const s of [-1,1]){
    const half=inset(g,[0,0,0],[0,0,-s*.839]);
    const leaf=panel(half,material,12,10,(u,v)=>{
      const a=tau*u,w=sin(PI*v)**.65*(.55+.31*v);
      return [.407*w*cos(a),v*1.084,-.186*w*sin(a)];
    },.6,.7,true);
    tint(leaf,(x,y,z)=>[.683+.281*y,.547+.391*y,.328+.597*y]);
  }
  return g;
}

// One curved barrette viewed from the back. A thin spring sits between a
// cloth-covered plate and a folded tongue, with a rolled pivot at one end.
// The temple curvature and the anchor points depend on the individual pin.
export function barrette(parent,where,length,angles,dye,arch=.066){
  const g=inset(parent,where,angles,length);
  const trim=gold(),copper=finish("bronze","#995632"),brass=finish("brass","#dfad66");
  const pad=finish("ribbon",dye);
  const spine=t=>-arch*(2*t-1)**2;
  const blade=(mat,len,w,h,depth,flex)=>{
    const at=(u,t)=>{
      const a=tau*u,q=2*t-1,edge=sqrt(max(0,1-max(0,(abs(q)-.89)/.11)**2));
      return [len*(t-.5),w*edge*round(cos(a),.599),spine(t)+depth+h*edge*round(sin(a),.66)+flex*(1-q*q)];
    };
    const strip=panel(g,mat,16,36,at,.42,1.64,true);
    tint(strip,(x,y,z,i)=>{
      const d=abs(i%17-8)/8,q=.827+.169*cos(4*PI*d);
      return [q,q**1.173,q**1.36];
    });
    return at;
  };
  const fabric=blade(pad,1.089,.1,.041,.021,0);
  blade(brass,1,.069,.019,-.035,0);
  blade(copper,.878,.035,.006,-.064,-.009);
  const face=blade(brass,.915,.045,.013,-.117,.021);
  for(const s of [-1,1]){
    const u=s<0?.616:.884;
    strand(g,trim,t=>face(u,.055+.89*t),36,.0043);
    dashes(g,thread("#e8c896"),22,t=>fabric(s<0?.565:.935,.068+.864*t),.0058);
    const x=s*.421,z=spine(.921);
    ball(g,copper,[x,0,z-.063],[.042,.056,.049]);
    ball(g,brass,[x,0,z-.082],[.034,.065,.046]);
    ball(g,trim,[x,0,z-.123],[.02,.021,.011]);
    strand(g,copper,t=>[x+.02*(t-.5),.014*(t-.5),z-.134],3,.0034);
  }
  const pivot=put(g,new T.CylinderGeometry(.024,.024,.163,16),brass,[-.426,0,spine(.921)-.089]);
  for(const s of [-1,1]){
    const band=put(pivot,new T.TorusGeometry(.024,.004,6,16),trim,[0,s*.071,0]);
    band.rotation.x=PI/2;
  }
  sprout(g,[0,-.027,-.111],.061,copper,[0,PI,0]);
}

// A separate cotton lining follows the inside of the crown. Its base is
// rolled once over the bias binding, then topstitched on the inside.
export function lining(parent,{rx,rz,y,high,color,edge,seams=6,roll=.024,offset=0}){
  const cloth=finish("twill",color),tape=finish("ribbon",edge),seam=thread(edge);
  const at=crown(parent,cloth,[
    [y+high,0,0],[y+high*.906,rx*.493,rz*.493],
    [y+high*.644,rx*.811,rz*.811],[y+high*.299,rx*.963,rz*.963],
    [y,rx,rz],[y-.38*roll,rx+roll*.73,rz+roll*.73],[y+1.094*roll,rx+1.86*roll,rz+1.86*roll]
  ],{segments:96,rows:20,tile:.768,layout:"base",
    shape:([x,h,z],a,t)=>{
      const fold=1-.018*max(0,cos(seams*a))**8*sin(PI*t);
      return [x*fold,h,z*fold+offset*(1-t)**2];
    },
    dye:(a,t)=>{
      const w=.51+.47*t-.104*max(0,cos(seams*a))**7;
      return [w,w**1.133,w**1.208];
    }});
  for(let j=0;j<seams;j++)strand(parent,seam,t=>at(j/seams,.022+.659*t),19,.0033);
  strand(parent,tape,t=>at(t,.687),85,roll*.442,true,8);
  dashes(parent,thread("#eed4b3"),64,t=>at(t,.593),.00293);
  const disc=ball(parent,tape,[0,y+high-.016,offset],[.081,.011,.069]);
  disc.rotation.x=.021;
  sprout(parent,[0,y+high-.028,offset-.023],.049,thread("#eac89b"),[PI/2,0,0]);
}

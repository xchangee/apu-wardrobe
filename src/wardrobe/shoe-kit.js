// Curved lasts in the lamb's rest pose. Keep each foot and all of its trim in
// one group so the rig can assign the correct knee, ankle and toe weights.
import * as T from 'three';
import {solid,put,shade} from './tailor.js';
import {panel,sew} from './sewing.js';
import {finish,measure,sizeUV} from './shoe-materials.js';
import {makeSole} from './shoe-soles.js';

const {PI,sin,cos,pow,sign,abs}=Math, tau=2*PI;
const sp=(x,e)=>sign(x)*pow(abs(x),e);
const mix=(a,b,t)=>a+(b-a)*t;
const mat=(color,roughness=.46,metalness=0)=>solid(color,roughness,metalness);
// Welt height, cross-section exponent, toe length adjustment, fullness.
const lasts={
  runner:[.077,.86,.014,.001], boot:[.070,.78,.004,.002],
  flat:[.050,.91,-.004,-.004], puff:[.062,.84,.009,.004],
  classic:[.062,.83,0,0]
};

// Keep a generous opening for the animated ankle. Above the visible vamp
// the counters dip below the heel, while a sock has a quiet scalloped edge.
function neckline(id,a){
  const side=sin(a)**2,back=.5-.5*cos(a);
  switch(id){
    case 'rally': case 'skate': case 'court':return -.029-.027*side+.012*back;
    case 'orbit': case 'trek':return -.008-.016*side+.003*back;
    case 'oxford': case 'tartan':return -.031-.022*side+.009*back;
    case 'loafer':return -.039-.024*side+.007*back;
    case 'ballet': case 'fraise':return -.014+.004*cos(20*a);
    case 'pearl': case 'iris': case 'meadow':return -.012+.005*cos(16*a);
    case 'lotus':return -.022+.007*cos(4*a);
    case 'tabby': case 'cub': case 'panda':return -.025-.01*side;
    default:return 0;
  }
}

function last(g,s,spec,id){
  const {shape='classic'}=spec;
  const [low,e,dz,dw]=lasts[shape];
  const base=spec.upper();
  // Width and front/back depths measured from the same ankle centre.
  const rows=[
    [.041,.191,-.223,.362],[.055,.199,-.230,.371],[.074,.205,-.234,.378],
    [.103,.208,-.237,.382],[.128,.207,-.237,.380],[.150,.204,-.236,.374],
    [.168,.201,-.235,.365],[.181,.198,-.234,.356],[.196,.194,-.233,.340],
    [.212,.190,-.232,.320],[.227,.185,-.231,.297],[.245,.180,-.230,.270],
    [.265,.175,-.228,.245],[.280,.173,-.227,.232],[.295,.172,-.225,.225],
    [.315,.172,-.223,.221],[.353,.173,-.219,.217],[.381,.172,-.215,.213],
    [.397,.165,-.206,.206],[.404,.155,-.192,.192],[.405,.145,-.177,.177]
  ].map(([y,w,b,f])=>{
    const scale=1-T.MathUtils.smoothstep(y,.135,.314);
    return [y,w+dw*scale,b,f+dz*scale];
  });
  const contour=(a,y,w,b,f,off=0)=>{
    const drop=y>.283?neckline(id,a)*T.MathUtils.smoothstep(y,.283,.405):0;
    return [(w+off)*sp(sin(a),e),y+drop,(b+f)*.5+((f-b)*.5+off)*sp(cos(a),e)];
  };
  function p(a,y,off=0){
    const i=rows.findIndex(r=>r[0]>=y);
    const j=i<0?rows.length-1:Math.max(1,i),l=rows[j-1],h=rows[j];
    const t=T.MathUtils.clamp((y-l[0])/(h[0]-l[0]),0,1);
    return contour(a,y,mix(l[1],h[1],t),mix(l[2],h[2],t),mix(l[3],h[3],t),off);
  }
  const patch=(material,sample,nu=32,nv=8,depth=.009,us=.68,vs=.22,wrapped=false)=>{
    const mesh=panel(g,material,nu,nv,sample,us,vs,wrapped);
    measure(mesh,wrapped);
    return depth?sew(mesh,depth,{steps:4}):mesh;
  };
  function cord(material,curve,radius=.004,steps=32,closed=false){
    const points=Array.from({length:closed?steps:steps+1},(_,i)=>new T.Vector3(...curve(i/steps)));
    const path=new T.CatmullRomCurve3(points,closed);
    const n=radius>.008?12:8;
    const geometry=new T.TubeGeometry(path,steps,radius,n,closed);
    if(!closed){
      const idx=Array.from(geometry.index.array),end=steps*(n+1);
      for(let i=1;i<n-1;i++)idx.push(0,i,i+1,end,end+i+1,end+i);
      geometry.setIndex(idx);
    }
    return sizeUV(put(g,geometry,material),path.getLength(),tau*radius,closed);
  }
  // A short domed thread enters each needle hole. Distribute by measured
  // arc length so the stitches stay even through a curved toe and corners.
  function stitch(material,curve,count=20,radius=.0022){
    const samples=count*4,P=[],D=[0],positions=[],colors=[],triangles=[],uv=[];
    for(let i=0;i<=samples;i++){
      const point=new T.Vector3(...curve(i/samples));P.push(point);
      if(i)D[i]=D[i-1]+point.distanceTo(P[i-1]);
    }
    let q=1;
    function sample(t){
      const d=t*D[samples];
      while(q<samples&&D[q]<d)q++;
      return P[q-1].clone().lerp(P[q],(d-D[q-1])/Math.max(1e-8,D[q]-D[q-1]));
    }
    // Catch the actual middle of each stitch on tight turns. A slight
    // slant follows the awl, and both ends curl down through the panel.
    const sides=5;
    const steps=[[.03,-1.03,.53,.23],[.129,.08,.96,.82],[.5,.51,1,1],
      [.871,.08,.96,.82],[.97,-1.03,.53,.23]];
    for(let i=0;i<count;i++){
      const row=steps.map(([f])=>sample((i+f)/count));
      const tangent=row.at(-1).clone().sub(row[0]).normalize();
      const a=row[2],rise=T.MathUtils.smoothstep(a.y,.13,.243)*(1-T.MathUtils.smoothstep(a.y,.25,.32));
      const up=new T.Vector3(1.78*a.x,.47*Math.max(0,a.z)*rise,a.z-.06);
      const side=tangent.clone().cross(up).normalize();
      up.crossVectors(side,tangent).normalize();
      for(let j=0;j<steps.length;j++){
        const [f,h,w,light]=steps[j];
        const center=row[j].addScaledVector(up,radius*h).addScaledVector(side,(f-.5)*radius*.81);
        for(let l=0;l<sides;l++){
          const t=tau*l/sides+.29*(f-.5);
          const point=center.clone().addScaledVector(up,w*radius*.89*cos(t)).addScaledVector(side,w*radius*sin(t));
          const m=positions.length/3,k=l===sides-1?m-l:m+1;
          const value=light*(.876+.124*cos(t));
          positions.push(...point);colors.push(value,value,value);uv.push(f,l/sides);
          if(j<steps.length-1)triangles.push(m,k,m+sides,k,k+sides,m+sides);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(triangles);geo.computeVertexNormals();
    return put(g,geo,material);
  }
  function mount(position,rotation=[0,0,0]){
    const sub=new T.Group();sub.position.set(...position);sub.rotation.set(...rotation);g.add(sub);return sub;
  }
  // Rim turns inwards to meet the shadowed lining around the ankle.
  const round=(material,profile,scale=1,segments=72)=>{
    const mesh=panel(g,material,segments,profile.length-1,(u,v)=>{
      const [y,w,b,f]=profile[Math.round(v*(profile.length-1))];
      return contour(tau*(u-.5),y,w,b,f);
    },1.94,scale,true);
    return measure(mesh,true,profile===rows);
  };
  const shaft=round(base,rows,.53,120);
  shade(shaft,(x,y,z)=>1-.18*Math.exp(-(((y-low)/.015)**2))-.105*T.MathUtils.smoothstep(y,.27,.375)
    -.085*T.MathUtils.smoothstep(y,.357,.385)*(1-T.MathUtils.smoothstep(y,.387,.402)));
  // A turned edge, a second line of stitching and a profiled lining. The
  // opening darkens with depth and remains a real recess from above.
  const [kind,tint,trim,thread]=spec.inside;
  const inside=round(finish(kind,tint),[rows.at(-1),[.402,.142,-.175,.175],[.395,.139,-.17,.17],
    [.385,.137,-.168,.168],[.363,.134,-.163,.163],[.328,.129,-.155,.155],
    [.283,.122,-.147,.147],[.255,.107,-.131,.131],[.243,.081,-.105,.105],
    [.237,0,0,0]],.22,120);
  shade(inside,(x,y)=>.11+.84*T.MathUtils.smoothstep(y,.262,.411));
  const fleeced=['cub','penguin','panda','tabby'].includes(id);
  const socks=['ballet','pearl','fraise','meadow','iris'].includes(id);
  const pipeSurface=id==='frog'?'moulded':kind==='lining'?'calf':fleeced?'plush':'jersey';
  const piping=finish(pipeSurface,trim);
  if(fleeced){
    // A rolled plush binding, tucked into the lining all the way round.
    cord(piping,t=>p(t*tau,.399,.003),.0124,104,true);
  }else if(socks){
    const hem=finish('rib',id==='iris'?'#e2cdec':'#fff1dc');
    patch(hem,(u,v)=>p(tau*(u-.5),.364+.034*v,.0025+.004*sin(v*PI)),144,6,.006,1,.1,true);
    cord(piping,t=>p(t*tau,.396,.003),.0038,160,true);
    cord(hem,t=>p(t*tau,.364,.002),.0031,136,true);
  }else{
    const smooth=kind==='lining'||id==='frog';
    cord(piping,t=>p(t*tau,.4015,.001),smooth?.0048:.008,108,true);
  }
  if(id==='frog')cord(finish('moulded',thread),t=>p(t*tau,.383,.0004),.00285,96,true);
  else if(thread)stitch(finish('thread',thread),t=>p(t*tau,.378,.0006),62,.0016);
  // A thin outsole follows the midsole around the outside and under the foot.
  const wide=.213+dw,front=.390+dz,heel=-.243;
  const ring=(y,r)=>[y,wide+r,heel-r,front+r];
  const y0=shape==='flat'?.014:.020;
  const soleP=(a,t,off=0)=>contour(a,mix(y0,low,t),wide,heel,front,off);
  makeSole({g,spec,id,round,cord,stitch,soleP,ring,low,y0,front,heel});
  spec.make({g,s,base,p,soleP,low,mat,patch,cord,stitch,mount});
}
export function makePair(spec,id){
  const pair=new T.Group();
  for(const s of [-1,1]){
    const g=new T.Group();
    g.position.x=.008+s*.224;
    g.rotation.y=s*.045;
    pair.add(g);
    last(g,s,spec,id);
  }
  return pair;
}

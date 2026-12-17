import * as T from 'three';
import {fibres} from './city-fabric.mjs';
import {textile} from './city-drape.js';
import {stitch,floss,facing,tau,sp,blend,mix,sides,ease} from './city-seams.js';
const {PI,sin,cos,min,max,abs,pow}=Math;
export const continuousBibs=new Set([22,188,316,328,361,370,389,412,415,421,439,461,466,476,498,499,504,517,522,525,530,538,543,547,562,565]);

// A single connected pair of shorts. The original bodice's bottom course
// is shared verbatim. Each side continues through 64 outer columns then
// meets the same 32-column gusset. No intervening horizontal opening.
export function joinShorts(g,piece,row,cut,holes=[]){
  const {finish,n,dye}=row,{basis,bottom}=cut;
  const tile=fibres[finish.fabric][1];
  const across=tile*Math.round(3.279/tile),half=across*.5;
  const inseam=tile*Math.round(2.459/tile)-half;
  const src=piece.geometry,{position:P,color:C}=src.attributes;
  const cols=128,levels=40,stride=129,count=P.count;
  if(count!==stride*(levels+1)||cut.open)throw Error('Unexpected bib topology');
  const out=new T.BufferGeometry(),points=[],rgb=[],uv=[],faces=[...src.index.array];
  const edges=[],pairs=[];
  const vertex=(p,u,v,light=1)=>{
    const k=points.length/3;
    points.push(...p);uv.push(u,v);rgb.push(light,light,light);
    return k;
  };
  for(let j=0;j<=levels;j++){
    pairs.push([j*stride,j*stride+cols]);
    for(let i=0;i<=cols;i++){
      const k=j*stride+i;
      vertex([P.getX(k),P.getY(k),P.getZ(k)],across*i/cols,P.getY(k),C.getX(k));
    }
  }
  edges.push(Array.from({length:128},(_,i)=>levels*stride+127-i));
  // Continuous rompers keep the sleeve openings cut into the upper panel.
  for(const loop of holes)edges.push(loop.slice());
  const rolled=n<=360||n===517||n===525||n===530;
  const pitch=bottom-.267;
  const rear=basis(PI,0),front=basis(0,0);
  const centre=t=>[0,mix(rear[1],front[1],t)-.012*sin(t*PI),mix(rear[2],front[2],t)];
  const gusset=Array.from({length:31},(_,i)=>{
    const t=(i+1)/32,p=centre(t);
    return vertex(p,-inseam*t,p[1],.734);
  });
  const bias=textile(dye,finish.fabric,'裤脚翻边');
  const thread=floss(n===361?'#ffedce':blend(dye,'#fff0d0',n===389?.093:.33));
  for(const sign of sides){
    const leg=new T.Group();leg.scale.x=sign;g.add(leg);
    function position(u,t,h=0){
      const a=tau*(u-1/12),s=sin(a),z=sp(cos(a),.807);
      const inner=s>=0?sp(s,.841):-(max(0,1-abs(z)**5.6)**.219);
      const p=u<=2/3?basis(sign*u*PI*1.5,0):centre(u*3-2);
      const k=ease(t,.078,1.02);
      const puff=(n===547?.047*sin(t*PI)-.015*(1-t):0)+(n===499?(.028+.01*sin(18*a))*sin(t*PI)-.019*(1-t):0)+.011*sin(t*PI)+.0038*sin(a*6+.56)*sin(PI*t);
      const X=mix(.274+.259*inner,abs(p[0]),k)+(puff+h)*inner;
      const Y=mix(.258+.049*max(0,-inner)**5+.004*sin(a*3+sign),p[1],t);
      const Z=mix(.409*z,p[2],k)+z*(h+puff);
      return [max(.005*(1-t),X),Y,Z];
    }
    const rows=12;
    let prev=[];
    for(let j=0;j<=rows;j++){
      const path=[];
      for(let i=0;i<96;i++){
        const t=j/rows,u=i/96;
        if(j===rows){
          path.push(i<=64?64+sign*i:gusset[i-65]);
        }else{
          const [x,y,z]=position(u,t);
          const wash=1-.168*(1-ease(x,.008,.057))-.057*(1-ease(t,0,.167));
          path.push(vertex([x*sign,y,z],half+sign*(half*min(1,i/64)+inseam*max(0,i-64)/32),y,wash));
        }
      }
      if(!j)edges.push(sign===1?path:[...path].reverse());
      else for(let i=0;i<96;i++){
        const k=(i+1)%96;
        const a=prev[i],b=prev[k],c=path[i],d=path[k];
        if(sign>0)faces.push(a,b,c,c,b,d);
        else faces.push(a,c,b,c,d,b);
      }
      prev=path;
    }
    const turn=(u,t,h=0)=>{
      const p=position(u,((rolled?.064:.045)*t)/pitch,(rolled?.011:.006)+(rolled?.018:.007)*sin(PI*t)+h);
      p[1]-=.006*(1-t);
      return p;
    };
    facing(leg,bias,turn,.022,.049,{cols:96,rows:5,cx:.277});
    stitch(leg,thread,u=>turn(u,.644,.003),n===361?32:48,n===361?.0041:.0025);
  }
  // Smooth normals before extruding the wrong side, including the UV cut.
  out.setAttribute('position',new T.Float32BufferAttribute(points,3));
  out.setIndex(faces);
  out.computeVertexNormals();
  const normals=Array.from(out.attributes.normal.array),index=[...faces];
  const vec=(array,i)=>new T.Vector3().fromArray(array,i*3);
  for(const [a,b] of pairs){
    const normal=vec(normals,a).add(vec(normals,b)).normalize().toArray();
    normals.splice(3*a,3,...normal);normals.splice(3*b,3,...normal);
  }
  const size=points.length/3,depth=finish.depth*.001;
  const surface=i=>vec(points,i),normal=i=>vec(normals,i);
  for(let i=0;i<size;i++){
    const p=surface(i),d=normal(i),r=depth*(.674+.326*ease(p.y,bottom-.016,bottom+.09));
    if(p.y>.545&&i<count)d.set(p.x,0,p.z).normalize();
    if(abs(p.x)<.065&&p.y<bottom+.002)d.lerp(new T.Vector3(0,-1,0),.375);
    vertex(p.addScaledVector(d,-r).toArray(),uv[i*2],uv[i*2+1],.64*rgb[3*i]);
    normals.push(...normal(i).negate());
  }
  for(let i=0;i<faces.length;i+=3)index.push(size+faces[i],size+faces[i+2],size+faces[i+1]);
  for(const [idx,loop] of edges.entries()){
    let pre=loop;
    for(let j=1;j<=5;j++){
      const phi=j*PI/5,r=depth*(idx===0?1:.674);
      const next=loop.map((id,k)=>{
        if(j===5)return id+size;
        const tangent=surface(loop[(k+1)%loop.length]).sub(surface(loop[(k+loop.length-1)%loop.length])).normalize();
        const N=idx===0?surface(id).setY(0).normalize():normal(id),turn=tangent.cross(N).normalize();
        const p=surface(id).addScaledVector(N,-r*(1-cos(phi))*.5).addScaledVector(turn,r*.37*sin(phi));
        normals.push(...N.multiplyScalar(cos(phi)).addScaledVector(turn,sin(phi)).normalize());
        return vertex(p.toArray(),uv[id*2],uv[id*2+1]+.5*r*phi,1-.067*j);
      });
      for(let i=0;i<loop.length;i++){
        const b=(i+1)%loop.length;
        index.push(pre[i],next[i],pre[b],pre[b],next[i],next[b]);
      }
      pre=next;
    }
  }
  // The two gusset charts share their positions and smoothed normals.
  // Separate texture indices at the inner leg only after turning the shell.
  // This prevents interpolation through a complete fabric tile at a seam.
  const redirects=new Map(),outerCount=faces.length;
  const fork=(i,u)=>{
    const label=i+'/'+u;
    if(redirects.has(label))return redirects.get(label);
    const k=vertex(surface(i).toArray(),u,uv[2*i+1],rgb[3*i]);
    normals.push(...normal(i));redirects.set(label,k);return k;
  };
  for(let k=0;k<index.length;k+=3){
    const right=k<2*outerCount && k%outerCount>=src.index.count+(outerCount-src.index.count)/2;
    for(let m=k;m<k+3;m++){
      const i=index[m],old=i<size?i:i-size;
      if(right&&old>=count&&old<count+31)index[m]=fork(i,across-uv[2*i]);
    }
    const values=index.slice(k,k+3).map(i=>uv[i*2]);
    const lo=min(...values),hi=max(...values);
    if(hi-lo<across*.34)continue;
    for(let m=k;m<k+3;m++){
      const i=index[m],u=uv[i*2];
      if(lo<-.01||hi>across+.01){
        if(abs(u-half)<.0001)index[m]=fork(i,lo<-.01?-inseam:across+inseam);
      }else if(u<across*.15)index[m]=fork(i,u+across);
    }
  }
  for(const [name,data,dim] of [['position',points,3],['normal',normals,3],['uv',uv,2],['color',rgb,3]])
    out.setAttribute(name,new T.Float32BufferAttribute(data,dim));
  out.setIndex(index);
  out.userData={grain:true,pileCount:faces.length};
  piece.geometry=out;
}

// Insert a panel along an oblique seam. Cut the shell at the crossing
// of each mesh edge and reuse the point for BOTH colours. Keep the same
// normals and grain on the two returns, including at the sleeve openings.
import * as T from 'three';
import {textile} from './city-drape.js';
import {melonRadius} from './city-forms.js';
export const danxia=[.151,.413,.678];
export const strata=(a,v)=>v-.255*Math.sin(a)-.043*Math.sin(3*a+.18)*Math.sin(Math.PI*v)+.018*Math.cos(5*a-2*v);
export function insertPanels(body,n,at,openings=[]){
  const fabric=n===559?'plush':'velvet',field=n===559?strata:melonRadius;
  const stops=n===559?danxia:[1];
  const pieces=n===559?[
    ['#c46023','赭橙坡脚'],['#858566','灰绿岩层'],['#fbb857','杏黄斜片'],null
  ]:[['#fe9828','杏橙弧形内衬'],null];
  const geo=body.geometry;
  const data=Object.entries(geo.attributes).map(([k,v])=>[k,v.itemSize,Array.from(v.array)]);
  const values=Array.from({length:geo.attributes.position.count},(_,k)=>field(...at(k)));
  // End a diagonal colour seam at an existing stitch around each
  // armhole. Otherwise the new edge point has no corresponding sleeve
  // vertex, and can form a crack after weighting or exporting.
  for(const ring of openings){
    for(const level of stops){
      for(let j=0;j<ring.length;j++){
        const a=ring[j],b=ring[(j+1)%ring.length];
        if((values[a]-level)*(values[b]-level)<0){
          values[Math.abs(values[a]-level)<Math.abs(values[b]-level)?a:b]=level;
        }
      }
    }
  }
  const crossed=new Map(),panels=pieces.map(()=>[]);
  function cut(a,b,level){
    if(values[a]===level)return a;
    if(values[b]===level)return b;
    if(a>b)[a,b]=[b,a];
    const key=a+'-'+b+':'+level;
    if(crossed.has(key))return crossed.get(key);
    const t=(level-values[a])/(values[b]-values[a]);
    for(const [k,dim,v] of data){
      const start=v.length;
      for(let i=0;i<dim;i++)v.push((1-t)*v[a*dim+i]+t*v[b*dim+i]);
      if(k==='normal'){
        const len=Math.hypot(v[start],v[start+1],v[start+2]);
        for(let i=start;i<v.length;i++)v[i]/=len;
      }
    }
    const i=values.push(level)-1;
    crossed.set(key,i);return i;
  }
  const fill=(index,polygon)=>{
    for(let j=2;j<polygon.length;j++)panels[index].push(polygon[0],polygon[j-1],polygon[j]);
  };
  const I=geo.index.array;
  for(let k=0;k<I.length;k+=3){
    let remaining=[I[k],I[k+1],I[k+2]];
    for(let i=0;i<stops.length&&remaining.length;i++){
      const split=stops[i],low=[],high=[];
      for(let j=0;j<remaining.length;j++){
        const a=remaining[j],b=remaining[(j+1)%remaining.length];
        if(values[a]<=split)low.push(a);
        if(values[a]>=split)high.push(a);
        if((values[a]-split)*(values[b]-split)<0){
          const x=cut(a,b,split);low.push(x);high.push(x);
        }
      }
      fill(i,low);remaining=high;
    }
    fill(stops.length,remaining);
  }
  for(const [name,dim,array] of data)geo.setAttribute(name,new T.Float32BufferAttribute(array,dim));
  for(let i=0;i<pieces.length;i++){
    const part=pieces[i],mesh=part?geo.clone():geo;
    mesh.setIndex(panels[i]);
    mesh.userData={...geo.userData,pileCount:panels[i].length};
    if(part)body.parent.add(new T.Mesh(mesh,textile(part[0],fabric,part[1])));
  }
  if(typeof document==='undefined')geo.userData.checkFullIndex=panels.flat();
}

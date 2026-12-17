// A turned edge has its own narrow facing. Splitting along the exact
// pattern edge prevents an embroidered pixel from crossing onto the lining.
import * as T from 'three';
import {put} from './tailor.js';
import {sew} from './sewing.js';
export function faceAndLining(piece,lining,depth,options,stamp){
  const geom=piece.geometry,front=geom.index.array.slice();
  sew(piece,depth,options);
  const outer=new T.BufferGeometry(),n=geom.userData.faceVertices;
  for(const [name,attribute] of Object.entries(geom.attributes))
    outer.setAttribute(name,new T.BufferAttribute(attribute.array.slice(0,n*attribute.itemSize),attribute.itemSize));
  outer.setIndex(new T.BufferAttribute(front,1));
  outer.userData.pileCount=front.length;
  stamp(outer);
  const reverse=put(piece.parent,geom,lining);
  geom.setIndex(Array.from(geom.index.array.subarray(front.length)));
  geom.userData.pileCount=0;
  piece.geometry=outer;
  return reverse;
}

// A split front has the chart seam at centre back. Never interpolate from
// u=1 to u=0 across a single triangle (the whole design would reappear).
export function splitChartBack(geom,cols,rows){
  const stride=cols+1,count=geom.attributes.position.count,mid=cols/2;
  for(const [name,attr] of Object.entries(geom.attributes)){
    const c=attr.itemSize,buf=new Float32Array((count+rows+1)*c);
    buf.set(attr.array);
    for(let j=0;j<=rows;j++){
      const k=(j*stride+mid)*c;
      buf.set(attr.array.subarray(k,k+c),(count+j)*c);
      if(name==='uv'){
        buf[k]=1;buf[(count+j)*c]=0;
      }
    }
    geom.setAttribute(name,new T.BufferAttribute(buf,c));
  }
  const index=geom.index.array;
  for(let i=0;i<index.length;i+=3){
    const a=index[i]%stride,b=index[i+1]%stride,c=index[i+2]%stride;
    if(Math.min(a,b,c)!==mid)continue;
    for(let j=i;j<i+3;j++)if(index[j]%stride===mid)index[j]=count+Math.floor(index[j]/stride);
  }
}

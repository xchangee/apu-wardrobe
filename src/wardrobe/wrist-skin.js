// The outer sleeve and the reversed lining share the same courses from
// armhole to wrist. Measuring only the distance to the nearest point is
// ambiguous below the armpit, where two sides are only a few threads apart.
export function sewnRun(mesh){
  const tag=mesh.userData.sleevePart;
  if(!tag)return null;
  if(tag==='band')return ()=>1;
  const g=mesh.geometry,n=g.userData.cut.cols,rows=g.attributes.position.count/n-1;
  return (k,x,y,z,estimate)=>{
    const v=Math.floor(k/n)/rows;
    const t=tag==='lining'?1-v:v;
    const u=Math.min(1,t/.937);
    const c=Math.cos(2*Math.PI*(k%n)/(n-1));
    const blend=Math.min(1,Math.max(0,(c+.72)/.63))*Math.min(1,Math.max(0,(.82-c)/.48));
    const weight=t+(u*u*(3-2*u)-t)*Math.min(1,Math.max(0,(c+.91)/.27));
    // The shorter inner panel can otherwise overtake the shell as
    // the wearer reaches forward. Keep the two sewn ends coincident.
    const inside=tag==='lining';
    const travel=inside?Math.min(1,.42+t):1;
    const run=blend?weight+(estimate(x,y,z)-weight)*blend*blend*(3-2*blend)*travel:weight;
    if(!inside)return run;
    const underarm=Math.max(0,1-(c+1)/.32);
    return run-.20*run*(1-run)*underarm;
  };
}

import {Triangle,Vector3} from 'three';

// A narrow piping can be on the returning slope of the sleeve, far from
// where a straight-line arm weight would put it. Transfer the skin of
// the actual triangle under each needle point. The pattern is an ordered
// grid so a small tree of rectangular pieces suffices for the projection.
function onCloth(g,rows){
  const {position:p,skinIndex,skinWeight}=g.attributes;
  const I=skinIndex.array,W=skinWeight.array,n=g.userData.cut.cols;
  const branch=(x,y,w,h)=>{
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,f=Infinity,a=-Infinity;
    let left,right;
    if(w*h<=4){
      for(let j=y;j<=y+h;j++)for(let i=x;i<=x+w;i++){
        const k=(j*n+i)*3,x0=p.array[k],y0=p.array[k+1],z0=p.array[k+2];
        if(x0<l)l=x0;if(x0>r)r=x0;if(y0<b)b=y0;if(y0>t)t=y0;if(z0<f)f=z0;if(z0>a)a=z0;
      }
    }else{
      if(w>h){
        const j=w>>1;
        left=branch(x,y,j,h);right=branch(x+j,y,w-j,h);
      }else{
        const j=h>>1;
        left=branch(x,y,w,j);right=branch(x,y+j,w,h-j);
      }
      l=Math.min(left.l,right.l);r=Math.max(left.r,right.r);b=Math.min(left.b,right.b);
      t=Math.max(left.t,right.t);f=Math.min(left.f,right.f);a=Math.max(left.a,right.a);
    }
    return {l,r,b,t,f,a,x,y,w,h,left,right};
  };
  const root=branch(0,0,n-1,rows);
  const point=new Vector3(),near=new Vector3(),tri=new Triangle();
  const bound=m=>{
    const x=Math.max(0,m.l-point.x,point.x-m.r);
    const y=Math.max(0,m.b-point.y,point.y-m.t);
    const z=Math.max(0,m.f-point.z,point.z-m.a);
    return x*x+y*y+z*z;
  };
  let best;
  const test=(i,j,k)=>{
    tri.setFromAttributeAndIndices(p,i,j,k);
    tri.closestPointToPoint(point,near);
    const d=near.distanceToSquared(point);
    if(d>=best.d)return;
    if(!tri.getBarycoord(near,best.uv))return;
    best.d=d;best.i=i;best.j=j;best.k=k;best.I=I;best.W=W;
  };
  const visit=m=>{
    if(m.left){
      const dl=bound(m.left),dr=bound(m.right);
      if(dl<dr){
        if(dl<best.d)visit(m.left);
        if(dr<best.d)visit(m.right);
      }else{
        if(dr<best.d)visit(m.right);
        if(dl<best.d)visit(m.left);
      }
    }else{
      for(let y=m.y;y<m.y+m.h;y++)for(let x=m.x;x<m.x+m.w;x++){
        const i=y*n+x;
        test(i,i+1,i+n);test(i+n,i+1,i+n+1);
      }
    }
  };
  return (x,y,z,result)=>{
    point.set(x,y,z);best=result;
    if(bound(root)<best.d)visit(root);
  };
}

export function needleWeights(shell,band){
  const n=shell.userData.cut.cols;
  const top=onCloth(shell,shell.attributes.position.count/n-1),edge=onCloth(band,8);
  const best={uv:new Vector3(),d:0},bones=new Uint16Array(12),values=new Float64Array(12);
  let count=0;
  function collect(i,scale){
    const {W,I}=best;
    for(let k=4*i;k<4*i+4;k++){
      const value=W[k]*scale;
      if(value<=1e-8)continue;
      let j=0;while(j<count&&bones[j]!==I[k])j++;
      if(j===count){count++;bones[j]=I[k];values[j]=0}
      values[j]+=value;
    }
  }
  return (x,y,z,indices,weights,k)=>{
    best.d=.073**2;
    top(x,y,z,best);edge(x,y,z,best);
    if(best.d>=.073**2)return false;
    count=0;collect(best.i,best.uv.x);collect(best.j,best.uv.y);collect(best.k,best.uv.z);
    let sum=0,channels=Math.min(4,count);
    for(let i=0;i<channels;i++){
      let v=0;
      for(let j=1;j<count;j++)if(values[j]>values[v])v=j;
      indices[k+i]=bones[v];weights[k+i]=values[v];
      sum+=values[v];values[v]=-1;
    }
    for(let i=0;i<channels;i++)weights[k+i]/=sum;
    return !!channels;
  };
}

// A thread is round. Weight its centre line, not opposite sides of the yarn
// independently. Likewise give both faces of a ribbon the same motion.
export function threadAnchor(obj,p){
  const geo=obj.geometry,meta=geo.userData;
  const P=new Vector3(),Q=new Vector3();
  if(meta.stitchSpan){
    const n=meta.stitchSpan;
    return i=>{
      const k=i-i%n;
      return P.fromBufferAttribute(p,k).lerp(Q.fromBufferAttribute(p,k+n-1),.5);
    };
  }
  if(geo.isTubeGeometry||geo.type==='TubeGeometry'){
    const n=geo.parameters.radialSegments;
    return i=>{
      const k=i-i%(n+1);
      if(k===i){
        P.set(0,0,0);
        for(let j=0;j<n;j++)P.add(Q.fromBufferAttribute(p,k+j));
        P.multiplyScalar(1/n);
      }
      return P;
    };
  }
  if(meta.faceVertices&&meta.cut?.wrapped){
    const length=meta.faceVertices,cols=meta.cut.cols;
    const half=(p.count-2*length)/2;
    return i=>{
      if(i<length)return P.fromBufferAttribute(p,i);
      if(i<2*length)return P.fromBufferAttribute(p,i-length);
      const k=i-2*length;
      return P.fromBufferAttribute(p,k<half?k%cols:length-1-(k-half)%cols);
    };
  }
  return i=>P.fromBufferAttribute(p,i);
}

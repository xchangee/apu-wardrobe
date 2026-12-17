// A bank of independent short lengths of thread, with tapered ends. Each
// stitch follows a sampled 3D path, including the turn back into the fabric.
// Batch before baking shadows so thin outlines need very few draw calls.
import {T,put,PI,TAU,cos,sin,vec,group,bead,hoop,sample,gold,shine,gem} from "./craft.js";

export function strokes(g,m,rows,r,n=5){
  const xyz=[],norm=[],uv=[],ix=[];
  const axis=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),radial=new T.Vector3(),p=new T.Vector3();
  let length=0;
  for(const [number,arr] of rows.entries()){
    const points=arr.map(vec);
    const w=typeof r==="function"?r(number):r;
    const first=xyz.length/3;
    for(let i=0;i<points.length;i++){
      const pt=points[i],end=points.length-1;
      axis.subVectors(points[Math.min(i+1,end)],points[Math.max(i-1,0)]).normalize();
      if(!i||Math.abs(axis.dot(u))>.992)u.set(0,Math.abs(axis.z)>.86?1:0,Math.abs(axis.z)>.86?0:1);
      v.crossVectors(axis,u).normalize();u.crossVectors(v,axis).normalize();
      if(i)length+=pt.distanceTo(points[i-1]);
      const k=xyz.length/3,taper=Math.pow(Math.max(0,Math.sin(PI*i/end)),.32);
      for(let j=0;j<n;j++){
        const angle=TAU*j/n;
        radial.copy(u).multiplyScalar(cos(angle)).addScaledVector(v,sin(angle));
        p.copy(pt).addScaledVector(radial,w*(.32+.68*taper));
        if(i===0||i===end)radial.addScaledVector(axis,i===0?-.89:.89).normalize();
        xyz.push(...p);norm.push(...radial);
        uv.push(length/.64,w*TAU*j/(n*.64));
        if(i){
          const a=k+j,b=k+(j+1)%n;
          ix.push(a-n,b-n,a,b-n,b,a);
        }
        if(j>0&&j<n-1){
          if(!i)ix.push(first,first+j+1,first+j);
          if(i===end)ix.push(k,k+j,k+j+1);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(ix);
  for(const [name,values,size] of [["position",xyz,3],["normal",norm,3],["uv",uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(values,size));
  return put(g,geo,m);
}

// A continuous chain stitch tracked along a curve in the local embroidery
// plane. Each loop goes under the next one; width and relief are independent.
export function chain(g,m,path,count,width,rise,r){
  const rows=[];
  for(let j=0;j<count;j++){
    const row=[];
    for(let i=0;i<=10;i++){
      const angle=TAU*i/10,f=.5*(1-cos(angle)),t=(j+f)/count;
      const [x,y,z]=path(t);
      const a=path(Math.max(0,t-.0004)),b=path(Math.min(1,t+.0004));
      const u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v)||1;
      const d=width*sin(angle)*(.71+.39*f);
      row.push([x-v*d/len,y+u*d/len,z+rise*(.73+.36*f-.39*cos(angle*2))]);
    }
    rows.push(row);
  }
  return strokes(g,m,rows,r);
}

// Satin stitches bridge two seam lines, rising to a rounded centre. Split
// colours and lay them across the grain for the sheen of real embroidery.
export function satin(g,m,edge,count,h,r){
  const rows=[];
  for(let i=0;i<count;i++){
    const t=(i+.5)/count;
    rows.push(sample(5,v=>{
      const [x,y,z]=edge(t,v);
      return [x,y,z+h*Math.pow(Math.max(0,sin(PI*v)),.73)];
    }));
  }
  return strokes(g,m,rows,r);
}

// Raised bezel underneath the stone, fine claws just over its girdle.
export function mount(g,material,p,r,ratio=1,angle=0,claws=4){
  const a=group(g,p,[0,0,angle],[1,ratio,1]);
  hoop(a,gold(),[0,0,-r*.11],r*1.05,r*.168,undefined,26);
  gem(a,material,[0,0,0],r,1,[0,0,.22],12);
  for(let i=0;i<claws;i++){
    const t=TAU*(i+.5)/claws,x=cos(t)*r,y=sin(t)*r;
    bead(a,shine(),[x*.89,y*.89,r*.086],[r*.133,r*.103,r*.22],[.39*sin(t),-.39*cos(t),t],9);
  }
  return a;
}

// A narrow rolled hem crossed by hand-laid stitches. Use the caller's
// own surface for the tuck, lip and needles so pleats remain in register.
export function binding(g,thread,track,n,r,step=0){
  const rows=[];
  for(let i=0;i<n;i++){
    const t=(i+.5)/n;
    rows.push(sample(5,v=>track(t+step*(v-.5)/n,v)));
  }
  return strokes(g,thread,rows,r);
}


// A pear cut has a curved girdle, a shallow table and alternating kite
// facets. Split normals instead of smoothing out the individual planes.
export function briolette(g,m,p,r){
  const a=group(g,p,[.036,-.12,.01],r);
  const xyz=[],uv=[],indices=[],color=[];
  const ring=(n,scale,z,phase)=>Array.from({length:n},(_,j)=>{
    const q=TAU*(j+phase)/n,x=sin(q)*scale,y=cos(q);
    return [x*(.772-.358*y),y*scale*(1+.23*y+.198*Math.max(0,y)**2)-.127,z*(1-.151*y)];
  });
  const n=16,band=ring(n,1,.018,0),girdle=ring(n,.987,-.061,0),crown=ring(n,.784,.306,.5);
  const top=ring(n/2,.399,.494,0),base=ring(n/2,.655,-.361,0);
  const tri=(u,v,w,light)=>{
    const k=xyz.length/3;
    for(const pt of [u,v,w]){
      xyz.push(...pt);uv.push(.5+pt[0]*.48,.43+pt[1]*.394);
      color.push(light,light**.9,light**.79);
    }
    indices.push(k,k+1,k+2);
  };
  for(let j=0;j<n;j++){
    const b=(j+1)%n,t=band[j],q=band[b];
    const g=girdle[j],h=girdle[b],c=crown[j],d=crown[b];
    tri(t,c,q,.86+.108*cos(j*3.418));
    tri(t,q,g,.62);tri(h,g,q,.76);
    const k=j>>1,f=top[k],l=top[(k+1)%top.length],o=base[k],e=base[(k+1)%base.length];
    tri(g,h,j%2?e:o,.69+.2*sin(j));
    if(j%2===0){
      tri([0,-.127,.494],l,f,.98);
      tri(c,f,d,.91+.069*sin(2*j));tri(d,f,l,.8+.167*cos(3*j));
      tri(h,e,o,.69);tri(o,e,[0,-.08,-.58],.71);
    }else tri(c,l,d,.81+.18*sin(j*4.2));
    tri(q,c,d,.73+.21*cos(j*1.55));
  }
  const geo=new T.BufferGeometry();
  for(const [key,val,dim] of [["position",xyz,3],["uv",uv,2],["color",color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(val,dim));
  geo.setIndex(indices);geo.computeVertexNormals();
  return put(a,geo,m);
}


// Sample the actual front of a padded pattern, including asymmetric edges.
// Small face bins keep fitting hundreds of fine threads inexpensive. A
// cushion is mirrored across z=0, so the same depth also fits its reverse.
export function profile(mesh){
  const geo=mesh.geometry,idx=geo.index.array,p=geo.attributes.position;
  geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  const n=16;
  const bin=(x,a,b)=>Math.max(0,Math.min(n-1,Math.floor(n*(x-a)/(b-a))));
  const col=x=>bin(x,min.x,max.x),row=y=>bin(y,min.y,max.y);
  const grid=Array.from({length:n*n},()=>[]);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const x=p.getX(a),y=p.getY(a),z=p.getZ(a);
    const x1=p.getX(b),y1=p.getY(b),x2=p.getX(c),y2=p.getY(c);
    const u=x1-x,v=y1-y,s=x2-x,t=y2-y;
    const det=u*t-s*v;
    if(det<1e-11)continue;
    const f=[x,y,z,t/det,-s/det,-v/det,u/det,p.getZ(b)-z,p.getZ(c)-z];
    const right=col(Math.max(x,x1,x2)),bottom=row(Math.max(y,y1,y2));
    for(let j=row(Math.min(y,y1,y2));j<=bottom;j++)
      for(let k=col(Math.min(x,x1,x2));k<=right;k++)grid[n*j+k].push(f);
  }
  return (x,y,fallback=0)=>{
    for(const [a,b,z,xx,xy,yx,yy,h,k] of grid[row(y)*n+col(x)]){
      const u=(x-a)*xx+(y-b)*xy,v=(x-a)*yx+(y-b)*yy;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return z+u*h+v*k;
    }
    return fallback;
  };
}

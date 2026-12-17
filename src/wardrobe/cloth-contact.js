// Continuous vertex/face and edge/edge contacts on the simulation panels.
// The render mesh is never used here. All velocities are displacements over
// the same substep, so neither the sweep nor Coulomb friction needs a dt scale.
const {min,max,sqrt,abs}=Math;
const clamp=x=>min(1,max(0,x));

function move(n,s,x,y,z){
  if(!s)return;
  n.p.x+=s*x;n.p.y+=s*y;n.p.z+=s*z;
}

// Parametrize a point against a triangle as Q - u U - v V, or segments
// against one another as Q + u U - v V. The witness weights are also
// the Jacobian for inverse-mass-weighted position and friction corrections.
function contact(a,b,c,d,edge,layer,face,tie){
  if(!(a.w+b.w+c.w+d.w))return false;
  const A=a.prev,B=b.prev,C=c.prev,D=d.prev;
  const ax=a.p.x-A.x,ay=a.p.y-A.y,az=a.p.z-A.z;
  const bx=b.p.x-B.x,by=b.p.y-B.y,bz=b.p.z-B.z;
  const cx=c.p.x-C.x,cy=c.p.y-C.y,cz=c.p.z-C.z;
  const dx=d.p.x-D.x,dy=d.p.y-D.y,dz=d.p.z-D.z;
  const q=edge?C:B;
  let t=0;
  for(let step=0;step<8;step++){
    const ux=edge?B.x-A.x+t*(bx-ax):C.x-B.x+t*(cx-bx);
    const uy=edge?B.y-A.y+t*(by-ay):C.y-B.y+t*(cy-by);
    const uz=edge?B.z-A.z+t*(bz-az):C.z-B.z+t*(cz-bz);
    const vx=D.x-q.x+t*(dx-(edge?cx:bx)),vy=D.y-q.y+t*(dy-(edge?cy:by)),vz=D.z-q.z+t*(dz-(edge?cz:bz));
    const x=A.x-q.x+t*(ax-(edge?cx:bx)),y=A.y-q.y+t*(ay-(edge?cy:by)),z=A.z-q.z+t*(az-(edge?cz:bz));
    const uu=ux*ux+uy*uy+uz*uz,vv=vx*vx+vy*vy+vz*vz,uv=ux*vx+uy*vy+uz*vz;
    const uq=ux*x+uy*y+uz*z,vq=vx*x+vy*y+vz*z,det=uu*vv-uv*uv;
    const regular=det>1e-12*uu*vv;
    let u=regular?(uq*vv-vq*uv)/det:0,v=regular?(vq*uu-uq*uv)/det:0;
    if(edge){
      // For parallel strands pick the centre of the overlap, rather than
      // applying the entire correction at an arbitrary end of the seam.
      u=regular?clamp(-u):uu ? .5*(clamp(-uq/uu)+clamp((uv-uq)/uu)) : 0;
      v=vv?clamp((vq+u*uv)/vv):0;
      u=uu?clamp((v*uv-uq)/uu):0;
    }else if(!regular||u<0||v<0||u+v>1){
      // All three boundaries, including the corner Voronoi regions.
      u=uu?clamp(uq/uu):0;
      v=vv?clamp(vq/vv):0;
      const l=uu+vv-2*uv,s=l>0?clamp((vq-uq+uu-uv)/l):0,r=1-s;
      const ab=u*(u*uu-2*uq),ac=v*(v*vv-2*vq);
      const bc=r*(r*uu-2*uq)+s*(s*vv-2*vq)+2*r*s*uv;
      if(bc<min(ab,ac)){u=r;v=s}
      else if(ab<ac)v=0;
      else u=0;
    }
    const wa=edge?1-u:1,wb=edge?u:u+v-1,wc=edge?v-1:-u,wd=-v;
    const radius=wa*a.r+abs(wb)*b.r-wc*c.r-wd*d.r;
    let nx=x+(edge?u:-u)*ux-v*vx,ny=y+(edge?u:-u)*uy-v*vy,nz=z+(edge?u:-u)*uz-v*vz;
    const dist=sqrt(nx*nx+ny*ny+nz*nz);
    if(dist>1e-10){
      nx/=dist;ny/=dist;nz/=dist;
    }else{
      nx=uy*vz-uz*vy;ny=uz*vx-ux*vz;nz=ux*vy-uy*vx;
      let length=sqrt(nx*nx+ny*ny+nz*nz);
      if(length<1e-12){
        // Coincident, parallel or collapsed strands have no unique normal.
        const X=uu>vv?ux:vx,Y=uu>vv?uy:vy,Z=uu>vv?uz:vz;
        if(abs(X)>abs(Z)){nx=Y;ny=-X;nz=0}
        else{nx=0;ny=Z;nz=-Y}
        length=sqrt(nx*nx+ny*ny+nz*nz);
        if(!length){nz=1;length=1}
      }
      const sign=!edge&&layer<0?-1:1;
      nx*=sign/length;ny*=sign/length;nz*=sign/length;
    }

    // A separating plane bounds how fast the closest features can approach,
    // even when the witnesses move along the face or edges during the step.
    if(dist>radius+1e-7&&step<7){
      const sa=ax*nx+ay*ny+az*nz,sb=bx*nx+by*ny+bz*nz;
      const sc=cx*nx+cy*ny+cz*nz,sd=dx*nx+dy*ny+dz*nz;
      const speed=edge?max(sc,sd)-min(sa,sb):max(sb,sc,sd)-sa;
      if(speed*(1-t)<=dist-radius)return false;
      t+=(dist-radius)/speed;
      continue;
    }
    // Outward face winding resolves a shallow, already inverted overlap at
    // dressing time. Preserve the approach side for subsequent swept hits.
    const order=layer||(dist<=1e-10?tie:0);
    if(order&&t===0&&dist<radius&&(!edge||face)){
      let ex=ux,ey=uy,ez=uz,fx=vx,fy=vy,fz=vz;
      if(edge){
        // Use a sewn face to orient an edge, so a later edge/edge contact
        // cannot undo the vertex/face correction for coincident layers.
        const P=face.a.prev,Q=face.b.prev,R=face.c.prev;
        ex=Q.x-P.x;ey=Q.y-P.y;ez=Q.z-P.z;
        fx=R.x-P.x;fy=R.y-P.y;fz=R.z-P.z;
      }
      const X=ey*fz-ez*fy,Y=ez*fx-ex*fz,Z=ex*fy-ey*fx;
      const length=sqrt(X*X+Y*Y+Z*Z),sign=Math.sign(order);
      if(dist<=1e-10&&length>1e-12){
        nx=sign*X/length;ny=sign*Y/length;nz=sign*Z/length;
      }else if(sign*(nx*X+ny*Y+nz*Z)<-.8*length){nx=-nx;ny=-ny;nz=-nz}
    }
    const sx=wa*ax+wb*bx+wc*cx+wd*dx,sy=wa*ay+wb*by+wc*cy+wd*dy,sz=wa*az+wb*bz+wc*cz+wd*dz;
    const speed=sx*nx+sy*ny+sz*nz;
    const offset=nx*(x+(edge?u:-u)*ux-v*vx)+ny*(y+(edge?u:-u)*uy-v*vy)+nz*(z+(edge?u:-u)*uz-v*vz);
    const depth=radius-offset-(1-t)*speed;
    if(depth<=1e-9)return false;
    const mass=wa*wa*a.w+wb*wb*b.w+wc*wc*c.w+wd*wd*d.w;
    if(mass<1e-9)return false;
    // Near a pinned seam the only free witness weight can approach zero.
    // Soften that constraint instead of catapulting the free end of a hem.
    const sum=max(mass,.25*max(a.w,b.w,c.w,d.w));
    const tx=sx-speed*nx,ty=sy-speed*ny,tz=sz-speed*nz;
    const mu=sqrt((a.friction??.34)*((edge?c:b).friction??.34));
    const slip=sqrt(tx*tx+ty*ty+tz*tz),friction=slip?min(1-t,mu*depth/slip):0;
    const px=(nx*depth-friction*tx)/sum,py=(ny*depth-friction*ty)/sum,pz=(nz*depth-friction*tz)/sum;
    move(a,wa*a.w,px,py,pz);move(b,wb*b.w,px,py,pz);
    move(c,wc*c.w,px,py,pz);move(d,wd*d.w,px,py,pz);
    return true;
  }
  return false;
}

// Build once in bind space. A flattened binary tree with escape indices lets
// us refit and query swept boxes without allocating lists of candidate pairs.
function tree(items,points){
  const out=[];
  function append(batch){
    const box={a:null,b:null,c:null,face:null,skip:0,last:0,x:0,y:0,z:0,X:0,Y:0,Z:0};
    out.push(box);
    if(batch.length===1){
      const {a,b,c,id}=batch[0];
      box.a=points[a];box.b=points[b];box.c=points[c];box.last=id;
      box.face=batch[0].face;
    }else{
      let x=Infinity,y=x,z=x,X=-x,Y=X,Z=X;
      for(const item of batch){
        x=min(x,item.x);y=min(y,item.y);z=min(z,item.z);
        X=max(X,item.x);Y=max(Y,item.y);Z=max(Z,item.z);
      }
      const axis=X-x>max(Y-y,Z-z)?'x':Y-y>Z-z?'y':'z';
      batch.sort((a,b)=>a[axis]-b[axis]);
      const mid=batch.length>>1;
      const left=append(batch.slice(0,mid)),right=append(batch.slice(mid));
      box.last=max(left.last,right.last);
    }
    box.skip=out.length;
    return box;
  }
  if(items.length)append(items);
  return out;
}

function refit(boxes){
  for(let i=boxes.length-1;i>=0;i--){
    const box=boxes[i],a=box.a||boxes[i+1],b=box.b||boxes[a.skip],c=box.c||b;
    box.x=min(a.x,b.x,c.x);box.y=min(a.y,b.y,c.y);box.z=min(a.z,b.z,c.z);
    box.X=max(a.X,b.X,c.X);box.Y=max(a.Y,b.Y,c.Y);box.Z=max(a.Z,b.Z,c.Z);
  }
}

function prepare(meshes){
  const points=[],segments=[],faces=[];
  const size=meshes.reduce((n,m)=>n+m.nodes.length,0);
  const near=new Uint8Array(size*size),edgeFace=new Map();
  const key=(a,b)=>min(a,b)*size+max(a,b);
  const link=(a,b)=>{near[a*size+b]=near[b*size+a]=1};
  function add(list,a,b,c){
    const p=points[a].n.rest,q=points[b].n.rest,r=points[c].n.rest;
    if(list===faces){
      const face={a:points[a].n,b:points[b].n,c:points[c].n};
      edgeFace.set(key(a,b),face);edgeFace.set(key(b,c),face);edgeFace.set(key(c,a),face);
    }
    list.push({id:list.length,a,b,c,x:p.x+q.x+r.x,y:p.y+q.y+r.y,z:p.z+q.z+r.z,face:edgeFace.get(key(a,b))});
    link(a,b);link(b,c);link(a,c);
  }
  for(const m of meshes){
    const start=points.length,{nodes,triangles,edges}=m;
    for(const n of nodes){
      const i=points.length;
      points.push({n,m,i,x:0,y:0,z:0,X:0,Y:0,Z:0});link(i,i);
    }
    for(let i=0;i<triangles.length;i+=3)add(faces,start+triangles[i],start+triangles[i+1],start+triangles[i+2]);
    for(let i=0;i<edges.length;i+=2)add(segments,start+edges[i],start+edges[i+1],start+edges[i+1]);
  }
  const edges=tree(segments,points),triangles=tree(faces,points);
  const edgeLeaves=edges.filter(box=>box.a);
  function query(box,boxes,id,a,b,stats){
    const edge=id>=0;
    for(let i=0;i<boxes.length;){
      const other=boxes[i];
      if(other.last<=id||box.x>other.X||box.X<other.x||box.y>other.Y||box.Y<other.y||box.z>other.Z||box.Z<other.z){
        i=other.skip;continue;
      }
      i++;
      if(!other.a)continue;
      const p=other.a,q=other.b,r=other.c;
      const self=a.m===p.m;
      if(self){
        const j=a.i*size,k=b.i*size;
        if(near[j+p.i]||near[j+q.i]||near[j+r.i]||(edge&&(near[k+p.i]||near[k+q.i])))continue;
      }
      // Exact coincident panels at the same layer need one consistent tie
      // break in both query directions. Otherwise preserve the approach side.
      const layer=a.m.layer-p.m.layer,tie=self?0:a.i-p.i;
      const hit=edge?contact(a.n,b.n,p.n,q.n,true,layer,other.face||box.face,tie)
                    :contact(a.n,p.n,q.n,r.n,false,layer,null,tie);
      if(hit){if(self)stats.self++;else stats.layers++}
    }
  }
  return stats=>{
    for(const point of points){
      const {p,prev,r}=point.n;
      point.x=min(prev.x,p.x)-r;point.y=min(prev.y,p.y)-r;point.z=min(prev.z,p.z)-r;
      point.X=max(prev.x,p.x)+r;point.Y=max(prev.y,p.y)+r;point.Z=max(prev.z,p.z)+r;
    }
    refit(triangles);refit(edges);
    for(const p of points)query(p,triangles,-1,p,p,stats);
    for(const e of edgeLeaves)query(e,edges,e.last,e.a,e.b,stats);
  };
}

export function makeClothContacts(){
  let panels=[],project;
  return {solve(meshes,dt,stats){
    if(!project||panels.length!==meshes.length||panels.some((m,i)=>m!==meshes[i])){
      panels=meshes.slice();project=prepare(panels);
    }
    project(stats);
  }};
}

import * as T from 'three';
import {posePoint} from './cloth-grid.js';
const {exp,min,max,sqrt}=Math;
const V=()=>new T.Vector3();
const temp=V(),bent=V(),normal=V(),drag=V(),diff=V(),across=V(),along=V(),before=V(),after=V();
const up=V().set(0,1,0);

// Each playback (including an export) owns its velocities, multipliers and
// previous positions. It shares only immutable pattern data with the viewer.
export function panelsFor(item){
  const shape=item.drapeShape;
  const flex=shape?.kind==='tail'?1.18*(shape.flex??1):shape?.flex||.3;
  return item.collisionGrid?.meshes.map(template=>{
    const nodes=template.nodes.map(n=>({...n,p:V(),prev:V(),goal:V(),last:V(),vel:V(),speed:V(),correction:V()}));
    const at=n=>nodes[n.i+n.j*template.columns];
    const links=template.links.map(l=>({...l,a:at(l.a),b:at(l.b)}));
    return {...template,nodes,links,flex,ready:false,compliance:[.000021,.00012*flex,.00087*flex]};
  })||[];
}

export function predict(panel,palette,bones,h){
  const {nodes,flex,ready}=panel;
  const decay=exp(-(flex<.5?20:12)*h);
  const spring=(flex<.5?310:162)*h;
  for(const n of nodes){
    const {goal,rest,blend,index,t,p,prev,last,vel,speed,correction}=n;
    last.copy(goal);
    temp.copy(rest);
    if(blend){
      temp.applyMatrix4(palette[index]).lerp(bent.copy(rest).applyMatrix4(palette[index+1]),t);
      temp.lerp(rest,1-blend);
    }
    posePoint(goal,temp,n,bones);
    if(!ready||!n.w||goal.distanceToSquared(last)>.085){
      p.copy(goal);prev.copy(p);speed.set(0,0,0);vel.set(0,0,0);
      if(ready&&!n.w&&goal.distanceToSquared(last)<.085)prev.copy(last);
      else last.copy(goal);
      continue;
    }
    prev.copy(p);
    // Integrate in the moving frame of the cut. The hinge handles the large
    // swing. Local inertia, strain and contacts can then move each point
    // independently of its neighbours, even during a full revolution.
    diff.subVectors(goal,last).divideScalar(h);
    temp.subVectors(speed,diff).clampLength(0,.75);
    speed.copy(diff);
    correction.subVectors(p,last);
    vel.multiplyScalar(decay).addScaledVector(temp,.21*flex*n.w).addScaledVector(correction,-spring);
    p.copy(goal).add(correction).addScaledVector(vel,h);
  }
  panel.ready=true;
  for(const link of panel.links){
    link.lambda=0;
    const posed=link.a.goal.distanceTo(link.b.goal);
    // Skin weights deliberately gather the cloth over a bent hip. Blend
    // toward the sewn rest length without fighting that compression.
    link.rest=posed+(link.length-posed)*(link.type===2?.29:.55);
    link.alpha=panel.compliance[link.type]/(h*h);
  }
}

// XPBD stretch, bias (shear) and two-edge bending constraints.
export function constrain(panel,reverse){
  const {links}=panel;
  for(let j=0;j<links.length;j++){
    const link=links[reverse?links.length-1-j:j];
    const {a,b,alpha,lambda,rest}=link;
    const dx=a.p.x-b.p.x,dy=a.p.y-b.p.y,dz=a.p.z-b.p.z;
    const d=sqrt(dx*dx+dy*dy+dz*dz);
    if(d<1e-8)continue;
    const dl=(rest-d-alpha*lambda)/(a.w+b.w+alpha);
    link.lambda+=dl;
    const u=a.w*dl/d,v=b.w*dl/d;
    a.p.x+=u*dx;a.p.y+=u*dy;a.p.z+=u*dz;
    b.p.x-=v*dx;b.p.y-=v*dy;b.p.z-=v*dz;
  }
}

function push(n,N,depth,world){
  const {p,prev,goal,last}=n;
  p.addScaledVector(N,depth);
  drag.subVectors(p,prev);
  // Friction uses tangential travel relative to the supporting surface.
  if(!world)drag.sub(diff.subVectors(goal,last));
  drag.addScaledVector(N,-drag.dot(N));
  p.sub(drag.clampLength(0,n.friction*depth));
}
// A last stretch limit keeps a squeezed grid cell from pulling a
// neighbouring stitch apart. Pins and the ground still take precedence.
export function strainLimit(panel){
  for(const link of panel.links){
    if(link.type)continue;
    const {a,b}=link;
    diff.subVectors(b.p,a.p);
    const l=diff.length(),bound=link.rest*1.105;
    if(l<=bound)continue;
    diff.multiplyScalar((1-bound/l)/(a.w+b.w));
    a.p.addScaledVector(diff,a.w);b.p.addScaledVector(diff,-b.w);
  }
}
export function bodyContact(panel,colliders,floor,stats,finish){
  for(const n of panel.nodes){
    if(!n.w)continue;
    const {p,goal,r}=n;
    // The cut can intentionally pass under a sleeve at the armhole. Limit
    // excursions in these trapped regions instead of ejecting the seam.
    const maxTravel=n.free*(panel.hem?(panel.flex<.15?.026:panel.flex<.5?.051:.109):.145);
    for(const c of colliders){
      const depth=c.project(p,r,normal);
      if(depth<=0)continue;
      const amount=min(depth,maxTravel*.56);
      push(n,normal,amount,false);
      stats[c.part]++;
    }
    if(p.distanceToSquared(goal)>maxTravel*maxTravel){
      p.sub(goal).setLength(maxTravel).add(goal);
    }
    const gap=floor+r-p.y;
    if(gap>0){push(n,up,gap,true);stats.floor++;}
    if(finish){
      n.correction.subVectors(p,goal);
      stats.travel=max(stats.travel,n.correction.length());
    }
  }
}

function surfaceNormal(out,A,B,C,D,field){
  across.subVectors(B[field],A[field]);along.subVectors(D[field],C[field]);
  return out.crossVectors(along,across).normalize();
}
export function finishPanel(panel,h){
  for(const n of panel.nodes){
    if(!n.w)continue;
    n.vel.subVectors(n.p,n.prev).sub(diff.subVectors(n.goal,n.last)).divideScalar(h).clampLength(0,1.55);
    if(n.vel.lengthSq()<1e-9)n.vel.set(0,0,0);
  }
}
export function writeField(state,enabled){
  const field=state.item.collisionGrid?.texture;
  if(!field)return;
  const {data,width}=field.image;
  if(!enabled)data.fill(0);
  else for(const panel of state.meshes){
    const {columns:C,rows:R,hem,nodes,start}=panel;
    for(let k=0;k<nodes.length;k++){
      const n=nodes[k];
      if(!n.w)continue;
      const {i,j,correction}=n,index=(start+k)*4;
      correction.toArray(data,index);
      const A=nodes[i?k-1:hem?k+C-1:k],B=nodes[i<C-1?k+1:hem?k-C+1:k];
      const D=nodes[j<R?k+C:k],U=nodes[j?k-C:k];
      surfaceNormal(before,A,B,U,D,'goal');
      surfaceNormal(after,A,B,U,D,'p');
      temp.crossVectors(before,after).clampLength(0,.72).toArray(data,index+4*width);
    }
  }
  field.needsUpdate=true;
}

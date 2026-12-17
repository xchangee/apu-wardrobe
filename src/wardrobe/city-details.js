// Coordinates are landmarks on the 800 x 256 embroidered outer face, measured
// from the left and top of the scan. Keep the stitches in the same UV chart
// as the bodice when the height and curvature of a pattern change.
import * as T from 'three';
import {cloth, solid, tube, ball, put, shade} from './tailor.js';

function onGarment(g,basis,top,scale){
  const edge=scale*Math.sin(1.21)**.85;
  function point(x,y,raise=0){
    const u=Math.abs(x-400)/208;
    const a=u<=edge?Math.asin((u/scale)**(1/.85)):
      1.21+(Math.PI-1.21)*(u-edge)/(1.92308-edge);
    const v=(1-y/256)/(top>.91?1.126:1);
    const p=basis(Math.sign(x-400)*a,v,0);
    // Lift towards the viewer to avoid pulling a thread sideways from its
    // printed line on the two curved edges of the chest.
    p[2]+=raise;
    return p;
  }
  function cord(m,r,path,h=0,loop=false){
    const thread=tube(g,m,path.map(([x,y,lift=h])=>point(x,y,lift)),r,loop);
    const uv=thread.geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.62,uv.getY(i)*r*8);
    return thread;
  }
  return {point,cord};
}

function chengdu(g,{point,cord}){
  const milk=cloth('#f8e8ce','seed'),ink=cloth('#271e1d','petal');
  const brown=cloth('#622e19','lace'),eye=solid('#351c11',.23),glint=solid('#fff4d9');
  const leaf=cloth('#bbbd41','lace'),vein=cloth('#ebd872','lace');
  // A smooth, lightly convex backing below the felt face. The pile of the
  // design beneath it must not emboss a second pair of eyes into the muzzle.
  const [cx,cy,cz]=point(394,108,.046);
  const dx=(point(476,107)[0]-point(312,107)[0])/164;
  const dy=(point(394,60)[1]-point(394,154)[1])/79;
  const face=(x,y,h)=>{
    const u=(x-394)*dx,v=(107-y)*dy;
    return [cx+u,cy+v,cz-.62*u*u-.034*v+h];
  };
  function pad(m,x,y,rx,ry,h,depth,tilt=0,head=false){
    const cols=head?41:23;
    const geo=new T.SphereGeometry(1,cols-1,head?22:13);
    const P=geo.attributes.position;
    for(let i=0;i<P.count;i++){
      let u=P.getX(i),v=P.getY(i),w=P.getZ(i);
      // Slightly broader cheeks than forehead, and a flatter lower edge.
      if(head){u*=1-.225*v;if(v<0)v*=1+.24*(1+v);}
      const X=rx*u,Y=ry*v,c=Math.cos(tilt),s=Math.sin(tilt);
      P.setXYZ(i,...face(x+X*c-Y*s,y-X*s-Y*c,h+depth*w));
    }
    geo.computeVertexNormals();
    // Reunite the two UV edges and smooth the coincident pole vertices.
    const N=geo.attributes.normal,t=new T.Vector3(),sum=new T.Vector3();
    for(let j=0;j<P.count;j+=cols){
      const step=(j===0||j+cols===P.count)?1:cols-1;
      sum.set(0,0,0);
      for(let i=j;i<j+cols;i+=step)sum.add(t.fromBufferAttribute(N,i));
      sum.normalize();
      for(let i=j;i<j+cols;i+=step)N.setXYZ(i,sum.x,sum.y,sum.z);
    }
    const piece=put(g,geo,m);
    shade(piece,(x,y,z,k)=>.83+.17*Math.max(0,geo.attributes.normal.getZ(k)));
  }
  for(const s of [-1,1])pad(ink,394+62*s,70,35,30,.004,.028,-s*.14);
  pad(milk,394,106,83,47,.008,.047,0,true);
  for(const s of [-1,1]){
    pad(ink,394+43.5*s,111,24.5,18,.044,.015,-s*.55);
    ball(g,eye,face(394+36*s,104,.059),[.016,.013,.009]);
    ball(g,glint,face(392+36*s,103,.067),[.006,.0056,.003]);
    tube(g,brown,[[394,123],[394+4*s,128],[394+12*s,129],[394+16*s,126]]
      .map(([x,y])=>face(x,y,.051)),.0043);
  }
  ball(g,brown,face(394,115,.054),[.026,.0095,.0095]);
  tube(g,brown,[face(394,116,.055),face(394,123,.053),face(394,126,.051)],.005);
  // Five tapered leaves with raised veins and a short curved bamboo stalk.
  cord(leaf,.009,[[485,204,.012],[494,190,.021],[512,171,.043],[526,162,.038]]);
  for(const [x,y,tx,ty,w] of [[513,169,469,145,7],[511,161,499,126,6],
    [519,169,576,128,7],[517,172,569,177,8],[516,175,545,203,6]]){
    const a=point(x,y,.041),b=point(tx,ty,.036);
    const mid=point((x+tx)/2,(y+ty)/2,.044),axis=new T.Vector3(...b).sub(new T.Vector3(...a));
    const bud=ball(g,leaf,mid,[axis.length()*.53,w*.0023,.012]);
    bud.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),axis.normalize());
    cord(vein,.0028,[[x,y,.046],[(x+tx)/2,(y+ty)/2,.056],[tx,ty,.045]]);
  }
  const cream=cloth('#f6dcac','felt'),olive=cloth('#878036','lace');
  for(const x of [234,546]){
    const p=point(x,26,.025),d=new T.Vector3(...point(x+10,26)).sub(new T.Vector3(...point(x-10,26)));
    const angle=Math.atan2(-d.z,d.x);
    const button=new T.Group();g.add(button);button.position.set(...p);button.rotation.y=angle;
    ball(button,cream,[0,0,0],[.067,.065,.026]);
    for(const u of [-.006,.006])tube(button,olive,[[u,-.038,.018],[u,0,.026],[u,.038,.018]],.0056);
    for(const s of [-1,1])tube(button,olive,[[-.03,.012*s,.023],[0,0,.032],[.03,-.012*s,.023]],.0046);
  }
}

function dongguan(g,{cord}){
  const piping=cloth('#281510','lace'),neck=cloth('#142742','felt');
  // The transverse rib crosses on top. Follow both arcing channels around
  // the sides instead of extruding an independent ball on the vest.
  for(const s of [-1,1]){
    const mirror=a=>a.map(([x,y,h])=>[400+s*(400-x),y,h]);
    cord(piping,.0128,mirror([[223,74,-.016],[229,75],[252,80],[281,95],[302,115],[313,136],
      [320,155],[321,170],[318,191],[309,215],[298,234],[296,239,-.017]]),.0025);
  }
  cord(piping,.014,[[400,-17],[400,48],[400,75],[400,106]],.003);
  cord(piping,.0145,[[216,224,-.017],[219,215],[231,189],[248,165],[269,145],[298,126],[329,114],
    [365,107],[400,105],[435,107],[471,114],[502,126],[531,145],[552,165],
    [569,189],[581,215],[584,224,-.017]],.008);

}

function foshan(g,{cord,point}){
  const gold=cloth('#eea339','lace'),silk=cloth('#ffdf8a','lace');
  const ivory=cloth('#f9ebd6','lace'),warm=cloth('#eed4b0','lace');
  // The collar and hem split into two turned cords at the front opening.
  cord(gold,.021,[[402,50],[402,83],[402,126],[402,171],[402,201]],.004);
  for(const s of [-1,1]){
    const mirror=path=>path.map(([x,y,h])=>[403+s*x,y,h]);
    cord(gold,.019,mirror([[2,58],[12,36],[26,21],[49,13],[88,9],[124,7],[161,1],[175,0,-.025]]),.003);
    cord(gold,.019,mirror([[2,190],[4,212],[14,232],[34,246],[69,251],[121,250],[166,246],[181,245,-.022]]),.003);
    cord(silk,.0035,mirror([[11,95],[11,129],[11,174],[14,209],[24,229],[45,240],[91,243],[139,241]]),.006);
    // Return loops anchored on either side of the central woven button.
    cord(ivory,.016,mirror([[11,72,.023],[33,72,.017],[49,63,.009],[65,66,.008],
      [71,78,.008],[65,90,.009],[51,94,.009],[38,86,.016],[14,84,.024]]));
    cord(warm,.009,mirror([[46,66],[48,79],[56,85],[66,85]]),.009);
    cord(ivory,.011,mirror([[46,88,.015],[56,78,.021],[63,67,.011]]));
  }
  ball(g,warm,point(403,78,.033),[.057,.05,.032]);
  for(const s of [-1,1]){
    cord(ivory,.014,[[403-16*s,65,.046],[403-8*s,70,.06],[403,78,s>0?.071:.054],
      [403+9*s,87,.06],[403+15*s,91,.046]]);
  }
  // Thin gold cloud motif on the right hem, left open in the centre.
  cord(silk,.0058,[[486,205],[502,187],[519,183],[533,186],[546,193],[557,188],[559,177],
    [553,170],[548,175]],.006);
  cord(gold,.007,[[487,204],[505,197],[520,197],[541,207],[559,206],[571,196],[581,198],
    [591,186],[588,168],[575,167],[571,152],[556,146],[544,156],[533,162],[531,177],[536,188]],.005);
}

export function addDetails(g,row,basis,bottom,top){
  const make=({22:chengdu,307:dongguan,326:foshan})[row.n];
  if(make)make(g,onGarment(g,basis,top,row.n===22?1.23:.945));
}

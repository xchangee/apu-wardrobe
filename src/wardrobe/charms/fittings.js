import {
  T,PI,TAU,sin,cos,sides,sample,group,curve,cord,bead,hoop,panel,sew,shade,stitch,gold,
  shine,solid
} from "./craft.js";

// The fur and the waist taper toward the sides. Keep the central fittings
// slightly proud of the wool and reserve a second cut for thick clothes.
export const depth=worn=>worn?.531:.451;
export const chest=(x,y,worn,h=0)=>[x,y,depth(worn)+h-.55*x*x+.016*Math.max(0,(y-.72)/.18)];
export function fineBand(g,m,worn,thick=.028,y=.832,inset=0){
  const at=(t,v)=>{
    const a=TAU*(t-.5),c=cos(a),f=Math.max(0,c),q=sin(a),back=Math.max(0,-c);
    // The nape eases over the shoulders. Leave room for an overlapping
    // shirt collar in front without pushing its button through the flap.
    const ease=worn?back*(.019+.058*q*q):.002*back;
    const z=c*(depth(worn)-.008+.028*q*q-(worn?.062:.029)*back-inset*f+ease);
    return [q*((worn?.50:.476)+ease),y+thick*v+(.922-y)*(1-f**4)-.073*back**3,z];
  };
  const band=panel(g,m,84,5,at,3.93,thick/.72,true);
  sew(band,.019,{radial:true,steps:4});
  return at;
}
function frame(path){
  const frames=new Map();
  return t=>{
    if(!frames.has(t)){
      const p=path.getPointAt(t),T0=path.getTangentAt(t);
      const up=1.9*T.MathUtils.smoothstep(p.y,.873,.968);
      const out=new T.Vector3(.68*p.x,up,p.z);
      const side=out.cross(T0).normalize(),n=T0.clone().cross(side);
      frames.set(t,{p,side,n,tangent:T0});
    }
    return frames.get(t);
  };
}
export function webbing(g,m,thread,pts,w=.052,thickness=.018){
  const path=curve(pts),length=path.getLength(),basis=frame(path);
  const at=(t,v,h=0)=>{
    const {p,side,n}=basis(t);
    return p.clone().addScaledVector(side,(v-.5)*w)
      .addScaledVector(n,h+thickness*(.5+.167*sin(v*PI))).toArray();
  };
  const rows=Math.ceil(length/.017);
  const face=panel(g,m,rows,6,at,length/.63,w/.63);
  shade(face,(x,y,z,i)=>.88+.12*sin(PI*Math.floor(i/(rows+1))/6));
  sew(face,thickness,{lining:.55,roll:.8,steps:4});
  face.userData.webbing=true;
  if(m.name.startsWith("APU leather")){
    const paint=solid("#5d281c",.42);
    for(const v of [0,1]){
      const binding=cord(g,paint,sample(rows,t=>at(t,v,-.002)),.0028,false,rows,6);
      binding.userData.webbing=true;
    }
  }
  if(thread)for(const v of [.116,.884]){
    const seam=stitch(g,thread,t=>at(t,v,.001),Math.round(length/.032),.00215);
    seam.userData.webbing=true;
  }
  return at;
}
export function twisted(g,pts,ms,r=.014,step=.06){
  const path=curve(pts),l=path.getLength(),turns=Math.max(1,l/step);
  const count=Math.ceil(turns*9),frames=path.computeFrenetFrames(count,false);
  const centres=sample(count,t=>path.getPointAt(t));
  for(let j=0;j<ms.length;j++){
    const strand=centres.map((p,i)=>{
      const a=TAU*(turns*i/count+j/ms.length);
      return p.clone().addScaledVector(frames.normals[i],r*.5*cos(a)).addScaledVector(frames.binormals[i],r*.5*sin(a));
    });
    cord(g,ms[j],strand,r*(ms.length===2?.61:.531),false,count,6);
  }
}
// The cross-body sling attaches to each lug of the bag. One end goes over
// the shoulder, the other around the flank, leaving the mitten free.
export function sling(g,worn,m,thread,anchor,far,trim=gold(),width=.054){
  const base=worn?.492:.403;
  const high=[-.341,.984,-.043],front=[
    high,[-.355,.967,.24],chest(-.302,.885,worn,.006),
    chest(-.207,.807,worn,.011),chest(-.087,.738,worn,.014),
    chest(.028,.687,worn,.022),anchor
  ];
  const rear=[
    high,[-.346,.989,-.266],[-.316,.972,-base+.075],
    [-.273,.914,-base+.011],[-.207,.844,-base-.008],
    [-.079,.774,-base-.012],[.094,.707,-base-.003],[.369,.606,-base+.071],
    [worn?.55:.505,.537,worn?-.294:-.154],[worn?.617:.538,.51,.017],
    [worn?.606:.517,.532,.223],far
  ];
  webbing(g,m,thread,front,width);
  webbing(g,m,thread,rear,width);
  for(const [i,p] of [anchor,far].entries()){
    hoop(g,trim,p,.029,.0065,[0,i?1.13:.3,i?-.05:.25]);
    bead(g,shine(),[p[0],p[1]-.023,p[2]],[.012,.014,.012]);
  }
  const slider=group(g,chest(-.192,.796,worn,.022),[0,-.21,-.565]);
  for(const s of sides){
    cord(slider,trim,[[s*.03,-width*.57,0],[s*.03,width*.57,0]],.0056);
    cord(slider,trim,[[-.031,s*width*.565,0],[.031,s*width*.565,0]],.005);
  }
  cord(slider,trim,[[0,-width*.56,.002],[0,width*.56,.002]],.004);
}
export function sideBag(g,worn,m,thread,{x=.31,y=.495,turn=.37,roll=-.092,spread=.184,rise=.145,extra=0,width=.054,metal=gold()}={}){
  const z=depth(worn)-.54*x*x+.084+extra;
  const bag=group(g,[x,y,z],[.03,turn,roll]);
  bag.userData.catalogueFace=true;
  bag.updateMatrix();
  const lugs=sides.map(s=>new T.Vector3(s*spread,rise,0).applyMatrix4(bag.matrix).toArray());
  sling(g,worn,m,thread,...lugs,metal,width);
  for(const s of sides){
    const lug=group(bag,[s*spread,rise-.047,0],[0,0,-s*.23]);
    bead(lug,m,[0,0,0],[.022,.052,.025]);
    hoop(lug,metal,[0,.046,0],.027,.006,[0,s>0?0:1.4,0]);
    bead(lug,metal,[0,-.013,.024],.009);
  }
  return bag;
}
// Wearable shoulder harness with a stitched lining and brass slides.
// Both the front fastener and the rear object stay attached during motion.
export function harness(g,worn,m,thread,trim=gold(),width=.061){
  const z=depth(worn);
  for(const s of sides){
    const pts=[[.251*s,.771,-z-.053],[.27*s,.859,-z-.025],
      [.292*s,.954,-z+.015],[.319*s,1.037,-.329],[.361*s,1.019,-.05],
      [.365*s,.948,.238],chest(.336*s,.846,worn,.003),chest(.308*s,.727,worn,.012),
      chest(.379*s,.625,worn,.013),[.521*s,.563,worn?.291:.17],
      [(worn?.621:.54)*s,.512,.008],[(worn?.548:.5)*s,.486,-.26],
      [.366*s,.482,-z+.05],[.267*s,.445,-z-.046]];
    webbing(g,m,thread,pts,width,.023);
    const buckle=group(g,chest(.313*s,.708,worn,.023),[0,.31*s,.082*s]);
    for(const d of sides){
      cord(buckle,trim,[[width*.56*d,-.04,0],[width*.56*d,.04,0]],.007);
      cord(buckle,trim,[[-width*.55,.04*d,0],[width*.55,.04*d,0]],.007);
    }
    cord(buckle,trim,[[-width*.55,0,.003],[width*.55,0,.003]],.0056);
    bead(buckle,trim,[0,-.021,.005],.009);
  }
}
export function links(g,pts,mat=gold(),r=.015){
  const path=curve(pts),count=Math.ceil(path.getLength()/(1.43*r));
  const basis=frame(path),matrix=new T.Matrix4();
  for(let i=0;i<=count;i++){
    const {p,side,n,tangent}=basis(i/count);
    // The long axis follows the chain in 3D, including the return over
    // the shoulder. Turn alternate links through the neighbouring eye.
    const a=group(g,p.toArray());
    a.quaternion.setFromRotationMatrix(matrix.makeBasis(tangent,side,n));
    hoop(a,mat,[0,0,0],r,r*.255,[i%2?1.36:.02,0,0],20).scale.y=.72;
  }
}
export function strand(g,pts,m,r=.017,spacers=false){
  const path=curve(pts),n=Math.ceil(path.getLength()/(r*1.97));
  cord(g,gold(),path,r*.29,false,n*2);
  for(let i=0;i<=n;i++){
    const sep=spacers&&i%5===3;
    bead(g,sep?shine():m,path.getPointAt(i/n).toArray(),(sep?.74:1)*r,undefined,14);
  }
}
export function neckPath(s,worn,x,y,h=.006){
  return [[.37*s,.96,-.08],[.365*s,.949,.264],chest(.335*s,.868,worn,.012),
    chest(.25*s,.806-.23*(.76-y),worn,.013),
    chest((.135+.5*x)*s,.72-.47*(.72-y),worn,h),chest(x*s,y,worn,h+.014)];
}
export function fringe(g,m,cap,p,l=.118,r=.026,rot=0){
  const a=group(g,p,[0,0,rot]);
  for(let j=0;j<31;j++){
    const t=2.39996*j,f=Math.sqrt((j+.5)/31);
    const fibre=cord(a,m,sample(9,u=>{
      const w=f*(.403+.79*u)+.057*sin(5*u+j);
      return [r*(cos(t+.47*u)*w+.38*u*u),-l*u*(1+.066*sin(j*2.7)),
        r*(sin(t+.47*u)*w+.32*u*u+.28*sin(PI*u))];
    }),r*.138,false,12,6);
    shade(fibre,(x,y,z)=>.67+.26*f+.09*cos(3*j)-.17*y/l);
  }
  bead(a,cap,[0,0,0],[r*.72,r*.9,r*.72]);
  for(const y of [-.26,-.56,-.82])hoop(a,shine(),[0,r*y,0],r*.655,r*.137,[PI/2,0,0],26);
}

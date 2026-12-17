import * as T from "three";
import {finished,lining,sprout} from "./head-workroom.js";
import {ball,put,tube} from "./tailor.js";
import {finish,gold,nap,pearl,silk,thread as floss,tint} from "./head-finishes.js";
import {panel,sew} from "./sewing.js";
import {crown,dashes,foldedStar,strand} from "./head-needlework.js";
import {markTrim} from "./head-trim.js";

const {sin,cos,PI}=Math, tau=PI*2;
const {abs,exp,max}=Math;
const shade=(d,r=1.21,b=1.42)=>[d,d**r,d**b];
const brassGold=()=>finish("brass","#e4ab59");
function inset(root,x,y,z,rx=0,ry=0,rz=0){
  const g=new T.Group();
  g.position.set(x,y,z);
  g.rotation.set(rx,ry,rz,"YXZ");
  root.add(g);
  return g;
}
// Work from a local brim at y=0. The affine seat follows the curls from
// front to back, keeping small sewn-on embellishments on the same surface.
function fit(root,scale,[x,y,z],[pitch,turn,roll],[dx,dy,dz]){
  const anchor=new T.Group(),pose=new T.Group();
  anchor.matrixAutoUpdate=false;
  anchor.matrix.set(1,0,0,x, 0,1,0,y, dx,dy,dz,z, 0,0,0,1);
  pose.rotation.set(pitch,turn,roll,"ZXY");
  pose.scale.setScalar(scale);
  root.add(anchor);anchor.add(pose);
  return pose;
}
const circle=(parent,mat,pos,r,w)=>put(parent,new T.TorusGeometry(r,w,w>.009?12:8,r>.095?80:r>.022?36:28),mat,pos);
const arc=(n,sample)=>Array.from({length:n},(_,i)=>sample(i/n));
function cord(root,mat,x,z,y,width){
  tube(root,mat,arc(24,t=>[x*sin(tau*t),y,z*cos(tau*t)]),width,true);
}
function piping(root,mat,at,k,n,begin=.03,end=.98){
  const line=t=>at(k/n,begin+t*(end-begin));
  tube(root,mat,Array.from({length:12},(_,i)=>line(i/11)),.005);
}

function ballStud(group,mat,pos,r){
  return put(group,new T.SphereGeometry(r,10,6),mat,pos);
}

// Attach badges and eyelets to the tangent of the actual cloth cut.
function seated(g,at,u,t,size=1){
  const loc=(u,v)=>new T.Vector3(...at(u,v)),here=loc(u,t);
  const x=loc(u+.001,t).sub(loc(u-.001,t)).normalize();
  const z=x.clone().cross(loc(u,t+.001).sub(loc(u,t-.001))).normalize();
  const y=z.clone().cross(x),p=inset(g,...here.toArray());
  p.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  p.scale.setScalar(size);
  return p;
}
function eyelet(g,at,u,t,size,metal,dark,stitches){
  const p=seated(g,at,u,t,size);
  ballStud(p,dark,[0,0,.002],.021).scale.z=.29;
  circle(p,metal,[0,0,.005],.018,.0048);
  circle(p,metal,[0,0,.006],.012,.0019);
  if(stitches)dashes(p,stitches,11,t=>[.026*sin(t*tau),.026*cos(t*tau),.0014],.00192);
}

function aviator(parent){
  const g=fit(parent,.532,[-.112,1.886,.566],[.216,-.067,.25],[.095,-.29,.68]);
  lining(g,{rx:.296,rz:.258,y:-.008,high:.36,color:"#cb9870",edge:"#613020"});
  const hide=finish("leather","#9f502a"),cocoa=finish("leather","#572a20");
  const edge=finish("piping","#552618"),bright=gold();
  const fleece=nap("wool","#ffeac8"),stitch=floss("#ffd195"),brass=brassGold();
  const at=crown(g,hide,[
    [-.01,.31,.27],[.01,.449,.38],[.072,.465,.402],[.225,.449,.39],
    [.327,.386,.348],[.408,.288,.258],[.466,.15,.132],[.483,0,0]
  ],{segments:144,rows:42,tile:.442,layout:"dome",
    dye:(a,t)=>shade(.962-.498*max(0,-cos(6*a))**6-.269*(1-t)**2+.035*sin(12*a+3*t)-.087*max(0,cos(19*a+3*t))*sin(2*PI*t)**2),
    shape:([x,y,z],a,t)=>{
    const seam=1-.026*Math.max(0,-cos(6*a))**10+.004*sin(18*a+1.72*sin(9*t))*sin(PI*t);
    return [x*seam,y+.007*sin(t*PI),z*seam];
  }});
  for(let k=0;k<6;k++){
    const u=(k+.5)/6;
    piping(g,edge,at,k+.5,6,.23,.99);
    for(const side of [-1,1])dashes(g,stitch,17,t=>{
      const [x,y,z]=at(u+side*.008,.28+.63*t);
      return [x*1.006,y+.002,z*1.006];
    },.0029);
  }
  // Soft sheepskin roll, rounded ear flaps and the leather goggle strap.
  const easeEar=a=>1-.118*max(0,cos(abs(a)-1.497))**19;
  const roll=crown(g,fleece,[[.045,.395,.345],[-.009,.459,.395],[.008,.498,.43],
    [.069,.485,.422],[.097,.42,.367]],{segments:216,rows:23,tile:1.083,
    shape:([x,y,z],a,t)=>{
      const tuft=.013*cos(32*a-5*t)*cos(13*t+1.5*sin(7*a))+.008*cos(61*a+13*t)+.006*sin(37*a+27*t);
      return [x*(1+tuft)*easeEar(a),y+.006*sin(29*a)+.016*cos(2*a)-.22*tuft,z*(1+tuft)];
    },
    dye:(a,t)=>shade(.867+.102*cos(32*a-5*t)*cos(13*t+1.5*sin(7*a))+.031*cos(61*a+13*t),1.27,1.59)});
  // Loose, staggered loops of shearling follow the uneven rolled edge.
  // Both ends dive into the nap. Leave the smooth inside clear.
  for(let j=0;j<2;j++)for(let i=0;i<63;i++){
    if(easeEar(tau*((i+.58)/63-.5))<.94)continue;
    const phase=i*23.158+j*.9,f=.37+.235*j+.036*sin(phase);
    strand(g,fleece,t=>{
      const u=(i+j*.49+.78*t+.194*sin(tau*t+phase*.052))/63;
      const [x,y,z]=roll(u,f+.093*sin(PI*t*1.7+.61*phase));
      const loft=.965+(.052+.008*cos(phase))*sin(t*PI);
      return [x*loft,y+.004*cos(t*tau+phase),z*loft];
    },7,t=>.0075+.0022*cos(phase+5*t),false,5);
  }
  const strap=crown(g,cocoa,[[.126,.433,.379],[.132,.473,.411],[.156,.475,.415],
    [.238,.46,.399],[.25,.426,.366]],{rows:24,tile:.37,
    dye:(a,t)=>shade(.982-.445*exp(-((t-.328)**2)*806)-.454*exp(-((t-.71)**2)*806)-.098*sin(4*a)**2)});
  for(const v of [.292,.733]){
    strand(g,edge,t=>strap(t,v),102,.0042,true);
    dashes(g,stitch,69,u=>{
      const [x,y,z]=strap(u,v<.5?.412:.65);return [x*1.005,y,z*1.005];
    },.00277);
  }
  ball(g,edge,[0,.481,0],[.043,.012,.043]);
  ball(g,brass,[0,.49,0],[.024,.007,.024]);
  for(const s of [-1,1]){
    const ear=inset(g,.441*s,.018,.026,0,s*1.18,-s*.12);
    ball(ear,fleece,[0,-.016,0],[.146,.171,.065]);
    tint(ball(ear,hide,[0,0,.028],[.131,.166,.056]),(x,y,z)=>shade(.655+.327*z*z));
    strand(ear,edge,t=>[.128*sin(tau*t),.162*cos(tau*t),.038],54,.0045,true);
    // The keeper wraps over the band at the temple. Its curved ends and
    // rivet both sit above the leather, not on the cap under it.
    const keeper=inset(g,s*.403,.186,.21,-.14,s*1.08,-.05*s);
    strand(keeper,brass,t=>{
      const a=t*tau,c=cos(a),d=sin(a);
      return [.042*Math.sign(d)*abs(d)**.55,.064*Math.sign(c)*abs(c)**.55,.011-.011*d*d];
    },40,.0087,true,9);
    ball(keeper,cocoa,[0,.001,.007],[.029,.053,.011]);
    circle(keeper,bright,[0,.016,.02],.011,.0035);
    ballStud(keeper,brass,[0,.016,.018],.0095);
    ballStud(keeper,brass,[0,-.019,.018],.0066);
    ball(ear,cocoa,[0,-.08,.065],[.046,.046,.014]);
    ball(ear,brass,[0,-.08,.077],[.027,.027,.012]);
    circle(ear,bright,[0,-.08,.081],.024,.0035);
    dashes(ear,stitch,19,t=>{
      const a=(t-.5)*PI;
      return [.107*sin(a),-.137*cos(a),.062];
    },.004);
    // The temple keeper is on the cap. Only the lower half of this padded
    // ear flap, below the rolled brim, can flex with its stud and stitches.
    markTrim(ear,0,[0,0,.02],[0,-.183,.012],"ear");
  }
  // Rolled leather patch with a pair of wing tips, under the cap button.
  const mark=seated(g,at,.5,.655);
  ball(mark,cocoa,[0,0,-.003],[.098,.047,.012]);
  strand(mark,edge,t=>[.095*sin(tau*t),.045*cos(tau*t),-.001],48,.0036,true);
  sprout(mark,[0,-.015,.011],.043,bright);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)strand(mark,brass,t=>[
      side*(.023+.012*j+t*(.033+.004*j)),.006*(1+j)-.021+.019*t+.004*cos(4*t),.011-.005*t
    ],9,t=>.0042*(1-.79*t));
  }
  // Two convex aquamarine lenses in rolled brass rims, pitched independently.
  const lens=finish("lens","#58cde4"),rubber=finish("piping","#301d1a");
  tube(g,brass,[[-.072,.207,.469],[0,.24,.488],[.072,.207,.469]],.021);
  const bridge=(u,v,h=0)=>{
    const t=u*2-1,w=v*2-1;
    return [.051*t,.239-.021*t*t+.03*w*(.86+.17*t*t),.514-.014*t*t-.009*w*w+h];
  };
  sew(panel(g,cocoa,16,8,(u,v)=>bridge(u,v),.274,.145),.032,{steps:4});
  for(const v of [.149,.851])dashes(g,stitch,6,t=>bridge(t,v,.002),.0025);
  for(const s of [-1,1]){
    const frame=inset(g,s*.197,.21,.397,-.13,s*.396);
    ball(frame,cocoa,[0,0,-.01],[.188,.174,.078]);
    circle(frame,edge,[0,0,.026],.165,.014);
    circle(frame,brass,[0,0,.047],.151,.023);
    circle(frame,bright,[0,0,.063],.161,.0063);
    circle(frame,rubber,[0,0,.056],.13,.012);
    circle(frame,bright,[0,0,.067],.137,.0052);
    const glass=put(frame,new T.SphereGeometry(1,56,34),lens,[0,0,.053]);
    glass.scale.set(.126,.126,.069);
    tint(glass,(x,y,z)=>{
      const falloff=abs(z),rim=.17+.83*falloff**.8;
      const sky=T.MathUtils.smoothstep(y+.11*(x*x+.23*s*x),-.76,.68);
      const blue=exp(-((y+.26+.218*x*x)**2)*11);
      const edge=exp(-((falloff-.394)**2)*231);
      return [(.058+.48*(1-sky)**3)*rim+.11*edge,
        (.024+.753*(1-sky)**2+.139*blue)*rim+.228*edge,
        (.128+.421*(1-sky)+.174*blue)*rim+.245*edge];
    });
    circle(frame,finish("bronze","#76503b"),[0,0,.071],.121,.0038);
    circle(frame,finish("gilt","#f5ca7a"),[0,0,.074],.119,.00143);
    // The knurled lip catches a chain of narrow glints on rotation.
    const oxide=finish("bronze","#7d4828");
    circle(frame,oxide,[0,0,.069],.151,.0027);
    for(let i=0;i<48;i++){
      const a=tau*i/48,b=a+.025;
      const p=new T.Vector3(.146*sin(a),.146*cos(a),.07),q=new T.Vector3(.156*sin(b),.156*cos(b),.07);
      put(frame,new T.TubeGeometry(new T.LineCurve3(p,q),1,.0021,5),bright);
    }
    for(let i=0;i<4;i++){
      const a=tau*(i+.5)/4,x=.151*sin(a),y=.151*cos(a);
      ballStud(frame,brass,[x,y,.069],.0074);
      strand(frame,oxide,t=>[x+.012*(t-.5)*cos(a+.26),y-.012*(t-.5)*sin(a+.26),.0762],3,.00125);
    }
    for(const y of [-.045,.045]){
      ball(frame,brass,[s*.179,y,.006],[.018,.018,.015]);
      ball(frame,bright,[s*.179,y,.016],[.012,.012,.006]);
      tube(frame,edge,[[s*.179-.007,y-.003,.022],[s*.179+.007,y+.003,.022]],.0018);
    }
  }
}

function sailorhat(parent){
  const g=fit(parent,.531,[-.108,1.899,.552],[.202,-.124,.233],[.103,-.306,.705]);
  lining(g,{rx:.283,rz:.269,y:.014,high:.341,color:"#f8dfb9",edge:"#1d3b61",seams:8});
  const white=finish("twill","#f7f0e4"),blue=finish("ribbon","#193660"),ink=nap("velvet","#192f58");
  const braid=finish("gilt","#d99c45"),thread=floss("#f9d891"),brass=gold(),stitch=floss("#d4b391");
  const at=crown(g,white,[[.113,.36,.322],[.19,.493,.421],
    [.247,.525,.467],[.317,.503,.443],[.408,.379,.342],[.453,.215,.202],[.467,0,0]],
    {segments:160,gores:8,tile:.935,rows:38,
      dye:(a,t)=>shade(.976-.382*max(0,cos(8*a))**5-.308*(1-t)**2-.122*max(0,cos(16*a))**7*(1-t),1.056,1.091),
      shape:([x,y,z],a,t)=>{
      const pleat=1-.046*max(0,cos(8*a))**8*sin(PI*t)+.013*sin(32*a+.83*sin(14*t))*(1-t);
      return [x*pleat,y,z*pleat];
    }});
  for(let k=0;k<8;k++){
    piping(g,white,at,k,8,.18,.99);
    dashes(g,stitch,19,t=>{
      const [x,y,z]=at(k/8+.006,.298+.587*t);
      return [x*1.004,y+.0018,z*1.004];
    },.00195);
  }
  for(const s of [-1,1])for(const u of [.281,.326])eyelet(g,at,.5+s*u,.465,.89,braid,ink,stitch);
  ball(g,blue,[0,.464,0],[.066,.03,.066]);
  circle(g,braid,[0,.49,0],.023,.0037).rotation.x=PI/2;
  sprout(g,[0,.495,.009],.023,brass,[-PI/2,0,0]);
  dashes(g,thread,17,t=>[.056*sin(tau*t),.481,.056*cos(tau*t)],.0027);
  crown(g,white,[[.01,.295,.29],[0,.43,.371],[.028,.468,.404],
    [.195,.539,.478],[.221,.55,.486],[.232,.533,.471],[.215,.495,.436]],
    {tile:.868,dye:(a,t)=>shade(.965-.246*exp(-((t-.615)**2)*136),1.078,1.142)});
  crown(g,blue,[[.028,.459,.39],[.035,.478,.413],[.147,.527,.465],[.154,.509,.442]],{tile:.654});
  cord(g,blue,.547,.486,.195,.011);
  cord(g,braid,.488,.426,.055,.006);
  cord(g,thread,.497,.436,.075,.0026);
  for(const phase of [0,PI])strand(g,phase?brass:braid,t=>{
    const a=t*tau,r=.0049*sin(98*a+phase);
    return [(.552+r)*sin(a),.191+.0056*cos(98*a+phase),(.491+r)*cos(a)];
  },536,.0056,true);
  dashes(g,thread,64,t=>[.523*sin(tau*t),.133,.46*cos(tau*t)],.0038);
  // Rope-edged gilt anchor badge with a separate eyelet and curved stock.
  const badge=inset(g,0,.153,.475,.16);
  ball(badge,ink,[0,0,0],[.156,.156,.041]);
  circle(badge,brass,[0,0,.016],.15,.0055);
  circle(badge,brass,[0,0,.026],.13,.0036);
  // Two interlocking plies spiral around the embroidered anchor patch.
  for(const phase of [0,PI]){
    const path=new T.CatmullRomCurve3(arc(192,t=>{
      const a=tau*t,b=32*a+phase,r=.141+.0049*cos(b);
      return new T.Vector3(r*sin(a),r*cos(a),.023+.0048*sin(b));
    }),true);
    put(badge,new T.TubeGeometry(path,228,.0066,7,true),phase?braid:finish("gilt","#f6cf77"));
  }
  for(const s of [-1,1]){
    foldedStar(badge,brass,[s*.079,.061,.031],.018,-s*.26);
    for(const [x,y] of [[.104,.03],[.05,.092]])ballStud(badge,thread,[s*x,y,.032],.0047);
  }
  circle(badge,brass,[0,.076,.05],.025,.009);
  tube(badge,brass,[[0,.053,.051],[0,-.02,.054],[0,-.095,.043]],.011);
  tube(badge,brass,[[-.05,.025,.05],[0,.025,.053],[.05,.025,.05]],.009);
  for(const s of [-1,1]){
    ballStud(badge,brass,[s*.05,.025,.05],.0113);
    tube(badge,brass,[[0,-.095,.043],[.061*s,-.067,.048],[.09*s,-.014,.042]],.011);
    const point=put(badge,new T.ConeGeometry(.026,.047,6),brass,[.09*s,-.018,.042]);
    point.rotation.z=-s*.25;
  }
  // A narrow double lay runs over the stock and under the shank.
  // Work in front of the metal only on the crossing, letting both ends
  // disappear into the felt at the flukes.
  const lay=new T.CatmullRomCurve3([[-.077,-.028,.041],[-.053,-.052,.061],
    [-.028,-.053,.063],[.023,-.025,.068],[.037,.002,.057],[.02,.012,.045],
    [-.023,.008,.041],[-.032,.027,.062],[0,.041,.071],[.04,.047,.048],[.023,.071,.037]
  ].map(p=>new T.Vector3(...p)));
  const frame=lay.computeFrenetFrames(124,false);
  for(const phase of [0,PI])strand(badge,phase?braid:thread,t=>{
    const a=tau*14*t+phase,k=Math.round(124*t);
    return lay.getPointAt(t).addScaledVector(frame.normals[k],.0027*sin(a))
      .addScaledVector(frame.binormals[k],.0027*cos(a)).toArray();
  },124,.0032);
  // Two silk tally ends emerging from the side knot.
  const knot=inset(g,.458,.129,.194,0,.36);
  ball(knot,blue,[0,0,0],[.064,.059,.05]);
  circle(knot,brass,[.017,0,.05],.029,.0042);
  foldedStar(knot,brass,[.017,0,.048],.021,-.12);
  for(let i=0;i<2;i++){
    const tail=(u,v,lift=0)=>{
      const w=(u-.5),s=v-(1-2*abs(w))*.145*v**11;
      return [.035+(.247-.078*i)*s+.05*w,
        -.013-(.113+.088*i)*s+.025*sin(s*PI*2)+.098*w,
        .019*sin(s*PI*2)-.12*s+.072*i*s+.008*cos(PI*w*3+i*.33+s*3)+lift];
    };
    const first=knot.children.length;
    const silkEnd=panel(knot,blue,14,26,(u,v)=>tail(1-u,v),.14,.4);
    tint(silkEnd,(x,y,z,j)=>{
      const v=Math.floor(j/15)/26;
      return shade(.894-.351*(1-v)**3+.091*sin(j%15*.656+3*v));
    });
    sew(silkEnd,.012);
    for(const u of [.067,.933])strand(knot,thread,t=>tail(u,t,.0017),28,.00158);
    for(const v of [.757,.84])strand(knot,braid,t=>tail(t,v,.002),16,.0051);
    for(const side of [0,1])strand(knot,braid,t=>tail(side*.5+.5*t,.995,.0018),10,.0024);
    markTrim(knot,first,tail(.5,0),tail(.5,1),"ribbon");
  }
}

function cloche(parent){
  const g=fit(parent,.514,[-.105,1.916,.539],[.265,-.12,.283],[.098,-.3,.69]);
  lining(g,{rx:.304,rz:.254,y:.071,high:.408,color:"#c6ddc0",edge:"#397866",seams:6});
  const jade=nap("felt","#76b1a1"),leaf=silk("#2a6b60");
  const sash=finish("ribbon","#cbe5bb"),ivory=silk("#fff9e5"),pollen=finish("gilt","#ebac53");
  const stitch=floss("#fff1ce"),vein=floss("#94b580");
  const wave=a=>.026*sin(2*a+.52)-.025*cos(a);
  crown(g,jade,[[.068,.32,.27],[.026,.541,.47],[.001,.606,.527],
    [.015,.621,.542],[.062,.561,.501],[.173,.472,.42],[.392,.426,.39],
    [.487,.353,.319],[.544,.208,.185],[.561,0,0]],
    {layout:"dome",tile:.734,segments:144,rows:52,
      dye:(a,t)=>{
        const q=.967-.171*exp(-((t-.48)**2)*31)-.082*cos(2*a+.12)*sin(PI*t);
        return [q*(.592+.408*t),q*(.782+.218*t),q*(.76+.24*t)];
      },
      shape:([x,y,z],a,t)=>[x,y+wave(a)*(1-T.MathUtils.smoothstep(t,.33,.58)),z]});
  tube(g,leaf,arc(40,t=>[.619*sin(tau*t),.014+wave(tau*t),.541*cos(tau*t)]),.013,true);
  dashes(g,stitch,89,t=>[.592*sin(tau*t),.044+wave(tau*t),.524*cos(tau*t)],.004);
  const ribbon=crown(g,sash,[[.118,.477,.42],[.124,.513,.456],[.156,.5,.441],
    [.254,.457,.411],[.261,.439,.393]],{tile:.385,rows:40,
      dye:(a,t)=>shade(.885+.103*cos(48*t+sin(a)*.67),1.17,1.32),
      shape:([x,y,z],a,t)=>{
        const w=1+.0052*cos(48*t+sin(a)*.67);
        return [x*w,y,z*w];
      }});
  for(const v of [.309,.71])strand(g,vein,t=>ribbon(t,v),84,.0029,true);
  cord(g,leaf,.49,.433,.18,.009);
  cord(g,vein,.497,.44,.173,.0035);
  cord(g,vein,.465,.413,.24,.004);
  dashes(g,stitch,92,t=>[.506*sin(tau*t),.141,.452*cos(tau*t)],.0028);
  // A hand-shaped spray of lily-of-the-valley. Each fluted bell turns
  // outwards so the stamens remain visible through the curled lip.
  const pin=inset(g,.16,.19,.406,-.26,.35,-.11);
  // Two pressed silk streamers tucked under the stems, folded around the
  // brim. The hem and gold pick follow the notch, including on the back.
  const emerald=finish("ribbon","#2e7061"),welt=floss("#c7bd74");
  for(const i of [0,1]){
    const streamer=(u,v,h=0)=>{
      const t=v-.107*v**9*(1-abs(2*u-1)),w=u*2-1;
      const x=-(.362-.107*i)*t+.031*w*t;
      const y=.017-.093*t-.102*i*t+.036*sin(2.07*PI*t+i*.656);
      return [x,y+w*(.017+.033*t),.041-.151*x*x-.64*x*x*t+.041*t+i*.103*t*t
        +.015*sin(t*8+i+.7)+.012*cos(4*w-2*t)+h];
    };
    const first=pin.children.length;
    const cut=panel(pin,emerald,12,32,(u,v)=>streamer(u,v),.28,.87);
    tint(cut,(x,y,z,k)=>{
      const u=k%13/12,v=Math.floor(k/13)/32,m=.698+.244*v-.149*cos(4*PI*u-2*v);
      return [m**1.2,m,m**1.42];
    });
    sew(cut,.011,{steps:3});
    for(const u of [.069,.931])strand(pin,welt,t=>streamer(u,t,.001),32,.00172);
    for(const side of [0,.5])strand(pin,vein,t=>streamer(side+.5*t,.992,.001),9,.0021);
    markTrim(pin,first,streamer(.5,0),streamer(.5,1),"ribbon");
  }
  // Small crystal buds on individually bent wires.
  for(const [x,y,a] of [[-.18,.112,.827],[-.157,.177,.63],[.17,.105,-.92],[.139,.156,-.49]]){
    const first=pin.children.length;
    strand(pin,vein,t=>[x*t,.028+(y-.028)*t+.036*sin(PI*t),.024+.037*t+.018*sin(PI*t)],18,t=>.0036-.0017*t);
    const bud=inset(pin,x,y,.063,-.16,0,a);
    ball(bud,pollen,[0,-.01,0],[.014,.014,.013]);
    ball(bud,pearl(),[0,.008,0],[.017,.024,.017]);
    for(const s of [-1,1])strand(bud,leaf,t=>[s*.014*t,-.021+.023*t,.004+.004*sin(t*PI)],9,t=>.0048*(1-.91*t));
    const end=new T.Vector3(0,.032,0).applyQuaternion(bud.quaternion).add(bud.position);
    markTrim(pin,first,[0,.028,.024],end.toArray(),"stem");
  }
  ball(pin,leaf,[0,.034,.013],[.088,.076,.043]);
  for(const [x,y,a,w] of [[-.114,.062,1.11,.135],[.091,.122,-.68,.152],[-.047,.166,.38,.12]]){
    const blade=inset(pin,x,y,.019,0,0,a);
    // A lance-shaped blade rolls around its midrib and curls at the tip.
    const edge=(u,t,h=0)=>{
      const s=u*2-1,wide=sin(PI*t)**.784;
      return [.061*s*wide*(1.092-.238*t)+.011*t*t,w*(2*t-1),
        .012+.037*wide*(.96-.81*s*s)+.0072*abs(s)+.016*sin(6*t)+.039*t**6+h];
    };
    const surface=panel(blade,leaf,12,20,edge,.274,.642);
    tint(surface,(x,y,z,i)=>{
      const t=Math.floor(i/13)/20,u=abs(i%13/6-1);
      return [.527+.45*t,.532+.464*t-.167*u,.773+.16*t-.15*u];
    });
    sew(surface,.008,{steps:3});
    strand(blade,vein,t=>edge(.5,.031+t*.94,.001),19,t=>.00346*(1-.853*t));
    for(const side of [-1,1])for(const t of [.142,.283,.424,.557,.686]){
      strand(blade,vein,s=>edge(.5+.395*s*side,t+.19*s+.042*s*s,.0014),7,s=>.00168*(1-.779*s));
    }
  }
  for(const [x,y,z] of [[-.083,.131,.086],[-.041,.158,.08],[.102,.089,.064]]){
    strand(pin,leaf,t=>[x*t,.054+(y-.054)*t+.018*sin(t*PI),.045+(z-.045)*t],13,.0036);
    ball(pin,pearl(),[x,y,z],[.0163,.0208,.0158],[0,0,-.27]);
    ballStud(pin,pollen,[x,y-.017,z],.0085);
  }
  for(const [x,y,a,k] of [[-.116,-.012,-.34,.91],[.105,.002,.35,.82],[.005,-.074,.02,1.04]]){
    const first=pin.children.length;
    tube(pin,leaf,[[.009,.018,.053],[x*.61,.104,.072],[x-.048*sin(a)*k,y+.045*k,.064]],.011);
    const bell=inset(pin,x,y,.098,-.69,0,a);
    bell.scale.setScalar(k);
    const lip=crown(bell,ivory,[[-.048,.033,.033],[-.079,.079,.079],[-.061,.083,.083],
      [-.026,.069,.069],[.03,.059,.059],[.065,.036,.036],[.074,0,0]],
      {segments:60,rows:26,tile:.298,layout:"dome",
      dye:(a,t)=>{
        const base=T.MathUtils.smoothstep(t,.483,.901),flute=(1+cos(a*6))*.127,inside=.28*(1-T.MathUtils.smoothstep(t,.092,.29));
        return [.995-.497*base-flute-inside,.958-.238*base-.82*flute-inside*1.35,.94-.603*base-flute-inside*1.84];
      },
      shape:([x,y,z],a,t)=>{
        const w=1-.119*cos(a*6)*sin(PI*t);
        return [x*w,y+.021*cos(6*a)*(1-T.MathUtils.smoothstep(t,.194,.63)),z*w];
      }});
    strand(bell,stitch,t=>lip(t,.226),72,.00269,true);
    strand(bell,vein,t=>lip(t,.806),48,.0021,true);
    for(let i=0;i<6;i++)strand(bell,ivory,t=>lip((i+.5)/6,.253+t*.541),11,t=>.00174-.00117*t);
    for(let i=0;i<5;i++){
      const a=tau*i/5,x=.029*sin(a),z=.029*cos(a);
      tube(bell,stitch,[[0,0,0],[x*.84,-.046,z*.84],[x,-.084,z]],.0036);
      ballStud(bell,pollen,[x,-.084,z],.01);
    }
    ball(bell,pearl(),[0,-.065,0],[.014,.023,.014]);
    // A bell and its stamens follow the same bent stem, keeping the base
    // of that stem tucked into the fixed leaf spray.
    const end=new T.Vector3(0,-.084*k,0).applyQuaternion(bell.quaternion).add(bell.position);
    markTrim(pin,first,[.009,.018,.053],end.toArray(),"stem");
  }
}

function newsboy(parent){
  const g=fit(parent,.523,[-.098,1.903,.546],[.241,.084,.217],[.105,-.31,.625]);
  lining(g,{rx:.297,rz:.27,y:.052,high:.31,color:"#d9a768",edge:"#632d21",seams:8,offset:-.035});
  const plaid=finish("tweed","#d8c0a3"),brown=nap("felt","#65392a");
  const trim=finish("leather","#6c3522"),stitch=floss("#e0ab72"),brass=brassGold();
  crown(g,brown,[[.045,.309,.283],[-.015,.431,.382],[.011,.454,.4],
    [.125,.453,.399],[.14,.416,.371]],{patternU:3,patternV:.28});
  const bill=(u,v,lift=0)=>{
    const a=(u-.5)*2.35,r=cos(a*1.33);
    return [(.444+.081*v)*sin(a),.039+.04*sin(a)**2-v*(.052+.052*sin(a)**2)+lift,
      .373*cos(a)+(.129+.195*r)*v];
  };
  const visor=panel(g,trim,64,20,(u,t)=>bill(u,1-t),2.14,.652);
  tint(visor,(x,y,z,i)=>{
    const t=Math.floor(i/65)/20;
    return shade(.978-.485*exp(-1680*(t-.044)**2)-.373*t-.09*sin(PI*4*x)**2,1.27,1.61);
  });
  sew(visor,.046);
  strand(g,brown,t=>bill(t,.953,.0004),48,.00321);
  strand(g,finish("piping","#a3562f"),t=>bill(t,.977,.001),63,.00282);
  strand(g,brown,t=>bill(t,.758,.0004),66,.00246);
  tube(g,finish("piping","#55271b"),Array.from({length:33},(_,i)=>bill(i/32,1,-.021)),.014);
  for(const v of [.909,.791])dashes(g,stitch,32,t=>bill(t,v,.002),.0035);
  // Eight check gores puff over the short leather peak. A dent on each
  // join follows the crown from the peak to the cloth-covered button.
  const at=crown(g,plaid,[[.115,.397,.36],[.085,.515,.479],[.128,.579,.526],
    [.223,.588,.523],[.347,.469,.421],[.423,.295,.253],[.451,.162,.143],[.46,0,0]],
    {segments:160,rows:44,tile:.809,gores:8,phase:.005,
      dye:(a,t)=>shade(.985-.367*max(0,cos(8*a))**7-.339*exp(-54*(t-.103)**2)-.066*cos(15*a+sin(13*t)),1.102,1.267),
      shape:([x,y,z],a,t)=>{
      const fold=1-.045*Math.max(0,cos(8*a))**11;
      return [x*fold,y-.052*cos(a)*sin(PI*t),z*fold+.071*cos(PI*t)];
    }});
  for(let k=0;k<8;k++){
    piping(g,brown,at,k,8,.07,.978);
    dashes(g,stitch,18,t=>{
      const [x,y,z]=at(k/8+.012,.13+t*.72);
      return [x*1.005,y+.002,z*1.005];
    },.003);
  }
  for(const s of [-1,1])for(const u of [.279,.332])eyelet(g,at,.5+s*u,.434,.938,brass,brown,stitch);
  // A burnished leather ticket cut to the left gore. Project every edge
  // onto the checks so it lies flush even at the lower crease.
  const tag=(x,y,h=0)=>{
    const [X,Y,Z]=at(.4375+x*.0236,.426+y*.058);
    return [X*(1+h),Y+h*.225,Z*(1+h)];
  };
  const round=(a,p=.526)=>Math.sign(a)*abs(a)**p;
  const blank=panel(g,trim,36,6,(u,v)=>{
    const a=u*tau;
    return tag(round(sin(a))*v,round(cos(a))*v,.015+.01*(1-v*v));
  },.52,.19,true);
  tint(blank,(x,y,z,i)=>shade(.991-.26*(Math.floor(i/37)/6)**5));
  sew(blank,.014,{steps:4,radial:true});
  const rim=(t,w,h)=>tag(round(sin(tau*t))*w,round(cos(tau*t))*w,h);
  strand(g,brown,t=>rim(t,.968,.0185),48,.0026,true);
  dashes(g,stitch,27,t=>rim(t,.854,.021),.00181);
  const badge=seated(g,at,.4375,.426);
  sprout(badge,[0,-.015,.012],.044,brown);
  sprout(badge,[0,-.014,.015],.04,brass);
  for(const s of [-1,1])ballStud(badge,brass,[.049*s,0,.012],.0058);
  ball(g,brown,[0,.46,-.071],[.071,.026,.071]);
  ball(g,plaid,[0,.472,-.071],[.066,.027,.066]);
  dashes(g,stitch,14,t=>[.058*sin(tau*t),.485,.058*cos(tau*t)-.071],.0025);
  ball(g,trim,[0,.058,.563],[.045,.024,.042]);
  const stud=inset(g,0,.067,.588,-.765);
  circle(stud,brass,[0,0,0],.025,.0045);
  ball(stud,finish("bronze","#845232"),[0,0,.001],[.021,.021,.009]);
  sprout(stud,[0,-.007,.01],.019,gold());
  for(const s of [-1,1]){
    const side=inset(g,s*.407,.055,.184,0,s*1.09);
    ball(side,trim,[0,0,0],[.067,.058,.033]);
    circle(side,brass,[0,0,.027],.034,.008);
    ball(side,brass,[0,0,.032],[.024,.024,.009]);
    ballStud(side,finish("bronze","#874e2a"),[0,0,.041],.008);
  }
}

function star(g,mat,x,y,z,r,angle=0){
  foldedStar(g,mat,[x,y,z],r,angle);
}
function witch(parent){
  const g=fit(parent,.415,[-.076,1.846,.594],[.222,-.071,.207],[.084,-.29,.716]);
  lining(g,{rx:.282,rz:.255,y:.042,high:.248,color:"#79588c",edge:"#391f4b",seams:5});
  const ink=nap("velvet","#362c5e"),iris=finish("damask","#995997"),dusk=nap("felt","#272144");
  const brass=gold(),floss=finish("gilt","#ffcc71");
  const brim=a=>.038*cos(3*a+.55)+.06*sin(a)**4;
  crown(g,ink,[[.038,.299,.275],[.035,.458,.411],[.006,.677,.55],
    [.019,.717,.594],[.045,.713,.59],[.073,.625,.516],[.102,.403,.365]],
    {segments:128,tile:.46,shape:([x,y,z],a,t)=>[x,y+brim(a)*sin(PI*t),z]});
  tube(g,iris,arc(42,t=>[.72*sin(tau*t),.03+brim(tau*t),.597*cos(tau*t)]),.014,true);
  dashes(g,floss,74,t=>[.689*sin(tau*t),.059+.834*brim(tau*t),.568*cos(tau*t)],.004);
  // Turn the centreline over at the tip, with each cross section normal
  // to the curve so the felt keeps its thickness inside the fold.
  const path=new T.CatmullRomCurve3([[0,.044,0],[.006,.22,0],[.035,.438,0],
    [.023,.662,0],[-.056,.791,0],[-.212,.824,0],[-.364,.713,0]].map(p=>new T.Vector3(...p)));
  const cone=(u,t)=>{
    const p=path.getPoint(t),n=path.getTangent(t),a=tau*(u-.5);
    const hollow=.087*max(0,cos(21*t-1.8*sin(3*a+9*t)))**3*sin(PI*t);
    const r=.462*(1-t)**1.32*(1+.041*cos(5*a+9*t)+.022*cos(33*t)-hollow);
    return [p.x+r*sin(a)*n.y,p.y-r*sin(a)*n.x,p.z+.91*r*cos(a)];
  };
  const first=g.children.length;
  tint(panel(g,ink,96,68,cone,2.66,1.32,true),(x,y,z,i)=>{
    const t=Math.floor(i/97)/68,a=(i%97/96-.5)*tau;
    const crease=.329*max(0,cos(21*t-1.8*sin(3*a+9*t)))**3*sin(PI*t);
    const hue=.802+.112*cos(5*a+9*t)+.081*cos(33*t)-crease;
    return [hue*(.714+t*.47),hue*(.473+t*.463),hue+.048];
  });
  // A line of couched gold thread runs from the band into the curl.
  for(const base of [.288,.711]){
    const at=t=>cone(base+.024*sin(t*7)+.112*t,.234+t*.643);
    strand(g,dusk,at,48,t=>.0047-.0036*t);
    dashes(g,floss,31,t=>{
      const p=at(t),o=path.getPoint(.234+t*.643);
      return new T.Vector3(...p).sub(o).setLength(.0046-.00265*t).add(new T.Vector3(...p)).toArray();
    },.00182);
  }
  // Pick a fine broken line in the velvet between pairs of actual mounts.
  const mapped=(cut,u,t,h)=>{
    const point=new T.Vector3(...cut(u,t));
    const dx=new T.Vector3(...cut(u+.001,t)).sub(point);
    const dy=new T.Vector3(...cut(u,t+.001)).sub(point);
    return point.add(dx.cross(dy).setLength(h)).toArray();
  };
  const lace=finish("gilt","#ddb582"),gem=finish("crystal","#ac7fd7");
  const marks=[[.416,.33,.057,.25],[.59,.409,.063,-.28],[.493,.518,.042,-.27],
    [.511,.312],[.547,.446],[.65,.492],[.464,.625],[.356,.46],[.266,.547],[.171,.478],
    [.105,.529],[.075,.39],[.169,.323],[.907,.37],[.813,.471],[.837,.56],[.705,.371]];
  for(const [k,j] of [[0,3],[3,1],[0,4],[1,4],[4,2],[1,5],[2,6],[0,7],[7,8],[8,9],[9,10],[10,11],[11,12],[9,12],[11,13],[13,14],[14,15],[15,5],[14,16],[16,5]]){
    const [a,t]=marks[k],[b,v]=marks[j],span=Math.round(b-a);
    const line=s=>mapped(cone,a+s*(b-a-span),t+(v-t)*s,.0015);
    strand(g,lace,line,22,.00167);
  }
  for(const [u,v,r,angle] of marks){
    const here=seated(g,cone,u,v);
    if(r){
      star(here,floss,0,0,0,r,angle);
      circle(here,brass,[0,0,r*.42],r*.183,.0031);
      ballStud(here,pearl(),[0,0,r*.445],.154*r);
    }else{
      circle(here,brass,[0,0,.003],.0128,.0033);
      ballStud(here,pearl(),[0,0,.005],.0099);
    }
  }
  for(let i=0;i<42;i++){
    const t=.275+.466*((i*.618034)%1),u=(i*.754877666+.044*sin(74*i))%1;
    const [x,y,z]=cone(u,t);
    ballStud(g,i%6?floss:pearl(),[x,y,z],.0024+.0021*(1+sin(i*41)));
  }
  const velvetBand=crown(g,iris,[[.105,.407,.377],[.116,.445,.399],[.138,.439,.39],
    [.273,.366,.327],[.293,.336,.301]],{tile:.599,dye:(a,t)=>shade(.964-.277*abs(2*t-1)**1.44)});
  cord(g,dusk,.434,.39,.142,.012);
  cord(g,floss,.381,.343,.25,.006);
  for(const side of [-1,1])strand(g,floss,t=>{
    const [x,y,z]=velvetBand(t,.598+.039*side*cos(tau*23*t));
    return [x*1.012,y,z*1.012];
  },216,.0034,true);
  const moon=new T.Shape();
  moon.moveTo(.073,.116);
  moon.bezierCurveTo(-.184,.143,-.157,-.171,.068,-.121);
  moon.bezierCurveTo(.11,-.11,.118,-.077,.103,-.079);
  moon.bezierCurveTo(-.037,-.108,-.059,.066,.073,.116);
  const badge=inset(g,.025,.209,.377,-.374,.062,-.17);
  ball(badge,dusk,[0,0,-.034],[.137,.142,.036]);
  put(badge,new T.ExtrudeGeometry(moon,{depth:.016,bevelSegments:3,bevelSize:.008,bevelThickness:.006}),brass);
  // Curved champlevé insert, echoed by tiny seed pearls and one amethyst.
  const panelMoon=new T.Shape();
  panelMoon.moveTo(.043,.103);
  panelMoon.bezierCurveTo(-.139,.104,-.142,-.133,.066,-.105);
  panelMoon.bezierCurveTo(-.038,-.108,-.071,.036,.043,.103);
  put(badge,new T.ExtrudeGeometry(panelMoon,{curveSegments:32,depth:.0022,bevelSegments:3,bevelSize:.0035,bevelThickness:.0026}),
    finish("shell","#f6cf94"),[0,0,.021]);
  star(badge,brass,.058,.009,.014,.065,-.18);
  circle(badge,brass,[.058,.009,.042],.018,.0038);
  ball(badge,gem,[.058,.009,.044],[.015,.015,.012]);
  for(let k=0;k<9;k++){
    const u=k/8,angle=PI*(.143+.719*u);
    const x=.047-.11*sin(angle),y=.101*cos(angle);
    ballStud(badge,brass,[x,y,.023],.0083-.0038*abs(2*u-1));
    ballStud(badge,pearl(),[x,y,.027],.0075-.0038*abs(2*u-1));
  }
  for(const s of [-1,1]){
    const here=seated(g,velvetBand,.5+s*.119,.598);
    star(here,brass,0,0,.003,.045,-.13*s);
    ballStud(here,pearl(),[0,0,.021],.0084);
    const swag=t=>mapped(velvetBand,.5+s*(.031+.088*t),.583-.244*sin(PI*t),.014);
    strand(g,brass,swag,50,.00249);
    for(let i=1;i<15;i++){
      const t=i/15;
      ballStud(g,i%2?brass:pearl(),swag(t),.0053+.0023*sin(t*PI));
    }
  }
  // Cap the tapered curl with a metal ferrule spanning the jump ring.
  const cap=path.getPoint(.967);
  strand(g,brass,t=>path.getPoint(.967+.033*t).toArray(),12,t=>.0064-.0021*t);
  ballStud(g,brass,cap.toArray(),.0091);
  ballStud(g,brass,[-.364,.713,0],.007);
  circle(g,brass,[-.352,.681,0],.031,.007);
  // The curl turns back over the cone. Weight by height to keep the
  // lower cone, velvet band and brooch fixed, including the wide left edge.
  const tip=markTrim(g,first,path.points[2].toArray(),path.points.at(-1).toArray(),"tip");
  tip.height=[.42,.668];
  const hanging=g.children.length;
  circle(g,brass,[-.355,.645,.003],.018,.005).rotation.y=1.176;
  star(g,brass,-.353,.574,0,.084,.1);
  for(const s of [-1,1]){
    ballStud(g,pearl(),[-.353,.574,.039*s],.017);
    circle(g,brass,[-.353,.574,.035*s],.02,.0037);
  }
  star(inset(g,-.353,.574,-.001,0,PI),brass,0,0,0,.084,-.1);
  const drop=markTrim(g,hanging,[-.353,.652,.002],[-.353,.49,0],"drop");
  drop.parent=tip;
}
export const millinery=finished({aviator,sailorhat,cloche,newsboy,witch});

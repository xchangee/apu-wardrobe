import {christmasHat} from "./christmas-hat.js";
import {markTrim} from './head-trim.js';
import {garden} from "./head-garden.js";
import {millinery} from "./head-millinery.js";
import {patisserie} from "./head-patisserie.js";
import {jewels} from "./head-jewels.js";
import * as T from "three";
import {cloth,ball,tube,put,shade} from "./tailor.js";
import {crown,seat,ribbon,textile,dashes} from "./hat-shapes.js";
import {sew} from "./sewing.js";
import {daisy} from "./embroidery.js";

const tau=2*Math.PI, {sin,cos,abs,pow}=Math;
const smooth=T.MathUtils.smoothstep;

function beret(parent){
  const red=cloth("#b72937"),binding=cloth("#911f2b");
  crown(parent,binding,[
    [2.043,.24,.23],[2.055,.384,.33],[2.072,.443,.394],
    [2.099,.454,.394],[2.135,.464,.387],[2.146,.422,.354]
  ],{rise:.036,patternU:2,patternV:.23,padding:.038});
  crown(parent,red,[
    [2.113,.423,.354],[2.106,.47,.407],[2.126,.52,.451],
    [2.175,.555,.474],[2.229,.566,.482],[2.296,.555,.466],
    [2.378,.494,.401],[2.453,.375,.306],[2.492,.214,.175],[2.507,0,0]
  ],{segments:144,rise:.03,patternU:2,patternV:.62,shape:([x,y,z],a,t)=>{
    const pinch=1-.016*pow(Math.max(0,cos(6*a+.19)),12);
    return [x*pinch-.102*smooth(t,.2,1),y+.084*x*sin(t*Math.PI),z*pinch];
  }});
  const tab=parent.children.length;
  tube(parent,binding,[[-.102,2.49,0],[-.099,2.529,-.003],[-.082,2.554,.008]],.029);
  ball(parent,red,[-.082,2.554,.008],[.03,.027,.031]);
  markTrim(parent,tab,[-.102,2.49,0],[-.082,2.554,.008],'stem');
  daisy(parent,[.212,2.305,.43],[-.4,.44,.15]);
}

function straw(parent){
  const wheat=cloth("#f2ba70","straw"),pink=cloth("#f4997d","lace");
  crown(parent,wheat,[
    [2.07,.32,.29],[2.089,.428,.348],[2.077,.535,.46],
    [2.071,.667,.556],[2.085,.7,.583],[2.104,.69,.577],
    [2.12,.578,.488],[2.154,.443,.388],[2.217,.419,.378],
    [2.388,.382,.357],[2.478,.318,.299],[2.531,.19,.172],[2.544,0,0]
  ],{segments:192,rows:156,rise:.053,arc:true,patternU:6,patternV:3.25,shape:([x,y,z],a,t)=>{
    const wave=(1-smooth(t,.4,1))*(.035+.012*sin(3*a+.5));
    const roll=-.0054*cos(tau*t*26)*(1-smooth(t,.83,1));
    const brim=1-smooth(t,.405,.519);
    return [x+roll*sin(a)*(1-brim),y+wave+roll*brim*(2*smooth(t,.184,.247)-1),z+roll*cos(a)*(1-brim)];
  }});
  crown(parent,pink,[
    [2.174,.423,.368],[2.178,.456,.396],[2.203,.449,.393],
    [2.293,.427,.386],[2.309,.387,.353]
  ],{rise:.025,patternU:3.5,patternV:.204,padding:.019});
  ribbon(parent,pink,[.083,2.255,.399],.91,[-.08,.195,.065],false);
}

function knit(parent){
  const wool=cloth("#bd98b9","wideRib"),band=cloth("#cda9cc","wideRib");
  crown(parent,wool,[
    [2.066,.302,.258],[2.162,.423,.378],[2.296,.433,.387],
    [2.389,.406,.368],[2.474,.349,.311],[2.54,.234,.214],[2.568,.139,.125],[2.585,0,0]
  ],{rise:.038,segments:256,rows:72,patternU:4,patternV:1.49,arc:true,shape:([x,y,z],a,t)=>{
    const pleat=1-.026*cos(a*32+.095*sin(26*t))+.006*sin(11.7*t*tau);
    return [x*pleat,y,z*pleat];
  }});
  crown(parent,band,[
    [2.069,.32,.289],[2.052,.43,.384],[2.075,.467,.419],
    [2.154,.479,.43],[2.234,.474,.426],[2.265,.452,.395],[2.253,.398,.337]
  ],{rise:.038,segments:256,rows:48,patternU:5,patternV:.83,arc:true,padding:.032,shape:([x,y,z],a,t)=>{
    const rib=1-.019*cos(40*a)+.003*sin(8.3*t*tau);
    return [x*rib,y,z*rib];
  }});
  const first=parent.children.length;
  const puff=cloth("#fff1db","fleece");
  textile(parent,puff,100,58,(u,v)=>{
    const a=tau*u,b=Math.PI*(v-.5),x=sin(a)*cos(b),y=sin(b),z=cos(a)*cos(b);
    const r=.133+.012*sin(15*x+5*y)*cos(14*y-12*z)+.008*cos(27*x+21*z)*sin(22*z+19*y);
    return [x*r,2.641+y*r*.94,z*r];
  },.61,.31);
  for(let k=0;k<116;k++){
    const y=1-2*(k+.5)/116,r=Math.sqrt(1-y*y),a=k*2.4;
    const q=.115+.011*sin(14*a+y);
    const tuft=ball(parent,puff,[q*r*sin(a),2.643+(q-.005)*y,q*r*cos(a)],[.034,.03,.029],[y,a,0]);
    const uv=tuft.geometry.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*.17+.14*k,uv.getY(j)*.081+.23*k);
  }
  // The sheared pile and all 116 tufts are one sewn pom-pom.
  markTrim(parent,first,[0,2.544,0],[0,2.65,0],'puff');
}

function star(parent){
  const outline=new T.Shape();
  const corners=Array.from({length:10},(_,i)=>{
    const a=i*tau/10,r=i%2?.065:.127;
    return new T.Vector2(-r*sin(a),r*cos(a));
  });
  const start=corners[0].clone().lerp(corners[9],.17);
  outline.moveTo(start.x,start.y);
  corners.forEach((p,i)=>{
    const q=p.clone().lerp(corners[(i+1)%10],.17);
    const end=corners[(i+1)%10].clone().lerp(p,.17);
    outline.quadraticCurveTo(p.x,p.y,q.x,q.y);
    outline.lineTo(end.x,end.y);
  });
  const badge=new T.ExtrudeGeometry(outline,{depth:.021,bevelThickness:.011,bevelSize:.009,bevelSegments:4});
  const badgeMount=new T.Group();parent.add(badgeMount);
  badgeMount.position.set(0,2.302,.415);badgeMount.rotation.x=-.42;
  put(badgeMount,badge,cloth("#ffc953","petal"));
  dashes(badgeMount,cloth("#fff0bb","lace"),26,t=>{
    const p=outline.getPointAt(t);return [.79*p.x,.79*p.y,.033];
  },.0033);
}

function cap(parent){
  const blue=cloth("#7896b3","denim"),hem=cloth("#617e9a","denim"),thread=cloth("#f3e4c7");
  const at=crown(parent,blue,[
    [2.06,.28,.261],[2.047,.413,.385],[2.065,.477,.44],
    [2.115,.499,.459],[2.225,.489,.446],[2.332,.451,.406],
    [2.411,.38,.339],[2.482,.232,.222],[2.515,.1,.093],[2.521,0,0]
  ],{segments:144,rise:.038,patternU:3.85,patternV:.91,arc:true,shape:([x,y,z],a)=>{
    const seam=1-.01*Math.pow(Math.max(0,cos(6*a)),20);
    return [x*seam,y,z*seam];
  }});
  for(let k=0;k<6;k++){
    const pts=Array.from({length:23},(_,j)=>at(k/6,.242+.739*j/22));
    tube(parent,hem,pts,.006);
    for(const s of [-1,1])dashes(parent,thread,18,t=>{
      const [x,y,z]=at(k/6+s*.006,.232+.606*t);
      return [x*1.011,y+.003,z*1.011];
    });
  }
  ball(parent,hem,[0,2.52,0],[.052,.034,.052]);
  const bill=(u,v,lift=0)=>{
    const a=(u-.5)*2.0;
    const reach=pow(Math.max(0,sin(Math.PI*u)),.71);
    // Round off the outer corners where the bill meets the two sides.
    const corner=(1-Math.sqrt(Math.max(0,1-smooth(v,.60,1)**2)))*pow(abs(2*u-1),5);
    const x=.478*sin(a)*(1+.29*v-.062*corner);
    const y=seat(a,2.087,.082)+.014+lift-.057*v-.098*v*sin(a)**2+.013*v*v;
    const z=.417*cos(a)+v*(.186+.065*reach)-.013*corner;
    return [x,y,z];
  };
  const visor=textile(parent,blue,60,15,(u,t)=>bill(u,1-t,.02),1.43,.38,false);
  shade(visor,(x,y,z)=>.85+.18*smooth(z,.37,.69));
  sew(visor,.042,{lining:.55});
  const rim=Array.from({length:49},(_,i)=>{
    const u=i/48;
    return bill(u,.91+.085*smooth(Math.min(u,1-u),0,.07),.004);
  });
  tube(parent,hem,rim,.012);
  for(const t of [.77,.891])dashes(parent,thread,34,u=>bill(.02+.96*u,t,.022),.0033);
  star(parent);
}


// Each hat is cut around its own brim, then tilted into the fleece in the
// head's bind pose. The three depth coefficients fit the forehead slope.
const fittings={
  noelHat:{cut:christmasHat,brim:0,scale:.63,at:[-.154,1.852,.59],angles:[.205,-.06,.257],depth:[.095,-.31,.745]},
  beret:{cut:beret,brim:2.055,scale:.537,at:[-.09,1.89,.563],angles:[.148,-.106,.224],depth:[.10,-.31,.72]},
  straw:{cut:straw,brim:2.1,scale:.461,at:[-.112,1.948,.506],angles:[.353,-.112,.256],depth:[.08,-.27,.76]},
  knit:{cut:knit,brim:2.055,scale:.57,at:[-.132,1.849,.587],angles:[.205,-.06,.32],depth:[.1,-.31,.722]},
  cap:{cut:cap,brim:2.06,scale:.55,at:[-.116,1.908,.54],angles:[.237,-.106,.266],depth:[.11,-.34,.57]}
};

const pieces={...garden,...millinery,...patisserie,...jewels};

export function hats(id){
  const group=new T.Group();
  group.position.x=.00792;
  if(Object.hasOwn(pieces,id))pieces[id](group);
  if(id==="bow")ribbon(group,cloth("#d56371","check","#ffe7dc"),[-.132,2.074,.444],1.04,[-.47,-.12,.2]);
  const fit=fittings[id];
  if(fit){
    const {cut,brim,scale,at:[x,y,z],angles,depth:[dx,dy,dz]}=fit;
    const mount=new T.Group(),pose=new T.Group(),piece=new T.Group();
    group.add(mount);mount.add(pose);pose.add(piece);
    cut(piece);
    piece.position.y=-brim;
    pose.rotation.set(...angles,"ZXY");
    pose.scale.setScalar(scale);
    mount.matrixAutoUpdate=false;
    mount.matrix.set(1,0,0,x, 0,1,0,y, dx,dy,dz,z, 0,0,0,1);
  }
  return group;
}

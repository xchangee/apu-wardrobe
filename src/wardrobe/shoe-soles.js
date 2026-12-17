import * as T from 'three';
import {shade} from './tailor.js';
import {panel} from './sewing.js';
import {finish} from './shoe-materials.js';
import {strand} from './shoe-notions.js';

const {PI,sin,cos,sign,abs,pow}=Math,tau=2*PI;
const sp=(x,e)=>sign(x)*pow(abs(x),e);
const groups={
  dress:['oxford','loafer','tartan'],
  slipper:['ballet','pearl','iris','meadow','lotus'],
  soft:['cub','tabby','panda']
};
function underside(g,id,spec,foot,heel){
  const tread=finish('rubber',spec.tread);
  const cushion=finish('rubber',new T.Color(spec.tread).lerp(new T.Color(spec.sole),.31).getHex());
  // Mould a bevelled pad into the sole instead of drawing a tread decal.
  // Flat contact patch on the ground, rounded walls, underside UVs in XZ.
  function pad(x,z,rx,rz,turn=0,e=.7,material=tread,n=16,h=.001){
    const inset=Math.min(.0035,rx*.36,rz*.36);
    const mesh=panel(g,material,n,4,(u,v)=>{
      const a=tau*u;
      const d=v===0?0:v===.25?inset:v===.5?.24*inset:0;
      return v===0?[0,h,0]:[sp(sin(a),e)*(rx-d),v===.25?h:v===.5?h+.0012:v===.75?h+.0036:.010,
        sp(cos(a),e)*(rz-d)];
    },1,1,true);
    const {position:p,uv,normal}=mesh.geometry.attributes;
    for(let i=0;i<p.count;i++){
      uv.setXY(i,(p.getX(i)+x)*5,(p.getZ(i)+z)*5);
      if(i<=n)normal.setXYZ(i,0,-1,0);
    }
    mesh.position.set(x,0,z);mesh.rotation.y=turn;
    return mesh;
  }
  function bud(z,r,m){
    for(const s of [-1,1])pad(s*r*.46,z+s*.002,r*.432,r*.745,s*.52,1.14,m,16,.002);
  }
  // Below the sole, a fine raised mould line catches a highlight around
  // the contact patch. Keep even the thinnest silicone edge above the floor.
  const line=(x,z,w,h,e,compound,y=.00126,r=.00106)=>{
    strand(g,compound,t=>[x+w*sp(sin(t*tau),e),y,z+h*sp(cos(t*tau),e)],r,48,true);
  };
  if(groups.dress.includes(id)||groups.slipper.includes(id)){
    const formal=groups.dress.includes(id);
    const bottom=finish(formal?'edge':'split',spec.sole);
    pad(0,heel+.111,.146,.086,0,.73,tread,36);
    pad(0,foot-.187,.167,.156,0,.89,bottom,48);
    line(0,heel+.111,.135,.075,.73,cushion);
    line(0,foot-.187,.157,.146,.89,formal?cushion:tread);
    if(formal){
      for(let n=-3;n<=3;n++)pad(0,heel+.111+.017*n,.123-.0031*n*n,.003,0,.55,bottom,12,.0006);
      line(0,foot-.187,.15,.139,.89,cushion,.0011,.0007);
    }
    bud(-.004,.04,formal?finish('lining',spec.edge):bottom);
    return;
  }
  if(groups.soft.includes(id)){
    // One pad with a rounded three-lobed outline. The narrow mould groove
    // rolls into the sidewall without crossing the flat contact surface.
    const palm=(x,z,rx,rz,angle,main)=>{
      const n=main?54:24;
      const sections=[[0,.0011],[.62,.0011],[.76,.0011],[.80,.0024],
        [.84,.0011],[.896,.0011],[.96,.0021],[1,.0044],[1.012,.01]];
      const face=panel(g,cushion,n,sections.length-1,(u,v)=>{
        const a=tau*u,[r,y]=sections[Math.round(v*(sections.length-1))];
        const s=r*(main?1+.122*cos(3*a)-.027*cos(6*a):1+.049*cos(a));
        const dx=rx*s*sin(a),dz=rz*s*cos(a);
        return [x+dx*cos(angle)+dz*sin(angle),y,z+dz*cos(angle)-dx*sin(angle)];
      },1,1,true);
      const {position:p,uv,normal}=face.geometry.attributes;
      for(let i=0;i<p.count;i++){
        uv.setXY(i,p.getX(i)/.218,p.getZ(i)/.218);
        if(i<=n)normal.setXYZ(i,0,-1,0);
      }
      shade(face,(x,y,z,i)=>Math.floor(i/(n+1))===3?.76:1);
    };
    for(const z of [-.112,.188]){
      const w=id==='cub'?.094:id==='tabby'?.08:.086;
      palm(0,z-.019,w,.052,0,true);
      for(let j=0;j<4;j++){
        const a=(j-1.5)*.635,outer=j===0||j===3;
        palm(.136*sin(a),z+.093*cos(a),outer?.025:.028,outer?.031:.035,a*.76,false);
      }
    }
    // Keep the sprout in the narrow gap between the two paw prints.
    bud(.064,.044,finish('moulded',id==='panda'?'#8cae84':spec.edge));
    return;
  }
  // Grip follows the use of the shoe. A lattice redistributes weight on
  // a board, while a directional chevron lets the tennis sole slide.
  if(id==='skate'){
    for(let i=0;i<13;i++)for(let j=-3;j<=3;j++){
      const x=(j+(i%2)*.5)*.056,z=-.175+.041*i;
      if(Math.abs(x)>.17-.069*((z-.071)/.246)**4)continue;
      pad(x,z,.0205,.0205,PI/4,.31,cushion,12);
    }
    return;
  }
  if(id==='court'){
    for(let j=0;j<17;j++)for(let column=0;column<4;column++){
      const w=.086-.026*((j-8)/8)**4,x=w*(column-1.5);
      pad(x,-.166+j*.0306,w*.49,.0074,(column%2?1:-1)*.291,.41,j%4?tread:cushion,12);
    }
    return;
  }
  if(id==='orbit'){
    for(const z of [-.114,.194]){
      const radius=z<0?.093:.138;
      for(let i=0;i<4;i++)line(0,z,radius*(1-.2*i),radius*(1-.2*i),1,i%2?tread:cushion,.0046,.0042);
      bud(z,.038,cushion);
    }
    for(const s of [-1,1])for(let i=0;i<5;i++)pad(s*(.143-.008*(i-2)**2),-.124+.039*i,.026,.011,s*(i-2)*.18,.55,cushion,12);
    return;
  }
  if(id==='frog'){
    for(let i=0;i<11;i++){
      const w=.168-.066*((i-5)/5)**4;
      for(const x of [-1,0,1]){
        const z=-.158+i*.046;
        strand(g,cushion,t=>[w*(x*2+2*t-1)/3,.0075,z+.010*cos(tau*t)],.0067,13);
      }
    }
    return;
  }
  const hiking=id==='trek'||id==='penguin';
  if(id==='fraise'){
    // Herringbone tread under the plaited jute foxing.
    for(let i=0;i<13;i++){
      const t=i/12,w=.172-.072*(2*t-1)**4;
      for(const s of [-1,1])pad(s*(w*.5+.004),-.167+.04*i,.5*w-.003,.0085,s*.235,.4,cushion,12);
    }
    return;
  }
  if(id==='apiary'){
    for(let i=0;i<8;i++){
      const z=-.164+.068*i;
      for(let j=-2;j<=2;j++){
        if((i===0||i===7)&&abs(j)===2)continue;
        pad(j*.067,z+.028*(abs(j)%2),.035,.032,PI/6,1,cushion,6);
      }
    }
    return;
  }
  const n=hiking?7:10;
  for(let i=0;i<n;i++){
    const t=i/(n-1),z=-.17+(foot+.10)*t;
    const w=(.177-.065*(2*t-1)**4)*(abs(t-.39)<.075?.81:1);
    const slant=(t<.32?-1:1)*(hiking?.28:.21);
    for(const s of [-1,1]){
      if(hiking){
        pad(s*(w-.023),z,.025,.029,s*slant,.39,tread,12);
        pad(s*(w/2-.022),z,.5*(w-.074),.018,-s*slant,.36,cushion,12);
      }else{
        pad(s*(w*.34+.006),z,w*.34-.006,.016,s*slant,.38,tread,12);
        pad(s*(w*.844+.005),z-.011,w*.143,.018,s*slant,.52,cushion,14);
      }
    }
  }
}

// Individual mouldings grow out of the lower wall, below the thread run.
// Pinch the shoulders into the side so the ribs do not read as glued rods.
function foxing({g,soleP,spec,id,cord},wall,rim,rubber){
  const light=finish('rubber',new T.Color(spec.sole).lerp(new T.Color(spec.tread),.095).getHex());
  const rib=(a,b,width,t0,t1,m,depth=.0025)=>{
    const strip=panel(g,m,4,4,(u,v)=>{
      const x=2*u-1,y=2*v-1;
      const t=t0+v*(t1-t0),foot=Math.max(0,1-t/.141);
      const turnIn=.004*foot*foot+.0019*Math.exp(-(((t-.25)/.039)**2));
      return soleP(a+b*y+x*width*(1-.28*y**4),t,depth*(1-x*x)*(1-y**4)-.00055-turnIn);
    });
    shade(strip,(x,y,z,i)=>.88+.12*sin(PI*(i%5)/4));
  };
  if(id==='trek'||id==='penguin'){
    // The lugs return onto the rand. An alternating chamfer is carried
    // around the toe and heel, away from the flex point in the waist.
    for(let i=0;i<36;i++){
      const a=(i+.5)*tau/36;
      if(abs(cos(a))<.16)continue;
      rib(a,.028*sign(sin(2*a)),.061,-.125,.32+.115*(i%2),rubber,.0056);
    }
  }else if(id==='skate'||id==='court'||id==='rally'||id==='orbit'){
    const span=id==='skate'?1.16:id==='rally'?.78:.91;
    const count=id==='skate'?18:id==='court'?14:11;
    const bumper=(u,v)=>{
      const x=2*u-1;
      return soleP(span*x,.025+v*(.414-.094*x**4),.00215*(1-x**10)*sin(PI*v)**.48-.00064-.0038*(1-v)**5);
    };
    const m=id==='rally'?rubber:id==='orbit'?rim:light;
    panel(g,m,64,6,bumper,2,.11);
    for(let i=-count;i<=count;i++){
      const a=span*.925*i/count;
      const b=(id==='skate'||id==='rally'?sign(i):(-1)**i)*.017;
      rib(a,b,.0175,.082,.391-.091*(i/count)**4,m,.0053);
    }
    if(id!=='rally')for(let i=-9;i<=9;i++)rib(PI+i*.065,.019,.018,.01,.387,m,.0024);
  }else if(id==='frog'){
    for(let i=0;i<40;i++)rib(i*tau/40,.031,.043,.01,.22,rubber,.0029);
  }else if(groups.dress.includes(id)){
    // A slim stacked edge. The burnished top of the welt stays visible
    // under the upper, the darker ledge sits under the stitching.
    cord(wall,t=>soleP(t*tau,.835,-.0004),.00205,114,true);
    cord(rim,t=>soleP(t*tau,.155,-.0009),.00134,112,true);
  }else if(groups.soft.includes(id)||groups.slipper.includes(id)||id==='apiary'){
    cord(light,t=>soleP(t*tau,.338,-.0001),.002,112,true);
  }
}

export function makeSole({g,spec,id,round,cord,stitch,soleP,ring,low,y0,front,heel}){
  const dress=groups.dress.includes(id),fine=groups.slipper.includes(id);
  const trainer=id==='rally'||id==='court'||id==='orbit'||id==='skate';
  const outdoor=id==='trek'||id==='penguin'||id==='apiary';
  const rubber=finish('rubber',spec.tread);
  const wall=finish(dress?'edge':fine?'lining':id==='frog'?'moulded':id==='fraise'?'canvas':'foam',spec.sole);
  const rim=finish(dress?'calf':fine?'nappa':'rubber',spec.edge);
  const outsole=round(rubber,[
    [.008,0,.06,.06],ring(.008,-.029),ring(.009,-.017),ring(.012,-.009),
    ring(y0,-.003),ring(y0+.003,-.004),ring(y0+.004,-.014)
  ],.08);
  const {uv,position,normal}=outsole.geometry.attributes;
  // Apply the sole compound from a planar mould across the flat underside.
  const columns=outsole.geometry.userData.cut.cols;
  for(let i=0;i<2*columns;i++){
    uv.setXY(i,position.getX(i)/.218,position.getZ(i)/.218);
    if(i<columns)normal.setXYZ(i,0,-1,0);
  }
  shade(outsole,(x,y)=>.86+.14*T.MathUtils.smoothstep(y,.008,y0));
  const mid=y0+(low-y0)*(dress?.38:.25);
  const stitchLine=y0+(low-y0)*.66;
  const channel=spec.thread?[
    ring(stitchLine-.004,0),ring(stitchLine-.0018,-.00118),
    ring(stitchLine+.0018,-.00118),ring(stitchLine+.004,0)]:[];
  const walls=round(wall,[ring(y0-.002,-.009),ring(y0,-.003),ring(y0+.004,0),
    ring(mid-.0019,0),ring(mid,-.0018),ring(mid+.002,0),...channel,
    ring(low-.007,0),ring(low-.002,-.002),ring(low,-.008),ring(low,-.024),
    [low,0,.06,.06]],.11,112);
  shade(walls,(x,y)=>.99-.18*Math.exp(-(((y-mid)/.002)**2))-.11*T.MathUtils.smoothstep(y,low-.007,low)
    -(spec.thread?.25:0)*Math.exp(-(((y-stitchLine)/.0037)**2)));
  foxing({g,soleP,spec,id,cord},wall,rim,rubber);
  cord(rim,t=>soleP(t*tau,1,-.002),fine?.0037:dress?.0049:.0053,96,true);
  if(trainer||dress||outdoor||id==='frog'){
    const stripe=dress?rubber:id==='frog'?finish('rubber','#a3d881'):rim;
    cord(stripe,t=>soleP(t*tau,dress?.38:.25,-.00065),outdoor?.0025:.00185,96,true);
  }
  if(spec.thread)stitch(finish('thread',spec.thread),t=>soleP(t*tau,.66,-.00051),dress?82:70,dress?.00176:.00196);
  underside(g,id,spec,front,heel);
}

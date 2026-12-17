// Miniature sweets. Every mould is made in the bind pose, with the handle
// returning into the left mitten. Geometry is shared with the offline AO pass.
import * as T from 'three';
import {solid, put, shade, loft} from './tailor.js';
import {printed} from './hand-prints.js';
import {finish,tint,milkTea} from './hand-materials.js';
import {panel, sew} from './sewing.js';

const {PI, sin, cos, sqrt, exp, abs, max, pow}=Math, tau=2*PI;
const grip=[-.631,.534,.034], origin=[0,0,0];
const lerp=(a,b,t)=>a+(b-a)*t;
const sp=(x,k)=>Math.sign(x)*pow(abs(x),k);
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const icing=color=>finish('candy',color);
const cream='#ffefd1', dark='#3b1b20', rouge='#ff8293';
function group(parent,position,rotation=origin){
  const g=new T.Group();
  g.position.set(...position);
  g.rotation.set(...rotation);
  parent.add(g);
  return g;
}
function uvScale(mesh,w,h){
  const uv=mesh.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/.55,uv.getY(i)*h/.55);
  return mesh;
}
function puff(parent,mat,p,s,rot=origin,n=16){
  const mesh=put(parent,new T.SphereGeometry(1,n,Math.ceil(n*.625),1.5*PI),mat,p,rot);
  mesh.scale.set(...s);
  return uvScale(mesh,PI*(s[0]+s[2]),PI*s[1]);
}
function piping(parent,mat,points,r,n=12,m=8,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
  const geo=new T.TubeGeometry(curve,n,r,m,closed);
  if(!closed){
    const idx=Array.from(geo.index.array),end=n*(m+1);
    for(let i=1;i<m-1;i++)idx.push(0,i,i+1,end,end+i+1,end+i);
    geo.setIndex(idx);
  }
  return uvScale(put(parent,geo,mat),curve.getLength(),tau*r);
}
function stroke(g,m,points,r){
  piping(g,m,points,r,14,9);
  for(const p of [points[0],points.at(-1)])puff(g,m,p,[r,r,r],origin,10);
}
function ring(g,mat,y,r,width){
  return uvScale(put(g,new T.TorusGeometry(r,width,9,56),mat,[0,y,0],[PI/2,0,0]),tau*r,tau*width);
}
function turned(g,mat,rows){
  return uvScale(loft(g,mat,rows.map(([y,r])=>[y,r,r]),1,56),
    tau*max(...rows.map(a=>a[1])),rows.at(-1)[0]-rows[0][0]);
}
// The handle and the sweet share an axis through the mitten. The slight
// cant on the upper mould keeps the sugar faces visible from the front.
function skewer(g,tilt,length,mat,r,top,flat=1){
  const stem=group(g,grip,tilt);
  const stick=group(stem,origin);
  stick.scale.z=flat;
  piping(stick,mat,[origin,[0,length*.5,0],[0,length+top,0]],r,16,16);
  puff(stick,mat,origin,[r,r,r]);
  return group(stem,[0,length,0]);
}
function mint(g,p,rot,size=1){
  const leaf=group(g,p,rot);
  leaf.scale.setScalar(size);
  const xy=(u,v)=>{
    const w=.015+.985*sin(v*PI)**.8;
    return [.034*(2*u-1)*w*(.97+.03*sin(v*13*PI)),.106*v,.014*w*(1-.63*abs(2*u-1))+.023*v**3];
  };
  sew(panel(leaf,finish('leaf','#609648'),8,16,xy,.19,.3),.007,{steps:3});
  const vein=finish('leaf','#a6c568');
  piping(leaf,vein,path(6,v=>xy(.5,.05+.9*v)),.0021,12);
  for(const side of [-1,1])for(const y of [.2,.38,.56])
    piping(leaf,vein,path(3,v=>xy(.5+side*.38*v,y+.19*v)),.00125,5,5);
}
// Drape the icing over exactly the underlying rounded form. Vary the
// latitude of the hem independently so it also drips down the back.
function glaze(g,shape,mat,flavour){
  function drop(a){
    const lengths=flavour?[.52,.32,.71,.28,.45,.63,.32,.49,.19,.68]:[.52,.28,.74,.4,.68,.24,.58,.37];
    let b=flavour?.76:.68;
    for(let j=0;j<lengths.length;j++){
      const t=a-tau*(j+.17+.09*sin(3*j))/lengths.length;
      b-=lengths[j]*exp(40*(cos(t)-1));
    }
    return b;
  }
  function skin(u,v){
    const a=tau*(u-.5),b=lerp(drop(a),PI/2-.006,v);
    return shape(a,b,.008+.004*exp(-24*v));
  }
  const shell=panel(g,mat,160,22,skin,1.34,.41,true);
  shade(shell,(x,y,z,i)=>.88+.12*Math.min(1,i/(161*3)));
  sew(shell,.013,{steps:6,lining:.74,roll:1.09});
  const colours=['#fa6989','#ffd054','#77d5c8','#fff0da'].map(icing);
  // Align each sugar strand to the local tangent plane.
  for(let j=0;j<27;j++){
    const a=j*2.39996,b=.805+.43*((j*13)%27)/26;
    const point=t=>shape(a+.15*cos(j*7.3)*t,b+.083*sin(j*7.3)*t,.01005);
    const c=colours[j%4],r=.0035+.0009*cos(j*3.9);
    if(j%5===1){
      const a=point(0);
      puff(g,icing('#ffde98'),a,[.007,.0065,.0065],origin,12);
      continue;
    }
    piping(g,c,[point(-1),point(0),point(1)],r,4,7);
    for(const k of [-1,1])puff(g,c,point(k),[r,r,r],origin,8);
  }
}
function gelato(g){
  // Model the crossed ridges in the shell itself. The wafer tapers through
  // the mitten right to the rounded point, and toasts in the recesses.
  const cup=group(group(g,grip,[.48,-.17,.604]),[0,.202,0]);
  const biscuit=finish('waffle','#f6b75f'),cone=finish('waffle','#ffffff');
  const pattern=(u,v)=>{
    const q=.415*Math.log(1+1.92*v);
    const a=(.5+.5*cos(tau*11*(u+q)))**3.3,b=(.5+.5*cos(tau*11*(u-q)))**3.3;
    return 1-(1-a)*(1-b);
  };
  const wafer=panel(cup,cone,154,112,(u,v)=>{
    const a=tau*u,r=.009+.109*v+(.0016+.0058*v)*pattern(u,v);
    return [r*sin(a),-.21+.346*v,r*cos(a)];
  },2,1.15,true);
  tint(wafer,'#b95a1e','#ffce79',(x,y,z,i)=>{
    const u=(i%155)/154,v=Math.floor(i/155)/112;
    return .09+.047*sin(7*tau*u+42*v)+.78*pattern(u,v)+.125*v;
  });
  puff(cup,biscuit,[0,-.21,0],[.0107,.0107,.0107],origin,20);
  turned(cup,biscuit,[[.123,.115],[.133,.128],[.149,.128],[.154,.116],[.15,0]]);
  ring(cup,biscuit,.131,.122,.0067);
  ring(cup,finish('waffle','#d88b3d'),.141,.124,.0047);
  // A single folded wafer lip rolls into the bottom of the scoop.
  ring(cup,biscuit,.148,.122,.0073);
  for(const top of [false,true]){
    const scoop=group(cup,top?[.013,.356,.002]:[-.004,.225,0]);
    const r=top?.12:.142, gelato=finish('scoop',top?'#ff9cab':'#8adebc');
    const shape=(a,b,off=0)=>{
      const fold=(.0026*sin(10*a+2*b)*cos(b)+.002*sin(4*b+a*5)+.0011*cos(21*a-6*b)*sin(b*17))*cos(b);
      const radius=(r+off+fold)*cos(b);
      return [radius*sin(a),(.92*r+off)*sin(b),radius*cos(a)];
    };
    tint(panel(scoop,gelato,88,40,(u,v)=>shape(tau*(u-.5),PI*(v-.5)),1.75,.74,true),
      top?'#ffb7ba':'#b9e0df','#ffffff',(x,y,z)=>.57+2.9*y+.15*sin(x*42+z*13+y*16));
    // Fragments of strawberry and dark chocolate caught just under the scoop.
    const chip=finish('scoop',top?'#d7475a':'#714239');
    for(let i=0;i<39;i++){
      const a=i*2.39996,b=-.59+.98*((i*17)%39)/39;
      if(top&&b>.13)continue;
      const w=.002+.0021*(1+sin(i*1.8));
      puff(scoop,chip,shape(a,b,-.0014),[w,.0027,.0032],[-b,a,2.2*i,'YXZ'],8);
    }
    const hem=top?-.543:-.484;
    const collar=panel(scoop,gelato,132,16,(u,v)=>{
      const a=u*tau,h=-v*tau,clump=cos(11*a+.65*sin(9*a)+.4*sin(4*a));
      const scatter=.0019*cos(a*31+h*2)+.0014*sin(21*a-h*3);
      const k=.013+.0042*clump+.0024*sin(8*a)+scatter;
      const b=hem+.054*sin(8*a)+.026*sin(19*a)-.042*clump;
      const rho=(r-.0015)*cos(b)+(k+.003)*sin(h);
      return [rho*sin(a),.92*r*sin(b)+(.008+k)*cos(h),rho*cos(a)];
    },1.76,.25,true);
    tint(collar,top?'#f6bfb6':'#aedde0','#ffffff',(_,y,z)=>.57+9*(y+.055)+.08*sin(127*z));
    for(let j=0;j<23;j++){
      const a=tau*(j+.32)/23,w=.005+.004*abs(sin(4.56*j));
      puff(scoop,gelato,shape(a,hem-.13+.069*sin(8*a),.003),[1.24*w,w,w],[.29,a,0,'YXZ'],10);
    }
    if(top){
      glaze(scoop,shape,finish('chocolate','#692d26'),true);
      // A real dimple at the stalk and a deeper ruby tone under the fruit.
      const cherry=group(scoop,[-.012,.143,.004]);
      const fruit=panel(cherry,finish('candy','#ffffff'),36,22,(u,v)=>{
        const a=u*tau,t=(v-.5)*PI,w=.049*cos(t)*(1+.047*cos(2*a));
        return [w*sin(a),.045*sin(t)-.013*max(0,sin(t))**16,w*cos(a)];
      },1,1,true);
      tint(fruit,'#97052a','#fc2d49',(_,y)=>.47+11*y);
      piping(scoop,finish('maple','#745130'),[[-.012,.17,.004],[-.001,.212,.004],[.031,.238,-.004]],.0039);
      puff(scoop,finish('maple','#745130'),[.031,.238,-.004],[.0046,.0042,.0042]);
      mint(scoop,[.009,.135,-.018],[.2,-.28,-1.24],.95);
      // Small sugar stars nestled in the chocolate on either side.
      for(const [a,b] of [[.35,.79],[-1.49,.88],[2.75,.72]]){
        const p=shape(a,b,.0105),star=group(scoop,p,[-b,a,.23,'YXZ']);
        panel(star,icing('#ffdc69'),30,8,(u,v)=>{
          const q=-u*tau,t=PI*(v-.5),r=.014*cos(t)*(.76+.24*cos(5*q));
          return [r*sin(q),r*cos(q),.005*sin(t)];
        },1,1,true);
      }
    }
  }
}

function boba(g){
  const cup=group(g,[-.8,.585,.249],[-.115,-.11,.295]);
  const mint=finish('linen','#2a877f'),lid=finish('enamel','#fff7e6');
  const pipingCord=finish('silk','#fff1d3');
  // A short padded carrier arcs around the back to the palm.
  cup.updateMatrix();
  const hand=new T.Vector3(...grip).applyMatrix4(cup.matrix.clone().invert()).toArray();
  piping(cup,mint,[[.049,.02,-.083],[.093,-.036,-.183],[.115,-.064,-.226],hand,
    [.144,-.048,-.24],[.149,.031,-.212],[.134,.117,-.15],[.103,.17,-.056]],.0185,40,16);
  // The contact baker treats a clear wall as a solid occluder. Ignore that
  // shadow only on the contents. Keep vertex colours on all exposed details.
  const boba=['#592328','#36101c','#67261c'].map(c=>finish('tapioca',c));
  const drink=turned(cup,milkTea(),[[.005,0],[.006,.109],[.01,.112],[.112,.122],[.145,.125],[.145,0]]);
  const {position:pos,uv}=drink.geometry.attributes;
  for(let i=0;i<pos.count;i++)uv.setXY(i,i%57/56,(pos.getY(i)-.005)/.119);
  turned(cup,finish('cream','#edb97d'),[[.13,.12],[.241,.136],[.273,.14],[.274,0]]);
  for(let row=0;row<3;row++){
    const count=[15,14,9][row];
    for(let j=0;j<count;j++){
      const a=tau*(j+.47*row)/count,y=.032+.033*row+.005*sin(5*a)+.0027*sin(2.83*j);
      const r=.108+.1*y,s=.0202+.0023*sin(4*a)+.0014*cos(3.7*j);
      puff(cup,boba[(row*2+j)%3],[r*sin(a),y,r*cos(a)],[s,s,.007],[0,a,0],24);
    }
  }
  const wall=finish('crystal','#fff3db');
  turned(cup,wall,[[0,.107],[.002,.114],[.008,.117],[.12,.129]]);
  // Narrow pearly reflections on the moulded wall wrap around with the cup.
  const glint=finish('glint','#ffffff');
  for(const [a,w,y0,y1] of [[-.65,.045,.032,.101],[-.54,.014,.071,.106],[1.2,.029,.017,.068],[3.72,.029,.04,.103]]){
    panel(cup,glint,5,20,(u,v)=>{
      const y=y0+(y1-y0)*v,r=.11614+.10714*y,t=a+w*(2*u-1)*sin(PI*v)**.29;
      return [r*sin(t),y,r*cos(t)];
    });
  }
  ring(cup,finish('glass','#ffdea7'),.007,.11,.005);
  ring(cup,lid,.002,.105,.003);
  // Whipstitched canvas carrier and a raised paw patch, front and back.
  const wrap=turned(cup,printed('linen','#268277','confetti'),[[.117,.12],[.119,.131],[.239,.144],[.241,.134]]);
  const carrier=wrap.geometry.attributes;
  for(let i=0;i<carrier.uv.count;i++){
    const u=i%57/56,y=carrier.position.getY(i);
    carrier.uv.setXY(i,4*u+.25,.53+(y-.18)*5.6);
  }
  for(const [y,r] of [[.121,.131],[.237,.143]]){
    ring(cup,pipingCord,y,r,.0037);
    const inner=y<.15?.1315:.1425;
    for(let j=0;j<48;j++){
      const a=tau*j/48;
      piping(cup,pipingCord,[a,a+.066].map(t=>[inner*sin(t),y<.15?y+.01:y-.01,inner*cos(t)]),.0012,2,4);
    }
  }
  for(const side of [0,PI]){
    const mark=group(cup,origin,[0,side,0]);
    const label=group(mark,[0,.181,.137],[-.1,0,0]);
    puff(label,lid,origin,[.061,.061,.016],origin,36);
    put(label,new T.TorusGeometry(.055,.00168,7,56),finish('silk','#edc470'),[0,0,.0065]);
    const peach=finish('glaze','#e88754');
    for(const s of [-1,1]){
      puff(label,peach,[s*.011,-.014,.016],[.022,.016,.008],[0,0,-s*.45],22);
      puff(label,peach,[s*.014,.023,.016],[.01,.014,.006],[0,0,-s*.2],20);
      puff(label,peach,[s*.036,.009,.013],[.009,.012,.006],[0,0,-s*.58],20);
    }
  }
  turned(cup,lid,[[.266,.138],[.267,.15],[.274,.157],[.299,.157],[.305,.149],[.306,0]]);
  ring(cup,finish('enamel','#36a89e'),.283,.157,.004);
  ring(cup,lid,.301,.15,.005);
  // The piped cream is one closed spiral mound. Its ridges rise into a
  // gently bent peak instead of leaving the end of a tube on the surface.
  const creamSwirl=(u,v)=>{
    const a=tau*u,helix=tau*(2.45*v-u);
    const ridge=1-(.5+.5*cos(helix+.41*sin(helix)))**.46;
    const r=(.134+.022*ridge-.0025*cos(2*helix)+.003*cos(9*a-5*v)*(.6+.4*ridge))*sqrt(1-v**1.42);
    const tip=v**5;
    return [r*sin(a)+.022*tip,.296+.124*v+.016*tip,r*cos(a)-.008*tip];
  };
  tint(panel(cup,finish('cream','#fff9eb'),92,84,creamSwirl,1,1,true),'#ffe2bd','#ffffff',
    (x,y,z,i)=>.5+(y-.32)*2.72-.31*cos(tau*(2.45*Math.floor(i/93)/84-i%93/92)));
  const straw=group(cup,[-.03,.337,-.014],[-.08,0,.22]);
  turned(straw,finish('paper','#fff1df'),[[0,.024],[.191,.024],[.195,.022],[.195,.016],[.12,.016]]);
  turned(straw,solid('#77343c'),[[.182,.0158],[.182,0]]);
  panel(straw,finish('paper','#e4425f'),144,3,(u,v)=>{
    const a=tau*4*u;
    return [.02475*sin(a),.037+.137*u+.016*v,.02475*cos(a)];
  },1,1);
  // Coat a real fluted swirl. Short crumbs lie along its local tangent.
  const crumbs=[finish('chocolate','#8f3620'),icing('#f6797d'),icing('#fdb041')];
  for(let i=0;i<32;i++){
    const u=i*.6180339%1,v=.15+.66*(i*13%32)/32;
    if(u<.19&&v>.365)continue;
    const p=creamSwirl(u,v);
    puff(cup,crumbs[i%3],p,[.0039+.0014*sin(5*i),.0028,.003],[-.46,u*tau,sin(i*7),'YXZ'],9);
  }
  const berry=group(cup,[.073,.381,.059],[.27,.15,-.49]);
  const seeds=[];
  for(const [b,n] of [[-.93,6],[-.55,9],[-.15,11],[.23,12],[.61,10],[.92,7]]){
    for(let i=0;i<n;i++)seeds.push([tau*(i/n+b*.147),b+.032*cos(5*i)]);
  }
  // The skin dips around each individual seed. A wide shoulder and a
  // narrow base keep the berry recognisable even without the calyx.
  function flesh(a,b,d=0){
    const r=(.048+d)*cos(b)*(1+.27*sin(b)+.031*cos(3*a));
    return [r*sin(a),(.061+d)*sin(b)-.009*max(0,sin(b))**12,r*cos(a)];
  }
  const skin=panel(berry,finish('fruit','#ffffff'),88,48,(u,v)=>{
    const a=u*tau,b=PI*(v-.5);let d=0;
    for(const [t,y] of seeds){
      const ds=2*(1-cos(a-t))*cos(y)**2*104+62*(b-y)**2;
      if(ds<6)d+=.0043*exp(-ds);
    }
    return flesh(a,b,-d);
  },1,.65,true);
  tint(skin,'#b90827','#ff5349',(x,y,z)=>.66-6.4*y+.13*sin(115*z+54*x));
  for(const [a,b] of seeds)puff(berry,icing('#ffe29c'),flesh(a,b,-.0026),[.00195,.0036,.00185],[-b+.14,a,.11,'YXZ'],9);
  for(let j=0;j<6;j++){
    const crown=group(berry,[0,.049,0],[0,j*tau/6,0]);
    const leaf=(u,v)=>{
      const s=u*2-1,w=sin(PI*v)**.7;
      return [.014*s*w,.005+.005*w-.021*v**2+.005*abs(s)*w+.0055*sin(6*v+j)*v,.045*v];
    };
    sew(panel(crown,finish('leaf','#6b9a3d'),6,10,leaf,.2,.25),.0017,{steps:3});
    piping(crown,finish('leaf','#a1c752'),path(8,v=>leaf(.5,v*.89)),.00125,9,6);
  }
  piping(berry,finish('leaf','#759946'),[[0,.046,0],[-.002,.059,.001],[-.008,.064,0]],.0034,9);
}

function happy(g,center,r,style){
  const cocoa=icing(dark);
  const face=group(g,center);
  const skin=(x,y)=>[x,y,r*sqrt(1-(x/.106)**2-(y/.087)**2)+.0012];
  for(const s of [-1,1]){
    const x=s*.037;
    if(style===0||style===2&&s===1){
      stroke(face,cocoa,path(7,t=>skin(x+.023*(t-.5),.005+.009*sin(t*PI))),.0038);
    }else{
      puff(face,cocoa,[x,.009,r-.005],[.009,.012,.007],[0,.31*s,0]);
      puff(face,icing('#fff8e9'),[x-.002,.013,r+.001],[.003,.003,.002],origin,10);
    }
    puff(face,finish('cream',rouge),[s*.053,-.01,r-.011],[.015,.008,.006],[0,.5*s,.12*s]);
  }
  if(style===1)puff(face,cocoa,[0,-.011,r],[.007,.009,.005]);
  else stroke(face,cocoa,path(6,t=>skin(.024*(t-.5),-.006-.007*sin(PI*t))),.00335);
}
// Five heart-notched petals pressed from sugared rice dough.
function sakura(parent,pos,rot,scale=1){
  const flower=group(parent,pos,rot);
  flower.scale.setScalar(scale);
  const petal=finish('mochi','#fff7e6'),centre=icing('#f7a73c');
  for(let i=0;i<5;i++){
    const leaf=group(flower,origin,[0,0,tau*i/5]);
    const contour=(u,v)=>{
      const t=tau*u,w=sin(v*PI)**.62,r=.018*w*(.61+.58*v);
      const x=r*sin(t);
      return [x,.003+.049*v-.009*v**3*exp(-.5*(x/.0039)**2),
        .006*v+.01*w*cos(t)+.004*sin(t)**2*w];
    };
    tint(panel(leaf,petal,18,14,contour,.24,.24,true),'#ff93a5','#fffdfa',(_,y)=>.18+19*y);
    piping(leaf,centre,[[0,.005,.006],[0,.012,.011],[0,.022,.012]],.00125,7,6);
    puff(leaf,centre,[0,.022,.012],[.0028,.0028,.0025],origin,9);
  }
  puff(flower,centre,[0,0,.008],[.012,.012,.009],origin,16);
}
// A little toasted relief pressed into a flat beech stick.
function paw(g,mat,p,k){
  const emblem=group(g,p);emblem.scale.setScalar(k);
  for(const s of [-1,1]){
    puff(emblem,mat,[.004*s,-.005,0],[.009,.006,.003],[0,0,-s*.44],12);
    puff(emblem,mat,[.004*s,.006,0],[.0034,.0047,.0028],[0,0,-.17*s],12);
    puff(emblem,mat,[.012*s,.002,-.0009],[.003,.004,.0028],[0,0,-.46*s],12);
  }
}
function dango(g){
  const bamboo=finish('maple','#e3ac6a');
  const set=skewer(g,[.475,-.12,.515],.236,bamboo,.018,.465);
  puff(set,bamboo,[0,.465,0],[.018,.023,.018]);
  const flax=finish('silk','#edd38e');
  for(const [y,m,r] of [[-.035,flax,.0026],[-.027,finish('silk','#55894c'),.005],[-.019,flax,.0025]])ring(set,m,y,.018,r);
  const colours=['#91bf5b','#fff3d9','#ff95af'];
  let top;
  for(let i=0;i<3;i++){
    const pos=[.004*sin(i*5),.094+i*.136,0];
    const dumpling=group(set,pos,[-.48,.04,i===0?-.15:i===2?.14:0]);
    const shape=(a,b,d=0)=>{
      const r=(1+.014*cos(3*a+1.2*i)*cos(b)+.01*sin(6*a+5*b)*cos(b))*cos(b);
      return [(.106+d)*r*sin(a),(.087+d)*sin(b)*(1-.023*sin(b)**12),(.099+d)*r*cos(a)];
    };
    const skin=panel(dumpling,finish('mochi',colours[i]),68,38,(u,v)=>shape(tau*u,PI*(v-.5)),1.28,.64,true);
    tint(skin,'#e7bfb5','#ffffff',(x,y,z)=>.76+3.3*y+.07*sin(42*x+18*y+23*z));
    // A fine dusting of crushed blossom, rice and matcha. Keep the
    // expression and blushing cheeks free of crumbs.
    const flake=finish('mochi',['#537d38','#dc9c61','#e95684'][i]);
    const dust=finish('mochi','#fff9df');
    for(let j=0;j<72;j++){
      const a=j*2.39996+.19*cos(11.37*j+i*3),b=-.86+1.76*j/71+.084*sin(j*8.7+i);
      if(cos(a)>.68&&b>-.36&&b<.35)continue;
      const s=.0021+.0012*cos(j*4.12+i);
      puff(dumpling,j%3?dust:flake,shape(a,b,-.00028),[1.5*s,.74*s,.00107],[-b,a,7.91*j,'YXZ'],7);
    }
    happy(dumpling,origin,.099,i);
    if(i===2)top=dumpling;
  }
  mint(set,[-.017,.009,.025],[-.145,-.25,1.09],1.3);
  mint(set,[.001,.009,.022],[.1,.23,-1.23],1.07);
  sakura(top,[.063,.05,.051],[-.61,.74,-.24,'YXZ'],.94);
  sakura(top,[-.016,.075,-.035],[-1.94,.24,.52],.56);
  sakura(set,[.045,.022,.048],[-.51,.16,.3],.55);
}

function bow(g){
  const ribbon=finish('silk','#37a298'), light=finish('silk','#bdecc9');
  for(const s of [-1,1]){
    const tail=group(g,[s*.004,-.004,0],[.05,-s*.24,s*.86]);
    const cut=(u,v)=>[.046*(u-.5),-(.109+.018*abs(2*u-1))*v,.008*sin(v*PI*2)];
    sew(panel(tail,ribbon,8,12,cut,.09,.23),.008,{steps:3});
    for(const u of [.1,.9])piping(tail,light,path(9,v=>cut(u,v)),.0016,15);
    const loop=group(g,[s*.05,.011,.004],[.28,-s*.26,s*.31]);
    // Loop around a cylindrical mandrel. Ease both edges into the knot.
    const curve=(u,v)=>{
      const a=tau*(u-.5),w=.02+.018*sin(a*.5)**2;
      return [-s*.049*cos(a),w*(2*v-1),.023*s*sin(a)+.006*cos(v*tau)];
    };
    sew(panel(loop,ribbon,36,8,curve,.46,.16,true),.007,{steps:3});
    for(const v of [.09,.91])piping(loop,light,path(30,u=>curve(u,v)),.0018,36);
  }
  puff(g,ribbon,[0,0,.013],[.024,.031,.024]);
  const brass=finish('brass','#ffcf70');
  puff(g,brass,[0,0,.034],[.023,.023,.008],origin,24);
  put(g,new T.TorusGeometry(.019,.0023,7,34),brass,[0,0,.042]);
  puff(g,finish('glaze','#fff2db'),[0,0,.04],[.018,.018,.007],origin,24);
  const ruby=icing('#e32b53');
  for(const s of [-1,1]){
    piping(g,finish('leaf','#42916c'),[[s*.006,-.004,.047],[s*.003,.006,.047],[0,.01,.043]],.0015,7,6);
    puff(g,ruby,[s*.0066,-.004,.046],[.0065,.0063,.0057],origin,14);
  }
  puff(g,finish('leaf','#5ca353'),[.005,.009,.045],[.0065,.003,.0028],[0,0,.29],14);
}
function candy(g){
  const strawberry=icing('#ed2852');
  const sweet=skewer(g,[.462,-.166,.55],.23,finish('paper','#fff3d8'),.019,.224);
  panel(sweet,strawberry,160,4,(u,v)=>{
    const a=tau*(u*5-.5);
    return [.0194*sin(a),-.152+.252*u+.013*v,.0194*cos(a)];
  },2,.3);
  ring(sweet,finish('brass','#ffcf70'),.012,.02,.0028);
  const disk=group(sweet,[0,.254,0],[-.14,0,.08]);
  // Pull four colours together through a single continuous sugar disk. The
  // stripes turn over the rolled rim into the reverse face without tube caps.
  const bands=['#f12c51','#fff1c5','#ff8db0','#ffbc39'].map(c=>new T.Color(c));
  const n=128,m=316,paint=[];
  const white=new T.Color('#fffcf1'),ink=new T.Color();
  const sticky=panel(disk,icing('#ffffff'),n,m,(u,v)=>{
    const arc=.024*PI/2,d=2*Math.min(v,1-v)*(.173+arc+.019);
    const t=Math.max(0,d-.173),theta=Math.min(PI/2,t/.024);
    const r=Math.min(d,.173)+.024*sin(theta);
    const angle=tau*(u+2.32*r/.197);
    const phase=u*4%4,k=Math.floor(phase),q=phase-k;
    const roll=1-cos(tau*q);
    const fillet=.0043*roll*Math.min(1,r*110);
    const z=.019+.024*cos(theta)-max(0,t-arc)+cos(theta)*(fillet+.004*(1-r/.197));
    ink.copy(bands[k]).lerp(bands[(k+1)%4],max(0,1-(1-q)*21));
    const pin=.23*exp(-((q-.19)**2)*540)+.082*exp(-((q-.75)**2)*185)
      +.035*sin(41*q+sin(90*r))*sin(PI*q);
    ink.lerp(white,pin).multiplyScalar(.92+.04*roll);
    ink.lerp(bands[0],max(0,1-r*75));
    paint.push(ink.r,ink.g,ink.b);
    const radius=r+fillet*sin(theta);
    return [radius*sin(angle),radius*cos(angle),v<.5?z:-z];
  },1,1,true);
  sticky.geometry.setAttribute('color',new T.Float32BufferAttribute(paint,3));
  for(const side of [-1,1])puff(disk,strawberry,[0,0,.052*side],[.015,.015,.009],origin,24);
  const silk=finish('silk','#37a298');
  puff(sweet,silk,[0,.043,.03],[.023,.028,.042],origin,22);
  bow(group(sweet,[0,.043,.074],[.04,.09,-.18]));
}

function popsicle(g){
  const bar=skewer(g,[.461,-.13,.49],.218,finish('maple','#e4ae70'),.036,.163,.65);
  const bear=group(group(bar,[0,.09,0],[-.23,0,0]),[0,.176,0]);
  for(const s of [-1,1]){
    const face=group(bar,[0,-.058,.023*s],[0,s===1?0:PI,0]);
    paw(face,finish('maple','#aa602c'),origin,1.26);
  }
  const toffee=finish('mochi','#f1aa5b'), chocolate=finish('chocolate','#682c20'), vanilla=finish('cream',cream);
  const shape=(a,b,off=0)=>{
    const c=sp(cos(b),.68);
    return [(.156+off)*sp(sin(a),.82)*c,(.184+off)*sp(sin(b),.68),(.073+off)*sp(cos(a),.82)*c];
  };
  tint(panel(bear,toffee,84,48,(u,v)=>shape(tau*(u-.5),PI*(v-.5)),1.58,.86,true),
    '#ffc594','#ffffff',(x,y)=>.62+2.2*y+x*.52);
  // A piped join follows the parting line of the two halves.
  const seam=t=>{
    const a=tau*t;
    return [.156*sp(cos(a),.68),.184*sp(sin(a),.68),0];
  };
  piping(bear,finish('cream','#d78640'),path(76,seam).slice(0,-1),.004,92,8,true);
  for(const s of [-1,1]){
    const ear=group(bear,[.123*s,.14,-.001],[.02,s*.1,0]);
    puff(ear,chocolate,origin,[.062,.063,.042],origin,32);
    puff(ear,toffee,[0,.004,.033],[.038,.038,.014],origin,24);
    puff(ear,finish('cream','#f8bc91'),[0,.007,.044],[.026,.025,.007]);
  }
  glaze(bear,shape,chocolate,false);
  // Fine white-chocolate drizzles stay on the upper dip, wrapping over the
  // crown. Lay each one into the coating, around the buttons of candy.
  for(let i=0;i<3;i++){
    const curve=t=>shape(-.94+.31*i+.46*t,.659+.722*t,.01002);
    const ivory=finish('cream','#ffe7be');
    piping(bear,ivory,path(24,curve),.00315,32,8);
    for(const t of [0,1])puff(bear,ivory,curve(t),[.0035,.0034,.0036],origin,9);
  }
  for(let i=0;i<28;i++){
    const a=tau*i*.38197,b=.746+.72*((i*11)%28)/28;
    if(cos(a+.52)>.88)continue;
    puff(bear,finish('waffle','#f6be7d'),shape(a,b,.0095),[.0067,.0046,.0045],[-b,a,i*9,'YXZ'],9);
  }
  const bean=finish('chocolate','#33131b');
  puff(bear,vanilla,[0,-.056,.071],[.057,.042,.024],origin,32);
  puff(bear,bean,[0,-.043,.094],[.019,.013,.008]);
  for(const s of [-1,1]){
    stroke(bear,bean,[[0,-.046,.097],[0,-.059,.095],[s*.012,-.067,.094],[s*.022,-.06,.093]],.0035);
    puff(bear,finish('cream',rouge),[.099*s,-.044,.059],[.022,.012,.006],[0,.3*s,0]);
    for(const x of [-.005,.005]){
      puff(bear,vanilla,[.099*s+x,-.043,.0645-.33*s*x],[.002,.0053,.0016],[0,s*.3,-.32],10);
    }
  }
  puff(bear,bean,[-.065,-.008,.07],[.013,.017,.008]);
  puff(bear,icing(cream),[-.069,-.002,.076],[.005,.005,.003]);
  stroke(bear,bean,[[.049,-.009,.071],[.066,.003,.069],[.084,-.009,.065]],.0051);
  // Small double-dipped paw print on the back.
  puff(bear,chocolate,[0,-.069,-.068],[.037,.026,.007]);
  for(let i=-1;i<=1;i++)
    puff(bear,chocolate,[i*.031,-.02-.012*abs(i),-.071],[.012,.015,.006],[0,0,-i*.61]);
}

export const treats={gelato,boba,dango,candy,popsicle};

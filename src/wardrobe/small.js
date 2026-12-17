import {handCane} from "./christmas-cane.js";
import {handPatterns} from './hand-patterns.js';
import {makeShoes} from './shoe-collection.js';
import * as T from 'three';
import {panel as pattern,sew,wrapUV} from './sewing.js';
import {cloth,solid,ball,box,tube,loft,put,shade} from './tailor.js';

const tau = 2*Math.PI;
const cream = '#f4dab4';
const mix = (a,b,t)=>a+(b-a)*t;
const spow = (x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p);

function mount(parent,pos,rot=[0,0,0]){
  const g=new T.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}

// Sewn panels and piping share a surface so that their edges meet on the
// curved toe box, including the sides that are only seen when orbiting.
function panel(parent,material,sample,nx=32,ny=10,width=.6,height=.45,closed=false){
  return pattern(parent,material,nx,ny,sample,width/.8,height/.8,closed);
}
function piping(parent,mat,curve,r=.005){
  tube(parent,mat,Array.from({length:25},(_,i)=>curve(i/24)),r);
}
function stitches(parent,mat,curve,n,r=.003){
  for(let i=0;i<n;i++){
    const a=new T.Vector3(...curve((i+.15)/n));
    const b=new T.Vector3(...curve((i+.85)/n));
    const line=new T.LineCurve3(a,b);
    put(parent,new T.TubeGeometry(line,1,r,6),mat);
  }
}

// Each row specifies height, half-width, heel and toe positions.
const sole=[
  [.002,0,.06,.06],[.002,.166,-.201,.338],[.009,.192,-.224,.362],
  [.024,.209,-.239,.379],[.047,.217,-.243,.389],[.061,.215,-.24,.387],
  [.071,.206,-.235,.378],[.071,0,.06,.06]
];
const upper=[
  [.058,.202,-.232,.374],[.072,.211,-.237,.385],[.105,.213,-.239,.388],
  [.145,.210,-.237,.379],[.18,.201,-.235,.357],[.21,.192,-.233,.322],
  [.244,.181,-.231,.268],[.275,.175,-.228,.234],[.31,.174,-.224,.222],
  [.375,.175,-.217,.215],[.403,.15,-.19,.19],[.405,0,0,0]
];
const shoePower=.83;
function lasts(parent,material,rows){
  const last=loft(parent,material,rows.map(([y,w,back,front])=>[y,w,(front-back)/2,0,(front+back)/2]),shoePower);
  wrapUV(last,rows.length,2);
  return last;
}
function shoePoint(rows,y,a,offset=0){
  const i=rows.findIndex(row=>row[0]>=y);
  const bottom=rows[i-1],top=rows[i];
  const t=(y-bottom[0])/(top[0]-bottom[0]);
  const [,width,heel,toe]=top.map((x,k)=>mix(bottom[k],x,t));
  return [(width+offset)*spow(Math.sin(a),shoePower),y,
    (heel+toe)/2+((toe-heel)/2+offset)*spow(Math.cos(a),shoePower)];
}
const vamp=(a,y,r=.005)=>shoePoint(upper,y,a,r);
function cuff(g,mat,rows){
  const [y,w,z0,z1]=rows[1];
  const band=lasts(g,mat,rows);
  shade(band,(x,y,z,i)=>.74+.26*Math.sin(Math.PI*Math.floor(i/73)/(rows.length-1)));
  sew(band,.029,{radial:true,cz:.024,roll:.68});
  return t=>[w*spow(Math.sin(t*tau),shoePower),y,
    (z0+z1)/2+(z1-z0)*.5*spow(Math.cos(t*tau),shoePower)];
}

function maryJane(g,s,leather,ivory,thread){
  const lining=(u,v)=>{
    const a=2*u-1;
    return vamp(.63*a,.113+.087*(a**4)+v*(.213-.087*(a**4)),.005);
  };
  sew(panel(g,ivory,lining,32,12,.38,.28),.012,{out:.002});
  piping(g,thread,t=>lining(t,0),.007);
  for(const edge of [0,1])piping(g,thread,t=>lining(edge,t),.007);
  const strap=(u,v)=>{
    const a=2*u-1;
    const end=T.MathUtils.smoothstep(Math.abs(a),.75,1);
    return vamp(a*1.33,.181-.022*(a*a)+.071*v,.023+.003*Math.sin(Math.PI*v)-.029*end);
  };
  sew(panel(g,leather,strap,48,6,.682,.09),.024,{lining:.52});
  for(const v of [0,1]){
    piping(g,leather,t=>strap(t,v),.006);
    stitches(g,thread,t=>strap(.031+.938*t,v ? .87 : .13),21,.0031);
  }
  const button=mount(g,strap(.5+.34*s,.5),[-.08,.73*s,0]);
  ball(button,ivory,[0,0,0],[.047,.047,.016]);
  ball(button,solid('#d79756'),[0,0,.013],[.032,.032,.009]);
  ball(button,thread,[0,0,.020],[.026,.026,.008]);
}

function sneakers(g,blue,ivory,thread){
  const toe=(u,v)=>{
    const a=2*u-1;
    return vamp(a*1.23,.067+v*(.094-.082*a*a),.012-.009*Math.abs(a)**7);
  };
  sew(panel(g,ivory,toe,40,8,.6,.13),.018,{out:.001});
  piping(g,ivory,t=>toe(t,1),.006);
  stitches(g,thread,t=>toe(t,.87),20);
  const tongue=(u,v)=>vamp((u-.5)*1.25,.145+.16*v,.008);
  sew(panel(g,blue,tongue,32,12,.32,.255),.021,{out:.003});
  const knot=[0,.232,.336];
  for(const side of [-1,1]){
    piping(g,blue,t=>tongue((side+1)/2,t),.01);
    stitches(g,thread,t=>vamp(.775*side,.14+.129*t),7,.0024);
    for(const y of [.149,.196,.241]){
      const eye=vamp(.56*side,y,.016);
      ball(g,solid('#c7ad87',.52,.2),eye,[.022,.018,.014]);
      tube(g,ivory,[eye,[0,y+.018,vamp(0,y+.018,.032)[2]],
        y>.23?knot:vamp(-.56*side,y+.045,.018)],.012);
    }
    tube(g,ivory,[knot,[.08*side,.266,.312],[.138*side,.248,.313],
      [.138*side,.215,.338],[.093*side,.213,.35],knot],.014);
    tube(g,ivory,[knot,[.078*side,.205,.37],[.131*side,.153,.361],
      [.163*side,.123,.325]],.013);
  }
  ball(g,ivory,[0,.231,.348],[.033,.028,.026]);
}

function boots(g,suede,ivory,thread){
  const toe=(u,v)=>{
    const a=2*u-1;
    return vamp(a*1.32,.065+v*(.138-.119*a*a));
  };
  sew(panel(g,suede,toe,40,13,.64,.174),.022,{out:.002});
  piping(g,suede,t=>toe(t,1),.006);
  stitches(g,thread,t=>toe(t,.935),23);
  // Soft rolled shearling, varied over the full surface of the padded cuff.
  const nap=(u,v)=>{
    const a=tau*(u-.5),s=Math.sin(a),c=Math.cos(a);
    const curl=.006*Math.sin(17*a+2*Math.cos(16*v))+.0045*Math.cos(36*a+19*v)
      +.003*Math.cos(49*a-21*v)+.006*Math.sin(39*v+3*Math.cos(a*11));
    const radius=.183+.034*Math.sin(Math.PI*v)+curl;
    const depth=.253+.045*Math.sin(Math.PI*v)-.046*v+curl;
    return [radius*spow(s,.874),.204+.137*v+.006*Math.cos(9*a)+curl*.51,
      .048-.04*v+depth*spow(c,.88)];
  };
  const cuffMesh=panel(g,ivory,nap,164,24,1.18,.22,true);
  shade(cuffMesh,(x,y,z,i)=>.8+.21*Math.sin(Math.PI*Math.floor(i/165)/24));
  sew(cuffMesh,.034,{radial:true,cz:.024});
  for(let k=0;k<74;k++){
    const u=(k*.61803398)%1,v=.125+.758*((.271*k)%1);
    const [x,y,z]=nap(u,v);
    const r=.012+.012*(.5+.5*Math.sin(k*17.9));
    const tuft=ball(g,ivory,[x*.954,y,z*.967],[r,r*1.03,r*.93],[u,v,k]);
    flowerUV(tuft,r*tau,r*Math.PI,k*.091);
  }
}

function slippers(g,pink,creamWool){
  const toe=ball(g,pink,[0,.146,.248],[.217,.143,.166]);
  flowerUV(toe,.58,.242);
  const p=toe.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const nap=1+.017*Math.cos(x*22+y*13)*Math.sin(z*27-y*14);
    p.setXYZ(i,x*nap,y*nap,z*nap);
  }
  toe.geometry.computeVertexNormals();
  for(const side of [-1,1]){
    const ear=mount(g,[.089*side,.224,.361],[.386,0,-side*.374]);
    ear.userData.softTab=true;
    flowerUV(ball(ear,creamWool,[0,0,0],[.06,.105,.047]),.214,.151);
    flowerUV(ball(ear,cloth('#ef989c','petal'),[0,.005,.032],[.035,.076,.024]),.174,.124);
  }
}

const footwear={
  rain:['#f3ac0f','#e2b37b'],maryjane:['#b6192c','#8c3023'],
  sneakers:['#7698b9','#edd9bd'],boots:['#865239','#74452d'],bunny:['#ffb8bf','#df9396']
};
export function shoes(id){
  const fitted=makeShoes(id);
  if(fitted)return fitted;
  const pair=new T.Group();
  if(!footwear[id])return pair;
  const [tone,trim]=footwear[id];
  const fabric=id==='rain'?new T.MeshPhysicalMaterial({
    color:'#ffb916',roughness:.245,clearcoat:.77,clearcoatRoughness:.14,vertexColors:true
  }):cloth(tone,id==='sneakers'?'denim':id==='bunny'?'fleece':'felt');
  const bottom=id==='rain'?solid('#f7dda5',.62):cloth(trim);
  const ivory=cloth(id==='boots'||id==='bunny'?'#ffeccf':cream,id==='boots'||id==='bunny'?'fleece':'felt');
  const thread=solid('#ffe6bb');
  for(const side of [-1,1]){
    const foot=mount(pair,[.008+side*.218,0,0],[0,side*.044,0]);
    lasts(foot,bottom,sole);
    // Seat the closed suede cap inside the rolled shearling.
    const last=id==='boots'?upper.map(([y,...r])=>[y-.67*Math.max(0,y-.296),...r]):upper;
    const shoe=lasts(foot,fabric,last);
    shade(shoe,(x,y,z)=>1.02-.23*Math.exp(-(((y-.065)/.018)**2))-.29*T.MathUtils.smoothstep(y,.218,.369));
    tube(foot,id==='rain'?ivory:bottom,Array.from({length:56},(_,i)=>shoePoint(sole,.061,tau*i/56)),.008,true);
    stitches(foot,thread,t=>shoePoint(sole,.048,tau*t,.002),48);
    if(id==='rain'){
      const edge=cuff(foot,ivory,[
        [.226,.18,-.23,.298],[.238,.197,-.249,.309],[.265,.201,-.251,.306],
        [.282,.194,-.246,.292],[.296,.169,-.207,.22]
      ]);
      stitches(foot,thread,edge,40);
    }
    if(id==='maryjane')maryJane(foot,side,fabric,ivory,thread);
    if(id==='sneakers')sneakers(foot,fabric,ivory,thread);
    if(id==='boots')boots(foot,cloth('#a56740'),ivory,thread);
    if(id==='bunny')slippers(foot,fabric,ivory);
  }
  return pair;
}

// The grip is recessed into the mitten. The stem curves forward and out
// from it, clearing the sleeve and keeping the blossom below the ear.
function stem(g,mat,tip,r){
  tube(g,mat,[[-.631,.534,.034],[-.686,.615,.116],[-.776,.717,.266],tip],r);
  ball(g,mat,[-.631,.534,.034],[r,r,r]);
}

// One swatch spans .45 model units. Keep its pile the same scale on a
// narrow strand of yarn as on a whole petal, with a different cut per petal.
function flowerUV(mesh,width,height,offset=0){
  const uv=mesh.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,uv.getX(i)*width/.45+offset,uv.getY(i)*height/.45+offset*.61);
  }
}
function yarn(g,mat,points,r,segments,closed=false){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
  const geo=new T.TubeGeometry(line,segments,r,r>.01?12:6,closed);
  flowerUV(put(g,geo,mat),line.getLength(),tau*r);
}

// A stuffed petal has a gathered root, two raised lobes either side of
// the central dart and a pinched edge where the front meets the lining.
function stuffedPetal(g,mat,thread,cut){
  const leaf=cut<0;
  const w=leaf ? .054 : .058, h=leaf ? .101 : .085, d=leaf ? .026 : .042;
  const shape=(x,y,z)=>{
    const dart=Math.exp(-26*(x+.055*Math.sin(4*y+cut))**2);
    const gathers=Math.cos(14*x+cut)*Math.exp(-9*(y+.52)**2);
    const edge=Math.exp(-52*z*z);
    const squash=1-.032*edge+.014*Math.sin(10*x+cut)*Math.sin(7*y);
    const bend=leaf ? .01*y*y : .003*Math.sin(3*y+cut);
    const fold=leaf ? .18*dart : -.245*dart*(.64-.58*y)+.056*gathers;
    return [x*w*squash*(1+.094*y),y*h*squash,z*d*(1+fold)+bend];
  };
  const geo=new T.SphereGeometry(1,32,20,Math.PI*1.5);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setXYZ(i,...shape(pos.getX(i),pos.getY(i),pos.getZ(i)));
  geo.computeVertexNormals();
  const faceMesh=put(g,geo,mat);
  flowerUV(faceMesh,Math.PI*(w+d),Math.PI*(h+d)*.5,cut*.317);
  shade(faceMesh,(x,y,z)=>{
    const edge=Math.abs(x/w),root=1-T.MathUtils.smoothstep(y/h,-.54,.45);
    const dart=Math.exp(-35*(x/w)**2)*root;
    return (1-.45*root-.17*dart)*(1-.41*edge**3)*(.9+.12*Math.abs(z/d));
  });
  const face=(x,y)=>shape(x,y,Math.sqrt(Math.max(0,1-x*x-y*y)));
  if(leaf){
    yarn(g,thread,Array.from({length:13},(_,i)=>face(0,.9-i*.15)),.0029,16);
    for(const s of [-1,1])for(const y of [-.57,-.22,.15,.46]){
      const x=s*(.7-.55*y*y);
      yarn(g,thread,[face(0,y+.29),face(.4*x,y+.18),face(.72*x,y+.1),face(x,y)],.0016,6);
    }
  }else{
    const rim=Array.from({length:36},(_,i)=>{
      const a=i*tau/36;
      return face(.982*Math.sin(a),.982*Math.cos(a));
    });
    yarn(g,thread,rim,.00165,48,true);
  }
}

function flowerCentre(g){
  const base=cloth('#6e361a','seed');
  const threads=[cloth('#95512a','seed'),cloth('#894321','seed')];
  flowerUV(ball(g,base,[0,0,.025],[.102,.102,.063]),tau*.102,.264);
  // Raised yarn loops follow the dome in offset courses. Slightly vary
  // their height and pitch to keep the stitches from lining up radially.
  for(let row=0;row<8;row++){
    const latitude=.085+row*.204;
    const loops=Math.round(37*Math.sin(latitude));
    const path=Array.from({length:loops*7},(_,i)=>{
      const a=tau*i/(loops*7)+row*2.4;
      const phase=tau*i/7+.34*Math.sin(5*a+row);
      const tilt=latitude+.079*Math.cos(phase)+.022*Math.sin(8*a);
      const angle=a+.68*Math.sin(phase+.4)/loops;
      const relief=.002+.0036*Math.sin(phase)+.0015*Math.cos(11*a);
      const r=(.102+relief)*Math.sin(tilt);
      return [r*Math.cos(angle),r*Math.sin(angle),.025+(.063+relief)*Math.cos(tilt)];
    });
    yarn(g,threads[row%2],path,.0047,loops*7,true);
  }
}

function sunflower(g){
  const tip=[-.948,.887,.351],grip=[-.631,.534,.034],fork=[-.776,.717,.266];
  const green=cloth('#77843b','petal'),blade=cloth('#8a9943','petal');
  const gold=cloth('#ffb934','petal'),seam=cloth('#ed9c24','petal');
  yarn(g,green,[grip,[-.686,.615,.116],fork,tip],.025,28);
  flowerUV(ball(g,green,grip,[.025,.025,.025]),.157,.078);
  yarn(g,green,[fork,[-.797,.681,.258],[-.847,.656,.26]],.011,10);
  stuffedPetal(mount(g,[-.847,.656,.26],[.24,-.24,-1.35]),blade,green,-1);
  const bloom=mount(g,tip,[-.17,-.21,.09]);
  flowerUV(ball(bloom,green,[0,0,-.049],[.104,.104,.039]),.65,.24);
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    const petal=mount(bloom,[.131*Math.sin(a),.131*Math.cos(a),.006*Math.sin(a*4)],[-.025,0,-a]);
    const lobe=mount(petal,[0,0,0],[-.16+.055*Math.sin(a*3),.24+.05*Math.sin(a*4),0]);
    stuffedPetal(lobe,gold,seam,i);
  }
  flowerCentre(bloom);
}

function bread(g){
  const bun=mount(g,[-.81,.751,.255],[.48,-.15,.649]);
  const crust=cloth('#be6c2a'), crumb=cloth('#f7be60','fleece');
  const golden=cloth('#df8f41'),thread=solid('#ffda94');
  const surface=(a,y,offset=0)=>{
    const radius=Math.pow(Math.max(0,1-(y/.298)**2),.36);
    return [(.112*radius+offset)*Math.sin(a),y,(.104*radius+offset)*Math.cos(a)];
  };
  const crustMesh=panel(bun,crust,(u,v)=>surface(tau*(u-.5),.298*Math.sin(Math.PI*(v-.5))),58,48,.755,.84,true);
  shade(crustMesh,(x,y,z)=>.98-.16*Math.abs(y/.3)**3-.23*Math.exp(-(((Math.abs(x)-.086)/.009)**2)));
  for(const side of [-1,1])stitches(bun,thread,t=>surface(side*1.18,.565*(t-.5),.001),22);
  for(const y of [-.119,0,.119]){
    const split=(u,v)=>{
      const a=2*u-1,h=.002+.036*(1-a*a);
      return surface(a*(y===0 ? .924 : .81),y-.045*a+(2*v-1)*h,.002+.009*(1-a*a)*Math.sin(Math.PI*v));
    };
    sew(panel(bun,crumb,split,24,8,.16,.07),.011,{roll:.48});
    piping(bun,golden,t=>split(t,1),.006);
    stitches(bun,thread,t=>split(t,0),8,.0026);
  }
}

function wand(g){
  const tip=[-.948,.899,.346];
  const cane=cloth('#d3985c'),gold=cloth('#efac36'),creamThread=solid('#ffe4a7');
  stem(g,cane,tip,.022);
  const star=mount(g,tip,[-.12,-.17,.15]);
  // Round off the five tips and five notches, then inflate both faces.
  const points=Array.from({length:10},(_,i)=>{
    const a=Math.PI/2+tau*i/10,r=i%2 ? .123 : .223;
    return new T.Vector2(r*Math.cos(a),r*Math.sin(a));
  });
  const outline=new T.CurvePath();
  for(let i=0;i<10;i++){
    const p=points[i],q=points[(i+1)%10],t=i%2 ? .16 : .238;
    const a=p.clone().lerp(points[(i+9)%10],t),b=p.clone().lerp(q,t);
    outline.add(new T.QuadraticBezierCurve(a,p,b));
    outline.add(new T.LineCurve(b,q.clone().lerp(p,i%2 ? .238 : .16)));
  }
  const puff=(u,a)=>{
    const p=outline.getPoint(u);
    const r=Math.cos(a);
    return [p.x*r,p.y*r,.07*Math.sin(a)];
  };
  const starSkin=panel(star,gold,(u,v)=>puff(u,(v-.5)*Math.PI),120,32,1.22,.514,true);
  shade(starSkin,(x,y,z)=>.74+.31*T.MathUtils.smoothstep(Math.abs(z),.0,.051));
  stitches(star,creamThread,t=>puff(t,.535),43,.0038);
  const bow=mount(g,[-.819,.753,.332],[-.11,-.16,.34]);
  const satin=cloth('#ec8290'),rose=cloth('#f59b9f');
  box(bow,satin,[0,0,-.034],[.058,.038,.074],.018);
  for(const side of [-1,1]){
    const loop=mount(bow,[side*.061,.015,0],[0,0,.27*side]);
    ball(loop,rose,[0,0,0],[.061,.033,.022]);
    tube(loop,satin,[[0,0,.021],[-.025*side,.003,.019],[-.052*side,0,.013]],.004);
    const tail=mount(bow,[side*.042,-.041,-.008],[0,0,.75*side]);
    box(tail,satin,[0,0,0],[.046,.123,.016],.008);
  }
  box(bow,rose,[0,0,.01],[.048,.058,.048],.014);
}

function berry(g){
  const fruit=mount(g,[-.789,.49,.187],[.29,-.22,-.491]);
  const red=cloth('#bb1c29'),leaf=cloth('#768336'),pods=cloth('#ffdc9d');
  // Taper the lower half and plant the seeds on the same surface.
  const skin=(a,b,r=0)=>{
    const w=.171*(1+.29*Math.sin(b))*Math.cos(b)+r;
    return [w*Math.sin(a),.186*Math.sin(b),w*Math.cos(a)];
  };
  const body=panel(fruit,red,(u,v)=>skin(tau*(u-.5),(v-.5)*Math.PI),64,40,1.12,.592,true);
  shade(body,(x,y)=>1.02-.37*T.MathUtils.smoothstep(y,.086,.18));
  for(let i=0;i<5;i++){
    const b=-.955+i*.41,n=[6,9,11,12,10][i];
    for(let j=0;j<n;j++){
      const a=tau*(j+(i%2)*.5)/n;
      const seed=mount(fruit,skin(a,b,.002),[0,a,0]);
      ball(seed,pods,[0,0,0],[.009,.019,.006],[-b+.21,0,.13]);
    }
  }
  for(let j=0;j<7;j++){
    const crown=mount(fruit,[0,.195,0],[0,j*tau/7,0]);
    ball(crown,leaf,[0,-.035,.084],[.043,.028,.098],[.513,0,.12]);
  }
  tube(fruit,leaf,[[0,.149,0],[0,.212,-.04],[.027,.253,-.115]],.024);
  ball(fruit,leaf,[.027,.253,-.115],[.024,.024,.024]);
}

function camera(g,fit){
  // The case swings out past a flared hem. Lengthen only the handle's
  // upward return, leaving its contact with the mitten at the same point.
  const skirt=fit==="skirt";
  const body=mount(g,skirt?[-.898,.374,.218]:fit?[-.809,.361,.19]:[-.749,.353,.177],
    [-.045,-.155,skirt?-.383:fit?-.295:-.205]);
  const blue=cloth('#89a3ba','felt'),ecru=cloth(cream),leather=cloth('#87452a');
  const thread=solid('#ffe7c3');
  box(body,blue,[0,0,0],[.417,.265,.184],.045);
  box(body,ecru,[0,.113,0],[.39,.05,.168],.024);
  box(body,cloth('#b27f50'),[-.112,.148,0],[.102,.035,.077],.016);
  const loop=skirt?[[-.152,.241,-.008],[-.021,.347,-.056],[.13,.344,-.108],
    [.19,.291,-.1],[.21,.223,-.034]]:fit?[[-.156,.232,-.006],[-.031,.31,-.047],
    [.091,.306,-.074],[.179,.228,-.041]]:[[-.157,.219,0],[-.05,.292,-.031],[.068,.291,-.049],[.165,.212,-.02]];
  const handle=tube(body,leather,[[-.202,.016,0],[-.213,.111,0],...loop,[.215,.095,0],[.203,.016,0]],.018);
  // The three fitted straps have different crowns. Keep the pivot on the
  // centreline of this strap, in the case's local (unscaled) coordinates.
  const crown=handle.geometry.parameters.path.getPoints(80).reduce((a,b)=>a.y>b.y?a:b);
  body.userData.handlePivot=crown.toArray();
  for(const side of [-1,1]){
    ball(body,leather,[side*.204,.023,0],[.02,.039,.04]);
    ball(body,solid('#c48c51',.51,.3),[side*.221,.023,0],[.01,.019,.019]);
    const y=side>0 ? .086 : -.102;
    stitches(body,thread,t=>[.338*(t-.5),y,.093],13);
    stitches(body,thread,t=>[side*.174,-.094+.178*t,.091],7);
  }
  const lens=mount(body,[.012,-.009,.087]);
  const ring=(mat,r,z,depth)=>{
    put(lens,new T.CylinderGeometry(r,r,depth,48),mat,[0,0,z],[Math.PI/2,0,0]);
  };
  ring(ecru,.106,.018,.045);
  put(lens,new T.TorusGeometry(.092,.016,10,48),ecru,[0,0,.04]);
  stitches(lens,thread,t=>[.092*Math.cos(t*tau),.092*Math.sin(t*tau),.056],20);
  ring(solid('#271b18'),.075,.042,.031);
  ball(lens,solid('#101825',.22,.16),[0,0,.057],[.066,.066,.022]);
  ball(lens,solid('#c7dbee'),[.023,.033,.076],[.013,.01,.004],[0,0,-.65]);
}

const props={handCane,sunflower,bread,wand,berry,camera,...handPatterns};
export function held(id,fit){
  const g=new T.Group();
  props[id]?.(g,fit);
  return g;
}

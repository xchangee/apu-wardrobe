import {finish,roundUV,sizeUV} from './shoe-materials.js';
// Five differently cut miniature sports shoes. Angles run from the centre
// of the toe across the quarters to the back seam of each last.
import * as T from "three";
import {put,ball,shade} from "./tailor.js";
import {seat,bead,strand,bore,overcast} from './shoe-notions.js';
import {panel} from "./sewing.js";

const {PI,sin,cos,sqrt}=Math;
const mid=(a,b,t)=>a+(b-a)*t;
const tau=2*PI;
const silk="#fff2d1";
const leather=dye=>finish("nappa",dye);
const thread=dye=>finish("thread",dye);
const paint=dye=>finish("enamel",dye);

function stud(parent,m,x,y,z,rx,ry,rz){
  const mesh=put(parent,new T.SphereGeometry(1,12,8),m,[x,y,z]);
  mesh.scale.set(rx,ry,rz);
  roundUV(mesh,rx,ry,rz);
}
function ring(parent,m,r,d){
  put(parent,new T.TorusGeometry(r,d,6,20),m);
}
function perforations(k,rows,paint,r){
  for(const [y,n,spread,off] of rows){
    for(let i=0;i<n;i++){
      const a=(2*i/(n-1)-1)*spread;
      const disc=seat(k,a,y,off);
      bore(disc,leather("#d8c39a"),paint,r);
    }
  }
}

// A curved mudguard hugs the toe and falls away underneath the side panel.
function cap({p,patch,stitch,low},m,h,span,thread,depth=.011){
  const surf=(u,v)=>{
    const a=2*u-1;
    const y=mid(low-.004,low+.008+(h-low-.008)*(1-a*a)**1.3,v);
    return p(a*span,y,depth*(1-.56*a**6));
  };
  patch(m,surf,36,7,.011);
  stitch(thread,t=>surf(.053+.894*t,.87),21);
  return surf;
}
function counter({p,patch,stitch,low},m,h,span,thread,d=.012){
  const back=(u,v)=>{
    const a=2*u-1;
    return p(PI+a*span,mid(low-.004,h-(h-low-.023)*a**4,v),d-.006*a**6);
  };
  patch(m,back,36,9,d);
  stitch(thread,t=>back(t,.917),24);
  stitch(thread,t=>back(t,.07),24,.0017);
}
function cushion({p,patch,cord},m,y,w,edge){
  const swathe=(u,v)=>{
    const a=.56+u*(tau-1.12);
    const tuck=T.MathUtils.smoothstep(Math.min(u,1-u),0,.063);
    return p(a,y+w*v-.023*sin(a)**2,.005+(.006+.012*tuck)*sin(v*PI)-.007*(1-tuck));
  };
  patch(m,swathe,80,10,.016,1.45,.09);
  cord(edge,t=>swathe(t,.07),.0035,78);
}
function tongue({p,patch,cord},m,h,binding,w=.52){
  const placket=(u,v)=>{
    const a=2*u-1;
    return p(a*w,mid(.147+.009*a*a,h-.015*a*a,v),.008+.009*(1-a*a)-.007*a**6);
  };
  patch(m,placket,20,12,.015,.42,.42);
  cord(binding,t=>placket(t,1-.012*(2*t-1)**6),.0051,28);
}
// Sweep the flattened, woven lace along the local tangent of the instep.
// The ribbon rolls onto its edge as it enters each grommet.
function flatLace(k,material,path,width){
  const rows=48,n=14,frame=[];
  let length=0;
  for(let j=0;j<=rows;j++){
    const t=j/rows,at=new T.Vector3(...path(t));
    if(j)length+=at.distanceTo(frame[j-1].at);
    const axis=new T.Vector3(...path(Math.min(1,t+.001))).sub(new T.Vector3(...path(Math.max(0,t-.001)))).normalize();
    // Keep the weft continuous even where the strand dives straight in.
    const bias=new T.Vector3(-at.x*.51,-1,T.MathUtils.smoothstep(at.y,.14,.264)*1.37);
    const side=bias.addScaledVector(axis,-bias.dot(axis)).normalize();
    side.applyAxisAngle(axis,.46*(2*t-1)**7);
    frame.push({at,side,normal:side.clone().cross(axis)});
  }
  function atFrame(u,v){
    const {at,side,normal}=frame[Math.round(v*rows)];
    const tension=(2*v-1)**10,r=width*(1-.57*tension);
    const fold=(1-.38*tension)*width*(.504+.077*cos(2*tau*u));
    return at.clone().addScaledVector(side,r*sin(u*tau)).addScaledVector(normal,fold*cos(u*tau)).toArray();
  }
  const mesh=panel(k.g,material,n,rows,atFrame,1,1,true);
  // A narrow, slightly raised selvedge catches the light along the braid.
  shade(mesh,(x,y,z,i)=>.99-.12*cos(tau*2*(i%(n+1))/n)**6);
  for(const u of [.17,.83])strand(k.g,material,frame.map((_,i)=>atFrame(u,i/rows)),width*.104,36,false,5);
  const uv=mesh.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
  sizeUV(mesh,length,5*width);
}
function lacing(k,{rows,tongueColor,eye,cordColor,metal,thread,angle=.45,cross=true,r=.01}){
  const {p,patch,stitch,mat}=k;
  tongue(k,tongueColor,rows.at(-1)+.037,eye,angle+.09);
  const hole=mat("#44382f",.79);
  for(const side of [-1,1]){
    const panel=(u,v)=>p((angle+.064)*side+(u-.5)*(.354-.024*(2*v-1)**6),
      mid(rows[0]-.023,rows.at(-1)+.021,v),.024-.005*(2*u-1)**2);
    patch(eye,panel,8,18,.019,.12,.37);
    stitch(thread,t=>panel(side>0?.89:.11,t),10,.0018);
    for(const y of rows){
      const base=seat(k,side*angle,y,.0245);
      bore(base,metal,hole,.0178,true);
      const lip=finish('nickel','#f3d6ac');
      put(base,new T.TorusGeometry(.0121,.00094,5,20),lip,[0,0,.00532]);
    }
  }
  // A broad underpass and an overpass at each crossing. At both ends
  // the braid disappears into the hole behind the rolled metal flange.
  function pass(a,b,layer=0){
    const lace=t=>{
      const q=sin(t*PI),tuck=1-(2*t-1)**18;
      const x=t-.029*sin(t*tau);
      const y=mid(a,b,x)+.002*q+(a===b&&cross?-.004:0)*(1-q);
      return p((2*x-1)*angle,y,.011+.026*tuck+(.003+layer*.027)*q**.8);
    };
    flatLace(k,cordColor,lace,r*1.31);
    return lace;
  }
  pass(rows[0],rows[0]);
  for(let j=1;j<rows.length;j++){
    if(cross){
      pass(rows[j-1],rows[j]);
      pass(rows[j],rows[j-1],1);
    }else pass(rows[j],rows[j]);
  }
}

function rally(k){
  const {p,patch,cord,stitch,soleP,s}=k;
  const sand=finish("suede","#ffa05e"),sun=leather("#ed6431"),milk=thread(silk);
  const teal=leather("#1b6b70"),honey=finish("moulded","#fdc351"),warm=finish("mesh","#fff0d6");
  cap(k,sand,.127,1.43,milk);
  counter(k,sand,.201,1.31,milk);
  cushion(k,teal,.232,.045,honey);
  // Flared wave inserts: narrow at the ball of the foot, sweep upward at
  // the heel where the two colours join the small TPU heel stabiliser.
  for(const side of [-1,1]){
    const stripe=(m,y,h,d)=>{
      const curve=(u,v)=>{
        const t=side>0?u:1-u;
        const rise=.074*t-.037*sin(PI*t);
        return p(side*(.61+1.84*t-.17*v),y+rise+h*v*(1-.6*t**3),
          d+.003*sin(PI*v)-.005*sin(t*PI)**4*(side===s?0:1));
      };
      patch(m,curve,32,5,.009,.63,.068);
      return curve;
    };
    const orange=stripe(sun,.121,.048,.0135);
    stitch(milk,t=>orange(t,.79),22,.0018);
    stripe(teal,.175,.022,.014);
  }
  const stabilizer=(u,v)=>soleP(PI+1.3*(2*u-1),.12+.65*v*(1-.82*(2*u-1)**2),.005);
  patch(finish("moulded","#1c6768"),stabilizer,36,4,.006);
  for(const side of [-1,1])cord(honey,t=>stabilizer(.5+side*(.045+.29*t),.52),.003,18);
  lacing(k,{rows:[.16,.201,.244],tongueColor:warm,eye:sand,cordColor:finish("lace","#fff1d7"),metal:paint("#237077"),thread:milk,r:.0095});
  // Split citrus on a bound tongue label. A slash of peel follows the
  // fan, and the short bartacks go through both ends of the woven patch.
  const tag=seat(k,0,.261,.019);
  const label=(u,v)=>p((u-.5)*(.42-.058*(2*v-1)**4),.249+.029*v,.023);
  patch(finish('weave','#247879'),label,20,5,.006);
  for(const u of [.087,.913])stitch(milk,t=>label(u,.21+.58*t),3,.00116);
  strand(tag,milk,t=>[.029*sin(PI*(t-.5)),.018*cos(PI*(t-.5))-.005,.006],.0021,22);
  for(let j=-1;j<=1;j++){
    const a=j*.89;
    bead(tag,j?honey:sun,[.018*sin(a),.011*cos(a)-.006,.006],.0068,.009,.004,12,[0,0,-a]);
  }
  // Heel tape disappears below the cushion, then turns onto the counter.
  const web=(u,v)=>p(PI+.278*(u-.5),.097+.153*v,.016+.013*v**4);
  patch(finish('weave','#2d7274'),web,8,18,.009);
  for(const u of [.14,.86])stitch(milk,t=>web(u,.07+.87*t),8,.00146);
  for(let n=0;n<3;n++)cord(honey,t=>web(.28+.44*t,.27+.102*n),.0022,6);
  for(const side of [-1,1]){
    const near=side===s;
    const edge=t=>p(side*(.652+t*1.702),.119+.074*t-.036*sin(t*PI),.0137-(near?0:.005)*sin(t*PI));
    cord(honey,edge,.0027,40);
  }
}

function court(k){
  const {p,patch,mat,cord,stitch,s}=k;
  const green=finish("nappa","#188457"),pearl=finish("calf","#fff9e9"),ivory=thread("#fff0cc");
  const gold=finish("brass","#c99953"),lemon=finish("velvet","#c8e642");
  counter(k,green,.221,1.41,ivory);
  cushion(k,finish("terry","#fff3dc"),.229,.048,green);
  const front=cap(k,pearl,.138,1.53,thread("#daba8c"));
  cord(green,t=>front(t,1),.0028,40);
  perforations(k,[[.099,7,.39,.011],[.119,6,.34,.011]],mat("#85715e",.78),.00415);
  tongue(k,finish("mesh","#ffefd7"),.288,green,.65);
  // Two overlapping tennis straps, fastened on the outside with an
  // emerald tab. The distal edge curves around a rounded textile end.
  for(let i=0;i<2;i++){
    const belt=(u,v)=>{
      const t=s>0?u:1-u,tip=(2*v-1);
      const end=1.22-.12*tip**4;
      return p(s*mid(-1.04,end,t),.155+.062*i+.043*v-.038*(2*t-1)**2,
        .009+.024*sin(PI*t)**.6+.004*sin(PI*v));
    };
    patch(i?green:pearl,belt,42,6,.017,.64,.073);
    for(const v of [.13,.87])stitch(ivory,t=>belt(t,v),26);

    const tab=(u,v)=>{
      const t=s>0?u:1-u;
      const a=mid(.81,1.184-.107*(2*v-1)**4,t);
      return p(s*a,.153+.062*i+.038*v-.031*(a/1.17)**2,.033-.009*t);
    };
    patch(i?finish("weave","#ffefd7"):finish("weave","#158357"),tab,14,6,.009,.16,.08);
    const end=s>0?.18:.82;
    stitch(gold,t=>tab(end,t),4);
    // Fold the coloured keeper through a little flat-wire rectangular
    // loop. The folded end and the two woven bar tacks cover its rear bar.
    const slide=seat(k,s*.815,.155+.062*i,.029,-s*.135);
    const steel=finish('nickel','#ffe2aa');
    strand(slide,steel,t=>{
      const a=tau*t,flat=x=>Math.sign(x)*Math.abs(x)**.36;
      return [.012*flat(cos(a)),.0277*flat(sin(a)),.005+s*.003*cos(a)];
    },.00306,30,true,8);
    const line=i?thread('#bba774'):thread('#95dbaf');
    for(const v of [.145,.85])stitch(line,t=>tab(s>0?.32+.53*t:.68-.53*t,v),4,.0015);
    stitch(line,t=>tab(s>0?.86:.14,.18+.64*t),3,.0015);
  }
  // Pleated heel stay. Two gold bars echo the keepers at the instep.
  const stay=(u,v)=>p(PI+.359*(u-.5),.087+.123*v,.015+.004*sin(u*PI));
  patch(green,stay,12,14,.008);
  for(const u of [.11,.89])stitch(ivory,t=>stay(u,t),8,.00154);
  for(const v of [.46,.59])cord(gold,t=>stay(.286+.428*t,v),.0029,8);
  const crest=seat(k,s*1.61,.157,.006,-s*.39);
  const R=.05;
  ring(crest,green,R,.006);
  ring(crest,ivory,R+.005,.00195);
  overcast(crest,green,R+.003,R+.003,.0051,32,.00111,.0037);
  roundUV(ball(crest,lemon,[0,0,.001],[R,R,.016]),R,R,.016);
  for(const side of [-1,1]){
    const curve=Array.from({length:15},(_,i)=>{
      const u=i/7-1,x=u*R*.69,y=side*R*(.31+.42*u**2);
      return new T.Vector3(x,y,.001+.016*sqrt(Math.max(0,1-(x*x+y*y)/(R*R))));
    });
    put(crest,new T.TubeGeometry(new T.CatmullRomCurve3(curve),16,.0032,6),pearl);
  }
}

function flare(parent,m,x,y,z,r){
  const points=[];
  for(let i=0;i<8;i++){
    const a=i*PI*.25,t=r*(i%2?.34:1);
    points.push(new T.Vector2(sin(a)*t,cos(a)*t));
  }
  // A short locating post secures the star against the domed crest.
  bead(parent,m,[x,y,z-.0058],r*.296,r*.296,.00724,10);
  put(parent,new T.ExtrudeGeometry(new T.Shape(points),{
    depth:.001,bevelEnabled:true,bevelThickness:.0017,bevelSize:.0015,bevelSegments:2
  }),m,[x,y,z]);
}
function orbit(k){
  const {p,patch,cord,s}=k;
  const purple=leather("#7a61c5"),silver=finish("nickel","#d9dfef"),pink=paint("#f781a1");
  const midnight=leather("#253357"),sun=finish("brass","#ffd170");
  const rim=cap(k,finish("glazed","#bfc6e0"),.128,1.32,thread("#474579"));
  cord(pink,t=>rim(t,1),.0039,36);
  counter(k,purple,.217,1.375,silver);
  // Two padded layers at the ankle and a silver-edged top fastening.
  cushion(k,purple,.277,.057,pink);
  const strap=(u,v)=>{
    const a=(2*u-1)*(2.33-.13*(2*v-1)**4);
    return p(a,.242+.052*v-.015*sin(a)**2,.024+.005*sin(v*PI));
  };
  patch(midnight,strap,60,7,.02,1.28,.12);
  for(const v of [.08,.92])cord(silver,t=>strap(t,v),.0038,82);
  const jewel=seat(k,0,.268,.032);
  bead(jewel,purple,[0,0,.001],.041,.031,.008,24);
  strand(jewel,silver,t=>[.039*cos(tau*t),.029*sin(tau*t),.004],.0019,32,true);
  flare(jewel,sun,0,0,.009,.023);
  const buckle=seat(k,s*.925,.259,.027);
  for(const j of [-1,1]){
    put(buckle,new T.CapsuleGeometry(.005,.05,3,8),silver,[j*.024,.001,.003]);
    put(buckle,new T.CapsuleGeometry(.005,.041,3,8),silver,[0,j*.027,.003],[0,0,PI/2]);
  }
  lacing(k,{rows:[.149,.184,.218],tongueColor:midnight,eye:purple,
    cordColor:finish("lace","#d1d9ff"),metal:pink,thread:silver,cross:false,r:.009});
  // A domed enamel planet on the lateral quarter, wrapped in a real ring.
  const planet=seat(k,s*1.485,.156,.014,-.36*s);
  bead(planet,midnight,[0,0,-.017],.094,.076,.029,28);
  const nebula=finish('cloisonne','#936dd5');
  const rimPlanet=bead(planet,nebula,[0,0,.003],.051,.051,.023,28);
  shade(rimPlanet,(x,y)=>.94+.16*y);
  const planetBody=bead(planet,finish('cloisonne','#ff91ac'),[0,0,.013],.042,.042,.021,32);
  shade(planetBody,(x,y)=>.907+.18*y-.079*cos(y*11.98));
  // Pierced rim at the equator. The far half of the orbit is occluded by
  // the dome and reappears when the shoe is turned.
  put(planet,new T.TorusGeometry(.044,.0019,6,42),sun,[0,0,.016]);
  const cloud=finish('nacre','#ffd1be');
  for(const h of [.012,.022]){
    strand(planet,cloud,t=>{
      const x=(t-.5)*(h>.02?.044:.064),y=h+.004*sin(PI*t);
      return [x,y,.013+.021*sqrt(1-(x*x+y*y)/.042**2)];
    },t=>.0006+.0011*sin(PI*t),20);
  }
  bead(planet,cloud,[-.014,.022,.029],.0041,.0028,.0018,10,[0,0,.44]);
  const halo=new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>{
    const a=tau*i/40;
    return new T.Vector3(.078*cos(a),.018*sin(a),.018+.018*sin(a));
  }),true);
  put(planet,new T.TubeGeometry(halo,44,.005,8,true),sun);
  flare(planet,silver,-.057,.036,.007,.012);
  flare(planet,silver,.053,-.035,.008,.011);
  for(const [a,y,r] of [[1.14,.188,.0044],[1.061,.149,.006],[1.124,.111,.0029],[1.826,.201,.004],[1.88,.18,.0029]]){
    const dot=seat(k,s*a,y,.00126);
    bead(dot,silver,[0,0,.0005],r,r,.0038,9);
  }
  const tongueEnd=(u,v)=>p(s*.925+(u-.5)*.153,.242+.032*v,.029+.006*sin(PI*u));
  patch(purple,tongueEnd,12,5,.007);
  bead(buckle,silver,[0,0,.0091],.0062,.0062,.0028);
  for(const side of [-1,1]){
    const tracks=(u,v)=>p(side*(1.22+.67*u),.242+.042*v-.015*sin(1.22+.67*u)**2,.028);
    k.stitch(thread('#bcb1e5'),t=>tracks(t,.5),13,.00146);
  }
  const small=seat(k,s*2.756,.159,.014);
  flare(small,sun,0,0,0,.026);
  flare(small,silver,-s*.037,.023,0,.012);
  for(const a of [-.26,.26]){
    const star=seat(k,a,.097,.011);
    flare(star,purple,0,0,0,.012);
  }
}

function trek(k){
  const {p,patch,cord,stitch,s,low}=k;
  const graphite=finish("rubber","#51483b"),brass=finish('brass','#bc824a');
  const sand=finish("nubuck","#cc9056"),fir=finish("grain","#1f5044");
  const carbon=finish("rubber","#38322a"),gold=finish("brass","#e6b567"),white=thread(silk);
  const cayenne=finish("trail","#ffffff");
  const rand=(u,v)=>{
    const a=tau*(u-.5);
    const y=.094+.046*Math.max(0,cos(a))**4+.035*Math.min(0,cos(a))**6;
    return p(a,mid(low-.005,y,v),.008+.003*cos(a)**2);
  };
  patch(carbon,rand,78,7,.012,2,.1,true);
  cord(carbon,t=>rand(t,1),.004,77,true);
  stitch(gold,t=>rand(t,.84),59,.00165);
  for(let i=-8;i<=8;i++){
    const a=.088*i;
    // Curved anti-scuff grooves wrap from toe to rand.
    strand(k.g,graphite,t=>{
      const ang=a+.041*Math.sign(i)*t;
      const point=rand(.5+ang/tau,.164+.435*t);
      point[2]+=.00062;
      return point;
    },t=>.0007+.00276*sin(PI*t)**.48,8);
  }
  cushion(k,finish("ribbed","#513b2e"),.273,.055,sand);
  tongue(k,finish("weave","#1e4c3f"),.306,sand,.59);
  // Sawn suede quarter and a reverse orange webbing loop on the heel.
  const quarter=(u,v)=>{
    const a=.618+u*(tau-1.236);
    return p(a,.092+(.182-.044*sin(a)**2)*v,.006+.003*cos(a)**2);
  };
  patch(sand,quarter,64,12,.012,1.67,.37);
  stitch(white,t=>quarter(t,.94),49);
  const grab=(u,v)=>p(PI+.28*(u-.5),.114+.218*v,.015+.058*Math.max(0,sin((v-.45)*PI/.55))**1.36);
  patch(finish("weave","#f37937"),grab,8,23,.015,.1,.4);
  for(const u of [.17,.83])stitch(white,t=>grab(u,t),12,.002);
  // D-rings sit on folded leather tabs. The tracer yarn winds all the way
  // around a round climbing cord and reverses at every other strand.
  const rows=[.163,.206,.253];
  for(const side of [-1,1]){
    for(const y of rows){
      const tab=(u,v)=>p(side*.726+(u-.5)*.42,y+.039*(v-.5)-.015*side*(u-.5),.016);
      patch(fir,tab,12,6,.013,.14,.064);
      for(const v of [.17,.83])stitch(finish("thread","#968756"),t=>tab(side>0?.45+.42*t:.13+.42*t,v),3,.00132);
      const rivet=seat(k,side*.825,y-.004,.018);
      bead(rivet,brass,[0,0,0],.0092,.0092,.003,16);
      bead(rivet,gold,[0,0,.0021],.0064,.0064,.0048,14);
      ring(rivet,brass,.0092,.00085);
      const hook=seat(k,side*.556,y,.021);
      // Fold the leather back through the straight part of the D.
      const keeper=(u,v)=>{
        const a=side*.637+.115*(u-.5);
        return p(a,y+.028*(v-.5)-side*.0035*(u-.5),.016+.012*sin(PI*u)**.63);
      };
      patch(fir,keeper,10,4,.008);
      const D=new T.CatmullRomCurve3([[.02,.015],[.02,-.015],[-.003,-.019],[-.02,-.012],
        [-.023,0],[-.02,.012],[-.003,.019]].map(([x,y])=>new T.Vector3(side*x,y,.005-x*.24)),true);
      put(hook,new T.TubeGeometry(D,21,.0044,6,true),gold);
    }
    for(let i=0;i<2;i++){
      const braid=t=>p(side*(1-2*t)*.545,mid(rows[i],rows[i+1],t),
        .012+.028*(1-(2*t-1)**18)+(.004+(side<0?.031:0))*sin(t*PI)**.78);
      cord(cayenne,braid,.0106,48);
    }
  }
  const bridge=t=>p((2*t-1)*.545,.163-.013*sin(t*PI),.016+.018*sin(t*PI)**.46);
  cord(cayenne,bridge,.01,24);
  // Sewn mountain badge with a rising sun tucked behind the ridge.
  const mountain=seat(k,s*1.59,.161,.008);
  bead(mountain,finish("canvas","#1e5145"),[0,0,-.003],.077,.05,.016,30);
  overcast(mountain,white,.0704,.045,.0055,46,.00122,.0045);
  const rim=new T.CatmullRomCurve3(Array.from({length:40},(_,i)=>{
    const a=tau*i/40;return new T.Vector3(.071*sin(a),.045*cos(a),.003);
  }),true);
  put(mountain,new T.TubeGeometry(rim,40,.0027,7,true),finish("silk","#c69a62"));
  bead(mountain,finish('silk','#fc8045'),[.015,.012,.012],.016,.016,.004,20);
  const points=[[-.047,-.018],[-.013,.023],[.012,-.009],[.029,.007],[.05,-.018]];
  put(mountain,new T.ExtrudeGeometry(new T.Shape(points.map(a=>new T.Vector2(...a))),{
    depth:.002,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2
  }),white,[0,0,.013]);
  const shadow=finish('silk','#70ad9c');
  const forest=finish('silk','#317665');
  strand(mountain,shadow,[[-.039,-.013,.0178],[-.022,.004,.0178],[-.014,-.002,.0178],[-.004,.003,.0178],[.014,-.015,.0178]],.00244,20);
  strand(mountain,shadow,[[.012,-.015,.018],[.028,-.003,.018],[.041,-.014,.018]],.0023,12);
  strand(mountain,forest,t=>[(t-.5)*.096,-.018+.005*sin(t*PI),.018],.0032,20);
  for(let i=-2;i<=2;i++){
    const u=i*.52;
    strand(mountain,gold,t=>{
      const x=.015+(.019+.006*t)*sin(u),y=.012+(.019+.006*t)*cos(u);
      return [x,y,-.00267+.016*sqrt(1-(x/.077)**2-(y/.05)**2)];
    },.00122,5);
  }
  // Small woven tab at the tongue, visible between the last cross and cuff.
  const label=(u,v)=>p((u-.5)*.378,.26+.031*v,.0245-.002*(2*u-1)**2);
  patch(finish("weave","#b96a3c"),label,18,6,.009);
  for(const u of [.08,.92])stitch(white,t=>label(u,.084+.832*t),3,.00143);
  for(const side of [-1,1])cord(white,t=>label(.494+side*.266*t,.779-.52*t),.002,9);
  cord(gold,t=>label(.516+.194*t,.365+.268*sin(t*PI)),.0018,7);
}

function skate(k){
  const {p,patch,cord,stitch,s}=k;
  const grape=finish("suede","#7f51a1"),lilac=finish("canvas","#cda9e9");
  const ink=finish("nappa","#422454"),ivory=finish("canvas","#ffefd9"),gold=paint("#fa9561");
  counter(k,grape,.205,1.02,ivory,.015);
  cushion(k,ink,.235,.056,lilac);
  const mud=cap(k,grape,.137,1.24,lilac);
  stitch(ivory,t=>mud(.119+.762*t,.74),19,.0018);
  // Two-tone chequered inlay in the side panel. Each square follows the
  // same bias cut and height taper as the continuous backing patch.
  for(const side of [-1,1]){
    const window=(u,v,d=.007)=>{
      const a=.86+1.375*(side>0?u:1-u)+.107*v;
      return p(side*a,.089+.127*v+.019*(2*u-1)**2,d+.004*cos(a)**2);
    };
    patch(ivory,window,28,8,.01);
    for(let row=0;row<3;row++)for(let col=0;col<10;col++){
      if((col+row)%2===0)patch(finish("canvas","#47235b"),(u,v)=>window((u+col)/10,(v+row)/3,.009),4,3,0);
    }
    for(const v of [0,1])cord(grape,t=>window(t,v,side===s?.011:.008),side===s?.007:.005,28);
    for(const u of [0,1])cord(grape,t=>window(u,t,.011),.007,14);
    if(side===s)for(const v of [.017,.985])stitch(thread('#eccefa'),t=>window(.014+t*.972,v,.01675),25,.00159);
  }
  lacing(k,{rows:[.158,.198,.237],tongueColor:lilac,eye:grape,cordColor:finish("lace","#fff4da"),
    metal:paint("#462358"),thread:thread("#ffe6c9"),cross:false,r:.0115,angle:.435});
  // A cluster of individually domed enamel grapes on a copper brooch.
  const fruit=seat(k,s*.716,.208,.028,.14*s);
  const copper=finish('brass','#ffb273'),mint=paint('#77b490');
  bead(fruit,ink,[0,0,-.012],.035,.035,.022,20);
  bead(fruit,paint('#feab7d'),[0,0,.006],.031,.031,.007,24);
  put(fruit,new T.TorusGeometry(.031,.0028,7,30),copper,[0,0,.008]);
  const grapes=[finish('cloisonne','#7652a5'),finish('cloisonne','#9958b5')];
  for(let j=0;j<3;j++)for(let i=0;i<3-j;i++){
    const x=(i-1+.5*j)*.0146,y=.007-.0121*j;
    bead(fruit,grapes[(i+j)%2],[x,y,.015],.00793,.0081,.0069,14);
    bead(fruit,ivory,[x-.0018,y+.0027,.0211],.00154,.00132,.00068,8);
  }
  bead(fruit,mint,[.007,.019,.015],.0108,.0058,.0046,14,[0,0,-.33]);
  strand(fruit,copper,[[-.009,.025,.013],[-.003,.022,.016],[.001,.012,.017]],.0017,8);
  const pull=seat(k,PI,.157,.018);
  for(let i=-1;i<=1;i++){
    put(pull,new T.CapsuleGeometry(.004,.033,2,8),i?ivory:gold,[0,i*.012,0],[0,0,PI/2]);
  }
}

export const sport={
  rally:{name:"奶橘慢跑鞋",upper:()=>finish('mesh','#fff0d5'),
    inside:["jersey","#cae1d6","#318385","#e9ad6f"],shape:"runner",
    sole:"#ffebc7",tread:"#276061",edge:"#f19a57",thread:"#d38a50",make:rally},
  court:{name:"绿茵网球鞋",upper:()=>finish('grain','#fff6e5'),
    inside:["terry","#e4e6c3","#f8f1dd","#3f935e"],shape:"classic",
    sole:"#f2e0bb",tread:"#1f714f",edge:"#fff2d4",thread:"#b29660",make:court},
  orbit:{name:"星际高帮鞋",upper:()=>finish('canvas','#364874'),
    inside:["jersey","#797cae","#9a91dc","#e6cdff"],shape:"boot",
    sole:"#d5ceef",tread:"#373563",edge:"#9870c8",thread:"#6965a5",make:orbit},
  trek:{name:"松林登山鞋",upper:()=>finish('weave','#345944'),
    inside:["jersey","#82705e","#70503b","#ce9960"],shape:"boot",
    sole:"#99724b",tread:"#322e2a",edge:"#382f26",thread:"#f3c176",make:trek},
  skate:{name:"葡萄板鞋",upper:()=>finish('canvas','#b897d7'),
    inside:["terry","#dbbfed","#633c83","#f1dbff"],shape:"classic",
    sole:"#ffeac9",tread:"#9d673f",edge:"#503057",thread:"#996888",make:skate}
};

import {markTrim} from './head-trim.js';
import * as T from "three";
import {finished,lining,sprout} from "./head-workroom.js";
import {ball,put,tube} from "./tailor.js";
import {finish,gold as gilt,nap,pearl as nacre,silk,thread as yarn,tint} from "./head-finishes.js";
import {panel,sew} from "./sewing.js";
import {crown,ribbon,dashes,strand} from "./head-needlework.js";

const {PI,sin,cos,pow}=Math,tau=2*PI;
function node(parent,pos,rot=[0,0,0],scale=1){
  const root=new T.Group();
  parent.add(root);
  root.position.set(...pos);
  root.rotation.set(...rot,"ZXY");
  root.scale.setScalar(scale);
  return root;
}

// Cut in a local coordinate system with the brim on y=0. Match the soft
// slope of the forehead without tilting the top back into the two leaves.
function fit(parent,scale,at,angles,depth=.715){
  const base=node(parent,[0,0,0]);
  const [x,y,z]=at;
  base.matrixAutoUpdate=false;
  base.matrix.set(1,0,0,x, 0,1,0,y, .105,-.302,depth,z, 0,0,0,1);
  return node(base,[0,0,0],angles,scale);
}
const ring=(a,r,y)=>[r*sin(a),y,.89*r*cos(a)];
const rows=arr=>arr.map(([y,r])=>[y,r,r*.89]);
function turned(root,mat,profile,shape,segments=96,repeat=2,height=.56){
  return crown(root,mat,rows(profile),{shape,segments,patternU:repeat,patternV:height,rows:4*(profile.length-1)});
}
function stitch(root,thread,height,r,count=56,variation=()=>0){
  dashes(root,thread,count,u=>ring(tau*u,r,height+variation(tau*u)),.0048);
}
function pearl(root,mat,pos,r,scale=1,rot=0){
  const n=r>.023?32:14;
  const p=put(root,new T.SphereGeometry(1,n,n*.64|0),mat,pos,[0,0,rot]);
  p.scale.set(r,r*scale,r);
}

// Fluted tip of the piping bag. The six ridges twist as the cream tapers.
function whip(parent,pos,s,angle=.48){
  const root=node(parent,pos,[0,angle,0],s);
  // The wider foot overlaps the icing. A slight reverse bend at the top
  // catches a distinct rim where the nozzle was lifted off the rosette.
  const petal=panel(root,finish("cream","#fff6ed"),60,29,(u,v)=>{
    const a=tau*u,h=.5-.5*cos(PI*v),b=6*a-9.14*h-4*h*h;
    const lobe=1+.172*cos(b)-.037*cos(2*b)+.013*sin(3*b);
    const r=.118*pow(1-h,.613)*(1-.334*Math.exp(-27*h))*lobe;
    return [r*sin(a)+.048*h*h+.025*h**9,.186*h-.0126*h**14+.007*sin(b)*sin(PI*h),r*cos(a)+.02*sin(3*h)-.034*h**6];
  },.63,.373,true);
  tint(petal,(x,y,z,i)=>{
    const h=.5-.5*cos(PI*Math.floor(i/61)/29),crease=.5-.5*cos(tau*6*(i%61)/60-9.14*h-4*h*h);
    const q=.996-.289*crease**2-.217*(1-h)**5;
    return [q,q**1.33,q**1.806];
  });
}

// A small folded leaf for fruit garnish. A single parametric surface keeps
// both the taper and its radiating veins on the same rolling contour.
function garnish(g,at,rot,s,mat,vein){
  const blade=node(g,at,rot,s);
  const cut=(u,t)=>{
    const w=sin(PI*t)**.716,a=tau*u,y=-.259*sin(a)*w*(1+.056*cos(14*PI*t));
    return [t,y,.073*cos(a)*w+.916*y*y+.093*sin(PI*t)+.057*t**4];
  };
  tint(panel(blade,mat,18,22,cut,.27,.452,true),(x,y,z)=>[.423+.545*x,.572+.402*x,.617+.254*x]);
  strand(blade,vein,t=>cut(0,.012+t*.931),18,t=>.0183-.016*t);
  for(const s of [-1,1])for(const t of [.132,.323,.53,.684]){
    strand(blade,vein,u=>cut(u*.175*s,t+.203*u),7,u=>.009-.0072*u);
  }
}

// Recess each achene into the skin. Use the same polar coordinate and
// surface normal for its dimple, the warmer rim around it, and the seed.
function strawberry(parent,at,rot,s){
  const group=node(parent,at,rot,s),pips=[];
  for(const [j,n] of [8,12,13,11,9,7,4].entries()){
    for(let i=0;i<n;i++){
      const a=tau*(i+.5*j)/n+.026*sin(j+5*i),t=.185+.104*j+.013*cos(i*3+j*91);
      const k=.91+.09*sin(i*4+j*25);
      pips.push({a,t,k});
    }
  }
  const point=(a,t,depth=0)=>{
    const h=PI*(t-.5),r=.158*cos(h)*(1-.37*sin(h));
    const dr=-.158*(sin(h)+.37*cos(h*2)),dy=.178*cos(h);
    const tilt=Math.atan2(-dr,dy);
    return [(r+depth*cos(tilt))*sin(a),.178*sin(h)+depth*sin(tilt),(.92*r+depth*cos(tilt))*cos(a)];
  };
  const dimple=[];
  const skin=panel(group,finish("fruit","#e82d33"),116,68,(u,v)=>{
    const a=tau*u;
    let q=0;
    for(const p of pips){
      if(Math.abs(v-p.t)>.067)continue;
      const r=cos(PI*(p.t-.5))*(1-.37*sin(PI*(p.t-.5)));
      const distance=((1-cos(a-p.a))*r*r*221+((v-p.t)/.035)**2)/(p.k*p.k);
      q+=Math.exp(-distance);
    }
    dimple.push(q);
    return point(a,v,-.0107*q);
  },1,.6,true);
  tint(skin,(x,y,z,i)=>{
    const q=dimple[i],l=T.MathUtils.smoothstep(y,-.18,.18);
    const aureole=4*q*(1-q);
    const flush=.052*sin(x*28+z*18)-.031*sin(49*y-x*17);
    const heel=.369*(1-l)**3;
    return [.468+.485*l-.262*q+.153*aureole+flush,.349+.547*l+.254*aureole+heel,.281+.289*l-.17*q+heel];
  });
  const pip=finish("sugar","#facc77"),calyx=silk("#649149");
  for(const {a,t,k} of pips){
    const mark=put(group,new T.SphereGeometry(1,10,7),pip,point(a,t,-.0049));
    mark.scale.set(.0053*k,.0116*k,.0044*k);
    const h=PI*(t-.5);
    mark.rotation.set(Math.atan2(-.158*(sin(h)+.37*cos(h*2)),.178*cos(h)),a,.21*cos(a*3),"YXZ");
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    const leaf=node(group,[.057*sin(a),-.129,.057*cos(a)],[0,a,0]);
    garnish(node(leaf,[0,0,0],[-.54,0,0]),[0,0,0],[0,-PI/2,-PI/2],.179,calyx,yarn("#acc679"));
  }
}
// Ribbon peeled from a slab of couverture. A gently conical spiral avoids
// coplanar faces at the rolled tip. Its thin broken lip catches the light.
function shaving(g,p,rot,k){
  const roll=node(g,p,rot,k);
  const curl=panel(roll,finish("glaze","#663321"),12,43,(u,t)=>{
    const a=t*PI*2.58-.41,w=2*u-1,r=(.064-.035*t)*(1+.092*w);
    return [w*(.052-.01*t)+.032*t-.004*cos(9*t),t*.046-r*cos(a)+.0018*sin(u*7+23*t),r*sin(a)];
  },.41,.92);
  tint(curl,(x,y,z,i)=>{
    const v=Math.floor(i/13)/43,q=.912-.402*v+.066*sin(58*x+v*3);
    return [q,q**1.43,q**1.71];
  });
  sew(curl,.0063,{steps:3});
}
function chinaMark(g,base,r,mat){
  const seal=node(g,[0,base,0],[PI/2,0,0]);
  strand(seal,mat,t=>[r*sin(t*tau),r*cos(t*tau),0],48,.00224,true);
  sprout(seal,[0,-r*.276,0],r*.656,mat);
}
function shortcake(parent){
  const g=fit(parent,.515,[-.111,1.875,.571],[.23,-.075,.24]);
  const ivory=finish("cream","#fff0d7"),rose=finish("jam","#d12639");
  const cake=finish("sponge","#f4b66d"),doily=finish("twill","#fff2cf");
  // A pinked paper-doily edge and a thin seam of berry preserve.
  const mat=turned(g,doily,[[-.046,0],[-.024,.4],[-.013,.547],[.017,.551],[.054,.43]],([x,y,z],a)=>{
    const f=Math.max(0,(Math.hypot(x,z/.89)-.415)/.14);
    const q=1+.036*f*f*cos(18*a);
    const rise=.029*T.MathUtils.smoothstep(Math.hypot(x,z/.89),.376,.544);
    return [x*q,y+.014*f*sin(18*a)+rise*sin(a)**2,z*q];
  },144);
  chinaMark(g,-.047,.084,yarn("#d6a26c"));
  for(let i=0;i<18;i++){
    const line=Array.from({length:24},(_,j)=>{
      const a=tau*j/24,[x,y,z]=mat((i+.112*sin(a))/18,.87+.029*cos(a));
      return [x,y+.00185,z];
    });
    const loop=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p)),true);
    put(g,new T.TubeGeometry(loop,32,.00245,6,true),yarn("#e6bd86"));
  }
  strand(g,yarn("#ddae70"),t=>mat(t,.762),192,.00275,true);
  dashes(g,yarn("#e2b77f"),95,t=>{
    const [x,y,z]=mat(t,.796);
    return [x,y+.0023,z];
  },.00224);
  const crumb=turned(g,cake,[[0,.391],[.021,.456],[.083,.465],[.101,.453],[.127,.452],[.158,.465],[.271,.457],[.289,0]],
    ([x,y,z],a,t)=>{
      const f=1+.0044*sin(35*a+t*41)+.00276*sin(58*a-25*t);
      return [x*f,y,z*f];
    },168,4.09,.839);
  tint(g.children.at(-1),(x,y,z)=>{
    const c=.767+.172*T.MathUtils.smoothstep(y,.036,.201)+.054*cos(217*y-.97*sin(x*46));
    return [c,c**1.45,c**1.99];
  });
  const jelly=turned(g,rose,[[.083,.444],[.1,.465],[.114,.478],[.134,.469],[.145,.441]],
    ([x,y,z],a,t)=>{
      const f=1+.009*sin(27*a+t)+.007*cos(16*a-4*t);
      return [x*f,y+.0051*sin(14*a)+.0026*cos(22*a)-.012*pow(Math.max(0,cos(9*a)),7)*(1-t),z*f];
    },162,3,.201);
  tint(g.children.at(-1),(x,y,z)=>{
    const q=.536+.341*Math.exp(-((y-.111)**2)*2260)+.093*sin(17*Math.atan2(x,z)+y*63);
    return [q,q**1.37,q**1.69];
  });
  const confit=finish("jam","#ed4646");
  for(let i=0;i<74;i++){
    const a=(i+.25*sin(71*i))/74,t=.409+.127*sin(11*i);
    const chunk=put(g,new T.IcosahedronGeometry(.0029+.0025*(1+cos(13*i)),0),
      i%6?confit:finish("sugar","#ffd695"),jelly(a,t),[0,(a-.5)*tau,.61*sin(5*i)]);
    chunk.scale.x=i%6?1.9:.682;
  }
  turned(g,ivory,[[.077,.44],[.08,.468],[.091,.471],[.099,.457],[.097,.435]],([x,y,z],a)=>[x,y+.004*sin(11*a),z]);
  for(let i=0;i<141;i++){
    const a=i*tau*.618034,t=i%2?.165+.078*sin(i*413):.713+.087*sin(i*411);
    const [x,y,z]=crumb(.5+a/tau,t);
    if(y<.034||y>.199||y>.075&&y<.15)continue;
    put(g,new T.IcosahedronGeometry(.0036+.0027*(1+cos(4*i))),finish("sugar",i%3?"#efb269":"#d08a46"),[x,y,z]);
  }
  const wave=a=>-.041*cos(10*a)-.012*cos(7*a)-.004*sin(17*a+.61);
  const frosting=turned(g,ivory,[[.225,.431],[.215,.468],[.234,.489],[.293,.484],[.335,.455],[.354,.359],[.36,0]],
    ([x,y,z],a,t)=>[x,y+wave(a)*(1-T.MathUtils.smoothstep(t,.27,.72)),z],140);
  tint(g.children.at(-1),(x,y,z)=>{
    const q=.681+.318*T.MathUtils.smoothstep(y,.186,.339);
    return [q,q**1.224,q**1.609];
  });
  // Crushed freeze-dried berries, clustered at the foot of each rosette.
  const dust=["#bd3541","#db5950","#e5997e"].map(c=>finish("sugar",c));
  for(let i=0;i<9;i++){
    const u=.5+i/9;
    for(let j=0;j<14;j++){
      const k=i*14+j;
      const [x,y,z]=frosting(u+.018*sin(37*k),.703+.101*sin(14*k));
      const p=put(g,new T.IcosahedronGeometry(.0021+.0028*(1+sin(17*k))),dust[k%3],[x,y+.0016,z],[.28*k,7*k,.73*k]);
      p.scale.set(1+.59*sin(87*k),.81,.936+.412*cos(k));
    }
    const a=tau*(i+.5)/9;
    whip(g,ring(a,.359,.336),.928+.063*cos(4*i),a+.021+.138*sin(i*7));
  }
  strawberry(g,[-.035,.461,.057],[.18,-.1,.24],1.04);
  const leaves=g.children.length;
  const mint=silk("#629449"),vein=yarn("#b5d379");
  garnish(g,[-.084,.412,.014],[-.447,.097,.385],.184,mint,vein);
  garnish(g,[-.113,.435,-.073],[.177,2.633,.623],.211,mint,vein);
  garnish(g,[.118,.424,.002],[-.48,.131,.346],.164,mint,vein);
  for(const blade of g.children.slice(leaves))markTrim(blade,0,[0,0,0],[1,0,.057],'wing');
  shaving(g,[.048,.488,-.144],[.43,.492,-.39],1.211);
  shaving(g,[.128,.401,.143],[.8,-.863,-.53],.814);
  const blue=finish("bloom","#535889"),navy=finish("bloom","#30253e");
  for(const s of [-1,1]){
    const x=.162*s+.047;
    const berry=node(g,[x,.396,-.085],[.546,.42*s,-.33*s]);
    const skin=ball(berry,blue,[0,0,0],[.087,.082,.085]);
    tint(skin,(x,y,z)=>[.461+.362*y,.491+.367*y,.598+.373*y]);
    pearl(berry,navy,[0,.08,0],.024,.337);
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      ball(berry,blue,[.02*sin(a),.082,.02*cos(a)],[.009,.008,.014],[.46,a,0]);
    }
  }
}

// Wafer paper rolled into a hollow tube. The cocoa stripe wraps around the
// cylinder, ending on the cut rim; a recessed wall is visible from above.
function wafer(g,p,rot,length){
  const tube=node(g,p,rot);
  const wheat=finish("sponge","#f2b673"),cocoa=finish("glaze","#79432c");
  const shell=crown(tube,wheat,[[-.001,.034,.034],[0,.041,.041],
    [.015,.042,.042],[length-.015,.042,.042],[length,.041,.041],
    [length+.001,.035,.035],[length,.029,.029],[length-.009,.027,.027],
    [length-.066,.027,.027],[.022,.027,.027],[0,.028,.028],[-.001,.034,.034]],
    {segments:48,rows:44,tile:.357,shape:([x,y,z],a,t)=>{
      const w=1+.004*sin(a*7+21*t)+.004*sin(t*49);
      return [x*w,y+.0013*sin(a*9)*sin(PI*t),z*w];
    },dye:(a,t)=>{
      const b=.863-.593*T.MathUtils.smoothstep(t,.509,.726)+.087*cos(2*a+3*t);
      return [b,b**1.26,b**1.946];
    }});
  const spiral=(u,t,h=0)=>{
    const a=2.83*t*tau+u*2.34;
    return [(.04348+h)*sin(a),.004+(length-.009)*t,(.04348+h)*cos(a)];
  };
  const stripe=panel(tube,cocoa,16,152,(u,t)=>spiral(u,t),.182,1.63);
  tint(stripe,(x,y,z,i)=>{
    const v=i%17/16,q=.71+.258*sin(v*PI);
    return [q,q**1.29,q**1.64];
  });
  sew(stripe,.00268,{steps:2});
  strand(tube,cocoa,t=>spiral(1.214,t,-.0011),172,.00238);
  strand(tube,wheat,u=>shell(u,.457),48,.0017,true);
}
function pudding(parent){
  const g=fit(parent,.526,[-.115,1.863,.583],[.19,-.07,.254]);
  const butter=finish("custard","#ffd484"),toffee=finish("glaze","#a74516");
  const saucer=finish("glaze","#abd8cd"),thread=yarn("#fff1d2");
  const china=turned(g,saucer,[[-.04,0],[-.022,.42],[.005,.538],[.047,.584],[.069,.576],[.057,.494],[.038,.352],[.034,0]],
    ([x,y,z],a)=>[x,y+.048*sin(a)**2*T.MathUtils.smoothstep(Math.hypot(x,z/.89),.312,.583),z]);
  const celadon=finish("glaze","#468e8a");
  turned(g,saucer,[[-.02,.267],[-.04,.263],[-.057,.255],[-.06,.238],[-.052,.226],[-.023,.226]]);
  strand(g,celadon,t=>ring(tau*t,.263,-.041),88,.0032,true);
  strand(g,gilt(),t=>ring(tau*t,.261,-.051),88,.0021,true);
  chinaMark(g,-.041,.086,celadon);
  for(const [v,r,m] of [[.428,.0032,celadon],[.488,.0061,gilt()],[.56,.0022,celadon],[.708,.0037,gilt()]]){
    strand(g,m,t=>china(t,v),96,r,true,8);
  }
  strand(g,celadon,t=>{
    const [x,y,z]=china(t,.632+.019*sin(23*t*tau));
    return [x,y+.0018,z];
  },216,.00216,true);
  for(let i=0;i<46;i++){
    const a=i/46,[x,y,z]=china(a,.651);
    pearl(g,finish("glaze","#fff2d5"),[x,y+.0008,z],.0083,.47);
  }
  const flute=([x,y,z],a)=>{
    const lobe=1+.043*cos(12*a);
    return [x*lobe,y,z*lobe];
  };
  turned(g,butter,[[.022,.385],[.03,.428],[.061,.465],[.11,.459],[.324,.37],[.388,.335],[.403,.229],[.409,0]],flute,144);
  const fluted=g.children.at(-1);
  tint(fluted,(x,y,z)=>{
    const lobes=.838+.158*cos(12*Math.atan2(x,z/.89)),h=sin(PI*y/.405);
    const soak=.261*T.MathUtils.smoothstep(y,.234,.357);
    return [(.865+.133*h)*lobes,(.595+.393*h-soak)*lobes**1.24,(.391+.568*h-soak)*lobes**1.53];
  });
  const syrup=finish("glaze","#bd6425");
  turned(g,syrup,[[.023,.369],[.044,.486],[.047,.496],[.057,.464],[.056,.414]],([x,y,z],a)=>{
    const lobe=1+.029*cos(12*a)+.0091*sin(21*a);
    return [x*lobe,y+.027*sin(a)**2,z*lobe];
  },144);
  const drip=a=>.049*pow(.5+.5*cos(7*a+.66),3)+.026*pow(.5+.5*cos(11*a),6);
  const honey=turned(g,toffee,[[.346,.34],[.336,.37],[.35,.381],[.409,.347],[.436,.276],[.438,0]],([x,y,z],a,t)=>{
    const h=drip(a)*(1-T.MathUtils.smoothstep(t,.33,.65));
    const q=1+.041*cos(12*a)*(1-t)+1.04*h;
    return [x*q,y-h,z*q];
  },144);
  const caramel=g.children.at(-1);
  tint(caramel,(x,y,z)=>{
    const edge=T.MathUtils.smoothstep(y,.265,.437);
    const swirl=.059*sin(Math.atan2(x,z)*3+31*Math.hypot(x,z));
    return [.92-.547*edge+swirl,.923-.721*edge+swirl,.734-.519*edge];
  });
  strand(g,syrup,t=>honey(t,.221),196,t=>.0037+.0013*cos(14*t*tau),true,7);
  const sugar=finish("glaze","#eb923e");
  for(let i=0;i<65;i++){
    const a=.247+(i%2)*.54+.081*sin(i*19),t=.741+.053*sin(13*i);
    const [x,y,z]=honey(a,t),r=.0018+.0032*(1+sin(11*i));
    if(x*x+z*z<.049)continue;
    put(g,new T.IcosahedronGeometry(r),i%3?sugar:toffee,[x,y,z],[2*i,.246*i,-.55*i]).scale.y=.673;
  }
  // A chocolate face and two blush sugar cheeks sit between the flutes.
  const brown=finish("glaze","#52291c");
  for(const s of [-1,1]){
    ball(g,brown,[s*.102,.216,.344],[.021,.03,.016],[0,s*.2,0]);
    pearl(g,thread,[s*.102-.004,.226,.357],.006);
    ball(g,finish("custard","#ee8f78"),[s*.18,.177,.36],[.039,.019,.013],[0,s*.3,0]);
  }
  tube(g,brown,[[-.033,.188,.393],[-.018,.175,.403],[0,.17,.405],[.018,.175,.403],[.033,.188,.393]],.0079);
  for(const s of [-1,1])pearl(g,brown,[s*.033,.188,.393],.0079);
  wafer(g,[.084,.391,-.089],[-.158,.118,-.655],.397);
  whip(g,[.056,.42,.024],1.25);
  const red=finish("fruit","#c4132e");
  const cherry=node(g,[-.085,.535,.066],[.02,-.17,.083]);
  const berry=panel(cherry,red,64,38,(u,v)=>{
    const a=tau*u,h=PI*(v-.5),r=.114*cos(h)*(1+.07*sin(h)-.021*cos(2*a));
    return [r*sin(a),.105*sin(h)-.023*Math.max(0,sin(h))**13,.949*r*cos(a)];
  },1,.56,true);
  tint(berry,(x,y,z)=>{
    const flush=.092*cos(17*x+12*y-11*z);
    return [.695+2.68*y+flush,.58+3*y+flush,.521+3*y];
  });
  for(const [x,y,z,r] of [[-.062,.044,.074,.008],[-.058,.056,.066,.0043],[.043,.003,.099,.0051]]){
    pearl(cherry,finish("glaze","#ed6570"),[x,y,z],r);
  }
  const petiole=g.children.length;
  const pick=new T.CatmullRomCurve3([[-.087,.608,.068],[-.105,.684,.044],[-.181,.739,.024],[-.225,.74,.019]].map(p=>new T.Vector3(...p)));
  strand(g,finish("piping","#4a6d2e"),t=>pick.getPoint(t).toArray(),24,t=>.008+.0048*(1-t)**4+.0032*t**9,false,10);
  markTrim(g,petiole,pick.getPoint(0),pick.getPoint(1),'stem');
  garnish(g,[-.104,.653,.044],[-.148,.138,.381],.217,silk("#729943"),yarn("#c5d57d"));
}

// Hollow pink ear linings stop before the tip. Both the outer pile and the
// running stitch turn through the same bend, even on the shorter right ear.
function floppyEar(g,side){
  const first=g.children.length;
  const fur=nap("wool","#fff0df"),rose=nap("velvet","#ea9297");
  const sample=(a,v,offset=0)=>{
    const h=PI*(v-.5),t=(sin(h)+1)/2,w=cos(h);
    const up=side>0?.086:0;
    const x=(.267+.302*sin(t*PI*.73)+.148*t)*side;
    const y=.307+.135*sin(PI*t)-(.46-up)*t*t;
    const z=.05+.318*t;
    const dx=.302*PI*.73*cos(t*PI*.73)+.148,dy=.135*PI*cos(PI*t)-2*(.46-up)*t;
    const across=(.082+.056*t)*w*sin(a)/Math.hypot(dx,dy);
    return [x-dy*across,y+dx*across*side,z+w*.092*cos(a)+offset];
  };
  tint(panel(g,fur,44,44,(u,v)=>sample(tau*(.5-u),v),1.57,1.62,true),(x,y,z,i)=>{
    const u=i%45/44,v=Math.floor(i/45)/44;
    const roll=.713+.235*sin(PI*v)+.042*cos(8*tau*u+7*v);
    return [roll,roll**1.24,roll**1.33];
  });
  const inside=(u,v,h=0)=>sample(1.67*(u-.5)*pow(sin(PI*v),.37),.275+.63*v,.008+h);
  const lining=panel(g,rose,26,34,(u,v)=>inside(1-u,v),.21,.55);
  tint(lining,(x,y,z,i)=>{
    const turn=sin(PI*(i%27)/26)*sin(PI*Math.floor(i/27)/34);
    return [.629+.37*turn,.446+.54*turn,.535+.453*turn];
  });
  for(const edge of [0,1]){
    strand(g,silk("#f8c2bd"),t=>inside(edge,t,.002),46,.0059);
    strand(g,yarn("#fff1dd"),t=>{
      const v=.012+.972*t;
      return inside(edge+(edge?.031:-.031)*(1+sin(t*24*PI)),v,.0031);
    },102,.00351);
    dashes(g,yarn("#fff4d9"),19,t=>inside(edge?.91:.09,.055+.89*t,.003),.0035);
  }
  markTrim(g,first,sample(0,0),sample(0,1),'ear');
}
function bunnybonnet(parent){
  const g=fit(parent,.492,[-.075,1.893,.574],[.18,-.055,.196]);
  lining(g,{rx:.294,rz:.265,y:-.008,high:.381,color:"#f8cfbd",edge:"#b96478",seams:10});
  const milk=nap("wool","#fff1e1"),rose=nap("knit","#df7986");
  const hat=crown(g,rose,rows([[-.014,.31],[.012,.457],[.16,.479],[.3,.439],[.413,.365],[.496,.218],[.519,0]]),
    {segments:160,rows:36,gores:10,tile:.58,phase:.476,
      shape:([x,y,z],a,t)=>{
        const q=1-.018*pow(.5+.5*cos(10*a),9);
        return [x*q,y+.03*(1-t)*sin(a)**2,z*q];
      },
      dye:(a,t)=>{
        const dim=.989-.187*pow(.5+.5*cos(10*a),4)-.137*(1-t);
        return [dim,dim**1.52,dim**1.37];
      }});
  // The three plies interlock on the crown. Bring their ends beneath the
  // knit at the binding and at the top, tapering the entire braid together.
  const cable=nap("braid","#f499a2");
  for(let i=0;i<10;i++){
    for(let j=0;j<3;j++){
      const plait=t=>{
        const a=tau*(3.52*t+j/3);
        const u=i/10+.0091*sin(a),v=.247+.658*t;
        const p=new T.Vector3(...hat(u,v));
        const n=new T.Vector3(...hat(u+.001,v)).sub(p).cross(new T.Vector3(...hat(u,v+.001)).sub(p)).normalize();
        const tuck=.043*((1-t)**18+t**15);
        return p.addScaledVector(n,(.0084+.0099*sin(2*a))*(1-.501*t*t)-tuck).toArray();
      };
      strand(g,cable,plait,82,t=>.01536*(1-.53*t*t),false,7);
    }
  }
  const wave=a=>.027*sin(a)**2-.024*cos(14*a);
  const band=crown(g,milk,rows([[.031,.37],[-.017,.466],[.032,.508],[.113,.501],[.152,.464],[.143,.43]]),
    {segments:168,rows:24,tile:1.161,
      shape:([x,y,z],a,t)=>{
        const q=1+.009*sin(42*a-9*t)+.006*cos(64*a+18*t);
        return [x*q,y+wave(a)*(1-.59*t),z*q];
      },
      dye:(a,t)=>{
        const q=.907+.061*sin(42*a-9*t)+.029*cos(64*a+18*t);
        return [q,q**1.19,q**1.38];
      }});
  const scallop=t=>{
    const [x,y,z]=band(t,.477);
    return [x*1.007,y,z*1.007];
  };
  dashes(g,yarn("#d47b80"),84,scallop,.0049);
  strand(g,yarn("#ffc8bd"),t=>band(t,.638),156,.0044,true);
  // Picots along the scalloped binding. Both ends of each loop share the
  // same puncture as the next one. The yarn lifts away over the crown.
  const crochet=nap("braid","#fff2de"),pink=yarn("#cb7580"),cream=yarn("#fff3d6");
  for(const [material,base,size,radius] of [[crochet,.649,.153,.0077],[pink,.65,.099,.00297]]){
    strand(g,material,t=>{
      const a=tau*42*t,u=t-.00175*sin(a),v=base+size*sin(a*.5)**2;
      const [x,y,z]=band(u,v);
      const q=.993+.025*sin(a*.5)**2;
      return [x*q,y+.009*sin(a*.5)**2,z*q];
    },504,radius,true,6);
  }
  // French knots and a few satin-stitched blossom sprigs in the valleys
  // between the braids. Project every stitch onto its knit panel.
  for(const [u,v,size] of [[.45,.413,1],[.352,.5,.755],[.452,.607,.567],[.55,.616,.629],[.853,.412,.94]]){
    const at=(x,y,h=0)=>{
      const p=new T.Vector3(...hat(u+x*size*.022,v+y*size*.065));
      return p.addScaledVector(p.clone().setY(p.y-.13).normalize(),h).toArray();
    };
    for(let i=0;i<5;i++)strand(g,cream,t=>{
      const a=t*tau,b=i*tau/5,dx=.193*sin(a),dy=.536-.439*cos(a);
      return at(dx*cos(b)-dy*sin(b),dx*sin(b)+dy*cos(b),.005*sin(PI*t));
    },14,t=>size*(.0044+.0031*sin(PI*t)));
    pearl(g,yarn("#e5a954"),at(0,0,.006),.0125*size);
  }
  for(const s of [-1,1])floppyEar(g,s);
  ribbon(g,nap("gingham","#b34565","#ffe1d4"),[.281,.262,.363],.542,[-.14,.4,-.19],true);
  pearl(g,gilt(),[.299,.266,.401],.043);
  pearl(g,nacre(),[.301,.266,.417],.037);
  for(let i=0;i<12;i++){
    const a=tau*i/12;pearl(g,gilt(),[.301+.039*sin(a),.266+.039*cos(a),.414],.0056);
  }
  const pom=panel(g,milk,44,28,(u,v)=>{
    const a=u*tau,h=PI*(v-.5),c=cos(h);
    const radius=.118+.009*cos(9*a+4*h)*c+.005*sin(17*a-19*h)*c;
    return [radius*c*sin(a),.236+radius*sin(h),-.38+radius*c*cos(a)];
  },1.27,.82,true);
  tint(pom,(x,y,z)=>[.933,.889,.846]);
  markTrim(g,g.children.length-1,[0,.236,-.309],[0,.236,-.403],'puff');
}

// Cut and bend a petal around its centre seam. The front and back share
// the same rolled lip. A stitched flower has a more pronounced centre fold
// than the smaller piped sugar blossoms on the macaron.
function rosette(parent,mat,n,stitched=false){
  const vein=yarn("#e7ad56");
  for(let j=0;j<n;j++){
    const a=j*tau/n+.064*sin(j*14);
    const petal=node(parent,[0,0,.0012*(j%2)],[.09*sin(5*a),.21+.104*cos(4*a),a],.956+.071*sin(j*5));
    const cut=(u,v)=>{
      const b=tau*u,c=cos(b),w=pow(sin(v*PI),.576)*(.72+.49*v),x=sin(b);
      const lip=.018*(v**5)*(.8*x*x-.21-.74*Math.exp(-14*x*x));
      return [.047*w*x,.009+.128*v-.006*x*x*v**3,
        w*(.012*c+.023*x*x+.01*sin(PI*v))+lip+.018*v**2];
    };
    tint(panel(petal,mat,18,16,cut,.23,.33,true),(x,y,z,i)=>{
      const v=Math.floor(i/19)/16,r=.743+.253*v-.078*cos(4*x/.047)*sin(v*PI);
      return [r,r**1.57,r**2.26];
    });
    if(stitched){
      for(const s of [-1,1])strand(petal,vein,t=>cut(s*.074*t,.216+.551*t),11,t=>.00261-.0021*t);
      dashes(petal,yarn("#fffde1"),9,t=>cut((t-.5)*.344,.892-.13*pow(t*2-1,2)),.00192);
    }
  }
}

function pumpkin(parent){
  const g=fit(parent,.518,[-.107,1.887,.556],[.236,-.111,.213]);
  const moss=nap("felt","#435e3b"),melon=finish("cord","#ec7825");
  const thread=yarn("#ffd68d");
  turned(g,moss,[[-.024,0],[-.012,.421],[.029,.459],[.086,.451],[.103,.367]],
    ([x,y,z],a)=>[x,y+.035*sin(a)**2*T.MathUtils.smoothstep(Math.hypot(x,z/.89),.091,.467),z]);
  stitch(g,thread,.034,.459,48,a=>.035*sin(a)**2);
  chinaMark(g,-.025,.093,thread);
  strand(g,yarn("#795234"),t=>ring(t*tau,.457,.013+.035*sin(t*tau)**2),112,.0054,true);
  const surface=turned(g,melon,[[.061,.371],[.061,.432],[.101,.495],[.211,.548],[.329,.537],[.419,.468],[.485,.354],[.509,.221],[.481,.117],[.442,0]],
    ([x,y,z],a,t)=>{
      const crease=pow(.5-.5*cos(9*a+.35*t),3.6);
      const q=1-.117*crease;
      return [x*q,y-.044*crease*sin(t*PI*.85)+.026*(1-t)*sin(a)**2,z*q];
    },198,3,1.184);
  const sections=g.children.at(-1);
  tint(sections,(x,y,z,i)=>{
    const theta=tau*((i%199)/198-.5),v=Math.floor(i/199)/36;
    const seam=pow(.5-.5*cos(9*theta+.35*v),3.6);
    const foot=.279*(1-T.MathUtils.smoothstep(v,.065,.412));
    const nap=.049*cos(18*theta+.51*v)+.032*sin(5*theta+17*v);
    return [.949-.443*seam-foot+nap,.929-.626*seam-foot*1.226+nap,.895-.616*seam-foot*1.035+nap];
  });
  for(let i=0;i<9;i++){
    const u=i/9;
    const seam=t=>surface(u-.35*t/(tau*9),t);
    const points=Array.from({length:13},(_,j)=>seam(.08+.816*j/12));
    tube(g,yarn("#a85324"),points,.0061);
    dashes(g,thread,20,j=>{
      const t=.113+j*.73,[x,y,z]=surface(u-.35*t/(tau*9)+.012,t);
      return [1.003*x,y+.003*t,1.003*z];
    },.00362);
  }
  const stem=new T.CatmullRomCurve3([[0,.448,0],[-.008,.529,0],[.038,.611,0],[.09,.632,.018]].map(p=>new T.Vector3(...p)));
  strand(g,moss,t=>stem.getPoint(t).toArray(),29,t=>.04+.027*(1-t)**3,false,14);
  ball(g,nap("braid","#b3a765"),[.09,.632,.018],[.016,.04,.04],[.02,-.19,.32]);
  const vein=yarn("#c7c678"),celery=yarn("#7b9451");
  const cap=node(g,[.09,.632,.018],[.02,-.19,.32]);
  strand(cap,celery,t=>[.012,.034*sin(t*tau),.034*cos(t*tau)],40,.00322,true);
  strand(cap,yarn("#957d45"),t=>[.016,.021*sin(t*tau),.021*cos(t*tau)],36,.0022,true);
  const normals=stem.computeFrenetFrames(36,false);
  for(let j=0;j<7;j++)strand(g,j%2?celery:vein,t=>{
    const a=tau*j/7-.73*t,k=Math.round(t*36),r=.04+.022*(1-t)**3;
    return stem.getPointAt(t).addScaledVector(normals.normals[k],r*sin(a)).addScaledVector(normals.binormals[k],r*cos(a)).toArray();
  },36,t=>.0048-.0029*t);
  const leaf=nap("velvet","#7f974d");
  for(let j=0;j<5;j++){
    const a=j*tau/5+.4;
    const l=node(g,[0,.496,0],[0,a,0]);
    garnish(l,[0,0,0],[0,-PI/2,-PI/2],.301+.026*sin(j*19),leaf,yarn("#d7d790"));
  }
  const vine=g.children.length;
  const shoot=t=>[.014+.308*t,.531+.073*sin(1.19*PI*t)+.033*t,.009+.171*t];
  strand(g,moss,shoot,26,t=>.017-.009*t,false,9);
  // A tight tendril with a reverse turn, shown in profile above the cap.
  const coil=t=>{
    const a=tau*1.52*t,r=.072*(1-.796*t),o=shoot(1);
    return [o[0]+r*sin(a),o[1]+.053-r*cos(a)+.019*(1-t),o[2]+.058*t];
  };
  strand(g,moss,coil,62,t=>.0088-.0061*t,false,8);
  strand(g,celery,t=>{
    const [x,y,z]=coil(t);
    return [x,y,z+.006*(1-.81*t)];
  },70,t=>.0037-.0022*t);
  garnish(g,shoot(.621),[.39,-.58,.597],.166,leaf,vein);
  markTrim(g,vine,shoot(0),coil(.46),'stem');
  const petal=silk("#ffebb1");
  const bloom=node(g,[-.205,.351,.414],[-.455,-.372,.16]);
  for(const [a,k] of [[.961,.164],[2.873,.202],[-2.297,.161]]){
    garnish(bloom,[0,0,-.012],[-.15,.026,a],k,leaf,vein);
  }
  rosette(bloom,petal,7,true);
  rosette(node(bloom,[0,0,.014],[0,0,.411],.691),silk("#ffc458"),7);
  ball(bloom,nap("braid","#98421d"),[0,0,.036],[.042,.042,.026]);
  for(const s of [-1,1]){
    strand(bloom,thread,t=>[.014*(2*t-1),s*.014*(2*t-1),.059+.0046*sin(PI*t)+s*.00164],12,.00385);
  }
  for(let i=0;i<10;i++)pearl(bloom,gilt(),[.03*sin(tau*i/10),.03*cos(tau*i/10),.053],.0056);
}

function biscuit(root,dye,foot){
  const shell=finish("sugar",dye),ruffle=finish("sponge",foot);
  let lid;
  turned(root,finish("cream","#fff0d9"),[[.081,.396],[.099,.488],[.122,.504],[.145,.501],[.163,.506],[.191,.475],[.206,.396]],
    ([x,y,z],a,t)=>{
      const q=1+.0046*cos(a*23-5*t);
      return [x*q,y+.005*sin(14*a)+.004*sin(23*a),z*q];
    },136);
  tint(root.children.at(-1),(x,y,z)=>{
    const q=.97-.13*Math.exp(-((y-.143)**2)*13471);
    return [q,q**1.18,q**1.45];
  });
  for(const s of [-1,1]){
    const profile=arr=>rows((s<0?[...arr].reverse():arr).map(([y,r])=>[.145+y*s,r]));
    lid=crown(root,shell,profile([[.059,.396],[.064,.49],[.086,.512],[.127,.478],[.154,.378],[.169,.175],[.172,0]]),
      {segments:136,rows:30,tile:.52,layout:s<0?"base":"dome",
        dye:(a,t)=>{
          const q=.712+.269*T.MathUtils.smoothstep(s<0?1-t:t,.147,.634);
          return [q**.958,q**1.23,q**1.342];
        },
        shape:([x,y,z],a,t)=>{
        const q=1+.0029*sin(19*a-.37)*sin(t*PI)+.0021*cos(36*a+2.155);
        return [x*q,y+.0016*sin(23*a)*sin(t*PI),z*q];
      }});
    crown(root,ruffle,profile([[.026,.431],[.029,.493],[.052,.514],[.072,.503],[.087,.474]]),
      {segments:202,rows:18,patternU:5.0,patternV:.164,
        dye:(a,t)=>{
          const q=.74+.162*sin(35*a+2*t)+.074*cos(19*a+5*t);
          return [q,q**1.124,q**1.047];
        },
        shape:([x,y,z],a,t)=>{
        const q=1+.014*sin(35*a+2*t)+.009*cos(19*a+5*t)+.0078*sin(a*73+t*15)+.005*cos(a*97+12*t);
        return [x*q,y+.006*sin(25*a-3*t),z*q];
      }});
    for(let i=0;i<115;i++){
      const a=i*2.399963,r=.509+.0042*sin(35*a+1);
      const crumb=put(root,new T.IcosahedronGeometry(.0039+.003*(1+sin(i*17))),i%3?ruffle:shell,ring(a,r,.145+s*(.048+.012*cos(13*i))));
      crumb.scale.y=.529+.263*cos(i*34);
      crumb.rotation.y=a;
    }
  }
  return lid;
}
function macaron(parent){
  const g=fit(parent,.496,[-.081,1.885,.56],[.249,-.11,.26]);
  const brim=nap("velvet","#357867"),gold=gilt();
  turned(g,brim,[[-.067,0],[-.041,.454],[-.025,.595],[.015,.618],[.037,.575],[.018,.428],[.014,0]],
    ([x,y,z],a)=>[x,y+.039*sin(a)**2*T.MathUtils.smoothstep(Math.hypot(x,z/.89),.331,.546),z]);
  stitch(g,yarn("#dbefc6"),.024,.61,62,a=>.039*sin(a)**2);
  chinaMark(g,-.068,.096,yarn("#eac489"));
  strand(g,finish("ribbon","#2a6654"),t=>ring(t*tau,.616,-.003+.039*sin(t*tau)**2),100,.0062,true);
  biscuit(node(g,[0,.034,0]),"#91cfb9","#64a58e");
  const upper=node(g,[-.053,.338,-.003],[-.054,.25,-.098],.78);
  const lid=biscuit(upper,"#bc99cd","#9467a3");
  const ribbonMat=finish("ribbon","#804b94");
  ribbon(g,ribbonMat,[.262,.339,.315],.61,[-.18,.429,-.19],false);
  pearl(g,gold,[.291,.35,.363],.054);
  pearl(g,nacre(),[.3,.353,.395],.036);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    pearl(g,gold,[.297+.043*cos(a),.351+.043*sin(a),.388-.014*cos(a)],.0063);
  }
  // Solve for the actual upper shell height along the piping direction.
  // This keeps the lines on the crust as they roll off the curved edge.
  function top(x,z,h=0){
    const u=.5+Math.atan2(x,z)/tau,r=Math.hypot(x,z);
    let a=1/3,b=1;
    for(let i=0;i<12;i++){
      const t=.5*(a+b),[X,,Z]=lid(u,t);
      if(Math.hypot(X,Z/.89)>r)a=t;else b=t;
    }
    const [X,Y,Z]=lid(u,.5*(a+b));
    return [X,Y+h,Z];
  }
  const cocoa=finish("cream","#fff5df"),mint=finish("sugar","#74ad62");
  for(const [r,w] of [[.141,.008],[.177,.015],[.221,.0067]]){
    const span=Math.sqrt(.504**2-r*r);
    strand(upper,cocoa,t=>{
      const l=span*(2*t-1),d=r+.009*sin(PI*3*t)+.006*cos(t*11+r);
      return top(.845*d+.535*l,.535*d-.845*l,.0034);
    },80,t=>w*pow(Math.max(0,sin(t*PI)),.246)+.00123,false,9);
  }
  // Sugar violets: folded flower paste, edible pearls and fine pistachio
  // fragments are inlaid on a diagonal, leaving a clean arc of shell.
  for(const [x,z,a,k,c] of [[-.185,.123,.593,.992,"#fff0cc"],[-.261,-.068,-.62,.735,"#e689ac"],[-.038,.212,.325,.643,"#ffbab3"]]){
    const base=node(upper,top(x,z,.0083),[-PI/2+.4*z,0,-.36*x],k);
    const blade=node(base,[0,0,0],[0,0,a]);
    garnish(blade,[0,0,-.007],[.03,-.04,1.587],.168,mint,yarn("#e6e894"));
    garnish(blade,[0,0,-.006],[-.01,.028,-2.91],.185,mint,yarn("#e6e894"));
    rosette(blade,finish("cream",c),5);
    pearl(blade,gold,[0,0,.023],.029);
    for(let i=0;i<6;i++)pearl(blade,nacre(),[.032*sin(tau*i/6),.032*cos(tau*i/6),.021],.009);
  }
  for(let i=0;i<43;i++){
    const u=.5+(.137+.078*cos(i*11)),v=.599+.135*(.5+.5*sin(7.7*i));
    const p=lid(u,v);
    if(i%4===0)pearl(upper,cocoa,p,.0079+.0029*sin(i*4));
    else{
      const chip=put(upper,new T.IcosahedronGeometry(.006+.0041*sin(i*14)),
        i%3?finish("sugar","#829a42"):gold,p,[0,3.425*i,.39*cos(i)]);
      chip.scale.set(1.94,.79,.891);
    }
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    pearl(g,i%2?gold:nacre(),ring(a,.503,.181+.005*sin(14*a)),.0119);
  }
}

export const patisserie=finished({shortcake,pudding,bunnybonnet,pumpkin,macaron});

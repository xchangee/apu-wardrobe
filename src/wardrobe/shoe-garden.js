import {finish,measure,roundUV} from './shoe-materials.js';
// Five garden pieces. Motifs on the two shoes face away from the centre.
// Work directly on the last for the embroidered lines and lift the brooches
// on separate local frames so their relief survives a profile view.
import {solid,ball as orb,tube,put,shade} from './tailor.js';
import {panel,sew} from './sewing.js';
import {seat,ring,bead,strand} from './shoe-notions.js';
import * as T from 'three';
const {PI,sin,cos,sqrt}=Math,tau=2*PI;
const cream='#fff0d6',honey='#efb843';
const gild=()=>finish('brass','#f1be6a');
const yarn=color=>finish('thread',color);
const satinLeaf=color=>finish('satin',color);
const ball=(g,m,pos,size,rot)=>roundUV(orb(g,m,pos,size,rot),...size);
const loop=(k,m,y,offset,r)=>k.cord(m,t=>k.p(tau*t,y,offset),r,86,true);
function folded(k,m,edge,bottom,top,out=.008){
  const cut=(u,v)=>{
    const a=(u-.5)*tau,b=bottom(a),t=top(a);
    return k.p(a,b+v*(t-b),out+.002*sin(PI*v));
  };
  k.patch(m,cut,100,12,.012,1.99,.28,true);
  k.cord(edge,t=>cut(t,1),.004,100,true);
  return cut;
}
function heel(k,strap,thread,w=.21,top=.29,tuck=false){
  const {p,patch,stitch,low}=k;
  const path=(u,v)=>p(PI+(2*u-1)*w*(1-.25*sin(PI*v)),
    low+.005+v*(top-low-.005)-.012*v**4*(2*u-1)**4,
    .014+.005*sin(PI*u)-(tuck?.028:.006)*v**(tuck?4:7));
  patch(strap,path,12,15,.015,.16,.34);
  for(const edge of [.12,.88])stitch(thread,t=>path(edge,.025+t*.92),10,.0017);
  if(!tuck)stitch(thread,t=>path(.14+t*.72,.95),5,.00165);
}
// Folded petals, with a silk vein down the centre. Rotate the entire stem
// in the local tangent plane, and tie it into the middle of the flower.
function petal(root,material,vein,a,r,w,h,hem){
  const group=new T.Group();
  group.rotation.z=a;root.add(group);
  const pos=(u,v)=>{
    const wave=sin(PI*v),width=w*(.04+.96*wave**.65)*(.77+.41*v);
    const curl=.17*v**4*(.2+sin(a*2.5))+.11*u*wave;
    return [u*width+.062*w*v*v*sin(a*4),r*v,
      h*(wave*(1-.51*u*u)+.41*v+curl)+.00176*cos(u*PI*2)*wave];
  };
  const piece=measure(panel(group,material,10,14,(u,v)=>pos(2*u-1,v)));
  shade(piece,(x,y,z)=>.61+.52*(y/r)**.7-.124*cos(2*PI*x/w)*(1-y/r));
  sew(piece,.0038,{steps:3,lining:.62});
  if(hem)for(const side of [-1,1]){
    strand(group,hem,t=>pos(.955*side,.056+.942*t),t=>.00089+.00049*sin(PI*t),16);
  }
  if(vein){
    strand(group,vein,t=>pos(0,.08+.78*t),t=>.00157-.00083*t,13);
    for(const side of [-1,1])for(let i=0;i<2;i++){
      strand(group,vein,t=>pos(side*.65*t,.184+.268*i+.29*t-.06*t*t),t=>.00104-.00056*t,6,false,5);
    }
  }
}
function blossom(root,n,scale=1){
  const white=finish('satin','#fff6e5'),core=finish('velvet','#e49a2e');
  const seed=finish('silk','#ffe392'),fold=yarn('#efcf91');
  root.scale.setScalar(scale);
  bead(root,solid('#78945e'),[0,0,-.014],.036,.033,.025,16);
  for(let i=0;i<n;i++){
    const a=tau*i/n;
    const petal=new T.Group();root.add(petal);
    petal.rotation.set(0,0,a);
    // The silk rolls in along two folds, with a shallow notch at the tip.
    const pos=(x,t)=>{
      const w=.0186*(.113+.887*sin(t*PI)**.43)*(.64+.54*t);
      return [w*x,.013+.059*t-.003*x*x*t**4-.0014*cos(x*PI)*t**7,
        .0068+.009*sin(PI*t)*(1-.74*x*x)+.00174*cos(PI*x*2)*sin(PI*t)-.0032*t+.0028*cos(i*PI)];
    };
    const cut=measure(panel(petal,white,8,12,(u,v)=>pos(u*2-1,v)));
    shade(cut,(x,y)=>.796+.215*T.MathUtils.smoothstep(y,.016,.064));
    sew(cut,.0052,{steps:2});
    for(const side of [-1,1])strand(petal,fold,t=>pos(side*(.18+t*.276),.213+.51*t),t=>.00108-.00058*t,9,false,5);
  }
  bead(root,core,[0,0,.014],.0306,.0306,.0175,24);
  // Spiral of small French knots in three shades of pollen.
  for(let i=0;i<26;i++){
    const a=i*2.39996,r=.0258*sqrt((i+.55)/26),z=.014+.0175*sqrt(1-(r/.0306)**2);
    const w=.00435+.00069*cos(i*1.4);
    bead(root,i%5===1?gild():i%3?seed:core,[r*cos(a),r*sin(a),z],w,w,.0042,8);
  }
}

// A leaf is placed directly on the shoe, even when its stem turns round
// the heel. The small midrib is lifted by the same amount as the fabric.
function sprig(k,a,y,advance,rise,spread,fill,vein,d=.012){
  const tip=(x,t)=>{
    const width=spread*(.035+.965*sin(PI*t)**.85);
    const len=Math.hypot(advance*.269,rise);
    const u=a+advance*t+x*width*(rise/len)/.269;
    const v=y+rise*t-x*width*advance*.269/len;
    return k.p(u,v,d+.007*sin(PI*t)*(1-.85*x*x));
  };
  const leaf=k.patch(fill,(u,v)=>tip(2*u-1,v),5,8,.0035);
  shade(leaf,(x,y,z,i)=>.84+.17*sin(i%6/5*PI));
  strand(k.g,vein,t=>tip(0,.037+.806*t),t=>.00128-.00076*t,8,false,5);
}

function strawberry(k){
  const {s,p,patch,stitch,cord,mat,soleP,mount}=k;
  const linen=finish('gingham','#e3484b','#fff4dd'),fruit=finish('suede','#df343d');
  const pistachio=satinLeaf('#779b42'),leaf=satinLeaf('#34764a'),seed=finish('silk','#ffe5a0');
  const binding=finish('nappa','#b22132'),edge=yarn(cream);
  // The checked canvas and the heart-shaped toe are separate stitched layers.
  folded(k,linen,binding,()=>.056,a=>.214+.047*cos(a)+.011*cos(2*a));
  const dome=a=>.096+.131*Math.max(0,cos(a*1.07))**2+.013*sin(4*a)**2;
  const seeds=[];
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++){
    const a=i*.248+(j===1?.124:0),y=.099+.036*j+.004*cos(5*a);
    if(y>dome(a)-.018||(j===2&&Math.abs(a)<.354))continue;
    seeds.push([a,y]);
  }
  // Depress the face of the suede itself. The cut edge of each pocket
  // rolls back up to a fine red lip just outside the embroidered seed.
  const gauge=(a,y)=>.014+.004*sin(PI*(y-.063)/(dome(a)-.063));
  const toe=(u,v)=>{
    const a=(u-.5)*3,y=.063+(dome(a)-.063)*v;
    let d=gauge(a,y);
    for(const [x,h] of seeds){
      const r=((a-x)/.043)**2+((y-h)/.015)**2;
      if(r<4)d+=.00185*Math.exp(-(((r-.99)/.577)**2))-.0054*Math.exp(-1.93*r);
    }
    return p(a,y,d);
  };
  patch(fruit,toe,114,36,.013,.98,.3);
  cord(binding,t=>toe(t,1),.005,48);
  stitch(seed,t=>toe(t,.917),26);
  for(const [a,y] of seeds){
    const node=seat(k,a,y,gauge(a,y)-.00056,-.34*a);
    bead(node,binding,[0,0,-.0015],.00683,.0117,.00321,12);
    bead(node,seed,[0,0,.0004],.00558,.00993,.00458,14);
    strand(node,edge,t=>[.0017*sin(PI*t),-.0076+.015*t,.0036+.0012*sin(PI*t)],.00082,8);
  }
  const green=mount(p(0,.219,.026),[-.69,0,-s*.09]);
  ball(green,leaf,[0,0,-.006],[.027,.020,.016]);
  strand(green,leaf,[[0,0,.003],[-.006*s,.014,.01],[-.021*s,.025,.011]],t=>.0081-.00269*t,12);
  bead(green,pistachio,[-.021*s,.025,.011],.0057,.0056,.0051,10);
  for(let i=-2;i<=2;i++)petal(green,i%2?leaf:pistachio,mat('#b8c767'),PI+i*.77,.078+(i%2)*.018,.022,.014);
  const tip=seat(k,s*.34,.221,.026,-s*.12);
  blossom(tip,7,.52);
  sprig(k,s*.418,.212,s*.153,.033,.012,leaf,seed,.0112);
  sprig(k,s*.428,.209,s*.222,.006,.012,pistachio,edge,.0104);
  // A rope braid runs around the jute sole, crossing above and below itself.
  const jute=['#dca568','#f6d393','#be7e47'].map(c=>finish('rope',c));
  for(const direction of [-1,1])for(let i=0;i<3;i++){
    cord(jute[i],t=>{
      const a=tau*t,h=direction*30*a+tau*i/3;
      return soleP(a,.5+direction*.167+.092*sin(h),.00222+.00236*cos(h));
    },.00462,280,true);
  }
  for(const y of [.151,.854])cord(jute[0],t=>soleP(t*tau,y),.0028,103,true);
  heel(k,fruit,seed,.184,.22);
  stitch(edge,t=>p(tau*t,.079,.00969),56);
}

function meadow(k){
  const {s,p,mat,mount,stitch,patch,cord}=k;
  const satin=finish('nappa','#6e9c7c'),sprigSilk=satinLeaf('#467b61'),thread=yarn('#fff0c7');
  const top=a=>.199+.026*Math.sin(a)**2-.071*Math.cos(a);
  const welt=folded(k,finish('suede','#88ae82'),satin,()=>.048,top);
  stitch(thread,t=>welt(t,.895),63,.0021);
  // Strap has two padded edges and a brass rivet on the outside.
  const strap=(u,v)=>{
    const a=(u-.5)*2.93;
    return p(a,.17+.055*v-.043*(a/1.47)**2,.016+.005*sin(PI*v));
  };
  patch(satin,strap,48,6,.014,.92,.08);
  for(const v of [.13,.87])stitch(thread,t=>strap(t,v),32,.0018);
  const rivet=seat(k,1.21*s,.167,.022);
  bead(rivet,satin,[0,0,.002],.025,.025,.007,20);
  ring(rivet,gild(),[0,0,.005],.022,.0036,26);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    bead(rivet,thread,[.011*sin(a),.011*cos(a),.0088],.0044,.0069,.0029,10,[0,0,-a]);
  }
  bead(rivet,gild(),[0,0,.01],.0077,.0077,.0049,14);
  for(const b of [-1,1]){
    const leaf=mount(p(b*.24,.17,.023),[-.42,b*.23,0]);
    ball(leaf,sprigSilk,[0,0,-.006],[.013,.014,.013]);
    petal(leaf,sprigSilk,mat('#a6c17f'),-b*1.1,.083,.02,.01);
    petal(leaf,sprigSilk,null,-b*1.93,.053,.018,.011);
  }
  blossom(mount(p(.036*s,.178,.030),[-.47,0,.09*s]),10);
  // A smaller daisy at the heel and embroidered tendrils along the quarters.
  heel(k,satin,thread,.19);
  blossom(mount(p(PI,.152,.023),[0,PI,0]),8,.48);
  for(const b of [-1,1]){
    const angle=t=>b*(.889+t*2.149),height=t=>.109+.023*sin(tau*1.29*t);
    const stem=t=>p(angle(t),height(t),.0104-.004*t**13);
    const moss=finish('silk','#3e795f'),lime=satinLeaf('#90b566');
    strand(k.g,moss,stem,t=>.00157+.00128*sin(PI*t),46);
    // Offset pairs of silk leaves alternate with tiny ivory buds.
    for(let i=0;i<7;i++){
      const t=.063+i*.1365,a=angle(t),y=height(t);
      const sign=i%2?-1:1;
      sprig(k,a,y,-b*.137,sign*.028,.0097,i%2?sprigSilk:lime,thread,.0115);
      if(i%2===0){
        const bud=seat(k,a-b*.044,y-.011*sign,.01066,-.69*b*sign);
        bead(bud,thread,[0,0,.0017],.0058,.0094,.00478,12);
        bead(bud,gild(),[0,.008*sign,.002],.00373,.0037,.0031,9);
      }
    }
  }
}

function iris(k){
  const {p,s,low,mount,cord,patch,stitch}=k;
  const lilac=finish('velvet','#9570b8'),midnight=finish('satin','#493269','#ac85c9'),pink=finish('silk','#f6b4d2');
  const pearl=finish('nacre','#ffe8d9','#f1d6ec'),gold=gild();
  const edge=a=>.177-.061*cos(a)+.012*cos(8*a);
  const outer=folded(k,lilac,midnight,()=>low,edge);
  stitch(pearl,t=>outer(t,.91),68,.002);
  const ribbon=(u,v)=>p(tau*(u-.5),.204+v*.045+.019*cos(2*tau*u),.0138+.002*sin(v*PI));
  patch(midnight,ribbon,84,5,.014,1.8,.07,true);
  for(const v of [.1,.9])cord(gold,t=>ribbon(t,v),.002,84,true);
  const brooch=mount(p(0,.182,.028),[-.56,0,-.09*s]);
  ball(brooch,midnight,[0,0,-.016],[.022,.037,.025]);
  // Each wing curls forward from its hinge. Draw the inner silk and the
  // darker velvet backing on concentric outlines, then set pearl spots.
  for(const b of [-1,1]){
    for(const upper of [false,true]){
      const root=new T.Group();brooch.add(root);
      root.rotation.set(0,-b*.1,-b*(upper?.99:2.04));
      const length=upper?.143:.101,width=upper?.046:.037;
      const coord=(x,t,depth)=>[x*width*(.04+.96*sin(t*PI)**.58)*(.42+.87*t),
        length*t,.015*sin(PI*t)+.017*t+.003*x*x+depth];
      const inner=upper?finish('satin','#ba90ed','#f0daff'):finish('satin','#f2a1c2','#ffd9e2');
      for(const [inset,fabric] of [[0,midnight],[.095,inner]]){
        const geometry=new T.SphereGeometry(1,32,18);
        const verts=geometry.attributes.position;
        for(let i=0;i<verts.count;i++){
          const t=.5+.5*verts.getY(i),h=1-2*inset;
          const x=verts.getX(i)/Math.max(.001,2*sqrt(t*(1-t)));
          verts.setXYZ(i,...coord(x*h,t*h+inset,(inset?.006:0)+verts.getZ(i)*.005));
        }
        geometry.computeVertexNormals();
        const surface=put(root,geometry,fabric);
        roundUV(surface,width,length*.51,.01);
        shade(surface,(x,y,z)=>.67+.29*y/length+.146*sin(y*PI/length));
        if(inset){
          const {position:P,color:C}=geometry.attributes;
          const rootTint=new T.Color(upper?'#f799da':'#da8ce9'),edgeTint=new T.Color(upper?'#bee4ff':'#ffdda2');
          for(let i=0;i<C.count;i++){
            const t=P.getY(i)/length,w=C.getX(i);
            const tint=rootTint.clone().lerp(edgeTint,T.MathUtils.smoothstep(t,.058,.842));
            C.setXYZ(i,w*tint.r*1.48,w*tint.g*1.23,w*tint.b*1.12);
          }
        }
      }
      // The wire and silk filaments sit on the front skin of the wing.
      const face=(x,t,d=.00025)=>coord(x,t,.006+d+.005*sqrt(Math.max(0,1-(x/.81)**2-((t-.5)/.405)**2)));
      for(const side of [-1,1]){
        strand(root,gold,t=>face(side*.783*sin(PI*t)**.113,.097+.806*t),.00124,30);
        strand(root,gold,t=>face(side*(.064+.493*t+.09*sin(t*PI)),.135+.613*t),t=>.00163-.00057*t,16);
        strand(root,pearl,t=>face(side*(.381+.357*t),.414+.145*t-.036*sin(PI*t)),t=>.00134-.00044*t,12);
        strand(root,pink,t=>face(side*(.596*t),.491+.089*t-.043*sin(t*PI)),.00112,10);
        const x=side*.409;
        bead(root,gold,face(x,.72,.00159),.0077,.00886,.00287,14);
        bead(root,pearl,face(x,.72,.00427),.0059,.00675,.00484,14);
        for(let j=0;j<3;j++){
          const dot=coord(.876*side,.485+.118*j,.00328);
          bead(root,pearl,dot,.00242,.00242,.00224,8);
        }
      }
      strand(root,gold,t=>face(0,.111+.727*t),t=>.00178-.00077*t,19);
      const gem=face(0,.82,.0021);
      bead(root,pearl,gem,.00368,.0062,.0033,12);
    }
    strand(brooch,gold,[[0,.017,.006],[.011*b,.054,.008],[.024*b,.073,.007],[.033*b,.071,.004]],.00195,16);
    ball(brooch,pearl,[.033*b,.071,.004],[.006,.006,.006]);
    const x=t=>b*(.805+t*2.238),y=t=>.101+.024*sin(tau*1.55*t);
    const line=t=>p(x(t),y(t),.0107-.004*t**15);
    strand(k.g,pink,line,t=>.0019+.00101*sin(PI*t),56);
    for(let i=0;i<4;i++){
      const t=i/4;
      const dot=seat(k,x(t),y(t),.0112);
      ring(dot,gold,[0,0,.001],.0064,.00131,14);
      bead(dot,pearl,[0,0,.001],.0061,.0061,.0061,12);
      for(const q of [1,-1]){
        sprig(k,x(t),y(t),b*.102,.022*q,.0063,q>0?midnight:pink,gold,.0114);
      }
    }
  }
  for(let i=0;i<4;i++){
    const y=-.029+.0207*i;
    ring(brooch,gold,[0,y,.014],.0113,.00189,20);
    bead(brooch,i===3?gold:pearl,[0,y,.015],.011,.011,.012,16);
  }
  heel(k,midnight,pink,.21,.236,true);
}

function lotus(k){
  const {s,p,mat,cord,stitch,patch,low,mount}=k;
  const water=finish('brocade','#197980','#81bdbc'),silk=finish('satin','#9adfce'),gold=gild(),twine=finish('silk','#f4cf85');
  const cut=folded(k,water,gold,()=>low,a=>.199+.032*(1-cos(2*a))+.016*cos(3*a));
  stitch(twine,t=>cut(t,.931),60,.0018);
  // Three overlapping silk waves continue around the heel.
  for(let i=0;i<3;i++){
    const wave=(u,v)=>{
      const a=tau*(u-.5),y=.077+.026*i+.015*sin(a*5+.85*i)+.007*cos(a*8);
      return p(a,y+.018*v,.011+.002*i);
    };
    patch([finish('satin','#164d61'),finish('satin','#159396'),silk][i],wave,144,4,.006,2,.03,true);
    cord(i===2?gold:silk,t=>wave(t,.97),.0024,144,true);
  }
  const lily=mount(p(0,.162,.03),[-.45,0,0]);
  ball(lily,water,[0,.008,-.018],[.045,.026,.026]);
  for(let layer=0;layer<2;layer++){
    const tone=finish('satin',layer?'#ffc2b8':'#ed7490',layer?'#fff8e6':'#ffd6d4');
    const stack=new T.Group();lily.add(stack);stack.position.z=layer*.008;
    const r=layer?.079:.117;
    const n=layer?6:5;
    for(let i=0;i<n;i++){
      const a=(i-(n-1)/2)*(layer?.59:.702);
      petal(stack,tone,layer?mat('#e68078'):twine,a,r*(1-.075*a*a),layer?.022:.027,
        .024+layer*.012,layer?finish('silk','#ffecd2'):gild());
    }
  }
  // Stand the filaments in front of the small inner cup. The stamens
  // follow the fan and the turned tips cover the ends of the silk veins.
  for(let i=-4;i<=4;i++){
    const a=.372*i,r=.032+.007*(i%2===0);
    const filament=t=>[r*sin(a)*t,-.008+r*cos(a)*t,.034+.024*sin(1.3*t)];
    strand(lily,twine,filament,t=>.00198-.00075*t,11);
    bead(lily,gold,filament(1),.00386,.0063,.00383,12,[0,0,-a]);
  }
  bead(lily,gold,[0,-.008,.038],.024,.016,.012,20);
  const drop=finish('nacre','#f4de97');
  bead(lily,drop,[0,-.007,.045],.017,.0115,.009,18);
  // A continuous couched thread rolls into foam above the existing waves.
  // End each spiral in a fresh-water pearl rather than leaving a cut end.
  for(const [x,y,r] of [[.818,.174,.0178],[1.518,.196,.0236],[2.21,.171,.0127]]){
    const spray=t=>{
      const a=PI*(1.45-2.15*t),h=1-.818*t;
      return p(s*(x+4.8*r*h*cos(a)),y+r*h*sin(a),.0115);
    };
    strand(k.g,twine,spray,t=>.00216-.00099*t,24);
    bead(k.g,drop,spray(1),.0043,.00427,.0041,11);
    for(let j=1;j<=2;j++){
      const bud=seat(k,s*(x+.147+.067*j),y+.016*(j-1),.0117,-s*.574);
      bead(bud,j===1?silk:gold,[0,0,0],.00471,.0108/j,.00415,12);
    }
    const curl=t=>{
      const a=s*(x+4.8*r*cos(PI*1.45)+.246*t);
      const crest=.146+.015*sin(a*5+1.7)+.007*cos(a*8);
      const h=y+r*sin(PI*1.45)-.019*t-.0043*sin(PI*t);
      return p(a,h+(crest-h)*t*t,.0115+.0033*t);
    };
    strand(k.g,twine,curl,t=>.00218-.00096*t,19);
  }
  heel(k,finish('nappa','#11565f'),twine);
  const clasp=mount(p(PI,.165,.022),[0,PI,.785]);
  put(clasp,new T.TorusGeometry(.022,.004,6,24),gold);
  ball(clasp,silk,[0,0,0],[.012,.012,.01]);
}

function apiary(k){
  const {p,s,low,patch,cord,stitch,mount}=k;
  const caramel=finish('grain','#8b4e2b'),cacao=finish('calf','#56322b'),wax=finish('enamel','#ffba32');
  const line=yarn('#ffdfa1'),gold=gild(),creamKnit=finish('ribbed','#fff0cb');
  const toe=(u,v)=>{
    const a=2.72*(u-.5);
    return p(a,low+.005+(.053+.025*cos(2*a))*v,.009);
  };
  patch(caramel,toe,54,8,.011,.84,.155);
  cord(cacao,t=>toe(t,1),.004,52);
  stitch(line,t=>toe(t,.81),28,.002);
  for(const [y,w,m] of [[.197,.044,cacao],[.248,.063,creamKnit]]){
    const band=(u,v)=>{
      const a=tau*(u-.5);
      return p(a,y+w*v-.018*cos(a),.009+.01*sin(v*PI));
    };
    patch(m,band,88,9,.017,1.15,.094,true);
    cord(y>.2?caramel:gold,t=>band(t,0),.004,88,true);
    if(y<.2)stitch(line,t=>band(t,.801),70,.00161);
    else cord(yarn('#fbdca1'),t=>band(t,.962),.00313,110,true);
  }
  // Embossed honeycomb runs down the outer quarter, a small enamel bee
  // fastens the front band. The dark eyes have tiny off-centre catchlights.
  for(let i=0;i<6;i++){
    const a=s*(1.198+i*.146),y=.125+.024*(i%2);
    const point=(u,r,d)=>p(a+.096*r*cos(tau*u),y+.0277*r*sin(tau*u),d);
    const tiles=panel(k.g,finish('nubuck',i%2?'#f8bb52':'#df8e27'),6,3,
      (u,v)=>point(u,.95*(1-v),.0028-.0015*v),1,1,true);
    measure(tiles,true);
    cord(gold,t=>point(t,1,.004),.00276,6,true);
    if(i===1||i===4){
      const cell=seat(k,a,y,.0032,.22*s);
      bead(cell,finish('cloisonne','#e58c19'),[0,0,.002],.015,.014,.0065,18);
      bead(cell,finish('silk','#ffefa9'),[-.0045,.005,.0075],.004,.00226,.0016,10,[0,0,.73]);
    }
  }
  const bee=mount(p(0,.182,.020),[-.5,0,-s*.19]);
  ball(bee,cacao,[0,0,-.009],[.037,.033,.018]);
  const ivory=finish('nacre','#fff4db','#fff6e2');
  for(const b of [-1,1]){
    const wing=new T.Group();
    wing.position.set(b*.061,.02,0);wing.rotation.z=-b*.86;bee.add(wing);
    ball(wing,gold,[0,0,0],[.028,.056,.011]);
    ball(wing,ivory,[0,0,.004],[.024,.052,.011]);
    const fillet=(x,y)=>[x*b,y,.004+.011*sqrt(Math.max(0,1-(x/.024)**2-(y/.052)**2))];
    strand(wing,gold,t=>fillet(.011*t*t-.0036,-.036+.074*t),.00162,18);
    for(const sign of [-1,1]){
      strand(wing,gold,t=>fillet(-.003+.016*sign*t,-.016+.027*t),t=>.00112-.00048*t,9);
      strand(wing,gold,t=>fillet(.001+.012*sign*t,.008+.021*t),t=>.00108-.00047*t,9);
    }
    strand(wing,gold,t=>[.0229*sin(tau*t),.05*cos(tau*t),.008],.0012,32,true);
    tube(bee,cacao,[[.013*b,.04,.016],[.021*b,.067,.015],[.033*b,.074,.011]],.003);
    ball(bee,gold,[.033*b,.074,.011],[.008,.008,.008]);
  }
  ball(bee,wax,[0,-.014,.013],[.049,.057,.04]);
  for(const y of [-.038,-.012]){
    const band=[];
    for(let i=0;i<=12;i++){
      const a=PI*(i/12-.5),f=sqrt(1-((y+.014)/.057)**2);
      band.push([.0495*sin(a)*f,y-.006*cos(a),.013+.04*cos(a)*f]);
    }
    tube(bee,cacao,band,.006);
  }
  bead(bee,finish('cloisonne','#874427'),[0,.032,.021],.044,.037,.035,26);
  const eye=finish('enamel','#291a1a'),cheek=finish('enamel','#ff8965');
  for(const b of [-1,1]){
    bead(bee,eye,[b*.016,.035,.053],.0064,.0078,.0049,16);
    bead(bee,ivory,[b*.016-.0017,.038,.0571],.00225,.00244,.00132,9);
    bead(bee,cheek,[b*.025,.025,.048],.0061,.00366,.0023,12,[0,b*.45,0]);
  }
  strand(bee,ivory,t=>[.013*(t-.5),.0275-.00315*sin(PI*t),.0553],.00123,9);
  for(let i=0;i<3;i++){
    const n=i-1;
    bead(bee,gold,[.011*n,.066,.031],.00547,.0066,.00365,10,[0,0,-n*.47]);
  }
  heel(k,caramel,line,.22,.225,true);
  loop(k,cacao,.078,.006,.003);
}

export const garden={
  meadow:{name:'雏菊搭扣鞋',shape:'flat',upper:()=>finish('knit','#fff4dd'),
    inside:["jersey","#dae8c7","#a4c3a1"],
    sole:'#f1c584',tread:'#ac7950',edge:'#568261',thread:cream,make:meadow},
  fraise:{name:'草莓编绳鞋',shape:'classic',upper:()=>finish('rib','#fff1da'),
    inside:["jersey","#ffe2c8","#e97970"],
    sole:'#d7a967',tread:'#956338',edge:'#bc3541',thread:false,make:strawberry},
  iris:{name:'紫藤蝶翼鞋',shape:'flat',upper:()=>finish('jersey','#ecdefa'),
    inside:["jersey","#d8bfe9","#b09bdf"],
    sole:'#66528d',tread:'#3d3455',edge:'#d7ad7e',thread:'#edc0e9',make:iris},
  lotus:{name:'碧波绣莲鞋',shape:'classic',upper:()=>finish('satin','#174c55'),
    inside:["lining","#4d9494","#287575","#ffda87"],
    sole:'#ffdc9b',tread:'#573c30',edge:'#2f6961',thread:'#d19147',make:lotus},
  apiary:{name:'蜂蜜小短靴',shape:'boot',upper:()=>finish('nubuck','#efaf39'),
    inside:["terry","#f7deb6","#f7ddaa","#9e552b"],
    sole:'#f6b744',tread:'#61361f',edge:'#65351d',thread:cream,make:apiary}
};

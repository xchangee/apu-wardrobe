import * as T from "three";
import {makeCharm} from "./charms/index.js";
import {charmIds} from "./charms/catalog.mjs";
import {ball,loft,put,box,tube,cloth,solid,shade} from "./tailor.js";
import {panel,sew} from "./sewing.js";
const tau=2*Math.PI, {sin,cos}=Math;
const both=[-1,1];
const points=(count,fn)=>Array.from({length:count},(_,i)=>fn(i/count));
function group(root,p,rot=[0,0,0]){
  const a=new T.Group(); root.add(a);a.position.set(...p);a.rotation.set(...rot);
  return a;
}
function seam(g,m,fn,n,r=.0029){
  for(let i=0;i<n;i++)tube(g,m,[fn((i+.1)/n),fn((i+.74)/n)],r);
}
function scarf(g,dressed){
  const wool=cloth("#bc202d","chunky"),deep=cloth("#a51425","strand"),light=cloth("#d73438","strand");
  const w=dressed?.69:.628,d=dressed?.558:.464;
  const band=loft(g,wool,[
    [.766,w-.119,d-.078],[.773,w-.051,d-.012],[.802,w-.01,d+.012],[.842,w,d+.015],
    [.872,w-.01,d+.006],[.895,w-.031,d-.003],[.914,w-.018,d+.013],
    [.942,w-.015,d+.025],[.972,w-.04,d+.006],[.999,w-.091,d-.019],
    [1.009,w-.145,d-.093],[.97,w-.198,d-.14],[.812,w-.164,d-.14],[.766,w-.119,d-.078]
  ],.86);
  const {position:p,uv}=band.geometry.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    p.setY(i,p.getY(i)+x*.048+.016*sin(6*x+z)+.04*(1-Math.abs(z)/d));
    uv.setXY(i,uv.getY(i)*1.53,uv.getX(i)*6);
  }
  band.geometry.computeVertexNormals();
  shade(band,(x,y,z)=>.97-.24*Math.exp(-(((y-.893-.037*x)/.024)**2))-.29*Math.exp(-((x+.2)**2/.025))*Math.max(0,z/d));
  // Two substantial knitted ends cross over the front. Curve the outside ends
  // into the windings, with the tassels secured to the underside of the welt.
  for(const s of both){
    const cut=(u,v)=>{
      const x=(u-.5)*(.152+.027*(1-v)),t=1-v;
      const px=-.172+s*(.132-.235*v-.149*v*v)+x;
      const py=.514+.429*v+s*.011+s*x*.37-.016*Math.sin(Math.PI*v);
      const pz=d+.072-.41*px*px+(s<0?.079:.001)*sin(Math.PI*v)-.175*v**7-.046*t*t+
        .016*cos(Math.PI*x/.167)+.003*cos(6.4*Math.PI*u);
      return [px,py,pz];
    };
    const start=g.children.length;
    const face=panel(g,wool,18,36,cut,.52,1.19);
    shade(face,(x,y,z,i)=>.92-.29*Math.cos(Math.PI*(i%19)/18)**6+.06*sin(Math.PI*Math.floor(i/19)/36));
    sew(face,.069,{lining:.62,roll:.61});
    for(let k=0;k<7;k++){
      const [x,y,z]=cut((k+.5)/7,0);
      const fall=.094+.012*cos(k*3.1)+.01*sin(k*2.221+s);
      for(const strand of both){
        const tail=Array.from({length:12},(_,j)=>{
          const v=j/11,angle=2.46*tau*v+.43*k;
          return [x+(.0075*(k-3)+s*.031)*v+strand*.0053*sin(angle),y+.009-fall*v,z-.029+.016*v*v+strand*.0053*cos(angle)];
        });
        tube(g,strand===1?light:deep,tail,.0072);
        ball(g,strand===1?light:deep,tail.at(-1),[.0071,.0071,.0071]);
      }
    }
    // Keep each twisted fringe on the same end as its fabric panel.
    for(let i=start;i<g.children.length;i++)g.children[i].userData.scarfEnd=s;
  }
}
export function accessories(id,dressed){
  if(charmIds.has(id))return makeCharm(id,dressed);
  const root=new T.Group();
  root.position.x=.00792;
  const make={scarf,bowtie,satchel,cape,pack};make[id](root,dressed);
  return root;
}

function ribbon(root,pos,scale,mat,knot){
  const g=group(root,pos,[.03,0,-.055]);g.scale.setScalar(scale);
  for(const s of both){
    const wing=group(g,[0,0,0],[.05,s*.21,-s*1.67]);
    const loop=loft(wing,mat,[[.013,0,0],[.024,.065,.032],[.082,.084,.055],[.17,.117,.069],
      [.224,.129,.072],[.25,.122,.065],[.264,.093,.042],[.266,0,0]],.8);
    const {position:p,uv}=loop.geometry.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),v=p.getY(i);
      p.setZ(i,p.getZ(i)+.012*cos(x*68)*Math.max(0,1-v/.22));
      uv.setXY(i,uv.getX(i)*1.6,uv.getY(i)*.8);
    }
    loop.geometry.computeVertexNormals();
  }
  box(g,knot,[0,0,.014],[.114,.151,.142],.05);
}
function bowtie(g,dressed){
  const cotton=cloth("#6b8fb1","dots","#fff0d9"),knot=cloth("#7d9db9");
  const z=dressed?.528:.442;
  // A narrow curved neckband slips under the lapels of a coat.
  const band=panel(g,knot,88,6,(u,v)=>{
    const a=tau*(u-.5),front=Math.max(0,cos(a));
    return [.485*sin(a),.8+.057*v+.119*(1-front**7),(.412+.033*front**9)*cos(a)];
  },3.66,.079,true);
  sew(band,.022,{radial:true});
  ball(g,knot,[0,.832,(z+.396)/2],[.081,.055,.106]);
  ribbon(g,[0,.802,z+.023],1,cotton,knot);
}

function cape(g,dressed){
  const rose=cloth("#e8999e","felt"),ivory=cloth("#ffeac9","lace"),rosebud=cloth("#d46e7a","lace");
  const hem=dressed?.563:.474;
  const layer=(a,t)=>{
    const x=sin(a),z=cos(a),pleat=.012*cos(a*14)*t;
    // Start the lining inside the neckline and curve up over both sleeve
    // caps. Fade the extra room out before the embroidered lower edge.
    const neck=dressed?1-t:0;
    const rise=dressed?.5+.5*cos(Math.PI*Math.min(t/.68,1)):0;
    const lift=(.055+.071*x*x-.012*z)*rise;
    const w=.56+(dressed?.274:.25)*(1-(1-t)**3)+pleat-.183*neck**4;
    const depth=.403+(hem-.382)*(1-(1-t)**4)+pleat-.054*neck**5;
    const curve=.018*cos(20*a)*t**4+.046*z**6*t;
    return [w*x,.986+.048*sin(t*3)-.304*t+curve+lift,z*depth+.053*t*x*x];
  };
  // The cape opens below the bow. Leave both front edges free and turn
  // the fleece under the cotton lace all along the scalloped hem.
  const cut=(u,v)=>{
    const gap=.018+.109*(1-v)**1.42;
    return layer(gap+(tau-2*gap)*u,1-v);
  };
  const shell=panel(g,rose,180,24,cut,5,.46);
  shade(shell,(x,y,z,i)=>.94+.09*cos(14*tau*((i%181)/180))-.32*T.MathUtils.smoothstep(y,.857,.964));
  sew(shell,.042,{lining:.62,roll:.69});
  const edge=points(241,u=>cut(u*241/240,0));
  for(const s of [0,1]){
    const margin=points(24,t=>cut(s,.651*(t+1/24)));
    if(s)edge.push(...margin);else edge.unshift(...margin.reverse());
  }
  tube(g,ivory,edge,.015);
  const laceLine=new T.CatmullRomCurve3(edge.map(p=>new T.Vector3(...p)));
  for(const side of both){
    const scallops=points(850,t=>{
      const v=laceLine.getPointAt(t),a=t*136*tau;
      const n=new T.Vector3(v.x,0,v.z).normalize();
      const tangent=laceLine.getTangentAt(t);
      return v.addScaledVector(n,.013+.004*side*sin(a)).addScaledVector(tangent.cross(n).normalize(),.008*side*cos(a)).toArray();
    });
    tube(g,ivory,scallops,.0062);
  }
  seam(g,ivory,t=>cut(t,.142),114,.0036);
  for(const s of both){
    // Raised satin embroidery, a flower and two sprigs on each side.
    const place=(x,y,h=.009)=>{
      const p=layer(s*(.472+x),y);
      p[0]+=s*h*.25;p[2]+=h;return p;
    };
    const flower=group(g,place(0,.61),[-.36,s*.38,0]);
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      ball(flower,ivory,[.026*cos(a),.026*sin(a),0],[.026,.014,.009],[0,0,a]);
    }
    ball(flower,solid("#dfa23d"),[0,0,.007],[.015,.015,.011]);
    for(const side of both){
      const branch=t=>place(side*(.028+.071*t),.619-.213*t+.073*sin(t*Math.PI),.009);
      tube(g,ivory,points(14,branch),.004);
      for(let j=0;j<3;j++){
        const t=.58+j*.204;
        ball(g,ivory,branch(t),[.024,.011,.008],[-.35,s*.31,s*side*(j%2?1.42:.238)]);
      }
    }
    const tail=group(g,[s*.059,.79,hem+.041],[.18,0,s*.41]);
    box(tail,rosebud,[0,0,0],[.058,.193,.023],.011);
  }
  ribbon(g,[0,.866,hem+.055],.623,cloth("#f4a3aa","lace"),rosebud);
}

function clasp(g,side,r,metal){
  const stud=group(g,[0,0,side*.008]);
  ball(stud,metal,[0,0,0],[r,r,r*.44]);
  ball(stud,solid("#ffe2a6",.32,.29),[0,.003,r*side*.26],[r*.71,r*.71,r*.31]);
}
function strap(g,mat,pts,r){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const length=path.getLength(),rows=Math.ceil(length/.017);
  const frames=new Map();
  const section=t=>{
    if(!frames.has(t)){
      const pos=path.getPointAt(t),tangent=path.getTangentAt(t);
      const up=1.85*T.MathUtils.smoothstep(pos.y,.872,.978);
      const side=new T.Vector3(pos.x*.81,up,pos.z).cross(tangent).normalize();
      const normal=tangent.clone().cross(side).normalize();
      frames.set(t,{pos,side,normal});
    }
    return frames.get(t);
  };
  const line=(u,v,extra=0)=>{
    const {pos,normal,side}=section(u);
    return pos.clone().addScaledVector(side,(v-.5)*r*1.91)
      .addScaledVector(normal,r*(.39+.165*sin(Math.PI*v))+extra).toArray();
  };
  const face=panel(g,mat,rows,6,line,length/.74,r*2/.74);
  shade(face,(x,y,z,i)=>.94+.084*sin(Math.PI*Math.floor(i/(rows+1))/6));
  sew(face,r*1.09,{lining:.58,roll:.59});
  const thread=solid("#ffe6b8");
  for(const v of [.063,.937])seam(g,thread,t=>line(t,v,.001),Math.round(length/.04),.0021);
}
// A soft envelope flap, curving round the sides and over the top of a bag.
// Its return edge has a separate line of running stitches and a little loft.
function bagFlap(g,m,thread,w,h,z,y,depth){
  const edge=(u,v,lift=0)=>{
    const q=u*2-1,p=Math.abs(q),corner=p**3;
    return [q*w*(.982-.032*p**6*(1-v)**4),y+h*(v+.498*corner*(1-v))+.009*q*q,
      z+.017*sin(Math.PI*v)*(1-q*q)-.044*p**5-.041*v**6+lift];
  };
  const face=panel(g,m,40,18,edge,2*w/.63,h/.63);
  shade(face,(x,y,z,i)=>.97-.15*Math.cos(Math.PI*(i%41)/40)**8-.15*Math.sin(Math.PI*Math.floor(i/41)/18)**12);
  sew(face,depth,{roll:.75,lining:.49});
  seam(g,thread,t=>edge(.038+.924*t,.092,.0018),Math.round(2*w/.033),.0039);
  for(const s of both)seam(g,thread,t=>edge(.5+.463*s,.181+.582*t,.001),4,.0036);
}
function satchel(g,dressed){
  const orange=cloth("#d86725","petal"),rust=cloth("#a8461b"),apricot=cloth("#e87832","petal");
  const thread=solid("#ffdcab"),brass=solid("#dea544",.42,.31);
  const skirt=dressed==="skirt",bib=dressed==="bib";
  const z=skirt?.495:bib?.484:dressed?.542:.42;
  const shoulder=skirt||bib?.408:dressed?.479:.375;
  const anchor=[-.399,.983,-.088];
  strap(g,orange,[anchor,[-.36,.946,.263],[-.291,.915,shoulder-.041],
    [-.217,.866,shoulder+.021],[-.123,.816,z-.014],[-.034,.77,z-.008],
    [.104,.7,z-.004],[.214,.63,skirt?.504:z-.017],[.28,.579,skirt?.517:z-.023]],.03);
  const back=dressed?.46:.395;
  const side=skirt?[[.379,.572,-.409],[.547,.542,-.269],[.628,.518,-.07],[.63,.51,.068],[.59,.545,.219],[.49,.601,.354]]:
    [[.382,.587,-back+.103],[.512,.53,-.202],[dressed?.569:.53,.509,.031],[.522,.534,.23],[.471,.579,z-.135]];
  strap(g,orange,[anchor,[-.354,.94,-.268],[-.173,.834,-back+.013],[.133,.695,-back+.01],...side],.03);
  const bag=group(g,[skirt?.406:.37,.461,skirt?.478:bib?.416:z-.085],[0,.43,-.09]);
  box(bag,rust,[0,0,0],[.404,.339,.192],.087);
  box(bag,orange,[0,0,.025],[.411,.341,.17],.085);
  const contour=t=>[.178*Math.sign(sin(t*tau))*Math.abs(sin(t*tau))**.51,
    .141*Math.sign(cos(t*tau))*Math.abs(cos(t*tau))**.54,.1045+.0085*Math.abs(sin(2*t*tau))];
  seam(bag,thread,contour,36,.0036);
  bagFlap(bag,apricot,thread,.21,.217,.151,-.045,.046);
  for(const s of both){
    put(bag,new T.TorusGeometry(.032,.007,8,26),brass,[s*.179,.149,.023]);
  }
  clasp(group(bag,[0,-.002,.161]),1,.036,brass);
  const leaf=group(bag,[.091,.12,.162],[.1,.12,.78]);
  ball(leaf,cloth("#7e973e"),[0,0,0],[.049,.09,.021]);
  const mint=cloth("#b3b65c","lace");
  tube(leaf,mint,[[0,-.088,.006],[0,0,.021],[0,.068,.012]],.003);
  for(const s of both)for(let i=-1;i<2;i++)tube(leaf,mint,
    [[0,.036*i,.02],[s*.017,.036*i+.008,.019],[s*.035,.036*i+.023,.011]],.0016);
}

function pack(g,dressed){
  const honey=cloth("#e6a137","petal"),caramel=cloth("#c68129"),sun=cloth("#f4b444","petal");
  const thread=solid("#ffeecc"),gold=solid("#ce862b",.42,.24);
  const skirt=dressed==="skirt",z=skirt?.545:dressed?.48:.416;
  const bag=group(g,[0,.598,-z-.083],[0,Math.PI,0]);
  box(bag,caramel,[0,0,0],[.675,.629,.259],.112);
  box(bag,honey,[0,0,.04],[.673,.632,.267],.128);
  tube(bag,caramel,[[-.092,.283,0],[-.083,.374,0],[0,.413,0],[.083,.374,0],[.092,.283,0]],.024);
  bagFlap(bag,sun,thread,.278,.225,.21,.087,.049);
  box(bag,caramel,[0,-.11,.145],[.486,.285,.178],.085);
  box(bag,honey,[0,-.1,.165],[.476,.281,.191],.089);
  bagFlap(bag,sun,thread,.241,.146,.282,-.12,.035);
  ball(bag,solid("#ffe8b8",.45),[0,-.095,.287],[.034,.034,.019]);
  seam(bag,thread,t=>[.358*(t-.5),-.207+.035*(t*2-1)**6,.254-.014*(t*2-1)**6],14,.0032);
  for(const s of both){
    box(bag,honey,[s*.307,-.093,-.011],[.14,.218,.21],.067);
    tube(bag,caramel,[[s*.307,-.031,.069],[s*.363,-.024,.047],[s*.374,-.024,-.022],[s*.338,-.024,-.094]],.01);
    const front=skirt?.456:z;
    const around=skirt?
      [[s*.411,.66,.365],[s*.542,.602,.246],[s*.61,.553,.079],[s*.634,.526,-.075],[s*.569,.507,-.283],[s*.437,.49,-.414]]:
      [[s*.36,.675,front-.062],[s*.516,.585,.184],[s*.55,.533,-.111],[s*.465,.51,-.294],[s*.36,.489,-z+.061]];
    strap(g,honey,[[s*.259,.805,-z-.078],[s*.346,.941,-.319],[s*.362,.993,.14],
      [s*.352,.933,front-.089],[s*.328,.8,front-.053],
      ...around,[s*.274,.455,-z-.038]],.043);
    const buckle=group(g,[s*.329,.755,front-.034],[0,.16*s,.167*s]);
    box(buckle,caramel,[0,0,0],[.118,.098,.035],.015);
    box(buckle,sun,[0,0,.018],[.079,.05,.019],.008);
    ball(buckle,gold,[0,0,.035],[.016,.016,.007]);
  }
}

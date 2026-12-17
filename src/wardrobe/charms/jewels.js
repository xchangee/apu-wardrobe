import {
  finish,floss,hide,gilt,T,PI,TAU,sin,cos,sides,seq,sample,group,feature,ball,box,bead,
  cord,disc,hoop,gold,shine,brass,ivory,pearl,pad,star,loft,shade,panel,sew,
  setting
} from "./craft.js";
import {depth,chest,links,neckPath,strand,twisted,webbing,fringe,fineBand} from "./fittings.js";

import {strokes,mount} from "./needle.js";

// Bring both ends under the fleece at the nape and close the loop.
function nape(worn,x=.37,y=.96,z=-.08){
  const d=worn?.481:.41;
  const rear=worn?[[.213,.907,-d+.017],[.302,.957,-d+.062],[.343,.985,-.294]]
    :[[.211,.902,-d+.044],[.335,.944,-.298]];
  return [[-x,y,z],...rear.map(([u,v,w])=>[-u,v,w]).reverse(),[0,.881,-d],...rear,[x,y,z]];
}

export function moonWatch(g,worn){
  const night=finish("enamel","#102344"),blue=finish("dial","#286696"),metal=gold();
  const y=.55,z=depth(worn);
  links(g,nape(worn),metal,.018);
  for(const s of sides){
    const pts=neckPath(s,worn,.09,.797,.019).slice(0,3);
    pts.push(chest(.215*s,.787,worn,.015),[s*.11,.766,z+.016],[s*.018,.772,z+.011]);
    links(g,pts,metal,.018);
  }
  const a=feature(g,[0,y,z+.026],[-.075,-.034,-.06]);
  hoop(a,metal,[0,.208,-.003],.041,.009);
  hoop(a,shine(),[0,.208,.003],.041,.0028);
  for(const s of sides)hoop(a,shine(),[0,.169+s*.016,0],.029,.003,[PI/2,0,0]);
  const knob=group(a,[0,.17,0]);
  bead(knob,brass(),[0,0,0],[.034,.026,.035],undefined,20);
  for(let i=0;i<14;i++){
    const t=TAU*i/14;
    bead(knob,shine(),[.033*sin(t),0,.033*cos(t)],[.004,.016,.004]);
  }
  disc(a,brass(),[0,0,0],.176,.068,undefined,104);
  // Fine flutes run diagonally across the case edge between two polished lips.
  const flutes=seq(96,t=>sample(5,v=>{
    const q=t*TAU+.045*v,r=.1802+.0085*sin(v*PI);
    return [r*cos(q),r*sin(q),.034*(v-.5)];
  }));
  strokes(a,shine(),flutes,.00195,5);
  for(const s of sides)hoop(a,metal,[0,0,s*.016],.182,.003,undefined,100);
  hoop(a,metal,[0,0,0],.162,.026,[0,0,0],82);
  hoop(a,shine(),[0,0,.031],.159,.013,[0,0,0],82);
  setting(a,[0,0,.038],.171,92,.00345);
  hoop(a,brass(),[0,0,.04],.147,.003,[0,0,0],88);
  disc(a,night,[0,0,.033],.151,.01,undefined,96);
  hoop(a,metal,[0,0,.04],.115,.0023,[0,0,0],72);
  disc(a,blue,[0,0,.038],.113,.003,undefined,100);
  // Guilloché chapter ring, with a separate enamel ground under each star.
  hoop(a,shine(),[0,0,.041],.109,.00135,[0,0,0],88);
  for(let i=0;i<12;i++){
    const t=(i+.5)*TAU/12;
    bead(a,shine(),[.1*cos(t),.1*sin(t),.041],.0024,undefined,8);
  }
  for(const [x,y] of [[-.08,.018],[-.049,.002],[-.013,.033],[.011,-.021],[.036,-.047],[.065,-.067],[-.08,-.039],[-.027,-.086],[.06,.012]]){
    bead(a,shine(),[x,y,.041],.0018,undefined,8);
  }
  // The crescent and stars sit below the hour hand, with separate
  // enamel, raised hour markers and knurling around the entire rim.
  const moon=group(a,[-.033,.067,.043],[0,0,.44]);
  // Draw a crescent with a curved inner edge, no filled centre.
  const crescent=panel(moon,shine(),28,5,(u,v)=>{
    const k=PI*(.5-u),x=.021-.059*cos(k)+.023*v*cos(k);
    return [x,.036*sin(k),.004*sin(v*PI)*cos(k)];
  });
  sew(crescent,.004,{steps:3});
  for(const [x,y,r] of [[.023,.079,.018],[.078,.012,.017],[.065,-.04,.012],[-.048,-.057,.018],[.005,-.078,.014]]){
    star(a,shine(),[x,y,.044],r,0,4,.004,.35);
  }
  for(let i=0;i<60;i++){
    const t=TAU*i/60,big=i%5===0,c=group(a,[0,0,0],[0,0,t]);
    if(big){
      pad(group(c,[0,0,.041]),shine(),[[0,.119],[.0058,.129],[.0051,.144],[-.0051,.144],[-.0058,.129]],.0037,20,4,[0,.133]);
      bead(c,i%15===0?night:ivory(),[0,.135,.044],[.0023,.0064,.0017],undefined,10);
    }else{
      const f=i%5===1||i%5===4;
      bead(c,metal,[0,f?.137:.136,.04],[.00186,f?.005:.0067,.0026],undefined,10);
    }
  }
  // Open lancet hands. Their centres show the dial and moon underneath.
  for(const [angle,h,w,at] of [[1.14,.082,.0105,.053],[-1.047,.119,.0075,.061]]){
    const hand=group(a,[0,0,at],[0,0,angle]);
    for(const s of sides)cord(hand,s>0?shine():metal,sample(21,t=>{
      const f=sin(t*PI)**1.33;
      return [s*w*f,h*t,.0016*f];
    }),.0029,false,24,7);
    bead(hand,shine(),[0,h*.88,0],[w*.5,h*.129,.0024]);
    bead(hand,metal,[0,.013,0],[.005,.013,.002]);
  }
  const seconds=group(a,[0,0,.067],[0,0,2.58]);
  const copper=finish("enamel","#d45134");
  cord(seconds,copper,[[0,-.032,0],[0,.094,0],[0,.12,0]],.00148);
  hoop(seconds,shine(),[0,-.039,0],.0077,.00196,undefined,18);
  bead(seconds,copper,[0,.107,0],[.0027,.013,.0019],undefined,9);
  disc(a,brass(),[0,0,.052],.009,.04,undefined,22);
  bead(a,metal,[0,0,.066],[.016,.016,.009]);
  mount(a,finish("stone","#c72038"),[0,0,.076],.0105);
  hoop(a,shine(),[0,0,-.031],.141,.006);
  const back=group(a,[0,0,-.036],[0,PI,0]);
  disc(back,night,[0,0,0],.129,.005,undefined,84);
  hoop(back,metal,[0,0,.003],.122,.0036,undefined,80);
  for(let j=0;j<2;j++){
    cord(back,j?shine():metal,seq(160,t=>{
      const q=t*TAU,d=.096+.016*sin(12*q+j*PI);
      return [cos(q)*d,sin(q)*d,.004];
    }),.00168,true,164,5);
  }
  star(back,metal,[0,0,.003],.086,.02,8,.01,.5);
  mount(back,finish("stone","#c72038"),[0,0,.014],.017,1,.3);
}

export function pearlShell(g,worn){
  const salt=pearl(),petal=finish("shell","#ffae9e"),coral=finish("shell","#df7e85");
  const blush=finish("shell","#ffded0"),z=depth(worn);
  strand(g,nape(worn,.364,.961,-.04),salt,.021,true);
  for(const s of sides){
    const upper=[[s*.364,.961,-.04],[s*.38,.933,.232],chest(s*.348,.855,worn,.011),chest(.25*s,.779,worn,.014),chest(.126*s,.741,worn,.017),[s*.013,.73,z+.017]];
    strand(g,upper,salt,.02,true);
    const lower=upper.slice(0,2).concat([chest(.39*s,.831,worn,.018),chest(.271*s,.715,worn,.016),chest(s*.16,.659,worn,.022),[.039*s,.633,z+.032]]);
    strand(g,lower,salt,.025,true);
  }
  const a=feature(g,[0,.493,z+.039],[.03,0,.025]);
  hoop(a,gold(),[0,.137,-.012],.027,.006);
  // A cupped fan with a fluted rim. Ribs and pearly edge follow the
  // same curved profile as the lining from the hinge to each scallop.
  const at=(u,v,h=0)=>{
    const t=(u-.5)*2.12,f=.5-.5*cos(TAU*u*9);
    const l=(.051+v*(.216+.016*f))*(1-.13*(u*2-1)**4);
    return [l*sin(t),-.134+l*cos(t),h+.015+.049*(v-.4)**2+.012*f*v-.046*sin(t)**2*v];
  };
  const fan=panel(a,petal,144,22,at,1,1);
  shade(fan,(x,y,z,i)=>.916-.136*cos(TAU*(i%145)/16)+.43*y+.025*sin(y*460+x*121));
  sew(fan,.04,{steps:5,lining:.85});
  for(let i=0;i<10;i++){
    cord(a,i===0||i===9?gold():blush,sample(10,t=>at(i/9,t,.003)),.006);
  }
  // Fine growth lines fan out from the hinge, interrupted at the pearls.
  const rays=[],edges=[];
  for(let j=0;j<9;j++){
    for(const k of [-3,-2,-1,1,2,3])rays.push(sample(13,t=>{
      const u=(j+.5+.104*k+.006*sin(10*t+j))/9;
      return at(u,.176+t*(.69+.017*cos(j+k)),.001);
    }));
    edges.push(sample(19,t=>at((j+t)/9,.989-.05*sin(PI*t),.0035)));
  }
  strokes(a,blush,rays,j=>j%3===0?.00092:.00062);
  strokes(a,gold(),edges,.00165);
  cord(a,shine(),sample(144,t=>at(t,1,.002)),.0039,false,166);
  for(let i=0;i<9;i++){
    const v=(i+.5)/9;
    bead(a,salt,at(v,.931,.006),.0065,undefined,15);
    hoop(a,gold(),at(v,.931,.003),.0071,.00145,undefined,16);
    for(const delta of [-.016,.016])bead(a,shine(),at(v+delta,.928,.004),.0036);
    for(const t of [.65,.725,.798])bead(a,salt,at(v,t,.003),.0029);
  }
  for(const s of sides){
    bead(a,coral,[s*.051,-.104,-.012],[.052,.031,.027],[0,0,.36*s]);
    hoop(a,gold(),[s*.055,-.099,.008],.02,.004);
  }
  hoop(a,gold(),[0,-.019,.045],.071,.008);
  setting(a,[0,-.019,.046],.081,42,.0049);
  bead(a,salt,[0,-.019,.052],[.069,.069,.064],undefined,64);

  const tail=group(a,[.162,-.067,.04],[0,.22,.24]);
  hoop(tail,gold(),[-.018,.029,-.029],.036,.0055,[.5,.2,-.12]);
  star(tail,gold(),[0,0,0],.065,.06,5,.015,.46);
  mount(tail,finish("stone","#2fbfb1"),[0,0,.017],.014,1,.06,5);
  for(let i=0;i<5;i++){
    const q=TAU*i/5+.06,arm=group(tail,[0,0,0],[0,0,q]);
    for(let j=0;j<4;j++)bead(arm,j?salt:shine(),[0,.024+.0077*j,.013-.00185*j],.0041-j*.0005,undefined,9);
  }
}

export function acornCharm(g,worn){
  const amber=finish("wood","#c96a32"),walnut=finish("leather","#734327");
  const string=[floss("#63402c"),floss("#ba853e"),floss("#9a592a")];
  twisted(g,nape(worn),string,.016,.054);
  for(const s of sides)twisted(g,neckPath(s,worn,.018,.691),string,.016,.054);
  const a=feature(g,[0,.537,depth(worn)+.087],[-.05,0,-.12]);
  const green=hide("#7d9b41"),vein=gilt();
  for(const s of sides){
    const oak=group(a,[.022*s,.144,-.015],[.092,-.12*s,s*1.97],s===1?1.04:.96);
    const mat=s===1?green:hide("#db9029");
    const pts=[[0,-.009],[-.02,.049],[-.064,.096],[-.046,.113],[-.08,.155],[-.055,.172],[-.064,.211],[-.039,.217],[0,.264]];
    const shape=pts.concat(pts.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
    pad(oak,mat,shape,.017,90,9,[0,.14]);
    const hem=new T.CatmullRomCurve3(shape.map(([x,y])=>new T.Vector3(x,y,0)),true);
    cord(oak,s>0?floss("#6b7828"):floss("#bb5f1f"),seq(78,t=>hem.getPointAt(t).toArray()),.0027,true,85);
    const thread=s===1?floss("#e5cd6c"):floss("#ffda78");
    const seams=seq(35,t=>sample(4,v=>{
      const pt=hem.getPointAt(t+.017*v);
      return [pt.x*.916,.14+(pt.y-.14)*.923,.0105+.0016*sin(PI*v)];
    }));
    strokes(oak,thread,seams,.00141);
    cord(oak,vein,[[0,0,0],[0,.115,.019],[0,.214,.015],[0,.251,.01]],.004);
    for(const d of sides)for(const [x,y] of [[.054,.091],[.069,.15],[.056,.203]]){
      cord(oak,vein,[[0,y-.043,.018],[d*x*.51,y-.022,.015],[d*x,y,.008]],.0028);
    }
  }
  const nut=group(a,[.006,-.014,.021],[0,.05,.27]);
  const contour=new T.CatmullRomCurve3([[-.187,0],[-.165,.025],[-.147,.061],[-.12,.09],[-.08,.109],[-.04,.116],[.053,.117],[.078,.08],[.085,0]].map(([y,r])=>new T.Vector3(y,r,r)));
  const pod=loft(nut,amber,sample(25,t=>contour.getPoint(t).toArray()),1,56);
  shade(pod,(x,y,z)=> .93-.024*cos(Math.atan2(z,x)*13)-.24*Math.max(0,y/.08));
  bead(nut,brass(),[0,-.173,0],[.019,.022,.019]);
  ball(nut,walnut,[0,.071,0],[.119,.081,.119]);
  for(let j=0;j<5;j++){
    const t=-.145+j*.32,r=.132*cos(t),n=20-2*j;
    for(let i=0;i<n;i++){
      const angle=TAU*(i+.5*(j%2))/n;
      const scale=group(nut,[r*sin(angle),.071+.087*sin(t),r*cos(angle)],[0,angle,0]);
      const tint=[walnut,hide("#955127"),hide("#874922"),hide("#824124")][(i*3+j*7)%4];
      const cup=bead(scale,tint,[0,0,0],[.023-j*.001,.026,.012],[-t,.08,.10+.019*sin(i*2)],14);
      const p=cup.geometry.attributes.position;
      for(let k=0;k<p.count;k++){
        const x=p.getX(k),y=p.getY(k);
        p.setX(k,x*(.94+.26*y));p.setY(k,y-.19*Math.max(0,-y)**4);
        p.setZ(k,p.getZ(k)+.15*(1-y)*Math.exp(-32*x*x));
      }
      cup.geometry.computeVertexNormals();
      shade(cup,(x,y,z)=>.72-.23*y+.106*z+.04*cos(27*x));
      const ridge=group(scale,[0,0,0],[-t,.08,.10+.019*sin(i*2)]);
      cord(ridge,floss("#b0713a"),[[0,-.023,.009],[0,-.017,.013],[0,-.004,.014],[0,.005,.013]],.00105,false,5,5);
    }
  }
  hoop(nut,gold(),[0,.022,0],.124,.006,[PI/2,0,0],66);
  hoop(nut,brass(),[0,.014,0],.119,.0022,[PI/2,0,0],72);
  for(let i=0;i<19;i++){
    const piece=group(nut,[0,0,0],[0,TAU*(i+.5)/19,0]);
    const u=.008-.002*cos(i*3);
    bead(piece,shine(),[0,.021,.128],[.0029,u,.0026],[0,0,.55],8);
  }
  cord(nut,brass(),[[0,.136,0],[.004,.166,.002],[.049,.185,-.013],[.046,.191,-.045],[.023,.174,-.051],[.013,.141,-.024]],.012);
  hoop(a,shine(),[0,.167,-.019],.038,.008,[.32,0,0]);
  for(const [x,y] of [[.157,.047],[.189,.073],[.181,.011]]){
    cord(a,gold(),[[.085,.091,0],[.15,.084,.01],[x,y,.026]],.0048);
    bead(a,finish("enamel","#b63523"),[x,y,.03],.026,undefined,28);
    bead(a,brass(),[x,y+.016,.048],.0034);
  }
}

export function jadeKnot(g,worn){
  const vermilion=floss("#dc2432"),garnet=floss("#9f1728"),silk=gilt();
  const j=finish("jade","#96eac0"),pale=finish("jade","#c2f3cb");
  const z=depth(worn);
  fineBand(g,garnet,worn,.059,.81);
  for(const s of sides){
    const path=[chest(s*.325,.928,worn,-.036),chest(s*.277,.835,worn,.016),chest(.15*s,.795,worn,.025),[0,.789,z+.036]];
    twisted(g,path,[vermilion,garnet,silk],.018,.072);
    const loop=group(g,chest(s*.188,.765,worn,.042),[-.1,s*.207,-s*.14]);
    for(const d of sides){
      cord(loop,vermilion,seq(38,t=>[s*(.095*cos(TAU*t)-.056),d*.032*sin(TAU*t)+d*.0265*(1+.54*cos(TAU*t)),.003*sin(2*TAU*t)]),.009,true);
    }
    bead(loop,j,[s*.038,0,0],.032);
    hoop(loop,gold(),[s*.038,0,.005],.031,.005);
  }
  const a=feature(g,[0,.693,z+.041],[-.01,0,.012]);
  for(let k=0;k<4;k++){
    const q=group(a,[0,0,0],[0,0,k*PI/2]);
    const path=[[0,.008,0],[-.027,.074,.017],[.015,.139,0],[.062,.147,.007],[.086,.113,.011],[.052,.062,-.012],[0,.018,-.004],[-.013,-.018,.01]];
    // Pair of braided silk cords, then couch a much thinner bullion
    // filament into the channel. Use the tangent for the turning weave.
    cord(q,garnet,path,.011,false,54,8);
    const spline=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const frames=spline.computeFrenetFrames(144,false);
    for(let k=0;k<3;k++){
      const points=sample(144,(t,i)=>{
        const alpha=TAU*(12*t+k/3);
        return spline.getPointAt(t).addScaledVector(frames.normals[i],.008*cos(alpha))
          .addScaledVector(frames.binormals[i],.008*sin(alpha)).toArray();
      });
      cord(q,k===1?floss("#fa3e37"):vermilion,points,.0068,false,145,6);
    }
    cord(q,silk,sample(54,t=>{
      const v=spline.getPointAt(t),tangent=spline.getTangentAt(t);
      return [v.x+.002*tangent.y,v.y-.002*tangent.x,v.z+.0139];
    }),.00175,false,56,6);
  }
  hoop(a,shine(),[0,0,.034],.042,.007);
  setting(a,[0,0,.039],.047,21,.0044);
  bead(a,j,[0,0,.035],[.039,.039,.027],undefined,32);
  const hinge=[0,-.137,.005];
  hoop(a,gold(),hinge,.027,.006,[0,.74,0]);
  a.userData.pendantPivot=hinge;
  const pendant=group(a,[0,-.226,.012],[0,-.08,.07]);
  const ring=hoop(pendant,j,[0,0,0],.072,.029,[0,0,0],104);
  const {position,uv}=ring.geometry.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    uv.setXY(i,.5+5*x+z,.5+5*y-.52*z);
  }
  hoop(pendant,pale,[0,0,.022],.056,.002,[0,0,0],80);
  hoop(pendant,shine(),[0,0,.003],.102,.004,[0,0,0],96);
  for(const s of sides){
    const bail=group(pendant,[0,.081*s,0],[0,0,s===1?0:PI]);
    for(let i=-2;i<=2;i++){
      const c=group(bail,[.009*i,-.009-.00052*i*i,.001],[0,0,-.12*i]);
      hoop(c,gold(),[0,0,0],.0305,.0038,[0,PI/2,0]);
    }
    bead(bail,shine(),[0,-.007,.031],[.014,.014,.005]);
    mount(bail,finish("stone","#af2020"),[0,-.007,.036],.009);
    for(const d of sides){
      const scroll=sample(28,t=>{
        const q=t*TAU*.867-.55,r=.012-.009*t;
        return [d*(.032-r*cos(q)),-.014+.68*r*sin(q),.029-.002*t];
      });
      cord(bail,gold(),scroll,.00195,false,32,6);
      bead(bail,shine(),scroll.at(-1),.0024,undefined,9);
    }
  }
  for(const y of [-.085,.085])hoop(pendant,gold(),[0,y,0],.032,.005,[0,1.26,0]);
  fringe(pendant,vermilion,gold(),[0,-.124,.008],.104,.029,-.115);
  // The braided knot and clasp stay on the chest. The jade, gilt edging
  // and attached tassel share one set of torso weights at the clasp.
  a.updateMatrix();
  const height=new T.Vector3(...hinge).applyMatrix4(a.matrix).y;
  pendant.traverse(o=>{if(o.isMesh)o.userData.pinHeight=height});
}

export function starGazer(g,worn){
  const navy=finish("grip","#16364c"),saddle=hide("#a9552b"),metal=gold();
  const dark=finish("rubber","#1d2b38"),glass=finish("lens","#135979");
  const edge=finish("nickel","#648592"),film=finish("lens","#164363");
  webbing(g,saddle,ivory(),nape(worn),.05,.016);
  const lugs=g.userData.binocularLugs=[];
  for(const s of sides){
    const pts=neckPath(s,worn,.18,.634,.041);
    pts.splice(-2,1,chest(s*.227,.724,worn,.035));
    webbing(g,saddle,ivory(),pts,.05,.016);
    hoop(g,metal,pts.at(-1),.028,.006);
    const end=[s*.18,.593,depth(worn)+.14];
    lugs.push(end);
    cord(g,metal,[pts.at(-1),[s*.183,.607,depth(worn)+.08],end],.013);
  }
  const a=feature(g,[0,.531,depth(worn)+.139],[.31,-.06,-.075]);
  for(const s of sides){
    const barrel=group(a,[s*.122,0,0],[0,0,s*.087]);
    const rings=[[-.163,0,0],[-.161,.112,.112],[-.126,.115,.115],[-.117,.105,.105],[.057,.091,.091],[.101,.077,.077],[.106,0,0]];
    loft(barrel,navy,rings,1,48);
    for(const [y,r,w,m] of [[-.164,.107,.017,metal],[-.129,.109,.008,shine()],[.059,.089,.009,metal],[.118,.071,.011,metal],[.164,.077,.013,dark]]){
      hoop(barrel,m,[0,y,0],r,w,[PI/2,0,0],44);
    }
    loft(barrel,dark,[[.078,.078,.078],[.15,.076,.076],[.17,.067,.067],[.17,0,0]],1,42);
    for(const top of sides){
      const r=top===1?.067:.098;
      // A recessed convex lens and a second curved coating under a
      // stepped retaining ring. Vignetting follows the optical axis.
      const lens=bead(barrel,glass,[0,top*.17,0],[r*.958,.0155,r*.958],undefined,54);
      shade(lens,(x,y,z)=>.19+.86*y*y+.126*x*z);
      hoop(barrel,film,[0,top*.178,0],r*.81,.0024,[PI/2,0,0],62);
      hoop(barrel,edge,[0,top*.176,0],r*.957,.0032,[PI/2,0,0],64);
      hoop(barrel,brass(),[0,top*.174,0],r+.002,.0031,[PI/2,0,0],64);
      for(let k=0;k<3;k++)hoop(barrel,dark,[0,top*(.172+.0045*k),0],r+.006+k*.001,.0031,[PI/2,0,0],60);
    }
    for(let i=0;i<24;i++){
      const t=TAU*i/24;bead(barrel,brass(),[.076*cos(t),.14,.076*sin(t)],[.003,.014,.003],undefined,8);
    }
    for(const y of [-.102,.037]){
      const r=y<0?.103:.093;
      hoop(barrel,dark,[0,y,0],r,.004,[PI/2,0,0],56);
      hoop(barrel,shine(),[0,y+.007,0],r,.00185,[PI/2,0,0],56);
    }
    for(let k=0;k<42;k++){
      const a=TAU*(k+.5)/42;
      bead(barrel,brass(),[.109*cos(a),-.147,.109*sin(a)],[.004,.012,.004],undefined,8);
    }
    // An engraved orbit inset into the curved grip, calibrated with
    // three screws. Its depth follows the taper of each barrel.
    const orbit=(t,h=0)=>{
      const q=t*TAU,x=.062*cos(q),y=-.035+.032*sin(q)+s*.34*x;
      return [x,y,Math.sqrt((.096-.082*y)**2-x*x)+h];
    };
    cord(barrel,metal,seq(58,t=>orbit(t,.002)),.00165,true,64,5);
    for(const k of [.059,.274,.45,.65,.846])bead(barrel,shine(),orbit(k,.003),.0036,undefined,10);
    star(barrel,shine(),[0,-.035,.102],.043,0,4,.007,.35);
    mount(barrel,finish("stone","#35b7b5"),[0,-.035,.111],.0092);
    for(const d of sides){
      const screw=group(barrel,[.046*d,-.107,.096],[0,.425*d,-.3*s]);
      disc(screw,metal,[0,0,.001],.006,.004,undefined,16);
      cord(screw,dark,[[-.0038,0,.0031],[.0038,0,.0031]],.001);
    }
    for(let k=0;k<17;k++){
      const t=(k-8)*.137,len=k%4===0?.010:.005;
      const tooth=group(barrel,[.083*sin(t),.089,.083*cos(t)],[0,t,0]);
      bead(tooth,k===8?ivory():metal,[0,0,0],[.0015,len,.0017],undefined,8);
    }
  }
  box(a,brass(),[0,.022,.013],[.183,.096,.086],.019);
  disc(a,dark,[0,.022,.061],.046,.035);hoop(a,metal,[0,.022,.081],.04,.008);
  bead(a,shine(),[0,.022,.083],[.024,.024,.008]);
  disc(a,brass(),[0,.022,.09],.012,.004,undefined,20);
  cord(a,dark,[[-.007,.018,.0924],[.007,.026,.0924]],.0022);
  hoop(a,edge,[0,.022,.059],.047,.0036,undefined,52);
  for(let i=0;i<28;i++){
    const t=TAU*i/28;
    bead(a,i%2?metal:brass(),[.046*cos(t),.022+.046*sin(t),.067],[.0035,.0035,.0096],undefined,8);
  }
}

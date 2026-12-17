// Five miniature toys, cut around the left mitten in the GLB bind pose.
// Fine details are geometry so turning the model reveals the sides and back.
import * as T from 'three';
import {solid,put,ball,loft,tube,shade} from './tailor.js';
import {printed} from './hand-prints.js';
import {finish,plush,tint} from './hand-materials.js';
import {panel,sew} from './sewing.js';

const tau=Math.PI*2,{sin,cos,PI}=Math,zero=[0,0,0],sides=[-1,1];
const milk='#fff0ce',ink='#462238';
const brass=()=>finish('brass','#f3bf67');
const cream=()=>finish('enamel',milk);
function group(g,p,rot=zero){
  const a=new T.Group();
  a.position.set(...p);a.rotation.set(...rot);g.add(a);return a;
}
function bead(g,m,p,x,y=x,z=x,rot=zero){
  const n=x>.05?36:x>.02?22:12;
  const o=put(g,new T.SphereGeometry(1,n,n*.65|0),m,p,rot);
  o.scale.set(x,y,z);return o;
}
function loop(g,m,p,r,w,front=false){
  return put(g,new T.TorusGeometry(r,w,10,56),m,p,front?zero:[PI/2,0,0]);
}
function row(g,m,pts,r=.0022,closed=false){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed);
  const geo=new T.TubeGeometry(path,Math.max(10,pts.length*2),r,r>.004?12:7,closed);
  const uv=geo.attributes.uv,l=path.getLength();
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*l/.39,uv.getY(i)*tau*r/.39);
  return put(g,geo,m);
}
function stitches(g,m,path,n,r=.0024){
  for(let j=0;j<n;j++){
    const a=new T.Vector3(...path((j+.16)/n)),b=new T.Vector3(...path((j+.84)/n));
    const mesh=put(g,new T.CylinderGeometry(r,r,a.distanceTo(b),6,1),m,a.clone().lerp(b,.5).toArray());
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  }
}
// Puff a little appliqué around a gently scalloped five-point outline.
function star(g,m,p,r,rot=zero){
  const a=group(g,p,rot);
  panel(a,m,40,10,(u,v)=>{
    const t=-tau*u,b=(v-.5)*PI,w=r*cos(b)*(.78+.22*cos(5*t));
    return [w*sin(t),w*cos(t),r*.41*sin(b)];
  },.4,.15,true);
}
function eyes(g,x,y,z,size){
  for(const s of sides){
    bead(g,finish('glass',ink),[x*s,y,z],size,size*1.2,size*.76);
    bead(g,cream(),[x*s-size*.24,y+size*.45,z+.67*size],size*.25);
  }
}
function smile(g,c,z,width){
  row(g,solid(ink),[[-width,c,z],[0,c-width*.53,z+.001],[width,c,z]],width*.17);
}
function handle(g,m,p,r=.023){
  const end=[-.627,.541,.039];
  const stick=tube(g,m,[end,[-.692,.627,.126],[-.763,.702,.226],p],r);
  const line=stick.geometry.parameters.path;
  for(const t of [.43,.456,.811,.839]){
    const band=loop(g,brass(),line.getPointAt(t).toArray(),r,.00215);
    band.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),line.getTangentAt(t));
  }
  ball(g,m,end,[r,r,r]);
}
function bow(g,p,ribbon,knot){
  const b=group(g,p,[.08,-.13,.14]);
  for(const s of sides){
    const ear=group(b,zero,[.08,-s*.19,s*.31]);
    const roll=(u,v)=>{
      const a=tau*u,q=2*v-1,w=.012+.016*sin(a/2)**1.7;
      return [s*(.043-.035*cos(a)),q*w,.016*sin(a)+.004*q*q-.004*cos(a)];
    };
    sew(panel(ear,ribbon,32,8,roll,.52,.23,true),.0048,{out:.0023,steps:3});
    const end=(u,v)=>{
      const q=2*u-1;
      return [s*(.016*q+.037*v),-.006-v*(.066+.012*Math.abs(q)),.009*sin(6*v)-.016-.003*q];
    };
    sew(panel(b,ribbon,8,16,end,.2,.3),.0046,{out:.002,steps:3});
    for(const v of [0,1]){
      row(ear,knot,Array.from({length:34},(_,i)=>roll(i/34,v)),.00236,true);
      row(b,knot,Array.from({length:12},(_,i)=>end(v,i/11)),.00236);
    }
  }
  bead(b,ribbon,[0,0,.006],.019,.024,.019);
  loop(b,brass(),[0,0,.022],.011,.0028,true);
  bead(b,cream(),[0,0,.024],.009,.009,.006);
}

function moonbell(g){
  const orchid=finish('silk','#9871c8'),honey=plush('#ffb32e',.0025),white=plush('#fff2e1',.0045);
  handle(g,finish('vinyl','#9982cb'),[-.913,.759,.31]);
  const toy=group(g,[-.94,.903,.323],[-.09,-.14,-.15]);
  // Loft a crescent along its own centre line. Taper at both curled tips.
  const crescent=(u,v)=>{
    const t=1.32+v*4.94,a=tau*u,w=.073*Math.pow(Math.max(0,sin(PI*v)),.69);
    const d=.166+w*cos(a);
    return [d*cos(t)+.023,d*sin(t),w*.94*sin(a)];
  };
  const velvet=panel(toy,honey,44,92,(u,v)=>crescent(1-u,v),.75,1.26,true);
  shade(velvet,(x,y,z)=>.93+.095*Math.abs(z)/.07);
  stitches(toy,finish('silk','#fff1ba'),t=>crescent(.135,.039+.922*t),33,.0032);
  stitches(toy,finish('silk','#ffe297'),t=>crescent(.883,.05+.9*t),28);
  // A tiny constellation is couched into the pile on each side.
  for(const side of [.25,.75]){
    const trail=[[.22,.093],[.257,.167],[.205,.215],[.248,.279],[.225,.334]];
    const field=trail.map(([u,v])=>crescent(side===.25?u:1-u,v));
    row(toy,finish('silk','#ffe0a9'),field,.00154);
    for(const [i,p] of field.entries()){
      if(i%2)star(toy,cream(),p,.011,[0,side===.25?-.18:PI,.48*i]);
      else bead(toy,cream(),p,.0053);
    }
  }
  const hare=group(toy,[.024,-.011,.022],[0,.04,.12]);
  ball(hare,white,[0,-.061,0],[.071,.072,.06]);
  for(const s of sides){
    const ear=group(hare,[.038*s,.09,0],[.025,0,-s*.245]);
    ball(ear,white,zero,[.026,.074,.021]);
    ball(ear,plush('#f58d92',.002),[0,.01,.013],[.013,.049,.009]);
    ball(hare,white,[.043*s,-.091,.058],[.027,.027,.024]);
    const foot=group(hare,[.043*s,-.091,.058],[.11,0,s*.16]);
    const pads=finish('silk','#fa9892');
    bead(foot,pads,[0,-.004,.023],.0108,.0078,.003);
    for(let j=-1;j<=1;j++)bead(foot,pads,[.009*j,.008+.003*cos(j*1.59),.0212],.0038,.0043,.0029);
    const seam=finish('silk','#ffa8a6');
    stitches(ear,seam,v=>[.013*sin(PI*v),.01+.048*cos(PI*v),.0155],9,.00113);
    ball(hare,white,[.057*s,-.051,.051],[.017,.032,.015],[0,0,-s*.57]);
  }
  ball(hare,white,[0,.013,.018],[.086,.076,.067]);
  ball(hare,white,[.048,-.075,-.048],[.032,.032,.032]);
  eyes(hare,.032,.018,.079,.008);
  for(const s of sides)bead(hare,solid('#ff9b91'),[s*.052,.001,.07],.012,.007,.004,[0,.47*s,0]);
  bead(hare,solid('#874644'),[0,.005,.085],.006,.004,.003);
  smile(hare,-.003,.084,.009);
  star(hare,brass(),[0,-.058,.067],.035,[0,0,-.22]);
  bead(hare,finish('glaze','#7fd0ce'),[0,-.058,.081],.0074,.0074,.0036);
  star(toy,cream(),[-.159,.058,.06],.035,[0,-.16,.1]);
  for(const [x,y,z,r] of [[-.162,-.019,.063,.007],[-.142,-.058,.068,.01],[-.129,.098,.049,.006]]){
    bead(toy,cream(),[x,y,z],r);
  }
  bow(toy,[.011,-.201,.057],orchid,finish('silk','#ffdaee'));
  for(const sign of [-1,1]){
    const at=(u,v)=>crescent(sign===1?u:1-u,v);
    star(toy,cream(),at(.24,.575),.017,[0,0,.22]);
    bead(toy,cream(),at(.203,.524),.0038);
    bead(toy,cream(),at(.231,.632),.0053);
  }
  star(toy,brass(),[-.161,.055,-.064],.032,[0,PI,.15]);
  const bell=group(toy,[.116,-.196,.008],[0,0,.1]);
  loop(bell,brass(),[0,.03,0],.013,.004,true);
  bead(bell,brass(),zero,.037,.034,.037);
  for(const y of [-.002,.002])loop(bell,brass(),[0,y,0],.036,.0029);
  for(const s of sides){
    const slit=finish('enamel','#62301b');
    bead(bell,slit,[0,-.012,.034*s],.0057,.0057,.0028);
    row(bell,slit,Array.from({length:9},(_,i)=>{
      const t=.36+i*.148;
      return [0,-.034*sin(t),.037*s*cos(t)];
    }),.0016);
  }
}

// Interpolate the meridian of a turned toy between its measured sections.
// Extra rings prevent the long specular highlights breaking at straight facets.
function turned(group,mat,rows,segments=56){
  const sections=[];
  for(let i=0;i<rows.length-1;i++){
    const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(i+2,rows.length-1)];
    const count=b[1]&&c[1]?5:1;
    for(let j=0;j<count;j++){
      const t=j/count;
      sections.push(b.map((x,k)=>{
        const start=i&&a[1]?(c[k]-a[k])*.5:c[k]-x,end=d[1]?(d[k]-x)*.5:c[k]-x;
        return x+(c[k]-x)*t*t*(3-2*t)+t*(1-t)*((1-t)*start-t*end);
      }));
    }
  }
  sections.push(rows.at(-1));
  return loft(group,mat,sections,1,segments);
}
function rocket(g){
  const ivory=finish('enamel','#ffefd4'),poppy=finish('enamel','#e23934');
  const sky=finish('enamel','#258fac'),navy=finish('brass','#284760');
  // The lower fin and nozzle sit in the mitten, with the nose aimed upwards.
  const ship=group(g,[-.855,.83,.231],[.38,-.245,.665]);
  const hull=turned(ship,ivory,[[-.176,0,0],[-.174,.065,.065],[-.156,.076,.076],[-.129,.092,.092],[-.083,.108,.108],[-.047,.117,.117],
    [.013,.122,.122],[.043,.121,.121],[.076,.116,.116],[.142,.097,.097],[.155,.086,.086],[.155,0,0]]);
  shade(hull,(x,y)=>.99-.19*Math.pow(Math.abs(y)/.18,4));
  turned(ship,poppy,[[.125,0,0],[.127,.105,.105],[.135,.107,.107],[.17,.096,.096],
    [.185,.089,.089],[.202,.078,.078],[.221,.0645,.0645],[.236,.051,.051],[.257,.025,.025],[.263,.012,.012],[.265,0,0]]);
  loop(ship,brass(),[0,.13,0],.104,.006);
  loop(ship,cream(),[0,.15,0],.102,.0029);
  for(let i=0;i<18;i++)bead(ship,brass(),[.111*sin(tau*i/18),.096,.111*cos(tau*i/18)],.0029);
  loop(ship,sky,[0,-.099,0],.102,.011);
  loop(ship,brass(),[0,-.078,0],.108,.0026);
  loop(ship,brass(),[0,-.128,0],.093,.0045);
  for(let j=0;j<3;j++){
    const fin=group(ship,zero,[0,PI*(.5+2*j/3),0]);
    const finBody=turned(fin,poppy,[[-.201,0,0,0,.197],[-.189,.012,.016,0,.194],
      [-.14,.029,.047,0,.162],[-.11,.031,.066,0,.14],[-.075,.027,.061,0,.127],
      [-.03,.02,.034,0,.119],[.01,0,0,0,.109]],38);
    shade(finBody,(x,y,z)=>.73+Math.min(.28,Math.max(0,z-.101)*4));
    for(const s of sides){
      const stripe=[[s*.022,-.05,.134],[s*.026,-.075,.155],[s*.0274,-.093,.164],[s*.0279,-.114,.17],[s*.0273,-.136,.177],[s*.024,-.15,.181],[s*.019,-.165,.184]];
      row(fin,cream(),stripe,.00255);
      for(const p of [stripe[0],stripe.at(-1)])bead(fin,cream(),p,.0026);
    }
  }
  const window=group(ship,[0,.032,.111]);
  bead(window,navy,zero,.083,.083,.018);
  loop(window,brass(),[0,0,.011],.068,.012,true);
  tint(bead(window,finish('glass','#ffffff'),[0,0,.012],.056,.056,.01),
    '#063963','#27aad2',(x,y)=>.36-.48*y-.12*x);
  loop(window,navy,[0,0,.019],.057,.0029,true);
  // A shallow enamel cameo of the lamb sits behind the clear, domed lens.
  // The cheek, curls and little mitten tips all cast separate contact shadows.
  const pilot=group(window,[0,-.004,.023],[0,0,-.12]);
  const fleece=finish('cameo','#ffebce'),face=finish('cameo','#f9c794');
  const amber=finish('cameo','#e8802b'),charcoal=finish('glass','#381c27');
  bead(pilot,fleece,[0,-.025,0],.033,.014,.007);
  bead(pilot,fleece,zero,.034,.03,.011);
  for(let i=0;i<13;i++){
    const a=i*tau/13;
    bead(pilot,fleece,[.031*sin(a),.025*cos(a),.001],.0072,.0078,.007);
  }
  bead(pilot,face,[0,-.003,.008],.0255,.0207,.0073);
  for(const s of sides){
    bead(pilot,amber,[s*.026,.022,.003],.0115,.0111,.0076);
    row(pilot,finish('enamel','#9c4623'),Array.from({length:16},(_,i)=>{
      const t=i/15,r=.002+.005*t;
      return [s*(.026+r*sin(6.6*t)),.022+r*cos(6.6*t),.0102-.0025*t];
    }),.00091);
    bead(pilot,charcoal,[s*.01,-.001,.0145],.00284,.00375,.0021);
    bead(pilot,cream(),[s*.01-.0008,.0002,.0164],.0008);
    bead(pilot,finish('cameo','#f0796e'),[s*.016,-.008,.013],.0041,.00255,.0018);
    bead(pilot,fleece,[s*.021,-.03,.006],.009,.0074,.005);
  }
  for(let j=-1;j<=1;j++)bead(pilot,fleece,[.009*j,.017+.002*cos(2*j),.009],.0078,.0072,.0047);
  row(pilot,charcoal,[[-.004,-.007,.015],[0,-.0105,.015],[.004,-.007,.015]],.00137);
  star(window,cream(),[.014,.04,.019],.0062,[0,0,.17]);
  bead(window,cream(),[-.021,.038,.018],.0023);
  const lens=(u,v)=>{
    const a=tau*u,r=.057*sin(v*PI*.5);
    return [r*sin(a),r*cos(a),.017+.028*cos(v*PI*.5)];
  };
  panel(window,finish('crystal','#caf5ff'),60,24,lens,1,1,true);
  const shine=Array.from({length:17},(_,i)=>lens(.798+i*.0048,.68));
  row(window,finish('glint','#ffffff'),shine,.0026);
  for(let i=0;i<8;i++)bead(window,cream(),[.068*sin(tau*i/8),.068*cos(tau*i/8),.022],.0036);
  const emblem=group(ship,[0,.023,-.12],[0,PI,-.17]);
  star(emblem,sky,zero,.064);
  star(emblem,cream(),[0,0,.02],.029);
  const orbit=loop(emblem,brass(),[0,0,-.008],.082,.0036,true);
  orbit.scale.y=.47;
  bead(emblem,poppy,[.078,.011,-.005],.01);
  for(const s of sides){
    const flank=group(ship,zero,[0,PI*.5*s,0]);
    for(let j=0;j<3;j++){
      const y=.055-.017*j,r=.119+j*.0015;
      const path=Array.from({length:17},(_,i)=>{
        const a=(i/16-.5)*(.78-.16*j);
        return [r*sin(a),y+.009*s*sin(a),r*cos(a)];
      });
      row(flank,j===1?brass():sky,path,.00315);
    }
    star(flank,poppy,[0,-.011,.121],.019);
  }
  loft(ship,navy,[[-.219,0,0],[-.219,.075,.075],[-.213,.079,.079],[-.192,.056,.056],[-.17,.063,.063],[-.167,0,0]],1,40);
  loop(ship,brass(),[0,-.212,0],.078,.005);
  loop(ship,navy,[0,-.172,0],.065,.006);
  loop(ship,brass(),[0,-.182,0],.061,.0024);
  for(let j=0;j<5;j++){
    const a=tau*j/5;
    tint(ball(ship,finish('glaze','#ffffff'),[.029*sin(a),-.24,.029*cos(a)],[.026,.052,.026]),
      '#ff6e0d','#ffc92d',(_,y)=>.52-.51*y);
  }
  ball(ship,finish('glaze','#ffdf56'),[0,-.26,0],[.037,.074,.037]);
}

function balloon(g){
  const wicker=finish('wicker','#b06e3a'),red=finish('silk','#d53d3f'),foam=finish('silk','#fff0c4');
  const teal=finish('silk','#279ba9'),cord=finish('wicker','#98522b'),gold=brass();
  // Balloon strings converge inside the paw. A tiny gondola is slung
  // independently so its ropes meet the seam of each corresponding gore.
  const b=group(g,[-.933,.952,.316],[-.085,-.19,.035]);
  const knot=b.localToWorld(new T.Vector3(.053,-.332,.034)).toArray();
  const tether=tube(g,cord,[[-.62,.555,.045],[-.692,.617,.133],[-.783,.594,.237],knot],.009);
  const rope=tether.geometry.parameters.path,frame=rope.computeFrenetFrames(160,false);
  row(g,finish('brassThread','#f8c467'),Array.from({length:161},(_,i)=>{
    const t=i/160,a=t*tau*15;
    return rope.getPointAt(t).addScaledVector(frame.normals[i],.00875*sin(a)).addScaledVector(frame.binormals[i],.00875*cos(a)).toArray();
  }),.00133);
  bead(g,cord,[-.62,.555,.045],.009);
  bead(g,brass(),knot,.013);
  const radius=v=>.177*Math.pow(Math.max(0,sin(PI*v)),.59)*(.77+.42*v)+.052*(1-v)**5;
  const skin=(t,v,d=0)=>{
    const r=radius(v)*(1-.075*Math.pow((cos(12*t)+1)*.5,2))+d;
    return [r*sin(t),-.186+.368*v,r*cos(t)];
  };
  for(let j=0;j<12;j++){
    const gores=(u,v,d=0)=>skin(tau*(j+u)/12,v,d);
    const m=j%2===1?foam:printed('silk',j%4?'#259aaa':'#d53d3f','stars');
    const seam=panel(b,m,16,42,gores,j%2?.295:.58,j%2?1.34:2.18);
    // Each coloured gore has an applied diamond outlined with gilt cord.
    if(j%2===0){
      const patch=(u,v)=>gores(.5+(u-.5)*(.028+.585*(1-Math.abs(2*v-1))),.495+.212*v,.0034);
      sew(panel(b,foam,8,16,patch,.12,.32),.0047,{steps:3,lining:.8});
      for(const side of [0,1])row(b,gold,Array.from({length:17},(_,i)=>patch(side,i/16)),.00159);
      const a=tau*(j+.5)/12;
      star(b,j%4?red:teal,gores(.5,.6,.0044),.016,[-.124,a,0,'YXZ']);
    }
    const topEdge=t=>gores(t,.885-.084*sin(PI*t),.0026);
    row(b,gold,Array.from({length:17},(_,i)=>topEdge(i/16)),.0021);
    bead(b,foam,topEdge(.5),.0049);
    shade(seam,(x,y,z,i)=>.72+.276*sin(PI*(i%17)/16));
    row(b,foam,Array.from({length:20},(_,i)=>gores(0,i/19,.001)),.0018);
    stitches(b,finish('silk','#fbe2a0'),t=>gores(.07,.11+.765*t,.00038),19,.00093);
    const chain=t=>gores(t,.467-.093*sin(t*PI),.0035);
    row(b,gold,Array.from({length:9},(_,i)=>chain(i/8)),.0034);
    bead(b,gold,chain(0),.007);
    if([2,4,8,10].includes(j)){
      const a=tau*j/12;
      row(b,cord,[[.075*sin(a),-.278,.075*cos(a)],[.069*sin(a),-.20,.069*cos(a)],[.059*sin(a),-.18,.059*cos(a)],skin(a,.043)],.0043);
      bead(b,gold,[.075*sin(a),-.276,.075*cos(a)],.007);
    }
  }
  loop(b,gold,[0,-.179,0],.05,.008);
  bead(b,red,[0,.18,0],.026,.01,.026);
  loop(b,gold,[0,.198,0],.014,.004,true);
  const boat=group(b,[0,-.313,0]);
  loft(boat,wicker,[[-.047,0,0],[-.044,.061,.061],[-.038,.065,.065],[.04,.075,.075],
    [.04,.064,.064],[-.025,.053,.053],[-.027,0,0]],.72,44);
  const sp=a=>Math.sign(a)*Math.pow(Math.abs(a),.72);
  for(let i=0;i<7;i++){
    const r=.064+i*.0018;
    row(boat,i===6?gold:i%2?wicker:finish('wicker','#d89751'),Array.from({length:40},(_,j)=>{
      const t=tau*j/40,w=r+.002*cos(12*t+i*PI);
      return [sp(sin(t))*w,-.036+.0122*i,sp(cos(t))*w];
    }),i===6?.009:.0058,true);
  }
  for(let j=0;j<24;j++){
    const t=tau*j/24;
    row(boat,wicker,Array.from({length:13},(_,k)=>{
      const w=.066+k*.00086+.0047*cos(j*PI+.5*PI*k);
      return [sp(sin(t))*w,-.036+.0061*k,sp(cos(t))*w];
    }),.0029);
  }
  const fur=plush('#ce8548',.0034);
  const bear=group(boat,[.004,.071,.019],[0,.15,-.18]);
  ball(bear,fur,[0,-.051,-.005],[.035,.035,.028]);
  ball(bear,fur,zero,[.044,.041,.036]);
  for(const s of sides){
    bead(bear,fur,[s*.034,.029,.001],.017);
    bead(bear,finish('silk','#ffdbad'),[s*.034,.029,.016],.009,.009,.0038);
    ball(bear,fur,[s*.03,-.033,.026],[.012,.013,.028],[.07,.16*s,0]);
    bead(bear,fur,[s*.035,-.032,.053],.013,.015,.012);
  }
  // Brass aviator goggles rest on the forehead, above the eyes. Leather
  // band travels right around the head, including the rear of the gondola.
  const leather=finish('leather','#75361e'),lens=finish('glass','#157989');
  const goggles=group(bear,[0,.022,.028],[-.46,0,0]);
  for(const s of sides){
    const cup=group(goggles,[s*.015,0,0],[0,.22*s,0]);
    bead(cup,leather,zero,.015,.013,.0059);
    const rim=put(cup,new T.TorusGeometry(.0116,.0022,7,28),gold,[0,0,.004]);
    rim.scale.y=.88;
    bead(cup,lens,[0,0,.004],.01055,.009,.005);
    row(cup,finish('glint','#ffffff'),[[-.006,.001,.008],[-.004,.004,.008],[-.001,.005,.008]],.00094);
  }
  row(goggles,gold,[[-.004,0,.005],[0,.003,.005],[.004,0,.005]],.00175);
  const strap=Array.from({length:35},(_,i)=>{
    const a=.69+(tau-1.38)*i/34;
    return [.041*sin(a),.013+.006*cos(a),.033*cos(a)];
  });
  row(bear,leather,strap,.0042);
  const scarf=finish('silk','#db4237');
  const wrap=loop(bear,scarf,[0,-.026,0],.033,.0054);
  wrap.scale.y=.9;
  bead(bear,scarf,[.022,-.025,.022],.008);
  const tip=(u,v)=>[.021+.04*v,-.025+.01*(2*u-1)-.01*sin(PI*v),.021+.009*sin(v*5)+.003*u];
  sew(panel(bear,scarf,5,12,tip,.08,.13),.0029,{steps:3});
  eyes(bear,.017,.002,.033,.0048);
  for(const s of sides)bead(bear,finish('silk','#f98f7b'),[.025*s,-.008,.0282],.0058,.0033,.0023,[0,.48*s,0]);
  bead(bear,plush('#fff2dc',.0009),[0,-.013,.034],.016,.011,.006);
  bead(bear,solid(ink),[0,-.008,.041],.006,.004,.003);
  for(const s of sides){
    const strap=Array.from({length:14},(_,i)=>{
      const v=i/13;
      return [s*(.049+.007*v),-.038+.072*v,.056+.013*v];
    });
    row(boat,leather,strap,.0045);
    bead(boat,gold,strap[1],.005);
    bead(boat,gold,strap[12],.005);
  }
  star(boat,foam,[0,-.004,.079],.027);
  bead(boat,red,[0,-.004,.089],.005);
}

function microphone(g){
  const aqua=finish('enamel','#36aaa3'),jade=finish('enamel','#187977');
  const dark=finish('mesh','#36485a'),pearl=finish('brass','#ffe2ab'),gold=brass();
  const tilt=group(g,[-.894,.877,.295]);
  const base=new T.Vector3(-.621,.538,.032);
  const stem=tilt.position.clone().sub(base);
  tilt.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),stem.clone().normalize());
  tilt.rotateY(-.18);
  const length=stem.length();
  loft(tilt,finish('leather','#217e79'),[[-length,0,0],[-length+.006,.027,.027],[-length+.02,.031,.031],
    [-length+.051,.032,.032],[-.212,.037,.037],[-.2,0,0]],1,48);
  for(const y of [-length+.024,-.255,-.266])loop(tilt,gold,[0,y,0],y<-.31?.032:.036,.0035);
  const slider=Array.from({length:36},(_,i)=>{
    const a=i*tau/36,x=.016*sin(a),y=-.304+.029*cos(a);
    return [x,y,Math.sqrt(.036**2-x*x)-.0007];
  });
  row(tilt,gold,slider,.0023,true);
  bead(tilt,jade,[0,-.304,.034],.018,.028,.005);
  bead(tilt,finish('glass','#ff5746'),[0,-.318,.038],.0043,.0043,.0025);
  bead(tilt,gold,[0,-.296,.04],.011,.012,.003);
  for(let i=-1;i<=1;i++)row(tilt,pearl,[[-.007,-.296+.004*i,.043],[0,-.296+.004*i,.044],[.007,-.296+.004*i,.043]],.00092);
  for(let i=0;i<5;i++)loop(tilt,jade,[0,-.371-.008*i,0],.033,.00185);
  loft(tilt,jade,[[-.215,0,0],[-.215,.038,.038],[-.203,.044,.044],[-.169,.041,.041],[-.16,.044,.044],[-.157,0,0]],1,36);
  for(const y of [-.207,-.179])loop(tilt,gold,[0,y,0],.041,.005);
  // A pivoting yoke wraps the grille, with a threaded thumbwheel on each side.
  tube(tilt,gold,[[-.149,.005,0],[-.148,-.1,0],[-.11,-.156,0],[0,-.163,0],
    [.11,-.156,0],[.148,-.1,0],[.149,.005,0]],.014);
  const capsule=group(tilt,zero,[-.49,0,0]);
  const bands=[[-.143,0,0],[-.141,.041,.032],[-.139,.058,.045],[-.1345,.077,.057],[-.127,.093,.067],[-.116,.103,.076],[-.105,.109,.081],
    [-.082,.114,.086],[.084,.114,.086],[.11,.111,.081],[.124,.104,.074],[.133,.093,.065],[.14,.077,.056],[.145,.051,.043],[.146,0,0]];
  tint(loft(capsule,aqua,bands,.68,80),'#238884','#fbffff',(x,y,z)=>.62+2.55*y+.18*cos(19*x));
  const sp=a=>Math.sign(a)*Math.pow(Math.abs(a),.68);
  for(const y of [-.084,.082])row(capsule,gold,Array.from({length:52},(_,i)=>
    [.114*sp(sin(tau*i/52)),y,.086*sp(cos(tau*i/52))]),.0047,true);
  for(const s of sides){
    const wheel=group(tilt,[.135*s,.005,0],[0,0,PI/2]);
    put(wheel,new T.CylinderGeometry(.029,.029,.058,24),jade);
    loop(wheel,gold,[0,-s*.025,0],.024,.005);
    bead(wheel,gold,[0,-s*.03,0],.015,.008,.015);
    for(let j=0;j<24;j++){
      const a=tau*j/24;
      put(wheel,new T.CylinderGeometry(.0014,.0014,.014,6),gold,[.029*sin(a),-s*.015,.029*cos(a)]);
    }
    row(wheel,jade,[[-.008,-s*.037,.003],[0,-s*.038,0],[.008,-s*.037,-.003]],.0016);
    const c=group(capsule,zero,[0,s>0?0:PI,0]);
    const face=(a,y,offset)=>[(.114+offset)*sp(sin(a)),y,(.086+offset)*sp(cos(a))];
    panel(c,dark,54,12,(u,v)=>face((u-.5)*2.17,(v-.5)*.158,.0018),2.9,1.84);
    for(let j=-3;j<=3;j++){
      const y=.021*j;
      row(c,pearl,Array.from({length:29},(_,i)=>face((i-14)*.077,y,.006)),.0053);
      row(c,gold,Array.from({length:29},(_,i)=>face((i-14)*.077,y-.0038,.009)),.00146);
    }
    for(const u of [-1.08,0,1.08]){
      const d=u?.008:.013;
      row(c,jade,[face(u,-.079,.006),face(u,0,.008),face(u,.079,.006)],d);
      for(const end of sides)bead(c,jade,face(u,end*.079,.006),d);
    }
    for(const y of [-.105,.11]){
      for(let j=-2;j<=2;j++){
        const x=.031*j,z=(y<0?.081:.08)*(1-Math.abs(x/.11)**2.94)**.34;
        bead(c,dark,[x,y,z],.006,.013,.003,[y>0?-.24:.24,0,0]);
      }
    }
    // Short stepped wings are soldered to the cast centre badge.
    for(const d of sides)for(let j=0;j<3;j++){
      const x=.080-.012*j,y=.012-j*.012;
      const curve=Array.from({length:12},(_,i)=>{
        const t=i/11,q=.027+(x-.027)*t;
        const z=.092*(1-(q/.12)**2.94)**.34+.011*(1-t)+.004*t;
        return [d*q,y+.006*t*t,z];
      });
      row(c,gold,curve,.0031);
      bead(c,gold,curve.at(-1),.0032);
    }
    bead(c,jade,[0,0,.098],.041,.041,.011);
    loop(c,gold,[0,0,.103],.038,.0044,true);
    loop(c,pearl,[0,0,.108],.031,.0016,true);
    if(s<0)star(c,pearl,[0,0,.110],.026);
    else{
      // The staff and both note heads are low relief on the enamel.
      row(c,pearl,[[-.009,-.009,.11],[-.009,.012,.109],[.012,.018,.108],[.012,-.004,.11]],.00253);
      row(c,pearl,[[-.009,.008,.109],[.012,.014,.108]],.0024);
      for(const [x,y] of [[-.014,-.012],[.007,-.007]])bead(c,gold,[x,y,.11],.0085,.006,.0038,[0,0,.43]);
    }
    for(const j of [-1,0,1]){
      const z=.05-.003*j*j;
      row(c,pearl,[[j*.015,.141,z],[j*.015,.144,z-.012],[j*.015,.146,z-.032]],.00177);
    }
  }
}

function whale(g){
  const light=finish('vinyl','#fff1db'),fin=finish('vinyl','#3184b6');
  const sea=finish('glaze','#a6ede2'),porcelain=finish('glaze','#fff9df');
  const w=group(g,[-.886,.625,.26],[.105,-.22,-.125]);
  // A curved spine keeps the cream belly, moulded grooves and tail aligned.
  const body=(u,v,d=0)=>{
    const a=tau*u,rad=.179*Math.sqrt(Math.max(0,sin(PI*v)))*(1.47-1.41*v+.03*sin(tau*v));
    const tail=v**10*Math.sqrt(Math.max(0,Math.min(1,(1-v)*24)));
    return [.43*v-.198,.097*v**5+(rad+.017*tail+d)*.85*sin(a),(.86*rad+.012*tail+d)*cos(a)];
  };
  const ease=v=>.5-.5*cos(PI*v);
  tint(panel(w,finish('vinyl','#ffffff'),88,80,(u,v)=>body(1-u,ease(v)),1.83,1.1,true),
    '#2b83b4','#68cddd',(x,y)=>.43+2.76*y-.23*x);
  const lipAngle=t=>-PI/2+Math.atan(5*t)+.17*t-.158*sin(PI*t);
  panel(w,light,48,64,(u,v)=>{
    const t=.385*(1-2*u),start=.006+.112*t*t,e=ease(v);
    const blend=Math.min(1,e*4),angle=lipAngle(t)/tau*(1-blend)+(-.089-.322*u)*blend;
    return body(angle,start+(.957-start)*e,.0031*Math.min(1,(1-e)*6));
  },.74,1);
  // Trace one uninterrupted smile over the round end of the muzzle.
  const lip=t=>{
    const a=lipAngle(t);
    const pos=body(a/tau,.006+.112*t*t,.003);
    pos[0]-=.003;
    return pos;
  };
  row(w,solid(ink),Array.from({length:35},(_,i)=>lip((i-17)/17)),.0045);
  for(const s of sides)bead(w,solid(ink),lip(s),.0047);
  for(let i=-3;i<=3;i++)
    row(w,finish('vinyl','#e7bb98'),Array.from({length:18},(_,j)=>body(.75+i*.039,.041+.035*j,.0043)),.0015);
  for(const s of sides){
    const a=group(w,[.203,.067,0],[.45,0,-.13]);
    const tail=panel(a,finish('vinyl','#ffffff'),32,24,(u,v)=>{
      const t=tau*u,r=sin(PI*v)**.62*(1-.11*v);
      return [s*(.109*v**1.31+.009*sin(PI*v))+.04*r*sin(t),.145*v-s*.026*r*sin(t),.042*s*v+.026*r*cos(t)];
    },1,1,true);
    tint(tail,'#206ea9','#92dedf',(_,y)=>.12+6.26*y);
    for(const d of sides){
      const arc=Array.from({length:14},(_,i)=>{
        const v=.37+.52*i/13,t=(s*d)*(.41+.43*v)+(d<0?PI:0);
        const r=sin(PI*v)**.62*(1-.11*v);
        return [s*(.109*v**1.31+.009*sin(PI*v))+.04*r*sin(t),.145*v-s*.026*r*sin(t),.042*s*v+.026*r*cos(t)];
      });
      row(a,sea,arc,.00187);
    }
    ball(w,fin,[.042,-.069,s*.129],[.044,.027,.095],[s*.25,-s*.69,0]);
    const side=(u,v,d)=>body(s===1?u:.5-u,v,d);
    const face=group(w,side(.022,.213,.004),[-.135,s===1?-.365:PI+.365,0]);
    bead(face,finish('glass','#321937'),[0,0,0],.017,.02,.012);
    bead(face,cream(),[-.005,.007,.011],.0043);
    bead(face,cream(),[.006,-.006,.011],.0019);
    bead(w,finish('vinyl','#ff9290'),side(-.018,.249,.003),.023,.012,.005,[.11*s,-.19*s,0]);
    // An arc of sea foam sweeps towards the tail. Trace it parametrically
    // on both sides of the body, rather than cutting a flat sticker.
    const sprayline=t=>side(.004+.037*sin(t*6.28+.24)+.037*t,.457+.412*t,.0034);
    row(w,sea,Array.from({length:34},(_,i)=>sprayline(i/33)),.00284);
    const wake=Array.from({length:16},(_,j)=>{
      const t=j/15;
      return side(-.001-.015*sin(PI*t),.501+.22*t,.0035);
    });
    row(w,porcelain,wake,.00188);
    for(const [u,t,r] of [[.086,.52,.008],[.118,.563,.004],[.115,.677,.006],[.057,.749,.005],[.094,.794,.0029],[.056,.48,.0045]]){
      const p=side(u,t,Math.min(.0026,.42*r));
      bead(w,t>.6?sea:porcelain,p,r,r,.71*r,[-u*tau,s===1?.23:PI-.23,0,'YXZ']);
    }
    const motif=group(w,side(.084,.612,.0035),[-.54,s===1?.35:PI-.35,-.21,'YXZ']);
    star(motif,porcelain,zero,.022);
    bead(motif,finish('glaze','#ffc66a'),[0,0,.008],.0049);
  }
  const spray=group(w,[-.048,.126,0]);
  // Sculpt a tapered, upturned splash. The pale core and blue edge are
  // baked into the form, with clearcoat highlights from the studio HDR.
  const water=finish('glass','#ffffff');
  const droplet=(p,r,h,angle)=>{
    const drop=group(spray,p,[0,0,angle]);
    const bulb=panel(drop,water,28,20,(u,v)=>{
      const a=tau*u,b=(v-.5)*PI,w=r*cos(b)*(1-.33*sin(b));
      return [w*sin(a),h*sin(b),w*cos(a)];
    },1,1,true);
    tint(bulb,'#2e8fce','#e2ffff',(x,y)=>.53+.42*y/h-x/r*.09);
  };
  for(const s of sides){
    const jet=new T.CatmullRomCurve3([[0,0,0],[.003*s,.041,0],[.012*s,.074,0],[.031*s,.099,0],[.055*s,.106,0],[s*.072,.088,0],[s*.08,.068,0],[s*.085,.047,0]].map(p=>new T.Vector3(...p)));
    const plume=panel(spray,water,24,72,(u,v)=>{
      const a=tau*u,p=jet.getPoint(v),d=jet.getTangent(v);
      const w=v<.86?.008+.006*(1-v)**2+.013*Math.exp(-((v-.86)**2)*90)
        :.0211*Math.sqrt(Math.max(0,1-((v-.86)/.14)**2));
      return [p.x+w*sin(a)*d.y,p.y-w*sin(a)*d.x,w*cos(a)];
    },1,1,true);
    tint(plume,'#318bc7','#bbf9f4',(_,y)=>y/.118);
    for(const d of sides){
      const arc=Array.from({length:17},(_,i)=>{
        const t=.49+.36*i/16,v=jet.getPoint(t);
        const r=.008+.006*(1-t)**2+.013*Math.exp(-((t-.86)**2)*90);
        return [v.x,v.y,.97*d*r];
      });
      row(spray,finish('glint','#ffffff'),arc,.00177);
    }
    droplet([.106*s,.107,-.007],.007,.011,-s*.53);
  }
  const fountain=turned(spray,water,[[0,0,0],[.002,.014,.014],[.055,.012,.012],
    [.093,.009,.009],[.112,.016,.016],[.128,.022,.022],[.143,.019,.019],
    [.154,.012,.012],[.16,.005,.005],[.161,0,0]],32);
  tint(fountain,'#3eaad1','#d9fcff',(x,y)=>y/.16-.15*x/.02);
  for(const s of sides){
    row(spray,finish('glint','#ffffff'),[[.004,.105,s*.011],[.008,.119,s*.018],[.01,.13,s*.019],[.008,.14,s*.018]],.0025);
    bead(spray,porcelain,[-.009,.139,s*.018],.0031);
  }
  loop(spray,fin,[0,.02,0],.022,.006);
  loop(spray,sea,[0,.024,0],.022,.0026);
  // Hand loop anchored to the back of the whale, partly hidden by the paw.
  tube(g,fin,[[-.822,.689,.192],[-.736,.696,.152],[-.651,.635,.103],[-.74,.564,.179]],.021);
}
export const toys={moonbell,rocket,balloon,microphone,whale};

import {finish,measure,roundUV,sizeUV} from './shoe-materials.js';
// Soft sculpted vamps. Embroidery follows the actual stuffing profile, including
// the turn down to the sole, so whiskers and the tips of stripes lie flush.
import * as T from 'three';
import {put,tube,loft,shade} from './tailor.js';
import {bead,ring,seat,strand,overcast} from './shoe-notions.js';

const {cos,sin,PI,sqrt,abs,max}=Math,tau=2*PI;
const sides=[-1,1],cream='#fff1d6',chocolate='#482928',ink='#29242e';
const floss=color=>finish('silk',color);
const down=color=>finish('velvet',color);
const rubber=color=>finish('moulded',color);
function puff(parent,material,pos,[x,y,z],rot,n=16){
  const mesh=put(parent,new T.SphereGeometry(1,n,Math.ceil(n*.63)),material,pos,rot);
  mesh.scale.set(x,y,z);
  return roundUV(mesh,x,y,z);
}
function toe(k,mat,rx,ry,rz,cy,cz){
  puff(k.g,mat,[0,cy,cz],[rx,ry,rz],undefined,48);
  const z=(x,y)=>rz*sqrt(max(.001,1-(x/rx)**2-((y-cy)/ry)**2));
  const front=(x,y,d=0)=>[x,y,cz+z(x,y)+d];
  function place(x,y,d=0,tilt=0){
    const pad=k.mount(front(x,y,d));
    const normal=new T.Vector3(x/rx**2,(y-cy)/ry**2,z(x,y)/rz**2).normalize();
    pad.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
    pad.rotateZ(tilt);
    return pad;
  }
  return {front,place};
}

function eye(m,r,col=ink){
  // A recessed, dark button with a tiny warm iris below clear glaze.
  const frog=col==='#1b3935';
  const rim=finish('enamel',frog?'#548d63':col===chocolate?'#774133':'#4f3f49');
  const pupil=finish('cloisonne',col),milk=finish('enamel','#fff9ea');
  const outer=puff(m,rim,[0,0,-r*.089],[r*1.092,r*1.087,r*.65],undefined,24);
  shade(outer,(x,y)=>.876-.276*y);
  puff(m,pupil,[0,r*.067,r*.093],[r*.924,r*.917,r*.635],undefined,24);
  // Eye highlights are fixed to the face of the bead, not to the camera.
  puff(m,milk,[-.279*r,.379*r,.657*r],[.221*r,.226*r,.129*r],undefined,12);
  puff(m,milk,[.252*r,.184*r,.691*r],[.092*r,.099*r,.081*r],undefined,9);
  strand(m,rim,t=>{
    const x=(t-.5)*1.044,y=-.712+.241*x*x;
    return [r*x,r*y,r*(.1+.643*sqrt(max(.001,1-(x/.925)**2-((y-.064)/.917)**2)))];
  },t=>r*(.021+.052*sin(PI*t)),14);
}

// Raised diagonal satin stitches sit on the cross-grain of the blush.
// Ends tuck into the edge of the pad so the cheeks still read at a distance.
function blush(node,m,x,y,z){
  puff(node,m,[0,0,0],[x,y,z],undefined,20);
  const silk=floss('#ffb79d');
  for(const i of [-1,0,1]){
    strand(node,silk,t=>{
      const a=i*.395+(t-.5)*.246,b=(2*t-1)*(.67-.152*abs(i));
      return [a*x,b*y,z*sqrt(max(.01,1-a*a-b*b))-.00077+.00144*sin(PI*t)];
    },t=>.00087+.00074*sin(PI*t),7);
  }
}
function embroideredNose(node,m,pos,x,y,z,tone){
  puff(node,m,pos,[x,y,z],undefined,20);
  for(let j=-3;j<=3;j++){
    const h=j*.228;
    strand(node,tone,t=>{
      const a=h*(.74+.255*t),b=(2*t-1)*sqrt(1-h*h)*.939;
      return [pos[0]+x*a,pos[1]+y*b,pos[2]+z*sqrt(max(.001,1-a*a-b*b))-.00075+.00128*sin(PI*t)];
    },t=>.0009+.00053*sin(t*PI),7,false,5);
  }
}

// Knit and printed welts continue all the way round the back, narrowing
// on the inner quarter to leave room between the slippers.
function band(k,fabric,y,h,volume=0,roll=.002,wave=0,repeat=1.87,rise=.135){
  const ring=(a,v,lift=0)=>{
    const bulge=volume*sin(PI*v)*(1-.63*max(0,-k.s*sin(a)));
    return k.p(a,y+h*v+wave*cos(a*3),.009+bulge+roll*cos(40*a)+lift);
  };
  k.patch(fabric,(u,v)=>ring(tau*(u-.5),v),roll?160:80,8,.012,repeat,rise,true);
  return ring;
}
function heel(k,trim,thread,y0,y1,half=.186){
  const panel=(u,v)=>k.p(PI+(2*u-1)*half,y0+(y1-y0)*v,.011+.01*sin(v*PI));
  k.patch(trim,panel,12,12,.012,.13,.177);
  for(const u of [.15,.85])k.stitch(thread,t=>panel(u,.062+.875*t),8,.002);
}
// Catch the very edge of an appliqué with a narrow running stitch. The
// thread dips below the surface at both ends of every stitch.
function blanket(node,m,[rx,ry,rz],count,from=0,to=tau,radius=.00113){
  const positions=[],normals=[],indices=[];
  for(let i=0;i<count;i++){
    const ring=t=>{
      const a=from+(to-from)*((i+.13+.74*t)/count),d=.884+.013*sin(PI*t);
      return new T.Vector3(rx*d*cos(a),ry*d*sin(a),rz*sqrt(1-d*d)+radius*(2.17*sin(t*PI)-.24));
    };
    const curve=new T.QuadraticBezierCurve3(ring(0),ring(.5),ring(1));
    const strand=new T.TubeGeometry(curve,3,radius,5);
    const first=positions.length/3;
    positions.push(...strand.attributes.position.array);normals.push(...strand.attributes.normal.array);
    for(const ix of strand.index.array)indices.push(first+ix);
    strand.dispose();
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setIndex(indices);put(node,geometry,m);
}
function muzzle(k,face,fur,nose,y,r){
  // An inset nose and two embroidered curves on a single padded insert.
  const snout=face.place(0,y,.009);
  puff(snout,fur,[0,0,0],[r,r*.715,r*.46],undefined,32);
  blanket(snout,floss('#b88a60'),[r,r*.715,r*.46],24,0,tau,.00142);
  const thread=floss(chocolate);
  const tip=[0,r*.155,r*.48];
  embroideredNose(snout,nose,tip,r*.36,r*.25,r*.171,floss(r>.055?'#744235':'#42313b'));
  tube(snout,thread,[tip,[0,-r*.139,r*.46]],.0034);
  for(const side of sides)tube(snout,thread,[
    [0,-r*.13,r*.455],[.167*r*side,-r*.265,r*.423],
    [.337*r*side,-r*.27,r*.406],[.469*r*side,-r*.139,r*.394]
  ],.0034);
}

function bear(k){
  const {s,base,cord,stitch,mount,p}=k;
  const oat=finish('plush','#fff0d1'),toast=down('#99542c'),nose=finish('satin','#553023');
  const plaid=finish('gingham','#c5572e','#ffe7ac'),thread=floss('#ffe6aa');
  const edge=band(k,plaid,.192,.077,.009,0,.008,2.58,.157);
  cord(toast,t=>edge(tau*t,0),.005,84,true);
  stitch(thread,t=>edge(tau*t,.135,.0018),62,.0025);
  cord(toast,t=>edge(tau*t,.955),.00289,100,true);
  stitch(thread,t=>edge(tau*t,.829,.0016),64,.00175);
  heel(k,toast,thread,.069,.196);
  const f=toe(k,base,.211,.132,.180,.179,.254);
  for(const side of sides){
    const ear=mount([.13*side,.27,.318],[-.32,side*.445,-side*.32]);
    puff(ear,base,[0,0,0],[.064,.067,.043],undefined,26);
    puff(ear,toast,[0,.004,.029],[.043,.044,.017],undefined,22);
    const inner=new T.Group();ear.add(inner);inner.position.set(0,.004,.036);
    puff(inner,oat,[0,0,0],[.034,.034,.013],undefined,22);
    blanket(inner,floss('#ce914e'),[.034,.034,.013],15,0,tau,.00164);
    overcast(ear,floss('#f8c579'),.0425,.0438,.034,24,.00153,.0052);
    const pleat=side*.122;
    for(let j=0;j<2;j++){
      strand(k.g,floss('#c0773b'),t=>f.front(pleat+side*(.025+.011*j+.017*t),.225-.02*t+.006*j,.0004+.00292*sin(PI*t)),
        t=>.00079+.00144*sin(t*PI),7);
    }
    eye(f.place(.081*side,.193,.01),.018,chocolate);
    blush(f.place(.111*side,.156,.006,-.11*side),finish('satin','#ef885e'),.028,.013,.009);
  }
  muzzle(k,f,oat,nose,.149,.066);

  // A satin bee on the outside, with cord stripes and a looping flight path.
  const bee=mount(p(1.63*s,.15,.015),[0,PI*.5*s,.22*s]);
  const gold=finish('satin','#ffbf32');
  puff(bee,gold,[0,0,0],[.046,.029,.018]);
  for(const a of [-.014,.011]){
    const arc=Array.from({length:9},(_,i)=>{
      const t=(i/8-.5)*PI;
      return [a,.028*sin(t),.017*cos(t)];
    });
    tube(bee,nose,arc,.0057);
  }
  for(const side of sides){
    const wing=new T.Group();bee.add(wing);
    wing.position.set(side*.016,.035,.002);wing.rotation.z=-side*.50;
    puff(wing,oat,[0,0,0],[.017,.026,.009]);
    blanket(wing,floss('#e4b874'),[.017,.026,.009],9,0,tau,.00134);
    strand(wing,gold,[[-.004*side,-.02,.004],[0,0,.009],[.006*side,.015,.005]],.00125,7);
  }
  puff(bee,nose,[-.037*s,.002,.002],[.021,.022,.017]);
  puff(bee,thread,[-.043*s,.006,.017],[.004,.004,.003],undefined,8);
  strand(bee,nose,[[-.044*s,.016,.004],[-.055*s,.03,.005],[-.068*s,.029,.007]],.00209,8);
  bead(bee,gold,[-.067*s,.029,.007],.0048,.0048,.0041,10);
  stitch(thread,t=>p((1.795+1.013*t+.118*sin(tau*t*2))*s,.137-.027*sin(tau*t*2),.00127),25,.00293);
  for(const i of [0,1]){
    const honey=seat(k,s*(1.228+.148*i),.23+.011*i,.0176);
    const frame=Array.from({length:6},(_,j)=>[.019*cos(j*PI/3),.019*sin(j*PI/3),.00029]);
    strand(honey,toast,frame,.0028,18,true);
    bead(honey,finish('enamel','#fcac36'),[0,0,.001],.012,.012,.005,14);
  }
}

function snow(k){
  const {g,s,base,cord,mount,p}=k;
  const fleece=finish('plush','#fff8e6'),orange=down('#ff9a2f');
  const scarf=finish('ribbed','#de343b'),wool=finish('knit','#ffe9be');
  const collar=band(k,scarf,.204,.097,.018,.0023,.006,3.4,.258);
  for(const v of [.235,.421])cord(wool,t=>collar(tau*t,v,.0018),.0046,104,true);
  // A two-colour Fair Isle course follows the crest of every rib, with
  // small V-shaped stitches sharing a root like a real knitted diamond.
  const snow=floss('#fff2d1');
  for(let i=0;i<21;i++){
    const a=.81+i*(tau-1.62)/20;
    for(const d of [-1,1])for(const side of sides){
      strand(g,snow,t=>collar(a+side*.049*t,.693+d*(.127-.118*t),.001+.00109*sin(t*PI)),
        t=>.0018+.00104*sin(PI*t),5,false,5);
    }
    if(i<20)for(const side of sides)strand(g,wool,t=>collar(a+.116+side*.024*t,.642+.089*t,.00168),.00238,5,false,5);
  }
  // The flippers are partially tucked underneath the ribbed scarf.
  for(const side of sides){
    const wing=mount(p(side*1.46,.16,side===s?.008:-.013),[.62,0,0]);
    puff(wing,base,[0,-.008,0],[.031,.079,.043],undefined,26);
    puff(wing,fleece,[0,-.059,.001],[.023,.026,.035]);
    if(side===s){
      for(let j=-1;j<=1;j++)strand(wing,floss('#405672'),t=>{
        const y=-.044+.054*t,z=j*.014+.003*sin(t*PI);
        return [s*.031*sqrt(1-((y+.008)/.079)**2-(z/.043)**2),y,z];
      },.00153,10);
    }
  }
  const f=toe(k,base,.202,.141,.167,.188,.251);
  // Two soft lobes form the pointed white penguin face.
  for(const side of sides){
    const cheek=f.place(.056*side,.176,-.003,side*-.23);
    puff(cheek,fleece,[0,0,0],[.093,.087,.026],undefined,32);
    blanket(cheek,floss('#dacbaa'),[.093,.087,.026],17,side===1?-1.64:PI-1.64,side===1?1.64:PI+1.64,.00134);
    eye(f.place(.067*side,.193,.026),.016);
    blush(f.place(.093*side,.164,.024,-.118*side),finish('satin','#ff996e'),.021,.011,.009);
  }
  const beak=f.place(0,.164,.025);
  puff(beak,down('#cd5d0a'),[0,-.013,.004],[.036,.015,.026]);
  puff(beak,orange,[0,.004,.01],[.046,.022,.031],undefined,26);
  strand(beak,floss('#bd551b'),t=>{
    const u=(2*t-1)*.801,v=-.613+.349*u*u;
    return [.046*u,.004+.022*v,.01+.031*sqrt(1-u*u-v*v)];
  },t=>.00105+.00114*sin(t*PI),19);
  for(const side of sides)bead(beak,floss('#dc731b'),[.013*side,.014,.036],.0027,.00186,.0016,9);

  // A single ribbed scarf tail turns back over the outer heel.
  const tail=(u,v)=>p((2.18+.24*(1-v))*s+(u-.5)*.339,.11+.145*v,.021+.025*v+.008*sin(PI*u));
  k.patch(scarf,tail,14,16,.014,.207,.27);
  for(const v of [.155,.26])cord(wool,t=>tail(t,v),.004,14);
  for(const u of [.081,.919])k.stitch(floss('#fd8666'),t=>tail(u,.077+.798*t),9,.00165);
  for(let j=0;j<7;j++){
    const [x,y,z]=tail((j+.5)/7,0);
    const red=down('#c42c35');
    puff(g,red,[x,y-.003,z],[.00573,.0064,.0061],undefined,9);
    for(const d of sides){
      strand(g,d>0?red:scarf,t=>[x+.007*t*s+.0025*d*sin(PI*t),y-t*(.028+.004*sin(j)),z-.014*t+.0026*d*cos(2*PI*t)],.00269,8);
    }
  }

  const flake=seat(k,PI,.137,.0021);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const snowPoint=(x,y)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),.001-2.1*(x*x+y*y)];
    tube(flake,floss('#fffcdf'),[[0,0,0],snowPoint(0,.036),snowPoint(0,.053)],.0043);
    for(const side of sides)tube(flake,floss('#fffcdf'),[snowPoint(0,.029),snowPoint(side*.014,.04)],.0036);
  }
  puff(flake,finish('nacre','#a5d8e8'),[0,0,.005],[.012,.012,.007]);
}

// A softly rounded triangle with its tip tilted out from the forehead.
function kittenEar(g,side,fur,inside){
  function cut(mat,radius,base,h,depth){
    const rows=[
      [-.17,0],[-.105,.83],[.02,1],[.2,.89],[.53,.59],[.87,.29],[.97,.15],[1,0]
    ].map(([t,r])=>[base+t*h,r*radius,r*radius*.599,.028*side*t,depth-.017*t]);
    measure(loft(g,mat,rows,.79,30),true);
  }
  cut(fur,.063,-.024,.12,0);
  cut(inside,.039,-.014,.081,.024);
  // The inner pink patch is sewn back onto the sloping ear.
  const peach=floss('#ffbd90');
  for(const edge of sides)for(let j=0;j<6;j++){
    strand(g,peach,t=>{
      const v=.047+(j+t*.74)*.145;
      const w=v<.2?1.012-.611*v:.89-.893*(v-.2);
      return [.0258*edge*w+.028*side*v,-.014+.081*v,.024-.017*v+.0199*w+.00187*sin(t*PI)];
    },.00143,5,false,5);
  }
}
function kitten(k){
  const {g,s,base,mount,p,cord}=k;
  const peach=down('#f58371'),fluff=finish('plush','#ffe7c2');
  const tiger=finish('velvet','#a64e23'),brown=floss('#55312c'),milk=floss('#ffdfad');
  const collar=band(k,finish('knit','#63b5a6'),.205,.062,.009,0,-.008,2.4,.17);
  cord(milk,t=>collar(tau*t,.07),.0042,88,true);
  k.stitch(milk,t=>collar(tau*t,.814,.0016),67,.00154);
  // A bell hangs on a doubled knit keeper near the outer ankle.
  const tag=seat(k,s*1.339,.212,.022,-s*.119);
  const gold=finish('brass','#f2b348');
  const loop=(u,v)=>p(1.341*s+.102*(u-.5),.205+.053*v,.0194+.0039*sin(PI*v));
  k.patch(finish('weave','#438f86'),loop,6,10,.0063);
  k.stitch(milk,t=>loop(.125+.75*t,.76),3,.00145);
  k.stitch(milk,t=>loop(.125+.75*t,.65),3,.00145);
  ring(tag,gold,[0,-.006,.008],.0126,.00279,22);
  strand(tag,finish('weave','#468d84'),[[0,.02,-.002],[0,.012,.008],[0,.006,.01],[0,.002,.004],[0,.009,-.003]],.0047,14,false,8);
  bead(tag,gold,[0,-.042,.011],.031,.029,.027,24);
  const belt=ring(tag,gold,[0,-.043,.011],.031,.00263,30);
  belt.rotation.x=PI*.5;belt.scale.y=.898;
  bead(tag,brown,[0,-.055,.035],.00461,.00441,.00269,10);
  strand(tag,brown,t=>[0,-.056-.014*t,.011+.027*sqrt(1-((.014+.014*t)/.029)**2)],.00144,9);
  const f=toe(k,base,.214,.126,.184,.169,.247);
  for(const side of sides){
    const ear=mount([side*.117,.24,.308],[-.31,.46*side,-.06*side]);
    kittenEar(ear,side,base,peach);
    const grin=t=>f.front(side*(.052+.054*t),.174+.014*sin(PI*t),.00307+.00387*sin(PI*t));
    strand(g,brown,grin,t=>.00451+.00217*sin(PI*t),18,false,8);
    for(const t of [0,1])puff(g,brown,grin(t),[.0046,.0046,.0046],undefined,10);
    puff(f.place(.028*side,.136,.008),fluff,[0,0,0],[.052,.032,.023]);
    blush(f.place(.123*side,.143,.006),peach,.025,.014,.009);
    for(const i of [-1,1]){
      strand(g,brown,t=>f.front(side*(.125+.048*t),.145+.0084*i*(1+.777*t),.00012+.01652*(1-t*t)),
        t=>.00334-.00159*t,12);
      bead(g,brown,f.front(side*.124,.145+.0084*i,.016),.00332,.00332,.00332,9);
    }
    tube(g,brown,[
      f.front(0,.145,.035),f.front(.012*side,.128,.034),f.front(.028*side,.127,.033),
      f.front(.036*side,.132,.032)
    ],.0036);
  }
  embroideredNose(f.place(0,.154,.034),finish('satin','#b94e41'),[0,0,0],.019,.013,.009,floss('#d9735b'));
  // The ginger stripes taper as they pass down over the brow.
  for(const i of [-1,0,1]){
    const blaze=(u,v)=>{
      const x=(.05+.029*v)*i+(u-.5)*(.006+.024*sin(PI*v*.84));
      const y=.213+.014*abs(i)+v*(.073-.026*abs(i))+.002*(2*u-1)**2;
      return f.front(x,y,.0056+.0019*sin(PI*u)-.008*v**5);
    };
    k.patch(tiger,blaze,8,16,.006,.052,.12);
    for(const edge of [.19,.81])k.stitch(floss('#e49151'),t=>blaze(edge,.145+.69*t),5,.00126);
  }
  // One striped tail, curling from the heel onto the outer side.
  const tail=[
    [3.12,.139],[2.84,.112],[2.52,.102],[2.18,.134],[1.94,.184],
    [1.78,.177],[1.70,.132],[1.8,.111],[1.88,.128]
  ].map(([a,h])=>new T.Vector3(...p(a*s,h,.014)));
  const line=new T.CatmullRomCurve3(tail);
  const tailBand=(a,b,mat,r,n)=>{
    const sub=new T.CatmullRomCurve3(Array.from({length:n+1},(_,i)=>line.getPointAt(a+(b-a)*i/n)));
    sizeUV(put(g,new T.TubeGeometry(sub,n,r,12),mat),sub.getLength(),tau*r);
  };
  tailBand(0,1,base,.024,60);
  puff(g,base,tail[0].toArray(),[.024,.024,.024]);
  for(const t of [.081,.22,.36,.495,.639,.784])tailBand(t,t+.057,tiger,.027,7);
  tailBand(.905,1,fluff,.026,10);
  puff(g,fluff,tail.at(-1).toArray(),[.026,.026,.026]);
  // Embossed kitten paw on the inner quarter.
  const paw=seat(k,-1.84*s,.145,.005,.29*s);
  puff(paw,fluff,[0,-.013,0],[.037,.025,.009]);
  for(let i=-1;i<=1;i++)puff(paw,fluff,[.029*i,.029-.009*abs(i),0],[.011,.015,.009]);
  const pad=new T.Group();pad.position.y=-.013;paw.add(pad);
  blanket(pad,floss('#ce8751'),[.037,.025,.009],13,0,tau,.00137);
}

function lily(k){
  const {s,g,base,mount,p,cord}=k;
  const leaf=rubber('#248461'),lime=rubber('#d4e877'),dark=rubber('#174d42');
  const pollen=rubber('#f8b628'),bloom=rubber('#ffeedc'),pink=rubber('#fb9684');
  const welt=band(k,leaf,.22,.066,.01,0,.005);
  cord(dark,t=>welt(tau*t,.894,.00087),.0027,92,true);
  cord(lime,t=>welt(tau*t,.26,.001),.005,76,true);
  // A curved underlip is bonded to the front of the waterproof vamp.
  const chin=(u,v)=>{
    const a=(2*u-1)*1.267;
    return p(a,.061+v*(.002+.049*cos(a*1.216)**2),.012-.011*(a/1.267)**6);
  };
  k.patch(lime,chin,48,9,.012);
  cord(leaf,t=>chin(t,1),.0055,46);
  cord(rubber('#e5f590'),t=>chin(.25+.5*t,.69),.0023,36);
  for(const side of sides){
    const orbit=mount([side*.099,.234,.318],[-.23,.27*side,0]);
    puff(orbit,base,[0,0,0],[.072,.074,.063],undefined,32);
    puff(orbit,rubber('#fffbe4'),[0,.005,.037],[.056,.057,.031],undefined,24);
    eye(mount([side*.110,.249,.38],[-.24,.26*side,0]),.027,'#1b3935');
    const cheek=seat(k,.616*side,.139,.006,-side*.141);
    puff(cheek,pink,[0,0,0],[.027,.014,.01]);
    for(const i of [-1,0,1]){
      const q=.0104*i;
      strand(cheek,rubber('#ffb294'),t=>[q-.0028+.0056*t,(t-.5)*.012,.0099-.00096*abs(i)],.00112,6);
    }
    const nostril=seat(k,side*.104,.177,.0038,-.28*side);
    bead(nostril,leaf,[0,0,0],.005,.0078,.0032,13);
    bead(nostril,dark,[0,.00062,.0024],.0032,.005,.00169,11);
  }
  const smile=t=>p((t-.5)*.81,.137+.021*(2*t-1)**2,.00359);
  cord(dark,smile,.005,30);
  for(const t of [0,1])puff(g,dark,smile(t),[.006,.006,.006],undefined,8);

  // The lily and folded pads sit only on the outside of the shoe.
  const flower=mount(p(1.62*s,.155,.016),[-.018,s*PI*.5,-.12*s]);
  for(const side of sides){
    puff(flower,leaf,[side*.055,-.02,-.004],[.042,.025,.01],[0,0,side*.26]);
    strand(flower,lime,[[.034*side,-.024,.005],[side*.061,-.02,.006],[side*.083,-.014,.002]],.00219,12);
    for(const n of sides)for(const j of [0,1]){
      strand(flower,lime,t=>[side*(.047+.013*j+.012*t),-.021+.002*j+.005*t+n*.011*t,.006-.0021*t],
        t=>.00157-.00091*t,7);
    }
  }
  for(let j=0;j<7;j++){
    const a=tau*j/7;
    puff(flower,bloom,[sin(a)*.029,cos(a)*.029,.009],[.014,.025,.01],[0,0,-a]);
    strand(flower,rubber('#ffcf85'),t=>[sin(a)*(.019+.02*t),cos(a)*(.019+.02*t),.0188-.001*(2*t-1)**2],.00131,6);
  }
  puff(flower,pollen,[0,0,.021],[.021,.021,.013]);
  for(let i=0;i<7;i++){
    const a=tau*i/7;
    bead(flower,bloom,[.0128*sin(a),.0128*cos(a),.0311],.00197,.00197,.00186,8);
  }
  // A little cluster of moulded water beads, with a darker foot and a
  // glazed cap. Preserve an opaque rubber silhouette even in GLB exports.
  const water=finish('cloisonne','#90ddb5'),flash=finish('enamel','#ebffdc');
  for(const [a,y,r] of [[.893,.177,.011],[1.058,.128,.0163],[1.165,.148,.0072],
      [2.132,.169,.017],[2.293,.119,.0114],[2.395,.158,.00764],[2.585,.183,.011]]){
    const drop=seat(k,s*a,y,.0015,-.32*s);
    const foot=bead(drop,leaf,[0,0,-.002],r*1.087,r*1.09,r*.42,12);
    shade(foot,(x,y)=>.92+.093*y);
    const cap=bead(drop,a===2.132||a===1.058?lime:water,[0,0,0],r,r*1.068,r*.665,16);
    shade(cap,(x,y)=>.941-.204*y);
    bead(drop,flash,[-r*.261,r*.434,r*.557],r*.187,r*.241,r*.088,9,[0,0,-.39]);
  }
  const pull=(u,v)=>p(PI+(u-.5)*.316,.134+.147*v,.013+.032*sin(PI*v));
  k.patch(leaf,pull,12,18,.012,.118,.214);
  for(const u of [.22,.78])cord(lime,t=>pull(u,t),.003,18);
  const snap=seat(k,PI,.15,.025);
  ring(snap,leaf,[0,0,.005],.0174,.0039);
  bead(snap,pollen,[0,0,.008],.0148,.0148,.0065,18);
  bead(snap,bloom,[-.0043,.0032,.0137],.00282,.00314,.0015,9);
  for(let i=-3;i<=3;i++){
    const h=i*.013;
    strand(k.g,leaf,t=>chin(.5+h,(.169+.22*t)*(1-.23*abs(i)/3)),.00139,6);
  }
}

// Two tapered panels meet along the raised fold of each bamboo leaf.
function bamboo(k,a,y,direction,l,w){
  const {s,p,patch,cord}=k;
  const tint=finish('satin','#78ad4a'),deep=down('#298360');
  const da=s*direction;
  const fold=(u,t)=>{
    const bend=sin(PI*t),r=w*(.06+.94*bend);
    const turn=a*s+da*t*l*2.8;
    const rise=y+l*(.55*t+.16*bend);
    return p(turn+u*r*2.6,rise-u*r*da,.018+.009*bend-.007*abs(u)*bend);
  };
  for(const half of [-1,1])patch(half>0?tint:deep,(u,v)=>{
    return fold(u+(half-1)/2,l>0?v:1-v);
  },4,15,.005,.033,.184);
  const rib=floss('#cbe780');
  cord(rib,t=>fold(0,t),.00214,18);
  for(const sign of sides)for(let j=0;j<3;j++){
    strand(k.g,rib,t=>fold(sign*.87*t,.144+.194*j+.184*t),t=>.00136-.00083*t,8);
  }
}
function bambooBoot(k){
  const {s,mount,p,base,cord}=k;
  const plush=finish('plush','#252430');
  const edge=band(k,finish('ribbed','#43896d'),.216,.09,.011,.0024,.005,2.48,.25);
  const light=floss('#daecac');
  cord(light,t=>edge(tau*t,.145,.002),.0052,108,true);
  k.stitch(light,t=>edge(tau*t,.826,.0012),64,.0019);
  // Paired leaves picked out in lighter yarn round the cuff.
  for(let j=0;j<13;j++){
    const a=.977+(tau-1.954)*j/12;
    for(const side of sides)strand(k.g,light,t=>edge(a+side*.055*t,.39+.249*t,.0012),
      t=>.00094+.00295*sin(PI*t),9);
  }
  heel(k,plush,floss('#a4cb9c'),.065,.231,.2);
  const f=toe(k,base,.209,.14,.174,.182,.258);
  for(const side of sides){
    const ear=mount([side*.132,.26,.325],[-.32,.49*side,-.35*side]);
    puff(ear,plush,[0,0,0],[.06,.056,.037],undefined,28);
    const thread=floss('#705966');
    blanket(ear,thread,[.06,.056,.037],17,.085,PI-.085,.00164);
    const inside=new T.Group();ear.add(inside);inside.position.set(0,.005,.0272);
    puff(inside,down('#48383e'),[0,0,0],[.0367,.0308,.0116],undefined,22);
    blanket(inside,thread,[.0367,.0308,.0116],14,0,tau,.00156);
    const patch=f.place(side*.079,.186,.004,.598*side);
    puff(patch,plush,[0,0,0],[.04,.058,.018],undefined,26);
    blanket(patch,floss('#504458'),[.04,.058,.018],18,0,tau,.00144);
    eye(f.place(.071*side,.194,.026),.018,'#160f1c');
    blush(f.place(.117*side,.14,.007),finish('satin','#ed908d'),.021,.011,.009);
    const paw=mount(p(side*1.423,.127,s===side?.004:-.012),[-.53,0,0]);
    puff(paw,plush,[0,0,0],[.025,.047,.087],undefined,26);
    if(side===s)for(const j of [-1,0,1]){
      strand(paw,floss('#866573'),t=>{
        const z=-.041+.036*t,y=j*.016;
        return [side*.025*sqrt(1-(y/.047)**2-(z/.087)**2),y,z];
      },.00218,8);
    }
  }
  muzzle(k,f,down('#fff7e8'),finish('satin','#211f29'),.157,.048);
  const stem=floss('#567e39');
  cord(stem,t=>p(s*(1.53+1.18*t),.105+.06*t+.015*sin(PI*t),.015),.0052,28);
  bamboo(k,1.702,.124,-1,.134,.028);
  bamboo(k,1.845,.13,1,.117,.022);
  bamboo(k,2.293,.153,1,.114,.023);
  bamboo(k,2.122,.147,1,-.083,.018);
  for(const a of [1.827,2.28]){
    const y=a<2?.131:.154;
    for(const sign of sides)cord(floss('#d5dc72'),t=>p(s*(a-.013*t+.0097*sign),y-.008+.016*t,.017+.004*sin(t*PI)),.00208,7);
  }
}

export const cozy={
  cub:{name:'蜂蜜熊绒鞋',upper:()=>finish('teddy','#da984e'),
    inside:["terry","#ffe8c5","#fae2bc"],shape:'puff',
    sole:'#a25f32',edge:'#f4bc6c',tread:'#6d3f2b',thread:cream,make:bear},
  penguin:{name:'企鹅雪地鞋',upper:()=>finish('plush','#2a435d'),
    inside:["terry","#dcebef","#b5d8e6"],shape:'boot',
    sole:'#bbe3ec',edge:'#e0f6fb',tread:'#4a778c',thread:'#f7fcf4',make:snow},
  tabby:{name:'橘猫棉拖',upper:()=>finish('plush','#efa255'),
    inside:["terry","#ffe9c1","#ffe1ad"],shape:'flat',
    sole:'#ffe0a7',edge:'#e99951',tread:'#ad6938',thread:'#af6e48',make:kitten},
  frog:{name:'青蛙套鞋',upper:()=>finish('moulded','#76c26b'),
    inside:["jersey","#c9e596","#3d9261","#eaf896"],shape:'classic',
    sole:'#4d9873',edge:'#2f7556',tread:'#245c50',thread:false,make:lily},
  panda:{name:'熊猫竹叶鞋',upper:()=>finish('teddy','#fff7e9'),
    inside:["terry","#e0eddc","#51886c"],shape:'puff',
    sole:'#3e3c46',edge:'#242735',tread:'#2b2b31',thread:'#c7db9f',make:bambooBoot}
};

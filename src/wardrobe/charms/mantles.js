import {
  finish,floss,gilt,silk,gem,setting,T,curve,PI,TAU,sin,cos,sqrt,sides,seq,sample,group,
  feature,ball,bead,cord,hoop,gold,shine,brass,ivory,pearl,espresso,cloth,pad,leaf,
  stitch,shade,panel,sew,bloom,bow
} from "./craft.js";
import {depth,twisted,fineBand} from "./fittings.js";
import {binding,strokes,satin,mount,profile,chain} from "./needle.js";

export function foxWrap(g,worn){
  const ginger=cloth("#df6726","fur"),sun=cloth("#f48b3a","fur"),cream=cloth("#fff0d6","fur");
  const brown=cloth("#763420","velvet"),z=depth(worn);
  const edging=floss("#ffad59"),dark=floss("#853719");
  const band=(u,v)=>{
    const t=(u-.5)*TAU,s=sin(t),c=cos(t),q=v*TAU;
    const weave=.0027*sin(42*t+q*2);
    const high=.838+.044*s+.059*s*s;
    return [(.583+.084*cos(q)+weave)*s,high+.105*sin(q),c*(z+.029+.067*cos(q)+weave+.043*s*s-.029*Math.max(0,-c))];
  };
  const stole=panel(g,ginger,136,24,band,4.36,.831,true);
  shade(stole,(x,y,z,i)=>.88+.089*sin(42*(i%137)/136*TAU+3*PI*(i/137)));
  for(const v of [.863,.924])cord(g,edging,seq(148,u=>band(u,v)),.006,true,165);
  const seam=u=>{
    const [x,y,z]=band(u,.894);
    return [x*1.009,y-.004,z*1.009];
  };
  stitch(g,floss("#ffd299"),seam,119,.0033);
  // A narrow row of diagonal stitches descends into the plush pile.
  binding(g,floss("#f9a44b"),(t,v)=>{
    const [x,y,z]=band(t,.861+.065*v);
    return [x*1.011,y-.004,z*1.011];
  },172,.00246,.69);
  // A curved plush tail with a separate cream tip and a diagonal fur seam.
  const tailStart=g.children.length;
  const path=new T.CatmullRomCurve3([[.454,.866,z-.057],[.323,.761,z+.049],[.211,.626,z+.098],[.06,.564,z+.105],[-.113,.559,z+.116],[-.265,.463,z+.104]].map(p=>new T.Vector3(...p)));
  const at=(u,t)=>{
    const a=TAU*u,p=path.getPoint(t),v=path.getTangent(t);
    const w=.111*sin(PI*t)**.61;
    const side=new T.Vector3(-v.y,v.x,0).normalize();
    const n=new T.Vector3().crossVectors(v,side).normalize();
    return p.addScaledVector(side,cos(a)*w).addScaledVector(n,sin(a)*.728*w).toArray();
  };
  for(const tip of [false,true]){
    const tail=panel(g,tip?cream:ginger,48,26,(u,v)=>{
      const mid=.605+.041*sin(TAU*u*5);
      return at(u,tip?mid+(1-mid)*v:mid*v);
    },.85,.92,true);
    shade(tail,(x,y,z,k)=>.92+.09*cos(k%49/48*TAU*5));
  }
  // The tip is joined with a blanket stitch. Direct each tuft down
  // the curve of the tail, rather than straight out along a normal.
  binding(g,floss("#f5c089"),(t,v)=>{
    const x=.605+.041*sin(TAU*t*5);
    const p=at(t,x+.025*(2*v-1)),m=path.getPoint(x);
    return p.map((value,j)=>value+(value-m.getComponent(j))*.072*sin(PI*v));
  },51,.0024,.47);
  for(let zone=0;zone<2;zone++){
    const wisps=seq(92,(t,j)=>sample(4,v=>{
      const u=j*.618034+.004*v,x=zone?.656+.208*t:.223+.272*t;
      const pt=x+v*(.039+.017*sin(17*j));
      const p=at(u,pt),m=path.getPoint(pt);
      const h=.009+.104*sin(.791*PI*v);
      return p.map((value,k)=>value+(value-m.getComponent(k))*h);
    }));
    strokes(g,zone?floss("#fff6e0"):floss("#f38233"),wisps,j=>.00168+.00041*sin(31*j));
  }
  // Only the tail, seam and loose tufts can slide past the fixed fox head.
  g.userData.foxTail=[path.points[1].toArray(),path.points.at(-1).toArray()];
  for(const part of g.children.slice(tailStart))part.traverse(o=>{if(o.isMesh)o.userData.foxTail=true});
  const head=group(g,[-.193,.739,z+.132],[-.087,-.08,.173]);
  for(const s of sides){
    const ear=group(head,[s*.12,.084,-.009],[0,.13*s,-s*.467]);
    const outline=[[0,.131],[-.042,.092],[-.07,-.023],[.002,-.055],[.062,-.009],[.042,.088]];
    pad(ear,brown,outline,.031,38,8);
    pad(group(ear,[0,0,.023],[0,0,0],.731),cloth("#ffdcad","velvet"),outline,.019,38,7);
    for(const v of sides)stitch(ear,edging,t=>[v*(.01+.039*t),.084-.103*t,.038-.006*(2*t-1)**2],6,.002);
    strokes(ear,floss("#fff4cd"),seq(8,(t,i)=>sample(5,v=>[
      (t-.44)*(.043+.012*v),.002+(.033+.026*sin(t*PI)+.011*sin(i*23))*v,
      .037+.014*sin(.77*PI*v)-.009*v
    ])),.00256);
  }
  const dome=profile(pad(head,sun,[[0,.135],[-.126,.096],[-.183,.019],[-.191,-.038],[-.096,-.115],[0,-.146],[.096,-.115],[.191,-.038],[.183,.019],[.126,.096]],.087,72,11));
  for(const s of sides){
    const cheek=group(head,[s*.071,-.064,.062],[0,s*.36,s*.385]);
    ball(cheek,cream,[0,0,0],[.105,.056,.035]);
    const eyes=group(head,[s*.073,.009,dome(s*.073,.009)+.005],[0,.18*s,0]);
    bead(eyes,dark,[0,0,0],[.018,.021,.008],undefined,18);
    bead(eyes,espresso(),[0,0,.003],[.015,.019,.011],undefined,24);
    bead(eyes,ivory(),[-.004,.006,.013],.00355);
    bead(eyes,ivory(),[.004,-.008,.012],.00159,undefined,8);
    satin(head,floss("#ffe7bb"),(t,v)=>{
      const x=s*(.047+.036*t),y=.043+.008*sin(PI*t)+.009*(v-.5)*sin(PI*t)**.51-.006*t;
      return [x,y,dome(x,y)+.005];
    },14,.003,.00214);
    // A soft arc and tapered strands mark the change of pile at the cheek.
    strokes(cheek,floss("#ffdfa7"),seq(15,(t,i)=>sample(5,v=>{
      const x=(t-.446)*.167,y=.036-.021*(2*t-1)**2+.012*v;
      const h=.035*sqrt(Math.max(.009,1-(x/.105)**2-(y/.056)**2));
      return [x+v*s*.009,y,h+.005+.004*sin(v*PI)];
    })),.00263);
    for(let j=0;j<3;j++)bead(cheek,dark,[s*(.015+j*.012),-.001+.009*(j%2),.038],.0046);
    for(const j of [-1,1]){
      const whisker=[[s*.038,.011*j,.038],[s*.069,.017*j,.037],[s*.095,.021*j,.024]];
      const line=curve(whisker);
      strokes(cheek,floss("#b86e43"),[sample(8,t=>line.getPoint(t))],.0017);
    }
    cord(head,dark,[[0,-.089,.111],[.015*s,-.104,.108],[.029*s,-.098,.108]],.0039);
  }
  bead(head,espresso(),[0,-.078,.103],[.027,.02,.019],undefined,20);
  const bell=group(head,[-.009,-.158,.088],[0,0,-.15],1.09);
  for(const s of sides){
    const loop=[[0,.016,0],[.018*s,.024,.003],[.029*s,.012,0],[.023*s,.003,.002],[0,.014,.005]];
    cord(bell,floss("#bd251c"),loop,.0055);
  }
  bead(bell,gold(),[0,.015,.009],.009);
  hoop(bell,gold(),[0,.013,0],.019,.005);
  bead(bell,gold(),[0,-.029,.007],.036,undefined,36);
  hoop(bell,shine(),[0,-.029,.007],.035,.004,[PI/2,0,0]);
  for(const s of sides){
    hoop(bell,brass(),[0,-.029+.005*s,.007],.0355,.0013,[PI/2,0,0]);
    for(let j=0;j<4;j++){
      const t=s*(.319+.32*j);
      bead(bell,shine(),[.033*sin(t),-.021,.007+.033*cos(t)],.00253,undefined,9);
    }
  }
  // The slot follows the curvature of the hollow bell.
  const foot=t=>[0,-.029-.036*cos(t),.007+.036*sin(t)];
  cord(bell,espresso(),sample(18,t=>foot((t-.5)*2.18)),.0024,false,22);
  for(const s of sides){
    bead(bell,espresso(),foot(1.05*s),.0051);
    bead(bell,brass(),[.013*s,-.015,.037],.0037);
  }
}

function strawberry(g,p,w,rotation=0){
  const a=group(g,p,[0,0,rotation],w);
  const ruby=cloth("#da2142","velvet"),green=silk("#519138");
  const outline=[[0,-.126],[-.063,-.084],[-.103,.008],[-.093,.07],[-.047,.099],[0,.09],[.047,.099],[.093,.07],[.103,.008],[.063,-.084]];
  const berry=pad(a,ruby,outline,.047,52,8);
  // This appliqué is stuffed on one side. Flatten the back where it
  // meets the bib so it never pokes through the linen lining.
  if(w>.8){
    const pos=berry.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getZ(i)<0)pos.setZ(i,pos.getZ(i)*.39);
    berry.geometry.computeVertexNormals();
  }
  const berryZ=profile(berry);
  for(let j=0;j<4;j++){
    const n=[2,3,4,3][j];
    for(let i=0;i<n;i++){
      const x=.039*(i-(n-1)*.5),y=-.078+.0352*j;
      const z=berryZ(x,y);
      const pip=group(a,[x,y,z+.001],[-1.6*y,x*3,-x*3+.124*sin(i*21+j)]);
      bead(pip,floss("#aa1632"),[0,0,0],[.0084,.013,.0037]);
      const stitch=(t,v)=>{
        const f=sin(PI*t)**.54;
        return [(.001+.009*f)*(v-.5),-.010+.02*t,.002+.0018*f];
      };
      satin(pip,floss("#ffd271"),stitch,7,.0028,.0018);
      cord(pip,floss("#fff0b4"),[[0,-.007,.0065],[.001,.001,.0073],[.0006,.008,.0057]],.0014,false,6,5);
    }
  }
  for(let i=-2;i<=2;i++){
    const q=.728*i;
    const l=leaf(a,green,floss("#98cb5a"),[.002*sin(q),.092,.042],.046+.01*cos(2*q),.016,PI+q,.018);
    for(const d of sides)cord(l,floss("#75a944"),[[0,.009,.003],[.009*d,.032,.007],[.005*d,.041,.006]],.00123,false,6,5);
  }
  cord(a,green,[[0,.075,.042],[0,.105,.025],[.018,.13,.01]],.009);
  const path=curve(outline.map(([x,y])=>[x,y,0]),true);
  stitch(a,floss("#f95557"),t=>{
    const p=path.getPointAt(t),x=.955*p.x,y=.955*p.y;
    return [x,y,berryZ(x,y)+.001];
  },37,.00194);
}
export function berryBib(g,worn){
  const rose=cloth("#d13c55","check","#fff0db"),iv=cloth("#fff2d9","linen");
  const pink=cloth("#d92c4e","satin"),green=floss("#5d9342"),z=depth(worn);
  fineBand(g,rose,worn,.089,.789);
  const a=feature(g,[0,.646,z+.049],[0,0,.011]);
  const rim=(t,r=1,h=0)=>{
    const k=t*TAU,u=cos(k),v=sin(k),x=.357*u*r*(1+.075*v),y=.247*v*r;
    return [x,y+.076*(u*u-.38)*Math.max(0,v)**1.36,.004+h-.585*x*x-.042*y];
  };
  const edge=(t,r=1,h=0)=>rim(t,r+.037*cos(t*TAU*24),h);
  const doily=(u,v)=>{
    const a=edge(u,1.092),b=rim(u,.84);
    return a.map((x,i)=>x*(1-v)+v*b[i]+(i===2?.011*cos(24*u*TAU)*(1-.88*v):0));
  };
  const pleat=panel(a,rose,240,7,doily,4.92,.222,true);
  sew(pleat,.018,{steps:4});
  cord(a,pink,seq(240,t=>doily(t,0)),.006,true,266);
  // Individual rows of cotton picots are connected at the outermost
  // edge. The negative space between cotton and gingham stays open.
  const lace=floss("#fff5df");
  const loops=seq(72,(t,i)=>sample(12,v=>{
    const k=(i+v)/72,p=doily(k,0);
    const u=.0185*sin(v*PI);
    return [p[0]+u*cos(k*TAU),p[1]+u*sin(k*TAU),p[2]+.002+.002*sin(v*TAU)];
  }));
  strokes(a,lace,loops,.00277);
  for(let j=0;j<24;j++)bead(a,lace,loops[3*j+1][6],.0046,undefined,8);
  const clothFace=panel(a,iv,128,12,(u,v)=>rim(u,1-v*.998,.016+.01*v),2.7,.41,true);
  // Keep the grain parallel on the flat centre of the bib.
  const {position:p,uv}=clothFace.geometry.attributes;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*1.4,p.getY(i)*1.4);
  sew(clothFace,.027,{lining:.79,steps:4});
  cord(a,iv,seq(132,t=>rim(t,1,.015)),.011,true,150);
  cord(a,iv,seq(160,t=>rim(t,.841,-.02)),.0054,true,176);
  stitch(a,floss("#bc5154"),t=>rim(t,.797,-.012),53,.00277);
  chain(a,floss("#d9505b"),t=>rim(t,.929,.019),77,.0036,.0012,.00187);
  stitch(a,lace,t=>rim(t,.881,.02),78,.00211);
  const stem=sample(27,t=>[.441*(t-.5),-.038-.107*sin(t*PI),.027-.024*(2*t-1)**2]);
  cord(a,green,stem,.004);
  const sprig=curve(stem);
  chain(a,floss("#a6b853"),t=>sprig.getPointAt(t).toArray(),30,.0039,.002,.00167);
  for(let i=2;i<26;i+=2){
    const [x,y,z]=stem[i];
    const d=i%4===0?1:-1;
    bead(a,floss("#7aaf46"),[x+.002*d,y-.009,z+.002],[.013,.0052,.004],[0,0,.81*d+.66*(2*i/27-1)],14);
  }
  for(const s of sides){
    for(const j of [0,1]){
      const x=s*(.156+.057*j);
      leaf(a,silk("#74a940"),floss("#c9cf68"),[x,-.108+j*.048,.022-.012*j],.076,.022,-s*(.401+1.32*j));
    }
    const daisy=bloom(a,silk("#fffbeb"),gilt(),[.21*s,.013,.017],.063,6,s*.38);
    const rays=seq(18,(t,j)=>sample(5,v=>{
      const theta=TAU*t+(j%3===0?.06:j%3===1?-.108:.182),r=.016+v*(j%3===0?.03:.015);
      return [r*cos(theta),r*sin(theta),.012+.005*sin(v*PI)];
    }));
    strokes(daisy,floss("#f0c57d"),rays,.00165);
    for(let j=0;j<7;j++)bead(daisy,floss("#e5a31c"),[.012*cos(TAU*j/7),.012*sin(TAU*j/7),.023],.0052,undefined,10);
    bead(daisy,floss("#ffd65a"),[0,0,.025],.0087);
    strawberry(a,[s*.142,.087,.029],.525,-s*.41);
  }
  strawberry(a,[0,-.01,.042],1.086,.146);
  bow(a,pink,floss("#ffe5cf"),[0,.165,.053],.477,-.026);
  hoop(a,gold(),[0,.165,.091],.019,.0034);
  for(let j=0;j<12;j++)bead(a,shine(),[.019*cos(j*PI/6),.165+.019*sin(j*PI/6),.094],.0031,undefined,10);
  bead(a,pearl(),[0,.165,.095],.016,undefined,24);
}

function capeShell(g,worn,fabric,winter){
  const z=depth(worn),scallops=winter?12:16;
  const cut=(u,v,h=0)=>{
    const gap=(winter?.025:.014)+(winter?.172:.04)*v**1.56;
    const t=gap+(TAU-2*gap)*u,x=sin(t),c=cos(t);
    const ease=worn?.066:0;
    const fan=1-(1-v)**3;
    const ripple=.016*cos(scallops*t),d=(.012+ripple)*v;
    const w=.449+(.354+ease)*fan+d;
    const r=z-.104+.165*(1-(1-v)**4)+d;
    const back=Math.max(0,-c),front=Math.max(0,c);
    const length=winter?.408+.069*back**3-.049*front**6:.313+.023*c*c;
    const lift=.087*x*x*(1-v**4)+ease*(1-v)**3;
    const hem=(winter?.013:.043)*cos(scallops*t)*v**4;
    return [x*(w+h),.99+lift+.05*sin(PI*v)-length*v+hem+.028*x*x*v,c*(r+h)+.042*x*x*v];
  };
  const shell=panel(g,fabric,192,22,(u,v)=>cut(u,1-v),5.7,.72);
  shade(shell,(x,y,z,i)=>.89+.09*cos(TAU*scallops*(i%193)/192)-.24*Math.max(0,y-.772)/.31);
  sew(shell,.037,{lining:.61,roll:.734});
  for(const s of [0,1]){
    cord(g,fabric,sample(33,t=>cut(s,t,.002)),winter?.012:.007,false,41);
  }
  return cut;
}

// Each eyelet returns to the actual curved seam, so there are clear
// openings underneath the collar rather than holes painted on a strip.
function laceHem(g,cut){
  const linen=floss("#fff0cc"),thread=floss("#b5ce91");
  const point=(u,v,h=0)=>{
    const p=cut(u,1,.003+h);
    p[1]-=v;return p;
  };
  const openings=[],twists=[],crosses=[];
  const n=96;
  for(let i=0;i<n;i++){
    const scale=.033+.009*cos(TAU*(i+.5)/6+PI);
    const loop=(v,d=0)=>{
      const bow=sin(v*PI);
      return point((.5+i-.48*cos(PI*v))/n,.001+scale*bow+d*cos(6*PI*v),d*sin(6*PI*v));
    };
    openings.push(sample(10,v=>loop(v)));
    twists.push(sample(13,v=>loop(v,.0031)));
    crosses.push(sample(4,v=>point((i+.03+.061*v)/n,-.013+.022*v,.0042*sin(PI*v))));
    if(i%3===1){
      hoop(g,linen,loop(.5),.006,.0022,[0,TAU*(i+.5)/n,0],14);
      bead(g,pearl(),point((i+.5)/n,scale+.002,.003),.0058,undefined,9);
    }
  }
  strokes(g,linen,openings,.0044);
  strokes(g,thread,twists,.00152,4);
  strokes(g,linen,crosses,.00288,4);
}

function sprigs(g,panelCut){
  const stalk=floss("#92be79"),sprout=floss("#d1e79d"),cream=floss("#ffefd6");
  const vine=t=>.34+.069*cos(16*TAU*t);
  cord(g,stalk,sample(260,t=>panelCut(t,vine(t),.003)),.00335,false,268,5);
  const leaves=[],centres=[],buds=[];
  for(let j=0;j<16;j++){
    const u=(j+.5)/16;
    for(const s of sides){
      for(let k=0;k<2;k++){
        const d=k?1:-1;
        const root=u+s*(.008+.009*k),base=vine(root);
        const point=(t,v)=>{
          const w=(v-.5)*sin(PI*t),h=.004+.0035*sin(PI*v);
          return panelCut(root+s*(.008*t-.0045*w*d),base+.128*d*t+.09*w,h);
        };
        for(let i=0;i<8;i++)leaves.push(sample(3,v=>point((i+.5)/8,v)));
        centres.push(sample(7,t=>point(t,.5)));
      }
    }
    const y=vine(u)+.128;
    centres.push(sample(6,t=>panelCut(u,vine(u)+.129*t,.004)));
    for(let i=0;i<5;i++){
      const q=TAU*i/5;
      buds.push(sample(10,v=>{
        const a=sin(PI*v),b=.245*sin(TAU*v);
        return panelCut(u+.006*(a*sin(q)+b*cos(q)),y+.123*(a*cos(q)-b*sin(q)),.005+.004*a);
      }));
    }
    bead(g,gilt(),panelCut(u,y,.008),.0072,undefined,10);
  }
  strokes(g,sprout,leaves,.0031,4);
  strokes(g,stalk,centres,.00162);
  strokes(g,cream,buds,.00315);
}

export function lilyCollar(g,worn){
  const green=cloth("#57936f","cotton"),mint=floss("#b7dc97"),cream=cloth("#fff4e0","linen");
  const goldThread=gilt(),z=depth(worn),white=cloth("#fff7e9","satin");
  const cut=capeShell(g,worn,cream,false);
  const panelCut=(u,v,h=0)=>cut(u,.098+(.597+.057*cos(8*TAU*u))*(1-v),.023+h);
  const yoke=panel(g,green,144,15,(u,v)=>panelCut(u,v),5,.434);
  sew(yoke,.028,{steps:5,lining:.63});
  cord(g,mint,sample(176,t=>panelCut(t,0)),.009,false,180);
  for(const side of [0,1]){
    cord(g,green,sample(24,t=>panelCut(side,t,.001)),.0078);
    stitch(g,mint,t=>panelCut(side===0?.003:.997,t,.004),11,.0023);
  }
  stitch(g,goldThread,t=>panelCut(t,.116,.002),122,.0027);
  sprigs(g,panelCut);
  laceHem(g,cut);
  stitch(g,mint,t=>panelCut(t,.909,.003),132,.0023);
  cord(g,green,sample(240,t=>cut(t,1)),.008,false,250);
  stitch(g,goldThread,t=>cut(t,.937,.003),168,.0032);
  for(let i=0;i<16;i++){
    const t=(i+.5)/16;
    const p=cut(t,.876,.011);
    const b=group(g,p,[-.11,(t-.5)*TAU+PI,0]);
    for(const s of sides){
      bead(b,floss("#589458"),[s*.017,0,0],[.02,.009,.005],[0,0,s*.573]);
      cord(b,mint,[[0,-.006,.004],[s*.017,0,.005],[s*.031,.009,.004]],.0014);
    }
    hoop(b,goldThread,[0,.002,.005],.013,.0026);
    bead(b,pearl(),[0,.002,.007],.011,undefined,16);
  }
  // Little bells have a flared open mouth, individual petals and a
  // suspended gold stamen. They hang on separate arched stems.
  for(const s of sides){
    const spray=group(g,[s*.115,.824,z+.102],[-.032,s*.113,s*.084]);
    leaf(spray,silk("#54864d"),floss("#b3d87b"),[0,.029,0],.249,.046,-s*1.862,-.08);
    leaf(spray,mint,goldThread,[0,.013,.016],.184,.041,-s*2.22);
    const stem=sample(22,t=>[s*.26*t,.016+.038*sin(PI*t)-.144*t**1.7,.019-.053*t*t]);
    cord(spray,floss("#6e9e51"),stem,.006);
    for(const [i,j] of [5,12,19].entries()){
      const p=stem[j],bell=group(spray,p,[0,0,-s*(.24-i*.09)],1-i*.094);
      const branch=[[0,0,0],[s*.031,-.024,.029],[s*.022,-.086,.047]];
      cord(bell,floss("#679354"),branch,.0057);
      const flower=group(bell,branch.at(-1),[-.17,.03,s*.133]);
      const at=(t,v)=>{
        const q=TAU*t,w=.011+.036*(1-v)**.477+.009*(1-v)**7;
        return [w*sin(q),.061*v-.014*(1-v)**3*cos(5*q),w*cos(q)];
      };
      const petal=panel(flower,white,50,10,at,.44,.111,true);
      shade(petal,(x,y,z,k)=>.99+.052*cos(TAU*5*(k%51)/50)-y*2.7);
      sew(petal,.006,{radial:true,steps:4});
      cord(flower,floss("#f9deab"),seq(50,t=>at(t,0)),.0021,true,55,5);
      const flutes=seq(10,t=>sample(7,v=>{
        const [x,y,z]=at(t,.08+.88*v);
        return [1.019*x,y,z*1.019];
      }));
      strokes(flower,floss("#fff9e4"),flutes,.00174);
      for(const side of sides){
        const p=[.016*side,-.014,.015];
        cord(flower,goldThread,[[0,.039,0],[.009*side,.008,.012],p],.00225,false,7,5);
        bead(flower,gilt(),p,[.0059,.009,.0058],undefined,12);
      }
      hoop(flower,goldThread,[0,.06,0],.014,.004,[PI/2,0,0]);
      bead(flower,gold(),[0,-.014,.006],.0132);
      cord(flower,goldThread,[[0,.042,0],[0,-.01,.006]],.005);
    }
  }
  bow(g,silk("#388364"),goldThread,[0,.837,z+.136],.482,.04);
  hoop(g,gold(),[0,.837,z+.175],.026,.004);
  bead(g,pearl(),[0,.837,z+.178],.027,undefined,20);
}

// Lay the embroidery directly on the cut. A rigid ornament tangent
// to the cape would float at the top and disappear into the lower fold.
function frost(g,cut,u,size,m){
  const point=(s,t)=>new T.Vector3(...cut(s,t,.01));
  const du=point(u+.001,.55).sub(point(u-.001,.55)).multiplyScalar(500);
  const dv=point(u,.551).sub(point(u,.549)).multiplyScalar(500);
  const normal=dv.clone().cross(du).normalize();
  const width=du.length(),length=dv.length();
  const at=(x,y,h=0)=>cut(u+x*size/width,.55-y*size/length,.009+h);
  for(let i=0;i<6;i++){
    const q=i*TAU/6+.052,c=cos(q),s=sin(q);
    const twig=(x,y,h=0)=>at(x*c-y*s,y*c+x*s,h);
    cord(g,m,sample(7,t=>twig(0,.088*t)),.0052*size,false,8,6);
    for(const d of sides)for(const h of [.027,.051]){
      cord(g,m,sample(3,t=>twig(.018*d*t,h+.021*t)),.0038*size,false,4,5);
    }
    const needle=sample(7,t=>twig(.0028*sin(t*PI),.008+.076*t,.004*size));
    strokes(g,floss("#fff9ed"),[needle],.00194*size,4);
    for(const d of sides){
      const twigTip=sample(5,t=>twig(.0096*d*sin(t*PI),.057+.03*t,.0021*size));
      strokes(g,m,[twigTip],.00224*size);
    }
    bead(g,pearl(),twig(0,.088),.0068*size,undefined,8);
  }
  cord(g,m,seq(22,t=>at(.022*cos(t*TAU),.022*sin(t*TAU),.001)),.0033*size,true,24,6);
  const setting=group(g,at(0,0,.003));
  setting.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
  const crystal=finish("stone","#8dccfc");
  if(size<.6)mount(setting,crystal,[0,0,.002],.019*size,1,0,6);
  else{
    hoop(setting,finish("nickel","#deeaff"),[0,0,.001],.017*size,.0035*size,undefined,18);
    gem(setting,crystal,[0,0,.002],.015*size,1,undefined,9);
  }
}
export function snowMantle(g,worn){
  const blue=cloth("#5880ba","wool"),lace=cloth("#fff7f0","fur"),silver=finish("bullion","#e4f4ff");
  const fleece=cloth("#fbf3e8","fur"),edge=floss("#b9daff"),z=depth(worn);
  const cut=capeShell(g,worn,blue,true);
  const trim=(u,v)=>cut(u,1-.199*v,.024+.019*sin(v*PI));
  const face=panel(g,fleece,170,8,trim,5,.134);
  shade(face,(x,y,z,i)=>.96+.085*sin(90*TAU*(i%171)/170));
  sew(face,.047,{steps:5});
  for(const v of [.759,.727])cord(g,edge,sample(172,t=>cut(t,v,.006)),.0046,false,192);
  // Follow the scallops of the wool with couched silver thread. A row
  // of staggered fur tips overlaps the seam of the shearling band.
  const border=t=>cut(t,.264+.046*cos(t*TAU*12),.007);
  cord(g,silver,sample(206,border),.0039,false,229);
  stitch(g,edge,t=>cut(t,.216+.046*cos(t*TAU*12),.006),159,.00217);
  const tufts=seq(224,(t,i)=>sample(4,v=>{
    const f=t+(.00081+.00061*sin(9*i))*v,b=.08+.068*cos(19*i);
    const p=trim(f,.856+v*(.128+b));
    p[1]+=.008*v;
    p[0]+=.017*sin(TAU*t)*v;
    p[2]+=.017*cos(TAU*t)*v;
    return p;
  }));
  strokes(g,lace,tufts,i=>.00226+.00053*cos(i*34),4);
  for(const u of [0,1]){
    const band=panel(g,fleece,8,22,(s,v)=>cut(u===0?.014*s:1-.014*(1-s),1-v,.026+.012*sin(PI*s)),.17,.59);
    sew(band,.042,{steps:5});
  }
  // Sew a crystal to each fold, with smaller accents at the spaces
  // between. Back and front are finished equally for the turntable.
  for(let i=0;i<12;i++){
    const t=(i+.5)/12;
    frost(g,cut,t,i===5||i===6?.93:.795,silver);
    if(i>0){
      const u=i/12;
      for(const v of [.435,.55,.649])bead(g,pearl(),cut(u,v,.009),v===.55?.0119:.0076);
      for(const s of sides){
        const at=t=>cut(u+.0076*s*sin(PI*t),.458+.178*t,.008);
        cord(g,silver,sample(9,at),.00335,false,12,5);
        bead(g,silver,at(.5),.006,undefined,9);
      }
    }
  }
  const tails=group(g,[0,.822,z+.136]);
  for(const s of sides){
    const x0=s*.019,len=s===1?.171:.215;
    const arc=[[x0,0,-.034],[s*.074,-.047,.012],[s*.089,-.13,.025],[s*.101,-len,.029]];
    twisted(tails,arc,[silver,floss("#fff6eb")],.013,.046);
    const cap=group(tails,arc.at(-1));
    const rim=finish("nickel","#d9e6ff");
    bead(cap,rim,[0,-.009,0],[.023,.021,.023],undefined,18);
    for(const [v,r] of [[.009,.014],[-.004,.022],[-.013,.022]]){
      hoop(cap,v<0?rim:shine(),[0,v,0],r,.00375,[PI/2,0,0],24);
    }
    for(let j=0;j<12;j++)bead(cap,j%2?edge:pearl(),[.022*cos(j*PI/6),-.009,.022*sin(j*PI/6)],.00393,undefined,8);
    const pom=group(cap,[0,-.03,0]);
    ball(pom,fleece,[0,-.048,0],[.061,.063,.061]);
    for(let j=0;j<29;j++){
      const t=j*2.39996,b=2*(j+.5)/29-1,r=.054*sqrt(1-b*b);
      bead(pom,lace,[r*cos(t),-.048+.054*b,r*sin(t)],.013+.003*sin(5*j),undefined,8);
    }
  }
  const whiteGold=finish("nickel","#e4ecfc");
  hoop(tails,whiteGold,[0,0,0],.066,.010);
  bead(tails,finish("enamel","#10376d"),[0,0,0],[.061,.061,.024],undefined,40);
  hoop(tails,shine(),[0,0,.012],.056,.0034);
  setting(tails,[0,0,.01],.067,32,.0044,pearl());
  const enamel=(u,v,h)=>[(u-.5)*.32,(.55-v)*.32,.018+h];
  frost(tails,enamel,.5,.529,shine());
}

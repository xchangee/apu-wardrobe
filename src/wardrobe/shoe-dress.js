import {finish,measure} from './shoe-materials.js';
import * as T from "three";
import {put,shade,tube} from "./tailor.js";
import {panel,sew} from "./sewing.js";
import {seat as setting,bead as jewel,ring,bore,strand} from './shoe-notions.js';

const {sin,cos,PI,abs}=Math, tau=2*PI;
const mix=(a,b,v)=>a+(b-a)*v;
const gauss=(a,b,w)=>Math.exp(-(((a-b)/w)**2));
const silk=(color,gloss)=>finish("satin",color,gloss);
const calf=color=>finish("calf",color);
const thread=color=>finish("thread",color);
const pearlBead=()=>finish("nacre","#fff4e1","#e8daf1");
const goldPlate=color=>finish("brass",color);

function backStay({p,patch,stitch,low},face,thread,height,width=.11){
  const tab=(u,v,d=0)=>p(PI+(2*u-1)*(width+.032*(1-v)**4),mix(low+.003,height,v),.013+d);
  patch(face,tab,10,12,.009);
  for(const u of [.14,.86])stitch(thread,t=>tab(u,t,.001),8,.0017);
}
function topline({p,low,patch,cord,stitch},m,trim,thread,cut){
  const at=(u,v,depth=0)=>{
    const a=(u-.5)*tau;
    return p(a,mix(low+.0008,cut(a),v),.007+.002*sin(PI*v)+depth);
  };
  patch(m,at,160,13,.011,2,.34,true);
  cord(trim,u=>at(u,1,.001),.0058,160,true);
  stitch(thread,u=>at(u,.90,.0012),82,.0017);
}

// The satin bow is folded around a hollow, lenticular loop. Gather both
// sides into the wrap and hem the two short, notched ends independently.
function ballet(k){
  const {p,patch,cord,stitch}=k;
  const rose=silk("#e6828c","#ffcbcd"),pink=silk("#ffadb8","#ffeddf");
  const pale=thread("#ffe1cf"),gold=goldPlate("#dda15a");
  const blush=silk('#ffccd0','#fff1e4'),bead=pearlBead();
  const neck=a=>.131+.039*sin(a)**2+.089*(.5-.5*cos(a))**2;
  topline(k,rose,pink,pale,neck);
  backStay(k,pink,pale,.221,.092);
  for(const side of [-1,1]){
    const sash=(u,v,d=0)=>{
      const a=(u-.5)*2.03+side*.29;
      const y=.201+.067*Math.tanh(side*a*1.85)-.018*Math.max(0,side*a)**2+(v-.5)*.038;
      const tuck=T.MathUtils.smoothstep(-side*a,.32,.66);
      const end=T.MathUtils.smoothstep(side*a,1.03,1.3);
      const h=mix(y,.216+.039*v+.018*cos(a)**2,end);
      return p(a,h,.009+.006*sin(v*PI)+(side===1?.017:.003)*gauss(a,0,.43)-.023*tuck-.001*end+d);
    };
    patch(pink,sash,50,6,.009);
    for(const v of [.076,.924]){
      cord(rose,t=>sash(t,v,.0006),.00187,50);
      stitch(pale,t=>sash(.08+.859*t,.14+.72*v,.00079),33,.00121);
    }
  }
  const ankle=(u,v)=>{
    const a=1.21+(tau-2.42)*u;
    return p(a,.216+.039*v+.018*cos(a)**2,.006+.004*sin(PI*v));
  };
  patch(pink,ankle,62,6,.009);
  for(const v of [.08,.92]){
    cord(rose,t=>ankle(t,v),.00191,72);
    stitch(pale,t=>ankle(t,.14+v*.72),66,.00126);
  }
  // A soft picot return sits under the straight piping on the topline.
  const loops=78;
  cord(blush,t=>{
    const a=t*tau,scallop=.5-.5*cos(loops*a);
    return p(a,neck(a)+.0017+.0091*scallop,.005);
  },.00184,loops*6,true);
  for(const s of [-1,1]){
    const rivet=setting(k,1.258*s,.237,.015);
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      jewel(rivet,blush,[.0125*sin(a),.0125*cos(a),.002],.0066,.0104,.0039,12,[0,0,-a]);
    }
    ring(rivet,gold,[0,0,.006],.0082,.00185,22);
    jewel(rivet,bead,[0,0,.008],.0075,.0075,.00586,16);
  }
  const knot=setting(k,0,.155,.022);
  for(const side of [-1,1]){
    const wing=new T.Group();knot.add(wing);
    wing.scale.x=side;
    wing.rotation.z=side*.11;
    const tail=(u,v)=>{
      const w=2*u-1,r=1-v;
      return [.008+.05*r+w*(.014+.008*r),-.061*r+.013*w+.011*r**6*(1-abs(w)),
        .002+.011*sin(PI*r)+.003*w*w-.004*r];
    };
    sew(measure(panel(wing,rose,14,14,tail)),.005,{steps:3});
    const loop=(u,v)=>{
      const a=tau*u,h=sin(a),z=cos(a);
      const pull=.296+.697*sin(v*1.48)+.039*sin(PI*v);
      return [.008+.118*v-.011*v**5*h*h,-.046*pull*h+.004*sin(PI*v)*h,
        .007+.024*z*pull+.021*sin(v*PI)-.030*v**3
          +.009*cos(h*7.1)*(1-v)+.0047*sin(PI*v)*cos(h*4.2)];
    };
    const bow=measure(panel(wing,pink,44,20,loop,1,1,true),true);
    shade(bow,(x,y,z)=>.89+.1*cos(82*y)-.12*gauss(x,.025,.013));
    sew(bow,.004,{steps:3,lining:.42});
    const hem=finish('silk','#ffdbcb');
    strand(wing,hem,t=>loop(t,.953),.00162,46,true);
    for(const u of [.211,.789]){
      strand(wing,hem,t=>loop(u,.061+.913*t),.0013,22);
    }
    for(const edge of [0,1])tube(wing,hem,Array.from({length:9},(_,i)=>tail(edge,i/8)),.0012);
  }
  jewel(knot,rose,[0,0,.013],.026,.03,.022,20);
  // The knot is gathered into a silk rosette. Each petal curls over its
  // neighbour. The small pearl is held by the gold edge inside the rosette.
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    jewel(knot,blush,[.021*sin(a),.021*cos(a),.032],.0095,.014,.0079,14,[.25,.24,-a+.23]);
    const b=a+PI/8;
    jewel(knot,gold,[.0236*sin(b),.0236*cos(b),.036],.00255,.00255,.0023,9);
  }
  ring(knot,gold,[0,0,.038],.0154,.00238);
  jewel(knot,bead,[0,0,.042],.0135,.0135,.0116,22);
}

// Two sizes of punched eye, with a warm burnished lip and dark inset.
function eye(k,a,y,d,r,edge,well){
  const bed=setting(k,a,y,d);
  bore(bed,edge,well,r,r>.009);
}
function oxford(k){
  const {p,mat,patch,cord,stitch,low}=k;
  const leather=calf("#7b351e"),seam=thread("#d99c69"),welt=calf("#a15a33"),
    well=mat("#2b120d",.91),brass=goldPlate("#d7a466"),wax=finish("wax","#fbd8a9");
  // Perforated wing cap and heel counter. Carry the ogee all the way to
  // the waist; the dotted trim follows the cut rather than a flat projection.
  for(const back of [false,true]){
    const center=back?PI:0,span=back?1.27:1.65;
    const top=t=>{
      const x=abs(t);
      return back?.124+.048*gauss(x,0,.46)-.045*x**3:
        .13+.049*gauss(x,0,.14)+.024*gauss(x,.45,.20)-.056*x**2.6;
    };
    const path=(t,v,d=0)=>p(center+t*span,mix(low+.001,top(t),v),.008+d);
    // Pinking is cut through a separate backing strip, just behind the
    // polished outer lip. The two skins turn under at opposite edges.
    const cuts=back?29:39;
    const pinking=(u,v)=>{
      const t=u*2-1;
      const h=.002+.0058*(.5+.5*cos(cuts*tau*u))**.63;
      return p(center+t*span,top(t)+mix(-.009,h,v),.0044);
    };
    patch(welt,pinking,cuts*6,2,.004);
    const panel=patch(back?leather:finish('glazed','#823a20'),(u,v)=>path(2*u-1,v),96,13,.011);
    // Hand-burnished toe: a deeper finish around the welt and toe tip.
    shade(panel,(x,y,z)=>.94-.26*gauss(y,.063,.028)-.21*gauss(z,.39,.045)+.055*gauss(y,.132,.022));
    cord(leather,t=>path(2*t-1,1,.0006),.0027,85);
    stitch(seam,t=>path(2*t-1,.92,.0007),back?34:46,.0014);
    for(let i=-14;i<=14;i++){
      const t=i*.061;
      eye(k,center+t*span,top(t)-.021,.00879,(i%2?.00361:.00685),welt,well);
    }
  }
  // Medallion punched in mirrored fans. Alternate the punch diameters,
  // taper each leaf to a point and give the centre a small brass pin.
  const heart=setting(k,0,.108,.00858);
  jewel(heart,brass,[0,0,.0011],.0051,.0051,.0024,12);
  for(const s of [-1,1]){
    for(const [a,y,r] of [
      [.023,.124,.0038],[.053,.132,.00505],[.087,.126,.0037],
      [.109,.114,.0034],[.09,.102,.0054],[.052,.099,.0037],
      [.031,.111,.0031],[.114,.089,.0031],[.161,.101,.0041],
      [.206,.106,.006],[.249,.1,.00384],[.294,.09,.00324],[.351,.089,.00449]
    ])eye(k,s*a,y,.00861,r,welt,well);
    // Narrow stitched facing diagonal from throat to waist.
    const side=(u,v,d=0)=>{
      const q=s>0?u:1-u;
      const a=.068+.054*v+(.78+.41*v)*q;
      return p(s*a,mix(.188-.034*sin(PI*q)+.021*q,.321-.045*q*q,v),.007+d);
    };
    patch(leather,side,40,16,.01);
    const punched=(q,v,r)=>{
      const a=.068+.054*v+(.78+.41*v)*q;
      const y=mix(.188-.034*sin(PI*q)+.021*q,.321-.045*q*q,v);
      eye(k,s*a,y,.00798,r,welt,well);
    };
    for(let j=0;j<12;j++){
      const t=j/11;
      punched(.505+.32*t-.027*t*t,.176+.612*t*t,j%3===0?.0055:.0035);
    }
    stitch(seam,u=>side(.066+.868*u,.94,.0013),17,.00144);
    stitch(seam,u=>side(.058+.882*u,.065,.0014),16,.0016);
    stitch(seam,v=>side(s>0?.955:.045,.083+.81*v,.0016),6,.00145);
    stitch(seam,v=>side(s>0?.05:.95,.06+.88*v,.0014),10,.0016);
    for(let i=0;i<3;i++)eye(k,.36*s,.183+.037*i,.0086,.0149,brass,well);
  }
  const tongue=(u,v)=>p((u-.5)*.62,mix(.159,.326-.014*(2*u-1)**2,v),.0039);
  patch(finish("nubuck","#864128"),tongue,18,19,.005);
  cord(welt,t=>tongue(t,1),.0033,20);
  stitch(seam,t=>tongue(t,.962),9,.0014);
  for(let i=0;i<3;i++){
    const lace=t=>p(.36*(2*t-1),.183+.037*i-.006*sin(PI*t),
      .002+.021*(1-(2*t-1)**22)+.006*sin(PI*t));
    strand(k.g,wax,lace,t=>.0079-.00284*(2*t-1)**16,38,false,10);
  }
  for(const side of [-1,1]){
    const join=t=>p(side*(1.76+.19*sin(PI*t)),low+.01+t*.204,.001);
    cord(welt,join,.002,24);
    stitch(seam,t=>p(side*(1.80+.19*sin(PI*t)),low+.01+t*.204,.001),13,.0015);
  }
  backStay(k,leather,seam,.258,.103);

  cord(leather,t=>{
    const a=.934+(tau-1.868)*t;
    const turn=T.MathUtils.smoothstep(abs(a-PI),PI-1.25,PI-.934);
    return p(a,.263-.016*cos(a),.001-.019*turn);
  },.008,64);
}

// Moccasin apron seam. Small bars run across the rolled leather rather
// than along it, as on hand-sewn, gathered toes.
function apron({p,patch,cord,stitch},face,binding,thread,h){
  const rise=a=>h+.127*(abs(a)/.9)**3;
  const bib=(u,v)=>{
    const a=1.8*(u-.5);
    return p(a,mix(rise(a),.325,v),.007+.004*sin(v*PI));
  };
  patch(face,bib,48,18,.011,.85,.45);
  stitch(thread,u=>bib(.037+.926*u,.946),25,.00152);
  cord(binding,u=>bib(u,1),.0042,40);
  cord(binding,t=>{
    const a=1.8*t-.9;
    return p(a,rise(a),.008);
  },.009,42);
  for(let i=-13;i<=13;i++){
    const a=i*.062;
    cord(thread,t=>p(a+.012*(t-.5),rise(a)+.024*(t-.5),.006+.013*sin(PI*t)),.0023,4);
  }
  stitch(thread,u=>bib(u,.093),28,.0016);
}
function loafer(k){
  const {p,patch,cord,stitch,low}=k;
  const coffee=finish("grain","#572c22"),inner=finish("thread","#99634d"),espresso=finish("glazed","#341d19"),
    gold=goldPlate("#efbd69"),thread=finish("thread","#d9ad89");
  apron(k,coffee,espresso,thread,.108);
  // One uninterrupted saddle tucked into the quarters on either side.
  const rise=a=>{
    const x=abs(a)/1.47;
    return (.014*(1-x*x)+.009*gauss(abs(a),.86,.22))*(1-T.MathUtils.smoothstep(x,.6,.8));
  };
  const saddle=(u,v,d=0)=>{
    const a=(2.94-.108*(2*v-1)**6)*(u-.5),x=abs(a)/1.47;
    return p(a,.143-.064*x*x+(.058+.029*x)*v,.009+rise(a)+d);
  };
  patch(espresso,saddle,52,6,.013);
  for(const v of [.11,.89])stitch(inner,t=>saddle(t,v,.001),37,.0019);
  for(const s of [-1,1]){
    const a=.304*s,y=.174;
    const buckle=setting(k,a,y,.036);
    // A return loop goes through the outside of the ring, tunnels under
    // the keeper and settles onto the saddle. The bit has two moving halves.
    ring(buckle,gold,[0,0,.004],.033,.00625,38);
    const fold=(u,v,d=0)=>{
      const x=s>0?u:1-u;
      const span=.396+.617*x+.024*(1-2*x)*(2*v-1)**6;
      const depth=.018+rise(span)+.024*gauss(x,.124,.161)-.012*gauss(x,0,.05);
      return p(s*span,.157+.034*v-.016*x-.004*x*x,depth+.002*sin(PI*v)+d);
    };
    patch(coffee,fold,28,6,.012);
    const to=t=>s>0?t:1-t;
    for(const x of [.386,.477])stitch(thread,v=>fold(to(x),.146+.708*v,.0007),3,.00148);
    for(const v of [.152,.848])stitch(inner,t=>fold(to(.49+.45*t),v,.0009),6,.00156);
    const pin=setting(k,s*.852,.159,.02+rise(.852));
    ring(pin,gold,[0,0,.0017],.0078,.00132,18);
    jewel(pin,gold,[0,0,.0025],.0069,.0069,.0038,14);
    const arm=t=>p(s*(.179-.149*t),.174+.004*(1-t)**2,.041+.011*sin(PI*t*.67));
    strand(k.g,gold,arm,t=>.00598+.0036*(2*t-1)**4,19,false,10);
    const joint=setting(k,0,.174,.052);
    const eye=ring(joint,gold,[s*.0078,0,.001],.0106,.00383,28);
    eye.rotation.x=.717*s;
    eye.scale.x=1.24;
    for(const t of [.134,.244])ring(k.g,gold,arm(t),.00756,.00184,16).rotation.y=PI*.5;
  }
  for(const s of [-1,1])stitch(inner,t=>saddle(s>0?.984:.016,t,.001),5,.00165);
  const hind=(u,v,d=0)=>{
    const a=2.87*(u-.5);
    return p(PI+a,mix(low+.004,.181-.077*a*a/2,v),.007+d);
  };
  patch(coffee,hind,56,9,.011);
  cord(espresso,t=>hind(t,1,.001),.0035,60);
  for(const v of [.80,.94])stitch(thread,t=>hind(t,v,.001),35,.0016);
  backStay(k,espresso,inner,.232,.14);
  const end=setting(k,PI,.194,.0132);
  for(const s of [-1,1])jewel(end,gold,[s*.0055,0,.001],.0056,.0106,.0027,14,[0,0,-.51*s]);
  cord(espresso,t=>{
    const a=.68+(tau-1.36)*t;
    const turn=T.MathUtils.smoothstep(abs(a-PI),PI-.934,PI-.822);
    return p(a,.244-.021*sin(a)**2,.004-.020*turn);
  },.008,70);
}

function pearl(k){
  const {p,s,cord,patch,stitch}=k;
  const calf=finish("glazed","#90b0d6"),sky=finish("nappa","#cde4f8"),blue=finish("enamel","#55729d"),
    moon=pearlBead(),brass=goldPlate("#dab06b");
  // A scalloped topline with one bead in each lobe, and a narrow T-bar.
  const cut=a=>.127+.024*sin(a)**2+.092*(.5-.5*cos(a))**2+.007*cos(20*a);
  topline(k,calf,sky,moon,cut);
  for(let i=-8;i<=8;i++){
    if(abs(i)<2)continue;
    const a=i*PI/10;
    jewel(k.g,moon,p(a,cut(a)-.017,.009),.0054);
    const inset=setting(k,a,cut(a)-.017,.0089);
    ring(inset,brass,[0,0,.0009],.00535,.00131,12);
  }
  backStay(k,sky,moon,.221,.13);
  const bar=(u,v)=>p(.212*(u-.5),.122+.089*v,.012+.003*sin(PI*u));
  patch(sky,bar,8,9,.01);
  for(const u of [.13,.87])stitch(moon,t=>bar(u,t),6,.00165);
  const band=(u,v,d=0)=>{
    const a=(2*u-1)*2.48;
    const turn=T.MathUtils.smoothstep(abs(a),1.5,2.48);
    return p(a,.182+.04*v+.012*sin(a)**2-.051*turn,
      .009+.006*sin(PI*v)+.008*gauss(a,0,.32)-.022*turn**3+d);
  };
  patch(calf,band,88,6,.011);
  for(const v of [.06,.94])cord(sky,t=>band(t,v),.0038,56);
  // The distance between adjacent pearls is set by their radii, not by
  // the flat pattern. Small spacers remain seated on the curved strap.
  const radius=i=>.01484-.00517*(i/7)**2;
  const beadPos=t=>new T.Vector3(...band(.5+t,.5,.0098));
  jewel(k.g,moon,band(.5,.5,.0098),radius(0),radius(0),radius(0),22);
  let last=0;
  for(let i=1;i<=7;i++){
    const r=radius(i),pitch=r+radius(i-1)+.0047,base=beadPos(last);
    let lo=last,hi=last+.061;
    for(let n=0;n<14;n++){
      const t=(lo+hi)/2;
      if(base.distanceTo(beadPos(t))<pitch)lo=t;else hi=t;
    }
    for(const side of [-1,1]){
      const t=side*(lo+hi)*.5;
      jewel(k.g,moon,beadPos(t).toArray(),r,r,r,18);
      const spacer=beadPos(last*side).lerp(beadPos(t),(radius(i-1)+.00235)/pitch);
      jewel(k.g,brass,spacer.toArray(),.00368,.00368,.00368,10);
    }
    last=(lo+hi)/2;
  }
  cord(brass,t=>band(.5+last*(2*t-1),.5,.007),.0022,44);
  const clasp=setting(k,s*1.1,.211,.013);
  ring(clasp,brass,[0,0,.005],.023,.0035);
  jewel(clasp,blue,[0,0,.005],.021,.021,.008,22);
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    jewel(clasp,moon,[.017*sin(a),.017*cos(a),.0103],.0039,.0039,.00384,10);
  }
  jewel(clasp,moon,[0,0,.013],.0104,.0104,.0104,20);
  // Five folded enamel petals with a tiny fillet at the base of each.
  const flower=setting(k,0,.131,.018);
  jewel(flower,blue,[0,0,.001],.021,.021,.012);
  for(let i=0;i<5;i++){
    const node=new T.Group();
    flower.add(node);node.rotation.z=tau*i/5;
    const shell=(u,v)=>{
      const w=2*u-1;
      return [.024*w*(.4+.6*sin(PI*v*.79)),.009+.052*v-.011*v**4*w*w,
        .006+.011*v*v+.007*w*w-.006*sin(PI*v)-.0018*cos(w*PI*3)*sin(PI*v)];
    };
    const petal=panel(node,finish("cloisonne","#cde8ff"),16,14,shell);
    shade(petal,(x,y,z)=>.667+.355*T.MathUtils.smoothstep(y,.015,.058));
    sew(petal,.007,{steps:3});
    // Raised wire follows each folded petal, even around the upturned tip.
    const rim=[];
    for(let j=0;j<=9;j++)rim.push(shell(.014,.084+.902*j/9));
    for(let j=1;j<=15;j++)rim.push(shell(.014+.972*j/15,.986));
    for(let j=1;j<=9;j++)rim.push(shell(.986,.986-.902*j/9));
    strand(node,brass,rim,.00125,40);
    for(const side of [-1,1]){
      strand(node,sky,t=>shell(.5+side*(.057+.22*t),.208+.573*t),t=>.00152-.00094*t,12);
    }
    jewel(node,moon,[0,.033,.005],.00395,.013,.0031,14,[.18,0,0]);
    jewel(node,brass,[0,.025,.0062],.00374);
  }
  ring(flower,brass,[0,0,.014],.018,.004);
  jewel(flower,moon,[0,0,.019],.016,.016,.013,24);
}

function tartan(k){
  const {p,patch,cord,stitch,low}=k;
  const wine=finish("glazed","#6c1d2b"),russet=calf("#9a4032"),buff=thread("#f2cb88"),
    cognac=finish("nubuck","#c46841"),gold=goldPlate("#e9b95c");
  // Corded toe and leather quarters around the checked wool.
  cord(wine,t=>{
    const a=2.12*t-1.06;
    return p(a,.104+.123*(a/1.25)**4,.006-.005*abs(a)**8);
  },.007,44);
  stitch(buff,t=>{
    const a=2.12*t-1.06;
    return p(a,.092+.123*(a/1.25)**4,.00069);
  },36,.00195);
  const rear=(u,v)=>{
    const a=(u-.5)*2;
    return p(PI+a,mix(low+.001,.109+.105*gauss(a,0,.49)-.031*a*a,v),.008);
  };
  patch(wine,rear,38,10,.012);
  stitch(buff,t=>rear(t,.927),28,.0018);
  backStay(k,russet,buff,.259);
  const collar=(u,v)=>{
    const a=tau*(u-.5);
    return p(a,.204+.056*v+.027*cos(a)**2,.009);
  };
  patch(wine,collar,72,6,.01,1,.24,true);
  stitch(buff,t=>collar(t,.19),72,.0018);
  cord(russet,t=>collar(t,.94),.0024,100,true);
  // The two layers of the kiltie have individually curved fingers with
  // notched ends. Angle the second row to let the darker tips show through.
  for(let layer=0;layer<2;layer++){
    for(let i=-4;i<=4;i++){
      const fringe=(u,v)=>{
        const a=(i+u-.5)*(.169-.045*v)*(1-.07*layer);
        const tip=.095+.027*(i/4)**2+.026*layer+.011*abs(2*u-1);
        const root=T.MathUtils.smoothstep(v,.58,1);
        const depth=.013+.012*layer+.006*sin(PI*u)+.009*(1-v)**4-root*(.011+.009*layer);
        return p(a,mix(tip,.258,v),depth);
      };
      const leather=patch(layer?russet:wine,fringe,7,10,.0094);
      shade(leather,(x,y,z)=>.745+.246*T.MathUtils.smoothstep(y,.105,.163));
      if(layer){
        strand(k.g,cognac,t=>fringe(.078+.844*t,.054),.00134,10);
        if(abs(i)>=2)stitch(buff,t=>fringe(.5,.125+.183*t),3,.00138);
      }
    }
  }
  const strap=(u,v,d=0)=>{
    const a=(2*u-1)*1.52;
    const lift=1-T.MathUtils.smoothstep(abs(a),.60,1.04);
    return p(a,.181+.049*v-.041*sin(a)**2,.008+.038*lift+d);
  };
  patch(wine,strap,46,6,.012);
  for(const v of [.13,.87])stitch(buff,t=>strap(t,v,.001),34,.0018);
  for(const side of [-1,1]){
    const stud=setting(k,side*1.27,.168,.0088);
    ring(stud,gold,[0,0,.002],.0128,.0023,20);
    jewel(stud,wine,[0,0,.003],.011,.011,.005,16);
    jewel(stud,gold,[0,0,.0075],.0054,.0054,.003,14);
    cord(russet,t=>p(side*(.195-.195*t),.191+.029*sin(t*PI*.61),.05+.028*sin(PI*t)),.009,14);
    // Both tassels follow the rounded toe. Cut the strips separately so
    // the gaps grow wider as the bundle fans at the lower edge.
    const head=setting(k,side*.198,.186,.06);
    head.rotation.z=side*.21;
    jewel(head,cognac,[0,0,0],.026,.026,.022,20);
    ring(head,gold,[0,.016,.002],.0194,.0022).rotation.x=PI*.5;
    for(let i=-2;i<=2;i++){
      const a=i*.408;
      strand(head,russet,t=>{
        const b=1.678-.98*t;
        return [.026*sin(a)*sin(b),.026*cos(b),.022*cos(a)*sin(b)];
      },.00159,8);
    }
    for(let j=-3;j<=3;j++){
      const strip=(u,v)=>{
        const x=j+u-.5;
        const a=side*(.188+.068*(1-v))+.16*x*(1-.59*v)/3.5;
        const d=.045+.024*sin(v*PI*.59)+.015*(1-(x/3.8)**2)+.003*sin(PI*u);
        return p(a,mix(.099+.006*cos(2.68*j)+.005*(2*u-1)**2,.178,v),d);
      };
      const tail=patch(j%2?cognac:russet,strip,5,9,.009);
      shade(tail,(x,y)=>.84+.173*sin(PI*T.MathUtils.smoothstep(y,.095,.182)));
      strand(k.g,j%2?russet:wine,t=>strip(.102+.055*sin(PI*t),.013+.786*t),.00123,9);
    }
    const ferrule=setting(k,.203*side,.17,.067);
    ferrule.rotation.z=side*.21;
    const antique=goldPlate('#b6733a');
    put(ferrule,new T.CylinderGeometry(.028,.03,.017,32),antique);
    for(const y of [-.008,.008])ring(ferrule,gold,[0,y,0],.029,.00268,32).rotation.x=PI*.5;
    for(let i=0;i<14;i++){
      const a=(i-6.5)*.204;
      jewel(ferrule,gold,[.029*sin(a),0,.029*cos(a)],.00237,.0052,.00234,9,[0,a,-.435]);
    }
  }
  const cap=setting(k,0,.218,.055);
  ring(cap,gold,[0,0,.0022],.012,.0029,20);
  jewel(cap,wine,[0,0,.0032],.0102,.0102,.0055);
  jewel(cap,gold,[0,0,.0079],.0054,.0054,.0027);
}

export const dress={
  ballet:{
    name:"桃粉芭蕾鞋",shape:"flat",upper:()=>finish('rib','#fff0df'),
    inside:["jersey","#f7c5be","#efa2a2"],
    sole:"#e8ad94",tread:"#ae7057",edge:"#ffd9bd",thread:false,make:ballet
  },
  oxford:{
    name:"栗棕雕花鞋",upper:()=>finish('grain','#b77240'),
    inside:["lining","#cf9058","#733d25","#e2b47e"],
    sole:"#764328",tread:"#3c2318",edge:"#bc7952",thread:"#deac73",make:oxford
  },
  loafer:{
    name:"黑糖乐福鞋",shape:"classic",upper:()=>finish('glazed','#41231d'),
    inside:["lining","#b67d56","#542b22","#b57446"],
    sole:"#38241d",tread:"#201312",edge:"#98613c",thread:"#be8a5b",make:loafer
  },
  pearl:{
    name:"珍珠绊带鞋",shape:"flat",upper:()=>finish('knit','#fff4e6'),
    inside:["jersey","#d0ddea","#b8d4eb"],
    sole:"#f3dfc6",tread:"#ba8d76",edge:"#e7ba76",thread:false,make:pearl
  },
  tartan:{
    name:"格纹流苏鞋",upper:()=>finish('tartan','#ffffff'),
    inside:["lining","#ba7a49","#742437","#e7b876"],
    sole:"#643329",tread:"#371b20",edge:"#b47e44",thread:"#efc796",make:tartan
  }
};

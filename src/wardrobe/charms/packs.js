import {
  T,PI,TAU,sin,cos,abs,sides,sample,seq,put,curve,group,feature,ball,box,bead,cord,hoop,disc,gold,
  shine,brass,ivory,pearl,solid,cloth,pad,star,stitch,loft,shade,panel,sew,finish,hide,
  floss,gilt,gem,setting
} from "./craft.js";
import {depth,chest,harness} from "./fittings.js";
import {binding,satin,strokes,mount,profile} from "./needle.js";

function strapJoin(g,m,tone,worn,y,w){
  const entry=(u,v)=>chest(.632*(u-.5),y+(v-.5)*w-.033*sin(u*PI),worn,.039+.005*sin(v*PI));
  const strap=panel(g,m,34,6,entry,1.07,w*1.42);
  sew(strap,.023,{steps:4,roll:.89});
  for(const v of [.11,.89])stitch(g,tone,t=>entry(t,v),22,.0027);
  return group(g,entry(.5,.5),[-.04,0,0]);
}

function compass(g,r){
  const a=group(g,[0,0,.02],[0,0,-.135],r/.102);
  const metal=gold();
  disc(a,brass(),[0,0,0],.1,.028);
  hoop(a,metal,[0,0,.01],.094,.012);
  disc(a,finish("enamel","#fce3aa"),[0,0,.013],.087,.007);
  hoop(a,brass(),[0,0,.018],.062,.0022);
  for(let i=0;i<32;i++){
    const t=i*TAU/32;
    const ink=i%8===0?finish("enamel","#b1331d"):solid("#60422c");
    bead(a,ink,[.076*cos(t),.076*sin(t),.018],[i%8===0?.012:i%4===0?.008:.004,.0022,.002],[0,0,t],8);
    if(i%4===0){
      const c=group(a,[0,0,.018],[0,0,t]);
      pad(c,i%8===0?brass():metal,[[0,.056],[-.007,.016],[0,0],[.007,.016]],.0016,12,3,[0,.019]);
    }
  }
  const pin=group(a,[0,0,.021],[0,0,-.584]);
  for(const s of sides){
    pad(group(pin,[0,0,0],[0,0,s===1?0:PI]),s===1?solid("#c82722"):solid("#2c5252"),[[0,.079],[.019,.006],[0,-.01],[-.019,.006]],.006,22,4,[0,.017]);
  }
  bead(pin,metal,[0,0,.009],.012);
}

// The tie-down patch is punched through in two places. Bend the leather
// and its scuffed bevels over the flap so the canvas shows in both slots.
function lashTab(a,front,tan,thread){
  const shape=new T.Shape();
  shape.moveTo(.01,.064);
  for(let i=0;i<4;i++){
    const angle=-PI*i/2,c=cos(angle),s=sin(angle);
    const p=(x,y)=>[x*c-y*s,x*s+y*c];
    shape.lineTo(...p(.064,.01));
    shape.quadraticCurveTo(...p(.074,0),...p(.064,-.01));
  }
  for(const s of sides){
    const hole=new T.Path(),x=s*.017;
    hole.absarc(x,.017,.0095,0,PI,false);
    hole.absarc(x,-.017,.0095,PI,TAU,false);
    hole.closePath();shape.holes.push(hole);
  }
  const tab=new T.ExtrudeGeometry(shape,{depth:.009,curveSegments:5,bevelThickness:.0027,bevelSize:.0027,bevelSegments:3});
  const point=(x,y,z)=>front(.5+.91*x/.578,.463+.91*y/.224,z+.0035);
  const {position:p,uv}=tab.attributes;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j);
    p.setXYZ(j,...point(x,y,p.getZ(j)));
    uv.setXY(j,.5+x/.64,.5+y/.64);
  }
  tab.setIndex(Array.from({length:p.count},(_,i)=>i));
  tab.computeVertexNormals();
  put(a,tab,tan);
  stitch(a,thread,t=>{
    const p=shape.getPointAt(t);
    return point(.86*p.x,.86*p.y,.012);
  },24,.00166);
}

function pocketZip(a,dark,tan,thread){
  const path=curve([[-.235,-.084,.269],[-.224,-.045,.276],[-.192,-.024,.281],
    [0,-.022,.28],[.192,-.024,.281],[.224,-.045,.276],[.235,-.084,.269]]);
  cord(a,dark,path,.013,false,64);
  for(let j=0;j<55;j++){
    const t=(j+.5)/55,p=path.getPointAt(t),v=path.getTangentAt(t);
    const d=(j%2===0?1:-1)*.003;
    bead(a,j%2?gold():brass(),[p.x-d*v.y,p.y+d*v.x,p.z+.011],[.0046,.0072,.0039],[0,0,Math.atan2(v.y,v.x)],9);
  }
  const slide=group(a,path.getPointAt(.697).toArray(),[0,0,-.035]);
  for(const d of sides)bead(slide,gold(),[0,0,.015+d*.0055],[.023,.016,.0058],undefined,16);
  hoop(slide,shine(),[0,0,.023],.013,.0042,[PI/2,0,0],22);
  const pull=group(slide,[0,-.018,.036],[.026,0,-.155]);
  hoop(pull,brass(),[0,0,0],.017,.0039);
  pad(pull,tan,[[-.011,-.007],[-.017,-.044],[-.011,-.085],[.012,-.085],[.017,-.044],[.011,-.007]],.0075,32,5,[0,-.044]);
  for(const s of sides)stitch(pull,thread,t=>[s*.011,-.035-t*.042,.006],4,.00155);
  bead(pull,shine(),[0,-.021,.007],.0065);
}

export function trailPack(g,worn){
  const teal=cloth("#28675f","canvas"),trim=cloth("#42806b","canvas"),tan=hide("#ad5428");
  const honey=hide("#ce7732"),dark=cloth("#153d3d","twill"),thread=floss("#ffda97");
  const edge=finish("edge","#6e301f");
  const goldTone=gold();
  harness(g,worn,tan,thread,goldTone,.082);
  const chestplate=strapJoin(g,teal,thread,worn,.766,.075);
  compass(chestplate,.101);
  for(const s of sides){
    const clip=group(chestplate,[s*.176,.012,-.016],[0,s*.18,0]);
    box(clip,honey,[0,0,0],[.058,.096,.027],.011);
    bead(clip,shine(),[0,.006,.013],.011);
  }
  const a=feature(g,[0,.58,-depth(worn)-.102],[-.028,PI,0]);
  box(a,dark,[0,.008,0],[.714,.577,.279],.117);
  box(a,teal,[0,.005,.066],[.697,.565,.295],.096);
  box(a,tan,[0,-.224,.047],[.698,.154,.299],.068);
  // Two quilted contact pads leave a channel along the centre of the back.
  const back=group(a,[0,.009,-.13],[0,PI,0]);
  for(const s of sides){
    const foam=group(back,[.134*s,0,0],[0,0,-.061*s],[s,1,1]);
    const contour=[[-.095,.17],[-.013,.211],[.09,.171],[.107,.049],[.084,-.175],[.024,-.211],[-.096,-.183],[-.071,0]];
    const depthZ=profile(pad(foam,dark,contour,.022,52,6));
    const seam=curve(contour.map(([x,y])=>[.917*x,.935*y,0]),true);
    stitch(foam,teal,t=>{
      const {x,y}=seam.getPointAt(t);
      return [x,y,depthZ(x,y)+.001];
    },46,.00245);
    for(let j=0;j<5;j++)cord(foam,dark,sample(10,t=>{
      const x=-.061+.136*t,y=.114-.064*j+.028*t;
      return [x,y,depthZ(x,y)-.0008];
    }),.0039,false,12);
  }
  for(const s of sides){
    const binding=[
      [s*.279,-.207,.15],[s*.313,-.159,.187],[s*.342,.03,.155],
      [s*.329,.191,.162],[s*.25,.261,.205],[s*.141,.269,.209]];
    cord(a,dark,binding,.011);
    cord(a,teal,binding.map(([x,y,z])=>[x-.006*s,y,z+.009]),.0046);
  }
  for(const s of sides){
    const bag=group(a,[s*.352,-.092,.03],[0,.91*s,-.096*s]);
    box(bag,trim,[0,0,0],[.166,.236,.143],.054);
    box(bag,dark,[0,.072,.007],[.176,.049,.149],.022);
    stitch(bag,thread,t=>[(t-.5)*.142,.072,.081-.004*(2*t-1)**8],7,.003);
    for(const d of sides){
      cord(bag,teal,[[.052*d,.05,.067],[.056*d,-.041,.061],[.045*d,-.091,.062],[.023*d,-.112,.047]],.0039);
      stitch(bag,floss("#8bb693"),t=>[.044*d,.034-.121*t,.071-.007*t**6],6,.00192);
    }
    if(s===1){
      loft(bag,finish("nickel","#ccc3ab"),[[.034,.057,.057],[.15,.057,.057],[.168,.048,.048],[.176,.028,.028],[.195,.028,.028]]);
      for(const y of [.119,.134])hoop(bag,brass(),[0,y,0],.057,.003,[PI/2,0,0]);
      box(bag,tan,[0,.196,0],[.085,.048,.084],.018);
      hoop(bag,brass(),[0,.222,0],.029,.005);
      hoop(bag,shine(),[0,.182,0],.044,.0028,[PI/2,0,0],28);
      binding(bag,edge,(t,v)=>[.043*sin(TAU*t),.189+v*.017,.043*cos(TAU*t)],20,.00175);
    }else{
      // Tucked folded map with a topographic contour and a marked stop.
      const paper=group(bag,[0,.118,.006],[.13,0,.134]);
      for(let j=-1;j<=1;j++){
        const fold=group(paper,[.043*j,0,-.008*abs(j)],[0,j%2?.28:-.28,0]);
        box(fold,ivory(),[0,0,0],[.048,.167,.018],.006);
        for(const h of [0,.016,.031])cord(fold,solid("#64a897"),[[-.023,.032+h,.011],[0,.017-j*.013+h,.011],[.023,.032+h,.011]],.00165);
      }
      bead(paper,solid("#c03728"),[.017,.058,.018],.0086);
      bead(paper,ivory(),[.017,.058,.026],.0035);
      stitch(paper,floss("#ad6438"),t=>[-.056+.073*t,.031+.022*t+.009*sin(TAU*t),.017+.002*t],7,.00165);
    }
  }
  box(a,teal,[0,-.117,.222],[.505,.232,.136],.057);
  const front=(u,v,h=0)=>{
    const q=u*2-1;
    return [.289*q,.025+.224*v+.067*q**4*(1-v),.262+.033*sin(PI*v)-.049*q**4-.094*v**5+h];
  };
  const flap=panel(a,trim,34,14,front,.86,.34);
  sew(flap,.036,{steps:4});
  cord(a,dark,sample(40,t=>front(t,.002,.002)),.008);
  lashTab(a,front,honey,thread);
  pocketZip(a,dark,tan,thread);
  stitch(a,thread,u=>front(.035+.93*u,.083,.002),24,.0032);
  stitch(a,thread,u=>[.422*(u-.5),-.197+.02*(2*u-1)**4,.289-.018*(2*u-1)**4],18,.0031);
  const label=group(a,[0,-.115,.293]);
  const patch=[[0,.075],[-.088,.04],[-.073,-.033],[0,-.074],[.073,-.033],[.088,.04]];
  pad(label,honey,patch,.013,45,6);
  pad(group(label,[0,0,.012],[0,0,0],.84),dark,patch,.011,45,6);
  const ice=floss("#fff2c8"),lake=floss("#9bd8cb");
  // Split the thread direction at each ridge of the embroidered badge.
  for(const [x,y,w,l,r,z] of [[-.018,.033,.042,ice,lake,.023],[.021,.012,.036,lake,floss("#4b9b9e"),.027]]){
    for(const s of sides){
      satin(label,s===1?r:l,(u,v)=>{
        const peak=y-(y+.024)*u,base=-.024+.0008*u;
        return [x+s*w*u+.006*(1-u)*(1-v),base+(peak-base)*v,z-.002*u];
      },18,.0038,.00171);
    }
  }
  const rim=new T.CatmullRomCurve3(patch.map(([x,y])=>new T.Vector3(.915*x,.915*y,.012)),true);
  stitch(label,thread,t=>rim.getPointAt(t).toArray(),24,.002);
  for(let i=0;i<2;i++)cord(label,i?gilt():lake,[[-.041+.014*i,-.031-.01*i,.022],[0,-.032-.01*i,.024],[.04-.014*i,-.03-.01*i,.022]],.00235);
  const sun=group(label,[.022,.031,.023]);
  bead(sun,floss("#ff992d"),[0,0,0],[.0105,.0105,.0037],undefined,14);
  strokes(sun,gilt(),seq(9,t=>sample(3,v=>[(.013+.007*v)*cos(TAU*t),(.013+.007*v)*sin(TAU*t),.001])),.00144);
  for(const s of sides){
    const x=.182*s;
    const stripAt=(u,v,h=0)=>{
      const e=2*u-1;
      return [x+s*.027*T.MathUtils.smoothstep(v,.625,1)+.0285*e*(1-.063*(1-v)**16),
        -.167+v*.409+.014*e**4*(1-v)**15,.305+.003*sin(PI*v)-.077*v**9+h];
    };
    const strip=panel(a,tan,10,32,stripAt,.09,.60);
    sew(strip,.017);
    for(const d of sides){
      stitch(a,thread,t=>stripAt(.5+d*.373,.021+t*.979,.0007),19,.00195);
      cord(a,edge,sample(32,t=>stripAt(.5+d*.5,t,-.001)),.0025);
    }
    cord(a,edge,sample(16,t=>stripAt(t,0,-.001)),.0025);
    stitch(a,thread,t=>stripAt(.17+.66*t,.016,.001),3,.00172);
    const keeper=group(a,[x,-.067,.308]);
    box(keeper,honey,[0,0,0],[.071,.026,.028],.009);
    for(const y of [-.008,.008])cord(keeper,edge,[[-.028,y,.013],[.028,y,.013]],.0017);
    const lock=group(a,[x,-.011,.314]);
    const frame=[[.036,.023,0],[.034,.032,0],[.025,.035,0],[0,.035,0],[-.025,.035,0],[-.035,.033,0],[-.036,.023,0],[-.036,-.023,0],[-.033,-.033,0],[-.023,-.035,0],[0,-.035,0],[.023,-.035,0],[.033,-.033,0],[.036,-.023,0]];
    cord(lock,goldTone,frame,.0068,true,46,9);
    cord(lock,brass(),[[-.036,-.012,.002],[.036,-.012,.002]],.005);
    cord(lock,shine(),[[0,-.012,.005],[0,.018,.011],[0,.035,.008],[0,.041,.005]],.0042);
    for(const d of sides)hoop(lock,goldTone,[d*.008,-.012,.002],.0063,.0025,[0,PI/2,0],16);
    for(const y of [-.087,-.111,-.132]){
      disc(lock,edge,[0,y,-.008],.0054,.003,undefined,14);
      hoop(lock,goldTone,[0,y,-.006],.0054,.00155,undefined,16);
    }
    bead(lock,goldTone,[0,.109,-.009],.0088);
  }
  // A real spiral roll, bound to both leather side straps.
  const roll=group(a,[0,.275,.13],[0,0,PI/2]);
  const blanket=cloth("#b83a28","check","#ffbf73");
  const rollBody=loft(roll,blanket,[[-.36,.074,.074],[-.347,.097,.097],[-.302,.102,.102],[.302,.102,.102],[.347,.097,.097],[.36,.074,.074]],1,72);
  const uv=rollBody.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.26,uv.getY(i)*1.375);
  for(const s of sides){
    cord(roll,blanket,sample(83,t=>[.08*t*cos(7*PI*t),s*.356,.08*t*sin(7*PI*t)]),.015,false,90);
    cord(roll,tan,sample(83,t=>[.08*t*cos(7*PI*t),s*.37,.08*t*sin(7*PI*t)]),.0037,false,90);
    const strap=loft(roll,tan,[[.209*s-.031,.107,.107],[.209*s+.031,.107,.107]],1,44);
    sew(strap,.014,{radial:true});
    hoop(roll,thread,[0,.333*s,0],.101,.0038,[PI/2,0,0],52);
    hoop(roll,floss("#852a29"),[0,.323*s,0],.101,.0033,[PI/2,0,0],52);
    for(const d of sides)hoop(roll,thread,[0,.209*s+.024*d,0],.107,.0022,[PI/2,0,0],40);
    bead(roll,goldTone,[0,.209*s,.106],.012);
    for(const a of [-1,1])hoop(roll,edge,[0,.209*s+.031*a,0],.1065,.00275,[PI/2,0,0],48);
  }
}

export function morpho(g,worn){
  const night=cloth("#372e67","velvet"),pool=finish("wing","#289aab"),orchid=finish("wing","#a06abc");
  const ice=floss("#a9f4ec"),dust=floss("#efc4e9"),metal=shine();
  const opal=finish("stone","#68dbdd"),violet=finish("stone","#ad73d7");
  harness(g,worn,night,dust,gold(),.047);
  const clasp=strapJoin(g,orchid,dust,worn,.775,.049);
  const holder=group(clasp,[0,0,.034],[.01,0,.064]);
  for(const s of sides){
    const a=group(holder,[.028*s,0,0],[0,.11*s,0]);
    bead(a,pool,[.059*s,.037,0],[.081,.037,.022],[0,0,.683*s],24);
    bead(a,orchid,[.027*s,-.036,.004],[.056,.039,.024],[0,0,-.683*s],22);
    bead(a,ice,[.075*s,.051,.019],[.032,.013,.006],[0,0,.68*s]);
    bead(a,pearl(),[.04*s,-.042,.027],.011);
    cord(a,gold(),[[-.028*s,.016,0],[.011*s,.084,0],[.032*s,.093,0]],.0048);
    bead(a,metal,[.032*s,.093,0],.01);
  }
  bead(holder,gold(),[0,0,.018],[.027,.073,.029],undefined,24);
  mount(holder,opal,[0,.029,.048],.022,1.13,.26);
  bead(holder,pearl(),[0,-.016,.047],.011);
  const a=feature(g,[0,.694,-depth(worn)-.085],[0,PI,0]);
  const top=[[.038,-.015],[.127,.153],[.345,.371],[.624,.525],[.895,.612],[1.078,.609],[1.093,.464],[1.032,.274],[.929,.137],[.776,.04],[.518,-.022],[.278,-.092]];
  const low=[[.035,.02],[.282,.072],[.588,.12],[.799,.055],[.884,-.082],[.843,-.209],[.754,-.255],[.693,-.353],[.577,-.35],[.478,-.411],[.347,-.367],[.229,-.331],[.157,-.175]];
  for(const s of sides){
    // Wings are quilted on both sides. Fan the outer points toward the
    // shoulders so the wearer sees two coloured tips even from the front.
    const pair=group(a,[0,0,0],[0,0,0],[s,1,1]);
    for(const upper of [true,false]){
      const wing=group(pair,[0,0,upper?0:.029],[0,.159,0]);
      const points=upper?top:low,colour=upper?pool:orchid,trim=upper?ice:dust;
      const middle=upper?[.586,.222]:[.468,-.144];
      const face=(f,z)=>points.map(([x,y])=>[middle[0]+(x-middle[0])*f,middle[1]+(y-middle[1])*f,z]);
      pad(wing,night,points,.046,104,9,middle,.55);
      for(const d of sides){
        const layer=group(wing,[0,0,d*.038]);
        const patch=pad(layer,colour,face(.852,0),.019,98,8,middle,.53);
        shade(patch,(x,y)=>.54+.52*x+.16*sin(x*8+y*6)+.036*cos(130*y+18*x));
        const rim=new T.CatmullRomCurve3(face(.936,0).map(p=>new T.Vector3(...p)),true);
        stitch(wing,trim,t=>{const p=rim.getPointAt(t);return [p.x,p.y,.034*d]},upper?76:56,.004);
        const piping=new T.CatmullRomCurve3(face(.863,.042*d).map(p=>new T.Vector3(...p)),true);
        cord(wing,upper?floss("#34799e"):floss("#825592"),piping,.006,true,94,6);
        // Tapered cells follow the veins on the curved pad. Cut the cells
        // around the eyespots and give their interiors a different grain.
        const z=profile(patch),skin=(x,y)=>.038+z(x,y,.0055);
        const [x0,y0]=upper?[.153,.046]:[.17,-.006];
        // Tip, half-width, start and end fraction of each inlay.
        const to=upper?[
          [.501,.347,.016,.36,.835],[.709,.433,.021,.285,.866],
          [.983,.531,.025,.275,.703],[.957,.326,.031,.278,.797],[.838,.202,.027,.37,.889],
          [.671,.114,.016,.29,.804]
        ]:[
          [.663,.019,.022,.375,.86],[.73,-.05,.021,.33,.788],[.717,-.205,.023,.26,.574],
          [.57,-.281,.029,.286,.844],[.451,-.314,.031,.34,.888],[.316,-.282,.027,.32,.82]
        ];
        const light=upper?["#81d6f0","#a8f8e8","#6bbeeb"]:["#eeafe7","#c994ec","#fac7e8"];
        for(const [j,[x,y,w,start,end]] of to.entries()){
          const dx=x-x0,dy=y-y0,len=Math.hypot(dx,dy);
          const bow=(upper?.019:-.027)*len/.66;
          const at=(u,v=0,h=0)=>{
            const e=v+bow*sin(PI*u);
            const px=x0+dx*u-dy/len*e,py=y0+dy*u+dx/len*e;
            return [px,py,d*(skin(px,py)+h)];
          };
          const fill=(t,v,h=0)=>{
            const f=sin(PI*(.005+t*.99))**.665;
            return at(start+(end-start)*t,w*f*(.55+.84*t)*(2*v-1),.003+.009*f*sin(v*PI)+h);
          };
          const cell=panel(wing,finish("wing",light[j%3]),14,4,(t,v)=>fill(t,d===1?v:1-v),len*(end-start)/.6,w*4.8);
          shade(cell,(_x,_y,_z,i)=>.58+.48*(i%15/14)**.53+.11*sin(PI*(i/15|0)/4));
          sew(cell,.004,{steps:2});
          cord(wing,night,sample(12,t=>at(t,0,.0021)),.0057,false,16,5);
          strokes(wing,j%2?trim:gilt(),[sample(15,t=>at(.08+t*.848,0,.006+.007*sin(t*PI)))],.00272);
          strokes(wing,trim,[sample(12,t=>fill(t,.92,.0013))],.0024);
          bead(wing,pearl(),[x,y,d*(skin(x,y)+.005)],.0125,undefined,12);
        }
        const jewel=group(wing,upper?[.905,.425,.061*d]:[.618,-.147,.065*d],[0,0,upper?.641:-.474]);
        bead(jewel,night,[0,0,0],[.082,.062,.016],undefined,19);
        bead(jewel,metal,[0,0,d*.012],[.064,.046,.011],undefined,24);
        gem(jewel,upper?violet:opal,[0,0,.024*d],.055,.69,[d===1?0:PI,0,0],12);
        const bezel=group(jewel,[0,0,.02*d],[0,0,0],[1,.71,1]);
        setting(bezel,[0,0,0],.063,18,.0053,metal);
        star(jewel,pearl(),[0,0,.051*d],.023,0,4,.006,.36);
        for(const s of sides){
          const brow=sample(11,t=>{
            const ang=(.13+.78*t)*PI;
            return [.092*cos(ang),s*.069*sin(ang),.002*d];
          });
          strokes(jewel,s===1?trim:gilt(),[brow],.0039);
          for(let k=0;k<3;k++)bead(jewel,k===0?gold():pearl(),[-.084-k*.019,s*(.027-k*.006),0],.009-k*.002,undefined,9);
        }
      }
    }
  }
  ball(a,night,[0,-.045,0],[.078,.253,.074]);
  mount(a,opal,[0,.057,.086],.045,1.37,0,6);
  for(let j=0;j<4;j++){
    const y=-.039-j*.058,z=.074-.016*(j/3)**2;
    bead(a,pearl(),[0,y,z],.028-j*.003,undefined,15);
    hoop(a,metal,[0,y,z-.006],.028-j*.003,.0038,undefined,19);
  }
  bead(a,night,[0,.176,0],.077,undefined,24);
  hoop(a,gold(),[0,.093,0],.076,.008,[PI/2,0,0]);
  for(const s of sides){
    const t=[[0,.204,0],[s*.08,.326,.016],[s*.15,.366,.021],[s*.187,.349,.022],[s*.177,.322,.024]];
    cord(a,gold(),t,.0072,false,32);bead(a,pearl(),t[4],.015);
    bead(a,gold(),[s*.026,.178,.062],.012,undefined,12);
  }
}

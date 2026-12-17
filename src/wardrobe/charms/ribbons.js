import {
  finish,floss,gilt,silk,setting,curve,PI,TAU,sin,cos,abs,sqrt,sides,seq,sample,group,
  feature,ball,bead,cord,hoop,gold,shine,brass,ivory,pearl,cloth,pad,drop,star,leaf,
  stitch,loft,shade,panel,sew,bloom,bow
} from "./craft.js";
import {depth,chest,strand,fineBand,twisted} from "./fittings.js";
import {binding,strokes,satin,mount,chain,profile} from "./needle.js";

// The folded tails are independent pieces, turned under at the V cut.
// The top is gathered and buried inside the knot.
function ribbons(a,m,trim,width,length,angle=.43,filigree=false){
  for(const s of sides){
    const tail=group(a,[.024*s,-.014,-.026],[.123,-.22*s,s*(angle+s*.04)]);
    const cut=(u,v,h=0)=>{
      const t=1-v,q=2*u-1;
      return [q*width*(.32+.65*t-.16*t*t),-length*t*(1+s*.055)+.053*(1-abs(q))*t**7+.027*q*s*t**4,
        .019*sin(PI*t*2.4)+.007*cos(2*PI*u)+.009*sin(3*PI*u)*(1-t)+h];
    };
    const flap=panel(tail,m,14,28,cut,width*2,length*1.5);
    shade(flap,(x,y,z,i)=>.89+.11*sin(PI*(i%15)/14)-.19*Math.max(0,1+y/.082));
    sew(flap,.021,{steps:4});
    for(const side of [.08,.92])cord(tail,trim,sample(24,t=>cut(side,t,.002)),.0035,false,29);
    // Continue the rolled edge around both sides of the V, with shorter
    // satin stitches at the change of grain.
    for(const d of sides){
      const hem=t=>.5+d*t*.445;
      cord(tail,trim,sample(10,t=>cut(hem(t),.016,.0019)),.00255,false,13);
      binding(tail,trim,(t,v)=>cut(hem(t),.006+v*.033,.0022+.0014*sin(v*PI)),15,.00154,.37);
      if(filigree){
        const row=seq(16,(t,i)=>sample(7,v=>{
          const u=.5+d*(.418-.068*sin(PI*v));
          return cut(u,.031+(i+v)*.048,.003+.002*sin(PI*v));
        }));
        strokes(tail,gilt(),row,.00158);
      }else stitch(tail,trim,t=>cut(.5+d*.342,.07+.7*t,.002),13,.00187);
    }
  }
}

export function roseSash(g,worn){
  const wine=cloth("#87162d","velvet"),red=cloth("#c82545","satin"),lip=floss("#f05e6b");
  const accent=gilt(),stem=silk("#467443");
  fineBand(g,wine,worn,.086,.784);
  const a=feature(g,[0,.751,depth(worn)+.084],[-.025,0,-.054]);
  ribbons(a,wine,accent,.107,.364,.493,true);
  bow(a,wine,accent,[0,.014,-.006],1.19,.02,(wing,section,s)=>{
    const picots=seq(26,(t,i)=>sample(11,v=>{
      const l=(i+v)/26;
      const p=section(1+.045*sin(PI*v)**.7,l);
      p[2]+=.0035*sin(TAU*l);
      return p;
    }));
    strokes(wing,accent,picots,.00206);
    // Keep the return loops just off the velvet pile.
    binding(wing,floss("#e88c66"),(t,v)=>{
      const p=section(.974+.023*v,t);
      p[0]+=s*.0016;
      p[2]+=.004*sin(TAU*t);
      return p;
    },65,.00179,.63);
  });
  bow(a,red,floss("#ffc7a7"),[0,.019,.039],.874,.126);
  for(const s of sides){
    leaf(a,stem,accent,[.036*s,.013,.093],.152,.036,-1.26*s);
    leaf(a,stem,accent,[.042*s,.015,.09],.13,.038,-2.23*s);
    const anchor=[s*.184,.013,.117];
    strand(a,[anchor,[s*.158,-.088,.102],[s*.122,-.147,.087],[s*.068,-.168,.071],[0,-.138,.061]],pearl(),.0125,true);
    bead(a,gold(),[s*.184,.013,.091],[.014,.014,.029]);
    // The first pearl sits inside the ring at the end of the strand.
    hoop(a,shine(),anchor,.016,.0036);
    for(let j=0;j<8;j++)bead(a,gold(),[anchor[0]+.016*cos(j*PI/4),anchor[1]+.016*sin(j*PI/4),.12],.0032,undefined,8);
  }
  const rose=group(a,[0,.009,.129],[0,0,-.25]);
  bead(rose,wine,[0,0,.005],[.078,.078,.027],undefined,28);
  // Each satin petal cups the previous one. The upper lip rolls out
  // toward the light, with a tight scroll at the heart of the bloom.
  for(let i=0;i<17;i++){
    const u=i/16,phase=i*2.39996+.18*sin(i*3.29);
    const point=(v,t)=>{
      const q=2*v-1,angle=phase+q*(1.28-.364*u)+t*.28;
      const roll=t**4*u;
      const curl=roll*(.0075*sin(phase+q*4.7)-.017*q*q+.015*(1-q*q));
      const r=.012+.078*u-.009*t+.011*t**4-(.003+.008*u)*q*q+curl;
      const z=.026-.045*u+.066*t-.032*q*q*t-.014*roll*cos(2.8*q+phase*.13)
        +.006*cos(q*4+phase)*t**3+.003*sin(9*q+phase)*roll;
      return [r*cos(angle),r*sin(angle),z];
    };
    const petal=panel(rose,i%4===0?silk("#ac122e"):i%3===2?silk("#e13852"):red,24,14,point,.218,.126);
    shade(petal,(x,y,z,k)=>.49+.67*Math.floor(k/25)/14+.05*cos((k%25)*2.38+i));
    sew(petal,.006,{steps:3});
    cord(rose,i%3===2?floss("#ff8291"):lip,sample(24,t=>point(t,1)),.00192,false,30);
    if(i>7){
      const grain=seq(13,(t,j)=>sample(6,v=>{
        const p=point(.047+.93*t+.004*v,.63+.359*v);
        p[2]+=.00065;
        return p;
      }));
      strokes(rose,i%2?floss("#e2435c"):lip,grain,.00076);
    }
  }
  cord(rose,red,sample(64,t=>[.014*t*cos(t*8),.014*t*sin(t*8),.094-.019*t]),.0042,false,68);
  const charm=group(a,[0,-.151,.056]);
  hoop(charm,gold(),[0,0,0],.019,.0045);
  hoop(charm,shine(),[0,-.03,0],.013,.0038,[PI/2,0,0]);
  drop(charm,pearl(),[0,-.053,0],.029);
  bead(charm,gold(),[0,-.019,0],[.009,.011,.009]);
  for(let i=0;i<6;i++){
    const u=i*PI/3;
    cord(charm,gold(),[[0,-.018,.001],[.011*cos(u),-.026,.009*sin(u)],[.017*cos(u),-.036,.014*sin(u)]],.0025);
    bead(charm,shine(),[.017*cos(u),-.036,.014*sin(u)],.0034,undefined,10);
  }
  hoop(charm,shine(),[0,-.025,0],.011,.00187,[PI/2,0,0],22);
}

export function sunCorsage(g,worn){
  const green=cloth("#42795d","satin"),mint=silk("#87a03f"),vein=floss("#cbd572");
  const straw=silk("#ffbc19"),honey=silk("#e47f13"),cream=cloth("#fff3d8","satin");
  const a=feature(g,chest(.125,.682,worn,.064),[.031,.15,-.164]);
  // The brooch pins through the cloth or the fleece. Its backing,
  // spring bar and rolled catch are still visible from the reverse.
  const plate=group(a,[0,0,-.051]);
  bead(plate,brass(),[0,0,0],[.107,.098,.022],undefined,22);
  for(const d of sides)bead(plate,brass(),[d*.072,0,-.02],[.017,.027,.024]);
  hoop(plate,shine(),[0,0,-.012],.088,.0035,undefined,48).scale.y=.92;
  cord(plate,gold(),[[-.079,.003,-.024],[0,.014,-.047],[.079,.003,-.024]],.0041);
  for(let j=-2;j<=2;j++)hoop(plate,gold(),[.073,.007*j,-.036],.011,.0031,[PI/2,0,0],16);
  cord(plate,shine(),[[-.079,-.014,-.025],[-.079,-.009,-.05],[-.079,.008,-.052],[-.079,.014,-.035]],.0043);
  ribbons(a,green,floss("#ffefbf"),.079,.258,.324);
  for(const s of sides){
    leaf(a,mint,vein,[.03*s,0,.012],.216,.052,-s*1.91);
    leaf(a,green,vein,[.022*s,0,.018],.194,.046,-s*2.42);
    const stem=sample(12,t=>[s*(.091+.135*t),.035+.018*sin(t*PI)+.081*t,.012+.018*t]);
    cord(a,green,stem,.008);
    for(const i of [5,9,12]){
      const r=i===12?.041:.029;
      const bud=bloom(a,cream,gilt(),stem[i],r,5,i*.63);
      for(let j=0;j<5;j++){
        const t=j*TAU/5;
        bead(bud,floss("#f0bc67"),[.235*r*cos(t),.235*r*sin(t),.23*r],.092*r,undefined,8);
      }
      bead(bud,shine(),[0,0,.38*r],r*.111,undefined,9);
    }
  }
  for(let layer=0;layer<2;layer++){
    const n=layer?13:16;
    for(let i=0;i<n;i++){
      const p=group(a,[0,0,.019+.018*layer],[0,0,TAU*(i+.429*layer)/n]);
      const h=(layer?.166:.187)*(.97+.04*sin(19*i));
      const face=(u,v)=>{
        const q=u*2-1,curve=sin(PI*v)**.78;
        return [q*(.0038+.031*curve)+.011*sin(21*i)*v*v,.042+(h-.042)*v-.0013*q*q*v**5,
          .017*curve+.011*q*q*curve+.004*cos(PI*3*q)*curve+.008*q*sin(17*i)*v*(1-.78*v**6)+.013*v*(i%3)];
      };
      const cut=panel(p,layer?straw:honey,12,14,face,.12,.204);
      shade(cut,(x,y,z,k)=>.48+3.87*y+.073*sin(k%13*2.38));
      sew(cut,.007,{steps:3});
      if(layer){
        const threads=seq(9,(q,j)=>sample(7,t=>{
          const v=.256+t*(.711-.115*abs(2*q-1)+.02*cos(j*7));
          const f=face(.5+(q-.445)*.89*(.45+.53*sin(PI*t)),v);
          f[2]+=.00124;
          return f;
        }));
        strokes(p,floss("#ffdd69"),threads,j=>j===4?.00165:.00076);
        for(const s of sides)strokes(p,floss("#efa122"),[sample(14,t=>face(.5+s*.21*sin(PI*t)**.46,.21+t*.713))],.00129);
      }
    }
  }
  ball(a,cloth("#5d261a","velvet"),[0,0,.059],[.087,.087,.039]);
  // A dark, tight core opening into two rings of warm anthers. Use the
  // golden angle so the raised knots do not form concentric stripes.
  const ax=PI*(3-sqrt(5));
  const seeds=["#51271e","#743a1c","#9c4d18","#bb681b"].map(floss);
  const yellow=floss("#ffc341"),copper=floss("#db7f14");
  for(let i=0;i<171;i++){
    const t=ax*i,r=.082*sqrt(i/170),k=r/.087;
    const z=.059+.039*sqrt(1-k*k);
    const hue=Math.max(0,Math.min(3,Math.floor(3*k+.64*cos(5.14*i))));
    const seed=group(a,[r*cos(t),r*sin(t),z],[0,0,t]);
    bead(seed,seeds[hue],[0,0,0],[.005,.00548,.007],[.34,k*.83,.52],9);
    const pollen=k>.856?yellow:k>.775?copper:seeds[Math.min(3,hue+1)];
    if(k>.775||i%3===0)bead(seed,pollen,[.003*k,-.001,.0059],k>.775?.00315:.00218,undefined,8);
  }
  const beetle=group(a,[-.132,-.066,.081],[.16,-.21,.56],1.06);
  const ink=finish("enamel","#231d21");
  bead(beetle,ink,[0,.029,0],.016,undefined,20);
  bead(beetle,ink,[0,0,0],[.023,.031,.011],undefined,20);
  for(const s of sides){
    bead(beetle,finish("enamel","#d82723"),[s*.013,0,.003],[.0125,.027,.013],[0,0,s*.093],20);
    for(const y of [-.01,.009])bead(beetle,ink,[s*.014,y,.015],[.0048,.0048,.0025]);
    for(const y of [-.017,.001,.017]){
      const leg=[[.019*s,y,-.002],[.028*s,1.2*y,-.006],[.033*s,1.63*y,-.022]];
      cord(beetle,ink,leg,.00188,false,7,5);
      bead(beetle,ink,leg[2],.0027,undefined,8);
    }
    bead(beetle,ivory(),[.009*s,.035,.011],.003,undefined,10);
    bead(beetle,ink,[.008*s,.036,.013],.00151,undefined,8);
    cord(beetle,ink,[[.005*s,.038,0],[.008*s,.046,.003],[.015*s,.051,.006]],.0016);
    bead(beetle,ink,[.015*s,.051,.006],.0034);
  }
}

export function collegeTie(g,worn){
  const burgundy=cloth("#8c162f","satin"),cream=cloth("#fff1da","cotton"),blue=cloth("#18385d","twill"),golden=gilt();
  fineBand(g,cream,worn,.055,.851,.048);
  const a=feature(g,[0,.784,depth(worn)+.047],[-.01,0,.014]);
  for(const s of sides){
    const at=(u,v,h=0)=>{
      const x=.017+.341*u-(.016+.037*u)*v;
      return [s*x,.004+.157*u-(.122-.105*v*v)*sin(PI*u)**.86+.133*v-.028*(1-v)*u,
        -.52*x*x-.014*v+.017*sin(PI*u)*sin(PI*v)+h];
    };
    const collar=panel(a,cream,30,12,(u,v)=>at(s===1?u:1-u,v),.48,.24);
    sew(collar,.032,{roll:.84});
    cord(a,blue,sample(31,t=>at(t,0,.001)),.008,false,36);
    cord(a,golden,sample(33,t=>at(t,.062,.002)),.00235,false,35);
    stitch(a,floss("#c9a87b"),t=>at(.024+.947*t,.106,.002),25,.00197);
    // Change the grain along the turn of the collar.
    chain(a,floss("#ead5ad"),t=>at(.057+.904*t,.885,.002),28,.004,.0006,.0016);
    stitch(a,floss("#d8c191"),t=>at(.027+.938*t,.943,.002),26,.00173);
    stitch(a,floss("#fff9ee"),t=>at(.02,t,.002),8,.0021);
    const button=group(a,at(.324,.243,.006),[0,.19*s,0]);
    hoop(button,gold(),[0,0,0],.014,.0036);
    bead(button,pearl(),[0,0,.004],[.013,.013,.007],undefined,20);
    for(const j of sides){
      bead(button,brass(),[j*.005,0,.0102],.0024,undefined,8);
      cord(button,floss("#efce8b"),[[j*.005,0,.011],[.001,.001*j,.013],[-j*.005,0,.011]],.00114,false,5,5);
    }
  }
  const tie=(u,v,h=0)=>{
    const q=u*2-1,t=1-v;
    return [.026*t*t+(.036+.055*t)*q,-.389*t+.081*abs(q)*t**3,
      h+.012+.016*cos(q*PI*.62)-.019*t+.012*sin(2*PI*t)];
  };
  const blade=panel(a,blue,20,40,tie,.239,.532);
  sew(blade,.025);
  stitch(a,floss("#6883a0"),t=>tie(t,.036,.002),13,.0021);
  for(const s of sides)stitch(a,floss("#526784"),t=>tie(.5+.427*s,t*.698+.059,.002),20,.00154);
  // A matching keeper sewn to the back of the blade.
  const keeper=(u,v,h=0)=>{
    const [x,y,z]=tie(.13+.74*u,.39+.115*v);
    return [x,y,z-.031-.021*sin(PI*u)-h];
  };
  sew(panel(a,burgundy,14,5,(u,v)=>keeper(1-u,v),.15,.058),.011);
  for(const d of [.11,.89])stitch(a,golden,t=>keeper(t,d,.0016),10,.00186);
  for(let i=0;i<3;i++){
    const strip=t=>.213+.218*i+.137*t;
    const stripe=panel(a,burgundy,20,4,(u,v)=>tie(u,strip(u)+v*.095,.004),.25,.062);
    sew(stripe,.005,{steps:3});
    for(const edge of [0,.095])cord(a,golden,sample(18,t=>tie(t,strip(t)+edge,.005)),.0033,false,22);
    cord(a,floss("#ffe7bb"),sample(18,t=>tie(t,strip(t)+.069,.0058)),.00172,false,22);
    binding(a,floss("#a82b43"),(t,v)=>tie(t,strip(t)+.016+v*.035,.005+.0018*sin(PI*v)),37,.00134,.26);
  }
  const knot=group(a,[0,-.013,.035]);
  const shape=[[-.073,0,0],[-.067,.037,.032],[-.025,.064,.046],[.042,.092,.053],[.064,.083,.046],[.071,0,0]];
  const m=loft(knot,burgundy,shape,.72,52);
  shade(m,(x,y)=>.92+.89*y);
  // Trace both gold stripes around the folded knot and down the reverse.
  const signed=x=>Math.sign(x)*abs(x)**.72;
  for(const [dy,width] of [[0,.00415],[.011,.00194]]){
    const at=t=>{
      const x=signed(sin(TAU*t)),z=signed(cos(TAU*t));
      const y=.01+.039*x+dy;
      const i=shape.findIndex(([h])=>h>=y);
      const s=shape[i-1],e=shape[i],f=(y-s[0])/(e[0]-s[0]);
      const r=k=>s[k]+(e[k]-s[k])*f+.0014;
      return [r(1)*x,y,r(2)*z];
    };
    cord(knot,golden,seq(66,at),width,true,79);
  }
  const crest=group(a,tie(.5,.244,.014),[-.08,0,-.03]);
  const edge=[[0,.042],[-.044,.034],[-.039,-.018],[0,-.052],[.039,-.018],[.044,.034]];
  pad(crest,gold(),edge,.009,42,5);
  pad(group(crest,[0,0,.007],[0,0,0],.83),finish("enamel","#123666"),edge,.009,42,5);
  const border=curve(edge.map(([x,y])=>[.951*x,.951*y,.01]),true);
  cord(crest,shine(),border,.0029,true,55);
  const pin=finish("stone","#d8353b");
  for(const s of sides){
    bead(crest,shine(),[s*.011,.008,.018],[.007,.017,.004],[0,0,-.75*s],18);
    cord(crest,ivory(),[[0,-.011,.019],[.003*s,.002,.021],[.016*s,.015,.022]],.00151);
    const curl=t=>[s*(.004+.026*sin(1.61*t)),-.035+.045*t,.015];
    cord(crest,gold(),sample(14,curl),.00152,false,15);
    for(let j=1;j<=4;j++){
      const p=curl(j*.207);
      bead(crest,shine(),p,[.00217,.0054,.002],[0,0,s*(.16+.077*j)],10);
    }
  }
  mount(crest,pin,[0,-.013,.019],.0078,1,.27);
  for(let i=-2;i<=2;i++)bead(crest,shine(),[.012*i,.031-.0014*i*i,.012],.0026,undefined,8);
}

export function regatta(g,worn){
  const blue=cloth("#204773","twill"),iv=floss("#fff6de"),red=cloth("#ca2332","satin");
  const z=depth(worn);
  const line=(t,v,h=0)=>{
    const angle=(t-.5)*TAU,s=sin(angle),c=cos(angle),f=Math.max(0,c),b=Math.max(0,-c);
    const low=.844-.196*f**4-.243*b**3+.008*cos(8*angle);
    const w=.528+.102*(1-v)+.012*cos(9*angle);
    return [s*(w+h),low+(.97-low)*v,c*(z+.063-.09*v**3+h+.065*s*s+.013*sin(PI*v))];
  };
  const kerchief=panel(g,blue,128,16,line,4,.43,true);
  shade(kerchief,(x,y,z,i)=>.89+.13*cos(9*TAU*(i%129)/128));
  sew(kerchief,.029,{radial:true});
  // A corded lower edge and a flatter woven line pick up different
  // highlights across the folds of the sailor collar.
  cord(g,iv,seq(160,t=>line(t,.088,.003)),.0078,true,190);
  binding(g,floss("#dfd6b5"),(t,v)=>line(t,.061+.052*v,.005+.006*sin(v*PI)),298,.00166,.47);
  const bindingStrip=panel(g,iv,144,3,(t,v)=>line(t,.191+.053*v,.0031),6,.036,true);
  sew(bindingStrip,.0042,{radial:true,steps:3});
  stitch(g,ivory(),t=>line(t,.321,.0017),123,.00265);
  cord(g,floss("#132c56"),seq(156,t=>line(t,.963,.002)),.0054,true,168);
  stitch(g,floss("#8ca6be"),t=>line(t,.894,.001),135,.00225);
  const a=group(g,[0,.668,z+.099]);
  for(const s of sides){
    const tail=group(a,[s*.024,-.033,-.005],[0,-s*.19,s*.682]);
    const item=loft(tail,red,[[-.259,.001,.001],[-.235,.034,.017],[-.189,.059,.031],[-.109,.061,.043],[-.068,.049,.031],[.002,.025,.019],[.02,.002,.002]],.88,36);
    shade(item,(x,y,z)=>.88+.14*cos(95*x));
    const height=profile(item);
    const at=(t,q)=>{
      const x=q*(.02+.019*sin(PI*t)),y=-.173+.167*t;
      return [x,y,height(x,y)+.0009];
    };
    for(const j of sides){
      cord(tail,floss("#ac112d"),sample(15,t=>at(t,j)),.0033,false,17);
      stitch(tail,floss("#f8636b"),t=>at(t,j*.82),11,.00188);
    }
    const seam=t=>{const x=(t-.5)*.081,y=-.21+.031*abs(2*t-1);
      return [x,y,height(x,y)+.001];};
    stitch(tail,gilt(),seam,10,.00195);
    for(const h of [-.174,-.151]){
      const band=t=>{
        const k=TAU*t,rx=.060+.025*(h+.189),rz=.032+.15*(h+.189);
        return [rx*Math.sign(cos(k))*abs(cos(k))**.88,h,rz*Math.sign(sin(k))*abs(sin(k))**.88];
      };
      cord(tail,iv,seq(42,band),.0049,true,48);
    }
  }
  ball(a,red,[0,.016,.008],[.088,.076,.058]);
  const medal=group(a,[0,.016,.061]);
  bead(medal,finish("enamel","#153e70"),[0,0,0],[.063,.063,.015],undefined,32);
  hoop(medal,gold(),[0,0,.003],.061,.0076);
  setting(medal,[0,0,.01],.061,34,.0034);
  hoop(medal,shine(),[0,0,.011],.051,.00174);
  for(let i=0;i<16;i++){
    const t=TAU*i/16;
    bead(medal,i%4?ivory():gold(),[.046*cos(t),.046*sin(t),.014],[i%4?.0033:.005,.0016,.00169],[0,0,t],9);
  }
  star(medal,gold(),[0,0,.016],.041,0,5,.006,.505);
  star(medal,shine(),[0,0,.022],.033,0,5,.004,.41);
  bead(medal,pearl(),[0,0,.028],.0084);
  for(const s of sides){
    const loop=[[.052*s,.033,.04],[.1*s,.044,.036],[.148*s,.056,.008],[.155*s,.04,.006],[.098*s,.016,.019],[.052*s,.003,.036]];
    twisted(a,loop,[iv,floss("#dbbf86")],.0075,.043);
    bead(a,gold(),[.099*s,.029,.029],[.0075,.022,.011],[0,.12*s,-.182*s]);
  }

  // The anchor and its rope are stitched on the reverse. Work directly
  // on the scarf pattern to keep the embroidery clear of the lower bars.
  const back=(x,y,h=.005)=>line(x/3.61,.583+y/.361,h);
  const stemPath=(u,v)=>back((v-.5)*.016,.044-.102*u,.004);
  satin(g,iv,stemPath,34,.002,.00214);
  cord(g,iv,seq(36,t=>back(.021*cos(TAU*t),.061+.021*sin(TAU*t))),.0058,true,44);
  const arm=t=>back((t-.5)*.139,.053*(2*t-1)**2-.069);
  cord(g,iv,sample(24,arm),.0082,false,27);
  cord(g,iv,sample(12,t=>back((t-.5)*.086,.016)),.0058);
  for(const s of sides){
    const p=back(.068*s,-.016);
    bead(g,iv,p,[.015,.009,.007],[0,0,s*.65]);
    bead(g,shine(),back(.044*s,.016),.0078);
  }
  const rope=sample(25,t=>back(.033*sin(2.4*PI*t+.44),.053-.118*t,.013+.005*cos(2.4*PI*t)));
  twisted(g,rope,[gilt(),floss("#fee9b7")],.0044,.026);
}

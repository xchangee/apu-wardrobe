import {
  T,PI,TAU,sin,cos,abs,sides,seq,sample,group,ball,bead,cord,hoop,gold,shine,brass,
  ivory,espresso,solid,cloth,cushion,pad,star,leaf,stitch,oval,loft,shade,panel,
  sew,bloom,bow,finish,silk,floss,gilt,hide,gem,pearl
} from "./craft.js";
import {strokes,chain,satin,binding,mount,briolette,profile} from "./needle.js";
import {sideBag,twisted,fringe,links} from "./fittings.js";

// An old-fashioned sprung purse. The two arched lips meet just behind
// the striped lining. Gather the velvet into the jaws beneath the rivets.
export function cherryPurse(g,worn){
  const velvet=cloth("#a91735","velvet"),red=finish("enamel","#ce1634"),metal=gold();
  const cream=cloth("#ffedce","linen"),stem=floss("#507139");
  const a=sideBag(g,worn,hide("#9c1737"),ivory(),{spread:.177,rise:.102,x:.327,y:.49,roll:-.037});
  const shell=(t,v)=>{
    const q=t*TAU,s=sin(q),c=cos(q);
    const gather=.012*cos(18*q+.38*sin(q*3))*sin(PI*v)**.54;
    const w=.157+.091*sin(PI*(v+.08))-.179*(1-v)**6;
    const d=.041+.074*sin(PI*v)-.039*(1-v)**6;
    const grip=T.MathUtils.smootherstep(v,.6,1);
    // Bind the gathered velvet to the entire metal arch, right down to
    // its two riveted pivots. The lining tucks between the clasp lips.
    const y=-.182+.33*v-.103*s**4*v**3-.044*sin(PI*v)*(1-v)**5;
    const top=.042+.132*abs(c)**.68,roll=Math.sign(c)*.024*abs(c)**.37+.013*c;
    return [s*(T.MathUtils.lerp(w,.178,grip)+gather),T.MathUtils.lerp(y,top,grip),T.MathUtils.lerp(c*d,roll,grip)+c*gather];
  };
  const pouch=panel(a,velvet,144,34,shell,1.84,.56,true);
  shade(pouch,(x,y,z,i)=>.9+.15*cos(TAU*(i%145)/8)-.15*Math.max(0,y*7));
  sew(pouch,.014,{radial:true,steps:4});
  // The edge of the lining folds into the clasp. Front and rear are
  // gathered into the same seam, with a pair of tiny piping cords.
  const welt=floss("#730d2c");
  for(const s of sides){
    const rim=t=>shell(.25+.5*t,s===1?.026:.966);
    cord(a,welt,sample(64,rim),.0045);
  }
  bead(a,velvet,[0,-.179,0],[.016,.006,.014]);
  const patch=group(a,[0,-.017,.123],[-.03,.01,0]);
  const medallion=t=>{
    const d=1+.044*cos(14*TAU*t);
    return [.131*d*cos(TAU*t),.114*d*sin(TAU*t),-.019*cos(TAU*t)**2];
  };
  // Open picot trim: the red visible in the tiny eyelets is the bag.
  const lace=floss("#fff2cb");
  const loops=seq(42,(t,i)=>sample(10,v=>{
    const q=TAU*(t+(v-.5)*.915/42);
    const f=.984+.048*cos(14*q)+(.094+.013*cos(i*TAU/3))*sin(PI*v);
    return [.131*f*cos(q),.114*f*sin(q),.003-.018*cos(q)**2+.004*sin(PI*v)];
  }));
  strokes(patch,lace,loops,.0029);
  cushion(patch,cream,medallion,.025,140,10);
  chain(patch,gilt(),t=>[.117*cos(TAU*t),.1*sin(TAU*t),.015-.018*cos(TAU*t)**2],32,.0031,.0022,.0017);
  cord(patch,floss("#f6c488"),seq(112,t=>{const [x,y,z]=medallion(t);return [x,y,z+.005]}),.004,true,136);
  for(const s of sides){
    const jaw=sample(48,t=>[.179*cos(PI*t),.042+.132*sin(PI*t)**.68,s*(.024+.013*sin(PI*t))]);
    cord(a,metal,jaw,.015,false,56,12);
    cord(a,shine(),jaw.map(([x,y,z])=>[x,y-.012,z+s*.009]),.004,false,56);
    if(s===1){
      for(let j=1;j<32;j++){
        const t=j*PI/32;
        bead(a,shine(),[.179*cos(t),.042+.132*sin(t)**.68,.037+.013*sin(t)],.0044,undefined,9);
      }
    }
    cord(a,velvet,[[s*.177,.05,0],[s*.177,.032,.022],[s*.163,.017,.037]],.024);
    bead(a,brass(),[s*.177,.05,.014],[.022,.022,.041]);
    bead(a,shine(),[s*.177,.05,.051],.012,undefined,22);
    cord(a,brass(),[[s*.171,.054,.061],[s*.177,.05,.063],[s*.183,.046,.061]],.0018);
    hoop(a,metal,[s*.177,.05,.055],.015,.0026);
    cord(a,metal,[[s*.036,.177,s*.028],[s*.023,.205,s*.014]],.010);
    bead(a,metal,[s*.023,.205,s*.014],[.026,.017,.026],undefined,22);
    bead(a,pearl(),[s*.023,.218,s*.014],.021,undefined,28);
    hoop(a,shine(),[s*.023,.212,s*.014],.022,.0034,[PI/2,0,0]);
    const y0=-.03+.007*s;
    const sprig=[[s*.036,y0+.025,.053],[s*.029,.021,.046],[.004,.062,.036]];
    cord(patch,stem,sprig,.0057);
    cord(patch,floss("#b9ce69"),sprig.map(([x,y,z])=>[x-.002,y,z+.005]),.00138);
    const fruit=bead(patch,s===1?red:finish("enamel","#ae0b2a"),[s*.044,y0,.046],[.045,.043,.037],[.19,0,.19*s],42);
    const verts=fruit.geometry.attributes.position;
    for(let k=0;k<verts.count;k++){
      const x=verts.getX(k),y=verts.getY(k),z=verts.getZ(k);
      const groove=Math.exp(-13*(x*x+(z-.13)**2));
      verts.setXYZ(k,x*(1+.157*y),y-.27*groove*Math.max(y,0)**2,z*(1+.08*y-.04*Math.exp(-18*x*x)));
    }
    fruit.geometry.computeVertexNormals();
    shade(fruit,(x,y,z)=>.87+.35*y-.177*Math.exp(-20*x*x));
    hoop(patch,metal,[s*.044,y0,.036],.043,.0035,[0,0,.22*s]);
  }
  leaf(patch,silk("#739544"),floss("#b5cc64"),[.002,.057,.038],.077,.022,-1.9);
  const petals=bloom(patch,silk("#fff2cc"),metal,[-.031,.051,.038],.026,5);
  bead(petals,pearl(),[0,0,.009],.0064,undefined,16);
  // An embroidered signature on the back, exposed when the bag turns.
  const rear=group(a,[0,-.022,-.116],[0,PI,.17]);
  bloom(rear,cream,metal,[0,0,0],.061,6);
  for(const s of sides)leaf(rear,stem,gilt(),[s*.026,-.019,.006],.064,.017,-2.21*s);
  bead(rear,pearl(),[0,0,.02],.014);
}

// A slip pocket with a curved thumb notch, two rivets and a small stamp.
function slipPocket(g,shell,tall){
  const height=profile(shell),a=group(g,[0,0,0],[0,PI,0]);
  const m=hide(tall?"#a25b32":"#416895");
  const wax=floss(tall?"#f7c88e":"#add6ee");
  const edge=hide(tall?"#824228":"#314a70");
  const point=(u,v,h=0)=>{
    const d=2*u-1,x=(tall?.151:.139)*d*(1-.069*(1-v)**4);
    const y0=(tall?-.103:-.065)+.019*d**6;
    const y1=(tall?.051:.044)-.023*Math.exp(-14*d*d);
    const y=y0+(y1-y0)*v;
    return [x,y,height(-x,y)+.006+.006*v*(1-d**6)+h];
  };
  const front=panel(a,m,36,11,point,.47,.23);
  sew(front,.009,{steps:4});
  cord(a,edge,sample(37,t=>point(t,1,.0004)),.00325);
  for(const s of sides){
    stitch(a,wax,t=>point(.5+.458*s,.08+.855*t,.001),tall?9:6,.00151);
    bead(a,gold(),point(.5+.458*s,.886,.0024),.0049);
  }
  for(const v of [.089,.907])stitch(a,wax,t=>point(.04+.92*t,v,.001),21,.00161);
  const logo=group(a,point(.5,.48,.0006));
  if(tall){
    pad(logo,edge,[[-.015,.012],[-.007,-.006],[.001,-.025],[.012,-.005],[.015,.011],[0,.013]],.0019,28,4);
    for(const j of [-1,0,1])bead(logo,gold(),[.009*j,.021-.003*abs(j),0],[.0036,.009,.002],[0,0,-j*.78],10);
    cord(logo,gold(),[[-.008,.004,.002],[.001,.004,.002]],.00165);
  }else{
    star(logo,edge,[0,0,0],.023,-.17,5,.002);
    star(logo,gold(),[0,0,.002],.016,-.17,5,.0019);
  }
}

export function rabbitPouch(g,worn){
  const oatmeal=cloth("#f4d5ab","fur"),cream=cloth("#fff1d9","fur"),pink=cloth("#e99591","velvet");
  const brown=hide("#ae673c"),nose=floss("#813426"),strap=hide("#879957");
  const a=sideBag(g,worn,strap,ivory(),{x:.321,y:.47,spread:.177,rise:.108,extra:.002,turn:.32});
  for(const s of sides){
    const ear=group(a,[s*.092,.111,-.013],[.07,.06*s,-s*(s>0?.47:.275)]);
    ball(ear,oatmeal,[0,.093,0],[.061,.146,.036]);
    ball(ear,pink,[0,.109,.021],[.037,.102,.021]);
    stitch(ear,ivory(),t=>[.032*cos(TAU*t),.109+.086*sin(TAU*t),.034],19,.0026);
    if(s===1){
      const flower=bloom(ear,silk("#fff6dc"),gold(),[.027,.081,.044],.052,7,-.09);
      bead(flower,pearl(),[0,0,.018],.009,undefined,18);
      for(let k=0;k<7;k++){
        const q=TAU*k/7;
        bead(flower,floss("#ffd387"),[.025*cos(q),.025*sin(q),.010],[.010,.0019,.002],[0,0,q],8);
      }
      leaf(ear,silk("#748938"),floss("#e2dc98"),[.038,.052,.036],.081,.026,-2.3);
    }
  }
  const leather=cushion(a,brown,oval(.226,.176,0,.86),.09,64,12);
  slipPocket(a,leather,true);
  const face=group(a,[0,-.013,.039]);
  cushion(face,cream,oval(.225,.166,0,.89),.084,68,12,[0,0],.63);
  cord(a,oatmeal,seq(64,oval(.224,.165,.05,.9,0,-.011)),.009,true,80);
  const trim=floss("#d4a06b");
  const hem=oval(.21,.154,.051,.89);
  const inside=oval(.202,.147,.058,.89);
  binding(face,trim,(t,v)=>{
    const a=hem(t),b=inside(t);
    return [a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,a[2]+.009*v+.001*sin(v*PI)];
  },72,.00186,.48);
  const zipper=t=>[.226*cos(t*PI),.178*sin(t*PI),.008];
  const slope=t=>Math.atan2(.222*sin(t*PI),.174*cos(t*PI));
  cord(a,brown,sample(52,zipper),.01);
  for(const s of sides)cord(a,trim,sample(54,t=>[.229*cos(t*PI),.18*sin(t*PI),.008+s*.011]),.0021,false,57);
  for(let i=0;i<60;i++){
    const t=(i+.5)/60;
    const tooth=group(a,zipper(t),[0,0,slope(t)]);
    bead(tooth,i%2===0?gold():shine(),[.007,0,.004*(i%2?1:-1)],[.005,.0048,.0097],undefined,10);
  }
  const slide=group(a,zipper(.12),[0,.13,slope(.12)]);
  bead(slide,gold(),[0,0,.011],[.017,.023,.011],undefined,18);
  hoop(slide,shine(),[0,0,.025],.014,.004,[PI/2,0,0]);
  for(const s of sides){
    const x=.081*s;
    bead(face,espresso(),[x,.012,.079],[.018,.022,.013],undefined,26);
    bead(face,ivory(),[x-.005,.019,.09],.0048);
    const blush=group(face,[s*.134,-.03,.073],[0,s*.35,0]);
    bead(blush,pink,[0,0,0],[.034,.019,.014]);
    for(const k of [-1,0,1])cord(blush,floss("#f9b3ab"),[[k*.012-.003,-.008,.011],[k*.012,0,.0145],[k*.012+.003,.008,.011]],.00195,false,5,5);
    cord(face,nose,[[0,-.024,.087],[s*.015,-.034,.087],[s*.035,-.026,.087]],.0042);
  }
  bead(face,nose,[0,-.01,.087],[.017,.012,.01]);
  satin(face,floss("#a8533b"),(u,v)=>[(u-.5)*.026*(.7+.36*v),-.018+.016*v,.094-.003*(2*u-1)**2],9,.004,.0016);
  cord(face,nose,[[0,-.012,.087],[0,-.025,.087]],.0042);
  const charm=group(a,[.206,-.012,.102],[-.016,.12,-.27]);
  const eyelet=new T.Vector3(0,0,.025).applyEuler(slide.rotation).add(slide.position);
  charm.updateMatrix();
  eyelet.applyMatrix4(charm.matrix.clone().invert());
  links(charm,[eyelet.toArray(),[.016,.081,-.036],[.007,.053,-.012],[.004,.011,0]],gold(),.012);
  hoop(charm,shine(),[0,.021,0],.012,.003,undefined,22);
  const orange=cloth("#ef7726","twill");
  pad(charm,orange,[[0,.023],[-.042,.016],[-.051,-.012],[-.026,-.096],[0,-.134],[.03,-.083],[.05,-.011],[.036,.017]],.033,46,7,[0,-.036]);
  for(const side of sides)stitch(charm,floss("#ffd083"),t=>[side*(.043-.036*t**1.46),-.011-.107*t,.021-.008*t],8,.00156);
  for(let k=0;k<3;k++){
    const s=k%2?-1:1;
    cord(charm,floss("#b95122"),[[s*.04*(1-k*.2),-.011-.028*k,.023],[s*.028*(1-k*.2),-.012-.028*k,.031],[s*.012,-.013-.028*k,.035]],.0027);
    const t=(k-1)*.66;
    leaf(charm,silk("#63923b"),floss("#b6c852"),[.005*sin(t),.016,.001],.059-.006*abs(t),.014,-t);
  }
}

export function cloudPurse(g,worn){
  const blue=cloth("#74a7c6","twill"),milk=cloth("#fff5df","fur"),indigo=hide("#4b78ab");
  const threads=["#df5763","#ff9d4a","#ffcf5a","#75b894","#6495c3","#907bb2"].map(floss);
  const a=sideBag(g,worn,blue,ivory(),{x:.29,y:.498,spread:.198,rise:.079,extra:.014,turn:.34,roll:.025});
  const edge=[[-.236,-.069],[-.262,-.005],[-.241,.056],[-.183,.075],[-.125,.135],[-.066,.139],[-.017,.117],[.055,.149],[.114,.126],[.154,.073],[.219,.061],[.255,.008],[.227,-.059],[.17,-.091],[.001,-.099],[-.155,-.097]];
  slipPocket(a,pad(a,indigo,edge,.081,94,11),false);
  const face=group(a,[0,0,.035]);
  const nap=profile(pad(face,milk,edge,.083,94,11));
  for(let i=0;i<threads.length;i++){
    const r=.187-.023*i;
    const arc=t=>[r*cos(PI*t),.046+r*sin(PI*t),.008];
    cord(a,threads[i],sample(54,arc),.0137,false,56,10);
    const wraps=seq(Math.round(282*r),t=>sample(6,v=>{
      const q=PI*(t+.002*(v-.5)/r);
      const h=r+.0129*cos(v*PI);
      return [h*cos(q),.046+h*sin(q),.008+.0139*sin(PI*v)];
    }));
    strokes(a,threads[i],wraps,.00185);
  }
  for(const s of sides){
    const p=t=>[s*.076+(t-.5)*.065,.027-.018*sin(PI*t),.083];
    cord(face,floss("#613834"),sample(15,p),.0056);
    satin(face,floss("#572e2a"),(t,v)=>{
      const [x,y,z]=p(t);return [x+.003*(v-.5),y+.008*(v-.5),z+.002];
    },21,.004,.00169);
    bead(face,threads[0],[s*.119,-.009,.077],[.026,.013,.006]);
  }
  cord(face,solid("#ad4d4f"),[[-.022,.003,.087],[0,-.009,.087],[.022,.003,.087]],.0048);
  for(let i=-1;i<=1;i++){
    const x=.157*i,d=i===0?.198:.171;
    links(a,[[x,-.091,.019],[x,-d+.05,.026]],gold(),.011);
    const c=group(a,[x,-d,.027],[0,0,-i*.13]);
    const dew=finish("stone",["#4f9fda","#fb9359","#68cdb9"][i+1]);
    // Cut a pear-shaped crown, deeper near the belly of each drop.
    briolette(c,dew,[0,0,.003],.039);
    const cap=group(c,[0,.045,0]);
    for(let k=0;k<3;k++)hoop(cap,k===1?gold():shine(),[0,k*.0042,0],.0135-k*.0024,.00235,[PI/2,0,0],20);
    hoop(c,gold(),[0,.039,0],.015,.0038,[PI/2,0,0]);
    bead(c,shine(),[0,.047,0],[.012,.013,.012]);
    for(const s of sides)cord(c,gold(),[[0,.043,.013],[.012*s,.032,.013],[.017*s,.02,.012]],.00235);
  }
  star(a,gilt(),[.178,.07,.098],.063,-.31);
  star(a,shine(),[.178,.07,.108],.042,-.31);
  mount(a,finish("stone","#f77835"),[.178,.07,.12],.014,1,-.31,5);
  const edgeLine=new T.CatmullRomCurve3(edge.map(([x,y])=>new T.Vector3(x,y,0)),true);
  const outline=t=>{
    const p=edgeLine.getPointAt(t);
    return [.94*p.x,.92*p.y,.048];
  };
  stitch(face,floss("#d8b387"),outline,59,.00242);
  for(let j=0;j<3;j++){
    const x=-.164+j*.021,y=.026+j*.018;
    const deco=group(face,[x,y,nap(x,y)+.0036],[-.2,-.19,0]);
    bead(deco,pearl(),[0,0,.001],j===1?.0109:.0072,undefined,16);
    hoop(deco,gold(),[0,0,0],j===1?.0114:.008,.0017,undefined,18);
  }
}

export function tulipBasket(g,worn){
  const honey=finish("cane","#c98842"),light=finish("cane","#edb46c"),cane=finish("cane","#995523");
  const handle=hide("#a45d35"),leafGreen=silk("#659746"),stem=floss("#507b39");
  const a=sideBag(g,worn,handle,ivory(),{x:.314,y:.44,spread:.202,rise:.09,roll:-.045,extra:.02});
  // Vertical stakes and split cane go over and under one another on
  // successive rows. The underside is laid as a separate coiled mat.
  const hull=(u,v,d=0)=>{
    const t=TAU*u;
    return [(.185+.043*v+d)*sin(t),-.125+.229*v,(.085+.031*v+d)*cos(t)];
  };
  const base=panel(a,cane,72,10,(u,v)=>hull(u,v,-.009),1.5,.33,true);
  sew(base,.01,{radial:true});
  const warp=32,rows=10;
  for(let j=0;j<warp;j++)cord(a,honey,sample(21,v=>hull(j/warp,v,.005*cos(PI*(j+v*rows-.5)))),.0095,false,32,6);
  for(let i=0;i<rows;i++){
    const point=(u,v)=>hull(u,(i+.5+.89*(v-.5))/rows,-.008*cos(PI*(warp*u+i)));
    const band=panel(a,i%3===0?honey:light,144,2,point,1.94,.047,true);
    shade(band,(x,y,z,j)=>.82+.16*sin(PI*Math.floor(j/145)/2)+.038*sin(j%145));
    sew(band,.007,{radial:true,steps:2});
    // A split longitudinal fibre catches the light along each dark reed.
    if(i%3!==0)continue;
    const ridge=seq(144,u=>{
      const [x,y,z]=point(u,.39);
      return [x+.0012*sin(TAU*u),y,z+.0012*cos(TAU*u)];
    });
    cord(a,light,ridge,.00098,true,144,5);
  }
  for(const v of [0,1]){
    for(const s of sides)cord(a,s===1?light:honey,seq(216,u=>{
      const t=u*TAU*34,p=hull(u,v,s*.007*cos(t));p[1]+=.008*s*sin(t);return p;
    }),.009,true,230,6);
  }
  // Fine bindings at four load points wrap around the top braid.
  for(const u of [.118,.382,.618,.882]){
    for(let j=-2;j<=2;j++){
      const t=u+.004*j;
      cord(a,j===0?honey:light,seq(15,q=>{
        const p=hull(t,1,.015*cos(TAU*q));
        p[1]+=.0155*sin(TAU*q);return p;
      }),.0029,true,16,5);
    }
  }
  bead(a,cane,[0,-.121,0],[.185,.013,.084],undefined,26);
  cord(a,honey,sample(140,u=>[.179*u*sin(8*u*TAU),-.128-.004*cos(PI*u),.08*u*cos(8*u*TAU)]),.008,false,149,6);
  const arch=sample(18,t=>[.209*cos(t*PI),.093+.235*sin(t*PI),-.009]);
  twisted(a,arch,[honey,light,cane],.016,.052);
  for(const side of sides){
    // Bind the ends of the twisted handle to the rim.
    for(let j=0;j<4;j++){
      const ang=(.029+.021*j)*side;
      const x=.209*cos(ang)*side;
      hoop(a,j===1?gold():honey,[x,.093+.235*sin(abs(ang)),-.009],.017,.0034,[PI/2,0,ang]);
    }
  }
  const tulips=["#de3853","#ffa927","#f78ba2","#ff6944","#b5709b"].map(c=>cloth(c,"satin"));
  const stems=[[-.159,.203,-.019,.45],[-.085,.249,.022,.17],[.008,.216,-.023,-.06],[.096,.245,-.008,-.31],[.162,.185,.026,-.5]];
  for(const [j,[x,y,z,angle]] of stems.entries()){
    cord(a,stem,[[x*.65,.055,z*.7],[x*.91,y-.06,z],[x,y,z]],.008);
    const bloom=group(a,[x,y,z],[.135+.125*sin(2.48*j),.91*j,angle],[1,.96+.082*cos(j*3),1]);
    const mat=tulips[j];
    bead(bloom,mat,[0,-.004,0],[.034,.045,.034],undefined,20);
    for(let i=0;i<5;i++){
      const b=group(bloom,[0,0,0],[0,TAU*i/5,0]);
      const petal=(u,v)=>{
        const c=2*u-1,f=sin(PI*v)**.56,theta=c*(.47+.39*f)+.089*sin(v*PI);
        const r=.008+.034*sin(2.4*v)**.71+.005*v+.003*c+(.0066+.0024*cos(i*1.26+j))*v**5;
        const lip=(.013*(1-c*c)+.003*sin(i+2*c+j))*v**3,fold=.00065*cos(PI*c*4)*f;
        return [sin(theta)*r,-.049+(.101+.003*(i%3))*v+lip,cos(theta)*(r+fold)];
      };
      const face=panel(b,mat,12,12,petal,.132,.207);
      shade(face,(x,y,z)=>.81+y*6.81+.06*sin(x*256));
      sew(face,.0036,{steps:3});
      const darts=[-.2,0,.2].map((d,l)=>sample(8,v=>{
        const [x,y,z]=petal(.5+d*(.6+.4*v),.12+v*(.73-.075*(l%2)));
        return [x,y,z+.00083];
      }));
      strokes(b,mat,darts,.00068);
      cord(b,mat,sample(14,t=>petal(t,1)),.00165,false,16,5);
    }
    leaf(a,leafGreen,floss("#c4c974"),[x*.85,.094,z+.022],.11,.026,angle+.78,.19);
  }
  for(const [j,x] of [-.179,-.117,-.025,.06,.149].entries()){
    bloom(a,silk("#fff1d8"),gold(),[x,.136+.023*(j%2),.077-.018*(j%2)],.045-.006*(j%2),6,j*.26);
  }
  const check=cloth("#bc3242","check","#fff6d8");
  for(const s of sides){
    const tail=group(a,[.026*s,-.006,.135],[.02,-.24*s,s*.487]);
    const hem=(u,v)=>[(u-.5)*.059,-.095+.139*v+.021*(1-abs(2*u-1))*(1-v)**4,.005*sin(PI*u)];
    const face=panel(tail,check,8,10,hem,.24,.48);
    sew(face,.009,{steps:4});
    for(const u of [.057,.943])stitch(tail,ivory(),t=>hem(u,t),12,.00125);
    cord(tail,floss("#f9dda4"),sample(14,t=>hem(t,.016)),.0021);
  }
  const tie=bow(a,check,ivory(),[0,.057,.139],.488,.09);
  tie.children.at(-1).material=cloth("#bb3041","velvet");
  hoop(tie,gold(),[0,0,.077],.038,.006);
  bead(tie,pearl(),[0,0,.08],.034,undefined,26);
  for(let i=0;i<10;i++){
    const k=TAU*i/10;
    bead(tie,shine(),[.04*sin(k),.04*cos(k),.084],.0059,undefined,9);
  }
}

export function koiPouch(g,worn){
  const red=cloth("#d32a2b","brocade"),yellow=gilt(),vermilion=silk("#ed5037");
  const cream=cloth("#ffe3a7","linen"),golden=gold(),thread=floss("#9a1824");
  const a=sideBag(g,worn,red,shine(),{x:.278,y:.492,spread:.127,rise:.156,extra:.017,turn:.29,roll:-.17,width:.046});
  const fish=group(a,[-.042,0,0],[0,0,0]);
  const silhouette=[[-.208,.014],[-.18,.085],[-.111,.145],[.002,.171],[.124,.13],[.196,.039],[.201,-.032],[.127,-.123],[0,-.148],[-.128,-.111],[-.185,-.064]];
  const bodyZ=profile(pad(fish,red,silhouette,.103,82,11));
  // Two pleated silk caudal fins with their veins continuing into
  // a gilded tie. A separate scalloped fin peeks below the side.
  for(const s of sides){
    const tail=group(fish,[.163,.007,0],[0,.073*s,.198*s]);
    const point=(u,v)=>{
      const t=.6*u+.19;
      return [.17*v*(1-.2*u)+.018*sin(PI*u)*v,u*s*.038*(1-v)+s*(.05+.091*u)*v,.035*sin(t*5*PI)*v+.004];
    };
    const p=panel(tail,vermilion,28,12,(u,v)=>point(s>0?1-u:u,v),.28,.27);
    sew(p,.019,{steps:4});
    cord(tail,yellow,sample(25,u=>point(u,1)),.0075);
    for(const u of [.12,.39,.65,.92]){
      for(const d of sides)cord(tail,yellow,sample(9,t=>{
        const [x,y,z]=point(u,t);return [x,y,z+(d>0?.004:-.019)];
      }),.00286);
    }
    const gills=seq(16,(v,j)=>sample(6,t=>{
      const [x,y,z]=point(.06+.873*v,.22+.668*t);
      return [x,y,z+.00096];
    }));
    strokes(tail,floss("#fd8660"),gills,.00138);
    stitch(tail,thread,t=>{const [x,y,z]=point(t,.921);return [x,y,z+.003]},17,.0023);
  }
  ball(fish,yellow,[.178,.01,.015],[.034,.067,.069]);
  // The face, eye rings and wave embroidery are finished on both
  // sides of the purse. Keep the central brocade visible between them.
  ball(fish,cream,[-.112,.001,0],[.105,.118,.109]);
  for(const s of sides){
    const at=t=>[-.056+.042*sin(t*PI),.118*(1-2*t),s*(.072+.041*sin(PI*t))];
    cord(fish,yellow,sample(12,at),.0064);
    stitch(fish,thread,t=>{const [x,y,z]=at(t);return [x-.011,y,z]},16,.0026);
    const eye=group(fish,[-.128,.036,s*.105],[-.16*s,s===1?-.23:PI+.23,0]);
    hoop(eye,golden,[0,0,0],.035,.006);
    hoop(eye,thread,[0,0,-.004],.042,.0024);
    bead(eye,finish("enamel","#a85822"),[0,0,.002],[.031,.031,.014],undefined,28);
    bead(eye,espresso(),[-.004,.003,.009],[.024,.024,.011],undefined,26);
    bead(eye,pearl(),[-.011,.012,.019],.0063,undefined,16);
    for(let i=0;i<8;i++){
      const angle=TAU*(i+.5)/8;
      bead(eye,shine(),[.035*cos(angle),.035*sin(angle),.005],.0025,undefined,8);
    }
    for(let j=0;j<4;j++)for(let k=0;k<(j%2?3:4);k++){
      const u=.005+.04*j,v=.058*(k-(j%2?1:1.5));
      const point=t=>{
        const x=u+.019*cos(PI*(t-.5)),y=v+.029*sin(PI*(t-.5));
        return [x,y,s*(bodyZ(x,y)+.0028)];
      };
      cord(fish,yellow,sample(12,point),.0036,false,15);
      const rows=seq(12,(q,l)=>sample(4,t=>{
        const [px,py]=point(.047+.908*q);
        const spread=sin((.047+.908*q)*PI)**.62;
        const x=px-.019*t*spread,y=py-.006*(py-v)*t/.029;
        return [x,y,s*(bodyZ(x,y)+.00155+.0025*sin(t*PI))];
      }));
      strokes(fish,(k+j)%2?floss("#ff9350"):floss("#f76633"),rows,.00133);
      const [x,y]=point(.5);
      bead(fish,j%2?golden:shine(),[x-.012,y,(bodyZ(x-.012,y)+.005)*s],.004,undefined,10);
    }
    const fin=group(fish,[.002,-.041,s*.114],[0,0,-.5]);
    bead(fin,vermilion,[.039,0,0],[.073,.041,.018]);
    for(let j=-1;j<=1;j++)cord(fin,yellow,[[0,0,s*.014],[.045,.012*j,s*.02],[.094,.02*j,s*.009]],.0027);
  }
  for(const d of sides)bead(fish,vermilion,[-.21,.01+d*.013,0],[.023,.013,.039]);
  for(const s of sides){
    const wrap=group(fish,[.178,.011,.015],[0,0,.02*s]);
    hoop(wrap,golden,[.014*s,0,0],.062,.0039,[0,PI/2,0],46);
    const setting=group(fish,[.178,.01,.015+.067*s],[0,s>0?0:PI,0]);
    mount(setting,finish("jade","#88dcc4"),[0,0,0],.014,1,.45);
  }
  const lip=loft(a,red,[[.12,.136,.07],[.15,.146,.067],[.177,.133,.058],[.209,.152,.072],[.216,.143,.065]],.88);
  const p=lip.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const k=.007*cos(12*TAU*i/73);
    p.setY(i,p.getY(i)+k);p.setZ(i,p.getZ(i)+k);
  }
  lip.geometry.computeVertexNormals();sew(lip,.014,{radial:true});
  cord(a,yellow,seq(72,t=>[.152*sin(TAU*(t-.5)),.211+.007*cos(12*t*TAU),.072*cos(TAU*(t-.5))+.007*cos(12*t*TAU)]),.005,true,114);
  for(const v of [.164,.177])cord(a,yellow,seq(56,t=>[.143*cos(t*TAU),v,.071*sin(t*TAU)]),.006,true);
  binding(a,vermilion,(t,v)=>{
    const q=TAU*t+.041*v;
    return [(.146+.004*sin(PI*v))*cos(q),.158+.025*v,(.073+.005*sin(PI*v))*sin(q)];
  },52,.00156);
  for(const s of sides){
    cord(a,thread,seq(28,t=>[.034*s*(1+cos(t*TAU)),.175+.022*sin(t*TAU),.083]),.008,true);
  }
  bead(a,gold(),[0,.174,.088],.017);
  gem(a,finish("stone","#ed343f"),[0,.174,.104],.010);
  hoop(a,shine(),[.174,-.056,.046],.028,.006);
  fringe(a,floss("#e72025"),golden,[.18,-.099,.056],.118,.028,.18);
}

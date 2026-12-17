import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {castOn,pileEdge} from './city-yarn.js';
import {shawl,quilt} from './route466.js';
export function route526(A,tuck){
  [parasol,sun,pass,celadon,cane,tiles,pages,shoots,karst,meander,picker,maple,lemon,wind,fern][A.n-526](A,tuck);
}
function parasol(A,tuck){
  const {g,cut:{basis,pos},mat,tuft,line,loop,rope,bead}=A;
  const c='#5c6c83',thread='#c8ced0';
  for(const u of [0,1])cord(g,floss(c),v=>pos(u,v,.004),.016,38);
  const dew=solid('#b9c7d3',.214,.166);dew.transparent=true;dew.opacity=.66;
  for(let j=0;j<37;j++){
    const x=400+183*sin(23*j+.6),y=117+104*cos(j*3.826);
    if(y<101||abs(x-400)<22)continue;
    const r=.006+.008*(1+cos(63*j))*.56;
    bead(dew,x,y,.007,r);bead('#ffebdd',x-1,y-2,.004+r,.0028);
  }
  if(tuck)return;
  for(let k=0;k<14;k++){
    const f=(u,t,h=0)=>{
      const v=1-t;
      let a=.09+(tau-.18)*(u+k)/14;if(a>PI)a-=tau;
      const side=abs(sin(a)),end=.442+.061*abs(2*u-1)-.116*min(1,abs(a));
      const p=basis(a,.946-end*v,.019+.058*v+.277*(1-t**5.1)*side**2+.033*sin(PI*u)*v+h);
      p[1]+=.103*sin(PI*t)*side**2+.054*side**3*v+.039*side**3*t+.063*(1-min(1,abs(a)*2))**4*v;
      return p;
    };
    facing(g,mat(k%2?'#a9353a':'#9b2932','shell','油纸伞面'),f,.019,.271,{cols:14,rows:12,loop:false});
    cord(g,floss(thread),u=>f(u,0,.004),.0058,21);
    cord(g,floss(thread),t=>f(.003,t,.004),.0066,24);
    stitch(g,floss('#f6937c'),u=>f(u,.072,.003),11,.00231);
    for(const [u,t,r] of [[.357,.146,.011],[.519,.343,.008],[.74,.53,.014]])ball(g,dew,f(u,t,.008),[r,r,r]);
  }
  for(const s of sides){
    const x=400+s*39,y=s<0?157:184;
    rope(c,.012,[[400,17,.098],[400+16*s,43,.121],[x,y,.063]]);
    tuft('#fbe2c7',x,y,.049,.066);
    line('#677389',u=>[400+s*(34+21*u*cos(tau*u*2.15)),20+21*u*sin(tau*u*2.15),.097],.01,51);
  }
  tuft('#576274',400,20,.027,.095);
}
function sun(A){
  const {mat,g,cut:{pos},line,bead,loop,oval,tack}=A;
  const bronze=mat('#c0803b','satin','铜色包绳'),amber='#dfae59',shadow='#864e22';
  for(const u of [0,1])cord(g,bronze,v=>pos(u,v,.009),.0126,22);
  const rim=loop(bronze,400,115,88,91,.024,.0146);
  tack(amber,rim,67,.00323);
  for(let j=0;j<5;j++){
    const a=tau*(j/5-.25);
    const rod=(t,k=0)=>[400+86*t*cos(a)-k*sin(a),115+91*t*sin(a)+k*cos(a),.029];
    line(bronze,t=>rod(t),.0141,21);
    line(amber,t=>{const q=rod(t,1.9);q[2]+=.013;return q},.0029,13);
    A.fasten(amber,...rod(.96),.007);
  }
  oval('#c5823d',400,115,28,28,.043,shadow,.011,'satin',0,'太阳器铜心');
  loop(amber,400,115,21,22,.056,.0053);
  bead('#d6a55f',400,115,.061,.039,.36);
}
function pass(A,tuck){
  const {g,cut:{pos},mat,collar,tuft,line,tack,square,patch}=A;
  if(!tuck)collar('#2f3914','#292e11',211,56,.042,0,'cord',19);
  tuft('#29360d',400,28,.051,.069);
  for(const u of [.008,.992])stitch(g,floss('#d5b36a'),t=>pos(u,t,.004),19,.00356);
  stitch(g,floss('#f6d69b'),u=>pos(u,.055,.008),91,.00367);
  for(const s of sides){
    const cliff=(u,t,d=0)=>{
      const b=.092*sin(13*t+2*u)+.125*sin(5*t+u),x=42+14*t+u*(22+118*t)+8*b;
      return [400+s*x,65+118*t-12*sin(u*PI)+9*u-16*u*t,.013+.007*sin(u*PI)*sin(t*PI)+.005*b+d];
    };
    patch(s===1?'#964011':'#af4b16',(u,t)=>cliff(s>0?u:1-u,t),.019,26,21,'suede','剑门双峰');
    for(const k of [.16,.333,.52,.811])line('#cb7324',t=>cliff(k+.042*sin(t*10+k*6),t,.002),.00341,21);
    tack('#e1973c',t=>cliff(.037,t,.004),14,.00267);
  }
  const tab=(u,t,h=0)=>A.cut.basis((u-.5)*.42,.187+t*.682,-.013+h);
  facing(g,mat('#343713','cord','山径内襟'),tab,.024,.402,{cols:14,rows:16,loop:false});
  for(let j=0;j<4;j++){
    const x=416-10*j,y=129+21*j;
    square('#ffddb1',x,y,68-j*2,8,.027,null,2,'flannel',-.035,.0025,'石阶');
    A.fasten('#dfb17c',x+23,y,.023,.004);
  }
}
function celadon(A,tuck){
  const {g,mat,cut:{basis},line}=A;
  // The ombré follows the height of the dyed yarn, including folds.
  const {position:p,color:c}=g.children[0].geometry.attributes;
  const green=new T.Color('#adc6a6'),pink=new T.Color('#fda28b');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const wash=.524+.456*cos(Math.atan2(x,z)*6+.34*sin(y*7))-.247*sin((y-.3)*9.73);
    const tone=green.clone().lerp(pink,min(1,max(0,wash)));
    c.setXYZ(i,c.getX(i)*tone.r,c.getY(i)*tone.g,c.getZ(i)*tone.b);
  }
  const rolled=(u,v,h=0)=>basis(tau*(u-.5),v*.09,.005+.008*sin(PI*v)+h);
  facing(g,mat('#bdc59b','velvet','灯笼收口'),rolled,.023,.067,{cols:186,rows:5});
  if(tuck)return;
  const leaf=(u,v,h=0)=>{
    const a=(u-.5)*tau,t=1-v,s=abs(sin(a)),wave=cos(a*12+.24*sin(3*a));
    const p=basis(a,.985-(.361-.027*s+.056*wave)*t,.019+.026*t+.104*s**2*(1-v**3)+.032*t*wave+h);
    p[1]+=.017*s*s*t;
    return p;
  };
  const first=g.children.length;
  facing(g,mat('#a6c5a5','velvet','荷叶披领'),leaf,.036,.214,{cols:192,rows:12});
  cord(g,mat('#c9d199','velvet','叶缘卷边'),u=>leaf(u,0,.007),.017,199,true);
  for(let j=0;j<12;j++){
    const a=j/12;
    cord(g,floss('#82912c'),t=>leaf(a,.066+.908*t,.006),.0064,23);
    for(const s of sides)for(const u of [.479,.722])cord(g,floss('#a8a843'),t=>leaf(a+s*t*.024,u-.22*t,.004),.0041,9);
  }
  for(const part of g.children.slice(first))part.userData.shoulderTrim='petal';
}
function cane(A){
  const {g,mat,cut,pocket,button,bead,strap,square,leaf,patch,line,tack}=A;
  const lip='#f7c382',dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#d6a459',400+s*dx,18,.047,.035,'#f2d296');
  pocket('#9f5823',400,56,175,135,.021,lip,.266);
  for(const j of [-1,0,1]){
    const x=400+j*40;
    for(let k=0;k<3;k++){
      const y=84+31*k;
      square('#5c2840',x,y,36,33,.046,'#67283c',5,'suede',0,.013,'甘蔗节');
      line(lip,t=>[x+(t-.5)*35,y-14+3*sin(PI*t),.053+.006*sin(PI*t)],.0055,12);
    }
  }
  leaf('#81952a',437,55,488,9,31,.041,'#ccbf50',-6,'flannel',.64);
  for(const s of sides){
    const x=400+s*164;
    pocket('#a55c27',x,158,75,73,.023,'#dcb371',.18);
    A.corner('#b26731',x,166,83,32,.041,'#e2aa5a');
    bead('#d79245',x,177,.054,.0148);
  }
  tack(lip,t=>[400,1+t*251,.006],22,.0028);
}

function tiles(A){
  quilt(A);
  const {g,mat,cut:{basis},strap,rope,line,knot,bead}=A;
  const cream='#f0d7b9';
  strap(cream,[[268,-21],[354,37],[390,65]],24,.022,'#fbeedf');
  strap(cream,[[521,-22],[412,41],[340,99],[338,228]],21,.037,'#fff2df');
  for(const y of [136,196])knot(368,y,79,'#ead8be',.049);
  for(const [x,y] of [[492,63],[514,82],[473,81]])line('#ffe5c9',u=>[x+(4+16*u)*cos(u*PI*2.436),y+(3+14*u)*sin(u*PI*2.436),.014],.0035,26);
  const lining=(u,v,d=0)=>{
    const a=(u-.5)*tau,p=basis(a,.074*v,-.035+d);
    p[1]-=.179*(1-v);
    return p;
  };
  facing(g,mat('#474856','flannel','瓦裙衬'),lining,.025,.213,{cols:136,rows:9});
  for(let j=0;j<2;j++)for(let k=0;k<17;k++){
    const side=k===4||k===13;
    const f=(u,t,h=0)=>{
      let a=(k+(u-.5)*1.056)*tau/17;
      if(a>PI)a-=tau;
      const q=abs(2*u-1),v=1-t;
      const p=basis(a,.04*t,-.027+.005*u+.044*v+.023*sin(PI*u)+j*.017+h);
      p[1]-=v*(.128+.079*(1-q*q)-.057*j)+.042*(1-j)*t;
      if(side){
        p[0]+=.103*sign(sin(a))*v;
        p[1]+=.156*v**2.141;
      }
      return p;
    };
    facing(g,mat(j?'#414354':'#515364','suede','弧形瓦片'),f,.027,.186,{cols:12,rows:8,loop:false});
    for(const v of [.049,.184])cord(g,floss(v<.1?'#313242':'#686775'),u=>f(u,v,.002),.0067,17);
    for(const u of [0,1])cord(g,floss('#383947'),t=>f(u,t,.002),.0067,14);
  }
}
function pages(A){
  const {g,mat,cut:{basis},strap,rope,leaf,bead,line,tack,patch}=A;
  const sky='#aabfd2',cream='#fde8c5',moss='#908f68';
  strap(sky,[[263,-24],[334,23],[403,58]],29,.015,'#f6f3df');
  strap(sky,[[519,-24],[422,36],[338,89],[263,241]],32,.024,'#fff3e5');
  A.waist(139,103,moss,'#b4a98b','linen',.015);
  for(const s of sides){
    const x=400+152*s;
    rope('#675e3d',.0045,[[x-17,92],[x+5,136],[x+25,183]],.054);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      leaf('#e2ceaa',x,137,x+36*cos(a),137+35*sin(a),11,.059,'#998056',2);
    }
    for(let j=0;j<4;j++){
      const f=(u,v,d=0)=>[400+s*(1+u*(95-j*3)),96+91*v-9*sin(PI*u)-j*3-3*u,.057+j*.009+.019*sin(PI*u)+d];
      patch(j===0?'#a26b3f':j===3?'#ffeed0':'#e2b87d',(u,t)=>f(s<0?1-u:u,t),.013,17,9,'linen','线装书页');
      line(j===3?'#f6ddac':'#b4814f',u=>f(u,1,.002),.0046,19);
      if(j===3){
        tack('#cf9e66',u=>f(u,.938,.002),12,.00211);
        line('#cc9656',v=>f(1,v,.003),.0048,14);
      }
    }
  }
  A.fasten('#bc8d4a',400,143,.066,.009);
  for(let i=0;i<4;i++){
    const y=96+21*i;
    rope('#574c2b',.0045,[[310,y,.067],[319,y-3,.098],[328,y-2,.105],[329,y+6,.093]]);
    bead('#43371d',328,y,.104,.0076);
  }
  line('#4e4928',t=>[325,88+78*t,.102],.0037,15);
}
function shoots(A,tuck){
  const {g,mat,cut:{basis},line,patch,tack,strap,rope}=A;
  if(!tuck){
    const band=(u,v,h=0)=>basis((u-.5)*tau,.872+.113*v,.029+.019*sin(PI*v)+h);
    facing(g,mat('#789029','curls','笋尖翻领'),band,.035,.101,{cols:138,rows:7});
    cord(g,mat('#757c19','plush','笋尖包边'),u=>band(u,.063,.007),.0093,143,true);
  }
  const c=['#dec151','#d79b3c','#b0b834'];
  for(let j=0;j<3;j++){
    const f=(u,t,d=0)=>{
      const x=2*u-1;
      const height=j===0?104+53*cos(PI*1.03*x+.18)+42*x**6:j===1?44+102*abs(x-.23):119+93*abs(x-.248);
      return [400+(199+13*t)*x,mix(height,252-7*x*x,t),.017+j*.017+.009*sin(PI*t)+d];
    };
    patch(c[j],(u,t)=>f(u,t),.019,41,12,'suede','笋衣斜襟');
    line(c[j],u=>f(u,.008,.007),.0095,48);
    tack('#ffedb6',u=>f(u,.071,.005),33,.00361);
  }
  const folded=(u,t,d=0)=>{
    const x=398+u*191+18*t,y=241-112*sin(PI*.773*u);
    return [x,mix(y,256-62*u,t),.07+.08*sin(t*PI)*sin(u*PI)+.03*u+d];
  };
  patch('#d79731',folded,.027,29,11,'flannel','卷折笋衣');
  line('#f7d081',t=>folded(t,.009,.003),.008,33);
  tack('#ffedce',t=>folded(t,.161,.003),23,.0037);
  for(const s of [.1,.87])A.fasten('#bd8f49',...folded(s,.333,-.019),.014);
}
function karst(A,tuck){
  const {g,cut:{basis},mat,front,button,line,patch}=A;
  front('#887863','#96846e',401,24,.01,0,247);
  for(const y of [94,176])button('#e8ad78',400,y,.054,.032,'#542b18');
  if(tuck)return;
  const c='#fff0d2';
  // Let both rows of peaks share the same lower collar seam. The
  // armholes are left free, with the ends tucked into the shoulder line.
  for(const rear of [0,1])for(let j=0;j<2;j++){
    const f=(u,v,h=0)=>{
      let a=(u-.5)*2.662+rear*PI;if(a>PI)a-=tau;
      const side=abs(sin(a));
      const crown=.106+.086*j+.088*cos(9.8*PI*u+j*2.61)+.022*sin(18*u+.6)+.026*sin(4*u*PI);
      const y=.656+.023*side**2+v*(.052+crown*min(1,max(.018,6*u-.27),max(.018,6*(1-u)-.27)));
      const p=basis(a,min(.993,y),.012+.038*(1-j)+.016*sin(PI*v)+.009*j+h);
      p[1]+=v*(.009*j+.015*sin(4*PI*u)**2)+.009*side**3;
      return p;
    };
    facing(g,mat(j?c:'#f6e1bf','plush','石林峰丛'),f,.023,.189,{cols:118,rows:13,loop:false});
    cord(g,floss('#66722e'),t=>f(t,.531+.076*sin(68*t)+.052*sin(113*t),.009),.0051,128);
  }
  const trim=(u,t,h=0)=>{
    const a=(u-.5)*tau;
    return basis(a,.616+t*.084,.011+.043*t+.019*sin(PI*t)+h);
  };
  facing(g,mat('#9c8a78','curls','绒面接缝'),trim,.035,.066,{cols:153,rows:6});
  pileEdge(g,'#9c8874',u=>trim(u,.82,.01),106,.014,.0087,true);
}
function meander(A,tuck){
  const {g,mat,cut:{basis,pos},line,knot,rope}=A;
  const tan='#f6d7a2';
  for(const y of [56,153])knot(400,y,49,'#edc594',.047);
  for(const u of [0,1])cord(g,floss(tan),t=>pos(u,t,.007),.009,36);
  const key=[[0,0],[.93,0],[.93,.83],[.21,.83],[.21,.31],[.619,.31],[.619,.51]];
  for(const s of sides)for(let j=0;j<3;j++)rope(tan,.0065,key.map(([x,y])=>[400+s*(51+47*(x+j)),195+39*y,.011]));
  if(tuck)return;
  for(let j=0;j<2;j++){
    const f=(u,t,h=0)=>{
      const v=1-t,step=.043*Math.tanh(100*(v-.524));
      const lim=.189+.169*v+.037*j+step;
      let a=mix(lim,tau-lim,u);if(a>PI)a-=tau;
      const side=abs(sin(a));
      const p=basis(a,.994-v*(.428-j*.136),.016+.023*j+.067*v+(.24-.028*j)*side**2*(1-t**3.27)+h);
      p[1]+=.09*side**4*v+.076*side**2*sin(t*PI)+.026*j;return p;
    };
    facing(g,mat('#453a3d','flannel','汉阙肩披'),f,.027,.263,{cols:183,rows:19,loop:false});
    cord(g,floss('#dfb783'),u=>f(u,.017,.003),.0093,195);
    for(const u of [0,1])cord(g,floss('#f1cfa2'),t=>f(u,t,.005),.009,29);
    for(let k=0;k<26;k++){
      const path=key.map(([x,y])=>f((k+x*.841+.095)/26,.109+.263*y,.007));
      cord(g,floss(tan),path,.0072,18);
    }
  }
}

function picker(A,tuck){
  const {mat,g,cut:{basis},strap,line,patch,leaf,button,tuft,tack,bow}=A;
  const mauve='#c09bb4',lip='#f2ddcf',sage='#748936',dark='#315119';
  strap('#b5b459',[[274,-27],[357,33],[429,92]],18,.015,'#e7ddaf','linen');
  strap('#b7b450',[[506,-21],[401,36],[337,79]],19,.024,'#ede4b9','linen');
  A.waist(83,17,mauve,lip,'linen',.01);
  const skirt=(u,t,h=0)=>{
    const a=(2*u-1)*(.923+.378*(1-t));
    const w=abs(u-.5)*2;
    const pleats=.036*max(0,w-.273)*cos(33*a+.34*sin(5*a));
    return basis(a,.069+.551*t,.017+.017*(1-t)+pleats+.015*sin(PI*t)+h);
  };
  facing(g,mat(mauve,'linen','系带围裙'),skirt,.022,.35,{cols:112,rows:16,loop:false});
  cord(g,floss('#ba8fa6'),u=>skirt(u,.025,.002),.0089,118);
  stitch(g,floss(lip),u=>skirt(u,.115,.005),63,.0033);
  for(const s of sides){
    strap(mauve,[[400+s*128,-26],[400+s*106,31],[400+s*91,81]],27,.027,'#e0c4d4','linen');
    button('#e9bd7b',400+s*89,83,.042,.052,'#a96c3f');
    bow(400+s*168,91,65,'#c090ad',.053,'linen',1.227);
    tack(lip,t=>[400+s*(98+56*t),86+123*t,.072],17,.00232);
  }
  leaf('#a5bb37',400,169,401,95,32,.069,dark,-2,'plush',.606);
  for(const s of sides){
    const f=leaf(s>0?'#789139':'#91a638',400,182,400+s*88,116,65,.078,dark,s*4,'suede',.529);
    tack('#3b541d',t=>f(.5,t,.003),13,.00367);
    for(const u of sides)for(let k=0;k<3;k++)line(dark,t=>f(.5+u*.291*t,.238+.158*k+t*.173,.004),.00369,9);
    A.fasten(dark,...f(.44,.388,-.007),.014);
  }
}
function maple(A){
  const {g,mat,cut:{basis,pos},line,patch,tack,rope,leaf,button}=A;
  const caramel='#cd8a52',tan='#f8d09a',rust='#712115';
  castOn(g,'#783228',(u,v,h)=>pos(u,.138+v*.743,.004+h),61,6,.012,(u,v)=>u<.013||u>.987);
  const cowl=(u,v,h=0)=>pos(u,.764+.232*v,.032+.029*sin(PI*v)+h);
  facing(g,mat('#682219','chunky','卷针领'),cowl,.045,.096,{cols:151,rows:7,loop:false});
  pileEdge(g,'#853325',t=>cowl(t,.386,.005),107,.012,.009,false);
  for(const u of [0,1]){
    pileEdge(g,caramel,t=>pos(u,t,.017),21,.009,.007);
    stitch(g,floss(tan),t=>pos(.006+.988*u,t,.017),19,.0043);
  }
  pileEdge(g,caramel,t=>pos(t,.052,.019),147,.014,.009);
  stitch(g,floss(tan),t=>pos(t,.091,.012),131,.00343);
  button('#b46f3d',400,40,.067,.084,'#481f18','suede');
  const tab=new T.Group();
  tab.position.set(...A.at(477,27,.083));tab.rotation.y=.344;g.add(tab);
  A.fasten(rust,477,27,.082,.019);
  for(const [j,[x,y,c,vein]] of [[.185,-.401,'#a21120','#d66a29'],[.274,-.257,'#c93813','#ff9d29'],[.264,-.094,'#e96f09','#ffc550']].entries()){
    const len=hypot(x,y);
    const blade=(u,t,h=0)=>{
      const w=(.116-.009*j)*(.026+sin(PI*t)**.678)*(.956+.073*cos(tau*8*t))*2*(u-.5);
      const fold=.027*cos(2*PI*u)*sin(t*PI)**.434-.024*sin(t*PI*.893);
      return [x*t-w*y/len,y*t+w*x/len,.036*j*t+.054*sin(PI*.736*t)-fold+h];
    };
    facing(tab,mat(c,'suede','秋叶'),(u,t)=>blade(1-u,t),.017,len,{cols:14,rows:39,loop:false,radial:false});
    cord(tab,floss(vein),u=>blade(.5,u,.005),.0039,33);
    for(const s of sides)for(let i=0;i<6;i++){
      const v=.086+.126*i;
      cord(tab,floss(vein),t=>blade(.5+s*.422*t,v+.176*t,.004),.00236,9);
    }
  }
  rope('#a34117',.011,[[445,8],[472,14],[490,29]],.083);
}
function lemon(A){
  const {patch,line,tack,leaf,bead,button}=A;
  const butter='#ffc61c',zest='#ffe157',stem='#467521';
  const face=(u,t,h=0)=>{
    const a=2*u-1,b=2*t-1,r=sqrt(1.002-a*a);
    return [400+135*a,142+87*r*b*(.794+.176*r)+3*a,.019+.091*(1-a*a)*(1-b*b)+h];
  };
  patch(butter,(u,t)=>face(u,t),.027,43,22,'boucle','柠檬袋');
  for(const v of [0,1]){
    line(zest,t=>face(t,v,.003),.012,57);
    tack('#ffedc2',t=>face(.017+.966*t,.063+.874*v,.006),27,.00315);
  }
  for(const s of sides){
    const f=leaf(stem,400,49,400+s*119,112,53,.077,'#254e12',s*7,'flannel',.677);
    for(const k of [.127,.871])tack('#fff4bb',t=>f(k,.057+.904*t,.004),11,.0032);
    A.fasten(stem,...f(.5,.547,-.013),.016);
  }
  button('#ffc41a',400,48,.033,.091,'#efa125');
}
function wind(A,tuck){
  const {g,cut:{pos},mat,strap,line,patch,leaf,bead,corner,square,tack}=A;
  const green='#80902c',blue='#8b9fb7',dark='#424f17';
  for(const s of sides){
    const x=400+s*111;
    strap(green,[[x,138],[x+39*s,197]],19,.018,'#82972e','flannel');
    for(let j=0;j<31;j++){
      const y=39+6.44*j;
      square('#9faa43',400+3*s,y+1.55*s,6,3.6,.026,null,1,'canvas',0,.0013,'拉链齿');
    }
    cord(g,mat(green,'flannel','拉链嵌条'),v=>pos(.004+.992*(s>0?1:0),v,.013),.0119,39);
  }
  const pull=solid('#6d7c26',.426,.32);
  square(pull,400,39,21,24,.044,null,7);
  line(pull,t=>[400+9*sin(t*tau),56+13*cos(t*tau),.056],.0061,24,true);
  corner(blue,510,82,102,84,.024,'#657990');
  const f=square(blue,510,62,102,43,.041,green,13,'flannel',0,.009,'胸袋盖');
  leaf(green,506,86,515,124,12,.055);
  for(let i=0;i<3;i++){
    const a=tau*i/3-PI*.5;
    leaf('#fff5e5',510,65,510+53*cos(a),65+46*sin(a),19,.066,'#ded8c4',-5,'flannel',.526);
  }
  A.tuft('#fcf2dd',510,65,.024,.081);
}
function fern(A,tuck){
  const {g,at,tilt,mat,line,patch,rope,bead,corner,tack}=A;
  const red='#953621',bright='#af4830',brass=solid('#d69149',.399,.505);
  A.strap(red,[[400,-14],[401,79],[402,248]],32,.023,bright,'twill');
  for(const y of [36,114])bead(brass,400,y,.043,.036);
  for(const s of sides){
    const x=400+121*s;
    corner('#9a3020',x,163,115,103,.016,'#bc5940');
    const flap=(u,t,h=0)=>[x+(u-.5)*114,116+t*(43+9*sin(PI*u))+(u-.5)*s*8,.034+.006*sin(t*PI)+h];
    patch(red,(u,t)=>flap(u,t),.023,15,7,'twill','袋盖');
    tack('#c3794b',u=>flap(u,.944,.002),12,.0027);
    bead(brass,x,142,.045,.033);
  }
  if(tuck)return;
  const hair=floss('#7b8c3b'),green=mat('#72852d','flannel','桫椤羽片');
  const atFern=(t,d=0)=>{
    const x=.163+t*.561,y=.926-.045*t-.137*t*t;
    const z=.512-.156*t*t+.011*sin(PI*t);
    return [x+d*.253,y+d*.89,z-.161*d];
  };
  cord(g,hair,t=>atFern(t),.0074,28);
  for(let j=0;j<13;j++)for(const s of sides){
    const f=(u,v,h=0)=>{
      const r=1-j/17,t=.038+.071*j+v*.113*r;
      const d=v*s*r*(s>0?.083:.149);
      const [x,y,z]=atFern(t,d);
      return [x+(u-.5)*(.039*r*sin(PI*v)**.54+.001),y+.012*sin(PI*v),z+h+.01*sin(PI*u)*sin(PI*v)];
    };
    facing(g,s>0?green:mat('#969638','flannel','桫椤羽片'),(u,v)=>f(s>0?u:1-u,v),.009,.13,{cols:5,rows:8,loop:false,radial:false});
    cord(g,floss('#a2a846'),t=>f(.5,t,.003),.0022,9);
  }
  for(const t of [.004,.251,.42,.605,.798,.95]){
    const [x,y,z]=atFern(t);
    cord(g,green,[[x,y,z],[x-.017,y-.05,z-.15]],.0077,7);
  }
}

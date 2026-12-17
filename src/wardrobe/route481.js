import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {castOn,pileEdge} from './city-yarn.js';
import {tier,corolla} from './city-ruffles.js';
import {shawl} from './route466.js';
export function route481(A,tuck){
  [lacquer,azalea,osmanthus,ginkgo,porcelain,seedpod,wildgoose,redcliff,pagoda,peach,tea,river,bamboo,courtyard,terraces][A.n-481](A,tuck);
}
function lacquer(A){
  const {strap,line,knot,rope,oval,leaf,bead,tack}=A;
  const red='#a91d18',gold='#efac35',burnt='#bb4d1d',dull='#a86a23';
  strap(red,[[293,-24],[373,38],[397,54]],21,.017,'#650c12','satin');
  strap(red,[[502,-26],[406,37],[269,126],[235,239]],23,.027,'#d74424','satin');
  knot(270,123,43,'#a41412',.057);
  for(const turn of [-1,1])oval('#c07625',468+turn*9,91,24,36,.016,null,.009,'satin',turn<0?-.522:-.994,'金线凤身');
  for(let k=0;k<4;k++)rope(k%2?gold:burnt,.004,[[485+k*4,114],[466+k*4,102],[452+k*3,84],[451+k*3,58],[468,46]],.027);
  oval(red,468,43,15,13,.023,gold,.009,'satin',-.36,'凤首');
  bead('#351507',466,41,.036,.009);bead('#fff1c5',464,39,.042,.003);
  rope(gold,.005,[[456,42],[442,38],[428,44],[425,56],[435,50],[452,50]],.028);
  for(let i=0;i<3;i++)rope(gold,.0041,[[472,36],[491,35+8*i],[505,21+9*i],[508,13+i*9]],.021);
  for(const s of sides){
    const x=478+s*9;
    rope(dull,.004,[[x,114],[x+13,137],[x+19,130],[x+29,133]],.018);
  }
  for(let j=0;j<6;j++){
    const c=j%2?burnt:red;
    const f=leaf(c,473+j,92+3*j,569-5*j,13+j*17,21-j*.514,.029+j*.0019,gold,12,'brocade',.69);
    line('#e49322',t=>f(.128,t,.003),.0025,13);
  }
  for(let j=0;j<5;j++)leaf(j%2?gold:dull,469+j*5,88+j*4,510+j*6,50+12*j,13,.042,null,8,'satin',.62);
  for(let j=0;j<4;j++){
    const p=[[515,108],[553,120+j*9],[557-j*8,170+j*7],[505,206+j*3],[443,203+j*4],[363,164+j*5],[317,157+j*7],[300+3*j,185+4*j]];
    rope([burnt,gold,red,dull][j],.0065,p,.018+.001*j);
  }
  for(const [x,y,s] of [[315,200,-1],[423,150,1],[389,226,-1],[530,154,1],[484,223,1]]){
    line(gold,u=>[x+s*(4+27*u)*cos(tau*u*1.29),y+(3+18*u)*sin(tau*u*1.29),.023],.0049,34);
  }
  for(const trail of [[[415,161],[422,177],[453,194]],[[412,218],[447,217],[477,217]],[[539,176],[521,184],[504,174],[482,155]],[[468,214],[454,220],[435,230]]])
    rope('#d68530',.0048,trail,.018);
  for(const [x,y,X,Y] of [[365,159,376,137],[431,174,445,164],[547,142,566,107],[540,158,517,155]])
    leaf('#d46c17',x,y,X,Y,11,.019,gold,6);
  for(const side of sides)tack(dull,t=>[400+side*(170+34*t),39+72*t,.009],12);
}
function azalea(A,tuck){
  const {g,cut:{basis,pos},button,collar,leaf,rope,bead,at,mat}=A;
  castOn(g,'#a33347',(u,t,h)=>basis(tau*(u-.5),.086+t*.737,.005+h),65,11,.0084,(u,t)=>{
    const a=abs(tau*(u-.5));return a<.134||hypot((a-1.46)/.603,(.086+t*.737-.725)/.247)<1.041;
  });
  for(const s of sides){
    const f=(u,v,h=0)=>pos(s===1?.034*u:1-.034*(1-u),.011+v*.96,.017+.006*sin(PI*u)+h);
    facing(g,mat('#9a2941','rib','罗纹门襟'),f,.024,.626,{cols:9,rows:21,loop:false});
    stitch(g,floss('#d26b6f'),t=>f(s===1?.87:.13,t,.004),29,.0026);
  }
  if(!tuck)collar('#f8e3bc','#fceac7',138,51,.052,0,'knit',19);
  for(const y of [54,126,204])button('#f4cc93',400,y,.039,.044,'#9e5f47','suede');
  for(const s of sides)leaf('#64722d',513,54,499+s*47,118,46,.043,'#9aa355',-3,'suede',.73);
  const head=corolla(A,508,43,.078,.157,[['#f48d96',5,.99,.465,.487,-.148]],'#bb273b','velvet',-.15,-.243);
  for(let i=0;i<11;i++){
    const a=PI*(.216+i*.05),r=.067+(i%3)*.009;
    ball(head,mat('#ab1733','satin','杜鹃斑纹'),[cos(a)*r,sin(a)*r,.029+(i%3)*.006],[.0053,.008,.0056],[0,0,a-PI*.5]);
  }
  for(let i=-3;i<=3;i++){
    const p=t=>[.021*i*t,.065*t+.003*i,.089*t**.7];
    cord(head,floss('#ba3546'),p,.0027,8);
    ball(head,floss('#9c2940'),p(1),[.0045,.008,.006]);
  }
}
function osmanthus(A,tuck){
  const {g,mat,rope,bead,leaf,button}=A;
  const white=tier(A,'#faf3e9',.752,.241,.056,.018,.026,23,.32,-.5,.52,'月白细褶边','#ffffef','gauze');
  const honey='#f6bc54',yarn='#ffd172';
  for(let j=0;j<2;j++){
    const len=[.713,.49][j];
    const fold=(u,v,d=0)=>{
      const t=1-v,k=.015+(.277+.666*(1-j))*t**1.8;
      let a=mix(k,tau-k,u);if(a>PI)a-=tau;
      const side=abs(sin(a)),rib=.687*sin(a*15+2*j)+.25*sin(a*31-.74);
      const p=A.cut.basis(a,.981-t*len,.024+.019*j+.094*t+(.112+.051*j)*side**2*(1-v**4)+.025*t*rib+d);
      p[1]+=.157*side**2*t-.027*sin(abs(a)*5.4+j)*t-.019*t*abs(rib)+.126*side**2*sin(v*PI)
        +.192*side**4*t**.64;
      return p;
    };
    facing(g,mat(honey,'gauze','蜜色披纱'),fold,.012,.303,{cols:224,rows:22,loop:false});
    cord(g,floss(yarn),u=>fold(u,.008,.003),.0078,235);
    stitch(g,floss('#fff0b7'),u=>fold(u,.056,.004),162,.0026);
    for(const u of [0,1])cord(g,floss(yarn),t=>fold(u,t,.004),.0061,28);
  }
  if(!tuck){A.collar('#eaaf59','#ffdda1',138,20,.054,0,'gauze',6);}
  for(const s of sides)rope('#ffde94',.0054,[[400,12,.084],[400+s*29,54,.119],[400+s*40,99,.143]]);
  const anchor=new T.Group();anchor.position.set(...A.at(519,36,.165));anchor.rotation.set(-.084,.303,-.111);g.add(anchor);
  A.fasten('#777031',519,36,.162,.013);
  const spine=t=>[-.15+.29*t,-.085+.171*t+.008*sin(t*PI),0];
  cord(anchor,floss('#877e3b'),spine,.0079,22);
  for(const s of sides)ball(anchor,mat('#68732c','suede','桂叶'),[-.086,.049*s-.051,-.001],[.086,.036,.016],[0,0,s*.734]);
  for(const [x,y,r] of [[-.037,-.014,.048],[.037,.01,.041],[.069,.078,.046],[.122,.032,.038],[.006,.088,.035]]){
    cord(anchor,floss('#a48734'),[spine(.55),[x,y,.017]],.005,6);
    for(let i=0;i<4;i++){
      const a=.35+PI*.5*i;
      ball(anchor,mat('#ffb21b','jersey','桂花瓣'),[x+r*.526*cos(a),y+r*.53*sin(a),.024],[r*.595,r*.367,.013],[0,-.117,a]);
    }
    ball(anchor,floss('#fff3ba'),[x,y,.04],[.013,.012,.012]);
  }
}
// Fold over the upper panels at the waist. The opening curves up toward
// centre front, exposing only the top of the skirt below the rolled edge.
function cropped(A,c,lip,kind,start=.478,rise=.137){
  const {g,mat,cut:{basis}}=A;
  const stage=(u,t,h=0)=>{
    let a=mix(.007,tau-.007,u);if(a>PI)a-=tau;
    const hem=start+rise*exp(-((a/.29)**2))-.012*cos(a*7);
    return basis(a,mix(hem,.963,t),.019+(A.n===490?.062:.033)*(1-t)+.01*sin(PI*t)+h);
  };
  const gate=(u,t,h=0)=>stage(u,.202*t,h-(A.n===490?.061:.04)*t*t);
  facing(g,mat(c,kind,'翻边下襟'),gate,.031,.067,{cols:A.n===490?224:157,rows:A.n===490?9:6,loop:false});
  cord(g,floss(c),u=>gate(u,.048,.002),.0143,168);
  stitch(g,floss(lip),u=>gate(u,.302,.003),105,.0031);
  for(const u of [0,1])cord(g,floss(lip),v=>stage(u,v,.002),.0067,23);
}
function ginkgo(A,tuck){
  const {g,mat,cut:{basis},button}=A;
  const c='#814123',lip='#ffdeab';
  cropped(A,c,lip,'flannel',.442,.107);
  if(!tuck)A.collar(c,lip,143,46,.043,0,'suede',11);
  button('#efb478',400,60,.058,.065,'#612c14');
  for(let k=0;k<18;k++){
    const a=(k+.118)*tau/18;
    const p=t=>basis(a>PI?a-tau:a,.494-.44*t,.005);
    cord(g,floss('#e99413'),p,.0049,15);
  }
  cord(g,floss('#ffefae'),t=>basis(.191*(2*t-1),.003,.014),.0091,32);
  for(const s of sides)A.tack('#f3c28e',t=>[400+s*(171+23*t),3+65*t,.016],8,.0039);
}
function porcelain(A){
  const {strap,knot,flower,rope,leaf,bead}=A;
  const c='#a2c7c4',sage='#7f9672';
  strap(c,[[264,-23],[325,-1],[377,33]],15,.018,'#e2e6d0');
  strap(c,[[502,-29],[348,36],[287,92],[262,232]],14,.031,'#ebf4e9');
  for(const [x,y] of [[347,35],[287,98]])knot(x,y,35,'#78abae',.049);
  for(const p of [[[560,227],[499,166],[455,130],[407,140]],[[551,200],[560,153],[558,97],[527,48]],[[443,230],[391,193],[349,179],[310,197]],[[377,189],[367,155],[336,129]]])
    rope(sage,.0034,p,.014);
  for(const [x,y,b,a,w] of [[374,188,393,152,13],[383,188,343,162,13],[524,202,534,156,19],[553,178,594,143,15],[551,120,585,89,15],[546,88,524,90,16],[394,196,357,227,16],[441,132,403,116,13]]){
    leaf('#88a480',x,y,b,a,w,.011,'#63906e',2,'satin');
  }
  for(const [x,y,a,b] of [[457,122,436,97],[536,61,515,20],[328,187,289,177],[366,156,344,113],[535,64,540,27]])leaf('#fa9eab',x,y,a,b,26,.022,'#f68899',1);
  corolla(A,489,124,.031,.125,[['#f69da6',7,1,.366,.206,.01],['#f9b0b9',6,.691,.321,.283,-.052],['#ffd4ce',5,.478,.219,.321,-.071]],'#ffc653','satin',-.141,-.16);
}

function seedpod(A,tuck){
  const {g,mat,at,basis,cut,collar,tuft,button,fasten,tack}=A;
  if(!tuck)collar('#9b9951','#c9c37c',136,44,.043,0,'suede',8);
  const waistband=A.waist(103,17,'#bd8ab0','#b280a1','crepe',.006);
  const pod=new T.Group();pod.position.set(...at(489,146,.069));pod.rotation.set(-.073,.391,.397);g.add(pod);
  fasten('#a5a04d',489,146,.075,.022);
  const c='#8d9049';
  const face=(u,t,h=0)=>{
    const a=tau*(u-.5),r=.058+.172*t**.71+.013*sin(PI*t);
    return [(r+h)*sin(a),-.149+.193*t+(.055*t*cos(a))*(-1),(.536*r+h)*cos(a)-.031+.02*t];
  };
  facing(pod,mat(c,'flannel','莲蓬锥袋'),face,.021,.221,{cols:66,rows:15});
  cord(pod,mat('#acb36b','flannel','莲蓬袋口'),t=>face(t,.998,.002),.016,67,true);
  ball(pod,mat('#696c32','flannel','籽穴'),[0,.03,-.01],[.211,.05,.105],[.452,0,0]);
  for(let j=0;j<15;j++)stitch(pod,floss('#ddd399'),t=>face(j/15,.093+.761*t,.003),6,.00265);
  for(let j=-1;j<=1;j++){
    ball(pod,mat('#534c26','velvet','莲子窝'),[.11*j,.028,.051],[.062,.041,.063],[.41,0,0]);
    ball(pod,mat(j?'#cfda7f':'#a4ba32','curls','莲子'),[.11*j,.053,.077],[.049,.048,.051]);
    ball(pod,floss('#807734'),[.11*j,.061,.127],[.0068,.005,.004]);
  }
  cord(pod,mat('#929342','velvet','莲梗'),[[.008,-.122,-.029],[.008,-.184,-.021],[.027,-.246,-.018]],.031,8);
  stitch(g,floss('#efdabc'),u=>cut.basis((u-.5)*tau,.091,.0021),98,.00365);
}
function wildgoose(A,tuck){
  const {mat,g,cut,at,line,rope,patch,leaf,bead,corner,front,oval}=A;
  const cream='#f9deba',dark='#4c4a55',sand='#ce8753';
  const brass=solid('#8f6033',.391,.61);
  A.strap('#39353a',[[400,-8],[400,73],[400,251]],34,.013,'#605857','canvas');
  for(const s of sides){
    const x=400+s*119;
    corner('#555661',x,169,105,78,.016,'#74727a');
    const flap=(u,t)=>[x+(u-.5)*108,123+t*(35+9*(1-abs(2*u-1))),.034+.006*sin(t*PI)];
    patch('#5a5d66',flap,.024,13,6,'suede','袋盖');
    line('#373843',u=>flap(u,1),.0043,18);
    bead(brass,x,149,.049,.023);
    for(let j=0;j<39;j++){
      const y=12+6.15*j;
      A.square(brass,400+3.2*s,y+1.52*s,6.4,3.45,.024,null,1.2,'canvas',0,.001);
    }
  }
  A.square(brass,400,29,21,15,.035,null,4);
  line(brass,t=>[400+7*sin(tau*t)*(1-.22*cos(tau*t)),41-17*cos(tau*t),.051],.0057,28,true);
  if(!tuck){
    const tabs=A.collar('#ffe8c9','#f9dcbf',196,37,.06,0,'curls',21);
    for(const fn of tabs)pileEdge(g,'#f6e0c2',t=>at(...fn(t,1,.007)),32,.009,.007,false,3);
  }
  for(const s of sides){
    const wing=(u,t)=>[400+s*(22+179*u),84-62*u**.712+(12+35*(1-u**3))*t,.056+.009*sin(PI*u)];
    patch('#f7c991',(u,t)=>wing(s<0?1-u:u,t),.023,23,6,'velvet','雁翼');
    for(let i=0;i<7;i++){
      leaf(i%2?'#f8dcb4':'#ffe8cb',400+s*(24+i*6),100-i*2,400+s*(190-i*15),23+i*15,21-i*.89,.064+i*.002,'#e0b484',-6*s,'satin',.52);
    }
    for(let i=0;i<8;i++)leaf(cream,400+s*(24+12*i),95-3*i,400+s*(37+15*i),123-i*3,14,.078,null,0,'satin',.578);
    rope('#b68054',.0046,[[400+s*9,106],[400+s*51,70],[400+s*111,52],[400+s*187,22]],.075);
  }
  oval(cream,398,117,36,22,.08,'#c89964',.012,'velvet',-.08,'雁身');
  rope(cream,.014,[[402,120],[409,97],[412,73],[422,60]],.092);
  oval(cream,425,61,11,7,.092,null,.009,'satin');
  bead('#241925',427,59,.104,.005);
  leaf(sand,433,60,448,64,6,.094);
  for(const s of sides)rope('#dd9a49',.0036,[[400+7*s,136],[400+8*s,153],[400+13*s,157]],.064);
}
function braces(A,c='#e6a767',thread='#672b10'){
  const dx=208*A.cut.scale*sp(sin(.417));
  for(const s of sides){
    A.button(c,400+s*dx,21,.048,.041,thread);
    A.tack(blend(A.dye,ivory,.49),t=>[400+s*(dx+13+92*t),21+82*t**.625,.009],13,.00291);
  }
  A.tack(blend(A.dye,ivory,.46),u=>[400+(u-.5)*176,11,.009],19,.00254);
}
function redcliff(A,tuck){
  braces(A);
  const {patch,tack,line,rope,leaf}=A;
  const red='#faaf73',cream='#ffe4b6',dark='#b46a40';
  const f=(u,t,h=0)=>{
    const width=126*(.03+.97*(1-t**1.65)**.51)*(1-.446*t);
    return [400+(u-.5)*width-34*t**1.85,62+159*t,.03+.028*sin(PI*t)*sin(PI*u)+h];
  };
  for(const s of sides)leaf('#397231',401,76,401+s*42,51,23,.025,'#76a448',s*6,'cord',.53);
  rope(A.mat('#386b27','cord','辣椒蒂'),.024,[[398,68],[398,37],[404,22]],.028);
  patch(red,(u,t)=>f(u,t),.028,19,19,'flannel','辣椒峰贴袋');
  line(cream,t=>f(t,.012,.001),.0091,19);
  tack(dark,t=>f(t,.061,.002),13,.00214);
  for(const u of [.024,.976]){
    line(cream,t=>f(u,t,.003),.0078,21);
    tack(dark,t=>f(u<.5?.092:.908,.083+t*.892,.004),17,.00238);
  }
}
function pagoda(A,tuck){
  const {g,cut:{basis,pos},mat,knot,rope,leaf}=A;
  const c='#c4771f',tan='#ecc380',light='#fff1be';
  for(const u of [0,1])cord(g,mat(c,'satin','金棕滚条'),t=>pos(u,t,.014),.015,36);
  for(const y of [68,145])knot(400,y,48,'#e19516',.041);
  for(const s of sides){
    const xf=(x,y)=>[400+s*x,y];
    for(const [x,y,w] of [[98,186,48],[131,202,47],[161,176,22]]){
      for(let j=0;j<3;j++)A.line(j===1?tan:light,t=>[400+s*(x-w+t*2*w),y+j*8-16*sin(t*PI)**2+6*cos(t*2*PI),.016],.0028,21);
    }
    for(const [x,y] of [[155,149],[134,158]])rope(tan,.0042,[xf(x+18,y+7),xf(x+7,y-12),xf(x-9,y-7),xf(x-6,y+2)],.017);
  }
  if(tuck)return;
  const f=(u,v,h=0)=>{
    const t=1-v;
    let a=.021+u*(tau-.042);if(a>PI)a-=tau;
    const s=abs(sin(a)),flare=abs(sin(a*4.6))**.71;
    const p=basis(a,1-t*(.162+.107*flare),.017+.065*t+.199*s**2*(1-v**3.6)+h);
    p[1]+=t*(.093*s**6+.019*s**2-.058*abs(sin(a*2.33)))+.038*s*s*sin(PI*v);
    return p;
  };
  facing(g,mat('#ffdfb4','flannel','盔顶披领'),f,.038,.214,{cols:221,rows:11,loop:false});
  const trim=mat('#d18028','velvet','金褐滚边');
  cord(g,trim,t=>f(t,.012,.002),.021,239);
  cord(g,floss(tan),t=>f(t,.137,.004),.006,239);
  for(const u of [0,1])cord(g,trim,t=>f(u,t,.003),.016,13);
  for(let k=0;k<10;k++){
    const u=k/10+.052;
    for(const s of sides)cord(g,floss('#d39854'),t=>f(u+s*(t*.031),.4+.166*sin(t*PI*1.39)+.132*t,.007),.0044,19);
  }
}
function peach(A,tuck){
  const {mat,cut:{basis},g,rope,flower,knot,leaf}=A;
  const colours=['#ffe5dc','#ffbfbf','#fa91a6'];
  for(let j=0;j<3;j++){
    const amount=j===0?14:11,first=j===1?.51:0;
    for(let k=0;k<amount;k++){
      const f=(u,t,d=0)=>{
        const q=abs(2*u-1),drop=1-t;
        let a=tau*(k+first+(u-.5)*(1.23-.347*t)*(1-.219*drop**6))/amount;
        if(a>PI)a-=tau;
        const v=.539-(.519-.09*j)*drop;
        const p=basis(a,v,.008+.039*j*drop+.012*drop+.034*sin(PI*u)*drop+.01*u*drop+d);
        p[1]-=(.071-j*.012)*drop**2*(1-q**.75)-.047*q**3*drop+.013*cos(PI*q*2)*drop**3;
        return p;
      };
      facing(g,mat(colours[j],'flannel','叠缝桃瓣'),f,.025,.245,{cols:15,rows:10,loop:false});
      for(const u of [0,1])cord(g,floss(colours[j]),v=>f(u,v,.001),.0059,12);
      cord(g,floss(blend(colours[j],ivory,.39)),u=>f(u,.008,.002),.0087,19);
      if(j===2&&k%2===0||j===2&&k===amount-1)for(const s of [-1,0,1]){
        const stem=t=>f(.5+.217*t*s,.948-t*(s?.558:.768),.007);
        cord(g,floss('#ffd0a7'),stem,.0037,13);
        ball(g,floss('#ffd08e'),stem(1),[.012,.012,.012]);
      }
    }
  }
  cropped(A,'#f3dbbc','#f99b9c','linen',.469,.101);
  if(!tuck)A.strap('#ff9fac',[[281,-27],[341,-8],[400,22],[460,-8],[521,-27]],12,.036,'#f68d96');
  for(const y of [22,65])knot(400,y,45,'#ef95a0',.055);
  for(const s of sides){
    const x=400+118*s;
    rope(brown,.0044,[[x+39*s,88],[x+7*s,64],[x-35*s,52]],.018);
    for(const i of sides)leaf('#8d9651',x+17*i,72+i*s*9,x+28*i,51+i*s*7,12,.018,null,2);
    flower(x,64,54,'#f28f9c','#efa235',.037,5);
  }
}

function tea(A){
  braces(A,'#e6ab6f','#6a2f12');
  const {tack,bead,line,rope,square}=A;
  const q=square('#412410',400,132,196,166,.021,'#8e6041',21,'burlap',0,.014,'茯砖袋');
  for(const u of [.034,.966])tack('#dbab60',t=>q(u,.074+.854*t,.004),19,.00246);
  for(const v of [.036,.957])tack('#dbab60',t=>q(.088+.824*t,v,.004),17,.00257);
  for(let j=0;j<11;j++)for(let k=0;k<12;k++){
    const a=k*271+j*139,s=.036*cos(a),t=.039*sin(a),u=.077+(k+.42*cos(a*6))*.077,v=.081+(j+.46*sin(a*3))*.083;
    const tone=['#8f5423','#6c3e21','#381e0b','#996334','#5c3215'][(k+3*j)%5];
    line(tone,x=>q(u+s*(2*x-1)-.42*t*sin(x*PI),v+t*(x*2-1)+.372*s*sin(x*PI),.005+.003*sin(x*PI)),.0033+.0022*abs(cos(a)),6);
  }
  for(const [u,v] of [[.086,.238],[.368,.175],[.68,.198],[.767,.536],[.487,.408],[.332,.71],[.132,.526],[.597,.756],[.842,.839],[.211,.875]]){
    for(let k=0;k<3;k++){
      const p=t=>q(u+.024*cos(t*tau)+.026*cos(k*tau/3),v+.019*sin(t*tau)+.029*sin(k*tau/3),.011+.005*sin(t*tau));
      line(k===1?'#e49719':'#ffb12a',p,.0062,10,true);
    }
  }
}
function river(A,tuck){
  const {g,cut:{basis},mat,strap,button,rope,line,tack,patch,bead}=A;
  if(!tuck){
    const flap=shawl(A,'#96b1ce','#7496be','shell',.325,.066);
    const c='#f9dfbe';
    button('#fce0b8',400,29,.049,.097,'#79512e');
    for(const s of sides){
      rope(c,.014,[[400,27,.091],[400+s*57,46,.138],[400+s*58,64,.138],[400+s*28,59,.139],[400,32,.102]]);
      rope(c,.01,[[400,38,.106],[400+s*14,77,.147],[400+s*31,115,.092]]);
      A.tuft(c,400+s*30,112,.019,.092);
    }
    const dew=solid('#9bbde1',.168,.014);dew.transparent=true;dew.opacity=.817;
    for(const [u,t,r] of [[.08,.39,.019],[.96,.72,.013],[.886,.26,.018],[.938,.394,.025],[.164,.288,.022],[.57,.562,.021],[.405,.211,.029]]){
      const p=flap(u,t,.011);
      ball(g,dew,p,[r,r*1.05,r],[0,0,.5]);
      ball(g,solid('#eef9ff',.258),[p[0]-.25*r,p[1]+.37*r,p[2]+.86*r],[r*.132,r*.139,r*.15]);
    }
    for(const [x,y,r] of [[306,116,.017],[263,143,.019],[374,92,.012],[512,86,.025],[479,119,.008],[236,194,.009],[560,153,.012]]){
      bead(dew,x,y,.006,r);bead('#ecf5fc',x-r*70,y-134*r,r*.862,.004);
    }
  }
  line('#fff7ed',t=>[209+382*t,221+4*sin(tau*11*t),.011],.0035,92);
  const hull=(u,v,h=0)=>{
    const lip=236-119*u**3.11;
    return [259+279*u+31*v*sin(PI*u),lip+v*(21+98*u**2)*sin(PI*(u*.928+.04))**.558,.039+.01*sin(v*PI)+h];
  };
  patch('#895334',(u,t)=>hull(u,t),.026,44,11,'suede','渔舟');
  for(const v of [.034,.45,.896]){
    line(v===.45?'#72402d':'#e3b37d',t=>hull(t,v,.003),.0045,43);
    tack('#fae4c4',t=>hull(t,v+.049,.005),38,.00203);
  }
  rope('#814427',.016,[[535,144],[544,119],[537,106],[517,101],[509,109],[517,115],[526,110]],.04);
  const net=(u,t)=>[535-(272-81*t)*u**1.1,113+u*(68+66*t)+29*sin(PI*u)*(1-.22*t)+9*sin(PI*t),.04+.008*sin(PI*t)];
  for(let i=0;i<=4;i++)line('#fffadd',u=>net(u,i/4),.0034,31);
  for(let j=1;j<8;j++){
    const f=t=>net((j+.19*sin(PI*4*t))/7.2,t);
    line('#fff8e9',f,.00265,29);
    for(let i=0;i<=4;i+=2)bead('#ffeedb',...f(i/4),.0068+.001*j);
  }
}
function bamboo(A){
  const {strap,rope,leaf,bead,line,patch,tack}=A;
  strap('#acd1bf',[[245,-25],[310,5],[374,42]],34,.016,'#e2e8bc','linen');
  strap('#b0cdba',[[525,-25],[395,19],[313,65],[283,162],[252,247]],34,.026,'#d4e7c7','linen');
  for(const [x,y,a] of [[339,43,.24],[297,119,.217],[276,191,.202]]){
    const f=(u,v,d=0)=>{
      const along=(u-.5)*112,across=(v-.5)*26;
      return [x+along*cos(a)-across*sin(a),y+along*sin(a)+across*cos(a),.046+.021*sin(PI*v)+.004*sin(PI*u*2)+d];
    };
    patch('#ffcf87',(u,t)=>f(u,t),.029,18,9,'flannel','斑竹布扣');
    for(const u of [.02,.953]){line('#c38347',v=>f(u,v,.003),.0049,13);A.fasten('#855c2c',...f(u,.5,-.006),.006);}
    for(let i=-2;i<=2;i++)line('#c99762',t=>f(.482+i*.035+.009*sin(PI*t),t,.004),.0068,9);
    for(const [u,v] of [[.11,.746],[.172,.389],[.296,.658],[.359,.689],[.679,.245],[.73,.472],[.81,.71],[.874,.44]])bead('#884521',...f(u,v,.002),.0056+.0035*sin(u*6+y));
  }
}
function courtyard(A){
  const {corner,knot,strap,patch,square,rope,tack,line,bead}=A;
  strap('#2c2636',[[400,-19],[398,17],[328,26],[278,55],[252,81]],15,.017,'#be8953');
  for(const [x,y] of [[397,25],[320,35]])knot(x,y,34,'#9c431a',.038);
  const c='#d0a478',tile='#55454a',lip='#f7d3a8';
  corner('#2c2739',400,144,225,166,.021,c);
  square('#f8ebcf',400,139,98,55,.037,null,4,'linen',0,.002,'天井');
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=400+s*(48+24*i);
      line(c,t=>[x,112+t*107,.039],.0066,14);
      line(lip,t=>[x-1,116+t*101,.045],.0021,12);
    }
    for(let i=0;i<14;i++){
      const x=50+i*4;
      line('#c3a281',t=>[400+s*(x-12+t*11),134-.926*(x-50)+11*t,.051],.0036,7);
    }
    for(const [h,r] of [[114,.007],[139,.0047],[144,.0031]])line(c,t=>[400+s*(35+68*t),h-58*t,.048],r,12);
  }
  for(const [y,w] of [[79,187],[110,106],[165,117],[174,110],[191,194],[213,202]]){
    line(c,t=>[400+(t-.5)*w,y-3*abs(2*t-1)**3,.047],.0056,21);
  }
  for(let k=-10;k<=10;k++){
    line(lip,t=>[400+k*(8.9-3.9*t),80+t*26,.044],.0048,9);
    bead(tile,400+k*5,104,.051,.0068);
  }
  for(let k=-12;k<=12;k++)line(c,t=>[400+k*7.6,191+21*t,.042],.0039,6);
}
function terraces(A,tuck){
  const {g,cut:{basis},mat,flower,tassel}=A;
  const edge=mat('#929b41','velvet','田埂滚条');
  for(let j=0;j<(tuck?2:3);j++){
    const c=['#8fbab9','#acd1c6','#a6cbc1'][j];
    const f=(u,v,h=0)=>{
      const a=(u-.5)*tau;
      const t=1-v;
      const height=[.836,.639,.286][j];
      const wave=(j===2?.074:.117)*sin((6+j)*a-1.139-.431*j)+.043*sin(3*a+.053*j);
      const p=basis(a,.994-t*min(.967,height+wave),.007+(.047+j*.029)*t**.825+h+.009*sin(t*PI));
      p[1]+=(j===2?.05:.016)*sin(a)**2*t;
      return p;
    };
    facing(g,mat(c,'jersey','梯田弧片'),f,.024,.275,{cols:174,rows:15});
    cord(g,edge,t=>f(t,0,.006),.0173,179,true);
    stitch(g,floss('#d4d797'),t=>f(t,.059,.005),138,.00238);
  }
  if(tuck)return;
  flower(400,28,75,'#fbdeba','#ffb633',.159,5);
  for(const s of sides)tassel(400+14*s,49,72,'#b5b449',.167);
}

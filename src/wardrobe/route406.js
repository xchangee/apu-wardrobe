import {castOn,pileEdge} from './city-yarn.js';
import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
export function route406(A,tuck){
  const set=[salmon,oil,cone,dawn,skate,lava,soy,peach,deer,fields,sail,zongzi,brush,mirror,board];
  set[A.n-406](A,tuck);
}
function salmon(A){
  const {strap,knot,leaf,patch,rope,oval,bead,line,tack}=A;
  strap('#f2cf9c',[[273,-28],[337,16],[394,46]],16,.014,'#ffe8c8','flannel');
  strap('#854227',[[534,-26],[411,46],[280,83],[235,218]],29,.021,'#f5ce99','suede');
  for(const [x,y] of [[316,49],[255,103]])knot(x,y,29,'#d89a63',.046);
  const centre=(u,t,h=0)=>{
    const w=8+sin(PI*u)**.718*(99-31*u);
    return [295+225*u,144-33*u+w*(t-.5),.035+.014*sin(PI*u)*sin(t*PI)+h];
  };
  leaf('#e8b572',410,95,446,68,38,.018,'#ae7753');
  for(const s of sides){
    leaf('#f0c491',452,118,471-13*s,126+31*s,31,.023,'#b2754b');
    for(let j=0;j<5;j++)
      leaf(j%2?'#cd9568':'#e9bd86',501,111,553-6*j,108+s*(59-10*j),16,.024,'#9b5c39',-2*s,'linen',.328);
  }
  patch('#e3b987',centre,.019,42,14,'suede','拼绣鱼身');
  for(let i=0;i<8;i++){
    const u=.17+i*.092;
    for(let j=0;j<3;j++){
      const left=u+(j%2)*.021,w=.092;
      const f=(x,y,h=0)=>centre(left+x*w+.014*sin(PI*y)-.02*y,(j+y)*.314+.027+.027*cos(x*PI),.007+h);
      patch(['#986246','#ddae7a','#a87351','#efcf9a'][(i+3*j)%4],f,.009,5,5,'linen','鱼皮拼片');
      tack('#f2d3a9',x=>f(x,.074,.002),3,.0021);
      line('#b6734a',y=>f(.998,y,.002),.002,6);
    }
  }
  oval('#e4b483',315,140,36,32,.061,'#f4d39f',.009,'velvet',0,'鱼头贴布');
  bead('#562a1d',304,133,.074,.011);
  rope('#643516',.003,[[286,147],[296,150],[301,146]],.073);
  for(const v of [.024,.971])line('#f8d9a8',u=>centre(u,v,.01),.0037,32);
  for(let j=0;j<3;j++)line(j===2?'#e3b987':'#bc8760',t=>[233+334*t,207+j*6-9*sin(t*tau*3)+4*cos(t*tau*7),.018],.0041,65);
  for(const x of [257,385,523])rope('#efbc83',.0045,[[x-18,208],[x-14,194],[x-5,185],[x+12,185],[x+15,197],[x+2,196]],.014);
}
function oil(A){
  const {tack,strap,button,bead,patch,line,rope,trim}=A;
  const orange='#f5750b';
  for(const s of sides){
    const tab=(u,t)=>[400+s*(5+157*u),-27+t*(39+43*(1-abs(2*u-1))**.86)-15*u,.027+.003*sin(PI*t)];
    patch(orange,(u,t)=>tab(s<0?1-u:u,t),.028,20,9,'twill','橘色尖翻领');
    tack('#ed9c2d',t=>tab(t,.878),18);
    const pocket=A.corner('#152037',400+167*s,195,81,76,.024,'#ac753c');
    const flap=(u,t)=>[400+s*167+(u-.5)*83,152+t*(27+6*sin(PI*u)),.044];
    patch('#1d2948',flap,.024,14,6,'twill','裤袋盖');
    bead('#eba648',400+167*s,171,.053,.017,.366);
  }
  A.waist(133,25,'#18213b','#ad773b','twill',0);
  const back=A.corner('#192448',292,79,84,59,.019,'#ab6d31');
  const top=(u,t)=>[292+86*(u-.5),46+23*t+5*sin(PI*u),.031];
  patch('#15203a',top,.014,14,5);
  bead('#e9ac49',292,62,.044,.015,.34);
  const gold='#f99928';
  for(const [x,y,b,d,w] of [[446,102,548,102,7],[491,67,477,102,5],[493,67,512,102,6],[460,77,536,52,8],[455,66,456,88,6],[535,46,540,72,11],[460,88,460,102,3]]){
    line(orange,u=>[mix(x,b,u),mix(y,d,u),.011],w*.001,11);
  }
  for(const [x,y] of [[490,67],[458,74],[537,55]])bead(gold,x,y,.016,.011);
}
function cone(A){
  const {front,button,pocket,leaf,rope,oval,line,tack,patch}=A;
  castOn(A.g,'#666132',(u,t,h)=>A.cut.basis(tau*(u-.5),.044+t*.761,.003+h),50,8,.011,(u,t)=>{
    const a=abs(tau*(u-.5));return Math.hypot((a-1.473)/.55,(.044+t*.761-.725)/.221)<1.045||a<.066;
  });
  front('#45451d','#777035',391,32,.031,33,239);
  for(const y of [76,140,204])button('#db9653',391,y,.039,.048,'#502514');
  const c='#723819',x=510;
  const pouch=oval(c,x,157,62,61,.024,null,.015,'flannel',.1,'松果袋');
  for(let j=4;j>=0;j--){
    const count=[5,6,5,4,3][j];
    for(let i=0;i<count;i++){
      const k=i-(count-1)*.5,tint=['#8b481e','#99582e','#713318'][(i+j)%3];
      const petal=(u,t)=>[x+21*k+(u-.5)*26*(1-.951*t**2.93),94+21*j+33*t-2*k*k,.04+.004*(4-j)+.009*sin(u*PI)-.003*cos(t*PI)];
      patch(tint,petal,.013,8,7,'suede','松果鳞片');
      for(const u of [0,1])line('#bb7448',t=>petal(u,t),.0025,8);
    }
  }
  A.strap('#ac6734',[[456,88],[507,89],[566,84]],28,.067,'#be8753','flannel');
  rope('#aa6634',.0085,[[509,83,.069],[515,65,.053],[531,60,.05],[535,69,.052],[529,76,.061]]);
}
function dawn(A){
  const {dye,rope,patch,line,oval,leaf,knot,mat,cut:{basis},g}=A;
  const c='#fd6215',x=419,y=101;
  const sun=oval(c,x,y,59,58,.024,'#d94b1a',.008,'satin',0,'旭日');
  for(let i=0;i<27;i++){
    const a=tau*i/27;
    line(i%2?'#ff9738':'#f88b1e',t=>[x+54*cos(a)*t,y+49*sin(a)*t,.035-.01*t*t],.0034,13);
  }
  for(let j=0;j<4;j++){
    const roll=(u,t,h=0)=>[243+314*u,109+21*j+24*t+10*cos(PI*7*u+j)*(1-(2*u-1)**4)-(12+19*j+18*t)*(2*u-1)**2,.041+j*.005+h];
    patch(['#8fa9c3','#acbbd6','#8494b7','#9eafc9'][j],(u,t)=>roll(u,t),.02,45,6,'gauze','江波');
    for(const v of [0,.26,.53])line(v?'#c9d6df':'#fcf0da',t=>roll(t,v,.004),v?.0033:.0057,58);
  }
  for(const s of sides){
    const shoulder=(u,t,h=0)=>[400+s*(181*u+127*t*(1-u)),mix(-24,123+18*sin(PI*u),t),.055+.014*t+.007*sin(PI*u)+h];
    patch('#afc2d7',(u,t)=>shoulder(s<0?1-u:u,t),.027,24,16,'gauze','双层圆襟');
    line('#ced8e6',t=>shoulder(0,t,.003),.009,28);
    for(let i=0;i<4;i++)A.flower(400+s*(83+19*i),36+16*i,17,'#f8e0b0','#c4b493',.075,5);
  }
  knot(400,21,39,'#cad4e3',.067);
  rope('#c0cadd',.011,[[243,121],[306,174],[401,199],[505,170],[557,121]],.063);
}
function skate(A){
  const {patch,strap,rope,bead,oval,leaf,square,line,tack}=A;
  const dark='#201721';
  const lane=(u,t)=>[292+165*(1-t)**3-69*t+44*(t-.5)**2+u*(57+43*t),16+211*t,.014];
  patch('#efe7e8',lane,.013,9,35,'jersey','弯道拼片');
  for(const u of [.04,.96])tack('#d9cce0',t=>lane(u,t),24,.0023);
  for(const i of [0,1])strap('#b1b0b5',[[448+i*68,125-i*26],[453+i*68,162-i*26]],9,.026,'#dcdacf');
  const shoe=(u,t)=>[417+120*u-11*t,105+43*t-43*u-22*u**6*(1-t)-15*sin(u*PI),.027+.006*sin(PI*u)];
  patch(dark,shoe,.024,22,13,'velvet','冰鞋绒面');
  strap(dark,[[407,142],[496,110],[534,84]],21,.029,'#47364e','velvet');
  oval(dark,414,132,20,19,.029,null,.006);
  rope('#bcbcc0',.0072,[[398,158],[401,173],[419,170],[550,121]],.028);
  rope('#f1efdf',.0037,[[398,159],[400,178],[416,177],[550,127]],.027);
  for(let i=0;i<4;i++){
    const x=448+i*12,y=95-i*9;
    for(const [a,b] of [[x-9,y-1],[x+7,y+12]])bead('#938481',a,b,.039,.005,.41);
    rope('#fff2ec',.0043,[[x-9,y-1],[x,y+2],[x+7,y+12]],.039);
  }
}
function lava(A){
  const {leaf,dye,patch,line,tack,strap,button,collar}=A;
  const shade=['#302b2d','#201e20','#393234','#262225'];
  for(const s of sides){
    for(let j=0;j<4;j++){
      const contour=(u,t,d=0)=>{
        const x=8+u*198;
        const high=94+31*j+(21+5*sin(j))*cos(.034*x+.48*j)+s*9;
        const Y=223-5*cos(x*.046);
        return [400+s*x,mix(high,j===3?Y:min(high+47,Y-3),t),.021+.005*j+.013*sin(PI*t)+d];
      };
      patch(shade[j],(u,t)=>contour(s===-1?1-u:u,t),.022,32,9,'flannel','翻花熔岩绗缝');
      tack('#978480',t=>contour(t,.23,.003),25,.0024);
      line(shade[j],t=>contour(t,.031,.003),.0046,34);
    }
  }
  strap('#746a68',[[398,-12],[401,64],[400,242]],14,.043,'#968881','curls');
  collar('#827979','#a4948e',172,46,.038,0,'curls',13);
  button('#b46e3b',400,36,.053,.065,'#3d211a');
  line('#9ca534',t=>[506+3*sin(PI*t),72+t*53,.053-.026*t],.012,13);
  for(const s of sides)leaf(s>0?'#c3d64c':'#9eb32e',507,88,511+43*s,48,31,.04,'#c1ca40',2,'plush',.43);
}
function soy(A){
  const {cut,patch,tack,oval,line,button,padded,fasten}=A;
  const dx=208*cut.scale*sp(sin(.417));
  const wall=(u,t,b=0,d=0)=>{
    const h=sin(PI*u)**.662;
    return [400+284*(u-.5),21+27*h+((b?3:61)+t*(b?145:84))*h+t*6,.022+h*(b?.002:.088)+.014*sin(t*PI)+d];
  };
  patch('#9c733a',(u,t)=>wall(u,t,1),.017,42,17,'linen','豆荚内袋');
  for(const s of sides){
    const x=400+s*dx;
    A.strap('#b99358',[[x,4],[400+s*117,23],[400+139*s,27]],22,.026,'#e7c585','linen');
    button('#ccaa77',x,18,.031,.042,'#794a20');
  }
  for(const s of [-1,0,1]){
    const x=400+68*s,y=87-12*s*s;
    fasten('#ffc662',x,y,.044,.011);
    padded(s?'#ffcd64':'#ffdb7d',x,y,.083,.068,.038,.038,'plush',s*.1,'黄豆');
  }
  patch('#b38b49',(u,t)=>wall(u,t),.025,42,16,'suede','豆荚袋面');
  line('#cda961',u=>wall(u,0,0,.006),.014,47);
  tack('#f0ce90',u=>wall(u,.148,0,.004),33,.003);
  tack('#835327',u=>wall(u,.917,0,.004),29,.00255);
  for(const s of sides)tack('#f6ddb8',t=>[400+s*(136+56*t),76+t*116,.006],14,.00285);
}
function peach(A){
  const {patch,line,leaf,tack,strap}=A;
  const lip='#fff0cf';
  strap(lip,[[295,-29],[369,9],[413,26]],15,.013,'#ead7b4','gauze');
  strap(lip,[[526,-28],[398,32],[278,104]],19,.022,'#e9ce9b','gauze');
  for(const s of sides){
    strap(lip,[[400+s*159,-24],[400+s*147,57],[400+s*129,129]],17,.018,'#f2d89c','twill');
    const cheek=(u,t,d=0)=>{
      const r=3+sin(PI*t**1.32)**.627*132;
      const a=sin(PI*u)**.732*sin(PI*t);
      return [400+s*(.1+u*r),26+t*202-3*cos(PI*u)*sin(PI*t),.029+.059*a+.013*(1-u)*sin(PI*t)+d];
    };
    for(let k=0;k<10;k++){
      const c=blend(s<0?'#fc776f':'#ff8873','#ffe6b7',.044+k*.091);
      patch(c,(u,t)=>cheek(s<0?1-u:u,(k+t)/10),.014,17,4,'plush','仙桃渐色翻片');
    }
    line('#f8bb98',t=>cheek(.013,t,.002),.004,33);
    tack('#ffd6ac',t=>cheek(.958,t,.001),26,.0028);
    const f=leaf(s>0?'#b3b54e':'#4e7746',400,214,400+s*138,174,55,.082,s>0?'#858331':'#72912e',s*2,'flannel',.6);
    for(const k of [.28,.42,.56,.7])for(const j of sides)line(s>0?'#cbca7b':'#6b8b4b',t=>f(.5+j*t*.444,k+.138*t,.002),.00255,7);
    A.fasten('#73944a',400+s*108,188,.076,.007);
  }
}
function deer(A,tuck){
  const {rope,strap,button,collar,bead,line,leaf,oval,tack}=A;
  const coat='#a45626',wool='#f5d9ae',hide='#deb588',shade='#9b593a';
  strap(coat,[[530,-26],[391,5],[320,52],[300,220]],19,.022,wool,'suede');
  for(const y of [68,147])button('#93441d',345,y,.048,.045,'#eabb7e','suede');
  if(!tuck)collar('#ffe5be','#efcca3',173,31,.038,0,'curls',12);
  tack('#f2bf7f',t=>[220+t*67,152+30*sin(PI*t),.007],12,.0027);
  const X=485;
  rope('#693922',.0087,[[540,129],[557,149],[569,151],[574,143]],.021);
  for(const [x,d,k] of [[461,8,21],[516,8,-10],[451,-6,-20],[533,19,20]]){
    const z=x===461||x===516?.015:.027;
    strap(x===461||x===516?'#cd996b':hide,[[x,132],[x+d,161],[x+k,194]],11,z,null,'flannel');
    oval('#74422a',x+k-3,195,7,4,z+.008,null,.004,'flannel',-.3);
  }
  oval(hide,492,124,55,25,.029,'#e7c194',.007,'suede',.03,'麋鹿');
  leaf(hide,462,146,431,52,33,.032,null,1,'suede',.24);
  oval(hide,427,66,24,13,.041,null,.005,'flannel',.13);
  leaf(hide,432,63,457,49,14,.043);
  bead('#502713',420,63,.047,.006);bead('#734c31',404,66,.048,.007);
  for(const [px,py,k] of [[430,60,1],[423,60,-.61]]){
    A.fasten(hide,px,py,.078,.0056);
    rope("#b48252",.0071,[[px,py],[px+6*k,py-19],[px+34*k,py-26],[px+60*k,py-35]],.081);
    for(let i=0;i<4;i++)rope("#c4905f",.0052,[[px+k*(12+i*11),py-20-i*4],[px+k*(12+i*11),py-30-i*5],[px+k*(18+i*11),py-35-i*3]],.082);
  }
  for(const [x,y] of [[484,115],[502,112],[518,115],[498,126],[526,123]])oval(shade,x,y,4,3,.039);
}
function fields(A){
  const {cut,button,flower,leaf,pocket,patch,tack,line,bead}=A;
  const x=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#fab729',400+s*x,24,.049,.034,'#af6815','velvet');
  const stream=(u,t,d=0)=>[200+396*u,105+25*sin(PI*u*2+.54)+t*(111+16*cos(PI*u*3)),.017+.004*sin(t*PI)+d];
  patch('#79b0c8',(u,t)=>stream(u,t),.017,49,14,'flannel','水道');
  for(const t of [0,.36,.58,.95])line(t===0||t===.95?'#d9ce70':'#9ecace',u=>stream(u,t,.002),.004,45);
  for(const [x,y,h] of [[281,152,-.44],[506,99,.34],[511,202,.42]]){
    A.oval('#75811f',x,y,64,21,.027,'#cfad27',.013,'flannel',h,'垛田');
    for(let j=-1;j<=1;j++)for(let i=-4;i<=4;i++){
      const a=i*12+j*2,b=j*11*cos(i*.267);
      const X=x+a*cos(h)-b*sin(h),Y=y+a*sin(h)+b*cos(h);
      if((i+j)%3) A.tuft((i+j)%2?'#ffbe06':'#d4980e',X,Y,.014,.044);
      else flower(X,Y,15,'#ffdf37','#f8a50d',.051,4);
    }
  }
  pocket('#efaa12',410,68,112,133,.044,'#ffec94',.39);
  const cap=(u,t)=>[410+110*(u-.5),69+36*t+19*t*sin(PI*u),.061];
  patch('#f3b124',cap,.021,18,7,'twill','垛田袋盖');
  tack('#ffe095',u=>cap(u,.874),17,.0029);
  button('#f9c73d',410,120,.031,.073,'#a26927');
}
function sail(A){
  castOn(A.g,'#5e83a2',(u,t,h)=>A.cut.basis(tau*(u-.5),.076+t*.792,.002+h),53,9,.0096,
    (u,t)=>Math.hypot((tau*abs(u-.5)-1.473)/.55,(.076+t*.792-.725)/.221)<1.045);
  const {patch,tack,line,button,rope,bead}=A;
  const cloth='#f9e8cd',seam='#c99a6c';
  const triangle=(u,t,h=0)=>{
    const x=500+u*11+t*(-307+358*u);
    return [x,-12+227*t-4*sin(PI*u)*t,.035+.016*sin(t*PI)*sin(PI*u)+h];
  };
  patch(cloth,(u,t)=>triangle(u,t),.025,37,24,'canvas','斜裁帆布胸襟');
  for(const u of [0,1]){line('#efcf9b',v=>triangle(u,v),.0077,33);tack(seam,t=>triangle(.025+u*.95,t,.002),27,.0026)}
  tack(seam,u=>triangle(u,.95,.002),34,.003);
  const sail=(s,u,t,h=0)=>{
    const pole=496-42*t+4*(1-sin(PI*t)),edge=pole+s*t*(s<0?108:78)-19*sin(t*PI);
    return [mix(pole,edge,u)+s*1.8*u,23+158*t,.055+.022*sin(PI*u)*sin(t*PI)+h];
  };
  for(const s of sides){
    patch(s<0?'#ffeccc':'#f2dfc5',(u,t)=>sail(s,s<0?1-u:u,t),.016,12,20,'canvas','立体帆');
    for(const u of [0,1])line('#d79b59',t=>sail(s,u,t,.003),.0041,23);
  }
  rope(seam,.0057,[[343,181],[460,183],[539,181]],.058);
  rope('#dfa35c',.006,[[497,27],[475,104],[451,196]],.06);
  bead('#ebba79',450,194,.065,.01);
  button('#e6a057',507,10,.051,.061,'#804316');
}
function zongzi(A){
  const {strap,patch,tack,line,leaf}=A;
  const lip='#f0d3a1';
  const panel=(s,u,t,d=0)=>{
    const k=s>0?1:-1;
    const x0=t*76-101, x1=t*273-93;
    const x=400+k*mix(x0+298-70*t,max(-x1,-98+174*max(0,(t-.695)/.305)),u);
    return [x,-26+t*271,(s>0?.034:.016)+.009*sin(PI*u)+d];
  };
  for(const s of sides){
    const c=s>0?'#41462b':'#3c4222';
    patch(c,(u,t)=>panel(s,s>0?1-u:u,t),.017,31,24,'linen','粽叶交襟');
    for(let i=0;i<6;i++)line('#4f5133',t=>panel(s,.17+.13*i,t,.001),.0023,30);
    const path=Array.from({length:5},(_,i)=>panel(s,.99,i*.247,.008));
    strap(s>0?lip:'#313516',path,s>0?13:6,.03,'#ba9955','linen');
    tack('#d7a568',t=>panel(s,.918,t,.004),26,.0027);
  }
  const peek=(u,t)=>[400+(u-.5)*(38+142*t),168+86*t,.005+.007*sin(t*PI)];
  patch('#ffedc9',peek,.016,17,9,'curls','糯米内衬');
  const belt=(u,t,h=0)=>{
    const a=A.angle(598)+u*(tau-2*A.angle(598));
    return A.cut.basis(a>PI?a-tau:a,.468+.065*t,.051+.005*sin(PI*t)+h);
  };
  facing(A.g,A.mat('#f1d9b7','twill','背侧腰带'),belt,.021,.051,{cols:78,rows:4,radial:true,loop:false});
  for(const u of [.12,.89])stitch(A.g,floss('#c7a475'),t=>belt(t,u,.002),77,.00235);
  for(const s of sides){
    strap('#f1d9b7',[[400+s*198,111],[400+s*43,135],[392,154],[400-s*109,219]],19,s<0?.067:.082,'#d5ba93','twill');
    tack('#cb9f55',t=>panel(s,.527*(1-t)+.033,.927-.035*t*t,.0014),13,.0023);
  }
  // Turn the sash from the front onto the curved rear band.
  for(const s of sides){
    const tip=(u,t,d=0)=>{
      const q=A.at(400+s*(184+t*14),111+20*(.5-u),s<0?.066:.082);
      const b=belt(s>0?.008:1-.008,u);
      return [mix(q[0],b[0],t),mix(q[1],b[1],t),mix(q[2],b[2],t)+.008*sin(t*PI)+d];
    };
    facing(A.g,A.mat('#f1d9b7','twill','腰带接缝'),(t,u)=>tip(u,s<0?1-t:t),.015,.05,{loop:false,cols:6,rows:4});
  }
  A.square('#f3e3cb',401,151,29,31,.088,'#eed1a3',6,'twill',.312,.012,'腰结');
}
function brush(A){
  const {patch,leaf,rope,strap,knot,line,oval,bead,fasten}=A;
  strap('#959eb6',[[260,-24],[353,6],[402,43]],17,.013,'#d5d5d8','satin');
  strap('#99a3b7',[[525,-26],[392,34],[322,101],[253,246]],18,.022,'#c3c4d5','satin');
  for(const [x,y] of [[327,92],[301,146]])knot(x,y,36,'#fff1d9',.044);
  for(const [x,y,q] of [[391,186,-.47],[510,195,-.13],[550,167,-1.86],[433,77,-.41]]){
    for(const [k,a,b,w] of [[0,-32,.51,10],[1,34,.6,11],[2,52,-.41,10],[3,48,.1,12]]){
      const c=cos(q+b),s=sin(q+b);
      leaf(k%2?'#93a7ad':'#778fa1',x,y,x+c*a,y+s*a,w,.014,null,k===1?-6:3,'satin',.97);
    }
    rope('#798ea2',.0026,[[x-24,y+17],[x,y],[x+26,y-8]],.017);
  }
  const angle=.385,wood='#c58133',lift=.058;
  const point=(t,h=0,d=0)=>[503-76*t+cos(angle)*h,4+181*t+sin(angle)*h,lift+d];
  for(const t of [.064,.375,.609])fasten(wood,...point(t),.008);
  line(A.mat(wood,'suede','湖笔竹管'),t=>point(.645*t),.027,19);
  for(const [a,c,r] of [[0,'#673012',.028],[.046,'#573012',.028],[.224,'#fff7da',.031],[.255,'#fff3db',.03],[.567,'#e6b152',.03],[.613,'#a4571d',.028]])line(c,t=>point(a+.032*t),r,6);
  for(const [t,c] of [[.199,'#da9f40'],[.271,'#c68f4c'],[.319,'#b78852'],[.531,'#855222']]){
    line(c,u=>point(t,23*u-12,.027-.014*(2*u-1)**2),.0032,10);
  }
  const bristle=(u,t,d=0)=>{
    const w=13+10*sin(t*PI)-12*t**4;
    return point(.631+t*.369,w*(2*u-1)+6*sin(t*PI),.016*sin(u*PI)+d);
  };
  for(let j=0;j<14;j++){
    const color=blend('#fff5e2','#221d24',1-(1-min(1,j/12))**1.24);
    patch(color,(u,t)=>bristle(u,(j+t)/14),.023,12,3,'plush','渐染笔锋');
  }
  for(let j=1;j<7;j++)line('#61545a',t=>bristle(j/7,.49+.51*t,.001),.0028,8);
}
function mirror(A){
  const {line,patch,tack,knot,strap}=A;
  for(const s of sides)strap('#eedabf',[[400+10*s,-26],[400+9*s,63],[400+5*s,141]],8,.016,'#cdc3af','twill');
  for(const y of [10,57])knot(400,y,46,'#e4decd',.054);
  const pool=(s,u,t,h=0)=>{
    const r=sin(PI*t)**.548;
    const mid=400+41*sin(t*tau)*r;
    const x=mix(mid,400+s*(1+86*r),u);
    return [x,62+161*t,.036+.014*sin(t*PI)*sin(PI*u)+h];
  };
  for(const s of sides){
    patch(s>0?'#282426':'#abc4d3',(u,t)=>pool(s,s<0?1-u:u,t),.028,16,31,'flannel','钟池圆兜');
    tack(s>0?'#d6c1aa':'#f9ebd3',t=>pool(s,.916,t,.001),24,.0029);
    line('#e8d7ba',t=>pool(s,1,t,.002),.0067,37);
  }
  line('#f6e2bb',t=>pool(-1,0,t,.004),.0082,32);
}
function board(A){
  const {line,tack,button,padded,fasten,patch,strap,square}=A;
  const y=108;
  const mat=square('#f6dabc',400,y,218,226,.024,'#d7b188',9,'linen',0,.003,'棋盘围兜');
  for(let i=0;i<5;i++){
    line('#4d2b1a',t=>mat(.098+i*.199,.062+.878*t,.003),.0034,24);
    line('#553325',t=>mat(.069+t*.858,.088+.206*i,.003),.0033,26);
  }
  for(const s of sides){
    const f=(u,t,h=0)=>[400+s*(104+18*t+u*(81-10*t)),t*265-26,.043+.007*sin(u*PI)+h];
    patch('#a7a672',(u,t)=>f(s<0?1-u:u,t),.023,12,22,'linen','开衫门襟');
    tack('#ebe0b4',t=>f(.083,t,.002),25);
    for(const y of [58,130])if(s<0)button('#bb8032',267,y,.034,.065,'#77501a','suede');
    const [xx,yy]=mat(.496+s*.199,.5-s*.206);
    const c=s>0?'#161213':'#fff9ec';
    padded(c,xx,yy,.047,.045,.044,.029,'velvet',0,'布棋子');
    fasten(c,xx,yy,.043,.008);
  }
}

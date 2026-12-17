import {castOn,pileEdge} from './city-yarn.js';
import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {tier,corolla} from './city-ruffles.js';
import {waistcoat} from './city-waistcoat.js';
export function route436(A,tuck){
  const set=[apricot,pages,lychee,cliff,rockTea,fort,laver,lotus,tent,falls,island,raft,orange,cup,crescent];
  set[A.n-436](A,tuck);
}
function apricot(A,tuck){
  const {g,mat,cut:{pos},line,patch,tack}=A;
  const binding='#bbb3ba';
  for(const u of [0,1]){
    cord(g,mat(binding,'flannel','弧形滚边'),t=>pos(u,t,.008),.022,39);
  }
  if(!tuck){
    const yoke=(u,t,h=0)=>{
      const q=pos(u,.434+.566*t,.012+.053*(1-t)**1.45+h);
      q[1]+=(.178*exp(-(((u-.5)/.328)**2))+.148*exp(-((min(u,1-u)*19)**2))-.019*sin(u*tau*2)**2)*(1-t);
      return q;
    };
    facing(g,mat('#eaadb5','flannel','双层小披肩'),yoke,.036,.337,{cols:145,rows:15,loop:false,radial:true});
    cord(g,mat(binding,'suede','披肩滚边'),u=>yoke(u,.011,.002),.025,146);
    stitch(g,floss('#f0d6cc'),u=>yoke(u,.119,.003),139,.0032);
  }
  corolla(A,400,53,tuck?.033:.087,.122,[['#fff0e8',5,1.04,.508,.129,.066],['#f7b6bc',5,.683,.347,.133,.14]],'#e8a131','gauze',.029,0);
}
function pages(A,tuck){
  const {line,leaf,patch,tack}=A;
  const pigments=['#e8dac8','#cabbab','#b29f96','#796968','#463e3f'];
  for(let j=0;j<5;j++){
    const w=104-17*j;
    const stain=(u,t,h=0)=>{
      const a=u*tau;
      const d=tau*(32*u+j*.161);
      const r=(.063+.937*t)*(.863+.073*cos(a*7+.742*j)+.029*sin(d)+.052*sin(4*a+.21));
      return [279+2*j+cos(a)*r*w,180+5*j-sin(a)*r*.637*w,.013+.006*j+.003*cos(PI*t)+h];
    };
    patch(pigments[j],stain,.007,92,6,'gauze','墨染软纱');
    A.oval(pigments[j],279+2*j,180+5*j,w*.098,w*.139,.014+.006*j,null,.002,'gauze');
  }
  if(!tuck){
    const l=leaf('#f4e6d5',213,-26,413,83,96,.036,null,-13,'jersey',.49);
    const f=leaf('#f9ecda',582,-29,294,137,102,.043,null,-6,'jersey',.73);
    for(const u of [.02,.98])line('#ffebd9',t=>f(u,t,.002),.0095,46);
    tack('#d8c7aa',t=>f(.092,t,.002),31,.0026);
    const inner=(u,t,h=0)=>[338+159*u-62*t,-11+60*u+(147-77*u)*t+45*t*sin(PI*u)+4*t**3*cos(41*u),.021+.002*cos(t*PI)+h];
    patch('#eee0c8',(u,t)=>inner(u,t),.019,37,17,'flannel','宣纸叠页');
  }
}
function lychee(A){
  const {strap,tack,fasten,at,tilt,g,padded,mat}=A;
  strap('#bcca7a',[[520,-26],[390,33],[331,103],[253,237]],22,.016,'#cbd387','jersey');
  for(const [x,y] of [[379,42],[307,147]]){
    const G=new T.Group();g.add(G);G.position.set(...at(x,y,.058));G.rotation.y=tilt(x,y);
    fasten('#7c1220',x,y,.053,.014);
    ball(G,mat('#971323','curls','荔枝绒扣'),[0,0,0],[.059,.061,.055]);
    for(let k=0;k<76;k++){
      const a=2.39996*k,z=1-k/66,b=sqrt(1-z*z);
      const pos=[.057*b*cos(a),.059*b*sin(a),.053*z];
      const m=mat(k%3?'#b20e26':'#d72733','boucle','荔枝粒');
      ball(G,m,pos,[.011,.011,.011]);
    }
  }
}
function cliff(A){
  const {cut,button,patch,tack,line,pocket}=A;
  const s=208*cut.scale*sp(sin(.417));
  for(const v of sides)button('#e8a458',400+v*s,25,.055,.034,'#552b17','suede');
  const crest=(u,t,d=0)=>{
    const k=2*u-1;
    const high=115-62*exp(-(((u-.55)/.136)**2))-28*exp(-(((u-.264)/.101)**2))-37*exp(-(((u-.812)/.078)**2))+4*sin(PI*7*u);
    return [400+138*k*(1-.097*t**4),mix(high,221-41*k**4,t),.028+.016*sin(PI*u)*sin(t*PI)+.006*(1-t)+d];
  };
  patch('#99391c',(u,t)=>crest(u,t),.027,65,17,'cord','丹霞前兜');
  for(let j=0;j<27;j++){
    const k=(j+.5)/27;
    line(j%3?'#973116':'#af4523',t=>crest(k,t,.004),.0071,18);
    tack('#c5734a',t=>crest(k+.012,.131+t*.786,.012),11,.00225);
  }
  line('#eca581',u=>crest(u,.014,.008),.01,69);
  tack('#f9c08e',u=>crest(u,.1,.01),47,.00265);
  line('#752316',u=>crest(u,.995,.004),.0065,39);
}
function rockTea(A){
  const {line,rope,strap,knot,leaf}=A;
  strap('#e9ac66',[[532,-27],[374,23],[305,74],[275,245]],13,.016,'#9c5525','suede');
  for(const [x,y] of [[311,73],[289,144]])knot(x,y,38,'#eaaa68',.033);
  rope('#72702e',.0091,[[412,238],[432,159],[475,94],[520,33],[554,3]],.018);
  for(const [x,y,X,Y,w,c] of [[428,182,330,128,49,'#153f23'],[437,158,537,127,38,'#244324'],[457,115,404,46,35,'#6e7620'],[476,94,538,42,43,'#123621'],[491,68,462,16,24,'#919126'],[515,41,558,-15,33,'#0d2c20']]){
    const f=leaf(c,x,y,X,Y,w,.022,'#a89541',-8,'velvet',.594);
    for(let i=1;i<=5;i++)for(const s of sides)line('#62703a',t=>f(.5+s*.444*t,i*.118+t*.121,.002),.0024,6);
    const turn=(u,t)=>f(u*.54+.009,t,.005+.017*sin((1-u)*PI)*sin(PI*t));
    A.patch(blend(c,'#171c0d',.176),turn,.008,6,13,'velvet','卷边茶叶');
    line('#acaa56',t=>turn(.894,t),.0029,13);
  }
}
function fort(A,tuck){
  const {g,cut:{basis},mat,oval,loop,tack,square,padded,line,collar}=A;
  const bias=(u,t,h=0)=>{
    const a=tau*(u-.5),p=basis(a,.086*t,.039+(.014+.015*(1-t))*cos(52*a+t*.247)+h);
    p[1]-=.048*(1-t);return p;
  };
  facing(g,mat('#593522','flannel','下摆细褶'),bias,.021,.093,{cols:264,rows:6,loop:true});
  cord(g,floss('#9c6347'),u=>bias(u,.056,.003),.0045,273,true);
  if(!tuck)collar('#c78946','#e9b778',189,39,.037,0,'burlap',5);
  A.knot(400,18,43,'#df9951',.059);
  const clay='#dea05c',dark='#44231c',shale='#58362d';
  oval(clay,400,145,111,78,.032,'#8e4c29',.024,'suede',0,'夯土墙');
  for(let i=0;i<14;i++){
    const a=(i+.5)*PI/14;
    square(dark,400+101*cos(a),140+65*sin(a),5,8,.05);
  }
  oval('#a06b3a',400,119,111,65,.056,'#5d3524',.008,'suede',0,'圆形天井');
  oval('#895223',400,124,79,47,.067,'#e9a75c',.004,'canvas');
  for(let j=0;j<2;j++)for(let i=0;i<24;i++){
    const a=tau*i/24;
    square(j?dark:'#d59548',400+72*cos(a),123+39*sin(a)+j*11,j?5:10,7,.075,null,1);
  }
  oval('#b28242',400,137,63,31,.077,'#e3b466',.004,'burlap');
  for(let j=0;j<9;j++)A.tuft(j%3?'#625b22':'#4b5b26',400+42*cos(j*.77),137+14*sin(j*.77),.0123,.082);
  const roof=(u,t,d=0)=>[400+(82+30*(1-t))*cos(tau*u),117+(48+20*(1-t))*sin(tau*u),.08-.014*t+.007*sin(PI*t)+d];
  A.patch(shale,(u,t)=>roof(u,t),.019,100,8,'suede','瓦屋面');
  for(let j=0;j<60;j++)line(j%2?'#704f41':'#805a4a',t=>roof(j/60,t,.004),.0029,7);
  for(const t of [0,.98])line('#412122',u=>roof(u,t,.002),.0051,83,true);
  square('#ecb780',400,199,47,35,.067,'#9e6d42',5,'linen');
  square(dark,400,204,21,24,.079,'#6c3923',10,'suede');
}
function laver(A){
  const {g,mat,strap,cut:{basis},line,tack,rope,patch,leaf}=A;
  for(const s of sides){
    const f=strap('#41405c',[[400+s*142,-25],[400+s*29,33],[400-s*127,102]],27,s>0?.025:.012,'#e2c6a5','fisherman');
    tack('#efd4b0',t=>f(.21,t,.003),19,.004);
  }
  const c='#48243d';
  const cinch=(u,t,d=0)=>{
    const a=(u-.5)*tau;
    const r=.057*exp(-(((a-.62)/.622)**2));
    const v=.165+.424*t+r*(3.32-2.934*t)+.018*sin(2*a+.37*t);
    return basis(a,v,.037+.009*cos(tau*5*t+.919*sin(3*a))-.018*r+d);
  };
  facing(g,mat(c,'crepe','紫菜绉布腰封'),cinch,.03,.21,{cols:147,rows:31});
  for(let j=0;j<5;j++){
    const path=(u,t,d=0)=>cinch(u,.2*j+.211*t,.009+.013*sin(PI*t)+d);
    facing(g,mat(j%2?'#532c4b':'#47213d','crepe','聚拢褶'),path,.018,.048,{cols:146,rows:6});
    cord(g,floss('#6e4161'),u=>path(u,.8,.001),.0032,139,true);
  }
  for(const s of sides)for(let j=0;j<4;j++){
    const strip=(u,t,h=0)=>[514+(j-1.5)*12+t*s*(45+14*cos(j))+(u-.5)*18,93+t*(145-11*j),.074+.015*sin(PI*u)+.005*j+h];
    patch(j%2?'#472337':'#502941',(u,t)=>strip(u,t),.022,7,20,'crepe','绉布垂带');
    line('#704160',t=>strip(.88,t,.002),.0033,20);
  }
  A.oval('#452039',514,92,40,30,.083,'#653759',.021,'crepe',.38,'腰结');
  for(let j=0;j<4;j++)rope('#6f3b62',.0064,[[482+11*j,74],[499+11*j,86],[515+11*j,112]],.107);
}
function lotus(A){
  const {line,patch,leaf,waist,knot,g,cut:{basis},mat,strap}=A;
  const blue='#29539a',deep='#21396d';
  waist(78,19,blue,deep,'satin');
  knot(400,21,47,blue,.042);
  for(const s of sides)strap(blue,[[400+72*s,-22],[400+27*s,-3],[400,19],[400-s*23,61]],6,.014,null,'satin');
  function petal(x0,y0,x1,y1,w,z){
    const f=leaf('#95abc8',x0,y0,x1,y1,w,z,null,0,'satin',.758);
    for(const u of [.016,.986])line(deep,t=>f(u,t,.003),.0033,14);
    for(let j=1;j<6;j++)line(j%2?'#5874aa':'#ccd0dc',t=>f(j/6,t**.797,.003),.00275,16);
  }
  for(let j=3;j>=0;j--)for(const s of j?sides:[1]){
    const a=s*j*.422;
    petal(400,190,400+66*sin(a),190-69*cos(a),32,.024+(3-j)*.01);
  }
  for(const s of sides){
    petal(400,194,400+s*62,181,21,.043);
    line(blue,t=>[400+s*(48+151*t),195+12*sin(t*PI*2)-13*t,.026],.0058,23);
    for(const [x,y,b,a] of [[88,199,76,170],[116,177,114,139],[123,189,148,212],[161,175,181,153],[172,186,190,199]]){
      line(deep,t=>[400+s*(x-17*t),y+15*t,.018],.0043,7);
      petal(400+x*s,y,400+s*b,a,14,.028);
    }
  }
  const at=(u,t,h=0)=>basis(.873+(tau-1.746)*u>PI?.873+(tau-1.746)*u-tau:.873+(tau-1.746)*u,.247+.086*sin(6*PI*u)+t,.019+h);
  cord(g,floss(blue),u=>at(u,0),.0061,134);
  for(let k=0;k<21;k++){
    const s=k%2?1:-1;
    const l=(u,t,h=0)=>at((k+.014+.52*t)/21,(u-.5)*.109*(.043+sin(t*PI)**.728)+s*.078*t,h);
    facing(g,mat('#6284be','satin','缠枝莲叶'),l,.012,.052,{cols:5,rows:8,loop:false});
    for(const u of [0,1])cord(g,floss(deep),t=>l(u,t,.002),.0035,8);
  }
}
function tent(A,tuck){
  const {rope,bead,patch,square,button,strap,line}=A;
  const lining=(u,t)=>[400+(u-.5)*(6+242*t),66+159*t,.041];
  patch('#fff0d4',lining,.025,29,18,'curls','帐篷内衬');
  for(const s of sides){
    if(!tuck){
      rope('#eea341',.0082,[[400+s*131,-18],[400+s*126,37],[400+s*141,75],[400+s*153,56],[400+s*138,-7]],.092);
      A.oval('#372323',400+s*134,14,19,9,.103,null,.007,'suede',.05,'绳扣');
      A.fasten('#ea9736',400+s*134,14,.092,.006);
    }
    const fold=(u,t,d=0)=>[400+s*(8+t*63+u*(10+74*t)),55+t*172-15*u*t,.062+.029*sin(u*PI)*t+d];
    patch('#edb465',(u,t)=>fold(s<0?1-u:u,t),.025,9,21,'canvas','帐篷门帘');
    line('#ab6d2e',t=>fold(0,t,.002),.0051,23);
    strap('#ffb300',[[400+s*4,45],[400+s*77,128],[400+s*153,211]],13,.069,'#ffce69','shell');
    button('#583323',400+s*110,178,.026,.094,'#df9a3a','suede');
  }
  square('#975325',400,60,24,24,.097,'#8f5022',3,'suede');
  A.loop('#ffd35a',400,40,9,10,.102,.0055);
}
function falls(A){
  const {patch,knot,line,rope,strap,tack}=A;
  const blue='#1c3251',cloud='#e2d6ce';
  for(const s of sides)strap(blue,[[400+s*12,-22],[400+s*8,40],[400+4*s,248]],13,.015);
  for(const [i,X,y] of [[5,411,248],[4,382,217],[3,423,159],[2,374,122],[1,419,73]]){
    const f=(u,t,h=0)=>[mix(400,X,t)+(u-.5)*(8+t*61),26+t*(y-26)+3*sin(tau*u*6)*t**4,.074-i*.008+.016*t*(.5+.5*cos(12*PI*u+t*.754))+h];
    patch('#fff8f4',(u,t)=>f(u,t),.018,37,17,'satin','叠泉细褶');
    for(let j=0;j<6;j++)line('#ddd9e1',t=>f((j+.435)/6,t,.002),.0025,16);
    line('#f4f3ff',u=>f(u,1,.002),.0039,34);
  }
  knot(400,23,48,'#2d4166',.087);
  for(const [x,y,w,h] of [[490,212,67,52],[529,191,41,74],[569,214,41,56],[276,207,69,23],[308,219,61,24],[245,192,39,26]]){
    for(let k=0;k<3;k++)line(k===2?'#98a1b6':cloud,t=>[x+w*(2*t-1)*.64,y+10*k-h*sin(PI*t)**(x>400?2.86:1.47)+4*sin(tau*3*t),.016],.003,27);
  }
  for(const [x,y] of [[308,129],[342,158],[504,92]]){
    for(const v of [-1,0,1])line(cloud,t=>[x+18*v+t*13*cos(t*tau*1.12),y+8*abs(v)+t*10*sin(t*tau*1.12),.019],.004,21);
  }
}
function island(A){
  const {line,rope,leaf,oval,tuft}=A;
  for(let k=0;k<26;k++){
    const x=408-36*cos(.89*k)-42*sin(.2*k),y=78+5.12*k;
    const w=44+62*sin(PI*(k+1)/28)+17*cos(k*7);
    line(k%3===0?'#608491':k%3===1?'#96a5a7':'#d9c39f',t=>[x+w*(2*t-1),y+2*sin(9*t+k)+1.4*cos(6*t),.011],k%4?.00294:.0045,25);
  }
  oval('#976434',424,149,119,14,.019,'#534228',.012,'flannel',0,'小岛');
  for(let i=0;i<32;i++){
    const x=321+i*6.66;
    const r=1-((x-428)/107)**2;
    for(let j=0;j<3;j++){
      const y=145-j*r*(13+8*cos(i*.441))+.71*sin(i);
      tuft(['#5e5722','#435524','#7c801e','#353815'][(i+j*3)%4],x,y,.015+max(0,r)*(.006+.002*cos(i)),.026+.009*j);
    }
    leaf('#d1a361',x-8,156,x,149,6,.041);
  }
  for(const x of [303,327,369,427,459,494,510])line(milk,t=>[x+t*24,165+sin(x)*7+sin(t*PI),.017],.0027,7);
}
function raft(A){
  const {button,knot,strap,line,patch,pocket,fasten,rope}=A;
  waistcoat(A,'#9e472b','#bb6c42','suede',.191,.318,5,.011);
  knot(400,2,42,'#d0bf84',.057);
  for(const s of sides){
    pocket('#954028',400+s*149,122,64,65,.047,'#d68856',.17);
    for(const y of [48,159])knot(400+s*82,y,24,'#cb7256',.06);
  }
  const p=(x,y,h=.07)=>[413+x*.983+y*.184,105+y*.983-x*.184,h];
  for(let j=0;j<5;j++){
    const x=(j-2)*32;
    const column=(u,t,d=0)=>p(x+(u-.5)*31,-62+124*t,.061+.027*sin(u*PI)+d);
    patch(j%2?'#dfc356':'#dfd264',(u,t)=>column(u,t),.032,10,20,'linen','竹筏布筒');
    for(const y of [-62,62]){
      const [a,b]=p(x,y);
      A.oval('#c2a33d',a,b,15,7,.071,'#e5da82',.004,'suede',-.19,'竹筒底');
      fasten('#988531',a,b,.065,.008);
    }
    line('#a5a349',t=>column(.821,t,.002),.0031,17);
  }
  for(const y of [-44,43]){
    for(const k of [-1,1])line(k<0?'#c6924d':'#e5bc6b',t=>p((t-.5)*161,y+4*k,.079+.012*abs(sin(5*PI*t))),.009,37);
    for(let j=-2;j<=2;j++){
      const x=j*32;
      rope('#ae623d',.0069,[p(x-16,y-8,.078),p(x,y-9,.096),p(x+15,y-8,.077),p(x+17,y+4,.078)]);
    }
  }
}
function orange(A,tuck){
  const {oval,line,patch,tack,leaf,collar}=A;
  if(!tuck)collar('#bdc33d','#e0df62',169,24,.024,0,'plush',10);
  oval('#fff2d2',400,122,117,109,.024,null,.002,'velvet',0,'白瓤');
  for(let i=0;i<8;i++){
    const segment=(u,t,d=0)=>{
      const a=tau*(i+.064+u*.872)/8;
      const r=19+85*t-5*cos(PI*u)**6*t**7;
      return [400+r*cos(a),121+r*sin(a),.029+.013*sin(PI*t)*sin(PI*u)+d];
    };
    patch(i%2?'#f78e10':'#ffa212',(u,t)=>segment(1-u,t),.012,12,15,'plush','橙瓣');
    for(const u of [.183,.371,.571,.796])line('#ffc447',t=>segment(u,.11+.792*t,.002),.0021,9);
  }
  for(const s of sides){
    const rind=(u,t,d=0)=>{
      const w=3+sin(PI*t)**.618*82;
      const x=400+s*(39+41*t+w*u);
      return [x,24+t*198,.056+.029*(1-u)+.019*sin(PI*t)*sin(PI*u)+d];
    };
    patch('#ff820f',(u,t)=>rind(s<0?1-u:u,t),.041,16,26,'flannel','半橙翻襟');
    for(const u of [0,1]){
      line('#ec8218',t=>rind(u,t,.001),.0079,31);
      tack('#fff2bd',t=>rind(u?.887:.111,t,.002),22,.0039);
    }
    const [x,y,z]=rind(.867,.517);A.fasten('#e87300',x,y,z-.01,.009);
  }
}
function cup(A){
  const {line,strap,patch,tack,leaf}=A;
  strap('#552b13',[[269,-26],[336,9],[402,33]],17,.012,'#b37a39','velvet');
  strap('#673117',[[526,-26],[409,30],[298,93]],20,.025,'#c98942','velvet');
  const ware=(u,t,d=0)=>{
    const w=119-33*t-32*t**3;
    return [400+w*(u*2-1),97+114*t-7*(1-t)*cos(PI*u)**4,.027+.019*(1-t)+.018*sin(t*PI)*sin(u*PI)+d];
  };
  patch('#d9a873',(u,t)=>ware(u,t),.028,30,17,'suede','木叶盏袋');
  for(const u of [0,1])line('#e8b881',t=>ware(u,t,.002),.0072,24);
  line('#ebc28d',u=>ware(u,0,.003),.0088,32);tack('#965933',u=>ware(u,.12,.002),26,.0026);
  A.square('#c38a54',400,214,109,15,.037,'#e0ad6c',6,'suede');
  const f=leaf('#824118',344,211,484,103,86,.056,'#e5b255',-9,'suede',.49);
  for(let j=0;j<6;j++)for(const s of sides){
    const k=.113+j*.101;
    const branch=(u,v=0)=>f(.5+s*.467*u,k+u*(.165+.056*s)+v,.003);
    line('#e8ae55',t=>branch(t),.0027,13);
    for(const a of [.28,.52,.73])line('#b98234',t=>branch(a+.11*t,t*.067),.0022,6);
  }
}
function crescent(A,tuck){
  const {line,patch,collar,cut:{pos},mat,g,flower,leaf,rope,bead}=A;
  const lining='#f8dec3';
  for(const u of [0,1]){
    cord(g,mat(lining,'curls','卷绒衬边'),t=>pos(u,t,.016),.045,44,false,10);
    cord(g,mat('#ffe8cb','curls','绒边翻面'),t=>pos(u?1-.016:.016,t,.026),.026,42);
  }
  for(const u of [0,1])pileEdge(g,lining,t=>pos(u,t,.026),11,.035,.0128);
  pileEdge(g,lining,u=>pos(u,.038,.019),64,.031,.0125);
  if(!tuck){
    const sides=collar('#fee6cd','#f9dec5',182,61,.074,0,'curls',11);
    for(const f of sides)pileEdge(g,lining,t=>A.at(...f(t,.924,.009)),9,.024,.0121);
  }
  const moon=(u,t,h=0)=>{
    const a=PI*.054+PI*1.405*t;
    const r=56-(2+38*sin(t*PI)**.64)*u;
    return [400+r*cos(a),51+r*sin(a),.16+.026*sin(PI*t)*sin(PI*u)+h];
  };
  patch('#edb65c',(u,t)=>moon(1-u,t),.034,9,34,'satin','月牙绗棉扣');
  for(const u of [0,1])line('#f9d481',t=>moon(u,t,.002),.0069,33);
  for(let j=1;j<6;j++)line('#f9d590',u=>moon(u,j/6+(j%2?1:-1)*(u-.5)*.116,.002),.0034,11);
  for(const [x,y] of [[368,78],[381,22],[416,91]])A.fasten('#ebbc66',x,y,.162,.011);
  for(const s of sides){
    const x=400+148*s;
    rope('#766142',.0049,[[x-s*57,180],[x,165],[x+s*34,100]],.013);
    for(const [v,y] of [[-46,168],[-5,136],[9,109]]){
      leaf('#8c7843',x+s*v,y,x+s*(v-21),y-26,13,.016,'#b5a469');
      leaf('#8e6f47',x+s*v,y,x+s*(v+22),y-11,13,.016);
    }
    for(const [v,y,d] of [[-43,175,35],[-19,143,40],[7,159,31]])flower(x+s*v,y,d,'#d4a4d4','#f6c36a',.032);
    const k=400+93*s;
    for(const j of [0,1])line('#ffe4a9',t=>[k+(j?0:(t-.5)*22),101+(j?(t-.5)*29:0),.017],.0038,6);
  }
}

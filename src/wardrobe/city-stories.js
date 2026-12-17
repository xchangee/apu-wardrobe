import * as T from 'three';
import {put,ball,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,facing,floss,sides,tau,sp,blend,push,mix} from './city-seams.js';
import {ivory,milk,gold,tassel,clothBow, frog} from './city-needle.js';
const {PI,sin,cos,max,min,abs,round,sqrt,pow}=Math;
const angle=a=>a>PI?a-tau:a;
export function applique(B,cloth,fn,edge,thick=.021,w=18,h=11,kind='twill'){
  B.patch(cloth,(u,v)=>fn(u,v),thick,w,h,kind,'锁边贴布');
  if(!edge)return;
  for(const u of [.021,.979])B.line(edge,t=>fn(u,t,.003),.004,h+4);
  for(const v of [.027,.973])B.line(edge,t=>fn(t,v,.003),.004,w+5);
}
export function leaf(B,x,y,dx,dy,w,color,level=.023){
  const {patch,line,tack}=B,L=Math.hypot(dx,dy);
  const pattern=(u,t,h=0)=>{
    const k=sin(PI*(.047+.93*t));
    const breadth=(u-.5)*w*pow(k,.731);
    const bend=3*sin(t*PI);
    return [x+dx*t+(dy/L)*(breadth+bend),y+dy*t-(dx/L)*(breadth+bend),level+.006*sin(PI*t)+.018*(1-abs(u*2-1))**1.28+h];
  };
  patch(color,(u,t)=>pattern(u,t),.016,12,16,'flannel','布叶');
  line('#cdca83',t=>pattern(.5,.081+.843*t,.003),.0031,17);
  for(const s of sides)for(let i=0;i<3;i++){
    const h0=.161+.183*i;
    line(blend(color,'#e4e59a',.26),t=>pattern(.5+s*.354*t,h0+.176*t,.003),.00239,8);
  }
}
function sail(B){
  const hull=(u,v,h=0)=>[516+(u-.5)*(114-34*v),157+50*v+6*(u-.5),.028+.008*sin(u*PI)+h];
  applique(B,'#a35524',hull,'#713411');
  for(const v of [.147,.864])B.tack('#f2ba72',t=>hull(.075+.85*t,v,.003),13);
  const sail=(u,v,h=0)=>[531+(u-.5)*(6+92*v)-11*v,45+102*v+5*(u-.5)*v,.02+.009*sin(PI*u)+h];
  applique(B,'#f6bc64',sail,'#d08123',.019,12,13,'canvas');
  B.tack('#fff1ce',t=>sail(.104,t,.004),13);
  B.line('#945924',t=>[532-13*t,42+117*t,.034],.0056,17);
  for(const s of sides)B.tack('#27659c',t=>[400+s*(14+48*(1-t)**6+36*t**6),4+246*t,.014],29,.0025);
}
function breakers(B){
  const {rope,g,mat}=B;
  const crest=mat('#cde2de','velvet','浪尖绣'),wave=mat('#7eb3c8','velvet','海水绣');
  rope(wave,.013,[[208,216],[255,214],[332,218],[405,215],[491,218],[561,214],[581,215]],.021);
  const paths=[[[219,215],[241,186],[278,204],[303,215]],[[352,213],[282,180],[274,145],[292,123],[318,131],[327,147]],
    [[506,214],[558,190],[582,207]],[[404,216],[466,205],[519,170],[516,134],[493,129],[482,141]],
    [[298,215],[351,185],[403,209],[462,211]],[[359,212],[390,183],[416,179],[467,205],[503,216]]];
  for(const [i,path] of paths.entries()){
    rope(crest,i===1?.025:.014,path,.023);
    rope(wave,i===1?.021:.011,path.map(([x,y])=>[x+5,y+6]),.032);
  }
}
function plum(B){
  const {ribbon,line,tack}=B;
  ribbon('#492646',[[295,1],[381,54],[456,101]],47,.015,'#251024','velvet');
  ribbon('#492345',[[518,-3],[406,54],[309,122]],63,.034,'#2b1424','velvet');
  const panel=(u,t,h=0)=>{
    const w=6+63*sin(t*PI*.733);
    return [295+250*t+(u-.5)*w*t,133-123*t**1.67+(u-.5)*w*(1-.57*t),.05+.006*sin(PI*u)+h];
  };
  applique(B,'#fff0dc',panel,'#ddc6aa',.019,9,33,'satin');
  tack('#bc8d78',t=>panel(.835,t,.005),24,.0026);
  tack('#b66651',t=>[308,141+t*90,.005],11,.0031);
  tack('#9a6358',t=>[312+241*t,237,.004],24,.0032);
}
function sailor(B){
  const {g,ribbon,line,mat,bead,flower,tack,patch,cut:{basis}}=B;
  const navy='#192949';
  for(const s of sides){
    const fn=ribbon(navy,[[400+s*213,1],[400+s*131,39],[400,72]],59,.029,'#243354','flannel');
    for(const u of [.29,.647])line('#fff5e8',t=>fn(u,t,.005),.0061,24);
    const tip=(u,t,h=0)=>{
      const width=4+49*sin(PI*t)**.72;
      return [400+s*(19+76*t+20*sin(t*PI))+(u-.5)*width,51+123*t-16*sin(PI*t)-s*(u-.5)*width*.44,.056+.012*sin(PI*u)+h];
    };
    patch(navy,(u,t)=>tip(u,t),.023,11,17,'twill','水手结');
    line('#fff0da',t=>tip(.52,t,.003),.0083,22);
  }
  bead(navy,401,55,.071,.061);
  flower(262,32,56,'#fff0dc','#fff4e8',.062,3);
  const back=(u,t,h=0)=>{
    const a=angle(mix(2.236,4.047,u)),p=basis(a,.632+.32*t,.021+.005*sin(t*PI)+h);
    return p;
  };
  facing(g,mat(navy,'twill','水手后领'),back,.021,.256,{cols:51,rows:12,loop:false});
  for(const v of [.117,.253])cord(g,floss('#ffedd2'),u=>back(u,v,.003),.007,52);
}
function coconut(B){
  const {g,line,tack,ribbon,mat,at,patch}=B;
  const inside=(u,t,h=0)=>[400+(u-.5)*(86+35*t),242*t,.021+.007*sin(PI*u)+h];
  patch('#fff0dd',(u,t)=>inside(u,t),.025,15,13,'jersey','内搭白衫');
  for(const s of sides){
    const placket=(u,t,h=0)=>[400+s*(46+17*t)+22*(u-.5),246*t,.029+.008*sin(PI*u)+h];
    applique(B,'#7ac3ed',placket,'#5aaed0',.017,6,22);
    tack('#fff3dd',t=>placket(.47,.18+.781*t,.004),17,.0027);
    const collar=(u,t,h=0)=>[400+s*(43+117*u),3+t*(8+56*(1-abs(u-.53)*1.8)),.047+.011*sin(u*PI)+h];
    applique(B,'#83caed',collar,'#60b1de',.02,18,8);
    tack('#ffeac9',t=>collar(t,.79,.006),18,.0024);
  }
  ribbon('#874222',[[566,-21],[474,68],[398,103],[316,126]],17,.063,'#b06b33','twill');
  const bag=new T.Group();bag.position.set(...at(289,165,.082));
  bag.rotation.set(.09,-.33,.16);g.add(bag);
  const brown=mat('#98542a','flannel','椰壳绒包'),cream=mat('#fff1d6','boucle','椰肉贴布');
  ball(bag,brown,[0,0,0],[.145,.139,.063]);
  const cap=(u,v,h=0)=>{
    const x=(u*2-1)*.136,m=sqrt(1-(x/.144)**2);
    const y=m*(.019+.113*v-.009*cos(u*6*PI)*(1-v));
    return [x,y,.014+.062*sqrt(max(.009,1-(x/.15)**2-(y/.145)**2))+h];
  };
  sew(panel(bag,cream,25,12,cap),.021,{steps:4});
  cord(bag,floss('#b97a43'),t=>cap(t,1),.006,27);
  stitch(bag,floss('#fac688'),t=>[.137*cos(PI*(1+t)),.129*sin(PI*(1+t)),.022],24,.003);
  cord(bag,floss('#7eaf32'),[[0,.129,.012],[-.035,.232,.011],[-.082,.218,.012]],.012,13);
}
function hutong(B){
  const {g,mat,patch,line,flower,cut:{basis}}=B;
  const scarf=(u,v,h=0)=>[255+69*(u-.5)-17*v,182*v+7*(u-.5),.025+.007*sin(2*u*PI)+h];
  applique(B,'#ffe9d1',scarf,'#f3cec6',.026);
  flower(247,129,43,'#c31b16','#ffd79b',.048);
  leaf(B,254,145,23,23,15,'#729337',.039);
  leaf(B,504,194,47,23,22,'#8ea24a');leaf(B,510,187,38,-11,19,'#94a446');leaf(B,453,201,-37,-31,22,'#919e3e');
  for(const [x,y,d,c] of [[470,208,34,'#db6253'],[492,193,41,'#f59f98'],[463,185,37,'#f68580'],[510,211,31,'#e99098']])flower(x,y,d,c,'#eea058',.028);
  const stripe=mat('#f7e2c6','knit','钩针包边');
  for(let i=0;i<25;i++){
    const p=basis(-.354,.069+i*.032,.013);
    const m=put(g,new T.SphereGeometry(1,8,4),stripe,p,[0,-.354,.17]);
    m.scale.set(.024,.013,.018);
  }
}
function golden(B){
  const {ribbon,rope,line,tack,bead}=B;
  ribbon('#e7ad57',[[257,-10],[370,48],[420,78]],21,.016,'#d49747','satin');
  ribbon('#e7b76a',[[539,-13],[423,51],[361,111]],21,.032,'#d1953f','satin');
  for(const s of sides){
    const path=t=>[400+s*(12+79*t),115-21*sin(PI*t)+3*t,.045];
    const path2=t=>[400+s*(13+78*t),120+18*sin(PI*t)-2*t,.045];
    for(const fn of [path,path2])line('#e9b05e',fn,.0084,19);
    for(const i of sides){
      line(i===1?'#edc775':'#c98b43',t=>[402+s*(6+22*t)+i*2*sin(t*PI*13),125+111*t,.042+i*.004*cos(t*PI*13)],.006,43);
    }
    line('#d69949',t=>[400+s*(181+9*t),139+108*t,.009],.0052,18);
  }
  bead('#e3a844',401,117,.061,.023);
  ribbon('#dca04d',[[196,111],[401,115],[603,113]],17,.021,'#f5d796','satin');
}
function hanbok(B){
  const {g,mat,cut:{basis},patch,ribbon,tack,line}=B;
  const waist=(u,t,h=0)=>basis(tau*(u-.5),.494+.095*t,.037+.006*sin(t*PI)+h);
  facing(g,mat('#fae8d8','satin','胸带'),waist,.025,.046,{cols:104,rows:6});
  stitch(g,floss('#e9cdbf'),t=>waist(t,.129,.004),114,.0026);
  ribbon('#fff2e2',[[271,-11],[371,27],[426,55]],24,.047,'#d59c92','satin');
  ribbon('#f9ece4',[[529,-11],[421,37],[336,102]],26,.058,'#e1b5b1','satin');
  const apron=(u,t,h=0)=>[394+(u-.5)*(229-23*t),105+114*t+3*cos(PI*u)**8,.047+.006*cos(u*PI*4)+h];
  patch('#f8e5cf',(u,t)=>apron(u,t),.026,25,14,'linen','前襟围布');
  for(const v of [.05,.95])tack('#d8ac9b',u=>apron(.025+.95*u,v,.005),26);
  for(const u of [.026,.974])tack('#d4b7a3',t=>apron(u,.045+.913*t,.006),14);
  clothBow(B,503,61,119,'#801829',.073,'satin',.689);
}
function orange(B){
  const {patch,flower,bead,tack,mat,at,g,line}=B;
  const linen=mat('#fcc59e','jersey','背带胸口内衫');
  patch(linen,(u,t)=>[403+366*(u-.5),78*t,.031],.015,27,6);
  for(const s of sides){
    B.ribbon('#f47413',[[401+s*148,2],[400+s*152,63],[401+s*166,95]],26,.046,'#fb7a1b','boucle');
    leaf(B,400+s*9,35,s*118,9,37,'#809029',.031);
    leaf(B,400+s*9,42,s*90,45,42,'#85922e',.041);
    leaf(B,400+s*7,45,s*41,83,40,'#758121',.053);
    bead('#fff5e2',400+s*15,41,.078,.033);
  }
  const base=mat('#ef721a','twill','半橘口袋');
  const shape=(u,t,h=0)=>[519+(u-.5)*122,114+81*sqrt(1-(u*2-1)**2*.891)*t,.025+.014*sin(PI*t)+h];
  patch(base,(u,t)=>shape(u,t),.021,22,13);
  tack('#ffd39c',u=>shape(u,.927,.004),19);
  line('#ee8630',t=>shape(t,0),.009,14);
  for(let i=0;i<9;i++){
    const a=.21+i*.342;
    line('#ffdfa2',t=>[516+47*(.18+.78*t)*cos(a),123+58*(.18+.78*t)*sin(a),.042],.0036,11);
  }
}
function peach(B){
  const {g,cut:{basis},mat,patch,rope,tack,line}=B;
  const fold=(u,t,h=0)=>{
    const x=272+221*sqrt(t);
    const y=5+t*226;
    return [202+(x-197)*u,y-12*cos(u*2*PI*t*t),.021+.012*sin(PI*u)*sin(PI*t)+h];
  };
  patch('#ffb0a1',(u,t)=>fold(u,t),.019,26,25,'plush','桃瓣交叠衣片');
  line('#ffd0ae',t=>fold(.996,t),.0094,49);
  tack('#ffeed9',t=>fold(.962,t,.005),36);
  for(const s of sides)leaf(B,400+s*68,4,s*83,76,64,'#b09d5d',.043);
  const peachEdge=mat('#ffd6ac','plush','桃瓣卷边');
  line(peachEdge,t=>[281+198*sqrt(t),15+201*t,.027],.0075,45);
  B.flower(525,146,32,'#ffd0c7','#ffc39c',.037);
  B.ribbon('#fac2bc',[[456,131],[485,141],[525,146]],11,.027,'#f5c0b0','velvet');
}
function hotpot(B){
  const {g,cut:{basis},mat,line,ribbon}=B;
  const part=(u,t,h=0)=>{
    const a=.093*sin(PI*(1-t)*2.1)+PI*u-.06;
    return basis(angle(a),t,.006+.007*sin(PI*t)+h);
  };
  cord(g,floss('#792621'),t=>part(0,t,.006),.0084,44);
  stitch(g,floss('#de9b80'),t=>part(.006,t,.007),43,.0026);
  for(const [x,y,d,c] of [[503,32,14,'#9a211b'],[493,44,9,'#971917'],[538,98,13,'#fff4e2'],[455,144,12,'#b92b18'],[476,212,15,'#b52015'],[529,224,9,'#9f2114'],[332,66,9,'#f0a03f']]){
    const m=mat(c,'flannel','布纹绣点');
    ball(g,m,B.at(x,y,.023),[d*.00186,d*.001,d*.00065],[0,B.tilt(x,y),x%2?.68:-.72]);
  }
  ribbon('#a51a0e',[[224,-20],[251,27],[294,60]],25,.021,'#e6492a','boucle');
  const wood=solid('#532413',.47,.07);
  for(const s of sides)for(const d of sides)B.bead(wood,398+s*7,74+d*7,.044,.0072);
  B.line('#f7dbc2',t=>[523+20*t,171+20*t,.055],.0035,11);
  B.line('#f7dbc2',t=>[523+20*t,191-20*t,.055],.0035,11);
  for(const [x,y] of [[495,51],[471,192],[537,93]])ball(g,mat(x===537?'#ede59d':'#941e17','velvet','拼绒绣点'),B.at(x,y,.013),[.021,.011,.01],[0,B.tilt(x,y),.36]);
}
export function stories(B,tuck){
  const {row:{n},line,ribbon,patch,g,mat}=B;
  if(n===301)sail(B);
  if(n===302)breakers(B);
  if(n===303)plum(B);
  if(n===304)sailor(B);
  if(n===305&&!tuck){
    for(let k=0;k<2;k++)line('#de9e3c',t=>[320+112*t,114+k*20,.09],.0039,16);
  }
  if(n===309)coconut(B);
  if(n===310)hutong(B);
  if(n===311)golden(B);
  if(n===312)hanbok(B);
  if(n===315){
    for(const s of sides)B.ribbon('#f5ecd3',[[399+s*132,-17],[397+s*84,21],[392,59]],24,s>0?.017:.011,'#7a9454','linen');
    leaf(B,512,46,-53,30,19,'#758440');leaf(B,509,47,-18,51,17,'#778348');}
  if(n===316)orange(B);
  if(n===319)peach(B);
  if(n===320)hotpot(B);
}

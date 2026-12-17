// Stuffed souvenirs. All dimensions and seam endpoints use the front pattern.
// Only the tiny original marks are retained inside registered appliqués.
import {tassel} from './city-needle.js';
import {floss,sides,tau,cord} from './city-seams.js';
import {ball} from './tailor.js';
import {emblem} from './city-applique.js';
import {frontCord} from './city-handwork.js';
const {PI,sin,cos,sqrt,abs,min,max}=Math;
function flatbread(B){
  const {mat,g,at,tilt,bead,rope,line}=B;
  const crust=mat('#efbd7c','flannel','烤馍小包'),crumb=mat('#ffdb9c','flannel','烤馍上盖');
  const roll=(m,x,y,z,w,h,d,spin)=>ball(g,m,at(x,y,z),[w,h,d],[0,tilt(x,y),spin]);
  roll(crust,489,178,.056,.179,.068,.075,-.39);
  const leaf=mat('#81852f','velvet','青菜绒绣'),filling=mat('#d76e29','boucle','橙色馅料');
  for(let k=0;k<14;k++){
    const p=k/13;
    bead(leaf,421+p*136,136+55*p+5*sin(3*PI*p),.109,.024);
    for(let row=0;row<2;row++)bead(filling,425+p*131,113+13*row+55*p+4*cos(5*k),.129-.031*abs(p-.5),.023+.004*sin(k*6.4+row));
  }
  roll(crumb,501,114,.137,.181,.088,.068,-.38);
  for(let j=0;j<3;j++)line('#d8914f',t=>[470+j*31+19*t,82+14*j+27*t,.196-.009*abs(j-1)],.0039,9);
  frontCord(B,[[242,-12],[336,57],[436,112]],'#87361a','#bc6937',19,.021,'canvas');
  bead('#ebad43',580,158,.069,.017,.24);
  tassel(B,577,157,75,'#d15e1e',.068);
}
function wovenBasket(B,closed){
  const {patch,mat,line,tack,bead,g,at,tilt}=B;
  const x=closed?505:488,y=closed?115:112;
  const straw=mat('#e0a663','linen',closed?'竹笼挎包':'编筐挎包');
  const basket=(u,t,h=0)=>{
    const w=closed?163:182,k=(u-.5)*2;
    return [x+.5*k*w*(1-.09*t**4),y+86*t+17*(1-k*k)+(closed?0:17)*k,.051+.051*sin(PI*u)+.006*sin(t*PI)+h];
  };
  patch(straw,(u,t)=>basket(u,t),.04,25,12);
  const border=mat('#efc183','twill','竹编包口');
  for(const v of [.02,.24,.346,.65,.91,.984]){
    line(v<.05||v>.96?border:'#d69445',u=>basket(u,v,.004),v<.05||v>.96?.011:.0044,33);
  }
  for(let j=0;j<8;j++)tack('#b77739',t=>basket((j+.67)/9,t,.003),9,.0027);
  if(closed){
    const lid=mat('#ecc182','twill','竹编盖');
    ball(g,lid,at(x,110,.056),[.169,.054,.064],[0,tilt(x,110),0]);
    line('#fed89b',t=>[x+79*cos(t*tau),110+20*sin(t*tau),.098],.0092,47,true);
    for(const d of sides)for(let j=-2;j<=2;j++){
      const h=sqrt(1-.132*j*j);
      line('#c38842',t=>[x+64*h*(2*t-1),110+j*5+7*d*(2*t-1),.117],.0031,13);
    }
    bead('#d6995a',x,89,.1,.016);
    emblem(B,(u,t)=>basket(.036+.928*u,.311+.559*t,.006),'#e1a65c','白团与绿叶绣片');
    tassel(B,589,118,94,'#627030',.051);
    return;
  }
  const green=mat('#6da625','velvet','菜叶绒绣');
  for(let i=0;i<6;i++){
    const a=(i-2.5)*.38;
    ball(g,green,at(x-38+27*sin(a),101-21*cos(a),.05),[.025,.067,.024],[0,tilt(x-38,100),-a]);
  }
  const dough=mat('#fff2d9','flannel','白馍贴布');
  ball(g,dough,at(x+17,98,.066),[.113,.066,.034],[0,tilt(x+17,98),.284]);
  for(let j=0;j<5;j++)bead('#b32e15',x-9+j*16,118+5*cos(j*5),.088,.021);
  ball(g,dough,at(x+16,114,.095),[.106,.04,.027],[0,tilt(x+16,114),.267]);
  line('#edd4a5',u=>basket(u,.019,.024),.012,24);
  for(const s of sides)line('#d77a17',t=>[562+32*t+3*s,158+50*t,.024],.007,14);
  bead('#e3941e',586,207,.043,.045);bead('#147271',576,204,.08,.018);bead('#dc3726',599,208,.067,.023);
}
function bowl(B){
  const {mat,patch,bead,line,rope,at,g,tilt}=B;
  const lip=mat('#ce8a32','satin','碗口金边'),cx=517;
  const form=(u,t,h=0)=>[cx+(u-.5)*133*(1-.429*t**4),124+80*t-5*cos(u*PI)**4,.052+.041*sin(u*PI)+h];
  patch('#b57837',(u,t)=>form(u,t),.047,25,12,'velvet','三彩小碗');
  emblem(B,(u,t)=>form(.05+.90*u,.092+.804*t,.006),'#a26625','三彩釉纹绣片');
  for(const t of [0,.961])line(lip,u=>form(u,t,.006),.012,23);
  B.flower(405,60,64,'#b72423','#e7b74c',.025,9);
  for(let i=0;i<3;i++)bead(i===1?'#648639':'#bc281e',503+22*i,107,.054,.024);
  const bun=mat('#f8d198','flannel','酥饼贴布');
  ball(g,bun,at(490,101,.056),[.057,.033,.024],[0,tilt(490,101),-.558]);
  line('#d78837',t=>[491+20*cos(t*tau),101+10*sin(t*tau)+10*cos(t*tau),.08],.0037,27,true);
  for(let i=0;i<2;i++)line('#e4ac51',t=>[220+232*t,1+126*t+4*sin(PI*28*t+PI*i),.021+.003*cos(PI*28*t+PI*i)],.006,92);
  tassel(B,515,195,65,'#ad1920',.054);
}
function damask(B){
  const {patch,line,bead,tack,mat}=B;
  const edge=mat('#e8a333','satin','金绳包边');
  const loop=frontCord(B,[[214,104],[395,38],[488,-25]],'#145382','#edab36',22,.016,'satin');
  for(let j=0;j<10;j++)bead('#e68b53',271+j*18,79-j*7,.024,.006);
  const strap=(u,t,h=0)=>[486+(u-.5)*73+27*t-17*sin(PI*t),-28+t*141,.043+.012*sin(PI*u)+h];
  patch('#efaf46',(u,t)=>strap(u,t),.033,14,23);
  emblem(B,(u,t)=>strap(.08+.84*u,.128+.84*t,.007),'#f2b041','织锦包带',1);
  const front=(u,t,h=0)=>[522+127*(u-.5)*(1-.31*t**6),88+103*t-10*(u-.5)-12*cos(u*PI)**4*t,.064+.023*sin(u*PI)+h];
  patch('#d18422',(u,t)=>front(u,t),.039,19,16);
  emblem(B,(u,t)=>front(.097+.806*u,.108+.815*t,.006),'#d78b29','红金织锦绣袋');
  for(const v of [.049,.934])line(edge,u=>front(u,v,.006),.012,19);
  for(const u of [.027,.962])line(edge,t=>front(u,t,.006),.012,19);
  for(let j=0;j<9;j++)bead('#edb945',472+j*12,91-.8*j,.098,.008,.26);
}
export function baskets(B){
  switch(B.row.n){
    case 221:return wovenBasket(B,false);
    case 229:return bowl(B);
    case 232:return flatbread(B);
    case 240:return damask(B);
    case 257:return wovenBasket(B,true);
    case 266:return mushroomBasket(B);
    case 268:return pawBasket(B);
    case 284:return tangerines(B);
    case 296:return charm(B);
    case 317:return twinTowers(B);
  }
}
function mushroomBasket(B){
  const {g,at,mat,tilt,line,bead,patch,rope}=B;
  const rim=mat('#d69554','canvas','菌菇篮');
  frontCord(B,[[291,-16],[380,42],[469,104]],'#dc9752','#fff9dc',17,.019,'twill');
  for(const [x,y,k,c] of [[478,91,1.21,'#9a5728'],[548,93,1,'#f7ae29'],[523,106,.82,'#ed8930']]){
    ball(g,mat('#ffdfb1','plush','菌柄'),at(x,y+16,.045),[.031*k,.058*k,.029*k],[0,tilt(x,y),-.16]);
    ball(g,mat(c,'velvet','菌盖'),at(x,y-8,.053),[.062*k,.035*k,.038*k],[0,tilt(x,y),.246]);
  }
  const bag=(u,t,h=0)=>[506+148*(u-.5)*(1-.27*t**3),112+98*t+7*sin(u*PI),.061+.041*sin(PI*u)+h];
  patch(rim,(u,t)=>bag(u,t),.039,24,13);
  patch('#ffdfac',(u,t)=>bag(u,.15+.34*t,.005),.011,25,6,'jersey','编篮织带');
  line('#f2be73',u=>bag(u,.02,.007),.0094,26);
  for(let d=0;d<2;d++)line(d?'#a73219':'#766730',u=>bag(u,.32+.146*2/PI*Math.asin(sin(4*tau*u+d*PI)),.015),.0058,57);
  for(let j=0;j<5;j++)line('#c48445',u=>bag(u,.52+.093*j,.005),.0049,28);
  for(let j=0;j<12;j++)line('#edb675',t=>bag((j+.5)/12,.514+t*.447,.005+.003*cos(5*PI*t+j*PI)),.0057,16);
  tassel(B,581,106,103,'#e65c16',.074);
}
function pawBasket(B){
  const {g,mat,line,bead,at,tilt,patch,tack}=B;
  const form=(u,t,h=0)=>[279+128*(u-.5)*(.72+.31*sin(PI*t)),61+t*119-8*cos(u*PI)**4,.041+.039*sin(PI*u)+h];
  patch('#dd9c60',(u,v)=>form(u,v),.041,19,17,'canvas','爪印圆袋');
  line('#ffe5a8',t=>form(t,.095,.012),.012,24);
  tack('#ffdc9f',t=>form(t,.935,.006),19);
  line('#392322',t=>[278+41*cos(t*tau),67+14*sin(t*tau),.068],.0102,27,true);
  frontCord(B,[[496,-15],[405,28],[317,78]],'#f1e0c7','#e2893c',24,.025);
  for(let j=0;j<4;j++)line('#e0985a',t=>[492-48*t,87+j*12+4*sin(t*PI),.006],.0036,19);
  const ink=mat('#2d1917','velvet','爪印');
  for(const [dx,dy,r] of [[0,9,.032],[-29,-13,.0115],[-9,-22,.013],[9,-24,.013],[28,-16,.012]]){
    ball(g,ink,at(279+dx,125+dy,.081),[r,r*.88,r*.31],[0,tilt(268,121),0]);
  }
  tassel(B,222,91,114,'#e67924',.056);
}
function tangerines(B){
  const {g,at,mat,tilt,bead,line}=B;
  for(const [x,y] of [[522,162],[486,95]]){
    const orange=mat('#e9660d','plush','柑橘绣块');
    ball(g,orange,at(x,y,.018),[.071,.064,.031],[0,tilt(x,y),.12]);
    for(const s of sides){
      line('#fc953e',t=>[x+s*12*sin(t*PI),y-22+44*t,.048],.0039,9);
      ball(g,mat('#3c833d','velvet','柑橘叶'),at(x+s*13,y-25,.028),[.031,.013,.01],[0,tilt(x,y),s*.56]);
    }
  }
}
function charm(B){
  const {mat,g,at,line,bead,tilt}=B;
  const ink=mat('#211e24','plush','黑绒小狗'),red=mat('#ae0b1d','velvet','小狗背衣');
  for(let i=0;i<4;i++){
    const x=472+4*i,y=102+11*i;
    line('#e6ba68',t=>[x+(5+3*(i%2))*cos(t*tau),y+10*sin(t*tau),.042+.007*sin(t*tau)],.0049,19,true);
  }
  const pose=(m,x,y,z,w,h,r,a=0)=>ball(g,m,at(x,y,z),[w,h,r],[0,tilt(x,y),a]);
  pose(red,526,160,.062,.089,.053,.056,.137);
  for(const x of [512,536])pose(mat('#f3bd34','brocade','小狗镶边'),x,160,.07,.015,.053,.056,.15);
  for(const x of [501,548])pose(ink,x,189,.055,.029,.048,.029,-.07);
  pose(ink,566,145,.048,.027,.039,.023,.657);
  pose(ink,477,159,.082,.066,.057,.046);
  for(const d of sides){
    pose(ink,477+d*28,147,.085,.021,.036,.026,d*.43);
    bead('#f8e2c7',477+d*12,155,.13,.006);
    bead('#171212',477+d*12,155,.136,.0032);
  }
  pose(mat('#efe1c9','velvet','小狗嘴'),477,168,.125,.024,.011,.01);
  bead('#301e1b',477,164,.133,.007);bead('#df7971',478,173,.134,.006);
}
function twinTowers(B){
  const {mat,patch,bead,line,tack}=B;
  const canvas=mat('#504822','canvas','双塔绣袋');
  const bag=(u,t,h=0)=>[497+152*(u-.5)*(1-.107*cos(PI*t)**6),64+148*t-8*(u-.5)-5*t*cos(u*PI)**4,.043+.022*sin(PI*u)+h];
  patch(canvas,(u,t)=>bag(u,t),.04,25,18);
  for(const s of [0,1]){
    line('#393719',t=>bag(s,t,.005),.008,17);
    line('#393719',t=>bag(t,s,.005),.008,17);
    tack('#857341',t=>bag(.056+.888*s,.053+.885*t,.004),19);
    tack('#857341',t=>bag(.056+.888*t,.053+.885*s,.004),19);
  }
  emblem(B,(u,t)=>bag(.194+.619*u,.143+.734*t,.006),'#524820','双塔绣片');
  for(const x of [441,548])bead('#efb245',x,86,.062,.012,.29);
}

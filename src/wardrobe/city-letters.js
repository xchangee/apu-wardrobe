import * as T from 'three';
import {TessellateModifier} from 'three/addons/modifiers/TessellateModifier.js';
import {ball,solid,put} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,facing,floss,sides,tau,mix,blend} from './city-seams.js';
import {clothBow,pocket,ivory,milk,gold,frog} from './city-needle.js';
import {leaf,applique} from './city-stories.js';
const {sin,cos,PI,pow,abs,sqrt,min,max}=Math;
const angle=a=>a>PI?a-tau:a;

function field(B){
  const {line,tack,ribbon,bead,patch}=B;
  const grey='#aca7a2';
  for(const s of sides)tack('#8a827c',t=>[393+21*s+3*sin(PI*t),13+t*227,.005],23,.0027);
  ribbon('#39352f',[[398,102],[423,63],[563,42]],15,.021,'#211f1e','shell');
  const label=(u,t,h=0)=>[352+56*(u-.5),40+47*t,.028+.004*sin(PI*t)+h];
  applique(B,'#433f3b',label,'#19181a',.014,9,6,'canvas');
  line('#282828',t=>[378,39+49*t,.037],.005,8);
  {
    const hexagon=(u,t,h=0)=>{
      const mid=(t-.5)*2;
      const w=86*(1-.861*max(0,abs(mid)-.47)*1.99);
      return [269+(u-.5)*w,89+102*t,.019+.008*sin(PI*u)*sin(PI*t)+h];
    };
    applique(B,'#eae948',hexagon,'#c0ba1e',.017);
    for(const s of sides)tack('#feffad',t=>hexagon(.5+s*.391,.073+.851*t,.004),9);
  }
}
function lotus(B){
  const {line,patch,ribbon,tack,mat,at,g,bead}=B;
  B.tack('#f5ead8',u=>[411+96*u**2,48+188*u,.008],21,.0029);
  for(const s of sides)for(let j=0;j<2;j++){
    const x=400+s*(98+13*j);
    line('#fff1d8',t=>[x+63*(t-.5),182+17*j-5*sin(t*PI*1.26),.014],.0056,13);
  }
  const col=['#d97f79','#f3a39b','#ffc0af','#ffc5af','#f59c9d','#f49094'];
  for(let i=0;i<6;i++){
    const a=.053+i*.652,X=505,Y=124;
    const fn=(u,t,h=0)=>{
      const blade=.087+.913*sin(PI*t)**.733;
      const d=38*(u-.5)*blade;
      return [X+62*t*cos(a)+d*sin(a),Y-63*t*sin(a)+d*cos(a),.031+.009*sin(PI*u)+i*.0018+h];
    };
    patch(col[i],(u,t)=>fn(u,t),.018,8,13,'satin','荷花绣瓣');
    line('#ffd4c5',t=>fn(.5,t,.003),.0026,13);
  }
  for(const s of sides)bead('#f8bf64',503+s*7,106,.053,.007);
  const pad=(u,t,h=0)=>{
    const x=533+(u-.5)*95;
    return [x,149+42*(t*2-1)*sqrt(max(.017,1-(2*u-1)**2)),.046+.009*sin(PI*u)*sin(PI*t)+h];
  };
  patch('#818541',(u,t)=>pad(u,t),.021,23,11,'velvet','荷叶');
  for(let i=0;i<12;i++)line('#bac170',t=>[533+45*t*cos(tau*i/12),149+39*t*sin(tau*i/12),.056-.011*t*t],.0029,8);
  bead('#e1da87',533,149,.067,.009);
}
function seagull(B){
  const {patch,ribbon,tack,bead,line}=B;
  const belly=(u,t,h=0)=>[400+(u-.5)*(49+361*t**.614),51+198*t,.023+.008*sin(u*PI)+h];
  patch('#fff0df',(u,t)=>belly(u,t),.023,34,20,'boucle','米色绒胸');
  for(const s of sides){
    const u=s>0?1:0;
    line('#a4c5f0',t=>belly(u,t,.007),.019,32);
    tack('#5a8cbb',t=>belly(u,t,.027),22);
    const wing=(u,t,h=0)=>[400+s*(12+156*u),7+t*(49+27*sin(u*PI)-36*u),.039+.008*sin(PI*t)+h];
    patch('#aca8af',(u,t)=>wing(s>0?u:1-u,t),.025,16,9,'flannel','鸥翼翻领');
    line('#c7c0c2',u=>wing(u,.975),.008,18);
    tack('#e2d7ca',u=>wing(u,.852,.004),14,.0027);
  }
  const beak=(u,t,h=0)=>[400+(u-.5)*(82-77*t),26+t*54,.052+.015*sin(PI*u)+h];
  applique(B,'#df2e1f',beak,'#ab1a18',.019,10,9,'velvet');
  tack('#fa8973',u=>beak(.085+.83*u,.265,.004),10);
}
function diamond(B){
  const {line,tack,rope}=B;
  for(const s of sides)for(let i=0;i<3;i++){
    const x=397+s*(59+54*i),y=167-8*i;
    const color=i%2?'#e5aed7':'#85dced';
    for(let k=0;k<4;k++){
      const vertex=(q)=>[x+21*sin(q*PI/2),y+37*cos(q*PI/2)];
      const [ax,ay]=vertex(k),[bx,by]=vertex(k+1);
      for(let j=0;j<7;j++){
        const X=mix(ax,bx,j/7),Y=mix(ay,by,j/7);
        for(const d of sides)line(color,t=>[X+(t-.5)*5.3,Y+(t-.5)*6.6*d,.013+.0027*d],.0032,4);
      }
    }
    for(const d of sides)line('#ffe4ef',t=>[x+(t-.5)*11,y+d*(t-.5)*14,.013],.004,4);
  }
}
function piano(B){
  const {g,mat,patch,line,tack,bead}=B;
  const black=mat('#242027','velvet','琴键黑键');
  for(let i=0;i<8;i++){
    const center=400+(i-3.5)*41;
    const key=(u,v,h=0)=>[center+40*(u-.5),129+99*v+4*cos(i*.78),.019+.006*sin(PI*u)+h];
    patch('#fff3e0',(u,t)=>key(u,t),.023,7,11,'velvet','琴键白键');
    line('#d2b9a8',t=>key(.963,t),.0033,17);
    tack('#ddc9b3',t=>key(.117+.781*t,.937,.005),5,.0023);
    if([0,1,3,4,5].includes(i)){
      const accidental=(u,t,h=0)=>[center+20+(u-.5)*(26-3*t),129+t*63+4*cos(i*.78),.047+.005*sin(PI*u)+h];
      patch(black,(u,t)=>accidental(u,t),.026,7,9);
    }
  }
  const music='#d69725';
  for(let i=0;i<3;i++)line('#c4995c',t=>[226+349*t,47+22*i-9*cos(t*PI*2.5),.012],.0046,38);
  for(const [x,y] of [[339,87],[471,107],[516,96]]){
    bead(music,x,y,.023,.019,.39);
    line(music,t=>[x+9,y+2-57*t,.019],.0057,9);
  }
  B.rope('#e7ad3d',.006,[[348,32],[366,45],[371,63]],.023);
  B.line(music,t=>[480+45*t,51-10*t,.021],.0085,12);
  for(const s of sides){
    const collar=(u,t,h=0)=>[400+s*(2+169*u),-1+t*(6+21*sin(PI*u)),.017+.011*sin(PI*t)+h];
    patch('#fbebdb',(u,t)=>collar(s>0?u:1-u,t),.023,23,6,'satin','米白领片');
  }
}
function goldSeam(B){
  const {patch,tack,bead}=B;
  const curve=(u,t,h=0)=>[204+392*u,mix(183-113*u+9*sin(2*u*PI),222,t),.018+.011*sin(PI*t)+h];
  applique(B,'#ea942f',curve,'#f7ba57',.022,38,12,'satin');
  tack('#ffdf89',t=>curve(t,.064,.004),42,.00231);
  for(const [x,y] of [[523,128],[492,168],[543,172]])bead('#ffc02a',x,y,.045,.021,.38);
}
function ropeCollar(B){
  const path=B.ribbon('#827877',[[221,227],[250,149],[306,85],[409,40],[573,0]],21,.017,'#635958','flannel');
  for(const s of sides){
    const shade=s>0?'#958b89':'#756b6a';
    B.line(shade,t=>path(.5+s*.172*cos(74*t),t,.006+s*.004*sin(74*t)),.0087,77);
    B.line(shade,t=>[225+t*90,7+t*74+s*3*sin(31*t),.017+.004*s*cos(t*PI*14)],.009,34);
  }
  frog(B,303,86,50,'#776e6d',.044);
}
function bag(B){
  const {ribbon,at,patch,tack,flower,line}=B;
  ribbon('#bc7233',[[218,8],[341,93],[434,149],[483,174]],21,.044,'#874b2e','twill');
  pocket(B,'#be7733',506,157,143,92,.063,'#ffce84');
  const flap=(u,t,h=0)=>[510+(u-.5)*132,144+65*t-14*(u-.5)-6*cos(u*PI)**4,.093+.014*sin(PI*u)+h];
  applique(B,'#d18a41',flap,'#af6a2d',.025,17,9,'flannel');
  tack('#f7c585',t=>flap(.042+t*.916,.94,.005),14);
  flower(511,169,68,'#a42718','#ffcc45',.116,8);
  B.bead('#ad5c1f',508,214,.1,.018,.24);
}
function tibet(B){
  B.ribbon('#221b16',[[290,0],[461,97]],51,.012,'#534030','twill');
  B.ribbon('#2e2928',[[503,0],[366,65],[307,98]],56,.025,'#dc982a','twill');
  B.rope('#f7b63b',.008,[[441,0],[333,46],[249,96]],.037);
  const colors=['bc2616','de9925','b61f23','f5ebda','185593','ebe4cf','c11315','ef9c12','a20c16','302638','fff4de','153765','c70c19','098eaa','cc0e12','f7a304','b72e13','fce6db','2e6ca2','fff4d6','c51317','e3931a'];
  const breaks=[219,228,236,245,255,275,284,297,311,323,327,412,418,443,459,474,501,518,526,542,552,566,578];
  for(const [i,c] of colors.entries()){
    const x0=breaks[i],x1=breaks[i+1];
    const strip=(u,t,h=0)=>[mix(x0,x1,u)+4*sin(PI*t),101+t*142+5*sin(u*2.1)*.03,.036+.007*sin(t*PI)+h];
    B.patch('#'+c,(u,t)=>strip(u,t),.021,i===10?9:3,11,'rib','彩织围腰');
  }
  for(const y of [119,168,217])for(let j=0;j<4;j++){
    const a=tau*j/4;
    const fn=(u,t,h=0)=>{
      const d=(u-.5)*(4+11*t);
      return [372+(t*19+1)*cos(a)-d*sin(a),y+(t*18+1)*sin(a)+d*cos(a),.055+.005*sin(u*PI)+h];
    };
    B.patch('#332925',(u,t)=>fn(u,t),.011,4,6,'satin','十字花');
  }
}
function celadon(B){
  B.ribbon('#a6c6bb',[[556,2],[403,59],[277,125],[228,217]],21,.014,'#8cad9d','plush');
  B.ribbon('#9dbeb4',[[239,0],[388,53]],15,.015,'#8cae9e','plush');
  for(const [x,w,y] of [[275,118,47],[402,156,88],[536,114,49]]){
    const arc=(u,z=0)=>[x+(u-.5)*w,217-y*sin(u*PI)**.761,.013+z];
    B.line('#9fbdb4',u=>arc(u),.0052,19);
    B.tack('#daeadd',u=>arc(u,.004),16,.0023);
  }
}
function denim(B){
  const {patch,line,tack,ribbon,mat,bead}=B;
  const skirt=(u,t,h=0)=>[369+194*u,98+11*u+40*t*(.473+u),.017+.008*sin(PI*t)+h];
  applique(B,'#275f92',skirt,'#1a5685',.017,20,6,'twill');
  for(const v of [.12,.86])tack('#e4ebef',u=>skirt(u,v,.004),23,.0028);
  const strap=(u,t,h=0)=>[257+55*(u-.5),t*163-13*t**6*cos(PI*u)**4,.032+.009*sin(PI*u)+h];
  applique(B,'#9dbcd6',strap,'#749abe',.028,7,22,'twill');
  for(const u of [.093,.907])tack('#faf9f3',t=>strap(u,t,.005),17,.0026);
  bead('#e7e2dc',258,130,.051,.029,.46);
  bead('#a48c78',258,130,.073,.018,.54);
  const l=mat('#e86e2e','russet','橙白格领巾');
  ribbon(l,[[197,5],[392,16],[587,4]],28,.028,null,'russet');
  clothBow(B,406,21,115,'#eb712c',.046,'russet',.515);
  line('#194675',t=>[393,178+76*t,.007],.0058);
  for(const s of sides)tack('#cfdeec',t=>[397+s*9,180+t*72,.007],9);
}
function uniform(B){
  const {g,mat,ribbon,tack,bead,at,line}=B;
  ribbon('#354649',[[399,16],[399,127],[399,251]],23,.018,'#223236','twill');
  for(const s of sides)tack('#829191',t=>[400+s*7,24+218*t,.021],24);
  const p=at(399,54,.033);
  const m=mat('#4c5f62','twill','制服扣');
  ball(g,m,p,[.038,.042,.017]);
  put(g,new T.TorusGeometry(.032,.005,7,26),m,[p[0],p[1],p[2]+.011]);
  for(const x of sides)for(const y of sides)ball(g,solid('#1e2c2e',.78),[p[0]+x*.011,p[1]+y*.011,p[2]+.016],[.005,.006,.003]);
  for(let j=0;j<4;j++)line('#b5bec1',t=>[503+10*j+11*t,85-7*j+13*t,.056],.0064,8);
}
function maple(B){
  const {g,at,mat,line,tack,rope}=B;
  // A single serrated cut is curved over the breast before the edge and
  // veins are stitched. Subdivide long diagonals before conforming them.
  const half=[[0,19],[17,54],[37,44],[29,101],[56,73],[58,87],[90,77],[79,109],[91,116],[49,151],[55,167],[5,162],[5,210],[0,210]];
  const source=half.concat(half.slice(1,-1).reverse().map(([x,y])=>[-x,y]));
  const outline=source.map(([x,y])=>new T.Vector2(x*.0022,-y*.0022));
  const shape=new T.Shape(outline);
  const cut=new T.ExtrudeGeometry(shape,{depth:.011,bevelEnabled:true,bevelThickness:.0027,bevelSize:.0025,bevelSegments:3,curveSegments:1,steps:1});
  const cloth=new TessellateModifier(.039,8).modify(cut);
  const {position:p,uv}=cloth.attributes;
  const height=(x,y)=>.014+.009*max(0,1-((y-115)/101)**2)*max(0,1-(x/94)**2);
  for(let k=0;k<p.count;k++){
    const x=p.getX(k)/.0022,y=-p.getY(k)/.0022,z=p.getZ(k);
    uv.setXY(k,p.getX(k)+.392,p.getY(k)+.417);
    p.setXYZ(k,...at(400+x,y,height(x,y)+z));
  }
  cloth.userData.grain=true;
  cloth.setIndex(Array.from({length:p.count},(_,i)=>i));
  cloth.computeVertexNormals();
  put(g,cloth,mat('#fff2d9','flannel','枫叶锁边绣'));
  for(let j=0;j<source.length;j++){
    const [x,y]=source[j],[X,Y]=source[(j+1)%source.length];
    line('#f8dfbf',t=>{
      const u=mix(x,X,t),v=mix(y,Y,t);
      return [400+u,v,height(u,v)+.011];
    },.0038,6);
  }
  const vein=(x,y,X,Y,r)=>line('#d3ad86',t=>{
    const a=mix(x,X,t),b=mix(y,Y,t);
    return [400+a,b,height(a,b)+.014];
  },r,12);
  vein(0,193,0,38,.0036);
  for(const s of sides){
    vein(0,157,77*s,91,.0033);
    vein(0,151,33*s,53,.0033);
    vein(3*s,155,43*s,158,.0024);
    vein(0,92,22*s,64,.0024);
    vein(39*s,122,54*s,85,.0023);
  }
}
function shoulders(B){
  const {g,mat,cut:{basis},line,tack,bead}=B;
  for(const s of sides){
    for(let j=0;j<3;j++){
      const cut=(u,t,h=0)=>{
        const x=.336+(.449+j*.041)*u;
        const v=.736+.052*j+.063*u**3-.037*sin(PI*u);
        const width=.091-.064*u**3;
        const z=.379-.181*u+.045*cos(PI*u-1.96)+.01*sin(PI*t)-.012*j;
        return [s*x,v+t*width+.053*u**4,z+h];
      };
      const flap=panel(g,mat('#d2985b','brocade','云纹翼肩'),22,7,(u,t)=>cut(s<0?1-u:u,t));
      sew(flap,.038,{steps:4});
      cord(g,floss('#ffe1a9'),u=>cut(u,.092,.004),.0124,27);
      cord(g,floss('#ffe1a9'),u=>cut(u,.94,.004),.008,27);
      stitch(g,floss('#faced2'),u=>cut(u,.316,.005),21,.00222);
    }
    const shape=(u,t,h=0)=>[400+s*(4+205*u),3+t*(67+21*sin(u*PI))+.1*u,.021+.009*sin(PI*u)+h];
    B.patch('#d29355',(u,t)=>shape(s<0?1-u:u,t),.023,28,10,'twill','云肩');
    line('#fee2a8',u=>shape(u,.98,.004),.011,28);
    // Continuous angular return, with the repeat measured along the
    // curved yoke and the final segment caught by the outer piping.
    line('#fcd7a2',t=>shape(t,.151,.003),.007,26);
    for(let k=0;k<3;k++){
      const coords=[[0,.811],[.148,.811],[.148,.326],[.877,.326],[.877,.715],[.482,.715],[.482,.53]];
      for(let j=1;j<coords.length;j++){
        const [u,v]=coords[j-1],[x,y]=coords[j];
        line('#ffe3b3',t=>shape(.17+.232*(k+mix(u,x,t)),mix(v,y,t),.009),.0067,7);
      }
    }
    B.fasten('#d1a26d',...shape(.44,.55),.006);
  }
  B.fasten('#d7952a',400,40,.068,.012);
  bead('#cd7517',400,40,.054,.063);
  const path=t=>{
    const a=t*PI*5.76,r=2+27*t;
    return [400+r*cos(a),40+1.06*r*sin(a),.105-.018*t*t];
  };
  for(const d of sides)line(d>0?'#de9323':'#ffb93a',t=>{
    const [x,y,z]=path(t),a=tau*t*42;
    return [x+d*1.511*cos(a),y+d*1.56*sin(a),z+d*.004*cos(a)];
  },.0086,260);
  line('#fbc453',t=>[400+32*cos(tau*t),40+34*sin(tau*t),.069],.0059,51,true);
}
function belt(B){
  const {ribbon,patch,line,tack}=B;
  const collar=(u,t,h=0)=>[400+(u-.5)*(210-88*t),.5+t*(16+12*sin(PI*u)),.024+h];
  patch('#be140e',(u,t)=>collar(u,t),.021,21,8,'velvet','红内领');
  line('#ffb35e',t=>collar(t,1,.002),.008,29);
  line('#b97734',t=>[400,26+193*t,.01],.0052,22);
  for(const s of sides)line('#ae6b26',t=>[400+s*82*t,61+68*t*t,.005],.0039,16);
  ribbon('#a4150d',[[182,134],[403,133],[618,132]],32,.02,'#cc3d22','twill');
  const square=(u,t,h=0)=>[397+81*(u-.5),107+t*54,.048+.006*sin(PI*t)+h];
  applique(B,'#e8ac56',square,'#f7c677',.025,11,8,'velvet');
  for(const v of [.1,.87])tack('#ae6b22',u=>square(u,v,.004),12);
  const {g,cut:{basis},mat}=B;
  const turn=(u,t,h=0)=>basis(tau*(u-.5),.063+.083*t,.026+.015*sin(t*PI)+h);
  facing(g,mat('#dea253','velvet','双层翻边'),turn,.026,.053,{cols:126,rows:5});
}
function butterfly(B){
  const {line,rope,tack}=B;
  for(const s of sides){
    const pt=(x,y,h=.014)=>[400+s*x,y,h];
    for(const path of [[[6,42],[65,2],[119,4],[171,18],[187,59],[166,84],[130,105]],[[129,105],[164,138],[188,179],[189,224],[122,227],[60,208],[31,180],[13,136],[8,83]]]){
      rope('#876893',.0092,path.map(([x,y])=>pt(x,y)));
    }
    for(const [tx,ty,x,y,c] of [[38,90,149,25,'#b4cfcc'],[48,83,111,42,'#f3d6b9'],[28,119,151,197,'#6e70a0'],[38,123,175,174,'#a3bfd0'],[69,109,167,142,'#bbd2ce']]){
      const curve=t=>pt(mix(tx,x,t)+sin(t*PI)*9,mix(ty,y,t)-8*sin(PI*t),.014);
      line(c,curve,.0054,15);
      tack('#d5dabf',curve,13,.0024);
    }
    line('#896892',u=>pt(9+7*sin(PI*u),14+226*u,.017),.0089);
    tack('#efd5df',u=>pt(17+7*sin(u*PI),42+171*u,.022),21,.0024);
  }
}
export function letters(B,tuck){
  const {n}=B.row;
  if(n===341)field(B);
  if(n===342)lotus(B);
  if(n===344)seagull(B);
  if(n===345)diamond(B);
  if(n===346)for(let i=0;i<7;i++){
    const x=251+49*i;
    B.line('#d99b27',t=>[x,135+t*22,.022],.0049,9);
    B.bead('#ecac32',x,162,.028,.022,.36);
  }
  if(n===347)piano(B);
  if(n===348)goldSeam(B);
  if(n===349)ropeCollar(B);
  if(n===351)bag(B);
  if(n===352)tibet(B);
  if(n===353)celadon(B);
  if(n===354)denim(B);
  if(n===355)uniform(B);
  if(n===356)maple(B);
  if(n===357)shoulders(B);
  if(n===358)belt(B);
  if(n===360)butterfly(B);
}

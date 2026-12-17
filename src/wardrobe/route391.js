import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
export function route391(A,tuck){
  const set=[fan,agate,whiteTower,suaeda,pond,fossil,gourd,corn,lute,skis,berries,catchNet,crane,lake,floes];
  set[A.n-391](A,tuck);
}
function fan(A){
  const {g,mat,cut:{basis,pos},bead,fasten,at,loop}=A;
  const trim=mat('#f0b59c','satin','贝壳褶绲边');
  for(let i=1;i<29;i++){
    const theta=(i+.05)*tau/29;
    const path=t=>basis(theta,.1+.869*t,.003);
    cord(g,trim,path,.004,19);
    stitch(g,floss('#f9dfc0'),t=>basis(theta+.014,.111+.814*t,.003),14,.00198);
  }
  for(const u of [0,1])cord(g,trim,t=>pos(u,t,.005),.0097,38);
  const knot=at(400,41,.052);
  for(const side of sides){
    const form=(u,t,h=0)=>[
      knot[0]+side*(.018+.086*t)+.061*(u-.5),knot[1]-.376*t-.009*u*side+.024*abs(2*u-1)*t**6,
      knot[2]-.013*t+.093*sin(PI*t*.78)+h+.005*sin(u*PI)];
    const satin=panel(g,mat('#e59d8f','satin','缎带垂脚'),6,23,(u,t)=>form(u,1-t));
    sew(satin,.016,{steps:3});
    for(const u of [.025,.975])cord(g,floss('#fae0b6'),t=>form(u,t,.003),.0022,28);
  }
  fasten('#cd8946',400,41,.066,.014);
  for(const s of sides)cord(g,trim,[pos(s<0?1:0,.75,.006),knot],.0137,6);
  ball(g,solid('#f8e1cc',.32,.071),knot,[.052,.053,.039]);
  for(let i=0;i<17;i++){
    const a=tau*i/17;
    ball(g,solid('#edb875',.42,.18),[knot[0]+.055*cos(a),knot[1]+.055*sin(a),knot[2]+.019],[.0089,.0089,.0089]);
  }
}
function agate(A){
  const {g,mat,cut:{scale},button,pocket,oval,line,rope,trim,fasten}=A;
  const x=402,y=85;
  for(const s of sides){
    button('#dca66c',400+s*scale*208*sp(sin(.417)),21,.048,.038,'#562e1e');
    pocket(A.dye,400+s*137,129,91,84,.024,'#f9dfb1',.26);
  }
  oval('#833c30',x,y,81,61,.019,'#e8ad69',.008,'satin',.017,'缠丝玛瑙');
  const colours=['#641e1c','#832725','#af3f23','#c66525','#ea9f38','#f5c070','#ffefc9','#f9dbac','#cc9657','#ae5c41','#933426','#7d201f','#5c191e'];
  for(let j=0;j<24;j++){
    const h=(j+.5)/12-1;
    const wave=t=>{
      const a=(t*2-1)*sqrt(1-h*h),b=h+(.103*cos(a*5.3+h*2.8)+.03*sin(a*13))*(1-h*h-a*a);
      return [x+79*a,y+58*b,.032+.008*(1-h*h-a*a)];
    };
    line(colours[floor(j*.538)],wave,.0059,36);
  }
  for(const s of sides)line(s===1?'#eabe7f':'#976033',t=>{
    const k=t*tau,r=cos(k*41)*s*2.75;
    return [x+(81+r)*cos(k),y+(61+r)*sin(k),.039+s*.006*sin(k*41)];
  },.0073,210,true);
  A.tack('#fff0ca',t=>[192+416*t,230,.005],40,.0035);
}
function whiteTower(A){
  const {strap,knot,trim,square,patch,line,bead,rope}=A;
  strap(trim,[[309,-29],[355,0],[407,8]],13,.023,'#ffe6be');
  strap(trim,[[532,-29],[428,4],[345,21],[304,92],[265,238]],14,.029,'#ffead1');
  for(const [x,y] of [[340,35],[303,99],[277,163]])knot(x,y,36,'#ffe2b8',.033);
  const x=488;
  square('#f9e1be',x,198,116,59,.02,'#d4a67e',4,'twill',0,.005,'白塔基座');
  for(let i=0;i<8;i++){
    const y=162-i*17.6,w=136-i*10;
    square('#f4d9ae',x,y-6,w*.793,19,.017,null,2,'linen');
    const cap=(u,t)=>[x+(u-.5)*w*(.63+.37*t),y-9+t*12-4*abs(2*u-1)**3,.023+.006*sin(PI*t)];
    patch('#ffedd3',cap,.016,19,6,'twill','白塔檐');
    line('#d1ad89',t=>cap(t,.979),.0035,22);
    A.tack('#faf3cd',t=>cap(t,.55),11,.002);
  }
  for(const y of [216,225,233])square('#ecd6ad',x,y,122+(y-216)*1.58,9,.029,'#be9666',2,'linen');
  square('#5e8290',x,204,18,25,.031,'#a77b4e',7);
  for(let i=0;i<3;i++)bead(i%2?'#e8d2a6':'#ffe9c6',x,22-i*9,.028,.019-.005*i);
  A.fasten(trim,x,16,.024);
}
function suaeda(A){
  const {g,mat,rope,line,button,padded,bead,cut:{pos},trim}=A;
  const bias=mat('#761522','velvet','对襟绒绲条');
  for(const u of [0,1])cord(g,bias,t=>pos(u,t,.007),.017,37);
  cord(g,bias,t=>pos(t,.998,.005),.022,119);
  for(const s of sides){
    rope('#d27b47',.0061,[[400+17*s,45],[400+58*s,41],[400+56*s,59],[400+16*s,56]],.033);
    for(let i=0;i<7;i++){
      const x=400+s*116+(i-3)*14,y=171+25*cos(i*2.7),angle=sin(2.18*i)*13;
      const c=['#e73912','#db4317','#76121d','#c51a11'][i%4];
      const branch=t=>[x+t*angle,y+.72*(213-y)-48*t,.014];
      line(c,branch,.0051,9);
      for(let j=0;j<6;j++){
        const [X,Y,Z]=branch(.205+.135*j);
        const d=j%2?1:-1;
        A.leaf(j%3?c:'#fd502c',X,Y,X+(j<5?10:6)*d,Y-16,8,.015);
      }
    }
  }
  button('#ebb26a',400,46,.051,.041,'#691c19');
}
function pond(A){
  const {cut:{pos,basis},g,mat,fasten,at}=A;
  const green=mat('#b4ce64','flannel','叶脉');
  for(let i=-6;i<6;i++){
    const a=i*tau/12;
    const path=t=>basis(a,.026+.962*t,.008);
    cord(g,green,path,.0084,35);
    stitch(g,floss('#f3eaa0'),t=>basis(a+.023,.04+.888*t,.004),16,.0022);
  }
  cord(g,green,t=>pos(t,0,.006),.013,149,true);
  for(let i=0;i<38;i++){
    const a=tau*(i*.618034%1)-PI,v=.068+.588*((i*.3744)%1),r=.0045+.0052*(.5+.5*cos(i*9));
    ball(g,solid('#effcde',.28,.055),basis(a,v,.007),[r,r*1.33,r]);
  }
  const p=at(400,34,.056);
  const drop=(u,v)=>{
    const r=.003+.068*sin(PI*v)**.629*(1.32-v*.84);
    return [p[0]+r*sin(tau*u),p[1]+(v-.41)*.162,p[2]+r*cos(tau*u)];
  };
  const stone=panel(g,mat('#ffeedc','satin','珍珠水滴'),34,17,drop,1,.26,true);
  sew(stone,.012,{steps:4,radial:true,cz:p[2]});
  fasten('#edd0a6',400,39,.054,.011);
}
function fossil(A){
  const {strap,front,button,patch,tack,leaf,line,rope,square,bead,pocket,corner}=A;
  const ink='#e8bf81',c='#e3b87e';
  for(const d of sides){
    const lapel=(u,t)=>[400+d*(4+137*u-18*t),-24+t*(20+50*sin(PI*u)),.023+.019*sin(t*PI)];
    patch(c,(u,t)=>lapel(d<0?1-u:u,t),.027,22,8,'canvas','卡其领');
    tack('#a16838',u=>lapel(u,.847),21,.00228);
    square('#d7ac6f',400+d*153,11,38,65,.024,'#b88e54',6,'canvas',d*.27);
    button('#905626',400+d*146,27,.024,.047,'#55311e');
  }
  front('#cb9657','#ecbe84',385,42,.02,15);
  for(const y of [79,170])button('#744321',385,y,.026,.044,'#382412');
  pocket('#d5a364',288,76,116,135,.024,'#ad7034',.106);
  for(const d of sides)strap('#e3b26f',[[288+4*d,97],[288+10*d,197]],13,.034,'#ac783d','canvas');
  const lid=(u,t)=>[288+114*(u-.5),73+48*t+11*t*sin(PI*u),.055+.004*sin(t*PI)];
  patch(c,lid,.021,16,7,'canvas','风琴袋翻盖');
  button('#b26a2c',288,108,.023,.07,'#edd3a0');
  const f=corner('#786560',512,111,145,149,.032,'#e1b472');
  for(const k of [.016,.98]){
    for(let i=0;i<27;i++){
      const a=(i+.4)/27;
      line('#988077',t=>f(a+.009*t,k+(k-.5)*.095*t,.002),.0028,4);
      line('#b09877',t=>f(k+(k-.5)*.067*t,a+.012*t,.002),.0024,4);
    }
  }
  rope(ink,.0047,[[456,81],[480,68],[496,79],[505,109],[531,121],[549,154]],.042);
  A.loop(ink,481,76,12,8,.047,.0032);
  for(let i=0;i<4;i++)line(ink,t=>[515+22*t+i*4*t,111+32*t-i*9*t,.045],.0025,9);
  for(const s of sides){
    const x=506+s*45,y=103-s*49;
    rope(ink,.0037,[[502,98],[504+s*29,94-s*29],[x+8,y]],.043);
    for(let j=0;j<6;j++){
      const X=505+s*(5+6*j),Y=101-s*(5+6*j);
      rope(ink,.00247,[[X,Y],[X-4*s,Y-11*s],[X+(j-2)*5,Y-19*s]],.044);
    }
  }
}
function gourd(A){
  const {knot,strap,sling,oval,loop,line,tack,bead,rope,leaf,fasten}=A;
  const orange='#e89513';
  knot(400,35,63,'#e9a437',.034);knot(400,133,60,'#e6a130',.03);
  strap(orange,[[292,-18],[346,34],[428,92],[480,133]],12,.056,'#ffd473','twill');
  sling(orange,[292,-18],[570,161],13,'#ffdb8e','canvas',.06);
  const x=516,y=170;
  for(const j of [0,1]){
    const shape=oval('#faad20',x+j*8,y-j*73,67-j*27,56-j*17,.075,'#d78215',.053-j*.017,'flannel',.092,'绒葫芦袋');
    tack('#d68622',t=>shape(t,.854,.004),33,.0026);
    for(const d of sides)fasten(orange,x+37*d,y-j*64,.09,.014);
  }
  rope('#bd6815',.008,[[482,118,.084],[519,124,.112],[559,116,.085]]);
  rope('#d18315',.0123,[[521,63,.095],[541,39,.082],[554,48,.073],[547,54,.075]]);
  A.padded('#e09322',524,108,.029,.023,.091,.017,'flannel');
}
function corn(A){
  const {g,mat,button,strap,rope,square,patch,line,tack,cut:{basis}}=A;
  const stalk='#989457',milk='#f2d9a6';
  for(let r=0;r<5;r++)for(let i=0;i<r+2;i++){
    const x=400+32*(i-(r+1)*.5),y=66+r*35;
    square((r+i)%3?'#eeab30':'#f3bd42',x,y,31,36,.017,null,12,'plush',.036*sin(i),.012,'绗棉玉米粒');
  }
  for(const d of sides){
    const line1=t=>8+97*t+12*t*t;
    const husk=(u,t,h=0)=>[400+d*(line1(t)+u*(187-104*t)),29+199*t-27*t*u**3,.05+.022*sin(t*PI)*sin(u*PI)+h];
    patch(stalk,(u,t)=>husk(d<0?1-u:u,t),.041,20,25,'cord','条绒苞叶');
    const turn=(u,t)=>[400+d*(line1(t)+(u-.64)*(16+19*sin(PI*t))),26+201*t,.068+.014*sin(u*PI)];
    patch('#efcb8a',(u,t)=>turn(d<0?1-u:u,t),.019,7,34,'cornplaid','黄格里襟');
    for(const u of [.083,.901])line('#ffebbc',t=>turn(u,t),.0042,28);
    button('#f7dfb2',400+d*53,61,.034,.084,'#b5956e');
    for(let i=0;i<3;i++)line('#e7dca1',t=>husk(.15+t*.54,.12+.196*i+.154*t*t,.003),.0043,21);
    for(const x of [.32,.84]){const [X,Y,Z]=husk(x,.72);A.fasten(stalk,X,Y,Z-.013,.006)}
  }
}
function lute(A){
  const {leaf,rope,strap,tack,line,patch,bead,flower,g,mat,cut:{basis}}=A;
  const lilac='#ae7d95',pale='#e9bac8';
  const fold=(u,t,h=0)=>basis((u-.5)*tau,.271+.058*t,.013+.009*sin(PI*t)+h);
  facing(g,mat('#bb8da4','satin','短襦缝边'),fold,.021,.05,{cols:146,rows:5});
  cord(g,floss(pale),u=>fold(u,.24,.004),.006,144,true);
  strap(lilac,[[294,-29],[405,34]],34,.013,pale,'satin');
  strap(lilac,[[523,-23],[399,43],[304,99],[253,155]],38,.031,pale,'satin');
  for(const [x,y] of [[317,39],[351,49],[366,121],[349,142],[335,154],[387,111]])flower(x,y,17,pale,'#e4a544',.025,5);
  A.bow(263,129,73,'#a07693',.054,'satin',.68);
  const h='#ae5425',rim='#733415';
  const point=(u,t,z=0)=>{
    const x=474+u*.937+t*.347,y=118+u*.345-t*.938;
    return [x,y,.454-(x-474)*.00045+z-A.at(x,y)[2]];
  };
  const face=(u,t,d=0)=>{
    const k=sin((.012+.971*t)*PI)**.5;
    return point((u-.5)*131*k*(1.35-.879*t),t*151-65,.077+.015*k*sin(PI*u)+d);
  };
  patch('#d88a4a',(u,t)=>face(u,1-t),.044,22,29,'flannel','梨形琵琶身');
  for(const u of [.013,.987]){
    line(rim,t=>face(u,t,.002),.009,24);
    tack('#fce1ae',t=>face(.052+.896*u,t,.006),18,.0021);
  }
  line(rim,u=>face(u,.002,.001),.009,9);
  const neck=(u,t)=>point((u-.5)*17,52+86*t,.084);
  patch(h,(u,t)=>neck(u,1-t),.025,6,14,'twill','琴颈');
  rope('#753215',.012,[point(-22,-36,.095),point(22,-36,.095)]);
  for(const v of [105,127])rope(rim,.009,[point(-25,v,.08),point(28,v,.081)]);
  for(let i=0;i<4;i++)line('#f8df9f',t=>point((i-1.5)*(7-3*t),-34+165*t,.101+.003*sin(PI*t)),.00245,32);
  for(const t of [-20,51,125]){
    const [x,y]=point(0,t);A.fasten(rim,x,y,point(0,t,.067)[2],.009);
  }
}
function skis(A){
  const {g,mat,patch,strap,cut:{basis},line,tack,bead}=A;
  for(const s of sides){
    const top=s===1?.064:.04;
    const shape=(u,t,d=0)=>{
      const w=18*sp(1-(2*t-1)**12,.48)+1;
      const x=400+s*(95-190*t)+w*(u-.5)*1.551,y=63+154*t+s*w*(u-.5)*1.54;
      return [x,y,.516+top-.023*(1-2*t)**2+.014*t**5+.032*(1-t)**7+.005*sin(t*PI)+d-A.at(x,y)[2]];
    };
    patch('#fff7ec',shape,.027,9,39,'flannel','滑雪板');
    for(const u of [.044,.956]){
      line('#c4d8ff',t=>shape(u,t,.002),.003,34);
      tack('#c7c4be',t=>shape(u,t,.004),23,.0019);
    }
    for(const t of [.088,.115,.848,.887])line(t<.5?'#1253a9':'#e4781c',u=>shape(u,t,.004),.0055,9);
    for(const t of [.145,.48,.81]){const [x,y,z]=shape(.5,t);A.fasten('#e3d3b4',x,y,z-.012,.011)}
  }
  A.square('#133d94',400,62,23,41,.073,'#1e55b1',4,'shell');
  for(let j=0;j<16;j++)A.line('#164cb7',t=>[395+10*t,87+9*j,.028],.0034,4);
}

function berries(A){
  const {front,leaf,rope,padded,knot,bead,collar,button,flower,line,mat}=A;
  const beige='#e7c79e';
  front('#70683c','#796b41',400,12,.011);
  collar(beige,'#a57b49',188,49,.035,false,'linen',18);
  for(const s of sides){
    rope('#f0dbb6',.0092,[[401,33,.069],[400+s*43,14,.079],[400+s*67,19,.07],[400+s*53,43,.075],[400,31,.071]]);
    rope('#f3dcb0',.0088,[[401,33,.058],[400+s*71,57,.074],[400+s*102,119,.063]]);
    bead('#f5d09e',400+s*99,115,.068,.017);
    bead(beige,400+s*105,124,.068,.013);
  }
  bead('#f9e3b3',400,33,.086,.019);
  line('#594922',t=>[400,73+t*108,.024],.005,18);
  for(let i=0;i<7;i++){
    const a=i*tau/7+.22;
    leaf(i%2?'#758026':'#5e6518',400,153,400+67*cos(a),155+45*sin(a),23,.035,'#acac58',3,'flannel',.74);
  }
  for(let i=0;i<17;i++){
    const a=i*2.4,r=sqrt(i)*8,x=401+r*cos(a),y=88+.78*r*sin(a);
    A.fasten('#842021',x,y,.034,.0039);
    padded(i%2?'#ac161c':'#c72a20',x,y,.017,.017,.04-.003*cos(i),.016,'velvet',0,'参果结粒');
  }
  A.tack('#ffe0a3',t=>[208+t*384,232,.006],39,.0032);
}
// Both fish have a sewn belly, separately applied eyes and fins, and
// overlapping scale stitches. One is carried in a net, one sewn to a jumper.
function fish(g,A,pearl=false){
  const {mat}=A;
  const ink=pearl?'#777882':'#564d46',silver=pearl?'#dad9d2':'#b19d80';
  const skin=mat(silver,'satin','银鳞鱼身'),dorsal=mat(ink,'velvet','鱼背');
  const radius=t=>.012+.073*sin(PI*t)**.779*(1.33-.84*t);
  const centre=t=>.032*sin(PI*t)-.03*t;
  const form=(u,t,h=0)=>{
    const a=tau*u,r=radius(t)+h;
    return [-.174+.326*t,centre(t)+r*cos(a),r*.78*sin(a)];
  };
  const body=panel(g,skin,32,38,(u,t)=>form(u,t),.45,.326,true);
  sew(body,.009,{steps:3});
  const p=body.geometry.attributes;
  const yarn=floss(ink);
  for(let k=0;k<8;k++){
    for(let j=0;j<3;j++){
      const t=.362+.063*k+.025*(j%2),u=.12+.092*j;
      cord(g,floss(pearl?'#ababac':'#715e4f'),a=>form(u+.093*a,t+.019*sin(PI*a),.0012),.00185,8);
    }
  }
  for(const s of sides){
    const y=s*.054;
    const pt=(u,t,h=0)=>[.13+.116*u,.015-.045*u+(t-.5)*(.034+.065*u)+s*.04*u-.04,.004*sin(t*PI)+h];
    const fin=panel(g,mat(silver,'satin','鱼尾片'),10,8,(u,t)=>pt(u,t));
    sew(fin,.013,{steps:3});
    for(const t of [.06,.32,.61,.9])cord(g,yarn,u=>pt(u,t,.005),.0022,13);
  }
  const lip=mat(ink,'satin','鱼唇');
  ball(g,lip,[-.165,0,0],[.016,.009,.025],[0,-.35,0]);
  ball(g,skin,[-.144,0,0],[.033,.051,.038]);
  const eye=[-.124,.044,.044];
  ball(g,solid('#fff3cf',.64,.1),eye,[.017,.017,.01]);
  ball(g,solid('#271f1a',.46,.05),[-.125,.045,.052],[.0115,.0115,.006]);
  ball(g,solid('#f5e5cd',.52,.08),[-.13,.049,.058],[.0032,.003,.003]);
  for(const h of [.319,.342])cord(g,yarn,u=>form(.129+.258*u,h+.037*sin(u*PI),.002),.0026,17);
  ball(g,dorsal,[.016,.084,0],[.069,.028,.011],[0,0,-.25]);
  ball(g,skin,[-.018,-.028,.048],[.041,.016,.009],[0,0,-.56]);
}
function catchNet(A,tuck){
  const {g,mat,cut:{pos},front,strap,sling,bead,rope,button,at,square}=A;
  if(!tuck){
    const collar=(u,t,h=0)=>pos(u,.742+t*.251,.017+.027*sin(t*PI)+h+.004*cos(42*tau*u));
    facing(g,mat('#fbe4c6','boucle','翻绒大领'),collar,.051,.159,{cols:143,rows:9});
    cord(g,mat('#f1dabb','boucle','绒边'),u=>collar(u,.09,.005),.017,136,true);
  }
  front('#912c13','#bd431c',392,17);
  for(const y of [69,160]){
    A.knot(393,y,52,'#ffdeae',.024);
    A.padded('#a4592b',392,y,.016,.049,.045,.013,'velvet',.073,'木梭扣');
  }
  A.corner('#af3916',263,167,88,70,.016,'#da7f47');
  strap('#bf8957',[[342,-24,.029],[384,13,.078],[446,84,.063],[500,148,.108]],14,.064,'#e8c697');
  sling('#bd8551',[342,-24],[578,147],14,'#edc394','twill',.082);
  const frame=new T.Group();g.add(frame);
  frame.position.set(...at(562,168,.152));frame.rotation.y=.33;
  const child=new T.Group();frame.add(child);
  child.position.set(.017,.049,0);child.rotation.z=-.266;fish(child,A);
  const mesh=mat('#deb57e','linen','渔网绳');
  const net=(u,t,d=0)=>{
    const a=tau*u,r=.045+.113*sin(t*PI*.589)**.647+d;
    return [r*cos(a),-.136+t*.173+.017*sin(3*a),r*.817*sin(a)];
  };
  for(let j=0;j<11;j++)for(const s of sides)cord(frame,mesh,t=>net(j/11+s*.176*t,t,.003),.0053,22);
  for(const t of [.044,1])cord(frame,mesh,u=>net(u,t),t===1?.0093:.006,39,true);
  ball(frame,mesh,[0,-.128,0],[.059,.022,.048]);
  const foot=frame.position;
  cord(g,mesh,[at(582,147,.079),[foot.x+.136,foot.y+.038,foot.z-.045],at(560,169,.049)],.011,10);
  for(const [side,x] of [[-1,493],[1,590]])cord(g,mesh,[at(x,143,.008),at(x,146,.057),
      [foot.x+.145*side,foot.y+.025,foot.z-.044*side]],.0092,11);
}
function crane(A){
  const {cut:{basis,pos},g,mat,bead,fasten,rope,at}=A;
  const cream='#ffead0';
  for(const s of sides){
    for(let j=0;j<3;j++){
      const count=7-j;
      for(let k=0;k<count;k++){
        const a=s*(.801+.183*k+.019*j),colour=j===0?'#33292b':j===1?'#eed5b7':cream;
        const vane=(u,t,h=0)=>{
          const q=.013+.135*sin(PI*t)**.705;
          const v=.798-t*(.71-.197*j-.063*cos(k));
          return basis(a+q*(2*u-1)-s*.456*(1-t),v,.011+j*.022+.034*sin(t*PI)*sin(u*PI)+h);
        };
        facing(g,mat(colour,'flannel','鹤羽'),(u,t,h)=>vane(u,1-t,h),.021,.26,{cols:7,rows:16,loop:false});
        cord(g,floss(j?cream:'#574447'),t=>vane(.5,t*.956,.003),.00277,14);
      }
    }
    const start=at(400+s*22,29,.086);
    const end=[start[0]+s*.03,start[1]-.235,start[2]+.065];
    const cord1=mat(cream,'twill','垂绳');
    for(const d of sides)cord(g,cord1,t=>[mix(start[0],end[0],t)+.004*d*sin(t*11*PI),mix(start[1],end[1],t),mix(start[2],end[2],t)+.016*sin(t*PI)+.004*d*cos(t*11*PI)],.0057,42);
    ball(g,mat('#f1d1af','boucle','小绒球'),end,[.055,.055,.055]);
    rope('#f2d0a7',.0095,[[400+s*18,35,.08],[400+s*56,21,.071],[400+s*58,41,.082],[400+s*19,42,.087]]);
  }
  A.tuft(cream,400,25,.055,.095);
  const cape=(u,t,h=0)=>{
    const curve=.731-.116*abs(sin(PI*u*2))**2;
    return pos(u,curve+t*(.997-curve),.072+.006*sin(t*PI)+h);
  };
  facing(g,mat('#fee9ca','flannel','羽领'),cape,.04,.165,{loop:false,cols:126,rows:10});
  cord(g,floss('#efd4b3'),u=>cape(u,0,.002),.009,144);
  for(let i=0;i<5;i++){
    const u=.12+i*.185;
    cord(g,mat('#efcfaa','flannel','鹤羽领缝'),[pos(u,.908),cape(u,.844)],.009,6);
  }
}
function lake(A){
  const {g,at,mat,cut:{pos},rope,padded}=A;
  const m=new T.Group();g.add(m);
  m.position.set(...at(435,96,.064));
  m.rotation.z=-.486;m.rotation.y=.113;m.scale.setScalar(1.19);fish(m,A,true);
  for(const x of [388,432,467])A.fasten('#959493',x,97+(x-435)*.43,.071,.012);
  const cream=mat('#fbead3','boucle','湖浪');
  const wave=(u,t,h=0)=>pos(u,.001+t*(.095+.045*cos(u*tau*10)),.017+.017*sin(PI*t)+h);
  facing(g,cream,wave,.041,.092,{cols:175,rows:6});
  cord(g,cream,u=>wave(u,1),.0136,202,true);
  for(let i=0;i<3;i++){
    const x=260+i*124;
    rope(cream,.026,[[x-58,242,.021],[x-44,228,.027],[x-20,197,.027],[x+14,174,.031],[x+41,177,.03],[x+37,192,.028],[x+24,186,.022]],.027);
    A.fasten(ivory,x,186,.035,.015);
    A.tuft('#f7ebd2',x+35,181,.027,.041);
  }
  for(const [x,y] of [[299,90],[321,105],[354,147],[559,87],[572,74]])A.tuft('#ebf5ef',x,y,.014,.018);
}
function floes(A,tuck){
  const {cut:{basis},g,mat,front,button,rope}=A;
  front('#40516a','#a4a097',396,23,.017);
  for(const y of [111,186])button('#c9956a',415,y,.05,.039,'#25354a');
  if(tuck)return;
  const wrap=(u,t,h=0)=>{
    const a=tau*(u-.5);
    const start=.557+.177*sin(a)**2-.042*cos(a);
    return basis(a,mix(start,.993,t),.048+.056*sin(t*PI)+h);
  };
  const knit=mat('#448caa','plush','湖蓝围脖');
  facing(g,knit,wrap,.064,.281,{cols:121,rows:12});
  for(const v of [.083,.93])stitch(g,floss('#6da5bb'),t=>wrap(t,v,.005),106,.0025);
  for(let i=0;i<13;i++){
    const u=(i+.75)/13,v=.475+.121*cos(i*17),w=.023+.008*cos(4*i);
    const ice=(a,t,h=0)=>wrap(u+(a-.5)*w*(1.55-.79*abs(2*t-1)**2),v+(t-.5)*(.176+.246*sin(a*PI))+.046*cos(a*9+i),.016+h+.006*sin(PI*t));
    facing(g,mat('#faf1d9','flannel','碎冰绣片'),ice,.019,.108,{cols:9,rows:8,loop:false});
    for(const t of [.16,.849])stitch(g,floss('#bbcabf'),a=>ice(a,t,.002),7,.0024);
  }
}

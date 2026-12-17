import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
export function route376(A,tuck){
  const pages=[goose,dates,coil,fruit,disk,acorn,camel,river,sunflower,crater,pear,amber,maple,strawberry,sandbar];
  pages[A.n-376](A,tuck);
}
function goose(A){
  const {g,cut:{basis},collar,button,oval,bead,leaf,rope,line}=A;
  for(const s of sides)for(let i=0;i<15;i++){
    const path=t=>{
      let a=tau*(i+.245)/15+s*.97*(t-.5);
      if(a>PI)a-=tau;
      const roof=abs(sin(a))**6;
      return basis(a,.042+t*(.782-.398*roof),.0036);
    };
    stitch(g,floss('#6a6264'),path,25,.00165);
  }
  collar('#c89362','#f1cd96',195,69,.036,false,'flannel',22);
  button('#9e5b24',400,19,.046,.056,'#503015');
  const white='#e5d7be',grey='#95816e';
  // The far wing is sewn behind the body, the near wing crosses its tail.
  leaf('#89776a',400,128,523,93,45,.024,'#6d5e51',9,'flannel',.45);
  for(let i=0;i<5;i++)leaf(i%2?'#938173':'#a49281',413,131,518-i*2,84+i*13,17,.033,'#dac6ac',i,'flannel',.49);
  leaf('#7a685b',425,140,497,166,31,.029,'#564a45');
  leaf('#b2a18b',339,108,467,151,47,.041,'#e5d3ba',-8,'flannel',.58);
  oval(white,314,96,20,15,.035,'#c5ab8a',.007);
  A.strap('#d3beab',[[317,100],[361,124],[389,129]],19,.027,'#ceb39b','flannel');
  leaf('#dd6521',301,97,279,101,10,.044);
  bead('#331d1b',311,92,.044,.006);
  leaf('#d7c6b2',388,121,462,33,45,.051,'#b99165',6,'flannel',.47);
  for(let i=0;i<5;i++)leaf(i%2?'#bdab98':'#dfcdb5',402,115,456+i*2,39+i*13,13,.055,'#967e6c',-6,'flannel',.53);
  A.tack('#e7b977',t=>[210+380*t,231+2*sin(t*tau),.005],33,.003);
}
function dates(A){
  const {g,cut:{basis},strap,loop,padded,line,fasten,bead}=A;
  for(let i=-11;i<=11;i++){
    const a=i*tau/23;
    if(abs(abs(a)-1.6)<.648)continue;
    stitch(g,floss('#d1b395'),t=>basis(a,.047+t*.928,.0055),14,.0022);
  }
  strap('#f6e1c4',[[473,-28],[371,19],[308,83],[293,193],[292,242]],17,.021,'#e0b993','boucle');
  for(const [x,y] of [[326,67],[302,147]]){
    line('#dfb054',u=>[x-61+122*u,y+3*sin(tau*u),.04],.0068,15);
    for(const d of sides){
      const X=x+d*28;
      fasten('#b93c1b',X,y,.052,.014);
      padded('#a62414',X,y,.052,.055,.053,.039,'plush',.11*d,'临县红枣');
      loop('#db9339',x+d*63,y,8,7,.028,.0049);
      fasten('#a16829',x+d*63,y,.032,.006);
      for(const k of sides){
        line('#801914',t=>[X+(t-.5)*33,y+7*k*sin(PI*t),.088-.014*cos(t*PI)**2],.0021,14);
      }
    }
    bead('#d59d3e',x,y,.057,.014);
  }
}
function coil(A){
  const {g,mat,collar,corner,patch,tack,bead,strap,sling,front,at,tilt}=A;
  front('#1b6278','#5193a0',400,35);
  const grey='#9a999c',pearl='#e1ded8';
  for(const d of sides){
    const x=400+d*141;
    corner('#15657b',x,149,97,91,.019,'#cd9960');
    const flap=(u,t)=>[x+99*(u-.5),97+t*(28+14*sin(PI*u)),.037+.004*sin(PI*t)];
    patch('#207e90',flap,.019,19,8,'twill','工装翻盖');
    tack('#dda76a',t=>flap(t,.86),13,.0028);
    bead('#d9b981',x,121,.043,.018,.39);
  }
  for(const y of [29,77,130,186,226])bead('#bcaa86',400,y,.031,.013,.47);
  for(const d of sides){
    const lapel=(u,t)=>[400+d*(6+150*u+67*(.5-u)*t),-19+t*(44+36*sin(PI*u)-32*u),.025+.019*sin(PI*u)];
    patch('#b5a696',(u,t)=>lapel(d<0?1-u:u,t),.025,22,10,'canvas','工装尖领');
    tack('#f2dabb',t=>lapel(t,.875),21,.0025);
  }
  strap(grey,[[552,-17],[485,42],[405,126],[356,156]],28,.042,'#d3d0c9','flannel');
  sling(grey,[552,-17],[276,168],28,pearl,'flannel',.055);
  A.square('#929296',550,-13,35,32,.045,'#bebbbb',3,'canvas',-.488,.004,'挎包肩缝');
  // An actual spiral of four coils of felt, wound round a hollow core.
  const frame=new T.Group();
  frame.position.set(...at(337,154,.103));frame.rotation.y=-.42;frame.rotation.x=-.136;g.add(frame);
  const fabric=mat('#b4b6b9','flannel','卷筒毡片');
  const form=(u,t,d=0)=>{
    const a=tau*(4.13*u+.46),r=.058+.119*u+d;
    return [r*cos(a),r*sin(a),.155*(1-t)];
  };
  const felt=panel(frame,fabric,214,7,(u,t)=>form(u,1-t));
  sew(felt,.027,{steps:4});
  cord(frame,floss('#e1dcd3'),t=>form(t,0,.001),.0062,283);
  const binding=mat('#70757b','canvas','钢卷束带');
  for(const a of [PI/2,PI,PI*1.5]){
    const f=t=>[(.054+.122*t)*cos(a),(.054+.122*t)*sin(a),.16];
    cord(frame,binding,f,.009,8);
    const r=a===PI?.18:.17;
    cord(frame,binding,[[r*cos(a),r*sin(a),.161],[r*cos(a),r*sin(a),.012],[.086*cos(a),.086*sin(a),-.074]],.01,9);
  }
  for(const d of sides)A.fasten('#969891',337+d*47,146,.112,.017);
}
function fruit(A){
  const {strap,front,patch,button,rope,padded,leaf,fasten}=A;
  for(const s of sides){
    const x=400+s*208*A.cut.scale*sp(sin(.417));

    strap('#a571b2',[[x,32],[400+144*s,60],[400+187*s,81]],12,.017,'#e3bbe5','flannel');
    button('#b684cb',x,23,.046,.046,'#74488b');
  }
  A.line('#ad7dbb',t=>[284+232*t,8,.013],.0096,32);
  rope('#79622b',.0065,[[398,54],[399,88],[413,101]],.016);
  for(const d of sides)for(let j=0;j<3;j++){
    leaf('#878937',400,68,400+d*(33+15*j),93-4*j,28,.024,'#cbba61',d*9,'velvet');
  }
  for(let row=0;row<4;row++)for(let i=0;i<4-row;i++){
    const x=400+(i-(3-row)*.5)*(32-row*2),y=101+row*33,r=.044-.0032*row;
    const c=['#773477','#9345a7','#c679c5','#6d347e'][(row+i%2)%4];
    fasten(c,x,y,.04,.009);
    padded(c,x,y,r,r,.039+.007*cos(4*i+row),r*.68,'plush',0,'葡萄绒片');
  }
}
function disk(A){
  const {strap,knot,dye,rope,oval,bead,leaf,line,square,mat}=A;
  strap('#ac4927',[[443,-27],[356,10],[296,64],[232,145],[208,246]],16,.014,'#e58147','plush');
  knot(326,27,25,'#e69840',.037);knot(279,68,22,'#ffb967',.031);
  A.waist(170,24,'#efb878','#ffd9a1','satin');
  square('#e3a252',409,170,40,34,.029,'#ffe096',4,'canvas');
  square('#ffc978',409,170,16,27,.036,null,3,'flannel');
  const jade='#74834d',pale='#b8b469';
  const body=t=>[417+53*cos(t*4.46-1.93),79+50*sin(t*4.46-1.93),.041+.01*sin(t*PI)];
  line(mat(jade,'plush','玉龙绒绳'),body,.039,45);
  line('#849754',t=>{const [x,y,h]=body(t);return [x,y,h+.038]},.0049,37);
  A.fasten(jade,464,96,.043,.011);A.fasten(jade,416,128,.04,.011);
  oval(jade,407,37,41,23,.079,pale,.006,'plush',-.12,'玉龙首');
  leaf('#90914b',406,24,449,6,21,.08,pale,3);
  bead('#ecd981',402,30,.088,.01);bead('#43311a',402,30,.097,.005);
  A.bead('#b5b57a',379,35,.085,.006);
  A.leaf('#83905b',379,50,407,54,13,.085,pale,3.5,'velvet',.5);
  rope('#514329',.005,[[369,44],[388,43],[394,46]],.085);
}

import {waistcoat} from './city-waistcoat.js';
function acorn(A){
  const {g,mat,button,strap,sling,oval,padded,leaf,rope,square,bead,patch,fasten,line,tack}=A;
  waistcoat(A,'#60321d','#64371e','cord',.043,.501,6);
  const leather='#864027';
  strap(leather,[[275,-21],[341,43],[415,99],[496,151]],18,.058,'#bc8461','canvas');
  sling(leather,[275,-21],[568,175],18,'#e8bb87','canvas',.048);
  for(const y of [83,156])button('#a95f2f',366,y,.034,.064,'#542719');
  const p=A.corner('#61311b',272,157,88,75,.047,'#daa76a');
  const lid=(u,t)=>[272+87*(u-.5),117+(31+6*sin(u*PI))*t,.062+.006*sin(t*PI)];
  patch('#61311b',lid,.019,14,6,'cord','翻袋口');
  tack('#efc588',t=>lid(t,.826),11,.0023);
  const x=524;
  oval('#ba8045',x,172,72,76,.094,'#6b341c',.033,'flannel',-.08,'橡实袋');
  for(const d of sides)fasten(leather,x+39*d,160,.082,.012);
  const cap=(u,v,h=0)=>[x+(u-.5)*(146+5*v),122-29*sin(PI*u)+49*v-26*v*cos(PI*u)**2-11*u,.135+.016*sin(PI*u)+h];
  patch('#78381e',(u,t)=>cap(u,t),.042,28,9,'flannel','橡实格纹盖');
  for(let j=0;j<7;j++)line(j%2?'#e6c294':'#aa7048',t=>cap((j+.5)/7,t,.003),j%2?.007:.0042,11);
  for(const v of [.227,.673])line('#deb282',t=>cap(t,v,.004),.006,28);
  line('#482010',t=>cap(t,.999,.001),.0088,28);
  rope('#603919',.013,[[516,91,.143],[512,70,.139],[510,55,.1]]);
  leaf('#865328',522,166,527,176,8,.121);
}
function camel(A){
  const {cut:{basis,pos},g,mat,collar,button,leaf,patch,oval,square,rope,bead,line,tack}=A;
  const body='#743315',hump='#e6b678',base='#c88b56';
  const yoke=(u,t,h=0)=>{
    const a=(u-.5)*tau;
    return basis(a,.605+.383*t+.244*(1-t)*max(0,cos(a))**17,.035+.017*(1-t)+.014*sin(t*PI)+h);
  };
  facing(g,mat(base,'flannel','翻折肩片'),yoke,.03,.257,{cols:124,rows:9});
  cord(g,mat('#8b4a26','flannel','肩片滚边'),u=>yoke(u,0,.002),.0107,119,true);
  button('#7c391d',400,14,.052,.047,'#db8c39');
  for(const d of sides){
    oval(hump,427+27*d,104,24,25,.022,'#f3cea5',.008,'plush',0,'驼峰');
    for(const p of [-1,1])square(body,425+d*36+p*9,174,11,44,.022,null,5,'velvet');
    for(let j=0;j<3;j++)A.rope('#ecb67b',.0044,[[400+d*(110+22*j),111],[400+d*(122+22*j),90],[400+d*(136+22*j),112]],.014);
  }
  oval(body,421,138,70,26,.03,'#aa6d4a',.009,'velvet',0,'驼身');
  A.strap(body,[[369,136],[352,113],[345,91]],24,.028,'#a46032','velvet');
  oval(body,334,86,28,15,.041,null,.008);
  bead('#fad0a1',335,83,.051,.0049);
  rope(body,.006,[[475,127],[494,130],[504,151]],.023);
  for(const v of [.055,.114])cord(g,floss(v<.1?'#8e4922':'#f2c286'),u=>pos(u,v,.011),v<.1?.012:.0085,144,true);
  const thread=mat('#d29a62','flannel','绒穗');
  for(let i=0;i<78;i++){
    const a=(i+.5)/78;
    for(let j=-1;j<=1;j++){
      const p=t=>{
        const [x,y,z]=pos(a+j*(.0022+.001*t),.012,.006+.016*t);
        return [x+.009*sin(t*3+i),y-(.09-.032*sin(a*tau)**2+.009*cos(i*11+j))*t,z+.007*t*sin(i)];
      };
      cord(g,thread,p,.008,6);
    }
  }
}
function river(A){
  const {strap,knot,rope,bead,flower,leaf,trim}=A;
  strap('#dae3a5',[[301,-28],[366,8],[399,40]],14,.015,'#f1e2af','satin');
  strap('#dbe59d',[[534,-28],[413,25],[343,43],[282,88],[212,157],[216,241]],16,.018,'#f3e3a8','satin');
  knot(371,33,32,'#fff1cc',.037);knot(303,67,25,'#fbe6bc',.036);
  const stream=strap('#73bed1',[[518,-18],[492,35],[523,68],[447,89],[378,113],[449,145],[439,173],[348,168],[267,153],[215,189]],t=>8+26*t,.017,'#ebefd6','satin');
  for(const v of [.27,.64])A.line(v>.4?'#bcdfda':'#438aa1',t=>stream(v,t,.0042),.0027,76);
  for(const s of sides){
    const x=400+s*136;
    rope('#eae7c5',.005,[[x-33,214],[x-39,192],[x-21,185],[x-11,190],[x+6,175],[x+20,191],[x+41,191],[x+45,207],[x+28,213],[x+8,206],[x-11,213],[x-29,207],[x-25,198],[x-17,201]],.022);
    rope('#eae7c5',.0038,[[x+33,204],[x+19,201],[x+10,192],[x-2,195],[x+1,201]],.022);
  }
}
function sunflower(A){
  const {g,mat,patch,collar,button,strap,bead,leaf,oval,line,fasten}=A;
  const yellow='#ffbf1f';
  A.waist(104,22,'#f8bd24','#f9d85b','twill');
  for(const s of sides){
    const x=400+s*157;
    strap('#346015',[[x,-27],[400+s*115,49],[400+s*75,122],[400+s*47,157]],43,.028,'#54751a','flannel');
    const leaf1=leaf('#4c7615',400+s*59,145,400+s*134,137,49,.055,'#24490d',9*s,'flannel',.72);
    for(let j=0;j<3;j++)for(const d of sides)line('#759020',t=>leaf1(.5+d*t*.39,.14+.193*j+.13*t,.002),.0029,8);
  }
  collar('#fec426','#fff0aa',124,42,.049,false,'twill',17);
  button('#ec8c1e',400,21,.021,.066,'#f8d35e');
  const x=400,y=142;
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    const f=leaf(i%2?'#ffc124':'#fac208',x+42*cos(a),y+43*sin(a),x+89*cos(a),y+88*sin(a),36,.057,'#eb8819',3,'flannel',.46);
  }
  oval('#703214',x,y,58,58,.067,'#a94712',.009,'boucle',0,'葵花籽绒面口袋');
  fasten(brown,x,y,.07,.022);
  for(let i=0;i<87;i++){
    const a=i*2.39996,r=5.48*sqrt(i);
    bead(['#8e3a10','#743012','#672611'][i%3],x+r*cos(a),y+r*sin(a),.0764,.01125);
  }
  A.tack('#fff1ae',u=>[201+398*u,236,.006],37,.0036);
}
function crater(A){
  const {patch,line,fasten,g,mat,cut:{basis},square}=A;
  for(const s of sides){
    const edge=mat('#f4d5ae','boucle','火山口绒边');
    const arc=(u,t,h=0)=>{
      const a=u*1.28,q=62+45*t;
      return [400+s*(q*sin(a)+6),205-1.025*q*cos(a)-26*u,.022+.012*sin(PI*t)+h];
    };
    patch('#b84326',(u,t)=>arc(s>0?1-u:u,t),.027,28,8,'flannel','火山口贴绒');
    for(const t of [0,1])line(edge,u=>arc(u,t,.002),.0128,31);
    line(edge,t=>arc(1,t,.003),.0134,14);
    A.tack('#e67e52',t=>arc(t,.83,.004),13,.0027);
    for(let i=-1;i<=5;i++){
      const path=t=>{
        const a=s*(.048+t*.879),v=.037+i*.214+s*.485*t;
        return [a,v];
      };
      const minT=max(0,s===1?-.44*i:(i-3)*.44),maxT=min(1,s===1?(3-i)*.44:i*.44);
      if(maxT-minT>.08)stitch(g,floss('#6c5851'),t=>basis(...path(mix(minT,maxT,t)),.00136),17,.0021);
    }
  }
  square('#58311e',400,69,24,38,.052,'#bb7c41',4,'canvas',0,.001,'拉链头');
  A.loop('#b3773b',400,89,11,17,.061,.0053);
}
function pear(A){
  const {g,strap,line,bead,leaf,mat,patch,tack,cut:{basis},rope}=A;
  for(const s of sides)strap('#f5d262',[[400+s*164,-21],[400+s*106,37],[400+s*39,94]],62,.027,'#ffe496','plush');
  const body=(u,t,h=0)=>{
    const r=36+139*t-51*t*t+16*sin(PI*t);
    const w=r*(.07+.93*(max(.001,1-(2*t-1)**4))**.427);
    return [400+(u-.5)*w*2,53+t*196,.039+.059*sin(PI*u)*sin(PI*t)+h];
  };
  patch('#fbd663',(u,t)=>body(u,t),.038,28,28,'boucle','南果梨袋');
  for(const s of sides)tack('#e8b347',t=>body(.5+s*.457,t,.003),23,.00265);
  // Dye the nap itself, retaining the puckered geometry of the pear.
  const {geometry}=g.children.find(m=>m.material?.userData.role==='南果梨袋');
  const {color,position}=geometry.attributes;
  const centre=A.at(351,74,.048);
  for(let i=0;i<color.count;i++){
    const x=position.getX(i)-centre[0],y=position.getY(i)-centre[1];
    const blush=min(1,1.27*exp(-((x*x/.022)+(y*y/.016)))*(.89+.088*sin(i*81)));
    color.setXYZ(i,color.getX(i),color.getY(i)*(1-.883*blush),color.getZ(i)*(1-.626*blush));
  }
  for(let i=0;i<17;i++){
    const [x,y,z]=body(.09+.81*((i*.7381)%1),.395+.563*((i*.22114)%1),.003);
    bead('#d99641',x,y,z,.0039);
  }
  rope('#673617',.017,[[398,54,.048],[398,32,.061],[408,11,.069]]);
  const blade=leaf('#71802b',401,39,492,34,49,.064,'#414c15',-10,'velvet',.74);
  for(const s of sides)for(let j=0;j<6;j++)line('#9f9f4d',t=>blade(.5+t*.418*s,.065+j*.114+t*.158,.004),.0025,8);
}
function amber(A){
  const {g,mat,dye,patch,line,strap,bead,button,tack,front,oval,square,pocket,leaf,rope}=A;
  const ivory='#fff2d8',pine='#112f27',trim='#315143';
  const shirt=(u,t)=>[400+(u-.5)*(122-119*t),-27+104*t,.017];
  patch(ivory,shirt,.017,16,10,'twill','奶白衬衫');
  for(const s of sides){
    strap('#fcf1d0',[[400+s*65,-20],[400+s*37,15],[400+s*8,-4]],29,.025,'#f6d6b7','twill');
    const lapel=(u,t)=>[400+s*(1+104*(1-t)+(u-.5)*(52+44*sin(PI*t)-41*t)), -18+t*126-18*abs(2*u-1)*(1-t),.037+.023*sin(PI*u)];
    patch(pine,(u,t)=>lapel(s<0?1-u:u,t),.028,18,19,'flannel','西装驳领');
    line(trim,t=>lapel(1,t),.0058,18);
    tack('#748376',t=>lapel(.931,t),14,.00198);
    const x=400+s*132;
    square('#102e22',x,152,98,43,.021,'#263e2e',5,'flannel',-s*.082);
    tack('#6f795a',t=>[x+(t-.5)*87,165-s*t*6,.025],11,.0022);
  }
  for(const y of [8,38])bead('#d8ae6f',400,y,.027,.012);
  strap(pine,[[400,91],[374,163],[367,245]],16,.018,trim,'flannel');
  button('#ac6225',379,170,.033,.042,'#ffedbd','satin');
  const x=501,y=74;
  oval('#d18a26',x,y,48,47,.077,'#e8ae40',.019,'satin',0,'虫珀缎面');
  A.fasten('#bc873a',x,y,.077,.024);
  const bug='#35140a';
  oval(bug,x+3,y+3,18,7,.099,null,.004,'satin',.42);
  for(const s of sides){
    leaf('#ffe689',x-4,y,x+18,y+s*21,12,.098,'#9f4c16');
    for(let i=0;i<3;i++)line(bug,t=>[x-10+i*7+9*t,y-4+i*2+s*t*13,.102],.0029,6);
  }
  bead(bug,x-13,y-4,.103,.011);
  for(let i=0;i<3;i++)square('#ffc65c',x,y,82+2*i,81,.106+i*.002,'#edac40',3,'gauze',i*.317,0,'蜜色包纱');
}
function maple(A){
  const {cut:{basis,pos},g,mat,tuft,fasten,rope}=A;
  const red='#780a13',c='#ee681f';
  const collar=(u,t,h=0)=>pos(u,.761+t*.232,.028+.034*sin(PI*t)+h);
  facing(g,mat(red,'boucle','枫叶领'),collar,.048,.161,{cols:107,rows:8});
  tuft('#a51925',400,20,.064,.092);
  for(let i=-4;i<=5;i++){
    const a=i*PI/5;
    const veins=floss('#ec6123');
    const stem=t=>basis(a*(.22+.78*t),.819-.754*t,.012);
    cord(g,veins,stem,.0073,39);
    for(let j=0;j<2;j++)for(const s of sides){
      const v=.35+j*.284;
      cord(g,veins,t=>basis(a*(.22+.78*v)+t*(a*.115+s*.187),.819-.754*v-.171*t,.011),.0047,16);
    }
  }
  stitch(g,floss('#f6792c'),u=>pos(u,.051,.018),139,.0037);
  cord(g,mat('#6c0b13','velvet','枫叶包边'),t=>pos(t,.006,.005),.0098,175,true);
}
function strawberry(A){
  const {g,mat,strap,button,patch,tack,leaf,bead,line,cut:{scale},padded}=A;
  const x=400,y=118;
  for(const s of sides){
    const X=x+s*208*scale*sp(sin(.417));
    button('#ecad56',X,23,.047,.039,'#82361a');
  }
  const heart=(u,t,h=0)=>{
    const f=u*2-1;
    const top=38-17*sin(abs(f)*PI)+22*abs(f)**4;
    return [x+101*f*(1-.973*t**2.42),top*(1-t)+(200-8*abs(f))*t,.033+.034*sin(PI*t)*sin(PI*u)+h];
  };
  patch('#c30617',(u,v)=>heart(u,v),.027,34,21,'velvet','心形草莓兜');
  for(const u of [.022,.978])tack('#ff794a',t=>heart(u,.946*t,.002),18,.0029);
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const [X,Y,Z]=heart((i+1)/(5-j),.32+.226*j,.004);
    padded('#ffc33b',X,Y,.006,.013,Z,.005,'satin',0,'草莓籽');
  }
  for(let i=-2;i<=2;i++)leaf('#648316',400,32,400+44*i,92-21*abs(i),40,.074,'#547711',-6*i,'flannel',.52);
  leaf('#6f8029',400,42,397,4,19,.067);
  A.fasten('#527218',400,31,.08,.014);
}
function sandbar(A,tuck){
  const {g,mat,cut:{pos},line,rope,bead,patch,square,button,strap}=A;
  if(!tuck){
    const collar=(u,t,h=0)=>{
      const a=tau*(u-.5);
      return pos(u,.796+.195*t+.107*(1-t)*max(0,cos(a))**19,.018+.036*sin(t*PI)+h);
    };
    facing(g,mat('#608182','flannel','抽绳领'),collar,.038,.145,{cols:106,rows:9});
    for(const s of sides){
      const x=400+s*61;
      A.loop('#efe0c3',x,17,10,10,.061,.0064);
      rope('#eee3ce',.0076,[[x,12,.063],[x+4*s,40,.06],[x+11*s,76,.053]]);
      bead('#f0d4ac',x+9*s,71,.061,.0146);
      A.fasten(ivory,x,16,.057,.006);
    }
  }
  square('#e5cbb3',400,71,18,39,.042,'#f2dbbd',3,'canvas');
  const land=(u,t,h=0)=>{
    const k=2*u-1,q=max(0,k);
    const peak=32*exp(-(((k-.27)/.099)**2))+43*exp(-(((k-.5)/.112)**2))+35*exp(-(((k-.739)/.111)**2));
    const y=149+13*cos(PI*u)-14*k;
    const foot=17+59*max(0,-k)**1.96;
    return [398+211*k+74*t*max(0,-k)**4,y-peak*(1-t)+t*foot,.033+.007*sin(PI*t)+h];
  };
  patch('#f3d8b9',land,.021,70,12,'flannel','笔架山沙洲');
  for(const t of [.061,.914])A.tack('#b98d66',u=>land(u,t,.004),51,.00252);
}

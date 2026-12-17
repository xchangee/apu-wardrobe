// Supporting seams, overlaid ribbon and metal ornaments whose photographed
// shadows needed removing once the hardware was constructed in relief.
import {tau,sides,stitch,cord,mix,floss,facing,blend,ease} from './city-seams.js';
import {tassel,pocket,ivory,gold,milk,clothBow,frog} from './city-needle.js';
import {registeredTrim} from './city-fastening.js';
import {operaCoat,milkApron,velvetBolero,riverBridge} from './city-embroidery.js';
import {solid,ball} from './tailor.js';
const {sin,cos,PI,abs,max,min,sqrt,hypot}=Math;
export function girdle(B,y,w,c,edge,kind='satin',extra=0){
  const {g,mat,cut:{basis,top},row}=B;
  const pitch=256*(top>.91?1.126:1);
  const put=(a,t,h=0)=>{
    const v=(256-y+(t-.5)*w)/pitch+.011*sin(2*a+.7)+.004*cos(9*a)-(row.n===126?.238*abs(sin(a))**4.51:.079*sin(a)**14);
    return basis(a,v,extra+.016+h+.006*sin(PI*t)+.003*cos(8*a));
  };
  const cut=(u,t,h=0)=>put((u-.5)*tau,t,h);
  facing(g,mat(c,kind,'腰封'),cut,.022,w/pitch*.68,{cols:row.n===477?204:142,rows:row.n===477?11:6});
  const hem=floss(edge);
  for(const t of [.09,.91]){
    cord(g,hem,u=>cut(u,t,.002),.0048,135,true);
    stitch(g,hem,u=>cut(u,t<.5?.211:.789,.003),92,.00197);
  }
  return put;
}
export function frontCord(B,pts,color,lip,w,h,fabric='satin'){
  const fn=B.ribbon(color,pts,w,h,lip,fabric);
  for(const u of [.158,.842])B.tack(blend(color,lip,.39),t=>fn(u,t,.002),Math.ceil(hypot(pts.at(-1)[0]-pts[0][0],pts.at(-1)[1]-pts[0][1])/8.6),.0018);
  return fn;
}
function ski(B){
  const {line,tack,patch,bead,mat,rope}=B;
  const dark=mat('#783d21','velvet','皮质袢头'),thread='#b97b44',light='#edd69d';
  const edge=(u,t)=>[391+16*u+.92*sin(8*t),-11+240*t,.009+.007*sin(PI*u)];
  patch('#2f391c',edge,.016,5,23,'flannel','门襟');
  line('#242a19',t=>edge(.066,t),.0044,28);
  tack(thread,t=>edge(.729,t),32,.0022);
  for(const y of [78,147]){
    for(const d of sides){
      const x=400+61*d;
      const leather=(u,v,h=0)=>[x+30*(u-.5),y+34*(v-.5)*(1-.304*abs((2*u-1)-d*.36)**2),.026+.007*sin(PI*u)+h];
      patch(dark,(u,v)=>leather(u,v),.018,10,8);
      for(const v of [.114,.886])tack(thread,u=>leather(u,v,.003),6,.0021);
      for(const z of sides)line(light,t=>[x+z*(7*t-3.5),y-4+t*8,.038],.0026,6);
    }
    for(const sign of sides)line('#efcb8c',u=>[351+98*u,y+sign*5.6+1.4*cos(PI*u),.031+.007*sin(PI*u)],.011,16);
    line(light,u=>[351+98*u,y-5.3+1.4*cos(PI*u),.042+.007*sin(PI*u)],.0021,13);
  }
  for(const [x,y,s] of [[233,163,.77],[257,203,.94],[301,197,.96],[343,202,.86],[550,196,.88],[574,166,.82]]){
    const cream=mat('#f4ead9','plush','雪地脚印');
    for(const [u,v,r] of [[-8,-5,5],[0,-10,4.5],[8,-6,4.7],[-3.3,4,6.3],[3.3,4,6.2]]){
      bead(cream,x+s*u,y+s*v,.006,.0023*r*s);
    }
  }
  tack(thread,u=>[245+322*u,218+3*sin(PI*u),.005],51,.0026);
}
function bronze(B){
  const {mat,line,rope,ribbon,patch,tack,bead}=B;
  const cord='#e5bd78',jade='#075241';
  const width=32;
  const band=frontCord(B,[[305,-24],[350,27],[394,53]],jade,cord,width,.016,'brocade');
  const crossed=frontCord(B,[[259,126],[310,93],[387,48],[480,-24]],jade,cord,width,.029,'brocade');
  for(const [fn,n] of [[band,4],[crossed,9]]){
    for(let i=0;i<n;i++){
      const pts=[[.78,0],[.18,0],[.18,.81],[.779,.81],[.779,.319],[.44,.319],[.44,.555]];
      rope('#bfbc7a',.00255,pts.map(([u,v])=>fn(u,(i+.05+v)/n,.005)));
    }
  }
  girdle(B,140,26,'#bd4b16','#dd8a37','twill');
  // The little tripod stays inside an independent gilt rim.
  bead('#14392b',399,88,.039,.064,.18);
  line('#e6b449',t=>[399+29.8*cos(t*tau),88+28.5*sin(t*tau),.084],.0063,34,true);
  for(const d of sides){
    for(const [a,b] of [[-1,1],[1,-1]])line('#e3ba5e',t=>[399+d*8+d*t*4,88+9*a+t*8*a,.092],.0034,6);
    line('#e2bb5f',t=>[399+d*(14-3*t),83+t*16,.092],.0036,8);
  }
  for(const y of [83,88,92,97])line('#d9a947',u=>[383+(y===83?32:27)*u+(y===83?0:2),y,.091],.0036,9);
  for(const x of [502,543])line('#f7be51',t=>[x+10*cos(t*tau),151+14*sin(t*tau),.039+.008*cos(t*tau)],.0066,21,true);
  for(let i=0;i<3;i++)bead('#cc2723',503,166+19*i,.042,.018,.15);
  const coin=mat('#e8b758','satin','古币贴绣');
  const disc=(u,t,h=0)=>[538+41*(2*u-1),199+45*(2*t-1)*sqrt(1-.992*(2*u-1)**2),.032+.008*sin(PI*u)+h];
  patch(coin,(u,t)=>disc(u,t),.029,24,14);
  for(const r of [17,33,40])line('#a56b2b',t=>[538+r*cos(t*tau),199+1.06*r*sin(t*tau),.044],.0038,38,true);
  for(let i=0;i<18;i++)bead('#f5d87b',538+26*cos(i*tau/18),199+28*sin(i*tau/18),.042,.0058,.12);
}
function shingle(B){
  const {patch,tack,line,bead,rope,mat}=B;
  const edge='#aa9e9f',wool='#847b80',red='#9b160f';
  for(let x=231;x<576;x+=15)tack('#7c1c14',t=>[x,72+142*t,.0036],14);
  for(const d of sides){
    const l=t=>[400+d*(5+19*t*t),-9+t*264,.018];
    line(red,l,.016,31);
    tack('#dd4f29',t=>[400+d*(10+20*t*t),-6+246*t,.029],24);
    for(let row=0;row<2;row++){
      for(let i=4;i>=0;i--){
        const x0=400+d*(31+38*i),s=row===0?62:41;
        const tile=(u,t,h=0)=>[x0+49*(u-.5),-10+t*(s+23*sin(PI*u))+(4-i)*4,.02+row*.035+.009*sin(u*PI)+h];
        patch(row?edge:wool,(u,v)=>tile(u,v),.023,12,9,'flannel','灰瓦披领');
        tack('#d5bcb4',u=>tile(u,.9,.005),8);
      }
    }
    const brass=solid('#eac76a',.49,.38);
    const x=400+d*52;
    bead(brass,x,123,.024,.032);
    line(brass,t=>[x+19*cos(t*tau),149+22*sin(t*tau),.049+.011*sin(t*tau)],.0124,28,true);
    bead('#936023',x,124,.046,.012,.25);
  }
  const collar=(u,v,h=0)=>B.cut.pos(u,.899+v*.093,.036+.008*sin(PI*v)+h);
  facing(B.g,mat(edge,'flannel','瓦领镶边'),collar,.038,.058,{cols:114,rows:5});
  stitch(B.g,floss('#e0b9a7'),t=>collar(t,.507,.004),96);
  bead(edge,400,27,.083,.053);
  line('#93848c',t=>[400+19*cos(t*tau),27+18*sin(t*tau),.118],.0046,24,true);
  const rear=(u,v,h=0)=>{
    const a=.951+(tau-1.902)*u;
    return B.cut.basis(a>PI?a-tau:a,.055+.104*v,.014+h);
  };
  const brick=mat('#776f73','canvas','砖纹后带');
  facing(B.g,brick,rear,.014,.06,{loop:false,cols:92});
  for(const t of [.018,.982])cord(B.g,floss('#cfbab2'),u=>rear(u,t,.003),.0043,90);
  for(let i=0;i<23;i++)cord(B.g,floss('#d5bcb4'),t=>rear((i+.18)/23,t,.003),.0038,7);
  for(const side of sides){
    const stone=(u,v)=>[400+side*(25+167*u),217+30*v-7*u*u,.013];
    patch('#776f73',(u,v)=>stone(side<0?1-u:u,v),.017,18,5,'canvas','砖纹织边');
    for(const v of [.02,.98])line('#d6cec1',u=>stone(u,v),.004,20);
    for(let i=1;i<5;i++)line('#e5dfd4',v=>stone(i/5,v),.0037,8);
  }
}
export function handwork(B){
  const {row:{n},line,patch,tack,bead,rope}=B;
  if(n>=81&&n<=100)stitchesByTheSpring(B);
  registeredTrim(B);
  if(n===1)ski(B);
  if(n===263){
    for(const [x,y] of [[284,177],[518,65],[271,62],[535,176]]){
      const edge=B.mat('#fc8920','plush','蘑菇绣边');
      line(edge,t=>[x+30*cos(t*PI),y-24*sin(t*PI),.008],.006,18);
      for(const [dx,dy] of [[-12,-8],[1,-13],[13,-5]])bead('#ffe9b8',x+dx,y+dy,.014,.0061);
    }
  }
  if(n===232)girdle(B,142,17,'#eb6b0c','#f6a236','satin');
  if(n===160){
    for(let k=0;k<10;k++){
      const x=224+k*39;
      rope('#f39b4e',.0075,[[x,145],[x,170],[x,183]],.021);
      bead('#723511',x,183,.009,.007,.26);
      if(k<2||k>7)for(const y of [48,86,134])bead('#783517',x,y,.011,.0063,.36);
    }
  }
  if(n===159){
    for(const s of sides){
      const x=s<0?282:519;
      const lip=B.ribbon('#515521',[[x+s*10,84],[x,134],[x-11*s,174]],42,.021,'#303410','canvas');
      for(const u of [.14,.86])tack('#808448',t=>lip(u,t,.005),11);
    }
  }
  if(n===155)teaLeafBag(B);
  if(n===154){
    line('#626d30',t=>[302+t*199,137+2*cos(tau*t),.011],.013,24);
    tack('#f0c473',t=>[294+206*t,143,.018],21);
    for(const s of sides)frontCord(B,[[401+s*163,-16],[401+s*146,45],[401+s*177,126]],'#c48c41','#f3c07f',24,.013,'canvas');
  }
  if(n===153){
    frontCord(B,[[263,-18],[321,10],[395,43]],'#f5e6c8','#7b953d',28,.012,'linen');
    frontCord(B,[[255,113],[401,40],[521,-20]],'#ede3c5','#acbe4d',29,.022,'linen');
    girdle(B,118,21,'#f8eac2','#deb566','linen');
    for(const s of sides){
      const seam=frontCord(B,[[401+124*s,-21],[401+143*s,41],[401+167*s,104]],'#b2834c','#e1b777',23,.029,'canvas');
      tack('#f1c579',t=>seam(.29,t,.006),14);
    }
    B.flower(493,59,34,'#eba438','#fff8de',.03,7);
    for(const s of sides)tack('#ce9144',t=>[401+s*(140+24*t),123+109*t,.009],18,.0025);
    tack('#ca9e45',t=>[247+301*t,232+2*cos(t*tau),.011],35);
  }
  if(n===148){
    girdle(B,126,25,'#e47213','#ef9538','jersey');
    frontCord(B,[[213,134],[295,89],[440,40],[538,-12]],'#102e67','#e4ac3f',35,.012,'brocade');
    for(const x of [495,536])bead('#f6ae29',x,128,.035,.019,.24);
    for(const y of [211,232])line('#dfa636',t=>[287+t*277,y+sin(t*PI*3)*2,.009],.0068,42);
  }
  if(n===145){
    for(const [x,y,r] of [[312,159,55],[502,155,61]]){
      if(x<400)line('#ffebc8',t=>[x+r*cos(t*tau),y+r*sin(t*tau),.01],.0055,38,true);
      else for(let k=0;k<5;k++){
        const point=j=>[x+.932*r*sin(j*2*tau/5),y-.93*r*cos(j*2*tau/5)];
        rope('#fff5e7',.0062,[point(k),point(k+1)],.009);
      }
    }
  }
  if(n===144){
    for(const s of sides)rope('#e4af48',.007,[[397,224],[397+s*83,220],[397+s*161,217]],.013);
  }
  if(n===138)girdle(B,161,26,'#b05718','#e79539','velvet');
  if(n===140){
    const wrap=girdle(B,163,25,'#a9a2a0','#ebe5de','satin');
    for(const y of [.158,.838])cord(B.g,solid('#d6ccbf',.342,.61),t=>wrap(-PI+t*tau,y,.005),.006,126,true);
    for(const s of sides)frontCord(B,[[400+s*147,-1],[400+s*141,55],[400+s*151,97]],'#bdb5ab','#e1d9d2',19,.011);
  }
  if(n===138){
    for(let j=0;j<13;j++){
      const x=241+26*j;
      bead(['#9b3717','#f7b328','#15603d'][j%3],x,164,.039,.026,.3);
      bead('#ffecae',x-3,160,.059,.0045);
    }
  }
  if(n===127){
    for(const s of sides){
      frontCord(B,[[400+s*83,-10],[400+s*96,91],[400+s*130,189],[400+s*172,222]],'#f4e0c4','#efd083',36,.013,'velvet');
    }
    line('#f1cc83',t=>[399+70*cos(t*tau),84+80*sin(t*tau),.011],.0058,45,true);
  }
  if(n===105)velvetBolero(B);
  if(n===126){
    girdle(B,79,25,'#bd0c19','#d82720','satin',-.001);
    const rim=B.mat('#efc689','floss','水车金线绣');
    const light=floss('#ffe5ad');
    const wheel=(t,r=1,z=.011)=>[501+r*45*cos(tau*t),140+r*39*sin(tau*t),z];
    for(const s of sides){
      line(rim,t=>[501+21*s*t,139+48*t,.01],.0043,11);
    }
    for(let j=0;j<12;j++){
      line(rim,t=>wheel(j/12,t*.94,.008),.0029,11);
      const [x,y]=wheel(j/12,1.064);
      B.bead(light,x,y,.011,.0079);
    }
    line(rim,t=>wheel(t),.0051,57,true);
    line(light,t=>wheel(t,.869),.0032,56,true);
    bead('#df9c4d',501,140,.015,.014,.26);
    bead('#ffe6b2',501,140,.024,.0071);
    riverBridge(B);
    frontCord(B,[[258,-31,-.006],[293,-12,.011],[334,8,.011],[395,38,.008]],'#fff0d5','#70ab95',18,.009);
    frontCord(B,[[287,68],[398,28],[477,-14],[501,-31,-.006]],'#fff0d5','#70ab95',19,.012);
  }
  if(n===125)operaCoat(B);
  if(n===122)teaBasket(B);
  if(n===121)gullPouch(B);
  if(n===119){
    for(let k=0;k<3;k++)line('#f1eee3',t=>[215+174*t,225+9*k+5*sin(t*PI*4),.008],.0043,28);
    rope('#f8eee0',.0063,[[401,111],[398,202],[386,238],[377,246]],.014);
  }
  if(n===147){
    ropeStrap(B,[284,-7],[407,57],[506,129],'#824521','#c47a47',26,.026);
    if(B.row.tucked)girdle(B,124,24,'#713815','#bb753c','twill');
  }
  if(n===146){
    frontCord(B,[[440,0],[401,44],[301,73]],'#284a88','#dc5622',16,.013,'twill');
    if(!B.row.tucked)rope('#ff910e',.017,[[223,14],[390,48],[532,42]],.024);
  }
  if(n===116)embroideredSatchel(B);
  if(n===115){
    for(const s of sides){
      rope('#f5e9cf',.013,[[399,59],[400+s*39,39],[400+s*108,17],[400+s*154,-8]],.014);
      tack('#e5c592',t=>[400+s*(20+47*t**3),83+157*t,.012],20);
    }
  }
  if(n===106){
    for(const s of sides){
      const path=[[400+s*84,-4],[400+s*41,60],[400+s*55,127],[400+s*76,219],[400+s*126,232],[400+s*172,231]];
      const trim=B.ribbon('#ffe5b8',path,21,.036,'#e2aa55','pomegranate');
      for(const u of [.13,.87])tack('#ecb75e',t=>trim(u,t,.003),39,.002);
    }
  }
  if(n===95){
    for(const s of sides){
      const path=[[403+139*s,-9],[403+53*s,77],[403+34*s,106],[403+34*s,193],[403+41*s,231],[403+79*s,235],[403+154*s,232]];
      rope('#ac561f',.013,path,.009);
      const welt=B.ribbon('#c7702b',path,11,.012,null,'flannel');
      tack('#edb160',t=>welt(s<0?.08:.92,t,.004),39,.0023);
    }
  }
  if(n===65)surf(B);
  if(n===75){
    const belt=(u,t,h=0)=>{
      const a=.351+(tau-.702)*u,b=a>PI?a-tau:a;
      return B.cut.basis(b,.402+.077*t-.052*sin(b)**8,.013+.006*sin(PI*t)+h);
    };
    facing(B.g,B.mat('#c7321c','satin','红腰绳'),belt,.02,.046,{loop:false,cols:126});
    stitch(B.g,floss('#ee8657'),t=>belt(t,.36,.003),87);
  }
  if(n===74){
    girdle(B,148,33,'#75462c','#c38a4f','twill');
    const edge=[[343,132],[348,167],[451,167],[453,132],[343,132]];
    for(let i=1;i<edge.length;i++)rope('#e4b663',.011,[edge[i-1],edge[i]],.032);
  }
  if(n===72)girdle(B,108,31,'#b45632','#df8a5d','twill');
  if(n===70)girdle(B,128,31,'#77402a','#ad714a');
  if(n===69)girdle(B,171,41,'#b72a24','#e35c47','flannel',.012);
  if(n===30){
    for(const s of sides){
      const edge=t=>[400+s*(85-15*t),-18+131*t,.012];
      line('#21867e',edge,.019,20);
      for(const h of sides)line('#f2c17b',t=>[edge(t)[0]+h*9,edge(t)[1],.014],.005,19);
      line('#e7c580',t=>[edge(t)[0]+4*sin(t*6*PI),edge(t)[1],.031],.0044,38);
    }
  }
  if(n===23){
    for(const s of sides)rope('#e8953b',.008,[[394,52],[394+8*s,23],[394+27*s,11],[394+88*s,7],[394+146*s,-12]],.019);
  }
  if(n===18){
    for(const s of sides){
      rope('#bd1717',.011,[[516,115],[516+s*22,114],[515+36*s,135],[516+12*s,128],[518,115]],.024);
      line('#dc901f',t=>[518+s*(2+11*t),115+61*t,.019],.0048,14);
      for(let k=0;k<2;k++)bead(B.mat('#bd1119','plush','系带红绒球'),518+s*(10+4*k),144+23*k,.036,.026);
    }
  }
  if(n===8)line('#c69645',t=>[412+46*t,52+93*t,.027],.0031,17);
  if(n===32)frontCord(B,[[245,86],[400,90],[549,83]],'#efa45a','#f6d078',24,.009);
  if(n===36)frontCord(B,[[397,-9],[397,115],[399,250]],'#5a6887','#888e99',24,.012,'linen');
  if(n===31)frontCord(B,[[397,-9],[397,115],[397,239]],'#633226','#bc733e',14,.009);
  if(n===23)frontCord(B,[[395,24],[389,80],[395,165]],'#c4140d','#e09330',22,.012,'flannel');
  if(n===37)rabbitCollar(B);
  if(n===31)rabbitCollar(B);
  if(n===35)redVest(B);
  if(n===34)redVest(B);
  if(n===8){lilyPad(B,299,204,-1);lilyPad(B,505,209,1)}
  if(n===9)flowerCoat(B);
  if(n===8)lotus(B);
  if(n===3)bronze(B);
  if(n===6){
    for(const [r,y] of [[41,69],[42,140]]){
      line('#df9f27',t=>[400+r*cos(t*tau),y+31*sin(t*tau),.007],.0074,37,true);
      for(let i=0;i<14;i++)bead('#ffcd69',400+(r-4)*cos(i*tau/14),y+27*sin(i*tau/14),.012,.004,.13);
    }
  }
  if(n===7){
    const a=(u,v)=>[254+284*u,-9+62*v+12*sin(PI*u),.019+.014*sin(v*PI)];
    patch('#b91c11',a,.024,30,8,'velvet','圆领贴布');
    line('#b32013',u=>a(u,.94),.0081,40);
    for(const y of [24,75]){
      for(const x of [363,400,437]){
        const pass=(u,t)=>[x+18*(u-.5),y+24*(t-.5),y===24?.043:.022];
        patch('#efa915',pass,.011,6,6,'satin','银杏黄扣袢');
        bead('#ffca54',x,y,y===24?.047:.027,.009);
      }
      line('#ffbc21',t=>[329+140*t,y,y===24?.045:.024],.0068,19);
    }
  }
  if(n===11){
    girdle(B,147,38,'#e6a33a','#f8d46b');
  }
  if(n===12){
    palace(B);
  }
  if(n===16)shingle(B);
  if(n===18)girdle(B,112,17,'#ac1019','#dd3531','satin',-.007);
}
function lotus(B){
  const {row,patch,line,bead,rope,tack,mat}=B;
  const celadon='#92b779',tea='#729258',trim='#e4c678';
  for(const d of sides){
    const path=[[398,-10],[400+62*d,34],[400+140*d,21],[400+165*d,5]];
    frontCord(B,path,'#fff2d7','#edc095',21,.012,'jersey');
    const upper=frontCord(B,[[402,45],[400+104*d,53],[400+160*d,54],[400+185*d,24]],celadon,trim,16,.017);
    // Sheer pleat below the outermost lotus petals.
    const cut=(u,t)=>[400+d*(60+111*t+21*u),67+181*t,.011+.009*sin(u*PI)];
    patch(mat('#d2e4b6','gauze','透纱披帛'),(u,t)=>cut(d>0?u:1-u,t),.012,8,14);
  }
  const silk=mat('#e2b347','floss','金绣花结');
  for(let i=0;i<3;i++){
    const y=53+14*i,w=26-3*i;
    rope(silk,.0057,[[399,y-8],[399-w,y],[399,y+2],[399+w,y],[399,y-8]],.053);
  }
  bead('#fbe1c0',400,88,.065,.018);
  for(const d of sides)line('#ef9b72',t=>[400+54*d*t,32+67*t,.026],.0075,18);
}
function flowerCoat(B){
  const {line,rope,bead,tack,ribbon}=B;
  const gold='#e9a248',celadon='#9dc6c4',red='#b13748';
  const neckA=frontCord(B,[[304,-26],[354,21],[405,53]],celadon,gold,34,.018,'brocade');
  const neckB=frontCord(B,[[479,-27],[430,19],[391,40]],celadon,gold,34,.016,'brocade');
  const centre=(u,t,h=0)=>[390+(u-.5)*(97+13*t),-20+248*t,.007+.009*sin(PI*u)+h];
  B.patch('#d9435d',(u,t)=>centre(u,t),.016,18,23,'brocade','牡丹纹胸襟');
  for(const s of sides){
    const tape=frontCord(B,[[390+31*s,25],[390+53*s,85],[390+57*s,141],[390+65*s,230]],celadon,gold,34,.021,'brocade');
    for(let j=0;j<6;j++){
      const knot=t=>tape(.5+.302*cos(t*1.6*PI)*(1-.62*t),(j+.5+.37*sin(t*1.6*PI)*(1-.32*t))/6,.006);
      line('#e8b35e',knot,.00385,13);
    }
    const band=frontCord(B,[[390+25*s,44],[390+103*s,42],[390+183*s,17]],'#e6a343','#eda756',16,.013);
    for(let j=1;j<9;j++)bead('#ffcf6a',390+(20+16*j)*s,42,.025,.0068,.13);
    line('#d8ab62',t=>[390+s*(56-12*t),58+105*t,.035],.00356,20);
    for(const y of [114,128,142])bead('#eda45b',390+45*s,y,.038,.011);
    const sprig=t=>[390+s*49*t,223-20*t+2*sin(7*t),.019];
    line('#a4aa74',sprig,.0046,13);
    for(let j=1;j<4;j++){
      const [x,y,z]=sprig(j*.236);
      line('#b1b780',t=>[x+6*s*t,y-12*t,z],.006,6);
    }
  }
  for(const [x,y] of [[389,202],[422,208],[373,210]])B.flower(x,y,19,'#f6c4c4',gold,.027);
}
function palace(B){
  const blue='#193c75',thread='#ead2a2';
  const lower=frontCord(B,[[222,244],[237,169],[254,84],[300,53],[363,30],[469,-24]],blue,thread,37,.019,'brocade');
  const upper=frontCord(B,[[217,-12],[287,13],[369,25],[452,30],[540,14],[571,-7]],blue,thread,32,.021,'brocade');
  for(const fn of [lower,upper])for(let j=0;j<23;j++){
    const t=(j+.5)/23;
    B.rope('#e3d7c4',.00345,[[.23,t-.018],[.75,t],[.215,t+.018]].map(([a,b])=>fn(a,b,.004)));
    B.bead('#d6bf94',...fn(.49,t,.005),.004);
  }
  frontCord(B,[[236,103],[293,84],[358,53],[404,32]],'#b3c6bb','#fbebbe',11,.032);
}

function lilyPad(B,x,y,d){
  const {line,mat,patch,bead}=B;
  const leaf=mat('#286b4b','satin','荷叶贴布');
  const size=1.0-.19*(d>0);
  const leafPoint=(a,k,h=0)=>[x+size*(71*cos(a)*k-3),y+.805*size*(36*sin(a)*k-12*d*cos(a)*k),.018+.008*(1-k*k)+h];
  const cut=(u,t)=>{
    const w=2*u-1,k=(2*t-1)*sqrt(1-w*w*.997);
    return [x+size*(71*w-3),y+.805*size*(36*k-12*d*w),.018+.008*(1-w*w-k*k)];
  };
  patch(leaf,cut,.017,24,11);
  line('#457d55',t=>leafPoint(t*tau,.979,.003),.004,53,true);
  for(let i=0;i<10;i++)line('#91a661',t=>leafPoint(i*tau/10,t*.966,.005),.0026,10);
  for(const layer of [0,1]){
    const count=layer?5:7,w=layer?28:39;
    for(let i=0;i<count;i++){
      const a=PI+((i+.5)/count-.5)*(layer?2.21:3.54);
      const tone=layer?'#fcd7bf':i%2?'#ef9b9a':'#f7bcab';
      const face=(u,t)=>{
        const k=w*size*(1-t),r=(u-.5)*size*23*(.17+.83*sin(PI*t)**.6);
        return [x+sin(a)*k+r*cos(a),y+cos(a)*k*1.19-13-r*sin(a),.034+layer*.016+.009*sin(PI*u)+.007*sin(PI*t)];
      };
      patch(tone,face,.014,6,9,'velvet','荷花瓣');
      line('#ecaa97',t=>face(.54,.88*t),.0019,9);
    }
  }
  bead('#f9b935',x,y-14,.065,.021);
}

function redVest(B){
  const {rope,line,tack,mat,bead,row}=B;
  const first=row.n===34,c=first?'#f3b743':'#ecae2a',thread='#ffe093',x=first?390:400;
  for(const s of sides){
    const xs=(path)=>path.map(([a,b])=>[x+a*s,b]);
    const face=frontCord(B,xs([[176,-10],[123,11],[36,21],[9,48],[7,102],[7,168],[10,219],[37,241],[116,248],[166,241]]),c,thread,9,.013);
    if(first){
      const path=xs([[62,195],[86,180],[106,181],[108,164],[126,151],[149,154],[153,144],[167,151],[158,166],[135,173],[118,189],[102,193],[90,189],[62,195]]);
      rope(c,.009,path,.011);
      rope(thread,.0035,path.slice(2,10),.019);
    }
  }
  if(!first){
    rope(c,.0095,[[454,203],[470,188],[492,190],[491,178],[501,160],[520,157],[534,167],[552,163],[560,175],[548,189],[531,192],[511,198],[485,194],[454,203]],.011);
    rope(thread,.0042,[[456,209],[488,200],[512,203],[539,195],[552,192]],.012);
    rope(c,.0062,[[515,174],[523,174],[518,166],[507,169],[505,179],[513,186],[526,182]],.018);
  }
}
function rabbitCollar(B){
  const {row,line,tack,mat,patch,bead}=B;
  const fur=mat('#f7e2c9','boucle','翻毛小圆领');
  const x=397;
  for(const d of sides){
    const flap=(u,t)=>[x+d*(11+156*u),-14+t*(28+33*sin(PI*u)**.68),.015+.009*sin(PI*t)];
    patch(fur,(u,t)=>flap(d>0?u:1-u,t),.038,22,8);
    line('#eed8bc',u=>flap(u,.969),.009,25);
  }
}
function surf(B){
  const {patch,line,mat,bead,rope}=B;
  const yellow=mat('#ffcb1c','jersey','金色波浪绲边');
  const palm=mat('#f9c320','velvet','椰树贴花');
  const sand=(u,t,h=0)=>[218+370*u,200+31*t+17*cos(PI*3*u+2.7)+h,.011+.006*sin(PI*t)];
  patch(yellow,(u,t)=>sand(u,t),.017,40,7);
  line('#f8d436',u=>sand(u,.079),.007,40);
  rope(palm,.017,[[451,215],[477,186],[498,139],[495,103]],.023);
  for(const d of sides){
    for(let i=0;i<3;i++){
      const frond=(u,t)=>{
        const dx=54+9*i,dy=-24+28*i;
        const height=8*sin(PI*t)**.43+.85;
        return [495+d*(dx*t+(2*u-1)*.7*height),103+dy*t-21*sin(PI*t)+(2*u-1)*height,.019+.009*sin(PI*u)];
      };
      patch(palm,(u,t)=>frond(u,t),.016,6,13);
    }
  }
  bead('#e6a02c',495,109,.03,.021);
  const wave=mat('#fff9ed','plush','海浪绳绣');
  const shape=(u,t)=>[232+183*u,169+24*t-34*sin(2*PI*u)*(.76-.32*cos(PI*t)),.014+.008*sin(PI*t)];
  patch(wave,shape,.019,38,7);
  rope(wave,.013,[[244,171],[260,131],[300,112],[325,119],[341,138],[329,145],[317,140],[309,137]],.024);
}
function ropeStrap(B,start,bend,end,c,lip,w,h){
  const {ribbon,tack,line,bead}=B;
  const strap=ribbon(c,[start,bend,end],w,h,lip,'twill');
  for(const u of [.21,.79])tack(lip,t=>strap(u,t,.004),23,.00193);
}
function fishPendant(B){
  const {patch,bead,line,rope,mat}=B;
  const golden=mat('#eba73c','satin','金鱼佩饰');
  const fin=(u,t)=>[422+39*t,132+(u-.5)*(17+45*t),.027+.007*sin(PI*u)];
  patch(golden,fin,.019,5,7);
  const oval=(u,t)=>[401+37*(u*2-1),134+49*(2*t-1)*sqrt(1-.985*(u*2-1)**2),.031+.017*sin(u*PI)*sin(t*PI)];
  patch(golden,oval,.037,19,16);
  line('#ffdc78',t=>[401+37*cos(t*tau),134+49*sin(t*tau),.033],.006,37,true);
  line('#efc97b',t=>[401,51+37*t,.027],.007,12);
  bead('#fdcc5b',401,84,.038,.015,.39);
  bead('#975723',401,106,.047,.0075,.12);
  for(let k=0;k<3;k++)for(let j=0;j<3;j++){
    const x=379+j*15+3*(k%2);
    line('#bd742b',t=>[x+t*14,120+k*12+8*sin(PI*t),.049-.005*abs(x+t*14-401)/17],.0032,7);
  }
}
function stitchesByTheSpring(B){
  const {row:{n},line,rope,tack,mat,patch,bead}=B;
  if(n===81)ropeStrap(B,[228,-8],[331,73],[476,137],'#e49e23','#fad985',17,.041);
  if(n===82)milkApron(B);
  if(n===83){
    for(const [x,y] of [[505,170],[535,180],[544,145]]){
      const grass=mat('#72a735','velvet','草原绣');
      for(const d of [-1,0,1])line(grass,t=>[x+9*d*t,y-14*t+4*abs(d)*t,.008],.0038,7);
    }
  }
  if(n===84)ropeStrap(B,[314,122],[410,62],[524,-11],'#b47322','#e6bc79',11,.039);
  if(n===85){
    const peach=mat('#f3ae8f','velvet','蜜桃挎包');
    const p=(u,v,d=0)=>{
      const x=276+47*(2*u-1)*(.58+.39*sin(PI*v));
      return [x,99+132*v+17*sin(PI*u)**2*(1-v)**4,.021+.039*sin(PI*u)*sin(PI*v)+d];
    };
    patch(peach,(u,v)=>p(u,v),.029,22,16);
    tack('#eb8e70',t=>p(.48+.063*sin(t*PI),.093+.862*t,.003),17);
    for(const s of sides)rope('#81a153',.015,[[275,109],[275+11*s,96],[275+29*s,93]],.053);
    ropeStrap(B,[520,-4],[408,57],[281,118],'#ed9272','#ffd8aa',12,.043);
  }
  if(n===88){
    for(let j=0;j<3;j++)line('#f8e8d3',t=>[399+t*164,137+33*j+13*sin(PI*2*t),.016],.0093,30);
    frontCord(B,[[304,-8],[351,19],[389,48]],'#f0ead5','#f2dabb',13,.017);
  }

  if(n===90){
    for(const [x,y] of [[293,149],[511,176]])line('#528635',t=>[x+5*sin(PI*t),y+21*t,.008],.0041,7);
  }
  if(n===95)fishPendant(B);
  if(n===97){
    line('#daa255',t=>[526-14*t,4+42*t,.026],.0071,9);
    for(const d of sides)tack('#f9d592',t=>[521+36*d-7*t,34+105*t,.009],14,.0021);
  }
  if(n===99||n===98){
    const x=n===99?402:394,y=n===99?83:80,w=n===99?51:49;
    line('#efd5b5',t=>[x+w*cos(t*tau),y+w*1.074*sin(t*tau),.008],.006,40,true);
    tack('#c89765',t=>[x+(w-4)*cos(t*tau),y+(w-4)*1.074*sin(t*tau),.006],38,.002);
  }

}

function embroideredSatchel(B){
  const {bead,patch,tack,line,ribbon,flower}=B;
  ropeStrap(B,[261,-7],[354,88],[456,170],'#c58330','#ffd177',21,.031);
  const bag=B.mat('#c78431','canvas','挎包袋身');
  pocket(B,bag,518,139,144,109,.046,'#eab46b',.196);
  const tab=(u,v)=>[503+25*u,194+42*v-4*cos(PI*u)**4,.067];
  patch('#ba7128',tab,.016,7,6,'canvas','搭扣袢');
  bead('#f8ce73',516,222,.075,.011,.28);
  const flap=(u,t,h=0)=>[516+134*(u-.5)*(1-.078*t**5),132+74*t-6*cos(PI*u)**4+10*(u-.5),.071+.012*sin(PI*u)*sin(PI*t)+h];
  patch('#df9842',(u,t)=>flap(u,t),.021,26,13,'canvas','绣花袋盖');
  tack('#ffcd75',t=>flap(t,.919,.003),19);
  for(const u of [.042,.952])tack('#ffe4ad',t=>flap(u,t*.891,.003),9);
  flower(516,168,59,'#be1030','#ffcd35',.087,8);
}


function gullPouch(B){
  const {g,at,rope,mat,tilt,line,bead}=B;
  ropeStrap(B,[270,-25],[392,71],[482,141],'#f6efda','#fff8e8',16,.019);
  const fleece=mat('#fff6e7','boucle','海鸥小包'),wing=mat('#8097bb','flannel','海鸥绣翼');
  const puff=(m,x,y,d,w,h,r,angle=0)=>ball(g,m,at(x,y,d),[w,h,r],[0,tilt(x,y),angle]);
  puff(fleece,531,173,.052,.147,.101,.063);
  puff(fleece,498,144,.057,.083,.09,.057);
  puff(wing,556,162,.113,.084,.046,.033,.239);
  puff(mat('#eead31','satin','海鸥喙'),454,153,.064,.046,.023,.026);
  bead('#372320',497,133,.114,.012);
  bead('#fff3db',495,132,.122,.004);
  for(const s of [-1,1])rope('#fff5e1',.009,[[503,44],[503+s*15,32],[503+s*25,31]],.016);

}
function teaBasket(B){
  const {g,at,mat,patch,line,tack,tilt,bead}=B;
  ropeStrap(B,[222,-5],[360,97],[479,165],'#c69762','#e5be83',14,.014);
  const wicker=mat('#da9e63','canvas','竹编挎篮');
  const edge=(u,v,h=0)=>[526+158*(u-.5)*(1-.21*v**3),159+77*v+9*sin(PI*u),.065+.039*sin(u*PI)+.011*sin(v*PI)+h];
  patch(wicker,(u,v)=>edge(u,v),.039,31,11);
  for(const y of [.01,.228,.425,.623,.82,.969]){
    line(y<.1?'#ffdb96':'#e9b874',t=>edge(t,y,.004),y<.1?.015:.0085,29);
  }
  for(let j=0;j<12;j++)line('#f0bf77',t=>edge((j+.495)/12,t,.006+.008*cos(5*t*PI+PI*j)),.0064,23);
  const loaf=mat('#dc923e','plush','小面包');
  for(const [x,y,z,size] of [[562,137,.049,.074],[502,132,.049,.086]]){
    ball(g,loaf,at(x,y,z),[size,size*.841,size*.632],[0,tilt(x,y),0]);
    for(let i=0;i<3;i++)line('#f7c474',t=>[x-23+i*18+11*t,y-20+24*t,z+.036+.013*sin(t*PI)],.0044,8);
  }
  bead('#285949',603,142,.042,.028);
  tassel(B,599,146,89,'#164f47');
}
function teaLeafBag(B){
  const {mat,g,at,tilt,line,tack,rope}=B;
  ropeStrap(B,[538,-9],[438,64],[313,151],'#c88042','#f1c585',17,.023);
  const basket=B.mat('#cd8b4d','canvas','茶篓');
  pocket(B,basket,274,123,132,96,.043,'#f5cc87',.32);
  for(let j=0;j<7;j++){
    const angle=(j-3)*.33;
    const m=mat(j%2?'#6f8e21':'#96af32','velvet','茶叶');
    const x=268+54*sin(angle),y=129-47*cos(angle)+7*(j%2);
    ball(g,m,at(x,y,.037),[.031,.09,.024],[0,tilt(x,y),-angle]);
    line('#c9cc6c',t=>[x+21*(t-.5)*sin(angle),y-43*(t-.5)*cos(angle),.059],.0029,7);
  }
  for(let k=0;k<4;k++)tack('#eab778',t=>[222+t*104,143+14*k+4*sin(t*PI),.056],13);
  for(const s of sides)rope('#557629',.009,[[274,188],[274+12*s,164],[274+30*s,158],[274+21*s,173],[274,188]],.067);
}

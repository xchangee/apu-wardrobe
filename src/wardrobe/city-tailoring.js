// Small applied pieces redrafted where the source shadow overlapped the
// fastener or where two layers of turned cloth need to separate in profile.
import {pileEdge} from './city-yarn.js';
import {loosePart} from './city-swing.js';
import {corolla} from './city-ruffles.js';
import {atelier} from './city-atelier.js';
import {stitch,cord,facing,floss,blend,tau,sides,mix,sp} from './city-seams.js';
import {ball,solid} from './tailor.js';
import {milk,ivory,gold} from './city-needle.js';
const {cos,sin,min,max,abs,sqrt,PI,pow,exp,round}=Math;

export function tailoring(B,tuck){
  const draw=({
    6:gilded,7:turret,17:swan,41:carapace,46:flake,49:loopTabs,73:pouch,
    89:spring,91:spring,94:spring,100:oven,136:peony,137:satinApron,138:glaze,159:quilted,
    170:festival,173:pagoda,176:coffee,198:wall,213:uniform,217:trail,245:hibiscus,261:shoots,318:crane,357:clouds
  })[B.row.n];
  if(draw)draw(atelier(B),tuck);
}
function chain(A,c,path,num,r,depth=3){
  for(const t of [.008,.5,.992])A.fasten(c,...path(t),.0046);
  for(let k=0;k<num;k++){
    A.line(c,t=>{
      const [x,y,z]=path((k+.5+.679*cos(tau*t))/num);
      return [x,y+depth*(k%2?.527:1)*sin(tau*t),z+(k%2?.011:.0031)*sin(tau*t)];
    },r,13,true);
  }
}
function gilded(A){
  const {line,fasten,bead,loop}=A;
  const gold=solid('#ffbd38',.46,.387),honey=solid('#c27a16',.391,.309);
  for(const i of [0,1]){
    const path=t=>[400+(t-.5)*(328+16*i),59+47*i-(86+40*i)*(2*t-1)**2,.022+i*.006];
    chain(A,gold,path,31+i*4,.0053,5.27);
  }
  for(const [x,y] of [[400,70],[400,142]]){
    loop(gold,x,y,40,36,.024,.0058);
    fasten(honey,x,y-35,.024,.0044);
    for(const k of [-1,1])line(honey,t=>[x+k*(37+12*sin(PI*t)),y-8+17*t,.022],.0038,11);
  }
  for(const s of sides){
    const vine=t=>[400+s*(66+73*t),103+11*sin(3*PI*t)-22*t,.012];
    line(gold,vine,.0069,38);
    for(let k=0;k<6;k++){
      const [x,y]=vine((k+.57)/6);
      bead('#f4a521',x,y,.014,.008,.27);
    }
  }
}
function turret(A,tuck){
  if(tuck)return;
  const {rope,patch,line,tack,fasten}=A;
  const red='#b51a16',ochre='#f3a329',wheat='#ffdf95';
  const f=(u,t,h=0)=>[514+88*t+76*(u-.5),-20+171*t-22*(u-.5),
    .027+.052*t+.009*sin(PI*u)+.009*sin(2*PI*t)+h];
  patch(red,(u,t)=>f(u,t),.039,14,27,'knit','红围巾垂片');
  for(const u of [.044,.965])tack('#de5131',t=>f(u,t,.004),23);
  for(const v of [.805,.864,.953])line(v===.864?red:wheat,t=>f(t,v,.005),.0054,14);
  for(let j=0;j<3;j++){
    const y=.739-.123*j,w=.41-.068*j;
    line(wheat,u=>f(.5+(2*u-1)*w,y-.034*(2*u-1)**4,.006),.0069,16);
    for(let k=-1;k<2;k++)line(wheat,u=>f(.5+.46*k*w,y-.113*u,.006),.0041,7);
  }
  line(wheat,t=>f(.5,.377-.069*t,.006),.005,6);
  for(let j=0;j<8;j++){
    const a=(j+.52)/8,x=.5+.345*cos(tau*j/8),y=.17+.097*sin(tau*j/8);
    const [X,Y,h]=f(a,1);
    fasten(red,X,Y,h,.0051);
    line(wheat,t=>f(mix(x,.5,t),mix(y,.174,t),.006),.0049,7);
    rope(ochre,.0091,[[X,Y,h],[X+4,Y+11,h+.003],[X+10,Y+31,h+.002]]);
  }
  for(const t of [.02,.383,.685])fasten(red,...f(.5,t),.006);
}
function swan(A){
  const {strap,line,oval,leaf,bead,fasten,mat,g,at,cut}=A;
  // Keep the two arm openings clear and alternate mountain ridge heights.
  for(const back of [0,1]){
    const spread=back?1.064:.918;
    const sky=(u,t,h=0)=>{
      const a=spread*(2*u-1);
      const top=.955-.29*abs(2*u-1)**5;
      const v=mix(.526,top,t);
      return cut.basis(back?a>0?a-PI:a+PI:a,v,.013+.006*sin(PI*t)+h);
    };
    facing(g,mat('#62b0e1','plush','雪山披肩'),sky,.019,.214,{loop:false,cols:91,rows:9});
    const edge=u=>{
      const x=u*5,k=min(4,Math.floor(x)),p=x-k;
      return .376+(.369+.13*cos(k*PI))*max(0,1-abs(p*2-1))**1.07;
    };
    const peak=(u,v,d=0)=>sky(u,mix(.017,edge(u),v),.011+d);
    const snow=(u,v,d=0)=>peak(u,mix(.507+.42*abs(cos(15*PI*u))**1.421,1,v),.0094+d);
    facing(g,mat('#1d68aa','plush','山体'),peak,.012,.138,{loop:false,cols:150,rows:6});
    facing(g,mat('#fff4e8','velvet','山巅积雪'),snow,.011,.071,{loop:false,cols:180,rows:4});
    cord(g,floss('#e3e9ef'),u=>snow(u,1,.002),.0038,187);
  }
  const water=(u,v,d=0)=>{
    const a=(u-.5)*tau;
    const edge=.407+.023*cos(12*a)-.017*sin(7*a);
    const lip=.609+.024*sin(9*a)-.017*cos(5*a)-.136*sin(a)**8;
    return cut.basis(a,mix(edge,lip,v),.028+.012*sin(PI*v)+d);
  };
  facing(g,mat('#128f95','plush','湖色波浪披片'),water,.026,.154,{cols:175,rows:10});
  cord(g,mat('#78cbdc','plush','雪山滚边'),u=>water(u,1),.012,172,true);
  cord(g,mat('#057880','suede','湖色卷边'),u=>water(u,0),.0092,172,true);
  for(const [u,v,d] of [[.384,.41,.092],[.426,.69,.079],[.533,.562,.085],[.119,.643,.053],[.746,.282,.06]]){
    cord(g,floss('#dafff7'),t=>water(u+d*t,v+.079*cos(PI*4*t),.003),.0053,41);
  }
  for(let j=0;j<2;j++)line('#e1efff',t=>[298+164*t,189+28*j+4*cos(PI*t*6),.0065],.0064,44);
  for(const [x,y,r] of [[236,201,17],[265,182,22],[285,207,21],[311,199,13]]){
    line('#ffc153',t=>[mix(264,x,t),mix(238,y,t),.008],.003,11);
    A.flower(x,y,r,'#ffb329','#fff0c1',.012,6);
  }
  const cream='#fff5dd',fog='#e7ceb1';
  const band=strap('#62bbde',[[323,-24,.031],[385,60,.055],[448,137,.053],[486,176,.052]],24,.039,'#91d6ec','twill');
  for(const u of [.14,.85])A.tack('#d1e7ee',t=>band(u,t,.004),21,.0019);
  oval(cream,515,204,61,37,.027,'#e7d6bc',.04,'plush',-.068,'天鹅包');
  fasten(cream,510,204,.051,.023);
  const neck=mat(cream,'plush','天鹅绒颈');
  cord(g,neck,[[482,206],[467,180],[479,148],[483,125],[465,106]].map(([x,y])=>at(x,y,.052)),.029,31,false,13);
  ball(g,neck,at(463,108,.056),[.046,.037,.038]);
  bead('#402313',461,106,.089,.0076);
  leaf('#ef9b17',453,111,422,121,14,.07,'#ffba21',1,'satin',.44);
  for(let i=0;i<3;i++)leaf(i===0?fog:cream,492+i*4,213+i*3,569-i*8,177+14*i,26,.072+i*.006,fog,6,'plush',.46);
}
function carapace(A,tuck){
  const {patch,tack,line,fasten,oval,mat,g,cut}=A;
  const shell=(u,t,h=0)=>{
    const a=2*u-1,b=t*.575+.425;
    const r=157*sqrt(1-.998*(2*b-1)**2);
    const y=-14+251*t-13*a*a*(1-t);
    const ch=abs(sin(PI*t*4))**.736;
    return [400+a*r,y,.012+(.013+.031*ch)*(1-a*a)+h];
  };
  patch('#d47b37',(u,t)=>shell(u,t),.026,41,49,'suede','绗棉腹片');
  for(const v of [.249,.499,.749])line('#783519',u=>shell(u,v,.003),.0048,56);
  for(const u of [.01,.99]){
    line('#9d4a21',t=>shell(u,t,.002),.006,51);
    tack('#ffac69',t=>shell(u<.5?.047:.953,t,.003),26,.00225);
  }
  line('#712f16',t=>shell(.5,t,.003),.0048,66);
  for(const s of sides)for(const y of [65,165]){
    const x=400+s*(y===65?169:162);
    oval('#cf6d2d',x,y,15,34,.017,'#7c381e',.016,'plush',s*.23,'夹棉侧片');
    fasten('#a05120',x,y,.022,.0086);
  }
  if(tuck)return;
  const edging=(u,t,h=0)=>cut.pos(u,.901+.083*t,.012+.019*sin(PI*t)+h);
  facing(g,mat('#884422','flannel','连帽衫包口'),edging,.023,.061);
  stitch(g,floss('#c97f4c'),u=>edging(u,.231,.003),96,.00236);
}
function flake(A){
  const {line,collar,bead,mat,knot,fasten}=A;
  const ivory='#fff2d8',red='#b51714';
  collar(ivory,'#e2c6a8',159,58,.042,0,'boucle',23);
  A.strap('#b9181b',[[402,27],[400,153],[401,231]],19,.012,'#96201a','plush');
  for(const y of [63,139])knot(400,y,52,red,.041);
  for(const [x,y,r] of [[277,72,24],[340,87,16],[315,151,28],[248,153,13],[523,108,25],[547,166,19],[391,201,13],[468,169,14]]){
    for(let i=0;i<6;i++){
      const a=i*PI/3,arm=(u,s=0)=>[x+r*(cos(a)*u-s*sin(a)),y+r*(sin(a)*u+s*cos(a)),.006];
      line(ivory,t=>arm(t),.0037,8);
      for(const s of sides)line(ivory,t=>arm(.568+.221*t,s*.183*t),.0028,5);
    }
    fasten(ivory,x,y,.008,.004);
  }
  for(const s of sides){
    const x=400+s*94;
    line(ivory,u=>[x-94+188*u,201+4*cos(7*PI*u),.006],.0042,52);
    for(let i=0;i<5;i++)bead(ivory,x+i*37-76,185+3*(i%2),.009,.007);
  }
  for(const s of sides){
    const x=496+15*s,y=92+s*23;
    line('#bf1517',u=>[439+(x-439)*u,24+(y-24)*u,.065-.023*u],.0073,16);
    bead(mat('#e4181c','curls','红绒球'),x,y,.058,.049);
    fasten(red,x,y,.064,.007);
  }
}
function loopTabs(A){
  const {square,tack,fasten,line}=A;
  for(const y of [73,129,182]){
    for(const x of [362,422]){
      const tab=square('#914020',x,y,26,24,.023,'#6b3519',7,'suede');
      tack('#f2bc75',t=>tab(t,.165,.003),5,.002);
      fasten('#ab4d21',x,y,.032,.006);
    }
    line('#dea771',u=>[364+55*u,y-2.66,.046],.0032,13);
  }
}
function pouch(A){
  const {strap,fasten,line,patch,tack,knot,padded,bead}=A;
  strap('#b3502b',[[264,-16],[326,27],[396,77]],35,.013,'#a04723','flannel');
  const lapel=strap('#c26134',[[545,-22],[435,55],[321,143],[236,243]],39,.031,'#954523','flannel');
  for(const u of [.27,.72])tack('#dd9866',t=>lapel(u,t,.004),41);
  const linen='#cca17a',um='#684631';
  const face=(u,t,h=0)=>{
    const a=2*u-1,b=2*t-1;
    return [394+a*(65-24*t)*sqrt(1-.97*b*b),130+108*(1-t),
      .026+.055*sin(PI*t)*(1-a*a)+.007*cos(14*PI*u)*t**2+h];
  };
  patch(linen,(u,v)=>face(1-u,v),.036,30,19,'burlap','织花束口袋');
  fasten(um,395,183,.067,.012);
  for(let k=-2;k<=2;k++)for(let j=-2;j<=2;j++){
    const x=.5+.133*(k+.48*(j%2)),y=.5+.111*j;
    if(x<.139||x>.868)continue;
    line(um,t=>face(x+.068*cos(tau*t),y+.062*sin(tau*t),.002),.0033,14,true);
  }
  for(let j=0;j<7;j++){
    padded('#cfab80',395+(j-3)*12,132,.019,.03,.047,.021,'burlap',.155*(j-3),'袋口抽褶');
  }
  line(um,t=>[362+66*t,145+2*sin(PI*t),.069],.007,16);
  knot(398,145,21,um,.074);
  bead('#d9b279',397,146,.09,.014);
}
function spring(A,tuck){
  const {n,dye,line,strap,knot,cut,g,mat,fasten}=A;
  if(n!==94){
    const cream=n===89?'#f1e4c8':'#efe5cd';
    const p=n===89?[[521,-21],[430,24],[322,77],[282,148],[259,245]]:[[526,-22],[389,42],[312,82],[275,151],[252,243]];
    strap(cream,[[276,-26],[341,12],[398,37]],17,.011,'#ddc8a4','flannel');
    strap(cream,p.map(([x,y])=>[x,y,y>100?.046:.021]),19,.032,'#d9bb93','flannel');
    const x=n===89?324:311;
    knot(x,80,28,dye,.036);
    for(const [dx,dy] of [[-17,-6],[-3,-16],[1,9],[15,0]]){
      A.bead(mat(blend(dye,'#8fbc9f',.177),'flannel','莲子结'),x+dx,80+dy,.045,.0195);
      fasten(dye,x+dx,80+dy,.043,.0046);
    }
    river(A);
    if(n===89){
      fasten(gold,499,47,.041,.006);
      line(gold,t=>[502,13+t*35,.038],.004,12);
    }
  }
  if(tuck)return;
  const wide=n===94;
  const front=(u,v,h=0)=>{
    const a=tau*(u-.5),k=cos(a);
    const t=(wide?.794:.925)+(wide?.2:.067)*v;
    const p=cut.basis(a,t,.014+(wide?.042:.016)*sin(v*PI)+h);
    if(wide)p[1]-=.031*max(k,0)**51*(1-.4*v);
    return p;
  };
  facing(g,mat(wide?'#49ada6':dye,wide?'plush':'flannel',wide?'风帽卷边':'对襟领边'),front,wide?.044:.019,wide?.126:.054,{cols:106,rows:9});
  stitch(g,floss(blend(dye,milk,.31)),u=>front(u,.154,.0026),120,.0022);
}

function river(A){
  const {n,line,leaf,square,oval,bead,fasten}=A;
  if(n===89){
    const blue='#25498e',white='#f3eed6';
    oval('#ecf3f0',504,82,42,48,.025,'#d8951e',.007,'satin',0,'水滴胸章');
    fasten(gold,504,82,.029,.006);
    for(const s of sides){
      line(blue,t=>[504+s*(6+14*t**3),106-33*t,.034],.0067,11);
      bead(blue,504+s*16,67,.035,.008);
    }
    line(blue,t=>[504,102-29*t,.035],.0047,8);
    bead(blue,504,58,.035,.0087);
    for(let j=0;j<12;j++){
      const x=346+j*12,h=[17,38,51,25,29,19,14,27,23,37,29,16][j];
      square(j%2?'#659c95':'#77a9a4',x,182-h/2,11,h,.007,white,1,'linen',0,.002,'城墙线绣');
      if(j%4===2)line(white,t=>[x,181-h-9*t,.009],.0027,6);
    }
    for(let j=0;j<4;j++){
      const flow=t=>[208+387*t,184+15*j+5.46*cos(tau*6.43*t+.37*j),.014+j*.001];
      line('#509da0',flow,.013,104);
      line('#e5eddf',t=>{const [x,y,z]=flow(t);return [x,y-1.9,z+.011]},.0048,104);
    }
    for(const [x,y,w,r] of [[326,168,27,-27],[532,149,31,-36]]){
      line('#c8a75d',t=>[x+r*t-10*sin(PI*t),mix(y,237,t),.033],.0058,17);
      for(let i=-2;i<=2;i++)leaf('#fff5df',x,y,x+w*sin(.66*i),y-w*(.27+cos(.66*i)),18,.028+(2-abs(i))*.006,'#dfac50',0,'satin');
      line('#c5914c',t=>[x+w*(2*t-1),y-6+9*sin(PI*t),.046],.004,16);
    }
  }else{
    for(let j=0;j<5;j++){
      for(let col=0;col<6;col++){
        const x=226+67*col+14*(j%2),y=181+j*14-23*sin(PI*col/5);
        const crest=(u,t)=>[x-33*cos(PI*u),mix(y+1,y-30*sin(PI*u),t),.003+.006*j];
        A.patch('#427db4',crest,.008,14,5,'jersey','波纹贴绣');
        for(let i=0;i<3;i++){
          const r=33-11*i;
          const f=t=>[x-r*cos(PI*t),y-r*.89*sin(t*PI),.006+.006*j+.001*i];
          line('#4388b7',f,.0067,21);
          line('#f5eee3',t=>{const [x,y,z]=f(t);return [x,y,z+.005]},.00369,21);
        }
      }
    }
    for(const k of [-1,1]){
      const tip=k===1?[563,160]:[372,172],x=459+22*k;
      leaf('#729439',x,197,...tip,51,.039,'#435d2a',-6*k,'velvet',.56);
      for(let j=1;j<7;j++){
        line('#98ac46',t=>[mix(x,tip[0],t),mix(202,tip[1],t)+sin(PI*t)*(j-3.5)*7,.047],.00284,19);
      }
    }
    line('#70892e',t=>[456+9*sin(PI*t)-36*t**3,166+t*69,.049],.0099,29);
    fasten('#698b31',420,235,.051,.0074);
    fasten('#698b31',536,167,.038,.0063);
    for(const [x,y,w,h] of [[389,128,31,.025],[539,119,33,.025],[402,84,42,.038],[518,76,38,.038],[461,54,51,.045],[427,95,35,.054],[493,96,39,.054],[461,81,46,.067]]){
      const f=leaf('#f2a8b0',461,166,x,y,w,h,'#ffe9d5',0,'satin',.7);
      for(const u of [0,1]){
        line('#d75775',t=>f(u,t,.0025),.00555,23);
        line('#ffe5d8',t=>f(u===0?.1:.9,t,.005),.00368,23);
      }
      fasten('#ee8f9a',461,163,h,.006);
    }
  }
}


function oven(A){
  const {line,tack,button,patch,leaf,oval,pocket,bead}=A;
  // Shape the apron from a continuous bib. The undershirt shows at
  // both sides and the pocket conceals the bottom of the brick arch.
  const bib=(u,v,h=0)=>[400+(u-.5)*(279+82*v+16*sin(PI*v)),53+191*v+4*sin(PI*u),
    .015+.006*sin(PI*u)+.004*sin(17*u+5*v)*sin(PI*v)+h];
  patch('#e0a86e',(u,v)=>bib(u,v),.022,44,25,'canvas','双线帆布围裙');
  for(const u of [.026,.974])tack('#ffe6b6',v=>bib(u,v,.004),23);
  for(const v of [.052,.953])tack('#ffda99',u=>bib(u,v,.004),39);
  line('#f3ca8d',t=>bib(t,.002,.002),.0074,42);
  for(const x of [277,523]){
    const tab=A.square('#d99b5f',x,50,39,71,.025,null,13,'twill');
    for(const u of [.144,.856])tack('#f3c489',t=>tab(u,t,.003),9);
    button('#c37135',x,65,.033,.044,'#673417','suede');
  }
  // Nine separately outlined wedge-shaped fabric bricks.
  const arch=(t,r=.5,d=0)=>{
    const a=PI*(1-t);
    return [400+(46+27*r)*cos(a),176-(33+26*r)*sin(a),.035+d];
  };
  oval('#833324',400,176,47,34,.026,null,.005,'suede');
  oval('#c8421e',400,179,37,28,.031,null,.002,'velvet');
  for(let i=-2;i<=2;i++){
    const x=400+11*i;
    leaf(i%2?'#ffb62b':'#ed7818',x,179,x+3,154+i*i*2,13,.034,null,3);
  }
  patch('#c36837',(u,v)=>arch(u,1-v),.016,45,8,'suede','砖红拱纹');
  for(const r of [.028,.993])line(r<.5?'#853b26':'#af4f2c',t=>arch(t,r,.004),.0054,37);
  for(let j=0;j<=9;j++)line('#8f4329',t=>arch(j/9,t,.0027),.0039,7);
  for(let j=0;j<9;j++)tack('#edab72',t=>arch((j+.14+.72*t)/9,.81,.003),3,.0021);
  pocket('#e6b782',400,172,294,65,.043,'#fff0c5',.086);
  for(const s of sides){
    line('#415c4c',t=>[400+s*118*t,210+4*sin(tau*t),.061],.0059,26);
    for(const sign of sides)leaf('#4f7367',400+s*57,210,400+s*34,210+sign*17,9,.062,'#879783',3);
  }
  for(const x of [294,400,506]){
    const y=x===400?214:209;
    for(let k=-2;k<=2;k++)leaf(k%2?'#ce4326':'#ae2815',x,y,x+k*9,y-22+k*k*2,10,.065-abs(k)*.001,'#ed8151');
    bead('#f3b334',x,y,.068,.0089);
  }
}
function peony(A){
  const {g,cut,mat,flower}=A;
  for(const s of sides){
    const drape=(u,t,h=0)=>{
      const rise=sin(t*PI),x=.095+.712*t,y=.811-.339*t+.124*rise+.02*sin(3*PI*u)*t;
      return [s*x,y+.113*(u-.5)*(.273+.727*min(1,6*t))+.019*sin(4*PI*t),.486-.37*t*t+.019*rise+.01*sin(PI*u)+h];
    };
    cord(g,floss('#96b04e'),[A.at(400+s*35,35,.059),drape(.46,.023),drape(.46,.137)],.0103,9);
    const silk=mat('#b4c963','gauze','牡丹披帛');
    facing(g,silk,(u,t,h)=>drape(s<0?u:1-u,t,h),.009,.117,{cols:9,rows:34,loop:false,radial:false});
    for(const u of [.054,.933])cord(g,floss('#89a542'),t=>drape(u,t,.002),.004,36);
  }
  for(let i=-2;i<=2;i++){
    const a=.393*i;
    const panel=(u,v,h=0)=>{
      const t=1-v,x=a+(u-.5)*.396;
      return cut.basis(x,.079+.471*v+.077*cos(a)*v,.021+.013*sin(PI*u)+.004*sin(PI*t)+h);
    };
    const c=i%2?'#f3a838':'#ffd164';
    facing(g,mat(c,'satin','百褶缎裙'),panel,.018,.25,{cols:11,rows:10,loop:false});
    for(const u of [.035,.963])cord(g,floss('#ffc664'),t=>panel(u,t,.004),.0037,14);
    stitch(g,floss('#fff1bc'),t=>panel(t,.046,.003),14,.00215);
    if(i%2===0){
      const x=400+78*i,y=191-.97*i*i;
      flower(x,y,i?43:58,'#ffb3ac','#ffb31d',.044,9);
      flower(x,y,i?27:37,'#f69094','#ffcd42',.053,7);
    }
  }
  corolla(A,400,47,.092,.151,[['#f9afac',13,1,.31,.014,.056],['#ee6784',11,.87,.336,.149,.083],['#e52d56',10,.66,.247,.309,.131],['#ff6993',8,.486,.256,.443,.077]],'#fabc34','velvet',-.143);
}
function satinApron(A){
  const {patch,line,tack,strap}=A;
  for(const s of sides){
    const band=strap('#fff3df',[[400+s*114,-10],[397+s*45,11],[398-s*5,34]],27,.015,'#edc1a4','linen');
    line('#bf1818',u=>band(.227,u,.004),.0066,18);
    for(const j of [0,1]){
      const x=400+s*(132+j*9);
      tack('#f4cf98',u=>[x+s*33*u,36+188*u,.012],21);
    }
  }
  const apron=(u,v,h=0)=>[400+(u-.5)*(271+108*v),24+221*v+5*sin(u*PI),
    .018+.011*sin(PI*u)+.005*sin(24*u+4*v)*sin(PI*v)+h];
  patch('#d49743',(u,v)=>apron(u,v),.023,41,20,'satin','金色围裙');
  for(const v of [.041,.928,.969])tack('#ffe6b2',t=>apron(t,v,.004),39);
  for(const u of [.02,.98])tack('#ffdc9f',t=>apron(u,t,.004),26);
  const f=(u,v,h=0)=>[400+(u-.5)*(268+23*v),106+113*v+13*sin(PI*u)+4*cos(4*u)*v,
     .047+.015*sin(PI*u)+.012*sin(3*PI*u+3*v)*sin(PI*v)+.012*sin(18*u+5*v)*sin(PI*v)+h];
  patch('#e5ab59',(u,t)=>f(u,t),.027,40,16,'satin','斜裁大贴袋');
  line('#f5d493',u=>f(u,.004,.004),.0076,35);
  for(const v of [.077,.926])tack('#ffeabc',t=>f(t,v,.004),36);
  for(const u of [.038,.962])tack('#ffe1a3',t=>f(u,t,.004),15);
  for(const u of [0,1])A.fasten('#e2ae66',...f(u,.03),.008);
}
function glaze(A){
  const {strap,leaf,line,patch,flower}=A;
  // The brightly glazed horse is held in front of the costume. Match the
  // green and amber patches that are visible between its feet.
  const bib=(u,v,h=0)=>[400+(u-.5)*(246+48*v),-13+167*v,.019+.009*sin(u*PI)+h];
  patch('#276047',(u,t)=>bib(u,t),.023,35,22,'velvet','翡翠色绒面襟');
  for(const s of sides){
    const edge=(u,t,h=0)=>[400+s*(123+21*t+26*(u-.5)),t*159-12,.031+.007*sin(u*PI)+h];
    patch('#733123',(u,t)=>edge(s===1?u:1-u,t),.021,7,18,'flannel','褐色绲带');
    for(const u of [.168,.813])line('#eb9c32',t=>edge(u,t,.004),.0046,19);
    strap('#f1ba4b',[[400+s*114,-16],[399+s*56,28],[400,41]],13,s===1?.031:.041,'#b26920','satin');
    for(let k=0;k<3;k++){
      const x=400+s*(76+28*(k%2)),y=57+31*k;
      leaf('#ee922e',x,y,x-s*23,y+25,15,.036,'#ffda6b',s*2);
      leaf('#ecc966',x,y,x+s*4,y+20,13,.039,'#ffdcb0');
    }
  }
  flower(400,105,73,'#eca728','#f5cc66',.039,9);
  flower(400,105,58,'#d25d22','#ee9d1b',.05,8);
  flower(400,105,29,'#f78d28','#ffcb49',.059,7);
}
function quilted(A){
  const {front,bead,loop,collar,line,fasten,tack}=A;
  const khaki='#535528';
  collar(khaki,'#373c1c',155,41,.019,0,'flannel',12);
  const tape=front('#494c20','#383914',401,52,.018,-18,255);
  for(const u of [.078,.928])tack('#787d46',t=>tape(u,t,.002),34);
  for(const y of [56,124,192]){
    fasten('#86501d',400,y,.039,.0063);
    const disk=solid('#d79831',.35,.35),shine=solid('#ffde72',.378,.28);
    bead(disk,400,y,.043,.036);
    loop(shine,400,y,14.1,15.8,.061,.0043);
    const star=t=>{
      const a=t*tau-PI/2,r=11-5.5*abs(sin(PI*t*5));
      return [400+r*cos(a),y+1.13*r*sin(a),.072];
    };
    line(shine,star,.0043,31,true);
    bead('#ffcf61',400,y,.072,.0076,.3);
  }
  for(const s of sides){
    const x=s<0?282:519;
    for(const d of sides){
      fasten('#ba1114',x+26*d,17+6*d*s,.061,.0054);
      line('#aa0f18',t=>[x+26*d,7+6*d*s+27*t,.061],.0076,8);
    }
    for(const y of [16,32])line('#cc1a1c',t=>[x+(2*t-1)*26,y+(t-.5)*12*s,.061],.0072,8);
  }
}

// Parallel strands follow the centre of the knot, turning into the cloth
// at the ends. The highlight twists around the seam, too.
function twist(A,path,turns,r,tone,bright){
  for(let i=0;i<3;i++){
    A.line(i===1?bright:tone,t=>{
      const [x,y,z]=path(t),a=tau*(i/3+t*turns);
      const [u,v]=path(max(0,t-.002)),[p,q]=path(min(1,t+.002)),d=Math.hypot(p-u,q-v);
      const pad=r*404*cos(a)/max(.0001,d);
      return [x-(q-v)*pad,y+(p-u)*pad,z+r*.94*sin(a)];
    },r,turns*9);
  }
}
function festival(A){
  const {strap,line,patch,leaf,flower,bead,fasten,tack,oval}=A;
  const bronze='#c78832',brass='#ffd475',cream='#fff2c2',ruby='#bf2118';
  const cross=(u,t,h=0)=>[400+(u-.5)*(138-113*t),-19+83*t,.012+h];
  patch('#fae0b1',cross,.013,17,13,'satin','米色内衬');
  for(const s of sides){
    const height=s<0?.022:.041;
    const band=strap('#331b12',[[400+s*123,-15],[400+s*28,43],[400-s*32,98]],55,height,brass,'brocade');
    for(const u of [.31,.967])line(brass,t=>band(u,t,.002),.0043,21);
    const trim=strap(ruby,[[400+s*106,-19],[400+s*24,32],[400-s*47,88]],32,height+.009,brass,'brocade');
    for(let k=0;k<5;k++){
      const [x,y,z]=trim(.5,(k+.51)/5,.008);
      flower(x,y,19,k%2?'#f8b955':'#e9a544','#ffd68e',z,6);
    }
    // Wide sloping laps with their hem facing visible at the turn.
    const path=[[400+s*8,120],[400+s*64,186],[400+s*167,237]];
    const lap=strap(s<0?'#452117':'#ab1f14',path,56,.022,bronze,'brocade');
    for(const t of [.199,.852])line('#fcce7e',v=>lap(t,v,.004),.0049,28);
    line('#e22c1f',v=>lap(s<0?.12:.88,v,.01),.016,30);
    for(let i=0;i<6;i++){
      const mid=lap(.48,(i+.43)/6,.012);
      flower(mid[0],mid[1],i%2?23:17,brass,bronze,mid[2],5);
    }
    for(const [x,y] of [[139,31],[164,72],[150,112],[170,151],[187,204],[121,163]]){
      const at=400+x*s;
      flower(at,y,23,bronze,brass,.013,6);
      for(const j of sides)leaf(brass,at,y+9,at+11*j,y+14,5,.014);
    }
  }
  const sash=(u,v,h=0)=>[401+(u-.5)*259,57+65*v+6*sin(PI*u),.055+.007*sin(PI*v)+h];
  patch('#d49b4c',sash,.037,37,12,'brocade','金缎宽腰封');
  for(const v of [.12,.864])tack(cream,u=>sash(u,v,.005),33);
  for(const s of sides){
    const silken=(u,v,h=0)=>[400+s*(8+114*u-9*cos(PI*v)**4),84+(v-.5)*(27+72*u)+8*sin(PI*u),
      .065+.032*sin(PI*u)+.009*sin(5*v*PI)+.014*u+h];
    patch(s<0?'#c68531':'#ecb763',(u,v)=>silken(s<0?1-u:u,v),.018,21,17,'brocade','织金折扇结');
    for(const v of [.021,.238,.477,.692,.964])line(v===.477?bronze:cream,t=>silken(t,v,.003),.0039,23);
    fasten(bronze,...silken(.78,.47),.0068);
    twist(A,t=>[400+s*(10+91*sin(PI*t)**1.12),90+21*sin(tau*t)-8*sin(PI*t),.119+.011*sin(tau*t)],20,.0069,'#bb7918','#ffd465');
    for(const j of [0,1]){
      const x=400+s*(j?89:26),y=j?151:157;
      const thread=j?'#f5cf8c':s<0?'#aa1318':'#dfa026';
      twist(A,t=>[400+s*(8+(j?81:18)*t),93+(y-93)*t-16*j*sin(PI*t),.125-.05*t*t],j?13:9,.0062,'#d98624','#ffcb5d');
      for(let k=0;k<3;k++)bead(j?'#ffebbf':'#f6bb43',x,y-12+k*6,.08,.015,.28);
      fasten(bronze,x,y,.082,.0062);
      for(let k=-6;k<=6;k++){
        line(k%3?thread:blend(thread,milk,.26),t=>[x+k*(1.57+2.03*t)+s*7*t,y+(j?42:55)*t+cos(k*2),.082+.008*sin(k+3*t)],.00555,9);
      }
      line('#a96a1d',t=>[x-13+27*t,y+3,.098],.0058,9);
    }
  }
  for(let i=-1;i<=1;i++)oval(i===0?'#ebae4d':'#d89638',400+i*13,88,11,19,.122,brass,.022,'satin',-.19);
  fasten('#d69127',400,88,.136,.014);
}
function pagoda(A){
  const {patch,strap,bead,fasten,tack,line,flower,cut,g,mat}=A;
  const dark='#235777',jade='#238788',orange='#b33322',gold='#efbd64';
  // Keep the small town emblem and the original embroidered skirt below.
  const top=(u,v,h=0)=>[400+(u-.5)*(372+19*v),-17+153*v+4*cos(tau*u),.014+.006*sin(u*PI)+h];
  patch(jade,(u,v)=>top(u,v),.019,42,18,'brocade','蓝绿织锦上襦');
  for(let k=0;k<2;k++)for(let j=-3;j<=3;j++){
    const x=400+50*j,y=42+k*52;
    for(const s of sides){
      const path=t=>[x+(t-.5)*51,y+s*25*(1-abs(1-2*t)),.024];
      line(orange,path,.0147,18);
      line(gold,t=>[path(t)[0],path(t)[1],.038],.0035,17);
    }
    A.square('#e87736',x,y,16,16,.024,'#ffda7c',1,'satin',PI/4);
    bead('#e1af51',x,y,.03,.0066);
  }
  for(const s of sides){
    const seam=strap(gold,[[400+133*s,-18],[400+166*s,22],[400+s*181,79]],26,.037,'#ad692b','brocade');
    for(const u of [.341,.61])line('#ffdf9b',t=>seam(u,t,.004),.0044,13);
    const wing=(u,v,h=0)=>[400+s*(10+77*u-4*cos(PI*v)**4),28+(v-.5)*(26+44*sin(PI*.812*u)),.058+.014*sin(PI*u)+.013*cos(4*v*PI)*u+h];
    patch('#214672',(u,v)=>wing(s<0?1-u:u,v),.028,14,14,'brocade','靛蓝蝴蝶结');
    for(const v of [.061,.277,.503,.704,.937]){
      tack('#97c4cc',t=>wing(t,v,.003),11,.0025);
      for(let j=0;j<4;j++){
        const [x,y,z]=wing(.15+.227*j,v,.003);
        bead(v===.503?gold:'#e5d9c2',x,y,z,.0049);
      }
    }
    fasten(dark,...wing(.684,.571),.007);
  }
  const knot=A.square('#23466f',400,26,34,42,.082,'#83a4b2',7,'brocade');
  for(const u of [.24,.77])tack('#fbdd94',t=>knot(u,t,.003),7);
  fasten(dark,400,24,.074,.008);
  // Alternate small woven panels at the side and back of the skirt.
  for(let i=0;i<25;i++){
    const h=(u,t,d=0)=>{
      let a=1.067+(.989*u+i)*(tau-2.134)/25;
      if(a>PI)a-=tau;
      return cut.basis(a,.056+.145*t,.014+.008*sin(PI*u)+d);
    };
    const c=['#e0636d','#f7bd4b','#217e80','#fece94','#f5dfae'][i%5];
    facing(g,mat(c,i%2?'brocade':'floss','拼色裙边'),h,.018,.084,{cols:7,rows:6,loop:false});
    for(let j=1;j<6;j++)cord(g,floss(blend(c,ivory,.126)),t=>h(j/6,t,.004),.0034,9);
  }
  for(const v of [131,202]){
    for(const s of sides){
      const seam=t=>{
        const a=tau*(t-.5),vf=256-v-s*3-4*cos(4*a);
        return cut.basis(a,vf/288.25,.009+.011*max(0,cos(a))**4);
      };
      cord(g,floss('#edb553'),seam,.0074,168,true);
    }
  }
}
function coffee(A){
  const {line,strap,patch,tack,fasten}=A;
  const c='#211d1b',edge='#433936',metal=solid('#c9ad96',.41,.57);
  const inset=(u,v,h=0)=>[400+(u-.5)*(91+126*(1-v)**4+9*v),-18+253*v,.012+.004*sin(u*PI)+h];
  patch('#f7e7d7',(u,v)=>inset(u,v),.016,19,28,'rib','奶白罗纹内搭');
  for(const v of [.064,.924])line('#f1dcc8',t=>inset(t,v,.003),.0074,18);
  for(const s of sides){
    const lap=t=>[400+s*(49+64*(1-t)**4+9*t),-17+261*t,.023];
    const f=(u,t,h=0)=>[lap(t)[0]+(u-.5)*22,lap(t)[1],.018+.007*sin(u*PI)+h];
    patch(c,f,.022,6,24,'canvas','帆布马甲前襟');
    for(const u of [.157,.85])tack(edge,t=>f(u,t,.004),27,.0025);
  }
  const strapPath=[[535,-14],[449,72],[355,141]];
  strap('#282524',strapPath,36,.056,'#433c39','canvas');
  const ring=t=>[353+22*cos(t*tau)+5*sin(t*tau),145+16*sin(t*tau)-9*cos(t*tau),.07];
  line(metal,ring,.0052,32,true);
  fasten(c,339,157,.067,.0082);
  strap('#221f1f',[[305,194],[321,167],[344,152]],26,.052,edge,'twill');
  const necklace=t=>[264+191*t,-12+114*t+8*sin(t*PI),.035];
  chain(A,metal,necklace,14,.0054,6);
}


function wall(A){
  const {strap,patch,line,rope,bead,fasten,tack}=A;
  const teal='#15384c',light='#f9e5b9';
  strap('#183749',[[305,-13],[353,12],[391,30]],26,.014,'#386076','flannel');
  const lap=strap(teal,[[501,-14],[389,34],[271,97]],26,.033,'#e2cd9e','flannel');
  line(light,t=>lap(.934,t,.003),.0042,24);
  for(const s of sides){
    rope(teal,.011,[[281,87],[281+s*29,79],[281+s*34,93],[281+s*19,94],[281,87]],.045);
    line(teal,t=>[282+s*5+(3+s*2)*t,87+68*t,.041],.0078,12);
  }
  fasten(teal,281,86,.055,.0092);
  bead(teal,281,88,.055,.019);
  const pouch=(u,v,h=0)=>{
    const b=(v*2-1)*.985,across=2*u-1;
    const half=(75+16*b)*sqrt(1-b*b);
    const d=.037+.041*(1-b*b)*(1-across*across)+.004*sin(11*PI*u)*(1-v)**3;
    return [298+half*across+9*v,148+97*v,d+h];
  };
  patch(teal,(u,t)=>pouch(u,t),.025,33,33,'velvet','城墙绣袍香囊');
  for(const u of [.03,.97]){
    line('#24515e',t=>pouch(u,t,.002),.0062,38);
    fasten(teal,...pouch(u,.52),.0082);
  }
  tack('#39606c',t=>pouch(t,.948,.004),20);
  line(teal,t=>pouch(t,.067,.012),.0098,17);
  const peak=(u,t,h=0)=>pouch(.635+(u-.5)*(.012+.463*t),.281+.553*t,.006+h);
  patch('#3e625e',(u,v)=>peak(u,v),.011,14,14,'brocade','山峰贴绣');
  for(const u of [.011,.989])line(light,t=>peak(u,t,.004),.0051,17);
  line(light,t=>pouch(.247+t*.643,.835+.039*sin(t*10),.006),.0054,23);
  line(light,t=>pouch(.167+.179*t+.049*sin(PI*3*t),.617+.076*cos(PI*2*t),.007),.0047,24);
  for(let j=0;j<6;j++)line(light,t=>pouch(.824+.066*t*cos(j*PI/3),.477+.079*t*sin(j*PI/3),.008),.0034,5);
  for(const [x,y] of [[285,137],[280,151]]){
    fasten('#114058',x,y,.068,.006);
    bead('#edbb7d',x,y,.076,.018,.33);
  }
  for(let i=-6;i<=6;i++){
    line(i%2?'#21516c':'#267b90',t=>[280-21*t+i*(.86+t*1.71),155+50*t+1.5*sin(i*3),.086+.004*cos(11*t+i)],.0051,9);
  }
}
function uniform(A){
  const {line,strap,front,bead,loop,patch,fasten,tack,pocket}=A;
  const blue='#1e3170',lip='#efae29';
  const tape=front('#182865','#304787',380,68,.013,-9,244);
  line(lip,t=>tape(.035,t,.004),.013,28);
  tack('#fed059',t=>tape(.949,t,.004),29);
  strap('#f8b428',[[236,-21],[255,-9],[347,70],[455,144]],23,.037,'#bf7b15','twill');
  A.sling('#eca926',[246,-12],[568,143],22,'#ffdb71','twill',.037);
  for(const [x,y,r] of [[246,-11,1],[567,143,-1]]){
    const tape=A.square('#d99c27',x,y,27,31,.055,'#ffca51',3,'twill',r*.737);
    fasten('#e29c23',x,y,.052,.012);
    for(const v of [.18,.82])line('#ffca58',t=>tape(t,v,.007),.0042,8);
  }
  pocket(blue,276,148,112,86,.019,'#f0ab38',.136);
  const flap=(u,v,h=0)=>[277+116*(u-.5)*(1-.089*v**4),144+40*v+4*sin(PI*u)*v,.042+.009*sin(u*PI)+h];
  patch(blue,(u,t)=>flap(u,t),.018,18,7,'twill','金线翻袋盖');
  tack(lip,t=>flap(t,.91,.004),16);
  const bronze=solid('#d99734',.41,.37),shine=solid('#ffdc7c',.37,.31);
  for(const [x,y,z] of [[277,169,.069],[382,49,.039],[382,126,.038],[382,196,.039]]){
    fasten('#a77626',x,y,z,.009);
    bead(bronze,x,y,z,.031);
    loop(shine,x,y,11.3,13.1,z+.015,.0038);
  }
}
function trail(A){
  const {loop,patch,line,tack}=A;
  const brass=solid('#c7996a',.54,.3);
  // Matching gold outlines round the two surviving marks on the left.
  for(const [x,y,w,h,m] of [[256,60,41,22,'#e4b35b'],[253,155,37,33,'#e6a342']]){
    loop(m,x,y,w,h,.008,.0045,.012);
    tack('#f8d3a4',t=>[x+(w-3)*cos(tau*t),y+(h-3)*sin(tau*t),.007],27,.0021);
  }
  for(const s of sides){
    // Follow the two halves of the open zipper in the original reference.
    const rail=t=>[389+s*(32+7*t**2+3*(1-t)**3),44+156*t,.011];
    const tape=(u,t)=>[rail(t)[0]+(u-.5)*19,rail(t)[1],.009];
    patch('#242d4b',tape,.012,5,21,'twill','拉链带');
    line('#30323e',rail,.012,26);
    if(s===1){
      const [x,y]=rail(.03);
      A.square('#795236',x,y,14,21,.024,'#a47740',4,'suede');
      A.loop(brass,x,y+14,5.1,13,.034,.0041);
      A.fasten('#d4a666',x,y,.035,.0043);
    }
    for(let j=0;j<25;j++)line(brass,t=>{
      const [x,y,z]=rail(j/24);
      return [x-9*s*t,y+t*1.071,z+.006];
    },.0046,5);
  }
}


function hibiscus(A){
  const {line,strap,patch,leaf,bead,flower,button,tack,fasten}=A;
  const navy='#113f8b',cobalt='#1858b4',white='#fff2e1',sun='#fdc541';
  const under=(u,v)=>[400+(u-.5)*(116-111*v),-22+72*v,.015];
  patch('#f7e6cf',under,.016,16,13,'jersey','领口内搭');
  strap('#104292',[[495,-11],[397,55],[393,162],[435,242]],25,.017,'#326cb9','jersey');
  strap('#124390',[[296,-13],[361,25],[395,58]],15,.012,'#356fb6','jersey');
  for(const s of sides){
    const point=(u,v,h=0)=>{
      const tip=65-55*abs(2*u-1);
      return [400+s*(9+143*u+7*v),-19+(tip+19)*v,.027+.012*sin(PI*u)+.004*sin(PI*v)+h];
    };
    patch(cobalt,(u,v)=>point(s<0?1-u:u,v),.031,24,7,'jersey','尖翻领');
    line(navy,t=>point(t,.972,.004),.0087,32);
    tack('#5c8fce',t=>point(t,.78,.004),19);
    fasten(cobalt,...point(.509,.86),.009);
    bead('#ffeeab',400+93*s,43,.049,.0091);
    const x=s<0?291:511,y=s<0?113:126,c=s<0?'#ffb331':'#2f6aa1';
    for(let i=0;i<5;i++){
      const a=i*tau/5+(s>0?.2:.29),r=51+6*sin(2*i);
      const petal=leaf(white,x,y,x+cos(a)*r,y+sin(a)*r,31,.019,null,5,'satin',.53);
      for(const v of [.31,.5,.69])line(v===.5?c:'#e3cba9',t=>petal(v,t*(v===.5?.531:.792),.003),v===.5?.0039:.0024,12);
    }
    const stem=t=>[x-22*s*t,y+27*s*t,.031+.004*t];
    line(c,stem,.0058,11);
    bead(sun,...stem(1),.011);
    for(let j=0;j<4;j++)bead(sun,x-22*s+5*cos(tau*j/4),y+27*s+6*sin(tau*j/4),.034,.0042);
    flower(s<0?252:560,s<0?199:201,55,white,sun,.023,6);
    flower(400+s*156,63,27,s<0?white:sun,s<0?sun:white,.019,6);
    for(const j of [0,1,2]){
      const x=400+s*(127+25*j),y=168+13*cos(1.9*j);
      fasten('#e2a238',x,y,.0049,.0021);
      bead('#f2c260',x,y,.005,.0058);
    }
  }
  flower(352,138,31,'#ffca3f','#ffd97c',.022,5);
  flower(307,194,26,'#eae2d3','#e8ac3d',.017,5);
  for(const y of [84,166])button('#f2ad16',415,y,.038,.039,'#5c461d','twill');
  leaf('#7fcbda',322,232,343,192,17,.013,'#e4f0df',-4);
  leaf('#57b2d3',329,237,358,213,14,.013,'#d8efdf',-4);
  for(let j=-2;j<=2;j++){
    const phi=j*.359;
    leaf(j%2?'#afd4e2':'#76c1d6',470,233,470+49*sin(phi),233-47*cos(phi),17,.014,'#f6e7c8');
  }
}
function shoots(A){
  const {strap,button,line,tack,leaf,loop,fasten,bead,pocket}=A;
  const brass=solid('#e6b879',.45,.34);
  for(const s of sides){
    const x=400+s*133;
    strap('#5c5529',[[400+s*58,8],[400+s*65,87],[400+s*73,216],[400+s*100,229],[400+s*171,226]],17,.016,'#494422','cord');
    button('#d28429',x,52,.041,.026,'#734115','suede');
    pocket(A.mat('#f9e4c2','flannel','奶白贴布袋'),x,108,106,105,.026,'#d6a26a',.201);
    const welt=A.square('#db9651',x,115,108,23,.041,'#bd7736',7,'cord');
    tack('#ffd587',t=>welt(t,.52,.004),14);
    fasten('#d39f54',x,118,.042,.008);
    line('#678228',t=>[x-1+3*sin(t*PI),173+18*t,.052],.0057,10);
    for(const k of sides){
      const c=s===1?'#d99322':'#6a852e';
      const f=leaf(c,x,183,x+k*25,k===s?147:155,19,.044,'#ede08b',k*2,'velvet');
      for(const j of [0,1])line('#a1a53b',t=>f(j,t,.003),.0023,12);
    }
    for(const j of sides)line(brass,t=>[400+s*(19+22*t),43+j*(4+9*t),.039],.0089,9);
    fasten('#81552b',400+s*23,45,.038,.0074);
    for(const j of sides)bead(brass,400+s*40,43+j*14,.041,.0095);
  }
  loop(brass,400,40,25,19,.042,.0077);
  line(brass,t=>[400,36+29*t,.042],.0053,9);
  bead(brass,400,47,.047,.0135);
  fasten('#9b6b35',400,41,.041,.008);
  const field=A.square('#fcf0db',400,147,116,109,.02,'#bd9c71',25,'flannel',0,.006,'绿芽绣片');
  tack('#d3ab7c',t=>field(t,.137,.004),14);
  bead('#b4854c',400,118,.032,.0096,.178);
  for(const j of [-1,0,1]){
    leaf('#4b661e',400,195,400+46*j,j?147:127,29,.033,'#a89e34',3*j,'velvet',.79);
    leaf('#d49a28',400,187,400+31*j,j?158:139,7,.043,'#fae488');
  }
  for(const s of sides)leaf('#727227',400,195,400+s*41,184,12,.032);
  line('#f4d6ab',t=>[341+119*t,222+2*sin(PI*t),.006],.0114,16);
  A.collar('#656536','#4d4e20',173,24,.021,0,'cord',12);
}


function crane(A){
  const {g,mat,at,strap,line,rope,bead,fasten,flower,tack}=A;
  const navy='#153455',blue='#284968',white='#ffefdb',bronze='#6c3a22';
  const jade='#b7cdbe',metal=solid('#b29b85',.47,.37);
  const lap=strap(blue,[[540,-24],[415,7],[311,48]],43,.014,navy,'brocade');
  pileEdge(g,white,t=>at(...lap(.91,t,.011)),25,.0108,.0093);
  for(const s of sides){
    const start=s<0?254:493;
    const edge=t=>[start+s*(21*t+15*t*t),92+140*t,.027+.011*sin(PI*t)];
    line(mat(white,'boucle','雪山襟卷毛芯'),edge,.019,29);
    pileEdge(g,white,t=>at(...edge(t)),13,.0156,.0129);
    line('#1c3150',t=>[edge(t)[0]+s*17,edge(t)[1],.012],.0086,28);
    tack('#a1916a',t=>[edge(t)[0]+s*24,edge(t)[1],.015],18);
    for(const v of [.038,.489,.927])fasten(white,...edge(v),.0085);
  }
  for(const v of [59,77,94]){
    const colour=v===77?'#13304e':'#69361f',light=v===77?'#1f4467':'#995c38';
    const band=A.waist(v,15,colour,colour,'twill',.005);
    for(let j=0;j<3;j++){
      const yarn=mat(j===0?light:colour,'floss','盘腰辫绳');
      cord(g,yarn,t=>{
        const a=tau*(t-.5),r=a*61+j*tau/3;
        return band(a,.5+.274*sin(r),.006+.009*cos(r));
      },.0093,437,true,6);
    }
  }
  flower(482,33,50,jade,'#d3e4ce',.036,6);
  fasten('#61452e',465,78,.078,.012);
  for(const k of [0,1]){
    const clover=t=>[465+(29+8*cos(4*t*tau)-9*k)*cos(t*tau),78+(21+5*cos(4*t*tau)-7*k)*sin(t*tau),.051+.012*k];
    line(metal,clover,.0069,58,true);
  }
  bead(metal,465,78,.069,.025);
  const drop=t=>[460-9*t,98+t*65,.052+.009*sin(PI*t)];
  twist(A,drop,10,.0058,'#41261a','#865538');
  for(let j=0;j<4;j++)bead(j===2?metal:bronze,...drop(.19+j*.175),.015,.29);
  const first=g.children.length;
  for(let k=-8;k<=8;k++){
    line(k%2?'#20466a':'#17385a',t=>[451+k*(.952+1.766*t)+1.43*sin(PI*t),149+84*t+2*sin(k*3),.062+.007*cos(k*.93)+.006*sin(6*t+k)],.00536,13);
  }
  for(const y of [151,158])line('#122b42',t=>[440+22*t,y,.068],.0067,12);
  loosePart(g,first,'tassel',at(451,157,.057),at(451,233,.062));
  fasten('#254668',451,157,.057,.008);
  for(const j of [0,1,2]){
    const y=121+j*31;
    rope('#7c94a6',.0037,[[549,y+5],[561,y-4],[573,y],[582,y-5]],.008);
  }
}
function clouds(A){
  const {line,rope,strap,fasten}=A;
  const cream='#ffdbab';
  for(const s of sides){
    const path=[[400+s*14,40],[400+s*17,145],[400+s*25,208],[400+s*48,232,.016],[400+s*94,242,.013],[400+s*173,248,.005]];
    const bias=strap('#e4b882',path,15,.017,'#fed2a2','velvet');
    for(const u of [.32,.68])line(cream,t=>bias(u,t,.005),.0066,43);
    for(const j of [0,1]){
      const X=400+s*(j?89:117),Y=j?146:174;
      const vine=t=>{
        const a=(j?1:-1)*(t*PI*2.14-PI*.47),r=(j?24:32)*t;
        return [X+s*r*cos(a),Y+r*sin(a),.018];
      };
      twist(A,vine,15,.0068,'#985220','#ca813e');
      for(const t of [.13,.763])fasten('#a95c26',...vine(t),.005);
    }
    for(const k of [0,1]){
      const x=400+s*(k?76:139),y=k?127:178,d=k?-1:1;
      A.leaf('#b56828',x,y,x+s*28*d,y+27*d,16,.016,'#e9a74a',5*d);
    }
    const foot=[[400+s*52,227],[400+s*52,192],[400+s*80,192],[400+s*80,207],[400+s*68,207]];
    rope(cream,.0082,foot,.022,false,25);
    fasten(cream,400+s*78,195,.018,.0075);
  }
}

import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
function grapes(A){
  const {bib,rope,dye,mat,padded,fasten,leaf,line,tack}=A;
  bib(dye,390,59,135,96,'#fff0ce','#ede3cf');
  const stem='#855027';
  rope(stem,.0098,[[497,27,.009],[518,72,.027],[515,124,.029]]);
  rope('#ae7a42',.0094,[[488,88],[511,75],[553,72]],.025);
  const green=leaf('#88903a',515,62,590,136,63,.055,'#eddc91',-13,'flannel',.49);
  for(const s of sides)for(let i=0;i<3;i++)line('#f4e6b0',t=>green(.5+s*t*.391,.12+.205*i+.116*t,.003),.003,9);
  for(const [i,[x,y,z,r]] of [[493,136,.044,.046],[535,124,.046,.051],[518,180,.048,.044],[545,154,.048,.046],[517,144,.086,.041]].entries()){
    const c=['#682058','#72205e','#501443','#59204c','#852867'][i];
    fasten(c,x,y,z,.007);
    padded(c,x,y,r,r*1.06,z,r*.96,'plush',-.2,'绒葡萄');
  }
}
function peach(A){
  const {g,mat,cut:{basis},line,patch,flower,tuft,leaf,fasten,tack,rope,at}=A;
  const ivory='#ffe9cd',jade='#b5b787';
  const cape=(u,t,h=0)=>{
    const a=mix(.028+.263*(1-t)**2,tau-.028-.263*(1-t)**2,u);
    const drop=.158*sin(a)**2+.32*sin(a)**6-.054*cos(a*8)*(1-t);
    return basis(a,mix(.382+drop,.982,t),.025+.085*sin(a)**2*(1-t)+.023*(1-t)+h);
  };
  facing(g,mat(jade,'flannel','玉色短披肩'),cape,.036,.42,{cols:130,rows:13,loop:false});
  const trim=mat(ivory,'boucle','披肩绒边');
  cord(g,trim,t=>cape(t,0,.006),.0145,181);
  for(const u of [0,1])cord(g,trim,t=>cape(u,t,.004),.0136,33);
  for(const s of sides){
    for(let j=0;j<2;j++){
      const c=j?'#edacb0':'#f9cbc6';
      const petal=(u,t)=>[400+s*(j*96+u*119+t*(j?8:22)),mix(-23,34+31*sin(PI*u)**.59-j*17,t),
        .079+.015*sin(PI*t)+.019*sin(u*PI)+j*.003];
      patch(c,(u,t)=>petal(s===1?u:1-u,t),.035,21,9,'plush','扁桃花瓣');
      line('#ffe4d0',u=>petal(u,1),.0061,21);
      for(let i=0;i<5;i++)line('#fbd6c7',t=>petal(.5+(i-2)*.146*(1-.65*t),1-.51*t),.00235,9);
    }
    const x=400+s*132;
    rope('#6a7837',.0047,[[x-45*s,111,.072],[x,94,.079],[x+39*s,69,.091]]);
    leaf('#7a8749',x+s*23,85,x+45*s,87,14,.088,'#f3cf92');
    for(let j=-1;j<=1;j++)flower(x+18*j*s,94-j*7,22+j*3,'#ee9aa3','#ffc765',.098,5);
    line('#dd9550',t=>[400+s*(11+14*t),39+t*81,.101+.007*sin(t*PI)],.0076,18);
    tuft('#ecada7',400+s*25,121,.039,.104);
  }
  flower(400,23,98,'#efb0ad','#df8a35',.136,6);
  for(let i=0;i<7;i++)A.bead('#f3bf62',400+10*cos(i*tau/7),23+11*sin(i*tau/7),.144,.007);
  A.diamonds(214,27,'#bc5335','#f6d38b',['#274e80','#bd272f','#126275','#b62c58'],40);
}
function eggTart(A){
  const {rope,bead,flower,leaf,strap,oval,loop,trim,padded,line,tack,fasten}=A;
  for(const s of sides){
    const x=400+112*s;
    flower(x,156,68,trim,'#efb643',.014,8);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      bead('#f0ac42',x+8*cos(a),156+9*sin(a),.025,.006);
    }
    for(const d of sides){
      const path=[[x,211],[x+d*50,198],[x+d*77,134],[x+d*53,93],[x+d*31,99],[x+d*39,117],[x+d*53,109]];
      rope(trim,.0051,path,.009);
      for(let i=0;i<3;i++)leaf('#22468e',x+d*(23+18*i),205-18*i,x+d*(14+16*i),189-i*19,10,.011);
      rope('#2851a1',.005,[[x,112],[x+13*d,82],[x+d*34,67],[x+d*41,45],[x+d*27,40],[x+d*26,51]],.01);
    }
    for(const d of sides){
      for(let j=0;j<5;j++){
        const a=.206+j*.318,X=x+63*d*cos(a),Y=154+51*sin(a);
        leaf(trim,X,Y,X-12*d*cos(a)-5*d*sin(a),Y-11*sin(a)+5*cos(a),7.8,.013);
      }
      if(d!==s)rope('#2759a4',.0042,[[x+12*d,35],[x+d*38,27],[x+d*56,14],[x+d*82,16],[x+d*78,35],[x+d*65,25]],.011);
      if(d===s)leaf(trim,x+35*d,76,x+49*d,48,12,.012);
      else leaf(trim,x+57*d,67,x+75*d,51,14,.012);
      leaf(trim,x+6*d,223,x+31*d,209,9,.012);
      leaf(trim,x+64*d,166,x+73*d,148,9,.012);
    }
    flower(x,54,37,'#284996','#f4b648',.013,5);
    for(let i=-1;i<=1;i++)A.leaf('#21438e',x,102,x+i*18,72-13*(1-abs(i)),11,.011);
  }
  flower(400,44,53,'#133d9c','#ffc154',.041,6);
  strap('#aa572a',[[263,-21],[329,47],[391,97],[462,155]],23,.036,'#d7864c','canvas');
  A.sling('#aa572a',[263,-21],[563,172],23,'#efb067','canvas',.056);
  const x=508,y=173;
  const crust='#b4622c',golden='#e88d42';
  fasten(crust,x,y,.092,.026);
  oval(crust,x,y,74,77,.071,'#8e4216',.036,'plush',0,'挞皮包身');
  for(let i=0;i<17;i++){
    const a=i*tau/17;
    padded(i%2?golden:'#dd8135',x+61*cos(a),y+62*sin(a),.029,.039,.095,.033,'flannel',a,'挞皮褶');
  }
  oval('#ffcb49',x,y,53,54,.113,'#f3a943',.02,'velvet',0,'蛋黄馅');
  for(const [u,v,w,h] of [[-22,-15,12,9],[15,-21,9,13],[26,10,12,8],[-7,18,10,6],[-33,10,5,4]]){
    oval('#cb6320',x+u,y+v,w+3,h+3,.132,null,.003,'velvet',.45);
    oval('#87351a',x+u,y+v,w,h,.134,null,.003,'velvet',.45);
  }
}
function pony(A){
  const {rope,cross,oval,bead,leaf,knot,tack,trim,square,strap}=A;
  cross(trim,'#965135',36,285,86,'velvet');
  knot(308,118,50,'#56271a',.055);
  const coat='#e4ac6a',mane='#8f3c22',c='#f7d69d';
  rope(mane,.012,[[518,127,.011],[549,127,.012],[560,164,.012],[567,173,.012]]);
  for(const x of [453,521]){
    square(coat,x,175,30,58,.015,c,6,'flannel',-.014,.005,'陶马腿');
    square(mane,x,202,22,7,.019,null,3,'flannel');
  }
  strap(coat,[[453,149],[443,110],[427,88]],42,.018,c,'flannel');
  oval(coat,485,143,53,31,.022,c,.006,'flannel',.04,'陶马胸腹');
  oval(coat,426,89,33,22,.023,c,.003,'flannel',-.47,'陶马头');
  leaf(coat,427,79,427,56,17,.026,c);
  bead(mane,416,87,.031,.0077);
  rope(mane,.004,[[402,95],[412,99],[417,108]],.028);
  rope(mane,.0053,[[424,64],[444,73],[454,87],[468,113]],.024);
  const f=oval('#cd7941',489,126,26,18,.031,'#f9df99',.004,'velvet',0,'马鞍');
  tack(mane,t=>f(t,.77,.004),13,.0026);
  tack(mane,t=>[446+89*t,149+17*sin(PI*t),.027],14,.0027);
}
function garnets(A){
  const {knot,rope,line,oval,leaf,flower,bead}=A;
  knot(400,38,54,'#e7a337',.036);
  for(const side of sides){
    const x=400+side*104,y=148;
    for(let i=-1;i<=1;i+=2){
      const b=t=>[x+i*(67*sin(t*2.28)),y+47-113*t,.012];
      line('#ad6128',b,.0056,22);
      for(let j=0;j<5;j++){
        const [a,d]=b(.12+.17*j);
        leaf(j%2?'#5e7929':'#899046',a,d,a+i*(18+3*sin(j)),d-12+j*1.4,12,.014,'#dcbb62');
      }
      flower(x+i*58,y-48,34,'#d44b29','#f3bf53',.023,6);
    }
    const skin='#c7211a';
    oval(skin,x,y,43,46,.023,'#f29b43',.013,'velvet',0,'石榴绒贴');
    rope('#df5a27',.009,[[x-17,y-39,.03],[x-20,y-52,.03],[x,y-46,.034],[x+14,y-54,.03],[x+10,y-39,.03]]);
    oval('#811314',x,y+7,30,29,.037,'#ed8634',.003,'satin');
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      if(i*i+j*j>5)continue;
      bead((i+j)%2?'#f9b55a':'#ed6226',x+10*i+(j%2)*2,y+10*j+7,.044,.0098);
    }
  }
}

export function route361(A){
  const list=[grapes,peach,eggTart,pony,garnets,seawall,lotus,swallow,boat,waterwheel,eaves,tower,pagoda,abacus,salt];
  return list[A.n-361](A);
}
function seawall(A){
  const {collar,leaf,square,rope,line,bead,patch,oval,button}=A;
  const blue='#344361',stone='#a2a3a1',dark='#565b68';
  collar('#f3e3cd',blue,192,57,.04,true,'twill',21);
  for(const s of sides)leaf('#ffeeda',400+s*6,47,400+s*37,108,34,.057,'#dfbf99',s*9,'velvet',.47);
  square('#fff0d9',400,41,49,38,.069,null,12,'flannel',0,.013,'水手领结');
  for(const i of sides)line('#d7b797',t=>[400+10*i,25+32*t,.082-.009*cos(t*PI)**2],.0034,8);
  const wall=(u,t)=>[190+410*u,147+t*48-19*(2*u-1)**2-8*u,.023+.003*sin(t*PI)];
  patch(stone,wall,.022,56,9,'flannel','长城砖墙');
  for(let i=0;i<23;i++){
    const [x,y]=wall((i+.5)/23,0);
    square(stone,x,y-5,9,12,.019,null,1,'flannel');
  }
  for(const f of [.05,.307,.593,.868]){
    line('#717380',u=>wall(u,f),.0027,37);
    for(let i=0;i<16;i++){
      const a=(i+(f>.45?.25:.75))/16;
      if(f<.8)line('#696f78',t=>wall(a,f+.274*t),.0025,4);
    }
  }
  square(stone,518,138,84,105,.036,'#707381',4,'twill',0,.008,'老龙头城楼');
  square('#3c4450',518,157,22,45,.048,null,9);
  for(let i=-1;i<=1;i++)square(blue,518+i*22,115,9,16,.049,null,4);
  for(const y of [95,130])square('#858589',518,y,87,8,.05,'#d1c3af',1);
  rope('#646b78',.0091,[[470,88],[518,68],[563,88]],.043);
  // The wave layers return to the centre-back seam. A broad overlap
  // prevents gaps at the troughs, especially around the curved sides.
  for(let j=0;j<4;j++){
    const shade=['#445f73','#fcf0db','#7897ab','#425f77'][j];
    const fn=(u,t,d=0)=>{
      const a=tau*(u-.5),front=max(0,cos(a))**3;
      const rise=.026*sin(9*a+.57*j)+.006*cos(16*a+j*.62);
      const v=.078+(3-j)*.047+(j===3?.038:.074)*t+.011*front+rise*(.4+.6*t);
      return A.cut.basis(a,v,.011+.043*front+.006*j+.004*sin(t*PI)+d);
    };
    facing(A.g,A.mat(shade,'twill','水波绣'),fn,.015,.066,{cols:186,rows:6});
    cord(A.g,floss(j%2?'#688aa8':'#efe5d4'),t=>fn(t,1,.004),.0055,220,true);
  }
  for(const x of [253,497,372])for(let i=0;i<7;i++){
    const X=x+9*i,Y=189-11*sin(i*PI/6);
    A.fasten(milk,X,Y,.058,.006);
    bead(milk,X,Y,.058,.011+abs(.004*cos(i)));
  }
}
function lotus(A){
  const {g,mat,strap,oval,bead,cut:{basis},rope}=A;
  for(let j=0;j<2;j++){
    const petals=13-j,shade=j?'#efbeb0':'#e8ada1';
    for(let i=0;i<petals;i++){
      const start=(i+j*.5)*tau/petals;
      const form=(u,t,d=0)=>{
        let a=start+(u-.5)*tau/petals*(1.124+.18*t);
        if(a>PI)a-=tau;
        const bottom=.03+j*.112+.174*abs(2*u-1)**2.28+.007*sin(3*a);
        return basis(a,bottom*(1-t)+(.417+.07*j)*t,.014+.021*j+.013*sin(PI*u)*(1-t)-t**3*(.02+.023*j)+d);
      };
      facing(g,mat(shade,'gauze','叠荷瓣'),form,.016,.21,{cols:12,rows:10,loop:false});
      cord(g,floss('#f9d5c2'),t=>form(t,.011,.004),.0044,15);
      for(const u of [.22,.43,.65,.78])cord(g,floss('#f8c8b8'),t=>form(mix(u,.49,t),.045+.558*t,.001),.00194,9);
    }
  }
  strap('#f6c3ad',[[289,-19],[343,7],[395,43]],16,.015,milk,'satin');
  strap('#f6c3ad',[[534,-21],[416,39],[322,87],[275,157],[245,180]],17,.031,milk,'satin');
  const x=329,y=88;
  A.fasten('#6b762d',x,y,.061,.014);
  oval('#9da552',x,y,34,33,.06,'#687938',.016,'velvet',-.27,'莲蓬扣');
  for(let j=0;j<7;j++){
    const a=tau*j/6;
    const X=x+(j<6?20:0)*cos(a),Y=y+(j<6?19:0)*sin(a);
    bead('#626022',X,Y,.077,.016);
    bead('#efc55e',X,Y,.084,.011);
  }
  for(const d of sides)A.leaf('#818442',x-21,y+19,x-58+d*11,y+50,18,.05,'#ebc973',4);
}
function swallow(A){
  const {mat,patch,tack,line,bead,oval,leaf,front,square,button,strap}=A;
  const wheat='#e8b34b',lip='#ca8831',dark='#252024';
  const coat=square(wheat,400,123,132,237,.017,null,4,'canvas',0,.002,'双排门襟');
  for(const d of sides){
    const tail=(u,t)=>[400+d*(108+t*80+46*u),87+t*(111+29*u),.031+.014*sin(PI*u)+.011*t];
    patch(wheat,(u,v)=>tail(d===1?u:1-u,v),.025,11,16,'canvas','燕尾裁片');
    line(lip,t=>tail(t,1),.0068,15);
    tack('#f9d783',t=>tail(.063,t,.003),15,.0026);
    tack('#ffe09b',t=>coat(d<0?.034:.966,t,.004),26,.0027);
    for(const y of [100,196])button('#845128',400+36*d,y,.033,.039,'#d39c58');
  }
  A.waist(138,35,'#df9e36','#f5c064','canvas',.017);
  square('#a05d23',400,137,68,43,.046,'#7e3c13',6,'velvet');
  square(wheat,400,137,53,31,.05,'#f7d799',4,'canvas');
  for(const s of sides){
    square('#efb448',400+s*127,137,19,48,.044,'#ffd78a',3,'canvas');
    const fold=(u,t)=>[400+s*(3+199*u),-23+t*(102-29*u+4*sin(PI*u)),.035+.016*sin(PI*t)];
    patch('#eeb952',(u,t)=>fold(s<0?1-u:u,t),.033,28,9,'canvas','燕尾肩片');
    line(lip,t=>fold(t,1),.006,22);
    tack('#ffe0a0',t=>fold(t,.942),22,.00265);
    leaf(dark,400,51,400+s*118,54,58,.063,null,-s*11,'satin',.49);
    for(let i=0;i<6;i++)leaf(i%2?'#fdf6df':'#ddd4c1',400+s*(56+i*6),47,400+s*(24+i*16),64+6*sin(i*.7),7,.073);
    A.flower(400+s*61,40,29,milk,gold,.079,6);
    leaf(dark,400,69,400+s*46,153,16,.075,'#cfaf84',-s*4);
  }
  oval(dark,400,47,16,37,.076,null,.014);
  oval(milk,400,57,11,22,.091);
  for(const d of sides)bead('#ffe9ce',400+d*7,23,.091,.006);
}
function boat(A){
  const {rope,line,patch,button,collar,leaf,bead,oval,strap}=A;
  collar('#c69560','#ebc590',196,53,.028,false,'flannel',16);
  button('#bd7535',400,26,.044,.049,'#623418');
  const timber='#9d5224';
  const hull=(u,t)=>[417+(u-.5)*(198-74*t),129+18*sin(u*PI)+39*t-7*t*sin(PI*u),.034+.009*sin(PI*t)];
  patch(timber,hull,.031,31,9,'canvas','衡水湖木船');
  for(const t of [.05,.96])line('#db9a52',u=>hull(u,t),.0067,25);
  A.tack('#f2c985',t=>hull(t,.43),20,.00245);
  const canopy=(u,t)=>[387+92*u,132-(3+40*sin(u*PI)**.48)*(1-t)+7*u,.024+.018*sin(u*PI)];
  patch('#be8049',canopy,.024,27,9,'linen','细麻船篷');
  for(let i=1;i<=10;i++)line('#81512e',t=>canopy(i/11,t),.0025,9);
  for(let i=0;i<5;i++)line('#e1a66e',t=>canopy(t,i/5),.0027,19);
  oval('#5b3522',405,123,19,20,.044,'#dc9d5f');
  for(let i=0;i<2;i++)line(i?'#cdbf93':'#ebd4a5',t=>[295+236*t,192+12*i-6*cos(PI*t*8),.021],.0044,45);
  for(const d of sides){
    for(let i=-1;i<2;i++){
      const x=399+133*d+i*7,y=160-14*i;
      rope('#c4a15b',.004,[[x,202],[x+d*6,y-11],[x+d*i*11,y-44],[x+d*i*23,87-23*i]],.015);
      leaf('#e5c491',x+d*i*11,y-45,x+d*i*23,87-23*i,11,.019,'#9c7538',i);
      leaf('#b8aa68',x,185,x+(20+7*i)*d,165-7*i,9,.017);
    }
  }
}
function waterwheel(A){
  const {dye,bib,oval,bead,rope,loop,line,fasten,tack}=A;
  bib(dye,386,69,148,106,'#e3d1a0','#e6a958');
  const x=526,y=134;
  const brown='#66321b';
  const r=oval('#d8a672',x,y,74,80,.041,brown,.019,'flannel',0,'水车圆袋');
  for(const u of [.08,.52,.87]){const [X,Y,Z]=r(u,.86);fasten('#87522f',X,Y,Z,.009)}
  tack(brown,t=>r(t,.94,.003),43,.0036);
  for(const radius of [32,36])loop(brown,x,y+2,radius,radius*1.04,.063,.0044);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    line(brown,t=>[x+36*t*cos(a),y+2+38*t*sin(a),.065],.0045,8);
  }
  bead('#784021',x,y+2,.067,.019);
  bead('#dfa65e',x,y+2,.074,.009);
  for(const s of sides)rope(brown,.0052,[[x,y,.067],[x+24*s,y+37,.064],[x+41*s,y+37,.057]]);
  for(let j=0;j<2;j++)line('#3a6875',t=>[x+84*(t-.5),y+43+j*7+2*cos(6*PI*t),.063],.0035,28);
}
function eaves(A){
  const {patch,line,tack,leaf,bead,knot,rope,dye,trim}=A;
  for(const s of sides){
    for(let j=0;j<4;j++)for(let i=0;i<(j%2?3:4);i++){
      const x=400+s*(41+43*i+j%2*20),y=83+j*42;
      const dark=j%2?'#17434e':'#215767';
      rope(dark,.00289,[[x-21,y],[x,y-19],[x+21,y],[x,y+19]],.004,true);
      for(let k=0;k<4;k++){
        const a=tau*k/4;
        leaf('#24616a',x,y,x+11*cos(a),y+11*sin(a),6,.006);
      }
    }
    const wing=(u,t)=>[400+s*(4+201*u),-24+t*(71-26*u-11*sin(tau*u)-22*u**6+21*(1-u)**7),.022+.025*sin(PI*t)+.011*t];
    patch('#105765',(u,t)=>wing(s<0?1-u:u,t),.036,36,10,'brocade','上党门肩襟');
    line('#ebb761',t=>wing(t,1),.011,41);
    line('#ffdb8a',t=>wing(t,.882),.0038,37);
    tack('#b3823b',t=>wing(t,.724),24,.0028);
  }
  for(const y of [103,176])knot(400,y,45,'#e4982c',.038);
}
function tower(A){
  const {trim,knot,strap,square,patch,line,rope,pocket,fasten}=A;
  strap(trim,[[530,-27],[406,1],[375,28],[371,116],[370,211],[383,247]],17,.015,'#bd4c27','velvet');
  for(const y of [68,172])knot(372,y,47,'#9f2917',.035);
  const x=508;
  pocket(A.dye,x,53,120,170,.015,'#8e4926',.07);
  square('#f0c38e',x,144,113,141,.034,'#80381d',3,'flannel',0,.001,'河山楼正立面');
  for(let j=0;j<3;j++){
    const y=101+43*j;
    square('#8a3921',x,y-19,111,7,.043,null,2,'twill');
    for(let i=-1;i<=1;i++){
      if(j===2&&i)continue;
      const tx=x+i*30;
      square('#4c271b',tx,y+2,15,23,.046,null,7,'velvet');
      line('#98542d',t=>[tx-1,y-4+14*t,.049],.0028,6);
    }
  }
  const roof=(u,t)=>[x+(u-.5)*(81+42*t),41+31*t-13*abs(2*u-1)**4,.051+.016*sin(t*PI)];
  patch('#413037',roof,.026,27,9,'velvet','灰瓦屋檐');
  for(let i=0;i<17;i++)line('#88777a',t=>roof((i+.5)/17,t),.004,14);
  for(const v of [.042,.96])line('#3d2722',t=>roof(t,v),.0068,25);
}
function pagoda(A){
  const {patch,strap,line,tack,bead,square,cut:{basis},mat,g}=A;
  strap('#dea861',[[280,-28],[343,24],[412,66]],24,.013,milk,'twill');
  strap('#edb265',[[492,-27],[437,42],[321,153]],26,.019,'#ffe1a7','twill');
  // The brown waistcoat ends short of the honey-coloured underjacket.
  const vest=(u,t,h=0)=>{
    const inset=.189+.151*(1-t)**4+.224*t**4;
    return basis(mix(inset,tau-inset,u),.142+.836*t,.036+.013*sin(PI*t)+h);
  };
  const edge=mat('#ffdaa0','flannel','背心翻绲');
  // Cut away the armhole sectors of the over-vest around both sleeves.
  for(const [lo,hi] of [[0,.133],[.364,.636],[.867,1]]){
    const piece=(u,t,h=0)=>vest(mix(lo,hi,u),t,h);
    facing(g,mat('#70422a','flannel','短背心片'),piece,.027,.557,{cols:28,rows:14,loop:false});
    cord(g,edge,u=>piece(u,0,.003),.013,29);
    for(const u of [0,1])cord(g,edge,t=>piece(u,t,.003),.0127,26);
  }
  for(const d of sides){
    const side=(u,t,h=0)=>vest((d<0?.13:.632)+.238*u,t*.365,h);
    facing(g,mat('#6d4029','flannel','背心腰片'),side,.023,.24,{cols:29,rows:7,loop:false});
    cord(g,edge,u=>side(u,0,.003),.013,26);
    cord(g,edge,u=>side(u,1,.003),.008,26);
  }
  const x=531;
  line('#613419',t=>[x,32+30*t,.071],.0029,5);
  for(let i=0;i<5;i++){
    const y=72+i*29,w=57+13*i,z=.062+.002*i;
    square('#bf6d37',x,y,w*.74,26,z,null,2,'flannel',0,.002,'应县塔身');
    for(let j=-1;j<=1;j++)square('#5b2c18',x+w*.205*j,y+2,7,14,z+.005,null,2);
    const tip=(u,t)=>[x+w*(u-.5),y-21+t*12-9*abs(2*u-1)**4-(i?0:15*(1-t)*(1-abs(2*u-1))),z+.01];
    patch('#cc8753',tip,.012,16,4,'twill','飞檐');
    line('#ffe4b8',t=>tip(t,.934),.006,21);
    A.fasten('#995933',x,y,z,.007);
  }
  bead(gold,x,31,.062,.012);A.fasten(gold,x,31,.063);
}
function abacus(A){
  const {strap,knot,bead,rope,patch,leaf,line,square}=A;
  strap('#221d1e',[[283,-28],[349,11],[390,28]],25,.018,'#4d241b','velvet');
  strap('#281f1f',[[468,-28],[371,26],[295,65],[268,149],[254,237]],19,.029,'#432222','velvet');
  knot(341,61,36,'#e09c4c',.044);
  knot(288,128,34,'#e09c4c',.041);
  const board=square('#53261c',503,108,154,112,.031,null,4,'velvet',-.11,.002,'算盘底托');
  for(const v of [.051,.41,.944])line('#b86628',t=>board(t,v,.007),.0086,23);
  for(const u of [.037,.963])line('#b3652f',t=>board(u,t,.006),.0094,17);
  for(let k=0;k<5;k++){
    const u=.151+k*.175;
    line('#e2914f',t=>board(u,.088+t*.822,.01),.0035,15);
    for(const v of [.274,.552,.683,.815]){
      const [x,y,z]=board(u,v,.019);
      A.padded('#e59439',x,y,.025,.0126,z,.013,'satin',-.112,'算珠');
    }
  }
  for(const s of sides)rope('#daa051',.0048,[[366,215],[366+s*18,198],[366+s*41,195],[366+s*58,208],[366+s*52,218],[366+s*39,214],[366+s*44,206]],.013);
  rope('#e8b25c',.005,[[363,212],[358,182],[370,166],[389,173],[386,185],[373,184]],.014);
}
function salt(A){
  const {g,cut:{pos},mat,patch,line,bead}=A;
  const band=(u,t,h=0)=>pos(u,.065+.413*t,.013+h+.006*sin(t*PI));
  facing(g,mat('#899885','flannel','湖绿拼接片'),band,.022,.178,{cols:128,rows:10,loop:false});
  stitch(g,floss('#ccd1b1'),t=>band(t,.96,.004),129,.00255);
  const trim=mat('#ffead4','boucle','翻毛滚边');
  for(const u of [0,1])cord(g,trim,t=>pos(u,t,.015),.022,42);
  cord(g,trim,t=>pos(t,1,.014),.022,112);
  const piece=new T.Group();g.add(piece);
  piece.position.set(...A.cut.basis(0,.712,.066));
  piece.rotation.x=-.142;
  const p=(u,t,d=0)=>[(u-.5)*.182,(.5-t)*(.224-.105*abs(2*u-1)),.019*sin(PI*u)*sin(t*PI)+d];
  const m=mat('#f7e5cf','flannel','盐晶夹棉');
  const salt=panel(piece,m,16,12,(u,t)=>p(u,1-t));
  sew(salt,.063,{steps:5});
  const yarn=floss('#b49176');
  for(const [u,v] of [[0,0],[.5,0],[1,0],[1,1],[.5,1],[0,1]]){
    const seam=t=>p(mix(u,.5,t),mix(v,.5,t),.002);
    cord(piece,yarn,seam,.0025,11);
    stitch(piece,floss('#fffbeb'),t=>p(mix(u,.5,t)+.018,mix(v,.5,t),.002),7,.002);
  }
  for(const s of sides){
    const v=.78;
    cord(g,m,[pos(s===1?0:1,v,.002),[.062*s,piece.position.y,piece.position.z-.035],[.039*s,piece.position.y,piece.position.z-.012]],.016,12);
  }
}

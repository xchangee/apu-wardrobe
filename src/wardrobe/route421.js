import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {tier,corolla} from './city-ruffles.js';
export function route421(A,tuck){
  const set=[crab,rice,plum,shell,tofu,moon,canal,copper,opera,pine,eaves,paper,pear,tea,paeony];
  set[A.n-421](A,tuck);
}
function crab(A){
  const {cut,rope,patch,oval,padded,line,bead,fasten,pocket,loop,leaf,tack}=A;
  const x0=208*cut.scale*sp(sin(.417)),amber='#d09138',red='#e3640c';
  for(const s of sides){
    const x=400+s*x0;
    padded('#996029',x,22,.052,.052,.034,.018,'satin');
    fasten(amber,x,22,.04,.006);
    loop(amber,x,22,18,24,.048,.0035);
    loop(amber,x,11,3,4,.052,.0029);
    rope(amber,.0037,[[x,15],[x,37]],.054);
    rope(amber,.0031,[[x-7,18],[x+7,18]],.054);
    rope(amber,.0036,[[x-11,27],[x-8,33],[x,37],[x+8,33],[x+11,27]],.055);
    line('#c08b55',u=>[400+s*(x0+33+56*u),17+132*u,.009],.0039,16);
    tack('#dfba81',t=>[400+s*(x0+24+56*t),18+129*t,.009],16,.00285);
  }
  pocket('#15203d',400,106,228,117,.021,'#e7b56a',.396);
  for(const s of sides){
    rope('#c9540a',.013,[[400+s*55,145],[400+s*65,112],[400+s*69,91]],.045);
    for(let k=0;k<3;k++)padded(red,400+s*79,143+26*k,.044,.017,.049,.015,'plush',s*(k-1)*.49);
    leaf(red,400+s*66,115,400+s*69,42,40,.053,null,-s*16,'plush',.43);
    leaf('#ee7620',400+s*63,107,400+s*38,57,25,.054,null,-s*10,'plush',.68);
    fasten(red,400+s*65,83,.047,.006);
  }
  const cap=(u,t,h=0)=>{
    const w=sin(PI*t)**.64*71+20-9*sin(PI*t*3);
    return [400+(2*u-1)*w,118+98*t,.049+.034*sin(u*PI)*sin(t*PI)+h];
  };
  patch(red,(u,t)=>cap(u,t),.024,29,17,'plush','梭子蟹');
  for(const s of sides)bead('#582008',400+s*23,152,.084,.015,.16);
  rope('#792800',.0038,[[389,164],[399,170],[410,164]],.085);
}
function rice(A){
  tier(A,'#29817d',.312,.021,.07,.017,.028,27,.12);
  tier(A,'#7fb3af',.498,.236,.105,.018,.042,25,1.1);
  tier(A,'#9cbcd9',.742,.439,.103,.016,.026,32,.81,.016,.268);
  A.waist(43,22,'#9dbdd9','#cee2ea','gauze');
  for(const [x,y,r] of [[379,39,15],[403,25,19],[429,40,16],[403,47,14]]){
    A.oval('#eee4df',x,y,r,r,.047,'#fff5e4',.004,'brocade');
    A.loop('#ccbdb4',x,y,r*.586,r*.6,.053,.0032);
  }
  A.bead(milk,403,36,.065,.022);
}
function plum(A){
  const {loop,rope,bead,knot,strap,line}=A;
  const c='#241417';
  for(const s of sides)strap(c,[[400+s*141,-28],[400+s*33,-8],[400+s*7,13],[400+s*6,235]],6,.017);
  for(const y of [53,139])knot(400,y,42,'#1e1515',.042);
  for(const path of [[[281,175],[326,152],[404,141],[500,100],[561,50],[583,52]],[[440,189],[461,162],[534,137],[549,85],[549,46]],[[491,104],[503,65]],[[286,173],[267,160]]])
    rope(c,.0064,path,.027);
  for(const [x,y,r,red] of [[502,79,34,'#950916'],[308,145,20,'#c44838'],[549,36,19,'#a91d24']]){
    for(let i=0;i<5;i++){
      const a=tau*i/5-PI*.5;
      loop(red,x+r*.632*cos(a),y+r*.632*sin(a),.492*r,.316*r,.044,.0081,a);
      line('#b98557',t=>[x+cos(a+.43)*r*.493*t,y+sin(a+.43)*r*.49*t,.046],.00275,7);
      bead('#cc904c',x+cos(a+.43)*r*.493,y+sin(a+.43)*r*.49,.049,.0052);
    }
    bead('#f4d69c',x,y,.052,.011);
    A.fasten(red,x,y,.041,.006);
  }
  for(const [x,y] of [[271,157],[448,127],[572,54]])A.oval('#b01624',x,y,8,8,.031,'#511819');
}
function shell(A,tuck){
  if(tuck)return;
  const {line,patch,bead,fasten,padded}=A;
  for(const s of sides){
    for(let j=0;j<6;j++){
      const reed=(u,t,h=0)=>{
        const a=(j+u)/6*1.58-.05;
        const r=11+154*t*(1-.069*cos(PI*u)**4);
        return [400+s*(5+r*cos(a)+.21*r*sin(a)),-27+.745*r*sin(a),.047+.018*sin(PI*u)*t+.012*sin(PI*t)+h];
      };
      patch(j%2?'#f1dce7':'#ffe8d4',(u,t)=>reed(s<0?u:1-u,t),.024,7,16,'satin','蚌壳翻领');
      for(const u of [0,1])line('#b783c2',t=>reed(u,t,.001),.0047,18);
      line('#b994cd',t=>reed(t,.994,.004),.009,13);
      line('#fff3e0',t=>reed(t,.949,.002),.0038,13);
    }
  }
  fasten(milk,400,32,.076,.021);
  padded('#f8efe6',400,25,.064,.064,.07,.059,'satin',0,'缎面珍珠');
  bead('#fff8f3',394,13,.126,.008);
}
function tofu(A){
  const {cut,square,patch,button,leaf,bow,line,tack}=A;
  const x=208*cut.scale*sp(sin(.417));
  const front=square('#ede0c5',400,128,330,225,.019,'#a4bed0',25,'twill',0,.003,'绗棉底布');
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const x0=400+(i-3)*45,y=129+(j-1)*70;
    const cx=abs(i-3)===3&&j!==1?3:0;
    square((i+2*j)%4?'#ffebcc':'#fce5c2',x0,y,43,67,.025,null,7+cx,'jersey',0,.029,'豆腐绗棉');
  }
  for(const t of [0,1])line('#acc2d3',u=>front(u,t,.006),.014,33);
  for(const u of [0,1])line('#acc2d3',t=>front(u,t,.006),.014,32);
  for(const s of sides){
    button('#f7e8cf',400+s*x,21,.044,.055,'#c39253');
    bow(400+s*201,128,57,'#abc0d2',.024,'twill',.89);
    const side=(u,t)=>[400+s*u*48,120+u*-28+61*t,.059+.017*(1-u)];
    patch(s<0?'#eed3a7':'#f7e4c4',(u,t)=>side(s<0?1-u:u,t),.021,11,10,'flannel','豆腐侧面');
    line('#dfb67e',t=>side(1,t),.0037,11);
    line('#edd2ab',t=>side(t,1),.0038,12);
  }
  const top=(u,t)=>[400+(u-.5)*(2+95*(1-abs(t*2-1))),65+55*t,.061+.014*t];
  patch('#fff3dc',top,.024,15,14,'flannel','豆腐切面');
  for(const s of sides)leaf('#7b9e36',413,88,413+s*29,51+s*6,23,.074,'#b5cb53',0,'flannel',.448);
}
function moon(A){
  const {strap,line,rope,oval,waist,patch,leaf,knot,tassel}=A;
  strap('#e6dbe3',[[294,-25],[343,5],[407,43]],18,.017,'#9877a2','satin');
  strap('#9787ae',[[488,-27],[387,23],[292,78]],23,.024,'#f2e1ce','satin');
  waist(92,27,'#6d5a8e','#bca9d6','satin',.013);
  oval('#e7dcd5',478,101,66,67,.048,'#ffeed8',.009,'satin',0,'水中月');
  for(let j=0;j<4;j++){
    const crest=(u,t,d=0)=>{
      const x=331+246*u;
      const wave=-28*u+11*sin(PI*(4*u-.45*j))-18*exp(-(((x-540)/46)**2));
      return [x,157+16*j+wave*(1-.142*j)+t*(24-2*j)*sin(PI*u)**.48+t*1,.063+.004*j+d];
    };
    patch(['#9694bb','#424781','#38396b','#5a6595'][j],(u,t)=>crest(u,t),.019,33,6,'satin','江水');
    line('#eddcd7',u=>crest(u,.023,.001),.0033,41);
  }
  for(const [x,y,r] of [[365,162,13],[420,139,17],[550,96,14]]){
    for(const s of [-1,0,1]){
      const cx=x+s*r*1.28,cy=y+abs(s)*r*.473;
      line('#f5e1cf',t=>[cx+r*t*cos(t*tau*1.5),cy+t*r*sin(t*tau*1.5),.068],.0037,28);
    }
  }
  knot(278,92,41,'#6e5a8d',.056);
  for(const s of sides){
    const x=270+19*s;
    rope('#635086',.0057,[[277,98],[x,123],[x-5,145]],.048);
    tassel(x-5,140+s*3,86,'#8171a8',.046);
  }
}
function canal(A){
  const {strap,knot,tack,rope,line,square,patch,leaf}=A;
  const bark='#693113',edge='#b67b47';
  strap(bark,[[277,-24],[335,3],[382,23]],12,.011,'#95532e','suede');
  strap('#723b1b',[[483,-26],[359,33],[303,84],[243,178]],13,.024,'#bc7b41','flannel');
  for(const [x,y] of [[348,44],[295,103]])knot(x,y,34,'#622d16',.047);
  function cabin(x,y,w,h){
    square('#693518',x,y,w,h,.024,'#a66b3a',3,'suede');
    for(const s of [-1,0,1])square('#ae6928',x+.41*w*s,y,7,h,.034,null,1,'suede');
    const roof=(u,t)=>[x+(u-.5)*w*(1.08+.291*t),y-h*.5-w*.157*(1-t)-u*8,.048+.004*sin(PI*t)];
    patch('#7d3a16',roof,.021,17,5,'suede','乌篷顶');
    line('#562410',u=>roof(u,1),.0071,19);
    for(let i=0;i<9;i++)line('#a56932',t=>roof(.08+i*.105,t),.0026,7);
  }
  cabin(388,162,73,51);cabin(485,125,99,94);
  for(let j=0;j<3;j++){
    const rail=(u,t,h=0)=>{
      const k=2*u-1;
      return [400+k*(212-6*j-8*t),184+j*16+t*22-58*k**4-24*u,.056-.002*j+.008*sin(PI*t)+h];
    };
    patch(j%2?'#773113':'#89441b',(u,t)=>rail(u,t),.018,43,7,'suede','船舷板');
    line(bark,t=>rail(t,.071,.002),.0071,43);
    tack(edge,u=>rail(u,.41,.002),47,.00276);
  }
  for(const [x,y,q] of [[291,151,44],[480,190,80],[516,176,55]])for(let j=0;j<3;j++)
    line('#efb161',t=>[x+q*(t-.5)*2,y+8*j-17*sin(t*PI)**1.45-6*sin(3*PI*t),q===44?.045:.076],.0051,29);
}
function copper(A){
  const {leaf,rope,line,knot,cut:{pos},g,tack,bead}=A;
  for(const u of [0,1])cord(g,floss('#d39c46'),t=>push(pos(u,t),.009),.0056,48);
  for(const v of [.025,.968])cord(g,floss('#cd9140'),t=>pos(t,v,.009),.0071,119);
  for(const y of [52,144])knot(399,y,47,'#e2ad52',.038);
  for(const s of sides){
    const c='#c98c34';
    line(c,t=>[400+s*(41+131*t),211-18*t+4*sin(PI*3*t),.017],.0043,24);
    for(let j=0;j<4;j++){
      const x=400+s*(50+29*j);
      line('#ecba60',t=>[x+11*t*cos(t*tau*1.28),198+14*t*sin(t*tau*1.28)-j*5,.017],.003,21);
    }
  }
  for(const [x,y,w,h,k] of [[275,196,-16,-98,'#948a31'],[275,193,44,-56,'#777a37'],[523,37,-73,36,'#8e9639'],[524,54,-47,94,'#738332'],[525,38,19,82,'#607531']]){
    const l=leaf(k,x,y,x+w,y+h,29,.021,'#e4b35c',2,'brocade',.79);
    for(let j=0;j<4;j++)for(const s of sides)line('#dfb861',t=>l(.5+.438*s*t,.21+j*.156+.12*t,.002),.0029,6);
  }
  corolla(A,537,55,.052,.163,[['#aa4a25',9,1.08,.368,.22,.12],['#d07235',8,.854,.35,.38,.054],['#a51421',10,.556,.223,.498,.072],['#c30822',7,.335,.186,.681,.041]],'#ffb716','satin',-.116,-.371);
}
function opera(A){
  const {knot,line,rope,patch,strap,flower,leaf,bead}=A;
  knot(400,23,45,'#ffdfa2',.027);
  const ray=(u,t,d=0)=>{
    const a=-2.909+2.285*u,r=5+151*t;
    const k=.5+.5*cos(tau*13*u);
    return [404+r*cos(a),195+.931*r*sin(a),.022+t*.011+k*t*.029+d];
  };
  patch('#f8c773',(u,t)=>ray(1-u,t),.017,78,17,'satin','戏曲折扇');
  for(let j=0;j<14;j++)line(j%3?'#fff1c7':'#dc8e30',t=>ray(j/13,t,.007),taper(j),26);
  function taper(j){return j===0||j===13?.007:.0043}
  for(const t of [.332,.992])line('#fff2ce',u=>ray(u,t,.004),.0049,86);
  bead('#e5a054',404,193,.057,.017);
  A.tassel(404,195,37,'#fff4c9',.053);
  rope('#875027',.0047,[[507,73],[470,96],[455,101],[415,80],[388,83]],.065);
  for(const [x,y,r] of [[383,85,19],[424,84,24],[448,104,16],[471,92,26],[493,76,18]])flower(x,y,r,'#fff8d9','#cc7f2b',.073,5);
  for(const [x,y] of [[286,195],[484,186],[486,29],[300,40]])for(let j=0;j<3;j++)
    line('#fff0bf',t=>[x+21*j+16*t*cos(t*tau*1.48),y+12*t*sin(t*tau*1.48)-12*sin(PI*j*.5),.02],.0037,24);
}
function pine(A,tuck){
  const {leaf,collar,line,strap,rope,tassel,loop,bead}=A;
  if(!tuck)collar('#f4e4df','#f8e8e0',191,37,.028,0,'plush',12);
  const teal='#003545',dark='#532c1a';
  for(let i=0;i<4;i++){
    const a=PI*.5*i;loop(teal,400+21*cos(a),59+27*sin(a),14,11,.053,.0083,a);
  }
  bead(teal,400,59,.056,.016);A.fasten(teal,400,59,.053,.009);
  for(const s of sides)tassel(400+s*16,84,129,teal,.049);
  for(const p of [[[581,171],[534,139],[492,143],[461,172],[433,152]],[[548,151],[517,83],[493,60]],[[510,140],[526,101],[555,101]]])
    rope(dark,.0095,p,.028);
  for(const [x,y,w] of [[456,134,33],[540,67,39],[573,93,29],[511,92,33]]){
    for(const t of [-1,0,1])A.oval('#17404a',x+t*.457*w,y+t*t*8,.605*w,17,.03,'#153948',.008,'flannel');
    for(let i=1;i<8;i++)line('#b88544',t=>[x+t*w*.68*cos(PI*i/8),y+14-22*t*sin(PI*i/8),.043],.0028,7);
  }
}
function eaves(A,tuck){
  const {line,rope,knot,patch,leaf,flower,square,tack,bead,g,mat}=A;
  if(!tuck)for(const s of sides){
    // Cut a wide shoulder yoke with a lifted corner above the arm.
    const arch=(u,t,h=0)=>{
      const w=sin(PI*u);
      const x=.104+u*.765+.026*w*t;
      const y=.902+.065*u**4+.026*u-.134*t*w**.833+.013*cos(PI*u*t);
      const z=.452-.186*u**2.43+.027*sin(t*PI)+.037*t+h;
      return [s*x,y,z];
    };
    facing(g,mat('#b4b690','linen','醉翁亭飞檐肩片'),(u,t)=>arch(s>0?u:1-u,1-t),.026,.158,{cols:34,rows:12,loop:false,radial:false});
    cord(g,floss('#fce9c7'),t=>arch(t,1,.006),.0093,40);
    stitch(g,floss('#e4e0b8'),t=>arch(.02+.96*t,.89,.003),22,.00245);
    for(let j=1;j>=0;j--)for(let i=0;i<10;i++){
      const f=(u,t,h=0)=>{
        const a=.026+(i+u+.38*j)*.089;
        const p=arch(a,1);
        p[1]+=.022-.044*j-t*(.063+.026*sin(PI*u)**.41);
        p[2]+=-.012-.012*j-.003*t+.006*sin(PI*u)+h;
        return p;
      };
      facing(g,mat((i+j)%2?'#625e5d':'#726f6d','suede','瓦片锁边'),(u,t)=>f(s>0?u:1-u,1-t),.017,.075,{loop:false,cols:7,rows:7,radial:false});
      cord(g,floss('#948c7e'),t=>f(t,.955,.002),.0029,10);
    }
    // A gathered return closes the shoulder underneath the eave.
    const returnSeam=(u,t)=>{
      const p=arch(u,.003,-.009),q=A.at(400+s*(38+152*u),-21,-.004);
      const r=u**1.25;
      const a=[mix(q[0],s*(.744+.064*u),r),mix(q[1],.927,r)+.063*sin(t*PI)*r,mix(q[2],.074,r)];
      return p.map((v,k)=>mix(v,a[k],t));
    };
    facing(g,mat('#b7b794','linen','肩片回折'),(u,t)=>returnSeam(s>0?u:1-u,t),.019,.141,{cols:33,rows:7,loop:false,radial:false});
  }
  for(const y of [9,66])knot(400,y,43,'#f9e7bc',.039);
  const wood='#644125',slate='#454341';
  for(const x of [475,497,522])square(wood,x,165,6,49,.017,null,1,'flannel');
  for(const [x,h,w] of [[498,194,82],[498,186,68],[498,145,77]])square(slate,x,h,w,5,.026,'#83634a',1,'flannel');
  const roof=(u,t,h=0)=>{
    const a=2*u-1;
    return [498+a*(2+43*t),100+45*t-21*t**3*abs(a)**3,.026+h];
  };
  patch('#545047',(u,t)=>roof(u,t),.012,22,9,'suede','亭顶');
  for(let k=1;k<9;k++)line('#99806a',t=>roof(.1*k,t,.002),.0024,9);
  line(slate,u=>roof(u,1,.002),.006,24);bead(wood,498,95,.026,.008);
  for(let j=0;j<3;j++)line('#e5d7b5',t=>[436+t*127,205+j*7+3*cos(t*tau*3+j),.01],.0028,36);
  for(const [x,y,a,b,c] of [[262,225,336,87,11],[275,202,358,134,2],[278,216,351,173,7],[304,139,296,97,2]]){
    const path=t=>[mix(x,a,t)-c*sin(t*PI),mix(y,b,t)-c*sin(t*PI),.014];
    line('#4b411e',path,.0048,16);
    for(let k=1;k<5;k++){
      const [v,w]=path(k/5);
      for(const s of sides)leaf('#626331',v,w,v+s*17,w-21,7,.016,null,-4*s);
    }
  }
  for(const [x,y,r] of [[321,119,18],[341,101,14],[306,143,12]])flower(x,y,r,milk,gold,.027);
}
function paper(A){
  const {line,loop,rope,knot,leaf,oval,bead,fasten}=A;
  const c='#ac0b15',b='#c20a18',apricot='#f2c88f';
  for(const s of sides){
    for(const [a,q] of [[0,44],[.584,36],[-.6,37]])loop(c,400+s*q*cos(a),23+q*sin(a),21,8,.043,.0079,s*a);
    bead(b,400+s*66,23,.045,.012);fasten(c,400+s*45,23,.042,.0047);
  }
  A.tuft('#ac0c14',400,23,.028,.055);
  const curl=(x,y,w,h,m,r)=>line(c,t=>[x+w*t*cos(m*tau*t),y+h*t*sin(m*tau*t),.014],r,36);
  for(const [x,y,w,h,m,r] of [[279,177,37,39,1.14,.012],[318,204,27,29,1.09,.009],[320,125,23,24,-1.31,.007],[557,199,33,32,1.12,.011],[476,69,18,17,-1.4,.007]])curl(x,y,w,h,m,r);
  for(let j=0;j<3;j++)rope(c,.0084,[[242,208-8*j],[290,220-9*j],[344,152+14*j],[411,208+7*j],[469,186+j*9]],.016);
  const tail=(v,t,h=0)=>[469+88*v,148+31*v+(t-.5)*(27+18*v+40*v**5),.026+h];
  for(const s of sides){
    const f=leaf(c,460,147,551,178+s*49,32,.027,null,-s*6,'flannel',.411);
    for(const u of [.269,.532,.75])line(apricot,t=>f(u,.14+.754*t,.002),.0026,13);
    leaf(c,407,116+s*31,461,135+s*57,26,.024,'#edb37d',-8*s,'flannel');
  }
  oval(c,425,123,64,46,.036,c,.004,'flannel',.49,'鱼身');
  for(let j=0;j<5;j++)for(let i=0;i<4;i++){
    const x=400+j*14+i*2,y=84+j*8+i*16;
    line(apricot,t=>[x+10*sin(PI*t),y+13*t,.043],.0036,8);
  }
  oval('#b30a14',378,102,46,39,.048,b,.005,'flannel',-.1,'剪纸鱼');
  loop(apricot,377,93,9,10,.055,.0038);bead('#311619',377,93,.055,.0085);
  rope(apricot,.0048,[[339,112],[358,125],[379,126],[405,107]],.057);
  loop(c,336,102,7,5,.051,.006);
  line(c,t=>[199+401*t,218+15*abs(sin(PI*8*t)),.021],.018,94);
}
function pear(A){
  tier(A,'#dce296',.441,.027,.093,.022,.024,31,.74,0,0,'梨花底纱','#fff9cb');
  tier(A,'#edef9e',.871,.456,.092,.027,.03,34,.56,.683,.173,'梨花透纱','#fff9cc');
  A.waist(11,15,'#e9e998','#fff7d0','gauze');
  A.leaf('#99aa3f',503,19,421,61,35,.069,'#ced368',4,'gauze',.624);
  A.leaf('#98a845',514,17,476,107,38,.079,'#c8d268',5,'gauze',.605);
  corolla(A,530,40,.092,.115,[['#fff4da',5,1,.461,.178,.036]],'#931439','gauze',-.15,-.28);
}
function tea(A,tuck){
  const {patch,line,rope,bead,leaf}=A;
  const c='#3c561d';
  if(!tuck)for(const s of sides){
    const blade=(u,t,d=0)=>{
      const y=sin(t*PI)**.714;
      const k=(u-.5)*(7+88*y);
      return [400+s*(8+t*203),-12+53*y+k-12*t*t,.039+.027*y+.036*t**5+.013*u*u+d];
    };
    patch(c,(u,t)=>blade(s<0?u:1-u,t),.022,13,33,'linen','翻卷茶叶领');
    line('#9fb240',t=>blade(.452,t,.002),.0045,27);
    for(const r of sides)for(let j=0;j<6;j++){
      const a=.081+.116*j;
      line('#758531',t=>blade(.45+.402*r*t,a+t*.168,.001),.0029,9);
    }
    const [x,y,z]=blade(.84,.995);
    rope('#566823',.0092,[[x-7*s,y+11,z],[x+7*s,y+3,z+.003],[x+6*s,y-6,z+.005],[x-1*s,y-7,z+.008],[x,y,z+.01]]);
  }
  const f=leaf(c,400,2,400,162,76,.072,'#c1c34a',1,'flannel',.79);
  for(let j=0;j<6;j++)for(const s of sides)line('#a0a93c',t=>f(.5+.462*s*t,.108+j*.119+.134*t,.002),.0034,10);
  A.fasten(c,400,122,.067,.009);bead('#a5ae3f',400,162,.072,.0071);
}
function paeony(A,tuck){
  const {knot,leaf,line,rope,flower}=A;
  if(!tuck)A.collar('#b878a0','#ffe2cf',157,65,.033,0,'velvet',10);
  for(const y of [111,163])knot(400,y,48,'#e4acc0',.04);
  for(const s of sides){
    leaf('#908744',400,47,400+94*s,83,33,.051,'#b49c50',1,'gauze');
    const path=t=>[400+s*(58+101*t),202-87*t-7*sin(PI*t),.021];
    line('#f6c394',path,.0043,19);
    for(let j=1;j<6;j++)for(const side of sides){
      const [x,y]=path(.153*j);
      const v=x+s*(side===-1?22:-8),w=y-(side===-1?3:18);
      leaf('#fedcbc',x,y,v,w,7,.022);
      if(j%3)A.bead('#eaac83',v,w,.023,.0057);
    }
  }
  corolla(A,400,tuck?73:39,.069,.172,[['#ffd2db',9,1.02,.401,.128,.07],['#ffb1c0',9,.841,.339,.224,.074],['#ffbcc6',8,.728,.328,.45,.052],['#ffc8c9',10,.476,.172,.574,.148]],'#f49328','gauze',-.68,0);
}

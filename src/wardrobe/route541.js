import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {castOn,pileEdge} from './city-yarn.js';
import {corolla} from './city-ruffles.js';
export function route541(A,tuck){
  [batik,rhododendron,stone,fields,silver,fans,apple,reeds,barley,saltbeds,peach,lake,crane,fortress,lavender][A.n-541](A,tuck);
}
function batik(A){
  const {g,cut:{pos},mat,leaf,line,patch,tack,knot,oval,rope,bead}=A;
  const navy='#102e65',white='#ffefd9',cobalt='#244387';
  for(const u of [0,1]){
    cord(g,mat(navy,'twill','对开襟'),t=>pos(u,t,.019),.016,37);
    stitch(g,floss(white),t=>pos(.009+.982*u,t,.008),24,.00283);
  }
  stitch(g,floss(white),u=>pos(u,.07,.009),97,.00323);
  knot(400,31,46,'#0c2557',.039);
  for(const s of sides)for(const top of [true,false]){
    const wing=(u,t,h=0)=>{
      const x=21+133*t**.831+10*sin(PI*t)*sin(PI*u)-21*abs(2*u-1)**2.5*t**3;
      const y=116+(top?-1:1)*(7+48*t+(u-.5)*(6+sin(PI*(.741*t+.018))**.48*114));
      return [400+s*x,y,.017+.006*sin(PI*t)+h];
    };
    patch(white,(u,t)=>wing(s*(top?1:-1)<0?1-u:u,t),.012,16,27,'jersey','蜡染蝶翼');
    for(let i=0;i<6;i++){
      line(navy,t=>wing(i/5,t,.003),.0042,24);
      if(i<5){
        for(const [a,b,d,e] of [[.03,.91,.56,.67],[.53,.68,.97,.76],[.53,.68,.41,.514],[.41,.514,1,.374],[.41,.514,.09,.45]]){
          line(cobalt,t=>wing((i+mix(a,d,t))/5,mix(b,e,t),.0028),.00219,6);
        }
        for(let k=0;k<2;k++)bead(navy,...wing((i+.24+k*.531)/5,.925-.047*cos(7*i),.004),.0081);
        bead(cobalt,...wing((i+.59)/5,.299+.08*cos(i),.003),.0048);
      }
    }
    for(const v of [.787,.979])line(navy,u=>wing(u,v,.003),.0046,26);
  }
}
function rhododendron(A,tuck){
  const {g,cut:{pos,basis},mat,leaf,line,rope,tuft}=A;
  const c='#fce3bb';
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12;
    for(const [u,t] of [[0,.196],[-.054,.266],[.047,.306],[.028,.376]]){
      const k=a+u,theta=k>PI?k-tau:k;
      ball(g,mat('#ab0e35','velvet','杜鹃斑点'),basis(theta,t,.007),[.013,.022,.016],[0,theta,.16]);
    }
  }
  if(tuck)return;
  const turn=(u,v,h=0)=>pos(u,.796+.196*v,.021+.027*sin(PI*v)+h);
  facing(g,mat('#ffedcd','curls','米白绒领'),turn,.046,.141,{cols:134,rows:7,loop:false});
  pileEdge(g,c,t=>turn(t,.134,.008),103,.016,.011);
  for(const s of sides){
    leaf('#7b8228',400,40,400+s*83,79,38,.066,'#acb244',s*5);
    rope('#f7ceb3',.009,[[400,23],[400+s*17,91],[400+s*27,151]],.097);
    tuft(c,400+s*28,149,.059,.113);
  }
  corolla(A,400,38,.102,.105,[['#f18691',5,1,.474,.27,-.104]],'#fdb52e','velvet',-.041,0);
}
function stone(A){
  const {cut,button,tack,patch,line}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#e4ae77',400+s*dx,19,.044,.036,'#4a220c');
  const c='#7b4124',light='#b26b39',dark='#562613';
  const f=(u,t,h=0)=>{
    const x=(u*2-1),w=(114-14*t-19*t*t);
    return [400+x*w,50+t*149-19*t*x*x+2.24*sin(u*6),.024+.016*sin(PI*u)+.021*sin(PI*t)+h];
  };
  patch(c,(u,t)=>f(u,t),.032,31,16,'cord','蘑菇石兜');
  for(const y of [.31,.509,.681,.851]){
    const ledge=(u,t,d=0)=>f(u,y-.146+.149*t,.008+.013*sin(PI*t)+d);
    patch(y===.681?'#87431e':c,ledge,.018,29,5,'cord','层理贴条');
    line(dark,u=>ledge(u,.941,.002),.0078,23);
    line(light,u=>ledge(u,.806,.002),.0032,23);
  }
  const flap=(u,t,h=0)=>[400+(u-.5)*(238-26*t),43+t*(75-23*abs(2*u-1)),.068+.009*sin(PI*t)+h];
  patch('#845031',flap,.024,28,9,'cord','灯芯绒翻盖');
  line('#66381f',t=>flap(t,.979,.002),.0097,29);
  tack('#cb844f',t=>flap(t,.878,.004),26,.00258);
  button('#d1955d',400,94,.042,.091,'#4a1f11');
}
function fields(A){
  const {g,mat,cut:{basis,scale},button,tack,rope}=A;
  const dx=208*scale*sp(sin(.417));
  for(const s of sides)button('#ffdf99',400+s*dx,22,.05,.034,'#6c461f');
  A.waist(71,14,'#7db296','#b8c896','jersey',.009);
  for(let j=0;j<5;j++){
    const r=.239+j*.277;
    const f=(u,t,h=0)=>{
      const a=.437+(r+.044*(2*t-1))*cos(u*tau);
      const b=.56-.046*j+(.059+.052*j+.018*(2*t-1))*sin(tau*u)+.028*(a-.437);
      return basis(a,b,.014+.016*sin(PI*t)+h+.004*(4-j));
    };
    const c=j===4?'#ebaa1c':'#fbc032';
    facing(g,mat(c,'plush','金绒田垄'),f,.021,.029,{cols:143,rows:4});
    cord(g,mat('#ffca37','plush','田埂绒边'),u=>f(u,.56,.005),.0136,154,true);
    stitch(g,floss('#ffdd6a'),u=>f(u,.189,.003),96,.0026);
  }
}
function silver(A,tuck){
  const {g,mat,cut:{pos},rope,strap,line,tack,bead,leaf,patch,oval}=A;
  const white='#ffebca',blue='#377898',steel='#768ca3',pearl='#decfc2';
  if(!tuck){
    for(const s of sides){
      const f=strap(white,[[400+s*182,-16],[400+s*123,-6],[400+s*41,23],[400,39]],43,.031,'#f7d8aa','flannel');
      line(blue,t=>f(.51,t,.004),.0079,24);
      leaf(white,400,25,400+s*43,76,28,.061,'#f1c892',s*2,'flannel',.53);
    }
    A.tuft(white,400,33,.027,.062);
    const back=(u,t,h=0)=>A.cut.basis((u<.5?PI:-PI)+(u-.5)*1.61,.679+.316*t,.035+.013*(1-t)+h);
    facing(g,mat(white,'flannel','水手后领'),back,.027,.226,{cols:48,rows:9,loop:false});
    cord(g,floss(blue),t=>back(t,.236,.002),.0094,49);
    for(const u of [.086,.914])cord(g,floss(blue),t=>back(u,.236+.758*t,.002),.0094,18);
  }
  for(let j=0;j<3;j++)line('#a3cbd4',t=>[251+284*t,187+14*j+5*sin(tau*t*4.26),.011],.00298,56);
  const back=(u,t,h=0)=>{
    const v=.033+.963*sin(PI*u)**.691;
    const mid=131-7*sin(PI*u)+7*u;
    return [268+245*u,mid+64*(t-.48)*v,.02+.024*v*sin(PI*t)+h];
  };
  patch(steel,(u,t)=>back(u,t),.017,37,14,'satin','抗浪鱼');
  patch('#d7d2cb',(u,v)=>back(u,.49+.51*v,.006),.01,37,8,'satin','银灰鱼腹');
  for(const s of sides){
    const f=leaf('#9eabb6',494,136,576,143+42*s,32,.029,'#dfdfda',8*s,'satin',.514);
    for(const u of [.071,.921])line('#eeeeef',t=>f(u,t,.003),.0027,14);
    leaf('#a9b4bc',357,121+25*s,420,119+45*s,17,.017,'#cad6db',-s*3,'satin');
  }
  for(let j=0;j<15;j++)for(let k=0;k<2;k++)line('#c1c6cc',t=>back(.247+.039*j+.015*sin(t*PI),.282+.163*k+t*.161,.007),.00237,8);
  line('#ebcd9b',t=>back(t,.47,.009),.0035,36);
  oval('#a9acb0',300,127,26,21,.04,'#ddcebc',.007,'satin');
  bead('#eee7dc',296,124,.057,.0164);bead('#333232',296,123,.068,.011);
}

function fans(A,tuck){
  const {g,at,cut:{basis},mat}=A;
  castOn(g,'#552717',(u,t,h)=>basis(tau*(u-.5),.073+t*.811,.003+h),48,8,.0118,(u,t)=>{
    const a=abs(tau*(u-.5));return hypot((a-1.48)/.63,(.073+t*.811-.719)/.264)<1.068;
  });
  if(tuck)return;
  for(const s of sides){
    const f=(u,t,h=0)=>{
      const a=mix(-.703,1.487,u),l=.016+t*.276*(1-.158*exp(-(((u-.45)/.057)**2))+.033*sin(31*u));
      const p=at(400+s*(36+sin(a)*l*345),-9+cos(a)*l*433,.067-.027*s+.022*t*cos(u*PI*21)+h);
      return p;
    };
    facing(g,mat('#dda014','cord','银杏褶领'),(u,t)=>f(s>0?1-u:u,t),.021,.265,{cols:87,rows:14,loop:false,radial:false});
    for(let i=0;i<11;i++)cord(g,floss('#f6bc26'),t=>f(2*i/21,t,.004),.0057,18);
    cord(g,floss('#f6b43d'),u=>f(u,.998,.002),.008,86);
    for(const u of [0,1])cord(g,floss('#c0850e'),t=>f(u,t,.003),.0063,16);
    A.fasten('#e4a82c',400+36*s,-5,.079-.027*s,.015);
  }
}
function apple(A){
  const {cut:{scale,basis},g,mat,button,leaf,line,bead}=A;
  const dx=208*scale*sp(sin(.417));
  const band=(u,v,h=0)=>basis(tau*(u-.5),.809+.161*v,.024+.011*sin(PI*v)+.009*cos(u*PI*104)+h);
  facing(g,mat('#b81622','velvet','抽褶腰头'),band,.035,.087,{cols:236,rows:6});
  cord(g,mat('#941220','flannel','抽绳槽'),t=>band(t,.108,.004),.012,214,true);
  for(const s of sides)button('#e8af75',400+s*dx,24,.06,.058,'#5a190d');
  for(let k=0;k<83;k++){
    const u=(k*.618033)%1,a=(u-.5)*tau,t=.131+.606*((k*.7389)%1);
    const q=v=>basis(a+.019*v,t+.036*v,.0048);
    cord(g,floss(k%3?'#ffbd41':'#f2ab49'),q,.00397,7);
  }
  const blade=leaf('#28522e',475,189,585,64,78,.019,'#dab94b',5,'suede',.816);
  for(const u of sides)for(let i=0;i<3;i++){
    line('#b79926',t=>blade(.5+t*u*.354,.194+.197*i+.184*t,.005),.0034,9);
  }
  A.tack('#f0c252',u=>blade(.5,u,.005),16,.0035);
  A.rope('#6e2b16',.008,[[577,69],[592,49],[591,34]],.034);
}
function reeds(A,tuck){
  const {g,mat,cut:{basis}}=A;
  stitch(g,floss('#d9bd9d'),u=>basis(tau*(u-.5),.07,.009),81,.0042);
  if(tuck)return;
  const yarn=['#aa6831','#d6a062','#b87d3e','#e1b57b','#edc693'].map(c=>mat(c,'burlap','茅草绒线'));
  for(let j=0;j<2;j++){
    const canopy=(u,v,h=0)=>{
      const a=tau*(u-.5),t=1-v,s=abs(sin(a));
      const end=.498-.165*j+.056*sin(5*a+1.164*j)-.14*s**2;
      const p=basis(a,.987-end*t,.026+.026*j+.096*t+.312*s**2*(1-v**4)-.06*s*t*j+h);
      p[1]+=.068*sin(PI*v)*s**2;
      return p;
    };
    facing(g,mat(j?'#c78543':'#a96c35','burlap','流苏衬布'),(u,t)=>canopy(u,.213+.754*t),.014,.202,{cols:148,rows:8});
    const num=251;
    for(let k=0;k<num;k++){
      const a=(k+.21*sin(k*7.58))/num,t=.604+.186*cos(k*.173);
      const hair=v=>{
        const point=canopy(a+.005*sin(k*2.17)*v+.00096*sin(v*5+k),.984-v*(.951+.052*sin(k*91)),.018+.008*sin(28*k)+.007*sin(v*PI));
        point[1]-=v**2*.046*(.5+.5*sin(19.1*k));
        return point;
      };
      cord(g,yarn[(2*k+3*j)%5],hair,.0088+.0009*sin(5*k),9,false,5);
      if(k%2===0)cord(g,yarn[(1+3*k)%5],t=>{
        const p=hair(t);p[0]+=.014*sin(k*1.43)*t;p[2]+=.012*cos(k*1.43)*t;
        return p;
      },.0036,8,false,5);
    }
  }
  const collar=(u,v,h=0)=>basis(tau*(u-.5),.891+.109*v,.071+.012*sin(PI*v)+h);
  facing(g,mat('#362320','burlap','茅檐压领'),collar,.027,.056,{cols:133,rows:6});
  stitch(g,floss('#d8b082'),u=>collar(u,.619,.004),102,.00286);
}
function barley(A){
  const {g,at,mat,strap,waist,line,leaf,rope,cut:{basis}}=A;
  const oat='#d59a51',cream='#f8d596',bark='#713116';
  strap('#ecc37e',[[255,-16],[332,24],[410,71]],39,.026,'#ffeaa9','burlap');
  const fold=strap(oat,[[559,-24],[421,43],[315,106],[267,173],[226,245]],56,.042,'#f4c37b','burlap');
  pileEdge(g,'#e3a962',t=>at(...fold(.114,t,.003)),54,.011,.008);
  const sash=waist(139,49,bark,'#63260f','burlap',.052);
  for(let j=0;j<3;j++){
    const f=t=>sash(tau*(t-.5),.2+.32*j+.069*sin(t*tau*4+j*2),.005);
    cord(g,mat('#75361a','plush','青稞腰带'),f,.022,137,true);
    for(const v of sides)cord(g,floss(v===1?'#83381a':'#652710'),t=>sash(tau*(t-.5),.2+.32*j+.069*sin(t*tau*4+j*2)+.12*v*sin(t*tau*115),.026),.0036,412,true,5);
  }
  const stem=t=>[364+174*t,111-128*t+11*sin(t*PI),.089];
  line('#ffdc87',stem,.0052,27);
  for(const s of sides){
    for(let k=0;k<7;k++){
      const [x,y]=stem(.386+k*.068),X=x+(s>0?23:-1),Y=y-(s>0?5:29);
      leaf('#efac35',x,y,X,Y,11,.092,cream,1,'satin',.622);
      line(cream,u=>[X+32*u,Y-(s>0?19:32)*u,.095],.00247,9);
      if(k===2)A.fasten('#d8a04a',x,y,.084,.007);
    }
  }
  for(const s of sides)leaf('#dea13b',395,96,441+29*s,62+27*s,14,.085,cream,7);
}
function saltbeds(A,tuck){
  const {g,mat,cut:{basis},collar,patch,rope,line,knot,tack}=A;
  const tones=['#be5440','#df8267','#ffe2b7','#d96657','#e49579','#f8c5a4'];
  for(const s of sides){
    const v=(x,y,h=0)=>{
      const a=.036+.965*x+.054*sin(PI*x*2+y*9)*sin(x*PI);
      const q=.153+.681*y+.039*cos(x*6+.31*s)+.054*sin(x*7+4*y);
      return basis(a*s,q,.017+h);
    };
    for(let j=0;j<4;j++){
      const cols=j%2?3:2;
      for(let i=0;i<cols;i++){
        const tile=(u,t,h=0)=>{
          const x=(i+u)/cols;
          const p=v(x,(j+t)*.25,.026*sin(PI*u)*sin(PI*t)+h);
          return p;
        };
        const index=(i+3*j+(s>0?1:3))%6;
        facing(g,mat(tones[index],'flannel','盐田夹棉块'),(u,t)=>tile(s>0?u:1-u,t),.018,.152,{cols:16,rows:8,loop:false});
        for(const u of [0,1])cord(g,floss('#b8704b'),t=>tile(u,t,.003),.0071,15);
        cord(g,floss('#c58058'),u=>tile(u,.008,.003),.0076,21);
        stitch(g,floss('#edac86'),u=>tile(u,.004,.008),10,.00219);
      }
    }
  }
  if(!tuck)collar('#fce0c1','#ffecd6',202,35,.048,0,'curls',9);
  A.front('#ffe3bb','#f8c899',400,18,.057,-12,232);
  for(const y of [49,117,182])knot(400,y,45,'#f8bc77',.084);
}

function peach(A){
  const {strap,knot,rope,bead,leaf,mat}=A;
  const plum='#d8aed3',white='#f9e2ec';
  strap(plum,[[254,-26],[335,-8],[394,32]],15,.018,'#edd2e6','velvet');
  strap('#dbc0dc',[[551,-19],[471,3],[352,45],[314,98],[246,235]],16,.023,'#f5dce4','flannel');
  for(const [x,y] of [[321,87],[281,160]])knot(x,y,33,'#c997c0',.04);
  rope(mat('#864423','suede','桃枝'),.011,[[318,222],[393,183],[473,143],[514,92],[545,61],[555,17]],.02);
  rope('#864423',.0048,[[435,169],[425,146],[427,119]],.024);
  for(const [x,y,r,c] of [[369,185,.065,'#f9989f'],[431,131,.069,'#ffebde'],[508,84,.089,'#fcb1b3']]){
    const head=corolla(A,x,y,.034,r,[[c,5,1,.491,.117,.034]],'#f8b542','satin',-.103);
    for(let i=0;i<5;i++){
      const a=tau*i/5+.23;
      ball(head,mat('#ffe297','floss','桃蕊'),[r*.3*cos(a),r*.3*sin(a),r*.371],[.0043,.0049,.0047]);
    }
  }
}
function lake(A,tuck){
  const {g,mat,cut:{pos},strap,line,loop,knot,rope}=A;
  if(!tuck)A.collar('#162642','#142340',178,32,.044,0,'flannel',11);
  for(const s of sides)for(const y of [49,118]){
    const x=400+s*52;
    line('#dd9042',t=>[x+(3+t*17)*cos(PI*4.83*t),y+(3+t*17)*sin(PI*4.83*t),.052],.0096,48);
    for(const v of sides)line('#f2bd69',t=>[400+s*36*t,y+6*v,.054],.0077,12);
    if(s===1)A.tuft('#cd8744',400,y,.021,.059);A.fasten('#c88831',x,y,.052,.008);
  }
  // Continue the velvet shore round the side and return at centre back.
  const strip=(u,t,h=0)=>{
    const a=A.cut.A(u,.223);
    const wave=.223+.076*cos(7*a+.68)-.054*cos(3*a)+.019*cos(16*a-.441)+.296*exp(-(((a-.321)/.189)**2));
    const v=max(.032,wave+(t-.5)*(.109+.048*sin(5*a-.64)));
    return A.cut.pos(u,v,.016+.008*sin(t*PI)+h);
  };
  facing(g,mat('#3385a2','velvet','水湾绒边'),strip,.02,.089,{cols:217,rows:7,loop:false});
  for(const v of [.044,.956])cord(g,floss('#c3e4da'),u=>strip(u,v,.003),.0053,224);

}
function crane(A,tuck){
  const {g,mat,cut:{pos},line,leaf,oval,bead,rope,collar}=A;
  const grey='#4e453d',cream='#fff3e0',black='#211c20';
  for(const u of [0,1])pileEdge(g,grey,t=>pos(u,t,.013),39,.016,.0097);
  pileEdge(g,grey,t=>pos(t,.048,.009),101,.011,.0081);
  if(!tuck)collar(grey,'#635850',174,35,.06,0,'curls',9);
  oval(cream,494,133,47,27,.027,null,.017,'satin',-.567,'鹤身');
  rope(mat(black,'velvet','鹤颈'),.0143,[[517,125],[531,95],[533,62],[517,42],[491,44]],.039);
  rope(cream,.0074,[[517,123],[526,96],[527,63],[508,47],[494,51]],.054);
  oval(black,493,44,18,13,.053,null,.008,'velvet');
  leaf('#b51717',480,39,509,36,13,.063,null,-4);
  bead('#f9f0dc',489,46,.065,.0077);bead('#17110f',488,46,.071,.0037);
  leaf('#e0ad45',483,48,443,74,11,.057,null,-2,'satin');
  for(let j=0;j<6;j++){
    const f=leaf(j%2?cream:'#e9d7c4',521-j*4,112+j*5,418+j*13,161+11*j-2*j*j*.316,19,.051+j*.0027,'#cba689',7,'satin',.465);
  }
}

function fortress(A){
  const {g,cut:{pos},mat,line,rope}=A;
  const clay='#a62d14',red=mat(clay,'plush','赭红城垛包条'),wheat=mat('#fce2ad','flannel','方垛拼布');
  // Sew the ecru band in one unbroken arc from one front to the other.
  // Its raised blocks have their own returns behind the red yarn.
  const N=13;
  const band=(u,t,h=0)=>pos(u,.05+.163*t,.014+.003*sin(t*PI)+h);
  facing(g,wheat,band,.016,.096,{cols:208,rows:5,loop:false});
  for(let i=0;i<N;i++){
    const top=(u,t,h=0)=>pos((i+.218+.564*u)/N,.207+.143*t,.015+.004*sin(PI*t)+h);
    facing(g,wheat,top,.016,.087,{cols:11,rows:5,loop:false});
    for(const v of [0,1])cord(g,red,t=>top(v,t,.008),.0142,9);
    cord(g,red,u=>top(u,1,.008),.0141,13);
    stitch(g,floss('#cb662d'),u=>top(u,.98,.021),6,.0028);
    for(const left of [0,.782])cord(g,red,t=>band((i+left+.218*t)/N,1,.008),.0143,6);
  }
  cord(g,red,u=>pos(u,.036,.026),.022,196);
  for(const u of [0,1]){
    cord(g,red,t=>pos(u,t,.022),.022,36);
    stitch(g,floss('#cc612d'),t=>pos(u,t,.042),19,.0031);
  }
  const collar=(u,t,h=0)=>pos(u,.907+.093*t,.027+.012*sin(t*PI)+h);
  facing(g,red,collar,.031,.064,{loop:false,cols:136});
  for(const s of sides){
    const x=400+s*47;
    line(red,t=>[x+s*(3+19*t)*cos(PI*4.47*t),54+(3+19*t)*sin(PI*4.47*t),.063],.012,58);
    for(const v of sides)line(red,t=>[400+s*32*t,54+v*7,.06],.0093,9);
    A.fasten(clay,x,54,.06,.012);
  }
  A.tuft('#9e230e',400,54,.023,.066);
}
function lavender(A){
  const {g,cut:{basis,scale},mat,line,tack,button,leaf,bead}=A;
  const dx=208*scale*sp(sin(.417)),sage='#777e39',pear='#c0bb79';
  const yoke=(u,t,h=0)=>basis(tau*(u-.5),.662+.325*t,.014+.006*sin(t*PI)+h);
  facing(g,mat('#c798b2','boucle','浅紫色胸围'),yoke,.018,.157,{cols:138,rows:9});
  stitch(g,floss('#f5dfc8'),u=>yoke(u,.059,.003),97,.00294);
  for(const s of sides)button('#ffecd0',400+s*dx,21,.049,.045,'#d5a682','satin');
  for(let j=-8;j<=8;j++){
    const b=(PI+tau*j)/17;
    const a=b-.158*sin(4*b)/17;
    const stem=(t,d=0)=>basis(a+.009*sin(5*t+j),.062+.591*t,.013+d);
    cord(g,floss(sage),u=>stem(u),.0057,29);
    stitch(g,floss(pear),u=>stem(u,.004),14,.0034);
  }
  const mixin=['#b179bc','#88469b','#6d2d75','#89448e','#d69cc6'];
  for(let j=-2;j<=2;j++){
    const c=mixin[j+2],x=400+10*j,y=85;
    const p=t=>[x+j*24*t,y-t*(92-17*abs(j)),.032+.006*t];
    line(sage,p,.0056,16);
    const buds=7-abs(j);
    const thread=mat(c,'curls','薰衣草花结');
    for(let k=0;k<buds;k++){
      const [u,v,z]=p(1-k*(.556/buds));
      const X=u+(k?(k%2?1:-1)*5:0),Y=v+.863*cos(6.384*k+j);
      A.fasten(c,X,Y,z,.005);
      bead(thread,X,Y,z+.005,.0117+.0021*sin(2.315*k+.426*j));
      bead(blend(c,'#ffdea8',.177),X-1,Y-2,z+.014,.0046);
    }
  }
  for(const s of sides){
    for(const [x,y,w] of [[89,65,13],[69,78,11],[53,56,12]])
      leaf(sage,400+s*34,82,400+s*x,y,w,.031,pear,-4*s,'satin',.556);
  }
}

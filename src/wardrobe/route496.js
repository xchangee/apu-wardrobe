import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {castOn,pileEdge} from './city-yarn.js';
import {tier} from './city-ruffles.js';
export function route496(A,tuck){
  [danxia,beacon,towers,pineapple,lychee,inkstone,pomelo,shadowplay,hatch,kite,teaBud,tide,dance,grain,hill][A.n-496](A,tuck);
}
function danxia(A){
  const {g,cut:{basis},line,patch,rope,leaf,tack,mat}=A;
  pileEdge(g,'#ce4527',u=>basis(tau*(u-.5),.061,.014),99,.021,.012,true);
  const sage='#9a9e6b',light='#ded59b';
  const points=[[-PI,.33],[-2.2,.34],[-1.44,.348],[-.96,.329],[-.54,.37],[-.09,.488],[.21,.515],[.363,.461],[.19,.359],[.146,.281],[.27,.226],[.693,.291],[1.35,.349],[2.23,.351],[PI,.33]];
  const track=new T.CatmullRomCurve3(points.map(([a,b])=>new T.Vector3(a*.509,b*.67,0)));
  const f=(u,t,h=0)=>{
    const a=track.getPoint(u),b=track.getTangent(u),w=(t-.5)*.074;
    const angle=a.x/.509-w*b.y/.509;
    return basis(angle,a.y/.67+w*b.x/.67,.023+.007*sin(PI*t)+h);
  };
  facing(g,mat(sage,'suede','锦江腰带'),f,.021,.081,{cols:213,rows:5,loop:true});
  for(const v of [.027,.973]){
    cord(g,floss('#bcbc80'),u=>f(u,v,.002),.0049,221,true);
    stitch(g,floss(light),u=>f(u,v<.5?.149:.851,.004),166,.00219);
  }
  for(const [x,y,w,h] of [[301,147,152,104],[347,139,132,79],[533,179,94,68]]){
    const f=(u,t,d=0)=>[x+w*(u-.5)*(.236+.754*t**.718)-14*(1-t),y-h*(1-t)-13*(u-.5)-6*sin(u*PI),.044+.012*sin(PI*u)**.5+.027*sin(PI*t)+d];
    patch(x===301?'#aa1b1b':'#b6201c',(u,t)=>f(u,t),.025,19,14,'flannel','丹霞岩壁');
    for(const k of [.211,.276,.407,.669,.743,.86]){
      line(k===.276||k===.743?'#ed9c5d':'#d64324',u=>f(u,k+.021*cos(9*u+6*k),.003),k===.743?.005:.0034,24);
    }
    tack('#e58c59',t=>f(.051,t,.005),13,.002);
    A.fasten('#9d4224',...f(.494,.671,-.008),.01);
  }
}
function jersey(A,c,start=.098){
  const {g,cut:{basis,shorts}}=A;
  castOn(g,c,(u,t,h)=>basis(tau*(u-.5),start+t*(.85-start),.004+h),56,9,.0099,(u,t)=>{
    const a=abs(tau*(u-.5));
    return hypot((a-1.47)/.583,(start+t*(.85-start)-(shorts?.7:.725))/(shorts?.263:.237))<1.077;
  });
}
function beacon(A,tuck){
  const {g,cut:{basis},mat,patch,line,square,bead,oval,tack,strap}=A;
  const c='#182047',cream='#f8dfc8',red='#b41521';
  jersey(A,c);
  facing(g,mat(cream,'knit','下摆间条'),(u,t,h=0)=>basis(tau*(u-.5),.076+t*.076,.014+h),.014,.052,{cols:129,rows:4});
  castOn(g,cream,(u,t,h)=>basis(tau*(u-.5),.077+t*.071,.017+h),61,1,.0094);
  if(!tuck){
    for(const s of sides){
      const f=(u,t,h=0)=>{
        const v=.22+.78*t;
        const X=400+s*(12+177*u+72*t*(1-u));
        return [X,-28+74*t-38*u*t,.031+.016*t+.011*sin(PI*u)+h];
      };
      patch(cream,(u,t)=>f(s<0?1-u:u,t),.029,23,11,'knit','水手前领');
      const tape=(u,t)=>f(s<0?1-u:u,.516+.242*t,.008);
      patch(c,tape,.009,21,4,'knit','水手嵌条');
      tack('#ffeddd',u=>f(u,.917,.004),18,.003);
    }
    const back=(u,t,h=0)=>basis((u<.5?PI:-PI)+(u-.5)*1.706,.601+t*.399,.027+.015*(1-t)+h);
    facing(g,mat(cream,'knit','水手方领'),back,.031,.256,{cols:52,rows:11,loop:false});
    for(const u of [.072,.929])cord(g,mat(c,'knit','水手嵌条'),v=>back(u,.214+.786*v,.004),.016,19);
    cord(g,mat(c,'knit','水手嵌条'),t=>back(.07+.86*t,.213,.005),.016,42);
    for(const u of [.03,.97])stitch(g,floss('#ddc098'),t=>back(u,t,.003),18);
    stitch(g,floss('#ddc098'),t=>back(t,.117,.006),37);
  }
  const tower=(u,t,h=0)=>[400+(u-.5)*(51+39*t),92+t*108,.042+.01*sin(u*PI)+h];
  patch(red,(u,t)=>tower(u,t),.031,16,14,'flannel','南澳灯塔');
  for(const t of [.112,.537])patch(cream,(u,v)=>tower(u,t+v*.169,.008),.009,12,5,'jersey');
  square('#8a1616',400,75,54,43,.031,null,5,'suede');
  square('#ffb816',400,77,34,23,.052,'#d25e19',4,'satin',0,.004,'灯窗');
  for(const s of sides)line('#ffdd4a',t=>[400+s*6,67+t*20,.059],.002,6);
  for(const [y,w] of [[95,76],[199,96]])square('#a0091c',400,y,w,18,.056,null,7,'velvet');
  patch(red,(u,t)=>[400+(u-.5)*(10+68*t),23+36*t,.041+.004*sin(PI*u)],.027,11,8,'flannel','塔顶');
  bead(red,400,26,.043,.017);
}
function towers(A){
  const {button,cut,strap,square,corner,patch,rope,line,tack,bead}=A;
  const sand='#ddae71',dark='#613112',lip='#f6cd8b';
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#ce8640',400+s*dx,20,.047,.04,'#492007');
  A.pocket(sand,400,97,184,122,.025,'#975b36',.229);
  for(const side of [-1,0,1]){
    const x=400+side*51;
    square('#58250c',x,162,19,47,.042,'#ac6b36',7,'velvet');
    A.loop('#f1be83',x,162,14,26,.045,.0032);
  }
  const terrace=(u,v,d=0)=>{
    const x=2*u-1,k=abs(x);
    const h=94-23*(k>.188)-26*(k>.497);
    return [400+105*x,111-h*(1-v),.048+.01*sin(PI*u)+d];
  };
  patch('#eac289',terrace,.028,62,12,'canvas','碉楼袋盖');
  for(const v of [0,1])line('#8d542a',u=>terrace(u,v,.002),.0061,80);
  tack('#9f6235',u=>terrace(u,.887,.005),23,.00252);
  for(const u of [0,1])line('#995930',v=>terrace(u,v,.002),.0058,9);
  bead('#4c2615',400,39,.062,.014);
  button('#b8783d',400,98,.04,.073,'#502309');
}
function pineapple(A){
  const {g,cut:{basis},leaf,line,tack,mat}=A;
  const thread=floss('#de8d18');
  // Follow the crossing diagonal seams in the padded shell. Continue
  // each line through the invisible side seam to the back of the trousers.
  for(let k=0;k<22;k++)for(const s of sides){
    const place=t=>{
      const v=.006+.894*t;
      let a=PI*(k+3.66*s*v)/11;
      if(a>PI)a-=tau;
      return basis(a,v,.011);
    };
    stitch(g,thread,place,35,.00281);
  }
  const waist=(u,t,h=0)=>basis(tau*(u-.5),.869+.13*t,.013+.019*sin(t*PI)+h);
  facing(g,mat('#708827','flannel','叶柄腰头'),waist,.033,.082,{cols:136,rows:6});
  for(const v of [.049,.941])cord(g,floss('#90a83c'),t=>waist(t,v,.003),.0071,138,true);
  for(const s of [-1,1,0]){
    const f=leaf(s?'#7a9724':'#648c29',400+7*s,-4,400+s*177,s?85:119,s?97:114,s?.049:.076,'#8aaa41',s*13,'flannel',.728);
    for(const u of sides)for(const v of [.27,.438,.626])line('#8eac39',t=>f(.5+u*.39*t,v+t*.129,.002),.00294,9);
    for(const v of [.15,.691])A.fasten('#749625',...f(.5,v,-.006),.014);
  }
}
function lychee(A,tuck){
  const {g,cut:{basis},mat,at,line,leaf,rope,tack,strap,flower}=A;
  const red='#ac3033',pink='#bf3f46',cream='#fff0cf';
  if(!tuck){
    const tabs=A.collar('#f3dbb2',cream,143,46,.044,0,'linen',18);
    for(const f of tabs)line(cream,t=>f(t,1+.18*abs(sin(t*PI*14)),.002),.0053,124);
  }
  const ruffle=(u,t,h=0)=>{
    const a=tau*(u-.5);
    return basis(a,.126+.079*t,.022+.017*sin(32*a)+h+.006*sin(PI*t));
  };
  facing(g,mat(cream,'gauze','裙摆花边'),ruffle,.011,.041,{cols:229,rows:5});
  for(const v of sides)cord(g,floss(cream),u=>ruffle(u,.481+v*(.145+.523*abs(sin(PI*u*71))),.004),.0047,413,true);
  A.waist(103,14,'#b6bd7c','#e2d199','jersey');
  for(const y of [37,77])flower(400,y,29,cream,'#eea339',.044);
  const start=[286,-17],end=[554,131];
  strap('#a7483c',[start,[326,53],[399,105],[483,148],end],16,.041,'#c67253','cord');
  A.sling('#a7483c',start,end,16,'#c67253','cord',.04);
  strap('#865431',[[541,-14],[535,52],[530,100]],13,.032,'#a96b48','suede');
  const fruit=new T.Group();
  fruit.position.set(...at(510,153,.119));fruit.rotation.set(.024,.313,-.11);g.add(fruit);
  A.fasten('#a24141',510,153,.12,.025);
  ball(fruit,mat('#ffe9c7','suede','果肉'),[0,.006,0],[.159,.151,.142]);
  const skin=(u,v,h=0)=>{
    const a=tau*u,b=-1.513+v*(1.536+.22*sin(a+.9)-.086*cos(a*3)+.29*max(0,-cos(a)));
    return [(.184+h)*sin(a)*cos(b),(.176+h)*sin(b)-.009,(.176+h)*cos(a)*cos(b)];
  };
  facing(fruit,mat(red,'curls','荔枝壳'),skin,.017,.15,{cols:57,rows:15,radial:false});
  cord(fruit,mat('#e36c5a','velvet','果皮内沿'),u=>skin(u,.988,.002),.0095,60,true);
  for(let j=0;j<6;j++){
    const v=.127+.151*j,count=round(20*sin(v*PI/2));
    for(let i=0;i<count;i++){
      const p=skin((i+.5*(j%2))/count,v,.003);
      put(fruit,new T.SphereGeometry(.024+.003*cos(6*i+3*j),9,5),mat(j%2?pink:'#c13b30','curls','荔枝凸鳞'),p);
    }
  }
  cord(fruit,mat('#755025','suede','果梗'),[[0,.131,-.021],[0,.172,-.029],[-.022,.201,-.058]],.0146,9);
  for(const s of sides)ball(fruit,mat('#526a29','suede','荔枝叶'),[s*.069,.145,.029],[.084,.035,.018],[0,0,-.45*s]);
}

function inkstone(A){
  const {line,rope,strap,knot,oval,tack,patch}=A;
  const mauve='#bea6bc';
  strap(mauve,[[269,-28],[331,41],[419,103],[500,145]],19,.016,'#d7bbcb','crepe');
  strap(mauve,[[539,-25],[432,2],[330,49],[282,99],[264,252]],19,.031,'#ceb2c7','crepe');
  for(const [x,y] of [[333,44],[287,107]])knot(x,y,41,'#ae8ba3',.046);
  const f=(v,r,h=0)=>{
    const t=v*tau,a=sp(cos(t),.706),b=sp(sin(t),.78);
    const q=.937+.095*sin(3*t-.717)+.047*sin(5*t-.724);
    return [486+(88*a+7*b)*r*q,154+(62*b-8*a)*r*q,.054+h];
  };
  const backing=(u,t)=>f(1-u,.012+.988*t,-.021+.006*t);
  patch('#75627c',backing,.028,63,12,'suede','砚池');
  const lip=(u,t,h=0)=>f(u,1-.25*t,.002+.013*sin(t*PI)+h);
  patch('#897185',lip,.031,64,7,'flannel','砚口');
  for(const k of [.017,.982])line(k<.5?'#9b7e9a':'#69526c',t=>lip(t,k,.002),.0054,60,true);
  tack('#dcbbc2',t=>lip(t,.384,.002),46,.0027);
  for(let j=0;j<5;j++)oval(['#b58f74','#f4d9a1','#9e7e86','#e7b889','#857779'][j],528,115,21-4*j,21-4*j,.072+.0045*j,null,.004,'suede',0,'石眼');
}
function pomelo(A,tuck){
  const {g,cut:{pos,basis},mat,knot}=A;
  const green='#5f7422',white='#ffe9bc';
  for(const u of [0,1])stitch(g,floss('#9ab44d'),t=>pos(.008+.984*u,.041+t*.906,.004),28,.003);
  for(const y of [111,189])knot(400,y,47,green,.04);
  if(tuck)return;
  // Four panels meet under the standing collar. The orange shell turns
  // over a pale pad, with the white edge exposed at each free corner.
  for(let j=0;j<4;j++){
    const f=(u,v,h=0)=>{
      const t=1-v,overlap=.119*(1-t**2);
      let a=(j+u+(u-.5)*overlap)*PI*.5;
      if(a>PI)a-=tau;
      const side=abs(sin(a)),round=sin(PI*u)**.729;
      const p=basis(a,.994-(.197+.263*round+.012*side)*t,.026+.047*t+.172*side**2*(1-v**3.3)+h+.024*sin(PI*u)*sin(PI*t));
      p[1]+=.105*side**4*t+.092*side**2*sin(v*PI)-.064*sin(6*abs(a)-.59)*t;
      return p;
    };
    facing(g,mat('#ffb015','plush','金柚瓣'),f,.047,.271,{cols:62,rows:19,loop:false});
    const hem=u=>f(u,.006,.005);
    cord(g,mat(white,'curls','白色柚瓤'),hem,.024,52);
    pileEdge(g,white,hem,31,.012,.0079);
    for(const u of [.003,.997])cord(g,floss(white),v=>f(u,v,.005),.009,23);
    stitch(g,floss('#ffdc71'),u=>f(u,.124,.006),47,.0031);
  }
  knot(400,25,52,green,.135);
}
function shadowplay(A){
  const {knot,rope,bead,leaf,oval,patch,loop,tack,flower,cut:{pos},mat,g}=A;
  const yellow='#efa849',black='#371610',jade='#6b9c68';
  const bib=(u,v,h=0)=>A.cut.basis(.965*(u-.5),v*.95+.024,-.025+h);
  facing(g,mat('#f6e2c4','jersey','奶白内搭'),bib,.017,.527,{cols:28,rows:26,loop:false});
  cord(g,floss('#ffe6c2'),u=>bib(u,.999,0),.0085,33);
  for(const u of [0,1])cord(g,floss(yellow),v=>pos(u,v,.007),.0097,39);
  for(const y of [75,185])knot(400,y,42,'#eb9f4a',.047);
  rope(black,.009,[[537,231],[529,194],[509,178],[503,150]],.026);
  for(const [x,y,a,b] of [[537,217,576,197],[528,198,494,180],[484,206,514,218]]){
    const f=leaf(jade,x,y,a,b,16,.031,yellow,0,'satin',.691);
    for(const u of [.05,.95])A.line(black,t=>f(u,t,.003),.0038,12);
  }
  for(const [x,y,s,c] of [[483,193,20,'#bc4431'],[557,182,13,'#e8a245']]){
    for(let k=0;k<5;k++){
      const a=tau*k/5;
      oval(c,x+s*.733*cos(a),y+s*.677*sin(a),s*.734,s*.534,.033,yellow,.005,'gauze',a,'皮影绢片');
    }
    bead(yellow,x,y,.042,.013);
  }
  for(let i=0;i<4;i++){
    const f=leaf(['#609186','#407e8d','#ceb33c','#d09237'][i],489,124,545+10*i,39+24*i,28,.046+i*.002,yellow,-7,'gauze',.543);
    for(const u of [0,1])A.line(black,t=>f(u,t,.002),.0041,16);
  }
  oval('#e3a656',508,132,50,27,.052,black,.012,'gauze',.41,'皮影绢片');
  oval('#b66238',476,106,24,21,.063,black,.006,'gauze',-.17,'皮影绢片');
  leaf(yellow,456,103,432,105,12,.069,black);
  bead('#fffbc7',469,102,.078,.0128);bead(black,469,102,.085,.007);
  const plumage=leaf('#478779',486,111,578,141,39,.07,yellow,-6,'satin',.546);
  for(const k of [0,1])A.line(black,t=>plumage(k,t,.001),.0049,21);
  for(let j=0;j<4;j++)A.line('#efbe6e',t=>plumage(t,.099+j*.166+.115*t,.004),.00339,11);
  for(const s of sides)rope('#c78a37',.0051,[[509+10*s,150],[521+9*s,171],[535+8*s,185]],.048);
}
function hatch(A,tuck){
  const {g,mat,patch,padded,bead,leaf,oval,tack,line,rope,cut:{basis}}=A;
  const lime='#a3b343',c='#ffd7a0',thread='#c18f67';
  if(!tuck)pileEdge(g,'#7a8336',u=>basis((u-.5)*tau,.959,.01),113,.022,.014,true);
  for(let k=0;k<6;k++){
    const a=-1.643+.34*k;
    padded('#ffab21',410+89*cos(a),83+84*sin(a),.039,.037,.077,.036,'velvet',a,'小恐龙背鳍');
  }
  padded(lime,411,87,.201,.17,.086,.103,'velvet',.064,'小恐龙');
  for(const x of [381,441]){
    bead('#301713',x,65,.184,.019);bead('#fff5e6',x-2,62,.199,.0047);
  }
  const shell=(u,t,h=0)=>{
    const x=2*u-1,a=abs(x);
    const top=104+21*(Math.acos(cos(tau*3.499*u+.066))*2/PI-1)-8*a**5;
    const hem=239-79*a**2;
    return [400+x*(147+8*sin(PI*t)-10*t),mix(top,hem,t),.014+.201*(1-x*x)**1.48*(1-t**2.19)+h];
  };
  patch(c,(u,t)=>shell(u,t),.038,63,24,'curls','蛋壳袋');
  line('#ffe9ca',u=>shell(u,0,.002),.013,73);
  line('#e5a772',u=>shell(u,.979,.007),.0083,68);
  tack('#ce9672',u=>shell(u,.1,.004),40,.00273);
  for(const [u,t,r] of [[.192,.43,.097],[.299,.295,.04],[.73,.463,.091],[.833,.373,.05],[.55,.741,.031]]){
    const spot=(a,b)=>{
      const y=(b*2-1);
      return shell(u+r*(a*2-1)*sqrt(1.001-y*y),t+y*r*2.19,.005);
    };
    patch('#cc9262',spot,.01,13,12,'flannel','蛋壳斑点');
  }
}
function kite(A){
  const {line,mat,bead,rope,oval,tassel,knot,leaf,cut:{pos},g}=A;
  for(const s of sides){
    const u=s<0?1:0;
    cord(g,mat('#f8e2c3','flannel','风衣滚边'),t=>pos(u,t,.008),.013,37);
    for(const [x,y,k] of [[147,153,1],[189,168,.638]]){
      line('#f7d6a6',t=>[400+s*(x+(3+24*t)*cos(PI*2.564*t)),y+(4+16*t)*sin(PI*2.564*t),.015],.0067*k,27);
    }
    for(let k=0;k<3;k++)line('#fff0d6',t=>[400+s*(140+71*t),216-k*8-11*sin(t*PI)+6*cos(tau*t),.011],.0049,21);
  }
  knot(400,20,52,'#ffdfb9',.057);
  const yellow='#ffb50a';
  for(const [i,x,y] of [[1,469,79],[-1,546,55]]){
    const f=oval('#c11917',x,y,44,42,.049,yellow,.015,'suede',.05,'灵芝风筝');
    line(yellow,t=>[x+i*(9+26*t)*cos(PI*2.067*t),y+(8+31*t)*sin(PI*2.067*t),.064],.0073,38);
  }
  oval('#d41a12',507,71,26,34,.034,yellow,.009);
  line(yellow,t=>[428+147*t,67-45*sin(PI*t)-23*t,.048],.0053,37);
  for(let i=-1;i<=1;i++)tassel(508+16*i,98-i*5,78-i*4,['#c11d12','#245990','#f0ac12'][i+1],.052);
}

function teaBud(A){
  const {line,leaf,rope,cut:{basis},g,mat}=A;
  jersey(A,'#971726',.071);
  const p=(u,t,h=0)=>basis((u-.5)*tau,.92+.075*t,.014+.007*sin(PI*t)+h);
  facing(g,mat('#861324','rib','罗纹领'),p,.027,.042,{cols:140,rows:5});
  stitch(g,floss('#b13843'),t=>p(t,.239,.002),86,.00265);
  const stem='#5b6412',thread='#a8a727';
  rope(stem,.01,[[399,205],[398,147],[407,87],[410,21]],.033);
  for(const s of sides){
    const f=leaf(s<0?'#193814':'#335410',403,137,400+s*108,14,62,.044,thread,-9*s,'velvet',.71);
    for(const u of sides)for(let i=1;i<6;i++){
      const d=.114*i;
      line('#879026',t=>f(.5+.416*u*t,d+.198*t-.028*sin(PI*t),.004),.0026,11);
    }
    for(const k of [.015,.985])line(stem,t=>f(k,t,.003),.0032,23);
  }
  leaf('#709436',406,89,406,11,13,.045,thread,4);
}
function tide(A){
  const {g,mat,cut:{basis,pos},line,knot,rope}=A;
  const c='#9dbecc',light='#f9d7ae';
  const layer=(u,t,h=0)=>{
    const a=(u-.5)*tau,p=basis(a,.433*t,-.02-.024*t+h+.008*cos(21*a));
    p[1]-=.118*max(0,1-t*2.1)**1.1+.006*sin(3*a+.352);return p;
  };
  facing(g,mat(c,'flannel','水青夹层'),layer,.027,.392,{cols:151,rows:15});
  cord(g,mat('#85a9bc','flannel','水青折边'),t=>layer(t,.033,.003),.012,154,true);
  stitch(g,floss('#bbdaeb'),u=>layer(u,.132,.003),113,.00264);
  for(const s of sides){
    const u=s===1?0:1;
    cord(g,floss('#142343'),v=>pos(u,v,.005),.011,34);
    for(const [a,b] of [[98,162],[69,189]]){
      line(light,t=>[400+s*(a+(5+23*t)*cos(PI*2.712*t)),b+(3+21*t)*sin(PI*2.712*t),.016],.0033,31);
    }
    for(let j=0;j<3;j++){
      line(light,t=>[400+s*(78+t*99),211-9*j-28*sin(PI*t)**2+3*cos(PI*t*6),.011],.0031,35);
      line(light,t=>[400+s*(130+54*t),190-9*j-13*sin(PI*t)**2,.012],.00257,21);
    }
  }
  for(const y of [68,141])knot(400,y,48,'#7394b2',.035);
}
function dance(A){
  const {g,cut:{basis},mat,at,waist,front,knot,bead,rope,strap,square}=A;
  front('#8f1315','#bd4b2c',400,16,.023,-2,249);
  for(const y of [15,69])knot(400,y,41,'#edaf54',.036);
  const blue='#242953',gold='#f6a318';
  const sash=waist(137,55,blue,'#2a3059','knit',.014);
  for(const v of [.061,.502,.938])cord(g,mat(blue,'knit','束腰绳'),t=>sash((t-.5)*tau,v,.007),.018,129,true);
  for(const s of sides){
    const tilt=t=>[400+s*mix(-85,107,t),221-141*t,.074+.024*s+.004*sin(PI*t)];
    for(const t of [.06,.514,.902])A.fasten('#9e180c',...tilt(t),.014);
    const stick=mat('#c01b1e','flannel','英歌软布彩槌');
    const path=t=>at(...tilt(t));
    cord(g,stick,path,.036,27,false,12);
    const spiral=(u,t,h=0)=>{
      const [x,y,z]=tilt(t),a=tau*(u*.34+t*3.89);
      const p=at(x,y,z),r=.039+h;
      return [p[0]-cos(a)*.64*r,p[1]+s*.77*r*cos(a),p[2]+r*sin(a)];
    };
    facing(g,mat('#2d212d','jersey','螺旋包布'),spiral,.005,.51,{cols:7,rows:69,loop:false,radial:false});
    for(const v of [0,.827,.97])cord(g,mat(gold,'floss','绕头绳'),t=>at(...tilt(v+.059*t)),.041,8,false,14);
    ball(g,stick,path(.957),[.057,.059,.052]);
  }
  square(blue,400,148,47,63,.137,null,15,'knit',.05,.013,'绳结');
  A.fasten(blue,400,150,.141,.022);
  for(const s of sides)rope('#303462',.009,[[400+16*s,121],[400-2*s,137],[400-14*s,173]],.15);
}
function grain(A,tuck){
  const {leaf,button,strap,collar,rope,loop,line,tack}=A;
  strap('#f5d5a9',[[408,-19],[404,123],[407,241]],17,.015,'#fbdcac','linen');
  for(const y of [54,162])button('#b5733c',388,y,.033,.032,'#5a2c0e');
  if(!tuck)collar('#ffe2be','#f1cb9e',114,42,.038,0,'linen',7);
  for(const [i,x,y] of [[0,423,173],[1,434,216],[2,467,192],[3,511,142],[4,458,119]]){
    const start=551-i*4;
    const f=t=>[mix(start,x,t)-8*sin(PI*t),mix(0,y,t)-18*sin(PI*t),.043+.012*sin(PI*t)];
    line('#96530b',f,.0043,21);
    for(let j=0;j<7;j++){
      const [a,b,d]=f(.183+.124*j);
      const s=j%2?1:-1;
      const seed=leaf(s===1?'#eca133':'#fac559',a,b,a-9+s*8,b+24,13,.052+i*.0036,'#ffd679',s*2,'satin',.51);
      A.fasten('#d3861d',...seed(.52,.316,-.003),.0035);
    }
  }
  for(const s of sides)loop('#878230',548+22*s,9,25,11,.077,.0063,s*.514);
  rope('#9c8e24',.009,[[551,3],[552,38],[578,75]],.071);
  A.tuft('#787039',547,8,.02,.081);
}
// A second, fully bound panel. Carry the original sleeve grids through
// both sides and lift only the hem under the bridge of the elephant hill.
function hill(A){
  const {g,mat,cut:{basis},rope,line,oval,leaf,patch}=A;
  const shell=g.children[0].geometry;
  const base=shell.attributes.position;
  const grey='#908279',trim='#c5a686',lip='#f2d5a2';
  const pos=(u,t,d=0)=>{
    const i=round(128*u),j=round(40*t),a=(u-.5)*tau;
    if(abs(a)<.876){
      const rise=.118+.316*sqrt(max(0,1-((a-.413)/.32)**2));
      const y=t+rise*(1-t)**1.75-max(0,1-abs(a)*1.286)**.672*t**2*.258;
      return basis(a,y,.044+.016*(1-t)+d);
    }
    const v=new T.Vector3().fromBufferAttribute(base,j*129+i);
    v.y+=.08*(1-t)**1.75;
    return push(v.toArray(),.044+.016*(1-t)+d);
  };
  const panel2=panel(g,mat(grey,'plush','象鼻山绒背心'),128,40,(u,t)=>pos(u,t),1,.94,true);
  const geo=panel2.geometry;geo.setIndex([...shell.index.array]);
  const holes=[];
  for(const cx of [34,94]){
    const ids=[];
    for(const [a,b,r,s,k] of [[-11,-8,0,1,16],[-11,8,1,0,22],[11,8,0,-1,16],[11,-8,-1,0,22]])
      for(let i=0;i<k;i++)ids.push((29+b+i*s)*129+cx+a+i*r);
    holes.push(ids);
    cord(g,mat('#928072','flannel','袖窿绒边'),ids.map(i=>new T.Vector3().fromBufferAttribute(geo.attributes.position,i)),.011,ids.length,true);
  }
  sew(panel2,.036,{holes,radial:true,steps:5,roll:.91});
  for(const t of [0,1]){
    const path=new T.CatmullRomCurve3(Array.from({length:128},(_,i)=>new T.Vector3(...pos(i/128,t,.006))),true);
    cord(g,mat('#948170','flannel','象鼻弧形滚边'),u=>path.getPoint(u),.015,178,true);
    stitch(g,floss(lip),u=>push(path.getPoint(u).toArray(),.014),114,.00338);
  }
  for(const [x,y,w] of [[316,63,39],[337,108,32]]){
    oval('#edceab',x,y,w*.54,16,.063,null,.009,'flannel',0,'流云');
    oval('#fce4c3',x,y+8,w,7,.068,null,.009,'flannel',0,'流云');
    line('#f9f3df',t=>[x+16*t*cos(tau*1.41*t),y+11*t*sin(tau*1.41*t),.078],.0034,26);
  }
  for(const [x,y,r,c] of [[279,128,69,'#6c6951'],[322,153,63,'#878471'],[272,155,67,'#9c9579']]){
    const mound=(u,t,d=0)=>[x+(u-.5)*r*1.63,202-(201-y)*(1-t)*sin(PI*u)**1.66,.071+.007*sin(PI*t)+d];
    patch(c,mound,.015,23,9,'suede','远山');
    line('#ada899',u=>mound(u,.043,.004),.004,23);
  }
  for(const y of [166,198,227])line('#fff2e7',t=>[442+103*t,y-7*sin(PI*t*4),.009],.0042,25);
}

import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {castOn,pileEdge} from './city-yarn.js';
import {tier,corolla} from './city-ruffles.js';
export function route511(A,tuck){
  [basket,shell,lute,pot,lotus,eaves,mango,bridge,drum,yao,cascade,turtle,salt,lantern,kapok][A.n-511](A,tuck);
}
function basket(A){
  const {g,at,tilt,mat,strap,rope,line,knot}=A;
  const cane='#c28b4e',pale='#f2b86d';
  const start=[271,-22],end=[554,121];
  strap('#74442d',[[524,-18],[401,34],[326,90],[268,181],[255,244]],14,.016,'#ddae79','ramie');
  for(const [x,y] of [[398,31],[332,91]])knot(x,y,47,'#d4a96c',.041);
  strap(cane,[start,[332,67],[453,136],end],24,.041,pale,'burlap');
  A.sling(cane,start,end,24,pale,'burlap',.046);
  const bowl=new T.Group();
  bowl.position.set(...at(518,191,.127));bowl.rotation.set(.068,tilt(518,191),-.064);g.add(bowl);
  A.fasten('#966434',518,188,.13,.024);
  const pos=(a,t,h=0)=>{
    const r=.127+.047*sin(PI*t)-.023*max(0,1-4*t)**2+h;
    return [r*sin(a),.254*(t-.5),(.723*r+h*.277)*cos(a)];
  };
  facing(bowl,mat('#58301f','suede','篓芯'),(u,t)=>pos(u*tau,t,-.002),.012,.233,{cols:63,rows:12});
  ball(bowl,mat('#60391d','canvas','篓底'),[0,-.12,0],[.112,.016,.085]);
  for(let i=0;i<18;i++)for(const s of sides){
    const strand=(u,t,h=0)=>{
      const a=tau*(i+3.5*t*s+(u-.5)*.896)/18;
      return pos(a,t,.009+.0043*s*cos(PI*(7*t))+h);
    };
    facing(bowl,mat((s>0?['#c09258','#784018','#dfa45e']:['#af6c34','#eda964','#83441b'])[i%3],'ramie','交错竹条'),strand,.005,.294,{cols:4,rows:36,loop:false});
  }
  for(const y of [.014,.071,.88,.96]){
    cord(bowl,mat('#c0824a','burlap','箍篓圈'),t=>pos(t*tau,y,.018),.0134,59,true);
    if(y>.95)for(let i=0;i<12;i++){
      cord(bowl,floss(pale),t=>pos(i*tau/12+.042*cos(tau*t),y-.043+.086*sin(tau*t),.032),.0045,14,true);
    }
  }
  cord(bowl,mat(pale,'linen','篓盖绳'),t=>[.026*sin(t*tau),.155+.038*cos(t*tau),.061],.0097,26,true);
}
function shell(A,tuck){
  const {g,cut:{basis},at,mat,strap,line}=A;
  const white='#fff1dd',apricot='#ecb47a',blue='#394368';
  for(const v of [.09,.154])cord(g,mat(blue,'jersey','水手蓝条'),t=>basis(tau*(t-.5),v,.012),.0068,221,true);
  A.waist(103,13,'#f6d8b9','#fde4c6','satin');
  if(!tuck)for(const s of sides){
    const r=strap('#f9d3b5',[[400+s*165,-25],[400+s*80,4],[400,69]],46,.023,white);
    for(const u of [.201,.736])line(white,t=>r(u,t,.004),.0037,26);
  }
  const base=new T.Group();base.position.set(...at(400,112,.065));g.add(base);
  A.fasten(apricot,400,114,.063,.026);
  for(const s of sides){
    const f=(u,v,h=0)=>{
      const a=(u-.5)*2.53,r=.233*(.076+.924*v),gather=.0072*cos(38*PI*u)*v+.0045*abs(sin(8*PI*u));
      const y=r*cos(a);
      return [r*sin(a),s*(y*(s<0?.535:.922)+gather)+h,.012+y*(s<0?1.177:.479)+gather];
    };
    facing(base,mat(s>0?'#fff4f0':'#ffebce','satin','珠贝褶片'),(u,v)=>f(s>0?u:1-u,v),.015,.221,{cols:96,rows:13,loop:false,radial:false});
    cord(base,floss(s>0?'#ffebde':apricot),t=>f(t,1,.002),.0059,92);
    for(let i=1;i<13;i++)cord(base,floss('#efd1b7'),u=>f(i/13,u,.002),.00273,13);
  }
  ball(base,mat('#fff0d9','curls','合浦珠'),[0,.006,.148],[.087,.09,.089]);
}
function lute(A){
  const {g,line,knot,strap,patch,rope,bead,mat,at}=A;
  const cream='#f4d5a3';
  strap(cream,[[386,-26],[323,37],[291,98],[242,243]],16,.018,'#ffe1bc','jersey');
  for(const [x,y] of [[351,21],[314,59]])knot(x,y,38,'#f3ddbb',.034);
  for(let j=0;j<3;j++)line(j===1?'#8bb5ab':cream,t=>[302+262*t,232-8*j-17*sin(3*tau*t)*sin(t*PI)-13*t,.019],.0064,54);
  const lute=new T.Group();lute.position.set(...at(400,120,.072));lute.rotation.x=.163;g.add(lute);
  for(const x of [338,464])A.fasten('#824020',x,122,.102,.014);
  const body=(u,t,h=0)=>{
    const taper=.937-.798*u**2.48;
    const top=.018+.167*u**2-.022*sin(u*PI);
    return [(u-.5)*.977,top-.18*taper*(1-t),.037+.029*sin(PI*t)*sin(u*PI)+.019*sin(PI*u)+h];
  };
  facing(lute,mat('#884320','suede','独弦琴身'),body,.112,.225,{cols:43,rows:13,loop:false,radial:false});
  for(const t of [.035,.859])cord(lute,floss('#d58742'),u=>body(u,t,.003),.0061,37);
  for(const u of [.105,.817]){
    const x=u<.5?250:520;
    const anchor=new T.Vector3(...at(x,u<.5?114:65,.012));
    anchor.sub(lute.position).applyQuaternion(lute.quaternion.clone().invert());
    const q=new T.Vector3(...body(u,.46,-.073));
    const welt=mat('#785234','canvas','托琴布袢');
    for(const k of sides)cord(lute,welt,[anchor.clone().add(new T.Vector3(.023*k,.026,0)),
      q.clone().lerp(anchor,.5).add(new T.Vector3(.031*k,-.042,0)),
      q.clone().add(new T.Vector3(.021*k,-.049,0)),new T.Vector3(...body(u+.022*k,.021,-.013))],.013,12);
  }
  const wood=mat('#773512','suede','琴杆');
  cord(lute,wood,[[.46,.158,.013],[.514,.232,.013],[.538,.399,.003],[.573,.427,-.002],[.622,.438,-.005]],.021,34);
  ball(lute,wood,[.539,.314,.016],[.067,.054,.041]);
  cord(lute,wood,[[-.447,-.009,.021],[-.462,.073,.021]],.019,7);
  cord(lute,floss('#fff3db'),[[-.464,.061,.022],[.514,.227,.021]],.0041,25);
  for(let j=0;j<5;j++){
    const a=PI*j/4;
    cord(lute,floss('#edb675'),u=>body(.145+.039*cos(a)*u,.312+.354*u*sin(a),.005),.0059,9);
  }
  cord(lute,floss('#ffc87c'),t=>body(.216+t*.217,.456+.071*sin(4*PI*t),.005),.00397,23);
}

function pot(A,tuck){
  const {g,at,mat,pocket,cut,button,bead}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)bead('#bb7a39',400+s*dx,19,.033,.039,.23);
  pocket('#865d6b',400,96,205,122,.031,'#edc392',.371);
  const form=new T.Group();form.position.set(...at(400,106,.188));form.rotation.set(.112,-.085,0);g.add(form);
  const colour=mat('#844127','satin','坭兴布壶'),dark=mat('#532a1c','suede','壶沿');
  const lathe=(profile,m)=>put(form,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),66),m);
  lathe([[0,-.15],[.096,-.151],[.13,-.15],[.148,-.134],[.193,-.127],[.24,-.096],[.27,-.06],[.278,-.018],[.271,.025],[.249,.069],[.213,.089],[.165,.11],[.148,.128],[.145,.139],[.137,.14],[.131,.13],[.133,.113],[.19,.081],[.207,.041],[.224,.01],[.202,-.031],[.139,-.067],[0,-.098]],colour);
  lathe([[0,.118],[.142,.124],[.156,.138],[.152,.144],[.095,.154],[.046,.162],[.034,.179],[0,.179]],dark);
  ball(form,colour,[0,.19,0],[.042,.04,.042]);
  for(const [h,r] of [[.131,.146],[-.142,.137],[.072,.245]])cord(form,dark,t=>[r*cos(t*tau),h,r*sin(t*tau)],.0061,74,true);
  for(const s of sides)ball(form,dark,[.191*s,.105,0],[.037,.044,.032]);
  const bail=(t,h=0)=>[.196*cos(PI*t),.113+.172*sin(PI*t),h];
  cord(form,mat('#cf8d47','twill','提梁'),t=>bail(t),.0234,41);
  cord(form,mat('#fad59a','linen','提梁缠绳'),t=>{
    const a=t*PI,r=.0227*cos(27*t*tau);
    return [(.196+r)*cos(a),.113+(.172+r)*sin(a),.0227*sin(t*27*tau)];
  },.0061,211);
  // Hollow spout with a turned lip.
  const nozzle=(u,v,h=0)=>{
    const a=u*tau,r=.059-.023*v+.014*v**8+h;
    return [-.219-.16*v+r*sin(a)*.704,.007+.132*v+r*sin(a)*.71-.023*sin(v*PI),r*cos(a)];
  };
  facing(form,colour,nozzle,.015,.213,{cols:38,rows:14,radial:false});
  cord(form,dark,u=>nozzle(u,1,.002),.0076,39,true);
  form.scale.z=.755;
  // The toy's neutral pose keeps both arms at the sides. Sew a cradle
  // between the pocket corners so it will still carry the clay teapot.
  const holder=(u,t,h=0)=>{
    const x=u*2-1;
    const p=at(400+x*105,131-.019*x,.031);
    const target=[form.position.x+.207*x,form.position.y-.162+.052*x*x,form.position.z+.042+.034*sin(PI*u)];
    return [mix(p[0],target[0],t),mix(p[1],target[1],t)+h-.027*sin(PI*t),mix(p[2],target[2],t)];
  };
  facing(g,mat('#9c7380','cord','壶底兜托'),(u,t)=>holder(1-u,t),.02,.221,{cols:28,rows:11,loop:false,radial:false});
  cord(g,floss('#ebbc89'),u=>holder(u,.961,.005),.0069,27);
  for(const u of [.011,.989])cord(g,floss('#b47b68'),t=>holder(u,t,.003),.009,13);
  A.fasten('#684132',400,98,.172,.031);
}
function lotus(A,tuck){
  const {mat,g,cut:{basis},line,knot,leaf,tack,bead,rope,oval}=A;
  const c='#ec866e',sage='#83a155',pale='#c6d98e';
  for(const y of [78,173])knot(400,y,46,c,.039);
  for(const s of sides){
    const x=400+s*114;
    line('#6a9b45',t=>[x+7*sin(t*PI),168+48*t,.013],.0042,11);
    for(const d of sides)leaf(sage,x,202,x+42*d,185,18,.017,'#58904b',d*4);
    const r=s===1?29:42;
    for(let k=-2;k<=2;k++)leaf(k%2?'#fd986f':'#fcc5bf',x,180,x+18*k,180-r+5*k*k,16,.022+.004*abs(k),'#df604c',k*1.3);
    for(let k=-1;k<=1;k++)leaf('#faafa3',x,180,x+22*k,155+11*abs(k),18,.039,'#f98067',-k*2);
  }
  if(tuck)return;
  const f=(u,v,h=0)=>{
    const t=1-v;
    let a=mix(.025+.17*t,tau-.025-.17*t,u);if(a>PI)a-=tau;
    const s=abs(sin(a)),back=max(0,-cos(a)),r=sin(11*a+.6)+.343*cos(19*a+.37);
    const end=.519+.439*back-.173*exp(-((a/.69)**2))+.08*r;
    const p=basis(a,.986-t*min(.967,end),.021+.086*t+.228*s**2*(1-v**3)+.026*r*t+h);
    p[1]+=.094*s**4*t+.075*s**2*sin(PI*t);
    return p;
  };
  facing(g,mat('#718b26','satin','荷叶斗篷'),f,.028,.375,{cols:232,rows:19,loop:false});
  cord(g,mat('#9cac40','satin','荷叶卷边'),u=>f(u,.013,.003),.014,233);
  stitch(g,floss(pale),u=>f(u,.039,.004),176,.0023);
  for(const u of [.001,.999])cord(g,floss('#7c9738'),t=>f(u,t,.007),.0116,22);
  for(let j=0;j<20;j++){
    const u=(j+.5)/20;
    const mid=(t,h=0)=>f(u+.008*cos(PI*t),t,.009+h);
    cord(g,floss('#9bb239'),t=>mid(t),.0063,27);
    for(const s of sides)for(const x of [.27,.53])cord(g,floss('#9faf49'),t=>f(u+.008*cos(PI*x)+s*t*.021,x-t*.18,.005),.0028,13);
  }
  const dew=solid('#c4e5cc',.164,.21);dew.transparent=true;dew.opacity=.794;
  for(const [u,v,r] of [[.077,.431,.015],[.116,.063,.025],[.14,.36,.011],[.852,.607,.02],[.928,.236,.029],[.889,.19,.012],[.341,.308,.014],[.432,.46,.022]]){
    const p=f(u,v,.014);
    ball(g,dew,p,[r,r*.951,r]);
    const n=new T.Vector3(...p);n.setY(.207).normalize().multiplyScalar(r*.91);
    ball(g,solid('#fdfffa',.17),[p[0]+n.x,p[1]+n.y+.223*r,p[2]+n.z],[.0049,.0041,.0041]);
  }
  for(const s of sides)rope('#779024',.013,[[400,15,.071],[400+51*s,-1,.113],[400+82*s,11,.111],[400+49*s,31,.138],[400,15,.108]]);
  A.tuft('#647a26',400,15,.026,.11);
}

function eaves(A,tuck){
  const {g,cut:{basis,pos},mat,knot}=A;
  for(const y of [68,162])knot(400,y,53,'#dfa670',.044);
  for(const u of [0,1]){
    cord(g,mat('#753120','slub','对襟滚条'),t=>pos(u,t,.009),.0127,43);
    stitch(g,floss('#f0c195'),t=>pos(.009+.982*u,t,.009),21,.00234);
  }
  if(tuck)return;
  for(let j=0;j<3;j++){
    const f=(u,v,h=0)=>{
      const t=1-v,k=.016+(.347-.116*j)*t**1.96;
      let a=mix(k,tau-k,u);if(a>PI)a-=tau;
      const side=abs(sin(a)),swoop=sin(2.1*abs(a))**2;
      const end=.316-.11*j+.084*swoop;
      const p=basis(a,.99-end*t,.014+.008*j+.066*t+.216*side**2*(1-v**3.41)-.027*side*j*t+h);
      p[1]+=t*(.088*side**7-.041*swoop+.009*j)+.079*side**3*sin(v*PI);
      return p;
    };
    const c=['#42393b','#473c3a','#403839'][j];
    facing(g,mat(c,'suede','真武阁飞檐'),f,.028,.176,{cols:188,rows:11,loop:false});
    cord(g,mat('#302a29','flannel','折檐包边'),t=>f(t,.005,.005),.0122,193);
    stitch(g,floss('#ebc28c'),t=>f(t,.073,.009),119,.00304);
    for(const u of [0,1])cord(g,floss('#7e5d3d'),t=>f(u,t,.002),.0087,23);
  }
}
function mango(A){
  const {button,cut,line,tack,rope,leaf,patch}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#ffdd95',400+s*dx,21,.05,.031,'#dda85e');
  const f=(u,t,h=0)=>{
    const a=u*2-1;
    const width=64+16*sin(PI*t);
    return [479+a*width+12*sin(t*PI),63-18*a-9*sin(a*3)+t*(155-59*abs(a)**2.6)+16*sin(t*PI)*a,.027+.065*sin(t*PI)*sin(u*PI)+h];
  };
  patch('#ffb915',(u,t)=>f(u,t),.029,31,22,'plush','芒果兜');
  for(let j=0;j<4;j++){
    const edge=(u,v)=>f(u,.714+.071*(j+v)+.014*sin(PI*u),.006);
    patch(['#efb429','#d7b638','#b4b146','#9fab43'][j],edge,.008,23,3,'flannel','绿果尾');
  }
  line('#ffca52',u=>f(u,0,.003),.014,32);
  tack('#ffe675',u=>f(u,.077,.004),19,.00317);
  for(const u of [0,1])line('#f8b62d',t=>f(u,t,.004),.008,24);
  rope('#74421b',.012,[[521,46],[516,35],[514,28]],.042);
  leaf('#537220',516,33,571,82,29,.045,'#789d34',3,'flannel',.682);
}
function bridge(A){
  const {strap,line,patch,tack,square,bead,knot,leaf}=A;
  strap('#ecdfd5',[[276,-23],[347,7],[404,31]],15,.017,'#efe1dd');
  strap('#5c6f84',[[554,-19],[428,12],[348,47],[297,89],[221,191]],22,.026,'#f7e6cd','flannel');
  for(const [x,y] of [[357,46],[311,84]]){
    knot(x,y,32,'#e2dace',.047);
    bead('#334a68',x,y,.062,.017);
    A.loop('#435574',x-13,y-11,14,7,.059,.005,.684);
  }
  const roof='#505263',pale='#decfc1',seam='#b3a494';
  for(const [x,y,w,h] of [[245,151,48,51],[300,124,51,78],[529,109,52,79],[573,146,41,43]]){
    const wall=(u,t)=>[x+w*(u-.5),y-16*sin(u*PI)+t*(h+16*sin(u*PI)),.038];
    patch(pale,wall,.019,11,11,'linen','黄姚老屋');
    for(const s of sides)for(const j of [0,1])square(roof,x+s*w*.227,y+h*(.29+j*.295),6,9,.046,null,.75,'twill');
    const cap=(u,t,h=0)=>[x+(w+19)*(u-.5),y-17*sin(u*PI)**.73+14*t,.048+h];
    patch(roof,cap,.014,12,6,'flannel','瓦顶');
    for(let i=0;i<12;i++)line('#6c6c78',v=>cap(i/11,v,.003),.00263,7);
    line(pale,t=>cap(t,0,.003),.0034,19);
  }
  for(const [x,y,w] of [[255,206,96],[553,191,87]]){
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      square((i+j)%2?'#90857f':'#a0968e',x+w*(i-2.5)/6+(j-.5)*4,y+9*j+1.4*sin(i),w/6,10,.048,'#877f77',3,'flannel');
    }
    line('#ead7b9',t=>[x-w*.5+t*w,y-5,.053],.00335,15);
  }
  const crest=(u,t,h=0)=>{
    const a=(u-.5)*2;
    const high=121+62*a**2;
    const low=224-76*sqrt(max(0,1-(a/.674)**2));
    return [432+129*a,mix(high,low,t),.054+.006*sin(t*PI)+h];
  };
  patch('#92847d',crest,.022,48,18,'suede','带龙桥桥面');
  for(const v of [.032,.117,.352,.671,.817,.958])line('#c9bcae',u=>crest(u,v,.004),.00332,61);
  for(let j=0;j<12;j++)line('#ad9c8b',v=>crest((j+.51)/12,v,.004),.00269,9);
  const arc=(u,t,d=0)=>[432+(84+12*t)*cos(PI*u),224-(78+12*t)*sin(PI*u),.067+d];
  patch('#d0bcaa',arc,.014,49,5,'suede','石拱');
  for(let i=0;i<=20;i++){
    line('#817977',t=>arc(i/20,t,.005),.0034,6);
    bead('#ecd7be',...arc(i/20,.888,.006),.0056);
  }
  for(let i=0;i<9;i++){
    const [x,y,z]=crest(i/8,0,.007);
    square('#a19285',x,y-4,8,15,z,null,1,'suede');bead('#e2ccb4',x,y-9,z+.007,.0098);
  }
  line('#e1d2bb',t=>crest(t,.016,.005),.0051,55);
}
function drum(A){
  const {g,knot,mat,oval,loop,leaf,line,tack,bead,cut:{pos}}=A;
  const c='#8c623b',rim='#c39156',ochre='#754624';
  const f=oval('#a27453',400,134,111,105,.028,ochre,.041,'suede',0,'铜鼓夹棉袋');
  const top=(x,y,h=0)=>[400+x*111,134+y*105,.028+.041*(1-x*x-y*y)+h];
  for(const r of [.923,.801,.348,.26]){
    line(ochre,t=>f(t,r,.004),.0062,71,true);
    line(rim,t=>f(t,r+.021,.004),.004,71,true);
  }
  for(let j=0;j<12;j++){
    const a=tau*j/12;
    const ray=(u,v,h=0)=>{
      const t=(u-.5)*(.139-.13*v),s=.339+.422*v;
      return top(s*cos(a)-t*sin(a),s*sin(a)+t*cos(a),.007+.007*sin(PI*u)+h);
    };
    A.patch(j%2?'#b27634':'#966034',(u,t)=>ray(1-u,t),.014,6,9,'satin','太阳芒纹');
    line('#e0a362',t=>ray(.514,t,.002),.00284,11);
    bead('#81532c',...f(j/12,.873,.007),.0126,.21);
  }
  tack('#b5855d',t=>f(t,.972,.009),71,.0027);
  knot(400,18,51,'#121626',.042);
  stitch(g,floss('#c68d53'),u=>pos(u,.069,.009),89,.00364);
}
function yao(A){
  const {g,mat,cut:{pos},knot}=A;
  for(const y of [51,141])knot(400,y,47,'#be190b',.04);
  for(const u of [0,1])cord(g,mat('#c41810','suede','朱红滚边'),t=>pos(u,t,.01),.018,43);
  cord(g,mat('#c31611','suede','立领红边'),t=>pos(t,.984,.013),.0136,143);
  stitch(g,floss('#e65628'),t=>pos(t,.93,.018),126,.00242);
}

function cascade(A){
  const {g,mat,cut:{basis},rope,line,leaf}=A;
  const cream='#ffeacd';
  rope('#baaa77',.004,[[315,-5],[297,41],[287,85],[276,134]],.015);
  for(const [x,y,b,a] of [[305,39,263,19],[305,39,351,11],[305,39,379,50],[300,51,329,95],[289,84,252,81],[289,84,319,132],[289,84,264,125],[301,38,324,-2],[298,56,268,45],[292,75,333,60]]){
    leaf('#ecd6a3',x,y,b,a,12,.019,cream,-3,'satin');
  }
  const rows=[[.57,.113,.075,21,.024],[.743,.314,.194,18,.056],[.965,.592,.407,13,.094]];
  for(const [j,[start,to,left,k,d]] of rows.entries()){
    const f=(u,v,h=0)=>{
      const t=1-v,a=mix(left-.464*(1-j*.345)-(.59-j*.134)*t,.813+.365*t-.121*j,u);
      const gather=sin(k*tau*u+.19*cos(v*11)+.27*sin(a*8))+.259*sin(2*k*tau*u);
      const wave=.035*sin(u*tau*3.4+j)+.014*cos(u*tau*6)+.017*abs(gather);
      const edge=to+wave+.069*(u-.5);
      const p=basis(a,mix(min(.976,start+.114*(u-.5)),edge,t),.006+.028*(2-j)*v+d*t+(.006+.017*t)*gather+h);
      p[1]+=.015*sin(5*a+.38)*t;return p;
    };
    facing(g,mat(j===2?'#fff3df':'#f4e7d2','gauze','瀑布纱片'),f,.009,.266,{loop:false,cols:k*8,rows:15});
    for(const u of [.003,.997])cord(g,floss(cream),t=>f(u,t,.002),.0054,22);
    cord(g,floss('#ffedd6'),u=>f(u,.014,.003),.0082,k*8);
    stitch(g,floss('#f4e5ce'),u=>f(u,.063,.002),k*5,.00296);
    if(j===2)pileEdge(g,'#ffecd0',t=>f(t,.97,.003),32,.009,.0059);
  }
}
function turtle(A){
  const {at,mat,strap,rope,oval,padded,bead,line,tack,patch}=A;
  const moss='#766016',lime='#bfbd60',thread='#e9d994';
  for(const s of sides){
    strap('#706016',[[400+141*s,-11],[400+112*s,39],[400+83*s,85]],25,.02,'#987339','cord');
    A.leaf('#cabf66',400+s*83,89,400+s*198,147,66,.071,'#b8a353',17*s,'flannel',.482);
    A.fasten(lime,400+s*104,124,.07,.0116);
  }
  padded('#cbd77c',400,45,.147,.104,.064,.082,'suede',0,'小海龟');
  for(const x of [372,428]){
    bead('#251519',x,35,.144,.019);bead('#fff3db',x-2,32,.16,.0043);
  }
  rope('#694722',.0034,[[391,49],[400,54],[409,49]],.148);
  const pos=(x,y,h=0)=>{
    const q=abs(x)**2.515+abs(y)**2.515;
    const grid=abs(cos(PI*(x*2+y*1.45))*cos(PI*(x*2-y*1.45)));
    return [400+112*x,136+86*y,.027+.069*(1-q)+.018*grid+h];
  };
  const face=(u,t)=>{
    const y=(t*2-1)*.999,x=(u*2-1)*(1-abs(y)**2.515)**(1/2.515);
    return pos(x,y);
  };
  patch('#77601a',face,.028,52,41,'flannel','菱格龟甲');
  const rim=(u,r=1,h=0)=>pos(sp(cos(tau*u),2/2.515)*r,sp(sin(tau*u),2/2.515)*r,h);
  line(mat('#604d12','cord','龟甲绒边'),t=>rim(t,.963,.01),.016,74,true);
  for(const s of sides)for(let i=-3;i<3;i++){
    const x=t=>(i+.5+s*1.45*t)*.5;
    const ys=Array.from({length:161},(_,j)=>j/80-1).filter(y=>abs(x(y))**2.515+abs(y)**2.515<.836);
    if(ys.length<3)continue;
    const seq=t=>{const y=mix(ys[0],ys.at(-1),t);return pos(x(y),y,.006)};
    tack(thread,seq,max(4,round(ys.length/7)),.0028);
  }
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)if((i+j)%2!==0&&abs(i/4)**2.5+abs(j/2.9)**2.5<.79)bead(thread,...pos(i/4,j/2.9,.011),.0098);
}
function salt(A){
  const {g,mat,at,cut:{basis},rope,strap,square,line,tack}=A;
  const ash='#433939',cream='#f9ecdd';
  const waist=(u,t,h=0)=>basis(tau*(u-.5),.856+t*.148,.017+.017*sin(PI*t)+.007*cos(4*t*PI)+h);
  facing(g,mat(ash,'crepe','围腰束带'),waist,.021,.071,{cols:144,rows:9});
  for(const s of sides){
    for(const [x,y] of [[0,0],[22,23],[-17,29],[5,48]]){
      square('#f8edda',400+141*s+x,126+y,17,21,.015,'#c1a689',2,'jersey',.63,.004,'方形盐花绣');
    }
    strap(ash,[[542,36],[540+s*16,114],[528+s*27,219]],28,.048,'#69554f','crepe');
  }
  A.bow(538,29,88,ash,.054,'crepe',.47);
  const rock=new T.Group();rock.position.set(...at(360,114,.128));rock.rotation.set(.22,-.164,.071);g.add(rock);
  A.fasten(ash,356,105,.099,.027);
  const f=(u,t,h=0)=>{
    const a=tau*u,r=.118+.078*sin(t*PI*.71)+.01*cos(9*a)+.004*sin(24*a+t*6)+h;
    return [r*sin(a),-.136+.213*t+.007*sin(a*11)*t,r*.784*cos(a)];
  };
  facing(rock,mat('#4e413b','curls','盐槽绒袋'),f,.037,.219,{cols:76,rows:16});
  cord(rock,mat('#5c4947','burlap','岩槽边'),u=>f(u,.983,.003),.023,93,true);
  ball(rock,mat('#574739','boucle','盐槽底'),[0,-.123,0],[.13,.031,.106]);
  ball(rock,mat('#d5c9c7','flannel','盐面'),[0,.04,0],[.173,.06,.133]);
  for(let i=0;i<46;i++){
    const r=.138*sqrt(i/45),a=i*2.39996;
    const s=.029+.012*abs(sin(i*81.61));
    const cube=put(rock,new T.BoxGeometry(s,s,s),mat(i%2?'#ffede0':'#ffffef','satin','方粒绣结'),[r*cos(a),.117-.056*i/45+.009*sin(12*i),r*.827*sin(a)]);
    cube.rotation.set(i*.774,5.82*i,3.75*i);
  }
}
function lantern(A){
  const {g,mat,cut:{pos},knot,oval,leaf,rope,line,tack,loop,bead,tassel}=A;
  const cream='#ffd79c',gold='#ffbe2c',orange='#f48914';
  for(const u of [0,1])pileEdge(g,cream,v=>pos(u,v,.012),42,.012,.008);
  for(const y of [46,156])knot(400,y,41,cream,.061);
  const glow=mat('#ffd978','satin','金鲤鱼灯');
  const fish=oval(glow,499,104,73,46,.024,orange,.043,'satin',-.143,'金鲤鱼灯');
  for(const [x,y,b,a,w] of [[540,97,558,38,26],[550,97,589,52,31],[483,75,493,51,17],[495,139,482,156,22]]){
    const f=leaf('#ffbf26',x,y,b,a,w,.039,'#fff281',6,'satin',.62);
    for(const u of [0,1])line(orange,t=>f(u,t,.002),.0035,13);
  }
  for(let j=0;j<5;j++){
    const x=465+j*19;
    line(orange,t=>{
      const u=(x-499)/73,v=(t*2-1)*sqrt(1-u*u);
      return [x+13*sin(PI*t),105+v*45-10*u,.029+.043*(1-u*u-v*v)];
    },.0046,24);
  }
  bead('#f5ab27',448,103,.053,.028);bead('#311712',448,102,.073,.017);bead(cream,446,100,.086,.006);
  tassel(473,152,63,gold,.045);
  for(const [x,y] of [[287,170],[324,183],[553,166],[518,197]]){
    line('#ffbc51',t=>[x+20*t*cos(PI*3*t),y+16*t*sin(PI*3*t),.013],.0039,32);
  }
}
function kapok(A,tuck){
  const {g,at,mat,cut,line,pocket,button,tack}=A;
  for(const s of sides){
    const x=400+126*s;
    pocket('#f2a214',x,115,99,85,.024,'#ffda6e',.418);
    button('#df8a25',x,115,.047,.048,'#602d11');
  }
  tack('#c77c19',t=>[400,43+208*t,.007],19,.0024);
  if(tuck)return;
  const f=(u,v,h=0)=>{
    const a=tau*(u-.5),p=abs(a),raise=sin(a)**2;
    const l=abs(cos(a*5.5))**.68;
    const t=1-v;
    const q=cut.basis(a,.817+.18*v,.008+(.051+.133*raise)*t+.052*l*t+h);
    q[1]+=.188*v+(.138*raise-.032)*t-(.069+.047*exp(-((a/.33)**2)))*l*t+.052*sin(PI*t);
    return q;
  };
  facing(g,mat('#ca2d13','plush','木棉瓣领'),f,.041,.312,{cols:174,rows:16});
  for(let j=0;j<11;j++){
    const a=.5+(j+.5)/11;
    cord(g,mat('#a22512','flannel','瓣缝'),t=>f(a%1,t,.004),.0056,14);
    for(const s of sides)cord(g,floss('#d24b1c'),t=>f((a+s*t*.019+1)%1,1-t*.787,.004),.0036,21);
  }
  const centre=f(.5,.494,.011);
  ball(g,mat('#df7b13','flannel','花蕊托'),centre,[.061,.062,.028]);
  const root=f(.5,.494,-.018),thread=floss('#ef9416');
  for(let j=-1;j<7;j++){
    const a=tau*j/7,r=j<0?0:.055;
    const q=[centre[0]+r*cos(a),centre[1]+r*sin(a),centre[2]+.026];
    cord(g,thread,[root,centre,q],.009,9);
    ball(g,mat('#fcae1e','curls','木棉蕊'),q,[.031,.029,.028]);
  }
}

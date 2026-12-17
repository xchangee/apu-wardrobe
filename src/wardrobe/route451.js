import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {estuary} from './city-forms.js';
import {shade} from './tailor.js';
import {tier,corolla} from './city-ruffles.js';
export function route451(A,tuck){
  const set=[theatre,peppers,ruby,delta,scrolls,thatch,beacon,weave,bottle,tower,jujube,petals,celadon,flight,bamboo];
  set[A.n-451](A,tuck);
}
function theatre(A){
  const {square,rope,leaf,patch,line,strap,bead}=A;
  const peach='#ffe0b2',celadon='#8bb7a8';
  for(const s of sides){
    strap('#ffcfbc',[[400+s*113,-28],[400+s*42,3],[400+s*7,38],[400+s*8,192],[400+s*29,226],[400+s*57,238]],9,.021,'#fcc0a1','satin');
    for(const [x,y,a,b] of [[88,211,166,161],[128,177,160,101],[108,186,66,125],[79,208,55,152]]){
      leaf('#b7b489',400+s*x,y,400+s*a,b,18,.016,'#f5dca9',-s*4);
    }
    corolla(A,400+s*121,148,.022,.104,[['#ffc2bb',10,.945,.385,.056,.013],['#f79888',9,.729,.298,.066,.078],['#ffbba8',8,.501,.228,.12,.043]],'#efb068','satin',0,-s*.063);
    for(const [x,y,r] of [[116,101,25],[144,83,16],[155,63,19],[86,198,16]])A.flower(400+s*x,y,r,'#ffd7ce','#f7da95',.023);
  }
  for(const [k,w,y] of [[0,61,73],[1,33,28]]){
    const roof=(u,t,h=0)=>{
      const q=u*2-1;
      return [400+w*q*(.378+.622*t),y-39+41*t-21*t**2*abs(q)**3,.057+.008*sin(PI*t)+h];
    };
    patch(celadon,(u,t)=>roof(u,t),.024,19,8,'satin','牡丹亭飞檐');
    for(let i=1;i<8;i++)line('#e2cbb1',t=>roof(i/8,t,.002),.0027,7);
    line(peach,t=>roof(t,1,.001),.009,28);
    for(const s of sides)bead(peach,400+s*w,y-18,.063,.009);
  }
  for(const x of [356,382,418,444])square('#d89e76',x,98,7,48,.044,'#f0c994',1,'satin');
  square('#ad8a67',400,124,118,9,.058,peach,4,'satin');
  for(const s of sides)A.loop(peach,400+s*41,136,13,8,.061,.0044,s*.45);
}
function peppers(A,tuck){
  const {collar,button,g,mat,cut:{basis},oval,line,tack,rope,patch}=A;
  if(!tuck)collar('#f9eada','#fff0dc',143,37,.026,0,'jersey',8);
  for(const y of [14,66])button('#84502f',400,y,.024,.041,'#fff1d6');
  A.waist(102,20,'#ba7a41','#9a5e31','canvas');
  for(let j=0;j<3;j++)cord(g,mat('#d39755','linen','麻花编绳'),u=>{
    const a=tau*(u-.5),p=tau*(33*u+j/3);
    return basis(a,.532-.086*sin(a)**14+.021*cos(p),.019+.013*sin(p));
  },.0098,266,true);
  const x=481,y=158;
  oval('#c58d55',x,y,80,76,.049,'#835126',.006,'burlap',.21,'晒匾');
  for(const s of sides)for(let i=-4;i<=4;i++){
    const r=sqrt(68**2-(i*14)**2);
    line(s<0?'#e1a968':'#d49549',t=>[x+(s<0?14*i:r*(t*2-1)),y+(s>0?14*i:r*(t*2-1)),.057+.002*cos(PI*7*t+i*PI)],.0038,14);
  }
  for(let i=0;i<3;i++){
    A.loop(i?'#c98c4a':'#ebb274',x,y,71+4*i,70+4*i,.062,.0098);
  }
  for(let k=0;k<14;k++){
    const a=tau*k/14;
    line('#f5d28f',t=>[x+(69+13*t)*cos(a),y+(68+13*t)*sin(a),.072],.0042,7);
  }
  for(const s of sides){
    const pod=(u,t,d=0)=>[x+s*(5+47*t+7*sin(PI*t))+(u-.5)*(3+32*(1-t**1.48)),126+t*78+s*8-.14*s*18*u,.077+.027*sin(u*PI)*(1-t*t)+d];
    patch(s<0?'#b40b16':'#d7071b',(u,t)=>pod(u,t),.026,9,14,'velvet','红椒');
    line('#e73527',t=>pod(.272,t,.002),.0032,14);
    rope('#325720',.0089,[[481,97],[481+s*3,115],[485+s*10,130+8*s]],.084);
  }
}
function ruby(A,tuck){
  const {g,cut:{pos},mat,line,patch,leaf,tack,padded}=A;
  const seam='#efa95a',flesh='#7d0f24';
  const pit=(u,t,d=0)=>{
    const w=15+79*sin(PI*t)**1.12;
    return [400+(u-.5)*w*2,-8+251*t,-.026+.007*sin(PI*t)+d];
  };
  patch(flesh,(u,t)=>pit(u,t),.019,27,26,'plush','石榴囊');
  for(let j=0;j<8;j++){
    const qty=[0,2,3,4,4,3,2,1][j];
    for(let i=0;i<qty;i++){
      const x=400+(i-(qty-1)*.5)*32+6*sin(i+j),y=19+28*j+5*cos(i*1.73+j);
      const c=['#bd0e39','#df1d54','#b91e3f'][(i+j)%3];
      padded(c,x,y,.04,.038,.002,.034,'velvet',i*.241,'石榴籽');
      A.bead('#f88390',x-5,y-6,.024,.006);
    }
  }
  for(const u of [0,1])cord(g,mat(seam,'satin','石榴皮翻缝'),t=>pos(u,t,.004),.011,37);
  if(!tuck){
    const pointed=(u,t,h=0)=>{
      const a=tau*(u-.5);
      const p=A.cut.basis(a,.798+.181*t+.131*sin(a)**6*(1-t),.018+.056*t+h);
      p[1]+=.076*t*(.48+.52*Math.asin(cos(16*a))*2/PI)-.026;
      // Only the central point turns down to give the chin room to bow.
      p[1]-=.033*t*Math.max(0,cos(a))**23;
      return p;
    };
    facing(g,mat('#990722','velvet','石榴冠领口'),pointed,.036,.143,{cols:160,rows:11});
    cord(g,floss(seam),u=>pointed(u,1,.001),.0062,147,true);
    for(const s of sides){
      leaf('#85812d',400+s*114,18,400+s*186,46,46,.082,'#aeb356',0,'velvet',.573);
      leaf('#61641c',400+s*97,19,400+s*102,94,46,.071,'#b1ab4f',s*5,'velvet',.469);
    }
  }
}
function delta(A){
  const {line,tack,patch,strap,rope}=A;
  const white='#f9e8d0',sand='#ebd0a8';
  const shore=estuary;
  const desert=(u,t,d=0)=>[mix(197,shore(t),u),-25+255*t,.015+d];
  line(white,t=>desert(1,t,.002),.0078,57);
  tack('#f8e6bd',t=>[shore(t)+17,-21+248*t,.009],35,.0031);
  for(const [t,r] of [[.181,14],[.284,23],[.369,19],[.427,23],[.512,12],[.64,13],[.751,12]]){
    const x=shore(t)-r*1.45,y=t*255-25;
    line(white,v=>[x+r*v*cos(v*tau*1.3),y+r*v*sin(v*tau*1.3),.023],.0058,32);
  }
  const blue='#2f506f';
  for(const s of sides)strap(blue,[[400+s*153,-26],[400+s*91,-9],[399,3]],21,.027,'#f0d5b3','twill');
  tack(white,t=>[208+384*t,238,.009],28,.0038);
}
function scrolls(A){
  const {strap,g,cut:{basis},mat,rope,line,square,loop}=A;
  strap('#eee3cd',[[249,-23],[348,21],[402,59]],18,.018,'#fff1df','linen');
  strap('#96a99e',[[526,-25],[399,60],[294,103],[251,249]],25,.027,'#fbe6c4','linen');
  A.waist(113,41,'#182e54','#4a505f','twill',.017);
  for(let j=0;j<5;j++){
    const x=462+24*j;
    const f=square('#e3bb87',x,139,23,115,.056,'#ad8055',4,'linen',-.156,.004,'竹简绢条');
    for(const u of [.16,.82])line('#d8ab78',t=>f(u,t,.002),.002,8);
    for(const y of [95,183])line('#754127',t=>[x+24*(t-.5)+.145*(y-137),y-j*2,.068],.006,9);
  }
  A.oval('#995b33',446,98,18,17,.073,null,.014,'suede');
  line('#e2b77a',t=>[446+t*18*cos(t*tau*2.7),98+t*17*sin(t*tau*2.7),.089],.0049,37);
  A.fasten('#82512d',451,97,.07,.008);
}
function thatch(A,tuck){
  const {g,cut:{basis},button,pocket,mat,line,strap,patch,tack}=A;
  const wheat='#df9e4c';
  if(!tuck)for(let j=2;j>=0;j--){
    const n=142+j*16;
    const point=(u,t,h=0)=>{
      const w=.026+(.085*j+.041*t);
      const a=mix(w,tau-w,u);
      const tilt=a>PI?a-tau:a;
      const v=.987-.102*j-.147*t;
      const p=basis(tilt,v,.082+.026*j+.018*t+h);
      const arch=cos(tilt),b=sin(tilt)**2;
      p[0]+=(.066*j*.42+.006*t+.049*b*b)*sin(tilt);
      p[1]+=(.049*j+.041*t)*b+.086*b**3-.024*arch+.008*cos(tilt*12);
      return p;
    };
    const mount=(u,t)=>{
      const p=point(u,0,-.016);
      const w=.026+.085*j;
      const a=mix(w,tau-w,u);
      const q=j===0?basis(a>PI?a-tau:a,.978,.008):basis(a>PI?a-tau:a,.971-.087*j,.021+j*.016);
      return p.map((x,i)=>mix(q[i],x,t));
    };
    facing(g,mat(wheat,'linen','檐领回折'),(u,t)=>mount(u,1-t),.019,.112,{cols:122,rows:4,loop:false});
    facing(g,mat(j%2?'#ce8b46':wheat,'linen','海草檐底'),(u,t)=>point(u,1-t),.024,.081,{cols:130,rows:5,loop:false});
    for(let i=0;i<n;i++){
      const u=(i+.5)/n;
      for(let k=0;k<2;k++){
        const twine=mat(['#eaae62','#c8813e','#f6c381','#e29441','#e1ae6c'][(i*3+7*k+j)%5],'suede','麦色流苏');
        cord(g,twine,t=>point(u+(k-.5)*.538/n+.00057*cos(i+4*t),t*(1.194+.144*sin(13*i+k*7)),.007+.005*sin(PI*t)+.004*k),k?.0057:.0079,5,false,5);
      }
    }
    cord(g,floss('#c58540'),u=>point(u,.11,.016),.006,136);
  }
  strap('#7d8fa2',[[399,-24],[399,92],[399,240]],21,.021,'#e5ba9a','flannel');
  for(const s of sides)pocket('#8091a6',400+s*124,142,95,79,.022,'#e8bd93',.367);
  for(const y of [103,178])button('#cf8950',400,y,.045,.04,'#4b261b','suede');
}
function beacon(A,tuck){
  const {leaf,collar,rope,patch,tack,line,pocket,square,bead}=A;
  const c='#121f47',lip='#fce4bf';
  if(!tuck){
    const flaps=collar(lip,'#ffeace',189,34,.038,0,'jersey',18);
    for(const f of flaps)line(c,u=>f(u,.693,.003),.0093,27);
    for(const s of sides)leaf(lip,400,28,400+58*s,133,42,.064,'#eecfb4',s*5,'jersey');
    A.square(lip,400,38,44,47,.073,'#fbdca9',16,'jersey',0,.011,'水手领结');
  }
  const x=507;
  const tower=(u,t)=>[x+(u-.5)*(31+24*t),90+t*93,.027];
  patch('#f3ede8',tower,.019,9,12,'flannel','白灯塔');
  square('#dcb04e',x,77,42,27,.029,'#efbd63',2,'satin');
  for(let i=0;i<5;i++)line('#d07920',t=>[x-18+i*9,64+t*26,.035],.0026,8);
  const roof=(u,t)=>[x+(u-.5)*(4+56*t),43+24*t,.043];
  patch('#b41010',roof,.016,13,7,'velvet','灯塔红顶');bead('#db9048',x,41,.05,.011);
  square('#faf4ef',x,94,57,7,.041,null,2,'flannel');
  bead('#172137',x,115,.039,.015);
  pocket(c,x,135,109,90,.044,'#f4d6aa',.385);
}
function weave(A){
  const {cut,button,line,tack,patch,rope}=A;
  const x0=208*cut.scale*sp(sin(.417));
  const rim=(u,t,d=0)=>{
    const s=sin(PI*u),a=2*u-1;
    return [400+a*(115-28*t**2.31),54+36*s+t*(133-7*s-28*a**6),.022+.076*s**.74*(1-.51*t)+d];
  };
  patch('#99612d',(u,t)=>rim(u,t,-.008),.021,36,16,'linen','柳篮袋衬');
  const nx=14,ny=9;
  const up=(u,t)=>.01*sin(PI*u*nx)*sin(PI*t*ny);
  for(let i=0;i<nx;i++){
    const willow=(a,t,h=0)=>{
      const u=(i+.096+.808*a)/nx;
      return rim(u,t,.009+up(u,t)+h);
    };
    patch(i%2?'#daa15a':'#d49043',(a,t)=>willow(a,t),.009,4,ny*4,'twill','柳编经带');
    line('#f7b96c',t=>willow(.18,t,.002),.0021,ny*4);
  }
  for(let j=0;j<ny;j++){
    const rung=(u,v,h=0)=>{
      const t=(j+.026+.943*v)/ny;
      return rim(u,t,.009-up(u,t)+h+.003*sin(PI*v));
    };
    patch(j%2?'#e5a052':'#e8ae61',(u,v)=>rung(u,v),.01,4*nx,4,'suede','柳编纬带');
    line('#fed294',u=>rung(u,.15,.001),.0028,4*nx);
  }
  for(const t of [0,1])line('#c88440',u=>rim(u,t,.016),.011,39);
  for(const s of sides){
    button('#e9b267',400+s*x0,19,.048,.035,'#71371d','suede');
    for(const k of sides)rope('#ebc788',.0069,[[400+s*x0-11*k,44],[400+s*x0,55],[400+s*x0+13*k,67]],.053);
  }
  tack('#f8e0b0',t=>[210+380*t,225,.013],27,.0033);
}
function bottle(A){
  const {strap,knot,patch,line,leaf,square,rope}=A;
  strap('#e3bdbe',[[510,-26],[380,24],[325,66],[333,224],[360,246]],15,.021,'#ffdac7','flannel');
  for(const y of [67,155])knot(330,y,37,'#eac6c0',.047);
  const c='#241922',x=473;
  const urn=(u,t,d=0)=>{
    const w=21+39*exp(-(((t-.67)/.274)**2))-4*sin(PI*t*4);
    return [x+(2*u-1)*w,32+t*169,.028+.03*sin(u*PI)*sin(PI*t*.87)+d];
  };
  patch(c,(u,t)=>urn(u,t),.022,21,28,'satin','黑陶镂花');
  for(const [w,y] of [[57,31],[68,201]])square('#281923',x,y,w,9,.04,'#452f36',4,'suede');
  for(const dx of [-1,0,1])for(let i=0;i<6;i++){
    const a=i*tau/6+PI*.5,r=dx?17:28;
    const X=x+dx*39;
    leaf('#eddbcc',X+4*cos(a),132+4*sin(a),X+r*cos(a),132+1.167*r*sin(a),dx?7:12,dx?.05:.057,null,0,'jersey');
  }
  for(const [x,y] of [[252,191],[542,179]])for(let i=0;i<3;i++)line('#e4baa5',t=>[x+19*i+t*16*cos(t*tau*1.326),y-13*(i%2)+t*13*sin(t*tau*1.326),.015],.0043,25);
}
function tower(A){
  const {knot,patch,square,rope,line,tack}=A;
  const red='#8f111c',blue='#7e909c';
  for(const s of sides){
    square(red,400+s*29,107,51,260,.018,'#691119',4,'velvet');
    tack('#cd7045',t=>[400+s*45,15+219*t,.024],21);
    rope('#f2c985',.0047,[[400+63*s,196],[400+122*s,188],[400+163*s,176]],.016);
    for(let j=0;j<4;j++)line('#f8d399',t=>[400+s*(78+24*j+t*15*cos(t*tau*1.21)),174-9*j+17*t*sin(t*tau*1.21),.02],.0051,23);
  }
  for(let j=3;j>=0;j--){
    const roof=(u,t,h=0)=>{
      const a=u*2-1;
      return [400+a*(71+16*j)*(.73+.27*t),-13+j*23+27*t-14*t**2*abs(a)**5,.06+.005*(3-j)+h];
    };
    patch('#526374',(u,t)=>roof(u,t),.018,26,6,'suede','光岳楼飞檐');
    for(let i=1;i<16;i++)line(blue,t=>roof(i/16,t,.003),.0033,6);
    line('#adc0bf',u=>roof(u,.971,.003),.0049,32);
  }
  for(const y of [133,197])knot(400,y,39,'#ba1320',.05);
}
function jujube(A){
  const {cut,button,line,patch,leaf,loop,tack}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#cd8440',400+s*dx,21,.051,.046,'#804122','suede');
  const f=(s,u,t,d=0)=>{
    const r=sin(t*PI)**.495,x=400+r*37*cos(t*PI);
    return [mix(x,400+s*(2+96*r),u),41+162*t,.038+.031*sin(t*PI)*(1-u*u)+d];
  };
  for(const s of sides){
    patch(s<0?'#8f9027':'#a44023',(u,t)=>f(s,s<0?1-u:u,t),.033,15,24,'curls','半红冬枣');
    line('#efb552',t=>f(s,1,t),.013,32);
    tack('#ffd582',t=>f(s,.951,t,.003),23,.0024);
  }
  const l=leaf('#56621e',476,44,335,119,54,.08,'#ceae5a',4,'flannel',.66);
  A.fasten('#657526',448,59,.078,.008);
  for(let j=0;j<6;j++)for(const s of sides)line('#869344',t=>l(.5+.432*t*s,.112+j*.121+t*.14,.003),.0027,6);
}
function petals(A,tuck){
  const {g,cut:{basis},mat,leaf}=A;
  // The individual petals overlap at their outside edges. Shape the hem
  // in three dimensions to keep the lobes visible behind the first tier.
  for(let k=0;k<3;k++){
    const count=[15,13,12][k],phase=k===1?.49:0;
    const c=['#dc5482','#f37b9e','#ffb5c4'][k],lip=['#fc9bba','#ffc1d0','#ffe0db'][k];
    for(let j=0;j<count;j++){
      const arc=(u,t,h=0)=>{
        const f=sin(PI*u),x=2*u-1;
        const theta=tau*(j+phase+x*(.529+.058*sin(t*PI)))/count;
        const a=theta>PI?theta-tau:theta;
        const v=mix(.317+.171*k,.039+.162*k,t);
        const l=.005+.133*t**.93+.019*k*t+.008*sin(3*a+2*t)*t+.011*f*t-.011*x*t;
        const p=basis(a,v,l+h);
        p[1]-=t**2*(.066*f**.706+.004*sin(u*tau*3)-.021);
        return p;
      };
      facing(g,mat(c,'satin','牡丹分瓣裙摆'),(u,t)=>arc(u,1-t),.014,.224,{loop:false,cols:16,rows:10,light:.063});
      cord(g,floss(lip),u=>arc(u,1,.002),.0061,22);
      for(const u of [0,1])cord(g,floss(lip),t=>arc(u,t,.001),.0041,12);
      stitch(g,floss(lip),u=>arc(u,.951,.002),12,.0021);
    }
  }
  A.waist(63,17,'#cf9458','#ffe1ad','brocade',.003);
  if(!tuck){
    for(const s of sides){
      leaf('#73944f',400,58,400+s*121,91,41,.035,'#b6c786',4,'gauze',.496);
      leaf('#718840',430,61,400+s*144,35,37,.053,'#9db362',4,'satin');
      for(let j=0;j<5;j++){
        const x=400+s*(93+28*j);
        leaf('#f9aec4',x-s*26,-26,x+s*31,44-4*j,56,.037+.003*j,'#ffd0d7',0,'gauze',.42);
      }
    }
    corolla(A,400,54,.082,.155,[['#faacc6',10,1.12,.301,.153,.085],['#ed6a91',9,.905,.331,.33,.033],['#e74378',8,.713,.329,.421,.025],['#f4658b',8,.492,.207,.563,.084]],'#ffd144','satin',-.418);
  }
}
function celadon(A){
  const {strap,tassel,bow,line,g,mat,rope}=A;
  strap('#f5e6cc',[[264,-26],[325,11],[385,46]],19,.022,'#eacdb3','gauze');
  strap('#a2b4c0',[[522,-27],[395,46],[274,103],[234,206]],26,.029,'#e9d3b8','suede');
  bow(241,184,62,'#95aeb8',.046,'flannel',.807);
  const group=new T.Group();g.add(group);
  group.position.set(.004,.55,.733);group.rotation.x=.289;group.scale.z=.879;
  const profile=[[0,-.124],[.101,-.124],[.108,-.13],[.115,-.142],[.133,-.14],[.138,-.119],[.123,-.098],[.174,-.073],[.212,-.042],[.244,-.004],[.264,.045],[.269,.086],[.265,.094],[.25,.099],[.238,.093],[.231,.069],[.216,.015],[.191,-.024],[.151,-.058],[.09,-.074],[0,-.078]];
  const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),59);
  const vase=put(group,geo,mat('#a6bdbb','suede','汝瓷软布洗'));
  shade(vase,(x,y,z,k)=>.819+.132*(y+.14)/.24-.112*(k%profile.length>15));
  for(const [r,y,rad] of [[.252,.094,.0095],[.122,-.138,.0068]])
    cord(group,mat('#cbdcd4','velvet','布洗包边'),t=>[r*sin(t*tau),y,r*cos(t*tau)],rad,61,true);
  for(let j=0;j<20;j++){
    const t=tau*(j+.14*sin(j*3))/20;
    const coord=(k,a,h)=>{
      const [r,y]=profile[k];return [(r+h)*sin(a),y,(r+h)*cos(a)];
    };
    const ink=floss('#c6af93');
    for(const [i,d] of [[8,.0021],[17,-.0024]]){
      const p=[coord(i-1,t-.06,d),coord(i,t+.084,d),coord(i+1,t-.072,d),coord(i+2,t+.039,d)];
      cord(group,ink,p,.0015,9);
      cord(group,ink,[p[1],coord(i+1,t+.191,d),coord(i+1,t+.241,d)],.0013,6);
    }
  }
  for(const s of sides){
    const lip=(u,t,h=0)=>{
      const p=A.at(400+s*(83+21*u),125+t*16,.018);
      const x=mix(p[0],s*(.084+.069*u),t);
      const fall=sin(PI*t);
      return [x,mix(p[1],.553,t)-.016*fall+.032*(.5-u),mix(p[2],.634,t)+h];
    };
    facing(g,mat('#99aab1','linen','布洗固定耳'),(u,t)=>lip(s===-1?1-u:u,t),.027,.145,{cols:6,rows:12,loop:false,radial:false});
    for(const u of [.065,.935])cord(g,floss('#eed9bd'),t=>lip(u,t,.002),.0043,16);
    const hub=A.at(400+s*93,125,.011);
    ball(g,mat('#809ca6','suede','固定环脚'),hub,[.034,.025,.017]);
  }
}
function flight(A,tuck){
  const {patch,line,tack,rope,bead}=A;
  for(const s of sides){
    const c=['#1c6bba','#3382d1','#f6b72b','#ffdc98'];
    for(let j=0;j<4;j++){
      const strip=(u,t,h=0)=>{
        const a=PI*.5*t,r=3+36*(j+u);
        return [400+s*(29+r*cos(a)),224-r*1.063*sin(a),.029+.014*sin(PI*u)+h];
      };
      patch(c[j],(u,t)=>strip(s>0?1-u:u,t),.022,8,21,'shell','伞衣拼袋');
      for(const u of [.088,.905])tack(blend(c[j],'#663414',.33),t=>strip(u,t,.001),14,.0021);
      for(let k=1;k<5;k++)line(blend(c[j],'#79362a',.179),t=>strip(t,k*.2,.002),.0023,8);
    }
    if(!tuck){
      const x=400+83*s;
      rope('#fb931f',.0097,[[x,19],[x+s*2,46],[x-s*9,74]],.053);
      A.loop('#a35921',x,24,11,10,.057,.0049);
      bead('#fff1da',x,57,.062,.027);
      A.fasten('#ec781e',x,24,.056,.007);
      A.fasten('#f79c27',x+s*2,46,.053,.0046);
    }
  }
}
function bamboo(A){
  const {leaf,line,strap,knot}=A;
  strap('#ede7b9',[[257,-21],[361,35],[406,48]],13,.017,'#f4dfb0','linen');
  strap('#f0edc4',[[521,-25],[389,19],[307,72],[255,245]],14,.028,'#f7eaca','linen');
  for(const [x,y] of [[344,48],[278,132]])knot(x,y,32,'#cacf88',.047);
  for(const [x,y,a,b,w,k] of [[383,87,256,222,30,8],[420,54,346,157,35,-4],[431,42,489,146,30,7],[387,69,538,21,37,-7]]){
    const f=leaf('#193316',x,y,a,b,w,.042,'#b69356',k,'flannel',.754);
    for(let i=0;i<5;i++)for(const s of sides)line('#d5c289',t=>f(.5+.38*s*t,.18+.114*i+.077*t,.003),.0022,6);
  }
}

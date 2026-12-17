import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {waistcoat} from './city-waistcoat.js';
import {corolla,tier} from './city-ruffles.js';
import {pileEdge} from './city-yarn.js';
export function route466(A,tuck){
  const set=[cliffway,canyon,jun,flute,swan,rose,cityWall,stone,malachite,palace,navel,wall,phoenix,canola,sesame];
  set[A.n-466](A,tuck);
}
// The two crossing stitch families follow the actual valleys in padding().
// Split a line at its meeting with a binding, an armhole or a front opening.
export function quilt(A){
  const {cut:{basis,open},g,dye}=A;
  const thread=floss(blend(dye,'#322b3c',.22));
  for(const sign of sides)for(let k=0;k<20;k++){
    const at=v=>{
      const h=PI*(k+sign*4*v);
      let a=h*.1;
      for(let n=0;n<3;n++)a=(h-.112*sin(4*a))*.1;
      if(a>PI)a-=tau;
      return a;
    };
    let start=null;
    for(let j=0;j<=76;j++){
      const v=.075+.879*j/75,angle=abs(at(v));
      // Underarm height is shared across sizes, even on the short
      // quilted jacket. Keep the diagonal rows off the sleeve opening.
      const atSide=abs(angle-1.471)<(A.n===531?.778:.591);
      const clear=!atSide||basis(at(v),v)[1]<.607;
      const visible=j<76&&clear&&(!open||angle>.019+.079*(1-v)**5)&&hypot((angle-1.471)/.57,(v-.723)/.217)>1.007;
      if(visible&&start===null)start=v;
      if(!visible&&start!==null){
        const end=v-.011;
        if(end-start>.025)stitch(g,thread,u=>{
          const t=mix(start,end,u),a=at(t);
          const fold=A.n===531?T.MathUtils.smoothstep(abs(a),1.88,2.21):0;
          return basis(a,t,mix(.0076,.002,fold));
        },max(2,round((end-start)*32)),.00256);
        start=null;
      }
    }
  }
}
function cliffway(A){
  const {cut,button,square,patch,line,tack}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#e7ad5d',400+s*dx,26,.05,.044,'#673317','suede');
  const ledge=(u,t,d=0)=>{
    const y=103-24*Math.tanh(26*(u-.35))-18*Math.tanh(30*(u-.698));
    return [400+249*(u-.5)*(1-.12*t**5),mix(y-21,202+9*sin(PI*u),t),.031+.012*sin(PI*t)*sin(PI*u)+d];
  };
  patch('#ae693d',(u,t)=>ledge(u,t),.026,50,17,'suede','挂壁公路前袋');
  for(let i=1;i<13;i++){
    const f=i/13;
    line(i%2?'#a65d32':'#7c3921',t=>ledge(t,f+.014*cos(32*t+i),.003),.0046,46);
    for(let k=1;k<6;k++)line('#824621',t=>ledge((k+.47*(i%2))/6,(i+t)/13,.003),.0031,5);
  }
  for(const [x,y,w] of [[323,130,28],[393,100,37],[471,69,46]]){
    const h=187-y;
    square('#58311d',x,y+.5*h,w+9,h+8,.058,null,12,'suede');
    square('#8d9eaa',x,y+.5*h,w,h,.063,null,11,'flannel');
  }
  A.strap('#743820',[[281,185],[403,193],[515,188]],19,.069,'#9a593a','suede');
  tack('#dcac6c',t=>ledge(t,.039,.005),28,.0027);
}
function canyon(A,tuck){
  const {line,patch,rope,oval}=A;
  const shades=['#761c1e','#a13824','#cb5937','#a03122','#761a1f','#9e452e'];
  const river=t=>400+30*sin(PI*1.472*t)-11*sin(t*PI*2);
  const water=(u,t,d=0)=>[river(t)+(u-.5)*(22+73*t),78+165*t,.012+d];
  patch('#1395af',(u,t)=>water(u,t),.014,11,27,'satin','峡底溪水');
  for(const i of [.011,.42,.876])line('#74d3da',t=>water(i,t,.002),.0052,27);
  for(const s of sides)for(let j=0;j<6;j++){
    const ridge=(u,t,d=0)=>{
      const peak=min(226,90-15*s+21*j+14*cos(6*u+j*.31)-31*sin(u*PI)**2+6*sin(17*u-.3*j)+2*sin(45*u));
      const y=mix(peak,236-7*u**3,t);
      return [mix(river((y-78)/165)+s*(9+5*j+8*t),400+s*194,u),y,.023+j*.005+.009*sin(t*PI)+d];
    };
    const c=shades[(j+(s>0?0:2))%6];
    patch(c,(u,t)=>ridge(s<0?1-u:u,t),.017,31,8,'flannel','红石崖壁');
    line(blend(c,'#f8a258',.21),u=>ridge(u,0,.003),.0051,37);
  }
  if(!tuck)for(const s of sides){
    const x=400+s*44;
    oval('#a9631a',x,48,23,23,.091,null,.008,'brocade');
    line('#ffc561',t=>[x+t*22*cos(t*tau*2.64),48+t*21*sin(t*tau*2.64),.107],.0054,39);
    rope('#eab34d',.0074,[[399,48],[x,48]],.101);
    A.fasten('#92572b',x,48,.1,.008);
  }
}
function jun(A,tuck){
  const {g,cut:{basis},mat,line,knot,patch,strap}=A;
  const colour=['#bb8597','#ffe0c8','#a8525a'];
  for(let j=0;j<3;j++){
    const glazes=(u,t,d=0)=>{
      const a=tau*(u-.5),w=sin(7*a+j*.781)*.038+cos(13*a)*.042;
      const v=.06+(.226-j*.05)*t+.141*(2-j)+w*t;
      return basis(a,v,.018+.004*j+d);
    };
    facing(g,mat(colour[j],'satin','窑变流纹'),glazes,.016,.098,{cols:152,rows:9,loop:true});
    cord(g,floss('#f8dbc8'),t=>glazes(t,1,.002),.0041,151,true);
  }
  if(!tuck)for(const s of sides){
    const cloud=(u,t,h=0)=>{
      const a=sin(PI*u);
      return [400+s*(7+190*u),-23+t*(37+66*a**.73+13*cos(PI*5*u)),.057+.009*sin(PI*t)+h];
    };
    patch('#ad7390',(u,t)=>cloud(s>0?u:1-u,t),.032,31,11,'satin','钧瓷云肩');
    line('#f1d6b6',u=>cloud(u,1,.003),.012,43);
    for(let j=1;j<=5;j++)line(['#edc4b3','#bb4663','#f4c6b1','#a1a6bf','#d5b6c4'][j-1],t=>cloud(t,.158*j+.119*sin(13*t)+.057*cos(31*t+j),.002),.0067,43);
  }
  strap('#f2cfab',[[400,-18],[400,87],[400,236]],11,.069,'#e2c5a3','satin');
  for(const y of [26,108,195])knot(400,y,43,'#e8c692',.08);
}
function flute(A){
  const {rope,knot,patch,strap,bead,oval}=A;
  waistcoat(A,'#ba8742','#8b542a','burlap',.016,.374,3,.015);
  for(const s of sides){
    const x=400+s*107;
    A.pocket('#c58a47',x,151,108,58,.048,'#f1ce9e',.314);
    for(let j=0;j<3;j++)for(const h of sides)A.line('#f1d5a8',t=>[x-41+28*(j+t),157+(h>0?t:1-t)*28,.069],.0054,7);
  }
  const form=(u,t,d=0)=>[263+u*274+4*t,80+36*t-27*u,.06+.024*sin(PI*t)+d];
  patch('#f9e3c1',(u,t)=>form(u,t),.031,37,11,'suede','贾湖骨笛布卷');
  for(let j=0;j<7;j++){
    const [x,y,z]=form(.212+.093*j,.502);
    oval('#663620',x,y,5.8,5.8,z+.003,null,.002,'flannel');
  }
  for(const u of [.141,.866]){
    for(const h of [0,.029])A.line('#794220',t=>form(u+h,t,.007),.0084,12);
    const [x,y]=form(u,.072);
    rope('#653516',.0073,[[x+3,y],[x-4,y-16],[x-7,y-36]],.069);
    A.fasten('#653516',x-7,y-36,.069,.005);
    A.fasten('#63391e',x,y,.074,.007);
  }
}
function swan(A,tuck){
  const {line,strap,button,collar,mat,bead,padded,rope,leaf}=A;
  quilt(A);
  const c='#fff0d4',m=mat(c,'curls','天鹅颈');
  strap('#839aad',[[402,-12],[398,121],[400,224]],12,.021,'#9bb2c6','flannel');
  if(!tuck)collar('#ffe6ce','#faddbe',194,55,.054,0,'curls',11);
  for(const y of [127,196])A.tuft(c,365,y,.037,.042);
  A.oval(c,490,161,62,42,.028,'#ffe8c8',.027,'curls',.036,'天鹅绒身');
  for(let j=0;j<4;j++)leaf(c,463,183,565,92+21*j,36,.062-.003*j,'#eed4b2',j-8,'plush',.5);
  const rise=tuck?16:0;
  rope(m,.032,[[460,172,.056],[439,124,.063],[462,79,.075],[472,39+rise,.098],[445,14+rise,.107],[408,22+rise,.111]]);
  padded(c,415,25+rise,.055,.042,.104,.033,'curls',-.46,'天鹅头');
  leaf('#e8a644',401,30+rise,364,68+rise,17,.121,null,0,'velvet',.426);
  bead('#211415',409,24+rise,.141,.01);bead('#32211c',396,42+rise,.121,.008);
}
function rose(A,tuck){
  const {g,cut:{basis},line,mat,button}=A;
  const pink='#d69086';
  const edge='#ffefda';
  if(!tuck){
    const f=A.collar(pink,edge,142,45,.038,0,'jersey',19);
    for(const c of f)line(edge,t=>c(t,1+.163*abs(sin(t*PI*14)),.003),.0039,142);
  }
  const band=(u,t,h=0)=>{
    const a=tau*(u-.5);
    return basis(a,.101+t*.126,.018+.007*sin(t*PI)+h);
  };
  facing(g,mat('#c87b72','jersey','裙摆褶边'),band,.022,.12,{cols:133,rows:6});
  for(const u of [.107,.355,.93])cord(g,floss('#f1bca4'),t=>band(t,u,.002),.0043,126,true);
  cord(g,floss(edge),u=>{
    const p=basis(tau*(u-.5),0,.012);p[1]-=.026*abs(sin(PI*75*u));return p;
  },.0047,441,true);
  for(const y of [24,57,88])button('#dba49c',400,y,.026,.04,'#efc8b1','velvet');
  A.waist(108,12,'#cf847b','#f3b4a7','jersey');
  for(const s of sides)for(let j=0;j<4;j++)line('#efb0a0',t=>[400+s*(34+12*j),17+t*84,.011],.0033,17);
}
// This shoulder panel fits over the dressed form, following both arms.
// The two pointed fronts and the curved back come off the same piece.
export function shawl(A,c,lip,kind,len,volume){
  const {g,mat,cut:{basis}}=A;
  const f=(u,t,d=0)=>{
    const rise=1-t,sep=.019+.213*rise**1.67;
    let a=mix(sep,tau-sep,u);if(a>PI)a-=tau;
    const side=abs(sin(a));
    const v=.989-len*rise;
    const p=basis(a,v,.019+volume*rise**.82+(A.n===560?.241:A.n===492?.21:.278)*side**2*(1-t**3.1)+d);
    p[1]+=rise*((A.n===560?.031:.118)*side**2-.084*sin(PI*min(1,abs(a)/1.436))+.011*cos(a*5))+.069*side**6*sin(t*PI);
    return p;
  };
  facing(g,mat(c,kind,'绕肩披风'),(u,t)=>f(u,t),.034,.288,{cols:168,rows:19,loop:false});
  for(const u of [0,1])cord(g,mat(lip,'flannel','披风翻边'),t=>f(u,t,.005),.0133,27);
  cord(g,mat(lip,A.n===472?'boucle':'flannel','披风翻边'),t=>f(t,.011,.003),A.n===472?.024:.013,174);
  stitch(g,floss(lip),t=>f(t,.092,.002),131,.00245);
  return f;
}
function cityWall(A,tuck){
  const {line,knot,strap,g,mat,loop,rope,oval,square,patch,bead}=A;
  strap('#f2d2b2',[[400,8],[400,217]],11,.024,'#f2debe','curls');
  for(const y of [115,171])knot(400,y,31,'#eec4a3',.032);
  if(tuck)return;
  const f=shawl(A,'#1b1a31','#edbe9a','flannel',.477,.064);
  const pigment=floss('#e3a56b');
  for(const [x,y,w] of [[.922,.387,.01],[.884,.515,.01],[.846,.416,.009],[.163,.459,.009]])
    cord(g,pigment,t=>f(x+w*t*cos(t*tau*1.31),y+.082*t*sin(t*tau*1.31),.006),.0044,25);
  // The fortress is embroidered in the shoulder panel's pattern space.
  const castle=(x,y,h=.007)=>f(.074+.035*x,.451+.361*y,h);
  const flag=(u,t)=>castle((2*u-1)*.93,(2*t-1)*.945*sqrt(1-(u*2-1)**2*.989),.009);
  facing(g,mat('#242032','velvet','商丘城门章'),flag,.012,.16,{cols:19,rows:15,loop:false});
  cord(g,pigment,t=>castle(cos(t*tau),sin(t*tau),.015),.0062,47,true);
  for(const [a,b,x,y,r] of [[-.68,-.36,.68,-.36,.006],[-.81,-.12,.81,-.12,.006],[-.56,.173,.56,.173,.0049],[-.39,.27,-.1,.489,.006],[.36,.27,.09,.489,.006],[-.45,.476,.45,.476,.005]])
    cord(g,pigment,t=>castle(mix(a,x,t),mix(b,y,t),.018),r,13);
  for(let i=-3;i<=3;i++)cord(g,pigment,t=>castle(i*.187,-.126+t*.225,.019),.0048,7);
  loop('#d6985c',400,21,27,26,.092,.02);
  for(const s of sides)rope('#e3a36d',.01,[[400+s*28,19,.094],[400+s*44,21,.059],[400+s*66,20,.05]]);
}
function stone(A,tuck){
  const {oval,patch,collar,button,line,tack,bead}=A;
  if(!tuck)collar('#efb657','#ffdb88',164,31,.043,0,'suede',11);
  button('#e9bb6a',400,54,.042,.046,'#723913');
  A.pocket('#ba9679',400,78,254,151,.032,'#e7c599',.411);
  for(const s of sides)A.padded('#826149',400+s*108,84,.052,.049,.043,.021,'suede',0,'圆耳');
  for(const [x,y,r,q,c] of [[419,147,34,36,'#69503e'],[425,110,26,32,'#725440'],[433,80,17,18,'#84634b'],[447,90,12,6,'#967565'],[391,150,17,19,'#72553f']])
    oval(c,x,y,r,q,.055,null,.009,'suede',0,'石猴剪影');
  bead('#f8dfbd',440,79,.07,.006);
  for(const [x,y,r,q,c] of [[456,200,48,37,'#735747'],[350,188,46,34,'#876b57'],[393,207,78,51,'#957964']]){
    const face=(u,t)=>[x+r*(u*2-1),y-q*sin(PI*u)**.729*(1-t)+8*t,.071+.006*sin(PI*u)*sin(PI*t)];
    patch(c,face,.023,17,8,'suede','嵖岈山叠石');
    tack('#c6a58b',u=>face(u,.108),12,.0023);
  }
}
function malachite(A,tuck){
  const {tack,button,strap,line,patch,bead,corner,oval}=A;
  const cloth='#3b3535',copper='#c67832';
  strap(cloth,[[399,-23],[401,139],[400,245]],39,.02,copper,'twill');
  for(const y of [54,166])bead('#d09537',400,y,.044,.035,.33);
  for(const s of sides){
    const x=400+s*116;
    if(!tuck){
      const flap=(u,t)=>[400+s*(5+156*u),-25+t*(73-33*abs(2*u-1)),.036+.006*sin(PI*u)];
      patch('#403839',(u,t)=>flap(s<0?1-u:u,t),.025,21,7,'twill','明线翻领');
      tack(copper,t=>flap(t,.9),17,.0027);
    }
    corner(cloth,x,157,102,105,.021,copper);
    corner('#3e3736',x,125,108,43,.039,copper);
    for(const h of sides)line(copper,t=>[x-13+t*26,125+14*h*(2*t-1),.045],.0032,8);
  }
  const tones=['#0f493b','#2e7251','#1c5e4e','#6fa97c','#458067','#90bd85','#5b986e'];
  for(let j=0;j<7;j++){
    const x=523-2*j,y=42+1.6*j;
    const ring=(u,t,d=0)=>{
      const a=tau*u,r=(61-7.6*j)*(1+.048*cos(a*6)+.089*cos(a*4-.31*j))*(t+.044);
      return [x+r*cos(a),y+r*sin(a),.067+.005*j+d];
    };
    patch(tones[j],(u,t)=>ring(1-u,t),.009,36,6,'velvet','孔雀石绒贴');
    line(blend(tones[j],'#83db9c',.38),t=>ring(t,.944,.001),.004,38,true);
  }
  A.fasten('#1f5a42',521,52,.08,.015);bead('#88b280',511,52,.098,.008);
}
function palace(A,tuck){
  const {strap,knot,patch,line,g}=A;
  strap('#f3ddc9',[[400,-16],[400,85],[400,247]],8,.016);
  for(const y of [52,121,188])knot(400,y,36,'#16253f',.048);
  if(tuck)return;
  const f=shawl(A,'#998578','#edcfb6','flannel',.429,.066);
  for(const s of sides){
    for(let j=0;j<3;j++)cord(g,floss('#ffe5c4'),t=>f(s>0?.071+.021*j+t*.013*cos(t*tau*1.32):.929-.021*j+t*.013*cos(t*tau*1.32),.35+.134*(j%2)+.127*t*sin(t*tau*1.32),.005),.005,32);
    for(const j of [1,0]){
      const roof=(u,t,d=0)=>{
        const x=400+s*(16+u*(139+j*31)-9*t);
        return [x,-23+17*j+t*34-23*u**4+12*sin(PI*u),.108-j*.006+d];
      };
      patch('#bd741d',(u,t)=>roof(s<0?1-u:u,t),.024,22,8,'satin','金殿');
      for(let k=0;k<11;k++)line('#ffca64',t=>roof(.022+.094*k,t,.003),.0032,6);
      line('#f1b448',t=>roof(t,.938,.006),.0079,27);
    }
  }
}
function navel(A){
  const {button,cut,line,patch,leaf,tuft,at,g,mat}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides)button('#ae692d',400+s*dx,19,.05,.035,'#3d1912');
  const r=(u,t,h=0)=>{
    const v=t*2-1;
    const a=(u-.5)*sqrt(1-v*v+.0021);
    const d=1-(2*a)**2-v*v;
    const p=at(400+216*a,135+97*v,.031+h+.089*d**2);
    return p;
  };
  const body=facing(g,mat('#f67813','curls','脐橙绒袋'),(u,t)=>r(u,1-t),.047,.304,{cols:44,rows:33,loop:false,radial:false});
  const rind=mat('#ff8916','boucle','粒绒结');
  for(let j=0;j<11;j++){
    const t=(j+.5)/11;
    const count=round(15*sqrt(1-(2*t-1)**2));
    for(let i=0;i<count;i++){
      const q=(i+.457+.127*cos(j*2+i))/count;
      const pin=put(g,new T.SphereGeometry(.015+.003*cos(17.1*i+4*j),8,5),rind,r(q,t,.0051));
    }
  }
  A.loop('#da6210',400,199,11,14,.067,.006);
  tuft('#f89824',400,196,.016,.071);
  const f=leaf('#4b881b',393,82,489,36,38,.092,'#8b9c45',4,'flannel',.59);
  for(const k of [.24,.39,.54,.7])for(const s of sides)line('#738d30',t=>f(.5+t*s*.421,k+t*.135,.003),.0024,7);
  A.rope('#597219',.009,[[398,79],[396,60],[387,52]],.086);
  A.fasten('#527d1c',410,70,.085,.007);
}
function wall(A){
  quilt(A);
  const {g,strap,mat,cut:{basis}}=A;
  strap('#5d6883',[[286,-27],[344,15],[402,55]],18,.029,'#f0d9c1','flannel');
  strap('#747e91',[[520,-29,.04],[402,38,.038],[353,70,.025],[302,118,.012]],24,.038,'#dec5ae','flannel');
  const c='#97351e',brick='#ae3d24';
  const bank=A.waist(143,68,c,'#692615','suede',.016);
  const at=(u,t,h=0)=>bank((u-.5)*tau,t,h);
  for(const t of [.333,.659])cord(g,floss('#d19175'),u=>at(u,t,.005),.0028,134,true);
  for(let k=0;k<17;k++){
    const battlement=(u,t,h=0)=>{
      const v=.056*t**6;
      const a=(k-.5+.32*(2*u-1)*(1-v))/17;
      return at(a+.5>1?a-.5:a+.5,.965+.409*t,.002+.007*sin(u*PI)+h);
    };
    facing(g,mat(brick,'flannel','城垛'),battlement,.026,.063,{cols:9,rows:5,loop:false,radial:true});
    for(const u of [0,1])cord(g,floss('#83301c'),t=>battlement(u,t,.002),.004,6);
    for(let j=0;j<3;j++)cord(g,floss('#d8a28a'),t=>at((k+.46*(j%2))/17,(j+t)/3,.002),.0026,6);
  }
}
function phoenix(A){
  const {line,loop,oval,strap,knot,leaf,tuft,rope}=A;
  const lip='#f2c794',teal='#145352',sage='#9fb681';
  strap('#15484d',[[272,-28],[342,-2],[386,23]],14,.011,'#ffe4c4','brocade');
  strap(teal,[[517,-24],[364,21],[295,85],[258,234]],19,.024,'#ffe5bf','brocade');
  for(const [x,y] of [[333,42],[279,146]])knot(x,y,32,sage,.051);
  const x=430,y=117;
  oval('#efd4a3',x,y,85,88,.035,'#1b5047',.01,'brocade',0,'四叶八凤镜');
  loop(teal,x,y,78,82,.047,.0038);
  for(let j=0;j<2;j++)line(j?sage:lip,t=>[x+(82+3*sin(PI*78*t+j*PI))*cos(t*tau),y+(85+3*sin(PI*78*t+j*PI))*sin(t*tau),.05],.004,197,true);
  for(let k=0;k<4;k++){
    const a=tau*k/4;
    const put=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)];
    leaf(teal,...put(12,0),...put(63,4),16,.046,null,1,'velvet',.55);
    for(const s of sides){
      const q=(u,v)=>put(u,s*v);
      rope(teal,.007,[q(10,6),q(38,23),q(55,22),q(57,12),q(45,11),q(47,17)],.053);
      leaf(teal,...q(25,19),...q(38,38),12,.053);
    }
    A.bead('#c68650',...put(68,3),.051,.007);
  }
  tuft('#fae3bb',x,y,.038,.071);
}
function canola(A){
  const {cut,line,leaf,button,flower,pocket,tack,tuft}=A;
  const dx=208*cut.scale*sp(sin(.417));
  for(const s of sides){
    A.strap('#748220',[[400+s*dx,6],[400+s*52,10],[400,18]],15,.027,'#b4ae51','cord');
    A.strap('#92902b',[[400+s*dx,9],[400+s*(dx+21),43],[400+s*(dx+44),77]],12,.017,'#a9a264','cord');
  }
  pocket('#757d22',400,70,228,119,.021,'#d9cf85',.278);
  for(const s of sides){
    const x=400+s*77;
    for(const a of sides)leaf('#739030',x,167,x+a*24,137,19,.047,'#acc165');
    flower(x,129,39,'#ffc500','#f7a31b',.053,5);
  }
  const style=A.mat('#ffbc07','cord','油菜花瓣');
  for(let i=0;i<4;i++){
    const a=tau*i/4+.141;
    const bud=ball(A.g,style,A.at(400+31*cos(a),27+35*sin(a),.061),[.057,.045,.026],[0,0,-a]);
  }
  tuft('#ed9216',400,28,.033,.074);
  tack(milk,t=>[222+t*359,216,.013],29,.0032);
}
function sesame(A,tuck){
  const {square,strap,patch,tack,line,button,bead,collar}=A;
  const c='#ffeed4';
  if(!tuck)collar('#e6a870','#f6ce9b',112,29,.031,0,'russet',8);
  for(const s of sides)strap(c,[[400+s*130,-25],[400+s*112,37],[400+s*104,77]],26,.026,'#ddb584','canvas');
  const bib=square('#ffedd6',400,119,288,156,.037,'#fde8c9',28,'twill',0,.002,'围裙');
  tack('#deb787',t=>bib(.083+.84*t,.919,.003),26,.0023);
  const edge=(u,t,d=0)=>{
    const rise=cos(tau*u*19);
    return [400+(u-.5)*(275+59*t),183+34*t-93*abs(2*u-1)**7+3*t*rise,.038+.011*sin(PI*t)+.012*t*rise+d];
  };
  patch('#fff0d6',(u,t)=>edge(u,t),.018,103,8,'gauze','围裙荷叶边');
  line('#e7c19a',u=>edge(u,.922,.002),.0034,106);
  for(const s of sides)button('#c67639',400+s*102,55,.034,.06,'#53291a');
  square('#daad61',400,127,184,74,.056,'#eac182',9,'flannel',0,.007,'麻糖');
  for(let j=0;j<6;j++)for(let i=0;i<15;i++){
    const d=sin(i*3.71+j*1.72);
    const X=321+i*11.33+2*d,Y=97+j*11.5+1.2*cos(i+j);
    const c=(i*51+31*j)%19<2?'#47231b':['#fff3cb','#e6af63','#fdd999'][(i+3*j+j)%3];
    const a=d*1.26;
    line(c,t=>[X+(2*t-1)*3.9*cos(a),Y+(2*t-1)*4*sin(a),.071+.002*sin(t*PI)],.0088,5);
  }
}

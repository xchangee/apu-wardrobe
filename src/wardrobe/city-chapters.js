import * as T from 'three';
import {ball,solid,put} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,facing,floss,sides,tau,blend,mix,sp,push} from './city-seams.js';
import {clothBow,pocket,milk,ivory,frog,gold} from './city-needle.js';
import {applique,leaf} from './city-stories.js';
const {PI,sin,cos,max,min,round,sqrt,pow,abs}=Math;
const angle=a=>a>PI?a-tau:a;

function mail(B){
  const {patch,line,bead,ribbon,tack}=B;
  const shirt=(u,t,h=0)=>[400+(u-.5)*(172-145*t),64*t,.02+h];
  patch('#fff3e2',(u,t)=>shirt(u,t),.015);
  const tie=(u,t,h=0)=>[400+(u-.5)*(24+19*cos(PI*t)**2),54*t,.031+h];
  applique(B,'#a2652d',tie,null,.019,9,8,'brocade');
  for(const s of sides){
    const form=(u,t,h=0)=>[400+s*(81+56*u-82*t),t*(72-24*u),.037+.009*sin(PI*u)+h];
    patch('#16203e',(u,t)=>form(s>0?u:1-u,t),.021,12,11,'flannel','驳领');
    line('#071124',t=>form(1,t),.0068);
    tack('#303751',t=>form(.852,t,.004),13);
    for(let j=0;j<2;j++){
      const x=392+s*31,y=124+j*59;
      bead('#d08a32',x,y,.026,.024,.5);
      bead('#edba64',x-2,y-1,.037,.017,.54);
    }
  }
  pocket(B,'#101b3f',265,151,76,65,.021,'#293458');
  ribbon('#ad5923',[[211,1],[336,64],[453,119]],23,.042,'#753414','twill');
  B.tack('#f1a557',u=>[221+206*u,16+94*u,.048],23);
  pocket(B,'#ac501a',506,106,137,128,.055,'#e89145');
  const flap=(u,t,h=0)=>[506+(u-.5)*(144-11*t**5),95+t*(61-5*cos(PI*u)**6),.087+.009*sin(t*PI)+h];
  applique(B,'#c16622',flap,'#974717',.025,21,8,'velvet');
  tack('#e9a456',t=>flap(t,.89,.003),19,.0027);
  bead('#5b3b2a',506,134,.1,.015,.44);
}
function beach(B){
  const {patch,line,rope,tack}=B;
  const patchEdge=(u,t,h=0)=>[515+(u-.5)*(94-11*cos(t*PI)**8),68+96*t+4*cos(PI*u)**6*(1-2*t),.023+.005*sin(PI*t)+h];
  applique(B,'#f7c040',patchEdge,'#eda730',.02,11,11,'twill');
  const c='#bd2b15';
  for(const [y,w] of [[109,35],[124,26],[140,19]])rope(c,.0059,[[516-w,y],[516-11,y-4],[516,y-10],[516+12,y-4],[516+w,y]],.04);
  for(const x of [503,511,521,531])line(c,t=>[x,108+t*31,.038],.004,5);
  line(c,t=>[516,88+12*t,.039],.0049,5);
  for(const v of [.09,.94])tack('#d49626',u=>patchEdge(u,v,.003),12);
}
function tiles(B){
  const {g,mat,cut:{basis}}=B;
  const dye=mat('#20281e','velvet','屋檐贴布');
  const cordMat=floss('#131c19');
  for(const s of sides){
    for(const top of [false,true]){
      const cut=(u,t,h=0)=>{
        const a=s*(top?.026+.994*u:.001+1.362*u);
        const edge=.045+.151*u**4+.032*cos(5*PI*u)*(u>.734?(u-.734)*3.2:0);
        const start=top?.68+.196*abs(2*u-1)**1.81:edge;
        const end=start+(top?.196:.186);
        const r=.016+.049*sin(t*PI)**.41+.016*sin(3*PI*t)**2+.042*u**8;
        const p=basis(a,mix(start,end,t),r+h);
        p[0]+=s*(top?.124:.082)*u**7;
        p[1]+=.061*u**7;
        return p;
      };
      const p=panel(g,dye,30,17,(u,t)=>cut(s>0?u:1-u,t));
      sew(p,.034,{radial:true,steps:4});
      for(let i=0;i<3;i++){
        const r=.17+.325*i;
        cord(g,cordMat,u=>cut(u,r,.001),.0084,32);
        stitch(g,floss('#b69665'),u=>cut(u,r,.01),27,.00284);
      }
    }
  }
}
function fret(B){
  const {g,mat,rope,line,cut:{basis},patch,ribbon}=B;
  const green=mat('#154734','velvet','回纹绣');
  ribbon('#f2ae26',[[395,46],[395,126],[395,232]],20,.022,'#d07717','satin');
  for(const s of sides){
    const track=[[165,217],[164,189],[151,178],[72,178],[58,168],[58,126],[69,116],[113,116],[119,126],[119,146],[108,151],[90,151]];
    const top=[[113,117],[113,97],[127,90],[159,90],[173,99],[174,126],[146,127]];
    for(const seq of [track,top])rope(green,.0123,seq.map(([x,y])=>[398+s*x,y]),.012);
  }
  // Keep the thick collar clear of the two sleeve holes.
  for(const s of sides)B.ribbon('#164a32',[[398+s*44,0],[396+s*47,56],[400+s*132,55],[400+s*192,34]],36,.018,'#183e23','velvet');
  B.ribbon('#124932',[[349,54],[400,62],[447,54]],25,.032,'#15392c','velvet');
  const tag=(u,v,h=0)=>[396+44*(u-.5),2+37*v,.026+h];
  applique(B,'#f6dda2',tag,'#d1ae66',.019,8,7);
}
function pandaBag(B){
  const {g,mat,at,tilt,bead,ribbon}=B;
  for(const x of [272,528]){
    const button=new T.Group();button.position.set(...at(x,33,.043));button.rotation.y=tilt(x,33);g.add(button);
    ball(button,mat('#ebb678','twill','木色四孔扣'),[0,0,0],[.048,.05,.019]);
    put(button,new T.TorusGeometry(.041,.005,7,22),solid('#ebba86',.6),[0,0,.01]);
    for(let j=0;j<4;j++){
      const a=PI*j*.5+.73;
      ball(button,solid('#311910',.75),[cos(a)*.019,sin(a)*.019,.017],[.007,.007,.003]);
    }
  }
  ribbon('#879431',[[192,140],[367,88],[476,44],[568,0]],26,.052,'#5c771d','rib');
  const bag=new T.Group();g.add(bag);bag.position.set(...at(394,133,.071));
  const green=mat('#708035','knit','绒包底布'),dark=mat('#231c1a','flannel','耳朵与眼圈');
  ball(bag,green,[0,0,0],[.116,.101,.043]);
  for(const s of sides)ball(bag,dark,[.063*s,.044,.036],[.03,.032,.019]);
  ball(bag,mat('#fff1e5','plush','白绒贴布'),[0,-.008,.043],[.083,.069,.026]);
  for(const s of sides){
    ball(bag,dark,[.037*s,.002,.066],[.015,.021,.006],[0,0,s*.46]);
    ball(bag,solid('#ffefdf',.52),[.037*s,.005,.073],[.004,.004,.002]);
    cord(bag,dark,[[0,-.022,.07],[s*.009,-.029,.07],[s*.018,-.023,.069]],.0024,6);
  }
  ball(bag,dark,[0,-.016,.068],[.009,.006,.005]);
}

function redFish(B){
  const {g,mat,patch,line,tack}=B;
  // Four overlapping padded scales on the chest; each scalloped edge
  // has an individual piping run and a recessed row of stitches.
  for(const [x,y,w,d,col,height] of [[400,119,169,101,'#d7300d',.021],[333,82,149,103,'#ee5415',.034],
    [467,82,149,103,'#ec5615',.034],[400,58,157,77,'#fd7410',.048]]){
    const scale=(u,t,h=0)=>{
      const f=(u-.5)*2;
      const bottom=y+d*(1-.62*f*f),top=y-12*(1-f*f)+14*f*f;
      return [x+f*w*.5,mix(top,bottom,t),height+.021*sin(PI*u)*sin(PI*t)+.014*t+h];
    };
    patch(col,(u,t)=>scale(u,t),.031,26,12,'velvet','金鱼绒鳞');
    line(blend(col,'#9d1309',.22),u=>scale(u,1,.002),.0074,28);
    tack('#ffc070',u=>scale(.041+.918*u,.88,.004),21,.00267);
  }
  frog(B,400,36,57,'#f99321',.067);
  for(const s of sides){
    B.ribbon('#c32710',[[400,48],[400+s*88,65],[400+s*137,79],[400+s*168,109]],26,.047,'#da4713','plush');
    B.tack('#f3833a',t=>[400+s*(61+93*t),66+27*t,.054],13,.0024);
  }
  line('#df6c1c',u=>[248+305*u,11+7*sin(PI*u),.018],.012,31);
}
function redScarf(B,tuck){
  const {patch,line,tack,ribbon}=B;
  ribbon('#12376c',[[400,92],[401,180],[401,250]],52,.012,'#d39553','twill');
  tack('#e5ac65',u=>[207+386*u,231-5*sin(PI*u),.017],33,.0036);
  if(tuck)return;
  const fold=(u,t,h=0)=>{
    const rise=151-139*u+14*sin(PI*u);
    return [226+352*u,2+t*rise,.051+.024*sin(t*PI)+.014*sin(PI*u)+.037*(1-t)+h];
  };
  patch('#c40e1c',(u,t)=>fold(u,t),.029,33,14,'velvet','红色三角巾');
  line('#ab1622',u=>fold(u,.958),.0092,41);
  tack('#eb3125',u=>fold(u,.871,.004),31,.0025);
}
function jar(B){
  const {patch,ribbon,tack,line}=B;
  ribbon('#fff0cf',[[301,0],[401,51],[476,88]],22,.021,'#eed7b5','boucle');
  ribbon('#ffe8c6',[[507,0],[393,57],[302,137],[261,243]],27,.037,'#f3c59c','boucle');
  const form=(u,t,h=0)=>[521+(u-.5)*(97+31*sin(t*PI)),64+t*134-10*cos(PI*u)**6*t,.021+.014*sin(PI*u)*sin(PI*t)+h];
  patch('#562a11',(u,t)=>form(u,t),.024,18,13,'flannel','醋坛贴布');
  tack('#825a3b',t=>form(.934,t,.005),12);
  const lip=(u,t,h=0)=>[520+(u-.5)*(81+39*t),41+67*t+7*sin(5*PI*u)*t,.031+.011*sin(PI*u)+h];
  patch('#fff2d8',(u,t)=>lip(u,t),.017,24,9,'twill','封坛布');
  line('#af1117',u=>lip(u,.53,.003),.009,19);
}
function spring(B){
  const {patch,line,bead,rope}=B;
  for(const s of sides){
    const collar=(u,t,h=0)=>[400+(6+173*u)*s,t*(4+63*sin(PI*u)**.843)+6,.027+.012*sin(t*PI)+h];
    patch('#fff3e3',(u,t)=>collar(s>0?u:1-u,t),.025,21,9,'boucle','泉水领');
    line('#ffead8',t=>collar(t,1),.0096,24);
    for(let j=0;j<3;j++){
      const x=400+s*(146-j*33),y=119+j*24;
      rope('#fff3e5',.0115,[[x,y+72-23*j],[x+s*10,y+20],[x-5*s,y],[x-19*s,y+3],[x-19*s,y+14]],.019);
    }
  }
  const droplet=(u,t,h=0)=>{
    const f=.12+.836*t;
    return [400+(u-.5)*116*sqrt(1-(f*2-1)**2)*pow(f,.49),48+t*137+14*(1-cos(PI*u)**2)*t,.029+.022*sin(t*PI)*sin(PI*u)+h];
  };
  applique(B,'#b9e3ed',droplet,'#218bc9',.027,22,26,'plush');
  bead('#ffefe3',400,41,.047,.034);
}
function shell(B){
  const {patch,line,tack}=B;
  for(let j=-3;j<=3;j++){
    const tip=(u,t,h=0)=>{
      const a=.37*j+.411*(u-.5);
      const l=165-8*abs(j)+14*sin(PI*u);
      const r=21+t*l;
      return [400+sin(a)*r,2+cos(a)*r,.021+.009*(3-abs(j))+.013*sin(PI*u)+h];
    };
    patch(j%2?'#f7a2a6':'#ffadb3',(u,t)=>tip(u,t),.021,10,13,'velvet','贝壳扇瓣');
    line('#ec959d',u=>tip(u,1,.004),.0041,15);
    tack('#ef848c',t=>tip(.102,t,.003),17,.0026);
  }
}
function merlion(B){
  const {g,mat,cut:{basis}}=B;
  const coil=mat('#89e5cc','knit','双层浪花绣');
  for(let i=0;i<2;i++){
    const count=i===0?10:8;
    for(let k=0;k<count;k++){
      const shape=(u,h=0)=>{
        const a=angle(tau*(k+u+(i?0:.5))/count);
        const v=.255+.302*i+.18*(u*2-1)**2;
        return basis(a,v,.017+h);
      };
      if(!i||abs(cos(tau*(k+.5)/count))>.43)cord(g,coil,t=>shape(t),.0136,17);
    }
  }
}
function lychee(B){
  const {g,cut:{basis},mat}=B;
  const red=['#c4131c','#db2125','#cf181e','#d71b22'].map(c=>mat(c,'boucle','荔枝毛圈'));
  for(let j=0;j<10;j++){
    const count=51-(j%2);
    for(let k=0;k<count;k++){
      const a=angle(tau*(k+.25+.47*(j%2))/count);
      const v=.065+j*.088+.006*sin(7*a+j);
      if(abs(cos(a))<.458&&v>.48)continue;
      if(a<-.36&&a>-1.26&&v>.687)continue;
      const p=basis(a,v,.011);
      const m=put(g,new T.SphereGeometry(1,9,5),red[(k*3+j)%4],p,[-.14*cos(k),a,.28*sin(4*j+.7*k)]);
      m.scale.set(.037+.002*sin(k),.034+.003*cos(j),.024+.003*cos(j*7+k));
    }
  }
  leaf(B,337,4,-113,94,43,'#84923b',.046);
}
export function chapters(B,tuck){
  const {g,row:{n},mat,cut:{basis},patch,bead,tack,line,rope}=B;
  if(n===321)mail(B);
  if(n===322)beach(B);
  if(n===323){
    for(let j=0;j<4;j++)for(let i=0;i<6;i++){
      const y=86+j*43+11*sin(i*7.1),x=226+71*i+18*(j%2);
      if(x<421&&abs(x-397)>29)B.flower(x,y,38+21*cos(i*3+j)**2,j%2?'#af526b':'#d96e88','#f99980',.009,5);
    }
    const card=(u,t,h=0)=>[505+(u-.5)*(126-10*cos(t*PI)**10),92+t*133+3*sin(PI*u),.025+.005*sin(PI*u)+h];
    applique(B,'#ffe7ce',card,'#c98359',.021,21,13,'twill');
    for(const v of [.063,.941])tack('#cc8353',u=>card(u,v,.005),13);
    for(const s of sides)rope('#934461',.008,[[489,113],[489+s*7,158],[489+s*26,206]],.039);
    for(let i=0;i<3;i++)line('#ab5776',t=>[489+(t-.5)*(22+12*i),147+i*21,.046],.0076,13);
    rope('#a17c57',.004,[[549,205],[531,166],[526,122]],.038);
    for(let j=0;j<5;j++)B.flower(529+3*j+(j%2?9:-8),124+13*j,14,'#b57391','#f299a3',.041,4);
    for(const s of sides)B.ribbon('#ffe7cf',[[400+s*6,31],[400+s*104,22],[400+s*179,6]],46,.019,'#e7ab5f','gauze');
    clothBow(B,391,37,166,'#eb755d',.045,'satin',.53);
    for(const s of sides)for(let j=0;j<8;j++){
      const x=400+s*(14+j*22),y=53-35*(j/7)**2;
      const l=mat('#ffedc7','gauze','花边领');
      ball(g,l,B.at(x,y,.021),[.034,.021,.012],[0,B.tilt(x,y),s*.17]);
    }
  }
  if(n===324)tiles(B);
  if(n===327)fret(B);
  if(n===328)pandaBag(B);
  if(n===330)redFish(B);
  if(n===331)redScarf(B,tuck);
  if(n===332){
    B.ribbon('#20376c',[[217,42],[400,45],[583,42]],51,.009,'#f7f0db','brocade');
    for(const s of sides)for(let i=0;i<4;i++){
      const x=400+s*(95+24*i);
      rope('#fff1da',.0038,[[x-13,44],[x,28],[x+13,44],[x,59],[x-13,44]],.019);
    }
    clothBow(B,400,40,208,'#fff2e4',.036,'satin',.551);
    for(const s of sides){
      rope('#223452',.0065,[[400+s*21,33],[400+s*74,4],[400+s*92,6],[400+s*101,45],[400+s*85,63],[400+s*19,53]],.072);
      rope('#1c2d48',.0051,[[400+s*6,55],[400+s*38,157],[400+s*69,161],[400+s*22,49]],.047);
    }
  }
  if(n===333)jar(B);
  if(n===336){
    const obi=(u,t,h=0)=>basis(tau*(u-.5),.213+.375*t,.026+.012*sin(PI*t)+.012*sin(3*PI*t)+h);
    facing(g,mat('#144278','brocade','浴衣腰封'),obi,.021,.185,{cols:134,rows:13});
    for(let j=0;j<24;j++){
      const a=angle(tau*j/24),v=.041*cos(j*2.2)+.402;
      const p=basis(a,v+.104*sin(j*3.17),.051);
      const f=mat(j%2?'#ffc052':'#e596ae','satin','腰封花绣');
      const d=j===1?.069:j%2?.036:.044;
      const base=new T.Group();base.position.set(...p);base.rotation.y=a;g.add(base);
      for(let m=0;m<7;m++){
        const q=m*tau/7;
        const petal=put(base,new T.SphereGeometry(1,9,6),f,[d*.61*cos(q),d*.61*sin(q),0],[0,0,q]);
        petal.scale.set(d*.45,d*.24,.0085);
      }
      const core=put(base,new T.SphereGeometry(1,10,6),floss('#ffc455'),[0,0,.009]);
      core.scale.set(.011,.011,.007);
    }
    cord(g,floss('#f49fa7'),u=>obi(u,.49,.017),.012,131,true);
  }
  if(n===334)spring(B);
  if(n===335)shell(B);
  if(n===337)merlion(B);
  if(n===338)for(let i=0;i<15;i++){
    const a=.12+i*(PI-.24)/14;
    line('#ffaa2b',t=>[402+(22+63*t)*cos(a),159-(34+86*t)*sin(a),.012],.005,9);
  }
  if(n===339)for(let k=0;k<10;k++){
    const a=.229*(k-4.5);
    ball(g,mat('#fff3dd','plush','白色领瓣'),basis(a,.87,.019),[.069,.057,.021],[0,a,0]);
  }
  if(n===340)lychee(B);
}

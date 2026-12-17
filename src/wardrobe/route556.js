import {sides,tau,floss,facing,cord,stitch,blend,sp,mix,push} from './city-seams.js';
import {milk,gold,ivory,brown} from './city-needle.js';
import {ball,put,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import * as T from 'three';
const {PI,sin,cos,abs,max,min,pow,exp,hypot,sqrt,floor,round,sign}=Math;
import {needle} from './city-needle.js';
import {atelier} from './city-atelier.js';
import {quilt,shawl} from './route466.js';
import {corolla} from './city-ruffles.js';
import {castOn,pileEdge} from './city-yarn.js';
import {strata,danxia} from './city-inset.js';
import {melonRadius} from './city-forms.js';
export function route556(A,tuck){
  [raft,walkway,gallop,mesa,pine,tiger,potato,olive,seven,plume,gaiwan,ridges,camel,yardang,melon][A.n-556](A,tuck);
}
function raft(A){
  const {at,g,mat,cut:{pos},strap,rope,line,loop,fasten,tack}=A;
  quilt(A);
  const tan='#df934c',skin=mat(tan,'suede','筏身的布筒'),dark='#58291d';
  for(const u of [0,1])cord(g,mat('#c98547','flannel','立襟'),v=>pos(u,v,.011),.0133,27);
  for(const j of [-1,0,1]){
    const x=400+j*68;
    const tube=(u,v,h=0)=>{
      const r=(1-max(0,(abs(v*2-1)-.657)/.346)**2)**.5;
      const oa=tau*u;
      return at(x+(32.6+h*334)*r*sin(oa),203-192*v,.072+(.071+h)*cos(oa)*r);
    };
    facing(g,skin,tube,.018,.392,{cols:26,rows:32,radial:false});
    for(const v of [.013,.987])A.padded(tan,x,203-v*192,.026,.013,.072,.024,'suede');
    for(const f of [.254,.746])stitch(g,floss('#ad6035'),v=>tube(f,.016+.953*v,.002),15,.00265);
    for(const y of [65,155])fasten(tan,x,y,.089,.021);
  }
  for(const y of [66,149]){
    const f=(u,v,d=0)=>[400+(u-.5)*239,y+(v-.5)*27,.153+.011*sin(v*PI)-.024*abs(u*2-1)**7+d];
    A.patch(dark,f,.027,32,6,'canvas','筏身扎带');
    for(const v of [.153,.848])tack('#d29f6c',u=>f(u,v,.004),20,.00314);
    for(const s of sides){
      const x=400+s*72;
      for(const d of [-4,4]){
        const path=u=>[x+d+3.4*cos(tau*u+.2*d),y+46*(u-.5),.125+.059*sin(PI*u)**.65];
        line('#efc584',path,.0076,14);
      }
      loop(dark,400+s*114,y+8,17,19,.078,.0076);
      fasten(dark,400+s*111,y,.143,.01);
    }
  }
}
function walkway(A){
  const {strap,rope,knot,tack,line,mat}=A;
  const moss='#77794d',hemp='#999860',wood='#b38054',ivory='#f8dfbb';
  strap(moss,[[242,-26],[328,-14],[405,16]],18,.022,'#b1ab7f','ramie');
  strap(moss,[[576,-19],[389,16],[334,54],[317,121],[315,246]],19,.031,'#b4b18b','ramie');
  for(const y of [68,131])knot(y===68?331:318,y,43,hemp,.052);
  for(let j=0;j<7;j++){
    const x=351+j*29,y=243-7*(j%2),peak=43+abs(j-4)*25;
    const f=t=>[x+58*t+6.5*sin(3.46*PI*t+j),y+(peak-y)*t+4*sin(4*t*PI+j),.008];
    line(j%2?'#695538':'#b07a4b',f,.00415,28);
    for(let r=0;r<2;r++){
      const [a,b]=f(.357+.359*r);
      rope('#b58b63',.00296,[[a,b],[a+11,b+9],[a+15,b+23],[a+31,b+42]],.008);
    }
  }
  for(const [x0,y0,x1,y1,guard] of [[372,204,528,129,1],[528,129,441,95,0],[441,95,558,51,1],[558,51,477,24,0]]){
    const f=t=>[mix(x0,x1,t),mix(y0,y1,t)-4*sin(PI*t),.022];
    const track=strap(wood,[f(0),f(.5),f(1)],15,.023,'#e6b37c','twill');
    tack('#825736',t=>track(.5,t,.003),11,.0024);
    if(guard){
      for(const y of [11,24])line(ivory,t=>{const [x,Y]=f(t);return [x+1.03,Y-y,.04]},.0049,26);
      for(let i=0;i<=8;i++){
        const [x,y]=f(i/8);line(ivory,t=>[x+1.83*t,y+2-31*t,.039],.0043,7);
        A.fasten(ivory,x,y-4,.036,.0047);
      }
    }
  }
}
function gallop(A){
  const {cut:{pos},g,mat,line,rope,bead,oval,leaf}=A;
  const gilt='#e9a849',pale='#f9d482',shadow='#bf792d',yarn=mat(gilt,'brocade','鎏金辫绳');
  function braid(fn,count){
    for(const j of [0,1]){
      const curve=t=>{
        const a=tau*count*t+j*PI;
        return fn(t,.0083*cos(a),.0083*sin(a));
      };
      cord(g,j?yarn:floss(pale),curve,.0078,count*9);
    }
  }
  for(const u of [0,1])braid((t,x,z)=>pos(u?1-(.003+x*.26):.003+x*.26,t,.012+z),16);
  braid((t,x,z)=>pos(t,.042+x*1.86,.017+z),133);
  braid((t,x,z)=>pos(t,.982+x*1.93,.012+z),94);
  for(const s of sides){
    for(let k=-1;k<2;k++){
      const x=400+(48-14*abs(k))*s;
      line(gilt,t=>[x+(2+t*12)*cos(3.9*PI*t),24+17*k+(2+t*11)*sin(3.9*PI*t),.044],.0054,39);
      A.fasten(gilt,x,24+17*k,.04,.006);
      rope(pale,.0048,[[400,24],[400+s*22,24+10*k],[x,24+17*k]],.046);
    }
  }
  bead(gilt,400,24,.059,.023);
  // Galloping horse, with the bird sharing the rear hoof's fixing.
  horse(A);
}
function horse(A){
  // Keep the foreshortened badge proportional over the steep shoulder.
  // Solve the drape for every stitch, rather than scaling a flat image.
  const basis=(a,v,h=0)=>{
    const X=.371+(400+208*A.cut.scale*sp(sin(a))-515)*.00226,Y=.737-(256-288.256*v-111)*.00211;
    let q=.561,w=.5;
    for(let j=0;j<6;j++){
      const [x,y]=A.cut.basis(q,w);
      q=max(.16,min(1.15,q+(X-x)*1.624));
      w=max(.036,min(.986,w+(Y-y)*2.11));
    }
    return A.cut.basis(q,w,h);
  };
  const {line,rope,oval,leaf,bead,ribbon}=atelier(needle(A.g,A.row,{...A.cut,basis}));
  const gilt='#e9a849',pale='#f9d482',shadow='#bf792d',base='#e1a542',x=515;
  oval(base,x,111,39,19,.023,null,.014,'brocade',.06);
  oval(base,489,109,15,20,.031,null,.008,'brocade',-.25);
  oval(base,547,110,17,18,.033,null,.005,'brocade');
  const neck=ribbon(base,[[485,114],[495,85],[492,65],[483,62]],t=>27-t*16,.031,null,'brocade');
  leaf(gilt,491,61,457,69,15,.039,pale,3,'brocade',.389);
  for(let j=0;j<6;j++)leaf(shadow,495,61+j*5,510,61+j*6,4,.029,null,3);
  leaf(gilt,486,61,480,46,7,.033);bead('#543b1e',477,63,.048,.0045);
  for(const [path,col] of [[[[490,114],[458,98],[438,122]],gilt],[[[485,113],[473,129],[487,143]],shadow],
    [[[550,116],[573,137],[589,133]],gilt],[[[543,119],[531,137],[507,156],[523,165]],gilt]]){
    rope(col,.0083,path,.026);const [x,y]=path.at(-1);
    oval(shadow,x,y,5,3,.029,null,.006);
  }
  for(let j=0;j<3;j++)rope(j===0?gilt:pale,.0042,[[553,105],[565,81+j*4],[581,83+j*4],[595+j*2,72+j*6]],.024);
  leaf(gilt,492,163,538,173,11,.018,pale,-6,'satin',.463);
  leaf(gilt,513,169,491,150,10,.022,null,-1);
  leaf(gilt,508,171,486,178,7,.022);
}
function mesa(A,tuck){
  const {g,mat,cut:{pos,A:theta},line,square,loop}=A;
  for(const [i,v] of danxia.entries()){
    const f=t=>{
      let h=v;
      for(let j=0;j<4;j++)h+=v-strata(theta(t,h),h);
      return h;
    };
    let start=null;
    for(let j=0;j<=257;j++){
      const t=j/256,q=f(t);
      const pass=j<257&&q>.079&&q<.928&&hypot((abs(theta(t,q))-1.467)/.536,(q-.725)/.208)>1.016;
      if(pass&&start===null)start=t;
      if(!pass&&start!==null){
        const end=t-1/256;
        if(end>start+.001){
          const path=u=>{const v=mix(start,end,u);return pos(v,f(v),.005)};
          cord(g,mat(['#a95e2e','#957654','#d87f35'][i],'plush','斜拼接缝'),path,.0055,max(6,round(171*(end-start))));
          stitch(g,floss(['#ed9653','#dfc47f','#e89f51'][i]),path,max(3,round(117*(end-start))),.00279);
        }
        start=null;
      }
    }
  }
  if(!tuck){
    const collar=(u,t,h=0)=>pos(u,.879+t*.118,.026+.021*sin(PI*t)+.005*sin(PI*108*u)+h);
    facing(g,mat('#ab2618','curls','丹霞绒领'),collar,.036,.079,{cols:171,rows:9,loop:false});
    const curl=mat('#b32e19','curls','卷起绒梢');
    for(let i=0;i<2;i++){
      cord(g,curl,t=>collar(t,.269+i*.424+.123*sin(PI*146*t+.23*i),.006*cos(PI*146*t)),.015,483);
    }
  }
  for(let j=0;j<39;j++){
    const s=j%2?1:-1,y=-2+j*6;
    line('#ffe1b6',t=>[400+s*(2+6*t),y+t*1.4,.031],.0036,4);
  }
  loop('#dead70',400,17,7,14,.047,.0068);
  const pull=square('#cd8352',400,36,29,48,.046,'#e6a668',9,'suede',-.045,.01,'皮革拉片');
  A.tack('#ffdfa8',t=>pull(.149,.12+t*.742,.006),5,.0026);
}
function pine(A,tuck){
  const {g,mat,rope,line,leaf,oval}=A;
  if(!tuck){
    const shaw=shawl(A,'#fbe8cc','#efcda1','boucle',.318,.037);
    stitch(g,floss('#dfa96c'),t=>shaw(t,.063,.005),116,.0028);
    A.knot(400,27,48,'#49502e',.099);
  }
  const wood=mat('#73401a','suede','松枝');
  for(const [path,w] of [[[[536,204],[498,142],[466,138],[412,171],[369,158],[295,193]],.0115],
    [[[521,197],[504,169],[493,131],[458,126],[449,97]],.0147],[[[491,125],[478,114],[491,101]],.0063],
    [[[429,162],[401,136],[378,141]],.0079]]){
    rope(wood,w,path,.018);
    rope('#b68442',w*.23,path,.018+w);
  }
  const stone=['#635345','#a59375','#828044','#5c5646','#989060'];
  for(let k=0;k<5;k++)for(let j=0;j<7-k;j++){
    const x=431+j*23+k*29+6*sin(j*5.131),y=222-18*k+6*cos(2*j+7*k);
    leaf(stone[(k*3+j*2)%5],x-17,y+12,x+14+9*sin(3*j+7*k),y-18-8*cos(k+j*15),29,.019+.004*(5-k),'#baa777',4,'suede',.57);
  }
  for(const [x,y,n] of [[293,185,4],[357,151,6],[425,127,4],[443,105,4],[485,111,3]]){
    for(let i=0;i<n;i++){
      const X=x+14*i-11,Y=y+6*cos(i*PI*2/n);
      for(let j=0;j<8;j++){
        const a=mix(.234,PI-.192,j/7);
        line([ '#9eaf3d','#4f6817','#bdbe56','#798327'][(i+j)%4],t=>[X+(14*t+1)*cos(a),Y+1-(9+6*sin(j*2.89)**2)*t*sin(a),.026+.006*t],.00393,6);
      }
      A.fasten('#697828',X,Y,.028,.0064);
    }
  }
}

// A padded purse has a curved front, a gusseted wall, a stitched welt
// and an optional mouth. Further embroidery follows that curved panel.
function softPurse(A,x,y,w,h,base,puff,c,kind,open=false,angle=0){
  const {cut,g,at,line,patch,tack}=A;
  const X=(u,v)=>x+u*w*cos(angle)-v*h*sin(angle);
  const Y=(u,v)=>y+u*w*sin(angle)+v*h*cos(angle);
  const R=(a,b)=>max(0,1-(a*a+b*b));
  const face=(u,v,d=0)=>[X(u,v),Y(u,v),base+puff*R(u,v)**.677+d];
  const top=open?-.753:-.999,lower=.999;
  const cap=(u,t,d=0)=>{
    const v=mix(top,lower,t);
    return face((2*u-1)*sqrt(1-v*v),v,d);
  };
  patch(c,cap,.023,36,27,kind,'鼓起的绒布袋面');
  const start=Math.asin(top),span=PI-2*start;
  const edge=(u,d=0)=>face(cos(start+span*u),sin(start+span*u),d);
  patch(c,(u,t)=>edge(u,-t*(base+.001)),.012,65,5,kind,'袋底与侧围');
  line(c,u=>edge(u,.003),.009,76,!open);
  tack(blend(c,milk,.48),u=>edge(u,.006),49,.0027);
  if(open)line(c,u=>cap(u,0,.002),.011,30);
  const lift=(A,B)=>{
    const dx=A-x,dy=B-y;
    return base+puff*R((dx*cos(angle)+dy*sin(angle))/w,(dy*cos(angle)-dx*sin(angle))/h)**.677;
  };
  const basis=(a,v,d=0)=>{
    const x=400+208*cut.scale*sp(sin(a)),y=256-v*(cut.top>.91?288.256:256);
    return at(x,y,lift(x,y)+d);
  };
  return {...atelier(needle(g,A.row,{...cut,basis})),lift,cap};
}
function tiger(A){
  const {g,mat,cut:{pos},line,knot,leaf,oval}=A;
  const orange='#f9950a',black='#2a1519',coral='#d31318',cream='#ffefd5';
  pileEdge(g,'#ffdfbc',t=>pos(t,.964,.026),87,.017,.011);
  knot(400,27,52,'#f8a71a',.051);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const path=u=>[400+s*(129-62*u+4.3*sin(9*tau*u+tau*i/3)),-14+113*u,.02+.08*u+.008*cos(9*tau*u+tau*i/3)];
      line(i===0?'#ffc547':'#e9910b',path,.0087,88);
    }
    for(let i=0;i<5;i++){
      const x=400+s*148,y=158,a=i*tau/5;
      leaf('#69702d',x+s*26*cos(a),y+27*sin(a),x+s*48*cos(a),y+48*sin(a),15,.018,'#e7b961',4*s);
    }
    corolla(A,400+s*148,151,.019,.073,[['#e64936',7,1,.363,.173,-.051],['#fd6353',6,.611,.312,.096,.073]],'#e8ac50','satin');
    oval(orange,400+s*64,85,29,31,.052,'#e39023',.019,'plush',-.21*s);
    oval('#e44253',400+s*64,85,19,20,.074,'#ffae82',.009,'satin',-.21*s);
    A.fasten(orange,400+s*64,85,.057,.015);
  }
  const bag=softPurse(A,400,155,99,82,.056,.09,orange,'velvet');
  for(const s of sides){
    const x=400+43*s,y=143;
    bag.oval(cream,x,y,22,23,.009,coral,.008,'satin');
    bag.oval(black,x,y,15,16,.016,'#513330',.009,'velvet');
    bag.bead(cream,x-4,137,.026,.012);
    for(let j=0;j<3;j++)bag.leaf('#096085',400+s*61,168+j*9,400+s*(95-3*j),152+j*18,10,.012,'#037193',3);
    bag.oval(cream,400+s*23,185,28,19,.016,null,.016,'curls',-.13*s);
    for(const j of [-1,1])bag.rope('#6b3428',.0036,[[400+s*12,185+j*4],[400+s*23,187+j*4],[400+s*34,181+j*4]],.034);
    bag.line(black,t=>[400+s*(24+34*t),121-8*sin(t*PI),.018],.0049,15);
  }
  for(let i=0;i<3;i++)bag.oval(black,400,83+11*i,29-i*5,3.9,.009);
  bag.oval(black,400,95,4.5,21,.012);
  bag.oval('#b30717',400,172,17,11,.029,'#de1e17',.013,'velvet');
  bag.leaf(coral,400,189,400,208,19,.017,null,1,'flannel');
}
function potato(A){
  const {g,mat,cut:{basis,scale},button,line}=A;
  const dx=208*scale*sp(sin(.417));
  for(const s of sides){
    button('#bf7941',400+s*dx,26,.048,.035,'#f7dfc5','suede');
    const line=(u,v,h=0)=>basis(s*(.492+.64*u),.948-.532*sin(u*PI*.641)+v*.049,.013+h);
    facing(g,mat('#d4a471','slub','弧形裤袋滚边'),(u,v)=>line(s>0?u:1-u,v),.014,.023,{cols:28,rows:5,loop:false});
    stitch(g,floss('#f8d39c'),u=>line(u,.81,.002),16,.00245);
  }
  for(const y of [6,48])A.tack('#ffe6b6',t=>[301+199*t,y,.007],21,.0032);
  const pocket=softPurse(A,401,146,102,79,.041,.109,'#d18a43','suede',true,-.103);
  for(let j=0;j<14;j++){
    const r=sqrt((j+.649)/14)*.9,x=401+r*98*cos(j*2.4),y=146+r*70*sin(j*2.4);
    pocket.oval('#8f4722',x,y,3+3.7*(.5+.5*sin(j*41)),5.1,.006,null,.002,'velvet',j*2.43);
    pocket.line('#bd7335',t=>[x+6*cos(PI*t),y+6*sin(PI*t),.01],.0029,8);
  }
  corolla(A,459,91,pocket.lift(459,91)+.068,.096,[['#cb8dcc',5,1,.473,.256,.072]],'#ffbf2c','flannel');
}
function olive(A,tuck){
  const {button,collar,leaf,tack,line,rope,pocket,tuft}=A;
  const wool='#88733c',flax='#ffedc8';
  const f=A.front('#786432','#978554',400,43,.028,-23,251);
  for(const u of [.084,.916])tack(flax,t=>f(u,t,.004),19,.0033);
  for(const y of [77,168])button('#c67c3f',400,y,.043,.055,'#5c2912','suede');
  for(const s of sides){
    pocket(wool,400+110*s,112,88,86,.021,flax,.39);
    tack(flax,t=>[400+181*s*t,223-7*t*t,.009],17,.0031);
  }
  if(tuck)return;
  collar('#ffe7ce','#efcba8',202,65,.05,0,'boucle',21);
  rope('#645332',.0063,[[576,-19],[531,12],[506,39],[469,57]],.088);
  for(const [x,y,X,Y,b] of [[547,4,484,-19,4],[533,13,455,6,-4],[513,31,441,37,-1],[544,10,568,55,4]]){
    leaf('#566957',x,y,X,Y,19,.093,'#a3aa83',b,'suede',.613);
  }
  for(const [x,y,q] of [[506,86,-.149],[542,79,.311]]){
    rope('#a88124',.0054,[[529,22],[x,y-11]],.09);
    A.padded('#461f42',x,y,.038,.052,.092,.032,'velvet',q,'油橄榄');
    A.fasten('#53264c',x,y,.085,.011);
  }
}
function seven(A){
  const {g,mat,cut:{pos},flower,rope,leaf,bead,oval}=A;
  const peach='#eec07a',c=['#b80d23','#f39219','#126b64','#db352b','#266692'];
  function embroidered(fn,count,width){
    facing(g,mat(peach,'brocade','花袖衫回纹边'),fn,.019,width,{cols:max(10,count*6),rows:9,loop:false});
    for(const v of [.036,.964])cord(g,floss('#be2228'),t=>fn(t,v,.004),.0045,count*7);
    for(let k=0;k<count;k++){
      const d=(u,v,h=0)=>fn((k+.5+.462*(2*u-1)*(.02+.98*(1-abs(2*v-1))))/count,.061+.877*v,.005+h);
      facing(g,mat(c[k%5],'satin','织锦方花'),d,.006,width*.9,{loop:false,cols:4,rows:6});
      const pt=d(.5,.5,.002);
      ball(g,mat('#f7d082','floss','菱花绣心'),pt,[.008,.008,.008]);
    }
  }
  const band=(u,v,h=0)=>pos(.017+.966*u,.039+.114*v,.02+.004*sin(PI*v)+h);
  embroidered(band,53,.073);
  embroidered((u,v,h=0)=>pos(.018+.964*u,.882+.109*v,.019+.003*sin(PI*v)+h),45,.065);
  for(const s of sides){
    const front=(u,v,h=0)=>pos(s>0?.0181*v:1-.0181*v,1-u,.023+.008*sin(PI*v)+h);
    embroidered((u,v,h=0)=>front(s>0?u:1-u,v,h),9,.066);
    const x=400+119*s;
    rope('#718336',.0064,[[x,190],[x-s*4,168],[x-s*10,145]],.018);
    for(const j of sides)leaf('#888327',x,190,x+32*j,169+4*s*j,15,.015,'#e3c753',-5);
    flower(x-s*9,141,44,'#ea779c','#ffbe27',.029,8);
    flower(x+s*18,164,22,'#c8416e','#f7a728',.025,5);
    for(const y of [75,143])flower(400+s*44,y,27,'#c82c1d','#fa6442',.048,6);
  }
  for(const y of [75,143])A.knot(400,y,43,'#e3452f',.054);
}
function plume(A){
  const {cut:{scale},button,leaf,rope,line,mat,at,g}=A;
  const dx=208*scale*sp(sin(.417));
  for(const s of sides)button('#d89a59',400+s*dx,20,.044,.037,'#553419','suede');
  A.tack('#fff3cd',t=>[400+196*(t-.5),44,.009],19,.0031);
  for(const s of sides){
    const v=t=>[491+s*(5+12*t+(s>0?62:44)*t*t),142-(s>0?105:143)*t+9*sin(PI*t),.016+.046*t];
    line('#767027',v,.0058,33);
    leaf('#6c7228',487,136,487+s*86,88,14,.022,'#c7a353',27*s,'twill',.666);
    const q=t=>v(.599+.395*t);
    line(mat('#c08341','boucle','芦苇穗'),q,.0179,17);
    for(let k=0;k<29;k++){
      const t=(k+.484)/30,[x,y,z]=q(t),r=4.9+4.2*sin(PI*t),a=k*2.4;
      const end=[x+7*s+r*cos(a),y-11-r*.51*sin(a),z+.005*sin(a)];
      rope(k%2?'#e1af75':'#f2c895',.0036,[[x,y,z],end]);
    }
    A.fasten('#c38a4a',...q(.474),.0063);
  }
  A.pocket('#e0be94',491,119,119,106,.037,'#fff2ce',.437);
  A.tack('#fde5be',t=>[435+t*110,137,.046],14,.0028);
}

function gaiwan(A){
  const {g,mat,cut:{basis,scale},button,at,line,flower,oval,rope}=A;
  const dx=208*scale*sp(sin(.501)),blue='#365ba5',white='#fff1d8',ice='#dfe7f5';
  for(const s of sides)button('#e7b370',400+s*dx,18,.037,.051,'#70210e');
  A.pocket('#891123',400,79,191,105,.021,'#e9a56e',.37);
  const vine=(u,t,h=0)=>basis((u-.5)*tau,.093+.067*t+.021*cos(u*PI*66),.01+h);
  cord(g,floss('#f9ce9e'),u=>vine(u,.291),.0056,268,true);
  for(let i=0;i<11;i++){
    const x=400+(i-5)*38;
    if(i%2===1)flower(x,211+2*cos(i),26,white,blue,.022,5);
    else for(const s of sides)A.leaf('#f7cca2',x,229,x+13*s,216,7,.017);
  }
  // Front half of the soft cup returns to the pocket at either side.
  const face=(u,t,h=0)=>{
    const a=PI*(u-.5),w=43+29*t**.69+6*t**8;
    return at(400+w*sin(a),157-76*t+9*cos(a),.046+(.066+.054*t)*cos(a)+h);
  };
  facing(g,mat(white,'slub','盖碗茶盏'),face,.021,.144,{cols:34,rows:12,loop:false,radial:false});
  for(const v of [.061,.89,1])cord(g,floss(v===1?ice:blue),u=>face(u,v,.004),v===1?.01:.0046,42);
  const floret=(surface,x,y,w,h)=>{
    for(let j=0;j<6;j++){
      const a=tau*j/6;
      const petal=t=>surface(x+w*(cos(a)*sin(PI*t)+.219*sin(tau*t)*sin(a)),y+h*(sin(a)*sin(PI*t)-.219*sin(tau*t)*cos(a)),.007);
      cord(g,floss(blue),petal,.00376,15,true);
    }
    ball(g,floss('#355696'),surface(x,y,.012),[.009,.009,.009]);
  };
  floret(face,.5,.487,.113,.229);
  for(const s of sides){
    floret(face,.5+.284*s,.531,.074,.159);
    cord(g,floss(blue),t=>face(.5+s*(.079+.19*t),.268+.107*t+.041*sin(t*8),.006),.003,24);
  }
  const saucer=(u,t,h=0)=>[400+69*(u*2-1)*(1-.388*t),148+24*t+11*sin(PI*u),.04+(.111-.022*t)*sin(u*PI)+h];
  A.patch(ice,(u,t)=>saucer(u,t),.022,29,7,'slub','盖碗茶托');
  for(const v of [.236,.857])line(blue,t=>saucer(t,v,.003),.004,29);
  const lid=(u,t,h=0)=>{
    const a=tau*u,r=.017+.983*t;
    return at(421+59*sin(a)*r,27+37*r**1.817+15*sin(a)*r,.106+.058*cos(a)*r+h);
  };
  facing(g,mat(ice,'twill','青花盖碗翻片'),(u,t)=>lid(u,1-t),.014,.162,{cols:53,rows:11,radial:false});
  for(const v of [.917,.991])cord(g,floss(v>.96?white:blue),u=>lid(u,v,.002),v>.96?.0076:.0036,61,true);
  for(const x of [-.143,0,.143])floret((u,v,h)=>lid(u,v,h),x,.68,.042,.17);
  A.padded(white,423,24,.033,.018,.108,.031,'twill',.205,'盖钮');
  line(blue,t=>[411+24*t,21+5*t,.134],.0042,11);
  for(const s of sides)A.fasten('#f6e4d2',421+44*s,63+13*s,.073,.0082);
  rope(ice,.0077,[[460,72,.081],[465,77,.091],[466,83,.088]]);
}
function ridges(A,tuck){
  const {g,mat,cut:{pos},button,at,rope,line}=A;
  const milk='#ffe4c8',pine='#273516',fern='#a6ae3b';
  if(!tuck){
    const f=(u,t,h=0)=>{
      const v=.693+.094*(1-2*Math.acos(cos(14*tau*u)) / PI)+.085*sin(tau*u)**2;
      const x=pos(u,mix(v,.983,t),.026+.016*(1-t)+.198*sin(tau*u)**2*(1-t*t*t)+h);
      x[1]+=.071*sin(tau*u)**4*sin(PI*t)+.021*sin(tau*u)**4;
      return x;
    };
    facing(g,mat(pine,'flannel','起伏的山脊肩片'),f,.028,.194,{cols:224,rows:12,loop:false});
    cord(g,mat(pine,'plush','山形包边'),u=>f(u,0,.002),.016,252);
    stitch(g,floss(fern),u=>f(u,.376,.005),215,.00487,.824);
  }
  A.front('#293a1b','#283c1a',400,27,.024,-13,230);
  for(const y of [49,123]){
    rope('#4d3418',.0082,[[351,y],[400,y,.074],[449,y]],.019);
    button('#de904c',400,y,.044,.083,'#40200e','suede');
  }
  const f=u=>pos(u,.097+.033*sin(u*tau*12),.054);
  cord(g,mat(milk,'curls','卷云底条'),f,.042,212);
  pileEdge(g,milk,f,134,.035,.012);
  for(const s of sides){
    const path=t=>{
      const a=.19+2.667*PI*t,r=4+t*45;
      return at(400+s*(95+r*cos(a)),181+r*sin(a),.097-.039*t);
    };
    cord(g,mat(milk,'curls','卷云绒条'),path,.034,94);
    pileEdge(g,milk,path,27,.031,.012);
    for(const t of [.13,.64,.931]){
      const p=path(t);cord(g,floss(milk),[p,[p[0],p[1],p[2]-.087]],.011,8);
    }
  }
}
function camel(A){
  const {mat,g,at,tack,line,cut:{pos},rope,bead,oval}=A;
  const c='#bd661e',ivory='#ffce94';
  for(const u of [0,1]){
    const trim=t=>pos(u,t*.527,.027);
    cord(g,mat('#f5c180','boucle','驼绒前襟'),trim,.021,27);
    pileEdge(g,'#f7cc97',trim,13,.019,.008);
  }
  for(const s of sides){
    const x=400+s*103;
    A.pocket('#a6571c',x,114,135,93,.026,'#e0a769',.439);
    const flap=(u,t,d=0)=>{
      const X=2*u-1,top=113-35*sin(tau*u)**2;
      return [x+74*X*(1-.159*t),top+t*(188-36*X*X-top),.053+.018*sin(PI*t)+.007*sin(PI*u)+d];
    };
    A.patch(c,(u,t)=>flap(u,t),.029,34,12,'suede','驼峰口袋盖');
    line('#e19348',u=>flap(u,.029,.002),.0068,38);
    for(const v of [.128,.845])tack(ivory,u=>flap(.046+.91*u,v,.003),21,.0028);
    for(const u of [.087,.913])tack(ivory,t=>flap(u,.11+.721*t,.002),7,.00271);
  }
  rope('#623415',.0137,[[400,-23,.029],[400,12,.058],[400,27,.074]]);
  const shell=(u,v,h=0)=>{
    const a=u*tau,r=.102*(.083+.917*sqrt(1-v**2))+.006*exp(-(((v-.063)/.051)**2))+h;
    const [x,y,z]=at(400,72,.094);
    return [x+r*sin(a),y+.097*v,z+r*.85*cos(a)];
  };
  facing(g,mat('#e69519','velvet','软布驼铃'),shell,.015,.106,{cols:41,rows:14,radial:false});
  cord(g,mat('#f7b03c','plush','驼铃翻口'),u=>shell(u,.046,.003),.011,46,true);
  stitch(g,floss('#fac464'),v=>shell(.007,v,.006),9,.00247);
  bead('#be651e',400,82,.098,.044);
  rope('#502009',.009,[[400,78,.137],[400,99,.131]]);
}
function yardang(A,tuck){
  const {g,mat,cut:{pos},patch,line,rope,bead,tack,square,strap}=A;
  const red='#9b361d',leather='#6a3117',thread='#cb8652',brass=solid('#db9655',.49,.391);
  if(!tuck){
    for(const s of sides){
      const lapel=(u,t,d=0)=>{
        const x=400+s*(5+158*u);
        return [x,-29+(1-u)*58+t*(4+51*u),.039+.014*t+d];
      };
      patch('#a54321',(u,v)=>lapel(s>0?u:1-u,v),.026,26,9,'canvas','探险背心翻领');
      for(const v of [.064,.874])tack(thread,t=>lapel(t,v,.004),18,.00271);
    }
  }
  const colours=['#da8444','#c36932','#aa4820','#bd5a26'];
  for(const s of sides){
    const x=400+s*112;
    const horizon=u=>{
      const v=s>0?u:1-u;
      return 91-28*exp(-(((v-.298)/.115)**4))-14*exp(-(((v-.776)/.093)**4))+4*cos(12*u+1.319*s);
    };
    const face=(u,v,h=0)=>[x+(2*u-1)*(67-4*abs(2*v-1)**4),mix(horizon(u),213+5*sin(u*6.2+1.7*s),v),.038+.011*sin(u*PI)+.009*sin(v*PI*6)**2+h];
    patch(red,(u,v)=>face(u,v),.036,29,24,'canvas','雅丹翻盖袋');
    for(let j=0;j<4;j++){
      const band=(u,t,h=0)=>face(u,(j+t)*.249,.007+.012*sin(PI*t)+.009*(j===0)+h);
      patch(colours[j],band,.014,32,6,'canvas','风蚀纹');
      for(const v of [.134,.667])line(j===0?'#e69960':'#e58642',u=>band(u,v,.002),.00412,38);
      tack('#e8a468',u=>band(u,.165,.006),16,.00234);
      if(j===0)line(leather,u=>band(u,.989,.006),.0076,36);
    }
    for(const u of [0,1])line('#6c2515',t=>face(u,t,.002),.0063,21);
    bead(brass,x+s*44,128,.092,.018);A.fasten(leather,x+s*44,128,.088,.007);
    strap(leather,[[400,125],[400+s*46,125]],37,.049,thread,'suede');
  }
  for(const s of sides){
    const x=400+s*21;
    line(brass,t=>[x,106+38*t,.082],.0069,12);
    line(brass,t=>[379+42*t,125+s*19,.082],.0069,12);
  }
  // Feed the strap through the return bar and double it back behind the clasp.
  const fold=(u,t,h=0)=>[375+26*sin(PI*t),109+32*u,.049+.036*t+h];
  patch(leather,(u,t)=>fold(u,t),.012,8,15,'suede','扣带回折');
  for(const y of [113,137]){
    line(thread,t=>[365+16*t,y,.067],.0024,10);
    A.fasten(leather,378,y,.081,.0061);
  }
  line(brass,t=>[398,106+38*t,.081],.0062,12);
  line(brass,t=>[397+24*t,125,.087-.003*t],.0061,11);
  line(brass,t=>[420,125,.083-.036*t],.0047,6);
}

function melon(A){
  const {g,mat,cut:{basis},n}=A;
  const yarn=mat('#ffe1ac','floss','哈密瓜网线'),light=floss('#fad399');
  const good=(a,v)=>{
    const hole=hypot((abs(a)-1.469)/.549,(v-.7)/.229);
    return v>.047&&v<.926&&hole>1.043&&melonRadius(a,v)>1.028;
  };
  const wrap=a=>a>PI?a-tau:a<-PI?a+tau:a;
  // Each shared edge is a single twisted strand. Wrap the irregular cells
  // at the back seam and end them at the facing and the two sleeve holes.
  const N=26,rows=6;
  function corner(j,k,h){
    const i=(j+N)%N,b=k%2===0?1:-1;
    const a=wrap(tau*(i/N-.5+(b*.225+.239*sin(i*47.31+k*2.39+h*.471)+.069*h)/N));
    const v=(k+.416+.193*cos(i*11.64+k*58.129+h*1.43)+h*.21)/rows;
    return [a,v];
  }
  function thread(p,q,id){
    const a=p[0],da=wrap(q[0]-a),dv=q[1]-p[1];
    const at=(t,r=0,h=0)=>{
      const x=wrap(a+da*t+(.016*sin(PI*2*t+id*1.436)+r)*sin(PI*t)),v=mix(p[1],q[1],t)+.013*sin(5*t+id)*sin(t*PI);
      return [x,v,.01+.0024*sin(t*11+id)+h];
    };
    let start=null;
    for(let i=0;i<=17;i++){
      const t=i/16,inset=i<=16&&good(...at(t));
      if(inset&&start===null)start=t;
      if(!inset&&start!==null){
        const end=t-.0625;
        if(end>start+.094&&((end-start)*hypot(da,dv)>.037)){
          const atThread=(x,r=0,l=0)=>basis(...at(mix(start,end,x),r,l));
          const bury=(x,lift=0)=>atThread(x,0,lift-.021*((start>0||p[1]<.123?(1-x)**8:0)+(end<1||q[1]>.828?x**8:0)));
          cord(g,yarn,x=>bury(x),.0086,12);
          cord(g,light,x=>bury(x,.006*cos(x*5*PI)),.0038,15);
          if(id%3===0)stitch(g,floss('#fff3ce'),x=>atThread(x,0,.006),4,.00278);
        }
        start=null;
      }
    }
  }
  for(let j=0;j<N;j++)for(let k=0;k<rows;k++){
    const id=j*rows+k;
    const x=corner(j,k,-1),y=corner(j,k,1);
    thread(x,y,id);
    if(k+1<rows){
      thread(y,corner(j,k+1,-1),id+12);
      thread(y,corner(j+(k%2?-1:1),k+1,-1),id+52);
    }
    if(good(...x)&&x[1]>.078&&x[1]<.91)ball(g,yarn,basis(...x,.008),[.012,.011,.013]);
  }
  const mouth=(t,d=0,h=0)=>{
    const a=tau*t,u=(.353+d)*cos(a),v=(.158+d)*sin(a);
    const den=.889**2+.458**2;
    return basis(.429+(.889*u-.458*v)/den,.459+(.458*u+.889*v)/den,.016+h);
  };
  cord(g,mat('#edc588','slub','瓜皮翻口'),t=>mouth(t),.0145,106,true);
  stitch(g,floss('#fff3ce'),t=>mouth(t,.003,.014),39,.00338);
}

import * as T from 'three';
import {girdle} from './city-handwork.js';
import {put,solid,ball,shade} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,facing,floss,sides,tau,blend} from './city-seams.js';
import {ivory,gold,clothBow} from './city-needle.js';
const {PI,sin,cos,max,min,abs}=Math;
const angle=a=>a>PI?a-tau:a;
const small=[233,234];
function studwork(B){
  const {g,row:{n,dye},cut:{basis},mat,at}=B;
  const terracotta=small.includes(n);
  const total=n===223?24:n===227?25:n===228?30:28;
  const rows=n===223?5:n===227?6:n===228?4:6;
  const color=terracotta?'#ac6036':n===223?'#674133':n===227?'#5e3c31':'#784b47';
  const edge=floss(color);
  const trim=mat(n===228?'#bf9985':n===227?'#af8374':n===223?'#b89273':'#e7ac7c','velvet','衬线包条');
  const radius=terracotta?.0072:n===223?.0116:.0084;
  const dot=n===223?solid('#c69756',.39,.373):mat(n===228?'#ddad72':n===227?'#a48170':'#ce864f','satin','布面钉绣');
  const form=(a,t,h=0)=>{
    const front=max(0,cos(a));
    const side=sin(a)**2;
    const top=(terracotta?.843:.884)-.365*side**2;
    const bottom=terracotta?.249-(n===233?.165*front**3:.129*front**2):n===223?.11:n===228?.213:.127;
    const v=bottom+(top-bottom)*t;
    return basis(a,v,.011+.006*sin(PI*t)+h);
  };
  const main=mat(dye,'canvas','方格绗缝面料');
  const panelCut=(u,v,h=0)=>form(tau*(u-.5),v,h+.007*sin(u*total*PI)**2*sin(v*rows*PI)**2);
  facing(g,main,panelCut,.016,.47,{cols:total*4,rows:rows*4});
  for(let j=0;j<=rows;j++){
    const t=j/rows;
    cord(g,edge,u=>form(tau*(u-.5),t,.002),terracotta?.0029:.0036,total*4,true);
    if(j===0||j===rows){
      cord(g,trim,u=>form(tau*(u-.5),t,.01),.012,total*4,true);
      stitch(g,floss(blend(dye,ivory,.47)),u=>form(tau*(u-.5),t,.021),104,.00224);
    }
  }
  for(let i=0;i<total;i++){
    const a=angle(tau*i/total);
    cord(g,edge,t=>form(a,t,.0028),.003,16);
    for(let j=0;j<rows;j++){
      for(const offset of terracotta?[-.135,.135]:[0]){
        const alpha=angle(tau*(i+.5+offset)/total);
        const p=n===227?panelCut(.5+alpha/tau,(j+.5)/rows,.0016):form(alpha,(j+.5)/rows,.011);
        const bead=new T.SphereGeometry(1,7,4);
        const mesh=put(g,bead,dot,p,[0,alpha,0]);
        mesh.scale.set(radius,radius,radius*.83);
      }
    }
  }
  if(n===227||n===228){
    const waist=(u,t,h=0)=>basis(tau*(u-.5),.155+(n===228?-.019:.076)+t*.071,.038+.01*sin(t*PI)+h);
    facing(g,mat('#ac1222','velvet','绕身红腰绳'),waist,.028,.058,{cols:114,rows:6});
    stitch(g,floss('#d4494a'),u=>waist(u,.21,.003),101,.0026);
  }
  if(n===227){
    const square=(u,t)=>[400+(u-.5)*(103-10*t),120+t*70,.066+.01*sin(u*PI)];
    for(const s of sides)B.fasten('#945733',400+s*36,164,.067,.0067);
    B.patch('#e6ba71',square,.021,14,9,'satin','织纹方扣');
    for(const s of sides)B.rope('#b17841',.006,[[400+s*3,177],[400+s*3,131],[400+s*39,131],[400+s*36,171],[400+s*13,171],[400+s*13,143],[400+s*25,143],[400+s*25,158]],.081);
  }
  if(terracotta||n===228){
    clothBow(B,400,28,123,terracotta?'#e4a476':'#b18579',.049,'flannel',.31);
    for(const s of sides)B.ribbon(terracotta?'#d99065':'#a8786c',[[400,28],[400+s*111,14],[400+s*178,0]],18,.038,terracotta?'#f6bd92':'#d49e93','canvas');
  }
}
function gauze(B,color){
  const {g,mat,row:{n}}=B;
  const edge=floss(n===222?'#ffd78d':'#ffe6cc');
  const silk=mat(color,'gauze','透纱披帛');
  // The vest has room between the shoulder and the veil. Route the
  // sheer panel behind the arm only when a sewn sleeve fills that space.
  const sleeved=B.row.finish.sleeve!=='none';
  for(const s of sides){
    const sweep=(u,t,h=0)=>{
      const theta=PI*(1.31*u+.56*t);
      const fall=.078*cos(4*PI*u+.25*t)*sin(PI*t);
      const w=.186+.078*sin(PI*t);
      return [s*(.423+.491*t+.126*(u-.5)*sin(PI*t)+.084*sin(2.19*PI*t)*sin(PI*u)),
        .925-.412*t+.098*sin(2.04*PI*t+.43)+w*(u-.5)+fall,.046-.369*t+.177*cos(theta)-.158*sin(PI*t)-(sleeved?.145:0)*sin(PI*t)**2+h];
    };
    const wing=panel(g,silk,sleeved?32:18,sleeved?62:37,(u,t)=>sweep(s>0?u:1-u,t));
    sew(wing,.009,{steps:3});
    for(const u of [.056,.944]){
      cord(g,edge,t=>sweep(u,t,.002),.0046,53);
      stitch(g,edge,t=>sweep(.04+.92*u,t,.004),44,.0022);
    }
    for(let i=0;i<6;i++){
      const u=.46+.19*cos(i*3.81),t=.25+i*.132;
      for(let j=0;j<5;j++){
        const a=tau*j/5;
        const m=ball(g,edge,sweep(u+.063*cos(a),t+.015*sin(a),.008),[.011,.006,.005],[0,.6*s,a]);
      }
    }
  }
}
function sleeves(B,tint){
  const {g,row:{n},mat,cut:{basis}}=B;
  const arm=mat(tint,n===236?'gauze':'satin','宽袍垂袖');
  const edging=floss(n===237?'#ffe2e2':'#ffdaad');
  for(const s of sides){
    const form=(u,t,h=0)=>{
      const flow=sin(PI*t),f=sin(PI*u);
      const width=(n===237?.181:.147)+.032*t;
      const x=.351+.156*t+.18*t*t+width*(u-.5)+.026*f*flow;
      const y=.927-.611*t+.112*t*t*(u-.5)+.028*flow-.019*f*t;
      const z=.371+.097*flow-.026*t-.059*u+.014*sin(3*PI*u)*flow+.016*f;
      return [s*x,y,z+h];
    };
    const face=panel(g,arm,18,28,(u,t)=>form(s<0?u:1-u,t));
    sew(face,.026,{radial:true,steps:4});
    for(const u of [0,1])cord(g,edging,t=>form(u,t,.004),.0064,24);
    cord(g,edging,t=>form(t,1,.004),.008,29);
    stitch(g,edging,t=>form(t,.94,.004),24,.00225);
  }
}
function leopardPurse(B){
  const {g,at,tilt,mat,ribbon}=B;
  ribbon('#c593d8',[[338,59],[393,116],[469,167]],27,.025,'#e7bae9','plush');
  const bag=new T.Group();g.add(bag);
  bag.position.set(...at(505,169,.061));bag.rotation.set(0,tilt(505,169)*.83,-.16);
  const cloth=mat('#fff1e1','boucle','雪豹绒包'),peach=mat('#f6b9a7','plush','内耳');
  const filling=mat('#b185bd','plush','包底');
  const eye=solid('#32211e',.27),white=solid('#fff4d9',.24);
  ball(bag,filling,[0,0,.004],[.216,.162,.076]);
  for(const s of sides){
    ball(bag,cloth,[s*.129,.115,.026],[.061,.057,.038]);
    ball(bag,peach,[s*.129,.117,.047],[.032,.035,.022]);
  }
  ball(bag,cloth,[0,.005,.045],[.202,.154,.069]);
  const spot=mat('#b0998b','flannel','雪豹绣斑');
  for(const [x,y,w] of [[-.077,.084,.024],[0,.119,.023],[.084,.084,.026],[.011,.051,.019],[-.139,.029,.016],[.134,.031,.02]]){
    const z=.045+.069*Math.sqrt(1-(x/.202)**2-((y-.005)/.154)**2);
    ball(bag,spot,[x,y,z],[w,w*1.15,.008],[-y*1.8,x*.77,0]);
  }
  for(const s of sides){
    ball(bag,mat('#568da4','satin','眼绣'),[s*.064,.009,.109],[.024,.029,.009]);
    ball(bag,eye,[s*.064,.01,.114],[.018,.023,.009]);
    ball(bag,white,[s*.064-.006,.016,.122],[.0052,.006,.003]);
    ball(bag,peach,[s*.115,-.028,.101],[.026,.019,.006],[0,s*.24,0]);
    cord(bag,floss('#553225'),[[0,-.023,.112],[s*.013,-.04,.111],[s*.034,-.038,.109],[s*.04,-.032,.109]],.0043,10);
  }
  ball(bag,eye,[0,-.02,.113],[.018,.013,.006]);
  stitch(bag,floss('#efd9d9'),t=>[.205*cos(t*tau),.151*sin(t*tau),.051],43,.00276);
}
export function stitchwork(B){
  const {row:{n}}=B;
  if([223,227,228,233,234].includes(n))studwork(B);
  if(n===239)leopardPurse(B);
  if(n===250)teaCape(B);
  if(n===259)windowBag(B);
  if(n>=241&&n<=260)festival(B);
  if(n===222||n===235||n===313)gauze(B,n===222?'#fdb0a6':n===313?'#f7ac76':'#d6a2dc');
  if(n===236||n===237||n===225)sleeves(B,n===236?'#9eaa75':n===237?'#f9c0c6':'#e7ae2f');
}

function teaCape(B){
  const {g,cut:{basis,pos}}=B;
  const vein=floss('#e2c992');
  for(const s of sides){
    const line=(u,t,h=.009)=>basis(s*u,t,h);
    const mid=t=>line(.072+1.45*t,.951-.85*t);
    cord(g,vein,mid,.0056,39);
    for(let j=0;j<6;j++){
      const alpha=.213+j*.107;
      const a=.072+1.45*alpha,v=.951-.85*alpha;
      cord(g,vein,t=>line(a+.447*t,v+.118*sin(t*1.93)),.0035,19);
      if(j>1)cord(g,vein,t=>line(a+.071*t,v-.26*t+.02*sin(t*PI)),.0034,12);
    }
  }
  const roll=(u,t,h=0)=>pos(u,.78+.212*t,.014+.029*sin(PI*t)+h);
  facing(g,B.mat('#a29b6b','velvet','叶领包边'),roll,.037,.085,{loop:false,cols:115,rows:7});
  stitch(g,floss('#d7c484'),t=>roll(t,.13,.003),106,.0022);
}
function festival(B){
  const {n}=B.row;
  const {g,cut:{basis},mat,rope,at,line,flower,patch,tack,bead,ribbon}=B;
  if(n===241||n===242){
    const pink=n===242;
    const cloth=pink?'#e4547b':'#245194',edge=pink?'#f9bd47':'#dea53c';
    if(pink){
      for(const s of sides){
        const k=400+s*119;
        const shape=(u,t,d=0)=>[k+(u-.5)*(97-8*t*t)+s*18*t,92+11*sin(PI*u)+71*t-s*7*(u-.5),.02+.012*sin(PI*u)*sin(PI*t)+d];
        patch('#f790a0',(u,v)=>shape(u,v),.021,16,10,'brocade','斜贴花袋');
        for(const u of [.035,.965])line(edge,t=>shape(u,t,.006),.006,13);
        for(const v of [.045,.953])line(edge,u=>shape(u,v,.007),.007,14);
        flower(k+s*7,132,49,cloth,'#ffe2ba',.045,6);
      }
    }else{
      const leather=mat('#6c3c24','velvet','腰带袢');
      const belt=(u,v)=>[304+191*u,109+26*v+3*sin(PI*u),.018+.008*sin(u*PI)];
      patch(leather,belt,.022,28,6);
      for(const u of [.23,.76])B.fasten('#b77827',304+191*u,118,.031,.006);
      const square=[[359,106],[438,106],[436,136],[361,136],[359,106]];
      rope(edge,.008,square,.031);rope(edge,.008,[[395,106],[395,136]],.032);
    }
    for(const s of sides)rope(pink?'#efb952':'#d5edfb',.0063,[[400+s*9,152],[400+s*23,191],[400+s*40,213],[400+s*141,217]],.017);
  }
  if([243,247].includes(n)){
    const green=n===243;
    const pin=solid('#deb039',.43,.387);
    const goldBand=floss('#ecb536');
    const row=green?.511:.103;
    const point=(a,t,h=0)=>basis(a,row-t,.016+h);
    for(let i=0;i<32;i++){
      const a=angle(i*tau/32),v=green?i%2?.108:.163:.09;
      if(!green&&abs(a)<.839)continue;
      cord(g,goldBand,t=>point(a,t*v,.002),.0056,6);
      const p=point(a,v,.014);
      const r=green?.027:.019;
      const stud=put(g,new T.SphereGeometry(1,10,7),pin,p);
      stud.scale.set(r,r*1.19,r);
    }
  }
  if(n===248){
    for(const dx of [-8,11]){
      line('#b9833e',t=>[503+dx+11*t,127+108*t,.091],.00327,24);
      B.fasten('#fff4d7',503+dx,135,.091,.004,.048);
      for(let j=0;j<8;j++)bead('#ffedcb',503+dx+j*1.57,151+12*j,.091,.012,.28);
    }
    flower(522,122,77,'#fff3d9','#ffc051',.095,5);
  }
  if(n===249)for(const s of sides){
    ribbon('#35833f',[[260,89],[258+s*27,71],[263+s*39,57]],17,.011,'#70aa4c','velvet');
    ribbon('#078570',[[266,103],[264+s*16,152],[266+s*33,214]],43,.025,'#e3ab42','satin');
    flower(268+s*24,173,29,'#e5ae40','#fff3cb',.043,4);
  }
  if(n===253){
    const p=at(510,158,.042);
    put(g,new T.TorusGeometry(.041,.0135,8,25),solid('#b8d6bc',.36,.079),p,[0,.321,-.147]);
  }
  if(n===246){
    for(const s of sides){
      ribbon('#f26c94',[[398,29],[400+s*55,11],[400+s*112,1]],21,.015,'#ffc253','twill');
      ribbon('#df3378',[[397+s*8,31],[397+s*7,132],[397+s*11,218],[397+s*21,251]],12,.012,'#e8367b','twill');
      flower(398+s*113,85,58,'#ffdfde','#ecad49',.035,6);
      rope('#ffc855',.004,[[400+s*159,164],[400+s*120,146],[400+s*126,121],[400+s*142,137],[400+s*98,148],[400+s*70,135],[400+s*81,126]],.017);
    }
  }
  if(n===247){
    ribbon('#136459',[[196,92],[373,67],[561,9]],67,.018,'#ffca5a','satin');
    for(let i=0;i<5;i++)flower(243+68*i,87-i*(13+i*.63),47,'#fff6dd','#e6a532',.041);
    ribbon('#218270',[[210,124],[400,120],[589,122]],15,.02,'#ffbd44','satin');
  }
  if(n===251){
    const m=solid('#b88643',.45,.435),lip=solid('#ffd37c',.38,.44);
    const root=new T.Group();g.add(root);
    root.position.set(...at(266,95,.057));root.rotation.y=-.43;
    const hung=(u,t)=>{
      const r=.046-.019*t+.013*(1-t)**6;
      return [r*cos(u*tau),.116*t-.057,-r*sin(u*tau)];
    };
    sew(panel(root,m,32,11,hung,.25,.114,true),.009,{radial:true,steps:3});
    for(const v of [.023,.31,.766,.926])cord(root,lip,t=>hung(t,v),.005,33,true);
    ball(root,lip,[0,-.057,0],[.014,.023,.014]);
    for(let j=0;j<3;j++)put(root,new T.TorusGeometry(.016,.004,6,16),m,[0,.067+j*.024,0],[0,.49+(j%2)*1.14,0]);
    rope('#cd9f5e',.006,[[266,34,.053],[268,16,.038],[277,4,.006]]);
  }
  if(n===254){
    ribbon('#fff0e3',[[232,2],[338,75],[467,155],[511,161]],17,.036,'#e5d2ba','twill');
    const cut=(u,t,h=0)=>[510+(u-.5)*(118-21*t*t),139+91*t-13*cos(u*PI)**4,.052+.033*sin(PI*u)+h];
    patch('#cd8f4c',(u,t)=>cut(u,t),.039,18,16,'canvas','编织小篮');
    for(let i=0;i<8;i++){
      line(i%2?'#f4be6f':'#e6aa5b',u=>cut(u,.077+.12*i,.003+.005*cos(25*PI*u+i*PI)),.011,39);
      line('#f2bd78',t=>cut(.06+.124*i,t,.004+.004*sin(t*8*PI)),.007,29);
    }
    for(const [x,y,c,r] of [[488,124,'#d52218',.041],[520,113,'#642561',.022],[533,103,'#6a2666',.021],[540,120,'#7a3077',.021],[523,127,'#612052',.022]])
      bead(c,x,y,.051,r);
    line('#f7c48d',u=>cut(u,.034,.015),.015,22);
  }
  if(n===255){
    for(const center of [264,310,357])rope('#af4215',.006,[[center-17,211],[center-16,178],[center,160],[center+16,178],[center+17,211]],.013);
    rope('#d78543',.007,[[226,165],[242,139],[286,130],[396,130]],.019);
    rope('#f7be62',.0045,[[219,170],[235,133],[277,123],[393,123]],.017);
  }
  if(n===255)ribbon('#af0b19',[[207,32],[398,29],[595,32]],28,.017,'#c91a22','velvet');
  if(n===258){
    ribbon('#f6e3c2',[[400,12],[400,120],[401,233]],12,.016,'#fdf0d8','boucle');
    const belt=girdle(B,124,25,'#ac6322','#ebaf51','twill');
    for(const s of sides){
      const a=400+s*114;
      rope('#fff0ce',.0085,[[a+s*51,63],[a+s*37,78],[a+s*19,66],[a+s*29,54],[a+s*53,67],[a+s*44,90],[a+s*16,95],[a-s*9,78],[a-s*27,84],[a-s*22,99],[a-s*9,93]],.019);
      rope('#fbebdb',.0077,[[a+s*33,7],[a+s*23,25],[a-s*11,17],[a-s*25,6],[a-s*29,22],[a-s*10,41],[a+s*7,26]],.021);
      for(let j=0;j<6;j++){
        const x=400+s*(17+32*j),a=B.angle(x);
        const centre=belt(a,.5,.0035);
        ball(g,solid('#dca746',.49,.24),centre,[.011,.011,.008],[0,a,0]);
      }
    }
  }
  if(n===260){
    for(const s of sides){
      const x=400+s*151;
      bead('#f5b339',x,164,.027,.015,.39);
      rope('#dfa739',.006,[[x,159],[x+s*7,185],[x+s*12,206]],.03);
    }
  }
}

function windowBag(B){
  const {g,row,at,tilt,mat,ribbon,rope,patch,line,bead,flower,tack}=B;
  ribbon('#ffecce',[[260,0],[335,56],[398,91],[486,90]],21,.025,'#d9c3aa','twill');
  for(const s of sides)line(s<0?'#84aec9':'#f2e7ce',t=>[271+129*t+s*4*sin(23*t),7+85*t+s*6*cos(23*t),.038+.005*sin(23*t)],.0058,39);
  const frame='#0574ae',lip='#07629c',mid=480,Y=95;
  patch('#123b50',(u,t)=>[mid+(u-.5)*156,Y+t*118,.049+.01*sin(PI*u)],.042,22,13,'velvet','窗包底布');
  const top=(u,t,z=0)=>[mid+86*(2*u-1),Y-(5+77*Math.sqrt(1-(2*u-1)**2))*t,.057+z];
  patch('#125575',(u,t)=>top(u,1-t),.03,26,9,'twill','拱窗');
  line(frame,u=>top(u,1,.004),.013,39);
  line(frame,u=>top(u,0,.013),.012,22);
  for(const s of sides){
    const flap=(u,t,d=0)=>[mid+s*(82+57*u-9*t),Y-4+127*t+6*u*(.5-t),.062+.056*u+.008*sin(PI*t)+d];
    patch(frame,(u,t)=>flap(s===1?u:1-u,t),.024,10,15,'canvas','窗包门扇');
    for(const u of [.061,.94])line(lip,t=>flap(u,t,.002),.005,20);
    patch('#81bfd9',(u,t)=>flap(s===1?.153+.685*u:.847-.685*u,.093+.437*t,.004),.013,8,8,'jersey','天蓝窗格');
    for(let j=0;j<4;j++){
      const a=j*PI/2+.79;
      line('#ffebce',t=>{
        const h=PI*t;
        const dx=.311*sin(h),dy=.095*sin(2*h);
        return flap(.5+dx*cos(a)-dy*sin(a),.741+.368*(dx*sin(a)+dy*cos(a)),.007)
      },.0042,12);
    }
    rope('#ffe7c5',.0054,[[mid,Y-3],[mid+s*9,Y-38],[mid+s*32,Y-51],[mid+s*53,Y-31],[mid+s*39,Y-17],[mid+s*26,Y-29],[mid+s*30,Y-37]],.069);
    rope('#45954b',.009,[[mid+s*17,174],[mid+s*42,149],[mid+s*34,136]],.079);
    flower(mid+s*33,132,53,'#db4d73','#ffbd2b',.092,8);
  }
  const vase=(u,t,h=0)=>[mid+(u-.5)*(104-22*t),160+t*45,.075+.023*sin(PI*u)+h];
  patch('#a74d26',(u,t)=>vase(u,t),.026,16,8,'twill','花盆贴布');
  line('#ffae65',u=>vase(u,0,.006),.009,22);
  line('#ffce8d',u=>vase(u,.49+.145*cos(10*PI*u),.004),.0038,33);
  tack('#ffdeb5',u=>vase(u,.89,.005),12);
}

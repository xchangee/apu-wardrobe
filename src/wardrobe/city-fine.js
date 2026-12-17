// Three patterns where the collar, woven borders and pendants overlap.
// Shapes follow the registered details on each specific front photograph.
import * as T from 'three';
import {ball,put,solid} from './tailor.js';
import {mix,floss,cord,sides,tau,blend} from './city-seams.js';
import {girdle,frontCord} from './city-handwork.js';
const {sin,cos,abs,sqrt,max,min,PI}=Math;

function mariner(B){
  const {g,mat,patch,at,line,tack,fasten}=B;
  const cream='#fff4df',azure='#4a83bf',knot=mat('#ed5b14','velvet','水手领巾');
  for(const s of sides){
    const collar=(u,t,h=0)=>[400+s*(2+181*u),-12+40*t-29*u+7*sin(u*PI),.019+.008*sin(t*PI)+h];
    patch(azure,(u,t)=>collar(s===1?u:1-u,t),.022,20,6,'twill','水手披领');
    line(cream,u=>collar(u,.71,.004),.007,29);
    tack('#f5f0dc',u=>collar(u,.93,.003),19,.00186);
    const leaf=(u,t,h=0)=>{
      const across=(u-.5)*47*(.073+.927*sin(PI*t)**.61);
      return [400+s*(7+81*t+6*sin(PI*t))+.59*across,23+65*t-s*.79*across,
        .045+.023*sin(PI*u)*sin(PI*t)+.014*(1-t)+h];
    };
    patch(knot,(u,t)=>leaf(u,t),.029,11,21,'velvet','领巾尾');
    line('#c74709',u=>leaf(.497,u*.59,.001),.0036,14);
    tack('#ff8933',t=>leaf(.83,t,.003),12,.0019);
  }
  fasten('#d54908',400,20,.065,.011);
  ball(g,knot,at(400,20,.07),[.049,.046,.033],[0,.07,-.08]);
  for(let j=0;j<7;j++){
    const x=206+j*52;
    const wave=[[x,220],[x+12,226],[x+21,214],[x+30,204],[x+39,207],[x+42,214],[x+35,217],[x+32,214]];
    B.rope(cream,.0087,wave,.006,false,23);
    line(cream,t=>[x+42+11*t,214+6*t,.006],.0087,5);
  }
  line('#aad6f0',t=>[218+352*t,236+4*sin(t*14*PI),.003],.0037,110);
}

// Joined horizontal pieces in a pangden-style striped front panel.
// The stripe ends share the side seam registration on the flared skirt.
function amber(B){
  const {g,at,mat,patch,line,tack,tilt,fasten}=B;
  const gold='#e5ab5c',cream='#fce8ba',red='#951b1c';
  for(const [a,b,c,h] of [[[298,-14],[373,38],[509,109],.01],[[504,-19],[407,36],[261,116],.021]]){
    const edge=frontCord(B,[a,b,c],'#ad3430',gold,25,h,'brocade');
    line(cream,t=>edge(.43,t,.004),.0044,38);
  }
  const fabric=['#e9e2b8','#205845','#d73a24','#eeb724','#fff0d7','#154a85','#f3be21'];
  const cut=(u,t,h=0)=>[401+(u-.5)*(249+50*t),123+112*t+10*cos((u-.5)*PI)-4*t*cos(2*PI*u),
    .021+.0022*cos(32*u*PI)+.005*cos(5*PI*u)*sin(PI*t)+h];
  patch('#9e2720',(u,t)=>cut(u,t,-.008),.021,56,18,'canvas','腰布反面');
  for(const [j,c] of fabric.entries()){
    const stripe=(u,v,h=0)=>cut(u,(v+j)/7,.003*sin(v*PI)+h);
    patch(c,(u,t)=>stripe(u,t),.012,58,4,'twill','条纹腰布');
    tack(blend(c,cream,.25),u=>stripe(u,.92,.001),39,.0018);
  }
  for(const s of sides){
    const band=(u,t,h=0)=>cut((s<0?0:1)+(u-.5)*.077,t,.007+h);
    patch(red,(u,t)=>band(u,t),.02,5,16,'brocade','织边');
    for(const u of [.075,.88])line(gold,t=>band(u,t,.002),.0036,19);
    tack(cream,t=>band(.48,t,.002),19);
  }
  girdle(B,121,23,'#8f241a',gold,'brocade',.019);
  const beads=solid('#de7110',.31,.08);
  const lacing=t=>[398+146*t,87-95*t*t,.047];
  line('#af4415',u=>lacing(2*u-1),.0049,44);
  for(const s of sides)fasten('#b65017',398+s*146,-8,.046,.004);
  for(let j=-5;j<=5;j++){
    const t=j/5,x=398+146*t,y=87-95*t*t;
    const bead=ball(g,beads,at(x,y,.047),[j===0?.063:.036+(abs(t)**1.86)*.021,j===0?.035:.029,.029],
      [0,tilt(x,y),Math.atan(1.23*t)]);
    bead.rotation.order='YXZ';
  }
}
export function workFront(B){
  if(B.row.n===121)mariner(B);
  if(B.row.n===124)amber(B);
  if(B.row.n===267)fire(B);
  if(B.row.n===188)chestnut(B);
  if(B.row.n===241)watersplash(B);
  if(B.row.n===248)goldenHem(B);
  if(B.row.n===162)qingdao(B);
}

function fire(B){
  const {at,mat,g,patch,line,tack,fasten,bead,rope}=B;
  const ochre='#ee9c16',orange='#e03c08',chilli='#a50806',yellow='#ffd363',wine='#801010';
  const tip=mat('#fbad18','floss','火纹绣线');
  const mantle=(u,v,h=0)=>[400+(u-.5)*378,-9+52*v+15*sin(PI*u),.013+.005*sin(PI*v)+h];
  const hem=(u,v,h=0)=>[400+(u-.5)*391,213+37*v+6*sin(PI*u),.015+h];
  for(const form of [mantle,hem]){
    patch(wine,(u,v)=>form(u,v),.018,59,7,'brocade','火纹织带');
    for(const v of [.013,.953])line(ochre,t=>form(t,v,.003),.0066,82);
    for(const [v,c] of [[.258,'#e5260c'],[.423,yellow]]){
      const zig=t=>form(t,.5+v*(2/PI)*Math.asin(sin(tau*t*6.5)),.007);
      line(c,zig,.0066,158);
    }
    tack('#ffefbc',t=>form(t,.21,.005),46,.00187);
  }
  const point=(u,t)=>[400+(u-.5)*114,38+163*t,.015];
  patch('#891717',point,.017,16,19,'brocade','门襟底布');
  for(const side of sides){
    const X=(a)=>400+side*a;
    const ribbon=(u,v,h=0)=>[X(61+135*u),71-8*u+121*v,.01+h];
    patch('#391923',(u,v)=>ribbon(side===1?u:1-u,v),.014,23,18,'velvet','火纹绣片');
    const curve=(u,v,d)=>ribbon(u,v,d);
    for(const [offset,c] of [[.02,orange],[.052,yellow]]){
      line(c,t=>curve(offset,.03+.945*t,.004),.004,21);
      for(const v of [offset,1-offset])line(c,u=>curve(u,v,.004),.0047,43);
    }
    // Taper each curved tongue to a separate point, working from the
    // outside in. Short cross stitches run with the bend of the cloth.
    const tongue=(centres,width,c,z)=>{
      const path=new T.CatmullRomCurve3(centres.map(([x,y])=>new T.Vector3(x,y,0)));
      const flame=(u,t,d=0)=>{
        const p=path.getPoint(t),Tg=path.getTangent(t);
        const wide=(.042+.958*sin(PI*t)**.684)*width*(1.385-.755*t);
        const a=(u-.5)*wide;
        return [X(p.x)+Tg.y*a,p.y-Tg.x*a*side,z+.005*sin(u*PI)+d];
      };
      patch(c,(u,t)=>flame(u,t),.013,7,27,'satin','火舌贴绣');
      const shade=floss(blend(c,'#fff477',.18));
      for(let i=1;i<21;i++){
        line(shade,t=>flame(t,(i+.307*t)/22,.0013),.00197,5);
      }
    };
    tongue([[116,181],[149,168],[166,151],[165,126],[149,98],[152,83]],32,orange,.019);
    tongue([[136,180],[113,164],[97,150],[99,132],[110,117]],28,'#f8650c',.024);
    tongue([[127,176],[134,153],[132,131],[124,112],[130,93]],31,ochre,.029);
    tongue([[134,174],[122,160],[117,149],[122,135]],15,'#ffcf39',.035);
    line(ochre,u=>[X(96+63*u),183-3*cos(u*PI),.023],.0065,18);
    for(const t of [0,1]){
      const wire=u=>[X((t?51:18)+(t?37:13)*u),29+(t?55:45)*u,.027+u*.005];
      line(yellow,wire,.0045,14);
      for(let j=0;j<5;j++){
        const [x,y,h]=wire((j+.5)*.2);
        bead(j===4?'#c8070a':yellow,x,y,h,j===4?.017:.009,.18);
      }
    }
  }
  for(const [size,c] of [[58,yellow],[50,chilli],[38,orange],[28,yellow],[17,chilli]]){
    const d=.023+(58-size)*.00045;
    const diamond=(u,v)=>{
      const x=size*(u+v-1),y=(v-u)*size*.74;
      return [400+x,209+y,d];
    };
    patch(c,diamond,.012,7,7,'satin','菱纹贴花');
  }
  for(const side of sides){
    const x=400+23*side;
    fasten('#b3240c',x,68,.051,.005);
    bead('#b90817',x,71,.047,.027,.1);
    bead(yellow,x,89,.045,.019,.2);
    for(let i=-5;i<=5;i++)line(tip,t=>[x+i*(1.36+2.45*t)+1.2*cos(i*.3)*sin(PI*t),95+69*t+.71*sin(i),.043+.011*sin(t*PI)+.005*cos(i*.33)],.0052,12);
    const head=mat(ochre,'satin','流苏结头');
    ball(g,head,at(x,103,.051),[.038,.027,.024]);
    line('#ef7a0d',t=>[x+30*(t-.5),114+2*sin(t*PI),.073],.0047,16);
  }
}

function neckerchief(B,cream){
  const {g,patch,at,mat,tack,line,fasten}=B;
  const dye=cream?'#fff0d8':'#c10719',edge=cream?'#cfad84':'#951323';
  const knot=mat(dye,'velvet','领巾结');
  for(const s of sides){
    const roll=(u,t,d=0)=>[400+s*(10+u*141),-9+18*(1-u)+t*28,
      .034-.021*u+.008*sin(PI*t)+d];
    patch(dye,(u,t)=>roll(s===1?u:1-u,t),.028,17,6,'velvet','领巾');
    line(edge,t=>roll(t,.54,.001),.0032,16);
    const leaf=(u,t,h=0)=>{
      const width=(u-.5)*45*(.09+.91*sin(PI*t)**.65);
      return [400+s*(8+76*t)+width*.64,16+56*t-s*.71*width,.044+.024*sin(PI*u)*sin(PI*t)+h];
    };
    patch(knot,(u,t)=>leaf(u,t),.028,11,18);
    if(cream){
      const thread='#73713c';
      line(thread,t=>leaf(.5,.16+.69*t,.001),.0034,14);
      for(let i=0;i<3;i++)for(const side of sides)line(thread,t=>leaf(.5+side*.228*t,.237+i*.172+.097*t,.0025),.0037,8);
    }else tack(edge,u=>leaf(.113,u,.002),11);
  }
  fasten(edge,400,18,.059,.012);
  ball(g,knot,at(400,18,.062),[.044,.045,.028]);
}

function chestnut(B){
  const {g,patch,tack,at,mat,bead,tilt,fasten,line}=B;
  neckerchief(B,true);
  const white='#fff1d4',edge='#b4732e';
  const pouch=(u,t,d=0)=>{
    const p=2*u-1;
    return [400+p*(136-16*t**3-7*t**8),134+82*t-14*p**2-11*abs(p)**9*t**3,
      .019+.018*sin(PI*u)*sin(PI*t)+d];
  };
  patch(white,(u,t)=>pouch(u,t),.023,29,13,'flannel','花边前袋');
  line('#dfba84',u=>pouch(u,.142,.003),.0058,30);
  tack('#c99a66',u=>pouch(u,.223,.002),27);
  for(const s of sides)tack('#d3ac77',t=>pouch(s===1?.968:.032,t,.002),10);
  for(const [mid,width,rise] of [[.194,.112,.24],[.497,.19,.405],[.802,.116,.24]]){
    const ridge=t=>pouch(mid-width*cos(t*PI),.788-rise*sin(PI*t),.005);
    line(edge,ridge,.0108,17);
    tack('#ffce64',t=>pouch(mid-width*cos(t*PI),.773-rise*sin(PI*t),.012),14,.0021);
  }
  for(const side of sides){
    const x=400+side*74,y=117;
    for(const dir of sides){
      const leaf=(u,t)=>[x+dir*(13+39*t),y-2-16*t+26*(u-.5)*sin(PI*t),.032+.007*sin(PI*u)];
      patch('#768239',(u,t)=>leaf(dir===1?1-u:u,t),.017,7,9,'flannel','玫瑰叶');
      line('#b6b56b',u=>leaf(.48,u),.0029,10);
    }
    const silk=mat('#ec7056','satin','绸带玫瑰');
    fasten('#e85f4f',x,y,.04,.009);
    ball(g,silk,at(x,y,.026),[.058,.047,.024],[0,tilt(x,y),.12]);
    const rose=t=>[x+(2+23*t)*cos(t*tau*2.63),y+(2+20*t)*sin(t*tau*2.63),.051-.012*t+.006*cos(t*10*PI)];
    line('#ff9978',rose,.0116,55);
    line('#bd4226',t=>[x+(6+24*t)*cos(t*tau*2.63),y+(4+20*t)*sin(t*tau*2.63),.048-.011*t],.0033,55);
  }
}
function qingdao(B){
  const {mat,patch,tack,line,at,tilt,g,bead,fasten}=B;
  const white='#fff2d5',canvas='#13213d';
  for(const v of [0,1]){
    const band=(u,t)=>[400+236*(u-.5),27+30*v+14*t+4*cos(2*PI*u),.009];
    patch(white,band,.013,30,3,'jersey','海魂衫横条');
  }
  for(const s of sides){
    const band=(u,t,d=0)=>[400+s*(134-31*t)+35*(u-.5),-8+113*t,.022+.003*sin(PI*u)+d];
    patch(canvas,(u,t)=>band(u,t),.02,6,18,'twill','前背带');
    for(const u of [.14,.89])tack('#baa17b',t=>band(u,t,.0017),13,.0016);
    for(let j=0;j<2;j++){
      const x=400+s*(119-j*12),y=64+26*j;
      fasten('#c4a368',x,y,.026,.005);
      bead('#dda04c',x,y,.031,.021,.44);
      for(const d of sides)line('#84521e',t=>[x+7*(t-.5),y+d*7*(t-.5),.047],.002,6);
    }
  }
  const welt=(u,y)=>[400+230*(u-.5),y+3*sin(PI*u),.012];
  for(const y of [92,207]){
    line(canvas,t=>welt(t,y),.014,29);
    tack('#bc9955',u=>[400+226*(u-.5),y+3*sin(PI*u),.024],23,.002);
  }
  patch('#d41d13',(u,t)=>[259+17*u,117+36*t,.012],.015,4,5,'satin','红色织唛');
  neckerchief(B,false);
}

function watersplash(B){
  const {g,at,mat,tilt,ribbon,line,bead,patch,fasten,tack}=B;
  const blue='#214b9b',gold='#e8ac34',cream='#fff7dd';
  const paths=[[[235,-9],[361,32],[457,64],[493,91]],[[570,-2],[425,39],[321,82],[286,119]]];
  for(const [i,pts] of paths.entries()){
    const r=ribbon(i?gold:blue,pts,14,.017+i*.009,i?'#fde1a1':'#173678','twill');
    tack(i?'#fff5d5':'#83bfee',u=>r(.317,u,.0021),28,.00162);
  }
  const flap=(u,v,d=0)=>[524+(u-.5)*(93-14*v**7),75+96*v-7*u-3*sin(u*PI),.034+.026*sin(PI*u)*sin(PI*v)+d];
  patch('#1d69b4',(u,v)=>flap(u,v),.041,19,16,'velvet','泼水节锦袋');
  for(const v of [0,1])line(gold,t=>flap(t,v,.002),.008,24);
  for(const u of [0,1])line(gold,t=>flap(u,t,.002),.008,24);
  for(let i=0;i<8;i++){
    const a=tau*i/8-.3;
    const petal=(u,t)=>flap(.5+(.066+.283*t)*cos(a)-.116*sin(a)*(2*u-1)*(.087+.913*sin(PI*t)),
      .46+(.04+.295*t)*sin(a)+.091*cos(a)*(2*u-1)*(.087+.913*sin(PI*t)),.006);
    patch(i%2?'#ee5275':'#ffcc48',petal,.007,6,7,'satin','花袋贴绣');
  }
  bead('#ffefcb',524,115,.067,.014,.29);
  const pouch=mat('#f59c27','twill','橘色绣球袋');
  const centre=at(287,142,.053),yaw=tilt(287,142);
  fasten('#ffad22',287,105,.05,.009);
  const root=new T.Group();root.position.set(...centre);root.rotation.y=yaw;g.add(root);
  ball(root,pouch,[0,0,0],[.104,.092,.075]);
  const pearl=floss(cream);
  for(const limit of [.67,1.11]){
    cord(root,pearl,t=>[.101*sin(limit)*cos(t*tau),.094*sin(limit)*sin(t*tau),.076*cos(limit)],.0049,39,true);
  }
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    cord(root,pearl,t=>{
      const v=.102+.883*t;
      return [.102*sin(v)*cos(a+.36*t),.095*sin(v)*sin(a+.36*t),.076*cos(v)];
    },.0037,13);
  }
  ball(root,pearl,[0,0,.076],[.012,.012,.008]);
}
function goldenHem(B){
  const {g,cut:{basis},mat}=B;
  const gold=solid('#f4b732',.36,.39),silk=floss('#eab946');
  for(let j=0;j<37;j++){
    const a=(j/37-.5)*tau;
    const p=basis(a,.033,.012);
    const q=basis(a,.006,.015);
    q[1]-=.026;
    const middle=p.map((v,k)=>mix(v,q[k],.55));
    cord(g,silk,[p,middle,q],.0048,6);
    ball(g,gold,q,[.018,.018,.017]);
  }
}

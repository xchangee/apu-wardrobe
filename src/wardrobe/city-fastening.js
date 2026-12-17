// Fastenings on top of the folded facings. Measurements are taken on the
// source chart. The placket, thread and button use different reflection.
import * as T from 'three';
import {solid,ball,shade} from './tailor.js';
import {cord,facing,stitch,floss,blend,sides,tau} from './city-seams.js';
const {PI,cos,sin,pow,sqrt,max,abs,min}=Math;

export function knotted(B,x,y,w,c,h=.03,style='coil'){
  const {line,bead,mat,fasten}=B;
  const metal=style==='brass',soft=style==='cotton';
  const rim=metal?solid(c,.432,.38):mat(c,soft?'boucle':'velvet','盘扣扣头');
  const top=metal?solid(blend(c,'#fff0c4',.21),.357,.294):floss(blend(c,'#ffefd0',.124));
  const silk=metal?rim:floss(c),r=min(.022,max(.012,w*.00043));
  for(const s of sides){
    const X=x+s*w*(soft?.715:.808);
    fasten(c,X,y,h,.005);
    if(metal)line(rim,t=>[X+s*w*.217*cos(tau*t),y+11.5*sin(tau*t),h],r*.42,24,true);
    for(const d of sides){
      line(silk,t=>[x+s*w*.81*t,y+d*(2.63+.648*sin(t*PI)),h+.002+.004*cos(t*PI)],r*.361,11);
    }
    bead(rim,X,y,h+.003,soft?r*1.605:r*1.147);
    if(!metal)for(const sign of sides){
      line(top,t=>[X+sign*.265*r*1000*cos(PI*t),y+.302*r*1000*cos(PI*t),h+.005+.017*sin(PI*t)],.00348,10);
    }
    else bead(top,X,y,h+.021,.006,.31);
  }
  fasten(c,x,y,h+.006,.0066);
  bead(rim,x,y,h+.009,r*1.232);
  for(const i of [-1,0,1]){
    line(top,t=>[x+i*r*158*cos(t*PI+.21),y+r*446*cos(t*PI),h+.009+.94*r*sin(t*PI)],r*.178,9);
  }
}

function lotus(B){
  const {g,mat,at,tilt,line,rope,patch}=B;
  const jade=mat('#718d28','velvet','荷叶绒绣');
  rope('#456e17',.009,[[514,133],[514,173],[516,203]],.014);
  for(const s of sides){
    const leaf=(u,v,h=0)=>[514+s*(3+51*u),182-8*u+29*(v-.5)*(sin(u*PI)**.66+.04),.011+.011*sin(u*PI)*sin(v*PI)+h];
    patch(jade,(u,v)=>leaf(s<0?1-u:u,v),.012,16,6);
    line('#486414',t=>leaf(t,.485,.0018),.00277,16);
    for(let i=0;i<3;i++)for(const d of sides)line('#587922',t=>leaf(.173+.166*i+.216*t,.497+d*.369*t,.0016),.0018,8);
  }
  for(const [x,y,a,h,c] of [[514,128,0,.022,'#ff979d'],[495,134,.501,.025,'#f67c8c'],[533,134,-.501,.025,'#f67c8c'],
    [491,148,.817,.032,'#f6949e'],[537,148,-.817,.032,'#f6949e'],[514,146,0,.041,'#ffa9ae']]){
    const petal=(u,v,z=0)=>{
      const b=(u-.5)*(28*sin(PI*v)**.72+1),d=44*(v-.5);
      return [x+b*cos(a)+d*sin(a),y+d*cos(a)-b*sin(a),h+.009*sin(v*PI)*sin(u*PI)+z];
    };
    patch(c,(u,v)=>petal(u,v),.014,8,13,'satin','荷花瓣');
    for(const u of [0,1])line('#c42e3b',t=>petal(u,t,.001),.00294,13);
    line('#ffd6c7',t=>petal(.5,.23+.481*t,.001),.0017,9);
  }
}
function bun(B){
  const {g,mat,at,tilt}=B;
  const crust=mat('#f8d292','flannel','烧饼贴布'),under=mat('#ffeed6','boucle','白绒包边');
  const filling=mat('#9a4d26','suede','夹馅刺绣'),herb=mat('#88a62e','velvet','青叶刺绣');
  const dot=mat('#e49736','velvet','烤痕');
  const pouch=new T.Group();g.add(pouch);
  pouch.position.set(...at(296,159,.074));
  pouch.rotation.set(.024,tilt(296,159),.348,'YXZ');
  B.fasten('#b06d37',302,159,.093,.009);
  ball(pouch,under,[0,0,-.004],[.176,.112,.051]);
  for(const s of sides){
    const dome=ball(pouch,crust,[0,s*.056,.032],[.161,.052,.058]);
    shade(dome,(x,y,z)=>.898+.123*z-.101*x**4);
  }
  ball(pouch,filling,[0,0,.05],[.145,.034,.027]);
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.036,cy=-.008+.004*cos(PI*i),cz=.073-.032*(x/.126)**2;
    ball(pouch,filling,[x,cy,cz],[.021,.022,.019],[.2,.067*i,.285*i]);
    cord(pouch,floss('#ba7743'),[[x-.011,cy+.007,cz+.011],[x,cy,cz+.018],[x+.004,cy-.011,cz+.013]],.0025,8);
    if(i%3!==0)ball(pouch,herb,[x-.009,cy+.021,cz+.014],[.016,.009,.011],[0,.01,i*.634]);
  }
  for(const [i,j] of [[-2,0],[-1,1],[0,.2],[1,1.23],[2,0],[-1.4,-.46],[1.12,-.55]]){
    const x=i*.051,y=j*.019;
    const z=.032+.058*sqrt(max(0,1-(x/.161)**2-(y/.052)**2));
    ball(pouch,dot,[x,.056+y,z],[.019,.0061,.0035],[-y*17,x*2.84,.16]);
  }
}
export function yellowJacket(B){
  const {line,tack,rope,ribbon}=B;
  const red='#c4160d';
  const lapel=ribbon('#ffe3a3',[[400,0],[400,121],[400,226]],15,.006);
  for(const s of sides){
    rope(red,.009,[[400+s*114,-29,.006],[400+s*53,-16],[400+s*17,2],[400+s*7,38],[400+s*7,154],[400+s*13,194],[400+s*42,216],[400+s*147,217],[400+s*183,213]],.017);
    tack('#f2a450',t=>lapel(s>0?.67:.33,t,.0035),24,.00183);
  }
  const join=B.angle(583);
  for(const s of sides){
    const edge=B.at(400+183*s,213,.017);
    cord(B.g,floss(red),t=>{
      const a=s*(join+(PI-join)*t),p=B.cut.basis(a,(43-9*sin(t*PI*.5))/288.256,.006);
      p[2]+=.013*(1-t)**11;
      if(t<.1)for(let k=0;k<3;k++)p[k]=edge[k]*(1-t*10)+p[k]*t*10;
      return p;
    },.0087,74);
  }
  for(let i=0;i<3;i++){
    const x=238+44*i,y=25+38*i;
    line(red,t=>[x,25+76*t,.0072],.0069,11);
    line(red,t=>[238+88*t,y,.0085],.0069,12);
  }
  for(const y of [63,146])knotted(B,400,y,53,red,.031,'coil');
  const strap=ribbon('#925532',[[324,137,.063],[399,90,.058],[470,37,.036],[503,-1,.013],[531,-29,-.017]],14,.061,'#7c442a','suede');
  tack('#c58d62',t=>strap(.764,t,.0023),29,.00178);
  B.fasten('#7c442a',509,-5,.014,.0053);
  lotus(B);bun(B);
}
function indigo(B){
  const {g,cut:{basis},line,ribbon,rope,bead,mat,at}=B;
  const blue='#194478',white='#ffefd7',cream=floss('#ffecd1');
  const border=mat(blue,'twill','扎染拼边');
  const band=(u,v,h=0)=>basis((u-.5)*tau,.065+.128*v,.013+.007*sin(v*PI)+h);
  facing(g,border,band,.019,.082,{cols:144,rows:7});
  for(const v of [.03,.97])cord(g,cream,u=>band(u,v,.003),.0084,165,true);
  const repeat=34;
  for(let i=0;i<repeat;i++){
    for(let j=0;j<4;j++){
      const a=tau*j/4;
      cord(g,cream,t=>band((i+.5+.192*cos(a)*(.24+.76*t))/repeat,.5+.248*sin(a)*(.24+.76*t),.0031),.0069,5);
    }
  }
  ribbon(blue,[[273,-26],[341,31],[373,48]],32,.017,white,'twill');
  const band2=ribbon(blue,[[220,114],[313,75],[395,40],[496,-21]],43,.021,white,'twill');
  for(const u of [.05,.95])line(white,t=>band2(u,t,.006),.0066,35);
  for(const k of [.103,.227,.548,.687,.816,.931]){
    for(let i=0;i<4;i++)line(white,t=>band2(.5+(.09+.138*t)*sin(i*PI/2),k+(.007+.019*t)*cos(i*PI/2),.0053),.0057,7);
  }
  for(const s of sides){
    const x=339+s*29;
    rope('#719ac9',.0083,[[340,68,.052],[339+18*s,97,.033],[x,152,.025]]);
    const m=mat('#fce9ce','boucle','系带绒球');
    ball(g,m,at(x,162,.053),[.061,.059,.044]);
  }
  for(let i=0;i<5;i++){
    const a=tau*i/5+PI/10;
    line(white,t=>{
      const u=26-23*cos(tau*t),v=12*sin(tau*t);
      return [339+u*cos(a)-v*sin(a),66+v*cos(a)+u*sin(a),.045+.006*sin(t*PI)];
    },.0088,19,true);
  }
  B.fasten(white,339,66,.055,.0075);
  bead(blue,339,66,.057,.017);bead(white,339,66,.07,.005);
}

function wavesVest(B){
  const {g,cut:{pos},line,rope,mat}=B;
  const edge=mat('#739a7a','jersey','青色襟边'),cream=floss('#aec398');
  for(const s of sides){
    const ivory=floss('#f5ddbd'),sky=floss('#6595bf');
    const sea=(u,v,h=.008)=>[400+s*u,228-v,h];
    for(const [x,h,width,rows] of [[111,21,46,3],[68,0,36,3],[158,0,43,4]]){
      for(let j=0;j<rows;j++){
        const r=width-10*j;
        const arc=(t,d)=>sea(x+r*cos(t*PI),h+(r+d)*sin(t*PI));
        line(sky,t=>arc(t,3),.00517,23);
        line(ivory,t=>arc(t,0),.0048,24);
      }
    }
    // A turning wave with a rolled breaker, not a detached ornament.
    const breaker=t=>{
      const a=-.392+2.25*t*PI;
      return sea(127+28*(1-.82*t)*sin(a),86-24*(1-.82*t)*cos(a));
    };
    for(const d of [0,1]){
      const m=d?ivory:sky;
      rope(m,.0057,[sea(63,36+d*4),sea(79,46+d*4),sea(98,63+d*4),breaker(0)]);
      line(m,t=>{
        const p=breaker(t);
        return [p[0]+2.95*s*d,p[1]-4*d,p[2]];
      },.00495,27);
    }
  }
  for(const s of sides){
    const put=(v,z=0)=>pos(s>0?0:1,v,.013+z);
    cord(g,edge,t=>put(t),.015,52);
    stitch(g,cream,t=>put(t,.015),42,.0022);
    if(s===1)rope(edge,.012,[[324,36,.016],[380,76,.026],[430,116,.026],[478,177,.018]]);
    for(const y of s>0?[98]:[98,171]){
      line(edge,t=>[400+s*(25+30*t),y,.028],.0126,10);
      B.fasten('#629073',400+s*48,y,.024,.006);
      line(edge,t=>[400+s*(56+14*cos(t*tau)),y+10*sin(t*tau),.025],.0082,26,true);
    }
  }
  for(const s of sides)line(edge,t=>[423+(21+4*s)*cos(t*tau),109+(16+4*s)*sin(t*tau),.042+.008*cos(3*t*tau+s)],.0082,30,true);
  B.fasten('#588058',421,109,.048,.007);
}

export function registeredTrim(B){
  const {n}=B.row;
  if(n===4)yellowJacket(B);
  if(n===84){
    for(const s of sides)B.rope('#f1e0c4',.008,[[401,38],[401+18*s,16],[401+78*s,0],[401+114*s,-18]],.013);
    const tape=B.ribbon('#f0e2c8',[[401,22],[401,97],[403,231]],24,.013,'#e2c69c','linen');
    for(const u of [.146,.854])B.tack('#b98961',t=>tape(u,t,.0024),33,.00185);
  }
  if(n===104||n===195)for(const s of sides){
    const x=n===104?399:393;
    B.line('#dfa638',t=>[x+s*(12+3*sin(t*PI)),8+t*(n===104?108:208),.011],.0061,28);
  }
  if(n===110||n===107||n===108||n===156){
    const x=n===110?396:n===156?398:401;
    const h=n===110?182:n===156?162:n===107?101:107;
    B.line(n===156?'#e6ba8e':'#c49569',t=>[x,-5+h*t,.009],.0038,21);
  }
  if(n===157)B.rope('#ffe9c9',.0094,[[381,11],[371,52],[353,98]],.016);
  if(n===144)B.rope('#2c5e46',.009,[[307,2],[358,22],[402,30],[465,23],[499,9]],.012);
  if(n===161){
    B.rope('#4195cc',.0107,[[297,124,.026],[368,78,.022],[427,37,.038],[462,10,.031],[487,-12,.007],[499,-28,-.007]]);
    for(const s of sides){
      const lap=(u,t,d=0)=>[400+s*(.25+136*u),-17+56*(1-u*u)+30*(t-.5),.015+.008*sin(PI*t)-.017*u**9+d];
      B.patch('#142e5a',(u,v)=>lap(s<0?1-u:u,v),.018,23,7,'jersey','藏蓝水手翻领');
      B.line('#fff3df',u=>lap(u,.397,.0025),.0047,23);
      B.tack('#7698b9',u=>lap(u,.834,.0023),17,.00179);
      const path=(u,t,d=0)=>[400+s*(6+48*t+(u-.5)*(5+42*sin(t*PI)**.685)),58+154*t-5*t**4+6*sin(t*PI)*u,.019+.017*sin(u*PI)+d];
      B.patch('#162e63',(u,v)=>path(s>0?u:1-u,v),.015,8,17,'satin','水手领结');
      B.line('#2a4583',t=>path(.48+.138*sin(t*PI),.923*t,.0007),.0028,14);
    }
    B.bead('#192a62',400,64,.042,.037);
    B.fasten('#142c59',400,64,.055,.008);
    const vermilion=B.mat('#ee4027','velvet','灯塔绒绣');
    const wax=floss('#ffc63c'),blue=floss('#2163a5');
    B.patch(vermilion,(u,t)=>[512+(u-.5)*(27+12*t),88+93*t,.01+.005*sin(PI*u)],.013,7,13);
    for(const y of [97,79]){
      B.line(y===79?vermilion:wax,t=>[512+(t-.5)*(y===79?37:44),y+3*sin(PI*t),.014],.0068,14);
    }
    for(const s of [-1,0,1])B.line(wax,t=>[512+8*s,79+17*t,.012],.0045,7);
    B.patch(vermilion,(u,t)=>[512+(u-.5)*(4+29*t),54+23*t,.009+.008*sin(PI*u)],.01,9,6);
    B.bead(vermilion,512,54,.012,.0075);
    for(const y of [114,148])B.line(blue,t=>[512,y+12*t,.017],.0052,6);
    for(const [x,y,reach] of [[286,58,13],[465,91,12],[483,66,8],[541,65,11],[550,107,8]]){
      for(const d of sides)B.line(blue,t=>[x+d*t*reach,y-21*t+14*t*t,.006+.002*sin(t*PI)],.0038,8);
    }
    for(let j=0;j<3;j++){
      const wave=t=>[512+(t-.5)*89,179+17*j-5*cos(tau*3.5*t+.42),.009];
      B.line(blue,wave,.0062,56);
      B.line('#559ccd',t=>{const p=wave(t);p[1]+=2;p[2]+=.004;return p},.0028,57);
    }
  }
  if(n===27)indigo(B);
  if(n===149)wavesVest(B);
}

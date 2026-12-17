import * as T from 'three';
import {put,ball,solid} from './tailor.js';
import {panel,sew} from './sewing.js';
import {stitch,cord,facing,floss,sides,tau,sp,blend,push,mix} from './city-seams.js';
import {ivory,milk,gold,tassel,clothBow} from './city-needle.js';
import {camera} from './city-regions.js';
const {PI,sin,cos,max,min,abs,round,sqrt,pow}=Math;
const angle=a=>a>PI?a-tau:a;

function pompoms(B){
  const {g,cut:{basis},mat}=B;
  const fur=mat('#bd101b','boucle','下摆毛绒球');
  const total=42;
  for(let i=0;i<total;i++){
    const a=tau*i/total;
    const p=basis(angle(a),.029,.019);
    p[1]-=.021;
    const mesh=put(g,new T.SphereGeometry(1,14,8),fur,p,[0,a,0]);
    mesh.scale.set(.052,.055+.002*cos(i),.047);
  }
}
function foliage(B){
  const {g,cut:{basis},mat,bead,at}=B;
  const hues=['#7a915c','#576e4a','#415839'];
  for(const s of sides){
    for(let k=0;k<7;k++){
      const a0=.301+.163*k;
      const shape=(u,t,h=0)=>{
        const w=(u-.5)*.42*sin(PI*(.094+.885*t))**.65;
        const a=(a0+.483*t+w)*s;
        const v=.554-.342*t+.013*t*k-.046*cos(PI*u)*t-.122*Math.max(0,(a0-.72));
        return basis(angle(a),v,.025+.048*sin(PI*t)+.009*k+.024*sin(PI*u)+h);
      };
      sew(panel(g,mat(hues[k%3],'velvet','叶形裙摆'),9,14,(u,v)=>shape(s>0?1-u:u,v)),.017,{steps:3,radial:true});
      cord(g,floss('#abb382'),t=>shape(.5,t,.003),.0032,17);
      for(const u of [0,1])cord(g,floss('#bfc598'),t=>shape(u,t),.0037,19);
    }
  }
  const silver=solid('#ddd5bd',.34,.63);
  for(const [x,y] of [[351,155],[391,180],[430,152],[462,157]]){
    const p=at(x,y,x>445?.079:.04);
    const gem=put(g,new T.OctahedronGeometry(1),silver,p);
    gem.scale.set(.017,.037,.012);
    B.line('#ddd2bc',t=>[x,77+t*(y-77),.012+(x>445?.067:.028)*t],.00445,17);
    B.fasten('#dbcdb3',x,79,.014,.0033);
    for(let k=0;k<3;k++){
      const t=.086+.14*k;
      B.bead('#eee5d3',x,77+t*(y-77),.012+(x>445?.067:.028)*t,.0089,.35);
    }
  }
}
function film(B){
  const {g,mat,patch,line,tack,bead,at}=B;
  const field='#221d1b',lip='#efe2ce';
  patch(field,(u,t)=>[402+(u-.5)*(89+11*(1-t)),252*t,.015+.003*sin(PI*u)],.017,8,14,'twill','胶片门襟');
  for(let i=0;i<4;i++){
    patch(lip,(u,t)=>[377+49*u,35+54*i+t*33,.021],.008,6,5,'satin','胶片窗');
  }
  for(const s of sides){
    for(let i=0;i<15;i++){
      patch('#faebda',(u,t)=>[402+s*36+8*(u-.5),13+16*i+10*t,.022],.009,2,3,'satin','齿孔');
    }
    const foot=(u,t,h=0)=>{
      const x0=400+s*(13+146*u),v=56*(1-abs(u-.33))**1.5+15;
      return [x0,-4+t*v,.026+.011*sin(t*PI)+.009*sin(PI*u)+h];
    };
    patch('#f7e9d6',(u,t)=>foot(s<0?1-u:u,t),.024,21,9,'flannel','白色翻领');
    line('#e1d0bc',u=>foot(u,1),.0058,21);
    tack('#d9c7ba',u=>foot(u,.88,.005),17);
  }
  const p=at(530,134,.041),plate=new T.Group();g.add(plate);
  plate.position.set(...p);plate.rotation.y=B.tilt(530,134);
  ball(plate,mat(lip,'satin','四孔胶片扣'),[0,0,0],[.066,.065,.012]);
  for(let i=0;i<4;i++){
    const a=PI*i/2+.36;
    ball(plate,mat(field,'velvet','扣孔'),[.031*cos(a),.031*sin(a),.011],[.014,.014,.0041]);
  }
}
function snowJacket(B,tuck){
  const {g,row:{n},at,cut:{basis},mat,rope,line}=B;
  const fur=mat('#fff1df','boucle','绒滚边');
  for(const s of sides){
    const start=n===277?0:38;
    rope(fur,.024,[[400+s*14,start],[400+s*15,104],[400+s*16,183],[400+s*23,219],[400+s*47,241],[400+s*133,243]],.012);
  }
  if(n===277){
    camera(B,506,168,169,'#eccfa9','#f5e6d5');
    B.ribbon('#89c6df',[[427,141],[489,144],[586,142]],11,.079,null,'satin');
    return;
  }
  // Continue the winter landscape below the loose end. A second scarf
  // can hide the wool layer without leaving a printed copy of that end.
  const hem=(u,t,d=0)=>[426+153*u,153+76*t+9*cos(PI*u)**6*t,.011+d];
  B.patch('#4b92cd',(u,t)=>hem(u,t),.014,25,9,'jersey','湖面绣');
  for(let j=0;j<6;j++)line('#9bd7ea',t=>hem(t,.072+.136*j+.028*cos(j*7+19*t),.002),.0038,32);
  const ridge=(u,t,h=0)=>[429+148*u,158-(14+14*sin(u*PI)+11*sin(u*3*PI)+9*cos(8*PI*u))*t,.014+h];
  B.patch('#5e86af',(u,t)=>ridge(u,1-t),.011,32,8,'velvet','远山绣');
  line('#f7f3e7',u=>ridge(u,.97,.003),.0061,33);
  line('#f4eeed',u=>ridge(u,.55,.003),.0036,33);
  if(tuck)return;
  const x1=n===278?536:528;
  for(const [x,y,r,h] of [[400,45,46,.113],[x1-11,187,26,.081]]){
    B.fasten('#efede1',x,y,h,.007,h>.09?.028:.044);
    const shape=(u,a,d=0)=>[x+r*(u*cos(a)-d*sin(a)),y+r*(u*sin(a)+d*cos(a)),h+.006*u];
    for(let j=0;j<6;j++){
      const a=j*PI/3+.08;
      line('#fff8ec',t=>shape(t,a),.006,11);
      for(const s of sides)for(const t0 of [.32,.619])line('#fff7ed',t=>shape(t0+.299*t,a,.208*s*t),.0047,7);
    }
    B.bead('#eee8cd',x,y,h+.008,.014,.36);
  }
}
export function mountain(B,tuck){
  const {g,row:{n},at,patch,line,tack,mat,rope,bead,flower,ribbon}=B;
  if(n>=281&&n<=300)river(B,tuck);
  if(n===262){
    for(const s of sides)for(let j=0;j<3;j++){
      const x=400+s*(55-j*5),y=86+45*j;
      bead('#ded1bd',x,y,.024,.022,.48);
      bead('#72513d',x,y,.041,.009,.32);
    }
  }
  if(n===264)pompoms(B);
  if(n===269)for(let i=0;i<17;i++){
    const a=.08+(PI-.16)*i/16;
    line('#ffc421',t=>[398+(26+t*54)*cos(a),163-(31+t*86)*sin(a),.011],.0058,11);
  }
  if(n===270)foliage(B);
  if(n===274){
    for(const [x,y] of [[238,144],[507,83],[290,62]])line('#748c35',t=>[x+12*sin(PI*t),y+(226-y)*t,.013],.0045,16);
  }
  if(n===276)film(B);
  if(n===280)line('#e2b677',t=>[390+119*cos(t*tau),112+73*sin(t*tau),.018],.008,52,true);
  if([277,278,279].includes(n))snowJacket(B,tuck);
}

function pear(B){
  const {row,g,mat,at,bead,patch}=B;
  const trim=mat('#6c2816','velvet','果核外圈');
  const frost=mat('#fddc91','velvet','果形绣块');
  for(const s of sides){
    const p=at(403+s*23,140,.053);
    ball(g,trim,p,[.092,.097,.021]);
    ball(g,frost,[p[0],p[1],p[2]+.01],[.081,.088,.018]);
    bead('#66311a',403+s*9,140,.083,.014);
  }
  const metal=solid('#915831',.4,.252);
  for(let i=0;i<3;i++)put(g,new T.TorusGeometry(.016,.0039,6,15),metal,at(403,66+10*i,.043),[0,i%2?1.02:.19,0]);
  B.line('#f0c99b',t=>[403,52+41*t,.044],.0043,11);
}
function ski(B){
  const {line,tack,mat,cut:{basis},g,ribbon}=B;
  stitch(g,floss('#aec7df'),u=>basis(tau*(u-.5),.457,.002),107,.0023);
  for(const s of sides){
    const x=400+s*166;
    ribbon('#1a56a7',[[x,154],[x+s*21,223]],17,.015,'#133b83','rib');
    tack('#aebecf',t=>[400+s*26,67+t*177,.018],19);
  }
}
function scarflet(B){
  const {cut:{pos,basis},mat,g}=B;
  const yarn=mat('#efd8b5','knit','披肩编带');
  const ivory=floss('#f9dfaf'),orange=floss('#e98845');
  const main=(u,t,h=0)=>pos(u,.79+.185*t,.013+.011*sin(PI*t)+h);
  facing(g,yarn,main,.021,.071,{cols:121,rows:6,loop:false});
  for(const s of sides){
    cord(g,s===1?orange:ivory,t=>main(t,.5+.24*s*cos(39*tau*t),.006+.003*s*sin(39*tau*t)),.009,330);
    const thread=(u,d=0)=>{
      const [x,y,z]=pos(s===1?0:1,.861,.035);
      return [x+s*(.112*u+d),y-.19*u+.012*sin(PI*u),z+.052*sin(PI*u)+.083*u];
    };
    for(const c of sides)cord(g,c>0?orange:ivory,t=>thread(t,c*.008*cos(t*tau*3)),.0085,48);
    for(let i=-3;i<=3;i++){
      const [x,y,z]=thread(1);
      cord(g,yarn,t=>[x+.036*t*s+.01*i*t,y-.083*t,z+.007*cos(2*i)],.0078,9);
    }
    const x=pos(s===1?0:1,.861,.029);
    ball(g,yarn,x,[.041,.035,.03]);
    for(let j=0;j<3;j++){
      const a=s*(1.212+j*.183);
      const p=basis(a,.341,.009);
      ball(g,yarn,p,[.016,.031,.018],[s*(j-1)*.5,a,0]);
    }
  }
}
function pagoda(B){
  const {line,mat,rope,patch,cut:{basis},g}=B;
  for(const s of sides){
    const c=(u,t,h=0)=>{
      const a=.376+1.46*u+.13*t;
      const p=basis(a*s,.943-.086*t-.205*t*sin(PI*u),.021+.021*sin(PI*t)+h);
      return [p[0]+s*.056*u,p[1]-.048*u,p[2]+.018];
    };
    sew(panel(g,mat('#fff4ef','satin','塔裙丝缎披领'),29,10,(u,t)=>c(s>0?1-u:u,t)),.023,{radial:true,steps:3});
    cord(g,floss('#eed1c3'),t=>c(t,1),.0063,35);
  }
  const curl=mat('#55bebb','boucle','水浪卷边');
  rope(curl,.034,[[218,226],[225,175],[259,168],[275,188],[261,201],[247,193]],.022);
  rope(curl,.051,[[344,226],[387,202],[424,189],[469,191],[483,215],[453,234],[431,228],[439,212]],.027);
  rope(curl,.037,[[482,219],[536,162],[569,180],[564,206],[546,201]],.023);
}
function robes(B){
  const red=B.row.n===291,green=red?'#91bacc':'#7e947e',pale=red?'#b9d9df':'#f3efda';
  const belt=red?'#b13927':'#47614e',edge=red?'#e0735c':'#75917a';
  const {ribbon,tack,patch}=B;
  const kind=red?'twill':'flannel',border=red?'#638fa6':'#556b55';
  ribbon(pale,[[300,2],[401,61],[484,5]],37,.012,null,kind);
  ribbon(green,[[227,8],[320,56],[407,116]],47,.02,border,kind);
  const lapel=ribbon(green,[[565,0],[443,64],[318,red?147:116]],54,.039,border,kind);
  tack(pale,t=>lapel(.083,t,.004),26,.0022);
  const v=red?149:134;
  const wrap=(u,t,h=0)=>[401+432*(u-.5),v-13+t*28-7*cos(PI*u)**2,.048+.005*sin(PI*t)-.026*cos(PI*u)**8+h];
  patch(belt,(u,t)=>wrap(u,t),.031,48,9,kind,'束腰织带');
  for(const k of [.16,.84])tack(edge,u=>wrap(u,k,.004),51,.0023);
  if(red){
    for(const s of sides)ribbon(belt,[[398,v],[401+s*19,184],[402+s*41,222]],35,.062,'#a62e1f',kind);
    B.bead(belt,398,v,.077,.036);
  }
}
function necklace(B){
  const {g,cut:{basis}}=B;
  const metal=solid('#e5ad4b',.37,.507);
  const point=t=>{
    const [x,y,z]=basis((t-.5)*1.461,.965-.408*sin(t*PI),.022);
    return new T.Vector3(x,y,z+.036*sin(PI*t));
  };
  for(let i=0;i<29;i++){
    const t=i/28,tangent=point(t+.002).sub(point(t-.002)).normalize();
    const mesh=put(g,new T.TorusGeometry(.022,.0064,7,18),metal,point(t).toArray());
    mesh.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),tangent);
    mesh.rotateX(i%2?1.01:-.45);
    mesh.scale.set(1.45,.889,1);
  }
}
function river(B,tuck){
  const {row:{n},g,bead,mat,line,patch,ribbon,at}=B;
  if(n===281)camera(B,271,156,152,'#262225','#cececa');
  if(n===282)pear(B);
  if(n===283)ski(B);
  if(n===284)for(let j=0;j<4;j++){
    const depth=.047+(tuck?0:.044*(1-j/3)**6);
    B.fasten('#efdbb8',400,23+j*67,depth,.011);
    const p=at(400,23+j*67,depth);
    ball(g,mat('#ffe8cf','boucle','毛绒球扣'),p,[.061,.051,.037]);
  }
  if(n===286)scarflet(B);
  if(n===287)pagoda(B);
  if(n===290||n===291)robes(B);
  if(n===292)ribbon('#bc1b15',[[205,63],[398,62],[596,58]],41,.015,'#a81513','velvet');
  if(n===294)for(const s of sides)line('#ffd893',t=>[400+s*(45+81*t),81+162*t,.013],.0051,27);
  if(n===297){
    for(const s of sides){
      ribbon('#f7ead1',[[401,9],[400+s*58,21],[400+s*123,55]],16,.016,'#e6c9a9','twill');
      for(let i=0;i<3;i++)line('#e3dfc6',t=>[400+s*(11+67*t),115-7*i-14*sin(t*PI),.014],.0032,15);
    }
    ribbon('#ce824b',[[204,135],[400,139],[596,135]],22,.021,'#9f552d','twill');
    for(const x of [272,534])B.tack('#f7be88',t=>[x,152+91*t,.021],13,.0026);
    B.tack('#f1ae75',t=>[265+264*t,148,.022],27,.0033);
  }
  if(n===298)B.rope('#e19c4f',.012,[[241,147],[283,154],[294,176],[286,201],[278,223]],.051);
  if(n===298)for(let j=0;j<3;j++){
    const c=solid('#a77738',.39,.4),p=at(294-8*j,178+26*j,.042+.009*j);
    put(g,new T.TorusGeometry(.031,.0072,6,24),c,p,[0,-.492,.08]);
    ball(g,c,p,[.029,.029,.005],[0,-.492,.08]);
  }
  if(n===299)necklace(B);
  if(n===300)for(const s of sides){
    const shape=(u,t,h=0)=>{
      const x=400+s*(5+168*u);
      return [x,-5+t*(8+47*sqrt(max(0,1-(u*2-1)**2))),.016+.015*sin(PI*t)+h];
    };
    patch('#fbe9da',(u,t)=>shape(s>0?u:1-u,t),.026,26,9,'boucle','娃娃领');
    line('#f7e6d6',t=>shape(t,1),.0096,31);
  }
}

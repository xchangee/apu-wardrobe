import {atShoulder} from './wrist.js';
import {embroiderBadge} from './edition-small.js';
// Set-in undershirts, turned appliqués and the individual short patterns.
// Coordinates for embroidery are in each reference image's 800×256 chart.
import * as T from 'three';
import {panel,sew} from './sewing.js';
import {faceAndLining} from './city-binding.js';
import {textile} from './city-drape.js';
import {cutTorso} from './city-body.js';
import {setSleeve} from './city-limbs.js';
import {ball,shade} from './tailor.js';
import {stitch,cord,facing,floss,sides,tau,sp,blend,push,ease,mix} from './city-seams.js';
import {milk,ivory,frog,clothBow,gold} from './city-needle.js';
const {PI,abs,sin,cos,pow,max,min,round,floor,exp}=Math;

export function fitYoke(g,row,cut){
  const {sleeve,finish,n}=row;
  const kind=n===523?'slub':n===498?'linen':n===466||n===476?'rib':n===415?'cornplaid':[82,137,187].includes(n)?'flannel':[162,163,389].includes(n)?'rib':'jersey';
  const shirt=textile(sleeve,kind,'背带内搭');
  const pattern={...row,features:[],type:'shirt',dye:sleeve,finish:{...finish,fabric:kind,neck:'crew',flare:0}};
  const {basis}=cutTorso(pattern,'\0'.repeat(5760));
  const patternPoint=(u,v,d=0)=>{
    const a=(u-.5)*tau;
    const inset=.052*(1-ease(v,.44,.727))+.009-.008*v;
    return basis(a,.412+.583*v,d-inset);
  };
  // Close the neck opening beneath the suspenders. Bring the last
  // courses of the undershirt and its ribbing over the shoulder together.
  const shape=(u,v,d=0)=>{
    const p=patternPoint(u,v,d);
    if(n===82||n===523)return p;
    const [x,y,z]=p,k=ease(v,.69,1)*ease(abs(x),.006,.251);
    return [x*(1-.28*k),y+.103*k,z*(1-.17*k)];
  };
  const cols=88,rows=22,w=8,h=8,m=12,centres=[23,65];
  const yoke=(u,v)=>{
    const x=(u-.5)*tau;
    const w=ease(abs(sin(x)),.43,.921)*(1-ease(v,.261,.94));
    const [a,b,c]=shape(u,v);
    // The underside must extend behind the turned apron, including in
    // the side view of the new articulated, closed fleece panels.
    const [xx,,zz]=basis(x,.412+.583*v,-.048*(1-ease(v,0,.116)));
    const y=mix(b,.515+.56*v,w),z=mix(c,zz,w);
    const allowance=ease(abs(sin(x)),.685,.872)*(1-ease(v,.204,.387));
    const side=.51+.011*exp(-(((y-.578)/.034)**2))-.006*ease(y,.585,.623)
      -.046*(abs(z)/.239)**2.52;
    return atShoulder([mix(mix(a,xx,w),Math.sign(a)*side,allowance),y,z]);
  };
  const piece=panel(g,shirt,cols,rows,(u,v)=>{
    for(const c of centres){
      const x=(u*cols-c)/w,y=(v*rows-m)/h,k=max(abs(x),abs(y));
      if(k>.001&&k<1.3){
        const t=mix(k/Math.hypot(x,y),1,ease(k,1,1.3));
        return yoke((c+w*x*t)/cols,(m+h*y*t)/rows);
      }
    }
    return yoke(u,v);
  },1,.38,true);
  const geo=piece.geometry,src=geo.index.array,tri=[],holes=[];
  for(let i=0;i<src.length;i+=6){
    const x=src[i]%(cols+1),y=floor(src[i]/(cols+1));
    if(y>=m-h&&y<m+h&&centres.some(c=>x>=c-w&&x<c+w))continue;
    tri.push(...src.subarray(i,i+6));
  }
  geo.setIndex(tri);
  for(const c of centres){
    const ids=[];
    for(const [x,y,dx,dy,count] of [[-w,-h,0,1,h*2],[-w,h,1,0,w*2],[w,h,0,-1,h*2],[w,-h,-1,0,w*2]]){
      for(let j=0;j<count;j++)ids.push((m+y+dy*j)*(cols+1)+c+x+dx*j);
    }
    const points=ids.map(id=>({xyz:new T.Vector3().fromBufferAttribute(geo.attributes.position,id).toArray(),
      x:(id%(cols+1)-c)/w,y:(floor(id/(cols+1))-m)/h}));
    if(!setSleeve(g,pattern,points,c>cols/2?1:-1,{returnDepth:.023}))holes.push(ids);
  }
  sew(piece,.023,{holes,steps:4,radial:true,roll:.75});
  const trim=textile(blend(sleeve,'#ffeccc',.1),'rib','内领罗纹');
  const path=(u,v,d=0)=>shape(u,.876+.12*v,.006+.008*sin(v*PI)+d);
  facing(g,trim,path,.018,.057,{cols,rows:5});
  stitch(g,floss(blend(sleeve,milk,.56)),t=>path(t,.21,.003),98,.0024);
  if(n===566&&!row.tucked){
    const white=textile('#e9edf6','slub','月白斜翻领');
    for(const s of sides){
      const f=(u,t,h=0)=>{
        const a=(s===1?u:1-u),x=s*(.021+.329*a+.018*(1-t));
        return patternPoint(.5+x/tau,.991-(1-t)*(.119+.096*sin(PI*a)+.095*exp(-(((a-.218)/.189)**2))),.041+.028*(1-t)+h);
      };
      facing(g,white,f,.024,.123,{cols:26,rows:9,loop:false});
      cord(g,floss('#8da3d1'),t=>f(t,.009,.003),.0066,32);
      cord(g,floss('#546ca7'),t=>f(t,.251+.076*sin(t*tau*3),.002),.0032,32);
      for(let k=0;k<8;k++)cord(g,floss('#5a70ab'),t=>f(.047+.115*k+t*.051,.273+.128*t,.002),.0041,6);
      ball(g,textile('#fae0b1','satin','小领扣'),shape(.5+s*.005,.854,.053),[.016,.017,.014]);
    }
  }
  if(n===523){
    const edge=floss('#dcb898'),grain=textile('#f0d6b6','slub','交领衣襟');
    for(const s of sides){
      const f=(u,t,h=0)=>shape(.5+s*(.121*t-.044+(u-.5)*.022),.218+.76*t,.018+.008*s+.006*sin(PI*u)+h);
      facing(g,grain,f,.02,.24,{cols:6,rows:21,loop:false});
      for(const u of [.08,.92])cord(g,edge,t=>f(u,t,.002),.0035,24);
    }
    for(const v of [.387,.638]){
      const f=t=>shape(.444+.081*t,v-.043*t,.056);
      cord(g,grain,f,.0128,15);
      for(const k of [.041,.438,.917])ball(g,grain,f(k),[.02,.024,.017]);
    }
  }
  if([479,488,491,498,514,517].includes(n)&&!row.tucked){
    const colour=n===517?'#fff3da':n===479?'#fff2bc':n===488?'#4d6643':'#f9ddbc';
    const leaf=textile(colour,n===479?'curls':'linen','翻折小领');
    for(const s of sides){
      const bend=(u,t,h=0)=>{
        const x=s>0?u:1-u;
        const a=s*(.016+x*(n===517?.277:.329)+.025*t);
        const wave=n===479?sin(PI*x)**.67:1-abs(x*1.93-1);
        const length=n===479?.339:.391;
        return shape(.5+a/tau,.99-(1-t)*length*(.513+.61*wave)+.028*x,.041+.026*(1-t)+h);
      };
      facing(g,leaf,bend,.023,.093,{cols:19,rows:7,loop:false});
      cord(g,floss(blend(colour,milk,.24)),t=>bend(t,.02,.005),.0059,25);
      stitch(g,floss(blend(colour,n===488?'#e9d091':'#d1ab61',.68)),t=>bend(t,.173,.004),13,.00251);
    }
  }
}

export function makeBadge(g,row,paint,size,bump){
  const {n,dye,finish:{fabric,depth}}=row;
  const tone=n===21?'#f3dec0':n===55?'#e6c9a6':dye;
  const patch=(u,v,d=0)=>{
    const a=2*u-1,b=2*v-1;
    const side=n===21?.376:n===55?.396:.401;
    const x=a*side*(1-.154*b**6);
    const y=.603+.191*b*(1-.157*a**6)+.005*sin(11*u)*b;
    const [w,h]=size(y);
    const r=.022*bump(.255+u*.49,v)+.012*(1-a*a)*(1-b*b);
    return [x,y,(h+.039+r+d)*pow(1-pow(abs(x)/(w+.01),2/.85),.425)];
  };
  const front=panel(g,paint,58,34,(u,v)=>patch(u,v));
  faceAndLining(front,textile(tone,fabric,'胸绣衬底'),depth*.001,{steps:5,lining:.71,roll:.87},geo=>{
    const {uv}=geo.attributes;
    for(let i=0;i<uv.count;i++)uv.setX(i,.255+.49*uv.getX(i));
  });
  if(n===216){
    for(const [u,v] of [[.126,.206],[.237,.14],[.37,.163]]){
      for(let j=0;j<5;j++){
        const a=tau*j/5;
        ball(g,textile('#f797ae','velvet','樱花瓣'),patch(u+.022*cos(a),v+.045*sin(a),.009),[.022,.013,.009],[0,-.28,a]);
      }
      ball(g,floss('#ffc254'),patch(u,v,.019),[.01,.01,.006]);
    }
  }
  const contour=(t,m,h)=>{
    const i=Math.min(3,floor(t*4)),q=1-m,v=m+(1-2*m)*(4*t-i);
    return [()=>patch(v,m,h),()=>patch(q,v,h),()=>patch(1-v,q,h),()=>patch(m,1-v,h)][i]();
  };
  cord(g,textile(tone,'floss','绕线边'),t=>contour(t,0,0),.009,128,true);
  for(let j=0;j<4;j++)stitch(g,floss(blend(tone,'#fff6df',.63)),t=>contour((j+t)/4,.023,.003),j%2?18:29,.00244);
  g.userData.needlework=embroiderBadge(g,n,patch);
}

export function tropical(n){return ({38:'hibiscus',39:'palm',40:'orchid'})[n]}
function aloha(B){
  const {row:{n},ribbon,bead,tack,patch,mat,line,at,tilt,g}=B;
  const color=n===38?'#f0ca8b':n===39?'#f2d7a1':'#fee3bc';
  const pattern=mat(color,tropical(n),'翻领棉麻衬衫');
  const inner=(u,t)=>[400+(u-.5)*(157+40*t),-15+t*196,.014+.009*sin(u*PI)-.011*t];
  patch('#fff6e8',inner,.016,24,14,'rib','内搭背心');
  const pants=(u,t)=>[400+(u-.5)*(325-77*t),147+103*t-7*cos(PI*u)**2,.018+.006*sin(t*PI)];
  patch('#d8ae78',pants,.013,28,10,'twill','短裤腰头');
  line('#c39661',u=>[400+(u-.5)*318,159-6*cos(PI*u)**2,.027],.0042,29);
  tack('#aa7b45',t=>[400,157+t*79,.0195+.006*sin(t*PI)],12);
  for(const sign of sides){
    const lapel=(u,t,h=0)=>{
      const edge=51+37*t+9*sin(PI*t)+8*sign;
      const x=400+sign*mix(edge,184-12*t,u);
      return [x,-14+t*(215-21*u)-6*sin(PI*t)+13*(1-u)**8*t**6,.046-.049*u**1.7+.017*sin(PI*t)+.006*cos(4*PI*u)*sin(PI*t)+h];
    };
    patch(pattern,(u,t)=>lapel(sign<0?1-u:u,t),.021,17,18);
    tack('#ebc686',t=>lapel(.064,t,.004),24);
    tack('#fbdca2',u=>lapel(u,.96,.004),10);
    const fold=(u,t)=>[400+sign*mix(42+49*t,113-22*t,u),-20+105*t+8*u,.061+.021*sin(t*PI)+.006*cos(4*u)];
    patch(pattern,(u,t)=>fold(sign<0?1-u:u,t),.019,10,10);
    line('#ecc17e',t=>fold(.01,t),.0054,10);
    if(sign<0)for(const t of [.431,.717]){
      const [x,y,h]=lapel(.133,t,.006);
      const p=at(x,y,h);
      ball(g,mat('#674027','satin','椰壳扣'),p,[.016,.016,.009],[0,tilt(x,y),0]);
      line('#cf9560',t=>[x+(2*t-1)*3,y+1,h+.008],.0024,5);
    }
  }
}
function ice(B){
  const {g,cut:{basis},mat}=B;
  const outer=mat('#b1cff3','satin','冰晶裙片'),inner=mat('#e0efff','gauze','霜白内层');
  const thread=floss('#fff9f3');
  const count=16;
  for(let i=0;i<count;i++){
    const fn=(u,t,h=0)=>{
      const a=(i+1.07*(u-.5))*tau/count;
      const b=a>PI?a-tau:a,r=abs(u-.5)*2;
      const p=basis(b,.499*t+.044+r*.171*(1-t)**2,h+.031+.008*sin(PI*u));
      p[1]-=.087*(1-r)**1.5*(1-t)**3;
      return p;
    };
    const panelFace=panel(g,i%2?outer:inner,10,8,(u,v)=>fn(u,v));
    sew(panelFace,.019,{radial:true,steps:3});
    for(const u of [0,1])cord(g,thread,t=>fn(u,t,.003),.0037,12);
    cord(g,thread,u=>fn(u,0,.004),.0051,18);
    const snow=(a,b)=>fn(.5+.347*a,.43+.371*b,.005);
    for(let j=0;j<6;j++){
      const a=j*PI/3+.52;
      cord(g,thread,t=>snow(t*cos(a),t*sin(a)),.0037,7);
      for(const s of sides)cord(g,thread,t=>snow((.53+.25*t)*cos(a)-t*.184*s*sin(a),
        (.53+.25*t)*sin(a)+t*.184*s*cos(a)),.00275,5);
    }
  }
  const band=(u,t,h=0)=>basis(tau*(u-.5),.514+.477*t,.019+.013*sin(t*PI)+h);
  facing(g,mat('#9ebfe6','brocade','雪花腰身'),band,.026,.16,{cols:109,rows:7});
  for(const v of [.05,.96])cord(g,thread,t=>band(t,v,.003),.006,122,true);
  for(let i=0;i<14;i++){
    for(let k=0;k<6;k++){
      const a=k*PI/3;
      const pos=(t,h)=>band(.5-.5+(i+.009*t*cos(a))/14+.017*t*cos(a),.53+.31*t*sin(a),h);
      cord(g,thread,t=>pos(t,.004),.004,6);
    }
  }
}
function jade(B){
  const {g,cut:{basis},mat}=B;
  const green=mat('#8ea996','flannel','青绿间色裥');
  for(let i=0;i<7;i++){
    const turn=(u,v,h=0)=>{
      const a=tau*(i*2+1+(.85+.09*v)*(u-.5))/14;
      return basis(a>PI?a-tau:a,.036+.282*v,.014+.005*sin(PI*u)+h);
    };
    sew(panel(g,green,12,6,(u,t)=>turn(u,t)),.017,{radial:true,steps:3});
    stitch(g,floss('#f3dbbd'),u=>turn(u,.108,.004),12,.00231);
  }
}
function mantle(B){
  const {g,mat,cut:{pos},row}=B;
  const edge=floss('#e8bf80'),front=mat(row.dye,'velvet','绒面披领');
  const form=(u,t,h=0)=>pos(u,.765+.229*t,.022+.012*sin(t*PI)+.011*(1-t)+h);
  facing(g,front,form,.030,.129,{cols:108,rows:7,loop:false});
  for(const t of [.143,.727])cord(g,edge,u=>form(u,t,.004),.0041,127);
  for(const end of [0,1]){
    const band=(t,k)=>pos(end?1-k:k,t,.0043);
    cord(g,edge,t=>band(t,.021),.0037,32);
    stitch(g,edge,t=>band(t,.009),23,.0035);
  }
  const knot=mat('#a01911','velvet','系带结');
  const bridge=B.at(400,33,.08);
  for(const side of [0,1])cord(g,knot,[pos(side,.816,.015),pos(side,.816,.049),bridge],.014,13);
  cord(g,knot,[bridge,B.at(400,62,.097),B.at(400,83,.092)],.007,10);
  clothBow(B,400,33,153,'#b51b15',.073,'velvet',.377);
  B.bead('#d79b3e',400,83,.096,.035,.59);
}
export function fullCut(B){
  const n=B.row.n;
  if(tropical(n))aloha(B);
  if(n===63)ice(B);if(n===64||n===66)sportTop(B);if(n===80)mountain(B);
  if(n===67)mantle(B);
  if(n===69)jade(B);
}

function sportTop(B){
  const {g,row:{n},cut:{basis},patch,tack,line,bead,rope}=B;
  const sky='#1c89c5',ocean='#144596',sun='#f9b617';
  if(n===64){
    for(const s of sides){
      for(const t of [0,1]){
        const y=196+t*22;
        line(ocean,u=>[400+s*(66+119*u),y+11*Math.cos(PI*(u*2+.307)),.007],.011,22);
      }
      for(const k of [-1,0,1])line(sun,t=>[400+s*(96+23*t),123+k*(16+7*t),.0038],.0065,7);
    }
    line(sun,t=>[332+136*t,164-11*sin(t*PI),.005],.0082,23);
    rope(ocean,.009,[[316,127],[348,105],[386,110],[401,119],[411,102],[397,96],[379,115],[420,129],[456,122],[479,131]],.006);
    bead(sun,447,89,.016,.022);
    return;
  }
  rope('#1771b1',.009,[[306,0],[398,28],[508,0]]);
  const trunk='#80451e',leaf='#28732c';
  const x=279,y=114;
  rope(trunk,.012,[[256,186],[262,152],[x,y]]);
  for(let j=0;j<9;j++){
    const a=tau*j/9;
    const blade=(u,t)=>[x+t*48*cos(a)+(u-.5)*13*sin(a)*(.113+.887*sin(t*PI)),
      y+t*38*sin(a)-11*sin(t*PI)-(u-.5)*12*cos(a)*(.113+.887*sin(PI*t)),.024+.004*sin(PI*t)];
    patch(j%2?leaf:'#509641',blade,.009,4,10,'satin','棕榈叶');
  }
  const wing='#0794d3';
  for(let i=0;i<4;i++)rope(wing,.0068,[[291,173+i*4],[326,161+i*5],[361,134+i*5],[382,137+i*6],[390,149+i*3],[372,146+i*4],[369,157+i*4],[393,167+i*4],[426,169+i*5]],.022);
  const orange='#de531b',wall='#ff9732';
  const tower=(u,v)=>[435+75*u,103+80*v,.024+.005*sin(PI*u)];
  patch(wall,tower,.016,11,10);
  patch(orange,(u,t)=>[472+(u-.5)*(2+t*65),72+39*t,.029],.011,8,7);
  for(const y of [106,142,181])line(orange,t=>[427+93*t,y,.035],.0067,9);
  for(const x of [441,503])line(orange,t=>[x,84+t*98,.035],.0066,9);
  bead('#fff1cf',472,124,.035,.027);
  line('#ab2914',t=>[473,118+t*8,.059],.0031,5);
  line(orange,t=>[464+16*t,180-23*sin(t*PI),.035],.009,13);
  for(const x of [380,368,396])bead('#40aee7',x,x===380?92:103,.015,.017);
}
function mountain(B){
  const {g,at,mat,ribbon,line,rope,tack,patch,bead}=B;
  const yellow='#ffbf0b',edge='#a47b13',wool='#fff3ce';
  for(const path of [[[242,204],[282,158],[316,182]],[[274,206],[353,143],[419,197]],[[320,194],[354,165],[386,192]]])rope(wool,.006,path,.022);
  for(const [x,y] of [[310,82],[513,53]]){
    for(const [dx,dy,k] of [[-13,2,1],[15,1,1],[1,-4,1.4],[0,3,1.3]])bead(wool,x+dx,y+dy,.018,.014*k);
  }
  for(const s of sides){
    const canvas=ribbon('#78a8cc',[[400+s*145,0],[400+s*162,86],[400+s*181,153]],42,.031,'#5681a2','twill');
    for(const u of [.21,.79])tack('#ffe3a7',t=>canvas(u,t,.004),23);
    const b=400+s*158;
    rope(yellow,.0085,[[b-23,63],[b+21,59],[b+23,91],[b-21,96]],.054,true,25);
  }
  ribbon(yellow,[[268,0],[329,64],[416,133],[437,156]],19,.034,'#eaa916','twill');
  const yellowMat=mat(yellow,'flannel','望远镜套');
  for(const x of [461,532]){
    const frame=new T.Group();
    frame.position.set(...at(x,161,.081));
    frame.rotation.z=.275;frame.rotation.x=-.994;
    g.add(frame);
    const tube=(r,y,h,m)=>{
      const mesh=new T.Mesh(new T.CylinderGeometry(r,r*.995,h,26,3),m);
      mesh.position.y=y;frame.add(mesh);return mesh;
    };
    tube(.077,0,.149,yellowMat);
    tube(.066,.086,.027,mat('#e0aa0b','flannel','镜筒接口'));
    tube(.081,-.079,.028,yellowMat);
    tube(.058,-.094,.009,mat('#3b2d23','velvet','镜圈'));
    tube(.039,-.1,.008,mat('#4a4549','satin','镜片绣'));
  }
  bead(yellow,495,159,.086,.051);
  ribbon(yellow,[[400,0],[400,63]],15,.045,'#eea902');
}

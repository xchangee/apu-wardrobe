// Raised embroidery in the same 800 × 256 chart as the six source garments.
// The stitching follows the creases and the dye beneath it. Short laid
// stitches form the satin fills, with a second, finer pass along the edges.
import {needle} from './city-needle.js';
import {sides,tau} from './city-seams.js';
const {cos,sin,PI,sqrt}=Math;

function shanghai({mat,rope,line,tack,ribbon,bead}){
  const cream=mat('#ffeacc','floss','外滩米白绣'),gold=mat('#e5b278','floss','外滩暗金绣');
  const eave=mat('#51201e','floss','飞檐绣');
  const trim=mat('#15213b','satin','旗袍斜襟'),knot=mat('#fff0d7','floss','如意斜盘扣');
  // Work around the two pearl centres already sewn to the placket.
  const collar=ribbon(trim,[[220,-24,-.01],[254,4],[315,24],[392,33],[501,11],[551,-5],[579,-26,-.009]],26,.009);
  tack('#46506b',t=>collar(.85,.081+.84*t,.003),43,.00193);
  ribbon(trim,[[205,170,-.012],[219,146],[271,96],[367,43],[489,9]],17,.006);
  bead(knot,218,147,.012,.016);
  for(const [x,y] of [[287,86],[335,65]]){
    for(const s of sides){
      const loop=[[1,-3],[11,-3],[18,-6],[24,-3],[24,2],[21,5],[16,5],[10,3],[2,3]];
      rope(knot,.0061,loop.map(([a,b])=>[x+s*(.79*a-.61*b),y+s*(.61*a+.79*b),.021-.011*a/24]));
    }
  }
  // The ground line also holds the bottoms of the columns.
  rope(cream,.0069,[[218,212],[280,214],[365,213],[446,211],[518,209],[586,205]],.005);
  for(const x of [259,272,291,305])rope(cream,.0042,[[x,196],[x-.8,213]],.006);
  rope(cream,.0045,[[258,195],[281,197],[307,195]],.006);
  for(const s of sides){
    rope(eave,.0052,[[284,177],[284+s*13,175],[284+s*17,181],[284+s*28,185],[284+s*36,182]],.006);
    rope(eave,.0048,[[284,192],[284+s*23,191],[284+s*33,187],[284+s*36,182]],.006);
    rope(gold,.0024,[[284,190],[284+s*19,189],[284+s*30,186]],.009);
  }
  // Three descending supports, stitched tower, and padded observation decks.
  for(const s of [-1,0,1])rope(cream,.0048,[[382+s*3,194],[382+s*15,212]],.007);
  for(const s of sides)rope(cream,.0049,[[381+4*s,186],[381+4*s,158]],.006);
  rope(cream,.0039,[[381,153],[379.5,124]],.006);
  for(const [cx,cy,r] of [[382,191,10],[381,153,9],[379.5,126,3.4]]){
    const half=r>4?4:1;
    for(let j=-half;j<=half;j++){
      const v=j/(half+.6),w=sqrt(1-v*v);
      line(cream,t=>[cx+r*(2*t-1)*w,cy+r*.85*v,.007+.008*w*sin(PI*t)],.00295,5);
    }
    if(r>4)line(gold,t=>[cx+r*(2*t-1),cy+.6,.009+.009*sin(PI*t)],.0025,7);
  }
  for(let j=0;j<8;j++){
    const x=427+5.85*j;
    rope(cream,.0031,[[x,193],[x,209]],.007);
  }
  rope(cream,.0044,[[423,192],[447,192],[471,191]],.006);
  for(const s of sides)rope(cream,.0042,[[447,182],[447+s*24,192]],.007);
  for(const [x,y] of [[483,177],[492,177],[505,179],[514,177],[526,164],[539,163]])
    rope(cream,.0045,[[x,y],[x+.6,209]],.006);
  rope(cream,.0047,[[527,163],[533,162],[539,163]],.007);
  rope(cream,.0047,[[529,162],[530,153],[537,153],[538,163]],.007);
  rope(cream,.0039,[[534,153],[535,141]],.007);
  for(let j=0;j<6;j++)rope(cream,.0031,[[544+j*5.6,185],[544+j*5.6,205]],.006);
  rope(cream,.0043,[[541,185],[555,184],[574,182]],.007);
}

function harbin({mat,line,rope}){
  const gold=mat('#f1b84e','floss','穹顶金线'),light=mat('#ffdc88','floss','穹顶捻金线');
  // The coat opens down the middle. Neither dome nor its chain border
  // bridges the opening; each follows its own side of the velvet.
  for(const s of sides){
    const x=s<0?276:529;
    const path=(points,r=.0039,m=gold,h=.0065)=>rope(m,r,points.map(([u,v])=>[x+s*u,v]),h);
    for(const k of sides){
      const row=points=>points.map(([u,v])=>[u*k,v]);
      path(row([[1,127],[6,133],[18,142],[21,152],[17,160]]),.0049);
      path(row([[0,133],[6,139],[13,148],[11,159]]),.0038,light);
      path(row([[0,145],[4,149],[4,158]]),.0037);
      path(row([[23,215],[23,183],[22,179],[16,177],[0,177]]),.004);
      path(row([[14,214],[14,190],[12,186],[0,185]]),.0037,light);
      path(row([[7,214],[7,200],[5,196],[0,194]]),.0045);
      const u=k<0?-45:36;
      path([[u-9,215],[u-9,179],[u+9,179],[u+9,215]],.0036);
      path([[u-9,178],[u,166],[u+9,178]],.0039);
      path([[u,191],[u,214]],.0035,light);
      path([[u,164],[u,160]],.0036,light);
    }
    path([[-18,161],[0,159],[18,161]],.004,light);
    path([[0,128],[s*1.5,115]],.0045);
    path([[-3,119],[4,119]],.0035,light);
    for(const u of [-16,0,16])path([[u-4.8,176],[u-4.6,169],[u,166],[u+4.6,169],[u+4.8,176]],.00365);
    for(const sign of sides){
      line(sign<0?gold:light,t=>[x+s*(-89+145*t),216+5*t*t+sign*1.52*cos(12*tau*t),.006+sign*.0021*sin(12*tau*t)],.00342,86);
    }
    for(const sign of sides){
      line(sign<0?gold:light,t=>[x+s*(-89+sign*1.49*sin(10*tau*t)),65+151*t,.007+sign*.002*cos(10*tau*t)],.0034,78);
    }
    for(const [cx,r] of [[s<0?349:459,12],[s<0?218:583,10]]){
      for(let j=0;j<3;j++){
        const a=j*PI/3;
        line(gold,t=>[cx+r*sin(a)*(2*t-1),195+r*cos(a)*(2*t-1),.006+.001*j],.0033,6);
      }
    }
  }
}

function mianyang({mat,line,rope,patch,tack,ribbon}){
  const ink=mat('#342033','floss','火箭锁边'),red=mat('#e83021','satin','火箭贴布');
  const blue=mat('#1e408a','floss','尾翼滚绳'),gold=mat('#ffac15','floss','尾焰金线');
  const ivory=mat('#fbf4e9','satin','火箭贴布'),port=mat('#00a5bc','floss','舷窗绣');
  const strap=ribbon('#b6b1ac',[[252,7],[324,19],[397,23],[483,18],[546,7]],13,.007,'#efe9df');
  tack('#f6f2ed',t=>strap(.36,t,.002),40,.00185);
  for(const [x,y] of [[341,123],[344,112],[352,124]]){
    rope(gold,.0053,[[x,y],[x+7,y-2],[365,108]],.009);
  }
  // The two fins slip underneath the curved fuselage patch.
  for(const [tip,outer,base,inner,flip] of [
    [[336,95],[347,76],[377,78],[357,91],false],
    [[390,127],[414,121],[418,95],[391,104],true]
  ]){
    const edge=(t,ctrl)=>tip.map((p,i)=>p*(1-t)**2+2*ctrl[i]*t*(1-t)+base[i]*t*t);
    const shape=(t,v)=>{
      const a=edge(t,outer),b=edge(t,inner);
      return [a[0]+v*(b[0]-a[0]),a[1]+v*(b[1]-a[1]),.009+.003*sin(PI*v)];
    };
    patch(red,(u,v)=>shape(.01+.98*u,flip?1-v:v),.012,10,5);
    line(blue,t=>shape(t,0),.0069,13);
    line(ink,t=>shape(t,1),.0038,13);
  }
  const body=(u,t,h=0)=>{
    const w=1+.05*sin(PI*t)-.32*(1-t)**3;
    return [375+55*t+(u-.5)*29*w+5*sin(PI*t),103-42*t+(u-.5)*17*w-3*sin(PI*t),
      .016+.009*sin(PI*u)+h];
  };
  patch(ivory,(u,t)=>body(u,1-t),.016,10,18);
  for(const u of [0,1])line(ink,t=>body(u,t,.002),.0048,17);
  for(const t of [0,1])line(ink,u=>body(u,t,.002),.0046,13);
  const tip=(u,t)=>{
    const [x,y,z]=body(u,1);
    return [x+(447-x)*t,y+(44-y)*t,z-.005*t];
  };
  patch(red,(u,t)=>tip(u,.976*(1-t)),.015,9,9);
  for(const u of [0,1])line(ink,t=>tip(u,t),.0046,11);
  rope(ink,.009,[[362,112],[381,98],[394,87]],.025);
  rope(red,.0059,[[362,112],[381,98],[394,87]],.032);
  for(const [y,r,c] of [[73,12,ink],[73,9,port]])
    line(c,t=>[412.5+r*cos(tau*t),y+.73*r*sin(tau*t),.026],.0046,26,true);
  line(ivory,t=>[408+6*t,71-1.6*sin(PI*t),.029],.0026,6);
  line(ivory,t=>[332+118*t,98-59*t-11*sin(PI*t),.006],.0048,25);
  tack(ivory,t=>[335+119*t,100-59*t-11*sin(PI*t),.006],21,.0022);
}

function dali({row,mat,rope,line}){
  const frost=mat('#fff6ef','floss','苍山雪线'),shade=mat('#bdcde4','floss','雪峰背光绣');
  const cloud=mat(row.n===24?'#c48b41':'#a88e6c','floss','金线祥云');
  const first=row.n===24;
  const [x,y]=first?[365,127]:[330,127];
  // The sides of the snowcap change stitch direction at the watershed.
  // Offset the lower peaks independently to retain each coat's perspective.
  for(const s of sides){
    const end=x+s*(first?45:42);
    line(s<0?frost:shade,t=>[x+(end-x)*t,y+36*t,.006+.0015*sin(PI*t)],.0052,14);
    for(let j=0;j<19;j++){
      const u=(j+.25)/19,w=1-u;
      const len=(26*w+3.4)*(1+.18*sin(j*.76));
      const x0=x+s*32*u,y0=y+26*u;
      line(s<0?frost:shade,t=>[x0+s*t*(len*.29+6*u),y0+t*len,.005+.004*sin(t*PI)],.00292,6);
    }
  }
  const peaks=first?[
    [[286,165],[302,150],[322,163]],[[410,165],[427,155],[454,176]],
    [[280,201],[300,186],[329,205]],[[314,195],[325,186],[353,208]],
    [[362,182],[382,194],[413,208]]
  ]:[
    [[264,164],[273,153],[286,162]],[[376,177],[397,165],[424,182]],
    [[254,205],[273,190],[292,203]],[[282,199],[294,187],[314,206]],
    [[332,185],[351,202],[377,218]]
  ];
  for(const path of peaks){
    rope(frost,.0057,path,.0068);
    rope(shade,.0038,path.map(([u,v])=>[u,v+4.3]),.006);
  }
  for(const [u,v,r] of (first?[[305,133,11],[316,122,10],[330,114,9],[392,118,10],[405,110,9],[415,126,11],[428,118,10]]:[[296,119,9],[357,121,10],[375,110,9],[388,122,10]]))
    line(cloud,t=>[u+r*cos(.81*tau*t+.65),v+r*.69*sin(.81*tau*t+.65),.0046],.00245,14);
  if(first){
    // The waist cords continue past the central embroidered panel, over
    // the turned edges. Return their ends underneath the folded sides.
    const clasp=mat('#ecd3b6','floss','如意扣绣');
    for(const s of sides){
      rope(clasp,.0064,[[489+s*7,80],[489+s*20,77],[489+s*36,79],[489+s*40,86],[489+s*33,91],[489+s*18,88],[489+s*7,91]],.019);
      rope(clasp,.0039,[[489+s*19,89],[489+s*25,82],[489+s*32,84],[489+s*31,88]],.021);
    }
    const tea=mat('#874530','floss','盘腰绳');
    for(const y of [66,94]){
      for(const [x,s] of [[256,-1],[532,1]]){
        line(tea,t=>[x+s*47*t,y-1+1.6*s-2*t,.006-.013*t**4],.0092,17);
      }
    }
    rope(cloud,.00245,[[292,144],[313,138],[334,135],[341,125],[337,119]],.0048);
    rope(cloud,.00245,[[378,138],[392,133],[402,122],[416,117],[426,122]],.0048);
  }
  for(const [u,v,r] of (first?[[426,110,11],[447,118,13],[454,130,13]]:[[429,128,11]])){
    line(frost,t=>[u+r*(2*t-1),v-2.9*sin(tau*t)**2,.0067],.00394,15);
  }
}

function france({mat,rope,line,tack}){
  const plum=mat('#9a476b','floss','铁塔绣'),pink=mat('#e795ac','floss','塔身交叉绣');
  const lavender=mat('#b96c90','floss','薰衣草绣'),stem=mat('#8e8048','floss','薰衣草叶绣');
  // Upper needle, open arch and the crossed steelwork on the pocket.
  rope(plum,.0039,[[489,103],[489,115]],.039);
  line(plum,t=>[489-14*cos(PI*t),206-13*sin(PI*t),.043],.0055,20);
  for(const s of sides){
    rope(plum,.0056,[[489+13*s,206],[489+29*s,206]],.043);
    rope(plum,.0041,[[489+13*s,206],[489+10*s,190]],.04);
    for(const [y,w,v,h] of [[121,2,144,6],[150,7,164,10],[172,11,186,16]])
      line(pink,t=>[489+s*(w-(w+h)*t),y+(v-y)*t,.04+.002*s],.00278,8);
    line(pink,t=>[489+s*(4+7*t),127+41*t,.047],.00265,10);
  }
  for(const [y,w] of [[146,12],[167,18],[188,24]]){
    line(pink,t=>[489+w*(2*t-1),y,.052],.0027,10);
  }
  for(let j=0;j<6;j++){
    const y=130+j*10,x=528+j*.8,s=j%2?1:-1;
    rope(stem,.00285,[[x,y+12],[x+s*7,y+8],[x+s*12,y+3]],.039);
    line(lavender,t=>[x+s*(6+6*t),y+6-11*t,.043+.005*sin(PI*t)],.0045,7);
  }
  for(const s of sides)rope(stem,.0035,[[543,194],[543+s*9,190],[543+s*12,181]],.04);
  for(const s of sides)tack('#c98359',t=>[505+s*(56+3*sin(PI*t)),108+t*101,.03],10,.002);
}

const embroidery={24:dali,45:harbin,140:mianyang,178:shanghai,318:dali,323:france};
export function refineCity(g,row,cut){
  const make=embroidery[row.n];
  if(make)make(needle(g,row,cut));
}

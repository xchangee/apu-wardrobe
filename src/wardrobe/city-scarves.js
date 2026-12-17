// Separate patterns for the five wraps worn over the unshorn body.
// Pixel coordinates refer to the 800 × 256 embroidery charts, not the scene.
import {stitch,cord,floss,push,blend} from './city-seams.js';
import {winterStitch,scarfEnds} from './edition-small.js';
import {textile} from './city-drape.js';
import {cloth,ball,tube,shade} from './tailor.js';
import {panel,sew} from './sewing.js';

const {PI,sin,cos,abs}=Math, tau=2*PI;
const signed=x=>Math.sign(x)*Math.pow(abs(x),.89);
function band(g,row){
  const {n,dye,finish}=row;
  const snow=n===60, leaf=n===218, wide=n===207, two=n===68||wide||leaf;
  const cols=snow?160:112,rows=14;
  const height=leaf?.122:wide?.184:snow?.156:.149;
  const shape=(u,v)=>{
    const a=tau*(u-.5), x=signed(sin(a)),z=signed(cos(a));
    const folds=two?.011*cos(tau*(2*v-.5)):.003*cos(6*PI*v);
    const round=.025*sin(PI*v)+folds-.022*v**4;
    const drape=.047*x*x+.015*sin(2*a+.6)+.016*x;
    return [(.614+round)*x,.935-height*(1-v)+drape,(.481+round)*z];
  };
  const color=snow?'#b41b14':leaf?'#a5cdbd':n===76?'#9fbeaa':n===68?'#f7e6cd':'#132e84';
  const wrap=textile(color,snow?'barber':finish.fabric,'围巾领圈');
  const parts=leaf?2:1;
  for(let i=0;i<parts;i++){
    const surface=(u,v)=>shape((i+u)/parts,v);
    const cloth=i===0&&leaf?textile('#28655e','flannel','深青围巾'):wrap;
    const mesh=panel(g,cloth,cols/parts,rows,surface,1,1,!leaf);
    shade(mesh,(x,y,z,i)=>{
      const v=Math.floor(i/(cols/parts+1))/rows;
      return 1.02-.19*v**5-(two?.108:0)*Math.exp(-(((v-.5)/.113)**2));
    });
    sew(mesh,(finish.depth+8)*.001,{radial:true,steps:5,lining:.66,roll:.72});
    if(!snow)stitch(g,floss(leaf&&!i?'#3e746a':blend(color,'#ffedcf',.21)),u=>push(surface(u,.082),.0025),112/parts,.0023);
  }
  winterStitch(g,n,shape);
  if(wide){
    const white=floss('#faecd9');
    for(let k=0;k<6;k++){
      const a=k*PI/3+.53;
      const pos=(r,d=0)=>push(shape(.473+.020*(r*cos(a)-d*sin(a)),.5+.422*(r*sin(a)+d*cos(a))),.007);
      cord(g,white,u=>pos(u),.005,12);
      for(const s of [-1,1])cord(g,white,u=>pos(.542+u*.253,s*.205*u),.0036,6);
    }
  }
  if(n===68){
    for(const [x,scale] of [[.549,.91],[.586,.73]]){
      const ink=floss('#1d1b1b');
      const pos=(dx,dy)=>push(shape(x+.016*dx*scale,.5+.34*dy*scale),.006);
      for(const path of [[[-.84,0],[-.6,.159],[-.06,.02],[.39,.02],[1,.43]],
          [[-.33,.028],[-.26,.317],[.17,.713],[.794,.906]],[[0,.006],[.437,-.21],[.98,-.26]],
          [[-.396,-.135],[-.091,-.564],[.48,-.953],[.731,-.934]]])
        cord(g,ink,path.map(p=>pos(...p)),.0068*scale,10);
      ball(g,ink,pos(-.41,.062),[.019*scale,.013*scale,.011]);
      ball(g,floss('#cf3131'),pos(-.724,0),[.007,.008,.006]);
    }
  }
}

function looseEnd(g,mat,shape,depth=.052,fringe=0,paired=false){
  const end=panel(g,mat,16,24,shape,.32,.62);
  shade(end,(x,y,z,i)=>{
    const u=(i%17)/16,v=Math.floor(i/17)/24;
    return 1-.1*cos(PI*u)**6-.21*v**6;
  });
  sew(end,depth,{steps:5,lining:.68,roll:.65});
  // Find the centre of the actual panel at the lower edge of the collar.
  // Each single drop is linear in height. The two knotted drops instead
  // share the midpoint between the roots of their mirrored patterns.
  const bottom=shape(.5,0)[1],top=shape(.5,1)[1];
  const anchor=shape(.5,paired?1:(.75-bottom)/(top-bottom));
  anchor[2]-=depth*.5;
  if(paired&&g.userData.scarf){
    const other=g.userData.scarf.anchor;
    for(let i=0;i<3;i++)anchor[i]=(other[i]+anchor[i])*.5;
  }
  g.userData.scarf={anchor,length:anchor[1]-bottom+fringe,paired};
}

function markEnd(g,start,side=-1){
  for(const part of g.children.slice(start))part.traverse(o=>{if(o.isMesh)o.userData.scarfEnd=side});
}

function fringes(g,cut,mat,count,length,splay){
  for(let i=0;i<count;i++){
    const u=(i+.5)/count, [x,y,z]=cut(u,0);
    const dx=splay+(u-.5)*.051,drop=length+.007*sin(3.72*i);
    // Each bundle turns towards the ground at its free end.
    tube(g,mat,[[x,y+.009,z-.024],[x+dx*.56,y-drop*.44,z-.021],
      [x+dx,y-drop,z-.017+.005*sin(i)]],.013);
  }
}

function winter(g,n,paint,layered){
  const snow=n===60;
  const start=g.children.length;
  const cut=(u,v)=>{
    const t=1-v,w=u-.5;
    const x=(snow?-.219:-.32)+w*(snow?.243:.222)-(snow?.058:.114)*t;
    const y=(snow?.581:.673)+(snow?.354:.16)*v-w*(snow?.048:.107);
    const z=.543-.38*x*x+.034*sin(PI*v)-.094*v**8+.013*sin(PI*u)-.023*t**3;
    return [x,y,z];
  };
  if(snow){
    looseEnd(g,textile('#d32c23','tip','红白针织巾尾'),cut,.063,.102);
    fringes(g,cut,cloth('#fff1da','strand'),9,.102,-.018);
    scarfEnds(g,n,cut);
    markEnd(g,start);
    // The snowman buttons attach to exposed fleece, never to a second outfit.
    if(!layered)for(const y of [.637,.46]){
      ball(g,cloth('#171316','felt'),[.006,y,.421],[.068,.06,.036]);
      ball(g,cloth('#282425','lace'),[.006,y,.442],[.052,.046,.022]);
      cord(g,floss('#403a35'),t=>[.006+.049*cos(t*tau),y+.043*sin(t*tau),.452],.0035,25,true);
      for(const s of [-1,1])cord(g,floss('#1a1410'),t=>[.006+(t-.5)*.033,y+s*(t-.5)*.031,.463+.004*sin(PI*t)],.0045,8);
    }
  }else{
    const yarn=textile('#122f86','knit','蓝针织巾尾');
    looseEnd(g,yarn,cut,.056,.098);
    fringes(g,cut,yarn,8,.098,-.065);
    markEnd(g,start);
  }
}

function shortEnd(g,n){
  const spring=n===68;
  const shape=(u,v)=>{
    const w=u-.5,t=1-v;
    const x=(spring?-.301:-.18)+w*(spring?.244:.197)-.058*t;
    const y=(spring?.622:.52)+(spring?.225:.352)*v-.045*w;
    return [x,y,.493-.41*x*x+.018*sin(PI*u)+.011*sin(PI*v)-.038*v**5];
  };
  // Only the left drop is fabric. The opposite green shape in 076's
  // chart was filled in by mirroring the region under a bouquet.
  const tone=spring?'#f6e5ca':'#9fbeaa';
  const mat=textile(tone,spring?'flannel':'knit','围巾短垂片');
  looseEnd(g,mat,shape,spring?.04:.051);
  const pt=(u,v,h=.006)=>{
    const p=shape(u,v);p[2]+=h;return p;
  };
  stitch(g,floss(spring?'#dbb996':'#b6d5c3'),u=>pt(.05+.90*u,.056,.003),9);
  if(!spring)return;
  scarfEnds(g,n,shape);
  const wood=floss('#76422c'),pink=floss('#eb8985'),green=floss('#487b48');
  cord(g,wood,[[.092,.193],[.40,.393],[.524,.625],[.895,.769]].map(p=>pt(...p)),.005,9);
  cord(g,wood,[[.188,.759],[.305,.634],[.397,.392]].map(p=>pt(...p)),.0033,7);
  for(const [u,v,a] of [[.703,.38,-.64],[.687,.87,.52],[.256,.574,1.2]]){
    ball(g,green,pt(u,v,.009),[.028,.009,.006],[0,-.49,a]);
  }
  for(const [u,v] of [[.424,.319],[.328,.699],[.724,.647]]){
    for(let j=0;j<5;j++){
      const a=tau*j/5;
      ball(g,pink,pt(u+.067*cos(a),v+.068*sin(a),.012),[.0127,.0091,.006],[0,-.39,a]);
    }
    ball(g,floss('#f8bf4d'),pt(u,v,.018),[.007,.007,.005]);
  }
}

function knot(g){
  const deep=cloth('#28655e','felt'),mint=cloth('#a6c8b6','felt');
  const pearl=cloth('#ffe7b9','lace');
  for(const sign of [-1,1]){
    const start=g.children.length;
    const drop=(u,v)=>{
      const t=1-v,width=(u-.5)*(.107+.094*sin(PI*t)-.082*t**7);
      const x=.036+sign*(.042+.422*t)+width*.66;
      const y=.836-.316*t+width*sign+.028*sin(t*tau);
      const z=.517-.37*x*x+.014*cos(2*PI*u)+.015*sin(PI*u)-.016*t*t;
      return [x,y,z];
    };
    looseEnd(g,sign<0?deep:mint,drop,.058,0,true);
    for(const side of [-1,1]){
      const stem=Array.from({length:8},(_,j)=>{
        const [x,y,z]=drop(.5+side*.128+.033*sin(j*.95),.175+j*.046);
        return [x,y,z+.003];
      });
      tube(g,pearl,stem,.004);
    }
    if(sign<0){
      const [x,y,z]=drop(.5,.178),rose=cloth('#f69899','petal');
      for(let k=0;k<5;k++){
        const a=tau*k/5;
        ball(g,rose,[x+.024*cos(a),y+.024*sin(a),z+.012],[.02,.015,.012],[0,0,a]);
      }
      ball(g,cloth('#efb448','seed'),[x,y,z+.021],[.014,.014,.012]);
    }
    scarfEnds(g,218,drop,sign);
    markEnd(g,start,sign);
  }
  for(const sign of [-1,1]){
    const tie=ball(g,mint,[.03+sign*.044,.849,.525],[.068,.11,.073],[0,0,-.49]);
    shade(tie,(x,y)=>1-.16*x*x-.13*y*y);
  }
}

export function addScarf(g,row,paint,layered){
  const {n}=row;
  g.userData.needlework=({60:'雪人扣眼交叉针与巾尾红白链节',68:'双燕羽翼与桃花蕊丝',76:'油菜花四瓣缎绣与交叉青梗',207:'雪晶分叉针与六角冰芯',218:'双色羽梗与长短羽枝绣'})[n];
  band(g,row);
  if(n===218)knot(g);
  else if(n===60||n===207)winter(g,n,paint,layered);
  else{
    const start=g.children.length;
    shortEnd(g,n);
    markEnd(g,start);
  }
}

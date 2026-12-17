// Cut on the same armhole as the other short jackets. The white front,
// sewn snowflakes and back appliqué follow the curved body and its hem.
import * as T from "three";
import {ball,put,shade} from "./tailor.js";
import {panel,sew} from "./sewing.js";
import {cord,floss,stitch} from "./city-seams.js";
import {textile} from "./city-drape.js";
import {ribbon} from "./hat-shapes.js";

const {sin,cos,PI}=Math,tau=2*PI;

function snowflake(g,at,ivory,gold){
  for(let i=0;i<6;i++){
    const a=i*tau/6;
    const point=(x,y)=>at(x*cos(a)+y*sin(a),y*cos(a)-x*sin(a));
    cord(g,ivory,t=>point(0,.104*t),.0086,10,false,8);
    for(const s of [-1,1]){
      cord(g,ivory,t=>point(s*.029*t,.047+.033*t),.0067,6,false,8);
    }
    ball(g,ivory,point(0,.105),[.011,.011,.009]);
  }
  ball(g,gold,at(0,0),[.022,.022,.016]);
}

function pine(g,front,ivory,gold){
  const pine=textile("#145440","velvet","松树布贴");
  const fresh=textile("#24715a","velvet","松树布贴");
  const thread=floss("#ffce71");
  // Overlap the boughs from the bottom up and catch the tips with snow.
  for(const [n,w] of [.19,.144,.1].entries()){
    const branch=(u,v,d=0)=>{
      const x=1-2*u;
      return front(w*x*(1-.965*v),.457+n*.091+.146*v+.016*x*x*(1-v)+
        .012*cos(PI*3*x)*(1-v),.021+.012*n+.01*sin(u*PI)+d,-1);
    };
    sew(panel(g,n===1?fresh:pine,36,12,(u,v)=>branch(u,v)),.021);
    cord(g,ivory,t=>branch(t,.045,.004),.009,44);
    for(const s of [-1,1])stitch(g,thread,t=>branch(s>0?.075:.925,.15+.60*t,.004),6,.0021);
    for(let i=0;i<3-n;i++){
      ball(g,gold,branch(.5+(i-1+n/2)*.289,.315,.006),[.012,.012,.012]);
    }
  }
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=tau*i/10,r=i%2?.027:.051;
    const x=r*sin(a),y=r*cos(a);
    if(i)shape.lineTo(x,y);else shape.moveTo(x,y);
  }
  shape.closePath();
  put(g,new T.ExtrudeGeometry(shape,{depth:.012,bevelSize:.006,bevelThickness:.006,
    bevelSegments:3}),gold,front(0,.786,.045,-1),[0,PI,0]);
  for(const side of [-1,1])for(const [x,y,r] of [[.247,.638,.014],[.166,.739,.01],[.31,.51,.011]]){
    ball(g,ivory,front(x*side,y,.009,-1),[r,r,r]);
  }
}

export function christmasCoat(g,tuck,{front,torso,sleeves,band,seam}){
  const red=textile("#b51f36","velvet","圣诞红袄");
  const fleece=textile("#fff3de","boucle","羊羔绒滚边");
  const green=textile("#145440","velvet","冬青领结");
  const ivory=floss("#fff1d8"),thread=floss("#ffc772");
  const brass=new T.MeshStandardMaterial({color:"#ffbf46",metalness:.59,roughness:.285,vertexColors:true});
  brass.name="黄铜铃扣";
  const dark=floss("#89411b");
  torso(g,red,.043,"coat");
  sleeves(g,"coat",red,fleece,thread);
  band(g,fleece,.282,.105,.566,.443,0,0,.044,4);
  seam(g,thread,.558,.432,.395,.006);
  const facing=(u,v)=>front(.126*(u-.5),.321+.535*v,.034+.016*sin(PI*u));
  sew(panel(g,fleece,14,24,facing),.044);
  for(const s of [-1,1]){
    snowflake(g,(x,y)=>front(.27*s+x,.559+y,.015),ivory,brass);
    for(const [x,y] of [[.133,.469],[.391,.632],[.173,.663],[.405,.488]]){
      ball(g,ivory,front(s*x,y,.011),[.009,.009,.009]);
    }
    if(tuck)continue;
    const lapel=(u,v)=>{
      const d=s>0?u:1-u;
      const low=.769+.075*d-.066*sin(PI*d);
      return front(s*(.011+.342*d-.035*v*d),low+v*(.975-low),
        .062+.031*sin(PI*v)*sin(PI*d)-.043*v**4);
    };
    const collar=panel(g,fleece,30,12,lapel);
    shade(collar,(x,y)=>1-.34*T.MathUtils.smoothstep(y,.806,.925));
    sew(collar,.046);
  }
  for(const y of (tuck?[.47,.607]:[.463,.583])){
    const [,,z]=front(0,y,.062);
    ball(g,brass,[0,y,z],[.037,.037,.023]);
    put(g,new T.TorusGeometry(.029,.003,8,32),brass,[0,y,z+.014]);
    for(const s of [-1,1])ball(g,dark,[.008*s,y,z+.022],[.004,.005,.002]);
  }
  if(!tuck){
    ribbon(g,green,front(0,.744,.111),.493,[-.055,0,0],false);
    const [,,z]=front(0,.708,.174);
    ball(g,brass,[0,.708,z],[.052,.052,.052]);
    put(g,new T.TorusGeometry(.052,.0045,8,40),brass,[0,.71,z],[PI/2,0,0]);
    for(const s of [-1,1]){
      ball(g,dark,[.016*s,.69,z+.047],[.006,.006,.004]);
      cord(g,dark,t=>[s*.016*(1-t),.69-.019*t,z+.047-.01*t*t],.0025,8);
    }
  }
  pine(g,front,ivory,brass);
}

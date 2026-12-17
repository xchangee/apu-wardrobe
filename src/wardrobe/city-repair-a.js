import {cloth,ball,tube,shade} from './tailor.js';
import {panel,sew} from './sewing.js';

const mix=(a,b,t)=>a+(b-a)*t;
const {abs,sin,cos,PI}=Math;
const sides=[-1,1];
const ivory='#f7dfb9',gold='#e9ac44';

// Use the same 800 x 256 embroidery coordinates as the front cloth. Neck,
// placket and waist pieces meet the surviving embroidery at the mask edge.
export function finishFrontA(g,row,basis,bottom,top){
  const {n,dye,trim}=row;
  if(![5,18,29,30,52,64,69,71,74,102,106,113,115].includes(n))return;
  const scale=Math.min(1.28,Math.max(1.015,1.07+(row.span-209)*.0017+(185-row.width)*.0012));
  const pt=(x,y,h=0)=>{
    const a=Math.sign(x-400)*Math.asin(Math.pow(Math.min(.97,abs(x-400)/(208*scale)),1/.85));
    const p=basis(a,(1-y/256)/1.126,0);
    p[2]+=h;
    return p;
  };
  function cord(color,r,path,h=.01,loop=false){
    const thread=tube(g,cloth(color,'lace'),path.map(([x,y,d=h])=>pt(x,y,d)),r,loop);
    const {uv}=thread.geometry.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.71,uv.getY(i)*r*8);
  }
  function pad(color,cut,h=.017,cols=20,rows=10){
    const mesh=panel(g,cloth(color,'felt'),cols,rows,(u,v)=>{
      const [x,y]=cut(u,1-v);
      return pt(x,y,h+.004*sin(PI*u)*sin(PI*v));
    },cols*.034,rows*.039);
    shade(mesh,(x,y,z,k)=>.78+.17*sin(PI*(k%(cols+1))/cols));
    sew(mesh,.017,{steps:3});
  }
  // Tapered cross collar or a straight front facing, with a turned lip.
  function facing(color,lip,x0,y0,x1,y1,width,h=.019){
    const cut=(u,t)=>[mix(x0,x1,t)+(u-.5)*width,mix(y0,y1,t)];
    pad(color,cut,h,6,14);
    const edge=x1<x0?1:0;
    cord(lip,.006,Array.from({length:10},(_,i)=>cut(edge,i/9)),h+.002);
  }
  function sash(color,lip,y,width,h=.018,x0=214,x1=586){
    const cut=(u,v)=>[mix(x0,x1,u),y+width*(v-.5)-16*(u*2-1)**2];
    pad(color,cut,h,30,5);
    for(const v of [.1,.9])cord(lip,.0045,Array.from({length:17},(_,i)=>cut(i/16,v)),h+.003);
  }
  function clasp(x,y,c,h=.026,w=45){
    for(const s of sides){
      const arc=[[.07,-.05],[.59,-.17],[.88,-.18],[1,0],[.88,.18],[.59,.17],[.07,.05]];
      cord(c,.009,arc.map(([u,v])=>[x+s*u*w,y+v*w]),h);
    }
    ball(g,cloth(c,'felt'),pt(x,y,h+.006),[.027,.024,.018]);
  }
  switch(n){
    case 5:
      // Cream wrap bodice finishing just above the embroidered lotus pair.
      facing('#f6e6d0','#ddbea4',307,0,399,54,25);
      facing('#f8e9d5','#ddbea4',488,0,303,115,25,.025);
      sash('#f7e5cd','#dfbea0',129,24,.03);
      clasp(320,124,'#dd917a',.044,29);
      break;
    case 18:
      facing('#152541','#d9b270',401,22,401,100,9);
      for(const s of sides)cord('#edc686',.011,[[396,30],[396+s*24,14],[396+s*79,-5],[396+s*121,-19]],.022);
      clasp(396,64,'#e4bf82',.031,36);
      break;
    case 29:
      // Continue the crossing folds to the side seams under the folded arms.
      pad('#13579f',(u,v)=>[225+350*u,(219-21*(u*2-1)**2)*v],.015,32,16);
      facing('#15529a','#e9c694',326,0,405,57,39,.024);
      facing('#1863b1',ivory,479,0,234,201,43,.033);
      for(const [k,y] of [[0,198],[1,155]]){
        cord('#134885',.012,[[259+39*k,y],[367,179-38*k],[449,127-34*k],[497,61-24*k],[516,4]],.022);
      }
      break;
    case 30:
      pad('#dc7720',(u,v)=>[303+193*u,121*v],.014);
      for(const s of sides){
        const x=396+s*46;
        facing('#188586',gold,x,0,x,135,26,.023);
        cord(ivory,.007,[[x,4],[x+5*s,30],[x-6*s,58],[x+5*s,89],[x,132]],.032);
      }
      for(let k=0;k<7;k++)cord([ivory,'#f6a22e','#24877e'][k%3],.016,
        [[379,22+k*16],[396,15+k*16],[413,8+k*16]],.024);
      for(const x of [371,421])cord(ivory,.011,[[x,1],[x,59],[x,124]],.024);
      break;
    case 52:
      pad('#a5c7e4',(u,v)=>[215+370*u,54+v*(105+5*sin(PI*u))],.015);
      facing('#f7e5cd','#f6dfc4',402,54,405,240,30,.024);
      for(const y of [104,147])clasp(403,y,'#fff0d9',.041,38);
      for(const x of [291,513]){
        for(let j=0;j<6;j++){
          const a=j*PI/3,p=(r,v=0)=>[x+r*cos(a)-v*sin(a),113+r*sin(a)+v*cos(a)];
          cord('#fff3e0',.004,[p(0),p(17),p(31)],.024);
          cord('#fff3e0',.0035,[p(23,-7),p(17),p(23,7)],.025);
        }
      }
      break;
    case 64:
      // Replace the cropped wordmark with a plain mesh yoke. Keep the
      // original blue and yellow athletic trim and the waves at the hem.

      cord('#124399',.019,[[255,48],[308,65],[400,74],[493,65],[544,48]],.024);

      break;
    case 69:
      facing(trim,ivory,284,0,398,83,37);
      facing(trim,ivory,506,0,311,161,39,.029);

      break;
    case 71:
      pad('#f0d6b7',(u,v)=>[215+370*u,5+v*(244-13*(2*u-1)**2)],.015,30,15);
      for(const s of sides){
        facing('#f5dec0','#d8af78',400+s*17,0,400+s*63,251,30,.023);
        cord('#fff0d6',.005,[[400+s*32,7],[400+s*54,125],[400+s*77,243]],.026);
      }
      clasp(400,76,'#b79462',.035,42);
      break;
    case 74:
      for(const s of sides){
        const cut=(u,v)=>[400+s*(138-50*v)+80*(u-.5),v*126];
        pad('#143572',cut,.018,9,14);
        const side=s>0?.08:.92;
        for(const d of [0,s*.105])cord('#e4ae4a',.005,Array.from({length:8},(_,i)=>cut(side+d,i/7)),.022);
      }
      break;
    case 102:
      pad('#f2dbc1',(u,v)=>[396+(u-.5)*(67+78*v),150+103*v],.02,12,10);
      pad('#cb1249',(u,v)=>[389+54*u,127+29*v],.018,8,5);
      for(const s of sides)cord(gold,.012,[[396+s*21,154],[396+s*43,206],[396+s*70,253]],.026);
      cord('#96194d',.009,[[314,157],[365,154],[428,154],[502,156]],.03);
      break;
    case 106:
      pad('#efd3ac',(u,v)=>[400+(u-.5)*(64+63*v),79+175*v],.018,12,14);
      for(const s of sides){
        facing('#1f223e',gold,400+s*53,78,400+s*74,252,34,.025);
        cord('#bd2950',.006,[[400+s*52,89],[400+s*66,164],[400+s*73,249]],.034);
        // Reconnect the two embroidered tendrils across the former lute.
        const mirror=path=>path.map(([x,y])=>[400+s*x,y]);
        cord('#f4cb8f',.009,mirror([[86,214],[118,179],[138,139],[133,99],[109,87],[110,114]]),.008);
        cord('#f4cb8f',.008,mirror([[128,166],[153,167],[171,143],[149,137],[149,150]]),.008);
      }
      clasp(401,148,'#f5dfc1',.033,36);
      break;
    case 113:
      for(const s of sides){
        cord(ivory,.018,[[395+s*15,124],[395+s*15,60],[395+s*38,23],[395+s*149,-19]],.012);
        clasp(395,78+s*32,ivory,.031,43);
      }
      sash('#a61418','#d49c52',114,20,.022);
      break;
    case 115:
      for(const s of sides)cord(ivory,.012,[[398+s*10,82],[398+s*13,129],[398+s*24,196],[398+s*58,233],[398+s*92,247],[398+s*151,249]],.012);
      clasp(398,152,'#edb83c',.025,42);
      break;
  }
}

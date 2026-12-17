// Fitted cloth in the areas hidden by the food, instruments and signs.
// Work in the same front UV chart as the surviving embroidery. A section
// may taper towards either edge, following the neighbouring seams.
import {cloth,ball,tube,shade} from './tailor.js';
import {panel,sew} from './sewing.js';

const {PI,abs,sin,cos}=Math;
const sides=[-1,1];
const styles=new Set([143,148,196,197,271]);
const value=(f,t)=>typeof f==='function'?f(t):f;
const lerp=(a,b,t)=>a+(b-a)*t;

export function finishFrontB(g,row,basis,bottom,top){
  const {n,dye,trim}=row;
  if(!styles.has(n))return;
  const scale=Math.min(1.28,Math.max(1.015,1.07+(row.span-209)*.0017+(185-row.width)*.0012));
  const at=(x,y,h=0)=>{
    const a=Math.sign(x-400)*Math.asin(Math.min(.935,abs(x-400)/(208*scale))**(1/.85));
    return basis(a,(1-y/256)/(top>.91?1.126:1),h);
  };
  const panelMat=c=>typeof c==='string'?cloth(c,'felt'):c;
  const thread=c=>typeof c==='string'?cloth(c,'lace'):c;
  function piece(c,x0,x1,y0,y1,h=.018,fold=0,cols=28,rows=10){
    const fn=(u,v)=>{
      const x=lerp(value(x0,v),value(x1,v),u);
      const y=lerp(value(y1,u),value(y0,u),v);
      return at(x,y,h+.006*sin(PI*v)+fold*cos(PI*8*u)*sin(PI*v));
    };
    const mesh=panel(g,panelMat(c),cols,rows,fn,1.34,(top-bottom)*.9);
    shade(mesh,(x,y,z,i)=>{
      const u=(i%(cols+1))/cols,v=Math.floor(i/(cols+1))/rows;
      return .93+.055*sin(v*PI)-.14*cos(PI*u)**8-.11*v**9;
    });
    sew(mesh,.026,{radial:true,steps:3,lining:.64});
  }
  function seam(c,x0,y0,x1,y1,h=.023,r=.007,arc=0){
    const points=Array.from({length:11},(_,i)=>{
      const t=i/10;
      return at(lerp(x0,x1,t),lerp(y0,y1,t)+arc*sin(PI*t),h);
    });
    tube(g,thread(c),points,r);
  }
  function button(c,x,y,h=.032,size=.022){
    ball(g,panelMat(c),at(x,y,h),[size,size,.013],[0,(x-400)*.003,0]);
  }
  function toggle(c,x,y,h=.039){
    seam(c,x-32,y,x+32,y,h,.009);
    for(const s of sides)button(c,x+32*s,y,h,.016);
    button(c,x,y,h+.007,.024);
  }
  function flower(x,y,c,core,h=.036){
    for(let i=0;i<5;i++){
      const a=2*PI*i/5;
      ball(g,cloth(c,'petal'),at(x+12*cos(a),y-13*sin(a),h),[.025,.016,.011],
        [0,(x-400)*.0028,a]);
    }
    button(core,x,y,h+.008,.016);
  }
  if(n===143){
    piece(dye,207,593,1,u=>111+89*sin(PI*u),.014,.004);
    seam('#333858',400,40,400,170,.023,.009);
    for(const s of sides){
      seam(trim,400,44,400+s*132,3,.022,.007,11);
      seam('#827d89',400,52,400+s*132,11,.022,.004,11);
    }
    for(const y of [67,109,151])toggle('#ead9c2',400,y,.033);
  }else if(n===196){
    piece('#162f6b',209,591,1,u=>95+94*sin(PI*u),.015,.003);
    for(const s of sides){
      const x=400+s*188;
      seam(trim,x,32,400+s*9,48,.025,.011,14);
      seam('#e9a547',x,102,400+s*33,184,.024,.008,17);
    }
    seam('#e5b262',400,47,400,182,.026,.008);
    toggle('#ebc170',400,82,.034);
    toggle('#ebc170',400,137,.034);
  }else if(n===197){
    for(const s of sides){
      const a=400+s*191,b=v=>400+s*(94+16*v);
      piece(dye,s<0?a:b,s<0?b:a,78,u=>180-13*(s<0?u:1-u),.014,.005,16,9);
      seam(trim,400+s*111,77,400+s*92,172,.022,.008);
      seam('#344477',a,158,400+s*97,149,.021,.006,7);
    }
  }else if(n===271){
    piece('#f1d7e0',208,592,1,u=>107+12*sin(PI*u),.016,.006);
    piece('#a3558e',208,592,51,u=>96+9*sin(PI*u),.041);
    seam('#e2af75',209,95,591,95,.049,.006,9);
    for(const s of sides)seam('#f8e1ec',400,99,400+45*s,160,.024,.013);
    flower(400,91,'#d598bd','#eccf9a',.059);
  }
}

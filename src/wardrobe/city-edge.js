import {continuousBibs} from './city-trouser.js';
import {textile} from './city-drape.js';
import {stitch,cord,facing,blend,sides,mix,tau,floss,push,sp} from './city-seams.js';
import {panel,sew} from './sewing.js';
import {shade,ball} from './tailor.js';
const {PI,cos,sin,abs,pow,round,max,min}=Math;
const linen='#f8e9ce';
const angle=a=>a>PI?a-tau:a;
const clean=x=>max(0,min(1,x));
const gauge=(finish,name)=>finish.detail.find(s=>s.startsWith(name+','))?.split(',').slice(1);
// A stand collar twists as it clears the sleeve. Follow a line across
// its finished triangles, including the diagonal of each pattern cell.
// Move the thread's centre just inside the cloth. Each stitch then enters
// the front face at both ends without floating above the folded corners.
function onCollar(band,v){
  const {attributes:{position},userData:{cut:{cols},pileCount}}=band.geometry;
  const rows=pileCount/(6*(cols-1)),offset=cols*(rows+1);
  const row=Math.floor(v*rows),t=v*rows-row;
  const at=i=>[0,1,2].map(k=>mix(position.getComponent(i,k),position.getComponent(i+offset,k),.014));
  const cross=(i,j)=>{
    const a=at(i),b=at(j);
    return a.map((x,k)=>mix(x,b[k],t));
  };
  const points=[];
  for(let k=0;k<cols;k++){
    const i=row*cols+k;
    points.push(cross(i,i+cols));
    if(k+1<cols)points.push(cross(i+1,i+cols));
  }
  return points;
}

// Continuations at the side and rear are cut on the same grain as the front.
export function finishEdges(g,row,cut){
  let sewStand;
  const {pos,basis,open,short,top,bottom,shorts,pleat}=cut;
  const {dye,trim,finish,n,type}=row;
  const {edge,neck,fabric,depth}=finish;
  const opened=!!open,loop=!open;
  const matte=textile(n===484?'#724123':n===490?'#f1dbbe':n===452?'#f7e7cf':n===312?'#dea89f':dye,fabric,'包缝');
  const thread=floss(blend(dye,linen,fabric==='brocade'?.24:.29));
  const tape=gauge(finish,'edge')?.[0],tone=tape?'#'+tape:trim;
  const metal=textile(n===567||n===397||n===519||n===528||n===552?dye:tone,'satin','嵌绳');
  const border=n===542?240:pleat?144:112;
  const tall=top>.91;
  const bound=(mat,cut,depth,cycles=border)=>facing(g,mat,cut,depth,.046,{loop,cols:cycles,rows:5});
  const ride=(mat,cut,r)=>cord(g,mat,cut,r,border,loop,7);
  const thin=depth<28,light=thin?.022:.03;
  // A doubled hem sits against the cloth. Its colour is selected per outfit.
  if(edge==='fur'){
    const sheep=textile(tape?tone:'#f9e5c9','boucle','羊羔绒包边');
    const shape=(u,t,h=0)=>{
      const p=pos(u,.093*t,.008+.026*sin(PI*t)+h+.005*cos(47*tau*u+.23*cos(11*PI*u)));
      p[1]-=.02*(1-t)+.0035*sin(53*tau*u+1.7*t);
      return p;
    };
    bound(sheep,shape,.045);
    ride(sheep,u=>shape(u,.19,.001),.011);
  }else if(n!==350&&!continuousBibs.has(n)){
    const rib=edge==='rib'||edge==='stripe',contrast=['bind','double','gold','stripe','wave'].includes(edge);
    const piped=['double','gold','wave'].includes(edge);
    const width=shorts?.053:rib?.094:edge==='gold'?.044:edge==='wave'?.074:thin?.042:.057;
    const baseColor=n===168||n===169?'#19161d':contrast?tone:dye;
    const binding=textile(baseColor,rib?'rib':piped?'satin':fabric,'下摆折边');
    const turn=(u,v,h=0)=>{
      const p=pos(u,v*width,.0045+.009*sin(PI*v)+h);
      p[1]-=.003*(1-v);
      return p;
    };
    if(![22,308,326].includes(n))bound(binding,turn,thin?.017:.023);
    if(edge==='double')ride(matte,u=>turn(u,.74,.006),.006);
    if(edge==='stripe')ride(textile(blend(dye,linen,.81),'jersey','明绲'),u=>turn(u,.4,.002),.004);
    if(n!==326&&!short){
      const line=floss(blend(baseColor,linen,n===356?.027:n===307?.89:contrast?.36:.19));
      const path=u=>[22,308].includes(n)?pos(u,.024,.003):turn(u,.72,.004);
      stitch(g,line,path,99,n===307?.0036:.0025);
      if(edge==='fold')stitch(g,line,u=>pos(u,width+.018,.004),99,.0019);
    }
  }
  // A second folded skirt is visible below the outer layer and at its hem.
  if((edge==='lace'&&n!==350)||(edge==='pleat'&&n!==13)){
    const lace=textile(tape?tone:linen,'gauze','荷叶内裙');
    const petticoat=(u,t,h=0)=>{
      const [x,y,z]=pos(u,.061*t),c=tau*u;
      const fold=.019*sin(c*24+.27*cos(7*c))+.009*cos(c*48);
      const outward=h-.027-.045*t+fold*(1-.59*t);
      return push([x,y-.049*(1-t)**1.5+.009*cos(c*24)*(1-t),z],outward);
    };
    facing(g,lace,petticoat,.018,.084,{cols:196,rows:6,loop});
    cord(g,lace,u=>petticoat(u,.013,.003),.0066,196,loop);
    stitch(g,floss(blend(linen,tone,.28)),u=>petticoat(u,.16,.003),143,.0021);
  }
  if(n===61){
    const plush=textile('#f9e7cf','boucle','翻绒');
    for(const u of [0,1])cord(g,plush,t=>pos(u,t,.002),.033,42);
    ride(plush,u=>pos(u,1,.009),.036);
  }else if(opened)for(const u of [0,1]){
    cord(g,metal,t=>pos(u,t),.014,36);
    stitch(g,thread,t=>pos(.006+.988*u,t,.003),23);
  }
  // Binding width and neckline depth differ on tanks, robes and coats.
  if(tall&&!short&&!['wrap','bib','knot','mantle','sailor','apron','cross','open'].includes(neck)){
    const sport=neck==='sport',rib=neck==='crew'||sport||n===356,high=neck==='high'||neck==='stand';
    const hue=gauge(finish,'neck')?.[0];
    const c=n===499?'#738525':hue?'#'+hue:sport?trim:neck==='tank'?blend(dye,trim,.43):dye;
    const collar=textile(c,rib?'rib':fabric,high?'立领':'领口滚边');
    const height=sport?.075:high?.135:neck==='tank'?.057:.069;
    const shape=(u,v,h=0)=>{
      const p=pos(u,1-height*(1-v),.007+.009*sin(PI*v)+h);
      p[1]+=(high?.022:.001)*v;
      return p;
    };
    const band=bound(collar,shape,light,104);
    if(high&&n!==356)ride(metal,u=>shape(u,.94,.004),.0064);
    const line=floss(blend(c,linen,sport?.88:n===356?.03:.4));
    if(high&&finish.sleeve!=='none'){
      sewStand=()=>stitch(g,line,onCollar(band,.29),89,.00255);
    }else stitch(g,line,u=>shape(u,.29,.0045),89,sport?.0031:.00255);
  }else if(!short&&neck!=='wrap'&&n!==350){
    const rim=textile(n===173?'#2c747c':n===484?'#733719':n===490?'#f0d4b8':[363,365].includes(n)?trim:n===399?'#c795ae':n===312?'#e4aeab':n===452?'#fbedd6':neck==='knot'&&n!==326?tone:dye,neck==='knot'?'satin':fabric,'领口锁边');
    ride(rim,u=>pos(u,.993,.002),neck==='knot'?.012:.008);
    stitch(g,thread,u=>pos(u,.965,.003),82,.0022);
  }
  if(short||n===559)return sewStand;
  // Suppress the seam below a continuous one-piece front, preserve it in
  // the underarm crease. Shoulder seams end before the turned armhole.
  if(!['cape','bib','apron'].includes(type)){
    for(const s of sides){
      // A cropped coat reaches the sleeve opening much sooner than a
      // dress. End the side seam on the shell, just below the armpit.
      const seam=(v,x=0)=>basis(s*(1.65-.063*v+x),v,.0024);
      let run=.413;
      if(finish.sleeve!=='none'&&seam(.064+run)[1]>.61){
        let lo=0;
        for(let i=0;i<13;i++){
          const mid=(lo+run)/2;
          if(seam(.064+mid)[1]>.61)run=mid;else lo=mid;
        }
        run=lo;
      }
      if(run>.016){
        // A pale joining yarn blends the ochre skirt into the jade top.
        const join=n===126?floss('#f4d098'):matte;
        cord(g,join,t=>seam(.064+t*run),.0034,22);
        stitch(g,n===126?floss('#fae3bd'):thread,t=>seam(.064+t*run,.014),max(2,round(11*run/.413)),.0021);
      }
    }
  }
  if(!['apron','bib'].includes(type)){
    const yoke=type==='coat'||['sport','sailor'].includes(neck)||fabric==='twill'||shorts;
    const maxV=yoke?.679:.94;
    const back=(t,d=.002)=>basis(PI-.005*cos(PI*t),mix(.07,maxV,t),d);
    if(n===126)cord(g,floss('#f6d5a5'),t=>back(t*.432),.0039,16);
    cord(g,matte,t=>back(n===126?.432+.568*t:t),.0044,33);
    stitch(g,thread,t=>basis(PI-.015,mix(.075,maxV,t),.003),round(maxV*22),.0021);
    if(yoke){
      const seam=(u,t=0,h=0)=>{
        const a=angle(mix(2.196,tau-2.196,u));
        return basis(a,.683+.145*sin(a)**2+.022*t,.0035+h);
      };
      cord(g,matte,u=>seam(u),.005,43);
      stitch(g,thread,u=>seam(u,1),24,.0022);
    }
  }
  return sewStand;
}

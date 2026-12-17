// Cold-weather closures and appliqués. The dangling end of a scarf belongs
// only to the unlayered version of its jacket.
import {tau,sides,stitch,cord,mix,floss,blend} from './city-seams.js';
import {pocket,ivory,gold,milk,clothBow,frog} from './city-needle.js';
import {panel} from './sewing.js';
import {faceAndLining} from './city-binding.js';
import {textile} from './city-drape.js';
import {dressU} from './city-surface.mjs';
import {frontCord,girdle} from './city-handwork.js';
import {solid,ball} from './tailor.js';
const {sin,cos,PI,abs,max,min,sqrt,hypot}=Math;
function lavender(B,x,y,s){
  const {line,bead,patch}=B;
  for(const d of sides){
    const p=(t,l=0)=>[x+d*(s*(11+3*d)*t+l),y-s*30*t,.051+.004*t];
    line('#688442',t=>p(t),.0035,13);
    const leaf=(u,t)=>[x+d*(23*t+13*(u-.5)*sin(PI*t))*s,y-7*s*t-8*s*t*t,.05+.004*sin(PI*u)];
    patch('#72a452',leaf,.008,5,8,'satin','丁香叶绣');
    for(let k=0;k<7;k++){
      const [X,Y,h]=p(1+k*.074,3.9*sin(k*4.5));
      bead(B.mat(k%2?'#784683':'#ae74c9','satin','丁香花绣'),X,Y,h,.011*s);
    }
  }
}
function holly(B){
  const {row:{n},line,flower,bead,rope}=B;
  const x=n===58?490:532;
  flower(x,43,42,'#ffeacd','#ffd475',.118,5);
  {
    const a=n===58?283:252,w=n===58?46:61;
    rope('#bb2324',.0035,[[a,143],[a+25,156],[a+w,147],[a+w+22,157],[a+w+47,145]],.014);
  }
}
export function winter(B,tuck){
  const {row:{n},line,bead,rope,mat,patch,tack}=B;
  if(n===42){
    lavender(B,510,141,1.18);

  }
  if(n===43||n===57){
    // The tapes continue under the pull tab and meet the slider.
    const x=n===43?392:393;
    for(let k=0;k<27;k++)for(const d of sides){
      const y=78+5.44*k+1.6*d;
      line('#edebdb',t=>[x+d*(2.3+4.1*t),y,.029],.0028,4);
    }
    const pull=solid('#cfbfb3',.31,.49);
    line(pull,t=>[x+8*cos(t*tau),86+14*sin(t*tau),.04+.005*sin(t*tau)],.0055,23,true);
    line(pull,t=>[x,62+17*t,.044],.006,6);
    if(n===57)for(const [x,y] of [[292,119],[251,165],[337,169]]){
      for(let k=0;k<6;k++)line('#f0f6f9',t=>[x+t*18*cos(k*PI/3),y+t*18*sin(k*PI/3),.009],.0042,8);
    }
    if(n===57&&!tuck){
      for(let i=0;i<3;i++){
        const y=173+i*13;
        line('#dadfef',u=>[440+98*u,y+3*sin(6*PI*u),.021+.005*i],.0055,27);
      }
    }
  }
  if(n===44){
    line('#ededde',t=>[402,5+88*t,.013],.0059,16);
    line('#aaadad',t=>[402,12+82*t,.009],.0082,16);
    for(let j=0;j<4;j++){
      const t=j*PI/2;
      line('#d9d6d1',u=>[401+14*cos(t)*sin(PI*u),90+52*u,.028+sin(t)*.011*sin(PI*u)],.0041,14);
    }
  }
  if(n===45){
    for(const d of sides){
      const x=398+d*50;
      line('#d79931',t=>[x,58+105*t,.015],.0048,14);
      for(const y of [70,112,156]){
        line('#e7bd63',t=>[398+d*(18+32*t),y+2.2*sin(PI*t),.014],.0065,10);
        bead('#fff0cd',x,y,.028,.024,.08);
      }
    }
    frontCord(B,[[398,-11],[398,145],[398,232]],'#fff0de','#ead9c0',36,.009,'boucle');
  }
  if(n===47||n===48||n===50||n===51){
    const middle=n===51?393:408;
    const tape=n===47?'#315783':n===48?'#cfe0d8':'#ffedd8';
    frontCord(B,[[middle,-9],[middle,135],[middle-3,228]],tape,blend(tape,'#fff1da',.19),n===47?14:n===48?16:34,.009,n>=50?'boucle':'flannel');
    if(n===51&&!tuck){
      line('#dcaa41',t=>[524,106+43*t,.101-.038*t],.0053,15);
      bead('#eabe5c',521,159,.058,.045,.22);
      for(let j=0;j<6;j++){
        const a=tau*j/6;
        line('#356554',t=>[521+14*t*cos(a),159+16*t*sin(a),.097-.007*t],.0035,8);
      }
    }
  }
  if(n===49){
    const c=mat('#f9e7d7','boucle','仿羊羔绒门襟');
    const flap=(u,t,z=0)=>[414+43*u,42+185*t+23*u**5,.016+.009*sin(PI*u)+z];
    patch(c,(u,t)=>flap(u,t),.024,10,20);
    tack('#c29a6f',t=>flap(.88,t,.003),24);
    for(const y of [73,129,182]){
      line('#95532a',t=>[363+57*t,y,.035],.012,12);
      for(const d of sides)bead('#af6335',392+d*29,y,.036,.018,.13);
    }
  }
  if(n===53){
    line('#caa152',t=>[385,38+t*198,.007],.0044,22);
    tack('#ebbe64',t=>[227+334*t,218,.006],41);
    for(const y of [68,118,168])for(const d of sides)bead('#d9993b',385+29*d,y,.025,.012,.31);
  }
  if(n===54)frontCord(B,[[402,22],[402,131],[402,245]],'#f9eada','#fff4ed',33,.012,'boucle');
  if(n===56){
    const hem=(t,r)=>[420+135*t,195+(r?11:0)-4*sin(t*PI),.006];
    for(const r of [0,1])tack('#f59480',t=>hem(t,r),18);
  }
  if((n===58||n===59)&&!tuck)holly(B);
  if(tuck)return;
  if(n===56)embroideredFlap(B,(u,t)=>[396+170*u+7*t,22+t*183-6*u+.58*sin(t*PI),.033+.049*(1-t)**2+.007*sin(PI*u)],'#bc2422','冰城哈尔滨织标');
  if(n===77)embroideredFlap(B,(u,t)=>[437+149*u+14*t,23+(90+24*sin(PI*u))*t,.039+.051*(1-t)**3+.008*sin(PI*u)],'#94bba8','荷花披巾','satin');
  if(n===149){
    embroideredFlap(B,(u,t)=>[476+95*u+13*t,24+t*157-1.5*u,.031+.054*(1-t)**3+.006*sin(PI*u)],'#ecddc9','宁波织字');
    for(let j=0;j<11;j++)line('#e7d1b7',t=>[491+9*j+4*t,180+49*t,.024],.0078,11);
  }
}

// A scarf carrying lettering cannot be re-coloured into a generic swatch.
// Drape a piece of the registered embroidery on a separate, lined flap.
// Its front UVs follow the very same grain as the bodice, and the hidden
// chart is left out entirely when the piece is taken off.
export function embroideredFlap(B,shape,colour,name='围巾绣片',material='knit',thickness=.028){
  const {row,g,at,angle,mat,line,tack}=B;
  const fabric=textile('#ffffff',row.finish.fabric,name,true);
  fabric.userData.flap=true;
  const cols=26,rows=24;
  const piece=panel(g,fabric,cols,rows,(u,v)=>at(...shape(u,1-v)));
  faceAndLining(piece,mat(colour,material,'巾尾包边'),thickness,{steps:4,lining:.68},geo=>{
    const {uv}=geo.attributes;
    for(let k=0;k<uv.count;k++){
      const [x,y]=shape(uv.getX(k),1-uv.getY(k));
      uv.setXY(k,dressU(angle(x)),(1-y/256)/1.126);
    }
  });
  const thread=blend(colour,ivory,.19);
  for(const u of [0,1]){
    line(colour,t=>shape(u,t),.0067,35);
    tack(thread,t=>shape(u?.957:.043,t),23,.0025);
  }
  line(colour,u=>shape(u,1),.007,34);
  tack(thread,u=>shape(u,.961),19);
}

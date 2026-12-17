// Details traced on the same 800 × 256 chart as the cut of the front.
// Stitch paths are evaluated on the garment, including the sleeve's own
// pattern, so each layer turns around the body or arm with the fabric.
import * as T from 'three';
import {woodButton} from './wood-buttons.js';
import {ball,shade,solid} from './tailor.js';
import {cord,floss,tau,sides} from './city-seams.js';
const {sin,cos,abs,min,max,PI,sqrt}=Math;

function scallops(g,put,count,rows,rad){
  const blue=floss('#6299b8'),gold=floss('#ffe194');
  for(let i=0;i<count;i++){
    for(let j=0;j<rows;j++){
      const w=.5-.112*j;
      const ridge=(t,shift)=>put((i+.5+w*(2*t-1))/count,
        .065+(.889-.207*j)*(sin(PI*t)**.9)+shift);
      cord(g,blue,t=>ridge(t,0),rad,11);
      cord(g,gold,t=>ridge(t,-.076),rad*.53,11);
    }
  }
}
export function operaCuff(g,shape,turn){
  // Keep the decoration shallow above the slanted hem. Shorter stitches
  // on the underarm side leave the open return and lining untouched.
  const put=(u,h)=>shape(u,turn-(.014+.285*h)*(.758+.242*cos(tau*u)),.0035);
  scallops(g,put,7,3,.00236);
}

function waves(B){
  // Sample by arc length. Uniform pattern angles would spread the curves
  // at centre front and squeeze them together around the side seams.
  const {g,cut:{basis}}=B;
  const span=20,steps=640,length=[0],blue=floss('#6c99b3'),gold=floss('#ffdb84');
  let last=new T.Vector3(...basis(0,.15));
  for(let i=1;i<=steps;i++){
    const p=new T.Vector3(...basis(i*tau/steps,.15));
    length.push(length[i-1]+last.distanceTo(p));
    last=p;
  }
  const put=(u,h,z=.0044)=>{
    const d=(u-Math.floor(u))*length[steps];
    let lo=0,hi=steps;
    while(hi-lo>1){
      const mid=(hi+lo)>>1;
      if(length[mid]<d)lo=mid;else hi=mid;
    }
    const f=(lo+(d-length[lo])/(length[hi]-length[lo]))/steps;
    return basis((f>.5?f-1:f)*tau,(18+37*h)/288.256,z);
  };
  scallops(g,put,span,4,.00281);
  for(let k=0;k<span;k++){
    const w=k%3===0?1.34:1.14;
    for(let j=0;j<3;j++){
      const r=.491-j*.104;
      const crest=(t,shift)=>put((k+r*(2*t-1))/span,
        .645+(w-.639-.158*j)*sin(PI*t)**.93+shift,.0036);
      cord(g,blue,t=>crest(t,0),.00286,14);
      cord(g,gold,t=>crest(t,-.072),.00164,14);
    }
    cord(g,blue,t=>put((k+.051*cos(tau*t))/span,w+.048+.089*sin(t*tau),.0057),.00267,12,true);
  }
}

function broideredCollar(B,s){
  const {patch,line,tack}=B;
  const blue='#63979f',cream='#fce4b3';
  const face=(u,v,z=0)=>{
    const x=400+s*(10+162*u+14*v-6*u*v);
    const length=18+54*(sin(PI*u*.93)**.818);
    return [x,-29+v*length-2*u,.039+.013*sin(PI*v)+.007*sin(PI*u)+z];
  };
  patch(blue,(u,v)=>face(s>0?u:1-u,v),.028,33,13,'twill','戏衣双翻领');
  line('#53868c',u=>face(u,.99,.0018),.0048,44);
  tack('#f4c27a',u=>face(.04+.92*u,.902,.0026),20,.00195);
  // The gold cloud stems flow in opposite directions on the two leaves.
  const trace=(u,v,h=.0033)=>face(u,v,h);
  for(const [cx,cy,a] of [[.26,.516,.11],[.45,.602,.55],[.646,.544,-.31],[.824,.486,.79]]){
    const bloom=t=>{
      const q=tau*t,r=1+.277*cos(5*q+a);
      return trace(cx+.07*r*cos(q),cy+.139*r*sin(q),.0034);
    };
    line(cream,bloom,.00254,43,true);
    line('#ecb866',t=>trace(cx+.0196*cos(tau*t),cy+.041*sin(tau*t),.0038),.0022,10,true);
  }
  line('#f8ce7a',t=>trace(.148+.748*t,.22+.036*sin(tau*t*2.74)),.00258,36);
  for(const u of [.382,.572]){
    line('#f4c36c',t=>trace(u-.024*sin(PI*t),.254+.132*t),.0021,9);
  }
}

function clasp(B,x,y,w,a){
  const {line,rope,bead,fasten}=B;
  const c='#fff1da',pale='#ffe6c3',dx=cos(a),dy=sin(a);
  const point=(u,v,d)=>[x+w*(u*dx-v*dy),y+w*(u*dy+v*dx),d];
  const r=w*.000275;
  for(const s of sides){
    // A single soft folded loop on each side of the central button knot.
    rope(c,r,[[.04,-.067],[.32,-.081],[.651,-.226],[.88,-.204],[.957,.007],[.875,.18],[.67,.201],[.348,.083],[.04,.076]]
      .map(([u,v])=>point(s*u,v,.024+.016*(1-u)**1.67)));
    for(const t of [.43,.486]){
      line(pale,u=>point(s*(t+.028*sin(PI*u)),.285*(u-.5),.028+.012*sin(PI*u)),.00256,7);
    }
    const [X,Y]=point(.6*s,.157,0);
    fasten(c,X,Y,.023,.0037);
  }
  fasten(pale,x,y,.039,.0095);
  bead(c,x,y,.043,.0218);
  for(let i=0;i<3;i++){
    const b=i*PI/3+.46;
    line(i===1?c:pale,t=>point(.243*cos(b)*cos(t*PI),.241*sin(b)*cos(t*PI),.043+.019*sin(PI*t)+.0016*i),.0041,11);
  }
}

function gourd(B){
  const {g,at,mat,tilt,rope}=B;
  const red=mat('#c92912','velvet','挂绳'),body=mat('#ffcd85','boucle','绒布葫芦');
  const tuft=mat('#ffdd9f','floss','葫芦锁绣'),green=mat('#92b843','velvet','叶片');
  rope(red,.0118,[[460,2,.02],[504,37,.019],[527,80,.027],[538,101,.069]]);
  B.fasten('#dd831e',539,143,.075,.012);
  const root=new T.Group();
  g.add(root);
  root.position.set(...at(541,149,.076));
  root.rotation.set(0,tilt(541,149),.268,'YXZ');
  for(const [y,w,h,r] of [[-.084,.092,.097,.074],[.061,.073,.061,.059]]){
    const stuffed=ball(root,body,[0,y,0],[w,h,r]);
    shade(stuffed,(x,y,z)=>.935+.06*z-.15*y**8);
    // Stitched rosettes sit on the actual ellipsoid instead of a flat card.
    for(const [x,v] of [[0,0],[.506,.34],[-.501,.318],[.51,-.338],[-.484,-.366],[-.04,.628],[.019,-.658]]){
      cord(root,tuft,t=>{
        const a=t*tau,k=(1+.225*cos(5*a+2.4*x))*(w>.08?.211:.236);
        const u=x+k*cos(a),b=v+k*sin(a);
        return [w*u,y+h*b,r*sqrt(max(0,1-u*u-b*b))+.0006];
      },.00321,30,true);
    }
  }
  for(const a of [-1,0,1])cord(root,red,t=>[.063*cos(tau*t),.006*a+.0015*sin(tau*t*3),.058*sin(tau*t)],.0067,36,true);
  cord(root,red,[[.003,.002,.057],[.004,-.018,.061],[.011,-.046,.072]],.0096,12);
  cord(root,green,[[0,.104,0],[0,.119,.01],[-.004,.137,.006]],.0066,8);
  for(const s of sides){
    ball(root,green,[s*.022,.138,.008],[.034,.0163,.014],[0,0,s*.646]);
    cord(root,floss('#c3d961'),[[0,.12,.015],[s*.019,.136,.022],[s*.04,.151,.012]],.0024,8);
  }
}

export function operaCoat(B){
  const {ribbon,tack}=B;
  waves(B);
  const red='#c92913';
  ribbon('#c42511',[[294,-24],[355,-3],[401,12]],18,.014,'#ac2411','velvet');
  const band=ribbon(red,[[247,248],[254,183],[272,116],[301,77],[347,44],[404,13],[462,-22]],18,.019,'#b92812','velvet');
  for(const u of [.191,.809])tack('#ed6741',t=>band(u,t,.0028),43,.00194);
  gourd(B);
  for(const sign of sides)broideredCollar(B,sign);
  for(const p of [[335,57,35,.35],[274,119,38,.252],[256,181,36,.195]])clasp(B,...p);
}


function milkBadge(B){
  const {patch,mat,bead,line,rope,at,tilt,g}=B;
  const ivory=mat('#fff0de','plush','牛身贴绣'),coffee=mat('#663928','velvet','棕色斑纹');
  const snout=mat('#ef9986','flannel','粉色鼻贴');
  const oval=(m,x,y,rx,ry,z,h=.006,rot=0)=>{
    const pin=ball(g,m,at(x,y,z),[rx*.00268,ry*.00201,h],[0,tilt(x,y),rot]);
    shade(pin,(x,y,z)=>.849+.148*z);
  };
  for(const [x,y] of [[374,223],[389,224],[431,224],[446,223]]){
    rope(ivory,.0119,[[x+2,198],[x,209],[x,224]],.0175);
    oval(coffee,x,y,5.03,3.1,.021);
  }
  oval(snout,426,209,13,7,.022);
  rope(ivory,.0053,[[445,182],[455,186],[459,202],[465,207]],.021);
  oval(ivory,466,208,4,2.19,.021,.006,-.48);
  const face=(u,v)=>{
    const a=2*u-1,r=15+3*cos(PI*(u-.19))+4*cos(tau*(u+.05))-9*a**8;
    return [406+a*(46-6*(v*2-1)**4),191+2*sin(u*PI)+r*(v*2-1),.022+.005*sin(PI*v)];
  };
  patch(ivory,face,.016,28,10);
  for(const [x,y,w,h] of [[384,184,12,10],[397,187,11,11],[419,204,12,6],[439,187,10,10],[430,183,9,6]]){
    oval(coffee,x,y,w,h,.027,.0053,-.25);
  }
  oval(ivory,364,185,15,18,.024,.012,-.56);
  oval(coffee,368,179,9,7,.034,.004,.51);
  for(const s of sides){
    rope(ivory,.0047,[[365+s*5,174],[365+s*6,166],[365+s*9,163]],.021);
    oval(s===1?coffee:ivory,365+s*12,173,7,3.32,.028,.006,s*.35);
  }
  oval(snout,354,191,10.4,6.1,.031,.008,-.05);
  bead('#873528',351,190,.039,.00255);
  bead('#2e1915',361,179,.038,.0055);
  bead('#fff4d1',360.35,178,.042,.00172);
  const leaf=mat('#d6b92e','velvet','草叶刺绣');
  for(const x of [309,494])for(let k=-2;k<=2;k++){
    const a=k*.478,h=30-3*abs(k);
    line(leaf,t=>[x+h*sin(a)*t,227-h*cos(a)*t,.019+.004*sin(PI*t)],.0048,9);
    oval(leaf,x+.51*h*sin(a),227-.53*h*cos(a),3.6,.53*h,.022,.006,-a*.99);
  }
}
function beltClasp(B){
  const {ribbon,tack,mat,line}=B;
  const ochre=mat('#994823','suede','牛皮肩带');
  const path=ribbon(ochre,[[392,1,.068],[426,31,.066],[464,58,.057],[512,98,.056],[550,138,.051]],27,.051,'#713717','suede');
  for(const u of [.173,.827])tack('#f5c485',t=>path(u,t,.0032),24,.00217);
  const brass=solid('#e6a346',.314,.452),antique=solid('#c17d2a',.367,.43);
  const hook=(u,t,z=0)=>path(.5+u*.84,.485+t*.081,.012+z);
  const rounded=x=>Math.sign(x)*abs(x)**.386;
  line(brass,q=>hook(rounded(cos(tau*q)),rounded(sin(tau*q))),.0094,39,true);
  line(antique,q=>hook(2*q-1,0,-.0018),.0067,12);
  // A second turn of the strap passes over the central pin.
  B.patch(ochre,(u,v)=>path(.074+.852*u,.443+.084*v,.016+.007*sin(v*PI)),.014,7,9);
  for(const u of [.19,.81])tack('#f7c678',v=>path(u,.443+.084*v,.02+.007*sin(v*PI)),3,.00204);
  for(let j=0;j<2;j++){
    line(j?antique:brass,t=>[548+j*9+12*cos(t*tau),139+j*16+12*sin(t*tau),.057+.014*sin(t*tau+PI*j)],.008,23,true);
  }
  B.fasten('#764022',555,159,.061,.0061);
}
export function milkApron(B){
  const {g,at,tilt,mat,patch,tack,line}=B;
  const cream='#ffecd1',yarn='#ffe3bb';
  const shell=mat('#ddab7c','flannel','呢绒短外衫');
  const edge=mat('#db9e6a','velvet','前襟压边');
  const maple=solid('#c5763b',.523,.025);
  const pocket=(u,v,d=0)=>[400+(u-.5)*(291+29*v),96+142*v+6*sin(u*PI)-7*v*(2*u-1)**8,.012+.006*sin(PI*v)+d];
  patch('#8b8655',(u,v)=>pocket(u,v),.016,48,20,'canvas','整幅围裙兜');
  line('#777148',u=>pocket(u,.011,.0028),.007,46);
  line('#827b4f',u=>pocket(u,.302,.001),.0047,46);
  for(const v of [.037,.325,.962]){
    tack(yarn,u=>pocket(.028+.944*u,v,.0033),23,.0041);
  }
  for(const u of [.031,.969])tack(yarn,v=>pocket(u,.048+.899*v,.0031),11,.0041);
  // A layer of cloth under the little coat gives the neckline a clean
  // transition from the shoulder yoke to the apron.
  patch('#f6e4cb',(u,v)=>[400+(u-.5)*181,v*(69+3*sin(PI*u)),.019+.005*sin(PI*v)],.022,26,12,'jersey','围裙里衫');
  line('#787141',u=>[312+176*u,68+3*sin(PI*u),.019],.0066,29);
  for(const s of sides){
    const front=(u,v,d=0)=>{
      // The inner edge sweeps outwards as it reaches the hem. Its
      // vertical parameter is shared across the whole panel, avoiding
      // the folded triangles of an independently rounded lower corner.
      const hem=181-15*u-1.2*u**5;
      const inner=4+27*v+23*v*v+47*(1-sqrt(1-v**4));
      const radius=inner+(174+5*v-inner)*u;
      return [400+s*radius,v*hem,.032+.008*sin(PI*u)+.003*cos(5*PI*u)*sin(PI*v)-.02*u**4+d];
    };
    patch(shell,(u,v)=>front(s<0?1-u:u,v),.031,30,24);
    line(edge,u=>front(u,.994,.0018),.0058,41);
    line(edge,v=>front(.006,v,.0018),.0056,27);
    tack(yarn,v=>front(.055,v*.978,.0038),16,.00405);
    tack(yarn,u=>front(.05+.925*u,.945,.0038),9,.00414);
    const lapel=(u,v,z=0)=>[400+s*(6+146*u+7*v),v*(11+29*sin(PI*u)**.59),.049+.012*sin(PI*v)+z];
    patch(cream,(u,v)=>lapel(s<0?1-u:u,v),.026,25,9,'boucle','奶油绒翻领');
    tack('#f5cc9e',u=>lapel(.05+.9*u,.832,.0031),19,.00183);
  }
  for(const [x,y,t] of [[340,62,.073],[316,111,-.099]]){
    B.fasten('#8b4627',x,y,.047,.0098);
    woodButton(g,at(x,y,.049),.046,maple,floss('#8f431e'),tilt(x,y),t);
  }
  beltClasp(B);
  milkBadge(B);
}

// The drum in the source hides one side. Mirror the sprig in the velvet
// and continue the narrow, stitched binding all the way to the side seam.
export function velvetBolero(B){
  const {cut,patch,mat,rope,line,bead,tack}=B;
  const oatmeal=mat('#f5d9af','twill','短袄斜滚边'),ivory=floss('#ffe6c0');
  const corded=floss('#cb944f');
  const stem=floss('#efbd81');
  const leaf=mat('#ffd69f','satin','卷草缎面绣');
  const welt=(s,points,w=17,h=.016)=>{
    const a=points.map(([u,y,z=h])=>[400+s*u,y,z]);
    const rib=B.ribbon(oatmeal,a,w,h,'#e3b16e','twill');
    tack('#c79768',t=>rib(.667,t,.0032),Math.ceil(points.at(-1)[0]*.133),.00215);
    line(ivory,t=>rib(.15,t,.002),.00255,32);
  };
  for(const s of sides){
    welt(s,[[0,65,.019],[18,26,.021],[67,-6,.013],[98,-21,.011],[108,-32,.002]],16);
    welt(s,[[0,65,.023],[8,97,.024],[32,124,.026],[78,139,.027],[138,144,.023],[166,145,.019],[181,152,.015],[184,162,-.017]],18);
    const place=(x,y,h=.011)=>[400+s*x,y,h];
    rope(stem,.0057,[[90,23],[79,45],[82,75],[109,103],[137,105],[153,92],[151,78],[142,77],[137,86]].map(p=>place(...p)),.011,false,58);
    rope(stem,.0048,[[88,86],[114,80],[127,58]].map(p=>place(...p)));
    rope(ivory,.003,[[99,95],[109,90],[116,98],[105,98]].map(p=>place(...p,.015)),.015,false,17);
    for(const [x,y,dx,dy] of [[85,34,18,-12],[82,46,-13,-17],[80,59,20,-12],[83,72,-14,-19],
      [90,86,-25,-6],[103,82,5,-21],[112,79,22,-2],[131,105,13,10],[118,105,2,12],[104,101,-20,7]]){
      const len=Math.hypot(dx,dy);
      const petal=(u,t)=>{
        const d=(u-.5)*12*sin(PI*(.02+.962*t))**.58*(.46+.79*t);
        return place(x+t*dx-d*dy/len,y+t*dy+d*dx/len,.012+.0063*sin(u*PI)*sin(t*PI));
      };
      patch(leaf,(u,t)=>petal(s<0?u:1-u,t),.009,6,9);
      line(ivory,t=>petal(.43,.811*t),.0026,7);
    }
    for(const [x,y] of [[90,21],[126,57],[137,86],[157,106]])bead(ivory,...place(x,y),.0076);
  }
  // The hem of the short jacket overlaps the top of the woven skirt.
  const join=(u,t,z=0)=>cut.basis((u-.5)*tau,.341+.035*t+.015*sin(4*tau*u+.8),.024+.004*sin(t*PI)+z);
  const silk=mat('#256479','velvet','腰缀');
  const belt=B.g;
  for(const v of [0,1])cord(belt,v?ivory:corded,t=>join(t,v),.00597,163,true);
  cord(belt,silk,t=>join(t,.5,-.006),.0137,163,true);
  cord(belt,ivory,t=>join(t,.47+.247*sin(82*t*tau),.008),.00288,624,true);
}

// Lanzhou. A gold truss and pale waves, on top of the gradated satin.
export function riverBridge(B){
  const {g,line,mat,cut:{basis}}=B;
  const gilt=mat('#cc8245','floss','桥墩'),gold=floss('#f8c482');
  const silk=floss('#ffebcb'),oyster=floss('#fff3e0');
  const start=304,w=51,y=198;
  for(let i=0;i<3;i++){
    const x=start+w*i;
    for(let j=1;j<7;j++){
      const q=j/7;
      line(gilt,t=>[x+w*q,y-1-(25*sin(PI*q)+5)*t,.006],.00221,5);
    }
    line(gilt,t=>[x+w*t,y-3-26*sin(PI*t)**.862,.011],.0046,22);
    line(silk,t=>[x+w*t,y-5-26*sin(PI*t)**.862,.014],.00225,26);
    line(gold,t=>[x+w*t,y-11,.011],.0031,15);
  }
  for(let i=0;i<=3;i++){
    const x=start+w*i;
    for(const s of [-1,0,1])line(s?gilt:gold,t=>[x+s*3.2,y+(i%3?16:12)*t,.006],.0046,7);
    line(gold,t=>[x+13*(t-.5),y+(i%3?16:12),.008],.004,5);
  }
  for(const d of [0,1])line(d?gold:gilt,t=>[start-12+(3*w+24)*t,y-4*d,.014],.005,46);
  line(silk,t=>[467+64*t,188,.009],.0052,17);
  for(const s of sides){
    const x=s<0?261:549;
    const mirror=[[74,57],[37,32],[9,24],[-5,17],[-11,7],[-8,-2],[1,-3],[6,4],[3,9],[-1,7]];
    for(let j=0;j<3;j++){
      const path=mirror.slice(0,j?6:10).map(([u,v])=>[x-s*(u-7*j),171+v-j*3,.009]);
      B.rope(j===1?silk:oyster,.0036,path,.009,false,32);
    }
  }
  // Continue the scalloped water line across both side seams.
  const waves=(u,y,z)=>basis(tau*(u-Math.floor(u+.5)),y/288.256,z);
  for(let i=0;i<13;i++){
    for(let j=0;j<4;j++){
      const turn=(t,h)=>waves((i+(t-.5)*(.976-.186*j))/13,15+(27-6*j)*sin(t*PI)**.79+h,.0051);
      cord(g,j%2?oyster:silk,t=>turn(t,0),.00395,24);
      cord(g,gold,t=>turn(t,2.71),.0021,24);
    }
  }
}

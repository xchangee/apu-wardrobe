import * as T from "three";
import {finished,barrette,sprout} from "./head-workroom.js";
import {ball,put} from "./tailor.js";
import {finish,gold,nap,pearl,silk,thread,tint} from "./head-finishes.js";
import {panel,sew} from "./sewing.js";
import {foldedStar as star,strand} from "./head-needlework.js";
import {markTrim} from "./head-trim.js";

const {PI,sin,cos,sqrt,abs}=Math,tau=2*PI;
const enamel=color=>finish("enamel",color);
const seq=(n,at)=>Array.from({length:n},(_,i)=>at(i/(n-1)));
function mount(root,at,tilt=[0,0,0]){
  const piece=new T.Group();
  piece.position.set(...at);piece.rotation.set(...tilt,"ZXY");root.add(piece);
  return piece;
}
function cord(root,mat,points,r=.004,closed=false){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed);
  put(root,new T.TubeGeometry(curve,Math.max(10,points.length*2),r,7,closed),mat);
}
function bead(g,mat,p,r){
  const n=r>.045?48:r>.016?24:r>.0056?14:10;
  return put(g,new T.SphereGeometry(r,n,n*.67|0),mat,p);
}
function bezel(g,m,at,r,wire,segments=32){
  return put(g,new T.TorusGeometry(r,wire,7,segments),m,at);
}
function grain(g,m,at,r){
  return put(g,new T.SphereGeometry(r,9,6),m,at);
}
// A claw-set brilliant has a small table, a faceted sloping crown and a
// narrow rolled bezel. Only the crown is exposed above the setting.
function brilliant(g,m,p,r){
  const setting=mount(g,p);
  const ring=(j,s,z)=>[s*cos(tau*j/10),s*sin(tau*j/10),z];
  const xyz=[],color=[],uv=[];
  function facet(a,b,c,shade){
    for(const p of [a,b,c]){
      xyz.push(...p);uv.push(.5+p[0]*.5,.5+p[1]*.5);
      color.push(shade**1.36,shade**1.14,shade);
    }
  }
  for(let j=0;j<10;j++){
    const A=ring(j,1,0),B=ring(j+1,1,0),C=ring(j+.5,.551,.488),D=ring(j-.5,.551,.488);
    facet(A,B,C,j%2?.859:.482);
    facet(A,C,D,j%2?.469:.971);
    facet(C,[0,0,.528],D,.876);
  }
  const geo=new T.BufferGeometry();
  for(const [key,array,n] of [["position",xyz,3],["color",color,3],["uv",uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(array,n));
  geo.computeVertexNormals();
  put(setting,geo,m).scale.setScalar(r);
  bezel(setting,gold(),[0,0,0],r*.994,r*.173,22);
  for(let i=0;i<3;i++)grain(setting,gold(),ring(i*10/3,r*.885,.142*r),r*.177);
  return setting;
}

function drop(root,x,y,z,size,mat){
  const tassel=mount(root,[x,y,z],[.44,0,-.15]);
  const h=size*.26;
  cord(tassel,gold(),[[0,0,0],[0,-h,.003],[0,-2*h,0]],.0034);
  bead(tassel,pearl(),[0,-h,.004],.011);
  bead(tassel,gold(),[0,-2*h,0],.009);
  const bob=ball(tassel,mat,[0,-3*h,0],[.017,h*1.24,.017]);
  const p=bob.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const k=1-.4*p.getY(i);
    p.setXYZ(i,p.getX(i)*k,p.getY(i),p.getZ(i)*k);
  }
  bob.geometry.computeVertexNormals();
  tint(bob,(x,y,z)=>[.785-.176*y,.791-.184*y,.828-.163*y]);
  const cap=bezel(tassel,gold(),[0,-2.334*h,0],.0126,.00243,24);
  cap.rotation.x=PI/2;
  for(let i=0;i<7;i++){
    const a=tau*i/7;
    strand(tassel,gold(),t=>{
      const k=.0066+.0088*sin(t*1.32);
      return [k*sin(a),-h*(2.028+.536*t),k*cos(a)];
    },7,t=>.00248*(1-.714*t),false,5);
  }
  markTrim(tassel,0,[0,0,0],[0,-4.24*h,0],"drop").bob={center:[0,-3*h,0],radius:.018};
}

// A marquise-cut stone with a bevelled crown, alternating star and kite
// facets, a dark girdle and a flat table. All faces have independent normals.
function marquise(root,pos,w,h,d,dye="#5af8ce"){
  const pts=[],color=[],tex=[];
  const point=(j,r,z)=>{
    const a=j*PI/8;
    return [r*sin(a)*(.75+.25*Math.abs(sin(a))),r*cos(a),z];
  };
  function face(a,b,c,q){
    for(const p of [a,b,c]){
      pts.push(...p);
      // The girdle is dark. Pavilion reflections alternate between the
      // crown facets and the smaller facets below the edge of the table.
      const value=(.46+.54*p[2])*(.83-.19*p[1]);
      color.push((.136*q+.618*q**4)*value,Math.min(1,q*value),Math.min(1,(.19+.99*q**1.39)*value));
      tex.push(.5+.5*p[0],.5+.5*p[1]);
    }
  }
  for(let j=0;j<16;j++){
    const A=point(j,1,.117),B=point(j+1,1,.117),C=point(j+.5,.794,.582);
    const D=point(j,.481,.94),E=point(j+1,.481,.94),F=point(j+.5,.261,1);
    const tone=.574+.391*sin(j*1.92+.6);
    face(A,C,B,tone+.08);
    face(A,D,C,tone*.65);
    face(B,C,E,1.113-.617*tone);
    face(C,D,E,1.113-.937*tone);
    face(D,F,E,tone);
    face(E,F,point(j+1.5,.261,1),1.115-tone);
    face(F,[0,0,1.01],point(j+1.5,.261,1),.375+.231*sin(j*.402));
  }
  const shape=new T.BufferGeometry();
  for(const [key,values,n] of [["position",pts,3],["color",color,3],["uv",tex,2]])
    shape.setAttribute(key,new T.Float32BufferAttribute(values,n));
  shape.computeVertexNormals();
  const stone=put(root,shape,finish("crystal",dye),pos);
  stone.scale.set(w,h,d);
  // Four fine gold claws reach just over the girdle. Keep the table
  // uncovered so it responds to the room as the piece turns.
  for(const s of [-1,1])for(const side of [-1,1]){
    const q=point(s*2+4*(1-side),1,0);
    const [x,y,z]=pos;
    strand(root,gold(),t=>[x+w*q[0]*(1.16-.343*t),y+h*q[1]*(1.16-.343*t),z+d*(-.273+.932*t)],7,t=>w*(.115-.04*t));
    grain(root,gold(),[x+w*q[0]*.817,y+h*q[1]*.817,z+d*.659],w*.087);
  }
}

// A cutwork velvet coronet, gold-wrapped arches and graduated stone settings.
function tiara(parent){
  const g=mount(parent,[-.064,1.913,.576],[-.34,-.05,.145]);
  barrette(g,[0,-.001,.001],.237,[0,0,0],"#113f43",.068);
  const velvet=nap("velvet","#10434a"),rim=gold(),gem=finish("jade","#0f9e8d");
  const wire=finish("brass","#d89742"),inlay=enamel("#116368");
  const arc=(t,y,z=0)=>{
    const a=1.24*t;
    return [(.337+z)*sin(a),y+.045*t*t,(.246+z)*cos(a)-.214];
  };
  sew(panel(g,velvet,80,10,(u,v)=>arc(u*2-1,.062*v-.029,.009*sin(PI*v)),1.07,.14),.034);
  for(const h of [-.024,.027]){
    cord(g,rim,seq(52,t=>arc(2*t-1,h,.007)),.0085);
    cord(g,wire,seq(52,t=>arc(2*t-1,h*.705,.013)),.0025);
  }
  for(let i=-14;i<=14;i++){
    if(i%2)brilliant(g,finish("crystal","#8febd9"),arc(i/14,0,.015),.0074).rotation.y=i*1.242/14;
    else{
      bezel(g,rim,arc(i/14,0,.014),.0107,.00228,20).rotation.y=i*1.242/14;
      bead(g,pearl(),arc(i/14,0,.017),.00997);
    }
  }
  const peaks=[.09,.147,.213,.147,.09];
  for(let i=-2;i<=2;i++){
    const t=i*.39,h=peaks[i+2];
    const arch=mount(g,arc(t,.024),[0,t*1.32,0]);
    for(const s of [-1,1]){
      const path=[[0,h,0],[s*.034,h*.8,.009],[s*.065,h*.39,0],[s*.073,-.007,-.009]];
      cord(arch,rim,path,.009);
      cord(arch,inlay,[[0,h*.85,0],[s*.029,h*.59,.006],[s*.041,h*.33,0],[s*.019,-.003,0]],.013);
      cord(arch,wire,[[s*.014,h*.841,.01],[s*.05,h*.47,.017],[s*.049,h*.178,.013],[s*.035,.007,.012]],.00268);
      if(abs(i)<2){
        // Small volutes curl back towards the stone on each side of the arch.
        const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
        strand(arch,rim,t=>{
          const a=PI*(.86+1.87*t),r=.0137*(1-.634*t);
          return [(s*(.047+r*cos(a))),h*.253+.012+h*.722*r*9*sin(a),.0168+.002*t];
        },26,t=>.00252-.00123*t);
        grain(arch,pearl(),[s*.047,h*.253+.012,.017],.0046);
        for(let n=1;n<=7;n++){
          const p=curve.getPointAt(.059+n*.0711);
          grain(arch,rim,[p.x,p.y,p.z+.0086],.0029);
        }
      }
      bead(arch,rim,[s*.069,h*.28,.002],.0137);
      bead(arch,pearl(),[s*.069,h*.28,.011],.0109);
    }
    const r=.026-.004*abs(i);
    ball(arch,rim,[0,h*.37,.01],[r*1.23,h*.31,.021]);
    ball(arch,inlay,[0,h*.37,.018],[r*1.056,h*.279,.016]);
    marquise(arch,[0,h*.37,.031],r*1.021,h*.279,r*.826,i?"#62ecc6":"#53f4b6");
    // Open-back pattern on the setting. The profile is readable from
    // behind as well as through the spaces in the filigree.
    const reverse=mount(arch,[0,h*.37,-.012],[0,PI,0]);
    ball(reverse,inlay,[0,0,-.001],[r*.862,h*.223,.0063]);
    strand(reverse,wire,t=>[r*.846*sin(t*tau),h*.215*cos(t*tau),0],30,.0025,true);
    sprout(reverse,[0,-r*.246,.006],r*.763,rim);
    cord(arch,rim,seq(36,t=>{
      const a=35*t*tau/36;
      return [r*sin(a)*(.787+.259*abs(sin(a))),h*(.37+.281*cos(a)),.033];
    }),.00288,true);
    for(let j=0;j<4;j++){
      const a=PI*j*.5;
      bead(arch,rim,[r*sin(a),h*(.37+.269*cos(a)),.035],.0042);
    }
    cord(arch,wire,[[0,h*.625,.022],[0,h*.789,.018],[0,h*.916,.005]],.0019);
    for(let j=0;j<3;j++)grain(arch,j===1?pearl():rim,[0,h*(.701+.07*j),.018],j===1?.0068:.0036);
    bead(arch,rim,[0,h,.002],.015);
    bezel(arch,rim,[0,h+.006,.002],i?.014:.018,.0033,24).rotation.x=PI/2;
    bead(arch,pearl(),[0,h+.019,.002],i?.019:.024);
  }
  // Four draped strings are terminated on the upper shoulders, with each
  // tiny suspended lozenge clear of the lower band.
  for(let i=-2;i<2;i++){
    const h0=peaks[i+2],h1=peaks[i+3],w=abs(i+.5)<1?.049:.028;
    const swag=t=>arc(i*.39+.078+t*.234,.024+.827*(h0*(1-t)+h1*t)-w*4*t*(1-t),.014+.004*sin(PI*t));
    strand(g,wire,swag,26,.00204);
    for(let j=0;j<=16;j++){
      const v=j/16;
      grain(g,j%2?pearl():rim,swag(v),j===0||j===16?.0061:j%2?.00484:.00278);
    }
    const [x,y,z]=swag(.5);
    const pendant=mount(g,[x,y,z],[0,(i+.5)*.51,0]);
    bezel(pendant,rim,[0,-.004,0],.0056,.00194,18);
    brilliant(pendant,finish("crystal","#a0fbea"),[0,-.017,0],.0096);
    markTrim(pendant,0,[0,0,0],[0,-.0266,0],"drop").bob={center:[0,-.017,0],radius:.0096};
  }
  bezel(g,rim,[0,-.028,.044],.0098,.0024,22);
  drop(g,0,-.03,.045,.076,gem);
}

// Each fluted valve has its own front, rolled shell edge and pink lining.
function seashell(parent){
  const g=mount(parent,[.14,1.886,.581],[-.53,.14,-.24]);
  barrette(g,[0,.076,-.008],.252,[.132,0,0],"#e5998d",.065);
  const shell=finish("shell","#ffe3db"),binding=finish("pearl","#ffe6cd");
  const shellPoint=(u,v)=>{
    const a=(u-.5)*2.24,flute=cos(9*tau*u);
    const r=.041+v*(.284-.091*a*a+.011*flute)+.00076*sin(tau*v*11+.251*flute)*sin(v*PI);
    return [r*sin(a)*1.25,r*cos(a)-.032,.009+.049*sin(v*PI*.9)+(.004+.012*v)*flute-.046*a*a*v];
  };
  const top=panel(g,shell,180,56,shellPoint,1,1);
  tint(top,(x,y,z,k)=>{
    const u=k%181/180,v=Math.floor(k/181)/56;
    const fold=.5+.5*cos(tau*9*u),growth=sin(tau*(v*11+.036*fold));
    const warmth=.101+.548*v+.306*fold,lip=T.MathUtils.smoothstep(v,.794,.998);
    const wash=.099*(1-fold)*sin(tau*(u*1.324+v*1.512));
    return [.746+.029*growth+.11*fold+.11*lip+wash,
      .149+.661*warmth+.046*growth+.133*lip,.437+.463*warmth+.034*growth-wash];
  });
  sew(top,.027,{lining:.82});
  for(let k=0;k<=9;k++){
    const at=t=>shellPoint(k/9,t);
    cord(g,binding,seq(23,at),.0041);
    for(let j=0;j<3;j++){
      const [x,y,z]=at(.965-j*.074);
      bead(g,j===0?gold():pearl(),[x,y,z+.004],.0085-.0017*j);
    }
  }
  cord(g,binding,seq(130,t=>shellPoint(t,1)),.006);
  cord(g,gold(),seq(136,t=>{
    const [x,y,z]=shellPoint(t,.979);return [x,y,z+.003];
  }),.00221);
  // Fine growth lines and a rose-gold rim wrap around each groove.
  for(let k=0;k<3;k++)strand(g,k===1?gold():binding,t=>{
    const [x,y,z]=shellPoint(t,[.623,.649,.937][k]+.0091*cos(t*9*tau));
    return [x,y,z+.00103];
  },216,k===1?.00091:.00148,false,5);
  const marine=finish("crystal","#67c9c0");
  for(let j=0;j<9;j++){
    // Fine arcades follow each ridge rather than bridging the recess.
    const swag=t=>{
      const [x,y,z]=shellPoint((j+t)/9,.884-.143*sin(PI*t));
      return [x,y,z+.0029];
    };
    strand(g,gold(),swag,25,.00156);
    const [x,y,z]=swag(.5);
    brilliant(g,marine,[x,y-.0018,z+.0023],.0071);
    for(const u of [.346,.5,.654]){
      const [x,y,z]=shellPoint((j+u)/9,.914-Math.abs(u-.5)*.42);
      bead(g,u===.5?pearl():gold(),[x,y,z+.0016],u===.5?.00479:.003);
    }
  }
  const aqua=finish("jade","#79dbcb");
  for(const side of [-1,1]){
    cord(g,gold(),[[0,.016,.043],[side*.108,.018,.033],[side*.153,.027,.036],[side*.188,.061,.046]],.0055);
    for(let j=0;j<3;j++){
      const x=side*(.094+.045*j),y=.013+.018*j,z=.058+.005*j;
      const sprig=mount(g,[x,y,z],[.04,side*.103,-side*(1.14-.32*j)]);
      const l=.049-.004*j;
      ball(sprig,gold(),[0,0,-.011],[.022,l+.002,.014]);
      if(j===2){
        ball(sprig,finish("enamel","#147e85"),[0,0,-.002],[.0192,l,.0097]);
        marquise(sprig,[0,0,.005],.01945,l*.953,.014,"#88efee");
      }else{
        tint(ball(sprig,j===1?gold():aqua,[0,0,0],[.0198,l,.0138]),(x,y,z)=>[.691+.277*y,.73+.213*y,.765+.187*y]);
      }
      if(j===1){
        strand(sprig,gold(),t=>[0,l*(1.67*t-.842),.0141*sqrt(1-(1.67*t-.842)**2)],11,.00196);
        for(let i=0;i<4;i++)grain(sprig,pearl(),[0,l*(.464*i-.71),.015],.0039);
      }else{
        strand(sprig,gold(),t=>[.0198*cos(t*tau),l*sin(t*tau),.0015],36,.00222,true);
      }
      cord(sprig,gold(),[[0,-l,-.008],[0,-l*.7,-.023],[0,-l*.49,-.026]],.003);
    }
    drop(g,side*.102,.002,.058,.076,aqua);
  }
  // A small, domed coral sea star, with round-edged lobes and a row of
  // seed pearls on each arm. Its feet and reverse meet on the gold rail.
  const starfish=mount(g,[-.149,.021,.078],[.09,-.28,.273]);
  const rays=(u,v)=>{
    const a=u*tau,h=PI*(v-.5),lobe=(.5+.5*cos(a*5))**2.04;
    const r=cos(h)*(.032+.031*lobe);
    return [r*sin(a),r*cos(a),.022*sin(h)*(1-.653*lobe*cos(h))+.003*cos(5*a)*cos(h)];
  };
  const coral=panel(starfish,finish("enamel","#ff8865"),75,17,(u,v)=>rays(1-u,v),1,1,true);
  tint(coral,(x,y,z)=>[.764+.214*Math.min(1,z/.019),.364+Math.hypot(x,y)*9,.327+Math.hypot(x,y)*8]);
  strand(starfish,gold(),t=>rays(t,.5),100,.0037,true);
  for(let i=0;i<5;i++){
    for(let j=0;j<4;j++){
      const v=.692+.061*j;
      const [x,y,z]=rays(i/5,v);
      grain(starfish,pearl(),[x,y,z+.0009],.00191+.00047*j);
    }
  }
  brilliant(starfish,marine,[0,0,.022],.0097);
  ball(g,gold(),[0,.031,.066],[.085,.082,.038]);
  for(let j=0;j<52;j++){
    const a=tau*j/52;
    grain(g,gold(),[.075*sin(a),.035+.075*cos(a),.096],.00317);
  }
  const orb=bead(g,pearl(),[0,.035,.096],.068);
  tint(orb,(x,y,z)=>{
    const height=y/.068,film=sin(38*x-21*y+15*z);
    const rim=.742+.252*Math.min(1,abs(z)/.045);
    return [rim*(.912+.086*film),rim*(.872+.113*height-.051*film),rim*(.898-.092*film+.042*height)];
  });
  cord(g,gold(),seq(56,t=>[.071*sin(tau*t*55/56),.035+.071*cos(tau*t*55/56),.099]),.0044,true);
  for(let i=0;i<=10;i++){
    const a=PI*(i/10-.5);
    bead(g,pearl(),[.083*sin(a),.037-.078*cos(a),.081],.0098);
  }
}

// Smooth union of plump cloud lobes. Sample a single shell around the
// entire profile. Reuse its height for the piping, embroidery and pearls.
function cloudPillow(g,mat){
  const buds=[[.018,-.132,.056],[.093,-.112,.081],[.165,-.134,.061],[.224,-.152,.041]];
  const front=(x,y)=>{
    let d=-1e3;
    for(const [cx,cy,r] of buds){
      const v=1-((x-cx)/(r*1.11))**2-((y-cy)/r)**2;
      const h=Math.max(0,.569-abs(v-d));
      d=Math.max(d,v)+.25*h*h/.569;
    }
    return d;
  };
  const face=(x,y,lift=0)=>[x,y,.084+.048*sqrt(Math.max(0,front(x,y)))+lift];
  const edge=(x,side)=>{
    let d=-Infinity,a=-.135,b=side>0?-.014:-.23;
    for(const [cx,cy] of buds){
      const k=front(x,cy);
      if(k>d){a=cy;d=k;}
    }
    for(let k=0;k<23;k++){
      const m=.5*(a+b);
      if(front(x,m)>0)a=m;else b=m;
    }
    return (a+b)*.5;
  };
  const slices=seq(143,v=>{
    const x=-.04416+.31367*(.5-.5*cos(v*PI));
    return [x,edge(x,-1),edge(x,1)];
  });
  const pillow=panel(g,mat,48,142,(u,v)=>{
    const [x,a,b]=slices[Math.round(142*v)],y=a+(b-a)*(.5+.5*cos(tau*u));
    const depth=(u===0||u===.5||u===1)?0:.048*sqrt(Math.max(0,front(x,y)));
    return [x,y,.084+(u>.5?-1:1)*depth];
  },1.72,1.86,true);
  tint(pillow,(x,y,z)=>{
    const arch=T.MathUtils.smoothstep(y,-.197,-.087),halo=Math.min(1,abs(z-.084)/.047);
    const q=.427+.337*arch+.218*halo;
    return [q**1.18,q,q**.72];
  });
  const ivory=thread("#fff2d8"),sky=thread("#bdc7e4");
  for(const [x,y,r,b] of [[.089,-.111,.062,.08],[.169,-.133,.048,-.179],[.019,-.135,.034,.666]]){
    const spiral=(t,h=0)=>{
      const a=PI*(.267+2.48*t)+b,d=.873-.77*t;
      return face(x+1.07*r*d*cos(a),y+r*d*sin(a),h);
    };
    strand(g,sky,t=>spiral(t,.0005),64,t=>.0069-.0033*t);
    for(const s of [-1,1])strand(g,ivory,t=>{
      const [a,b,c]=spiral(t,.0039);
      return [a+.0012*sin(33*t)*s,b+.0011*cos(33*t)*s,c+.001*s*sin(33*t)];
    },65,t=>.00256-.00108*t);
    grain(g,pearl(),spiral(1,.004),.0061);
  }
  for(const [x,y,r] of [[.228,-.152,.009],[.049,-.159,.0041],[.064,-.165,.0064],[.084,-.17,.0087]]){
    bead(g,pearl(),face(x,y,.002),r);
  }
  const anchor=face(.161,-.172,.002);
  bezel(g,gold(),anchor,.0081,.0027,22);
  drop(g,anchor[0],anchor[1]-.003,anchor[2],.079,finish("crystal","#7bc4de"));
}
function moon(parent){
  const g=mount(parent,[-.145,1.972,.513],[-.53,-.16,.19]);
  barrette(g,[-.134,-.001,-.041],.181,[0,0,PI/2],"#323365",-.117);
  const night=finish("lapis","#344287"),rim=gold(),floss=finish("gilt","#ffcf68"),cloud=nap("cloud","#dbebff");
  // The two arcs meet at their intersections. Taper the reverse as well as
  // the front so a constant-thickness lining can't fold over the tips.
  const angle=.727*PI,r=.195,c=.117;
  const inside=Math.hypot(-r*cos(angle)-c,r*sin(angle));
  const limit=Math.atan2(r*sin(angle),c+r*cos(angle));
  const edge=(t,theta,lift=0)=>{
    const a=angle*(1-2*t),b=limit*(1-2*t),s=(1+cos(theta))/2;
    return [-r*cos(a)*(1-s)+(c-inside*cos(b))*s,
      r*sin(a)*(1-s)+inside*sin(b)*s,.022+.059*sin(theta)*sin(PI*t)+lift];
  };
  const disk=panel(g,night,52,90,(u,v)=>edge(v,tau*u),1,1.41,true);
  tint(disk,(x,y,z)=>{
    const sky=.66+.163*cos(56*x+43*y)+.117*sin(38*x-24*y);
    return [.745*sky+.627*y,sky-.467*y,.981-.247*sky-.196*y];
  });
  for(let i=0;i<56;i++){
    const a=.741+1.438*((i*.754879+.126*cos(i*17)+.2)%1),t=.149+.711*((i*.437061+.084*sin(i*61)+.109)%1);
    if([.32,.47,.59,.71].some(y=>abs(t-y)<.04&&abs(a-1.34)<.44))continue;
    bead(g,i%5?rim:pearl(),edge(t,a,.001),.00137+.00198*(i%7)/6);
  }
  for(const a of [.46,PI-.46])cord(g,rim,seq(64,t=>edge(t,a,.002)),.0078);
  for(let i=0;i<21;i++){
    const t=(i+2)/24;
    bead(g,i%3===0?pearl():rim,edge(t,2.26,.004),i%3===0?.0085:.005);
  }
  strand(g,rim,u=>edge(.062+.879*u,2.478,.002),67,.00185);
  // Twisted fine wire and inset milgrain just inside the polished arc.
  for(const phase of [0,PI]){
    strand(g,phase?rim:floss,t=>{
      const a=46*t*tau+phase;
      return edge(.031+.938*t,.677+.047*cos(a),.0014+.0017*sin(a));
    },390,.00192);
  }
  for(let i=0;i<52;i++)grain(g,rim,edge(.073+i*.01645,2.681,.004),.00371);
  for(const side of [0,1]){
    const beads=side?[[.296,.119],[.311,.322],[.354,.488]]:[[.488,.842],[.514,.691],[.564,.74]];
    for(const [t,a] of beads)grain(g,pearl(),edge(t,1.4+a*.6,.0014),.00326);
  }
  for(const [t,r] of [[.32,.017],[.47,.029],[.59,.015],[.71,.022]]){
    const p=edge(t,1.34,.0023);
    star(g,floss,p,r,.24);
    if(t===.47)grain(g,pearl(),[p[0],p[1],p[2]+.0128],.0049);
  }
  const chain=[edge(.037,1.57),[.083,.105,.037],[.092,.044,.042]];
  const first=g.children.length;
  cord(g,rim,chain,.0028);
  bead(g,pearl(),chain[1],.012);
  star(g,rim,[.094,.009,.048],.074,-.16);
  star(g,floss,[.094,.009,.071],.042,-.16);
  bezel(g,rim,[.094,.009,.087],.0128,.0028);
  bead(g,pearl(),[.094,.009,.092],.012);
  for(let i=0;i<5;i++){
    const a=i*tau/5-.16;
    for(let j=0;j<3;j++){
      const r=.03+.0085*j;
      grain(g,pearl(),[.094-r*sin(a),.009+r*cos(a),.071-.009*j],.0039-.00072*j);
    }
  }
  for(const [j,y] of [.086,.07,.054].entries()){
    const link=bezel(g,rim,[.089+(y-.069)*-.13,y,.041],.0096,.00219,20);
    link.rotation.y=j%2?.18:1.02;
    link.scale.y=1.22;
  }
  // The chain, links and star move together from the upper moon tip.
  // Use the midpoint between the two lower points of the folded star.
  const reach=.074*.917*cos(PI/5);
  const charm=markTrim(g,first,chain[0],[.094-reach*sin(.16),.009-reach*cos(.16),.048],"drop");
  charm.bob={center:[.094,.009,.048],radius:.056};
  cloudPillow(g,cloud);
}

function plumfan(parent){
  const g=mount(parent,[-.126,1.844,.607],[-.43,-.17,.185]);
  barrette(g,[0,.15,-.03],.293,[-.098,0,0],"#7e1c28",.064);
  const vermilion=finish("damask","#c82a3b"),pink=silk("#ffc9ca"),wine=enamel("#772131"),golden=gold();
  const red=silk("#b41c39"),cherry=thread("#ffe2c3");
  const at=(u,v,lift=0)=>{
    const a=(u-.5)*2.12,r=.041+v*.299;
    return [r*sin(a)*1.08,r*cos(a),lift+(.003+v*.016)*cos(u*tau*12)-.057*v*a*a];
  };
  const leaf=panel(g,vermilion,192,34,(u,v)=>at(u,v),1.33,.63);
  tint(leaf,(x,y,z,k)=>{
    const fold=cos(tau*12*(k%193)/192),v=Math.floor(k/193)/34;
    const dim=.57+.217*fold+.178*v;
    return [dim+.037,dim**1.528,dim**.872];
  });
  sew(leaf,.012);
  for(let i=0;i<=12;i++){
    cord(g,golden,seq(5,t=>at(i/12,t,.003)),i%12?.003:.007);
    const pin=at(i/12,.87,.01);
    bezel(g,golden,pin,.0087,.00186,20);
    bead(g,pearl(),pin,.0083);
    if(i<12){
      strand(g,golden,t=>at((i+t)/12,.909-.084*sin(PI*t),.0038),17,.00141);
      grain(g,golden,at((i+.5)/12,.816,.004),.00368);
    }
  }
  for(const t of [.15,.77,.94,1])strand(g,t===1?wine:golden,u=>at(u,t,.007),168,t===1?.007:.004,false,7);
  for(const s of [-1,1]){
    cord(g,wine,[[0,0,.015],at(.5+s*.5,0,.015),at(.5+s*.5,1,.009)],.009);
  }
  // Each fold carries one half of a couched plum-petal motif. Reuse the
  // pleat equation on both faces so the outlines stay in the silk valleys.
  const brocade=finish("gilt","#d99351"),fine=thread("#d9694e");
  for(let j=0;j<12;j++){
    for(const side of [-1,1]){
      strand(g,brocade,t=>{
        const u=(j+.5+side*(.323*sin(t*PI)**.818-.088*sin(2*PI*t)))/12;
        return at(u,.165+.213*t,.00231);
      },14,t=>.00162-.00079*t,false,5);
      strand(g,fine,t=>at((j+.5+.189*side*sin(PI*t))/12,.19+.119*t,.00246),12,.00112,false,5);
      strand(g,brocade,t=>at((j+.5+.423*t*side)/12,.713+.047*cos(t*PI),.00194),14,.00123);
    }
    grain(g,golden,at((j+.5)/12,.434,.0019),.00394);
    grain(g,golden,at((j+.5)/12,.389,.00226),.00213);
    // Narrow lacquered ribs on the reverse terminate in the thick rim.
    for(const s of [-1,1])strand(g,s<0?wine:brocade,t=>at((j+.5+s*.076)/12,.019+t*.922,-.0123),10,s<0?.00279:.00136);
  }
  strand(g,brocade,t=>at(t,.93,-.025),192,.00191);
  const bark=enamel("#69332b"),coral=silk("#ff8493"),pale=silk("#fff2d9");
  function blossom(x,y,r){
    const b=mount(g,[x,y,.043],[-.101,x*.761,.268+11*x]);
    ball(b,bark,[0,0,-.016],[r*.436,r*.437,.018]);
    for(let i=0;i<5;i++){
      const p=mount(b,[0,0,0],[0,0,tau*i/5]);
      const surface=(u,t)=>{
        const a=tau*u,h=sin(PI*t)**.619,c=cos(a);
        const s=h*(.286+.196*t),x=s*sin(a);
        return [r*x,r*(.068+.968*t-.067*c*c*t**12),r*(.027+.162*h*c+.684*x*x+.142*t*t+.067*sin(7*i)*t-.021*h*cos(4*a))];
      };
      const petal=panel(p,r<.032?pale:i===0||i===3?coral:pink,20,14,surface,.144,.236,true);
      tint(petal,(x,y,z,index)=>{
        const level=Math.floor(index/21)/14,l=sin(PI*level);
        return [.87+.125*level,.177+.81*level-.076*l,.326+.662*level];
      });
      for(const side of [-1,1]){
        strand(p,cherry,t=>{
          const [x,y,z]=surface(side*.071*t,.133+.569*t);
          return [x,y,z+.0006];
        },10,t=>r*(.0191-.0134*t),false,5);
      }
      for(const side of [-1,1]){
        const filament=t=>[r*side*.116*t,r*(.126+(.208+.048*side)*t),r*(.195+.174*t+.032*sin(t*PI))];
        strand(p,golden,filament,6,r*.0193);
        grain(p,side===1?golden:cherry,filament(1),r*.0516);
      }
    }
    bead(b,golden,[0,0,r*.212],r*.208);
    bead(b,pearl(),[0,0,r*.34],r*.127);
  }
  const foot=at(1/12,.697,.001);
  const branch=new T.CatmullRomCurve3([foot,[-.168,.153,.017],[-.117,.138,.019],[-.023,.193,.026],[.095,.233,.022]].map(p=>new T.Vector3(...p)));
  grain(g,golden,foot,.0096);
  strand(g,bark,t=>branch.getPointAt(t).toArray(),36,t=>.0074-.0036*t);
  for(const [x,y,r] of [[-.155,.15,.043],[-.086,.135,.029],[-.039,.20,.05],[.044,.22,.028],[.103,.226,.037]])blossom(x,y,r);
  for(const [u,x,y] of [[.297,-.127,.203],[.659,.009,.176],[.927,.049,.266]]){
    const p=branch.getPointAt(u);
    cord(g,bark,[p.toArray(),[(p.x+x)*.5,(p.y+y)*.5,.034],[x,y,.041]],.0028);
    ball(g,golden,[x,y,.041],[.01,.011,.008]);
    const bud=ball(g,coral,[x,y+.007,.042],[.013,.017,.012]);
    tint(bud,(x,y,z)=>[.836+.162*y,.495+.448*y,.578+.4*y]);
    for(const s of [-1,1]){
      strand(g,pink,t=>[x+s*.0078*sin(t*2.88),y-.003+.024*t,.048+.004*sin(PI*t)],13,t=>.00237-.00164*t);
      strand(g,golden,t=>[x+s*.0118*t,y-.005+.009*t+.0062*t*t,.046+.006*sin(PI*t)],8,t=>.0026-.0012*t);
    }
  }
  const jade=finish("jade","#48b089");
  ball(g,golden,[0,.018,.029],[.048,.048,.022]);bead(g,jade,[0,.018,.049],.034);
  bezel(g,golden,[0,.018,.054],.034,.0026,42);
  for(let i=0;i<7;i++){
    const a=tau*i/7,q=.0402;
    strand(g,brocade,t=>{
      const b=a+.355*sin(tau*t),r=q+.0042*cos(tau*t);
      return [r*sin(b),.018+r*cos(b),.043+.0018*sin(4*PI*t)];
    },22,.00129,true);
  }
  bezel(g,brocade,[0,.018,.007],.029,.0029,32);
  sprout(g,[0,.008,.005],.027,golden,[0,PI,0]);
  for(let j=0;j<14;j++){
    const a=tau*j/14;
    bead(g,j%2?golden:pearl(),[.04*sin(a),.018+.04*cos(a),.046],.0037);
  }
  const loop=mount(g,[.187,.129,.015],[.4,0,-.25]);
  // Anchor the tassel to the raised penultimate rib even after the tassel
  // is tilted outwards. The pin and the hanging bail share one endpoint.
  const pin=at(11/12,.717,.004);
  loop.updateMatrix();
  const start=new T.Vector3(...pin).applyMatrix4(loop.matrix.clone().invert());
  cord(loop,golden,[start.toArray(),[.018,.041,.001],[.047,.024,.008],[.05,-.054,.005]],.0048);
  bead(g,golden,pin,.0116);
  bead(g,pearl(),[pin[0],pin[1],pin[2]+.0086],.0076);
  // Double silk loop between the fan pin and the stepped tassel cap.
  const knot=mount(loop,[.049,-.014,.008],[0,0,-.017]);
  for(const side of [-1,1]){
    const path=t=>{
      const a=tau*t;
      return [side*.0097*(1-cos(a)),.013*sin(a)+side*.0033*(1-cos(a)),.0041*cos(2*a)+side*.0018];
    };
    strand(knot,red,path,36,.00364,true,8);
    strand(knot,golden,t=>{const [x,y,z]=path(t);return [x,y,z+.00324];},36,.00103,true);
  }
  grain(knot,golden,[0,0,.009],.00526);
  bead(loop,jade,[.05,-.055,.006],.022);
  const shades=[red,thread("#7e1028"),thread("#de3854"),red,thread("#9f132e")];
  for(let k=0;k<69;k++){
    const a=k*tau*.381966,d=.94*sqrt((k+.5)/69);
    strand(loop,shades[k%5],t=>{
      const r=.0114+.0209*t**1.483,theta=a+.24*t*t;
      return [.05+.003*t*t+r*d*cos(theta)+.0018*sin(7*t+a),
        -.071-t*(.114+.006*sin(5*a)),.006+.013*t*t+r*d*sin(theta)];
    },15,t=>.00348*(1-.512*t**5),false,5);
  }
  for(let j=0;j<3;j++)ball(loop,golden,[.05,-.078-.009*j,.007],[.019+.0029*j,.0046,.019+.0029*j]);
  for(let j=0;j<10;j++){
    const a=tau*j/10;
    strand(loop,golden,t=>{
      const r=.014+.0082*t;
      return [.05+r*sin(a),-.08-.018*t,.007+r*cos(a)];
    },6,.0021);
    grain(loop,pearl(),[.05+.022*sin(a),-.097,.007+.022*cos(a)],.00302);
  }
  markTrim(loop,0,start.toArray(),[.053,-.185,.019],"ribbon");
}

function koi(parent){
  // The fins and curled wire are fixed cloisonné work on a single barrette.
  const g=mount(parent,[.112,1.992,.52],[-.52,.103,-.175]);
  barrette(g,[-.088,-.009,-.093],.243,[0,.046,-.041],"#b43116",-.044);
  const orange=finish("foil","#e0441c"),peach=finish("foil","#ffa552"),ivory=finish("pearl","#fff0d6");
  const rim=gold(),black=finish("crystal","#221628");
  const scales=["#ef5825","#ce2521","#ffc472","#e94819"].map(color=>finish("scale",color));
  // Fluted cloisonné cells with a fine gold wire on every raised ray.
  function fin(root,p,rotation,length,width,sweep,mat,side=0){
    const f=mount(root,p,rotation);
    const at=(u,t)=>{
      const b=u*2-1;
      const x=length*t*(1-.218*b*b-.043*t**6*(1-cos(PI*6*u)));
      const y=width*b*(.12+.88*sin(1.92*t));
      const overlap=side*b<0?Math.min(1,(length*.31*t+.001)/(width*(.12+.88*sin(1.92*t)))):1;
      return [x,y*overlap+sweep*t*t,.0131*t*cos(PI*6*u)+.019*sin(t*PI)+.0095*side*b*t**3];
    };
    const face=panel(f,mat,48,22,(u,v)=>at(1-u,v),.29,.24);
    tint(face,(x,y,z,i)=>{
      const ray=.882+.116*cos((i%49)*PI*.25),t=x/length;
      return [(.882+.114*t)*ray,(.276+.702*t)*ray**1.34,(.207+.791*t)*ray**1.19];
    });
    sew(face,.012);
    strand(f,ivory,u=>at(u,1),48,.0045);
    strand(f,rim,u=>at(u,.964),44,.0023);
    for(const u of [0,1/3,2/3,1])cord(f,rim,seq(12,t=>at(u,t)),.0032);
    for(const u of [1/6,.5,5/6])cord(f,rim,seq(12,t=>at(u,.22+.755*t)),.00126);
    strand(f,rim,u=>at(u,.927),38,.00149);
    for(let i=0;i<6;i++){
      const u=(i+.5)/6;
      strand(f,rim,t=>{
        const [x,y,z]=at(u+.021*sin(PI*t),.298+.563*t);
        return [x,y,z+.00096];
      },11,t=>.0011-.00068*t,false,5);
      const [x,y,z]=at(u,.885);
      grain(f,ivory,[x,y,z+.001],.00253);
    }
  }
  for(const s of [-1,1])fin(g,[.091,0,-.006],[0,.2,.4*s],.176,.077,.019*s,s<0?peach:orange,s);
  fin(g,[-.095,.04,-.02],[0,0,.25],.159,.042,.027,peach);
  const center=[-.065,0,0],r=[.203,.12,.091];
  const body=put(g,new T.SphereGeometry(1,138,84),ivory,center);
  body.scale.set(...r);
  tint(body,(x,y,z)=>{
    const red=.5+.5*sin(11*x+3*y+.893*sin(6*z+5*y)+.741*sin(11*y-6*x));
    const splash=T.MathUtils.smoothstep(red,.49,.83)*T.MathUtils.smoothstep(y,-.89,-.618);
    return [.917+.076*abs(z)-.176*splash,.743+.193*abs(z)-.641*splash,.658+.217*abs(z)-.689*splash];
  });
  const head=put(g,new T.SphereGeometry(1,64,40),orange,[-.167,.012,.009]);
  head.scale.set(.117,.115,.095);
  tint(head,(x,y,z)=>{
    const k=.61+.346*T.MathUtils.smoothstep(y,-.815,.347);
    return [k+.035*sin(9*x+3*y),k**2.46,k**2.18];
  });
  // Closely spaced scalloped wires blend the scale bed into the belly.
  // Trace the lower set on the back too, underneath the spring mount.
  const bodyPoint=(x,y,side,h=0)=>{
    const depth=.091*sqrt(Math.max(0,1-((x+.065)/r[0])**2-(y/.12)**2));
    return [x,y,(depth+h)*side];
  };
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const scallop=t=>{
        const x=-.09+j*.036+.041*t;
        return bodyPoint(x,-.058+.011*(j-2)**2/4-.026*sin(PI*t),s,.001);
      };
      strand(g,rim,scallop,19,.00174);
      const [x,y,z]=scallop(.5);
      grain(g,rim,[x,y,z],.0047);
      grain(g,ivory,[x,y,z+s*.0024],.00374);
    }
    if(s===1)continue;
    for(let j=0;j<4;j++){
      const line=t=>bodyPoint(-.114+j*.052+.052*t,.068-.019*sin(PI*t),-1,.0014);
      strand(g,rim,line,18,.00182);
      grain(g,ivory,line(.5),.0056);
    }
  }
  for(let col=0;col<4;col++)for(let i=-1;i<=1;i++){
    const a=col*.046-.089,y=.050*i+.013*(col%2);
    const z=.091*sqrt(Math.max(0,1-((a+.065)/r[0])**2-(y/.12)**2));
    const scale=mount(g,[a,y,z+.004-.002*col],[ -y*6,(a+.065)*2.9,0 ]);
    const cell=ball(scale,scales[(col+i+5)%4],[0,0,.003],[.038,.03,.012]);
    const uv=cell.geometry.attributes.uv;
    tint(cell,(x,y,z,j)=>{
      uv.setXY(j,.49+.49*x,.5+.49*y);
      const q=.419+.542*z*z;
      return [q+.037*x,q**1.48+.042*x,q**1.44+.044*x];
    });
    cord(scale,rim,seq(16,t=>[.036*sin(PI*t),.0275*cos(PI*t),.008]),.00268);
    strand(scale,rim,t=>{
      const a=PI*(.196+.608*t);
      return [.028*sin(a),.021*cos(a),.0122];
    },18,.00138);
    for(let j=-1;j<=1;j++)grain(scale,rim,[.017-.002*j*j,j*.0071,.0144],j?.00134:.00177);
  }
  fin(g,[-.133,-.021,.093],[.16,-.3,-.97],.128,.044,.016,peach);
  ball(g,rim,[-.206,.034,.095],[.037,.037,.018]);
  tint(ball(g,black,[-.206,.034,.107],[.029,.029,.021]),(x,y,z)=>[.683-.257*y,.517-.311*y,.73-.218*y]);
  bezel(g,finish("bronze","#64351f"),[-.206,.034,.1233],.0182,.00117);
  grain(g,pearl(),[-.214,.046,.126],.0042);
  cord(g,rim,seq(40,t=>[.027*cos(39*t*tau/40)-.206,.034+.027*sin(39*t*tau/40),.114]),.00192,true);
  for(const y of [-.022,-.007])ball(g,peach,[-.281,y,.02],[.017,.011,.039]);
  const cheek=t=>{
    const x=-.155+.037*sin(PI*t),y=.085*(1-2*t)+.012;
    const z=.009+.095*sqrt(Math.max(0,1-((x+.167)/.117)**2-((y-.012)/.115)**2));
    return [x,y,z];
  };
  cord(g,rim,seq(24,cheek),.00345);
  for(let i=0;i<9;i++){
    const [x,y,z]=cheek(i/8);bead(g,ivory,[x,y,z+.0032],.0049);
  }
  // A curl of water and the fish's two barbels, in fine gold and pearl.
  const wave=(t,lift=0)=>{
    const a=PI*(1.067+2.226*t),r=.032*(1-.8*t);
    const x=-.185+r*cos(a),y=-.027+.785*r*sin(a);
    const z=.009+.095*sqrt(Math.max(0,1-((x+.167)/.117)**2-((y-.012)/.115)**2));
    return [x,y,z+lift];
  };
  strand(g,rim,t=>wave(t,.00136),54,t=>.00294-.00186*t);
  for(let j=0;j<6;j++){
    const [x,y,z]=wave(j*.104,.0041);
    grain(g,ivory,[x,y,z],.0034-.000251*j);
  }
  grain(g,ivory,wave(1,.00317),.00462);
  for(const s of [-1,1]){
    const barbel=t=>{
      const a=t*PI*1.521,r=.042-.024*t;
      return [-.284-r*sin(a)-.003*t,-.018-.032*t*t-r*(1-cos(a)),.019+s*(.021+.019*t)];
    };
    strand(g,rim,barbel,37,t=>.00317-.00173*t);
    bead(g,ivory,barbel(1),.00642);
    if(s<0)grain(g,rim,barbel(.006),.0041);
  }
  const blue=finish("crystal","#68d9d1");
  cord(g,rim,[[-.267,.006,-.012],[-.305,.064,-.008],[-.299,.118,0]],.0036);
  bead(g,blue,[-.303,.067,-.008],.021);bead(g,pearl(),[-.299,.119,0],.014);
  for(const s of [-1,1])bezel(g,rim,[-.303,.067+.016*s,-.008],.0137,.00211,18).rotation.x=PI/2;
  bezel(g,rim,[-.299,.109,-.001],.0107,.0021,18).rotation.x=PI/2;
}
export const jewels=finished({tiara,seashell,moon,plumfan,koi});

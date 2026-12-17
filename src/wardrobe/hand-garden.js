import * as T from "three";
import {put, shade} from "./tailor.js";
import {printed} from "./hand-prints.js";
import {finish,tint} from "./hand-materials.js";
import {panel, sew} from "./sewing.js";

const {sin,cos,PI,sqrt,pow,abs}=Math, tau=2*PI;
const gold=()=>finish("brass","#f6c36c");
const thread=()=>finish("brassThread","#efb751");
const ivory=()=>finish("silk","#fff2c6");
const pearl=()=>finish("glaze","#fff0ce");
const origin=[0,0,0];
function at(parent,p,rot=origin){
  const g=new T.Group();
  g.position.set(...p);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}
// Work in thousandths of a scene unit. All five handles start inside the
// mitten, follow the outer sleeve, then turn forward to clear the fleece.
function stalk(g,mat,tip,r=20,bend=[-776,717,266],collars=[]){
  const root=at(g,origin);
  root.scale.setScalar(.001);
  const grip=[-631,534,34];
  const shaft=cord(root,mat,[grip,[-686,615,116],bend,tip],r,38);
  const path=shaft.geometry.parameters.path;
  for(const [t,w,metal] of collars){
    const ring=put(root,new T.TorusGeometry(r+.4,w,8,28),metal||gold(),path.getPointAt(t).toArray());
    ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),path.getTangentAt(t));
  }
  bead(root,mat,grip,[r,r,r]);
  bead(root,mat,tip,[r,r,r]);
  return root;
}
function uvScale(mesh,w,h){
  const uv=mesh.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/470,uv.getY(i)*h/470);
  return mesh;
}
function bead(g,m,p,[x,y,z],rot=origin,n=12){
  const obj=put(g,new T.SphereGeometry(1,n,Math.ceil(n*.6)),m,p,rot);
  obj.scale.set(x,y,z);
  return uvScale(obj,PI*(x+z),PI*(y+z)/2);
}
function cord(g,mat,pts,r,n=pts.length*2,loop=false){
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),loop);
  const shape=new T.TubeGeometry(curve,n,r,r>=10?24:7,loop);
  const item=uvScale(put(g,shape,mat),curve.getLength(),tau*r);
  // Stem grain follows the stalk. Petal maps on the sheets run vertically.
  if(mat.name.startsWith("hand/leaf/")){
    const uv=shape.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*1.28,uv.getX(i));
  }
  return item;
}
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
function trim(g,m,f,r,n=12){
  cord(g,m,path(n,f),r,n);
}
function stitch(g,m,f,n,r=1.65){
  for(let i=0;i<n;i++)cord(g,m,[(i+.08)/n,(i+.73)/n].map(f),r,2);
}
function silk(g,m,f,w,h,depth=5,n=12,k=8){
  const piece=panel(g,m,n,k,f,w/470,h/470);
  return sew(piece,depth,{steps:3,out:depth*.45,lining:.86});
}
function bow(g,m,edge){
  for(const s of [-1,1]){
    const loop=(u,v)=>{
      const t=sin(PI*u),x=2*v-1;
      return [s*(8+68*t+5*t*x),14*t+x*(10+18*t),20*sin(tau*u)+6*t*x*x];
    };
    const tail=(u,v)=>{
      const x=2*u-1;
      return [s*(7+36*v+21*sin(PI*v)+14*x),-v*(96-13*(1-abs(x))+s*10),-15+13*sin(5*v)+7*x*v];
    };
    silk(g,m,loop,166,53,3.6,30,10);
    silk(g,m,tail,32,116,3.6,10,16);
    for(const x of [0,1]){
      trim(g,edge,t=>loop(t,x),2.32,36);
      trim(g,edge,t=>tail(x,t),2.26);
    }
  }
  bead(g,m,[0,0,3],[21,22,19]);
  bead(g,gold(),[0,0,20],[12,12,6]);
  bead(g,pearl(),[0,0,24],[8,8,6],origin,18);
}
function leaf(g,mat,L,w,sweep,serrated=false){
  const blade=(x,v)=>{
    const curl=sin(PI*v);
    const teeth=serrated?1-.052*x*x*(1-cos(tau*12*v)):1;
    return [x*(2+w*pow(curl,.8))*teeth,v*L,sweep*v*v+curl*(13*x*x-10)+x*x*2.3*sin(24*v)];
  };
  const cut=panel(g,mat,serrated?10:14,serrated?48:18,(u,v)=>blade(2*u-1,v),w*2/470,L/470);
  tint(cut,"#b1c3aa","#ffffff",(x,y)=>.26+.65*y/L+.18*cos(x*.12));
  sew(cut,3.3,{steps:3,out:1.5,lining:.88});
  const light=finish("leaf","#aaca7a");
  trim(g,light,t=>blade(0,t*.97),2.25,19);
  for(const s of [-1,1])for(const v of [.12,.26,.4,.54,.68]){
    trim(g,light,t=>blade(s*t*.88,v+.18*t+.04*sin(PI*t)),1.12,7);
  }
}

function tulips(g){
  const p=[-813,733,267],stem=finish("leaf","#61965a"),rose=finish("silk","#bc2856"),pale=finish("paper","#fff1d7");
  // Five separately cut stems twist into the paper collar. They pass through
  // the original grip centre. The folded binding covers their hidden join.
  const root=at(g,origin);root.scale.setScalar(.001);
  const bundle=new T.CatmullRomCurve3([[-631,534,34],[-686,615,116],[-743,659,186],p].map(v=>new T.Vector3(...v)));
  const stalks=[stem,finish("leaf","#458055"),finish("leaf","#7caa54")];
  const cut=finish("leaf","#c9d788");
  for(let j=0;j<5;j++){
    const shoot=t=>{
      const a=tau*j/5+2.8*t,r=16.8+2.1*cos(t*6);
      const o=bundle.getPointAt(t),d=bundle.getTangentAt(t);
      const u=new T.Vector3(1,0,0).cross(d).normalize(),v=d.clone().cross(u);
      return o.addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a)).addScaledVector(d,5*sin(j*8)).toArray();
    };
    const stem=cord(root,stalks[j%3],path(18,shoot),9.8,28);
    const centre=shoot(0);
    const tip=bead(root,cut,centre,[9.8,9.8,2.5],origin,14);
    tip.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),stem.geometry.parameters.path.getTangentAt(0));
  }
  const binding=t=>{
    const d=bundle.getTangentAt(t),o=bundle.getPointAt(t);
    const ax=new T.Vector3(1,0,0).cross(d).normalize(),ay=d.clone().cross(ax);
    return a=>o.clone().addScaledVector(ax,25.5*cos(a)).addScaledVector(ay,25.5*sin(a)).toArray();
  };
  panel(root,rose,34,14,(u,v)=>binding(.52+.19*v)(tau*u),.39,.18,true);
  for(const t of [.525,.702])panel(root,rose,34,3,(u,v)=>{
    const p=binding(t)(tau*u),q=bundle.getPointAt(t);
    return p.map((x,j)=>x+(q.getComponent(j)-x)*v*.24);
  },.39,.015,true);
  for(const t of [.528,.554,.671,.704])trim(root,t===.554||t===.671?thread():ivory(),u=>binding(t)(tau*u),1.7,42);
  const bunch=at(root,p,[.28,-.12,.39]);
  const buds=[
    [-100,164,-20,.43,.08,"#f5525d"],[0,199,-40,.04,-.1,"#ffb928"],
    [98,161,-15,-.43,.04,"#f78b96"],[-49,139,61,.29,.18,"#ff8d49"],
    [53,142,61,-.22,.19,"#df345d"]
  ];
  for(const [x,y,z,a,b,color] of buds){
    cord(bunch,stem,[[0,0,0],[x*.42,y*.58,z*.57],[x,y,z]],8,9);
    const bud=at(bunch,[x,y,z],[b,x*.008,a]);
    // Two whorls of three petals. Use the actual height for the radius,
    // so a short edge tucks into the next petal instead of piercing it.
    bead(bud,stem,[0,5,0],[11,14,11],origin,14);
    const petalMat=finish("petal","#ffffff"),base=new T.Color(color);
    bead(bud,finish("petal",color),[0,59,0],[24,51,24],origin,24);
    for(let i=0;i<6;i++){
      const inner=i%2;
      const petal=at(bud,origin,[0,i*tau/6+.27,0]);
      const f=(u,t)=>{
        const q=2*u-1,e=abs(q);
        const h=119+6*inner-41*e**2.38-13*e**7+3.5*sin(4*i+q*2)+1.3*cos(5*q)+1.5*sin(17*q+i);
        const v=t*h/130,angle=q*(1.24-.083*t)+.28*v;
        const r=6+(44-12.8*inner)*sin(2.62*v)**.72+(4*q+1.8*sin(7*q))*sin(v*PI)
          +3.8*q*t*t+(3.6-2.6*inner)*t**6;
        return [r*sin(angle),t*h,r*cos(angle)];
      };
      const skin=panel(petal,petalMat,20,16,f,.24,.28),colors=[];
      const fade=base.clone().lerp(new T.Color("#fff1c9"),.34);
      for(let j=0;j<=16;j++)for(let k=0;k<=20;k++){
        const v=j/16,e=abs(k/10-1),glow=v**5*(.7+.2*e+.1*sin(5*k))+.11*v**2*(1+cos(2.1*k));
        const c=base.clone().lerp(fade,glow).multiplyScalar(
          .52+.47*sin(v*1.75)+.043*cos((k-10)*2.3)*sin(PI*v));
        colors.push(c.r,c.g,c.b);
      }
      skin.geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      sew(skin,2.6,{steps:3,lining:.92});
    }
  }
  for(const s of [-1,1]){
    leaf(at(bunch,[s*35,47,16],[.21,0,-s*.72]),stem,212,31,20);
    leaf(at(bunch,[s*32,46,-38],[-.23,s*.34,-s*.22]),finish("leaf","#92b054"),223,37,-5);
  }
  // Small cream filler sprigs emerge only in the pockets between buds.
  const gypsophila=finish("petal","#fff6db");
  for(const [x,y,z] of [[-112,181,63],[2,186,106],[116,179,64],[-59,231,-72],[67,221,-69]]){
    const joint=[x*.84,y-49,z*.8];
    cord(bunch,stem,[[0,0,0],[x*.6,y*.6,z*.56],joint],2.4,9);
    bead(bunch,stem,joint,[3.4,3.4,3.4],origin,9);
    for(let i=0;i<5;i++){
      const a=2.4*i,q=[x+15*sin(a),y+16*cos(a),z+5*sin(3*a)];
      cord(bunch,stem,[joint,[(q[0]+joint[0])*.5,q[1]-14,q[2]-3],q],1.16,6);
      const size=5.3+2.1*cos(i*7.4);
      bead(bunch,gypsophila,q,[size,size,size],origin,8);
    }
  }
  // Two offset, fluted paper cuffs. A low V at the front exposes the buds.
  for(const layer of [0,1]){
    const sheet=(u,v)=>{
      const a=tau*(u-.5),wave=cos(6*a+layer*PI);
      const r=34+13*layer+v*(135+14*wave+9*layer);
      const y=v*(157+19*wave-50*cos(a)-38*layer);
      return [r*sin(a),y,r*.75*cos(a)];
    };
    const paper=panel(bunch,layer?printed("paper","#64b6ae","bouquet"):pale,72,14,sheet,layer?4:1.3,layer?.87:.44,true);
    sew(paper,3.6,{steps:3,lining:.94});
    trim(bunch,layer?ivory():gold(),t=>sheet(t,1),2.4,108);
    if(layer)trim(bunch,thread(),t=>sheet(t,.945),1.24,108);
  }
  bead(bunch,rose,[0,2,0],[53,22,44]);
  bow(at(bunch,[0,6,50],[0,0,-.19]),rose,ivory());
}

function hydrangea(g){
  const p=[-944,897,353],leafM=finish("leaf","#4d9271");
  const root=stalk(g,leafM,p,21);
  const head=at(root,p,[-.07,-.13,.59]);
  for(const s of [-1,1]){
    leaf(at(head,[0,-186,0],[.12,-.27*s,-s*1.15]),leafM,182,53,67,true);
  }
  bow(at(head,[0,-191,37],[0,0,-.32]),finish("silk","#ffd79b"),thread());
  const colors=["#8fbfff","#9c7add","#6879d8","#c59aea","#6ccde0"];
  bead(head,finish("petal","#636cba"),origin,[141,140,141],origin,26);
  // Fibonacci spacing keeps the four-lobed florets even over the whole dome.
  const count=43;
  // Stagger a second, lower set in the spaces between the full blooms.
  // Enough radial separation keeps neighbouring petals from cutting through.
  for(const lower of [true,false])for(let i=0;i<count;i++){
    const y=1-2*(i+.5)/count,r=sqrt(1-y*y),a=i*2.399963+(lower?2.87:0);
    const n=new T.Vector3(r*sin(a),y,r*cos(a));
    const flower=at(head,n.clone().multiplyScalar((lower?140:161)+2.5*sin(37*i)).toArray());
    flower.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);
    flower.rotateZ(i*.883+(lower?.39:0));
    if(!lower)bead(flower,finish("petal","#8799bd"),[0,0,-14],[6,6,20],origin,6);
    flower.rotateX(.065*sin(13*i));
    flower.scale.setScalar((lower?.92:.829)+.034*sin(4*i));
    const c=new T.Color(colors[(i*7+Math.floor(y*2+3)+(lower?2:0))%colors.length]);
    if(lower)c.multiplyScalar(.78);
    const base=c.clone().multiplyScalar(.6);
    const tip=c.clone().lerp(new T.Color("#fff5fa"),.23+.18*abs(sin(57*i)));
    for(let j=0;j<4;j++){
      const petal=at(flower,origin,[0,0,j*PI/2]);
      const shape=(u,v)=>{
        const h=1-cos(PI*v),angle=tau*u,r=sin(PI*v),x=r*sin(angle);
        const curl=2.7*sin(8*x+j)*r*r+1.9*cos(4*x)*r;
        return [x*(17+7*h),27*h-2*h*x*x+1.1*h*sin(8*x),6*h+6*x*x+5*r*cos(angle)-2.2*x+curl];
      };
      tint(panel(petal,finish("petal","#ffffff"),lower?7:14,lower?5:9,shape,.183,.15,true),base,tip,
        (x,y)=>.13+.81*(y/57)**1.18+.12*cos(.37*x)*sin(y*.059));
      if(!lower&&j===i%4&&i%3!==1){
        const pos=shape(1/14,6/9);pos[2]+=.68;
        const r=3.8+1.42*cos(5*i);
        bead(petal,finish("glaze","#ccf2fc"),pos,[r,r*.94,r*.78],origin,9);
      }
    }
    bead(flower,finish("petal","#fff6d5"),[0,0,7],[9,9,8],origin,9);
    for(let j=0;j<3;j++){
      const a=tau*j/3;
      bead(flower,finish("petal","#ffd673"),[4.2*sin(a),4.2*cos(a),14],[4,4,4],origin,6);
    }
  }
}

function pinwheel(g){
  const p=[-939,901,359];
  const root=stalk(g,finish("maple","#dca264"),p,18,undefined,[[.78,2.1],[.8,3.8],[.94,2.6]]);
  const hub=at(root,p,[-.16,-.12,.18]);
  const accents=["#e64959","#f5b631","#31aea3","#417bc2"];
  const edge=ivory();
  for(const s of [-1,1]){
    const ribbon=(u,v)=>{
      const x=2*u-1;
      return [s*(103*v+33*sin(5*v)+16*x),-v*(251+s*20-16*abs(x)),-27+21*sin(8*v)+10*x*v];
    };
    silk(hub,finish("silk",s<0?accents[0]:accents[2]),ribbon,33,283,5,8,24);
    for(const u of [0,1])trim(hub,thread(),v=>ribbon(u,v),2.75,30);
  }
  // A corner of each square rolls back to the rivet. The opposing edge
  // remains straight, so the blades keep an open scoop in profile.
  accents.forEach((c,i)=>{
    const blade=at(hub,origin,[0,0,PI*.5*i]);
    const fabric=printed("paper",c,"pinwheel");
    const flap=(u,v)=>{
      const roll=sin(PI*u),lift=1-cos(PI*u);
      const outer=[-87+236*u,88+62*u-6*roll,7+23*u];
      const inner=[-88*roll,85*roll,44*lift+6];
      return outer.map((k,j)=>inner[j]+(k-inner[j])*v);
    };
    const bladeFace=panel(blade,fabric,36,16,flap,1.36,.86);
    shade(bladeFace,(x,y,z,i)=>.74+.22*(Math.floor(i/37)/16)+.04*cos(i%37*.19));
    sew(bladeFace,3.8,{steps:3,out:1.9,lining:.82});
    trim(blade,edge,t=>flap(t,0),2.65,44);
    trim(blade,edge,t=>flap(t,1),2.65,38);
    trim(blade,gold(),t=>flap(.02+.94*t,.94),2.27,44);
    for(let j=0;j<4;j++){
      const p=flap(.56+j*.09,.72);
      bead(blade,pearl(),p,[5.3,5.3,5.3],origin,10);
    }
  });
  const face=at(hub,[0,0,96]);
  for(let i=0;i<8;i++){
    const petal=at(face,origin,[0,0,i*PI/4]);
    bead(petal,finish("glaze","#fff5d9"),[0,32,0],[16,30,13],origin,22);
  }
  bead(face,gold(),[0,0,10],[31,31,17],origin,22);
  bead(face,finish("enamel","#ffb327"),[0,0,18],[23,23,15],origin,24);
  for(let i=0;i<9;i++)bead(face,gold(),[15*sin(tau*i/9),15*cos(tau*i/9),29],[2.1,2.1,2.1],origin,8);
  bead(face,gold(),[0,0,32],[7,7,3],origin,14);
  bead(hub,gold(),[0,0,-16],[26,26,9],origin,22);
  put(hub,new T.TorusGeometry(18,2.6,8,32),thread(),[0,0,-23]);
  bead(hub,finish("enamel","#257a7d"),[0,0,-24],[12,12,5],origin,24);
  trim(hub,ivory(),u=>[(u-.5)*15,(u-.5)*7,-28.3],1.48,4);
  // The brass axle and painted mounting washer are visible from the side.
  put(hub,new T.CylinderGeometry(8,8,111,16),gold(),[0,0,39],[PI/2,0,0]);
}

function koi(g){
  const p=[-754,1089,293];
  const root=stalk(g,finish("enamel","#25415e"),p,16,[-727,774,230],[[.76,2.6],[.78,1.6],[.936,2.2],[.95,3.4]]);
  const azure=finish("silk","#176e90"),red=finish("silk","#e04442"),orange=finish("silk","#ff933d"),cream=ivory();
  const pole=at(root,p,[.19,0,.1]);
  bead(pole,gold(),origin,[26,17,26]);
  bead(pole,finish("enamel","#d9352b"),[0,23,0],[30,27,30],origin,24);
  bead(pole,gold(),[0,47,0],[12,11,12],origin,16);
  put(pole,new T.TorusGeometry(30,2.4,8,28),gold(),[0,23,0],[PI/2,0,0]);
  const fish=at(root,[-807,925,361],[.02,-.08,.05]);
  for(const s of [-1,1]){
    cord(fish,cream,[[0,s*64,0],[36,98+44*s,-28],[61,161,-69]],4,9);
  }
  for(let j=0;j<3;j++){
    const ribbon=(u,v)=>{
      const x=2*u-1;
      return [-318*v,135+21*sin(8*v+j*.7)+x*10+j*28,-78+29*sin(7*v)+x*8];
    };
    const pennant=(u,v)=>{
      const [x,y,z]=ribbon(u,v);
      return [x,y-160,z+74];
    };
    silk(pole,[azure,cream,red][j],pennant,26,322,3,6,36);
    trim(pole,thread(),v=>pennant(1,v),1.67,38);
    for(const v of [.947,.967])trim(pole,thread(),u=>pennant(u,v),1.72,7);
  }
  // Inflated tapered windsock. The stitched scallops and cheek patches are
  // cut on the changing body radius so both faces follow the belly's swell.
  const body=(a,t,d=0)=>{
    const r=67+34*sin(PI*t)-38*t;
    return [-267*t,10*sin(5*t)+(r+d)*sin(a),18*sin(6*t)+(r*.87+d)*cos(a)];
  };
  const panelAt=(m,first,last,d)=>{
    const face=panel(fish,m,54,20,(u,v)=>body(tau*u,first+v*(last-first),d),1,.6,true);
    sew(face,5,{steps:3,lining:.73});
  };
  panelAt(red,0,1,0);
  panelAt(azure,.33,.95,4);
  panelAt(orange,.264,.37,8);
  const band=(t,m,r,d)=>cord(fish,m,path(35,u=>body(u*tau*35/36,t,d)),r,44,true);
  band(0,cream,8,0);
  band(.075,thread(),3,1);
  band(.262,cream,5,8);
  band(.38,cream,5,8);
  band(.909,orange,7,4);
  // Gold buttonholes hold the bridle. Paired indigo and turquoise silk
  // patches sit just proud of the base and tuck under the scalloped thread.
  for(const s of [-1,1]){
    const atLip=body(s*PI/2,.029,1);
    put(fish,new T.TorusGeometry(8.1,2,7,24),gold(),atLip,[PI/2,0,0]);
    bead(fish,azure,atLip,[5.8,2,5.8],origin,14);
    const fold=t=>body(PI/2+.66*s*(t-.5),.104+.046*sin(PI*t),.54);
    trim(fish,thread(),fold,1.54,14);
  }
  const indigo=finish("silk","#214977"),aqua=finish("silk","#279c9f");
  for(let i=0;i<4;i++)for(let j=0;j<8;j++){
    const scallop=(u,v)=>body((j+(i%2)*.5+u)*PI/4,.381+.12*i+.103*sin(PI*u)*v,5.45+1.28*v);
    tint(panel(fish,(i+j)%2?indigo:aqua,14,5,scallop,.19,.1),"#7bb3c5","#ffffff",(_,y,z,k)=>(k/15)*.18);
    const f=u=>body((j+(i%2)*.5+u)*PI/4,.381+.12*i+.104*sin(PI*u),8);
    trim(fish,i%2?cream:thread(),f,3.1,16);
    bead(fish,cream,body((j+(i%2)*.5+.5)*PI/4,.416+.12*i,6.9),[4,4,4],origin,7);
  }
  for(const s of [-1,1]){
    const eye=at(fish,body(s===1?.19:PI-.19,.166),[-.19,s===1?0:PI,0]);
    bead(eye,cream,origin,[31,31,12],origin,22);
    bead(eye,gold(),[0,0,8],[23,23,9],origin,18);
    bead(eye,finish("glass","#101d38"),[0,0,15],[18,18,7],origin,24);
    bead(eye,pearl(),[6,6,21],[5,5,2]);
    bead(eye,pearl(),[-5,-5,21],[2.5,2.5,1.6]);
    const fin=(u,v)=>[-97-55*v-23*u,-29-51*v+28*u,18+s*(66+34*v+9*sin(PI*u))];
    silk(fish,orange,fin,36,90,7);
    for(const u of [.18,.48,.78])trim(fish,cream,v=>fin(u,v),4,9);
    trim(fish,thread(),u=>fin(u,1),4,9);
  }
  const tail=(u,v)=>{
    const q=u*2-1;
    return [-252-v*(64+45*q*q),-9+q*(28+62*v),-9+v*(39*sin(4*v)+14*cos(q*11))];
  };
  silk(fish,red,tail,166,122,9,32,14);
  trim(fish,cream,t=>tail(t,1),5.3,38);
  for(let i=1;i<=7;i++)trim(fish,orange,v=>tail(i/8,v*.94),5);
  const spine=(u,v)=>body(PI/2,.36+.47*u+v*.08,4+pow(sin(PI*u),.5)*v*31);
  silk(fish,orange,spine,121,58,8);
  trim(fish,red,t=>spine(t,1),3);
  for(let i=1;i<8;i++)trim(fish,thread(),v=>spine(i/8,v),4.5,6);
  for(const s of [-1,1]){
    const f=u=>body(s>0?-.35+u*.51:PI+.35-u*.51,.193+.034*sin(PI*u),4);
    trim(fish,thread(),f,1.8,16);
  }
}

function butterfly(g){
  const p=[-938,915,328],teal=finish("enamel","#126562"),silkBlue=printed("silk","#c9eee0","ripples");
  const root=stalk(g,teal,[-835,762,361],18,[-775,705,272],[[.72,2],[.74,3.1],[.89,2.3],[.905,2.4]]);
  const fan=at(root,p,[-.12,-.14,.33]);
  const rim=(r,z,m,d)=>{
    const pts=Array.from({length:54},(_,i)=>[r*cos(tau*i/54),r*sin(tau*i/54),z]);
    cord(fan,m,pts,d,76,true);
  };
  const surface=bead(fan,silkBlue,origin,[190,190,15],origin,64);
  const {position,uv}=surface.geometry.attributes;
  // Radially shaded silk, with the same grain across the two stretched faces.
  for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)*1.64,position.getY(i)*1.64);
  tint(surface,"#7bc9c4","#fffdf3",(x,y)=>1-.92*(x*x+y*y)**2);
  rim(187,0,teal,13);
  rim(198,0,gold(),3);
  bead(fan,gold(),[48,-181,0],[24,21,19],[0,0,.29],24);
  bead(fan,teal,[48,-181,0],[20,17,21],[0,0,.29],24);
  for(const side of [-1,1]){
    rim(179,side*11,gold(),2.15);
    const face=at(fan,origin,[0,side===1?0:PI,0]);
    stitch(face,ivory(),u=>[168*sin(tau*u),168*cos(tau*u),8],59,2);
    const rose=finish("silk","#e24465"),peach=finish("silk","#ffae75");
    const silkGold=thread(),dark=finish("silk","#523250");
    const insect=at(face,[-6,19,19],[0,0,.32*side]);
    for(const s of [-1,1]){
      const wing=at(insect,origin,[0,-.22*s,0]);
      for(const upper of [false,true]){
        const sample=(u,v)=>{
          const x=v*(upper?109:86)*(.63+.37*sin(PI*u))+(upper?1:1.28)*v**3*(3.8*cos(6*PI*u)+7*u*u);
          const y=upper?11+v*(4+97*u)-13*v*v*sin(PI*u):-7-v*(10+69*u)-9*v*v*sin(PI*u);
          return [s*x,y,4+9*sin(PI*v)*sin(PI*u)+4*v*cos(PI*u)];
        };
        const m=upper?rose:peach;
        const layer=panel(wing,m,24,12,sample,.22,.28);
        tint(layer,"#9d5f86","#fff8c9",(x,y)=>.16+.86*abs(x)/103+.067*sin(.21*y));
        sew(layer,9,{steps:3,out:4,lining:.86});
        const stitchAt=(u,v)=>{
          const p=sample(u,v);
          p[2]+=5;
          return p;
        };
        trim(wing,silkGold,u=>stitchAt(u,1),3.2,22);
        for(const u of [0,1])trim(wing,silkGold,v=>stitchAt(u,v),2.8);
        for(const u of [.24,.52,.78]){
          trim(wing,ivory(),v=>stitchAt(u,.23+.59*v),2.1);
          trim(wing,silkGold,v=>stitchAt(u-.05,.3+.44*v),1.2);
          bead(wing,pearl(),stitchAt(u,.82),[5.8,5.8,5.8],origin,14);
        }
      }
      const antenna=[[0,37,4],[s*9,60,7],[s*28,79,9]];
      cord(insect,dark,antenna,2.4,14);
      bead(insect,silkGold,antenna[2],[6,6,6]);
    }
    bead(insect,dark,origin,[12,56,12],origin,20);
    for(const y of [-17,-6,5])bead(insect,gold(),[0,y,12],[3.2,3.2,2.7]);
    bead(insect,silkGold,[0,41,9],[13,14,11]);
    const branch=t=>{
      const x=233*t-118,y=-82-45*sin(2.6*t);
      return [x,y,1.3+15*sqrt(1-(x*x+y*y)/(190*190))];
    };
    trim(face,teal,branch,4,22);
    for(const t of [.165,.33,.59,.805]){
      const [x,y,z]=branch(t);
      for(const s of [-1,1])bead(face,finish("silk","#549e79"),[x+s*4,y+8,z+1],
        [4.3,13.2,3.5],[0,0,-s*.64],9);
    }
    for(const t of [.08,.25,.45,.72,.92]){
      const flower=at(face,branch(t),[0,0,t*31]);
      const scale=t===.25||t===.72?.61:1;
      flower.scale.setScalar(scale);
      for(let i=0;i<5;i++){
        const petal=at(flower,origin,[0,0,tau*i/5]);
        bead(petal,finish("silk","#fff2d3"),[0,15,4],[10,14,6]);
      }
      bead(flower,rose,[0,0,11],[10,10,7]);
    }
  }
  const knot=[-810,727,324];
  cord(root,gold(),[[-834,749,352],knot,[-798,724,311]],6.1,12);
  const tassel=at(root,knot,origin);
  cord(tassel,teal,[[0,0,0],[-49,-40,20],[-91,-26,20],[-129,-58,31]],6,21);
  const drop=at(tassel,[-129,-58,31],[0,0,-.14]);
  bead(drop,gold(),origin,[20,16,20]);
  bead(drop,teal,[0,-26,0],[24,22,24]);
  bead(drop,gold(),[0,-48,0],[19,11,19]);
  for(let j=0;j<28;j++){
    const a=j*tau/28;
    trim(drop,j%7===0?thread():finish("silk",j%3?"#dc3659":"#ff6c55"),v=>[
      (10+23*v)*cos(a+.8*v),-52-v*(110+8*sin(a*5)),(10+19*v)*sin(a+.8*v)+30*v*v
    ],3.65,14);
  }
}

export const garden={tulips,koi,pinwheel,hydrangea,butterfly};

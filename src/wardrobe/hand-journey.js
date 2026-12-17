// Five miniature carry pieces, in thousandths of the bind-pose scene unit.
// The crown of each handle passes through the lower padding of Mitten L.
import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {cloth,put,loft} from "./tailor.js";
import {printed} from "./hand-prints.js";
import {finish,tint} from "./hand-materials.js";
import {panel,sew} from "./sewing.js";

const {sin,cos,PI}=Math,turn=2*PI,front=[PI/2,0,0],both=[-1,1];
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
const brass=()=>finish("brass","#f3c271");
const ivory=()=>finish("silk","#ffedca");
function group(parent,p,rot=[0,0,0]){
  const g=new T.Group();
  g.position.set(...p);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}
function carry(g){
  const item=group(g,[-.881,.355,.218],[-.11,-.225,-.375]);
  item.scale.setScalar(.001);
  return item;
}
function cushion(g,mat,p,size,rot,n=14){
  const mesh=put(g,new T.SphereGeometry(1,n,Math.max(6,n*.64|0)),mat,p,rot);
  mesh.scale.set(...size);
  return mesh;
}
function block(g,mat,p,size,r,rot,steps=1){
  const box=new RoundedBoxGeometry(...size,steps,r);
  if(mat.name.startsWith("hand/leather/")){
    const uv=box.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*size[0]/190,uv.getY(i)*size[1]/190);
  }
  return put(g,box,mat,p,rot);
}
function disk(g,mat,p,r,h,rot=front,n=24){
  return put(g,new T.CylinderGeometry(r,r,h,n),mat,p,rot);
}
function ring(g,mat,p,r,t,rot,n=32){
  return put(g,new T.TorusGeometry(r,t,10,n),mat,p,rot);
}
function cord(g,mat,pts,r,k=pts.length*3,closed=false,n=8){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),closed);
  if(closed)k=Math.max(2*pts.length,k);
  const geo=new T.TubeGeometry(path,k,r,n,closed);
  if(!closed){
    const idx=Array.from(geo.index.array),end=k*(n+1);
    for(let i=1;i<n-1;i++)idx.push(0,i,i+1,end,end+i+1,end+i);
    geo.setIndex(idx);
  }
  // Rushes, cord and leather take their grain from the length of a strand.
  const uv=geo.attributes.uv,length=path.getLength(),unit=mat.name.startsWith("hand/leather/")?211:358;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*length/unit,uv.getY(i)*turn*r/unit);
  return put(g,geo,mat);
}
function hoop(g,mat,ends,r,grip,sewn=false){
  const [x,h,z]=ends;
  const path=[[-x,h,z],[-x-9,h+58,z-4],[-x*.75,271,-27],
    [-49,318,-72],[25,340,-99],[83,345,-105],[139,316,-78],
    [x+5,h+63,z-14],[x,h,z]];
  cord(g,mat,path,r,56,false,20);
  if(grip){
    const spine=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
    const wrap=points(19,u=>spine.getPointAt(.387+.34*u*19/18).toArray());
    cord(g,grip,wrap,r+3.5,32,false,20);
    if(sewn){
      const thread=ivory(),rim=r+3.45;
      const line=(t,s)=>{
        const q=spine.getPointAt(t),v=spine.getTangentAt(t);
        const side=new T.Vector3(0,0,1).cross(v).normalize();
        const normal=v.clone().cross(side);
        return q.addScaledVector(normal,.81*rim).addScaledVector(side,.586*s*rim).toArray();
      };
      for(const s of both)for(let i=0;i<21;i++)
        cord(g,thread,[i+.11,i+.74].map(j=>line(.389+.336*j/21,s)),1.18,2,false,5);
    }
    for(const t of [.388,.726]){
      const ferrule=ring(g,brass(),spine.getPointAt(t).toArray(),r+1.5,2.65);
      ferrule.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),spine.getTangentAt(t));
    }
  }
}
// Inset sheet with real perforations and a bevel into each bore.
// Both the shower rose and the speaker reveal a recessed backing at oblique angles.
function perforate(g,face,inside,back,radius,holes,z){
  const circle=(r,cx,cy,count)=>points(count,t=>new T.Vector2(cx+r*cos(t*turn),cy+r*sin(t*turn)));
  const plate=new T.Shape(circle(radius,0,0,72));
  for(const [x,y,r] of holes){
    plate.holes.push(new T.Path(circle(r,x,y,12).reverse()));
    put(g,new T.CylinderGeometry(r,r*.79,2.4,12,1,true,PI/2),inside,[x,y,z-1.2],front);
  }
  const punched=new T.ShapeGeometry(plate),{position,uv}=punched.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)/(2*radius),position.getY(i)/(2*radius));
  put(g,punched,face,[0,0,z]);
  disk(g,back,[0,0,z-3.8],radius,3,front,72);
}
function outline(w,h,r){
  // Rounded rectangle, on the face or rotated into a strap.
  return points(32,(_,i)=>{
    const q=(i/8)|0,a=(q+(i%8)/7)*PI/2;
    return [(q===0||q===3?1:-1)*(w-r)+r*cos(a),(q<2?1:-1)*(h-r)+r*sin(a)];
  });
}
function daisy(g,p,scale,rot,petal,centre,n=8){
  const bloom=group(g,p,rot);
  bloom.scale.setScalar(scale);
  for(let i=0;i<n;i++){
    const a=i*turn/n;
    cushion(bloom,petal,[17*sin(a),17*cos(a),0],[7.8,15.8,6],[.04,.14,-a],10);
  }
  cushion(bloom,centre,[0,0,6],[12,12,8],undefined,14);
}

function suitcase(root){
  const g=carry(root),gold=brass(),cream=ivory();
  const suede=finish("leather","#378e89"),teal=finish("leather","#18565b"),cocoa=finish("leather","#80412d");
  const tan=finish("leather","#c97d43"),edge=finish("leather","#572e20"),sun=finish("leather","#f7995a");
  block(g,suede,[0,0,0],[423,275,182],38,undefined,5);
  block(g,teal,[0,0,-6],[425,278,29],14,undefined,3);
  for(const z of [-19,7])cord(g,edge,outline(211,137,38).map(p=>[...p,z]),3,40,true);
  hoop(g,cocoa,[130,136,0],14,tan,true);
  // A sprung brass clasp bridges the lid and base. Pin, keyway and
  // retaining screws are separately visible when the case turns.
  const lock=group(g,[0,139,-4],[-PI/2,0,0]);
  block(lock,edge,[0,0,0],[72,59,5],2);
  block(lock,gold,[0,0,3],[67,54,6],3);
  block(lock,cocoa,[0,4,6],[33,31,4],2);
  block(lock,gold,[0,7,9],[28,35,5],2.5);
  disk(lock,cocoa,[0,6,12],4.3,2,front,18);
  cord(lock,cocoa,[[0,6,12],[0,-3,12]],2.1,1);
  for(const x of [-26,26])for(const y of [-16,16]){
    disk(lock,edge,[x,y,6],3.2,1.7,front,14);
    cord(lock,gold,[[x-2,y-1,7],[x+2,y+1,7]],.65,1);
  }
  disk(lock,gold,[0,-15,8],6.4,43,[0,0,PI/2],24);
  for(const x of [-14,14])ring(lock,cocoa,[x,-15,8],6.4,.94,[0,PI/2,0],20);
  for(const z of [-91,91])for(const s of both){
    const side=group(g,[0,0,z],[0,z<0?PI:0,0]);
    cord(side,teal,[[-163,115*s,-3.2],[0,115*s,-3.2],[163,115*s,-3.2]],2.75,10);
    for(let i=0;i<25;i++){
      const x=i*8.32-100;
      cord(side,tan,[[x,109*s,-1.36],[x+4.9,109*s,-1.36]],.94,1,false,5);
    }
  }
  for(const s of both){
    const x=s*131;
    block(g,cocoa,[x,0,0],[44,284,191],18,undefined,2);
    block(g,tan,[x,0,0],[35,287,195],16,undefined,2);
    block(g,gold,[x,148,0],[50,18,56],8,undefined,2);
    for(const t of both)disk(g,edge,[x,157,t*19],3,2,[0,0,0],10);
    for(const sign of both){
      const face=group(g,[x,0,sign*98],[0,sign<0?PI:0,0]);
      for(const side of both)for(let i=0;i<13;i++){
        const X=side*10.5,y=-108+i*18;
        const z=97.5-16+Math.sqrt(16**2-(Math.abs(X)-1.5)**2)-98+.38;
        cord(face,cream,[[X,y-5,z],[X,y+5,z]],1.42,1,false,6);
      }
      // Edge caps roll from the lid across the end and around the back.
      block(g,cocoa,[s*180,sign*106,0],[77,77,190],30,undefined,4);
      for(const d of both){
        const cap=group(g,[s*180,sign*106,d*95],[0,d>0?0:PI,0]);
        for(const [x,y] of [[-11,-11],[12,-9],[-9,12]]){
          const pin=[s*d*x,sign*y,-.35];
          cushion(cap,gold,pin,[3.92,3.92,2.65],undefined,12);
          cord(cap,edge,[[pin[0]-1.9,pin[1]-.53,2],[pin[0]+1.9,pin[1]+.53,2]],.64,1,false,5);
        }
      }
      if(sign>0){
        block(face,cocoa,[0,39,0],[32,73,8],4);
        block(face,edge,[0,-65,0],[41,18,8],3.5);
        block(face,tan,[0,-65,3],[43,13,8],3);
        for(const y of [-69,-61])cord(face,cream,[[-17,y,6.8],[17,y,6.8]],.83,1,false,5);
        cord(face,gold,outline(23,22,7).map(([a,b])=>[a,b+47,5]),4.8,28,true);
        cord(face,gold,[[0,47,4],[0,52,11],[0,71,5]],3,7);
        for(const y of [17,-8,-31]){
          const d=y>0?4:.4;
          disk(face,edge,[0,y,d],3.1,1.4,front,14);
          ring(face,gold,[0,y,d+.6],3.35,.85,undefined,14);
        }
      }
    }
  }
  // A sewn scenic patch with a raised snowy summit and a little sunset.
  const badge=group(g,[-31,-1,93],[0,0,-.1]);
  badge.scale.setScalar(1.15);
  disk(badge,cream,[0,0,0],59,6,front,40);
  disk(badge,finish("linen","#8bc7dc"),[0,0,4],52,5,front,48);
  for(let j=0;j<34;j++){
    cord(badge,tan,[j,j+.52].map(i=>[55*cos(i*turn/34),55*sin(i*turn/34),3]),1.14,1,false,4);
  }
  disk(badge,sun,[19,20,7],13,3);
  const peak=(x,y,r,z,mat)=>{
    const shape=new T.Shape();
    shape.moveTo(x-r,y);
    shape.lineTo(x,y+r*1.32);
    shape.lineTo(x+r,y);
    shape.closePath();
    put(badge,new T.ExtrudeGeometry(shape,{depth:z-4,bevelSize:1.5,bevelThickness:1,bevelSegments:2}),mat,[0,0,6]);
  };
  peak(-10,-22,33,7,teal);
  peak(-10,6,12,11,cream);
  peak(18,-23,24,12,suede);
  peak(18,-2,8,15,cream);
  const pine=finish("silk","#135149");
  ring(badge,gold,[0,0,5],51,1.42,undefined,64);
  for(const [x,y,k] of [[-34,-22,1],[-26,-22,.77],[37,-21,.62]]){
    const conifer=group(badge,[x,y,13]);
    conifer.scale.setScalar(k);
    cord(badge,pine,[[x,y+3,6],[x,y+3,13]],1.5,1);
    for(let i=0;i<3;i++){
      const h=i*5,w=6-i;
      cord(conifer,pine,[[-w,h,0],[0,h+9,0],[w,h,0]],1.94,7,false,6);
    }
    cord(conifer,pine,[[0,0,0],[0,21,0]],1.52,1);
  }
  for(const [x,y] of [[-19,28],[-4,32]]){
    cord(badge,teal,[[x-5,y+2,7],[x,y-1,7],[x+5,y+2,7]],1.07,6,false,6);
  }
  for(let i=0;i<3;i++){
    const y=-28-i*6,w=32-i*5;
    const stream=points(28,t=>[w*(2*t-1),y+1.35*sin(turn*t*2.5+i*.8),6.8]);
    cord(badge,i===1?teal:cream,stream,1.55,29);
  }
  const rear=group(g,[0,0,-92],[0,PI,0]);
  block(rear,cocoa,[0,43,0],[118,46,9],4);
  for(const side of both)disk(rear,gold,[side*45,43,5],4,3,front,12);
  const seal=group(rear,[0,43,5]);
  block(seal,cream,[0,0,0],[72,31,3],1.5);
  cord(seal,gold,outline(39,17,4).map(([x,y])=>[x,y,1]),1.84,42,true);
  // A tiny addressed envelope in the rear leather label holder.
  cord(seal,tan,[[-33,13,1.65],[0,-4,1.65],[33,13,1.65]],1.55,18);
  disk(seal,finish("glaze","#be4133"),[0,-4,3],6.1,3,front,24);
  for(const s of both){
    const hinge=group(rear,[s*66,-109,1]);
    block(hinge,cocoa,[0,0,0],[53,36,7],3);
    block(hinge,gold,[0,0,4],[45,31,5],2);
    disk(hinge,gold,[0,5,8],5.4,52,[0,0,PI/2]);
    for(const x of [-14,14])disk(hinge,edge,[x,-8,7],2.75,2,front,12);
  }
  cord(g,edge,[[121,185,-10],[157,181,18],[127,150,87],[82,105,111],[111,164,66],[121,185,-10]],3.6,26);
  const tag=group(g,[65,68,111],[.03,.07,-.40]);
  block(tag,sun,[0,0,0],[60,102,10],5,undefined,2);
  cord(tag,cream,outline(25,46,6).map(p=>[...p,5]),1.14,40,true,5);
  ring(tag,gold,[0,39,5],6,2.7);
  disk(tag,cocoa,[0,39,5],4,2);
  daisy(tag,[0,-8,5],.74,[0,0,0],cream,gold,6);
}

function basket(root){
  const g=carry(root),honey=finish("wicker","#c58240"),straw=finish("wicker","#f1c67e");
  const walnut=finish("leather","#984e28"),grass=finish("leaf","#639340"),cream=ivory();
  const sun=finish("petal","#ffb922"),red=finish("fruit","#e33823");
  const point=(a,v,b=0)=>[(168+41*v+b)*sin(a),-112+168*v,(94+32*v+b)*cos(a)];
  // Paired woven rushes cross in opposite phases on adjacent courses.
  loft(g,walnut,[[-114,0,0],[-112,166,92],[56,207,124],[56,195,111],[18,185,101],[15,0,0]],1,64);
  // The folded canvas lining rises at the inside of the rim and dips below
  // the fruit. Leave the wicker visible from below and around the sides.
  const liner=(u,v)=>{
    const a=-turn*u,r=1+.019*v*cos(17*a),tuck=3*sin(11*a)+2*sin(23*a);
    return [195*v*r*sin(a),27+31*v**5+v*tuck,112*v*r*cos(a)];
  };
  const lining=panel(g,finish("linen","#ffe4b1"),112,15,liner,2.3,.5,true);
  tint(lining,"#eac8ac","#ffffff",(x,y)=>.15+(y-25)*.025);
  cord(g,cream,points(96,u=>liner(u,1)),3.4,140,true,6);
  for(let i=0;i<7;i++){
    const v=(i+.5)/7;
    cord(g,i%2?honey:straw,points(84,u=>point(u*turn,v,3+4.8*cos(u*turn*14+PI*i))),10.8,140,true,9);
  }
  for(let j=0;j<28;j++){
    const a=j*turn/28;
    cord(g,honey,points(9,v=>point(a,v*9/8,2-5*cos(PI*(j+7*v*9/8-.5)))),7.8,16,false,6);
  }
  for(const v of [0,1]){
    cord(g,honey,points(48,u=>point(turn*u,v,4)),14,56,true,10);
    cord(g,straw,points(160,u=>{
      const p=point(turn*u,v,4+13.7*cos(turn*u*24));
      p[1]+=13.7*sin(turn*u*24);
      return p;
    }),3.5,240,true,6);
  }
  hoop(g,honey,[199,43,-4],13,walnut,true);
  for(const s of both){
    cushion(g,walnut,[s*207,47,0],[20,31,25]);
    cushion(g,straw,[s*224,47,0],[7,12,12]);
  }
  // A bias-folded napkin turns over the basket lip. The lower corner hangs free.
  const fold=(u,v)=>{
    const a=(u-.5)*1.13+.2,x=228*sin(a);
    const t=v*PI/2;
    const fall=Math.max(0,1-1.94*v)**2*(56+54*(1-Math.abs(2*u-1)));
    return [x-18*v,75-fall+13*sin(t)+3*cos(u*15),
      (148+4*cos(16*u))*cos(a)-106*v**3+7*cos(t)];
  };
  const check=cloth("#e84e48","check","#fff8db");
  sew(panel(g,check,32,16,fold,.43,.32),5,{steps:3});
  cord(g,cream,points(24,u=>fold(24*u/23,0)),2.4,32);
  for(let j=0;j<25;j++)cord(g,cream,[j+.03,j+.62].map(x=>fold(x/25,.034)),1.24,2,false,5);
  // A scalloped, picot-edged cotton hem runs around the pointed napkin.
  const pearl=finish("silk","#fff9e6");
  for(let j=0;j<19;j++){
    const edge=points(9,t=>{
      const x=t*9/8;
      const p=fold((j+x)/19,0);
      return [p[0],p[1]-6*sin(PI*x),p[2]+1.4*sin(PI*x)];
    });
    cord(g,pearl,edge,1.69,10,false,6);
  }
  function leaf(parent,p,rot,scale){
    const blade=group(parent,p,rot);blade.scale.setScalar(scale);
    const cut=(u,v)=>{
      const q=2*u-1,d=sin(PI*v)**.8;
      return [q*(1+17*d),56*v,9*v*v+d*(6*q*q+1.6*sin(7*v))];
    };
    tint(sew(panel(blade,grass,8,12,cut,.12,.24),3.3,{steps:3,lining:.9}),"#b4c279","#fff7a6",(x,y)=>.1+.012*y+.1*cos(.43*x));
    const vein=finish("leaf","#c1dd74");
    cord(blade,vein,points(13,t=>cut(.5,t)),1.29,16,false,6);
    for(const s of both)for(const v of [.22,.4,.58])cord(blade,vein,points(5,t=>cut(.5+s*t*.45,v+.21*t)),.69,6,false,5);
  }
  const fruit=(x,y,z,r,color,a)=>{
    const apple=group(g,[x,y,z],[.1,.03,a]);
    const peel=panel(apple,color,36,22,(u,v)=>{
      const a=u*turn,b=PI*(v-.5),w=r*cos(b)*(1+.074*sin(b)+.024*cos(a*5));
      return [w*sin(a),r*(.98*sin(b)-.195*Math.max(0,sin(b))**12),w*.97*cos(a)];
    },1,.52,true);
    tint(peel,"#ffb87a","#ffffff",(x,y,z)=>.58+.29*y/r+.16*sin((x-z)*.032));
    cord(apple,walnut,[[0,.76*r,0],[4,1.11*r,0],[13,1.23*r,0]],4,7);
    leaf(apple,[4,1.07*r,0],[-.76,.13,1.17,'ZXY'],.96);
  };
  fruit(-39,95,29,65,red,.18);
  fruit(64,82,-9,58,finish("fruit","#ffab2f"),-.34);
  fruit(14,70,-73,48,red,-.09);
  // Dusty blue fruit peeks through the daisies, both sides of the basket.
  const blueberry=finish("fruit","#5a6497"),calyx=finish("fruit","#2c335c");
  for(const [x,y,z] of [[-96,81,70],[-69,86,85],[-90,105,78],[67,84,70],[95,83,63],[84,102,55],[-97,79,-61],[-81,81,-35],[-77,65,-85],[-89,98,-60]]){
    const berry=group(g,[x,y,z],[-.74+.22*sin(x),z>0?0:PI,.34*cos(y),'YXZ']);
    tint(cushion(berry,blueberry,[0,0,0],[17,16,17],undefined,18),"#6d628e","#fff4ff",(_,y,z)=>.58+.31*z+.22*y);
    disk(berry,calyx,[0,0,16.7],4,1.65,front,13);
    cord(berry,blueberry,points(20,t=>{
      const a=turn*t,r=4.6+1.2*cos(5*a);
      return [r*cos(a),r*sin(a),16.54+.71*cos(5*a)];
    }),1.46,28,true,6);
  }
  const petal=finish("petal","#fff6d7");
  for(const s of both){
    const spray=group(g,[s*131,60,0],[0,s*.5,-s*.32]);
    for(const d of both)cushion(spray,grass,[d*17,29,d*16],[23,69,16],[d*.75,0,-d*.58]);
    leaf(spray,[-4,17,4],[-.21,-.08,.56],1.87);
    daisy(spray,[0,50,43],1.32,[-.56,0,.1],petal,sun);
    daisy(spray,[-16,93,0],1.08,[-1.1,.27,.1],petal,sun);
    daisy(spray,[6,46,-46],1,[-.47,PI,.06],petal,sun);
  }
}

function lantern(root){
  const g=carry(root),gold=brass(),sun=finish("brassThread","#ffcf63"),jade=finish("glaze","#39a18a");
  const red=finish("silk","#cf1d28"),berry=finish("enamel","#941829");
  const satin=printed("lampsilk","#ffffff","peonies");
  const shadeAt=(a,t,b=0)=>{
    const volume=(.97-.038*cos(12*a))*Math.pow(cos(t),.74);
    return [(181*volume+b)*sin(a),37+136*sin(t),(156*volume+b)*cos(a)];
  };
  const globe=panel(g,satin,144,44,(u,v)=>shadeAt(turn*(u-.5),2.45*(v-.5)),6,1.74,true);
  tint(globe,"#85071f","#ee2f19",(x,y,z)=>.74-.63*((y-37)/136)**2-.18*cos(12*Math.atan2(x/181,z/156)));
  for(let j=0;j<12;j++)
    cord(g,sun,points(28,u=>shadeAt(turn*j/12,2.40*(28*u/27-.5),3)),2.8,28);
  for(const s of both)for(const [h,w] of [[.887,1.55],[.96,1.15]]){
    cord(g,sun,points(96,u=>shadeAt(turn*u,s*h,1.5)),w,120,true,6);
  }
  // The embroidered border follows each individual silk pleat.
  for(const side of both)for(let j=0;j<12;j++){
    const wave=t=>shadeAt(turn*(j+t)/12,side*(.863-.167*sin(t*PI)**.8),2);
    cord(g,sun,points(17,t=>wave(t*17/16)),1.94,25,false,7);
    const pos=wave(.5);
    cushion(g,gold,pos,[4.6,4.6,4.6],undefined,10);
    const petal=group(g,shadeAt(turn*(j+.5)/12,side*.782,2),[-side*.64,turn*(j+.5)/12,0,'YXZ']);
    cushion(petal,sun,[0,0,0],[4.3,7.2,3.8],undefined,10);
  }
  // Turned brass caps sandwich both raw silk edges.
  for(const s of both){
    const cap=group(g,[0,120*s+37,0],[s<0?PI:0,0,0]);
    loft(cap,berry,[[-3,0,0],[-3,89,76],[5,93,79],[10,88,75],[19,66,57],
      [31,61,52],[33,0,0]],1,40);
    for(const [y,r] of [[3,90],[13,77],[29,62]]){
      const rim=ring(cap,gold,[0,y,0],r,5,front,40);
      rim.scale.y=.86;
    }
    for(let i=0;i<16;i++){
      const a=i*turn/16;
      cushion(cap,gold,[66*sin(a),21,56*cos(a)],[3.3,4,3.3],undefined,8);
    }
  }
  // Cloud scrolls frame five-petal plum blossoms on the two broad faces.
  for(const s of both){
    const side=group(g,[0,37,0],[0,s===1?0:PI,0]);
    for(const d of both){
      const scroll=[[0,-44],[31,-41],[51,-24],[68,-22],[80,-27],[79,-40],
        [64,-44],[51,-34],[48,-14],[61,6],[84,18],[95,38]];
      cord(side,sun,scroll.map(([x,y])=>{
        const a=Math.asin(x/171),t=Math.asin(y/136);
        const p=shadeAt(a*d,t,6);
        return [p[0],y,p[2]];
      }),3.2,38);
      cushion(side,gold,[85*d,29,128],[10,19,9],[0,.52*d,-d*.34]);
    }
    const lotus=group(side,[0,5,153]);
    for(let j=0;j<5;j++){
      const a=turn*(j+.5)/5;
      cushion(lotus,finish("silk","#f88d48"),[27*sin(a),27*cos(a),-1],[11.4,25,7],[.09,.08,-a],16);
    }
    daisy(side,[0,5,153],1.64,[0,0,0],sun,berry,5);
    for(let j=0;j<10;j++){
      const a=turn*j/10;
      cushion(lotus,gold,[13*sin(a),13*cos(a),18],[2.65,2.65,2.45],undefined,9);
    }
    cushion(side,gold,[0,5,174],[9,9,7]);
  }
  const tassel=cord(g,finish("silk","#971432"),[[-57,184,0],[-61,258,-39],[-26,318,-74],[46,343,-105],
    [106,337,-99],[109,290,-68],[53,184,0]],9,54,false,14);
  const threadPath=tassel.geometry.parameters.path;
  const frames=threadPath.computeFrenetFrames(288,false);
  for(const offset of [0,PI]){
    const braid=points(289,(_,i)=>{
      const a=offset+turn*19*i/288;
      return threadPath.getPointAt(i/288).addScaledVector(frames.normals[i],8.3*cos(a)).addScaledVector(frames.binormals[i],8.3*sin(a)).toArray();
    });
    cord(g,offset?red:sun,braid,offset?2.4:1.55,336,false,6);
  }
  for(const s of both){
    const knot=group(g,[0,s>0?189:-117,0]);
    for(const d of both)
      cord(knot,red,[[0,0,8],[d*23,12,8],[d*37,5,0],[d*29,-10,-2],[0,0,3]],6,16);
    cushion(knot,jade,[0,0,11],[16,16,15]);
  }
  disk(g,gold,[0,-136,0],21,14,[0,0,0]);
  for(let i=0;i<26;i++){
    const a=turn*i/26;
    cord(g,i%4?red:sun,[[13*sin(a),-139,13*cos(a)],[18*sin(a),-166,18*cos(a)],
      [-8+25*sin(a),-215+5*sin(7*a),25*cos(a)]],3.68,11);
  }
  cushion(g,red,[-3,-177,0],[21,37,21]);
  ring(g,gold,[0,-151,0],19,4,front);
  ring(g,gold,[0,-158,0],19.8,1.4,front);
}

function watering(root){
  const g=carry(root),blue=finish("glaze","#79c6d9"),lagoon=finish("enamel","#3486a5");
  const petal=finish("glaze","#ffa396"),black=finish("glass","#231734"),white=finish("glaze","#fff4d6"),gold=brass();
  tint(cushion(g,blue,[12,0,0],[161,129,121],undefined,56),
    "#9dcbdc","#ffffff",(x,y)=>.71+.41*y-.07*x);
  // Open fill port and rounded lip, nestled between the ears.
  loft(g,lagoon,[[88,65,62,61],[136,58,55,61],[143,68,64,61],
    [152,64,61,61],[153,52,49,61],[120,49,47,61]],1,44);
  ring(g,blue,[61,148,0],60,9,front,56);
  ring(g,gold,[61,139,0],62,1.94,front,56);
  disk(g,finish("glass","#185472"),[61,127,0],50,4,[0,0,0],52);
  // Recess the water surface below the lip. Two curved highlights hug the
  // meniscus, so the mouth has visible depth when viewed from above.
  const water=finish("glass","#48b4be");
  tint(panel(g,water,48,10,(u,v)=>[61+49*v*sin(turn*u),129.7+1.73*v**8,47*v*cos(turn*u)],1,1,true),
    "#285783","#cbfff6",(x,y,z)=>.37-.006*z+.08*cos(.068*x));
  for(const [t,r,k] of [[.62,39,.9],[3.84,32,.76]]){
    cord(g,finish("glint","#d7faff"),points(22,u=>[61+r*sin(u*k+t),130,r*cos(u*k+t)]),1.2,24);
  }
  hoop(g,lagoon,[120,78,-26],18,blue);
  for(const s of both){
    const h=s<0?80:103;
    const socket=group(g,[s*121,h,-26],[0,0,-s*.135]);
    loft(socket,lagoon,[[-43,22,22],[-18,25,25],[-10,24,24],[3,21,21],[7,18,18],[7,0,0]],1,40);
    ring(socket,gold,[0,3,0],21,2.3,front,40);
  }
  for(const s of both){
    const ear=group(g,[51,11,s*108],[0,s<0?PI:0,0]);
    cushion(ear,lagoon,[0,0,0],[79,89,31],[0,0,-s*.24],38);
    cushion(ear,blue,[-3*s,4,9],[73,82,30],[0,0,-s*.24],40);
    cushion(ear,petal,[0,5,25],[53,60,19],[0,0,-s*.24],38);
    // A painted gold pinstripe follows the domed ear, flanked by ivory dots.
    const filigree=a=>{
      const x=61*sin(a),y=5+68*cos(a),b=s*.24;
      const u=((x+3*s)*cos(b)-(y-4)*sin(b))/73,v=((x+3*s)*sin(b)+(y-4)*cos(b))/82;
      return [x,y,9.55+30*Math.sqrt(Math.max(0,1-u*u-v*v))];
    };
    cord(ear,gold,points(50,t=>filigree(t*turn)),1.55,64,true);
    for(let i=0;i<12;i++)cushion(ear,white,filigree(i*turn/12),[2.65,2.65,2.5],undefined,8);
    // A low porcelain relief. Place each decal on the pink dome so the
    // outside petals and the small sprays never float above the ear.
    const local=(x,y,d=0)=>{
      const a=.24*s,X=x*cos(a)-(y-5)*sin(a),Y=x*sin(a)+(y-5)*cos(a);
      return [x,y,25+d+19*Math.sqrt(Math.max(0,1-(X/53)**2-(Y/60)**2))];
    };
    const periwinkle=finish("glaze","#169594");
    const rosette=group(ear,local(0,13),[-.071,0,.12*s]);
    for(let j=0;j<8;j++){
      const a=turn*j/8;
      const petal=cushion(rosette,white,[16*sin(a),16*cos(a),-.4],[7.65,15,3.8],[-.12,0,-a,'ZXY'],15);
      tint(petal,"#ffe6b5","#ffffff",(_,y)=>.45+.44*y);
    }
    cushion(rosette,gold,[0,0,3.1],[11.9,11.9,5.4],undefined,19);
    const sprig=t=>local(58*t-29,-12-11*sin(t*PI),.35);
    cord(ear,periwinkle,points(24,u=>sprig(u*24/23)),1.45,26);
    for(const d of both){
      cushion(ear,periwinkle,local(d*14,-25,.56),[5,10,2.9],[.19,d*.16,-.99*d],13);
      cushion(ear,white,local(d*32,-6,.5),[3.52,3.52,2.7],undefined,11);
      cushion(ear,white,local(d*36,4,.5),[2.19,2.19,1.9],undefined,10);
    }
    const cheek=group(g,[-86,13,s*93],[0,s>0?-.59:PI+.59,0]);
    cushion(cheek,black,[0,5,0],[13,16,10],undefined,24);
    cushion(cheek,white,[-3,11,9],[4,4,2]);
    cushion(cheek,white,[4,1,9],[1.94,1.94,1.7]);
    cushion(cheek,petal,[s*4,-27,-1],[20,10,5],[.26,0,0]);
    for(const x of [-78,100]){
      const foot=group(g,[x,-99,s*44]);
      loft(foot,blue,[[-36,0,0],[-36,36,36],[-32,40,40],[-29,42,42],[31,38,38],[31,0,0]],1,38);
      ring(foot,lagoon,[0,-26,0],39,4,front,38);
      for(const dx of [-1,0,1])cushion(foot,white,[dx*15,-17,s*(dx===0?40:36)],[6,7,4],undefined,10);
    }
  }
  // The rising, tapered trunk and its watering rose share the same tangent.
  const trunk=new T.CatmullRomCurve3([[-105,-13,0],[-151,-32,0],[-206,-29,0],
    [-234,7,0],[-242,55,0],[-255,83,0]].map(p=>new T.Vector3(...p)));
  const sweep=(u,v,b=0)=>{
    const p=trunk.getPoint(v),d=trunk.getTangent(v),a=u*turn,r=27+30*(1-v)**2+b;
    return [p.x+r*d.y*sin(a),p.y-r*d.x*sin(a),p.z+r*cos(a)];
  };
  panel(g,blue,52,50,sweep,.54,.42,true);
  for(const v of [.44,.56,.68])
    cord(g,lagoon,points(28,u=>sweep(u,v,1)),2.5,32,true,7);
  const rose=group(g,[-252,78,0],[.21,0,.45]);
  loft(rose,lagoon,[[-14,27,27],[-8,31,31],[8,50,50],[18,53,53],[22,0,0]],1,36);
  ring(rose,white,[0,17,0],50,5,front,40);
  const shower=group(rose,[0,23,0],[-PI/2,0,0]),nozzles=[];
  for(const [r,n] of [[0,1],[16,6],[32,12]])for(let i=0;i<n;i++){
    const a=i*turn/n;
    nozzles.push([r*sin(a),r*cos(a),4.3]);
  }
  perforate(shower,gold,finish("brass","#80512f"),black,46.5,nozzles,3.4);
  cord(g,blue,[[159,30,0],[193,6,0],[194,-38,5],[178,-57,7]],9,18);
  cushion(g,lagoon,[175,-60,8],[18,28,14],[0,0,-.64]);
  daisy(g,[-46,116,40],1.03,[-.51,-.23,0],white,gold);
}

function radio(root){
  const g=carry(root),pink=finish("enamel","#df6856"),blush=finish("enamel","#faad8b");
  const pearl=finish("glaze","#fff0c7"),brown=finish("vinyl","#4d2b2a"),copper=finish("brass","#ba6956");
  const gold=brass(),teal=finish("glass","#14686d"),champagne=finish("brass","#fadd9d");
  block(g,pink,[0,0,0],[424,266,158],44,undefined,4);
  block(g,blush,[0,0,54],[398,240,65],31,undefined,3);
  cord(g,pearl,outline(186,108,32).map(p=>[...p,82]),4,54,true);
  cord(g,gold,outline(180,102,30).map(p=>[...p,85.55]),1.25,56,true,6);
  hoop(g,copper,[136,127,-8],11,pearl);
  // Piano keys stand proud of a recessed top plate. A dark groove remains
  // between their crowns even when the radio is seen at thumbnail scale.
  block(g,copper,[0,135,0],[159,11,48],5);
  block(g,brown,[0,140,0],[150,5,39],2.5);
  for(let i=0;i<5;i++){
    const x=(i-2)*29,selected=i===1,h=selected?142:146;
    block(g,i===0?teal:pearl,[x,h,0],[25,14,32],4,undefined,2);
    cord(g,i===0?pearl:gold,[[x-6.5,h+7,6],[x+6.5,h+7,6]],1.1,1);
  }
  for(const s of both){
    block(g,gold,[s*136,134,-8],[45,18,39],9);
    block(g,brown,[s*126,-135,0],[68,23,85],10);
  }
  const dial=group(g,[88,49,88]);
  block(dial,pearl,[0,0,0],[150,66,15],7,undefined,2);
  tint(block(dial,teal,[0,0,8],[136,52,10],5,undefined,3),"#86a7c2","#ffffff",(_,y)=>.46+y/55);
  cord(dial,gold,outline(67,25,5).map(p=>[...p,10.5]),1.6,44,true);
  panel(dial,printed("enamel","#ffffff","dial"),2,2,(u,v)=>[128*(u-.5),44*(v-.5),13.1]);
  // Bezel and a convex, clear glass lens over the sliding dial pointer.
  cord(dial,gold,outline(64.6,22.6,3).map(([x,y])=>[x,y,13.3]),1.52,44,true,7);
  panel(dial,finish("crystal","#dafaff"),32,12,(u,v)=>{
    const x=2*u-1,y=2*v-1;
    return [64.5*x,22.5*y,13.5+9.2*(1-x*x)*(1-y*y)];
  });
  cord(dial,pink,[[17,-19,15],[17,20,15]],2.8,1);
  cushion(dial,gold,[17,-10,18],[4,4,2.5]);
  for(const s of both){
    const knob=group(g,[88+37*s,-41,87],[0,0,s*.47]);
    disk(knob,copper,[0,0,4],32,10);
    disk(knob,pearl,[0,0,15],26,19,front,48);
    for(let j=0;j<26;j++){
      const x=26*sin(j*turn/26),y=26*cos(j*turn/26);
      cord(knob,gold,[[x,y,9],[x,y,21]],1.1,1,false,6);
    }
    ring(knob,gold,[0,0,22],24,3.5);
    disk(knob,blush,[0,0,25],19,4);
    cord(knob,brown,[[0,8,28],[0,19,28]],2.7,1);
  }
  for(const s of both){
    const dial=group(g,[88+37*s,-41,87]);
    for(let i=0;i<13;i++){
      const a=(i-6)*.337,r=i%3?36:35;
      cord(dial,copper,[[r*sin(a),r*cos(a),0],[(i%3?39:42)*sin(a),(i%3?39:42)*cos(a),0]],1.22,1,false,5);
    }
    disk(dial,pearl,[0,0,27],5,2);
    const slider=group(g,[88+s*36,-90,87]);
    const glyph=s<0?brown:copper;
    if(s<0){
      cord(slider,glyph,[[-7,-4,0],[-7,4,0],[6,8,0],[6,-1,0]],1.45,9);
      for(const x of [-7,6])cushion(slider,glyph,[x-3,x<0?-5:-2,0],[4.6,3.3,1.67],[0,0,.4],10);
    }else{
      for(let i=-2;i<=2;i++)cord(slider,glyph,[[5*i,-3-2*i,0],[5*i,3+2*i,0]],1.4,1,false,6);
    }
  }
  const cone=group(g,[-84,0,87]);
  disk(cone,copper,[0,0,1],93,12,front,56);
  ring(cone,gold,[0,0,8],89,6,undefined,56);
  const holes=[];
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
    const x=i*10+(j%2)*5,y=j*9;
    if(x*x+y*y>73**2||x*x+y*y<24**2)continue;
    holes.push([x,y,3.55]);
  }
  perforate(cone,champagne,copper,finish("mesh","#472728"),83,holes,13);
  ring(cone,pearl,[0,0,12],81,2.5,undefined,72);
  disk(cone,gold,[0,0,15],24,5);
  ring(cone,pearl,[0,0,19],21,3);
  disk(cone,teal,[0,0,18],17,5);
  daisy(cone,[0,0,21],.42,[0,0,0],pearl,gold,6);
  const aerial=group(g,[-155,124,-41],[.07,0,.36]);
  cushion(aerial,gold,[0,3,0],[18,18,18]);
  for(let i=0;i<3;i++){
    disk(aerial,champagne,[0,35+64*i,0],7-i*1.5,66,[0,0,0],14);
    ring(aerial,copper,[0,65+64*i,0],7-i*1.5,2,front,14);
  }
  cushion(aerial,gold,[0,202,0],[14,14,14]);
  const rear=group(g,[0,0,-80],[0,PI,0]);
  block(rear,copper,[0,-49,0],[188,48,7],3);
  block(rear,pink,[0,-49,4],[181,41,6],3);
  block(rear,copper,[0,-37,8],[46,12,5],2.45);
  for(let i=-2;i<=2;i++)cord(rear,pearl,[[i*6,-40,10],[i*6,-34,10]],1.07,1);
  for(let i=-6;i<=6;i++)cord(rear,copper,[[16*i,12,0],[16*i,68-2*Math.abs(i),0]],4.5,1);
  for(const s of both)for(const t of both){
    disk(rear,gold,[s*149,t*71,0],6,4);
    cord(rear,brown,[[s*149-3,t*71-1,2],[s*149+3,t*71+1,2]],.95,1,false,5);
  }
}

export const journey={suitcase,basket,lantern,watering,radio};

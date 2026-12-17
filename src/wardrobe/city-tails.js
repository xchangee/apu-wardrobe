import * as T from "three";
import {loosePart} from './city-swing.js';
import {cloth,loft,put,tube} from "./tailor.js";
import {sew,wrapUV} from "./sewing.js";

// A stuffed pattern piece, narrowed at the root. Each ring shares its
// vertices all around, including the reverse, with a single pole at each end.
export function lobe(g,mat,start,end,radius,depth,bow,dye,steps=24){
  const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z;
  const length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
  const positions=[],uv=[],faces=[],colors=[];
  function surface(t,u,v){
    const fullness=2*Math.sqrt(t*(1-t));
    const across=(.59+.72*t)*radius*fullness*u;
    return [x+t*dx+nx*across,y+t*dy+ny*across,
      z+t*dz+bow*4*t*(1-t)+depth*fullness*v];
  }
  const add=(t,u,v)=>{
    const p=surface(t,u,v);
    positions.push(...p);
    uv.push(t*length*1.4,(nx*(p[0]-x)+ny*(p[1]-y))*1.4+.4);
    const light=(.71+.29*T.MathUtils.smoothstep(t,0,.56))*(.94+.06*Math.abs(v));
    const color=dye(t,v*2*Math.sqrt(t*(1-t)));
    colors.push(color.r*light,color.g*light,color.b*light);
  };
  const count=24;
  add(0,0,0);
  for(let j=1;j<steps;j++){
    const t=.5-.5*Math.cos(Math.PI*j/steps);
    for(let i=0;i<count;i++){
      const a=2*Math.PI*i/count;
      add(t,Math.cos(a),Math.sin(a));
      const u=1+(j-1)*count+i,v=1+(j-1)*count+(i+1)%count;
      if(j===1)faces.push(0,v,u);
      else faces.push(u-count,v-count,u,u,v-count,v);
      if(j===steps-1)faces.push(u,v,1+(steps-1)*count);
    }
  }
  add(1,0,0);
  const mesh=new T.BufferGeometry();
  mesh.setIndex(faces);
  mesh.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  mesh.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  mesh.computeVertexNormals();
  put(g,mesh,mat);
  return surface;
}

function gull(g,basis){
  const grey=cloth("#a69faa","felt"),tip=new T.Color("#393034").multiplyScalar(2.6);
  const dye=t=>new T.Color(0xffffff).lerp(tip,T.MathUtils.smoothstep(t,.713,.758));
  for(const side of [-1,1]){
    const [x,y,z]=basis(side*2.04,.69,-.045);
    const first=g.children.length;
    // Each shorter feather overlaps the one below it. The tips turn
    // upward and slightly away from the shoulders.
    for(const [w,h,d,r] of [[.935,-.092,-.225,.094],[1.065,.029,-.205,.106],[1.129,.168,-.18,.107]]){
      lobe(g,grey,[x,y,z],[w*side,y+h,d],r,.068,-.067,dye,32);
    }
    loosePart(g,first,'wing',[x,y,z],[side*1.10,y+.082,-.18]);
  }
}

function fins(g,row,basis,bottom,top){
  const red=row.n===330;
  const mat=cloth(red?"#ffbc90":row.dye,red?"felt":"fleece");
  const thread=cloth("#ffd37a","lace");
  const scarlet=new T.Color(1,.083,.035),coral=new T.Color(1,.515,.4);
  const dye=(t,v)=>red?scarlet.clone().lerp(coral,1-T.MathUtils.smoothstep(Math.abs(v),.47,.58)):new T.Color(0xffffff);
  const [x,y,z]=basis(1.88,.124/(top-bottom)+.107,-.048);
  for(const side of [-1,1]){
    const end=[x+(red?.455:.408)+(side>0?.038:0),y+side*(red?.177:.174),z-(side>0?.052:.013)];
    const first=g.children.length;
    const fin=lobe(g,mat,[x,y,z],end,red?.122:.101,red?.056:.081,.035,dye,34);
    if(red){
      for(const lean of [-.46,.18]){
        const line=Array.from({length:10},(_,i)=>{
          const t=.19+i*.073,u=side*lean*t;
          return fin(t,u,Math.sqrt(1-u*u)+.016);
        });
        tube(g,thread,line,.0042);
      }
    }
    loosePart(g,first,'fin',[x,y,z],end);
  }
}

function scaleSleeves(g){
  const edge=cloth("#ffb149","felt");
  const dye=(t,v)=>new T.Color(1,.078,.022)
    .lerp(new T.Color(1,.53,.175),T.MathUtils.smoothstep(t,.21,.95))
    .lerp(new T.Color(1,.87,.57),1-T.MathUtils.smoothstep(Math.abs(v),.33,.47));
  for(const side of [-1,1]){
    for(const [x,y,z,bow] of [[.838,.782,.167,.103],[.702,.706,.292,.073],[.536,.655,.333,.047]]){
      lobe(g,edge,[.383*side,.949,.261],[x*side,y,z],.112,.045,bow,dye);
    }
  }
}

export function addTails(g,row,basis,bottom,top){
  if(row.n===344)gull(g,basis);
  if(row.n===157||row.n===173||row.n===329){
    const long=row.n===173;
    const white=cloth('#fae3c8','felt'),tip=cloth('#393833','felt');
    const warm=(t,v)=>new T.Color(1,.981,.952).multiplyScalar(.868+.132*t);
    for(const s of [-1,1]){
      if(long){
        for(let j=0;j<3;j++){
          for(let i=0;i<5-j;i++){
            const start=basis(s*(2.327-.133*i),.83-.037*i,.021);
            const width=.817+.047*i-.116*j,height=.371+.097*i+.116*j;
            lobe(g,white,start,[s*width,height,-.356+.036*j],.084,.032,-.046,warm,17);
          }
        }
      }else{
        for(let j=0;j<2;j++)for(let i=0;i<5;i++){
          const start=basis(s*(.599+.214*i),.927+.007*i,.005);
          const end=[s*(.536+.073*i-j*.02),.746+.018*i+.079*j,.355-.067*i+.046*j];
          lobe(g,j?white:tip,start,end,.062,.025,.048,warm,17);
          g.children.at(-1).userData.shoulderTrim='feather';
        }
      }
    }
  }
  if(row.n===120){
    const white=cloth('#fff1da','felt');
    for(const s of [-1,1]){
      const root=basis(2.328*s,.681,-.026);
      const first=g.children.length;
      for(let j=0;j<4;j++){
        const high=1.003-.097*j;
        lobe(g,white,root,[s*(.939-.047*j),high,-.259-j*.016],.104,.052,-.023,
          (t,v)=>new T.Color(1,.99,.968).multiplyScalar(.912+.083*t),27);
      }
      loosePart(g,first,'wing',root,[s*.905,.862,-.28]);
    }
  }
  if(row.n===330||row.n===337)fins(g,row,basis,bottom,top);
  if(row.n===330)scaleSleeves(g);
}

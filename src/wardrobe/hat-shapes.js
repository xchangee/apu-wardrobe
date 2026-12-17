import {markTrim} from './head-trim.js';
import * as T from "three";
import {box,put} from "./tailor.js";
import {panel,sew} from "./sewing.js";

const tau=2*Math.PI, {sin,cos,abs}=Math;
const smooth=T.MathUtils.smoothstep;

// A shallow roll at the sides of each miniature brim.
export function seat(a,y,rise=0){
  return y+rise*sin(a)**2*(1+.56*cos(a))*(1-smooth(y,2.062,2.467));
}

export function textile(parent,mat,n,m,point,tileU=1,tileV=1,loop=true){
  return panel(parent,mat,n,m,point,tileU,tileV,loop);
}
export function dashes(parent,thread,n,at,r=.0026){
  for(let i=0;i<n;i++){
    const line=new T.LineCurve3(new T.Vector3(...at((i+.11)/n)),new T.Vector3(...at((i+.79)/n)));
    put(parent,new T.TubeGeometry(line,1,r,6),thread);
  }
}

export function crown(parent,mat,profile,{segments=96,patternU=1,patternV=1,rise,shape,rows,padding,arc=false}={}){
  const path=new T.CatmullRomCurve3(profile.map(row=>new T.Vector3(...row)));
  const at=(u,t)=>{
    const a=tau*(u-.5),{x:y,y:rx,z:rz}=arc?path.getPointAt(t):path.getPoint(t);
    const p=[rx*sin(a),seat(a,y,rise),rz*cos(a)];
    return shape?shape(p,a,t):p;
  };
  const piece=textile(parent,mat,segments,rows||4*(profile.length-1),at,patternU,patternV);
  if(padding)sew(piece,padding,{radial:true});
  return at;
}

// Cross-sections through the padded, pinched wings and the two folded tails.
export function ribbon(parent,mat,pos,scale,rotation,tails=true){
  const group=new T.Group();
  group.position.set(...pos);group.rotation.set(...rotation);group.scale.setScalar(scale);
  parent.add(group);
  for(const sign of [-1,1]){
    for(const tail of (tails?[true,false]:[false])){
      const wing=new T.Group();
      group.add(wing);
      wing.rotation.z=tail?-.82*sign:sign*.07;
      wing.position.z=tail?-.015:0;
      wing.scale.x=sign;
      textile(wing,mat,40,28,(u,t)=>{
        const a=tau*u,c=cos(a),s=sin(a);
        const edge=Math.sqrt(Math.max(0,1-smooth(t,.83,1)**2));
        const h=(tail?.046+.064*t:.047+.09*sin(1.65*t))*edge;
        const d=(tail?.021:.028+.052*sin(1.95*t))*edge;
        const x=(tail?.311:.323)*t+.01-(tail?.029*abs(s):.021*s*s)*t;
        return [x,-h*s,d*c*(1-.69*(1-t)*cos(5.7*s))+.013*sin(3.2*t)+(tail?.037:-.037)*t*t];
      },.77,.46);
      markTrim(group,group.children.length-1,[sign*.03,0,wing.position.z],
        [sign*(tail?.215:.319),tail?-.229:.022,tail?.022:-.034],tail?'ribbon':'wing');
    }
  }
  const knot=box(group,mat,[0,0,.026],[.119,.153,.131],.043);
  const uv=knot.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.24*uv.getX(i),.24*uv.getY(i));
}

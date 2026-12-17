// Set-in city sleeve. The cardigan is the reference for the shoulder line,
// the hang of the cuff, and the ease at the palm. Hand centres are
// measured from the lamb's Mitten L/R and Milk plush meshes. Units match GLB.
import {panel} from './sewing.js';
import {shade} from './tailor.js';
import * as T from 'three';
const {PI,sin,cos,abs,sqrt,hypot,max,min,floor,exp}=Math;
const tau=2*PI,mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const sx=sin(.536),sy=cos(.536);
const X=.641,Y=.686,Z=.059;
const sectionTypes={
  // Reach, clearance at the forearm, extra depth, fullness, facing width.
  cap:     [ .004,.001,.003,.003,.041],
  short:   [ .012,.003,.004,.005,.049],
  straight:[ .021,.005,.008,.003,.052],
  wide:    [ .030,.019,.019,.004,.060],
  bell:    [ .047,.026,.030,.004,.072],
  puff:    [ .011,.002,.005,.012,.051],
  long:    [ .042,.006,.008,.004,.068],
  petal:   [ .024,.010,.009,.009,.060],
  print:   [ .017,.005,.011,.006,.051],
  fur:     [ .026,.014,.014,.008,.064],
  balloon: [ .021,.004,.008,.015,.055]
};

// Extend only the top of an occupied armscye up under the hood. The
// grain can then start high and fall on the same line as the knit top.
export function atShoulder([x,y,z]){
  const rise=smooth((y-.792)/.174)*smooth((abs(x)-.312)/.145)*
    (1-smooth((abs(z-.056)-.065)/.245));
  const under=smooth((abs(x)-.445)/.047)*(1-smooth((abs(z-.052)-.083)/.094))
    *smooth((y-.564)/.053)*(1-smooth((y-.624)/.07));
  return [x,y+.076*rise+.012*under,z];
}

// A small side dart beneath the set-in sleeve. The side seam falls back
// into the original hem and does not pull the central print out of shape.
export function underarm(x,y,z,allowance=0){
  const h=abs(z);
  const w=smooth((y-.397)/.117)*(1-smooth((y-.762)/.14))*(1-smooth((h-.211)/.076))
     *smooth((abs(x)-.345)/.065);
  if(!w)return x;
  const limit=.503+.013*(1-smooth((y-.584)/.056))+.046*(1-smooth((y-.462)/.112))
    -.021*smooth((y-.653)/.101)-.061*(h/.271)**3.37+allowance
    +.022*smooth((h-.133)/.08)*smooth((y-.588)/.081)*(1-smooth((y-.71)/.083));
  const v=abs(x)-limit;
  const shell=limit+Math.tanh(v*18)*.003;
  return Math.sign(x)*mix(abs(x),shell,w);
}

export function openingLoop(opening){
  const ring=opening.map(({xyz,x,y})=>({xyz,a:(Math.atan2(-x,y)+tau)%tau})).sort((p,q)=>p.a-q.a);
  const cols=ring.length;
  const point=u=>{
    const raw=((u%1)+1)%1*cols,j=floor(raw)%cols,t=raw-floor(raw);
    const a=ring[j],b=ring[(j+1)%cols];
    return a.xyz.map((v,k)=>mix(v,b.xyz[k],t));
  };
  return {cols,point};
}

export function setIn(g,opening,s,style,depth,body,cuff,{id=0,fur=false,returnDepth=depth}={}){
  const {cols,point}=openingLoop(opening);
  const [top,ease,extra,volume,width]=sectionTypes[style];
  const puffed=style==='puff'||style==='balloon';
  const gauge=min(.031,max(.018,depth*.64));
  const turn=fur?.735:.803;
  const phase=id*.041+s*.13;
  // Axis D points from shoulder to paw. R and Z describe a measured
  // elliptical section normal to D. The underarm end is slightly longer
  // than the outside. Both the forearm and the lining pass through it.
  function around(u){
    const a=tau*u,c=cos(a),z=s*sin(a),f=.5+.5*c;
    // Match the slant of the cardigan cuff to the mitten axis. The
    // underside turns before the upper edge to clear the side seam.
    const scallop=style==='petal'?.005*cos(6*a)*smooth(f/.36):0;
    const near=(1-f)**2.25;
    const run=mix(.021+.42*top,top-.009,f)+.0011*sin(3*a+.32)+scallop-.007*z*z;
    const band=mix(width+(fur?.012:0),.016+.095*top,(1-f)**2.71);
    const outer=.157+.47*(gauge-.018)+ease;
    const lower=.138+.30*(gauge-.018);
    const radius=mix(outer,lower,near);
    const natural=(.0014*sin(7*a+phase)+.0011*sin(3*a-.66))*(1-.69*near);
    const b=.205+gauge*.45+extra;
    function at(t,l=0,d=0){
      const h=run+band*(t-1)+d;
      const R=c*(radius+natural+l*(1-.54*near)+.001*(1-t)*(1-near));
      return [s*(X+sx*h+sy*R),Y-sy*h+sx*R,
        Z+z*(b+natural+l+.002*(1-t))+.014*z*z];
    }
    return {a,c,z,f,band,at};
  }
  const tip=fur?.0048:.0022;
  const bulge=t=>tip*t*t*(3-2*t)+(fur?.009:.0048)*sin(t*PI);
  const C=(u,t,lift=0)=>t<0?shape(u,turn+t*(1-turn),lift):around(u).at(t,bulge(t)+lift);

  // A long smooth fall from shoulder to the finished cuff. The cap
  // follows the shoulder instead of turning back on itself at the edge.
  const arc=(v0,v1,v2,v3,t)=>{
    const w=1-t;
    return w*w*w*v0+3*w*w*t*v1+3*t*t*w*v2+t*t*t*v3;
  };
  const shape=(u,t,lift=0,inside=false)=>{
    const {a,c,z,f,at}=around(u);
    if(t>=turn){
      const v=(t-turn)/(1-turn);
      return at(v,inside?-gauge:lift+bulge(v));
    }
    const q=point(u),r=t/turn,b=sin(PI*r);
    const k=inside?returnDepth/max(.01,hypot(q[0],q[2])):0;
    const x=s*q[0]*(1-k),y=q[1],zz=q[2]*(1-k);
    const [p,e,d]=at(0,inside?-gauge:0);
    const inner=(1-f)**3;
    const full=1-inner;
    const release=smooth((c+.96)/1.57);
    const reach=s*p-x;
    const R=mix(.014,max(.053,.372*reach),release);
    const rise=release*(-.015-.051*c);
    if(inside){
      const innerX=arc(x,mix(x+.024,.552+.069*c,full),s*p-.026,s*p,r);
      const innerY=arc(y,mix(y+.048,.799+.092*c,full),e+.031+.018*full,e,r);
      const innerZ=arc(zz,mix(zz,.068+.181*z,full),d+.009*z*full,d,r);
      return [s*innerX,innerY,innerZ];
    }
    const ax=x+R,ay=y+rise-.005;
    const az=mix(zz,d,.24)+.029*z;
    const bx=s*p-mix(.004,.069,full);
    const by=e+.009+.064*full;
    const bz=d+.011*z*full;
    const x0=arc(x,ax,bx,s*p,r),y0=arc(y,ay,by,e,r),z0=arc(zz,az,bz,d,r);
    const gathered=[471,479,480].includes(id)?.006*cos(14*a+.227*b)*b*b:0;
    const tuck=[470,477,531].includes(id)?.006*abs(sin(7*a+4.83*t)*sin(7*a-4.83*t))**.8*b*b:0;
    const pleat=.0036*sin(6*a+1.7*t+phase)+.0029*sin(9*a-.8*t);
    const raise=lift+(1-.51*smooth((c-.25)/.64))*smooth((c+.77)/.44)*full*((volume+pleat)*b*b+gathered+tuck
      +(puffed?.006:0)*sin(13*a+1.04*r)*b*b*exp(-(((r-.715)/.261)**2))
      -.002*sin(r*PI)*exp(-(((r-.927)/.057)**2)));
    return [s*(x0+sy*raise*c),y0+sx*raise*c,z0+raise*z];
  };
  const rows=puffed?21:18;
  // The facing, reverse and sleeve shell share the same perimeter.
  // There is no second sleeve end buried underneath a floating over-band.
  const arm=panel(g,body,cols,rows,(u,t)=>shape(u,t*turn),1,.26,true);
  shade(arm,(x,y,z,k)=>{
    const t=floor(k/(cols+1))/rows;
    return (.78+.22*smooth(t/.28)-.114*smooth((t-.83)/.17))*(.77+.23*smooth((y-.566)/.157));
  });
  const lining=panel(g,body,cols,rows,(u,t)=>shape(u,(1-t)*turn,0,true),1,.26,true);
  shade(lining,(x,y,z,k)=>.62-.21*smooth(floor(k/(cols+1))/rows));
  lining.geometry.userData.pileCount=0;
  const roller=(u,t)=>{
    const i=t*16;
    if(i<=5)return C(u,i/5);
    if(i>=11)return around(u).at((16-i)/5,-gauge);
    const phi=(i-5)*PI/6;
    return around(u).at(1,(tip-gauge)*.5+(tip+gauge)*.5*cos(phi),.48*(tip+gauge)*sin(phi));
  };
  const facing=panel(g,cuff,cols,16,roller,1,2*width+1.5*gauge,true);
  shade(facing,(x,y,z,k)=>.99-.305*smooth((floor(k/(cols+1))-7)/5));
  facing.geometry.userData.pileCount=cols*6*9;
  // Stitch to the finished triangles, including the underside of the puff.
  // Adding a radial offset to an analytic curve would leave stitches inside
  // the cloth as soon as the tangent turns back towards the wrist.
  const seated=(u,t,d=0,frame=false)=>{
    const cuff=t>turn,geo=(cuff?facing:arm).geometry;
    const U=((u%1+1)%1)*cols,V=cuff?5*min(1,(t-turn)/(1-turn)):max(0,t)*rows/turn;
    const i=min(cols-1,floor(U)),j=min((cuff?5:rows)-1,floor(V));
    const first=j*(cols+1)+i,x=U-i,y=V-j;
    const vec=(p,k)=>new T.Vector3().fromBufferAttribute(p,k);
    const lerp=p=>{
      const A=vec(p,first+1),B=vec(p,first+cols+1);
      if(x+y<=1)return vec(p,first).multiplyScalar(1-x-y).addScaledVector(A,x).addScaledVector(B,y);
      return vec(p,first+cols+2).multiplyScalar(x+y-1).addScaledVector(A,1-y).addScaledVector(B,1-x);
    };
    const {position:p,normal:n}=geo.attributes;
    const N=lerp(n).normalize(),P=lerp(p).addScaledVector(N,d);
    if(!frame)return P.toArray();
    const tangent=vec(p,first+1).sub(vec(p,first));
    return {P,N,V:new T.Vector3().crossVectors(N,tangent).normalize()};
  };
  const section=(u,t)=>seated(u,t,0,true);
  const rim=(u,t,lift=0)=>t<0?seated(u,turn+t*(1-turn),lift):C(u,t,lift);
  arm.userData.sleevePart='shell';
  lining.userData.sleevePart='lining';
  facing.userData.sleevePart='band';
  return {cols,rows,turn,arm,lining,facing,shape:seated,C:rim,section};
}

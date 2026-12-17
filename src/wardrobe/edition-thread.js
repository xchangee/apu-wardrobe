// A laid cord has two twisted strands; preserve the pattern centreline,
// turned endcaps, sewing heights and the bind weights of its host panel.
// The grooved profile is also part of the self-contained GLB.
import * as T from 'three';
const {PI,cos,sin,min,max,round}=Math;
export function wind(g,first){
  for(let k=first;k<g.children.length;k++)g.children[k].traverse(m=>{
    if(m.geometry?.type!=='TubeGeometry'||m.material?.userData?.cloth!=='floss')return;
    const {geometry:geo}=m;
    const {position:p,normal:n,uv}=geo.attributes;
    const {radius:r,radialSegments:M,tubularSegments:N,closed,path}=geo.parameters;
    if(r>.0085||M<5||N<6||p.count!==(N+1)*(M+1))return;
    const turns=max(1,round(min(N*.174,path.getLength()/(r*11.8))));
    const color=new T.Float32BufferAttribute(new Float32Array(3*p.count),3);
    for(let i=0;i<=N;i++){
      const gain=closed?1:Math.min(1,i*.5,(N-i)*.5);
      const q=i*(M+1);
      for(let j=0;j<=M;j++){
        const at=i*(M+1)+j;
        const phase=4*PI*(j/M-uv.getX(at)*turns);
        const a=cos(phase),b=sin(phase);
        const x=n.getX(at),y=n.getY(at),z=n.getZ(at);
        const delta=gain*r*(.145+.095*a);
        p.setXYZ(at,p.getX(at)+x*delta,p.getY(at)+y*delta,p.getZ(at)+z*delta);
        const adj=j===M?q+1:at+1;
        const u=n.getX(adj),v=n.getY(adj),w=n.getZ(adj);
        const dot=x*u+y*v+z*w,f=.181*gain*b;
        const X=x+f*(u-dot*x),Y=y+f*(v-dot*y),Z=z+f*(w-dot*z);
        const norm=1/Math.hypot(X,Y,Z);
        n.setXYZ(at,X*norm,Y*norm,Z*norm);
        const tone=.992-gain*.131*(.5-.5*a)**3;
        color.setXYZ(at,tone,tone,tone);
      }
      n.setXYZ(q+M,n.getX(q),n.getY(q),n.getZ(q));
    }
    geo.setAttribute('color',color);
  });
}

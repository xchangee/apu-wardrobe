// The upper waistcoat is cut over the actual shoulder grid. Its two
// armholes follow the seam of the under-shirt and have separate binding.
import * as T from 'three';
import {panel,sew} from './sewing.js';
import {floss,stitch,cord,push,blend,tau} from './city-seams.js';
const {PI,abs,min,max,round,cos,sin}=Math;
export function waistcoat(A,c,edge,kind='cord',gap=.027,lapel=.453,from=6,tape=.009){
  const {g,mat,cut:{basis}}=A;
  const base=g.children[0].geometry.attributes.position;
  const columns=128,rows=40-from,stride=129,centres=[30,98];
  if(base.count!==stride*41||A.cut.open||A.cut.shorts)throw Error('Waistcoat needs the regular armscye '+A.n);
  const profile=(u,t,h=0)=>{
    const x=round(u*columns),v=(from+t*rows)/40;
    let a=u*tau;
    if(a>PI)a-=tau;
    const rise=gap+.081*(1-t)**6+lapel*max(0,(t-.614)/.386)**1.35;
    if(abs(a)<.884){
      const angle=a+(u<.5?1:-1)*rise*(1-abs(a)/.89)**1.45;
      return basis(angle,v,.025+.007*sin(PI*t)+h);
    }
    const i=(x+64)%128;
    const p=new T.Vector3().fromBufferAttribute(base,(from+round(t*rows))*stride+i);
    if(A.n===447&&v>.879)p.y+=.016*(v-.879)/.121;
    return push(p.toArray(),.025+.007*sin(PI*t)+h);
  };
  const shell=panel(g,mat(c,kind,'外搭马甲'),columns,rows,profile);
  const geo=shell.geometry,ids=geo.index.array,keep=[],holes=[];
  for(let j=0;j<ids.length;j+=6){
    const x=ids[j]%stride,y=(ids[j]-x)/stride+from;
    if(centres.some(k=>x>=k-11&&x<k+11&&y>=21&&y<37))continue;
    keep.push(...ids.subarray(j,j+6));
  }
  geo.setIndex(keep);
  const pipe=mat(edge,kind,'马甲包边'),light=floss(blend(edge,'#ffeac3',.38));
  for(const x of centres){
    const ids=[];
    for(const [i,j,dx,dy,count] of [[-11,21,0,1,16],[-11,37,1,0,22],[11,37,0,-1,16],[11,21,-1,0,22]])
      for(let k=0;k<count;k++)ids.push((j-from+k*dy)*stride+x+i+k*dx);
    holes.push(ids);
    cord(g,pipe,ids.map(i=>new T.Vector3().fromBufferAttribute(geo.attributes.position,i)),tape*.84,ids.length,true);
  }
  sew(shell,.026,{holes,steps:4,radial:true,lining:.64});
  const segment=(list,n)=>{
    const line=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p)));
    cord(g,pipe,list,tape,n);
    stitch(g,light,t=>push(line.getPoint(t).toArray(),tape*.918),Math.ceil(n*.816),.0024);
  };
  for(const t of [0,1])segment(Array.from({length:129},(_,i)=>profile(i/128,t)),128);
  for(const u of [0,1])segment(Array.from({length:rows+1},(_,i)=>profile(u,i/rows)),rows);
}

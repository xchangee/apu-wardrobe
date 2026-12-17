import * as T from 'three';
import {facing,stitch,floss,cord,tau,blend,mix} from './city-seams.js';
import {ball} from './tailor.js';
const {min,max,cos,sin,abs,PI,exp}=Math;

// Warp follows the gather so that pleats run from each waist seam to its own
// free hem. A slit goes all the way through the shell, including the lining.
export function tier(A,c,from,to,reach,amp,wave,count,phase,angle=0,spread=0,role='梯田薄纱',lip='#fff0df',kind='gauze',steps=188){
  const {g,mat,cut:{basis}}=A;
  const drape=(u,v,h=0)=>{
    const t=1-v;
    let a=u*tau+angle+(1-2*u)*spread*t**1.56;
    const roll=.684*cos(a*count+phase+t*.47)+.276*sin(2*count*a+phase*2)+.04*cos(a*count*4);
    const rise=wave*(.71*sin(5*a+2.7*phase)+.29*cos(11*a+phase))+.007*roll;
    const slit=spread?.088*exp(-((min(u,1-u)*16)**2))*sin(PI*.6*t):0;
    if(a>PI)a-=tau;
    const sweep=t**.91;
    const underarm=(A.n===422||A.n===433)?abs(sin(a))**5*max(0,from-.43):0;
    const q=basis(a,mix(from,to,t),.006+reach*sweep*(1-(A.n===422?.96:1.1)*underarm)+amp*(.026+t*.974)*roll+h);
    q[1]-=(A.n===422?.058:.027)*underarm*t;
    q[1]+=rise*t**1.51+slit;
    return q;
  };
  facing(g,mat(c,kind,role),drape,.012,.293,{loop:!spread,cols:steps,rows:13,radial:true,light:.046});
  const lace=floss(lip);
  cord(g,lace,u=>drape(u,.009,.002),.0083,steps,spread===0);
  cord(g,floss(blend(c,lip,.35)),u=>drape(u,.041,.003),.0048,steps,spread===0);
  stitch(g,lace,u=>drape(u,.079,.004),143,.00245);
  if(spread)for(const u of [0,1])cord(g,lace,t=>drape(u,t,.003),.0075,26);
  return drape;
}
// The bases of all petals are trapped in the same stitched calyx. Each
// individual petal has a rounded return, cupped edges and a drooping tip.
export function corolla(A,x,y,base,r,rows,core,kind='satin',pitch=0,turn=0){
  const {g,at,mat,tilt,fasten}=A;
  const head=new T.Group();head.position.set(...at(x,y,base));head.rotation.set(pitch,tilt(x,y)+turn,0);
  g.add(head);fasten(rows[0][0],x,y,base+.011,r*.137);
  ball(head,mat(rows[0][0],kind,'花托'),[0,0,0],[r*.405,r*.405,r*.226]);
  for(let j=0;j<rows.length;j++){
    const [c,count,reach,spread,depth,fold]=rows[j];
    const petal=mat(c,kind,'翻卷花瓣'),hem=floss(blend(c,'#ffefda',.3));
    for(let k=0;k<count;k++){
      const a=tau*(k+.42*j)/count+.092*sin(k*15.61+j);
      const draw=(u,t,h=0)=>{
        const p=2*u-1,b=sin((.096+.899*t)*PI)**.416,side=r*p*spread*(.08+.92*b);
        const len=r*(.059+reach*t*(.961+.054*sin(4.5*k))+.067*sin(t*PI));
        const z=r*(j*.067+depth*t+fold*sin(t*PI)+.19*p*p*b+.044*sin(p*5+k)*t*t)+h;
        return [len*cos(a)+side*sin(a),len*sin(a)-side*cos(a),z];
      };
      facing(head,petal,draw,min(.009,r*.093),r,{loop:false,cols:8,rows:11,radial:false,light:.039});
      if(r>.101&&A.n!==435)for(const u of [0,1])cord(head,hem,t=>draw(u,.382+.618*t,.001),.0027,9);
    }
  }
  const z=r*(rows.length*.087+.282);
  ball(head,mat(core,'velvet','绒蕊'),[0,0,z],[r*.207,r*.207,r*.197]);
  for(let k=0;k<9;k++){
    const a=tau*k/9;
    const s=new T.Vector3(cos(a)*r*.17,sin(a)*r*.17,z+.124*r);
    const e=s.clone().multiplyScalar(1.08);e.z+=r*(k%2?.083:.045);
    cord(head,floss(core),[s,e],.0028,5);
    ball(head,mat(blend(core,'#ffcf72',.22),'floss','结蕊'),e.toArray(),[.0054,.0054,.0058]);
  }
  return head;
}

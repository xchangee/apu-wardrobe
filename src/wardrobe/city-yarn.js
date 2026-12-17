import * as T from 'three';
import {cord,tau,blend,floss} from './city-seams.js';
import {textile} from './city-drape.js';
const {abs,sin,cos,floor,PI,sqrt,max,min}=Math;

// Form each course from one continuous strand. Knit the legs on the
// face and bury the head and the sinker loop just beneath the next row.
export function castOn(g,c,fn,across,rows,r,skip=null){
  const wool=textile(c,'boucle','粗针线圈');
  const light=textile(blend(c,'#e1c09a',.028),'boucle','翻针线圈');
  const stitch=[[0,.28,-.4],[.101,.035,-.42],[.305,.188,.81],[.189,.812,.63],[.265,1.116,-.4],[.5,1.215,-.74],[.735,1.116,-.39],[.811,.812,.74],[.696,.188,.93],[.889,.035,-.39]];
  for(let j=0;j<rows;j++){
    let path=[];
    const sweep=(closed=false)=>{
      if(path.length<4)return;
      cord(g,j%3?light:wool,path,r,path.length,closed,5);
      path=[];
    };
    let parted=false;
    for(let i=0;i<across;i++){
      if(skip&&skip((i+.5)/across,(j+.5)/rows)){sweep();parted=true;continue}
      for(const [x,y,z] of stitch){
        const u=(i+x+.064*sin(4*i+j*1.81)+.021*cos(7*i+.9*j))/across;
        const v=(j+y+.104*cos(1.65*i+j)+.058*sin(7*j+i))/rows;
        path.push(fn(u,v,r*(.196+z+.146*sin(j*.951+i*3+x*PI))));
      }
    }
    if(parted&&path.length)path.push(fn(1,(j+.323)/rows,-r*.56));
    sweep(!parted);
  }
}

// Roll several yarns around a seam. The local tangent follows the cloth
// even where the hem rises from the belly over the back of the shoulder.
export function pileEdge(g,c,fn,turns,r,thickness,closed=false,count=3){
  const ref=new T.Vector3(0,0,1),up=new T.Vector3(0,1,0);
  const fur=textile(c,'boucle','卷毛锁绒'),milk=textile(blend(c,'#fff8ed',.205),'plush','卷毛绒芯');
  const pos=t=>new T.Vector3(...fn(closed?(t+1)%1:min(1,max(0,t))));
  for(let j=0;j<count;j++){
    const path=t=>{
      const p=pos(t),Tn=pos(t+.00069).sub(pos(t-.00069)).normalize();
      const X=Tn.clone().cross(Math.abs(Tn.z)>.964?up:ref).normalize(),Y=Tn.clone().cross(X).normalize();
      const a=t*tau*turns+j*tau/count+.56*sin(tau*(5*t)+j*4);
      const R=r*(.94+.197*sin(tau*(turns-1)*t+6*j)+.117*cos(tau*7*t));
      return p.addScaledVector(X,R*cos(a)).addScaledVector(Y,R*sin(a));
    };
    cord(g,j%2?milk:fur,path,thickness,turns*8,closed,6);
  }
}

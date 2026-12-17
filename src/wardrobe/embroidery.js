import * as T from "three";
import {ball,cloth,shade,put,tube} from "./tailor.js";

const tau=Math.PI*2;

// Raised satin stitch: the floss follows the dome, with both ends buried
// in the embroidery. Used on both the beret and the denim patch pocket.
export function daisy(parent,pos,rotation=[0,0,0],leaves=1){
  const bloom=new T.Group();parent.add(bloom);
  bloom.position.set(...pos);bloom.rotation.set(...rotation);
  const petal=cloth("#fff4de","petal"),white=cloth("#fff9df","lace");
  const warm=cloth("#f2dfbc","lace"),leaf=cloth("#819744","petal");
  function satin(root,points,mat,r){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    put(root,new T.TubeGeometry(path,10,r,6),mat);
  }
  for(let k=0;k<6;k++){
    const face=new T.Group();bloom.add(face);
    face.rotation.z=tau*k/6;
    const base=ball(face,petal,[.057,0,0],[.047,.031,.018]);
    shade(base,x=>.91+.22*x);
    for(let j=-4;j<=4;j++){
      const d=j/5;
      const points=Array.from({length:12},(_,i)=>{
        const a=Math.PI*i/11,q=.988*Math.sqrt(1-d*d);
        return [.057+.047*q*Math.cos(a),d*.031,.018*q*Math.sin(a)+.0008];
      });
      satin(face,points,(k+j)%4?white:warm,.003);
    }
  }
  for(const s of leaves===2?[-1,1]:[1]){
    const sprig=new T.Group();bloom.add(sprig);
    sprig.position.set(s*(leaves===2?.078:.104),leaves===2?-.055:-.063,-.005);
    sprig.rotation.z=s*(leaves===2?-.57:.49);
    ball(sprig,leaf,[0,0,0],[.049,.023,.013]);
    const vein=cloth("#b2b76a","lace");
    satin(sprig,[[-.048,0,0],[0,0,.013],[.048,0,0]],vein,.0026);
    for(const t of [-1,1])for(const x of [-.018,.004,.022]){
      satin(sprig,[[x-.012,0,.013],[x,.008*t,.012],[x+.009,.015*t,.007]],vein,.0015);
    }
  }
  const gold=cloth("#f2a82a","seed");
  ball(bloom,gold,[0,0,.022],[.038,.038,.022]);
  const thread=cloth("#ffc149","lace");
  const coil=Array.from({length:68},(_,i)=>{
    const t=i/67,a=t*tau*4,r=.035*t;
    return [r*Math.cos(a),r*Math.sin(a),.022+.022*Math.sqrt(1-(r/.038)**2)];
  });
  tube(bloom,thread,coil,.0029);
}

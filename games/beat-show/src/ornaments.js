// The large ornament on the left of the stage is also a cue for the
// different instrumental sections in the encore. It sits behind the singer.
import * as T from 'three';
import {group,mesh,ball,box,ring,can,glow,star4,star5,mergeStatic} from './props.js';

function cushion(g,shape,mat,depth=.18,bevel=.072){
  shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth,curveSegments:22,bevelSegments:4,
    bevelSize:bevel,bevelThickness:bevel});
  geo.translate(0,0,-depth/2);
  return mesh(g,geo,mat);
}
function silhouette(g,pts,mat){
  const shape=new T.Shape();
  for(const [i,p] of pts.entries())shape[i?'lineTo':'moveTo'](...p);
  return cushion(g,shape,mat);
}

export function ornaments(root,metal,paint,lit){
  const items=Array.from({length:7},()=>group(root));
  const ice=paint('#b7fbff',.27),pearl=paint('#fff7ed',.36);
  const citrus=paint('#ffe257',.33),coral=paint('#ff3752',.34);
  const star=items[0];
  mesh(star,star5,metal);
  glow(star,'#ff9842',0,0,-.2,3.51,.38);

  const lemon=items[1];
  can(lemon,citrus,0,0,0,.89,.34,true,52);
  can(lemon,pearl,0,0,.164,.784,.08,true,52);
  can(lemon,paint('#ffad26',.45),0,0,.206,.684,.031,true,52);
  for(let j=0;j<4;j++)box(lemon,pearl,0,0,.228,1.395,.048,.037,.019).rotation.z=j*Math.PI/4;
  ball(lemon,pearl,0,0,.223,.103,1,.46);
  ball(lemon,paint('#65e098',.26),.49,.831,0,.453,.415,.441).rotation.z=.47;
  for(const [x,y,r] of [[-.862,.66,.19],[-.596,1.1,.112],[.97,-.49,.127]]){
    ball(lemon,ice,x,y,0,r);
    ball(lemon,lit,x-.32*r,y+.39*r,.82*r,r*.315);
  }

  const moon=items[2],path=new T.Shape();
  path.moveTo(.051,.988);
  path.bezierCurveTo(-1.21,.85,-1.29,-.793,-.113,-.925);
  path.bezierCurveTo(.339,-.987,.749,-.751,.924,-.277);
  path.bezierCurveTo(.162,-.691,-.558,.269,.051,.988);
  cushion(moon,path,citrus,.235,.062);
  mesh(moon,star4,lit,.614,.458,.25).scale.setScalar(.396);
  glow(moon,'#ffe195',.64,.5,-.14,2.129,.38);

  const lantern=items[3];
  ball(lantern,coral,0,.19,0,.883,.81,.663);
  for(const x of [-.619,-.292,.292,.619]){
    const strip=ring(lantern,metal,0,.19,0,.69,.022);
    strip.rotation.y=Math.acos(x/.69);strip.scale.set(1.18,1,1);
  }
  for(const y of [-.432,.817])can(lantern,metal,0,y,0,.453,.159,false,36);
  box(lantern,citrus,0,-.672,0,.074,.338,.079);
  ball(lantern,citrus,0,-.806,0,.125,.91);
  for(let i=-2;i<=2;i++)box(lantern,coral,i*.066,-1.055,0,.068,.37,.074).rotation.z=i*.082;
  lantern.position.y=.12;lantern.scale.setScalar(.95);

  const flake=items[4];
  for(let i=0;i<6;i++){
    const branch=group(flake);
    branch.rotation.z=i*Math.PI/3;
    box(branch,ice,0,.471,0,.183,1.06,.172,.067);
    ball(branch,pearl,0,.991,0,.131);
    for(const s of [-1,1])box(branch,pearl,s*.158,.647,0,.127,.473,.167,.062).rotation.z=-s*.836;
  }
  mesh(flake,star5,citrus,0,0,.165).scale.setScalar(.336);
  glow(flake,'#9eefff',0,0,-.44,3.2,.37);

  const bolt=items[5];
  silhouette(bolt,[[.03,1],[.632,1],[.089,.182],[.651,.182],[-.584,-1.106],[-.213,-.104],[-.728,-.104]],citrus);
  for(const [x,y] of [[-.91,.64],[.84,-.488]])mesh(bolt,star4,lit,x,y,.04).scale.setScalar(.273);

  const crown=items[6];
  silhouette(crown,[[-.646,-.495],[-.94,.578],[-.386,.14],[0,.916],[.386,.14],[.94,.578],[.646,-.495]],metal);
  box(crown,citrus,0,-.658,0,1.516,.212,.261,.088);
  for(const [x,y] of [[-.94,.65],[0,.98],[.94,.65]])ball(crown,citrus,x,y,.018,.16);
  ball(crown,coral,0,-.095,.15,.19,1.18,.572);
  for(const s of [-1,1])ball(crown,ice,s*.442,-.106,.15,.103);
  for(const item of items)mergeStatic(item);
  let current;
  return index=>{
    if(index===current)return;
    items.forEach((model,i)=>model.visible=i===index);
    current=index;
  };
}

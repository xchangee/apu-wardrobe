import * as T from 'three';
import {ornaments} from './ornaments.js';
import {ball,box,can,ring,glow,group,geometry,mesh,random,texture,mergeStatic,vinylSurface,
  portalPrint,skyPrint,spotTexture,star4,star5,contactMap} from './props.js';
const {PI,cos,sin}=Math,TAU=2*PI;
const dark='#282149',black='#18132e',yellow='#ffb226';

export function buildSet(scene,palette){
  const R=random(218);
  const fix=group(scene),mobile=group(scene);
  const pooled=new Map();
  const make=(c,r=.36,m=.13)=>{
    const key=c+'-'+r+'-'+m;
    if(!pooled.has(key))pooled.set(key,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
    return pooled.get(key);
  };
  const light=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
  const berry=make(palette.pink,.3),mint=make(palette.mint,.3);
  const berryLight=light(palette.pink),mintLight=light(palette.mint);
  const bright=light('#fff6d4'),lemon=light('#ffe661'),hot=light('#ff995b');
  const plastic=make(dark),caseMat=make(black),ink=make('#342044',.28);
  const cone=make('#4a4365',.44),steel=make('#cbc6e0',.22,.81),gold=make(yellow,.235,.38);

  const sky=new T.MeshBasicMaterial({map:skyPrint(palette),toneMapped:false});
  const panel=new T.MeshBasicMaterial({map:portalPrint(palette),toneMapped:false});
  const back=mesh(mobile,geometry('plane',[26,14.22]),sky,0,.08,-7);
  // Back of the proscenium and two bands of incandescent lamps.
  const arch=group(fix,0,1.02,-1.65);
  mesh(arch,geometry('disc',[2.095,144]),panel);
  for(const [r,w,c,z] of [[2.37,.067,mintLight,-.19],[2.26,.127,plastic,-.12],
    [2.17,.128,berry,-.064],[2.046,.032,bright,0],[1.94,.032,berryLight,.009]]){
    ring(arch,c,0,0,z,r,w);
  }
  const rims=[];
  for(const side of [-1,1]){
    const glowLamp=glow(mobile,palette.pink,side*1.63,2.16,-1.36,1.92,.31);
    rims.push(glowLamp);
    for(let k=0;k<24;k++){
      const a=k*PI/36,x=side*2.205*sin(a),y=2.205*cos(a);
      ball(arch,gold,x,y,.064,.083,1,.62);
      ball(arch,bright,x,y,.091,.065,1,.82);
      if(k%4===0)glow(arch,'#ffc366',x,y,.126,.53,.52);
    }
  }
  // Raised base, foam edge, glossy turntable and radial nickel trim.
  can(fix,plastic,0,-.81,0,24,.23);
  const floorMap=texture(384,384,(c,w,h)=>{
    c.fillStyle='#372354';c.fillRect(0,0,w,h);c.fillStyle='#543069';
    c.fillRect(0,0,w/2,h/2);c.fillRect(w/2,h/2,w/2,h/2);
    c.strokeStyle='#af689054';c.lineWidth=4;
    c.strokeRect(0,0,w,h);c.strokeRect(w/2,h/2,w/2,h/2);
  });
  floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(17,17);
  const floor=mesh(fix,geometry('plane',[31,31]),new T.MeshBasicMaterial({map:floorMap,toneMapped:false}),0,-.694,0);
  floor.rotation.x=-PI/2;floor.rotation.z=.69;
  for(const [y,w,d,mat] of [[-.59,2.15,.22,caseMat],[-.51,2.12,.065,mintLight],[-.427,2.04,.12,berry],
    [-.332,1.96,.124,plastic],[-.242,1.84,.12,gold],[-.164,1.79,.168,berry],[-.079,1.71,.094,ink]]){
    can(fix,mat,0,y,0,w,d);
  }
  for(const [rad,h,c,d] of [[2.15,-.57,berryLight,.034],[2.08,-.465,berry,.05],[1.94,-.381,mintLight,.023],
    [1.835,-.232,gold,.036],[1.805,-.174,lemon,.019],[1.76,-.094,berryLight,.049],
    [1.666,-.036,steel,.034],[1.612,-.014,mintLight,.014]]){
    ring(fix,c,0,h,0,rad,d,true);
  }
  // Tiny lamps on the face of the revolving platform.
  for(let i=0;i<88;i++){
    const a=i*TAU/88;
    ball(fix,i%3===0?lemon:bright,1.978*sin(a),-.323,1.978*cos(a),.028);
  }
  const record=mesh(mobile,geometry('disc',[1.612,128]),new T.MeshBasicMaterial({map:vinylSurface(),toneMapped:false}),0,-.011,0);
  record.rotation.x=-PI/2;
  can(fix,berry,0,-.006,0,.835,.014);
  for(const r of [.835,.76,.71])ring(fix,r===.76?bright:gold,0,.003,0,r,.009,true);
  // Elliptical contact shadow under each actual shoe.
  const spots=[];
  for(const [x,z,w,h,opacity] of [[0,.07,1.62,1.07,.58],[-.224,.109,.636,.65,.74],[.224,.109,.636,.65,.74]]){
    const spot=mesh(mobile,geometry('plane',[w,h]),new T.MeshBasicMaterial({map:contactMap,
      transparent:true,depthWrite:false,opacity,toneMapped:false}),x,.011,z);
    spot.rotation.x=-PI/2;spots.push(spot);
  }

  // Twin two-way loudspeaker stacks. The woofer cones and glowing rings
  // travel with the kick; their housings are part of the static scene.
  const drivers=[],floating=[];
  let highlight;
  for(const s of [-1,1]){
    const cab=group(fix,s*1.84,.426,-.81);
    cab.rotation.y=-s*.34;cab.rotation.z=-s*.079;
    const parts=group(mobile);parts.position.copy(cab.position);parts.rotation.copy(cab.rotation);
    const coating=s===1?berry:mint,strip=s===1?berryLight:mintLight;
    box(cab,ink,0,-.55,0,1.11,.93,.82,.145);
    box(cab,coating,0,.269,0,1.048,1.77,.74,.15);
    box(cab,plastic,0,.25,.277,.995,1.655,.23,.119);
    box(cab,caseMat,0,.25,.374,.92,1.591,.102,.082);
    for(const x of [-.393,.393])for(const y of [-.466,.966])ball(cab,steel,x,y,.439,.026,1,.5);
    for(const [y,r] of [[.692,.262],[-.064,.413]]){
      can(cab,ink,0,y,.441,r,.09,true,48);
      ring(cab,strip,0,y,.48,r*.965,.018);
      ring(cab,cone,0,y,.483,r*.814,r*.117);
      const face=group(parts,0,y,.493);
      ball(face,plastic,0,0,.005,r*.73,1,.17);
      ring(face,coating,0,0,r*.134,r*.57,r*.048);
      ball(face,coating,0,0,r*.16,r*.444,1,.52);
      ring(face,steel,0,0,r*.176,r*.416,r*.041);
      ball(face,caseMat,0,0,r*.227,r*.32,1,.49);
      drivers.push(face);
    }
    // Slender illuminated towers carry the metering bars beyond the arch.
    for(let j=0;j<3;j++){
      const x=s*(2.91+.63*j),post=group(fix,x,.54,-2.04-j*.44);
      post.rotation.y=-s*.23;
      box(post,plastic,0,0,0,.591,2.55,.4,.083);
      box(post,strip,.231*s,0,.22,.037,2.2,.053,.02);
      for(let k=0;k<9;k++)box(post,k%3===1?bright:coating,-.064*s,k*.25-.91,.234,.372,.061,.08,.021);
    }
    // Set of floating music notes and puffy stars, independent from the HUD.
    for(const [i,x,y,z,size,kind] of [[0,1.47,1.949,-.57,.225,s===1?1:0],
        [1,1.905,2.48,-1.08,.158,s===1?0:1],[2,1.13,2.69,-1.05,.083,2],
        [3,2.59,1.72,-.53,.128,2],[4,2.83,2.953,-.37,.218,0]]){
      const pivot=group(mobile,s*x,y+(s===1?.09:0),z);
      if(!i&&s===-1){
        highlight=ornaments(pivot,gold,make,bright);highlight(palette.i);
      }else if(kind===1){
        ball(pivot,s===1?mint:berry,-.285,-.51,0,.58,.711,.5).rotation.z=.42;
        box(pivot,s===1?mint:berry,.12,.205,0,.37,1.731,.43,.16);
        box(pivot,s===1?mint:berry,.42,.831,0,.937,.5,.451,.194).rotation.z=-.245;
      }else{
        mesh(pivot,kind===2?star4:star5,kind===2?bright:gold);
        if(!kind)glow(pivot,'#ff9842',0,0,-.2,3.51,.38);
      }
      pivot.scale.setScalar(size);
      floating.push({pivot,y:pivot.position.y,speed:R()*.61+.89,phase:i*2.19+s,tilt:s*.204});
    }
  }
  const meterGeo=new T.BoxGeometry(.098,.052,.081);
  const levels=Array.from({length:38},(_,j)=>({x:(j-18.5)*.155,phase:R()*TAU}));
  const rows=14;
  const meter=new T.InstancedMesh(meterGeo,light('#fffdfa'),levels.length*rows);
  const dummy=new T.Object3D();
  const mt=[mintLight.color,berryLight.color,lemon.color,bright.color];
  function spectrum(t,beat,bump){
    let idx=0;
    for(const {x,phase} of levels){
      const y=.34-.082*Math.abs(x);
      dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);
      const count=Math.min(rows,2+Math.round((.5+.5*sin(phase+t*3.68))*6+3*bump+1.32*sin(beat*2+x)));
      for(let k=0;k<count;k++){
        dummy.position.set(x,y+k*.074,-1.07+.03*x*x);dummy.updateMatrix();
        meter.setMatrixAt(idx,dummy.matrix);
        meter.setColorAt(idx++,mt[k>9?3:k>7?2:k>4?1:0]);
      }
    }
    meter.count=idx;meter.instanceMatrix.needsUpdate=true;meter.instanceColor.needsUpdate=true;
  }
  meter.frustumCulled=false;mobile.add(meter);
  const beams=[],beamMap=spotTexture();
  const trapezoid=new T.PlaneGeometry(1,1);
  for(let i=0;i<2;i++)trapezoid.attributes.position.setX(i,trapezoid.attributes.position.getX(i)*.085);
  for(let j=0;j<6;j++){
    const s=j%2===0?-1:1;
    const pivot=group(mobile,s*(1.31+.89*Math.floor(j/2)),3.88,-.913-j*.215);
    const beam=mesh(pivot,trapezoid,new T.MeshBasicMaterial({map:beamMap,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,color:j<2?'#fff3ad':j<4?palette.mint:palette.pink,
      opacity:.55,toneMapped:false}),0,-2.29,0);
    beam.scale.set(1.264,4.58,1);beams.push({s,pivot,j,beam});
    glow(pivot,j<2?'#fffac9':j<4?palette.mint:palette.pink,0,-.29,.02,1.69,.95);
  }
  mergeStatic(fix);
  const shine=light('#ffeab3');
  const dust=new T.InstancedMesh(star4.clone(),shine,64);
  dust.frustumCulled=false;mobile.add(dust);
  const motes=Array.from({length:64},()=>({
    x:(R()-.5)*13,y:R()*4.6-.55,z:R()*4-3,scale:R()*.034+.006,phase:R()*TAU,
  }));
  const burst=new T.InstancedMesh(geometry('box',[.074,.035,.011,1,.005]),light('#ffffff'),140);
  burst.setColorAt(0,bright.color);burst.frustumCulled=false;mobile.add(burst);
  const stream=[];
  function cheer(scale=1,dir=0){
    const n=Math.round(scale*50);
    for(let i=0;i<n;i++){
      const s=dir||((i%2)*2-1);
      stream.push({t:0,x:1.24*s,y:.14,z:-.23+R()*.5,
        dx:(R()*3.6-2.4)*s,dy:2.4+R()*4.73,dz:R()*1.56,spin:R()*13+4,hue:i%4});
    }
    if(stream.length>140)stream.splice(0,stream.length-140);
  }
  function rebrand(p){
    highlight(p.i);
    sky.map.dispose();panel.map.dispose();
    sky.map=skyPrint(p);panel.map=portalPrint(p);
    berry.color.set(p.pink);berryLight.color.set(p.pink);
    mint.color.set(p.mint);mintLight.color.set(p.mint);
    for(const sp of rims)sp.material.color.set(p.pink);
    for(const {j,beam} of beams)if(j>=2)beam.material.color.set(j<4?p.mint:p.pink);
  }
  let lastTick=-1;
  function update(dt,t,beat,energy,reduced){
    const pulse=reduced?0:Math.exp(-5*(Math.max(0,beat)%1));
    if(reduced){dt=0;beat=0;t=1.2;stream.length=0;}
    record.rotation.z=-beat*.169;
    for(const [i,d] of drivers.entries()){
      const v=pulse*(i%2?.071:.028);
      d.scale.set(1+v,1+v,1+2*v);
      d.position.z=.493+v*.32;
    }
    for(const {pivot,y,speed,phase,tilt} of floating){
      pivot.position.y=y+.047*sin(t*speed*1.6+phase);
      pivot.rotation.set(.17*sin(t*speed+phase),.35*cos(t*speed+phase),tilt+.212*sin(t*speed+phase));
    }
    for(const {s,j,pivot,beam} of beams){
      pivot.rotation.z=-s*(.476+.327*sin(t*.88+.69*j));
      beam.material.opacity=.46+.088*pulse+.087*energy;
    }
    if(Math.abs(lastTick-t)>.035){
      spectrum(t,beat,pulse);lastTick=t;
    }
    motes.forEach(({x,y,z,scale,phase},i)=>{
      dummy.position.set(x+.051*sin(t*.81+phase),y+.163*cos(t*.613+phase),z);
      dummy.scale.setScalar(scale*(.73+.57*sin(phase+t*2.89)));dummy.rotation.set(0,0,.25*phase);
      dummy.updateMatrix();dust.setMatrixAt(i,dummy.matrix);
    });dust.instanceMatrix.needsUpdate=true;
    let count=0;
    for(let i=stream.length-1;i>=0;i--){
      const f=stream[i],a=f.t+=dt;
      const y=f.y+f.dy*a-4.91*a*a;
      if(y<-.55){stream.splice(i,1);continue;}
      dummy.position.set(f.x+f.dx*a,y,f.z+f.dz*a);
      dummy.rotation.set(a*f.spin,f.spin+a*5,a*7);
      dummy.scale.setScalar(1.12);dummy.updateMatrix();burst.setMatrixAt(count,dummy.matrix);
      burst.setColorAt(count++,mt[f.hue]);
    }
    burst.count=count;burst.instanceMatrix.needsUpdate=true;
    if(count)burst.instanceColor.needsUpdate=true;
  }
  update(0,0,0,0,false);
  return {cheer,update,rebrand,highlight,fix,mobile,back};
}

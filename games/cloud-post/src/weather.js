import * as T from 'three';
import {random,biomes} from './journey.mjs';

const skies=new Map();
export function sky(scene,b){
  if(skies.has(b)){scene.background=skies.get(b);return;}
  const cv=document.createElement('canvas');
  const w=cv.width=1620,h=cv.height=1110;
  const c=cv.getContext('2d'),r=biomes.indexOf(b),R=random(1207+r);
  const tint=c.createLinearGradient(0,0,0,h);
  for(const [f,col] of [[0,b.sky[0]],[.342,b.sky[1]],[.685,b.sky[2]],[1,b.sky[1]]])tint.addColorStop(f,col);
  c.fillStyle=tint;c.fillRect(0,0,w,h);
  function glow(x,y,radius,color,end){
    const g=c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,color);g.addColorStop(1,end);
    c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  if(r===3){
    for(let j=0;j<3;j++){
      c.save();c.globalCompositeOperation='screen';
      const blue=['#3dffdb','#8e9afa','#7affc2'][j];
      for(let x=-200;x<w+200;x+=1.3){
        const a=x/225+j*.9;
        const edge=(.087+.042*j)*h+67*Math.sin(a)+32*Math.cos(1.8*a+.35*j);
        const length=159+36*Math.sin(a*1.6)+R()*30;
        c.globalAlpha=.53*(.69+.31*Math.cos(a*2.37));
        const iridescent=c.createLinearGradient(x,edge-length,x,edge+42);
        iridescent.addColorStop(0,blue+'00');iridescent.addColorStop(.547,blue+'48');
        iridescent.addColorStop(.8,blue+'bc');iridescent.addColorStop(1,blue+'00');
        c.strokeStyle=iridescent;c.lineWidth=2;
        c.beginPath();c.moveTo(x,edge+42);c.lineTo(x+82,edge-length);c.stroke();
      }
      c.restore();
    }
    for(let i=0;i<476;i++){
      const x=R()*w,y=R()**2*h*.65,rad=.39+R()**3*1.86;
      if(i%6===1)glow(x,y,rad*6,'#bbfafe91','#aec5ff00');
      c.beginPath();c.arc(x,y,rad,0,2*Math.PI);c.fillStyle=i%3?'#fff4e3':'#90eaff';c.fill();
    }
    glow(w*.819,h*.146,119,'#fff9c4aa','#ece6ff00');
    c.beginPath();c.arc(w*.819,h*.146,40,0,2*Math.PI);c.fillStyle='#fff5d8';c.fill();
    for(let i=0;i<7;i++){
      const d=R()*29,a=R()*6.28;c.beginPath();c.arc(w*.819+Math.cos(a)*d,h*.146+Math.sin(a)*d,3+R()*5,0,2*Math.PI);c.fillStyle='#ffddae82';c.fill();
    }
  }else{
    const x=r===2?w*.755:w*.235,y=r===2?h*.19:-.13*h;
    glow(x,y,715,r===2?'#ffefaddd':'#fff8b5aa','#fff7ce00');
    glow(x,y,345,'#fffadddd','#fffaba00');
    if(r===2){c.beginPath();c.arc(x,y,54,0,2*Math.PI);c.fillStyle='#fff5bf';c.fill();}
    for(let j=0;j<6;j++){
      const a=-.45+j*.21,d=.025+R()*.06;
      const shaft=c.createLinearGradient(x,y,x,y+h*.82);
      shaft.addColorStop(0,'#fff6c222');shaft.addColorStop(1,'#ffffdd00');
      c.fillStyle=shaft;c.beginPath();c.moveTo(x,y);c.lineTo(x+h*(a+d),y+h);
      c.lineTo(x+h*a,y+h);c.fill();
    }
    for(let i=0;i<31;i++){
      const tx=R()*w,ty=R()*h*.53;
      c.fillStyle=i%2?'#ffffff17':'#ffffef11';
      for(let j=-2;j<=2;j++){
        c.beginPath();c.ellipse(tx+j*53,ty+R()*6,53+R()*86,2+R()*10,.008,0,Math.PI*2);c.fill();
      }
    }
  }
  const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;
  texture.userData.anchor=r===3?.819:r===2?.755:.235;
  skies.set(b,texture);scene.background=texture;
}

// Individual curved petals, leaves and falling snow, batched into one draw.
export function driftField(scene){
  const nodes=[],palette=[
    ['#ff99a7','#fffada','#ffc5c6','#fff7df'],
    ['#f8ffff','#fff0b8','#99faff','#d6ffff'],
    ['#ed6a31','#ffca36','#ff8746','#f9952a'],
    ['#ffffff','#b6edff','#f5f4ff','#fffadd']
  ];
  const R=random(91387),n=96;
  const petal=new T.SphereGeometry(1,8,5);
  const pos=petal.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i),z=pos.getZ(i);
    pos.setXYZ(i,u*(.59+.21*v),v,.16*z+.33*u*u+.26*v*v);
  }
  pos.needsUpdate=true;petal.computeVertexNormals();
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x362324});
  const flurry=new T.InstancedMesh(petal,m,n);flurry.frustumCulled=false;
  flurry.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const dot=new T.Object3D(),c=new T.Color();
  const snow=new T.SphereGeometry(1,7,4),bubble=new T.TorusGeometry(.87,.107,4,16);
  scene.add(flurry);
  for(let i=0;i<n;i++)nodes.push([R()*45,R()*31,R()*33,.018+.057*R(),R()*1.55+.37,R()*6.28]);
  let area=-1;
  return (t,h,region,game,still=false)=>{
    flurry.visible=!still;
    if(still)return;
    if(area!==region){
      area=region;
      flurry.geometry=region===3?snow:region===1?bubble:petal;
      for(let i=0;i<n;i++)flurry.setColorAt(i,c.set(palette[region][i%4]));
      flurry.instanceColor.needsUpdate=true;
      m.emissive.set(region===3?0x6a84a2:0x251410);
      m.opacity=area===1?.47:1;m.transparent=area===1;m.depthWrite=area!==1;m.needsUpdate=true;
    }
    const size=game?27:16,depth=game?34:14;
    for(const [i,[x,y,z,r,s,phase]] of nodes.entries()){
      const sec=t*(.31+s*.36);
      const dx=(((x+.5*sec-h.x)%size+size*3)%size)-size/2;
      const dz=((z+.16*sec-h.z)%depth+depth*3)%depth-depth+(game?4.2:2.4);
      const life=1-((y+sec*.101)%1),weight=Math.min(1,life*13,(1-life)*11);
      const fade=Math.min(1,(size*.5-Math.abs(dx))*.75,(dz+depth-(game?4.2:2.4))*.65);
      const a=sec*1.24+phase;
      const radius=r*weight*fade*(area===3?.62:area===1?1.24:1.)*(game?1:.86);
      dot.position.set(h.x+dx+.69*Math.sin(a),(area===1?(1.-life):life)*(game?9:6.4)+.08+.075*Math.cos(a),h.z+dz+.35*Math.cos(a));
      dot.scale.setScalar(Math.abs(dx)<1.27&&dz>-.8&&!game?0:radius);
      dot.rotation.set(area===1?-.46:sec*1.85,area===1?0:a*1.45,sec+phase);
      dot.updateMatrix();flurry.setMatrixAt(i,dot.matrix);
    }
    flurry.instanceMatrix.needsUpdate=true;
  };
}

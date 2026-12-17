import * as T from 'three';
import {fabricSurface} from './cloth-light.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {random} from './journey.mjs';
const {PI,sin,cos,sqrt}=Math;
const V=(...v)=>new T.Vector3(...v);
const geometries=new Map();
const diffuse=new T.MeshLambertMaterial({vertexColors:true,toneMapped:false});
const paint=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
// Blend far scenery into the actual sky at this fragment's screen height.
// A uniform fog colour otherwise leaves a hard skyline on a tilted camera.
const atmosphere={sky:{value:null},height:{value:1},width:{value:1},crop:{value:new T.Vector4(1,1,0,0)}};
export function air(texture,height,width=1){
  // Cover the viewport with the painted sky. Preserve the round shape of
  // the moon, and use the same crop for the distance haze below.
  const aspect=width/height/(texture.image.width/texture.image.height);
  const dx=Math.min(1,aspect),dy=Math.min(1,1/aspect);
  const ox=(1-dx)*(texture.userData.anchor??.32),oy=(1-dy)*.84;
  texture.repeat.set(dx,dy);texture.offset.set(ox,oy);
  atmosphere.crop.value.set(dx,dy,ox,oy);
  atmosphere.width.value=width;
  atmosphere.sky.value=texture;atmosphere.height.value=height;
}
const timber=diffuse.clone(),lawn=diffuse.clone();
for(const mat of [diffuse,paint,timber,lawn]){
  const kind=mat===timber?'wood':mat===lawn?'moss':mat===paint?'silk':'felt';
  mat.customProgramCacheKey=()=>'studio-'+kind;
  mat.onBeforeCompile=shader=>{
    if(kind!=='silk')fabricSurface(shader,kind);
    shader.uniforms.skyWindow=atmosphere.crop;
    shader.uniforms.airWidth=atmosphere.width;
    shader.uniforms.airSky=atmosphere.sky;
    shader.uniforms.airHeight=atmosphere.height;
    shader.fragmentShader='uniform vec4 skyWindow;uniform sampler2D airSky;uniform float airHeight;uniform float airWidth;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
      float fade=smoothstep(fogNear,fogFar,vFogDepth);
      vec3 sky=linearToOutputTexel(texture2D(airSky,skyWindow.zw+skyWindow.xy*gl_FragCoord.xy/vec2(airWidth,airHeight))).rgb;
      vec3 haze=mix(fogColor,sky,smoothstep(0.14,0.98,fade));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,fade);
      #endif
    `);
  };
}
const scratch=new T.Object3D();
const white=new T.Color(0xffffff);
const mats={lit:diffuse,silk:paint,wood:timber,moss:lawn};
const color=new T.Color();
function softStar(){
  const shape=new T.Shape();
  const pts=Array.from({length:10},(_,i)=>V(Math.sin(i*PI/5),Math.cos(i*PI/5),0).multiplyScalar(i%2?.56:.98));
  for(const [i,p] of pts.entries()){
    const pre=pts[(i+9)%10].clone().lerp(p,.68),post=pts[(i+1)%10].clone().lerp(p,.68);
    if(i)shape.lineTo(pre.x,pre.y);else shape.moveTo(pre.x,pre.y);
    shape.quadraticCurveTo(p.x,p.y,post.x,post.y);
  }
  shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.19,bevelSegments:3,steps:1,bevelThickness:.13,bevelSize:.105,curveSegments:4});
  g.translate(0,0,-.095);return g;
}
function type(key){
  if(geometries.has(key))return geometries.get(key);
  let geo;
  switch(key){
    case 'puff':geo=new T.SphereGeometry(1,18,12);break;
    case 'ball':geo=new T.SphereGeometry(1,17,12);break;
    case 'bud':geo=new T.SphereGeometry(1,8,6);break;
    case 'cube':geo=new T.BoxGeometry(2,2,2);break;
    case 'block':geo=new RoundedBoxGeometry(2,2,2,2,.21);break;
    case 'loaf':geo=new RoundedBoxGeometry(2,2,2,3,.54);break;
    case 'cylinder':geo=new T.CylinderGeometry(1,1,2,24);break;
    case 'tube':geo=new T.CylinderGeometry(1,1,2,9);break;
    case 'pot':geo=new T.CylinderGeometry(1,.69,2,20);break;
    case 'mount':geo=new T.CylinderGeometry(.12,1,2,12);break;
    case 'peak':geo=new T.ConeGeometry(1,2,12);break;
    case 'ring':geo=new T.TorusGeometry(.92,.08,8,36);break;
    case 'cone':geo=new T.ConeGeometry(1,2,7);break;
    case 'arch':geo=new T.CylinderGeometry(1,1,2,48);break;
    case 'isle':geo=new T.CylinderGeometry(1,.76,2,48);break;
    case 'star':geo=softStar();break;
    case 'leaf':geo=new T.OctahedronGeometry(1);break;
    case 'wing':geo=new T.CylinderGeometry(1,1,2,3);break;
    case 'sail':geo=new T.SphereGeometry(1,5,18,0,PI/6+.01);break;
  }
  const attr=geo.attributes.position;
  const buffer=new Float32Array(attr.count*3);
  for(let k=0;k<attr.count;k++){
    const v=.5+attr.getY(k)*.5,amount=key==='leaf'?1:.76+.24*v;
    buffer[3*k]=amount;buffer[3*k+1]=amount;buffer[3*k+2]=amount*.96+.04;
  }
  geo.setAttribute('color',new T.BufferAttribute(buffer,3));
  geometries.set(key,geo);return geo;
}
function spot(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [n,t] of [[0,1],[.3,.84],[.6,.37],[.86,.05],[1,0]])grad.addColorStop(n,'rgba(255,255,255,'+t+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(c);
}
export const halo=spot();
mats.shade=new T.MeshBasicMaterial({map:halo,transparent:true,opacity:.52,depthWrite:false,toneMapped:false});
geometries.set('shade',new T.PlaneGeometry(2,2).rotateX(-PI/2));
export function contact(w,h,opacity=.53){
  const shadow=new T.Mesh(type('shade'),new T.MeshBasicMaterial({color:'#794728',map:halo,transparent:true,opacity,toneMapped:false,depthWrite:false}));
  shadow.scale.set(w,1,h);
  return shadow;
}
// Compile static primitives in local coordinates into a small set of instanced
// draws. Scenery never has a separate renderer or shadow map per island.
export class Art{
  constructor(seed=42){
    this.rand=random(seed);this.groups=new Map();this.matrix=new T.Matrix4();
  }
  at(x,y,z,ang,scale,fn){
    const save=this.matrix;
    const local=new T.Matrix4().makeRotationY(ang).scale(V(scale,scale,scale)).setPosition(x,y,z);
    this.matrix=save.clone().multiply(local);
    fn(this);this.matrix=save;
  }
  add(k,c,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0,mat='lit'){
    if(mat==='lit'&&k==='arch')mat='moss';
    const key=k+'-'+mat;
    if(!this.groups.has(key))this.groups.set(key,{k,mat,list:[]});
    scratch.position.set(x,y,z);scratch.scale.set(sx,sy,sz);
    scratch.rotation.set(rx,ry,rz,'YXZ');
    scratch.updateMatrix();
    this.groups.get(key).list.push([this.matrix.clone().multiply(scratch.matrix),c]);
  }
  line(c,x,y,z,u,v,w,r,k='tube'){
    const dir=V(u-x,v-y,w-z);
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.clone().normalize());
    const rot=new T.Euler().setFromQuaternion(q,'YXZ');
    this.add(k,c,(x+u)/2,(y+v)/2,(z+w)/2,r,dir.length()/2,r,rot.x,rot.y,rot.z);
  }
  shade(x,z,w,h=w,y=.026){this.add('shade','#524024',x,y,z,w,1,h,0,0,0,'shade');}
  done(shadow=true){
    const group=new T.Group();
    for(const {k,mat,list} of this.groups.values()){
      const mesh=new T.InstancedMesh(type(k),mats[mat],list.length);
      for(let j=0;j<list.length;j++){
        const [matrix,c]=list[j];mesh.setMatrixAt(j,matrix);
        mesh.setColorAt(j,color.set(c||white));
      }
      mesh.receiveShadow=mat!=='silk'&&mat!=='shade';
      mesh.castShadow=shadow&&mesh.receiveShadow&&!['bud','shade','arch','isle'].includes(k);
      group.add(mesh);
    }
    return group;
  }
}
export function flower(a,x,y,z,size,c,tilt=.5,ang=0){
  const h=size*2.45,stem='#54892e';
  a.line(stem,x,y,z,x,y+h,z,size*.085);
  a.add('bud','#76b637',x-size*.5,y+h*.41,z,size*.72,size*.25,size*.24,-.2,ang,-.56);
  for(let i=0;i<5;i++){
    const t=i*Math.PI*.4+ang,dy=cos(t)*size*.61;
    a.add('bud',c,x+sin(t)*size*.61,y+h+dy*cos(tilt),z-dy*sin(tilt),size*.44,size*.56,size*.3,-tilt,0,-t);
  }
  a.add('ball','#ffad17',x,y+h+size*.21*sin(tilt),z+size*.21*cos(tilt),size*.405,size*.4,size*.3,-tilt);
}
export function wild(a,b,x,z,size=1,count=6){
  const R=a.rand;
  for(let i=0;i<count;i++){
    const px=x+(R()-.5)*1.54*size,pz=z+(R()-.5)*.93*size,s=size*(.055+R()*.1);
    if(i%3===0)flower(a,px,0,pz,s,b.flowers[Math.floor(R()*3)],.38+R()*.67,R()*2);
    for(let h=-1;h<=1;h++){
      a.add('bud',h===0?b.rim:b.grass,px+h*s*.64,s*.7,pz+s*.45,s*.31,s*(.6+R()),s*.27,.17,h*.2,h*-.62);
    }
  }
}
export function bush(a,b,x,y,z,r,flowers=true){
  const R=a.rand;
  a.shade(x,z,r*1.55,r*1.19,y+.023);
  for(let k=0;k<9;k++){
    const t=2.399*k,d=k===0?0:r*(.38+.45*R()),s=r*(k===0?.71:.26+R()*.29);
    a.add('ball',b.leaves[(k%2)*2],x+d*cos(t),y+s*.61,z+d*sin(t),s*1.07,s,s);
    if(flowers&&k%2===1)a.add('bud',b.flowers[k%3],x+d*cos(t),y+s*1.55,z+d*sin(t)+s*.32,s*.2);
  }
}
export function tree(a,b,x,y,z,s=1,kind='round'){
  const R=a.rand;
  a.at(x,y,z,R()*6.28,s,()=>{
    a.shade(.13,0,1.66,1.055);
    a.shade(.83,-.43,1.71,1.24);
    a.add('tube','#a25b36',0,1,0,.218,1,.212,0,0,.055);
    if(kind==='fir'){
      for(let k=0;k<3;k++){
        const r=1.21-k*.24;
        a.add('mount',b.leaves[k%3],0,1.58+k*.82,0,r,1,r);
        a.add('mount','#f4fcff',0,1.914+k*.82,0,r*.747,.788,r*.747);
        a.add('ball','#f5fcff',0,2.596+k*.82,0,r*.21,.15,r*.21);
      }
    }else if(kind==='palm'){
      for(let j=0;j<7;j++){
        const t=j*PI*2/7;
        a.at(0,2.22,0,t,1,()=>{
          a.add('ball',b.leaves[j%3],.62,0,0,.94,.18,.37,0,0,-.14);
          a.add('bud',b.leaves[j%3],1.63,-.31,0,.37,.11,.24,0,0,-.66);
          if(j%2)a.add('ball','#aa632c',.26,-.23,0,.21,.27,.2);
        });
      }
    }else{
      const blossom=kind==='blossom',leaves=blossom?['#ffacba','#ffd1c7','#f58ba5']:b.leaves;
      for(const t of [-1,1])a.line('#a15a36',0,1.1,0,t*.89,2.28,.2,.112);
      a.add('puff',leaves[0],0,2.65,0,1.42,1.52,1.34);
      for(let j=0;j<18;j++){
        const t=2.4*j,d=.8+.33*R(),r=.52+.41*R(),v=2.1+R()*1.33;
        a.add('ball',leaves[v>3?1:j%3===0?2:0],d*cos(t),v,d*sin(t),r,r*1.15,r);
        a.add('bud',blossom?'#ffddd1':j%4===0?'#ffbe42':leaves[1],(d+r*.9)*cos(t),v+.12,(d+r*.9)*sin(t),.125,.14,.12);
      }
    }
  });
}
export function fence(a,x,z,u,w,n=4,h=1){
  const dx=(u-x)/n,dz=(w-z)/n,ang=Math.atan2(-dz,dx);
  for(let i=0;i<=n;i++){
    const v=x+dx*i,t=z+dz*i;
    a.add('block','#ffdf9e',v,.36*h,t,.102*h,.4*h,.095*h,0,ang,.055*sin(i*13));
    a.add('block','#bf7940',v,.77*h,t,.124*h,.066*h,.116*h,0,ang);
    a.shade(v,t,.29,.24);
  }
  for(let i=0;i<2;i++)a.add('block',i?'#ffc679':'#e9a867',(x+u)/2,(.19+.31*i)*h,(z+w)/2,Math.hypot(x-u,z-w)/2,.082*h,.058*h,0,ang);
}
export function envelope(a,x,y,z,s,ang=0,wings=false){
  a.at(x,y,z,ang,s,()=>{
    a.add('block','#fff5c9',0,0,0,.56,.39,.08);
    for(let i of [-1,1]){
      a.line('#eb9c57',.49*i,.31,.08,0,-.046,.085,.023);
      a.line('#f1ba79',.47*i,-.306,.079,.16*i,.028,.078,.017);
      if(wings)for(let k=0;k<3;k++)a.add('loaf','#fffdf6',i*(.78-k*.07),.22-k*.155,-.02,.342-k*.04,.102,.075,0,0,i*(.42-.13*k));
    }
    for(let k=0;k<10;k++){
      for(const t of [-1,1])a.add('block',k%2?'#f3af84':'#77b5b9',-.431+k*.095,t*.335,.081,.028,.011,.006,0,0,.32);
    }
    a.add('ball','#cc362c',0,-.047,.098,.158,.154,.056);
    a.add('ball','#ff5b37',0,-.04,.12,.126,.126,.048);
    a.add('star','#ffdf57',0,-.039,.161,.078,.078,.046);
  });
}
export function mailbox(a,x,y,z,s=1,ang=0){
  a.at(x,y,z,ang,s,()=>{
    const red='#ed3623',dark='#972a20',gold='#ffb523';
    a.shade(0,.04,1.01,.8);
    a.add('cylinder',dark,0,.073,0,.558,.088,.558);
    a.add('cylinder',red,0,.208,0,.5,.065,.5);
    a.add('cylinder',red,0,.8,0,.415,.63,.415);
    a.add('cylinder',dark,0,1.407,0,.48,.054,.48);
    a.add('cylinder',gold,0,1.45,0,.47,.029,.47);
    a.add('puff',red,0,1.497,0,.542,.296,.542);
    a.add('cylinder','#ffaf1c',0,1.803,0,.089,.067,.089);
    a.add('block',dark,0,1.18,.403,.337,.104,.05);
    a.add('block','#512823',0,1.17,.455,.297,.05,.015);
    a.add('block','#ffb531',0,1.269,.46,.33,.025,.071,-.07);
    a.add('block','#ffc55a',0,.768,.406,.234,.176,.042);
    envelope(a,0,.774,.441,.361);
    a.add('ball',gold,0,.396,.415,.045);
    a.add('cylinder',gold,0,.24,0,.504,.018,.504);
    a.add('cylinder',gold,0,1.387,0,.482,.017,.482);
    for(let j=-5;j<=5;j++){
      const theta=j*.19;
      a.add('loaf','#ffab56',.421*sin(theta),.29,.421*cos(theta),.023,.009,.008,0,theta);
      a.add('loaf','#ffb564',.421*sin(theta),1.338,.421*cos(theta),.023,.009,.008,0,theta);
    }
    for(let t of [-1,1])a.add('ball','#ffffd0',t*.303,1.264,.53,.02);
    a.add('loaf','#ff7152',-.202,1.693,.326,.103,.034,.033,-.34,-.26,.37);
    for(const t of [-1,1])for(let k=0;k<3;k++)a.add('loaf','#fff9e9',t*(.5+.05*k),.831+.134*k,0,.156+.041*k,.082,.071,0,0,t*(.12+.16*k));
    a.add('tube','#af652e',.411,1.53,-.04,.034,.51,.034);
    a.add('ball',gold,.411,2.063,-.04,.064);
    a.add('block','#ff512f',.579,1.927,-.04,.17,.106,.027,0,-.15,.09);
  });
}
export function cottage(a,b,x,y,z,s=1,ang=0){
  a.at(x,y,z,ang,s,()=>{
    const cream='#ffecb7',wood='#a55b37',tile=b.roof;
    a.shade(0,0,3.5,2.61);
    a.add('block',cream,0,1.26,0,1.79,1.25,1.4);
    a.add('block','#ba714a',0,.17,0,1.86,.17,1.48);
    for(let t of [-1,1]){
      a.add('block',wood,t*1.68,1.26,1.38,.094,1.13,.086);
      for(let k=0;k<5;k++)a.add('block',cream,0,2.4+k*.26,0,1.72-k*.307,.16,1.38);
      a.add('block',wood,t*1.01,3.04,0,1.39,.166,1.73,0,0,-.64*t);
      for(let j=0;j<=8;j++)for(let k=0;k<5;k++){
        const color=k%3===1?({'#e45936':'#ff7748','#16b5be':'#0e9ba3','#a73336':'#cb512e','#8d559e':'#7065ad'}[tile]||tile):tile;
        a.add('loaf',color,t*(.19+k*.417),3.958-.306*k,(j-4)*.39,.35,.134,.235,0,0,-.64*t);
      }
      a.add('block','#ffe5ae',t*1.011,3.072,1.742,1.34,.088,.08,0,0,-.64*t);
    }
    a.add('cylinder','#bd5837',0,4.079,0,.157,1.924,.157,PI/2);
    if(tile==='#8d559e'){
      for(const t of [-1,1]){
        a.add('loaf','#fffdf4',t*1.04,3.539,0,1.357,.159,1.82,0,0,-.64*t);
        for(let j=-3;j<=3;j++)a.add('puff','#fffdfb',t*1.936,2.794,j*.48,.228,.217,.364);
      }
      a.add('puff','#fffeec',1.24,4.59,-.59,.453,.125,.411);
    }
    a.add('block',wood,1.24,3.7,-.59,.29,.78,.277);
    a.add('block','#f08c52',1.24,4.425,-.59,.367,.112,.344);
    a.add('block',wood,0,.919,1.429,.52,.77,.077);
    a.add('cylinder',wood,0,1.558,1.443,.52,.069,.52,PI/2);
    a.add('block','#149b9c',0,.926,1.522,.433,.78,.057);
    a.add('cylinder','#149b9c',0,1.571,1.536,.435,.046,.435,PI/2);
    a.add('ball','#ffa716',.25,.782,1.645,.077);
    a.add('block','#eed095',0,.077,1.78,.847,.087,.432);
    for(let i=-2;i<=2;i++)a.add('cube','#137d81',.139*i,.901,1.582,.007,.721,.003);
    garland(a,0,1.28,1.598,.764);
    for(let t of [-1,1]){
      a.add('block',wood,t*.607,1.578,1.613,.07,.053,.214);
      a.add('pot','#ffcf72',t*.607,1.363,1.742,.088,.168,.088);
      a.add('cylinder','#8a4830',t*.607,1.502,1.742,.109,.041,.109);
      a.add('cylinder','#a55427',t*.607,1.196,1.742,.098,.026,.098);
    }
    for(const t of [-1,1]){
      a.add('block',wood,t*1.13,1.27,1.414,.4,.468,.083);
      a.add('block','#63afbf',t*1.13,1.27,1.493,.343,.405,.021);
      for(let k of [-1,1]){
        a.add('block',tile==='#8d559e'?'#ffce58':'#91d6da',t*1.13+k*.159,1.366,1.511,.136,.25,.01);
        a.add('loaf','#fff3c2',t*1.13+k*.22,1.256,1.53,.067,.389,.028,0,0,k*.143);
        a.add('loaf','#ffbe56',t*1.13+k*.22,1.172,1.567,.077,.039,.012);
      }
      a.add('cube',cream,t*1.13,1.27,1.53,.034,.405,.026);
      a.add('cube',cream,t*1.13,1.27,1.54,.362,.025,.026);
      a.add('block',wood,t*1.13,.768,1.54,.46,.094,.149);
      for(let i=-1;i<=1;i++)flower(a,t*1.13+i*.2,.84,1.64,.083,b.flowers[i+1]);
    }
    for(let i=-5;i<=5;i++){
      const c=i%2?'#fff9d9':tile;
      a.add('block',c,i*.281,2.21,1.703,.147,.065,.394,.34);
      a.add('loaf',c,i*.281,2.016,2.052,.148,.126,.047);
      a.add('ball',c,i*.281,1.93,2.055,.144,.097,.049);
      for(let j=-1;j<=1;j++)a.add('tube','#ffdc8e',i*.281+j*.069,1.928-.027*cos(j),2.108,.008,.019,.008,.02,0,1.57-.32*j);
    }
    a.add('cylinder',wood,0,2.93,1.404,.564,.106,.564,PI/2);
    a.add('cylinder',tile,0,2.93,1.532,.49,.051,.49,PI/2);
    envelope(a,0,2.93,1.592,.61);
  });
}
export function balloon(a,x,y,z,s,c){
  a.at(x,y,z,.26,s,()=>{
    for(let k=0;k<12;k++)a.add('sail',k%2?c:'#fff5c9',0,0,0,1.33,1.52,1.33,0,k*PI/6);
    a.add('pot',c,0,-1.34,0,.579,.29,.58);
    a.add('pot','#ab6032',0,-2.2,0,.37,.24,.37);
    a.add('cylinder','#fdb64d',0,-2,0,.4,.05,.4);
    for(let t of [-1,1])a.line('#955639',t*.3,-2,.05,t*.47,-1.29,0,.024);
  });
}
export function windmill(a,b,x,y,z,s){
  a.at(x,y,z,0,s,()=>{
    a.add('pot','#fff2ce',0,1.32,0,.94,1.32,.94,PI);
    a.add('peak',b.roof,0,3.11,0,.93,.73,.93);
    a.add('loaf','#8b4b34',0,.522,.818,.277,.531,.16);
    a.add('block','#60bcdb',-.43,1.39,.65,.15,.18,.071);
    a.add('cylinder','#a95837',0,2.478,0,.833,.066,.833);
    for(let i=0;i<14;i++){
      const t=i*PI/7;
      a.add('tube','#d28a4c',.868*cos(t),2.616,.868*sin(t),.028,.186,.028);
      a.line('#ffcd72',.868*cos(t),2.761,.868*sin(t),.868*cos(t+.45),2.761,.868*sin(t+.45),.03);
    }
    for(const k of [-1,1]){
      a.add('block','#aa542c',k*.57,1.474,.635,.156,.213,.05,0,k*.68,0);
      a.add('block','#9edceb',k*.591,1.474,.673,.109,.163,.046,0,k*.68,0);
    }
    a.add('ball','#ffb72d',0,3.843,0,.122);
  });
  const blades=new Art();
  for(let k=0;k<4;k++){
    const t=k*PI/2;
    blades.add('block','#a85c34',cos(t)*1.08,sin(t)*1.08,0,1.156,.081,.068,0,0,t);
    blades.add('block','#fff9df',cos(t)*1.41,sin(t)*1.41,.02,.776,.255,.05,0,0,t);
    blades.add('block',b.roof,cos(t)*2,sin(t)*2,.036,.072,.26,.052,0,0,t);
    for(let j=0;j<5;j++){
      const w=.7+.306*j;
      blades.add('block','#dda558',cos(t)*w,sin(t)*w,.087,.022,.24,.019,0,0,t);
    }
    for(const d of [-1,1])blades.add('block','#b9673c',cos(t)*1.357-sin(t)*.219*d,sin(t)*1.357+cos(t)*.219*d,.078,.81,.031,.018,0,0,t);
  }
  blades.add('ball','#ffac20',0,0,.124,.244,.244,.16);
  const wheel=blades.done(false);wheel.position.set(x,y+2.6*s,z+.99*s);wheel.scale.setScalar(s);return wheel;
}


// Landmarks are modelled at the same scale as the mail box so they are
// recognisable from the crossing and are still legible at the arrival camera.
export function beacon(a,x,z){
  const chalk='#fff2cc',red='#fa4530',teal='#167b89';
  a.at(x,0,z,-.24,1,()=>{
    a.add('cylinder',teal,0,.12,0,.97,.128,.97);
    for(let i=0;i<6;i++){
      const r=.85-.046*i;
      a.add('cylinder',i%2?red:chalk,0,.482+.46*i,0,r,.237,r);
    }
    a.add('cylinder',teal,0,3.064,0,.919,.151,.919);
    a.add('cylinder','#ffea7e',0,3.65,0,.574,.444,.574,0,0,0,'silk');
    for(let i=0;i<8;i++){
      const t=.25*PI*i;
      a.add('tube',teal,.584*cos(t),3.633,.584*sin(t),.041,.46,.041);
    }
    a.add('peak',red,0,4.457,0,.89,.448,.89);
    a.add('ball',golden,0,4.99,0,.136);
    a.add('loaf',teal,0,.623,.813,.269,.458,.09);
    for(let i=1;i<=2;i++){
      a.add('cylinder',teal,0,.652+.938*i,.782-i*.074,.208,.09,.208,PI*.5);
      a.add('cylinder','#ffeb9c',0,.652+.938*i,.878-i*.074,.151,.05,.151,PI*.5);
    }
  });
}
const golden='#ffbd24';
export function harvest(a,x,z,s){
  a.at(x,0,z,.46,s,()=>{
    a.shade(0,0,1.3,.89);
    for(let i=0;i<8;i++){
      const t=PI*.25*i;
      a.add('ball',i%2?'#ff9930':'#ff7c18',.37*cos(t),.468,.37*sin(t),.352,.535,.352);
    }
    a.add('tube','#6d7824',.045,1.069,0,.105,.21,.1,0,0,-.26);
    a.add('bud','#779439',-.179,1.047,0,.29,.078,.175,0,0,-.276);
  });
}
export function snowFriend(a,x,z,s){
  a.at(x,0,z,.6,s,()=>{
    a.shade(0,0,.8,.69);
    a.add('puff','#fffefa',0,.493,0,.55,.61,.55);
    a.add('puff','#fffcf6',0,1.272,0,.484);
    a.add('cylinder','#ee4241',0,.933,0,.482,.085,.482);
    a.add('loaf','#ec3636',.22,.682,.47,.108,.29,.056,0,.2,.176);
    for(let i of [-1,1]){
      a.add('ball','#613827',i*.188,1.32,.432,.051,.063,.037);
      a.add('ball','#ff9f9d',i*.291,1.21,.382,.077,.041,.019);
      a.line('#a56437',i*.44,.709,0,i*.918,1.024,.082,.042);
    }
    a.add('peak','#ff8813',0,1.236,.546,.069,.161,.069,PI/2);
    a.add('cylinder','#3b5b90',0,1.65,0,.49,.055,.49);
    a.add('pot','#264977',0,1.857,0,.35,.193,.35);
    a.add('star',golden,0,1.85,.335,.117,.117,.097);
  });
}


// Ribbon parcels, letter seals and the scalloped awning use the same units
// on the island previews and the full-size buildings.
export function parcel(a,x,y,z,s=1,angle=0,kind=0){
  const box=['#cd854b','#5ac5aa','#ffd374','#db634b'][kind],tape=['#a9362b','#ffefd0','#f1664f','#ffe38e'][kind];
  a.at(x,y,z,angle,s,()=>{
    a.shade(.01,.04,.72,.52);
    a.add('block',box,0,.31,0,.521,.31,.42);
    a.add('block',box,0,.623,0,.557,.084,.45);
    a.add('block',tape,0,.361,0,.058,.362,.46);
    a.add('block',tape,0,.356,0,.569,.36,.058);
    a.add('block','#ffe8b1',.259,.413,.428,.132,.074,.011,0,0,.18);
    a.add('star','#ed4d49',.312,.407,.447,.044,.044,.018);
    for(let k of [-1,1])a.add('ring',tape,.118*k,.78,0,.143,.069,.292,.02,.31,.41*k);
    a.add('ball',tape,0,.768,0,.069);
  });
}
export function garland(a,x,y,z,s,rot=0){
  a.at(x,y,z,rot,s,()=>{
    for(let j=0;j<22;j++){
      const angle=j*Math.PI/11,dx=cos(angle),dy=sin(angle);
      a.add('bud',j%2?'#65b860':'#31935b',dx*.28,dy*.28,0,.11,.062,.052,0,0,angle+.85);
      if(j%4===0)a.add('ball','#ffa63c',dx*.28,dy*.28,.056,.045);
    }
    for(let j of [-1,1]){
      a.add('loaf','#de422c',j*.085,-.28,.085,.091,.068,.044,0,0,j*.22);
      a.add('block','#f14d42',j*.079,-.39,.08,.038,.113,.022,0,0,j*.45);
    }
    a.add('ball','#ffcd5c',0,-.274,.14,.055);
  });
}
export function wayPost(a,x,z,angle,kind,scale=1){
  const front=kind==='stamp'?'#aa4c86':kind==='gap'?'#e85a36':kind==='end'?'#cd4937':'#219691';
  a.at(x,0,z,angle,scale,()=>{
    a.shade(0,0,.49,.34);
    a.add('tube','#8c4c27',0,.61,0,.061,.61,.061);
    a.add('cylinder','#ffc557',0,1.21,0,.091,.06,.091);
    a.add('block','#ffdf8f',0,.859,0,.461,.316,.071,0,0,.078);
    a.add('block',front,0,.859,.075,.402,.266,.039,0,0,.078);
    for(let k of [-1,1])a.add('ball','#ffcd77',.339*k,.859+.018*k,.116,.024);
    if(kind==='stamp'){
      a.add('block','#fff8e2',0,.87,.133,.137,.166,.017,0,0,.15);
      a.add('star',front,0,.871,.156,.104,.104,.041);
    }else if(kind==='end')envelope(a,0,.87,.146,.385);
    else{
      const n=kind==='gap'?2:1;
      for(let j=0;j<n;j++)for(let k of [-1,1]){
        a.add('loaf','#fff6d8',.089*k,.91+.152*(j-n*.5+.35),.13,.142,.041,.031,0,0,-k*.677);
      }
    }
  });
}
export function kite(a,x,y,z,s=1,rot=.21){
  a.at(x,y,z,rot,s,()=>{
    const cream='#ffedb1';
    for(const i of [-1,1]){
      a.add('loaf',i<0?'#df4636':'#199b96',i*.33,0,0,.369,.071,.747,0,i*.25,i*.24);
      a.line(cream,0,.04,.89,i*.668,.14,0,.022);
      a.line(cream,0,.04,-.89,i*.668,.14,0,.022);
    }
    a.add('star','#ffb030',0,.1,0,.249,.249,.141,-Math.PI/2);
  });
}

export function isle(a,b,x,y,z,r,depth,detail=true){
  a.at(x,y,z,0,r,()=>{
    a.add('isle',b.soil,0,-.33*depth,0,.978,.305*depth,.978);
    a.add('isle',b.rim,0,-.108,0,1,.093,1);
    a.add('arch',b.turf,0,-.045,0,1,.045,1);
    a.add('pot',b.soil,0,-.64*depth,0,.69,.22*depth,.69);
    if(detail){
      const count=Math.max(34,Math.round(r*18.8));
      for(let j=0;j<count;j++){
        const t=2*PI*j/count;
        a.line('#fff1bd',.965*cos(t),.009,.965*sin(t),.965*cos(t+1.3*PI/count),.009,.965*sin(t+1.3*PI/count),.0057);
        if(j%2===0)a.add('bud','#ffeab9',.997*cos(t),-.076,.997*sin(t),.005,.041,.006,0,-t,.12);
      }
    }
    for(let k=0;k<12;k++){
      const t=k*PI/6,r=.1+a.rand()*.15;
      a.add('bud',k%3?b.rim:b.leaves[0],.962*cos(t),-.137,.962*sin(t),.121,r*.516,.12);
      if(k%3===0)a.add('bud',b.soil,.57*cos(t),-.5*depth,.58*sin(t),.292,.48*depth,.286);
      if(detail)for(let j=0;j<3;j++)a.add('bud',b.leaves[j],.963*cos(t)+j*.014,-.17-j*.093,.963*sin(t),.046,.089,.055,-.38,t);
    }
  });
}
export function dissolve(group){
  group.traverse(m=>{if(m.isInstancedMesh)m.dispose();});
  group.removeFromParent();
}

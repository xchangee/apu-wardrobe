import * as T from 'three';
import {Art,envelope} from './craft.js';
import {cap,floorAt} from './journey.mjs';
const {cos,sin,PI}=Math;

// One little courier in four seasonal uniforms. Feet, wings and head have
// separate pivots, so a hop, a blink and a wave can overlap.
export function courier(x,y,z,s=.46,region=0){
  const [down,capColor,band]=[
    ['#ffbf37','#117e90','#ffb841'],['#bbebfd','#2361a1','#ff674f'],
    ['#f29341','#9b452e','#fff1af'],['#6689c4','#c33d52','#fff4c9'],['#fff1c1','#6b4689','#ffbc25']
  ][region];
  const group=new T.Group(),body=new Art(),face=new Art(),hat=new Art();
  const gaze=new Art(),wings=[];
  group.position.set(x,y,z);group.scale.setScalar(s);
  const bodyPivot=new T.Group(),head=new T.Group();
  body.add('puff',down,0,.501,.011,.57,.522,.478);
  body.add('puff','#fff4d9',0,.54,.168,.469,.44,.349);
  body.add('ball',down,0,.47,-.461,.214,.117,.353,-.3);
  for(let j of [-1,1]){
    body.add('loaf','#e7821c',.216*j,.083,.179,.145,.073,.213,0,.2*j);
    const wing=new Art();
    wing.add('puff',down,.152*j,-.116,-.034,.171,.299,.145,0,0,j*.64);
    for(let k=0;k<3;k++)wing.add('ball',k===1?'#ffe5a6':down,j*(.199-k*.052),-.214,.111-k*.127,.101,.175,.085,0,0,j*.756);
    const pivot=wing.done(false);
    pivot.position.set(j*.439,.523,0);bodyPivot.add(pivot);wings.push(pivot);
  }
  body.add('block',capColor,0,.62,.445,.205,.053,.076,0,0,-.24);
  body.add('block',capColor,-.04,.606,.445,.053,.17,.076,0,0,.24);
  body.add('ball',band,0,.587,.515,.068);
  face.add('puff',down,0,0,0,.568,.455,.491);
  face.add('puff','#fff7da',0,-.093,.221,.496,.35,.353);
  for(const sign of [-1,1]){
    face.add('ball','#ff9a81',sign*.35,-.109,.469,.081,.044,.029);
    gaze.add('ball','#49312b',sign*.219,.007,.536,.055,.072,.037);
    gaze.add('ball','#fffbee',sign*.219-.011,.035,.574,.014);
  }
  face.add('loaf','#ef8122',0,-.061,.584,.119,.059,.112,.16);
  face.add('loaf','#ffab25',0,-.023,.594,.14,.055,.139,.23);
  hat.add('cylinder',capColor,0,0,0,.437,.103,.374);
  hat.add('puff',capColor,0,.117,0,.524,.181,.422);
  hat.add('ball',capColor,0,-.076,.334,.383,.055,.251);
  hat.add('cylinder',band,0,.006,0,.447,.026,.388);
  hat.add('ball',band,0,.308,0,.066,.038,.065);
  envelope(hat,0,.097,.392,.337);
  // The final stamp collection unlocks a gold crest. Each earlier courier
  // wears a different keepsake on its cap and a different collar.
  if(region===4){
    for(const k of [-1,0,1]){
      hat.add('peak','#fcae15',k*.19,.389,0,.137,k?.145:.219,.118,0,0,-.233*k);
      hat.add('ball','#fff492',k*.229,k?.538:.603,0,.053);
    }
    hat.add('star','#fff383',0,.293,.342,.173,.173,.182);
    body.add('star','#ffb119',0,.449,.532,.133,.133,.161);
  }else if(region===3){
    for(const k of [-1,1]){
      hat.add('puff','#fffef9',k*.516,-.273,0,.139,.203,.168);
      hat.add('puff','#ef4c66',k*.566,-.273,0,.112,.158,.15);
      body.add('loaf','#ff6355',k*.112,.594,.469,.149,.084,.069,0,0,k*.48);
    }
  }else if(region===1){
    for(const k of [-1,1])body.add('loaf','#257997',k*.137,.591,.482,.227,.064,.069,0,0,k*.543);
    hat.add('ring','#fff9e8',-.423,.169,.157,.143,.143,.141,0,-.5);
    hat.add('star','#ffb43a',-.423,.183,.17,.12,.12,.16,0,-.43);
  }else if(region===2){
    hat.add('bud','#7ec34a',-.361,.29,.099,.079,.273,.075,.21,.1,.66);
    for(const k of [0,1])hat.add('ball','#df4c33',-.381+k*.101,.237,.257-k*.14,.088);
    body.add('loaf','#8eb942',-.098,.594,.51,.211,.084,.07,0,0,-.21);
  }
  const eyes=gaze.done(false),peak=hat.done(false);
  peak.position.set(.024,.405,.024);peak.rotation.set(.045,.05,-.12);
  head.add(face.done(false),eyes,peak);
  head.position.set(0,.908,.049);
  bodyPivot.add(body.done(),head);group.add(bodyPivot);
  const rest=-.39;
  group.rotation.y=rest;
  return {group,animate(t,cheer=0,still=false,flight=0){
    const now=still?.045:t;
    const hop=cheer?Math.abs(sin(cheer*PI*2))*.38:0;
    bodyPivot.position.y=hop;
    head.rotation.y=.176*sin(now*1.5)+.1*cos(now*.68);
    head.rotation.z=-.077+.096*sin(now*1.97);
    head.rotation.x=cheer?-.15:-.046+.055*cos(now*1.75);
    bodyPivot.scale.y=1+.019*sin(now*2.4);
    eyes.scale.y=now%3.847<.103?.12:1;
    bodyPivot.rotation.x=flight*.228;
    for(let k=0;k<2;k++){
      wings[k].rotation.z=(k*2-1)*(flight?.69+.93*sin(now*18):cheer?.93+.62*sin(cheer*22):.14+.18*Math.cos(now*4+k*.26));
    }
  }};
}

export function arrival(){
  const bag=new T.Group(),a=new Art();
  envelope(a,0,0,0,1,0,true);
  const letter=a.done(false);bag.add(letter);
  const confetti=new Art(),r=confetti.rand;
  const count=74,temp=new T.Object3D();
  const strips=Array.from({length:count},(_,i)=>{
    confetti.add('cube',['#ed5f4d','#ffbf32','#fbf1cf','#ff8bab','#0fd4c2'][i%5],0,0,0,.01);
    return {vx:(r()-.51)*5.9,vy:2.75+r()*4.34,vz:r()*2.6-1.23,spin:r()*13-7,k:r()*6.28,delay:r()*.31};
  });
  const parts=confetti.done(false),stream=parts.children[0];
  stream.frustumCulled=false;stream.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bag.add(parts);bag.visible=false;
  const smooth=x=>x*x*(3-2*x);
  return {group:bag,animate(t,from,end){
    bag.visible=t<3.3;
    const a=cap((t-.17)/.889,0,1),v=smooth(a),arch=sin(PI*v);
    letter.visible=a>0&&a<1;
    letter.position.set(from.x+v*(end.x-.096-from.x)-.35*arch,
      1.09+.618*v+.841*arch,end.z+2.11-1.505*v+.49*arch);
    letter.rotation.set(.21*arch+Math.pow(v,3.2)*1.49,-.12+arch*.363,.371*sin(a*6.28));
    const scale=(.66+.18*arch-.117*v)*cap(a*6,0,1)*cap((1.-a)*7,0,1);
    letter.scale.setScalar(scale);
    parts.visible=t>1.;
    if(!parts.visible)return;
    parts.position.set(end.x-.39,2.05,end.z+.79);
    for(const [i,p] of strips.entries()){
      const f=t-1.-p.delay;
      const size=cap(f*14,0,1)*cap((1.9-f)*2.7,0,1);
      const vy=Math.max(p.vy-11.6*f,-1.05);
      const peak=(p.vy+1.05)/11.6;
      const y=f<peak?p.vy*f-5.8*f*f:p.vy*peak-5.8*peak*peak+(f-peak)*vy;
      temp.position.set(p.vx*(1.-Math.exp(-f*2.3))+.16*sin(5*f+p.k),y,p.vz*f);
      temp.scale.set(.021*size,.054*size,.007*size);
      temp.rotation.set(2.1*f+p.k,f*p.spin,.6*f*p.spin);
      temp.updateMatrix();stream.setMatrixAt(i,temp.matrix);
    }
    stream.instanceMatrix.needsUpdate=true;
  }};
}

// The guide scouts the optional stamp fork. Offset relative to the camera
// while travelling, then lead in world space when the branch comes into view.
export function companion(world,uniform){
  const bird=courier(0,0,0,.367,uniform),{group}=bird;
  const shade=new Art();shade.shade(0,0,.492,.332);
  const shadow=shade.done(false);
  const seal=world.pickups.find(o=>o.type==='stamp');
  const branch=world.bridges.find(b=>b.b.kind==='stamp')?.a;
  const target=new T.Vector3(),point=new T.Vector3();
  group.rotation.order='YXZ';
  let seen=false;
  const tail=new Art();
  for(let i=0;i<3;i++)tail.add('star',i%2?'#fc95cd':'#fff1ba',0,0,0,.1);
  const tokens=tail.done(false);
  group.add(tokens);tokens.visible=false;
  const strip=tokens.children[0],temp=new T.Object3D();
  strip.instanceMatrix.setUsage(T.DynamicDrawUsage);strip.frustumCulled=false;
  function update(t,dt,h,azimuth,short){
    const near=branch&&seal&&!seal.taken&&Math.hypot(h.x-branch.x,h.z-branch.z)<6.25;
    const speed=Math.hypot(h.vx,h.vz);
    const aim=near?Math.atan2(seal.x-h.x,seal.z-h.z):azimuth-.36;
    const dist=near?2.66:1.253;
    const x=near?Math.sin(aim):-cos(azimuth),z=near?Math.cos(aim):sin(azimuth);
    target.set(h.x+dist*x+.176*sin(azimuth),1.21+Math.max(0,h.y)*.624+(short?0:.108*sin(t*5.4)),h.z+dist*z+.186*cos(azimuth));
    const k=1-Math.exp(-dt*(near?6:10));
    if(!seen||point.distanceTo(target)>6.38)point.copy(target);
    else point.lerp(target,k);
    seen=true;
    group.position.copy(point);
    shadow.visible=!!floorAt(world,point);
    shadow.position.set(point.x,.03,point.z);
    shadow.scale.setScalar(1/Math.max(1,.82*point.y));
    const angle=near?aim:!speed||speed<1?azimuth+.43:Math.atan2(h.vx,h.vz)-.18;
    const diff=angle-group.rotation.y;
    group.rotation.y+=Math.atan2(sin(diff),cos(diff))*k;
    group.rotation.x=speed>3?.08:-.47;
    group.rotation.z=(short?0:sin(t*3.3)*.092)+(near?-.12:0);
    bird.animate(t,0,short,short?0:1);
    tokens.visible=near;
    if(near){
      for(let i=0;i<3;i++){
        const p=t*2.8+i*2.094;
        temp.position.set(sin(p)*1.18,1.57+.22*cos(p*2),cos(p)*.81);
        temp.rotation.set(0,-group.rotation.y+azimuth,p);
        temp.scale.setScalar(.81+.43*sin(t*4.7+i));temp.updateMatrix();strip.setMatrixAt(i,temp.matrix);
      }
      strip.instanceMatrix.needsUpdate=true;
    }
  }
  return {group,shadow,update};
}

import {wrist} from './wrist-clearance.js';
import {headMotion} from './head-motion.js';
import {trimSwing} from './city-swing.js';
import * as T from 'three';
import {mid,sectors} from './binding.js';
import {makeBodyColliders} from './collision-body.js';
import {makeClothContacts} from './cloth-contact.js';
import {panelsFor,predict,constrain,strainLimit,bodyContact,finishPanel,writeField} from './cloth-solver.js';
import {posePoint} from './cloth-grid.js';
import {hardware} from './hardware-contact.js';

const G=9.8; // Y up. Jump rises .417 scene units over a 14/24 s flight.
const {clamp}=T.MathUtils;
const {cos,sin,min,max,exp}=Math;
const V=(...v)=>new T.Vector3(...v);
const up=V(0,1,0), scale=V(1,1,1), down=V(0,-G,0);

// A probe follows its rest point in world space, including the offset from
// the supporting bone. During a spin the inside and outside hems therefore
// see different accelerations, even at a constant angular velocity.
class Probe {
  constructor(point){
    this.point=point;
    this.p=V();this.last=V();this.velocity=V();this.delta=V();
    this.acceleration=V();this.force=V();
    this.dt=0;
  }
  update(frame,dt){
    const {p,last,velocity,delta,acceleration,force}=this;
    p.copy(this.point).applyMatrix4(frame.matrix);
    if(dt>1e-5){
      delta.subVectors(p,last).divideScalar(dt);
      if(this.dt){
        // The animation is sampled from linear 24 fps tracks. Filter
        // acceleration impulses at the keys before applying the torque.
        velocity.subVectors(delta,velocity).multiplyScalar(2/(dt+this.dt)).clampLength(0,62);
        acceleration.lerp(velocity,1-exp(-dt/.045)).clampLength(0,26);
      }
      velocity.copy(delta);
      this.dt=dt;
    }
    last.copy(p);
    return force.subVectors(frame.gravity,acceleration).applyQuaternion(frame.inverse);
  }
}
class Hinge {
  x=0; v=0;
  step(h,torque,k,drag,lo,hi){
    this.v+=(torque-k*this.x-drag*this.v)*h;
    this.x+=this.v*h;
    if(this.x<lo||this.x>hi){
      this.x=clamp(this.x,lo,hi);
      this.v=0;
    }
  }
}

const rotation=new T.Quaternion(), secondary=new T.Quaternion(), offset=V();
function around(matrix,pivot,q,dy=0){
  offset.copy(pivot).applyQuaternion(q).negate().add(pivot);
  offset.y+=dy;
  return matrix.compose(offset,q,scale);
}
function hang(shape){
  const {pivot,kind,axis,length:L}=shape;
  const bag=kind==='bag',handle=kind==='handle',soft=kind==='tail';
  const probe=new Probe(pivot),sway=new Hinge(),lift=new Hinge();
  const tip=soft?new Hinge():null;
  const fringe=shape.paired?new Hinge():null;
  const bend=pivot.clone();bend.y-=L*.49;
  const second=new T.Matrix4();
  const k=handle?54:shape.paired?15:soft?33:bag?66:13;
  const drag=handle?12:soft?7.6:bag?11:5.4;
  const maxSway=handle?.122:soft?.32:.39;
  const maxLift=bag?.154:handle?.20:.335;
  const roll=axis||V(1,0,0),forward=V(0,0,1);
  return {
    advance(frame,dt){
      const f=probe.update(frame,dt);
      const normal=bag?f.z*roll.x-f.x*roll.z:f.z;
      const steps=max(1,Math.ceil(dt*120)),h=dt/steps;
      for(let j=0;j<steps;j++){
        // Project effective gravity onto the tangent of each pendulum.
        // The two eyelets of a shoulder bag permit only a single axis.
        if(!bag)sway.step(h,(f.x*cos(sway.x)+f.y*sin(sway.x))/L,k,drag,-maxSway,maxSway);
        lift.step(h,(normal*cos(lift.x)+f.y*sin(lift.x))/L,k,drag,handle?-.16:0,maxLift);
        if(tip)tip.step(h,(f.x*cos(sway.x+tip.x)+f.y*sin(sway.x+tip.x))*.52/L-2*sway.v,64,8,-.20,.20);
        if(fringe)fringe.step(h,(f.x*cos(sway.x+fringe.x)+f.y*sin(sway.x+fringe.x))*.37/L-1.6*sway.v,92,10,-.16,.16);
      }
    },
    contact(pitch,angle){
      function correct(hinge,amount,lo,hi){
        const delta=clamp(amount*.78,-.062,.062);
        hinge.x=clamp(hinge.x+delta,lo,hi);
        // Dissipate the incoming component without moving the pivot.
        if(delta*hinge.v<0)hinge.v*=-.08;
        else hinge.v*=.82;
      }
      correct(lift,pitch,handle?-.16:0,maxLift);
      if(!bag)correct(sway,angle,-maxSway,maxSway);
    },
    write(out,gain){
      if(soft)gain*=shape.flex??1;
      const swing=gain*sway.x;
      const pitch=gain*lift.x;
      rotation.setFromAxisAngle(roll,-pitch).multiply(secondary.setFromAxisAngle(forward,swing));
      around(out[0],pivot,rotation);
      if(tip){
        around(second,bend,secondary.setFromAxisAngle(forward,gain*tip.x));
        out[1].multiplyMatrices(out[0],second);
        if(fringe){
          out[2].copy(out[0]);
          around(second,bend,secondary.setFromAxisAngle(forward,gain*fringe.x));
          out[3].multiplyMatrices(out[0],second);
        }
      }
    }
  };
}

function skirt(shape){
  const {waist,edge,flex,cape,full}=shape;
  const details=shape.trims&&trimSwing(shape.trims,Probe,down);
  const length=waist-edge;
  // The original cut already hangs under gravity at rest. Include its
  // built-in flare in the gravity torque to retain precisely that silhouette.
  const flare=full?.292:cape?.42:.102;
  const k=full?82:cape?109:188;
  const drag=(full?8.4:cape?10:15)*shape.damping;
  const strips=Array.from({length:sectors},(_,i)=>{
    const a=i*2*Math.PI/sectors,x=sin(a),z=cos(a);
    const radius=1/Math.hypot(x/(cape?.753:.535),z/(cape?.502:.429));
    const pivot=V(mid+radius*x,waist,radius*z);
    const r=radius+length*Math.tan(flare);
    return {pivot,axis:V(-z,0,x),x,z,r,probe:new Probe(V(mid+r*x,edge,r*z)),
      open:new Hinge(),twist:new Hinge(),compression:new Hinge()};
  });
  const center=V(mid,waist,0),twist=new T.Matrix4();
  const neighbour=(i,kind)=>strips[(i+sectors-1)%sectors][kind].x+strips[(i+1)%sectors][kind].x-2*strips[i][kind].x;
  return {
    advance(frame,dt){
      details?.advance(frame,dt);
      for(const s of strips){
        const f=s.probe.update(frame,dt);
        s.normal=f.x*s.x+f.z*s.z;
        s.tangent=f.x*s.z-f.z*s.x;
        s.vertical=f.y;
      }
      const steps=max(1,Math.ceil(120*dt)),h=dt/steps;
      for(let j=0;j<steps;j++){
        for(const [i,s] of strips.entries()){
          const angle=s.open.x+flare;
          const force=s.normal*cos(angle)+s.vertical*sin(angle)+G*sin(flare);
          s.pull=force*flex/length+108*neighbour(i,'open');
          s.turn=flex*s.tangent/s.r+168*neighbour(i,'twist');
        }
        for(const s of strips){
          s.open.step(h,s.pull,k,drag,full?-.054:-.009,.275*flex);
          s.twist.step(h,s.turn,k*.89,drag,-.138*flex,.138*flex);
          s.compression.step(h,(s.vertical+G)*flex*.33,215,15,-.021*flex,.034*flex);
        }
      }
    },
    write(out,gain){
      for(const [i,s] of strips.entries()){
        around(out[i],s.pivot,rotation.setFromAxisAngle(s.axis,s.open.x*gain),gain*s.compression.x);
        around(twist,center,secondary.setFromAxisAngle(up,s.twist.x*gain));
        out[i].premultiply(twist);
      }
      out[sectors].copy(out[0]);
      details?.write(out,sectors+1,gain);
    }
  };
}

function driver(skeleton,name,gravity){
  const i=skeleton.bones.findIndex(b=>b.name===name);
  const bone=skeleton.bones[i],bind=skeleton.boneInverses[i];
  const matrix=new T.Matrix4(),inverse=new T.Quaternion(),origin=V(),size=V();
  return {matrix,inverse,gravity,attachment:{bone,inverse:bind},update(){
    bone.updateWorldMatrix(true,false);
    matrix.multiplyMatrices(bone.matrixWorld,bind);
    matrix.decompose(origin,inverse,size);
    inverse.invert();
  }};
}
export function wardrobeDynamics(model){
  const ground=model.getObjectByName('Apu_Ground');
  if(!ground)return;
  let skeleton;
  model.traverse(m=>{if(!skeleton&&m.skeleton?.bones.includes(ground))skeleton=m.skeleton;});
  if(!skeleton)return;
  const slots=['body','accessory','hand','head'].map(key=>model.getObjectByName('Wardrobe_'+key));
  // The rest preload stays vertical. A changing direction moves fabric and
  // pendants through their existing joints without rotating the skeleton.
  const gravity=down.clone();
  const joint=name=>driver(skeleton,'Apu_'+name,gravity);
  const head=joint('Head'),hips=joint('Hips'),chest=joint('Chest'),hand=joint('Hand_L');
  const floor=model.position.y,restPoint=V();
  const body=makeBodyColliders(model);
  let enabled=true,world,stale=false;
  function make(item){
    const shape=item.drapeShape,isHem=shape?.kind==='hem';
    if(shape?.kind==='head')return {item,frame:head,solver:headMotion(item,Probe,down),palette:item.drapePalette,meshes:[],rigid:null};
    const frame=shape?.kind==='handle'?hand:isHem&&!shape.cape?hips:chest;
    const solver=!shape?null:isHem?skirt(shape):hang(shape);
    const palette=item.drapePalette||[item.matrix];
    const meshes=panelsFor(item);
    const rigid=!meshes.length&&!isHem&&shape?.kind!=='tail'?hardware(item,solver):null;
    return {item,frame,solver,palette,meshes,rigid};
  }
  function create(keep=[]){
    const items=slots.map(s=>s.children[0]).filter(o=>o&&(o.parent!==slots[3]||o.drapeShape));
    if(!items.some(o=>o.drapeShape||o.collisionGrid||o.parent===slots[1]))return;
    const active=items.map(item=>keep.find(s=>s.item===item)||make(item));
    const meshes=active.flatMap(s=>s.meshes),cases=active.filter(s=>s.rigid);
    const stats={self:0,layers:0,torso:0,head:0,arm:0,shoe:0,leg:0,floor:0,rigidBody:0,rigidFloor:0,
      hardware:0,rigidPair:0,headTrim:0,pendantPair:0,travel:0,steps:0};
    const contacts=makeClothContacts();
    const skeletons=new Set(items.map(o=>o.children[0].skeleton).filter(Boolean));
    return {active,meshes,cases,stats,contacts,skeletons,support:0};
  }
  function write(){
    model.position.y=floor+(enabled&&world?world.support:0);
    if(!world)return;
    for(const s of world.active){
      if(s.solver){
        s.solver.write(s.palette,enabled?1:0);
        if(!s.item.drapePalette)s.item.matrixWorldNeedsUpdate=true;
      }
      writeField(s,enabled);
      s.item.contactStats=world.stats;
    }
  }
  function advance(dt,reset=false){
    if(!enabled&&dt>0)stale=true;
    if(!world||!enabled||(!reset&&dt<1e-6))return;
    const {active,skeletons,meshes,cases,contacts,stats}=world;
    const h=dt||1/60;
    const {x,z}=ground.quaternion,freeHands=2*(x*x+z*z)>=.08;
    const rigid=freeHands?cases.filter(s=>!s.rigid.held):cases;
    // The clip was authored for an undressed body. A rigid case or a
    // padded collar needs room under the chest when the toy rolls onto
    // its belly. Solve the root's vertical support before cloth contacts.
    model.position.y=floor;world.support=0;
    model.updateMatrixWorld(true);
    if(freeHands){
      for(const sk of skeletons)sk.update();
      for(const s of active){
        if(s.rigid?.held||s.frame===head)continue;
        const bones=s.item.children[0].skeleton.boneMatrices;
        for(const m of s.meshes)for(const n of m.nodes){
          const y=posePoint(restPoint,n.rest,n,bones).y;
          world.support=max(world.support,floor+n.r-y-.045*n.w);
        }
        if(s.rigid)for(const a of s.rigid.samples){
          const y=posePoint(restPoint,a.rest,a,bones).y;
          world.support=max(world.support,floor+.005-y);
        }
      }
      model.position.y+=world.support;
      model.updateMatrixWorld(true);
    }
    body.update();
    for(const sk of skeletons)sk.update();
    for(const s of active){
      if(!freeHands&&s.rigid?.held&&!s.solver)wrist(s.item,head.attachment);
      if(s.solver){
        s.frame.update();
        if(s.frame===head)s.solver.advance(s.frame,dt,body.colliders.find(c=>c.part==='head'),stats);
        else s.solver.advance(s.frame,dt);
        s.solver.write(s.palette,1);
      }
      for(const mesh of s.meshes)predict(mesh,s.palette,s.item.children[0].skeleton.boneMatrices,h);
    }
    for(let pass=0;pass<4;pass++){
      for(const mesh of meshes)constrain(mesh,pass%2);
      if(pass===1||pass===3){
        for(const s of rigid){
          s.rigid.update(s.palette[0]);
          s.rigid.body(body.colliders,floor,stats);
          for(const mesh of meshes)s.rigid.cloth(mesh,stats);
        }
        if(rigid.length===2)rigid[0].rigid.pair(rigid[1].rigid,stats);
        for(const s of rigid){
          s.rigid.resolve();
          s.solver?.write(s.palette,1);
        }
        if(meshes.length)contacts.solve(meshes,h,stats);
      }
      if(pass===3)for(const mesh of meshes)strainLimit(mesh);
      if(pass!==0)for(const mesh of meshes)bodyContact(mesh,body.colliders,floor,stats,pass===3);
    }
    // If a rotating case is still the lowest point, its solid surface
    // carries the remaining load. This translation leaves every pin fixed.
    if(freeHands){
      let lift=0;
      for(const s of rigid){
        if(!s.solver)continue;
        s.rigid.update(s.palette[0]);
        for(const a of s.rigid.samples)lift=max(lift,floor+.003-a.p.y);
      }
      world.support+=lift;
      if(lift>0)for(const s of rigid)for(const a of s.rigid.samples)a.p.y+=lift;
    }
    for(const mesh of meshes)finishPanel(mesh,h);
    stats.steps++;
    write();
  }
  function fit(){
    model.updateMatrixWorld(true);
    stale=!enabled;world=create(world?.active);
    if(!world){write();return;}
    body.fit();
    if(enabled)advance(0,true);
    else write();
  }
  return {
    fit,
    tilt(x,z){
      gravity.set(x,-Math.sqrt(Math.max(0,1-x*x-z*z)),z).setLength(G);
    },
    get enabled(){return enabled;},
    set enabled(v){
      if(enabled===v)return;
      enabled=v;
      if(!enabled)gravity.copy(down);
      if(enabled&&stale){world=null;fit();}
      else write();
    },
    advance,
    capture(motion){
      if(!world||!enabled)return motion;
      const saved=world;
      let last=null;
      return {duration:motion.duration,draw(f){
        const t=f*motion.duration;
        if(last===null||t<last){
          world=create();
          last=-min(motion.duration,2);
          motion.draw((motion.duration+last)/motion.duration);
          advance(0,true);
        }
        while(t-last>1/60+1e-8){
          last+=1/60;
          motion.draw((last<0?motion.duration+last:last)/motion.duration);
          advance(1/60);
        }
        motion.draw(f);
        if(t-last>1e-8)advance(t-last);
        last=t;
      },restore(){
        motion.restore();world=saved;
        write();
      }};
    }
  };
}

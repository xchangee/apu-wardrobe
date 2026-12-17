// Smooth support planes for the closed plush panels. Only the extreme vertices
// are carried into the solver. Binding them to the original skin also follows
// the moving wrist, bending boot shaft and toe roll without skinning the fur.
import * as T from 'three';

const axes = [];
for(let x=0;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++){
  // Each axis represents a pair of opposite planes.
  if(!x&&(y<0||(!y&&z<=0)) || !(x%2||y%2||z%2))continue;
  axes.push(new T.Vector3(x,y,z).normalize());
}
// Finer sampling of the nearly horizontal chin, hem, shoe rim and shoulders.
for(const s of [-1,1])axes.push(new T.Vector3(1,4*s,0).normalize(),new T.Vector3(0,4,s).normalize());
axes.sort((a,b)=>Math.max(Math.abs(b.x),Math.abs(b.y),Math.abs(b.z))-Math.max(Math.abs(a.x),Math.abs(a.y),Math.abs(a.z)));

function samples(){
  const lo=new Float64Array(axes.length).fill(Infinity),hi=new Float64Array(axes.length).fill(-Infinity);
  const faces=[],ids=[];
  return {
    add(attr,i){
      const p=attr.position,x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      for(let j=0;j<axes.length;j++){
        const v=axes[j],d=v.x*x+v.y*y+v.z*z;
        if(d<lo[j]){lo[j]=d;faces[2*j]=attr;ids[2*j]=i;}
        if(d>hi[j]){hi[j]=d;faces[2*j+1]=attr;ids[2*j+1]=i;}
      }
    },
    finish(){
      const seen=new Map(),points=[];
      for(let i=0;i<faces.length;i++){
        const attr=faces[i],id=ids[i];
        if(!seen.has(attr))seen.set(attr,new Set());
        if(seen.get(attr).has(id))continue;
        seen.get(attr).add(id);
        const {position:p,skinIndex:j,skinWeight:w}=attr;
        points.push(p.getX(id),p.getY(id),p.getZ(id));
        for(let k=0;k<4;k++)points.push(j.getComponent(id,k)*16,w.getComponent(id,k));
      }
      return new Float32Array(points);
    }
  };
}

function hull(name,part,skeleton,frame,source,round){
  const points=source.finish(),world=new Float64Array(points.length/11*3);
  const min=new T.Vector3(),max=new T.Vector3();
  const planes=new Float64Array(axes.length*5);
  const axis=new T.Vector3(),rotation=new T.Matrix4();
  const reference=skeleton.bones.findIndex(b=>b.name==='Apu_'+frame);
  const neck=part==='head'?skeleton.bones.findIndex(b=>b.name==='Apu_Chest'):-1;
  const up=new T.Vector3();
  let neckHeight;
  function update(){
    const m=skeleton.boneMatrices;
    // The hood is sewn into the shoulders (y=.927). Its hidden back folds
    // right through the body when prone. Stop its contact at the seam,
    // keeping the free hem out of that compressed interior region.
    if(neck>=0){
      rotation.fromArray(m,neck*16);
      up.set(0,1,0).transformDirection(rotation);
      neckHeight=axis.set(.00792,.921,0).applyMatrix4(rotation).dot(up);
    }
    // The GLB and the wardrobe cutters both use identity bind matrices.
    min.setScalar(Infinity);max.setScalar(-Infinity);
    for(let i=0,t=0;i<points.length;i+=11){
      const x=points[i],y=points[i+1],z=points[i+2];
      let X=0,Y=0,Z=0;
      for(let j=i+3;j<i+11;j+=2){
        const k=points[j],w=points[j+1];
        if(!w)continue;
        X+=w*(m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12]);
        Y+=w*(m[k+1]*x+m[k+5]*y+m[k+9]*z+m[k+13]);
        Z+=w*(m[k+2]*x+m[k+6]*y+m[k+10]*z+m[k+14]);
      }
      world[t++]=X;world[t++]=Y;world[t++]=Z;
      axis.set(X,Y,Z);min.min(axis);max.max(axis);
    }
    // Rotate the planes with the material so a full Spin never changes
    // which way a facet faces relative to the boot or the stuffed body.
    rotation.fromArray(m,16*reference);
    for(let i=0,t=0;i<axes.length;i++,t+=5){
      const {x,y,z}=axis.copy(axes[i]).transformDirection(rotation);
      let l=Infinity,h=-Infinity;
      for(let j=0;j<world.length;j+=3){
        const dot=x*world[j]+y*world[j+1]+z*world[j+2];
        if(dot<l)l=dot;
        if(dot>h)h=dot;
      }
      planes[t]=x;planes[t+1]=y;planes[t+2]=z;
      planes[t+3]=l;planes[t+4]=h;
    }
    // Include the space between the sampled surface and the support planes.
    min.addScalar(-round);max.addScalar(round);
  }
  function project(p,margin,n){
    const {x,y,z}=p;
    if(x<min.x-margin||x>max.x+margin||y<min.y-margin||y>max.y+margin||z<min.z-margin||z>max.z+margin)return 0;
    let d=-Infinity,gx=0,gy=0,gz=0;
    if(neck>=0){
      d=neckHeight-p.dot(up);
      if(d>=margin)return 0;
      gx=-up.x;gy=-up.y;gz=-up.z;
    }
    for(let j=0;j<planes.length;j+=5){
      const a=planes[j],b=planes[j+1],c=planes[j+2];
      const v=x*a+y*b+z*c,low=planes[j+3]-v,high=v-planes[j+4];
      const s=low>high?-1:1;
      const gap=Math.max(low,high);
      if(gap>=margin)return 0;
      // C1 maximum of adjacent planes. Differentiate the same smoothed
      // distance for contact normals, including around the ankle and cuff.
      const delta=gap-d;
      if(delta<=-round)continue;
      if(delta>=round){
        d=gap;gx=s*a;gy=s*b;gz=s*c;
      }else{
        const f=.5+.5*delta/round;
        d+=round*f*f;
        gx+=f*(s*a-gx);gy+=f*(s*b-gy);gz+=f*(s*c-gz);
      }
      if(d>=margin)return 0;
    }
    const scale=Math.sqrt(gx*gx+gy*gy+gz*gz);
    if(scale<1e-8)return 0;
    n.set(gx/scale,gy/scale,gz/scale);
    return (margin-d)/scale;
  }
  return {name,part,skeleton,min,max,update,project};
}

// No exposed leg mesh exists between the coat and boot. Bridge the short
// length around the knee so a hem cannot work its way into that gap.
function leg(skeleton,side){
  const bone=key=>skeleton.bones.find(b=>b.name==='Apu_'+key+'_'+side);
  const hip=bone('Hip'),knee=bone('Knee'),foot=bone('Foot');
  const a=new T.Vector3(),b=new T.Vector3(),ab=new T.Vector3(),k=new T.Vector3();
  const min=new T.Vector3(),max=new T.Vector3();
  let r,inv;
  function update(){
    k.setFromMatrixPosition(knee.matrixWorld);
    a.setFromMatrixPosition(hip.matrixWorld).lerp(k,.25);
    b.setFromMatrixPosition(foot.matrixWorld).lerp(k,.25);
    r=.136*knee.matrixWorld.getMaxScaleOnAxis();
    min.copy(a).min(b).addScalar(-r);max.copy(a).max(b).addScalar(r);
    inv=1/Math.max(ab.subVectors(b,a).lengthSq(),1e-12);
  }
  function project(p,margin,n){
    const x=p.x-a.x,y=p.y-a.y,z=p.z-a.z;
    const t=T.MathUtils.clamp((x*ab.x+y*ab.y+z*ab.z)*inv,0,1);
    const dx=x-t*ab.x,dy=y-t*ab.y,dz=z-t*ab.z;
    const d2=dx*dx+dy*dy+dz*dz;
    if(d2>=(r+margin)**2)return 0;
    const d=Math.sqrt(d2);
    if(d>1e-10)n.set(dx/d,dy/d,dz/d);
    else n.set(0,0,1).transformDirection(knee.matrixWorld);
    return r+margin-d;
  }
  return {name:'Leg_'+side,part:'leg',skeleton,min,max,update,project};
}

// build_rig.py joins four independent indexed surfaces in this order.
// Read their boundaries from the actual index buffer, without hardcoding
// vertex offsets or conflating the lower front of the hood with the chest.
export function panels(geo){
  const idx=geo.index.array,n=geo.attributes.position.count;
  const end=new Int32Array(n);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2],k=Math.min(a,b,c);
    end[k]=Math.max(end[k],a,b,c);
  }
  const cuts=[];
  for(let i=0,last=0;i<n;i++){
    last=Math.max(last,end[i]);
    if(i===last)cuts.push(i+1);
  }
  return cuts;
}

export function makeBodyColliders(model){
  const colliders=[],skeletons=new Set();
  const ground=model.getObjectByName('Apu_Ground');
  const feet=model.getObjectByName('Wardrobe_feet');
  const originals={};
  model.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    const label=o.userData.name||o.parent?.userData.name||o.name;
    if(/^Joined fleece/.test(label))originals.body=o;
    if(/^(Mitten|Boot) [LR]$/.test(label))originals[label]=o;
  });
  const body=originals.body;
  if(!body||!ground)return {colliders,fit(){},update(){}};
  const cuts=panels(body.geometry);
  const cache=new WeakMap();
  const sides=['L','R'];
  function plush(){
    const {geometry:g,skeleton:sk}=body;
    const {position:p}=g.attributes;
    if(cache.has(p))return cache.get(p);
    const trunk=samples(),chest=samples(),hood=samples(),arms=[samples(),samples()];
    for(let i=0;i<p.count;i++){
      if(i<cuts[0]){
        // Overlap two short supports at the waist. A single convex body
        // bridges the belly to the chin when the character bends to bow.
        const y=p.getY(i);
        if(y<=.811)trunk.add(g.attributes,i);
        if(y>=.713&&y<=1.01)chest.add(g.attributes,i);
      }else if(i<cuts[1])hood.add(g.attributes,i);
      else arms[i<cuts[2]?0:1].add(g.attributes,i);
    }
    const list=[hull('Torso','torso',sk,'Abdomen',trunk,.033),
      hull('Chest','torso',sk,'Chest',chest,.035),hull('Hood','head',sk,'Head',hood,.038)];
    for(let h=0;h<2;h++){
      const side=sides[h],mitten=originals['Mitten '+side],palm=samples();
      const attr=mitten.geometry.attributes;
      for(let i=0;i<attr.position.count;i++)palm.add(attr,i);
      list.push(hull('Sleeve_'+side,'arm',sk,'Sleeve_'+side,arms[h],.016),
        hull('Mitten_'+side,'arm',mitten.skeleton,'Hand_'+side,palm,.011),leg(sk,side));
    }
    cache.set(p,list);
    return list;
  }
  function shoes(){
    const item=feet?.children[0],key=item||originals;
    if(cache.has(key))return cache.get(key);
    const lasts=[samples(),samples()];
    let sk;
    if(item){
      item.traverse(o=>{
        if(!o.isSkinnedMesh||o.isLineSegments)return;
        const attr=o.geometry.attributes;
        sk=o.skeleton;
        const right=sk.bones.map(b=>b.name.endsWith('_R'));
        // Both feet share batches. Each shoe has a hip, knee, foot and
        // toe index on the same side, even where the tips cross x=0.
        for(let i=0;i<attr.position.count;i++)
          lasts[+right[attr.skinIndex.getX(i)]].add(attr,i);
      });
    }else{
      for(let h=0;h<2;h++){
        const boot=originals['Boot '+sides[h]];
        sk=boot.skeleton;
        const attr=boot.geometry.attributes;
        for(let i=0;i<attr.position.count;i++)lasts[h].add(attr,i);
      }
    }
    const list=sides.map((s,i)=>hull('Shoe_'+s,'shoe',sk,'Foot_'+s,lasts[i],.016));
    cache.set(key,list);
    return list;
  }
  function update(){
    // The solver has already advanced the mixer and model.matrixWorld.
    for(const sk of skeletons)sk.update();
    for(const c of colliders)c.update();
  }
  function fit(){
    colliders.length=0;skeletons.clear();
    colliders.push(...plush(),...shoes());
    for(const c of colliders)skeletons.add(c.skeleton);
    update();
  }
  return {colliders,fit,update};
}

// The pattern cutters use the lamb's original Y-up coordinates. Bind the
// individual panels in that space, before batching fabrics. The same piece
// can be put on or removed at any point during an animation.
import * as T from 'three';
import {shoeOrigin} from './hem-clearance.js';
import {shoulderDrape} from './city-forms.js';
import {supportSleeves} from './support-sleeves.js';
import {overShoulder} from './seat.js';
import {mantles} from './charms/catalog.mjs';
import {sewnRun,needleWeights,threadAnchor} from './wrist-skin.js';

const mid=.00792;
const {abs,sqrt,min}=Math;
const ramp=(a,b,v)=>v<=a?0:v>=b?1:((v-a)/(b-a))**2*(3-2*(v-a)/(b-a));
const identity=new T.Matrix4();

// Both the armhole and the cuff have irregular outlines and the underarm
// seam is much shorter than the outer one. Measure the distance to the
// actual sewn edges, so their coordinates can also drive embroidery,
// braid and decorative appliqués made from separate meshes.
function seam(mesh,...rows){
  const {position:p}=mesh.geometry.attributes;
  const cols=mesh.geometry.userData.cut.cols, v=new T.Vector3();
  const points=[];
  for(const row of rows){
    const start=row<0?p.count-cols:row*cols;
    for(let k=start;k<start+cols-1;k++){
      v.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld);
      points.push(v.x,v.y,v.z);
    }
  }
  return points;
}
function distance(x,y,z,points){
  let d=Infinity;
  for(let i=0;i<points.length;i+=3){
    const dx=x-points[i],dy=y-points[i+1],dz=z-points[i+2];
    d=min(d,dx*dx+dy*dy+dz*dz);
  }
  return sqrt(d);
}
function fittedSleeves(root){
  const sleeves=new Map(),pieces=root.children;
  for(let i=0;i<pieces.length;i++){
    const shell=pieces[i],next=pieces[i+1];
    const tagged=shell.userData.sleeveAssembly===shell.id;
    if(!tagged&&!shell.material?.name.startsWith('袖片 · '))continue;
    const separate=tagged||next?.material?.name.startsWith('袖片 · ');
    const cuffIndex=i+(separate?2:1),cuff=pieces[cuffIndex];
    if(!tagged&&!cuff?.material?.name.startsWith('袖口翻边 · '))continue;
    let opening,edge;
    if(separate){
      // The revised cut has a separate reversed lining and a continuous
      // rolled facing. Both lining seams share their shell's weights.
      opening=seam(shell,0).concat(seam(next,-1));
      edge=seam(cuff,0,-1);
    }else{
      // Earlier editions sew the lining and shell in one geometry.
      const meta=shell.geometry.userData,rows=meta.faceVertices/meta.cut.cols;
      opening=seam(shell,0,rows);
      edge=seam(shell,rows-1,2*rows-1);
    }
    const sleeve=(x,y,z)=>{
      const d=distance(x,y,z,opening);
      if(d<.004)return 0;
      const run=distance(x,y,z,edge);
      return ramp(.012,.658,d/(d+run));
    };
    // Include the embroidery sewn to each sleeve, but keep any nearby
    // cape, pockets and shoulder straps on their respective support.
    let end=cuffIndex;
    if(tagged){
      while(pieces[end+1]?.userData.sleeveAssembly===shell.id)end++;
    }else{
      const finish=pieces.findIndex((o,j)=>j>=cuffIndex&&o.material?.name.startsWith('袖底缝 · '));
      if(finish>=0)end=finish;
    }
    for(let j=i;j<=end;j++)pieces[j].traverse(o=>sleeves.set(o,sleeve));
    i=end;
  }
  return sleeves;
}

function supports(skeleton){
  const names=Object.fromEntries(skeleton.bones.map((b,i)=>[b.name.slice(4),i]));
  const side=s=>({
    sleeve:names['Sleeve_'+s],elbow:names['Elbow_'+s],hand:names['Hand_'+s],
    hip:names['Hip_'+s],knee:names['Knee_'+s],foot:names['Foot_'+s],toe:names['Toe_'+s]
  });
  return {names,left:side('L'),right:side('R')};
}

// A strand is attached to a triangle, including on a bending elbow or a
// two-tone sleeve. Interpolate the same weights at its barycentric root and
// reuse those weights all the way out to the tip and through both curves.
function napWeights(){
  const indices=[],weights=[];
  const joints=new Uint16Array(12),amounts=new Float64Array(12);
  let used;
  function add(attrs,vertex,t){
    const ids=attrs.skinIndex.array,w=attrs.skinWeight.array;
    for(let k=vertex*4;k<vertex*4+4;k++){
      if(!w[k])continue;
      let j=0;
      while(j<used&&joints[j]!==ids[k])j++;
      if(j===used){joints[used]=ids[k];amounts[used++]=0;}
      amounts[j]+=t*w[k];
    }
  }
  return {
    plant(geo,k,u,v,count){
      used=0;
      const {index,attributes:a}=geo;
      add(a,index.getX(k),1-u);add(a,index.getX(k+1),u-v);add(a,index.getX(k+2),v);
      while(used>4){
        let least=0;
        for(let j=1;j<used;j++)if(amounts[j]<amounts[least])least=j;
        joints[least]=joints[--used];amounts[least]=amounts[used];
      }
      let total=0;
      for(let j=0;j<used;j++)total+=amounts[j];
      for(let j=used;j<4;j++){joints[j]=0;amounts[j]=0;}
      for(let j=0;j<count;j++){
        indices.push(joints[0],joints[1],joints[2],joints[3]);
        weights.push(amounts[0]/total,amounts[1]/total,amounts[2]/total,amounts[3]/total);
      }
    },
    attach(geo){
      geo.setAttribute('skinIndex',new T.Uint8BufferAttribute(indices,4));
      geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    }
  };
}

// LineBasicMaterial shares Three's built-in skinned basic shader. Keep
// the original LINES draw mode and opacity for the lightweight short nap.
class Nap extends T.LineSegments {
  constructor(geometry,material,skeleton){
    super(geometry,material);
    this.isSkinnedMesh=true;
    this.skeleton=skeleton;
    this.bindMatrix=new T.Matrix4();
    this.bindMatrixInverse=new T.Matrix4();
    this.frustumCulled=false;
  }
  updateMatrixWorld(force){
    super.updateMatrixWorld(force);
    this.bindMatrixInverse.copy(this.matrixWorld).invert();
  }
}

// A shoulder ornament lifts with a raised arm. As the toy lies down
// and reaches past its face, the ornament folds back against the coat.
// Keep the original bones and all non-shoulder transforms unchanged.
function supportTrim(skeleton,names,left,right){
  const rig=new T.Skeleton(skeleton.bones,skeleton.boneInverses);
  const shoulders=[left.sleeve,right.sleeve],chest=names.Chest*16;
  const ground=rig.bones[names.Ground];
  rig.update=function(){
    T.Skeleton.prototype.update.call(this);
    const {x,z}=ground.quaternion;
    const t=ramp(.034,.312,2*(x*x+z*z));
    if(!t)return;
    const m=this.boneMatrices;
    for(const id of shoulders)for(let k=0;k<16;k++){
      const i=id*16+k;
      m[i]+=(m[chest+k]-m[i])*t;
    }
  };
  return rig;
}

// Work in the last's bind coordinates. Use the same continuous transform
// for its shaft, trim and lining. Below the instep the sole stays rigid.
function seatShoe(p,i,sign,tucked,tab){
  let u=sign*(p.getX(i)-mid),h=p.getY(i),v=p.getZ(i);
  if(h<=.09)return false;
  if(tab&&tucked){
    const a=.338,y=h-.146,z=v-.248;
    h=.146+y*Math.cos(a)-z*Math.sin(a);
    v=.248+z*Math.cos(a)+y*Math.sin(a);
  }
  const width=ramp(.123,.26,h),lift=ramp(.228,.397,h);
  u+=width*(.224-u)*(tucked?.108:.032)+.013*width*(1-ramp(.047,.204,u));
  v*=1-(tucked?.105:.019)*width*(1-ramp(.29,.44,v));
  if(tucked&&v>.276)h-=.014*ramp(.276,.39,v)*ramp(.09,.211,h);
  h-=lift*(tucked?.055:.029);
  p.setXYZ(i,mid+sign*u,h,v);
  return true;
}

// Make room on the wrong side of the cloth before skinning. Take up
// excess width under an open armhole and round the short legs around
// the foot. The waistband and the visible hem stay at their sewn heights.
function shapeLining(p,i,gather,divided,open){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=abs(x-mid);
  let dx=0,dy=0;
  if(gather&&r>.449&&y>.412&&y<.887){
    const take=ramp(.412,.611,y)*(1-ramp(.684,.887,y))*(1-ramp(.066,.24,abs(z-.059)));
    dx-=((r-.449)-.087*Math.tanh((r-.449)/.087))*take;
  }
  if(open&&y>.47&&y<1.07&&r>.258&&r<.852){
    // A side dart follows the arm down to the wrist. Release the cloth
    // on either side of the palm so the folds continue under the welt.
    const u=abs(z-.036);
    const h=ramp(.47,.699,y)*(1-ramp(.96,1.07,y));
    const depth=.048+.069*ramp(.661,.851,y);
    const width=.098+.1*ramp(.665,.84,y);
    const fold=.03*ramp(.5,.613,y)*(1-ramp(.659,.715,y))*
      ramp(.041,.115,u)*(1-ramp(.117,.197,u));
    dx+=(fold-h*depth*(1-ramp(0,width,u)))*ramp(.258,.5,r)*(1-ramp(.63,.852,r));
  }
  if(divided&&y<.628){
    const seat=(1-ramp(.133,.282,r))*(1-ramp(.186,.331,abs(z-.01)));
    dy=seat*(.302-.812*y)*(1-ramp(.576,.628,y));
    dx+=ramp(.3,.433,r)*(1-ramp(.18,.32,abs(z)))*.021*(1-ramp(.235,.343,y));
  }
  if(!dx&&!dy)return false;
  p.setXYZ(i,x+Math.sign(x-mid)*dx,y+dy,z);
  return true;
}

// Each gusset is a rolled band between two legs. Lay the outer face and
// its lining on the same rays as the shoe support, with distinct radii.
// The width follows the sewn pattern, including both curved end turns.
function shapeGusset(geo){
  const p=geo.attributes.position,cols=geo.userData.cut.cols,n=geo.userData.faceVertices;
  const rim=(p.count-2*n)/(2*cols),rows=n/cols;
  const first=[],last=[];
  for(let j=0;j<cols;j++){
    first.push(new T.Vector3().fromBufferAttribute(p,j));
    last.push(new T.Vector3().fromBufferAttribute(p,n-cols+j));
  }
  const point=new T.Vector3();
  // sew() emits the face, its reverse, then the two rounded borders.
  // Keep the vertex order used by the UVs and baked contact shadows.
  for(let i=0;i<p.count;i++){
    let t=Math.floor((i%n)/cols)/(rows-1),j=i%cols,depth=i<n?0:.018;
    if(i>=2*n){
      const row=Math.floor((i-2*n)/cols),end=row>=rim;
      const angle=Math.PI*((row%rim)+1)/(rim+1);
      if(end)j=cols-1-j;
      t=(end?1:0)+(end?1:-1)*.036*Math.sin(angle);
      depth=.009*(1-Math.cos(angle));
    }
    point.lerpVectors(first[j],last[j],t);
    point.y=.346+.031*t;
    point.sub(shoeOrigin);
    point.setLength(point.length()+depth).add(shoeOrigin);
    p.setXYZ(i,point.x,point.y,point.z);
  }
  geo.computeVertexNormals();
}

export function wardrobeRig(model){
  const hand=model.getObjectByName('Apu_Hand_L');
  if(!hand)return null; // The original breathing-only GLB still uses rigid mounts.
  let skeleton;
  model.traverse(o=>{if(!skeleton&&o.isSkinnedMesh&&o.skeleton.bones.includes(hand))skeleton=o.skeleton;});
  if(!skeleton)return null;
  const {names,left,right}=supports(skeleton);
  const {Hips,Abdomen,Chest,Head}=names;
  if([Hips,Abdomen,Chest,Head,...Object.values(left),...Object.values(right)].includes(undefined))
    throw Error('Incomplete Apu wardrobe rig');
  // Only garments use alternate skinning. The lamb always uses the
  // skeleton and vertex buffers supplied with the original GLB.
  const dressed=supportSleeves(skeleton,{names,left,right});
  let trimSupport;
  return {
    mount(origin,slot){
      const index=slot==='head'?Head:slot==='hand'?left.hand:null;
      if(index===null)model.add(origin);
      else{
        // Use the complete rest transform, never the current posed transform.
        skeleton.boneInverses[index].decompose(origin.position,origin.quaternion,origin.scale);
        skeleton.bones[index].add(origin);
      }
    },
    cutter(root,slot,id,row,layered){
      if(slot==='head'||slot==='hand')return null;
      const divided=slot==='body'&&(id==='denim'||root.userData.hem?.shorts);
      const shoes=slot==='feet',body=slot==='body';
      const harness=id==='morpho'||id==='trailPack';
      const shorts=body&&(id==='denim'||row?.type==='bib'||row?.type==='suit'||
        row?.finish.detail.some(d=>d.startsWith('trousers,')));
      // Five of the capes have real sewn-in short sleeves. They share
      // weights at the armhole like a jacket, including the body side.
      const wrap=id==='cape'||mantles.has(id);
      const mantle=wrap||overShoulder(id,row)||(row?.type==='cape'&&(!row.finish||row.finish.sleeve==='none'));
      const overSleeves=wrap&&layered;
      const sleeves=body?fittedSleeves(root):new Map();
      const classic=body&&!sleeves.size&&['cardigan','coat','sailor','noelCoat'].includes(id);
      const fitted=sleeves.size>0||classic;
      const gather=body&&row&&!fitted&&(row.type!=='cape'||row.span>=145)&&!shoulderDrape(row.n);
      // Short capes and continuous shoulder drapes have no armhole. The
      // Harbin pattern has a real opening. The cloud coat has free flaps.
      const loose=body&&!fitted&&row?.type==='cape'&&((row.span<145&&row.n!==61)||shoulderDrape(row.n));
      const freeEdges=loose||(body&&row?.n===357);
      const open=body&&!fitted&&!freeEdges;
      let support=fitted?dressed:skeleton;
      if(open&&root.children.some(o=>o.userData.shoulderTrim)){
        trimSupport??=supportTrim(skeleton,names,left,right);
        support=trimSupport;
      }
      return {
        coversArms:fitted&&!mantle,
        freeEdges,
        nap:napWeights(),
        lines(geo,mat){return new Nap(geo,mat,support);},
        mesh(geo,mat){
          const mesh=new T.SkinnedMesh(geo,mat);
          mesh.bind(support,identity);
          // Avoid CPU skinning the whole wardrobe to compute a first
          // bounding sphere. Clothing is culled with its wearer.
          geo.computeBoundingSphere();
          mesh.boundingSphere=geo.boundingSphere.clone();
          mesh.frustumCulled=false;
          return mesh;
        },
        paint(obj,geo){
          const p=geo.attributes.position;
          let warped=false;
          if(obj.userData.gusset)shapeGusset(geo);
          const indices=new Uint8Array(p.count*4),weights=new Float32Array(p.count*4);
          const seam=sleeves.get(obj);
          const trim=obj.userData.shoulderTrim,uv=geo.attributes.uv;
          const tip=trim==='feather'?uv.getX(p.count-1):0;
          const course=seam&&sewnRun(obj);
          const needle=seam?.needle&&!course&&!obj.userData.drapedWrist?threadAnchor(obj,p):null;
          const arm=classic&&obj.parent!==root&&abs(abs(obj.parent.position.x)-.531)<1e-5;
          // A shoe and its laces share the side of their last, even if
          // parts of the rounded toe or piping cross the centre line.
          let shoe;
          if(shoes){
            let group=obj;
            while(group.parent!==root)group=group.parent;
            shoe=group.position.x<mid?left:right;
          }
          for(let j=0;j<p.count;j++){
            const k=j*4,x=p.getX(j),y=obj.userData.pinHeight??p.getY(j),z=p.getZ(j),r=abs(x-mid);
            const side=shoe||(x<mid?left:right);
            // Carry the common seam with the pelvis. The shoe field
            // lifts both layers without splitting them between two feet.
            if(obj.userData.gusset){indices[k]=Hips;weights[k]=1;continue;}
            if(needle){
              const pin=needle(j);
              if(seam.needle(pin.x,pin.y,pin.z,indices,weights,k))continue;
            }
            if(shoes){
              // The rounded plush boot bends only at the upper shaft.
              const dx=x-mid+(shoe===left?.216:-.216),dz=z-.044;
              const shaft=ramp(.212,.374,y)*(1-.45*ramp(.075,.22,sqrt(dx*dx+dz*dz)));
              const hip=.15*shaft*ramp(.304,.38,y),knee=.42*shaft-hip;
              if(seatShoe(p,j,shoe===left?-1:1,root.userData.tucked,obj.parent.userData.softTab))warped=true;
              const foot=1-hip-knee,toe=ramp(.115,.23,z)*(1-ramp(.097,.201,y));
              indices[k]=side.hip;indices[k+1]=side.knee;
              indices[k+2]=side.foot;indices[k+3]=side.toe;
              weights[k]=hip;weights[k+1]=knee;weights[k+2]=foot*(1-toe);weights[k+3]=foot*toe;
              continue;
            }
            if((gather||open||divided)&&shapeLining(p,j,gather,divided,open))warped=true;
            if(overSleeves){
              // Leave room for a moving sleeve cap inside the lined cape.
              // The front bow, scalloped lower edge and collar stay in place.
              const ease=ramp(.34,.677,r)*(1-ramp(.337,.543,abs(z-.031)))*ramp(.685,.924,y);
              p.setXYZ(j,x+Math.sign(x-mid)*.031*ease,y+.063*ease,z+(z-.05)*.14*ease);
            }

            // Match the plush's trunk above the waist. Hem and lining
            // rise together, with a smaller shift for an unsplit skirt.
            let a=Hips,b=Abdomen,t=ramp(.306,.59,y);
            if(y>=.946){a=Chest;b=Head;t=ramp(.946,1.122,y);}
            else if(y>=.59){a=Abdomen;b=Chest;t=ramp(.59,.946,y);}
            // A loaded pack sits against the lower back. Keep the two
            // halves of the rigid backplate together through a deep bend.
            if(harness&&(obj.userData.pinHeight||z<-.27)){
              const g=obj.userData.pinHeight?1:ramp(.27,.388,-z);
              indices[k]=a;indices[k+1]=b;indices[k+2]=Hips;
              weights[k]=(1-t)*(1-g);weights[k+1]=t*(1-g);weights[k+2]=g;
              continue;
            }
            let c=0,d=0,q=0,u=0;
            if(body&&y<.563&&!seam){
              // Lifted inside seams belong to the saddle of the trousers.
              // Only the two leg openings need the full pull of the shoe.
              const level=divided?Math.max(y,p.getY(j)):y;
              q=(shorts?.66:.33)*(1-ramp(.214,.563,level))*ramp(0,shorts?.159:.31,r);
              c=side.foot;d=side.knee;u=.11;
            }else if(trim){
              // A feather follows its lengthwise UV, a leaf collar
              // follows the radius. Leave both sewn roots on the coat.
              q=trim==='feather'?ramp(0,.32,uv.getX(j)/tip):.88*ramp(.41,.69,r);
              c=side.sleeve;
            }else if(fitted||mantle){
              // Joint influence at the shared armhole is identical on
              // both fabrics. Only the sleeve continues down to the wrist.
              // Let the lower side panel take up some of the pull of an
              // extended arm. Ease this back to zero above the short leg.
              const sideLift=fitted?.288*ramp(.563,.65,y)*(1-ramp(.652,.806,y)):0;
              const cap=ramp(.327,.565,r)*(ramp(.563,.811,y)+sideLift)*(1-ramp(fitted?.918:.876,fitted?1.21:1.125,y))*
                (1-ramp(fitted?.12:.139,fitted?.381:.375,abs(z-.052)));
              const along=(r-.54)*.54-(y-.823)*.835+(z-.043)*.10;
              const run=course?course(j,x,y,z,seam):seam?seam(x,y,z):arm?ramp(-.158,.044,along):0;
              if(overSleeves)q=.86*ramp(.338,.716,r)*(1-ramp(.278,.519,abs(z-.05)));
              // A loose cape is carried by the shoulder. Its edge rides
              // over the wrist after skinning without pulling the whole yoke.
              else if(mantle&&!seam)q=(loose?.115:.74)*ramp(.441,.79,r)*(1-ramp(.171,.45,abs(z-.05)));
              else q=cap;
              // The wide, separately sewn everyday sleeves overlap the
              // trunk. Carry the concealed part with the upper arm as well.
              if(arm)q+=.51*(1-q);
              // Carry the sides of a second layer over a moving sleeve.
              if(obj.userData.shoulderWrap){
                q+=(1-q)*ramp(.43,.692,r)*ramp(.481,.718,y)*(1-ramp(.266,.532,abs(z-.055)))*(1-ramp(.835,1.017,y));
              }
              q+=run*(1-q);
              // The hanging water sleeve is attached at the front of
              // the cuff. Let its free end fall below the moving wrist.
              if(obj.userData.drapedWrist){
                const drop=Math.max(0,.674+(r-.65)*.59-y);
                q=1/(1+2.74*drop);
              }
              c=side.sleeve;d=side.elbow;
              // Blend shoulder, elbow and wrist in sequence. Avoid a
              // one-vertex jump from elbow to palm just inside a rolled cuff.
              const bend=ramp(-.074,.064,along);
              if(seam){
                u=bend*ramp(0,.552,run);
                if(u===1){
                  c=side.elbow;d=side.hand;
                  u=ramp(.552,1,run)*ramp(-.045,.05,(r-.602)*.54-(y-.734)*.835+(z-.055)*.10);
                }
              }else{
                u=bend*run;
                if(u===1){
                  c=side.elbow;d=side.hand;
                  u=.31*ramp(-.045,.05,(r-.602)*.54-(y-.734)*.835+(z-.055)*.10);
                }
              }
            }
            indices[k]=a;indices[k+1]=b;indices[k+2]=c;indices[k+3]=d;
            weights[k]=(1-t)*(1-q);weights[k+1]=t*(1-q);
            weights[k+2]=q*(1-u);weights[k+3]=q*u;
          }
          if(overSleeves||warped)geo.computeVertexNormals();
          geo.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
          geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
          if(course&&obj.userData.sleevePart==='shell')seam.shell=geo;
          if(course&&obj.userData.sleevePart==='band')seam.needle=needleWeights(seam.shell,geo);
        }
      };
    }
  };
}

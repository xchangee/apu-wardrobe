import {hemClearance,hemShader,collarClearance,collarShader} from './hem-clearance.js';
import {headPattern} from './head-trim.js';
import {trimJoints,trimWeight} from './city-swing.js';
import {motifs} from './textiles/jacquard.mjs';
import {lightYarn} from './textiles/fibre-light.mjs';
import * as T from 'three';
import {clothGrid} from './cloth-grid.js';

// Weights are attached to the cut parts BEFORE materials are merged. The
// three bytes are the first driver, interpolation to the next, and freedom.
// In particular the chain and the watch case can share the very same gold.
export const sectors=12, mid=.00792;
const {smoothstep}=T.MathUtils;
const V=(...v)=>new T.Vector3(...v);
const pendants={
  moonWatch:[0,.208,-.003], pearlShell:[0,.137,-.012], acornCharm:[0,.167,-.019]
};
const lugs={cherryPurse:.102,rabbitPouch:.108,cloudPurse:.079,tulipBasket:.09,koiPouch:.156,satchel:.149};
const capes={cape:.69,snowMantle:.565,lilyCollar:.665};
const carriers=new Set(['handsuitcase','handlantern','handbasket','handwatering','handradio']);
const ends={
  scarf:[-.166,.753,.34],collegeTie:[.01,.716,.315],regatta:[0,.621,.163],
  roseSash:[0,.682,.257],berryBib:[0,.76,.27]
};
function fitted(p,fit,part){
  if(!fit)return p;
  const pos=new T.Float32BufferAttribute(p.toArray(),3);
  fit({attributes:{position:pos}},part);
  return p.fromBufferAttribute(pos,0);
}
function hem(root,id,row){
  const type=row?.type,cut=root.userData.hem;
  const full=id==='gingham'||['robe','dress','pleat','apron'].includes(type);
  const cape=!!capes[id]||type==='cape';
  const snug=id==='denim'||cut?.shorts||type==='suit'||type==='bib';
  const edge=capes[id]??cut?.bottom??(id==='gingham'?.285:.36);
  const waist=cape?Math.min(.91,edge+.275):Math.min(.82,Math.max(.68,edge+.18),edge+.335);
  if(waist-edge<.11)return;
  const weave=row?.finish.fabric;
  const cloth=motifs[weave]?.[0]||weave;
  const light=['satin','gauze','crepe','linen'].includes(cloth);
  const heavy=['denim','twill','chunky','plush','cord','boucle','canvas','curls','burlap'].includes(cloth);
  const knit=['rib','knit','jersey'].includes(cloth);
  const flex=(snug?.105:full?1:cape?.83:.29)*(light?1.1:heavy?.75:knit?1.05:1);
  // Free silk, elastic loops and dense pile settle at different rates.
  const damping=light?.87:heavy?1.23:knit?1.10:1;
  const trims=trimJoints(root);
  return {kind:'hem',cape,full,flex,waist,edge,snug,double:id==='gingham',
    trims,damping,
    thickness:light?.006:heavy?.013:.009,friction:light?.27:heavy?.62:.43,
    // Keep armholes, attached sleeves and the waist fixed. Concentric
    // layers, piping, embroidery and the lining share the same field.
    weights(o,x,y,z,out){
      if(trims)out[3]=trimWeight(trims,o,x,y,z);
      if(o.userData.gusset||y>=waist||o.userData.sleeveAssembly||o.userData.drapedWrist)return;
      if(!cape&&!full&&o.parent!==root&&Math.abs(Math.abs(o.parent.position.x)-.531)<1e-5)return;
      const dx=x-mid;
      const f=sectors*(1+Math.atan2(dx,z)/(Math.PI*2));
      out[0]=Math.floor(f)%sectors+(o.userData.petticoat?sectors:0);
      out[1]=Math.round((f-Math.floor(f))*255);
      const bottom=snug?smoothstep(y,edge,edge+.074):1;
      out[2]=Math.round(255*bottom*smoothstep(waist-y,0,waist-edge));
    }
  };
}
export function cutDynamics(root,slot,id,row,fit,layered){
  if(slot==='head')return headPattern(root,sectors);
  if(slot==='body'||capes[id])return hem(root,id,row);
  if(slot==='hand'&&id==='camera'){
    const body=root.children.find(o=>o.userData.handlePivot);
    const grip=V(...body.userData.handlePivot);
    return {kind:'handle',length:grip.length(),pivot:grip.applyMatrix4(body.matrixWorld)};
  }
  if(slot==='hand'&&carriers.has(id)){
    // The middle of the curved handle is inside the left mitten.
    const pivot=V(46,343,-105).applyMatrix4(root.children[0].matrixWorld);
    return {kind:'handle',pivot,length:.32};
  }
  if(slot!=='accessory')return;
  const face=root.children.find(m=>m.userData.catalogueFace);
  if(id==='morpho'&&face){
    const pivot=fitted(V().applyMatrix4(face.matrixWorld),fit,face);
    // Blend the antennae into their own wing, leaving the stitching
    // directly over the pin on the backplate.
    return {kind:'wings',pivot,weights(o,x,y,z,out){
      if(!o.userData.pinHeight)return;
      out[0]=x<mid?0:2;
      out[2]=Math.round(255*Math.max(smoothstep(Math.abs(x-mid),.022,.14),smoothstep(y,.932,.983)));
    }};
  }
  const hinge=face?.userData.pendantPivot||pendants[id];
  if(hinge&&face){
    const pin=face.children.find(m=>m.userData.pinHeight!==undefined);
    const pivot=fitted(V(...hinge).applyMatrix4(face.matrixWorld),fit,pin||face);
    return {kind:'pendant',pivot,length:id==='jadeKnot'?.125:pivot.y-face.position.y,
      weights(o,x,y,z,out){if(o.userData.pinHeight!==undefined)out[2]=255;}
    };
  }
  if(id==='starGazer'){
    // The rigid bridge is angled relative to the two strap ends. Its local
    // X axis is not the hinge. Use the actual fitted metal tips instead.
    const [a,b]=root.userData.binocularLugs.map(p=>fitted(V(...p).applyMatrix4(root.matrixWorld),fit,root));
    const axis=b.clone().sub(a).normalize(),pivot=a.lerp(b,.5);
    return {kind:'bag',pivot,axis,length:.13,
      weights(o,x,y,z,out){if(o.userData.pinHeight!==undefined)out[2]=255;}
    };
  }
  if(lugs[id]){
    const bag=face||root.children.find(m=>m.isGroup&&m.position.y===.461);
    if(!bag)return;
    const transform=bag.matrixWorld;
    const support=bag.children.find(m=>m.userData.pinHeight!==undefined)||bag;
    const pivot=fitted(V(0,lugs[id],id==='satchel'?.023:0).applyMatrix4(transform),fit,support);
    const axis=V(1,0,0).transformDirection(transform);
    return {kind:'bag',sling:true,pivot,axis,length:lugs[id]+.06,
      weights(o,x,y,z,out){
        // The whole case keeps the hinge transform. Take the slack out
        // of the lower strap while the shoulder end stays stitched down.
        for(let part=o;part!==root;part=part.parent)if(part===bag){
          out[0]=2;out[2]=255;return;
        }
        out[0]=4;
        out[2]=Math.round(254*(1-smoothstep(y,pivot.y+.042,.964)));
      }
    };
  }
  const {scarf,foxTail}=root.userData;
  if(!scarf&&!foxTail&&!ends[id])return;
  const depth=(layered?.531:.451)+(id==='scarf'?.079:.052);
  const [x,y,drop]=ends[id]||[];
  // City scarves are scaled to clear a skirt or coat after the pattern is cut.
  const local=scarf?.anchor||foxTail?.[0]||[x,y,depth];
  const pivot=fitted(V(...local).applyMatrix4(root.matrixWorld),fit,root);
  const length=scarf?.length??(foxTail?local[1]-foxTail[1][1]:drop);
  return {kind:'tail',paired:id==='scarf'||!!scarf?.paired,pivot,length,
    flex:foxTail?.24:1,thickness:foxTail?.018:.009,
    weights(o,px,py,pz,out){
      if(py>=pivot.y||pz<.19)return;
      if(foxTail&&!o.userData.foxTail)return;
      if(id==='scarf'||scarf){
        if(!o.userData.scarfEnd)return;
        if(o.userData.scarfEnd>0)out[0]=2;
      }
      const t=(pivot.y-py)/length;
      out[1]=Math.round(255*smoothstep(t,.45,.95));
      out[2]=Math.round(255*smoothstep(t,0,.43));
    }
  };
}

export function addBindings(geo,shape,obj){
  const stride=shape.trims?4:3;
  const p=geo.attributes.position,attr=new Uint8Array(p.count*stride);
  const out=new Array(stride);
  for(let i=0;i<p.count;i++){
    out.fill(0);
    shape.weights(obj,p.getX(i),p.getY(i),p.getZ(i),out);
    attr.set(out,stride*i);
  }
  geo.setAttribute('drape',new T.BufferAttribute(attr,stride));
}

// Use the same transform in the lit, pile and depth passes, before the
// character's original skinning. No per-frame writes to the vertex buffers.
const collisionShader=`
  attribute vec4 clothCell;
  uniform sampler2D clothField;
  uniform int clothStride;
  vec3 field(int row){
    if(clothCell.x<.5)return vec3(0.);
    int a=int(clothCell.x),b=int(clothCell.y);
    vec2 t=clothCell.zw/65535.;
    vec3 u=mix(texelFetch(clothField,ivec2(a,row),0).xyz,texelFetch(clothField,ivec2(b,row),0).xyz,t.x);
    vec3 v=mix(texelFetch(clothField,ivec2(a+clothStride,row),0).xyz,texelFetch(clothField,ivec2(b+clothStride,row),0).xyz,t.x);
    return mix(u,v,t.y);
  }
`;
function drapedMaterial(mat,palette,grid,hem){
  const trims=palette.length>sectors+1;
  const edge=hem?.texture?'hem-':hem?'collar-':'';
  const clearance=hem?.texture?hemShader:hem?collarShader:'';
  mat.customProgramCacheKey=()=>edge+(grid?.texture?'lamb-cloth-':'lamb-drape-')+palette.length;
  mat.onBeforeCompile=shader=>{
    if(grid?.texture){
      shader.uniforms.clothField={value:grid.texture};
      shader.uniforms.clothStride={value:grid.stride};
      // Skinning produces model-local positions. The displacement and
      // normal correction are solved in world space after skinning.
      if(hem)Object.assign(shader.uniforms,hem.uniforms);
      shader.vertexShader=clearance+collisionShader+shader.vertexShader
        .replace('#include <skinning_vertex>',`#include <skinning_vertex>
          vec3 displacement=field(0);
          ${hem?'displacement+=hemLift(skinned.xyz+displacement,position.y);':''}
          transformed += mat3(bindMatrixInverse)*displacement;`)
        .replace('#include <skinnormal_vertex>',`#include <skinnormal_vertex>
          vec3 turn=mat3(bindMatrixInverse)*field(1);
          objectNormal+=cross(turn,objectNormal);
          #ifdef USE_TANGENT
            objectTangent+=cross(turn,objectTangent);
          #endif`);
    }
    shader.uniforms.drapeJoints={value:palette};
    shader.vertexShader=`
      attribute ${trims?'vec4':'vec3'} drape;
      uniform mat4 drapeJoints[${palette.length}];
      mat4 fold(){
        int i=int(drape.x)%${sectors};
        float t=drape.y/255.0, w=drape.z/255.0;
        mat4 cloth=(1.0-w)*mat4(1.0)+w*((1.0-t)*drapeJoints[i]+t*drapeJoints[i+1]);
        ${trims?`if(drape.w>0.){
          int j=int(drape.w)/32+${sectors+1};
          float amount=mod(drape.w,32.)/31.;
          cloth=cloth*((1.-amount)*mat4(1.)+amount*drapeJoints[j]);
        }`:''}
        return cloth;
      }
    `+shader.vertexShader
      .replace('void main() {','void main() {\n mat4 clothTransform=fold();')
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        objectNormal=mat3(clothTransform)*objectNormal;
        #ifdef USE_TANGENT
          objectTangent=mat3(clothTransform)*objectTangent;
        #endif`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        transformed=(clothTransform*vec4(transformed,1.0)).xyz;`);
  };
  return lightYarn(mat);
}
export function bindDynamics(group,shape,slot){
  if(!shape){
    if(slot==='body')group.collisionGrid=clothGrid(group,{kind:'hem',fixed:true,waist:.64,edge:.31},0);
    return;
  }
  const {weights,...description}=shape;
  // A fold follows the angle of the back directly, independently of
  // gravity. Its neutral palette is also the unposed export.
  if(shape.kind==='wings')group.wingPin=shape.pivot;
  else group.drapeShape=description;
  if(shape.kind==='hem'||shape.kind==='tail'){
    group.collisionGrid=clothGrid(group,shape,slot==='body'?0:1);
  }
  if(!shape.weights){group.matrixAutoUpdate=false;return;}
  let hem;
  if(group.collisionGrid?.texture){
    if(slot==='body')hem=group.hemClearance=hemClearance(group.children[0].skeleton);
    else if(slot==='accessory')hem=group.collarClearance=collarClearance();
  }
  const palette=group.drapePalette=Array.from({length:sectors+1+(shape.trims?.length||0)},()=>new T.Matrix4());
  const depth=group.drapeDepth=drapedMaterial(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),palette,group.collisionGrid,hem);
  for(const mesh of group.children){
    // Source yarns and metal finishes are pooled across the entire wardrobe.
    // Give only the fitted copies a private set of motion uniforms.
    const original=mesh.material;
    mesh.material=drapedMaterial(original.clone(),palette,group.collisionGrid,hem);
    mesh.material.userData=original.userData;
    if(mesh.isMesh)mesh.customDepthMaterial=depth;
  }
}

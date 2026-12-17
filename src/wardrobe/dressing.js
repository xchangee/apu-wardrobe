import {seatPiece,settle,overShoulder} from './seat.js';
import {addBindings,bindDynamics,cutDynamics,mid} from './binding.js';
import {wardrobeRig} from './rig.js';
import {pinToJacket} from './city-pin.js';
import {charmIds} from './charms/catalog.mjs';
import {fitAccessory} from './charms/fit.js';
import {cityMap,cityFit,cityDye,cityShadow} from './cities.js';
import {comb} from './textiles/nap.mjs';
import {tangents} from './city-drape.js';
import {cutCity} from './city-model.js';
import * as T from "three";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
import {gunzipSync} from "three/addons/libs/fflate.module.js";
import {patterns,fitFor,pieceKey} from "./patterns.js";
import {newHands} from "./hand-catalog.mjs";
const handIds=new Set(newHands.map(([id])=>id));
import {newHeadwear} from "./head-catalog.mjs";
const headIds=new Set(newHeadwear.map(([id])=>id));
import {newShoes} from "./shoe-catalog.mjs";
const shoeIds=new Set(newShoes.map(([id])=>id));

// Short, fixed fibres catch the silhouette of soft pieces. Sample by triangle
// area so small details don't grow thicker fur than the large fabric panels.
function brushedNap(pieces,rig,shape){
  const anchors=[],weights=new Array(shape?.trims?4:3);
  const table=Float32Array.from({length:256},(_,i)=>T.ColorManagement.colorSpaceToWorking(new T.Color(i/255,i/255,i/255),T.SRGBColorSpace).r);
  const strands=[],colors=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const n=new T.Vector3(),t=new T.Vector3(),tip=new T.Vector3();
  const na=new T.Vector3(),nb=new T.Vector3(),nc=new T.Vector3(),bend=new T.Vector3();
  let seed=76541;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(const {geometry,material,obj} of pieces){
    const length=material.userData.pile;
    if(!length||material.transparent&&material.userData.cityFabric)continue;
    const {attributes:{position,normal,color},index}=geometry;
    const {fabric,thread,cityPrint,cityFabric}=material.userData;
    const print=cityPrint?material.map.image:null,uv=geometry.attributes.uv;
    const density={petal:24000,seed:16000,felt:7700,fleece:12800,knit:5500,
      strand:7400,chunky:8300,wideRib:8700,rib:6100,denim:2700,check:1400,straw:800}[fabric]??2650;
    const crimp=fabric==="fleece"||fabric==="seed"||fabric==="wideRib"||fabric==="chunky";
    const end=geometry.userData.pileCount??index.count;
    const velvet=cityFabric==='velvet'||cityFabric==='suede'||cityFabric==='flannel';
    const swirl=cityFabric==='boucle'||cityFabric==='curls';
    const ripple=cityFabric==='plush'||cityFabric==='cloudPile';
    for(let i=0;i<end;i+=3){
      const j=index.getX(i);
      a.fromBufferAttribute(position,j);
      b.fromBufferAttribute(position,index.getX(i+1)).sub(a);
      c.fromBufferAttribute(position,index.getX(i+2)).sub(a);
      const count=Math.floor(n.crossVectors(b,c).length()*density+random());
      if(!count)continue;
      na.fromBufferAttribute(normal,j);
      nb.fromBufferAttribute(normal,index.getX(i+1));
      nc.fromBufferAttribute(normal,index.getX(i+2));
      for(let k=0;k<count;k++){
        const u=Math.sqrt(random()),v=random()*u;
        t.copy(a).addScaledVector(b,u-v).addScaledVector(c,v);
        n.copy(na).multiplyScalar(1-u).addScaledVector(nb,u-v).addScaledVector(nc,v).normalize();
        const curl=cityFabric?(crimp||velvet)&&random()<(swirl?.75:ripple?.567:velvet?.283:.344):crimp&&random()<.43;
        rig?.nap.plant(geometry,i,u,v,curl?4:2);
        if(shape?.weights){
          weights.fill(0);
          shape.weights(obj,t.x,t.y,t.z,weights);
          for(let q=0;q<(curl?4:2);q++)anchors.push(...weights);
        }
        const h=length*(.32+.82*random())*(curl?1.2:1);
        if(cityFabric){
          // A short nap follows the tangent of the cloth, curling towards
          // the hem. Let tight bouclé knots turn in both directions.
          comb(bend,t,n,random()-.5,random()-.5,random()-.5,cityFabric);
          const l=1/Math.max(.277,bend.length());
          bend.multiplyScalar(l*(.598+.554*random()));
          tip.copy(t).addScaledVector(n,h*(swirl?.969:ripple?.859:velvet?.654:.95))
             .addScaledVector(bend,h*(swirl?.662:ripple?.969:velvet?.973:.71));
        }else{
          bend.set(random()-.5,random()-.76,random()-.5);
          bend.addScaledVector(n,-bend.dot(n));
          tip.copy(t).addScaledVector(n,h).addScaledVector(bend,h*.91);
        }
        let {r,g,b:blue}=thread;
        if(print){
          const q=index.getX(i+1),h=index.getX(i+2);
          const U=(1-u)*uv.getX(j)+(u-v)*uv.getX(q)+v*uv.getX(h);
          const V=(1-u)*uv.getY(j)+(u-v)*uv.getY(q)+v*uv.getY(h);
          const offset=4*(Math.min(print.width-1,Math.max(0,U*print.width|0))+print.width*Math.min(print.height-1,Math.max(0,V*print.height|0)));
          r=table[print.data[offset]];g=table[print.data[offset+1]];blue=table[print.data[offset+2]];
        }
        const light=color&&cityFabric?(1-u)*color.getX(j)+(u-v)*color.getX(index.getX(i+1))+v*color.getX(index.getX(i+2)):color?.getX(j)??1;
        const level=(cityFabric?.759+random()*.303:.51+random()*.41)*light;
        const glint=cityFabric?(.002+random()**3*(velvet?.049:ripple?.061:.077))*light:.01+random()**3*.19;
        strands.push(t.x,t.y,t.z);
        colors.push(r*level,g*level,blue*level);
        if(curl){
          if(cityFabric)t.addScaledVector(n,h*(swirl?1.023:ripple?.765:.628)).addScaledVector(bend,h*(swirl?-.248:.196));
          else t.addScaledVector(n,h*.83).addScaledVector(bend,-h*.18);
          for(let turn=0;turn<2;turn++){
            strands.push(t.x,t.y,t.z);
            colors.push(r*level+.31*glint,g*level+.27*glint,blue*level+.24*glint);
          }
        }
        strands.push(tip.x,tip.y,tip.z);
        colors.push(r*level+glint,g*level+glint*.88,blue*level+glint*.67);
      }
    }
  }
  const nap=new T.BufferGeometry();
  nap.setAttribute("position",new T.Float32BufferAttribute(strands,3));
  nap.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  rig?.nap.attach(nap);
  if(shape?.weights)nap.setAttribute("drape",new T.Uint8BufferAttribute(anchors,weights.length));
  const mat=new T.LineBasicMaterial({
    vertexColors:true,transparent:true,opacity:.38,depthWrite:false
  });
  return rig?rig.lines(nap,mat):new T.LineSegments(nap,mat);
}

// Build in the GLB bind pose, then batch stitches, petals and trim by fabric.
function seamShadows(key,slot){
  const art=document.getElementById("closet-art").content;
  const city=key.startsWith('city');
  if(city){
    const id=key.slice(0,7);
    key=id+(id!==key&&cityMap.get(id).type!=='badge'?'-layered':'');
  }
  const data=art.querySelector('[data-contact="'+key+'"]');
  const encoded=data?.textContent || (city && cityShadow(key.slice(0,7),key));
  if(!encoded)return null;
  const packed=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  if(!city&&slot!=='feet'&&key!=='scarf-layered'&&!headIds.has(key)&&!shoeIds.has(key)&&!handIds.has(key)&&!charmIds.has(key.replace(/-layered$/,"")))data.remove();
  return gunzipSync(packed);
}

// Leave room for the natural pile below the collar. Apply the same
// smooth offset to lining, seams and details of the cut, before attaching
// its cloth fibres. The top of a strap can disappear under the curls.
function fitTorso(geo,sleeved,part){
  const a=geo.attributes.position;
  const ramp=T.MathUtils.smoothstep;
  // The sleeve and the reversed lining share their first and last
  // courses with the body. Keep those points on the common armhole.
  const cols=geo.userData.cut?.cols||0;
  const start=part==='shell'?cols:0,end=part==='lining'?a.count-cols:a.count;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i)-mid,y=a.getY(i),z=a.getZ(i);
    const t=ramp(y,.325,.445)*(1-ramp(y,.817,.933));
    if(!t&&!sleeved)continue;
    const out=t*ramp(Math.abs(x),.21,.51)*(1-ramp(Math.abs(x),.51,.72));
    const side=Math.sign(x);
    let px=x+side*.016*out,py=y,pz=z+Math.sign(z)*.032*t*ramp(Math.abs(z),.01,.375);
    if(sleeved&&Math.abs(px)>.33&&y>.435&&y<1.22){
      // Allow for the depth of the curls along the upper arm. The axis
      // and palm centre match the sleeve block in wrist.js.
      const dx=Math.abs(px)-.641,dy=y-.686,dz=pz-.059;
      const h=.85975*dy-.5107*dx,r=.85975*dx+.5107*dy;
      const top=.051*ramp(h,-.025,.234)*(1-ramp(h,.30,.43))*
        ramp(r,-.055,.063)*(1-ramp(Math.abs(dz),.139,.264));
      // A little more depth on the underside lets the arm bend inside
      // the sleeve when waving. Keep that ease off the side of the coat.
      const fold=part&&i>=start&&i<end ?
        ramp(-r,.001,.158)*(1-ramp(h,.010,.093))*(1-ramp(Math.abs(dz),.109,.264))*
        ramp(Math.abs(px),.478,.534)*ramp(h,-.091,-.021) : 0;
      px+=side*(.85975*top-.032*fold);
      py+=.5107*top-.032*fold;
      pz+=dz*(3.1*top+.190*fold);
    }
    a.setXYZ(i,mid+px,py,pz);
  }
}
function sewnPiece(root,key,wardrobe,slot,id,row,fit){
  const shadow=seamShadows(key,slot);
  let offset=0;
  const batches=new Map(),exteriors=[],sleeves=[],result=new T.Group();
  root.updateMatrixWorld(true);
  const rig=wardrobe?.cutter(root,slot,id,row,key!==id);
  const shape=wardrobe&&cutDynamics(root,slot,id,row,fit,key!==id);
  if(rig?.coversArms)result.userData.coversArms=true;
  if(rig?.freeEdges)result.userData.freeEdges=true;
  root.traverse(obj=>{
    if(!obj.isMesh)return;
    const mat=obj.material,geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
    if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
    if(!geo.attributes.normal)geo.computeVertexNormals();
    if(!geo.attributes.uv)geo.setAttribute("uv",new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    if(mat.vertexColors&&!geo.attributes.color){
      geo.setAttribute("color",new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
    }
    const {color,position}=geo.attributes;
    if(color&&shadow){
      for(let i=0;i<color.count;i++){
        const shade=1-(shadow[offset+i]??0)/255;
        color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade**1.07);
      }
    }
    offset+=position.count;
    if(obj.matrixWorld.determinant()<0){
      const idx=geo.index.array;
      for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
    }
    if(mat.userData.cityFabric)tangents(geo);
    fit?.(geo,obj);
    rig?.paint(obj,geo);
    if(shape?.weights)addBindings(geo,shape,obj);
    if(wardrobe&&slot==="body"){
      if(row&&rig?.coversArms&&obj.userData.sleeveAssembly!=null)sleeves.push([geo,obj.userData.sleevePart||"trim"]);
      else fitTorso(geo,row&&rig?.coversArms);
    }
    if(mat.userData.pile)exteriors.push({geometry:geo,material:mat,obj});
    if(!batches.has(mat))batches.set(mat,[]);
    batches.get(mat).push(geo);
  });
  // Link the stitches to their original triangle first. Then move the
  // finished pieces together, before planting the surface fibres.
  for(const [geo,part] of sleeves)fitTorso(geo,true,part);
  if(shadow&&offset!==shadow.length)console.warn("Pattern vertex count changed",key);
  for(const [mat,parts] of batches){
    const geo=parts.length===1?parts[0]:mergeGeometries(parts);
    const mesh=rig?rig.mesh(geo,mat):new T.Mesh(geo,mat);
    mesh.castShadow=mesh.receiveShadow=true;
    result.add(mesh);
  }
  result.add(brushedNap(exteriors,rig,shape));
  if(wardrobe)bindDynamics(result,shape,slot);
  return result;
}

// The same fabric, lining, fibre coat and contact shadows, without the lamb.
export async function standaloneCloth(id){
  const row=cityMap.get(id);
  const dye=cityDye(id);
  await dye.promise;
  const texture=new T.Texture(dye.img);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  const result=sewnPiece(cutCity(row,texture,false),id);
  result.name=id;
  return result;
}

// The stock boot nap and horn nap share a mesh. A shoe swap only
// hides the original boot fibres. All body and face meshes stay intact.
function separateFibres(geometry,cuts){
  const {index,attributes:{position}}=geometry;
  const buckets=Array.from({length:cuts.length+1},()=>[]);
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    const y=(position.getY(a)+position.getY(b)+position.getY(c))/3;
    let j=0;
    while(j<cuts.length&&y<cuts[j])j++;
    buckets[j].push(a,b,c);
  }
  const sorted=new index.array.constructor(index.count);
  let count=0;
  const ends=buckets.map(group=>{
    sorted.set(group,count);count+=group.length;return count;
  });
  geometry.setIndex(new T.BufferAttribute(sorted,1));
  return group=>geometry.setDrawRange(0,ends[group]);
}
export function mountWardrobe(model,{cachePerSlot=4}={}){
  const rig=wardrobeRig(model);
  const originalFeet=[],fleece=[];
  const bootFibres=[];
  model.traverse(o=>{
    if(!o.isMesh)return;
    // Multi-material glTF nodes have a child mesh for each fibre colour.
    const name=o.userData.name||o.parent.userData.name||o.name;
    if(/^Boot (piping )?[LR]$/.test(name))originalFeet.push(o);
    if(/^(Joined fleece|Spiral horn|Fleece ear|Mitten |Boot [LR])/.test(name))fleece.push(o);
    if(name==="Honey velour")bootFibres.push(separateFibres(o.geometry,[.6]));
  });
  const mounted=new Map(),cache=new Map(),cityCache=new Set(),shoeCache=new Set(),headCache=new Set();
  const handCache=new Set(),charmCache=new Set();
  // Limit recent geometry per slot without evicting other items still worn.
  function keepRecent(key,recent){
    recent.delete(key);
    recent.add(key);
    if(recent.size<=cachePerSlot)return;
    const oldest=[...recent].find(k=>![...mounted.values()].includes(k)&&k!==key);
    const old=cache.get(oldest);
    old.drapeDepth?.dispose();
    old.collisionGrid?.texture?.dispose();
    old.hemClearance?.texture.dispose();
    old.traverse(obj=>{
      obj.geometry?.dispose();
      if(obj.material?.userData.cityPrint){
        for(const key of ["map","normalMap","roughnessMap"])obj.material[key]?.dispose();
        obj.material.dispose();
      }else if(obj.isLineSegments||obj.material?.userData.cityFabric||(old.drapePalette&&obj.material))obj.material.dispose();
    });
    cache.delete(oldest);
    recent.delete(oldest);
  }
  const bindings=[
    ["head","Apu_Head"],["body","Apu_Chest"],["accessory","Apu_Chest"],
    ["hand","Apu_Sleeve_L"],["feet","Apu_Ground"]
  ].map(([slot,name])=>{
    const make=patterns[slot];
    const origin=new T.Group();
    origin.name="Wardrobe_"+slot;
    if(rig)rig.mount(origin,slot);
    else{
      const bone=model.getObjectByName(name);
      origin.position.copy(bone.position).negate();
      bone.add(origin);
    }
    return {slot,origin,make};
  });
  return selected=>{
    const body=selected.get("body"),acc=selected.get("accessory");
    for(const {slot,origin,make} of bindings){
      const id=selected.get(slot);
      // Tuck away the sailor tie or hood if a second piece covers the collar.
      const row=cityMap.get(id);
      const neck=cityMap.get(acc)?.type==="scarf"||charmIds.has(acc)?"scarf":acc;
      const variant=!row?fitFor(slot,id,cityFit(body),neck):
        slot==="accessory"?(body&&(cityFit(body)==="gingham"?"skirt":cityFit(body)==="denim"?"bib":true)):
        (neck==="scarf"||neck==="cape")&&(row.features.some(f=>f==="scarf"||f==="hood"||f==="collar")||row.finish.detail.some(a=>a.startsWith("wrap,")));
      const pattern=id&&pieceKey(id,variant);
      const fitted=charmIds.has(id)&&body;
      const layer=cache.get(mounted.get("body"));
      const shoulders=slot==='accessory'&&overShoulder(id,row)&&layer?.userData.coversArms;
      // Only the fitted shaft changes. Re-use the original colours and
      // seam shadows with an independent cache entry for the shortened last.
      const tucked=slot==='feet'&&!!id&&!!rig&&!!body;
      const key=tucked?pattern+'-tucked':fitted?pattern+'-'+body:row?.type==='badge'&&body?id+'-pin-'+body:
        shoulders?pattern+'-sleeve':pattern;
      if(mounted.get(slot)===key)continue;
      if(id&&!cache.has(key)){
        let cut;
        if(row){
          const texture=new T.Texture(cityDye(id).img);
          texture.colorSpace=T.SRGBColorSpace;
          texture.anisotropy=4;
          texture.needsUpdate=true;
          cut=cutCity(row,texture,variant);
          if(slot==="accessory"&&variant){
            if(row.type==="scarf")cut.scale.set(variant==="skirt"?1.13:1.065,1,variant==="skirt"?1.20:1.15);
            else pinToJacket(cut,cache.get(mounted.get("body")));
          }
        }else cut=make(id,variant);
        if(rig&&(slot==='hand'||slot==='head'))seatPiece(cut,key);
        if(tucked)cut.userData.tucked=true;
        const baseFit=fitted?fitAccessory(layer,id):null;
        const fit=rig&&slot==="accessory"?settle(id,row,layer,baseFit):baseFit;
        const item=sewnPiece(cut,fitted||shoulders||tucked?pattern:key,rig,slot,id,row,fit);
        item.name=tucked?pattern:key;
        cache.set(key,item);
      }
      origin.clear();
      if(id)origin.add(cache.get(key));
      if(row)keepRecent(key,cityCache);
      if(handIds.has(key))keepRecent(key,handCache);
      if(headIds.has(key))keepRecent(key,headCache);
      if(shoeIds.has(id))keepRecent(key,shoeCache);
      if(charmIds.has(id))keepRecent(key,charmCache);
      mounted.set(slot,key);
    }
    const head=selected.get("head");
    for(const part of fleece)part.castShadow=part.receiveShadow=!!selected.size;
    for(const part of originalFeet)part.visible=!selected.has("feet");
    for(const draw of bootFibres)draw(selected.has("feet")?0:1);
    if(!head)return 0;
    return Math.max(0,...cache.get(head).children.map(part=>{
      const geo=part.geometry;
      if(!geo.boundingBox)geo.computeBoundingBox();
      return geo.boundingBox.max.y-2.4;
    }));
  };
}

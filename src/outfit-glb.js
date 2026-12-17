// A wardrobe transfer for DCC applications. Keep the exact rig, body,
// eyelids and animation channels of the embedded GLB. Only encode the
// selected clothing, in the very same coordinates as the original toy.
import * as T from 'three';
import {garmentSeams} from './wardrobe/pile-bake.js';
import {tangents} from './wardrobe/city-drape.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

function split(file){
  const size=new DataView(file).getUint32(12,true);
  const json=JSON.parse(new TextDecoder().decode(new Uint8Array(file,20,size)));
  return [json,new Uint8Array(file,28+size)];
}
function pack(json,parts){
  let n=0;
  for(const p of parts)n+=p.byteLength;
  json.buffers[0].byteLength=n;
  const bytes=new TextEncoder().encode(JSON.stringify(json));
  const padding=new Uint8Array((-bytes.length)&3).fill(32);
  const size=bytes.length+padding.length;
  return new Blob([new Uint32Array([0x46546c67,2,28+size+n,size,0x4e4f534a]),bytes,padding,
    new Uint32Array([n,0x004e4942]),...parts],{type:'model/gltf-binary'});
}
function merge(json,clothing,offset){
  const base={};
  for(const field of ['bufferViews','accessors','materials','images','textures','samplers','meshes']){
    json[field]??=[];
    base[field]=json[field].length;
    json[field].push(...(clothing[field]||[]));
  }
  for(const v of clothing.bufferViews)v.byteOffset=offset+(v.byteOffset||0);
  for(const a of clothing.accessors)a.bufferView+=base.bufferViews;
  for(const im of clothing.images||[])im.bufferView+=base.bufferViews;
  for(const tex of clothing.textures||[]){
    tex.source+=base.images;
    if(tex.sampler!==undefined)tex.sampler+=base.samplers;
  }
  function materialLinks(o){
    for(const [key,v] of Object.entries(o)){
      if(!v||typeof v!=='object')continue;
      if(key.endsWith('Texture')&&Number.isInteger(v.index))v.index+=base.textures;
      else materialLinks(v);
    }
  }
  clothing.materials.forEach(materialLinks);
  for(const m of clothing.meshes)for(const p of m.primitives){
    if(p.indices!==undefined)p.indices+=base.accessors;
    p.material+=base.materials;
    for(const k of Object.keys(p.attributes))p.attributes[k]+=base.accessors;
    if(p.attributes.WEIGHTS_0===undefined)throw Error('Missing fitting weights');
  }
  for(const n of clothing.nodes)if(n.mesh!==undefined){
    const mesh=n.mesh+base.meshes;
    json.meshes[mesh].name=n.name;
    const index=json.nodes.push({mesh,skin:0,name:n.name})-1;
    json.scenes[json.scene||0].nodes.push(index);
  }
  json.extensionsUsed=[...new Set([...(json.extensionsUsed||[]),...(clothing.extensionsUsed||[])])];
}

// Some knitted swatches use extra brightness in the viewer. glTF limits
// baseColorFactor to 1, so carry the gain in the sRGB weave itself.
function dye(m,swatches){
  const rgb=m.color.toArray();
  if(Math.max(...rgb)<=1)return;
  m.color.fromArray(rgb.map(x=>Math.min(1,x)));
  if(!m.map)return;
  const key=m.map.uuid;
  const gain=Math.max(...rgb,1.29);
  m.color.fromArray(rgb.map(x=>x/gain));
  if(!swatches.has(key)){
    const src=m.map.image,c=document.createElement('canvas');
    c.width=src.width;c.height=src.height;
    const context=c.getContext('2d');
    context.drawImage(src,0,0);
    const img=context.getImageData(0,0,c.width,c.height);
    const lut=Uint8ClampedArray.from({length:256},(_,i)=>{
      const x=i/255,linear=x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
      const y=gain*linear;
      return 255*(y<=.0031308?12.92*y:1.055*y**(1/2.4)-.055);
    });
    for(let i=0;i<img.data.length;i+=4){
      for(let k=i;k<i+3;k++)img.data[k]=lut[img.data[k]];
    }
    context.putImageData(img,0,0);
    const map=m.map.clone();
    map.source=new T.Source(c);swatches.set(key,map);
  }
  m.map=swatches.get(key);
}
function skin(geo,joint){
  const count=geo.getAttribute('position').count;
  const indices=new Uint8Array(4*count),weights=new Float32Array(4*count);
  const ids=geo.attributes.skinIndex?.array,w=geo.attributes.skinWeight?.array;
  if(joint===undefined&&(!ids||!w))throw Error('Missing wardrobe skin');
  for(let i=0;i<indices.length;i+=4){
    if(joint!==undefined){
      indices[i]=joint;weights[i]=1;
    }else{
      let sum=0;
      for(let k=i;k<i+4;k++){
        if(w[k]<=1e-7)continue;
        // Four influences, coalesce repeated indices.
        let p=i;
        while(p<k&&weights[p]&&indices[p]!==ids[k])p++;
        indices[p]=ids[k];weights[p]+=w[k];sum+=w[k];
      }
      if(!sum)throw Error('Empty wardrobe weight');
      for(let k=i;k<i+4;k++)weights[k]/=sum;
    }
  }
  geo.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
  geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
}

// The real-time nap is made of line segments. Standard glTF viewers do
// not all skin lines, so give each strand a thin triangular ribbon.
function ribbons(src){
  const count=src.attributes.position.count;
  const geo=new T.BufferGeometry();
  for(const key of ['position','color','skinIndex','skinWeight']){
    const a=src.attributes[key];if(!a)continue;
    const w=a.itemSize,arr=new a.array.constructor(w*count*1.5);
    for(let i=0;i<count/2;i++){
      const k=i*2*w,t=i*3*w;
      for(let j=0;j<w;j++){
        arr[t+j]=arr[t+w+j]=a.array[k+j];arr[t+w*2+j]=a.array[k+w+j];
      }
    }
    geo.setAttribute(key,new T.BufferAttribute(arr,w,a.normalized));
  }
  const p=geo.attributes.position,a=new T.Vector3(),v=new T.Vector3();
  for(let i=0;i<p.count;i+=3){
    a.fromBufferAttribute(p,i);
    v.fromBufferAttribute(p,i+2).sub(a);
    if(Math.abs(v.x)+Math.abs(v.y)<1e-6)v.set(1,0,0);
    else v.set(v.y,-v.x,0).normalize();
    const r=.00065;
    p.setXYZ(i,a.x-r*v.x,a.y-r*v.y,a.z);p.setXYZ(i+1,a.x+r*v.x,a.y+r*v.y,a.z);
  }
  return geo;
}

// Geometry and materials are copied. Exporting a single garment must
// not move it on the turntable or modify the live texture cache.
function portablePiece(o, materials, swatches, nap, binding) {
  const geo=o.isLineSegments?ribbons(o.geometry):o.geometry.clone();
  if(binding?.seam?.bake(geo)&&geo.attributes.tangent)geo.deleteAttribute('tangent');
  geo.deleteAttribute('drape');
  geo.deleteAttribute('clothCell');
  if(binding)skin(geo,binding.joint);
  geo.userData={};
  const normal=geo.attributes.normal;
  if(normal){
    geo.normalizeNormals();
    for(let i=0;i<normal.count;i++){
      if(!normal.getX(i)&&!normal.getY(i)&&!normal.getZ(i))normal.setXYZ(i,1,0,0);
    }
    if(o.material.normalMap&&!geo.attributes.tangent)tangents(geo);
  }
  if(geo.attributes.color){
    const c=geo.attributes.color;
    for(let i=0;i<c.array.length;i++)c.array[i]=Math.max(0,Math.min(1,c.array[i]));
  }
  if(!materials.has(o.material)){
    const m=o.material.clone();m.userData={};dye(m,swatches);
    // The metallic factor is zero on these fabrics. Both channels
    // already share the ORM texture; avoid re-encoding it twice.
    if(m.roughnessMap&&m.metalness===0)m.metalnessMap=m.roughnessMap;
    materials.set(o.material,m);
  }
  return new T.Mesh(geo,o.isLineSegments?nap:materials.get(o.material));
}

export async function garmentGLB(group) {
  const clothing = new T.Scene();
  const materials = new Map(), swatches = new Map();
  const nap = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide});
  group.traverse(o => {
    if (!o.visible || !o.geometry?.attributes.position?.count) return;
    const piece = portablePiece(o, materials, swatches, nap);
    piece.name = group.name + '_' + (clothing.children.length + 1);
    clothing.add(piece);
  });
  if (!clothing.children.length) throw Error('Empty garment');
  const buffer = await new GLTFExporter().parseAsync(clothing, {binary: true});
  return new Blob([buffer], {type: 'model/gltf-binary'});
}

export async function fittedGLB(model,raw,signal,report){
  const [json,bin]=split(raw);
  const names=json.skins[0].joints.map(i=>json.nodes[i].name);
  const slots={body:null,accessory:null,feet:null,head:'Apu_Head',hand:'Apu_Hand_L'};
  const clothing=new T.Scene(),materials=new Map(),swatches=new Map();
  const nap=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  report(.08);
  await new Promise(resolve=>requestAnimationFrame(resolve));
  let fit;
  for(const [slot,bone] of Object.entries(slots)){
    const group=model.getObjectByName('Wardrobe_'+slot)?.children[0];
    if(!group)continue;
    fit??=garmentSeams(model);
    const seam=slot==='body'?fit.hem:slot==='accessory'?fit.collar:null;
    const joint=bone?names.indexOf(bone):undefined;
    if(joint===-1)throw Error('Incomplete rig');
    group.traverse(o=>{
      if(!o.visible||!o.geometry||!o.geometry.attributes.position?.count)return;
      const piece=portablePiece(o, materials, swatches, nap, {joint, seam});
      piece.name=group.name+'_'+String(clothing.children.length+1);
      clothing.add(piece);
    });
    signal.throwIfAborted();
  }
  if(!clothing.children.length)return new Blob([raw],{type:'model/gltf-binary'});
  // Append the clothes without replacing any buffer in the toy. Only
  // a footwear swap can exclude the stock boots and their shared nap.
  const extra=[];
  const scene=json.scenes[json.scene||0];
  let offset=bin.byteLength;
  const byName=new Map();
  model.traverse(o=>{
    if(!o.isMesh)return;
    const key=o.userData.name||o.parent?.userData?.name||o.name;
    if(!byName.has(key))byName.set(key,[]);
    byName.get(key).push(o);
  });
  scene.nodes=scene.nodes.filter(i=>{
    const n=json.nodes[i];
    if(!/^Boot /.test(n.name))return true;
    if(byName.get(n.name)?.some(m=>m.visible)??true)return true;
    // Some DCC importers also visit orphan nodes outside the scene.
    // Keep joint and animation node indices stable, stripping only the mesh.
    delete n.mesh;
    delete n.skin;
    return false;
  });
  for(const m of json.meshes){
    if(m.name!=='Honey velour')continue;
    m.primitives.forEach((part,i)=>{
      const g=byName.get(m.name)[i].geometry,count=Math.min(g.index.count,g.drawRange.count);
      if(count>=json.accessors[part.indices].count)return;
      const arr=Uint32Array.from(g.index.array.subarray(0,count));
      const view=json.bufferViews.push({buffer:0,byteOffset:offset,byteLength:arr.byteLength,target:34963})-1;
      part.indices=json.accessors.push({bufferView:view,componentType:5125,count,type:'SCALAR'})-1;
      extra.push(arr);offset+=arr.byteLength;
    });
  }
  report(.34);
  signal.throwIfAborted();
  const encoded=await new GLTFExporter().parseAsync(clothing,{binary:true});
  signal.throwIfAborted();
  report(.90);
  const [addition,payload]=split(encoded);
  merge(json,addition,offset);
  return pack(json,[bin,...extra,payload]);
}

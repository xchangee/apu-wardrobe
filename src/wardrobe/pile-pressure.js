import {landmarks,solve} from './contact-field.js';

// The fitting system reads joint transforms and stock shoes only.
// Never install a vertex shader, change the skeleton or rewrite the
// original fleece, face, hands or ears when an item is selected.
const prepared=new WeakMap();
export function garmentFit(model){
  if(prepared.has(model))return prepared.get(model);
  const mounts=['head','body','accessory','hand','feet'].map(s=>model.getObjectByName('Wardrobe_'+s));
  if(mounts.some(m=>!m))return;
  const stock={stock:true,children:[],unit:1};
  let skeleton;
  model.traverse(m=>{
    if(!m.isSkinnedMesh)return;
    const name=m.userData.name||m.parent?.userData.name||m.name;
    if(name.startsWith('Joined fleece'))skeleton??=m.skeleton;
    if(/^Boot [LR]$/.test(name)){
      stock.children.push(m);
      if(m.geometry.attributes.skinWeight.normalized)stock.unit=1/255;
    }
  });
  if(!skeleton)return;
  const charts=landmarks(skeleton);
  const result={
    update(){if(mounts.some(m=>m.visible&&m.children.length))solve(charts,mounts,false,stock);},
    bindPose(){return solve(landmarks(skeleton),mounts,true,stock);}
  };
  prepared.set(model,result);
  return result;
}

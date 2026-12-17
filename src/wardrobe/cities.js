import {download} from '../transfer.js';
import {fibres} from './city-fabric.mjs';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
const art=document.getElementById('closet-art').content;
const compressed=art.getElementById('city-patterns').textContent;
const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(compressed):Uint8Array.from(atob(compressed),c=>c.charCodeAt(0));
const rows=JSON.parse(new TextDecoder().decode(gunzipSync(bytes)));
const labels={coat:'外套',shirt:'短衫',vest:'马甲',bib:'背带裤',dress:'连衣裙',pleat:'褶裙',robe:'袍服',suit:'套装',cape:'披风',scarf:'围巾',apron:'围裙',badge:'胸绣'};
export const cityMap=new Map(rows.map(r=>[r.id,r]));
export const cityItems=rows.map(({id,city,title,type,n,finish})=>({
  id,name:city+' · '+title,city,title,type:labels[type],slot:(type==='badge'||type==='scarf')?'accessory':'body',
  search:city+title+labels[type]+id.slice(4)+fibres[finish.fabric][0]+' '+finish.note+' '+({22:'熊猫背带裤',307:'篮球球衣',308:'小恐龙',326:'醒狮盘扣',323:'埃菲尔铁塔',356:'枫叶'}[n]||'')
}));
// The photographed gallery's cover first, followed by visually distinct cuts.
const opening=[22,307,326,9,308,323,1,24,350,302,330,178,140,45,60,332,318,85,347,356,346];
export const cityOrder=Array.from(new Set([...opening.map(n=>'city'+String(n).padStart(3,'0')),...cityMap.keys()]));
export function cityFit(id){
  const row=cityMap.get(id);
  if(!row)return id;
  if(row.type==='bib'||row.type==='apron')return 'denim';
  return ['dress','pleat','robe','cape'].includes(row.type)?'gingham':id;
}
export function fibreLevel(id){
  const row=cityMap.get(id);
  if(!row)return id==='denim'?2:id==='gingham'?1:id?0:3;
  if(row.type==='scarf'||(row.type==='cape'&&row.span<145))return 3;
  return row.type==='bib'||row.type==='apron'?2:0;
}

const dyes = new Map();
async function prepareDye(id, entry) {
  const {file} = cityMap.get(id);
  let image;
  if (file) {
    const payload = JSON.parse(new TextDecoder().decode(await download(file)));
    image = payload.image;
    entry.shadows = payload.shadows;
  } else {
    image = art.querySelector('[data-print="' + id + '"]').textContent;
  }
  entry.img.src = 'data:image/jpeg;base64,' + image;
  await entry.img.decode();
  entry.ready = true;
}

export function cityDye(id) {
  const current = dyes.get(id);
  if (current) {
    dyes.delete(id);
    dyes.set(id, current);
    return current;
  }
  const entry = {img: new Image(), ready: false};
  entry.promise = prepareDye(id, entry).catch(error => {
    if (dyes.get(id) === entry) dyes.delete(id);
    throw error;
  });
  dyes.set(id, entry);
  if (dyes.size > 6) dyes.delete(dyes.keys().next().value);
  return entry;
}

export function cityShadow(id, key) {
  return dyes.get(id)?.shadows?.[key];
}

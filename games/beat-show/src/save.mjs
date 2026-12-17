import {songs,looks,FINALE} from './collection.mjs';
import {PASS} from './engine.mjs';

const key='apu.beatshow.v1';
const int=(v,min,max,fallback)=>Number.isInteger(v)&&v>=min&&v<=max?v:fallback;
const flag=(v,d)=>typeof v==='boolean'?v:d;
const number=(v,min,max,d)=>Number.isFinite(v)&&v>=min&&v<=max?v:d;
export function restore(state={},reducedMotion=false){
  if(!state||typeof state!=='object')state={};
  const cfg=state.options||{};
  const record={};
  for(const s of songs){
    const table=state.record?.[s.id];
    record[s.id]=[0,1,2].map(d=>{
      const rec=table?.[d]||{};
      return {
        score:int(rec.score,0,1e6,0),plays:int(rec.plays,0,1e8,0),
        full:rec.full===true&&int(rec.score,0,1e6,0)>=500000,combo:int(rec.combo,0,1000,0)
      };
    });
  }
  const cleared=songs.slice(0,FINALE).filter(s=>record[s.id].some(r=>r.score>=PASS)).length;
  const levels=looks.filter(o=>o.cue===0||(Array.isArray(state.unlocked)&&state.unlocked.includes(o.id))).map(o=>o.id);
  return {
    record,unlocked:levels,
    outfit:songs.map(s=>levels.includes(state.outfit?.[s.i])?state.outfit[s.i]:
      levels.includes(s.cover)?s.cover:songs[0].cover),
    track:int(state.track,0,cleared===FINALE?FINALE:FINALE-1,0),level:int(state.level,0,2,0),
    tutorial:flag(state.tutorial,false),
    options:{
      music:int(cfg.music,0,100,74),sounds:int(cfg.sounds,0,100,56),mute:flag(cfg.mute,false),
      timing:int(cfg.timing,-260,260,0),speed:number(cfg.speed,.7,1.5,1),
      reduced:flag(cfg.reduced,reducedMotion),light:flag(cfg.light,false)
    }
  };
}
export function openSave(){
  let file,available=true;
  try{file=JSON.parse(localStorage.getItem(key)||'{}');}catch{available=false;}
  const data=restore(file,matchMedia('(prefers-reduced-motion: reduce)').matches);
  const write=()=>{
    try{
      // A second tab may have finished a set since this one opened. Switching
      // difficulty in an older tab must never revoke an outfit or a high score.
      const raw=localStorage.getItem(key);
      if(raw){
        let previous;
        try{previous=restore(JSON.parse(raw));}catch{}
        if(previous){
          data.tutorial||=previous.tutorial;
          for(const id of previous.unlocked)if(!data.unlocked.includes(id))data.unlocked.push(id);
          for(const s of songs)for(const [i,record] of data.record[s.id].entries()){
            const old=previous.record[s.id][i];
            record.full||=old.full;
            for(const k of ['score','plays','combo'])record[k]=Math.max(record[k],old[k]);
          }
        }
      }
      localStorage.setItem(key,JSON.stringify(data));available=true;
    }catch{available=false;}
    return available;
  };
  write();
  return {data,write,get available(){return available;}};
}
export const cleared=(state,s)=>state.record[s.id].some(r=>r.score>=PASS);
export const completed=state=>songs.slice(0,FINALE).filter(s=>cleared(state,s)).length;
export const canPlay=(state,s)=>s.i!==FINALE||completed(state)===FINALE;
export function showOrder(state,song){
  const first=state.outfit[song.i];
  return [first,...song.changes.map(id=>id===first?song.cover:id)];
}
export function settle(state,song,level,res,order){
  const record=state.record[song.id][level],high=record.score<res.score;
  const locked=completed(state)<FINALE;
  const finale=song.i===FINALE&&res.pass&&!cleared(state,song);
  const debut=res.pass&&!cleared(state,song);
  const added=[];
  for(const index of res.swaps){
    const id=order[index+1];
    if(!state.unlocked.includes(id)){state.unlocked.push(id);added.push(id);}
  }
  record.plays++;record.score=Math.max(record.score,res.score);
  record.full=record.full||res.full;record.combo=Math.max(record.combo,res.maxCombo);
  const encore=locked&&completed(state)===FINALE;
  if(encore&&state.unlocked.includes(songs[FINALE].cover))state.outfit[FINALE]=songs[FINALE].cover;
  return {added,high,encore,finale,debut};
}

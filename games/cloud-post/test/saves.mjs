// Deterministic checks for personal progress, partial saves, import bounds,
// and continuation of the 5 s star bonus after reloading a checkpoint.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Journey,levels,dateKey} from '../src/journey.mjs';
import {firstLook,newPlayer,validate,snapshot,resume,openStore,record,stamps,shelfSize} from '../src/save.mjs';
import {pilot} from './journey.mjs';
const report={};
const items=new Map(Object.entries(firstLook).map(([slot,id])=>[id,{slot,id}]));
items.set('cardigan',{slot:'body',id:'cardigan'});
const r=new Journey(levels[0],firstLook,()=>{});
const stars=r.world.pickups.filter(e=>e.type==='star');
for(const star of stars.slice(0,10))r.take(star);
assert.equal(r.points,190);assert.equal(r.ready,true);assert.equal(r.bright,0);
r.step(1/120,{dash:true,z:-1});assert.equal(r.bright,5);assert.equal(r.ready,false);
const pre=r.points;
r.take(stars[10]);assert.equal(r.points-pre,60);assert.equal(r.doubled,30);
const player=newPlayer('糖炒栗子');
player.run=snapshot(r,player.look);
const imported=validate(JSON.parse(JSON.stringify(player)),items);
const next=new Journey(levels[0],imported.look,()=>{});
resume(next,imported.run);
assert.equal(next.doubled,30);assert.equal(next.bright,5);assert.equal(next.combo,11);
assert.equal(next.points,r.points);assert.equal(next.stars,11);
for(let i=0;i<601;i++)next.step(1/120,{jump:i===0});
assert.equal(next.bright,0);assert.equal(next.combo,0);
const a=next.points;next.take(next.world.pickups.filter(e=>e.type==='star')[11]);
assert.equal(next.points-a,10);
report.boost={elapsed:5,resume:true,expiry:true,preCharge:pre,extra:next.doubled};
// Move back to a cleared cloud well past its old respawn time, both in
// the same session and after loading a checkpoint. No duplicate reward.
const windy=new Journey(levels[0],firstLook,()=>{});
const intercept=sim=>{
  const h=sim.world.hazards[0];
  const pos=Math.sin((sim.elapsed+1/120)*h.speed+h.phase);
  Object.assign(sim.hero,{x:h.origin.x+h.dx*pos,z:h.origin.z+h.dz*pos,y:0,grounded:true});
  sim.step(1/120,{dash:true,z:-1});
};
intercept(windy);
assert.equal(windy.clears,1);
const protectedGame=newPlayer('向阳');
protectedGame.run=snapshot(windy,firstLook);
const savedStorm=validate(JSON.parse(JSON.stringify(protectedGame)),items).run;
assert.deepEqual(savedStorm.storms,[0]);
const continuation=new Journey(levels[0],firstLook,()=>{});
resume(continuation,savedStorm);
assert.equal(continuation.world.hazards[0].cleared,true);
assert.equal(continuation.cool,windy.cool);
for(const sim of [windy,continuation]){
  sim.elapsed+=6;sim.cool=sim.invincible=0;
  intercept(sim);assert.equal(sim.clears,1);
}
report.storms={clearOnce:true,restored:true,restoredCooldown:continuation.cool};
const fixture={place:0,pose:4,look:{...firstLook,body:'cardigan'},day:dateKey(),name:'栗子',frame:1,turn:1.24,zoom:.98,text:'今天路过一朵云。',gold:false,friend:0};
const invalid={...fixture,pose:-77,turn:'aaa',zoom:14,frame:6,text:'<svg onload=bad>我爱阿噗'.repeat(6),thumb:'data:image/jpeg;base64," onerror="test',look:{head:'beret',random:'missing'}};
player.cards=[null,{...fixture,place:-1},{...fixture,day:'?'}];
const clean=validate(player,items);assert.deepEqual(clean.cards,[]);
player.badge='Trophy';player.cards=[{...fixture,badge:'Trophy'},...Array(40).fill(invalid)];player.friend=4;player.season=3;
const checked=validate(player,items);
assert.equal(checked.cards.length,shelfSize);assert.equal(checked.friend,0);assert.equal(checked.season,0);
assert.equal(checked.badge,'');assert.equal(checked.cards[0].badge,'');
const card=checked.cards[1];assert.equal(card.turn,0);assert.equal(card.pose,0);assert.equal(card.zoom,1.29);
assert(!/[<>]/.test(card.text));assert.equal(card.thumb,'');assert(Array.from(card.text).length<=22);
assert.deepEqual(card.look,{head:'beret'});
assert.equal(checked.cards[0].look.body,'cardigan');
assert.equal(checked.look.body,'denim');assert.equal(checked.owned.length,0);
report.sanitized=true;report.limits={shelf:shelfSize,caption:22};
const registry=new Map();
let limit=550000;
globalThis.localStorage={
  setItem:(k,v)=>{if(v.length>limit)throw Error('simulated quota');registry.set(k,v);},
  getItem:k=>registry.get(k)
};
const db=openStore(items);db.users[0]=db.player=checked;
for(const card of checked.cards)card.thumb='data:image/jpeg;base64,'+'a'.repeat(11552);
assert(db.write());
const fresh=openStore(items);assert(fresh.saved);assert.equal(fresh.player.cards[5].thumb.length,checked.cards[5].thumb.length);
limit=30000;assert(fresh.write());
const copy=openStore(items);assert.equal(copy.player.cards[3].thumb,'');
assert.equal(copy.player.cards.length,shelfSize);
assert.equal(copy.player.run.points,checked.run.points);
assert.equal(copy.player.cards[0].text,fixture.text);
limit=14;assert(!copy.write());assert(!copy.saved);
limit=500000;assert(copy.write());assert(copy.saved);report.quotaFallback=true;
const collector=newPlayer('圆满');
const gifts=[],partners=[];
for(const l of levels){
  const {r,result}=pilot(l,firstLook);
  record(collector,result,r.mail);
  if(result.scenery)gifts.push(result.scenery);
  if(result.partner)partners.push(result.partner);
  const replica=pilot(l,firstLook);
  record(collector,replica.result,replica.r.mail);
  assert(!replica.result.scenery);assert(!replica.result.partner);
}
assert.deepEqual(gifts,[1,2,3]);assert.deepEqual(partners,[1,2,3,4]);assert.equal(stamps(collector),12);
collector.season=3;collector.friend=4;collector.guide=false;collector.badge='Trophy';
const star=validate(collector,items,true);
assert.equal(star.badge,'Trophy');assert.equal(star.season,3);assert.equal(star.friend,4);assert(!star.guide);
report.rewards={landscapes:gifts,partners,noDuplicates:true,restored:true};
fs.mkdirSync('test-results/cloud-post',{recursive:true});
fs.writeFileSync('test-results/cloud-post/saves.json',JSON.stringify(report,null,2));console.log(report);

import fs from 'node:fs';
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {dateKey,daily,distance,levels,Journey,layOut,powersFor} from '../src/journey.mjs';
import {firstLook,newPlayer,record,stamps,rank,snapshot,resume,totalMedals} from '../src/save.mjs';

export function pilot(level,look=firstLook,dt=10,eightWay=false,useCharge=null){
  const events=[],commands=[];
  const r=new Journey(level,look,(id)=>events.push(id));
  const w=r.world;
  // Visit all main islands and make a round trip on the stamp spur.
  const path=[];
  for(const p of w.islands){
    if(p.kind!=='stamp')path.push(p);
    const fork=w.bridges.find(e=>e.a===p&&e.b.kind==='stamp');
    if(fork)path.push(fork.b,p);
  }
  let prev=w.start;
  for(const target of path.slice(1)){
    const b=w.bridges.find(b=>b.a===prev&&b.b===target||b.a===target&&b.b===prev);
    assert(b,'Route not connected');
    const midpoint={x:(prev.x+target.x)/2,z:(prev.z+target.z)/2};
    let jumped=false;
    for(let i=0;i<1200&&!r.finished;i++){
      const h=r.hero,d=distance(h,target);
      if(d<.49)break;
      const jump=!jumped&&b.style==='gap'&&distance(h,midpoint)<2.36;
      if(jump)jumped=true;
      const dash=!r.cool&&b.style!=='gap'&&(w.hazards.some(c=>!c.cleared&&distance(c,h)<2.68)||!!useCharge?.(r,target,d));
      const event={x:(target.x-h.x)/d,z:(target.z-h.z)/d,jump,dash};
      if(eightWay){
        const a=Math.round(Math.atan2(event.z,event.x)/(Math.PI*.25))*(Math.PI*.25);
        event.x=Math.round(Math.cos(a));event.z=Math.round(Math.sin(a));
      }
      commands.push({...event,time:r.elapsed,target:target.id});
      for(let j=0;j<dt;j++){
        r.step(1/120,event);event.dash=event.jump=false;
      }
    }
    prev=target;
  }
  return {result:r.result,events,commands,r};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const p=newPlayer(),history=[];
  for(const level of levels){
    const {result,events}=pilot(level);
    console.log(level.name,result?.medals,result?.time.toFixed(2),result?.points,events.filter(k=>['return','hurt','guard'].includes(k)));
    assert(result?.win);assert.equal(result.medals,3);
    history.push({name:level.name,medals:result.medals,score:result.points});
    record(p,result,layOut(level).totalMail);
  }
  assert.equal(stamps(p),12);assert.equal(totalMedals(p),36);
  assert(rank(p).lv>1);
  for(let i=0;i<365;i++){
    const key=dateKey(Date.parse('2026-12-14')+i*86400000);
    const level=daily(key);
    const {result,events}=pilot(level);
    assert(result?.win&&result.medals===3,key+' '+events.join(','));
    record(p,result,layOut(level).totalMail,key);
    assert.equal(result.bonus,80);
    record(p,result,layOut(level).totalMail,key);
    assert.equal(result.bonus,0);
  }
  assert.equal(p.streak,365);
  const r=new Journey(levels[0],firstLook,()=>{});
  for(let i=0;i<180;i++)r.step(1/120,{z:-1});
  const shot=snapshot(r,firstLook);
  const restored=new Journey(levels[0],firstLook,()=>{});resume(restored,shot);
  assert.equal(r.stars,restored.stars);assert.equal(r.elapsed,restored.elapsed);
  for(let i=0;i<3000&&!r.finished;i++)r.step(1/120,{x:1});
  assert(r.finished&&!r.result.win);
  assert.equal(r.lives,0);assert.equal(r.result.coins,0);
  assert.deepEqual([...powersFor({head:'aviator',accessory:'morpho',body:'denim',feet:'rain',hand:'wand'})],['rush','float','bonus','guard','pull']);
  fs.mkdirSync('test-results/cloud-post',{recursive:true});
  fs.writeFileSync('test-results/cloud-post/journey.json',JSON.stringify({
    main:history,daily:p.streak,from:'2026-12-14',through:p.lastDay,bonusOnlyOnce:true,restored:true,powers:5,fall:true
  },null,2));
  console.log('Passed 12 main routes, 365 daily routes, reward deduplication, progress, powers, resume and failure.');
}

// Layout stress test, with a separate fixture for a completed save.
import {surface,browserFor,cache,req} from './common.mjs';
import {songs} from '../src/collection.mjs';
import {restore} from '../src/save.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const sizes=[[320,568],[360,640],[375,667],[393,852],[430,932],[600,870],[768,1024],
  [900,900],[800,744],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,900],[844,390],[667,375],[568,320],[760,510],[1028,980],[1366,768]];
const engine=process.argv[2]||'chrome',light=process.argv.includes('--light'),id=engine+'-'+(light?'light':'3d');
const b=await browserFor(engine);
const {p,shot,visit,external,errors,warnings}=await surface(b,1440,900,{hasTouch:true});
const state=restore({track:2,options:{light},unlocked:Array.from({length:18},(_,i)=>i)});
for(const s of songs)state.record[s.id][0]={score:1000000,plays:1,combo:136,full:true};
await p.addInitScript(save=>localStorage.setItem('apu.beatshow.v1',JSON.stringify(save)),state);
const results={sizeCount:sizes.length,id,issues:[],small:[],contrast:{},pages:[]};
const go=op=>p.locator('[data-do="'+op+'"]').first().click();
const wait=async ms=>{await p.waitForTimeout(ms);};
async function test(name){
  results.pages.push(name);
  await wait(490);
  if(engine==='chrome'){
    if(!(await p.evaluate(()=>window.axe!==undefined)))await p.evaluate(fs.readFileSync(req.resolve('axe-core/axe.min.js'),'utf8'));
    results.contrast[name]=await p.evaluate(async()=> (await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(e=>[e.id,e.nodes.slice(0,4).map(n=>[n.target,n.failureSummary.slice(0,300)])]));
  }
  for(const [w,h] of sizes){
    await p.setViewportSize({width:w,height:h});await wait(light?48:123);
    const row=await p.evaluate(()=>{
      const issues=[],small=[],nodes=[...(document.querySelector('dialog[open]')||document.querySelector('#screen')).querySelectorAll('button,.title,.play-info,.home-best,.section-heading,.look-description,.coach,.turn-guide')];
      const usable=[];
      for(const el of nodes){
        const r=el.getBoundingClientRect();
        if(!r.width||!r.height)continue;
        const label=el.dataset.do||el.className;
        if(!el.closest('.scroll,dialog')&&(r.x<-1||r.y<-1||r.right>innerWidth+1||r.bottom>innerHeight+1))
          issues.push([label,'cut',Math.round(r.x),Math.round(r.y),Math.round(r.right),Math.round(r.bottom)]);
        if(el.matches('button')&&(r.width<43.95||r.height<43.95))small.push([label,Math.round(r.width),Math.round(r.height)]);
        if(el.scrollWidth>el.clientWidth+2)issues.push([label,'text x',el.scrollWidth-el.clientWidth]);
        if(el.scrollHeight>el.clientHeight+3)issues.push([label,'text y',el.scrollHeight-el.clientHeight]);
        if(el.closest('.scroll'))continue;
        for(const other of usable){
          if(el.contains(other.el)||other.el.contains(el))continue;
          const q=other.r;
          const a=Math.min(q.right,r.right)-Math.max(q.left,r.left),b=Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top);
          if(a>5&&b>5)issues.push([label,'overlap',other.label,Math.round(a),Math.round(b)]);
        }
        usable.push({el,label,r});
      }
      return {small,issues};
    });
    for(const k of ['issues','small'])if(row[k].length)results[k].push([name,w,h,row[k].slice(0,5)]);
    if([320,393,568,667,760,768,800,844,1028,1440,2560].includes(w)&&name!=='settings')await shot(id+'-'+w+'-'+name);
  }
  await p.setViewportSize({width:1440,height:900});await wait(150);
  console.log(name,results.issues.filter(x=>x[0]===name).length,'layout cases',results.contrast[name]?.map(e=>e[0]));
}
try{
  await visit();await p.waitForSelector('#loader[hidden]',{state:'attached'});
  assert.equal(!!(await p.evaluate(()=>document.body.dataset.light)),light);
  await test('home');await go('songs');await test('album');await go('back');
  await go('looks');await test('closet');await go('back');
  await go('settings');await test('settings');await go('close');
  await go('lesson');await p.waitForSelector('#screen:not([inert]) #bed');await wait(2000);
  await test('lesson');
  assert.equal(external.length,0);assert.equal(errors.length,0);
  assert.equal(results.issues.length,0);
  assert.equal(results.small.length,0);
  assert.equal(Object.values(results.contrast).flat().length,0);
  results.ok=true;
}finally{
  fs.writeFileSync(cache+'/'+id+'-layout.json',JSON.stringify({...results,errors,warnings,external},null,2));
  console.log(id,'issues',results.issues.length,'small',results.small.length,errors.slice(0,2),warnings.slice(0,2));await b.close();
}

// Exercise the actual release bundle in a fresh browser context at normal
// speed. Observe Web Audio scheduling, then send ordinary key events. No game
// state, clock, score, wardrobe selection or unlock writes from the harness.
import {surface,browserFor,cache,root} from './common.mjs';
import {chart} from '../src/engine.mjs';
import {songs} from '../src/collection.mjs';
import {strict as assert} from 'node:assert';
import path from 'node:path';
import fs from 'node:fs';
import {url} from './common.mjs';
const engine=process.argv[2]||'chrome',level=Number(process.argv[3]||1);
const mobile=process.argv.includes('--phone'),solo=process.argv.includes('--solo'),lose=process.argv.includes('--lose');
const name=(mobile?'phone-':'')+engine+'-'+level+(solo?'-solo':'')+(lose?'-lose':'');
const report={name,at:new Date().toISOString(),url,tracks:[]};
const sheets=songs.map(s=>{
  const doc=JSON.parse(fs.readFileSync(path.join(root,'assets/music',s.id+'.json')));
  const notes=chart(doc,level);
  const edges=notes.flatMap(n=>[[n.at,n.lane,true,n.cue],[Math.max(n.at+.072,n.end+.008),n.lane,false,-1]]).sort((a,b)=>a[0]-b[0]);
  return {duration:doc.seconds,notes:notes.length,edges};
});
const b=await browserFor(engine),{p,visit,shot,warnings,external,errors}=await surface(b,mobile?393:1440,mobile?852:900,
  mobile?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{});
p.on('requestfailed',r=>errors.push({failed:r.url().slice(0,128),why:r.failure()?.errorText}));
const flush=()=>fs.writeFileSync(path.join(cache,name+'-live.json'),JSON.stringify({...report,external,errors:errors.slice(0,10),warnings:warnings.slice(0,10)},null,2));
const click=async code=>{
  const button=p.locator('[data-do="'+code+'"]:visible').last();await button.click();
};
try{
  await p.addInitScript(({sheets,lose})=>{
    let i=0;
    const proto=AudioBufferSourceNode.prototype,orig=proto.start;
    let last=0,max=0,gaps=[],playing=false;
    function frame(at){
      if(playing&&last){const dt=at-last;gaps.push(dt);max=Math.max(max,dt);}
      last=at;requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    window.metrics=()=>{
      const sorted=gaps.slice().sort((a,b)=>a-b);
      return {frames:sorted.length,mid:sorted[sorted.length>>1],p95:sorted[Math.floor(sorted.length*.95)],max};
    };
    window.qa=[];
    proto.start=function(when,from,duration){
      orig.apply(this,arguments);
      if(this.buffer.duration<40||duration||!sheets[i])return;
      const index=i++,sheet=sheets[index],ctx=this.context;
      const anchor=when+Math.min(.24,(ctx.baseLatency||0)+(ctx.outputLatency||0));
      const feedback={id:index,notes:sheet.notes,playedSeconds:this.buffer.duration,keys:0,late:0,looks:[],worst:0};
      window.qa.push(feedback);
      window.startNow=()=>ctx.currentTime-anchor;
      const key=(lane,down)=>{
        const value='DFJK'[lane];
        document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
          {bubbles:true,cancelable:true,key:value.toLowerCase(),code:'Key'+value}));
      };
      last=0;max=0;gaps=[];playing=true;
      let k=0;
      const monitor=setInterval(()=>{
        const t=ctx.currentTime-anchor;
        if(!lose)while(k<sheet.edges.length&&t>=sheet.edges[k][0]-.005){
          const [s,lane,down]=sheet.edges[k++];
          if(down){
            if(Math.abs(t-s)>.088)feedback.late++;
            feedback.worst=Math.max(feedback.worst,Math.round(1000*(t-s)));feedback.keys++;
          }
          key(lane,down);
        }
        const id=document.body.dataset.look;
        if(feedback.looks.at(-1)!==id)feedback.looks.push(id);
        if(document.body.dataset.screen==='result'||t>sheet.duration+1){
          clearInterval(monitor);playing=false;
        }
      },6);
    };
  },{sheets,lose});
  const at=Date.now();
  await visit();report.readyMs=Date.now()-at;
  await p.waitForSelector('#loader[hidden]',{state:'attached'});await p.waitForTimeout(150);
  await shot(name+'-cover');
  await click('level:'+level);
  for(const s of songs){
    const i=s.i;
    const boot=Date.now();
    await click(i?'next':'start');
    await p.waitForFunction(i=>window.qa.length>i,i,{timeout:48000});
    const prep=Date.now()-boot;
    console.log('On stage',s.name,prep,'ms');
    const wait=t=>p.waitForFunction(t=>window.startNow()>=t,t,{timeout:126000});
    await wait(6.14);
    await shot(name+'-live'+i);
    if(!lose){
      const gold=sheets[i].edges.find(ev=>ev[3]===0)[0];
      await wait(gold-1.03);await shot(name+'-gold'+i);
      await wait(gold+.39);await shot(name+'-swap'+i);
    }
    await p.waitForSelector('body[data-screen=result] .result',{timeout:Math.ceil(sheets[i].duration*1000+6800)});
    await p.waitForTimeout(535);await shot(name+'-result'+i);
    const data=await p.evaluate(i=>({
      ...window.qa[i],perf:window.metrics(),score:document.querySelector('.result-title b').textContent,
      summary:document.querySelector('.result').innerText.replace(/\n/g,' '),
      stored:JSON.parse(localStorage.getItem('apu.beatshow.v1')).unlocked.length,
      stage:document.body.dataset.light?'2d':'3d',
    }),i);
    data.prep=prep;
    report.tracks.push(data);flush();
    console.log(JSON.stringify(data));
    if(!lose){
      assert.equal(data.keys,sheets[i].notes);
      assert(+data.score.replaceAll(',','')>=900000);
      assert.equal(data.looks.length,s.changes.length+1);
    }else assert.equal(data.score,'0');
    if(lose){
      assert.equal(data.stored,6);
      await click('start');
      await p.waitForSelector('#screen:not([inert]) #bed',{timeout:30000});
      await p.waitForTimeout(700);
      await click('pause');await click('quit');await click('home');
      await p.waitForSelector('[data-screen=home]');
      report.retried=await p.evaluate(()=>JSON.parse(localStorage.getItem('apu.beatshow.v1')).record.cherry);
      assert.equal(report.retried[level].plays,1);
    }
    if(solo||lose)break;
  }
  if(!solo&&!lose){
    await click('songs');
    await p.waitForTimeout(700);await shot(name+'-complete');
    await p.reload();
    await p.waitForSelector('[data-ready=true]',{timeout:30000});
    report.reloaded=await p.evaluate(()=>JSON.parse(localStorage.getItem('apu.beatshow.v1')));
    assert.equal(report.reloaded.unlocked.length,18);
    assert(Object.values(report.reloaded.record).every(table=>table.some(r=>r.score>=600000)));
  }
  assert(report.tracks.every(t=>t.stage==='3d'));
  assert.equal(external.length,0);assert.equal(errors.length,0);
  assert(!warnings.some(s=>/GL_INVALID|Pattern vertex/.test(s)));
  report.ok=true;
}finally{
  flush();console.log('QA',report.ok,{errors:errors.slice(0,4),warnings:warnings.slice(0,6),external});
  await b.close();
}

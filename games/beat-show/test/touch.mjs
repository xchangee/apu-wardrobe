// Native CDP multi-touch, not synthetic keyboard events. Follow the real Web
// Audio clock and hold the two notes of each chord at the same time.
import {surface,browserFor,cache,root} from './common.mjs';
import {chart} from '../src/engine.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const b=await browserFor(),{p,visit,shot,warnings,errors,external}=await surface(b,393,852,{
  deviceScaleFactor:2,isMobile:true,hasTouch:true
});
const tap=op=>p.locator('[data-do="'+op+'"]:visible').last().tap();
const cd=await p.context().newCDPSession(p),report={engine:'Chrome via CDP',viewport:[393,852],dpr:2,
  notes:0,chords:0,holds:0,changes:0};
const chartData=JSON.parse(fs.readFileSync(root+'assets/music/cherry.json'));
const notes=chart(chartData,1);
const events=new Map();
for(const n of notes){
  if(!events.has(n.at))events.set(n.at,[]);
  events.get(n.at).push(n);
}
try{
  await p.addInitScript(()=>{
    const proto=AudioBufferSourceNode.prototype,schedule=proto.start;
    proto.start=function(t){
      schedule.apply(this,arguments);
      const speaker=this.context,delay=Math.min(.24,(speaker.baseLatency||0)+(speaker.outputLatency||0));
      if(this.buffer.duration>50)window.soundPosition=()=>speaker.currentTime-t-delay;
    };
  });
  await visit();await p.waitForTimeout(470);await shot('touch-cover');
  await tap('level:1');await tap('start');
  const wait=target=>p.waitForFunction(t=>window.soundPosition?.()>=t,target,{polling:7,timeout:22000});
  await wait(.21);
  const fingers=await p.locator('.pad').evaluateAll(buttons=>buttons.map((button,i)=>{
    const {x,y,width,height}=button.getBoundingClientRect();
    return {id:i+1,x:Math.round(x+width/2),y:Math.round(y+height/2),radiusX:6,radiusY:6,force:.7};
  }));
  report.fingers=fingers;
  let nextSwap=0;
  for(const [at,group] of events){
    const point=group.map(n=>fingers[n.lane]),end=Math.max(...group.map(n=>n.end));
    await wait(at-.019);
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point});
    if(group.length===2)report.chords++;
    if(end>at)report.holds++;
    report.notes+=group.length;
    await wait(Math.max(end+.01,at+.068));
    await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    if(at>6&&!report.shot){
      await shot('touch-performance');report.shot=true;
    }
    if(group.some(n=>n.cue>=0)){report.changes++;nextSwap=at+.15;}
    else if(nextSwap&&at>nextSwap){
      await shot('touch-change-'+report.changes);
      nextSwap=0;
    }
  }
  await p.waitForSelector('body[data-screen=result]');await p.waitForTimeout(438);await shot('touch-result');
  report.result=(await p.locator('.result').innerText()).replace(/\n/g,' ');
  report.state=await p.evaluate(()=>JSON.parse(localStorage.getItem('apu.beatshow.v1')));
  report.stage=await p.evaluate(()=>document.body.dataset.light?'light':'3d');
  const rec=report.state.record.cherry[1];
  console.log(report.result,report.stage,rec);
  assert.equal(report.stage,'3d');assert(rec.score>930000);
  assert.equal(report.chords,4);assert.equal(report.holds,10);assert.equal(report.state.unlocked.length,8);
  assert(!errors.length&&!external.length&&!warnings.some(x=>/GL_INVALID/.test(x)));
  await tap('rewards');await p.waitForSelector('body[data-screen=closet][data-look="1"]');
  await tap('equip');await p.waitForSelector('body[data-screen=home][data-look="1"]');
  await p.waitForTimeout(550);await shot('touch-equip');
  await p.reload();await p.waitForSelector('body[data-ready=true][data-look="1"]',{timeout:25000});
  report.equipped=1;report.ok=true;
}finally{
  fs.writeFileSync(cache+'/touch.json',JSON.stringify({...report,warnings,errors,external},null,2));
  await b.close();
}

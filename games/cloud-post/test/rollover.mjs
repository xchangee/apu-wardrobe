// Check that renewal on Monday affects only expiring modes. The clock belongs
// to a new Playwright page. There are no writes to the system clock or a real profile.
import {gameUrl} from './location.mjs';
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {daily} from '../src/journey.mjs';
const {chromium}=createRequire(path.resolve('package.json'))('playwright-core');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']});
const p=await b.newPage({viewport:{width:1100,height:735}});
const report={origin:gameUrl,from:'2026-12-20T23:59:59+08:00',to:'2026-12-21T00:00:00+08:00',errors:[]};
p.on('pageerror',e=>report.errors.push(e.message.slice(0,310)));
p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,220))});
p.setDefaultTimeout(9200);
const wait=ms=>p.waitForTimeout(ms);
const ready=async()=>{await p.waitForSelector('body[data-ready=true]',{timeout:39000});await wait(400)};
const click=async key=>{await p.locator('[data-act="'+key+'"]').last().click();await wait(160)};
const make=async name=>{
  await click('player');await click('profiles');await click('new-user');
  await p.locator('#nickname').fill(name);await click('save-name');
};
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apu.cloudpost.player.1')).users);
const stash=async()=>{
  await p.waitForSelector('#count');
  await p.keyboard.down('w');
  await p.waitForFunction(()=>Number(document.querySelector('#collected').textContent)>=3);
  await p.keyboard.up('w');await click('pause');await click('exit');
  await p.waitForSelector('[data-act="resume-run"]');
};
try{
  await p.clock.setFixedTime(new Date(report.from));
  await p.goto(gameUrl);await ready();
  await click('start');await stash();
  await make('每日信使');await click('daily');
  assert.match(await p.locator('.brief-panel').innerText(),/2026-12-20/);
  const firstGift=await p.locator('#borrow .piece').getAttribute('src');
  assert(firstGift.includes(daily('2026-12-20').loan));
  await click('begin:2026-12-20');await stash();
  await make('接力信使');await click('map');await click('relay');
  assert.match(await p.locator('.relay-banner').innerText(),/12\.14.*12\.20/);
  await click('begin:relay');await stash();
  const sunday=await read();
  assert.deepEqual(sunday.map(v=>v.run?.id),[0,'2026-12-20','relay']);
  assert.equal(sunday[2].run.week,'2026-12-14');
  await p.reload();await ready();
  assert.deepEqual((await read()).map(v=>v.run?.id),[0,'2026-12-20','relay']);
  await p.clock.setFixedTime(new Date(report.to));
  await p.reload();await ready();
  const monday=await read();
  assert.deepEqual(monday.map(v=>v.run?.id??null),[0,null,null]);
  assert.deepEqual(monday[0].run,sunday[0].run);
  assert.deepEqual(monday.map(v=>v.name),sunday.map(v=>v.name));
  assert.deepEqual(monday.map(v=>v.look),sunday.map(v=>v.look));
  await click('daily');assert.match(await p.locator('.brief-panel').innerText(),/2026-12-21/);
  const nextGift=await p.locator('#borrow .piece').getAttribute('src');
  assert(nextGift.includes(daily('2026-12-21').loan));assert.notEqual(nextGift,firstGift);
  await click('close');await click('map');await click('relay');
  assert.match(await p.locator('.relay-banner').innerText(),/12\.21.*12\.27/);
  await click('close');await click('player');await click('profiles');await click('user:0');
  await click('resume-run');
  const stars=Number(await p.locator('#collected').textContent());
  assert(stars>=3);
  Object.assign(report,{profiles:monday.length,unchangedRoute:true,stars,dailyChanged:true,weekChanged:true,newLoan:true});
  assert.deepEqual(report.errors,[]);
}catch(e){
  report.errors.push(e.message.slice(0,640));
  await p.screenshot({path:'test-results/cloud-post/rollover-failed.jpg'}).catch(()=>{});
  throw e;
}finally{
  await b.close();fs.writeFileSync('test-results/cloud-post/rollover.json',JSON.stringify(report,null,2));
  console.log(report);
}

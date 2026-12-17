import {gameUrl} from './location.mjs';
// Browser journey test. Drive the real on-screen stick, jump/dash controls
// and animation clock. No test API in the game or writes to game storage.
import {pilot} from './journey.mjs';
import {levels,daily,relay} from '../src/journey.mjs';
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const req=createRequire(path.resolve('package.json'));
const {chromium}=req('playwright-core');
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']});
const report={levels:[],errors:[]};
const p=await browser.newPage({viewport:{width:1220,height:780}});
p.on('pageerror',e=>report.errors.push(e.stack?.slice(0,450)));
p.on('console',m=>{if(m.type()==='error'||m.text().includes('Pattern vertex'))report.errors.push(m.text().slice(0,460));});
let lastShot;
try{
  await p.addInitScript(()=>{
    const frames=[];
    window.requestAnimationFrame=fn=>frames.push(fn);
    let at=1000;
    window.tick=ms=>{at+=ms;for(const f of frames.splice(0))f(at);};
    window.playInput=(commands,down,up,dt)=>{
      const pad=document.getElementById('pad');
      if(!pad&&document.body.dataset.mode==='delivering'){
        // The delivery cutscene replaces the control pad on the finishing frame.
        for(const cmd of commands)tick(dt);
        return;
      }
      const {x,y,width,height}=pad.getBoundingClientRect();
      if(down){
        pad.setPointerCapture=()=>{};
        pad.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,bubbles:true,clientX:x+width/2,clientY:y+height/2}));
      }
      for(const cmd of commands){
        window.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:x+width/2+cmd.x*48,clientY:y+height/2+cmd.z*48}));
        for(const k of ['jump','dash'])if(cmd[k]){
          document.querySelector('.'+k).dispatchEvent(new PointerEvent('pointerdown',{pointerId:2,bubbles:true}));
        }
        tick(dt);
      }
      if(up)window.dispatchEvent(new PointerEvent('pointerup',{pointerId:1}));
    };
  });
  await p.goto(gameUrl);
  await p.waitForFunction(()=>document.body.dataset.ready==='true',null,{polling:200,timeout:35000});
  const click=key=>p.evaluate(key=>document.querySelector('[data-act="'+key+'"]').click(),key);
  const frame=n=>p.evaluate(n=>{for(let i=0;i<n;i++)tick(50)},n);
  const shot=async name=>{lastShot=name;await p.waitForTimeout(name.includes('result')?880:240);await p.screenshot({path:'test-results/cloud-post/'+name+'.jpg',quality:91});};
  const value=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apu.cloudpost.player.1')).users[0]);
  await frame(3);
  for(const l of [...levels,daily()]){
    const {commands,result}=pilot(l);
    if(l.daily){await click('finish-home');await click('daily');await click('begin:'+l.id);}
    else await click(l.id?'next':'start');
    await frame(10);
    if(!l.id)await shot('startline');
    if(l.id===5||!l.id){
      await click('route-view');await frame(2);await shot('chart-'+l.id);await click('continue');
    }
    const seq=commands.concat(Array(4).fill({x:0,z:0}));
    for(let i=0;i<seq.length;i+=32){
      const end=i+32>=seq.length;
      if(l.id===0&&i===128){
        await p.evaluate(c=>playInput(c,false,true,1000/12),seq.slice(i,138));
        assert((await p.locator('#bonus-clock').textContent()).includes('×2'));
        await shot('double-stars');
        await click('route-view');await frame(3);
        assert((await p.locator('#sheet').textContent()).includes('双倍星分还剩'));
        const atRest=(await value()).run;
        assert(atRest.bright>4&&atRest.cool>0);
        await frame(8);await click('continue');
        assert.equal((await value()).run.bright,atRest.bright);
        report.frozenBonus=true;
        await p.evaluate(c=>playInput(c,true,true,1000/12),seq.slice(138,i+32));
      }else await p.evaluate(([c,d,u])=>playInput(c,d,u,1000/12),[seq.slice(i,i+32),i===0,end]);
      if(i===0&&l.variant===0)await shot('flight-'+l.region);
      if(l.id===0&&i===64)await shot('branch');
      if(l.id===0&&i===96)await shot('boost');
    }
    if(!l.id){await frame(6);await shot('arrival');await frame(9);await shot('letter-in');await frame(25);}
    else await frame(40);
    const saved=await value(),rec=l.daily?saved.today:saved.records[l.id];
    if(!rec){
      await shot('fail-flight-'+l.id);
      console.log(await p.evaluate(()=>[document.querySelector('#ui').textContent,document.querySelector('#sheet').textContent]));
    }
    assert(rec,'no record for '+l.id);
    if(!l.daily)assert.equal(rec.medals,3);
    if(!l.id||l.daily||l.id===11)await shot('result-'+l.id);
    if(!l.id||l.daily||l.id===11){
      await click('breakdown');
      const charges=await p.locator('[data-points]').evaluateAll(els=>els.map(el=>Number(el.dataset.points)));
      assert.equal(charges.reduce((a,b)=>a+b,0),rec.score);
      if(!l.id){
        assert(charges[1]>0);
        report.starBoost=charges[1];await shot('receipt');
      }
      await click('settled');
      await click('camera:'+(l.region*3+l.variant));await frame(5);await shot('postcard-'+l.id);
      if(l.daily||l.id===11){
        await click('feel:'+(l.daily?4:2));await frame(2);
        await click('keep');
        assert((await value()).cards[0].gold);
      }
      await click('back');await frame(6);
      assert.equal((await value()).deliveries,saved.deliveries);
      assert(await p.locator('.result-panel').isVisible());
    }
    if(!l.id){
      for(const [name,width,height] of [['phone',390,844],['mini',320,568],['land',844,390]]){
        await p.setViewportSize({width,height});await p.waitForTimeout(120);await frame(6);
        await shot(name+'-result');
        assert(await p.locator('[data-act="next"]').isVisible());
      }
      await p.setViewportSize({width:1220,height:780});await p.waitForTimeout(120);await frame(6);
      await click('reward');await frame(4);
      await p.waitForFunction(()=>!document.querySelector('[data-act="wear"]')?.textContent.includes('试穿中'),null,{polling:100,timeout:7000});
      await frame(18);await shot('reward');
      assert((await p.locator('#item strong').textContent()).includes('熊猫'));
      assert.equal(await p.locator('.garment.selected').first().getAttribute('data-act'),'try:city022');
      report.reveal=true;
      await click('exit-ward');await frame(4);await click('map');await click('choose:0');await click('begin:0');await frame(4);
      assert((await p.locator('#intro').textContent()).includes('最快路线纸飞机')||(await p.locator('#intro').textContent()).includes('蓝色纸飞机'));
      await p.evaluate(s=>playInput(s,true,true,1000/12),commands.slice(0,20));
      await shot('personal-ghost');
      await click('pause');await click('exit');await frame(3);
      await click('map');await click('choose:0');await click('begin:0');await click('replace:0');await frame(4);
      for(let i=0;i<seq.length;i+=32){
        await p.evaluate(([c,d,u])=>playInput(c,d,u,1000/12),[seq.slice(i,i+32),i===0,i+32>=seq.length]);
      }
      await frame(2);
      await click('skip');await frame(3);
      assert.equal((await value()).deliveries,2);
      assert.equal((await value()).records[0].medals,3);
      report.replay=true;
    }
    if(l.daily){
      assert(saved.owned.includes(l.loan));
      assert.equal(saved.lastDaily,l.id);
      report.loan=l.loan;
    }
    const cumulative=await value();
    const line={level:l.name,score:rec.score,coins:cumulative.coins,mail:cumulative.mail,combo:saved.combo,medals:rec.medals,seconds:rec.time};
    console.log(line);report.levels.push(line);
    if(process.argv.includes('--quick'))break;
  }
  await click('finish-home');await frame(8);await click('album');await shot('stamp-book');
  await click('read:0');await shot('letter');
  await click('camera:0');await frame(6);
  const pictures=report.postcards=[];
  if(!process.argv.includes('--quick')){
    await click('scenes');await shot('all-postcard-isles');await click('dismiss');
    for(let i=0;i<12;i++){
      if(i)await click('scene:1');
      await click('feel:'+(i%6));await frame(2);
      await shot('picture-'+i);
      assert.match(await p.locator('.dest').innerText(),new RegExp(levels[i].name));
      const receipt=await p.locator('#photo').evaluate(c=>c.toDataURL('image/jpeg',.8).length);
      assert(receipt>85000);
      pictures.push(receipt);
    }
    assert.equal(new Set(pictures).size,12);
    await click('keep');
  }
  await click('back');await frame(5);
  await click('album');await click('close');
  await click('garden');await frame(12);await shot('garden');
  await click('landscape:3');await frame(10);await shot('snow-office');
  if(!process.argv.includes('--quick')){
    await click('courier');await frame(17);
    await click('friend:4');await frame(9);await shot('companion');
    await click('keep-yard');await frame(20);
    await click('player');await click('inspect:Trophy');await click('pin:Trophy');
    assert.equal((await value()).badge,'Trophy');
    assert.equal(await p.locator('.profile .pin-Trophy').count(),1);
    await shot('decorated-player');await click('close');await shot('winter-home');
    await click('camera');await frame(4);await click('keep');
    assert.equal((await value()).cards[0].badge,'Trophy');
    assert.equal((await value()).cards[1].badge,'');
    await shot('winter-airmail');await click('back');
    report.badge=true;
    const account=await value();
    assert.equal(account.friend,4);assert.equal(account.season,3);assert(account.guide);
    await click('garden');await click('landscape:0');await click('keep-yard');
    report.decoration=true;
  }else{
    await click('keep-yard');await frame(2);assert(await p.locator('.display-case').isVisible());
    await click('back');
  }
  await click('wardrobe');await frame(14);await click('try:cardigan');await frame(5);await click('wear');
  await frame(3);
  const player=await value();
  assert(player.owned.includes('cardigan'));assert.equal(player.look.body,'cardigan');
  assert.equal(player.coins,report.levels.at(-1).coins-25);
  report.purchase=true;
  await click('start');await frame(6);
  for(let i=0;i<10;i++){
    await p.evaluate(()=>playInput(Array(13).fill({x:1,z:0}),true,true,1000/12));
    if(await p.evaluate(()=>!document.querySelector('#pad')||!!document.querySelector('#sheet[open]')))break;
  }
  await frame(20);
  await shot('game-over');
  assert((await p.locator('#sheet').textContent()).includes('先歇一歇'));
  report.failure=true;
  await click('retry');await frame(3);
  assert.equal(await p.locator('#collected').textContent(),'0');report.retry=true;
  await click('pause');await click('exit');await frame(6);
  await click('map');await click('relay');await shot('start-relay');
  await click('begin:relay');await frame(8);
  const stages=report.relay=[];
  let bank=0,hearts=3;
  async function playLeg(l,look){
    const {commands,result}=pilot(l,look);
    assert(result?.win);
    const s=commands.concat(Array(3).fill({x:0,z:0}));
    for(let i=0;i<s.length;i+=32){
      await p.evaluate(([c,d,u])=>playInput(c,d,u,1000/12),[s.slice(i,i+32),i===0,i+32>=s.length]);
      if(i===0&&l.round===2)await shot('relay-walk');
    }
    await frame(40);
    return result;
  }
  for(let i=1;i<=4;i++){
    const level=relay(i,bank,hearts);
    const result=await playLeg(level,player.look);
    const v=await value();
    assert.equal(v.weekly.legs,i);
    assert.equal(v.run.round,i+1);
    assert.equal(v.run.id,'relay');
    assert.equal(v.run.bank,v.weekly.score);
    assert(Math.abs(result.total-v.run.bank)<=2);
    bank=v.run.bank;hearts=v.run.lives;
    stages.push({round:i,bank,hearts});
    if(i===1){
      await shot('relay-result');
      await p.reload();await p.waitForFunction(()=>document.body.dataset.ready==='true',null,{polling:200,timeout:35000});await frame(3);
      assert.equal((await value()).run.bank,bank);
      assert((await p.locator('.current-level').textContent()).includes('第 2 站'));
    }
    await click('resume-run');await frame(8);
  }
  await p.evaluate(()=>playInput([{x:0,z:0,jump:true}],true,true,1000/12));
  for(let i=0;i<18;i++)await frame(40);
  assert((await p.locator('#sheet').textContent()).includes('时间到啦'));report.relayTimeout=true;
  assert.equal((await value()).run,null);
  assert.equal((await value()).relayBest.score,bank);
  await click('finish-board');await frame(5);
  assert.equal(await p.locator('.ranking').count(),1);
  await click('close');await click('player');await click('profiles');await click('new-user');
  await p.locator('#nickname').fill('栗子');await click('save-name');await frame(7);
  await click('player');await click('relay');await click('begin:relay');await frame(6);
  await playLeg(relay());await click('finish-board');await frame(6);await shot('weekly-board');
  assert.equal(await p.locator('.ranking').count(),2);
  assert.equal(await p.locator('.ranking.mine em').textContent(),'2');
  assert.equal((await value()).weekly.score,bank);
  report.weeklyBoard=true;
  assert.deepEqual(report.errors,[]);
} catch(err){
  console.log('last shot',lastShot);
  report.errors.push(err.message);throw err;
} finally {
  console.log(report.errors);
  fs.writeFileSync('test-results/cloud-post/flights.json',JSON.stringify(report,null,2));
  await browser.close();
}

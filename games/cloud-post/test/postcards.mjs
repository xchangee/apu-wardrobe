// Real UI, real WebGL and file downloads, in disposable browser profiles.
import {gameUrl} from './location.mjs';
import {createRequire} from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const req=createRequire(path.resolve('package.json'));
const {chromium,webkit}=req('playwright-core'),sharp=req('sharp');
const dir='test-results/cloud-post/';
const report={views:[],errors:[]};
const params=[
  ['studio',1440,900,false],['phone-studio',390,844,true],['small-studio',320,568,true],
  ['landscape-studio',844,390,true],['webkit-studio',393,852,true]
];
const shotNames=new Set();
for(const [name,width,height,mobile] of params){
  if(process.argv.length>2&&!process.argv.includes(name))continue;
  const safari=name.startsWith('webkit');
  const b=safari?await webkit.launch({headless:true,executablePath:process.env.CLOUDPOST_WEBKIT||webkit.executablePath()}):
    await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl']});
  const page=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:safari?2:1});
  const fail=v=>{report.errors.push([name,v]);console.log(name,v)};
  page.on('pageerror',e=>fail(e.stack?.slice(0,500)||e.message));
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Pattern vertex'))fail(m.text().slice(0,500))});
  page.on('response',r=>{if(r.status()>=400)fail(r.status()+' '+r.url().slice(0,145))});
  const wait=t=>page.waitForTimeout(t);
  const shot=async suffix=>{
    const id=name+(suffix?'-'+suffix:'');
    await wait(288);await page.screenshot({path:dir+id+'.jpg',quality:94,scale:'css'});shotNames.add(id);
  };
  page.setDefaultTimeout(11000);
  const click=async key=>{
    const el=page.locator('[data-act="'+key+'"]').last();await el[mobile?'tap':'click']();await wait(safari?205:122);
  };
  const read=()=>page.evaluate(()=>{
    const db=JSON.parse(localStorage.getItem('apu.cloudpost.player.1'));
    return db.users.find(u=>u.id===db.current);
  });
  const ready=async()=>{await page.waitForSelector('body[data-ready="true"]',{timeout:40000});await wait(460)};
  const pixels=async()=>page.locator('#photo').evaluate(el=>{
    const sample=document.createElement('canvas');
    sample.width=60;sample.height=40;
    const ctx=sample.getContext('2d');ctx.drawImage(el,0,0,60,40);
    return sample.toDataURL('image/jpeg',.7);
  });
  try{
    await page.goto(gameUrl);await ready();
    await click('album');await click('camera');await shot('');
    const overflow=await page.locator('.studio').evaluate(el=>{
      const b=el.querySelector('[data-act=keep]').getBoundingClientRect();
      return {height:b.bottom-innerHeight,width:el.scrollWidth-el.clientWidth};
    });
    assert(overflow.height<0&&overflow.width===0,name+' '+JSON.stringify(overflow));
    await click('scenes');await click('location:5');
    assert.equal(await page.locator('#sheet[open]').count(),1);
    assert.match(await page.locator('#note').innerText(),/解锁/);await click('dismiss');
    assert.match(await page.locator('.dest').textContent(),/风车/);
    const first=await pixels();
    if(!mobile){
      const q=await page.locator('#photo').boundingBox();
      await page.mouse.move(q.x+q.width*.5,q.y+q.height*.5);await page.mouse.down();
      await page.mouse.move(q.x+q.width*.37,q.y+q.height*.5,{steps:6});await page.mouse.up();await wait(326);
      assert.notEqual(await pixels(),first);
      await click('turn:1');
    }else await click('turn:-1');
    await click('magnify:-1');
    await click('feel:3');await click('paper:1');
    await page.locator('#wish').fill('明年春天，一起回到这里！');await page.locator('#wish').blur();
    assert.notEqual(await pixels(),first);
    await click('back');await click('dismiss');await shot('diary');
    if(!mobile||name==='phone-studio'){
      const files=[];
      for(let i=0;i<2;i++){
        const [d]=await Promise.all([page.waitForEvent('download'),click('download')]);
        const file=await d.path();files.push(d.suggestedFilename());
        const info=await sharp(file).metadata(),stats=await sharp(file).resize(200).stats();
        assert.equal(info.width,1800);assert.equal(info.height,1200);assert.equal(info.format,'png');
        assert(stats.channels[1].stdev>28&&stats.channels[1].mean>70);
        if(!i)fs.copyFileSync(file,dir+name+'.png');
      }
      assert.notEqual(...files);
    }
    await click('keep');await click('keep');
    const saved=(await read()).cards;
    assert.equal(saved.length,1);
    assert.equal(saved[0].text,'明年春天，一起回到这里！');assert.equal(saved[0].pose,3);
    assert.equal(saved[0].frame,1);assert.equal(saved[0].zoom,.95);
    assert(saved[0].thumb.startsWith('data:image/jpeg'));
    await click('back');await wait(480);
    assert.equal(await page.locator('#sheet[data-panel=cards] article').count(),1);
    await page.reload();await ready();await click('album');await click('cards');await shot('book');
    await click('snap:0');await wait(300);assert.equal(await page.locator('#wish').inputValue(),saved[0].text);
    await click('paper:2');assert(await page.locator('#wish').isDisabled());await shot('bare');
    await click('back');await click('file-away');
    assert.equal((await read()).cards.length,2);
    await click('remove-card:0');await click('cards');assert.equal((await read()).cards.length,2);
    await click('remove-card:0');await click('erase-card:0');assert.equal((await read()).cards.length,1);
    await click('close');await click('wardrobe');await click('tab:city');
    await page.locator('#query').fill('成都');await click('try:city022');
    await page.waitForFunction(()=>!document.querySelector('#wear .primary').textContent.includes('试穿中'));
    await click('camera');await click('feel:1');await click('keep');await click('back');
    assert.equal(await page.locator('#query').inputValue(),'成都');
    assert.equal((await read()).cards[0].look.body,'city022');
    assert.equal((await read()).look.body,'denim');assert.deepEqual((await read()).owned,[]);
    await click('exit-ward');await click('player');await click('profiles');await click('new-user');
    await page.locator('#nickname').fill('橘子');await click('save-name');
    assert.deepEqual((await read()).cards,[]);
    await click('album');await click('cards');assert.equal(await page.locator('.empty-book').count(),1);
    await click('close');await click('player');await click('profiles');await click('user:0');
    assert.equal((await read()).cards.length,2);
    await click('album');await click('cards');await click('snap:0');await wait(380);await shot('panda');
    await click('back');await click('close');await wait(780);await shot('home');
    assert(Math.abs(await page.locator('#world').evaluate(el=>el.width/innerWidth)-(safari?1.8:1))<.01);
    assert.equal(await page.locator('.identity strong').textContent(),'小邮差');
    const info={name,width,height,overflow,shotCount:[...shotNames].filter(v=>v.startsWith(name)).length,back:true,reload:true,lockedLook:true,allowCopy:true,remove:true,profiles:true,export:!mobile||name==='phone-studio'};
    report.views.push(info);console.log('OK',name);
  }catch(err){
    await shot('failed').catch(()=>{});
    fail(err.message.slice(0,780));throw err;
  }finally{
    await b.close();fs.writeFileSync(dir+'postcards.json',JSON.stringify(report,null,2));
  }
}
assert.deepEqual(report.errors,[]);

// Start each game from the rendered launcher. In offline mode Playwright
// disables networking before the browser sees the first file.
import assert from 'node:assert/strict';
import path from 'node:path';
import {exercise} from './harness.mjs';

await exercise(async ({page, url, output, offline, network, errors}) => {
  const hub = new URL(offline ? 'index.html' : 'games/', url).href;
  const targets = ['beat-show', 'apu-wardrobe', 'cloud-post'];
  const click = selector => page.locator(selector).last().click();
  const shot = name => page.screenshot({path: path.join(output, 'collection-' + name + '.jpg'), quality: 90});
  const beat = action => click('[data-do="' + action + '"]:visible');
  const post = action => click('[data-act="' + action + '"]:visible');
  const enter = async game => {
    const target = offline ? game + '.html' : game === 'apu-wardrobe' ? '../' : game + '/';
    const destination = new URL(target, hub).href;
    const selector = '.choices .' + game;
    if (page.url() !== hub) await page.goto(hub);
    assert.equal(await page.locator(selector).getAttribute('href'), target);
    const start = Date.now();
    await Promise.all([
      page.waitForURL(destination, {waitUntil: 'domcontentloaded', timeout: 180000}),
      page.locator(selector).click({timeout: 180000})
    ]);
    await page.waitForFunction(() => document.body?.dataset.ready || document.body?.dataset.error ||
      document.querySelector('#lamb-progress[data-failed]'), null, {timeout: 240000});
    assert.equal(await page.getAttribute('body', 'data-ready'), 'true', errors.join('\n') || game);
    console.log('Ready', game, Date.now() - start, 'ms');
  };

  await page.goto(hub, {timeout: 90000});
  assert.equal(await page.locator('.choices .game').count(), 3);
  assert.equal(await page.locator('a[aria-label="下载离线版"]').count(), offline ? 0 : 1);
  assert(!network.some(request => /\.(bin|mp3|glb|js)$/.test(request)), 'Launcher loaded game data');
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
    await page.setViewportSize({width, height});
    await page.emulateMedia({colorScheme: width === 320 ? 'dark' : 'light'});
    const unclickable = await page.evaluate(() => [...document.querySelectorAll('header a, #how, .game')]
      .filter(link => {
        const r = link.getBoundingClientRect();
        return r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 ||
          !link.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
      }).map(link => link.getAttribute('aria-label')));
    assert.deepEqual(unclickable, [], 'Check the launcher at ' + width + 'px');
    await shot('menu-' + width);
    await click('#how');
    for (const [i, game] of targets.entries()) {
      if (i) await page.keyboard.press('ArrowRight');
      const section = page.locator('.guide.' + game);
      assert(await section.isVisible());
      assert.equal(await section.locator('a').getAttribute('href'), await page.locator('.game.' + game).getAttribute('href'));
      await section.locator('img').evaluate(img => img.decode());
    }
    await page.keyboard.press('Escape');
    await page.locator('dialog').waitFor({state: 'hidden'});
    await click('#how');
    await click('[data-pick="0"]');
    await click('#close');
  }

  await enter('beat-show');
  assert.equal(await page.getAttribute('body', 'data-light'), null);
  await beat('preview');
  await page.waitForSelector('.preview[aria-pressed=true]');
  await beat('step:1');
  await page.waitForSelector('body[data-look="3"]');
  await beat('looks');
  assert.equal(await page.locator('[data-do^="look:"]').count(), 18);
  await beat('look:4');
  await page.waitForSelector('body[data-look="4"]');
  await shot('beat-show');

  await enter('apu-wardrobe');
  await click('#closet-tab-city');
  await page.fill('.city-search input', '成都 022');
  await click('[data-piece=city022]');
  await page.waitForFunction(() => !document.body.dataset.dressing && document.body.dataset.garment === 'city022');
  await shot('wardrobe');

  await enter('cloud-post');
  await post('wardrobe');
  await post('tab:city');
  assert.equal(await page.locator('.garment').count(), 568);
  await page.fill('#query', '成都');
  await post('try:city022');
  await page.waitForFunction(() => !document.querySelector('#wear .primary').textContent.includes('试穿中'));
  await shot('post-closet');
  await post('revert');
  await post('wear');
  await post('start');
  await page.waitForSelector('body[data-mode=play]');
  try {
    await page.keyboard.down('w');
    await page.waitForFunction(() => Number(document.querySelector('#collected').textContent) >= 2);
  } finally {
    await page.keyboard.up('w');
  }
  await post('route-view');
  await page.waitForSelector('#course');
  await shot('post-map');
  console.log('Three games ready. Checked song preview, costume change, city prints and first delivery route.');
});

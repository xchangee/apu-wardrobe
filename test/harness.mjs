import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium, webkit} from 'playwright-core';
import {serve} from '../scripts/serve.mjs';

export async function exercise(run) {
  const offline = process.argv.includes('--offline');
  const custom = process.env.GAME_URL;
  const host = offline || custom ? null : await serve(0, '/apu-wardrobe/');
  const url = offline ? pathToFileURL(path.join(process.env.OFFLINE_DIR || 'offline', 'apu-wardrobe.html')).href : custom || host.url;
  const engine = process.env.BROWSER || 'chrome';
  const output = path.join('test-results', [engine, offline ? 'offline' : custom ? 'remote' : 'http'].join('-'));
  fs.mkdirSync(output, {recursive: true});
  const errors = [];
  const network = [];
  let browser;
  try {
    const executablePath = process.env.BROWSER_PATH || undefined;
    browser = engine === 'webkit' ? await webkit.launch({executablePath}) :
      await chromium.launch({channel: engine === 'chrome' && !executablePath ? 'chrome' : undefined, executablePath});
    const context = await browser.newContext({
      viewport: {width: 1440, height: 900}, deviceScaleFactor: 1, acceptDownloads: true,
      serviceWorkers: 'block', offline: offline && engine !== 'webkit', reducedMotion: 'reduce'
    });
    // WebKit's offline emulation also rejects file:// navigations. Allow
    // local files but abort every HTTP(S) request and fail if one is seen.
    if (offline) await context.route(/^https?:/, route => route.abort('internetdisconnected'));
    context.on('request', request => {
      if (!/^https?:/.test(request.url())) return;
      network.push(request.url());
      if (offline || new URL(request.url()).origin !== new URL(url).origin || request.method() !== 'GET') {
        errors.push('Unexpected request: ' + request.url().slice(0, 160));
      }
    });
    context.on('page', page => {
      page.setDefaultTimeout(30000);
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => {
        if (message.type() === 'error' || /Pattern vertex count changed/.test(message.text())) {
          errors.push(message.text().slice(0, 400));
        }
      });
    });
    const page = await context.newPage();
    async function open(suffix = '') {
      if (page.url() !== 'about:blank') await page.goto('about:blank');
      const start = Date.now();
      await page.goto(url + suffix, {waitUntil: 'domcontentloaded', timeout: 180000});
      await page.waitForFunction(() => !document.querySelector('#lamb-progress') ||
        document.querySelector('#lamb-progress[data-failed]'), null, {timeout: 180000});
      assert.equal(await page.locator('#lamb-progress').count(), 0, errors.join('\n'));
      assert.equal(await page.locator('body').getAttribute('data-ready'), 'true');
      console.log('Ready', suffix || '/', Date.now() - start, 'ms');
    }
    try {
      await run({page, open, output, url, offline, network, errors});
      assert.deepEqual(errors, []);
      console.log('OK', engine, '·', network.length, 'HTTP requests');
    } catch (err) {
      await page.screenshot({path: path.join(output, 'failure.png'), timeout: 5000}).catch(() => {});
      if (errors.length) console.error(errors.slice(0, 6));
      throw err;
    }
  } finally {
    await browser?.close();
    host?.server.close();
  }
}

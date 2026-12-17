// Generate the transparent recommendation from a real WebGL render.
import fs from 'node:fs';
import {chromium} from 'playwright-core';
import sharp from 'sharp';
import {suggestions, outfitKey} from '../src/wardrobe/looks.js';
import {serve} from './serve.mjs';

const key = process.argv[2];
const look = suggestions.find(item => item.key === key);
if (!look || !/^[a-z0-9-]+$/.test(key)) {
  throw Error('Choose a preset: ' + suggestions.map(item => item.key).join(', '));
}
const destination = new URL('../src/wardrobe/look-art/' + key + '.webp', import.meta.url);
if (fs.existsSync(destination) && !process.argv.includes('--replace')) {
  throw Error('Preview already exists. Use --replace to regenerate it.');
}
const {url, server} = await serve();
let browser;
try {
  const executablePath = process.env.BROWSER_PATH;
  browser = await chromium.launch(executablePath ? {executablePath} : {channel:'chrome'});
  const page = await browser.newPage({viewport: {width: 1360, height: 836}, reducedMotion: 'reduce', deviceScaleFactor: 2});
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, options) {
      return get.call(this, type, type === 'webgl2' ? {...options, preserveDrawingBuffer: true} : options);
    };
  });
  await page.goto(url + '#look/' + key);
  await page.waitForSelector('#lamb-progress', {state: 'detached', timeout: 90000});
  const chosen = await page.locator('.suggested-look[aria-pressed="true"]').getAttribute('data-combination');
  if (chosen !== outfitKey(look.ids)) throw Error('Build the current wardrobe before regenerating its preview.');
  const rendered = await page.locator('#stage canvas:not(#scene-backdrop)').first().evaluate(canvas =>
    canvas.toDataURL('image/png').split(',')[1]);
  const result = await sharp(Buffer.from(rendered, 'base64')).trim({threshold: 6})
    .resize(320, 320, {fit: 'contain', background: '#0000'})
    .webp({quality: 94, alphaQuality: 97}).toBuffer();
  if (result.length < 1000) throw Error('The canvas appears blank.');
  fs.writeFileSync(destination, result);
  console.log('Preview saved. Run npm run build to include it.');
} finally {
  await browser?.close();
  server.close();
}

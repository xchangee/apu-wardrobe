import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {christmas} from '../../src/wardrobe/catalog.mjs';
import {cityPrint, inlinePrint} from '../../src/wardrobe/city-pack.mjs';
import {simplify} from '../shared/model.mjs';
import {gameFiles} from '../shared/package.mjs';
import {symbols} from '../shared/icons.mjs';

export async function buildPost(context) {
  const {library, read, text, glb, offline} = context;
  const template = name => text('games/cloud-post/src/' + name);
  const files = gameFiles('cloud-post', context);
  const model = await simplify(glb, {curls: 5, fibres: 8, quality: 92, level: 5});
  files.binary('apu.glb.gz', model);
  files.binary('studio.hdr', read('assets/studio.hdr'), 'shared/light');

  // The same content-addressed city files serve the wardrobe and the post
  // office. Only embed all prints when a standalone HTML file is requested.
  const rows = library.city.rows.map(row => row.file ?
    {...row, file: {...row.file, url: '../../' + row.file.url}} : row);
  const cityIndex = gzipSync(JSON.stringify(rows)).toString('base64');
  const patterns = '<script id="city-patterns" type="application/octet-stream">' + cityIndex + '</script>';
  const embedded = offline ? rows.map(row => inlinePrint(row.id, cityPrint(row))).join('') : '';
  const art = library.swatches + library.contact + library.cityCloths + patterns + embedded;
  files.binary('fabrics', gzipSync(art, {level: 4}));

  let icon, count = 0;
  for (const tag of library.photos) {
    const id = tag.match(/data-photo="([^"]+)"/)[1];
    if (christmas.includes(id)) continue;
    const pixels = Buffer.from(tag.match(/base64,([^"]+)"/)[1], 'base64');
    const url = files.image('thumb/' + id + '.webp', pixels);
    if (id === 'beret') icon = url;
    count++;
  }
  assert.equal(count, 105);
  assert.equal(rows.length, 568);
  for (const [id, source] of library.city.photos) {
    files.image('thumb/' + id + '.webp', offline ? source : '../../' + source);
  }
  const face = files.image('face.webp', read('src/expression-art/default.webp'));
  const icons = await symbols('cloud-post');
  const html = template('index.html').replace('<!-- icons -->', () => icons)
    .replace('%%icon%%', icon).replace('%%face%%', face);
  await files.finish(html, template('post.css'), 'start.js', 'cloud-post.html');
}

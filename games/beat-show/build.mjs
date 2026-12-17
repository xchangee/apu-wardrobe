import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import sharp from 'sharp';
import {items} from '../../src/wardrobe/catalog.mjs';
import {cityPrint, inlinePrint} from '../../src/wardrobe/city-pack.mjs';
import {looks, songs} from './src/collection.mjs';
import {simplify} from '../shared/model.mjs';
import {gameFiles} from '../shared/package.mjs';
import {symbols} from '../shared/icons.mjs';

export async function buildConcert(context) {
  const {library, read, text, glb} = context;
  const dir = 'games/beat-show/';
  const files = gameFiles('beat-show', context);
  const source = name => read(dir + 'assets/' + name);
  const template = name => text(dir + 'src/' + name);
  const ids = new Set(looks.flatMap(look => Object.values(look.parts)));
  const cities = library.city.rows.filter(row => ids.has(row.id)).map(({file, ...row}) => row);
  const pieces = Object.fromEntries([...ids].map(id => {
    const city = cities.find(row => row.id === id);
    return [id, city ? city.city + ' · ' + city.title : items.get(id).name];
  }));

  // Take the exact cuts, contact maps and prints used on stage. A performance
  // must never start fetching a new print at the downbeat of a costume change.
  const contacts = [...library.contact.matchAll(/<script [^>]*data-contact="([^"]+)"[^>]*>[^<]*<\/script>/g)]
    .filter(match => ids.has(match[1]));
  assert.equal(contacts.length + cities.length, ids.size);
  const seams = contacts.map(match => match[0]).join('') +
    cities.map(row => inlinePrint(row.id, cityPrint(row))).join('');
  const patterns = gzipSync(JSON.stringify(cities)).toString('base64');
  const plans = JSON.parse(template('textiles.json'));
  assert.equal(plans.length, looks.length, 'A textile plan is needed for each look');
  const used = new Set(plans.flat());
  const fabrics = {};
  for (const [tag] of (library.swatches + library.cityCloths).matchAll(/<img [^>]+>/g)) {
    const key = tag.match(/data-fabric="([^"]+)"/)?.[1];
    if (!used.has(key)) continue;
    const pass = tag.match(/data-pass="([^"]+)"/)[1];
    const [, kind, b64] = tag.match(/src="data:image\/(webp|jpeg);base64,([^"]+)"/);
    const bytes = Buffer.from(b64, 'base64');
    const name = 'cloth/' + key + '-' + pass + '.' + (kind === 'jpeg' ? 'jpg' : kind);
    files.image(name, bytes);
    (fabrics[key] ??= []).push({src: name, pass, bytes: bytes.length});
  }
  assert.deepEqual(new Set(Object.keys(fabrics)), used);
  const model = await simplify(glb, {curls: 6, fibres: 9, quality: 94, level: 6});
  const sizes = {
    'lamb.glb.gz': files.binary('lamb.glb.gz', model),
    'seams.gz': files.binary('seams.gz', gzipSync(seams, {level: 5})),
    'light.hdr': files.binary('light.hdr', read('assets/studio.hdr'), 'shared/light'),
    textiles: {plans, fabrics}
  };
  const roster = songs.map(song => {
    const chart = JSON.parse(source('music/' + song.id + '.json'));
    assert.equal(chart.id, song.id);
    assert.equal(chart.bpm, song.bpm);
    assert.equal(chart.changes.length, song.changes.length);
    const mp3 = 'music/' + song.id + '.mp3';
    files.binary(mp3, source(mp3));
    return chart;
  });
  for (const {id} of [...looks, ...songs]) {
    const name = 'cast/' + id + '.webp';
    files.image(name, source(name));
  }
  const cover = source('title.png');
  const mark = files.image('mark.webp', await sharp(cover).resize(478)
    .webp({quality: 87, alphaQuality: 93}).toBuffer());
  const title = files.image('title.webp', await sharp(cover).resize(1170)
    .webp({quality: 93, alphaQuality: 98}).toBuffer());
  const glyph = await symbols('beat-show');
  const program = JSON.stringify({songs: roster, items: pieces, sizes}).replaceAll('<', '\\u003c');
  const html = template('index.html').replaceAll('%%mark%%', mark).replaceAll('%%title%%', title)
    .replace('<!-- symbols -->', () => glyph).replace('%%wardrobe%%', patterns)
    .replace('%%program%%', () => program);
  await files.finish(html, template('beat.css'), 'main.js', 'beat-show.html');
}

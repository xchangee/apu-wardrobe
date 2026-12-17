import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {packGeometry, unpackGeometry} from '../src/model-codec.mjs';
import {readCities, cityDir} from '../src/wardrobe/city-pack.mjs';
import {variants, shadowKey} from '../src/wardrobe/city-shadow.mjs';
import {slots, items, featured} from '../src/wardrobe/catalog.mjs';
import {suggestions} from '../src/wardrobe/looks.js';
import {cutCity} from '../src/wardrobe/city-model.js';
import {flatten} from '../src/wardrobe/contact.mjs';

const rows = readCities();
const read = name => fs.readFileSync(new URL(name, cityDir));

test('all 677 pieces have distinct IDs and all suggested looks fit the slots', () => {
  const index = new Map(items);
  assert.equal(items.size, slots.flatMap(s => s.items).length);
  assert.equal(items.size, 109);
  assert.equal(rows.length, 568);
  for (const row of rows) {
    assert(!index.has(row.id));
    index.set(row.id, {slot: ['scarf', 'badge'].includes(row.type) ? 'accessory' : 'body'});
  }
  assert.equal(index.size, 677);
  assert(featured.every(id => items.has(id)));
  for (const {key, ids} of suggestions) {
    assert.equal(new Set(ids.map(id => index.get(id).slot)).size, ids.length, key);
    assert(fs.existsSync('src/wardrobe/look-art/' + key + '.webp'));
  }
});

test('every city has a thumbnail, print, relief map and all required shadows', () => {
  const shadows = new Set();
  for (const row of rows) {
    assert.equal(read('thumbs/' + row.id + '.webp').toString('ascii', 8, 12), 'WEBP', row.id);
    assert.equal(read('prints/' + row.id + '.jpg').readUInt16BE(), 0xffd8, row.id);
    assert.equal(Buffer.from(row.relief, 'base64').length, 120 * 48, row.id);
    for (const layered of variants(row)) {
      const name = shadowKey(row.id, layered) + '.gz';
      assert(gunzipSync(read('shadows/' + name)).length > 0, name);
      shadows.add(name);
    }
  }
  assert.deepEqual(new Set(fs.readdirSync(new URL('shadows/', cityDir)).filter(n => n.endsWith('.gz'))), shadows);
});

test('key city patterns and layered cuts match the baked vertex order in length', () => {
  for (const n of [1, 22, 308, 330, 570]) {
    const row = rows.find(r => r.n === n);
    for (const layered of variants(row)) {
      const key = shadowKey(row.id, layered);
      const geometry = flatten(cutCity(row, null, layered));
      assert.equal(geometry.vertices, gunzipSync(read('shadows/' + key + '.gz')).length, key);
    }
  }
});

test('the complete GLB and all eight actions round-trip through the transport codec', () => {
  const file = fs.readFileSync('assets/lamb.glb');
  const gltf = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
  assert.deepEqual(gltf.animations.map(a => a.name), ['Soft Breathing', 'Wave', 'Bow', 'March', 'Dance', 'Jump', 'Spin', 'Cry']);
  assert.equal(gltf.skins.length, 1);
  assert.equal(gltf.skins[0].joints.length, 159);
  assert([...gltf.buffers, ...gltf.images].every(item => !item.uri));
  const {packed, plan} = packGeometry(file);
  assert(file.equals(unpackGeometry(packed, JSON.parse(JSON.stringify(plan)))));
});

test('all packages use the public npm registry and have pinned integrity', () => {
  const lock = JSON.parse(fs.readFileSync('package-lock.json'));
  for (const [name, pkg] of Object.entries(lock.packages)) {
    if (!name) continue;
    assert.equal(new URL(pkg.resolved).origin, 'https://registry.npmjs.org', name);
    assert.match(pkg.integrity, /^sha512-/);
  }
});

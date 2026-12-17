import assert from 'node:assert/strict';
import {test} from 'node:test';
import {coordinate, openLibrary, outfitKey} from '../src/wardrobe/looks.js';
import {items, slots} from '../src/wardrobe/catalog.mjs';
import {fitFor, pieceKey} from '../src/wardrobe/patterns.js';
import {screenGravity, calibrated, limited} from '../src/tilt-input.mjs';
import {createDownloadName} from '../src/download-name.mjs';

test('locked clothing stays on when randomizing the rest of the outfit', () => {
  const initial = new Map([['head', 'beret'], ['body', 'denim']]);
  const locked = new Map([['body', 'denim']]);
  for (let n = 0; n < 50; n++) {
    const next = coordinate(initial, locked, null, slots, new Map());
    assert.equal(next.get('body'), 'denim');
    for (const [slot, id] of next) assert.equal(items.get(id).slot, slot);
  }
  assert.equal(initial.get('head'), 'beret');
});

test('a filtered city is the anchor of the outfit', () => {
  const city = new Map([['city022', {type: 'bib', dye: '#345144', title: '熊猫背带'}]]);
  const outfit = coordinate(new Map(), new Map(), [...city.keys()], slots, city);
  assert.equal(outfit.get('body'), 'city022');
  assert(!outfit.has('accessory'));
});

test('a skirt, bib, and empty shoulders select the correct bag variant', () => {
  const cut = body => pieceKey('satchel', fitFor('accessory', 'satchel', body));
  assert.equal(cut('gingham'), 'satchel-skirt');
  assert.equal(cut('denim'), 'satchel-bib');
  assert.equal(cut(null), 'satchel');
});

test('bad or blocked storage cannot break the wardrobe', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  const saved = {
    favorites: ['beret', 'beret', 'unknown'],
    recent: ['straw', 'unknown'],
    outfits: [{name: 'same slot', ids: ['beret', 'straw']}, {name: 'good', ids: ['denim', 'beret']}]
  };
  const storage = {getItem: () => JSON.stringify(saved), setItem() { throw Error('quota'); }};
  Object.defineProperty(globalThis, 'localStorage', {value: storage, configurable: true});
  const lib = openLibrary(items);
  assert.deepEqual(lib.favorites, ['beret']);
  assert.deepEqual(lib.recent, ['straw']);
  assert.equal(lib.outfits.length, 1);
  assert.equal(lib.find(['beret', 'denim']).name, 'good');
  lib.save('updated', ['beret', 'denim']);
  assert.equal(lib.outfits.length, 1);
  assert.equal(lib.persistent, false);
  assert.equal(outfitKey(lib.outfits[0].ids), 'beret|denim');
  storage.getItem = () => 'malformed';
  assert.equal(openLibrary(items).outfits.length, 0);
});

test('device tilt is neutral after calibration and bounded after rotation', () => {
  const g = screenGravity({beta: 90, gamma: 0}, 0);
  const zero = calibrated(g);
  assert.deepEqual(limited(...zero(g)), [0, 0]);
  assert(Math.abs(Math.hypot(...limited(2, 3)) - 1) < 1e-6);
  assert.equal(screenGravity({beta: null, gamma: 15}, 0), undefined);
  assert.equal(calibrated([1, 0, 0]), undefined);
});

test('repeated saves in the same second have unique filenames', () => {
  const name = createDownloadName();
  const names = new Set(Array.from({length: 20}, () => name('png')));
  assert.equal(names.size, 20);
  assert.match(name('glb'), /角色-.*\.glb$/);
  assert.match(name('mp4', '挥手'), /挥手-.*\.mp4$/);
});

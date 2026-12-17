import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {fibres} from './city-fabric.mjs';
import {shadowKey, variants} from './city-shadow.mjs';

export const cityDir = new URL('../../assets/cities/', import.meta.url);
const read = name => fs.readFileSync(new URL(name, cityDir));
const tileSize = 120 * 48;

// The numbered relief map is separate so a change of dye or cut produces
// a small, readable diff. Reordering the catalogue never renumbers a map.
export function readCities() {
  const rows = JSON.parse(read('catalog.json'));
  const relief = read('relief.bin');
  const ids = new Set();
  for (const row of rows) {
    const {id, n} = row;
    if (!Number.isInteger(n) || n < 1 || n > 999 ||
        id !== 'city' + String(n).padStart(3, '0') || ids.has(id) ||
        !row.city || !row.title || !Object.hasOwn(fibres, row.finish.fabric)) {
      throw Error('Invalid or duplicate pattern: ' + id);
    }
    ids.add(id);
    if (n * tileSize > relief.length) throw Error('Missing relief: ' + id);
    row.relief = relief.subarray((n - 1) * tileSize, n * tileSize).toString('base64');
  }
  return rows;
}

// Web builds load a print and its shadow variants together on first use.
// Offline builds put exactly the same data in the document instead.
export function cityPrint(row) {
  const {id} = row;
  const data = {image: read('prints/' + id + '.jpg').toString('base64'), shadows: {}};
  for (const layered of variants(row)) {
    const key = shadowKey(id, layered);
    data.shadows[key] = read('shadows/' + key + '.gz').toString('base64');
  }
  return data;
}

export function inlinePrint(id, data) {
  const print = '<script type="application/octet-stream" data-print="' + id + '">' + data.image + '</script>';
  return print + Object.entries(data.shadows).map(([key, value]) =>
    '<script type="application/octet-stream" data-contact="' + key + '">' + value + '</script>').join('');
}

export function cityAssets(emit) {
  const photos = new Map();
  const rows = readCities();
  const blocks = [];
  for (const row of rows) {
    const {id} = row;
    const preview = read('thumbs/' + id + '.webp');
    const src = emit ? emit('thumbs/' + id, 'webp', preview).url :
      'data:image/webp;base64,' + preview.toString('base64');
    blocks.push('<img data-photo="' + id + '" draggable="false" loading="lazy" alt="" src="' + src + '">');
    photos.set(id, src);
    const data = cityPrint(row);
    if (emit) {
      row.file = emit('cities/' + id, 'json', Buffer.from(JSON.stringify(data)));
    } else {
      blocks.push(inlinePrint(id, data));
    }
  }
  const packed = gzipSync(JSON.stringify(rows)).toString('base64');
  blocks.unshift('<script id="city-patterns" type="application/octet-stream">' + packed + '</script>');
  return {html: blocks.join(''), rows, photos};
}

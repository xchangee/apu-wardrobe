// The shipping game uses one precomputed shadow byte per vertex. Only
// rebake a cut when its geometry changes, including the layered variant.
import {gzipSync} from 'node:zlib';
import {flatten, bake} from './contact.mjs';

export function variants(row) {
  const layered = row.type === 'scarf' ||
    row.features.some(f => ['scarf', 'hood', 'collar'].includes(f)) ||
    row.finish.detail.some(d => d.startsWith('wrap,'));
  return layered ? [false, true] : [false];
}

export const shadowKey = (id, layered) => id + (layered ? '-layered' : '');

export function shadowBytes(group) {
  const bytes = bake(flatten(group), 88);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Math.min(144, Math.round(bytes[i] * .75 / 6) * 6);
  }
  return gzipSync(bytes, {level: 7});
}

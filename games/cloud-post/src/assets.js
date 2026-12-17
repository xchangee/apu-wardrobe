import {fileSize, loadBytes} from '../../shared/files.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';

const loading = new Map();

// Acquire all boot assets before importing the wardrobe. Its catalogue is
// read from the template during module evaluation.
export async function prepare(report) {
  const keys = ['apu.glb.gz', 'studio.hdr', 'fabrics'];
  const total = keys.reduce((sum, key) => sum + fileSize(key), 0);
  let done = 0;
  await Promise.all(keys.map(async key => {
    let received = 0;
    const data = await loadBytes(key, n => {
      done += n - received;
      received = n;
      report(done / total);
    });
    loading.set(key, data);
  }));
  const input = new Uint8Array(take('fabrics'));
  const art = document.getElementById('closet-art');
  art.innerHTML = new TextDecoder().decode(gunzipSync(input));
}

export function take(key) {
  const buffer = loading.get(key);
  if (!buffer) throw Error('Missing startup file ' + key);
  loading.delete(key);
  return buffer;
}

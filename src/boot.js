import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {download} from './transfer.js';

// Start with an interactive loading dialog. Nothing from the catalogue runs
// before its data is present. Detail pages skip the entire character model.
async function boot() {
  const manifest = JSON.parse(document.getElementById('resources').textContent);
  const detail = new URLSearchParams(location.search).get('cloth') === '1';
  const modal = document.getElementById('lamb-progress');
  const groups = detail ? ['wardrobe'] : ['wardrobe', 'model'];
  const total = groups.flatMap(key => manifest[key]).reduce((n, file) => n + file.size, 0);
  const queue = [];
  const buffers = {};
  let bytesRead = 0;
  let percent = 0;
  for (const key of groups) {
    const files = manifest[key];
    buffers[key] = new Uint8Array(files.reduce((n, f) => n + f.size, 0));
    let offset = 0;
    for (const file of files) {
      const start = offset;
      offset += file.size;
      queue.push(async () => {
        let seen = 0;
        const part = await download(file, n => {
          if (n <= seen) return;
          bytesRead += n - seen;
          seen = n;
          const next = Math.floor(92 * bytesRead / total);
          if (next > percent) modal.report(percent = next);
        });
        buffers[key].set(part, start);
      });
    }
  }
  async function consume() {
    while (queue.length) await queue.shift()();
  }
  await Promise.all(Array.from({length: 4}, consume));
  const markup = new TextDecoder().decode(gunzipSync(buffers.wardrobe));
  document.body.insertAdjacentHTML('beforeend', markup);
  document.getElementById('asset').compressed = buffers.model;
  modal.report(95);
  const script = document.createElement('script');
  script.src = manifest.app.url;
  script.integrity = 'sha256-' + manifest.app.sha256;
  script.crossOrigin = 'anonymous';
  document.body.append(script);
}

boot().catch(error => {
  console.error(error);
  document.body.dataset.transferFailed = 'true';
});

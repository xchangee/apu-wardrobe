import {download} from '../../src/transfer.js';

// Look up names in a build-time manifest. Only the selected game's files are
// present. Offline scripts hold the same binary chunks, with no HTTP fallback.
let manifest;
function files() {
  if (!manifest) {
    const node = document.getElementById('game-files');
    manifest = JSON.parse(node.textContent);
    node.remove();
  }
  return manifest;
}

export function imageURL(name) {
  const url = files().images[name];
  if (!url) throw Error('Missing image ' + name);
  return url;
}

export function fileSize(name) {
  return files().groups[name].size;
}

// Let up to four requests share the link, even when the model and textiles
// start together. Keep progress monotonic across retries of a single chunk.
const pending = [];
let downloading = 0;
function pump() {
  while (downloading < 4 && pending.length) {
    downloading++;
    pending.shift()().finally(() => { downloading--; pump(); });
  }
}
function read(part, progress) {
  if (part.inline) {
    const base64 = document.getElementById(part.inline).textContent;
    const buffer = Uint8Array.fromBase64 ? Uint8Array.fromBase64(base64) :
      Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    if (buffer.length !== part.size) throw Error('Incomplete embedded file');
    progress(part.size);
    return Promise.resolve(buffer);
  }
  return new Promise((resolve, reject) => {
    pending.push(() => download(part, progress).then(resolve, reject));
    pump();
  });
}

export async function loadBytes(name, onProgress = () => {}) {
  const group = files().groups[name];
  if (!group) throw Error('Unknown file ' + name);
  const bytes = new Uint8Array(group.size);
  let total = 0;
  await Promise.all(group.parts.map(async part => {
    let received = 0;
    const result = await read(part, n => {
      if (n <= received) return;
      total += n - received;
      received = n;
      onProgress(total);
    });
    bytes.set(result, part.offset);
  }));
  if (total !== group.size) throw Error('Incomplete file ' + name);
  return bytes.buffer;
}

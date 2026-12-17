// Both distributions share one renderer, one wardrobe and one set of inputs.
import fs from 'node:fs';
import path from 'node:path';
import {createHash, randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';
import {rolldown} from 'rolldown';
import sharp from 'sharp';
import {packGeometry} from '../src/model-codec.mjs';
import {withIntro} from '../src/intro.mjs';
import {withExpressions} from '../src/expressions-pack.mjs';
import {packStudio} from '../src/studio-pack.mjs';
import {packWardrobe} from '../src/wardrobe/pack.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const offline = process.argv.includes('--offline');
const target = path.join(root, offline ? 'offline' : 'dist');
const staging = path.join(root, '.cache', 'build-' + randomUUID());
const read = name => fs.readFileSync(path.join(root, name));
const text = name => read(name).toString('utf8');
const hash = bytes => createHash('sha256').update(bytes).digest();
const asData = (name, type) => 'data:' + type + ';base64,' + read(name).toString('base64');

function write(name, data) {
  const file = path.join(staging, name);
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, data);
}

function emit(name, ext, data) {
  const digest = hash(data);
  const url = name + '-' + digest.toString('hex').slice(0, 16) + '.' + ext;
  write(url, data);
  return {url, size: data.length, sha256: digest.toString('base64')};
}

function parts(label, bytes) {
  const max = 6 * 1024 * 1024;
  const result = [];
  for (let start = 0; start < bytes.length; start += max) {
    result.push(emit(label + '/' + result.length, 'bin', bytes.subarray(start, start + max)));
  }
  return result;
}

function loadModel() {
  const glb = read('assets/lamb.glb');
  if (glb.toString('ascii', 0, 4) !== 'glTF' || glb.readUInt32LE(4) !== 2 ||
      glb.readUInt32LE(8) !== glb.length || glb.toString('ascii', 16, 20) !== 'JSON') {
    throw Error('Expected a complete GLB 2.0 file');
  }
  const json = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
  if ([...json.buffers, ...json.images].some(o => o.uri && !o.uri.startsWith('data:'))) {
    throw Error('Embed all textures and buffers in assets/lamb.glb');
  }
  for (const name of ['Apu_Ground', 'Apu_Chest', 'Apu_Head', 'Apu_Hand_L']) {
    if (!json.nodes.some(node => node.name === name)) throw Error('Missing joint: ' + name);
  }
  return glb;
}

async function bundle(file) {
  const build = await rolldown({
    input: path.join(root, 'src', file),
    onLog(level, log, forward) {
      if (log.code === 'UNRESOLVED_IMPORT') throw Error(log.message);
      forward(level, log);
    }
  });
  try {
    const {output} = await build.generate({format: 'iife', minify: true, codeSplitting: false});
    if (output.length !== 1 || !output[0].code) throw Error('Unexpected bundle for ' + file);
    return output[0].code.replace(/<\/script/gi, '<\\/script');
  } finally {
    await build.close();
  }
}

function credits() {
  const licenses = ['LICENSE', ...fs.readdirSync(path.join(root, 'licenses')).sort().map(f => 'licenses/' + f)];
  return [
    'Apu Wardrobe — https://github.com/xchangee/apu-wardrobe',
    'MIT covers the project code and documentation. See ASSETS.md for artwork.',
    'Mediabunny source: https://registry.npmjs.org/mediabunny/-/mediabunny-1.66.7.tgz',
    ...licenses.map(file => file + '\n' + text(file))
  ].join('\n\n');
}

async function build() {
  console.log('Preparing fabrics, thumbnails and contact shadows…');
  const wardrobe = await packWardrobe(offline ? null : emit);
  const poses = ['idle', 'wave', 'bow', 'march', 'dance', 'jump', 'spin', 'prone'].map(id =>
    '<img alt="" draggable="false" data-pose="' + id + '" src="' + asData('src/motion-art/' + id + '.webp', 'image/webp') + '">');
  const assets = [
    await packStudio(sharp),
    withExpressions(wardrobe.assets),
    '<template id="motion-art">' + poses.join('') + '</template>',
    '<script id="studio" type="application/octet-stream">' + read('assets/studio.hdr').toString('base64') + '</script>'
  ].join('\n');
  const styles = ['export', 'motions', 'identity', 'photo-studio', 'wardrobe/looks', 'tilt', 'expressions']
    .map(name => text('src/' + name + '.css')).join('\n');
  let page = withIntro(text('src/stage.html'), !offline)
    .replace('/* wardrobe styles */', () => wardrobe.css)
    .replace('/* stage styles */', () => styles)
    .replace('{{photo:front}}', asData('assets/cover.webp', 'image/webp'))
    .replace('{{icon}}', asData('assets/favicon.png', 'image/png'))
    .replaceAll('{{origin}}', offline ? '' : "'self'")
    .replace('<!-- studio assets -->', '').replace('<!-- wardrobe assets -->', '');
  console.log('Bundling the renderer and the character…');
  const glb = loadModel();
  // Keep the original editable GLB in the repository. Only a byte-exact
  // reversible transform is used in the web and single-file builds.
  const {packed, plan} = packGeometry(glb);
  const model = gzipSync(packed, {level: 6});
  const app = await bundle('stage.js');
  const intro = page.match(/<script id="lamb-start">([^]*?)<\/script>/)[1];
  const policy = code => "'sha256-" + hash(code).toString('base64') + "'";
  const tag = '<script id="model-layout" type="application/json">' + JSON.stringify(plan) +
    '</script><script id="asset" data-size="' + packed.length + '" type="application/octet-stream">';
  const notices = '<!--\n' + credits().replaceAll('--', '–') + '\n-->';
  let payload;
  if (offline) {
    page = page.replace('{{scripts}}', policy(intro) + ' ' + policy(app));
    payload = [assets, tag + model.toString('base64') + '</script>', notices, '<script>' + app + '</script>'];
  } else {
    const boot = emit('boot', 'js', Buffer.from(await bundle('boot.js')));
    const manifest = {
      app: emit('game', 'js', Buffer.from(app)),
      wardrobe: parts('wardrobe', gzipSync(assets, {level: 3})),
      model: parts('model', model)
    };
    const preload = '<link rel="preload" as="script" href="' + manifest.app.url + '" crossorigin="anonymous" integrity="sha256-' + manifest.app.sha256 + '">';
    write('share.jpg', read('assets/share.jpg'));
    const meta = [preload, '<meta property="og:title" content="卷毛小羊阿噗 · 3D 衣橱">',
      '<meta property="og:type" content="website">',
      '<meta property="og:description" content="挑一套城市穿搭，去摄影棚拍张纪念照。">',
      '<meta property="og:image:alt" content="戴红色贝雷帽和格裙的卷毛小羊阿噗向你招手">'];
    if (process.env.SITE_URL) {
      const base = new URL(process.env.SITE_URL);
      if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash ||
          !base.pathname.endsWith('/')) throw Error('SITE_URL must be an HTTPS directory URL ending in /');
      const safe = url => url.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
      meta.push('<meta property="og:url" content="' + safe(base.href) + '">',
        '<meta property="og:image" content="' + safe(new URL('share.jpg', base).href) + '">');
    }
    page = page.replace('{{scripts}}', policy(intro) + " 'self'").replace('<!-- share -->', () => meta.join('\n'));
    payload = [tag + '</script>', notices,
      '<script id="resources" type="application/json">' + JSON.stringify(manifest) + '</script>',
      '<script src="' + boot.url + '" integrity="sha256-' + boot.sha256 + '" crossorigin="anonymous"></script>'];
    write('.nojekyll', '');
    const bytes = [...manifest.wardrobe, ...manifest.model].reduce((sum, f) => sum + f.size, 0);
    console.log('First visit: %s MiB of binary assets. City garments load on selection.', (bytes / 2 ** 20).toFixed(1));
  }
  const html = page.replace('<!-- payload -->', () => payload.join('\n'));
  const name = offline ? 'apu-wardrobe.html' : 'index.html';
  write(name, html);
  // Publish only a complete build. Refuse to overwrite a non-build directory.
  if (offline) {
    fs.mkdirSync(target, {recursive: true});
    fs.renameSync(path.join(staging, name), path.join(target, name));
  } else {
    if (fs.existsSync(target)) {
      const entries = fs.readdirSync(target);
      if (entries.length && !entries.includes(name)) throw Error('Unexpected contents in ' + target);
      fs.rmSync(target, {recursive: true});
    }
    fs.renameSync(staging, target);
  }
  console.log('Built %s (%s MiB)', path.relative(root, path.join(target, name)), (Buffer.byteLength(html) / 2 ** 20).toFixed(2));
}

try {
  await build();
} finally {
  fs.rmSync(staging, {recursive: true, force: true});
}

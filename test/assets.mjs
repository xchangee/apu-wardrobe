// Verify the actual emitted bytes, including every alternate costume, light
// stage, city preview and music file. Reject a path that escapes the build.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import validator from 'gltf-validator';

const root = fs.realpathSync('dist') + path.sep;
for (const game of ['beat-show', 'cloud-post']) {
  const dir = path.join(root, 'games', game);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const files = JSON.parse(html.match(/id="game-files">([^<]+)<\/script>/)[1]);
  function read(ref) {
    const name = fs.realpathSync(path.resolve(dir, ref.url));
    assert(name.startsWith(root), ref.url);
    const data = fs.readFileSync(name);
    assert(data.length > 0);
    const hash = createHash('sha256').update(data).digest();
    assert(name.includes('-' + hash.toString('hex').slice(0, 16) + '.'), ref.url);
    if (ref.sha256) assert.equal(hash.toString('base64'), ref.sha256);
    if (ref.size) assert.equal(data.length, ref.size);
    return data;
  }
  const [, url, sha256] = html.match(/<script src="([^"]+)" integrity="sha256-([^"]+)"/);
  read({url, sha256});
  const images = Object.values(files.images);
  assert.equal(images.length, game === 'beat-show' ? 107 : 674);
  for (const url of images) read({url});
  assert.equal(Object.keys(files.groups).length, game === 'beat-show' ? 10 : 3);
  let models = 0;
  for (const [name, group] of Object.entries(files.groups)) {
    let at = 0;
    const payload = Buffer.concat(group.parts.map(part => {
      assert.equal(part.offset, at);
      at += part.size;
      return read(part);
    }));
    assert.equal(payload.length, group.size);
    if (name.endsWith('.mp3')) {
      assert(payload.equals(fs.readFileSync('games/beat-show/assets/' + name)), name);
    } else if (name.endsWith('.glb.gz')) {
      models++;
      const glb = gunzipSync(payload);
      const doc = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
      assert.equal(doc.animations.length, 8);
      assert.equal(doc.skins[0].joints.length, 159);
      assert(doc.images.every(image => !image.uri));
      const {issues} = await validator.validateBytes(glb, {maxIssues: 2000});
      assert.equal(issues.numErrors, 0, JSON.stringify(issues.messages.filter(m => m.severity === 0).slice(0, 3)));
      console.log(game, images.length, 'images,', glb.length, 'GLB bytes,', issues.numWarnings, 'warnings');
    }
  }
  assert.equal(models, 1);
}

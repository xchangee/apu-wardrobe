// Run a scenario against a fresh loopback preview. Pass a deployed directory
// in GAME_URL to check the public site without creating a local server.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {serve} from './serve.mjs';

const [, , scenario, ...args] = process.argv;
const list = {
  'beat-show': ['lesson', 'live', 'controls', 'set', 'portraits', 'touch', 'layout'],
  'cloud-post': ['flights', 'ui', 'badges', 'postcards', 'rollover', 'transfer']
};
const [game, test, extra] = (scenario || '').split('/');
if (extra || !list[game]?.includes(test)) {
  throw Error('Choose a scenario from ' + JSON.stringify(list));
}
const host = process.env.GAME_URL ? null : await serve(0, '/apu-wardrobe/');
try {
  const site = new URL(process.env.GAME_URL || host.url);
  if (!site.pathname.endsWith('/')) throw Error('Use the directory URL with a trailing slash');
  const env = {
    ...process.env,
    POST_URL: new URL('games/cloud-post/', site).href,
    BEAT_URL: new URL('games/beat-show/', site).href
  };
  const folder = test === 'portraits' ? 'tools' : 'test';
  const child = spawn(process.execPath, ['games/' + game + '/' + folder + '/' + test + '.mjs', ...args],
    {stdio: 'inherit', env});
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? 1;
} finally {
  host?.server.close();
}

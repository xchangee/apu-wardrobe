import {createHash} from 'node:crypto';

const sha = data => createHash('sha256').update(data).digest('base64');
const json = object => JSON.stringify(object).replaceAll('<', '\\u003c');

// A page always lives two levels below the web root. In the offline ZIP each
// game is a standalone HTML file with no siblings required at runtime.
export function gameFiles(game, {offline, emit, write, read, bundle, notices}) {
  const groups = {}, images = {}, inline = [];
  function asset(label, ext, bytes) {
    const file = emit('games/' + label, ext, bytes);
    return {...file, url: '../../' + file.url};
  }

  function binary(name, data, label = game + '/data/' + name) {
    const parts = [];
    const step = 6 * 1024 * 1024;
    for (let start = 0; start < data.length; start += step) {
      const bytes = data.subarray(start, start + step);
      let part;
      if (offline) {
        const id = 'part-' + inline.length;
        inline.push('<script type="application/octet-stream" id="' + id + '">' +
          bytes.toString('base64') + '</script>');
        part = {inline: id, size: bytes.length};
      } else {
        part = asset(label + '-' + parts.length, 'bin', bytes);
      }
      parts.push({...part, offset: start});
    }
    groups[name] = {size: data.length, parts};
    return data.length;
  }

  function image(name, bytes, label = game + '/images/' + name) {
    if (typeof bytes === 'string') return images[name] = bytes;
    const ext = name.split('.').pop();
    if (!['jpg', 'webp', 'png'].includes(ext)) throw Error('Unexpected image ' + name);
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const src = offline ? 'data:image/' + mime + ';base64,' + bytes.toString('base64') :
      asset(label.slice(0, -ext.length - 1), ext, bytes).url;
    images[name] = src;
    return src;
  }

  async function finish(html, css, entry, filename) {
    const app = await bundle('../games/' + game + '/src/' + entry);
    const scripts = offline ? "'sha256-" + sha(app) + "'" : "'self'";
    const policy = "default-src 'none'; img-src data: blob: " + (offline ? '' : "'self'") +
      "; style-src 'unsafe-inline'; script-src " + scripts + "; connect-src data: blob: " +
      (offline ? '' : "'self'") + "; media-src blob: data:; base-uri 'none'; object-src 'none'; form-action 'none'";
    const policyTag = '<meta http-equiv="Content-Security-Policy" content="' + policy + '">';
    const tags = ['<script type="application/json" id="game-files">' + json({groups, images}) + '</script>'];
    tags.push(...inline, notices);
    if (offline) {
      tags.push('<script>' + app + '</script>');
    } else {
      const file = asset(game + '/game', 'js', Buffer.from(app));
      tags.push('<script src="' + file.url + '" integrity="sha256-' + file.sha256 + '" crossorigin="anonymous"></script>');
    }
    if (!offline && process.env.SITE_URL) {
      const page = new URL('games/' + game + '/', process.env.SITE_URL);
      const escaped = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
      const title = html.match(/<title>([^<]+)<\/title>/)[1];
      const description = html.match(/name="description" content="([^"]+)"/)[1];
      write('games/' + game + '/share.jpg', read('docs/images/' + game + '.jpg'));
      const meta = {type: 'website', title, description, url: page.href, image: new URL('share.jpg', page).href};
      const tags = Object.entries(meta).map(([name, value]) =>
        '<meta property="og:' + name + '" content="' + escaped(value) + '">');
      html = html.replace('</head>', () => tags.join('\n') + '\n</head>');
    }
    const built = html.replace('<head>', () => '<head>\n' + policyTag)
      .replace('<!-- styles -->', () => '<style>\n' + css + '</style>')
      .replace('<!-- payload -->', () => tags.join('\n'));
    if (built.includes('%%')) throw Error('Unresolved template token in ' + game);
    write(offline ? filename : 'games/' + game + '/index.html', built);
    console.log('Built', game, '·', Object.keys(images).length, 'images,',
      Object.keys(groups).length, 'binary files');
  }
  return {binary, image, finish};
}

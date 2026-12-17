// A loopback-only static preview. No build tools, source files or user data
// are served outside the generated distribution.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.bin': 'application/octet-stream'
};

export async function serve(port = 0, prefix = '/') {
  if (!fs.existsSync(path.join(dist, 'index.html'))) throw Error('Run npm run build first.');
  const server = http.createServer((req, res) => {
    const fail = code => res.writeHead(code).end();
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (!url.pathname.startsWith(prefix)) return fail(404);
      const rel = decodeURIComponent(url.pathname.slice(prefix.length));
      const name = rel + (!rel || rel.endsWith('/') ? 'index.html' : '');
      const file = fs.realpathSync(path.resolve(dist, name));
      const type = types[path.extname(file)];
      if (!type || !file.startsWith(dist) || !fs.statSync(file).isFile()) return fail(404);
      res.writeHead(200, {
        'Content-Type': type,
        'Content-Length': fs.statSync(file).size,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': !/-[a-f0-9]{16}\.[a-z]+$/.test(name) ? 'no-store' : 'public, max-age=31536000, immutable'
      });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(file).on('error', () => res.destroy()).pipe(res);
    } catch {
      fail(404);
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return {url: 'http://127.0.0.1:' + server.address().port + prefix, server};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {url} = await serve(Number(process.env.PORT || 4173)).catch(error => {
    if (error.code !== 'EADDRINUSE' || process.env.PORT) throw error;
    return serve();
  });
  console.log('Playground    ' + url + 'games/');
  console.log('Apu Wardrobe  ' + url);
}

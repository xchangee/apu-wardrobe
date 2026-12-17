// npm run bake -- city022 city308  or  npm run bake -- --all
import fs from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker, isMainThread, workerData} from 'node:worker_threads';
import {cityDir, readCities} from '../src/wardrobe/city-pack.mjs';
import {variants, shadowKey, shadowBytes} from '../src/wardrobe/city-shadow.mjs';
import {cutCity} from '../src/wardrobe/city-model.js';

if (isMainThread) {
  const args = new Set(process.argv.slice(2));
  const rows = readCities();
  const selected = args.has('--all') && args.size === 1 ? rows : rows.filter(row => args.has(row.id));
  if (!selected.length || (!args.has('--all') && selected.length !== args.size)) {
    throw Error('Specify existing patterns, e.g. npm run bake -- city022 city308, or pass --all.');
  }
  const count = Math.min(4, availableParallelism(), selected.length);
  await Promise.all(Array.from({length: count}, (_, i) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), {
      workerData: selected.filter((_, index) => index % count === i)
    });
    worker.once('error', reject);
    worker.once('exit', code => code ? reject(Error('Baking failed: ' + code)) : resolve());
  })));
  console.log('Baked %d patterns.', selected.length);
} else {
  for (const row of workerData) {
    for (const layered of variants(row)) {
      const key = shadowKey(row.id, layered);
      const output = new URL('shadows/' + key + '.gz', cityDir);
      const data = shadowBytes(cutCity(row, null, layered));
      if (!fs.existsSync(output) || !data.equals(fs.readFileSync(output))) {
        const temp = new URL(output.href + '.tmp');
        fs.writeFileSync(temp, data);
        fs.renameSync(temp, output);
        console.log('Updated', key);
      }
    }
  }
}

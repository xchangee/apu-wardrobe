import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {rolldown} from 'rolldown';

const root = fileURLToPath(new URL('../', import.meta.url));

export async function bundle(file) {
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

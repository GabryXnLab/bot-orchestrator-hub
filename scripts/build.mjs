import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('dist', { recursive: true });

// Only top-level functions are callable as Library.fn() or from the editor, so the
// bundle is an IIFE exposed as `__BO` and src/entry.js appends the top-level stubs.
const result = await build({
  entryPoints: ['src/index.ts'],
  bundle: true,
  format: 'iife',
  globalName: '__BO',
  target: 'es2019',
  platform: 'neutral',
  write: false,
  legalComments: 'none',
});

const bundle = result.outputFiles[0].text;
const entry = readFileSync('src/entry.js', 'utf8');
writeFileSync('dist/Code.js', `${bundle}\n${entry}`);
copyFileSync('appsscript.json', 'dist/appsscript.json');
console.log('built dist/Code.js, dist/appsscript.json');

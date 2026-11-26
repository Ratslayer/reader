import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';
await mkdir('dist', { recursive: true });
await build({
  entryPoints: ['reader.js'], outfile: 'dist/app.js', bundle: true, format: 'esm',
  minify: true, legalComments: 'inline', target: 'chrome120',
});
for (const file of ['index.html', 'style.css']) await copyFile(file, 'dist/' + file);

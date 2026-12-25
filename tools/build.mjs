// Bundles the whole game into one offline HTML file: dist/index.html
import * as esbuild from 'esbuild';
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';

// `import pictures from './assets/*.png'` becomes { shore_bg: 'data:...', ... }
const pictures = { name: 'pictures', setup(b) {
  b.onResolve({ filter: /\*\.png$/ }, a => ({ path: a.resolveDir + '/assets', namespace: 'pictures' }));
  b.onLoad({ filter: /.*/, namespace: 'pictures' }, async a => { const f = (await readdir(a.path)).filter(n => n.endsWith('.png')); return { resolveDir: a.path, contents: f.map((n, i) => `import p${i} from './${n}';`).join('') + `export default {${f.map((n, i) => `${n.slice(0, -4)}: p${i}`)}}` }; });
} };

export async function build() {
  const r = await esbuild.build({
    entryPoints: ['src/main.js'], bundle: true, write: false, minify: true, format: 'iife', target: 'es2022',
    loader: { '.png': 'dataurl', '.woff2': 'dataurl' }, outdir: 'dist', plugins: [pictures],
  });
  const js = r.outputFiles.find(f => f.path.endsWith('.js')).text.replaceAll('</script', '<\\/script');
  const css = r.outputFiles.find(f => f.path.endsWith('.css')).text;
  const html = (await readFile('src/index.html', 'utf8')).replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
  await mkdir('dist', { recursive: true });
  await writeFile('dist/index.html', html);
  return html.length;
}

console.log(`dist/index.html  ${(await build() / 1024).toFixed(0)} KB`);
if (process.argv.includes('--serve')) {
  const port = process.env.PORT || 5173;
  createServer(async (_, res) => {
    try { await build(); res.setHeader('content-type', 'text/html'); res.end(await readFile('dist/index.html')); }
    catch (e) { res.statusCode = 500; res.end(String(e)); }
  }).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}  (rebuilds on every reload)`));
}

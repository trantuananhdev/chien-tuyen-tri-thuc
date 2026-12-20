// node hoa-than/nguon/dong-goi.mjs [xem|phim] -> một file HTML tự chạy, không cần mạng
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const D = import.meta.dirname, KHO = join(D, '../../../van-thuc-gioi/node_modules');          // chỉ mượn thư viện three và esbuild đã cài sẵn
const { build } = createRequire(import.meta.url)(join(KHO, 'esbuild'));
const glb = { name: 'glb', setup(b) { b.onResolve({ filter: /\.glb$/ }, a => ({ path: join(a.resolveDir, a.path), namespace: 'glb' })); b.onLoad({ filter: /.*/, namespace: 'glb' }, a => ({ contents: existsSync(a.path) ? readFileSync(a.path).toString('base64') : '', loader: 'text' })); } };
async function goi(vao, ra, khung) {
  const r = await build({ entryPoints: [join(D, vao)], bundle: true, minify: true, format: 'esm', write: false, charset: 'utf8', legalComments: 'none', plugins: [glb], nodePaths: [KHO], alias: { 'three/addons': join(KHO, 'three/examples/jsm') } });
  const html = khung.replace('<!--MA-->', () => `<script type="module">${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`); writeFileSync(ra, html); console.log(ra.split(/[\\/]/).pop(), (html.length / 1048576).toFixed(1), 'MB');
}
const chon = process.argv[2]; mkdirSync(join(D, 'tam'), { recursive: true });
if (chon === 'trum') await goi('trum-xem.js', join(D, 'tam/trum.html'), '<!doctype html><meta charset="utf-8"><body><!--MA-->');
else if (chon === 'dong') await goi('quan-dong.js', join(D, 'tam/dong.html'), '<!doctype html><meta charset="utf-8"><body><!--MA-->');
else if (chon === 'quan') await goi('quan-xem.js', join(D, 'tam/quan.html'), '<!doctype html><meta charset="utf-8"><body><!--MA-->');
else {
if (chon !== 'phim') await goi('xem.js', join(D, 'tam/xem.html'), '<!doctype html><meta charset="utf-8"><body><!--MA-->');
if (chon !== 'xem') await goi('phim.js', join(D, '../hoa-than.html'), readFileSync(join(D, 'khung.html'), 'utf8'));
}

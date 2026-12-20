// Dựng ảnh chân dung: node tao-hinh/ra.mjs  ->  public/hinh-quan/chan-dung.webp  (cần Chrome để chụp)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const D = import.meta.dirname, G = join(D, '..'), TAM = join(D, 'tam'); mkdirSync(TAM, { recursive: true });
// mô hình được nhúng vào trang dưới dạng base64 (fetch file:// bị chặn)
const r = await build({ entryPoints: [join(D, 'chan-dung.js')], bundle: true, minify: false, format: 'esm', write: false, charset: 'utf8', legalComments: 'none', nodePaths: [join(G, 'node_modules')] });
const b64 = n => readFileSync(join(G, '..', 'hoa-than', 'model', n + '.glb')).toString('base64');
let ma = r.outputFiles[0].text; const dsB = {}; for (const t of ['nen', 'hat', 'nhiet', 'trangthai', 'mol', 'tocdo', 'cotap', 'noinang']) for (const l of ['do', 'tan', 'ho', 'binh']) dsB[t + '_' + l] = b64(t + '_' + l);
writeFileSync(join(TAM, 'chan-dung.html'), `<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.__B=${JSON.stringify(dsB)}</script><script type="module">${ma.replaceAll('</script', '<\\/script')}</script>`);
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe', url = 'file:///' + join(TAM, 'chan-dung.html').replaceAll('\\', '/').replaceAll(' ', '%20') + '#s=256';
const out = execFileSync(chrome, ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--allow-file-access-from-files', '--user-data-dir=' + join(TAM, 'chrome'), '--window-size=1100,2100', '--virtual-time-budget=90000', '--dump-dom', url], { maxBuffer: 1 << 28, timeout: 180000 }).toString();
const m = out.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/); if (!m) { writeFileSync(join(TAM, 'dom.txt'), out.slice(0, 4000)); throw new Error('Không có ảnh. Xem tao-hinh/tam/dom.txt'); }
mkdirSync(join(G, 'public', 'hinh-quan'), { recursive: true }); writeFileSync(join(G, 'public', 'hinh-quan', 'chan-dung.webp'), Buffer.from(m[1], 'base64')); console.log('xong', (m[1].length * .75 / 1024).toFixed(0), 'KB');

// Máy chủ chạy thử trên máy: phục vụ thư mục public và /api/* bằng kho tệp (.du-lieu-thu/). Dùng: npm run chay
import { createServer } from 'node:http';
import { readFile, writeFile, readdir, mkdir, unlink } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { xuLy } from './netlify/lib/luu.mjs';
const D = import.meta.dirname, KHO = join(D, '.du-lieu-thu'), CONG = +process.env.PORT || 8888;
await mkdir(KHO, { recursive: true });
process.env.ADMIN_KEY ||= 'admin-thu-nghiem';   // chỉ cho máy thử; khi triển khai thật phải đặt ADMIN_KEY riêng trên Netlify
const tep = k => join(KHO, k.replace(/\//g, '__') + '.json');
const kho = { get: async k => { try { return JSON.parse(await readFile(tep(k), 'utf8')); } catch { return null; } }, set: async (k, v) => { await mkdir(KHO, { recursive: true }); await writeFile(tep(k), JSON.stringify(v)); }, del: k => unlink(tep(k)).catch(() => {}),
  list: async t => (await readdir(KHO).catch(() => [])).filter(f => f.startsWith(t.replace(/\//g, '__'))).map(f => f.slice(0, -5).replace(/__/g, '/')) };
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml' };
createServer(async (rq, rs) => {
  const u = new URL(rq.url, 'http://x');
  try {
    if (u.pathname.startsWith('/api/')) {
      let than = null; if (rq.method === 'POST') { const b = []; for await (const c of rq) b.push(c); try { than = JSON.parse(Buffer.concat(b).toString()); } catch { rs.writeHead(400); return rs.end('{}'); } }
      const r = await xuLy(kho, rq.method, u.pathname, Object.fromEntries(u.searchParams), than, rq.headers); rs.writeHead(r.ma, { 'content-type': 'application/json' }); return rs.end(JSON.stringify(r.d));
    }
    let f = normalize(decodeURIComponent(u.pathname)).replace(/^([/\\])+/, ''); if (!f || f.endsWith('/')) f += 'index.html'; const b = await readFile(join(D, 'public', f));
    rs.writeHead(200, { 'content-type': KIEU[extname(f)] || 'application/octet-stream' }); rs.end(b);
  } catch { rs.writeHead(404); rs.end('Không có'); }
}).listen(CONG, () => console.log('Chạy thử tại http://localhost:' + CONG + '  ·  trang quản trị: /admin.html'));

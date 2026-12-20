// Netlify Function: /api/*  (xếp hạng, hồ sơ, lưu kết quả). Dữ liệu nằm trong Netlify Blobs, không cần cơ sở dữ liệu ngoài.
import { getStore } from '@netlify/blobs';
import { xuLy } from '../lib/luu.mjs';

const dong = () => {
  const s = getStore({ name: 'chien-tuyen-tri-thuc', consistency: 'strong' });
  return { get: k => s.get(k, { type: 'json' }), set: (k, v) => s.setJSON(k, v), list: async t => (await s.list({ prefix: t })).blobs.map(b => b.key), del: k => s.delete(k) };
};
export default async (req) => {
  const u = new URL(req.url); let than = null;
  if (req.method === 'POST') { try { than = await req.json(); } catch { return Response.json({ loi: 'Dữ liệu không đúng' }, { status: 400 }); } }
  try { const r = await xuLy(dong(), req.method, u.pathname, Object.fromEntries(u.searchParams), than, Object.fromEntries(req.headers)); return Response.json(r.d, { status: r.ma, headers: { 'cache-control': 'no-store' } }); }
  catch (e) { console.error(e); return Response.json({ loi: 'Máy chủ đang bận, thử lại sau' }, { status: 500 }); }
};
export const config = { path: '/api/*' };

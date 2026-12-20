// Âm thanh: nhạc nền chia theo màn và giai đoạn trận, hiệu ứng theo tính năng.
// File nằm ở public/am-thanh/<tên>.ogg. File chưa có thì bỏ qua, game vẫn chạy bình thường.
const KHOA = 'cttt-am', DUONG = 'am-thanh/', CHEO = 2.5;   // CHEO: giây chồng nhạc khi lặp và khi đổi bài
let ctx, tong, gNhac, gHieu, bo = {}, dangNap = {}, hien = null, ten = null, treo = null, cd = {};
const cai = (() => { try { return { nhac: .6, hieu: .8, tat: false, ...JSON.parse(localStorage.getItem(KHOA) || '{}') }; } catch { return { nhac: .6, hieu: .8, tat: false }; } })();
const luuCai = () => { try { localStorage.setItem(KHOA, JSON.stringify(cai)); } catch { } };

function mo() {
  if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); tong = ctx.createGain(); gNhac = ctx.createGain(); gHieu = ctx.createGain(); gNhac.connect(tong); gHieu.connect(tong); tong.connect(ctx.destination); datAm(); return ctx;
}
function datAm() { if (!ctx) return; const t = ctx.currentTime; tong.gain.setTargetAtTime(cai.tat ? 0 : 1, t, .05); gNhac.gain.value = cai.nhac; gHieu.gain.value = cai.hieu; }
async function nap(t) {
  if (bo[t]) return bo[t]; if (!ctx) return null;
  return dangNap[t] ||= fetch(DUONG + t + '.ogg').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).then(b => bo[t] = b).catch(() => null);
}
// mở khóa âm thanh ở lần chạm đầu tiên (trình duyệt bắt buộc)
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { mo(); if (ctx?.state === 'suspended') ctx.resume(); if (ten && !hien) nhac(ten, true); }, { capture: true });
document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });

// ---- nhạc nền: lặp liền mạch bằng cách chồng đuôi bài lên đầu bài ----
function phat(b, vao) {
  const g = ctx.createGain(), s = ctx.createBufferSource(), t0 = ctx.currentTime;
  s.buffer = b; s.connect(g); g.connect(gNhac); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + vao); s.start(t0);
  const o = { s, g, b, bat: t0, het: false };
  const lich = () => { if (o.het) return; const con = o.bat + b.duration - ctx.currentTime - CHEO; if (con <= .05) { o.het = true; tiep(o); } else o.tm = setTimeout(lich, Math.min(500, con * 1000)); };
  lich(); return o;
}
function tiep(cu) { // lặp: bài mới cùng file nối vào, bài cũ mờ dần
  if (hien !== cu) return; const m = phat(cu.b, CHEO); hien = m; tat(cu, CHEO);
}
function tat(o, giay) { o.het = true; clearTimeout(o.tm); const t = ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + giay); setTimeout(() => { try { o.s.stop(); } catch { } o.g.disconnect(); }, giay * 1000 + 100); }
export async function nhac(t, ep = false) {
  if (t === ten && !ep && hien) return; const cu = hien; ten = t; clearTimeout(treo);
  if (!t) { if (cu) { hien = null; tat(cu, 1.2); } return; }
  if (!ctx) return;                                   // chưa được phép phát: nhớ tên, chờ lần chạm đầu
  const b = await nap(t); if (ten !== t) return;      // đã đổi ý trong lúc nạp
  if (!b) { if (cu) { hien = null; tat(cu, 1.2); } return; }
  if (cu) { hien = null; tat(cu, 1.2); }
  hien = phat(b, 1.2);
}
// hồi kết ngắn (thắng, thua): chen vào, rồi trả lại bài sau đó
export async function dieu(t, sau, mauSau = null) {
  nhac(null); const b = await nap(t); if (!ctx) { ten = sau; return; }
  if (!b) { nhac(sau); return; }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.connect(g); g.connect(gNhac); s.start(); ten = sau; treo = setTimeout(() => nhac(sau, true), Math.max(0, b.duration - 1) * 1000);
}
// ---- hiệu ứng ----
export async function hieu(t, { gian = 0, cao = 0, to = 1 } = {}) {
  if (!ctx) return; const n = performance.now(); if (gian && n - (cd[t] || 0) < gian) return; cd[t] = n;
  const b = await nap(t); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; if (cao) s.playbackRate.value = 1 + (Math.random() * 2 - 1) * cao; g.gain.value = to; s.connect(g); g.connect(gHieu); s.start();
}
export const nap_truoc = (...ds) => { if (ctx) ds.forEach(nap); else addEventListener('pointerdown', () => ds.forEach(nap), { once: true }); };

// ---- cài đặt ----
export const caiDat = () => ({ ...cai });
export function datCai(k, v) { cai[k] = v; luuCai(); datAm(); }

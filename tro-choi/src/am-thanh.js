// Âm thanh: nhạc nền chia theo màn và giai đoạn trận, hiệu ứng theo tính năng.
// File nằm ở public/am-thanh/<tên>.ogg. File chưa có thì bỏ qua, game vẫn chạy bình thường.
const KHOA = 'cttt-am', DUONG = 'am-thanh/', CHEO = 2.5;   // CHEO: giây chồng nhạc khi lặp và khi đổi bài
let nhuong = false, ctx, tong, gNhac, gHa, gHieu, bo = {}, dangNap = {}, hien = null, ten = null, treo = null, cd = {};
const cai = (() => { try { return { nhac: .6, hieu: .8, tat: false, nhacTat: false, hieuTat: false, ...JSON.parse(localStorage.getItem(KHOA) || '{}') }; } catch { return { nhac: .6, hieu: .8, tat: false, nhacTat: false, hieuTat: false }; } })();
const luuCai = () => { try { localStorage.setItem(KHOA, JSON.stringify(cai)); } catch { } };

function mo() {
  if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); tong = ctx.createGain(); gNhac = ctx.createGain(); gHa = ctx.createGain(); gHieu = ctx.createGain(); gNhac.connect(gHa); gHa.connect(tong); gHieu.connect(tong); tong.connect(ctx.destination); datAm(); return ctx;
}
function datAm() { if (!ctx) return; const t = ctx.currentTime; tong.gain.setTargetAtTime(cai.tat ? 0 : 1, t, .05); gNhac.gain.value = cai.nhacTat ? 0 : cai.nhac; gHieu.gain.value = cai.hieuTat ? 0 : cai.hieu; }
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
// Nhượng chỗ (ducking): âm lớn hạ nhạc nền xuống rồi trả lại từ từ, như TFT làm khi có sự kiện lớn.
export function haNhac(muc = .4, giay = 1.2) {
  if (!ctx || nhuong) return; const t = ctx.currentTime; gHa.gain.cancelScheduledValues(t); gHa.gain.setTargetAtTime(muc, t, .04); gHa.gain.setTargetAtTime(1, t + giay, .4);
}
// t: tên âm. gian: giây tối thiểu giữa hai lần (tránh chồng tiếng). cao: dao động cao độ ngẫu nhiên. to: âm lượng.
// bac: dịch cao độ theo nửa cung (thang âm đi lên khi liên tiếp). ha: [mức, giây] hạ nhạc nền khi phát.
export async function hieu(t, { gian = 0, cao = 0, to = 1, bac = 0, ha = null } = {}) {
  if (!ctx || nhuong) return; const n = performance.now(); if (gian && n - (cd[t] || 0) < gian) return; cd[t] = n;
  const b = await nap(t); if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = 2 ** (bac / 12) * (cao ? 1 + (Math.random() * 2 - 1) * cao : 1); g.gain.value = to; s.connect(g); g.connect(gHieu); s.start(); if (ha) haNhac(...ha);
}
export const nap_truoc = (...ds) => { if (ctx) ds.forEach(nap); else addEventListener('pointerdown', () => ds.forEach(nap), { once: true }); };

// ---- đòn tối thượng: tạm dừng mọi âm thanh khác, chỉ nghe bản âm thanh riêng của nó ----
const lamIm = b => { nhuong = b; if (!ctx) return; const t = ctx.currentTime; for (const [g, v] of [[gNhac, cai.nhacTat ? 0 : cai.nhac], [gHieu, cai.hieuTat ? 0 : cai.hieu]]) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(b ? 0 : v, t + (b ? .12 : .5)); } };
// ten: file âm thanh. tuChay: phát ngay từ đầu rồi tự trả lại âm thanh khác khi hết. Không thì gọi dat(giây) theo thời điểm của phim: bản âm thanh tự bám theo phim.
export function amDai(ten, { tuChay = false } = {}) {
  if (!ctx) return { dat() { }, dung() { } };
  lamIm(true); const g = ctx.createGain(); g.connect(tong); let buf = null, cur = null, het = false;
  const lui = (o, giay) => { const t = ctx.currentTime; o.g.gain.cancelScheduledValues(t); o.g.gain.setValueAtTime(o.g.gain.value, t); o.g.gain.linearRampToValueAtTime(0, t + giay); try { o.s.stop(t + giay + .02); } catch { } };
  const bat = vt => {
    if (het || !buf || vt >= buf.duration - .05) return; const s = ctx.createBufferSource(), g2 = ctx.createGain(), t = ctx.currentTime; s.buffer = buf; s.connect(g2); g2.connect(g);
    g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(1, t + .06); s.start(t, vt); if (cur) lui(cur, .08); cur = { s, g: g2, vt, t0: t };
  };
  const dung = (giay = .4) => { if (het) return; het = true; clearTimeout(hen); const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + giay); setTimeout(() => { try { cur?.s.stop(); } catch { } g.disconnect(); }, giay * 1000 + 60); lamIm(false); };
  let hen = 0;
  nap(ten).then(b => { buf = b; if (!b) return dung(0); if (tuChay) { bat(0); hen = setTimeout(() => dung(.6), Math.max(0, b.duration - .6) * 1000); } });
  return {
    dat(vt) {   // vt: giây hiện tại của phim
      if (tuChay || het || !buf || !(vt > 0)) return; if (!cur) return bat(vt);
      const thuc = cur.vt + (ctx.currentTime - cur.t0); if (Math.abs(thuc - vt) > .5) bat(vt);   // lệch quá nửa giây (máy yếu vẽ chậm): nhảy theo phim
    }, dung,
  };
}

// ---- cài đặt ----
export const caiDat = () => ({ ...cai });
export function datCai(k, v) { cai[k] = v; luuCai(); datAm(); dispatchEvent(new Event('cttt-am')); }

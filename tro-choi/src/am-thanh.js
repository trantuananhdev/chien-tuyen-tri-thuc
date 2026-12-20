// Âm thanh. Mọi con số to nhỏ nằm ở assets/audio/audio_manifest.json (do tao-nhac/xuat.py đo và tính), không đặt rải rác trong game.
// - Mỗi cảnh một bài nhạc thật (nguồn CC0, xem assets/audio/NGUON.md). Bài có đoạn mở đầu chạy một lần rồi mới vào vòng lặp.
// - Hiệu ứng chia 5 tầng. Tầng 3, 4 làm nhạc lùi xuống; tầng thấp bị giới hạn số tiếng và tự nhỏ đi khi trận đông.
import M from '../assets/audio/audio_manifest.json';
const KHOA = 'cttt-am', A = M.assets, DEM = M.ogg_loop_pad_s, CHUAN = .7;
const bien = v => (v / CHUAN) ** 1.6;                        // thanh trượt 70% = đúng bản phối; kéo hết cỡ chỉ to thêm khoảng 5 dB
let ctx, tong, gNhac, gHa, gHieu, nhuong = false, canh = null, nhom = null, bo = {}, dangNap = {}, cd = {}, dangKeu = [], luot = {}, haMuc = 0, haDen = 0;
const cai = (() => { const m = { v: 2, nhac: CHUAN, hieu: CHUAN, tat: false, nhacTat: false, hieuTat: false }; try { const c = JSON.parse(localStorage.getItem(KHOA) || '{}'); return c.v === 2 ? { ...m, ...c } : { ...m, tat: !!c.tat, nhacTat: !!c.nhacTat, hieuTat: !!c.hieuTat }; } catch { return m; } })();
const luuCai = () => { try { localStorage.setItem(KHOA, JSON.stringify(cai)); } catch { } };
const mucNhac = () => cai.nhacTat ? 0 : bien(cai.nhac), mucHieu = () => cai.hieuTat ? 0 : bien(cai.hieu);
const truot = (p, v, giay) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + giay); };

function mo() {
  if (ctx) return ctx; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  try { ctx = new AC({ sampleRate: M.sample_rate }); } catch { ctx = new AC(); }
  const g = () => ctx.createGain(), nen = ctx.createDynamicsCompressor(), bu = g(); [tong, gNhac, gHa, gHieu] = [g(), g(), g(), g()];
  nen.threshold.value = -10; nen.ratio.value = 12; nen.knee.value = 4; nen.attack.value = .003; nen.release.value = .18; bu.gain.value = BU_NEN;   // chốt chặn cuối: không bao giờ vỡ tiếng
  gNhac.connect(gHa); gHa.connect(tong); gHieu.connect(tong); tong.connect(nen); nen.connect(bu); bu.connect(ctx.destination); datAm(); return ctx;
}
const BU_NEN = 10 ** (-4.76 / 20);                            // bộ nén của trình duyệt tự nâng tiếng lên; trừ lại đúng phần đó
function datAm() { if (!ctx) return; truot(tong.gain, cai.tat ? 0 : 1, .08); if (nhuong) return; truot(gNhac.gain, mucNhac(), .08); truot(gHieu.gain, mucHieu(), .08); }
const nap = f => bo[f] ? Promise.resolve(bo[f]) : !ctx ? Promise.resolve(null) : dangNap[f] ||= fetch(M.web_dir + f + '.ogg').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ctx.decodeAudioData(b)).then(b => bo[f] = b).catch(() => null).finally(() => delete dangNap[f]);
// trình duyệt chỉ cho phát sau lần chạm đầu tiên
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { mo(); if (ctx?.state === 'suspended' && !document.hidden) ctx.resume(); if (canh && !nhom) nhac(canh); }, { capture: true });
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

// ---------------- nhạc nền theo cảnh ----------------
const choDo = {};                                             // bài -> giây đang dở, để quay lại thì nghe tiếp
const cuon = (a, v) => v < a.duration_s ? v : a.loop_start_s + (v - a.loop_start_s) % (a.duration_s - a.loop_start_s);
const viTri = n => cuon(A[n.bai], n.vt + (ctx.currentTime - n.t0) * n.nhanh);
function nhanh(n, v) { if (n.nhanh === v) return; if (n.s) { n.vt = viTri(n); n.t0 = ctx.currentTime; const p = n.s.playbackRate; p.cancelScheduledValues(n.t0); p.setValueAtTime(p.value, n.t0); p.linearRampToValueAtTime(v, n.t0 + .8); } n.nhanh = v; }
function dongBai(n, giay) {
  n.het = true; if (n.s) choDo[n.bai] = viTri(n); truot(n.g.gain, 0, giay);
  setTimeout(() => { try { n.s?.stop(); } catch { } n.g.disconnect(); if (nhom?.bai !== n.bai) delete bo[A[n.bai].files[0]]; }, giay * 1000 + 120);   // bỏ bản giải nén của bài không còn dùng cho nhẹ máy
}
let nenHT = null;                                             // âm nền bàn cờ (gió, chim, hang đá), chạy rất nhỏ bên dưới nhạc
function nenAm(k) {
  if (nenHT?.k === k) return; if (nenHT) { const n = nenHT; nenHT = null; n.het = true; truot(n.g.gain, 0, 1.5); setTimeout(() => { try { n.s?.stop(); } catch { } n.g.disconnect(); }, 1700); } if (!k) return;
  const a = A[k], n = nenHT = { k, g: ctx.createGain() }; n.g.gain.value = 0; n.g.connect(gNhac); nap(a.files[0]).then(b => { if (!b || n.het) return; const s = n.s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = DEM; s.loopEnd = DEM + a.duration_s; s.connect(n.g); s.start(0, DEM); truot(n.g.gain, a.volume, 2); });
}
export function nhac(c) {
  if (c && !M.music_scenes[c]) return; const cu = canh; canh = c; if (!ctx) return; const q = M.music_scenes[c]; nenAm(q?.nen);
  if (nhom && nhom.bai !== q?.bai) { dongBai(nhom, q?.ra ?? 1.2); nhom = null; } if (!c || c === cu && nhom) return;
  if (nhom) return nhanh(nhom, q.nhanh || 1);                 // cùng bài, khác mức gấp: chỉ đổi tốc độ, nhạc không đứt
  const g = ctx.createGain(), a = A[q.bai], n = nhom = { bai: q.bai, g, nhanh: q.nhanh || 1, vt: 0, t0: 0 }; g.gain.value = 0; g.connect(gNhac);
  nap(a.files[0]).then(b => {
    if (!b || n.het) return; const s = n.s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = DEM + a.loop_start_s; s.loopEnd = DEM + a.duration_s; s.playbackRate.value = n.nhanh; s.connect(g);
    n.vt = q.tiep ? choDo[q.bai] || 0 : 0; n.t0 = ctx.currentTime + .03; s.start(n.t0, DEM + n.vt); truot(g.gain, a.volume, n.vt ? 1.2 : q.vao ?? 1);
  });
}
export const napCanh = (...cs) => { if (ctx) for (const c of cs) nap(A[M.music_scenes[c].bai].files[0]); };   // tải trước bài sắp dùng
// hồi kết (thắng, thua): nhạc lùi hẳn cho kèn hiệu, rồi cảnh sau hiện dần
let choKen = null;                                            // thắng ngay bằng Hóa thân: kèn hiệu chờ âm rút máu dứt rồi mới thổi
export function dieu(t, sau) { nhac(sau); if (nhuong) { choKen = t; return; } hieu(t); haNhac(-16, A[t].duration_s * .8); }

// ---------------- nhường chỗ ----------------
export function haNhac(dB, giay) {
  if (!ctx || nhuong) return; const t = ctx.currentTime; if (t < haDen && dB > haMuc) return;   // đang nhường sâu hơn thì giữ nguyên
  haMuc = dB; haDen = t + giay; const p = gHa.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.setTargetAtTime(10 ** (dB / 20), t, .05); p.setTargetAtTime(1, haDen, .35);
}
// ---------------- hiệu ứng ----------------
// t: tên sự kiện trong manifest. bac: dịch cao độ theo nửa cung (mua liên tiếp, đúng liên tiếp thì nốt lên dần).
export async function hieu(t, { bac = 0 } = {}) {
  const a = A[t]; if (!a) return console.warn('Thiếu âm', t); if (!ctx || nhuong) return;
  const n = performance.now(); if (n - (cd[t] ?? -1e9) < a.cooldown_ms) return; cd[t] = n;
  let i = luot[t] = ((luot[t] ?? -1) + 1 + (a.files.length > 2 && Math.random() < .5 ? 1 : 0)) % a.files.length;   // nhiều bản thì phát luân phiên, không lặp liền
  const b = await nap(a.files[i]); if (!b || nhuong || performance.now() - n > 400) return;                          // tải chậm quá thì bỏ, khỏi kêu lạc nhịp
  const cung = dangKeu.filter(x => x.t === t); if (cung.length >= a.max_voices) tatTieng(cung[0]);
  if (dangKeu.length >= M.max_sfx_voices) { const yeu = dangKeu.reduce((u, v) => v.tang < u.tang ? v : u); if (yeu.tang > a.tier) return; tatTieng(yeu); }
  const s = ctx.createBufferSource(), g = ctx.createGain(), dong = a.tier <= 1 ? dangKeu.filter(x => x.tang <= 1).length : 0; s.buffer = b;
  s.playbackRate.value = 2 ** (bac / 12) * (1 + (Math.random() * 2 - 1) * a.pitch_variation); g.gain.value = a.volume / Math.sqrt(1 + dong * .6); s.connect(g); g.connect(gHieu);
  const o = { t, s, g, tang: a.tier }; dangKeu.push(o); s.onended = () => { const j = dangKeu.indexOf(o); if (j >= 0) dangKeu.splice(j, 1); g.disconnect(); }; s.start();
  const h = M.duck_by_tier[a.tier]; if (h) haNhac(h[0], Math.max(h[1], Math.min(2.2, a.duration_s * .55)));
}
function tatTieng(o) { const j = dangKeu.indexOf(o); if (j >= 0) dangKeu.splice(j, 1); truot(o.g.gain, 0, .04); try { o.s.stop(ctx.currentTime + .05); } catch { } }
export const nap_truoc = (...ds) => { const lam = () => ds.forEach(t => A[t]?.files.forEach(nap)); if (ctx) lam(); else addEventListener('pointerdown', lam, { once: true }); };

// ---------------- đòn tối thượng: tạm dừng mọi âm thanh khác, chỉ nghe bản âm thanh riêng của nó ----------------
const lamIm = b => { nhuong = b; if (!ctx) return; truot(gNhac.gain, b ? 0 : mucNhac(), b ? .12 : .8); truot(gHieu.gain, b ? 0 : mucHieu(), b ? .12 : .5); if (!b && choKen) { const k = choKen; choKen = null; dieu(k, canh); } };
// tuChay: phát ngay rồi tự trả lại âm thanh khác khi hết. Không thì gọi dat(giây) theo thời điểm của phim: bản âm thanh tự bám theo phim.
export function amDai(ten, { tuChay = false } = {}) {
  if (!ctx) return { dat() { }, dung() { } };
  lamIm(true); const g = ctx.createGain(), a = A[ten]; g.gain.value = a.volume * mucHieu(); g.connect(tong); let buf = null, cur = null, het = false, hen = 0;
  const bat = vt => {
    if (het || !buf || vt >= buf.duration - .05) return; const s = ctx.createBufferSource(), g2 = ctx.createGain(), t = ctx.currentTime; s.buffer = buf; s.connect(g2); g2.connect(g);
    g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(1, t + .06); s.start(t, vt); if (cur) { truot(cur.g.gain, 0, .08); try { cur.s.stop(t + .1); } catch { } } cur = { s, g: g2, vt, t0: t };
  };
  const dung = (giay = .4) => { if (het) return; het = true; clearTimeout(hen); truot(g.gain, 0, giay); setTimeout(() => { try { cur?.s.stop(); } catch { } g.disconnect(); }, giay * 1000 + 60); lamIm(false); };
  nap(a.files[0]).then(b => { buf = b; if (!b) return dung(0); if (tuChay) { bat(0); hen = setTimeout(() => dung(.6), Math.max(0, b.duration - .6) * 1000); } });
  return {
    dat(vt) {   // vt: giây hiện tại của phim
      if (tuChay || het || !buf || !(vt > 0)) return; if (!cur) return bat(vt);
      const thuc = cur.vt + (ctx.currentTime - cur.t0); if (Math.abs(thuc - vt) > .5) bat(vt);   // lệch quá nửa giây (máy yếu vẽ chậm): nhảy theo phim
    }, dung,
  };
}

// ---------------- cài đặt ----------------
export const caiDat = () => ({ ...cai });
export function datCai(k, v) { cai[k] = v; luuCai(); datAm(); dispatchEvent(new Event('cttt-am')); }
export const _am = () => ({ ctx, tong, gNhac, gHa, gHieu, nhom, canh, bo, dangKeu, M });   // chỉ để kiểm tra ở máy chạy thử

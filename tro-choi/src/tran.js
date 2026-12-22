// Bộ mô phỏng trận đánh thuần túy (không vẽ). Chiều ngang là trục x: quân ta ở âm, địch ở dương.
import { TOC_THEO, SAO, KY, CO_BAN, THOI_TRAN, THOI_TRUM, NO_TOI_DA, NO_HAT, NO_PHAO, BAC_NHAN, bacQuan, chiSoTb, MANA, KHUON, TEN_KN, tinhCongHuong, bacTb, capVong, capHopLe } from './luat.js';
export const DT = 1 / 30, SAN = 10.5, HOA_THAN_DAI = 3.5;
let ID = 1;
const ngau = (a, b) => a + Math.random() * (b - a);

// Quân ta: from state.doi. hs: hệ số thế kỷ. thao: {tocId: số sao thạo 0-3}
export function quanTa(d, theKy, thao) {
  const c = CO_BAN[d.loai], bac = bacQuan(d.toc, d.loai), it = chiSoTb(d.tb), m = SAO[d.sao - 1] * (1 + .05 * (d.ct || 0)) * (1 + .1 * (thao[d.toc] || 0)) * KY[theKy - 1] * BAC_NHAN[bac], hp = c.hp * m * (1 + it.hp);
  return { id: ID++, goc: d.id, phe: 0, toc: d.toc, loai: d.loai, sao: d.sao, bac, hp, hpMax: hp, atk: c.atk * m * (1 + it.dmg), tam: c.tam, cdMax: c.cd / (1 + it.as), v: c.v, cd: ngau(0, c.cd), x: 0, z: 0, song: true, tt: {}, mau: null, dr: it.dr, ls: it.ls, gai: it.gai, cdc: it.cdc, khien: hp * it.khien, tb: d.tb || [], manaMax: MANA.max[d.loai], mana: MANA.max[d.loai] * MANA.dau, manaTang: 1 + it.cdc, kn: 1 };
}
// thưởng cộng hưởng Tộc hệ: cộng thẳng vào chỉ số quân lúc vào trận
function thuongCongHuong(u, st) {
  if (st.hp) { u.hp *= 1 + st.hp; u.hpMax = u.hp; } if (st.dmg) u.atk *= 1 + st.dmg; if (st.as) u.cdMax /= 1 + st.as;
  if (st.dr) u.dr = Math.min(.6, (u.dr || 0) + st.dr); if (st.ls) u.ls = Math.min(.5, (u.ls || 0) + st.ls); if (st.gai) u.gai = (u.gai || 0) + st.gai; if (st.khien) u.khien = (u.khien || 0) + u.hpMax * st.khien;
  if (st.cdc) u.manaTang += st.cdc; if (st.kn) u.kn += st.kn; if (st.md) u.mana = Math.min(u.manaMax, u.mana + u.manaMax * st.md);
}
const THU_TU = { do: 0, ky: 1, binh: 1, tan: 2, ho: 3 };
export function dungDoi(doi, theKy, thao) {   // xếp theo vai thành các cột, trong mỗi cột dàn đều theo chiều sâu
  const ds = doi.map(d => quanTa(d, theKy, thao)).sort((a, b) => THU_TU[a.loai] - THU_TU[b.loai]), cot = {}, ch = tinhCongHuong(ds);
  for (const u of ds) { const st = ch[u.toc]?.st; if (st) thuongCongHuong(u, st); }
  for (const u of ds) (cot[THU_TU[u.loai]] ||= []).push(u);
  for (const k in cot) { const g = cot[k], n = g.length, dz = Math.min(1.7, 7 / Math.max(1, n)); g.forEach((u, j) => { u.x = -SAN + 1.0 - k * 1.5 - (n > 4 && j % 2 ? .6 : 0); u.z = (j - (n - 1) / 2) * dz; }); }
  return ds;
}
// ----- quái: mạnh dần theo vòng và theo cấp của người chơi. Cấp "chuẩn" của vòng là capVong; quái bám cấp người chơi trong khoảng ±1 quanh mốc này
export const capQuai = (vong, theKy, capNguoi = null) => { const mo = capVong(theKy, vong); return capNguoi == null ? mo : Math.max(mo - 1, Math.min(mo + 1, capHopLe(capNguoi))); };
export const sucQuan = Le => bacTb(Le) * (1 + .09 * (Le - 3));                       // sức mạnh trung bình của một quân ở cấp Le so với quân bậc 1, 1 sao, không trang bị
export const DICH = { hp: 1, dmg: 1, tran: [.8, 1.05, 1.4, 1.2], hpk: [1, 1.1, .75, 2], atk: [1, 1.1, 1, 1.45], trum: 1, ky: [1.3, 1.6, 2.3, 3.3], trumKy: [.58, 2.2, 5.6, 10.5] };   // tinh chỉnh bằng mô phỏng (xem tinh-chinh.mjs)
export function quanDich(vong, theKy, mauTrum = 1, capNguoi = null) {
  const Le = capQuai(vong, theKy, capNguoi), kyK = DICH.ky[theKy - 1], hs = KY[theKy - 1] * sucQuan(Le) * DICH.hp * kyK, ha = KY[theKy - 1] * sucQuan(Le) * DICH.dmg * kyK, ds = [];
  if (vong === 5) { const hpT = BOSS_HP * hs * DICH.trum * DICH.trumKy[theKy - 1]; ds.push({ id: ID++, phe: 1, kieu: 'trum', loai: 'trum', hp: hpT * mauTrum, hpMax: hpT, atk: 170 * ha * DICH.trum, tam: 3.4, cdMax: 1.8, v: 1.3, cd: 1, x: SAN - 1.5, z: 0, song: true, tt: {}, thePha: 0, cdDam: 5, Le }); return ds; }
  const n = Math.min(14, Math.max(2, Math.round(Le * DICH.tran[vong - 1]))), hpk = DICH.hpk[vong - 1], ak = DICH.atk[vong - 1], cot = n > 8 ? 4 : 3, hang = Math.ceil(n / cot);
  for (let i = 0; i < n; i++) { const c = i % cot, r = Math.floor(i / cot), manh = vong === 2 && i < Math.ceil(n / 2) ? 1.45 : 1; ds.push({ id: ID++, phe: 1, kieu: 'quai', loai: 'quai', hp: 260 * hs * hpk * manh, hpMax: 260 * hs * hpk * manh, atk: 17 * ha * ak * (manh > 1 ? 1.05 : 1), tam: 1.5, cdMax: 1.1, v: 2.0, cd: ngau(0, 1), x: SAN - 2 + c * 1.15, z: (r - (hang - 1) / 2) * 1.6 + (c % 2) * .3, song: true, tt: {}, Le }); }
  return ds;
}
export const BOSS_HP = 9000;
export class Tran {
  // cfg: {ta:[units], dich:[units], phep:[{toc,sao}|null x3], no, nang, theKy, vong}
  constructor(cfg) {
    Object.assign(this, { ta: cfg.ta, dich: cfg.dich, phep: cfg.phep.map(p => p && { ...p }), no: cfg.no || 0, nang: cfg.nang || 0, theKy: cfg.theKy, vong: cfg.vong, t: 0, xong: false, thang: null, sk: [], dungPhep: 0, cdPhep: 0, daHoaThan: false, hoaThanT: null, cdHat: 0, daPhao: false, phaoLich: null, phaoX: 0, noDau: cfg.no || 0, hpTa0: cfg.ta.reduce((a, u) => a + u.hpMax, 0), phepDung: [] });
    this.ch = tinhCongHuong(cfg.ta); if (Object.values(this.ch).some(c => c.cap)) this.sk.push({ k: 'ch', ch: this.ch });
    this.gioiHan = cfg.vong === 5 ? THOI_TRUM : THOI_TRAN; this.hs = KY[cfg.theKy - 1]; this.coKy = cfg.ta.some(u => u.loai === 'ky');
  }
  get tatCa() { return this.ta.concat(this.dich); }
  songTa() { return this.ta.filter(u => u.song); } songDich() { return this.dich.filter(u => u.song); }
  gan(u) { let b = null, k = 1e9; for (const o of u.phe ? this.songTa() : this.songDich()) { const d = Math.abs(o.x - u.x); if (d < k) { k = d; b = o; } } return b; }
  sat(u, st, ng) {     // gây sát thương: trả về lượng thực tế
    if (!u.song || u.baoVe > 0 && u.kieu === 'trum') return 0; let d = st * (u.tt.giap > 0 ? 1.3 : 1) * (u.thePha === 2 ? 1.2 : 1) * (1 - (u.dr || 0)) * (u.tt.gong > 0 ? .6 : 1);
    if (u.gai && ng && ng.song && ng !== u) { const g = d * u.gai; ng.hp -= g; ng.neu = .12; if (ng.hp <= 0) { ng.hp = 0; ng.song = false; this.sk.push({ k: 'chet', u: ng }); ng.tgChet = this.t; if (ng.phe) this.no = Math.min(NO_TOI_DA, this.no + 10); } }
    if (u.khien > 0) { const a = Math.min(u.khien, d); u.khien -= a; d -= a; } u.hp -= d; u.neu = .12; if (ng && u.manaMax) this.mana(u, MANA.trung);
    this.sk.push({ k: 'trung', u, d: st, ng }); if (u.hp <= 0) { u.hp = 0; u.song = false; this.sk.push({ k: 'chet', u }); this.no = Math.min(NO_TOI_DA, this.no + 10); u.tgChet = this.t; } return d;
  }
  mana(u, v) { if (u.manaMax) u.mana = Math.min(u.manaMax, u.mana + v * u.manaTang); }
  hoi(u, h) { if (u.song) { u.hp = Math.min(u.hpMax, u.hp + h); this.sk.push({ k: 'hoi', u, d: h }); } }
  choang(u, s) { u.tt.choang = Math.max(u.tt.choang || 0, s); }
  goi(u, tile) {         // lính hạt nhỏ của Tộc Mol
    const m = { id: ID++, phe: 0, goc: null, toc: 'mol', loai: 'binh', sao: 1, hp: u.hpMax * tile, hpMax: u.hpMax * tile, atk: u.atk * tile * 1.4, tam: 1.5, cdMax: 1, v: 2.4, cd: 0, x: u.x + 1, z: u.z + ngau(-1, 1), song: true, tt: {}, nho: true, het: this.t + 10, mau: null };
    this.ta.push(m); this.sk.push({ k: 'sinh', u: m }); return m;
  }
  // ----- kỹ năng: mana đầy thì tung. Khuôn theo vai (KHUON), hiệu ứng thêm theo Tộc (HUONG_TOC trong luat.js) -----
  huongDich(u, o, m, kc) {   // hiệu ứng Tộc lên địch o; m là mục tiêu chính; kc: cường độ (1 = mục tiêu chính)
    const a = u.atk * (u.kn || 1), t = u.toc, boss = o.kieu === 'trum';
    if (t === 'nen') { if (!boss && o !== m) o.x += (m.x - o.x) * .7 * kc; this.choang(o, (boss ? .3 : .9) * kc); }
    else if (t === 'hat') this.sat(o, a * .4 * kc, u);
    else if (t === 'nhiet') { o.tt.chay = 3; o.chayAtk = a * .5 * kc; }
    else if (t === 'trangthai') o.tt.giap = 4;
    else if (t === 'tocdo') o.tt.cham = 3;
    else if (t === 'cotap') { if (!boss) o.x = Math.min(SAN + 1.5, o.x + 2.5 * kc); this.choang(o, (boss ? .2 : .6) * kc); }
    else if (t === 'noinang') this.sat(o, a * .9 * kc, u);
  }
  huongTa(u, al) {           // hiệu ứng Tộc lên đồng đội al (kỹ năng của quân Hỗ trợ)
    const t = u.toc, P = u.kn || 1;
    if (t === 'nen') al.khien = (al.khien || 0) + al.hpMax * .12 * P; else if (t === 'hat') { if (al.manaMax) al.mana = Math.min(al.manaMax, al.mana + 20); }
    else if (t === 'nhiet') this.hoi(al, al.hpMax * .06 * P); else if (t === 'trangthai') al.tt.cong = 3; else if (t === 'tocdo') al.tt.nhanh = 4; else if (t === 'cotap') al.tt.gong = 3; else if (t === 'noinang') al.tt.hung = 4;
  }
  huongThem(u) { if (u.toc === 'mol') this.goi(u, .35); else if (u.toc === 'tocdo') u.tt.nhanh = 4; }   // hiệu ứng lên chính quân tung
  chieuNang(u) {
    const m = this.gan(u), k = KHUON[u.loai], P = u.kn || 1, a = u.atk * P; if (!m && u.loai !== 'ho') return false;
    this.sk.push({ k: 'chieu', u, t: u.toc === 'rong' ? 'noinang' : u.toc, ten: u.loai === 'ky' ? k.ten : TEN_KN[u.toc]?.[u.loai] || k.ten });
    if (u.loai === 'binh') { this.sat(m, a * k.he, u); if (m.song) this.huongDich(u, m, m, 1); this.huongThem(u); }
    else if (u.loai === 'tan') { const quanh = this.songDich().filter(o => o !== m && Math.abs(o.x - m.x) < k.ban); this.sat(m, a * k.he, u); for (const o of quanh) this.sat(o, a * k.he * k.lan, u); if (m.song) this.huongDich(u, m, m, 1); for (const o of quanh) if (o.song) this.huongDich(u, o, m, .6); this.huongThem(u); }
    else if (u.loai === 'do') { u.tt.gong = k.gong; u.khien = (u.khien || 0) + u.hpMax * k.khien * P; const quanh = this.songDich().filter(o => Math.abs(o.x - u.x) < k.ban); for (const o of quanh) { this.sat(o, a * k.he, u); if (o.song) this.huongDich(u, o, m, .7); } this.huongThem(u); }
    else if (u.loai === 'ho') { const ds = this.songTa().sort((x, y) => x.hp / x.hpMax - y.hp / y.hpMax), o = ds[0]; if (!o) return false; this.hoi(o, o.hpMax * k.hoi * P + 18 * this.hs * SAO[u.sao - 1]); this.sk.push({ k: 'chua', u, m: o }); for (const al of ds) if (Math.abs(al.x - u.x) < k.ban) this.huongTa(u, al); this.huongThem(u); }
    else if (u.loai === 'ky') { this.sk.push({ k: 'long', u, m }); for (const o of this.songDich()) if (Math.abs(o.x - m.x) < k.ban) { this.sat(o, a * k.he, u); if (o.kieu !== 'trum') this.choang(o, .8); } }
    return true;
  }
  danh(u, m) {
    let d = u.atk * (u.tt.cong > 0 ? 1.5 : 1) * (u.tt.hung > 0 ? 1.3 : 1); if (u.tt.don) { d *= 2; u.tt.don = 0; }
    this.sk.push({ k: 'danh', u, m, xa: u.tam > 3 }); const got = this.sat(m, d, u); if (u.ls && got > 0) this.hoi(u, got * u.ls); this.mana(u, MANA.danh);
  }
  // ----- phép, tất sát -----
  tungPhep(i) {
    const p = this.phep[i]; if (!p || this.dungPhep >= 2 || this.cdPhep > 0 || this.xong) return false; const ds = this.songDich(); if (!ds.length) return false;
    this.phep[i] = null; this.dungPhep++; this.cdPhep = 8; this.phepDung.push(p);
    const tam = ds.reduce((a, u) => a + u.x, 0) / ds.length, hs = this.hs, mult = SAO[p.sao - 1], cong = (tinhCongHuong(this.songTa())[p.toc]?.cap || 0) >= 1, d = 120 * mult * hs * (cong ? 1.5 : 1);
    this.sk.push({ k: 'phep', toc: p.toc, x: tam, cong }); const trong = ds.filter(u => Math.abs(u.x - tam) < 5.5);
    for (const u of trong) { this.sat(u, d, null); if (!cong) continue; const t = p.toc;
      if (t === 'nen') { u.x += (tam - u.x) * .7; this.choang(u, 1.5); } else if (t === 'nhiet') { u.tt.chay = 5; u.chayAtk = d * .12; } else if (t === 'trangthai') u.tt.giap = 5; else if (t === 'cotap') this.choang(u, 1.5);
      else if (t === 'hat') for (let k = 0; k < 2; k++) this.sat(ds[Math.floor(Math.random() * ds.length)], d * .35, null); }
    if (cong) { const t = p.toc; if (t === 'mol') { const q = this.songTa().filter(u => u.toc === 'mol' && !u.nho)[0] || this.songTa()[0]; if (q) { this.goi(q, .35); this.goi(q, .35); } } else if (t === 'tocdo') this.songTa().forEach(u => u.tt.nhanh = 5); else if (t === 'noinang') this.songTa().forEach(u => u.tt.hung = 5); }
    return true;
  }
  tatSatVua() {
    if (this.no < 60 || this.xong) return false; const dem = {}; for (const u of this.songTa()) if (!u.nho) dem[u.toc] = (dem[u.toc] || 0) + 1; const ks = Object.keys(dem).sort((a, b) => dem[b] - dem[a]); if (!ks.length) return false;
    this.no -= 60; const toc = ks[0], mx = Math.max(...this.songTa().map(u => u.x)); this.sk.push({ k: 'vua', toc });
    for (const u of this.songDich()) if (u.x < mx + 9) this.sat(u, 300 * this.hs, null); return true;
  }
  // ----- Hóa thân (tất sát cỡ lớn): tốn 100 Nộ + 100 năng lượng, mỗi vòng một lần. Giao diện dừng trận, chiếu phim, rồi gọi hàm này:
  // mọi địch (kể cả Trùm) bị rút cạn máu trong ~3,5 giây (hàng số lớn nhảy lên màn hình cho oai) và trận thắng ngay.
  duocHoaThan() { return !this.xong && !this.daHoaThan && this.no >= NO_TOI_DA && this.nang >= 100; }
  tatSatLon() {
    if (!this.duocHoaThan()) return false;
    this.no -= NO_TOI_DA; this.nang -= 100; this.daHoaThan = 1; this.hoaThanT = 0; this.sk.push({ k: 'lon', cap: 3 });
    for (const u of this.songTa()) u.khien = (u.khien || 0) + u.hpMax * .2;
    for (const u of this.songDich()) { u.hpBD = u.hp; u.baoVe = 0; u.tt.choang = 99; }   // địch đứng chết lặng
    return true;
  }
  rutMau(dt) {
    this.hoaThanT += dt; const f = Math.min(1, this.hoaThanT / HOA_THAN_DAI), moc = Math.floor(this.hoaThanT / .2) > Math.floor((this.hoaThanT - dt) / .2);
    for (const u of this.songDich()) {
      if (f >= 1) { this.sat(u, 1e12, null); continue; }
      u.hp = Math.max(1, u.hpBD * (1 - f * f)); u.neu = .12;   // rút nhanh dần: càng về cuối càng cạn
      if (moc) this.sk.push({ k: 'trung', u, d: 999999 + Math.floor(Math.random() * 900000), ng: null });
    }
  }
  // ----- Cuồng Phong (hất tung): 40 Nộ, hồi 5 giây. Quân thường bị hất lên 1,5 giây (choáng), rơi xuống chịu thêm sát thương. Trùm không bay, chỉ choáng ngắn.
  hatTung() {
    if (this.xong || this.no < NO_HAT || this.cdHat > 0) return false;
    const mx = Math.max(-99, ...this.songTa().filter(u => !u.nho).map(u => u.x)), ds = this.songDich().filter(u => u.x < mx + 8).sort((a, b) => a.x - b.x).slice(0, 7); if (!ds.length) return false;
    this.no -= NO_HAT; this.cdHat = 5; const hs = this.hs; this.sk.push({ k: 'hat', x: ds.reduce((a, u) => a + u.x, 0) / ds.length });
    for (const u of ds) { if (u.kieu === 'trum') { this.sat(u, 90 * hs, null); this.choang(u, .7); } else { u.bay = 1.5; u.bayDai = 1.5; u.roiDmg = 140 * hs; this.choang(u, 1.6); } }
    return true;
  }
  // ----- Pháo Chấn Khí: 70 Nộ, một lần mỗi vòng. Dồn sức 0,9 giây rồi bắn một tia xuyên qua mọi kẻ địch phía trước.
  phao() {
    if (this.xong || this.no < NO_PHAO || this.daPhao || this.phaoLich != null || !this.songDich().length) return false;
    this.no -= NO_PHAO; this.daPhao = true; this.phaoLich = this.t + .9; this.phaoX = Math.max(-99, ...this.songTa().filter(u => !u.nho).map(u => u.x)); this.sk.push({ k: 'nap', x: this.phaoX }); return true;
  }
  banPhao() {
    const qs = this.ta.filter(u => u.song && !u.nho), m = qs.length ? qs.reduce((a, u) => a + SAO[u.sao - 1], 0) / qs.length : 1, d = 380 * this.hs * m, x0 = this.phaoX - .5;
    this.sk.push({ k: 'phao', x: this.phaoX });
    for (const u of this.songDich()) if (u.x > x0) { const b = u.kieu === 'trum'; this.sat(u, b ? d * .6 : d, null); if (u.song && !b) u.x = Math.min(SAN + 1.5, u.x + 2.5); }
  }
  rut() { if (this.xong) return; this.xong = true; this.thang = false; this.rutQuan = true; }
  // ----- một bước mô phỏng -----
  buoc() {
    if (this.xong) return; const dt = DT; this.t += dt; this.cdPhep = Math.max(0, this.cdPhep - dt); this.no = Math.min(NO_TOI_DA, this.no + 3 * dt * (this.coKy ? 1.5 : 1)); this.cdHat = Math.max(0, this.cdHat - dt);
    if (this.hoaThanT != null && !this.xong) this.rutMau(dt);
    if (this.phaoLich != null && this.t >= this.phaoLich) { this.phaoLich = null; this.banPhao(); }
    for (const u of this.tatCa) {
      if (!u.song) continue; for (const k in u.tt) if (u.tt[k] > 0 && typeof u.tt[k] === 'number' && k !== 'don') u.tt[k] = Math.max(0, u.tt[k] - dt); if (u.neu > 0) u.neu -= dt; if (u.baoVe > 0) u.baoVe -= dt;
      if (u.het && this.t > u.het) { u.song = false; u.tgChet = this.t; this.sk.push({ k: 'chet', u }); continue; }
      if (u.tt.chay > 0) { u.cayDem = (u.cayDem || 0) + dt; if (u.cayDem >= 1) { u.cayDem = 0; this.sat(u, u.chayAtk || 5, null); if (!u.song) continue; } }
      if (u.bay > 0) { u.bay -= dt; if (u.bay <= 0) { u.bay = 0; this.sk.push({ k: 'roi', u }); this.sat(u, u.roiDmg || 0, null); if (!u.song) continue; } }   // hết bị hất tung thì rơi xuống, chịu thêm sát thương
      if (u.tt.choang > 0 || u.baoVe > 0) { u.dangLam = 'choang'; continue; }
      if (u.kieu === 'trum') this.trum(u, dt); else this.quan(u, dt);
    }
    // ghi nhận kết thúc
    const ta = this.songTa().filter(u => !u.nho).length, di = this.songDich().length;
    if (!di) { this.xong = true; this.thang = true; } else if (!ta) { this.xong = true; this.thang = false; }
    else if (this.t >= this.gioiHan) { this.xong = true; const a = this.songTa().reduce((s, u) => s + u.hp, 0) / this.hpTa0, b = this.songDich().reduce((s, u) => s + u.hp / u.hpMax, 0) / this.dich.length; this.thang = a > b; this.hetGio = true; }
  }
  quan(u, dt) {
    const m = this.gan(u); u.dangLam = 'nghi'; if (!m) return; const k = Math.abs(m.x - u.x), dir = Math.sign(m.x - u.x) || (u.phe ? -1 : 1); u.huong = dir;
    if (u.loai === 'ho') {   // hồi máu cho đồng đội yếu nhất
      if (u.manaMax && u.mana >= u.manaMax && this.chieuNang(u)) { u.mana = 0; u.cd = u.cdMax; u.dangLam = 'phep'; u.tDong = this.t; return; }
      const ds = this.songTa().filter(o => o.hp < o.hpMax), ban = this.songTa().sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0]; u.cd -= dt;
      const keo = ban && Math.abs(ban.x - u.x) > 5 ? ban : null; if (keo) { u.x += Math.sign(keo.x - u.x) * u.v * dt * .8; u.dangLam = 'chay'; }
      if (u.cd <= 0) { if (ds.length) { const o = ds.sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax)[0]; if (Math.abs(o.x - u.x) < 6.5) { this.hoi(o, o.hpMax * .09 + 18 * this.hs * SAO[u.sao - 1]); this.sk.push({ k: 'chua', u, m: o }); this.mana(u, MANA.danh); u.cd = u.cdMax; u.dangLam = 'phep'; u.tDong = this.t; } } else u.cd = .3; }
      // đứng sau cùng, né địch
      const xs = Math.min(...this.songTa().filter(o => o !== u).map(o => o.x).concat([0])); if (u.x > xs - 1.5 && !keo) { u.x -= u.v * dt * .6; u.dangLam = 'chay'; }
      return;
    }
    u.cd -= dt * (u.tt.nhanh > 0 ? 1.6 : 1) * (u.tt.cham > 0 ? .6 : 1);
    if (k > u.tam) { u.x += dir * u.v * dt; u.dangLam = 'chay'; return; }
    if (u.manaMax && u.mana >= u.manaMax && this.chieuNang(u)) { u.mana = 0; u.dangLam = 'phep'; u.tDong = this.t; return; }
    if (u.cd <= 0) { u.cd = u.cdMax; this.danh(u, m); u.dangLam = 'danh'; u.tDong = this.t; }
    else if (this.t - (u.tDong ?? -9) < .5) u.dangLam = u.dangLam === 'phep' ? 'phep' : 'danh';
  }
  trum(u, dt) {
    const m = this.gan(u); if (!m) return; const dir = -1; u.dangLam = 'nghi';
    const r = u.hp / u.hpMax; if (u.thePha === 0 && r <= .7) { u.thePha = 1; u.baoVe = 4; for (let i = 0; i < 4; i++) this.dich.push({ id: ID++, phe: 1, kieu: 'quai', loai: 'quai', hp: 260 * this.hs * .4, hpMax: 260 * this.hs * .4, atk: 17 * this.hs * .8, tam: 1.5, cdMax: 1.1, v: 2.2, cd: 0, x: u.x - 2 - i * .8, z: (i - 1.5) * 1.5, song: true, tt: {} }); this.sk.push({ k: 'the', u, n: 2 }); return; }
    if (u.thePha === 1 && r <= .35) { u.thePha = 2; u.baoVe = 4; u.cdMax = 1.8 / 1.4; u.v = 1.8; this.sk.push({ k: 'the', u, n: 3 }); return; }
    const k = Math.abs(m.x - u.x); u.cd -= dt; u.cdDam -= dt;
    if (k > u.tam) { u.x += dir * u.v * dt; u.dangLam = 'chay'; return; }
    if (u.cdDam <= 0) { u.cdDam = 6; this.sk.push({ k: 'dam', u }); for (const o of this.songTa()) if (Math.abs(o.x - u.x) < 5) this.sat(o, u.atk * .5, u); u.dangLam = 'danh'; u.tDong = this.t; return; }
    if (u.cd <= 0) { u.cd = u.cdMax; this.sat(m, u.atk, u); this.sk.push({ k: 'danh', u, m }); u.dangLam = 'danh'; u.tDong = this.t; }
    else if (this.t - (u.tDong ?? -9) < .6) u.dangLam = 'danh';
  }
  ketQua() {
    const sot = this.ta.filter(u => u.song && !u.nho).map(u => u.goc), chet = this.ta.filter(u => !u.song && !u.nho).map(u => u.goc), tr = this.dich.find(u => u.kieu === 'trum');
    return { thang: !!this.thang, rut: !!this.rutQuan, sot, chet, no: this.no, nang: this.nang, phepDung: this.phepDung, giay: this.t, mauTrum: tr ? Math.max(0, tr.hp / tr.hpMax) : null, hetGio: !!this.hetGio };
  }
}

// Trạng thái người chơi (lưu trên máy), kinh tế, cửa hàng, ghép sao, phép, và liên lạc với máy chủ.
import { TOC, TOC_THEO, TOC_THEO_CD, LOAI, O_CHO, SAO, BAC_NHAN, bacCua, GIA_ROLL, O_CUA, PHEP_CAU, NANG_TOI_DA, CAP_MIN, CAP_MAX, XP_MUA, GIA_XP, XP_VONG, KN_MAX, PRO_TU, TOI_TU, quanNgau, themXp, giaBan, capKn, knId, giaKn } from './luat.js';
import { hieu as amHieu } from './am-thanh.js';
const KHOA = 'cttt-v1', TOKEN = 'cttt-tk', ngau = a => a[Math.floor(Math.random() * a.length)];
export const S = { s: null };           // S.s = trạng thái hiện tại
let dem = 1; const moiId = () => 'q' + Date.now().toString(36) + (dem++);

export const trang = (ten, tenDn = '') => ({ ten, tenDn, vang: 14, cap: CAP_MIN, xp: 0, kn: {}, chuoi: 0, theKy: 1, vong: 1, no: 0, nang: 0, trumMau: 1, xong: false,
  doi: [], tran: Array(CAP_MIN).fill(null), cho: Array(O_CHO).fill(null), cua: [], tocChinh: null, phep: {}, phepMang: [null, null, null], dem: {}, nangLuc: 1000, q: {}, gan: {}, tk: { cay: 0, dung: 0, giay: 0 }, hang: [], daXemPhim: false, taoLuc: Date.now() });

// Mỗi tài khoản có một chỗ lưu riêng trên máy (theo tên đăng nhập). Chìa khóa đăng nhập (token) nằm ở TOKEN.
export function nap() { try { const d = JSON.parse(localStorage.getItem(KHOA) || 'null'); if (d?.tenDn && localStorage.getItem(TOKEN)) { const t = JSON.parse(localStorage.getItem(KHOA + ':' + d.tenDn) || 'null'); S.s = Object.assign(trang(d.ten || d.tenDn, d.tenDn), t || {}); if (d.ten) S.s.ten = d.ten; vaDuLieu(S.s); return S.s; } } catch {} return null; }
// Dữ liệu lưu từ bản trước được đổi sang luật mới: cấp = số ô trận cũ; trang bị (bản 1.9 - 1.10) đã bỏ nên quy ra vàng trả lại, thay bằng cấp kỹ năng
export function vaDuLieu(s) {
  if (s.cap == null) { s.cap = Math.max(CAP_MIN, Math.min(CAP_MAX, (s.tran || []).length || 4)); s.xp = 0; s.cua = []; }
  if ((s.cua || []).some(c => c && c.bac == null)) s.cua = [];
  s.cap = Math.max(CAP_MIN, Math.min(CAP_MAX, s.cap)); s.xp ||= 0; s.chuoi ||= 0; s.kn ||= {}; if (s.kho || s.vongCho !== undefined || (s.doi || []).some(u => u.tb)) { let n = 0; for (const id of [...(s.kho || []), ...(s.doi || []).flatMap(u => u.tb || [])]) n += String(id).includes('+') ? 5 : 2; for (const u of s.doi || []) delete u.tb; delete s.kho; delete s.vongCho; if (n) { s.vang = (s.vang || 0) + n; s.thongBaoDoi = `Trang bị đã được thay bằng cấp kỹ năng. Bạn nhận lại ${n} vàng cho số trang bị đang có: vào Kỹ năng để nâng cấp kỹ năng.`; } else s.thongBaoDoi = 'Trang bị đã được thay bằng cấp kỹ năng: vào Kỹ năng để nâng cấp và mở khóa kỹ năng Pro.'; }
  while (s.cho.length < O_CHO) s.cho.push(null);
  while (s.tran.length > s.cap) { const id = s.tran.pop(); if (!id) continue; const i = s.cho.indexOf(null); if (i >= 0) s.cho[i] = id; else s.cho.push(id); }   // quân thừa ô (lưu cũ hoặc hạ cấp) về ghế chờ
  while (s.tran.length < s.cap) s.tran.push(null); return s;
}
export function luu() { const s = S.s; if (!s || !s.tenDn) return; localStorage.setItem(KHOA, JSON.stringify({ tenDn: s.tenDn, ten: s.ten })); localStorage.setItem(KHOA + ':' + s.tenDn, JSON.stringify(s)); }
export async function dangXuat() { try { if (localStorage.getItem(TOKEN)) await goi('dang-xuat', {}); } catch {} localStorage.removeItem(KHOA); localStorage.removeItem(TOKEN); S.s = null; }
export function vaoGame(h) {      // h: kết quả đăng nhập/đăng ký từ máy chủ { token, tenDn, ten, ... }
  localStorage.setItem(TOKEN, h.token); const t = localStorage.getItem(KHOA + ':' + h.tenDn); S.s = Object.assign(trang(h.ten, h.tenDn), t ? JSON.parse(t) : {}); vaDuLieu(S.s); S.s.ten = h.ten; S.s.tenDn = h.tenDn; S.s.hs = h; S.s.nangLuc = h.nangLuc; luu(); return S.s;
}

// ----- thạo, quân -----
export function thao(cd) { const g = S.s.gan[cd] || []; if (g.length < 10) return 0; const a = g.reduce((x, y) => x + y, 0) / g.length; return a >= .9 ? 3 : a >= .75 ? 2 : a >= .6 ? 1 : 0; }
export const thaoToc = () => Object.fromEntries(TOC.map(t => [t.id, thao(t.cd)]));
export const quan = id => S.s.doi.find(u => u.id === id);
export const nTran = () => S.s.cap;   // số ô trận = cấp, như số quân tối đa trên bàn cờ của Đấu Trường Chân Lý
export function doiTran() { return S.s.tran.filter(Boolean).map(quan).filter(Boolean); }

export function themQuan(toc, loai, sao = 1, ct = 0) {
  const s = S.s, u = { id: moiId(), toc, loai, sao, ct }; const i = s.cho.indexOf(null); if (i < 0) return null; s.doi.push(u); s.cho[i] = u.id; return u;
}
export const SU_KIEN = [];   // các lần ghép sao vừa xảy ra, màn Chuẩn bị lấy ra để chiếu hiệu ứng
export const layGhep = () => SU_KIEN.splice(0);
export function ghep() {      // ba quân giống hệt (Tộc, loại, sao) hợp thành một quân sao cao hơn
  const s = S.s; let xong = false, lap = true;
  while (lap) { lap = false; const nhom = {}; for (const u of s.doi) if (u.sao < 3) (nhom[u.toc + '|' + u.loai + '|' + u.sao] ||= []).push(u);
    for (const k in nhom) { const g = nhom[k]; if (g.length < 3) continue; g.sort((a, b) => (b.ct || 0) - (a.ct || 0) || s.tran.includes(b.id) - s.tran.includes(a.id)); const [a, b, c] = g, ct = a.ct || 0; for (const x of [b, c]) { huyChoO(x.id); s.doi = s.doi.filter(o => o !== x); } a.sao++; a.ct = ct; xong = lap = true; SU_KIEN.push({ giu: a.id, bi: [b.id, c.id], sao: a.sao, toc: a.toc, loai: a.loai }); if (SU_KIEN.length > 12) SU_KIEN.shift(); break; } }
  return xong;
}
function huyChoO(id) { const s = S.s; for (const arr of [s.tran, s.cho]) { const i = arr.indexOf(id); if (i >= 0) arr[i] = null; } }
export function ban(id) { const s = S.s, u = quan(id); if (!u) return 0; const hoan = giaBan(u); huyChoO(id); s.doi = s.doi.filter(o => o !== u); s.vang += hoan; amHieu('ui_sell_unit'); return hoan; }
export function chuyen(id, den) {      // den: {k:'tran'|'cho', i}
  const s = S.s; if (!quan(id)) return false; const dich = s[den.k]; if (!dich || den.i >= dich.length) return false; const tu = huyViTri(id); const khac = dich[den.i]; dich[den.i] = id; if (khac) { const t = s[tu.k]; t[tu.i] = khac; } return true;
}
// xếp quân ở hàng chờ vào các ô trận còn trống, quân bậc cao và nhiều sao vào trước. Trả về số quân đã xếp
export function xepGiup() {
  const s = S.s, manh = u => BAC_NHAN[bacCua(u)] * SAO[u.sao - 1] * (1 + .05 * (u.ct || 0)), ds = s.cho.map(quan).filter(Boolean).sort((a, b) => manh(b) - manh(a)); let n = 0;
  for (let i = 0; i < s.tran.length && ds.length; i++) if (!s.tran[i]) { chuyen(ds.shift().id, { k: 'tran', i }); n++; }
  return n;
}
function huyViTri(id) { const s = S.s; for (const k of ['tran', 'cho']) { const i = s[k].indexOf(id); if (i >= 0) { s[k][i] = null; return { k, i }; } } return { k: 'cho', i: 0 }; }
// ---- chế độ thử (chỉ bật được ở localhost, xem main.js): đội 3 sao, vàng, phép, năng lượng đầy, quân không mất
export function thuXep() {
  moRong(); const s = S.s;
  for (const id of s.cho.slice()) { const i = s.tran.indexOf(null); if (!id || i < 0) continue; s.tran[i] = id; s.cho[s.cho.indexOf(id)] = null; }
}
export function thuLamDay() {
  const s = S.s; s.vang = Math.max(s.vang, 9999); s.nang = 300; s.no = 100;
  s.phepMang = [{ toc: 'nhiet', sao: 3 }, { toc: 'hat', sao: 3 }, { toc: 'nen', sao: 3 }]; thuXep();
}
export function thuBatDau() {      // ?thu=1: cấp tối đa, đội 3 sao có trang bị, có sẵn Kỵ Sĩ Rồng
  const s = S.s; s.thu = true; s.theKy = 1; s.vong = 1; s.trumMau = 1; s.cap = CAP_MAX; s.xp = 0; s.kn = { nen_do: 3, nhiet_tan: 4, hat_tan: 3, mol_tan: 2, cotap_ho: 3, trangthai_do: 2, tocdo_binh: 3, rong_ky: 2 }; s.doi = []; s.cho = Array(O_CHO).fill(null); s.tran = Array(nTran()).fill(null);
  for (const [toc, loai, sao] of [['rong', 'ky', 1], ['nen', 'do', 3], ['nhiet', 'tan', 3], ['hat', 'tan', 3], ['mol', 'tan', 3], ['cotap', 'ho', 3], ['trangthai', 'do', 3], ['tocdo', 'binh', 3]]) {
    const u = { id: moiId(), toc, loai, sao, ct: 4 }; s.doi.push(u); s.cho[s.cho.indexOf(null)] = u.id;
  }
  thuLamDay();
}
// Chế độ thử 2 (?thu=2, chỉ localhost): luật chơi thường, nhưng bắt đầu như người vừa giải xong một lượt Cày đề (ít vàng, 2 phép, 100 năng lượng) để thử vòng "cày đề, mua quân, ra trận, cày lần nữa".
export function thuSauCay() {
  const s = S.s; s.thu = false; s.thuSau = true; s.theKy = 1; s.vong = 1; s.trumMau = 1; s.xong = false; s.cap = CAP_MIN; s.xp = 0; s.kn = {}; s.chuoi = 0; s.doi = []; s.cho = Array(O_CHO).fill(null); s.tran = Array(nTran()).fill(null); s.vang = 42; s.nang = 100; s.no = 0; s.phep = {}; s.phepMang = [null, null, null];
  themPhep('nhiet', 1, 2); themPhep('hat', 1, 1); s.tk = { cay: 10, dung: 7, giay: 300 }; s.gan = { boyle: [1, 1, 0, 1, 1, 0, 1, 1, 0, 0] }; s.cua = []; lamMoiCua();
}
export function moRong() { const s = S.s, n = nTran(); while (s.tran.length < n) s.tran.push(null); }

// ----- cấp, XP -----
export const demQuan = (toc, loai) => S.s.doi.reduce((a, u) => a + (u.toc === toc && u.loai === loai ? 3 ** (u.sao - 1) : 0), 0);   // số bản đã có, quy ra 1 sao: rút khỏi kho chung
export function muaXp() {
  const s = S.s; if (s.cap >= CAP_MAX) return { er: 'Bạn đã đạt cấp tối đa' }; if (s.vang < GIA_XP) return { er: 'Không đủ vàng để mua kinh nghiệm' };
  s.vang -= GIA_XP; const len = themXp(s, XP_MUA); moRong(); return { len };
}
export function xpVong() { const len = themXp(S.s, XP_VONG); moRong(); return len; }    // kinh nghiệm tự đến sau mỗi vòng

// ----- cửa hàng: tỉ lệ ra quân bậc 1-5 (và 7) phụ thuộc cấp; mỗi quân có số bản giới hạn trong kho chung -----
export function lamMoiCua() {
  const s = S.s, ds = [], dem = (t, l) => demQuan(t, l) + ds.filter(c => c && c.toc === t && c.loai === l).length;
  for (let i = 0; i < O_CUA; i++) { const q = quanNgau(s.cap, dem, s.tocChinh); ds.push(q ? { toc: q.toc, loai: q.loai, bac: q.bac, gia: q.bac } : null); } s.cua = ds;
}
export function quay() { const s = S.s; if (s.vang < GIA_ROLL) return false; s.vang -= GIA_ROLL; lamMoiCua(); return true; }
// Mua như Đấu Trường Chân Lý: hàng chờ còn chỗ thì mua từng quân. Hàng chờ đầy vẫn mua được nếu mua xong là đủ 3 quân 1 sao để ghép:
// có sẵn 2 quân thì mua 1, có sẵn 1 quân thì mua luôn cả 2 quân giống hệt đang bày. Quân mới nhập thẳng vào quân đang có nên không cần chỗ.
export function cachMua(i) {   // { ds: các ô cửa hàng sẽ mua, gia: tổng vàng, sao: số sao đạt được nếu ghép (0: không ghép), het: hàng chờ đầy và không ghép được, er: lý do không mua được }
  const s = S.s, c = s.cua[i]; if (!c) return { ds: [], gia: 0, sao: 0, er: 'Ô này đã trống' };
  const dem = n => s.doi.filter(u => u.toc === c.toc && u.loai === c.loai && u.sao === n).length, co = dem(1), day = !s.cho.includes(null), ds = [i];
  if (day) s.cua.forEach((x, j) => { if (j !== i && x && x.toc === c.toc && x.loai === c.loai && co + ds.length < 3) ds.push(j); });
  const du = co > 0 && co + ds.length >= 3, het = day && !du; if (het) ds.length = 1;
  const gia = c.gia * ds.length, sao = du ? (dem(2) >= 2 ? 3 : 2) : 0; let er = '';
  if (c.bac === 7 && demQuan(c.toc, c.loai) >= 1) er = 'Bạn đã có Kỵ Sĩ Rồng';
  else if (het) er = co ? 'Hàng chờ đã đầy. Bạn mới có 1 quân này, cửa hàng phải bày đủ 2 quân nữa thì mới mua để ghép được' : 'Hàng chờ đã đầy: hãy đưa quân ra trận hoặc bán bớt';
  else if (s.vang < gia) er = ds.length > 1 ? `Hàng chờ đầy nên phải mua đủ ${ds.length} quân để ghép: cần ${gia} vàng` : 'Không đủ vàng';
  return { ds, gia, sao, het, er };
}
export function mua(i) {
  const s = S.s, m = cachMua(i); if (m.er) return m.er;
  for (const j of m.ds) { const c = s.cua[j]; s.vang -= c.gia; s.cua[j] = null; if (!themQuan(c.toc, c.loai)) s.doi.push({ id: moiId(), toc: c.toc, loai: c.loai, sao: 1, ct: 0 }); }   // hết chỗ thì quân mới chỉ tồn tại tới lúc ghép ngay dưới đây
  ghep(); return '';
}

// ----- kỹ năng: mỗi kỹ năng (Tộc x vai) có cấp 1-4, nâng bằng vàng; mọi quân cùng Tộc và vai dùng chung cấp, bán quân đi cấp vẫn giữ -----
export const capKnNay = (toc, loai) => capKn(S.s.kn, toc, loai);
export const coQuan = (toc, loai) => S.s.doi.some(u => u.toc === toc && u.loai === loai);
export function nangKn(toc, loai) {
  const s = S.s, lv = capKn(s.kn, toc, loai); if (lv >= KN_MAX) return { er: 'Kỹ năng đã đạt cấp tối đa' };
  if (!coQuan(toc, loai)) return { er: 'Bạn chưa có quân này, hãy mua quân ở cửa hàng trước' };
  const gia = giaKn(toc, loai, lv + 1); if (s.vang < gia) return { er: `Chưa đủ vàng: cần ${gia}, bạn có ${Math.floor(s.vang)}`, thieu: gia - Math.floor(s.vang) };
  s.vang -= gia; (s.kn ||= {})[knId(toc, loai)] = lv + 1; return { lv: lv + 1, gia, pro: lv + 1 === PRO_TU, toi: lv + 1 === TOI_TU };
}
// các kỹ năng của quân đang có, kèm cấp: màn Kỹ năng và gợi ý dùng
export function dsKnCo() { const m = new Map(); for (const u of S.s.doi) { const k = knId(u.toc, u.loai); if (!m.has(k)) m.set(k, { toc: u.toc, loai: u.loai, lv: capKn(S.s.kn, u.toc, u.loai), n: 0, tran: 0 }); const o = m.get(k); o.n++; if (S.s.tran.includes(u.id)) o.tran++; } return [...m.values()]; }

// ----- phép bổ trợ -----
export function themPhep(toc, sao = 1, n = 1) { const p = S.s.phep[toc] ||= { 1: 0, 2: 0, 3: 0 }; p[sao] += n; ghepPhep(toc); }
export function ghepPhep(toc) { const p = S.s.phep[toc]; if (!p) return; for (const sao of [1, 2]) while (p[sao] >= 3) { p[sao] -= 3; p[sao + 1]++; } }
export const tongPhep = () => { const o = []; for (const t of TOC) { const p = S.s.phep[t.id]; if (p) for (const sao of [1, 2, 3]) if (p[sao] > 0) o.push({ toc: t.id, sao, n: p[sao] }); } return o; };
export function mangPhep(slot, toc, sao) {       // đưa phép vào ô mang; trả lại ô cũ về kho
  const s = S.s, cu = s.phepMang[slot]; if (cu) { s.phep[cu.toc][cu.sao]++; s.phepMang[slot] = null; } if (!toc) return true; const p = s.phep[toc]; if (!p || p[sao] < 1) return false; p[sao]--; s.phepMang[slot] = { toc, sao }; return true;
}

// ----- thưởng khi giải câu hỏi -----
export function thuongCau(q, ket) {        // ket: {d: 0..1, tg: dùng trợ giúp, s: giây, thi}
  const s = S.s, h = s.q[q.id] ||= { n: 0, dung: 0, t: 0 }, lan = h.n; h.n++; const d = ket.d; h.c = d >= .99 ? 1 : 0; if (h.c) h.dung++; h.t = Date.now();      // c: lần gần nhất đúng hay sai, mục lục dùng
  const g = (s.gan[q.chuDe] ||= []); g.push(d); if (g.length > 20) g.shift(); s.tk.cay++; s.tk.dung += d; s.tk.giay += ket.s;
  if (ket.thi) return { vang: 0, phep: 0, nang: 0 };
  const diem = [1, 2, 4, 7][q.bac - 1], nhanh = ket.s < [20, 40, 70, 110][q.bac - 1] * .4 ? 1.2 : 1, lai = lan === 0 ? 1 : h.dung > 1 ? .3 : .5;
  const vang = Math.round(diem * d * (ket.tg ? .5 : 1) * lai * nhanh * 10) / 10; s.vang += vang; let phep = 0, nang = 0;
  if (d >= .5 && !ket.tg) { const k = q.chuDe; s.dem[k] = (s.dem[k] || 0) + (d >= .99 ? 1 : .5); while (s.dem[k] >= PHEP_CAU) { s.dem[k] -= PHEP_CAU; themPhep(TOC_THEO_CD[k].id, 1, 1); phep++; } if (d >= .99 && q.bac >= 3) { nang = q.bac === 3 ? 10 : 20; s.nang = Math.min(NANG_TOI_DA, s.nang + nang); } }
  return { vang, phep, nang };
}

// ----- máy chủ -----
async function goi(duong, than) {
  const tk = localStorage.getItem(TOKEN), r = await fetch('/api/' + duong, { method: than ? 'POST' : 'GET', headers: { ...(than ? { 'content-type': 'application/json' } : {}), ...(tk ? { authorization: 'Bearer ' + tk } : {}) }, body: than ? JSON.stringify(than) : undefined });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.loi || 'Lỗi máy chủ'), { ma: r.status, truong: d.truong }); return d;
}
export const api = { xepHang: k => goi('xep-hang?sapXep=' + (k || 'nangLuc')), nguoi: t => goi('nguoi?ten=' + encodeURIComponent(t)), toi: () => goi('toi'), dangKy: d => goi('dang-ky', d), dangNhap: d => goi('dang-nhap', d), doiTen: ten => goi('doi-ten', { ten }), doiMatKhau: (cu, moi) => goi('doi-mat-khau', { cu, moi }) };
export async function gui(phan) {          // gửi kết quả lên máy chủ; lỗi mạng thì xếp hàng gửi lại
  const s = S.s; s.hang.push(phan); luu(); const con = []; let hs = null;
  for (const p of s.hang) { try { hs = await goi('luu', p); } catch (e) { if (e.ma === 401) S.hetPhien = true; if (e.ma && e.ma < 500 && e.ma !== 401) continue; con.push(p); } }
  s.hang = con; if (hs) { s.nangLuc = hs.nangLuc; s.hs = hs; } luu(); return hs;
}

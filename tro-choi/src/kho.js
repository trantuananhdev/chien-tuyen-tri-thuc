// Trạng thái người chơi (lưu trên máy), kinh tế, cửa hàng, ghép sao, phép, và liên lạc với máy chủ.
import { HT, TP, TOC, TOC_THEO, TOC_THEO_CD, LOAI, O_CHO, GIA_ROLL, O_CUA, O_TB, PHEP_CAU, NANG_TOI_DA, CAP_MIN, CAP_MAX, XP_MUA, GIA_XP, XP_VONG, quanNgau, themXp, giaBan, laThanhPham, ghepTb, tbRoi, VONG_CHO, diemTb, DIEM_HOP } from './luat.js';
import { hieu as amHieu } from './am-thanh.js';
const KHOA = 'cttt-v1', TOKEN = 'cttt-tk', ngau = a => a[Math.floor(Math.random() * a.length)];
export const S = { s: null };           // S.s = trạng thái hiện tại
let dem = 1; const moiId = () => 'q' + Date.now().toString(36) + (dem++);

export const trang = (ten, tenDn = '') => ({ ten, tenDn, vang: 14, cap: CAP_MIN, xp: 0, kho: [], chuoi: 0, vongCho: null, theKy: 1, vong: 1, no: 0, nang: 0, trumMau: 1, xong: false,
  doi: [], tran: Array(CAP_MIN).fill(null), cho: Array(O_CHO).fill(null), cua: [], tocChinh: null, phep: {}, phepMang: [null, null, null], dem: {}, nangLuc: 1000, q: {}, gan: {}, tk: { cay: 0, dung: 0, giay: 0 }, hang: [], daXemPhim: false, taoLuc: Date.now() });

// Mỗi tài khoản có một chỗ lưu riêng trên máy (theo tên đăng nhập). Chìa khóa đăng nhập (token) nằm ở TOKEN.
export function nap() { try { const d = JSON.parse(localStorage.getItem(KHOA) || 'null'); if (d?.tenDn && localStorage.getItem(TOKEN)) { const t = JSON.parse(localStorage.getItem(KHOA + ':' + d.tenDn) || 'null'); S.s = Object.assign(trang(d.ten || d.tenDn, d.tenDn), t || {}); if (d.ten) S.s.ten = d.ten; vaDuLieu(S.s); return S.s; } } catch {} return null; }
// Dữ liệu lưu từ bản trước (ô trận theo thế kỷ, chưa có cấp/trang bị) được đổi sang luật mới: cấp = số ô trận cũ, quân chưa có trang bị
export function vaDuLieu(s) {
  if (s.cap == null) { s.cap = Math.max(CAP_MIN, Math.min(CAP_MAX, (s.tran || []).length || 4)); s.xp = 0; s.cua = []; }
  if ((s.cua || []).some(c => c && c.bac == null)) s.cua = [];
  s.cap = Math.max(CAP_MIN, Math.min(CAP_MAX, s.cap)); s.xp ||= 0; s.kho ||= []; s.chuoi ||= 0; if (s.vongCho === undefined) s.vongCho = null; for (const u of s.doi || []) u.tb ||= [];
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
  const s = S.s, u = { id: moiId(), toc, loai, sao, ct, tb: [] }; const i = s.cho.indexOf(null); if (i < 0) return null; s.doi.push(u); s.cho[i] = u.id; return u;
}
export const SU_KIEN = [];   // các lần ghép sao vừa xảy ra, màn Chuẩn bị lấy ra để chiếu hiệu ứng
export const layGhep = () => SU_KIEN.splice(0);
export function ghep() {      // ba quân giống hệt (Tộc, loại, sao) hợp thành một quân sao cao hơn
  const s = S.s; let xong = false, lap = true;
  while (lap) { lap = false; const nhom = {}; for (const u of s.doi) if (u.sao < 3) (nhom[u.toc + '|' + u.loai + '|' + u.sao] ||= []).push(u);
    for (const k in nhom) { const g = nhom[k]; if (g.length < 3) continue; g.sort((a, b) => (b.ct || 0) - (a.ct || 0)); const [a, b, c] = g, ct = a.ct || 0; for (const x of [b, c]) { traTb(x); huyChoO(x.id); s.doi = s.doi.filter(o => o !== x); } a.sao++; a.ct = ct; xong = lap = true; SU_KIEN.push({ giu: a.id, bi: [b.id, c.id], sao: a.sao, toc: a.toc, loai: a.loai }); if (SU_KIEN.length > 12) SU_KIEN.shift(); break; } }
  return xong;
}
function huyChoO(id) { const s = S.s; for (const arr of [s.tran, s.cho]) { const i = arr.indexOf(id); if (i >= 0) arr[i] = null; } }
export function ban(id) { const s = S.s, u = quan(id); if (!u) return 0; const hoan = giaBan(u); traTb(u); huyChoO(id); s.doi = s.doi.filter(o => o !== u); s.vang += hoan; amHieu('ui_sell_unit'); return hoan; }
export function chuyen(id, den) {      // den: {k:'tran'|'cho', i}
  const s = S.s; if (!quan(id)) return false; const dich = s[den.k]; if (!dich || den.i >= dich.length) return false; const tu = huyViTri(id); const khac = dich[den.i]; dich[den.i] = id; if (khac) { const t = s[tu.k]; t[tu.i] = khac; } return true;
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
  const s = S.s; s.thu = true; s.theKy = 1; s.vong = 1; s.trumMau = 1; s.cap = CAP_MAX; s.xp = 0; s.vongCho = null; s.doi = []; s.cho = Array(O_CHO).fill(null); s.tran = Array(nTran()).fill(null);
  for (const [toc, loai, sao] of [['rong', 'ky', 1], ['nen', 'do', 3], ['nhiet', 'tan', 3], ['hat', 'tan', 3], ['mol', 'tan', 3], ['cotap', 'ho', 3], ['trangthai', 'do', 3], ['tocdo', 'binh', 3]]) {
    const u = { id: moiId(), toc, loai, sao, ct: 4, tb: [] }; s.doi.push(u); s.cho[s.cho.indexOf(null)] = u.id;
  }
  s.kho = ['pit+pit', 'bin+van', 'nhk+nhk', 'acq+pit', 'pit', 'van']; thuLamDay();
}
// Chế độ thử 2 (?thu=2, chỉ localhost): luật chơi thường, nhưng bắt đầu như người vừa giải xong một lượt Cày đề (ít vàng, 2 phép, 100 năng lượng) để thử vòng "cày đề, mua quân, ra trận, cày lần nữa".
export function thuSauCay() {
  const s = S.s; s.thu = false; s.thuSau = true; s.theKy = 1; s.vong = 1; s.trumMau = 1; s.xong = false; s.cap = CAP_MIN; s.xp = 0; s.kho = []; s.chuoi = 0; s.vongCho = null; s.doi = []; s.cho = Array(O_CHO).fill(null); s.tran = Array(nTran()).fill(null); s.vang = 42; s.nang = 100; s.no = 0; s.phep = {}; s.phepMang = [null, null, null];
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
export function mua(i) { const s = S.s, c = s.cua[i]; if (!c) return 'Ô này đã trống'; if (s.vang < c.gia) return 'Không đủ vàng'; if (s.cho.indexOf(null) < 0) return 'Hàng chờ đã đầy: hãy đưa quân ra trận hoặc bán bớt'; if (c.bac === 7 && demQuan(c.toc, c.loai) >= 1) return 'Bạn đã có Kỵ Sĩ Rồng'; s.vang -= c.gia; themQuan(c.toc, c.loai); s.cua[i] = null; ghep(); return ''; }

// ----- trang bị: thành phần ghép đôi thành thành phẩm, mỗi quân mang tối đa O_TB món -----
export function traTb(u) { const s = S.s; if (u.tb?.length) { s.kho.push(...u.tb); u.tb = []; } }
export function lapTb(i, uid) {         // lắp món thứ i trong kho lên quân; hai thành phần trên cùng một quân tự ghép thành thành phẩm
  const s = S.s, id = s.kho[i], u = quan(uid); if (!id || !u) return { er: 'Không tìm thấy trang bị hoặc quân' }; u.tb ||= [];
  if (!laThanhPham(id)) { const k = u.tb.findIndex(x => !laThanhPham(x)); if (k >= 0) { const moi = ghepTb(u.tb[k], id); u.tb.splice(k, 1, moi); s.kho.splice(i, 1); return { ghep: moi }; } }
  if (u.tb.length >= O_TB) return { er: `Quân này đã mang đủ ${O_TB} trang bị` }; u.tb.push(id); s.kho.splice(i, 1); return {};
}
export function goTb(uid, k) { const s = S.s, u = quan(uid); if (!u || !u.tb?.[k]) return false; s.kho.push(u.tb.splice(k, 1)[0]); return true; }
// ---- lắp, đổi, tháo thông minh ----
// danhGiaLap: nếu đặt món id lên quân u thì chuyện gì xảy ra? kieu: 'ghep' (ghép với thành phần đang mang), 'lap' (còn chỗ), 'thay' (đầy, món này hợp hơn nên thay món kém nhất), 'day' (đầy và không có món nào đáng thay)
export function danhGiaLap(u, id) {
  const tb = u.tb || [], hop = diemTb(u.loai, id);
  if (!laThanhPham(id)) { let tot = null; for (const x of tb) if (!laThanhPham(x)) { const moi = ghepTb(x, id), d = diemTb(u.loai, moi) + .5; if (!tot || d > tot.diem) tot = { kieu: 'ghep', moi, bo: x, diem: d, hop }; } if (tot) return tot; }   // ghép với thành phần cho ra thành phẩm hợp vai nhất
  if (tb.length < O_TB) return { kieu: 'lap', diem: hop - tb.length * .5, hop };   // trừ nhẹ theo số món đang mang để trang bị dàn đều cho các quân
  let yeu = 0; tb.forEach((x, k) => { if (diemTb(u.loai, x) < diemTb(u.loai, tb[yeu])) yeu = k; });
  if (hop > diemTb(u.loai, tb[yeu]) + .5) return { kieu: 'thay', bo: tb[yeu], k: yeu, diem: hop - diemTb(u.loai, tb[yeu]), hop };
  return { kieu: 'day', diem: -Infinity, hop };
}
// lapTm: lắp món từ kho ({kho: i}) hoặc từ một quân khác ({quan: uid, k}) lên quân uid. Đầy chỗ mà món này hợp hơn thì thay món kém nhất; món bị thay về đúng chỗ món mới vừa rời (kho hoặc quân kia), tức là đổi chỗ
export function lapTm(nguon, uid) {
  const s = S.s, u = quan(uid); if (!u) return { er: 'Không tìm thấy quân' }; u.tb ||= [];
  const b = nguon.quan != null ? quan(nguon.quan) : null; if (nguon.quan != null && !b) return { er: 'Không tìm thấy quân nguồn' }; if (b === u) return { er: 'Món này đang ở trên quân này rồi' };
  const id = b ? b.tb?.[nguon.k] : s.kho[nguon.kho]; if (!id) return { er: 'Không tìm thấy trang bị' };
  const d = danhGiaLap(u, id); if (d.kieu === 'day') return { er: `Quân này đã mang đủ ${O_TB} món và không món nào đáng thay bằng ${donTbTen(id)}. Hãy gỡ bớt trước` };
  if (b) b.tb.splice(nguon.k, 1); else s.kho.splice(nguon.kho, 1);
  if (d.kieu === 'ghep') { u.tb.splice(u.tb.indexOf(d.bo), 1, d.moi); return { ghep: d.moi }; }
  if (d.kieu === 'lap') { u.tb.push(id); return { id }; }
  const bi = u.tb.splice(d.k, 1, id)[0]; (b ? b.tb : s.kho).push(bi); return { id, thay: bi, ve: b ? b.id : 'kho' };
}
const donTbTen = id => (laThanhPham(id) ? HT[id] : TP[id]).ten;
// goiYQuan: món trong kho hợp nhất với quân u (chỉ khi thật sự hợp vai); trả về chỉ số trong kho hoặc -1
export function goiYQuan(u) { let tot = -1, dTot = -Infinity; S.s.kho.forEach((id, i) => { const d = danhGiaLap(u, id); if (d.kieu !== 'day' && d.kieu !== 'thay' && d.hop >= DIEM_HOP && d.diem > dTot) { dTot = d.diem; tot = i; } }); return tot; }
export function goHetDoi() { let n = 0; for (const u of S.s.doi) n += u.tb?.length || 0, traTb(u); return n; }
// tuLap: dàn các món trong kho lên đội ra trận theo độ hợp vai: món mạnh nhất vào quân hợp nhất, ưu tiên ghép thành phần, dàn đều để một quân không ôm hết
export function tuLap() {
  const s = S.s, doi = doiTran(); if (!doi.length) return { er: 'Chưa có quân nào ra trận' }; let lap = 0, ghep = 0, thay = 0;
  for (let vong = 0; vong < 60 && s.kho.length; vong++) {
    let tot = null; s.kho.forEach((id, i) => { for (const u of doi) { const d = danhGiaLap(u, id); if (d.kieu === 'day' || d.kieu === 'thay' || d.hop < DIEM_HOP) continue; if (!tot || d.diem > tot.d) tot = { i, uid: u.id, d: d.diem }; } });
    if (!tot) break; const r = lapTm({ kho: tot.i }, tot.uid); if (r.er) break; r.ghep ? ghep++ : lap++;
  }
  return { lap, ghep, con: s.kho.length };
}
// hoàn tác: chụp toàn bộ trang bị (kho và từng quân); chỉ khôi phục được nếu tổng số món vẫn khớp (tức đội hình chưa đổi bằng bán, ghép sao hay nhận thêm)
export const chupTb = () => JSON.stringify({ kho: S.s.kho, q: Object.fromEntries(S.s.doi.map(u => [u.id, u.tb || []])) });
const tatCaTb = (kho, q) => [...kho, ...Object.values(q).flat()].flatMap(id => id.split('+')).sort().join(',');   // so theo thành phần: ghép hai món thành một thì tổng thành phần vẫn như cũ
export function khoiPhucTb(snap) {
  const s = S.s, o = JSON.parse(snap), nay = tatCaTb(s.kho, Object.fromEntries(s.doi.map(u => [u.id, u.tb || []])));
  if (tatCaTb(o.kho, o.q) !== nay || Object.keys(o.q).some(id => !quan(id))) return false;
  s.kho = o.kho; for (const u of s.doi) u.tb = o.q[u.id] || []; return true;
}
export function ghepKho(i, j) {         // hai thành phần trong kho ghép thành một thành phẩm
  const s = S.s, a = s.kho[i], b = s.kho[j]; if (i === j || !a || !b || laThanhPham(a) || laThanhPham(b)) return { er: 'Chỉ ghép được hai thành phần với nhau' };
  const moi = ghepTb(a, b); s.kho = s.kho.filter((_, x) => x !== i && x !== j); s.kho.push(moi); return { ghep: moi };
}

// ----- vòng đi chợ: trước vòng 2, 4 và Trùm, chọn 1 trang bị ngẫu nhiên nhưng hợp với vai các quân đang có -----
export function taoVongCho() {
  const s = S.s, c = VONG_CHO[s.vong]; if (!c) return null; const nguon = doiTran().length ? doiTran() : s.doi, ds = new Set();
  for (let g = 0; ds.size < c.n && g < 80; g++) ds.add(tbRoi(nguon, c.loai === 'ht'));
  return s.vongCho = { vong: s.vong, theKy: s.theKy, ten: c.ten, mo: c.mo, loai: c.loai, ds: [...ds] };
}
export function chonVongCho(i) { const s = S.s, v = s.vongCho; if (!v || !v.ds[i]) return null; s.kho.push(v.ds[i]); s.vongCho = null; return v.ds[i]; }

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

// Màn hình và luồng chơi: vào game -> chính -> cày đề / chuẩn bị / ra trận / thi thử -> bảng xếp hạng, hồ sơ.
import { TOC, TOC_THEO, TOC_THEO_CD, LOAI, TEN_KY, TEN_BAC, GIA_ROLL, HANG, GIAY_BAC, NO_TOI_DA, NO_HAT, NO_PHAO, CAP_MAX, TI_LE, TI_LE_7, XP_CAN, XP_VONG, GIA_XP, MAU_BAC, MANA, CONG_HUONG, kyNang, moSt, tinhCongHuong, TP, VONG_CHO, bacCua, giaBan, tinhThuong, donTb, ghepTb, laThanhPham, DIEM_HOP } from './luat.js';
import { S, nap, luu, vaoGame, dangXuat, thao, thaoToc, quan, doiTran, nTran, ghep, ban, chuyen, moRong, thuBatDau, thuLamDay, thuSauCay, lamMoiCua, quay, mua, mangPhep, tongPhep, gui, api, themQuan, themPhep, layGhep, muaXp, xpVong, lapTb, goTb, ghepKho, traTb, taoVongCho, chonVongCho, lapTm, danhGiaLap, goiYQuan, goHetDoi, tuLap, chupTb, khoiPhucTb } from './kho.js';
import { e, chonCau, chayPhien, tongKet, goiPhien, xao } from './cauhoi.js';
import { Tran, dungDoi, quanDich } from './tran.js';
import * as C from './canh.js';
import { nhac, dieu, hieu as amHieu, caiDat, datCai, nap_truoc, napCanh, amDai, _am } from './am-thanh.js';
import { manVao, moCaiDat, amThanhHtml, ganAmThanh, ICON } from './cai-dat.js';
import { bieuSkill, bieuVai, huyHieu, quaCau, saoH, chanDung, mauKhung, bieuTb } from './bieu-tuong.js';
import { theLeHtml, ganTheLe } from './the-le.js';
import { chayGhep } from './ghep-sao.js';
import { tienDo, chonMuc, mucLucHtml, ganMucLuc, daiMucHtml, benMucHtml, nhichHtml } from './muc-luc.js';
import { khungBxh, ganBxh, hoSoHtml, ganHoSo } from './bxh.js';

const gd = document.getElementById('gd'), $ = (s, r = gd) => r.querySelector(s), $$ = (s, r = gd) => [...r.querySelectorAll(s)];
let BANK = [], CD = {}, MUC = [], dongTran = null;
const fmt = n => Math.round(n * 10) / 10, pc = (a, b) => b ? Math.round(a / b * 100) : 0, gio = s => s >= 60 ? Math.floor(s / 60) + ' phút ' + Math.round(s % 60) + ' giây' : Math.round(s) + ' giây';
export function thongBao(t, mau = '#fff', ms = 2200) { const d = document.createElement('div'); d.className = 'tbao-d'; d.style.borderColor = mau; d.innerHTML = e(t); document.getElementById('tbao').append(d); setTimeout(() => d.remove(), ms); }
const sao = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const mauToc = id => TOC_THEO[id].mau;

async function khoiDong() {
  const doiAm = () => datCai('tat', !caiDat().tat);
  addEventListener('keydown', ev => { if ((ev.key === 'm' || ev.key === 'M') && !['INPUT', 'TEXTAREA', 'SELECT'].includes(ev.target.tagName)) doiAm(); });
  addEventListener('cttt-am', () => { const b = document.getElementById('h-am'); if (b) { b.innerHTML = caiDat().tat ? ICON.loaTat : ICON.loa; b.setAttribute('aria-pressed', caiDat().tat); } });
  document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b && !b.disabled && !b.closest('.tran-dau') && !b.closest('#tam-hop') && !b.closest('.cua-the') && b.id !== 'h-am') amHieu('ui_click'); });
  let troCu = null; document.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse') return; const t = ev.target.closest?.('.cua-the:not(.trong), .the, .sk'); if (t && t !== troCu && !t.closest('.tran-dau')) amHieu('ui_hover'); troCu = t; });
  nap_truoc('ui_click', 'ui_hover', 'ui_buy_unit', 'ui_sell_unit', 'ui_reroll', 'gp_unit_pickup', 'gp_unit_drop', 'gp_merge_charge', 'gp_merge_2star', 'gp_merge_3star', 'gp_answer_correct', 'gp_answer_wrong');
  C.khoiTao(document.getElementById('goc'));
  const j = await fetch('cau-hoi.json').then(r => r.json()); BANK = j.cauHoi; CD = j.chuDe; MUC = j.mucLuc;
  if (nap()) {
    if (THU === '1') { thuBatDau(); luu(); } else if (THU === '2') { thuSauCay(); luu(); } else if (THU === '0') { S.s.thu = false; S.s.thuSau = false; luu(); }
    moRong(); chinh();
    api.toi().then(h => { S.s.hs = h; S.s.nangLuc = h.nangLuc; S.s.ten = h.ten; luu(); }).catch(async er => { if (er.ma === 401) { await dangXuat(); vao('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.', 'dn'); } });
  } else vao();
}

// ---------------- vào game: đăng nhập, đăng ký ----------------
function vao(loi = '', tab) {
  nhac('menu'); C.dungDoi([]); gd.className = 'man vao';
  manVao(gd, { loi, tab, thongBao, daVao: async (h, moi) => {
    vaoGame(h); if (THU === '1') thuBatDau(); else if (THU === '2') thuSauCay(); moRong(); if (!S.s.cua.length) lamMoiCua(); luu(); chinh();
    if (S.s.thu || S.s.thuSau) thongBao('Chế độ thử đã bật: bạn bắt đầu như người vừa giải xong một lượt Cày đề.', '#ffd24a', 4500); else if (moi) thongBao(`Chào mừng ${h.ten}! Bạn có sẵn ${Math.floor(S.s.vang)} vàng: vào Chuẩn bị đội mua quân đầu tiên, rồi Cày đề để kiếm thêm.`, '#6ff0a4', 4500); else thongBao('Chào mừng trở lại, ' + h.ten, '#6ff0a4');
  } });
}
const moCai = () => moCaiDat({ thongBao, xemPhim: () => phim(), ra: async () => { await dangXuat(); vao('', 'dn'); }, thu: !!(S.s.thu || S.s.thuSau), capNhatTen: () => $$('.ten-ng', document).forEach(x => x.textContent = S.s.ten) });

// ---------------- khung chung ----------------
const re = () => 1;   // quân rẻ nhất là bậc 1, giá 1 vàng
const dau = ten => { const s = S.s; return `<header class="dau"><div class="dau-t">${ten !== 'chinh' ? '<button class="nho lui" data-a="chinh">‹ Trang chính</button>' : ''}<button class="logo" data-a="chinh" aria-label="Về trang chính">CTTT</button></div>
  <div class="dau-g"><span class="tien" title="Vàng dùng để mua quân">🪙 ${Math.floor(s.vang)}</span><span class="tien" title="Năng lượng Hóa thân: cần 100 để Hóa thân">⚡ ${s.nang}</span></div>
  <nav class="dau-n"><button class="bxh-nut" data-a="theLe" title="Thể lệ: quân, cấp, trang bị, tiền, kỹ năng"${ten === 'tl' ? ' aria-current="page"' : ''}>${ICON.cuon}<b>Thể lệ</b></button><button class="bxh-nut" data-a="mucLuc" title="Mục lục ôn tập: đang ôn tới đâu"${ten === 'ml' ? ' aria-current="page"' : ''}>${ICON.sach}<b>Mục lục</b></button><button class="bxh-nut" data-a="xepHang" title="Bảng xếp hạng: người chơi và số liệu giải đề"${ten === 'xh' ? ' aria-current="page"' : ''}>${ICON.cup}<b>BXH</b></button></nav>
  <div class="dau-p">${s.thu || s.thuSau ? `<span class="thu-tag" title="Chỉ có ở localhost">${s.thu ? 'CHẾ ĐỘ THỬ' : 'THỬ: SAU LƯỢT CÀY ĐỀ'}</span>` : ''}<button class="ng-chip" data-a="hoSo" title="Xem hồ sơ của bạn"><b class="ten-ng">${e(s.ten)}</b><span class="hang">${HANG(s.nangLuc)} · ${Math.round(s.nangLuc)}</span></button><button class="bieu" id="h-am" aria-label="Bật hoặc tắt âm thanh (phím M)" title="Bật/tắt âm thanh (M)" aria-pressed="${caiDat().tat}">${caiDat().tat ? ICON.loaTat : ICON.loa}</button><button class="bieu" id="h-cd" aria-label="Cài đặt" title="Cài đặt">${ICON.banh}</button></div></header>`; };
const THU = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('thu') : null;   // ?thu=1 bật, ?thu=0 tắt chế độ thử
const NHAC_MAN = { cay: 'menu', chinh: 'menu', chuanbi: 'chuan-bi', vcho: 'chuan-bi', tl: 'menu', hs: 'menu', xh: 'xep-hang', ket: false, giai: false };
function man(ten, html, lop = '') { { const nm = ten in NHAC_MAN ? NHAC_MAN[ten] : 'menu'; if (nm) nhac(nm); } gd.className = 'man ' + ten + ' ' + lop; gd.innerHTML = dau(ten) + html; scrollTo(0, 0); gd.scrollTop = 0; $$('[data-a]').forEach(b => b.onclick = () => ({ chinh, cay: () => cay(b.dataset.cd || null), chuanBi, thi, mucLuc, xepHang, hoSo: () => hoSo(S.s.ten), tran: vaoTranDau, phim, theLe: () => theLe(), vongCho }[b.dataset.a]?.())); $('#h-am').onclick = () => datCai('tat', !caiDat().tat); $('#h-cd').onclick = moCai; }
async function nenDoi() { const ds = doiTran().map(u => ({ toc: u.toc, loai: u.loai, sao: u.sao })); await C.dungDoi(ds); }

// ---------------- trang chính ----------------
function goiYTiep() {      // việc nên làm tiếp: đọc trạng thái người chơi rồi chỉ ra một bước hợp lý nhất
  const s = S.s, dt = doiTran(), nt = nTran(), cho = s.cho.filter(Boolean).length, cuaRe = Math.min(1e9, ...s.cua.filter(Boolean).map(c => c.gia));
  const toc = TOC.map(t => { const g = s.gan[t.cd] || [], tl = g.length ? g.reduce((a, b) => a + b, 0) / g.length : 0; return { t, n: g.length, tl }; }).sort((a, b) => (a.n < 10 ? 0 : 1) - (b.n < 10 ? 0 : 1) || a.tl - b.tl)[0];
  if (s.vongCho) return { tieu: 'Vòng đi chợ', mo: `${s.vongCho.ten}: ${s.vongCho.mo}. Trang bị ngẫu nhiên nhưng hợp với đội của bạn.`, nut: 'Chọn trang bị', a: 'vongCho' };
  if (!dt.length && !cho && s.vang >= re()) return { tieu: 'Mua quân đầu tiên', mo: `Bạn có sẵn ${Math.floor(s.vang)} vàng, đủ mua quân đầu tiên. Xong thì Cày đề để kiếm thêm vàng.`, nut: 'Vào cửa hàng', a: 'chuanBi' };
  if (!dt.length && !cho && s.vang < re()) return { tieu: 'Kiếm vàng để lập đội', mo: 'Bạn chưa có quân nào. Giải vài câu dễ là đủ vàng mua quân đầu tiên.', nut: 'Cày đề', a: 'cay' };
  if (dt.length < nt && cho) return { tieu: 'Đưa quân ra trận', mo: `Có ${cho} quân đang chờ, còn ${nt - dt.length} ô trận trống. Quân ở hàng chờ không đánh được.`, nut: 'Chuẩn bị đội', a: 'chuanBi' };
  if (dt.length < nt && s.vang >= cuaRe) return { tieu: 'Mua thêm quân', mo: `Bạn có ${Math.floor(s.vang)} vàng, cửa hàng có quân giá ${cuaRe}. Còn ${nt - dt.length} ô trận trống.`, nut: 'Vào cửa hàng', a: 'chuanBi' };
  const trong = dt.filter(u => (u.tb || []).length < 3).length; if (s.kho.length && trong) return { tieu: 'Lắp trang bị', mo: `Kho có ${s.kho.length} trang bị chưa dùng. Bấm một món rồi bấm quân để lắp, hai thành phần ghép được thành món mạnh hơn.`, nut: 'Vào kho trang bị', a: 'chuanBi' };
  if (dt.length >= nt && s.cap < CAP_MAX && s.vang >= GIA_XP + 4) return { tieu: 'Lên cấp để thêm ô trận', mo: `Bạn đang cấp ${s.cap} và đã kín ${nt} ô. Mua kinh nghiệm (${GIA_XP} vàng được 4 XP) để lên cấp, mở thêm ô và quân bậc cao.`, nut: 'Vào cửa hàng', a: 'chuanBi' };
  if (s.vong === 5 && s.nang >= 100) return { tieu: 'Trùm Bình Áp đang chờ', mo: 'Bạn đủ năng lượng để Hóa thân. Dồn đủ 100 Nộ rồi bấm E, và nhớ tung phép khi Trùm đổi thế.', nut: 'Ra trận', a: 'tran' };
  if (toc.n < 10 || toc.tl < .6) return { tieu: `Luyện Tộc ${toc.t.ten}`, mo: toc.n < 10 ? `Mới làm ${toc.n}/10 câu. Đủ 10 câu thì độ thạo mở ra và quân Tộc này mạnh thêm.` : `Đang đúng ${Math.round(toc.tl * 100)}%. Từ 60% trở lên, quân Tộc này mạnh thêm 10%.`, nut: 'Cày đề Tộc này', a: 'cay', cd: toc.t.cd };
  return { tieu: 'Sẵn sàng ra trận', mo: s.vong === 5 ? 'Trùm Bình Áp đang chờ.' : `Vòng ${s.vong}/4, đội của bạn có ${dt.length}/${nt} quân.`, nut: 'Ra trận', a: 'tran' };
}
function chinh() {
  const s = S.s; nenDoi(); const boss = s.vong === 5, dt = doiTran(), g = goiYTiep();
  man('chinh', `<main class="chinh-bo"><section class="hop tiendo">${S.hetPhien ? '<div class="canh-bao">Phiên đăng nhập đã hết hạn nên kết quả chưa gửi được. Chúng được giữ trên máy này. <button class="nho" id="dn-lai">Đăng nhập lại</button></div>' : ''}
      <div class="tien-dau"><h2>${TEN_KY[s.theKy - 1]} · ${boss ? 'Trùm Bình Áp' : 'Vòng ' + s.vong + '/4'}</h2><div class="vong">${[1, 2, 3, 4, 5].map(v => `<i class="${v < s.vong ? 'xong' : v === s.vong ? 'nay' : ''}">${v === 5 ? '👑' : v}</i>`).join('')}</div></div>
      ${s.xong ? '<p class="dung">Bạn đã hạ Trùm ở cả bốn thế kỷ. Cứ tiếp tục đánh để leo bảng xếp hạng!</p>' : ''}${boss && s.trumMau < 1 ? `<p class="mo">Trùm còn <b>${Math.round(s.trumMau * 100)}%</b> máu</p>` : ''}
      <div class="tiep"><span class="nhan">Việc nên làm tiếp</span><h3>${e(g.tieu)}</h3><p class="mo">${e(g.mo)}</p>
        <div class="nut-hang"><button class="chinh lon" data-a="${g.a}" ${g.cd ? `data-cd="${g.cd}"` : ''}>${e(g.nut)}</button>${g.a !== 'tran' ? '<button class="lon" data-a="tran">Ra trận ngay</button>' : ''}</div></div>
      <div class="o-chon"><button class="o-c" data-a="cay"><b>Cày đề</b><span>Kiếm vàng, phép và năng lượng</span><small>${s.tk.cay} câu đã làm</small></button><button class="o-c" data-a="chuanBi"><b>Chuẩn bị đội</b><span>Mua quân, lên cấp, trang bị, chọn phép</span><small>Cấp ${s.cap} · ${dt.length}/${nTran()} quân ra trận</small></button>
        <button class="o-c" data-a="thi"><b>Thi thử</b><span>20 câu để lên hạng</span><small>Hạng ${HANG(s.nangLuc)}</small></button><button class="o-c" data-a="xepHang"><b>Bảng xếp hạng</b><span>So điểm với bạn bè</span><small>Xem tất cả</small></button></div></section>
    <section class="hop thao"><h3>Độ thạo 8 Tộc</h3>${TOC.map(t => { const k = thao(t.cd), g = s.gan[t.cd] || []; return `<div class="thao-h" style="--m:${t.mau}"><b>${t.ten}</b><span class="sao">${sao(k)}</span><span class="mo">${g.length < 10 ? `${g.length}/10 câu` : pc(g.reduce((a, b) => a + b, 0), g.length) + '%'}</span></div>`; }).join('')}
      <p class="nho-chu">Đúng từ 60%, 75%, 90% trong 20 câu gần nhất: quân của Tộc đó mạnh thêm 10%, 20%, 30%.</p></section></main>`);
  if ($('#dn-lai')) $('#dn-lai').onclick = async () => { await dangXuat(); S.hetPhien = false; vao('', 'dn'); };
}

// ---------------- cày đề ----------------
function cay(cdMac = null) {
  const s = S.s, goi = { nhe: ['Nhẹ mà nhiều', '15 câu Nhận biết và Thông hiểu, kiếm vàng nhanh'], can: ['Cân bằng', '15 câu đủ bốn bậc, vàng đều'], sau: ['Ít mà sâu', '8 câu Vận dụng và Vận dụng cao, nhiều năng lượng Hóa thân'], sai: ['Ôn câu sai', 'Làm lại những câu từng sai']};
  man('cay', `<main class="hop rong"><h2>Cày đề</h2><p class="mo">Luyện không giới hạn, sai không mất gì. Câu làm đúng rồi vẫn ra lại nhưng chỉ được 50% vàng (câu đã thạo được 30%). Cứ 5 câu đúng cùng một Tộc cho 1 phép bổ trợ.</p>
    <label>Chủ đề<select id="cd"><option value="">Tất cả chủ đề</option>${TOC.map(t => `<option value="${t.cd}" ${cdMac === t.cd ? 'selected' : ''}>${t.ten}: ${e(CD[t.cd])}</option>`).join('')}</select></label>
    <div class="goi">${Object.entries(goi).map(([k, [t, m]]) => `<button class="goi-n" data-g="${k}"><b>${t}</b><span>${m}</span></button>`).join('')}</div>
    <p class="nho-chu">Trợ giúp: mỗi phiên 2 lượt, thêm 1 cho mỗi quân Hỗ trợ ra trận (tối đa 4). Câu dùng trợ giúp chỉ được nửa vàng và không cho phép hay năng lượng.</p></main>`);
  $$('.goi-n').forEach(b => b.onclick = async () => {
    const g = b.dataset.g, cd = $('#cd').value || null, quy = { nhe: [{ bac: [1], n: 7 }, { bac: [2], n: 8 }], can: [{ bac: [1], n: 5 }, { bac: [2], n: 4 }, { bac: [3], n: 4 }, { bac: [4], n: 2 }], sau: [{ bac: [3], n: 4 }, { bac: [4], n: 4 }], sai: [{ bac: [1, 2, 3, 4], n: 12 }] }[g];
    let ds = chonCau(BANK, quy, { cd, chiSai: g === 'sai' }); if (g === 'sai' && !ds.length) return thongBao('Chưa có câu sai nào để ôn. Hãy thử gói khác.', '#ffd24a'); if (!ds.length) return thongBao('Không đủ câu cho lựa chọn này.', '#ffd24a');
    C.dungDoi([]); await phienGiai(ds, { thi: false, tro: soTro(), tieuDe: goi[g][0] });
  });
}
const soTro = () => Math.min(4, 2 + doiTran().filter(u => u.loai === 'ho').length);
function veMucTrongPhien() {
  let cu = null; return (goc, q, vuaLam) => {
    if (!vuaLam) cu = S.s.q[q.id] ? { ...S.s.q[q.id] } : null; const td = tienDo(BANK, MUC, S.s.q), b = $('.mb', goc), dong = () => { b.classList.remove('mo-ra'); $('.mb-nen', goc).classList.remove('mo-ra'); $('#mo-ml', goc)?.focus(); };
    $('#md', goc).innerHTML = daiMucHtml(td, q, cu, vuaLam); b.innerHTML = benMucHtml(td, q.muc, CD);
    const m2 = $('#mo-ml2', goc); m2.disabled = false; $('#mo-ml', goc).onclick = m2.onclick = () => { b.classList.add('mo-ra'); $('.mb-nen', goc).classList.add('mo-ra'); $('.mb-dong', b).focus(); $('.mb-m.nay', b)?.scrollIntoView({ block: 'nearest' }); };
    $('.mb-dong', b).onclick = $('.mb-nen', goc).onclick = dong; b.onkeydown = ev => { if (ev.key === 'Escape') dong(); };
  };
}
async function phienGiai(ds, opts) {
  nhac('giai-de'); gd.className = 'man giai'; gd.innerHTML = ''; const truoc = tienDo(BANK, MUC, S.s.q); if (!opts.thi) opts.muc2 = veMucTrongPhien();      // thi thử thì không hiện: tên mục là lời mách
  const r = await chayPhien(gd, ds, opts), t = tongKet(r); luu(); if (!r.kq.length) return opts.thi ? chinh() : opts.muc ? mucLuc() : cay();
  let hs = null; gd.innerHTML = '<div class="hop rong"><p class="mo">Đang lưu kết quả…</p></div>'; const nlTruoc = S.s.nangLuc; try { hs = await gui({ phien: goiPhien(r, opts.thi) }); } catch {} if (opts.thi && hs && hs.nangLuc > nlTruoc && HANG(hs.nangLuc) !== HANG(nlTruoc)) amHieu('ui_level_up_xp');
  const vang = r.kq.reduce((a, k) => a + k.th.vang, 0), phep = r.kq.reduce((a, k) => a + k.th.phep, 0), nang = r.kq.reduce((a, k) => a + k.th.nang, 0);
  const theoBac = [1, 2, 3, 4].map(b => { const k = r.kq.filter(x => x.q.bac === b); return k.length ? `<tr><td>${TEN_BAC[b - 1]}</td><td>${k.length}</td><td>${pc(k.reduce((a, x) => a + x.d, 0), k.length)}%</td><td>${fmt(k.reduce((a, x) => a + x.s, 0) / k.length)} giây</td><td class="mo">chuẩn ${GIAY_BAC[b - 1]} giây</td></tr>` : ''; }).join('');
  const sai = r.kq.filter(k => k.d < .99);
  if (vang > 0) amHieu('gp_gold'); if (phep) setTimeout(() => amHieu('gp_reward'), 600);
  const nutKq = (() => { const muaDuoc = !opts.thi && S.s.vang >= re() && doiTran().length < nTran(), B = (a, tx, c) => `<button class="${c ? 'chinh ' : ''}lon" data-a="${a}">${tx}</button>`;
      return opts.muc ? `<button class="chinh lon" data-muc="${opts.muc}">Ôn tiếp mục ${opts.muc}</button>` + B('mucLuc', 'Mục lục') + B(muaDuoc ? 'chuanBi' : 'tran', muaDuoc ? `Mua quân (🪙 ${Math.floor(S.s.vang)})` : 'Ra trận') : opts.thi ? B('thi', 'Thi lại') + B('xepHang', 'Xem xếp hạng', 1) + B('chinh', 'Trang chính') : muaDuoc ? B('chuanBi', `Mua quân (🪙 ${Math.floor(S.s.vang)})`, 1) + B('cay', 'Cày tiếp') + B('tran', 'Ra trận') : B('cay', 'Cày tiếp', 1) + B('chuanBi', 'Chuẩn bị đội') + B('tran', 'Ra trận'); })();
  man('giai', `<main class="hop rong"><h2>${opts.thi ? 'Kết quả thi thử' : 'Kết quả'}</h2><div class="so-lon"><div><b>${fmt(t.d)}/${t.n}</b><span>câu đúng (${Math.round(t.tl * 100)}%)</span></div><div><b>${fmt(t.tb)} s</b><span>trung bình mỗi câu</span></div><div><b>${gio(t.g)}</b><span>tổng thời gian</span></div>
    ${opts.thi ? `<div><b>${hs ? Math.round(hs.nangLuc) : '?'}</b><span>Năng lực mới (${hs ? hs.hang : 'chưa kết nối'})</span></div>` : `<div><b>+${fmt(vang)}</b><span>vàng${phep ? ` · +${phep} phép` : ''}${nang ? ` · +${nang} ⚡` : ''}</span></div>`}</div>
    <div class="nut-hang nut-tren">${nutKq}</div>
    <table class="bang"><tr><th>Bậc</th><th>Câu</th><th>Đúng</th><th>Thời gian TB</th><th></th></tr>${theoBac}</table>
    ${nhichHtml(truoc, tienDo(BANK, MUC, S.s.q), r.kq.map(k => k.q))}
    ${sai.length ? `<h3>Câu chưa đúng (${sai.length})</h3><ol class="sai-ds">${sai.map(k => `<li>${e(k.q.hoi.slice(0, 140))}${k.q.hoi.length > 140 ? '…' : ''}</li>`).join('')}</ol><p class="nho-chu">Gói "Ôn câu sai" trong Cày đề sẽ đưa các câu này ra lại.</p>` : '<p class="dung">Không sai câu nào, tuyệt!</p>'}
    ${hs ? '' : '<p class="nho-chu">Chưa gửi được lên máy chủ. Game sẽ tự gửi lại ở lần sau.</p>'}<div class="nut-hang nut-duoi">${nutKq}</div></main>`);
  $$('[data-muc]').forEach(b => b.onclick = () => onMuc(b.dataset.muc));
}

// ---------------- mục lục ôn tập ----------------
function mucLuc() { man('ml', mucLucHtml(tienDo(BANK, MUC, S.s.q), CD)); ganMucLuc(gd, onMuc); }
async function onMuc(id) {
  const ds = chonMuc(BANK, id, S.s.q); if (!ds.length) return; C.dungDoi([]);
  await phienGiai(ds, { thi: false, muc: id, tro: soTro(), tieuDe: 'Ôn theo mục lục' });
}

// ---------------- thi thử ----------------
function thi() {
  man('cay', `<main class="hop rong"><h2>Thi thử</h2><p class="mo">20 câu đủ cả tám chủ đề, 25 phút, không trợ giúp. Kết quả quyết định <b>điểm Năng lực</b> và vị trí trên bảng xếp hạng. Luyện thoải mái ở Cày đề trước, vào đây khi đã sẵn sàng.</p>
    <p class="mo">Điểm Năng lực hiện tại: <b>${Math.round(S.s.nangLuc)}</b> (${HANG(S.s.nangLuc)}). Câu khó đúng thì tăng nhiều, câu dễ sai thì mất nhiều. Tốc độ từng câu cũng được ghi lại và người khác xem được.</p><div class="nut-hang"><button class="chinh lon" id="bd">Bắt đầu thi</button><button data-a="chinh">Để sau</button></div></main>`);
  $('#bd').onclick = async () => { const quy = [{ bac: [1], n: 4 }, { bac: [2], n: 5 }, { bac: [3], n: 7 }, { bac: [4], n: 4 }], ds = []; const cds = TOC.map(t => t.cd); for (const g of quy) ds.push(...xao(chonCau(BANK, [{ ...g, n: 40 }])).slice(0, g.n)); if (!ds.length) return;
    const cung = new Set(); const dau2 = []; for (const q of ds) { dau2.push(q); cung.add(q.chuDe); } await phienGiai(dau2.sort((a, b) => a.bac - b.bac), { thi: true, gioiHan: 1500, tieuDe: 'Thi thử' }); };
}

// ---------------- chuẩn bị ----------------
let chon = null, chonTb = null, camQ = null, hieuTb = null, lsTb = [], goiY = new Map();   // chon: quân đang chọn; chonTb: món trong kho đang cầm; camQ: món đang gắn trên một quân đang cầm ({uid, k}); hieuTb: hiệu ứng trang bị chiếu sau lần vẽ lại kế tiếp; lsTb: ảnh chụp để hoàn tác; goiY: nhãn gợi ý trên thẻ quân
const camId = () => camQ ? quan(camQ.uid)?.tb?.[camQ.k] : chonTb != null ? S.s.kho[chonTb] : null, dangCam = () => !!camId(), nguonCam = () => camQ ? { quan: camQ.uid, k: camQ.k } : { kho: chonTb }, boCam = () => { chonTb = null; camQ = null; };
const ghiLs = () => { lsTb.push(chupTb()); if (lsTb.length > 30) lsTb.shift(); }, tenTb = id => donTb(id).ten;
const coTp = u => (u.tb || []).some(x => !laThanhPham(x));   // quân đang mang sẵn một thành phần (lắp thêm thành phần nữa sẽ tự ghép)      // chon: quân đang chọn; chonTb: số thứ tự món trang bị đang cầm trong kho
function the(u) {   // thẻ tướng: chân dung, huy hiệu Tộc, biểu tượng vai, sao, trang bị đang mang, khung màu theo bậc
  const t = TOC_THEO[u.toc], l = LOAI[u.loai], b = bacCua(u);
  return `<div class="the s${u.sao} ${chon === u.id ? 'chon' : ''} ${dangCam() ? 'nhan-tb' : ''} ${dangCam() && !laThanhPham(camId()) && coTp(u) && camQ?.uid !== u.id ? 'ghep-duoc' : ''} ${goiY.get(u.id)?.c === 'tot' ? 'goi-y-quan' : ''} ${b === 7 ? 'ky' : ''}" data-u="${u.id}" title="${t.ten} · ${l.ten} (bậc ${b})" style="--m:${t.mau};--g:${mauKhung(b)};${chanDung(u.toc, u.loai)}"><div class="the-art"></div><span class="the-toc">${huyHieu(u.toc)}</span><span class="the-vai">${bieuVai(u.loai)}</span><span class="the-sao">${saoH(u.sao)}</span>${u.tb?.length ? `<span class="the-tb">${u.tb.map(bieuTb).join('')}</span>` : ''}${goiY.has(u.id) ? `<span class="tb-nhan ${goiY.get(u.id).c}" title="${e(goiY.get(u.id).tip)}">${goiY.get(u.id).t}</span>` : ''}<div class="the-ten"><b>${l.ten}</b>${u.ct ? `<span class="ct" title="Chiến tích: +${u.ct * 5}% máu và sát thương">⚔${u.ct}</span>` : ''}</div></div>`;
}
const skHtml = (id, phim, mau, ic, ten, nho, idS) => `<button class="sk" id="${id}" style="--m:${mau}" title="${ten}"><span class="sk-ic">${bieuSkill(ic, mau)}<i class="sk-nap"></i></span><kbd>${phim}</kbd><b>${ten}</b><small id="${idS}">${nho}</small></button>`;
let ghepCho = null, nenXong = Promise.resolve(), muaGan = { t: 0, n: 0 };
const BAC_MUA = [0, 3, 5, 7, 10, 12];   // mua liên tiếp: nốt cao dần theo thang ngũ cung
const chupThe = () => new Map($$('.the[data-u]').map(t => [t.dataset.u, t.getBoundingClientRect()]));
async function phatGhep(g) {   // phát hiệu ứng nâng sao cho các lần ghép vừa xảy ra
  const ds = layGhep(); if (!ds.length) return; const truoc = g?.truoc || new Map(), goc = g?.goc || null;
  for (let k = 0; k < ds.length; k++) {
    const sk = ds[k], hien = ds.slice(k).map(d => d.giu).find(id => document.querySelector(`.the[data-u="${id}"]`)); if (!hien) continue;
    const i = doiTran().findIndex(u => u.id === hien);
    await chayGhep(sk, truoc, goc, u => the(u), () => { nenXong.then(() => { if (i >= 0) C.hieuUngSao(i, sk.sao); }); }, hien);
    const r = document.querySelector(`.the[data-u="${hien}"]`)?.getBoundingClientRect(); if (r) truoc.set(sk.giu, r);
  }
}
const moKn = u => { const k = kyNang(u.toc, u.loai); return `Kỹ năng ${k.ten} (đủ ${k.mana} mana là tự tung): ${k.mo}`; };
const bacCH = ['', 'I', 'II'];
// bảng cộng hưởng Tộc hệ của đội đang xếp ra trận: mỗi Tộc đếm số LOẠI quân khác nhau, đủ mốc thì cả Tộc nhận thưởng
const conghuongHtml = () => { const ch = tinhCongHuong(doiTran()), ds = Object.entries(ch).sort((a, b) => b[1].cap - a[1].cap || b[1].n - a[1].n); if (!ds.length) return '<p class="mo">Chưa có Tộc nào. Xếp từ 2 loại quân (Lính, Đỡ đòn, Tấn công, Hỗ trợ) cùng một Tộc ra trận để bật cộng hưởng.</p>';
  return ds.map(([t, c]) => { const H = CONG_HUONG[t], nx = c.tiep ? H.bac.find(b => b[0] === c.tiep)[1] : null; return `<div class="cong-h ${c.cap ? 'bat' : ''}" style="--m:${TOC_THEO[t].mau}" title="${e(H.ten)}: mỗi mốc là số loại quân khác nhau cùng Tộc đang ra trận">${huyHieu(t)}<span class="cong-t"><b>${e(H.ten)}</b> <i class="cong-n">${c.n}${c.tiep ? '/' + c.tiep : ''} loại</i>${c.cap ? ` <i class="cong-c">Cấp ${bacCH[c.cap]}</i>` : ''}</span><span class="mo">${c.cap ? 'Đang có: ' + e(moSt(c.st)) + '.' : ''}${nx ? ` ${c.cap ? 'Lên tiếp' : 'Đủ ' + c.tiep + ' loại'}: ${e(moSt(nx))}.` : ''}</span></div>`; }).join(''); };
function chuanBi() {
  const s = S.s; if (!s.cua.length) lamMoiCua(); moRong(); if (chonTb != null && !s.kho[chonTb]) chonTb = null; if (camQ && !camId()) camQ = null; if (chon && !quan(chon)) chon = null;
  goiY = new Map(); { const cid = camId(); if (cid) { let tot = null; for (const u of s.doi) { if (camQ?.uid === u.id) continue; const d = danhGiaLap(u, cid);
    if (d.kieu === 'ghep') goiY.set(u.id, { t: '⚡ Ghép', c: 'ghep', tip: 'Ghép với thành phần đang mang thành ' + tenTb(d.moi) }); else if (d.kieu === 'thay') goiY.set(u.id, { t: '⇄ Thay', c: 'thay', tip: 'Đã đủ 3 món: sẽ thay ' + tenTb(d.bo) + ' (món kém hợp nhất), món đó về chỗ cũ của món đang cầm' }); else if (d.kieu === 'day') goiY.set(u.id, { t: 'Đầy', c: 'day', tip: 'Đã đủ 3 món, không món nào đáng thay' });
    if (d.kieu !== 'day' && d.kieu !== 'thay' && d.hop >= DIEM_HOP && (!tot || d.diem > tot.d)) tot = { id: u.id, d: d.diem, ghep: d.kieu === 'ghep' }; }
    if (tot) goiY.set(tot.id, { t: tot.ghep ? '★ Ghép hợp nhất' : '★ Hợp nhất', c: 'tot', tip: 'Quân hợp trang bị này nhất' }); } }
  const slots = (k, n) => Array.from({ length: n }, (_, i) => { const u = quan(s[k][i]); return `<div class="o ${k}" data-k="${k}" data-i="${i}">${u ? the(u, k) : `<span class="mo">${k === 'tran' ? 'Ô trận ' + (i + 1) : 'Chờ'}</span>`}</div>`; }).join('');
  const dem = {}; for (const u of s.doi) dem[u.toc + u.loai + u.sao] = (dem[u.toc + u.loai + u.sao] || 0) + 1;
  const cuaHtml = s.cua.map((c, i) => c ? `<button class="cua-the ${s.vang < c.gia ? 'ngheo' : ''} ${c.bac === 7 ? 'ky' : ''}" data-m="${i}" title="${e(`${TOC_THEO[c.toc].ten} ${LOAI[c.loai].ten} (bậc ${c.bac}, giá ${c.gia}). ${moKn(c)}`)}" style="--m:${mauToc(c.toc)};--g:${mauKhung(c.bac)};${chanDung(c.toc, c.loai)}"><div class="cua-art"></div><span class="cua-toc">${huyHieu(c.toc)}</span><span class="cua-gia">🪙 ${c.gia}</span><div class="cua-ten"><b>${LOAI[c.loai].ten}</b><span class="mo">${TOC_THEO[c.toc].ten} · <i class="bac-chip" style="--g:${mauKhung(c.bac)}">bậc ${c.bac}</i></span><span class="co ${dem[c.toc + c.loai + 1] ? '' : 'ao'}">đã có ${dem[c.toc + c.loai + 1] || 0}/3</span></div></button>` : '<div class="cua-the trong" aria-hidden="true"><div class="cua-art"></div><div class="cua-ten"><b>&nbsp;</b><span class="mo">&nbsp;</span><span class="co ao">đã có 0/3</span></div></div>').join('');
  const cho = tongPhep(), mang = s.phepMang.map((p, i) => `<button class="phep-o" data-p="${i}">${p ? `<span class="quacau">${quaCau(p.toc)}</span><span class="ten-p"><b style="color:${mauToc(p.toc)}">${TOC_THEO[p.toc].phep}</b>${saoH(p.sao)}</span>` : '<span class="mo">+ chọn phép</span>'}</button>`).join('');
  const sel = chon && quan(chon), can = XP_CAN[s.cap], ti = TI_LE[s.cap], p7 = TI_LE_7[s.cap];
  const tiHtml = ti.map((p, k) => p ? `<span class="ti" style="--g:${MAU_BAC[k + 1]}" title="Bậc ${k + 1} (giá ${k + 1} vàng)"><i>${k + 1}</i>${p}%</span>` : '').join('') + (p7 ? `<span class="ti" style="--g:${MAU_BAC[7]}" title="Bậc 7: Kỵ Sĩ Rồng (giá 7 vàng)"><i>7</i>${Math.round(p7 * 100)}%</span>` : '');
  const gyKho = sel ? goiYQuan(sel) : -1;
  const khoHtml = s.kho.map((id, i) => { const d = donTb(id); return `<button class="tb-o ${chonTb === i ? 'chon' : ''} ${laThanhPham(id) ? 'ht' : ''} ${dangCam() && chonTb !== i && !laThanhPham(id) && !laThanhPham(camId()) ? 'ghep-duoc' : ''} ${gyKho === i ? 'goi-y-tb' : ''}" data-tb="${i}" title="${e(d.ten + ': ' + d.mo)}">${bieuTb(id)}<span>${d.ten}${gyKho === i ? ' ★' : ''}</span></button>`; }).join('');
  const cm = dangCam() ? donTb(camId()) : null, quanCam = camQ ? quan(camQ.uid) : null;
  const xemGhep = dangCam() && !laThanhPham(camId()) ? (() => { const a = camId(), co = new Set(); s.kho.forEach((x, i) => { if (i !== chonTb && !laThanhPham(x)) co.add(x); }); s.doi.forEach(u => (u.tb || []).forEach((x, k) => { if (!laThanhPham(x) && !(camQ && camQ.uid === u.id && camQ.k === k)) co.add(x); })); return [...co].map(b => { const r = donTb(ghepTb(a, b)); return `<span class="xem-ghep">${bieuTb(b)}<span>${TP[a].ten} + ${TP[b].ten} = <b>${r.ten}</b> (${e(r.mo)})</span></span>`; }).join(''); })() : '';
  const hanh = cm ? `<div class="chi-tiet"><span>Đang cầm: <b>${cm.ten}</b> (${e(cm.mo)}) <i class="mo">${quanCam ? 'đang gắn trên ' + TOC_THEO[quanCam.toc].ten + ' ' + LOAI[quanCam.loai].ten : 'lấy từ kho'}</i></span><span class="mo">Bấm quân để lắp (hoặc kéo thả). Nhãn trên thẻ: <b>★</b> quân hợp nhất, <b>⚡</b> ghép được, <b>⇄</b> đã đủ 3 món nên sẽ thay món kém hợp nhất (món bị thay về chỗ món đang cầm vừa rời), <b>Đầy</b> không lắp được.${quanCam ? ' Bấm quân khác để chuyển thẳng trang bị sang quân đó.' : ''}${laThanhPham(camId()) ? '' : ' Các món nhấp nháy vàng ghép được với nó.'}</span><span class="hang-nut">${quanCam ? '<button class="nho" id="cat-kho">Cất về kho</button>' : ''}<button class="nho" id="bo">Bỏ chọn</button></span>${xemGhep ? `<span class="xem-ds"><span class="mo">Ghép được với:</span>${xemGhep}</span>` : ''}</div>`
    : sel ? `<div class="chi-tiet"><span><b>${TOC_THEO[sel.toc].ten} ${LOAI[sel.loai].ten}</b> ${sao(sel.sao)} <i class="bac-chip" style="--g:${mauKhung(bacCua(sel))}">bậc ${bacCua(sel)}</i></span><span class="mo">${e(moKn(sel))}</span>
        <span class="mo">${(sel.tb || []).length ? 'Trang bị đang mang: bấm "Gỡ ✕" để cất về kho; hoặc bấm biểu tượng trên thẻ quân rồi bấm quân khác để chuyển sang quân đó. Bấm món trong kho để lắp thêm ngay.' : 'Chưa mang trang bị nào. Bấm một món trong kho để lắp ngay cho quân này.'}</span>
        <span class="tb-dang">${(sel.tb || []).map((id, k) => `<button class="tb-o ${laThanhPham(id) ? 'ht' : ''}" data-go="${k}" title="${e(donTb(id).ten + ': ' + donTb(id).mo + '. Bấm để gỡ về kho')}">${bieuTb(id)}<span>${donTb(id).ten} <em class="go">Gỡ ✕</em></span></button>`).join('')}</span>
        <span class="hang-nut">${gyKho >= 0 ? `<button class="nho goi-y-nut" id="lap-goi-y">★ Lắp ${tenTb(s.kho[gyKho])}</button>` : ''}${(sel.tb || []).length > 1 ? '<button class="nho" id="go-het">Gỡ hết trang bị</button>' : ''}<button class="nho" id="ban">Bán (+${giaBan(sel)} vàng)</button><button class="nho" id="bo">Bỏ chọn</button></span></div>`
    : '<span class="mo">Bấm một quân rồi bấm ô muốn đặt (hoặc ô có quân để đổi chỗ). Trang bị: bấm quân rồi bấm món trong kho để lắp ngay; hoặc kéo món thả lên quân; nút "Tự lắp" dàn cả kho cho hợp vai.</span>';
  man('chuanbi', `<main class="cb"><section class="hop cb-trai"><div class="cap-bar"><div class="cap-so" title="Cấp quyết định số quân ra trận và tỉ lệ ra quân bậc cao"><small>Cấp</small><b>${s.cap}</b></div>
      <div class="cap-xp"><div class="xp-th" title="Kinh nghiệm"><i style="width:${can ? Math.min(100, Math.round(s.xp / can * 100)) : 100}%"></i></div><span>${can ? `${Math.floor(s.xp)}/${can} XP để lên cấp ${s.cap + 1}` : 'Đã đạt cấp tối đa'}</span></div>
      <button class="nho" id="xp" ${s.cap >= CAP_MAX || s.vang < GIA_XP ? 'disabled' : ''} title="${GIA_XP} vàng đổi 4 XP">Mua XP · 🪙 ${GIA_XP}</button></div>
      <h3>Đội ra trận <span class="mo">(${doiTran().length}/${nTran()} · số ô bằng cấp · ${TEN_KY[s.theKy - 1]})</span></h3><div class="luoi tran-l">${slots('tran', nTran())}</div><h3>Cộng hưởng Tộc hệ <span class="mo">(cùng Tộc, đủ số loại quân thì cả Tộc mạnh lên)</span></h3><div class="cong-ds">${conghuongHtml()}</div>
      <h3>Hàng chờ <span class="mo">(quân ở đây không ra trận nên không bao giờ mất)</span></h3><div class="luoi cho-l">${slots('cho', 8)}</div>
      <h3>Kho trang bị <span class="mo">(${s.kho.length}) · mỗi quân mang tối đa 3</span></h3><div class="kho-ds">${khoHtml || '<span class="mo">Trống. Trang bị nhận ở vòng đi chợ (trước vòng 2, vòng 4 và Trùm). Kéo trang bị từ quân thả vào đây để gỡ.</span>'}</div>
      <div class="hang-nut kho-nut"><button class="nho" id="tu-lap" ${s.kho.length && doiTran().length ? '' : 'disabled'} title="Dàn các món trong kho lên đội ra trận theo độ hợp vai, ưu tiên ghép thành phẩm">✨ Tự lắp hợp vai</button><button class="nho" id="go-doi" ${s.doi.some(u => u.tb?.length) ? '' : 'disabled'} title="Gỡ trang bị của mọi quân về kho">Gỡ cả đội</button><button class="nho" id="hoan-tac" ${lsTb.length ? '' : 'disabled'} title="Quay lại trước thao tác trang bị gần nhất">↶ Hoàn tác${lsTb.length ? ' (' + lsTb.length + ')' : ''}</button></div>
      <div class="hanh">${hanh}</div>
      <p class="nho-chu">3 quân giống hệt (cùng Tộc, vai, sao) tự ghép thành 1 quân sao cao hơn. Quân bị hạ trong trận sẽ mất hẳn, trang bị của nó về kho. <button class="nho" id="tl">Xem Thể lệ</button></p></section>
    <section class="hop cb-phai"><h3>Cửa hàng <span class="tien">🪙 ${Math.floor(s.vang)}</span></h3><div class="ti-le" title="Tỉ lệ mỗi ô cửa hàng ra quân theo bậc, ở cấp ${s.cap}"><span class="mo">Tỉ lệ ra quân ở cấp ${s.cap}:</span>${tiHtml}</div><div class="cua">${cuaHtml}</div>
      <div class="hanh"><button id="roll" ${s.vang < GIA_ROLL ? 'disabled' : ''}>Làm mới (🪙 ${GIA_ROLL})</button><label class="nho-chu">Ưu tiên Tộc <select id="tc"><option value="">Ngẫu nhiên</option>${TOC.map(t => `<option value="${t.id}" ${s.tocChinh === t.id ? 'selected' : ''}>${t.ten}</option>`).join('')}</select></label></div>
      <h3>Phép mang vào trận <span class="mo">(tối đa 2 phép mỗi vòng)</span></h3><div class="phep-ds">${mang}</div><p class="nho-chu">Kho phép: ${cho.length ? cho.map(p => `${TOC_THEO[p.toc].phep} ${sao(p.sao)} x${p.n}`).join(', ') : 'trống. Cứ 5 câu đúng cùng Tộc khi cày đề được 1 phép.'}</p>
      <div class="nut-hang"><button class="chinh lon" data-a="tran">Ra trận</button><button data-a="cay">Cày thêm đề</button></div></section>
    <nav class="cb-nhay" aria-label="Chuyển nhanh"><button class="nho" id="nh-doi">⬆ Đội và hàng chờ</button><button class="nho chinh" id="nh-cua">⬇ Cửa hàng 🪙 ${Math.floor(s.vang)}</button></nav></main>`);
  $('#nh-doi').onclick = () => $('.cb-trai').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#nh-cua').onclick = () => $('.cb-phai').scrollIntoView({ behavior: 'smooth', block: 'start' });
  nenXong = nenDoi(); const lai = () => chuanBi(), baoLoi = er => { thongBao(er, '#ff8a8a'); amHieu('ui_error'); };
  const hoiTb = (kq, idTb, u) => {   // sau một lần lắp/chuyển: âm thanh, thông báo, hiệu ứng
    hieuTb = { u, id: kq.ghep || kq.id || idTb, ghep: !!kq.ghep }; amHieu(kq.ghep ? 'gp_item_combine' : 'gp_unit_drop');
    thongBao(kq.ghep ? `Ghép thành ${tenTb(kq.ghep)}!` : kq.thay ? `Đã thay ${tenTb(kq.thay)} bằng ${tenTb(kq.id)}; ${tenTb(kq.thay)} về ${kq.ve === 'kho' ? 'kho' : 'quân kia'}` : 'Đã lắp trang bị', '#ffd24a', kq.thay ? 3200 : 2200);
  };
  const datTb = id => {   // lắp món đang cầm (từ kho hoặc từ quân khác) lên quân id
    if (camQ && camQ.uid === id) { boCam(); return lai(); }
    const nguon = nguonCam(), idTb = camId(); ghiLs(); const r = lapTm(nguon, id); if (r.er) { lsTb.pop(); return baoLoi(r.er); }
    boCam(); hoiTb(r, idTb, id); chon = id; luu(); lai();
  };
  const catKho = () => { const idTb = camId(), u = camQ.uid; ghiLs(); goTb(camQ.uid, camQ.k); boCam(); hieuTb = { u, kho: idTb, thao: true }; amHieu('ui_sell_unit'); luu(); lai(); };
  $$('.the').forEach(t => t.onclick = ev => { ev.stopPropagation(); const id = t.dataset.u, pip = ev.target.closest('.the-tb .tb');
    if (dangCam()) return datTb(id);
    if (pip && chon === id) { camQ = { uid: id, k: +pip.dataset.k }; chon = null; amHieu('gp_unit_pickup'); return lai(); }
    chon = chon === id ? null : id; if (chon) amHieu('gp_unit_pickup'); lai(); });
  $$('.the').forEach(t => t.querySelectorAll('.the-tb .tb').forEach((p, k) => { p.dataset.k = k; p.draggable = true; if (camQ && camQ.uid === t.dataset.u && camQ.k === k) p.classList.add('cam'); }));
  $$('.o').forEach(o => o.onclick = () => { if (dangCam()) return; if (!chon) { const id = s[o.dataset.k][+o.dataset.i]; if (id) { chon = id; amHieu('gp_unit_pickup'); lai(); } return; } const truocCH = congHuong(); chuyen(chon, { k: o.dataset.k, i: +o.dataset.i }); amHieu('gp_unit_drop'); if ([...congHuong()].some(t => !truocCH.has(t))) amHieu('gp_trait_on'); chon = null; luu(); lai(); });
  $$('.cua-the[data-m]').forEach(b => b.onclick = () => {
    const truoc = chupThe(), goc = b.getBoundingClientRect(), er = mua(+b.dataset.m);
    if (er) { thongBao(er, '#ff8a8a'); amHieu('ui_error'); } else { const n = performance.now(); muaGan = { n: n - muaGan.t < 2200 ? Math.min(BAC_MUA.length - 1, muaGan.n + 1) : 0, t: n }; amHieu('ui_buy_unit', { bac: BAC_MUA[muaGan.n] }); ghepCho = { truoc, goc }; }
    luu(); lai();
  });
  $('#roll').onclick = () => { amHieu('ui_reroll'); quay(); luu(); lai(); }; $('#tc').onchange = ev => { s.tocChinh = ev.target.value || null; luu(); }; $('#tl').onclick = () => theLe('cap');
  $('#xp').onclick = () => { const r = muaXp(); if (r.er) return baoLoi(r.er); amHieu('ui_buy_unit', { bac: 7 }); if (r.len) { amHieu('ui_level_up_xp'); thongBao(`Lên cấp ${s.cap}! Mở thêm 1 ô ra trận và tỉ lệ ra quân bậc cao tăng.`, '#6ff0a4', 3200); } luu(); lai(); };
  $$('[data-tb]').forEach(b => b.onclick = () => { const i = +b.dataset.tb;
    if (camQ) { return catKho(); }
    if (chonTb == null) {
      if (chon && quan(chon)) { const id = s.kho[i], u = chon; ghiLs(); const r = lapTm({ kho: i }, u); if (!r.er) { hoiTb(r, id, u); luu(); return lai(); } lsTb.pop(); baoLoi(r.er); }   // đang chọn một quân: lắp thẳng; không lắp được thì chuyển sang cầm để chọn quân khác
      chonTb = i; chon = null; amHieu('gp_unit_pickup'); return lai(); }
    if (chonTb === i) { chonTb = null; return lai(); }
    ghiLs(); const r = ghepKho(chonTb, i); chonTb = null; if (r.er) { lsTb.pop(); baoLoi(r.er); } else { hieuTb = { kho: r.ghep, ghep: true }; amHieu('gp_item_combine'); thongBao(`Ghép thành ${tenTb(r.ghep)}!`, '#ffd24a'); luu(); } lai(); });
  if ($('#go-het')) $('#go-het').onclick = () => { ghiLs(); const u = quan(chon), ids = [...(u.tb || [])]; ids.forEach(() => goTb(chon, 0)); hieuTb = { u: chon, kho: ids[ids.length - 1], thao: true }; amHieu('ui_sell_unit'); luu(); lai(); };
  $$('[data-go]').forEach(b => b.onclick = () => { ghiLs(); const id = quan(chon).tb[+b.dataset.go]; goTb(chon, +b.dataset.go); hieuTb = { u: chon, kho: id, thao: true }; amHieu('ui_sell_unit'); luu(); lai(); });
  if ($('#cat-kho')) $('#cat-kho').onclick = catKho;
  if ($('#lap-goi-y')) $('#lap-goi-y').onclick = () => { const i = goiYQuan(quan(chon)), id = s.kho[i], u = chon; ghiLs(); const r = lapTm({ kho: i }, u); if (r.er) { lsTb.pop(); return baoLoi(r.er); } hoiTb(r, id, u); luu(); lai(); };
  $('#tu-lap').onclick = () => { ghiLs(); const r = tuLap(); if (r.er || !(r.lap + r.ghep)) { lsTb.pop(); return baoLoi(r.er || 'Trong kho không có món nào hợp vai quân đang ra trận'); }
    hieuTb = { tatCa: true }; amHieu('gp_item_combine'); thongBao(`Đã lắp ${r.lap} món${r.ghep ? `, ghép ${r.ghep} thành phẩm` : ''}${r.con ? `. Còn ${r.con} món trong kho (chưa có quân hợp)` : ''}. Không ưng thì bấm Hoàn tác.`, '#9be8ff', 3800); boCam(); luu(); lai(); };
  $('#go-doi').onclick = () => { ghiLs(); const n = goHetDoi(); if (!n) { lsTb.pop(); return baoLoi('Chưa quân nào mang trang bị'); } amHieu('ui_sell_unit'); thongBao(`Đã gỡ ${n} trang bị về kho. Bấm Hoàn tác để trả lại.`, '#c8a8ff', 3200); boCam(); chon = null; luu(); lai(); };
  $('#hoan-tac').onclick = () => { const sn = lsTb.pop(); if (!sn) return; if (!khoiPhucTb(sn)) { lsTb = []; baoLoi('Không hoàn tác được vì đội hình đã đổi (mua, bán hoặc ghép sao)'); return lai(); } boCam(); amHieu('gp_unit_pickup'); thongBao('Đã hoàn tác', '#c8a8ff'); luu(); lai(); };
  $$('.tb-o[data-tb]').forEach(b => { b.draggable = true; b.ondragstart = ev => { chonTb = +b.dataset.tb; camQ = null; chon = null; ev.dataTransfer?.setData('text/plain', 'tb'); }; });   // kéo thả: món trong kho hoặc món gắn trên quân
  $$('.the-tb .tb').forEach(p => p.ondragstart = ev => { camQ = { uid: p.closest('.the').dataset.u, k: +p.dataset.k }; chonTb = null; chon = null; ev.dataTransfer?.setData('text/plain', 'tb'); ev.stopPropagation(); });
  $$('.the').forEach(t => { t.ondragover = ev => { if (dangCam()) ev.preventDefault(); }; t.ondrop = ev => { if (!dangCam()) return; ev.preventDefault(); ev.stopPropagation(); datTb(t.dataset.u); }; });
  $('.kho-ds').ondragover = ev => { if (camQ) ev.preventDefault(); }; $('.kho-ds').ondrop = ev => { if (!camQ) return; ev.preventDefault(); catKho(); };
  document.ondragend = () => setTimeout(() => { if (dangCam() && $('.cb')) { boCam(); lai(); } }, 0);
  if ($('#bo')) $('#bo').onclick = () => { chon = null; boCam(); lai(); };
  if ($('#ban')) $('#ban').onclick = () => { ban(chon); chon = null; luu(); lai(); };
  $$('.phep-o').forEach(b => b.onclick = () => menuPhep(+b.dataset.p));
  const g = ghepCho; ghepCho = null; phatGhep(g); phatTb();
}
// hiệu ứng trang bị: món mới nảy ra kèm vòng sáng và tia lửa; quân nhận món thì loé viền; ghép thì loé mạnh hơn
function tiaSang(el, mau, n) {
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, g = document.createElement('div'); g.className = 'tia-ds'; g.style.cssText = `--c:${mau};left:${x}px;top:${y}px`;
  g.innerHTML = '<i class="vong-s"></i>' + Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + Math.random() * .5, d = 34 + Math.random() * 42; return `<i class="tia" style="--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${Math.random() * .08}s"></i>`; }).join('');
  document.body.appendChild(g); setTimeout(() => g.remove(), 1000);
}
function phatTb() {
  const h = hieuTb; hieuTb = null; if (!h) return; if (h.tatCa) { document.querySelectorAll('.o.tran .the').forEach(t => { t.classList.add('hu-lap'); tiaSang(t, '#9be8ff', 7); }); return; } const mau = h.thao ? '#c8a8ff' : h.ghep ? '#ffd24a' : '#9be8ff'; let el = null;
  if (h.thao) { document.querySelector(`.the[data-u="${h.u}"]`)?.classList.add('hu-thao'); const ds = [...document.querySelectorAll('.kho-ds .tb-o')].filter(x => x.querySelector('.tb')?.dataset.id === h.kho); el = ds[ds.length - 1]; if (el) { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); el.classList.add('tb-moi'); tiaSang(el, mau, 8); } return; }
  if (h.u) { const t = document.querySelector(`.the[data-u="${h.u}"]`); if (!t) return; t.classList.add(h.ghep ? 'hu-ghep' : 'hu-lap'); const ps = [...t.querySelectorAll('.tb')].filter(x => x.dataset.id === h.id); el = ps[ps.length - 1] || t; }
  else { const ds = [...document.querySelectorAll('.kho-ds .tb-o')].filter(x => x.querySelector('.tb')?.dataset.id === h.kho); el = ds[ds.length - 1]; }
  if (!el) return; el.classList.add('tb-moi'); tiaSang(el, mau, h.ghep ? 16 : 9); if (h.ghep) setTimeout(() => tiaSang(el, '#ffffff', 8), 140);
}
const congHuong = () => { const m = {}; for (const u of doiTran()) (m[u.toc] ||= new Set()).add(u.loai); return new Set(Object.keys(m).filter(t => m[t].size >= 2)); };   // Tộc có từ 2 loại quân ra trận trở lên
function menuPhep(i) {
  amHieu('ui_open');
  const ds = tongPhep(), m = document.createElement('div'); m.className = 'phu'; m.innerHTML = `<div class="hop hop-phu"><h3>Chọn phép cho ô ${i + 1}</h3>${ds.map(p => `<button class="goi-n" data-t="${p.toc}" data-s="${p.sao}"><span class="quacau">${quaCau(p.toc)}</span><b style="color:${mauToc(p.toc)}">${TOC_THEO[p.toc].phep} ${saoH(p.sao)}</b><span>có ${p.n}. ${TOC_THEO[p.toc].pt ? 'Cộng hưởng: ' + TOC_THEO[p.toc].pt : ''}</span></button>`).join('') || '<p class="mo">Kho phép đang trống.</p>'}<div class="nut-hang">${S.s.phepMang[i] ? '<button id="go">Gỡ phép này</button>' : ''}<button id="dong">Đóng</button></div></div>`; document.body.append(m);
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { mangPhep(i, b.dataset.t, +b.dataset.s); amHieu('gp_item_combine'); luu(); m.remove(); chuanBi(); }); $('#dong', m).onclick = () => { amHieu('ui_close'); m.remove(); }; if ($('#go', m)) $('#go', m).onclick = () => { mangPhep(i, null); luu(); m.remove(); chuanBi(); };
}

// ---------------- phim Hóa thân ----------------
function phim(sauKhi) {   // chiếu toàn màn hình, tự đóng khi hết phim (nút "Bỏ qua" ở góc)
  const m = document.createElement('div'); m.className = 'phu phu-phim'; m.innerHTML = `<div class="phim-ld">Đang tải phim Hóa thân… (trận đang tạm dừng · Esc hoặc Space để bỏ qua)</div><iframe src="hoa-than.html" title="Phim Hóa thân"></iframe><button class="chinh" id="bo" title="Phím Esc hoặc Space">Bỏ qua ▸▸ (Esc)</button>`; document.body.append(m); S.s.daXemPhim = true; luu();
  let xong = false, hen = 0; const am = amDai('cbt_ultimate_film'); const tat = ev => { if (ev.key === 'Escape' || ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); dong(); } }; addEventListener('keydown', tat, true);
  const dong = () => { if (xong) return; xong = true; clearInterval(hen); removeEventListener('keydown', tat, true); am.dung(.35); m.remove(); sauKhi?.(); }; $('#bo', m).onclick = dong;
  const f = $('iframe', m); f.onload = () => { try {   // cùng nguồn gốc nên chỉnh được trang phim: ẩn thanh điều khiển, phủ kín màn, tự đóng khi tới cảnh cuối
    const d = f.contentDocument; d.addEventListener('keydown', tat, true); const st = d.createElement('style'); st.textContent = 'body{padding:0!important;gap:0!important;background:#000!important;align-items:center} .dk{display:none!important} #khung{width:min(100vw,calc(100vh * 16 / 9))!important;border-radius:0!important;pointer-events:none}'; d.head.append(st); f.contentWindow.dispatchEvent(new Event('resize'));
    hen = setInterval(() => { if (d.querySelector('#chay')?.textContent === 'Xem lại') dong(); else am.dat(+d.querySelector('#thanh').value); }, 120);
  } catch { /* không chỉnh được thì vẫn có nút Bỏ qua */ } };
}

// ---------------- trận đánh ----------------
function canhBaoTrum() {   // trước trận Trùm: nói rõ sức mạnh đội và cái giá của việc thua, cho người chơi quyết định
  const s = S.s, ds = doiTran(), n = nTran(), s2 = ds.filter(u => u.sao >= 2).length, ph = s.phepMang.filter(Boolean).length, yeu = ds.length < n || s2 < Math.ceil(ds.length / 2);
  const dong = (c, t) => `<li class="${c}">${t}</li>`;
  return new Promise(xong => { const m = document.createElement('div'); m.className = 'phu'; m.id = 'cb-trum';
    m.innerHTML = `<div class="hop hop-phu" role="dialog" aria-modal="true" aria-label="Chuẩn bị đánh Trùm"><h2>Trùm Bình Áp</h2><p class="mo">Trận khó nhất của ${TEN_KY[s.theKy - 1]}. Quân bị hạ trong trận này mất hẳn, muốn có lại phải mua lại.${s.trumMau < 1 ? ` Trùm đang còn ${Math.round(s.trumMau * 100)}% máu.` : ''}</p>
      <ul class="cb-ds">${dong(ds.length < n ? 'xau' : 'tot', `Quân ra trận: <b>${ds.length}/${n}</b>${ds.length < n ? ' (còn ô trống)' : ''}`)}${dong(s2 >= Math.ceil(ds.length / 2) ? 'tot' : 'xau', `Quân từ 2★ trở lên: <b>${s2}/${ds.length}</b>${s2 < Math.ceil(ds.length / 2) ? ' (nên ghép thêm sao)' : ''}`)}${dong(ph ? 'tot' : 'xau', `Phép mang theo: <b>${ph}</b>/2`)}${dong(s.nang >= 100 ? 'tot' : 'vua', `Hóa thân: ${s.nang >= 100 ? 'sẵn sàng' : `chưa đủ năng lượng (${s.nang}/100 ⚡)`}`)}</ul>
      <p class="nho-chu">Trùm đổi thế ở 70% và 35% máu và được bảo vệ vài giây lúc đổi. Hóa thân rút rất nhiều máu Trùm nhưng chưa chắc hạ hẳn, nên giữ thêm phép.</p>
      <p class="${yeu ? 'sai' : 'dung'}">${yeu ? 'Đội còn yếu: nên Cày đề kiếm vàng, mua và ghép sao rồi hãy đánh.' : 'Đội đã khá ổn. Chúc may mắn!'}</p>
      <div class="nut-hang"><button class="${yeu ? '' : 'chinh '}lon" id="cb-danh">Vẫn đánh Trùm</button><button class="${yeu ? 'chinh ' : ''}lon" id="cb-lui">Chuẩn bị thêm</button></div></div>`;
    document.body.append(m); amHieu('ui_open'); const k = ok => { m.remove(); amHieu('ui_close'); xong(ok); }; $('#cb-danh', m).onclick = () => k(true); $('#cb-lui', m).onclick = () => k(false); $(yeu ? '#cb-lui' : '#cb-danh', m).focus(); });
}
async function vaoTranDau() {
  const s = S.s, ds = doiTran(); if (!ds.length) { amHieu('ui_error'); thongBao('Chưa có quân ra trận! Vào Chuẩn bị để mua và đặt quân.', '#ffd24a', 3000); return chuanBi(); }
  if (s.vongCho) { thongBao('Chọn trang bị ở vòng đi chợ trước đã.', '#ffd24a', 2600); return vongCho(); }
  if (s.vong === 5 && !(await canhBaoTrum())) return chuanBi();
  const hoi = s.vong === 5 ? s.trumMau + (1 - s.trumMau) / 2 : 1, ta = dungDoi(ds, s.theKy, thaoToc()), dich = quanDich(s.vong, s.theKy, hoi, s.cap), T = new Tran({ ta, dich, phep: s.phepMang, no: s.no, nang: s.nang, theKy: s.theKy, vong: s.vong }); dongTran = T;
  nhac('chuan-bi'); napCanh(s.vong === 5 ? 'trum-1' : 'tran'); nap_truoc('gp_round_start', 'cbt_hit_melee', 'cbt_hit_magic', 'cbt_unit_death', 'cbt_skill_ready', 'cbt_skill_whirlwind', 'cbt_skill_cannon_charge', 'cbt_skill_cannon', 'cbt_skill_execute', 'cbt_crit', 'cbt_heal', 'gp_countdown_tick', ...new Set(ds.map(u => 'cbt_cast_' + u.toc)), 'cbt_ultimate_film', 'cbt_ultimate_drain', 'cbt_round_win', 'cbt_round_lose', ...s.phepMang.filter(Boolean).map(p => 'cbt_spell_' + p.toc), ...(s.vong === 5 ? ['cbt_boss_roar', 'cbt_boss_phase', 'cbt_victory', 'cbt_defeat'] : [])); gd.className = 'man tran'; gd.innerHTML = '<div class="cho-t">Đang dựng sàn đấu…</div>'; let tocDo = 1, dangPhim = false, giayBao = 0; const boss0 = s.vong === 5;
  await C.vaoTran(T, { sanSang: dungHud, moi: capNhat, xong: ketThuc, thongBao: (t, m) => thongBao(t, m, 1800) });
  function dungHud() {
    amHieu('gp_round_start'); nhac(s.vong === 5 ? 'trum-1' : 'tran'); if (s.vong === 5) napCanh('trum-3');
    if (innerHeight > innerWidth * 1.15) thongBao('Xoay ngang điện thoại để xem trận rõ hơn.', '#ffd24a', 4500);
    const boss = s.vong === 5; gd.innerHTML = `<div class="tran-dau"><div class="t-t"><b>${TEN_KY[s.theKy - 1]} · ${boss ? 'Trùm Bình Áp' : 'Vòng ' + s.vong}</b><span id="gh" class="dh"></span><div class="t-p">${[1, 2, 3].map(k => `<button class="nho tdo ${k === 1 ? 'dang' : ''}" data-v="${k}">x${k}</button>`).join('')}<button class="nho" id="tam" aria-label="Tạm dừng (phím Esc)">❚❚ Tạm dừng</button></div></div>
      ${boss ? `<div class="boss-bar"><span>Trùm Bình Áp</span><div><i id="bb"></i><u id="bb2"></u></div></div>` : ''}
      <div class="t-d"><div class="no"><span>Nộ <b id="no-n">0</b></span><div><i id="no"></i><s style="left:40%"></s><s style="left:60%"></s><s style="left:70%"></s></div></div><div class="t-nut">${[0, 1, 2].map(i => `<button class="sk spl phep-t" data-p="${i}" style="--m:#8d62de"><kbd>${i + 1}</kbd><span class="pt" id="pt${i}"></span></button>`).join('')}${skHtml('hat', 'W', '#4fd8ff', 'hat', 'Cuồng Phong', '40 Nộ', 'hat-s')}${skHtml('vua', 'Q', '#ff5a4a', 'tatsat', 'Tất sát', '60 Nộ', 'vua-s')}${skHtml('phao', 'R', '#ffb02e', 'phao', 'Pháo Chấn Khí', '70 Nộ', 'phao-s')}${skHtml('lon', 'E', '#ff5ad0', 'hoathan', 'Hóa thân', '', 'lon-s')}</div></div></div>`;
    $$('.tdo').forEach(b => b.onclick = () => { tocDo = +b.dataset.v; C.datTocDo(tocDo); $$('.tdo').forEach(x => x.classList.toggle('dang', x === b)); }); 
    $$('.phep-t').forEach(b => b.onclick = () => T.tungPhep(+b.dataset.p)); const tamDung = () => {   // menu tạm dừng: tiếp tục, chỉnh âm thanh, rút quân (hai bước để khỏi bấm nhầm)
      if (document.getElementById('tam-hop') || dangPhim || T.xong) return; const cu = tocDo; C.datTocDo(0); amHieu('ui_open');
      const m = document.createElement('div'); m.className = 'phu'; m.id = 'tam-hop'; m.innerHTML = `<div class="hop hop-phu" role="dialog" aria-modal="true" aria-label="Tạm dừng"><h2>Tạm dừng</h2>${amThanhHtml()}<div class="nut-hang"><button class="chinh lon" id="tiep">Tiếp tục</button></div><div class="rut-khu"><button class="nho nguy" id="rut">Rút quân…</button></div></div>`; document.body.append(m); ganAmThanh(m);
      const dong = () => { amHieu('ui_close'); m.remove(); removeEventListener('keydown', esc, true); C.datTocDo(cu); }, esc = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); dong(); } }; addEventListener('keydown', esc, true); $('#tiep', m).focus(); $('#tiep', m).onclick = dong;
      $('#rut', m).onclick = () => { $('.rut-khu', m).innerHTML = '<p class="mo">Rút quân? Vòng này tính thua nhưng quân còn sống được giữ.</p><div class="nut-hang"><button class="nguy" id="rut-ok">Rút quân</button><button id="rut-huy">Không, đánh tiếp</button></div>'; $('#rut-ok', m).onclick = () => { m.remove(); removeEventListener('keydown', esc, true); C.datTocDo(cu); T.rut(); }; $('#rut-huy', m).onclick = dong; };
    };
    $('#tam').onclick = tamDung;
    const thieu = (ok, nd, can) => { if (!ok) amHieu('ui_error'); if (!ok) thongBao(T.no < can ? `Cần ${can} Nộ (đang có ${Math.floor(T.no)}). Nộ tăng theo thời gian và khi hạ địch.` : nd, '#ffd24a'); };
    $('#vua').onclick = () => thieu(T.tatSatVua(), 'Chưa dùng được lúc này', 60); $('#hat').onclick = () => thieu(T.hatTung(), T.cdHat > 0 ? 'Cuồng Phong đang hồi, chờ ' + Math.ceil(T.cdHat) + ' giây' : 'Không có địch trong tầm', NO_HAT); $('#phao').onclick = () => thieu(T.phao(), T.daPhao ? 'Mỗi vòng chỉ bắn Pháo Chấn Khí một lần' : 'Không có địch phía trước', NO_PHAO); $('#lon').onclick = () => {
      if (dangPhim) return; if (!T.duocHoaThan()) amHieu('ui_error'); if (T.daHoaThan) return thongBao('Mỗi vòng chỉ Hóa thân một lần', '#ffd24a');
      if (!T.duocHoaThan()) return thongBao(`Hóa thân cần đủ cả hai: 100 Nộ (đang có ${Math.floor(T.no)}) và 100 ⚡ (đang có ${Math.floor(T.nang)}). ⚡ kiếm bằng câu Vận dụng khi cày đề.`, '#ffd24a', 3400);
      dangPhim = true; C.datTocDo(0); C.tamDungVe(true); phim(() => { dangPhim = false; C.tamDungVe(false); C.datTocDo(tocDo); T.tatSatLon(); });   // dừng trận, chiếu phim, xong mới tung đòn
    };
  }
  let caoTrao = false; const preSk = {}, SK_AM = { '#hat': 0, '#vua': 3, '#phao': 5, '#lon': 7 };
  function capNhat(t) {
    if (!$('#gh')) return; if (!caoTrao && !boss0 && t.gioiHan - t.t <= 10) { caoTrao = true; nhac('tran-gap'); } { const con = Math.ceil(t.gioiHan - t.t); if (con <= 5 && con > 0 && con !== giayBao) { giayBao = con; amHieu('gp_countdown_tick'); } } $('#gh').textContent = Math.max(0, Math.ceil(t.gioiHan - t.t)) + ' s'; $('#no').style.width = t.no + '%'; $('#no-n').textContent = Math.floor(t.no); const sk = (id, ok, p) => { const b = $(id); b.classList.toggle('khoa', !ok); b.classList.toggle('san', ok); b.style.setProperty('--p', ok ? 1 : Math.max(0, Math.min(1, p))); if (id in preSk && ok && !preSk[id]) amHieu('cbt_skill_ready', { bac: SK_AM[id] }); preSk[id] = ok; }; sk('#vua', t.no >= 60, t.no / 60); sk('#hat', t.no >= NO_HAT && t.cdHat <= 0, t.cdHat > 0 ? 1 - t.cdHat / 5 : t.no / NO_HAT); sk('#phao', t.no >= NO_PHAO && !t.daPhao && t.phaoLich == null, t.daPhao ? 0 : t.no / NO_PHAO); $('#hat-s').textContent = t.cdHat > 0 ? 'hồi ' + Math.ceil(t.cdHat) + ' s' : '40 Nộ'; $('#phao-s').textContent = t.daPhao ? 'đã bắn' : '70 Nộ';
    const du = t.duocHoaThan(); sk('#lon', du, t.daHoaThan ? 0 : Math.min(t.no / 100, t.nang / 100)); $('#lon-s').textContent = t.daHoaThan ? 'đã dùng' : t.nang >= 100 ? '100 Nộ + 100⚡' : `cần 100⚡ (có ${Math.floor(t.nang)})`;
    t.phep.forEach((p, i) => { const b = $('#pt' + i); if (!b) return; const nut = b.parentElement; nut.disabled = !p || t.dungPhep >= 2 || t.cdPhep > 0;
      const k = p ? p.toc + p.sao + Math.ceil(t.cdPhep) + (t.dungPhep >= 2) : ''; if (b._k === k) { if (p) nut.querySelector('.sk-nap')?.style.setProperty('--p', t.cdPhep > 0 ? 1 - t.cdPhep / 8 : 1); return; } b._k = k;
      if (p) nut.style.setProperty('--m', mauToc(p.toc)); b.innerHTML = p ? `<span class="sk-ic">${quaCau(p.toc)}<i class="sk-nap" style="--p:${t.cdPhep > 0 ? 1 - t.cdPhep / 8 : 1}"></i>${t.cdPhep > 0 ? `<span class="hoi-p">${Math.ceil(t.cdPhep)}</span>` : ''}</span><b class="ten-p">${TOC_THEO[p.toc].phep}</b>${saoH(p.sao)}` : '<span class="sk-ic"><span class="mo">trống</span></span>'; });
    const b = t.dich.find(u => u.kieu === 'trum'); if (b && $('#bb')) { $('#bb').style.width = Math.max(0, b.hp / b.hpMax * 100) + '%'; }
  }
  const phim_ = ev => { if (!dongTran || dongTran !== T || T.xong) return; if (ev.key === 'Escape') return $('#tam')?.click(); if (document.getElementById('tam-hop') || document.getElementById('cd-hop')) return; if (ev.key === '1' || ev.key === '2' || ev.key === '3') T.tungPhep(+ev.key - 1); else if (ev.key === 'q' || ev.key === 'Q') $('#vua').click(); else if (ev.key === 'w' || ev.key === 'W') $('#hat').click(); else if (ev.key === 'r' || ev.key === 'R') $('#phao').click(); else if (ev.key === 'e' || ev.key === 'E') $('#lon').click(); };
  removeEventListener('keydown', window._ph); window._ph = phim_; addEventListener('keydown', phim_);
}
async function ketThuc(T) {
  const s = S.s, r = T.ketQua(), boss = s.vong === 5; let ghi = [];
  for (const id of (s.thu ? [] : r.chet)) { const u = quan(id); if (u) { traTb(u); s.doi = s.doi.filter(o => o !== u); for (const k of ['tran', 'cho']) { const i = s[k].indexOf(id); if (i >= 0) s[k][i] = null; } ghi.push(u); } }
  T.phep.forEach((p, i) => { if (!p) s.phepMang[i] = null; }); dieu(boss ? r.thang ? 'cbt_victory' : 'cbt_defeat' : r.thang ? 'cbt_round_win' : 'cbt_round_lose', r.thang ? 'ket-thang' : 'chuan-bi'); s.no = Math.floor(r.no); s.nang = r.nang; const truoc = { theKy: s.theKy, vong: s.vong };
  let tin = '', lenCap = 0, vongChoMoi = null;
  const tt = r.rut ? { co: 0, trum: 0, chuoi: 0, lai: 0, thua: 0, xp: 0, tong: 0 } : tinhThuong({ thang: r.thang, vong: s.vong, theKy: s.theKy, chuoi: s.chuoi, vang: s.vang }), thuong = tt.tong;   // rút quân không được thưởng gì, để không bị lợi dụng
  s.vang += thuong; if (!r.rut) lenCap = xpVong(); s.chuoi = r.thang ? s.chuoi + 1 : 0;
  if (r.thang) { for (const id of r.sot) { const u = quan(id); if (u) u.ct = Math.min(4, (u.ct || 0) + 1); } if (boss) { s.trumMau = 1; if (s.theKy < 4) { s.theKy++; s.vong = 1; moRong(); tin = `Bạn hạ Trùm và bước sang ${TEN_KY[s.theKy - 1]}: quái và Trùm mạnh hơn, cấp của bạn càng quan trọng.`; } else { s.xong = true; s.vong = 1; tin = 'Bạn đã hạ Trùm ở thế kỷ cuối cùng! Chiến dịch hoàn thành.'; } } else s.vong++; lamMoiCua(); if (!s.xong && VONG_CHO[s.vong]) vongChoMoi = taoVongCho(); setTimeout(() => amHieu('gp_gold'), 1800); }
  else if (boss && r.mauTrum != null) s.trumMau = Math.max(.05, r.mauTrum);
  if (s.thu) thuLamDay(); s.cua.length || lamMoiCua(); luu(); if (!s.thu) gui({ tran: { thang: r.thang, trum: r.thang && boss ? truoc.theKy : 0, theKy: s.theKy } }).catch(() => {}); removeEventListener('keydown', window._ph); C.roiCanh(); dongTran = null;
  const goiY = []; if (!r.thang) { if (!T.phepDung.length && T.phep.some(Boolean)) goiY.push('Bạn chưa dùng phép bổ trợ. Hãy tung phép khi địch dồn lại.'); if (!T.daHoaThan && s.nang >= 100) goiY.push('Bạn còn ⚡ Năng lượng nhưng chưa gọi Hóa thân: giữ đủ 100 Nộ rồi bấm E.'); if (s.doi.filter(u => u.sao === 1).length > s.doi.length / 2) goiY.push('Nhiều quân còn 1 sao. Cày đề kiếm vàng rồi ghép sao sẽ mạnh lên nhiều.'); if (r.hetGio) goiY.push('Hết giờ mà chưa hạ được địch: cần thêm quân Tấn công.'); if (boss && r.mauTrum != null) goiY.push(`Trùm còn ${Math.round(r.mauTrum * 100)}% máu. Lần sau Trùm chỉ hồi một nửa số máu đã mất.`); }
  const hat = boss && r.thang, tenKy = TEN_KY[truoc.theKy - 1];
  man('ket', `<main class="hop rong ket-tran ${hat ? 'ket-trum' : ''}">${hat ? `<div class="kim-m" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i class="kim" style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * .25}s;--h:${[40, 50, 130, 48, 160, 30][i % 6]}"></i>`).join('')}</div><div class="vuong" aria-hidden="true">👑</div>` : ''}<h1 class="${r.thang ? 'dung' : 'sai'}">${hat ? (s.xong ? 'Hoàn thành chiến dịch!' : 'Hạ được Trùm Bình Áp!') : r.thang ? 'Chiến thắng!' : r.rut ? 'Đã rút quân' : 'Thất bại'}</h1>${hat ? `<p class="mo tk">${tenKy} hoàn thành${s.xong ? '' : `. Bước sang ${TEN_KY[s.theKy - 1]}`}</p>` : ''}<p class="mo">${gio(r.giay)} · ${boss ? 'Trận Trùm' : 'Vòng ' + truoc.vong}</p>
    ${r.rut ? '<p class="mo">Rút quân thì không nhận vàng và kinh nghiệm.</p>' : `<ul class="thuong" aria-label="Thưởng sau trận">${[['Thắng vòng', tt.co], ['Hạ Trùm', tt.trum], ['Thắng liên tiếp (' + (s.chuoi) + ' trận)', tt.chuoi], ['Lãi tiết kiệm', tt.lai], ['Thua vẫn có chút vàng', tt.thua]].filter(x => x[1]).map(x => `<li><span>${x[0]}</span><b>+${x[1]} 🪙</b></li>`).join('')}<li class="tong"><span>Kinh nghiệm</span><b>+${XP_VONG} XP</b></li><li class="tong"><span>Tổng vàng nhận</span><b>+${thuong} 🪙</b></li></ul>${lenCap ? `<p class="dung">Lên cấp ${s.cap}! Mở thêm ô ra trận.</p>` : ''}`}
    <div class="so-lon"><div><b>${r.sot.length}</b><span>quân sống sót${r.thang ? ' (+1 Chiến tích)' : ''}</span></div><div><b class="${ghi.length ? 'sai' : ''}">${ghi.length}</b><span>quân đã mất hẳn</span></div>${boss && r.mauTrum != null && !r.thang ? `<div><b>${Math.round(r.mauTrum * 100)}%</b><span>máu Trùm còn lại</span></div>` : ''}</div>
    ${ghi.length ? `<p class="mo">Đã mất: ${ghi.map(u => TOC_THEO[u.toc].ten + ' ' + LOAI[u.loai].ten + ' ' + sao(u.sao)).join(', ')}. Muốn có lại phải mua lại ở cửa hàng.</p>` : ''}${tin ? `<p class="dung">${tin}</p>` : ''}
    ${goiY.length ? `<h3>Gợi ý cho lần sau</h3><ul>${goiY.map(g => `<li>${e(g)}</li>`).join('')}</ul>` : ''}<div class="nut-hang"><button class="chinh" data-a="${vongChoMoi ? 'vongCho' : hat ? 'chuanBi' : r.thang ? 'tran' : 'cay'}">${vongChoMoi ? 'Vào vòng đi chợ: nhận trang bị' : hat ? 'Chuẩn bị đội cho thế kỷ mới' : r.thang ? 'Trận tiếp theo' : 'Cày đề kiếm thêm'}</button><button data-a="${vongChoMoi ? 'chuanBi' : hat ? 'tran' : 'chuanBi'}">${vongChoMoi ? 'Chuẩn bị đội' : hat ? 'Ra trận ngay' : 'Chuẩn bị đội'}</button><button data-a="chinh">Trang chính</button></div></main>`);
}

// ---------------- vòng đi chợ: chọn 1 trong vài trang bị ngẫu nhiên hợp với đội ----------------
function vongCho() {
  const s = S.s, v = s.vongCho; if (!v) return chinh(); amHieu('ui_open');
  man('vcho', `<main class="hop rong vcho"><h2>Vòng đi chợ</h2><p class="mo">${e(v.ten)}: ${e(v.mo)}. Các món được chọn ngẫu nhiên nhưng hợp với vai các quân trong đội bạn.</p>
    <div class="cho-ds">${v.ds.map((id, i) => { const d = donTb(id); return `<button class="cho-the ${laThanhPham(id) ? 'ht' : ''}" data-c="${i}">${bieuTb(id)}<b>${e(d.ten)}</b><span>${e(d.mo)}</span>${laThanhPham(id) ? `<small>${d.tp.map(x => TP[x].ten).join(' + ')}</small>` : '<small>Thành phần: ghép đôi thành món mạnh hơn</small>'}</button>`; }).join('')}</div>
    <p class="nho-chu">Chọn một món. Các món còn lại không lấy được nữa. Xong bạn sang màn Chuẩn bị để lắp ngay.</p></main>`);
  $$('[data-c]').forEach(b => b.onclick = () => { const id = chonVongCho(+b.dataset.c); luu(); amHieu('gp_item_combine'); thongBao('Nhận ' + donTb(id).ten, '#ffd24a'); hieuTb = { kho: id }; chon = null; chonTb = null; camQ = null; chuanBi(); });
}
function theLe(tab = 'cach') { man('tl', theLeHtml(tab)); ganTheLe(gd, theLe); }

// ---------------- bảng xếp hạng, hồ sơ ----------------
function xepHang() { man('xh', khungBxh()); ganBxh(gd, { api, toi: S.s.ten, moHoSo: t => hoSo(t, true) }); }
async function hoSo(ten, quayLai) {
  man('hs', `<main class="hop rong">${quayLai ? '<button class="nho ve-bx" data-a="xepHang">‹ Bảng xếp hạng</button>' : ''}<div id="hs"><h2>${e(ten)}</h2><p class="mo">Đang tải…</p></div></main>`);
  const c = $('#hs'), laToi = ten.toLowerCase() === S.s.ten.toLowerCase();
  let p, bx; try { [p, bx] = await Promise.all([api.nguoi(ten), api.xepHang('nangLuc').catch(() => null)]); } catch { if (c.isConnected) c.innerHTML = `<h2>${e(ten)}</h2><p class="sai">Không tải được số liệu. Kiểm tra mạng rồi mở lại.</p>`; return; }
  if (laToi) { S.s.nangLuc = p.nangLuc; luu(); } if (c.isConnected) { c.innerHTML = hoSoHtml(p, bx, laToi); ganHoSo(c, p); }
}

khoiDong().catch(er => { console.error(er); gd.innerHTML = '<div class="hop"><p class="sai">Không tải được game: ' + e(er.message) + '</p></div>'; });
window.__cttt = { _am, S, C, vaoTranDau, chuanBi, themQuan, themPhep, ghep, luu, chinh, moRong, lamMoiCua, vongCho, theLe, taoVongCho, ketThuc };

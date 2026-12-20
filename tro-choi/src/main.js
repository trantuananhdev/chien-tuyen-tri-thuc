// Màn hình và luồng chơi: vào game -> chính -> cày đề / chuẩn bị / ra trận / thi thử -> bảng xếp hạng, hồ sơ.
import { TOC, TOC_THEO, TOC_THEO_CD, LOAI, TEN_KY, TEN_BAC, O_TRAN, GIA_ROLL, HANG, GIAY_BAC, NO_TOI_DA, NO_HAT, NO_PHAO } from './luat.js';
import { S, nap, luu, vaoGame, dangXuat, thao, thaoToc, quan, doiTran, nTran, ghep, ban, chuyen, moRong, thuBatDau, thuLamDay, lamMoiCua, quay, mua, mangPhep, tongPhep, gui, api, themQuan, themPhep } from './kho.js';
import { e, chonCau, chayPhien, tongKet, goiPhien, xao } from './cauhoi.js';
import { Tran, dungDoi, quanDich } from './tran.js';
import * as C from './canh.js';
import { nhac, dieu, hieu as amHieu, caiDat, datCai, nap_truoc, amDai } from './am-thanh.js';

const gd = document.getElementById('gd'), $ = (s, r = gd) => r.querySelector(s), $$ = (s, r = gd) => [...r.querySelectorAll(s)];
let BANK = [], CD = {}, dongTran = null;
const fmt = n => Math.round(n * 10) / 10, pc = (a, b) => b ? Math.round(a / b * 100) : 0, gio = s => s >= 60 ? Math.floor(s / 60) + ' phút ' + Math.round(s % 60) + ' giây' : Math.round(s) + ' giây';
export function thongBao(t, mau = '#fff', ms = 2200) { const d = document.createElement('div'); d.className = 'tb'; d.style.borderColor = mau; d.innerHTML = e(t); document.getElementById('tbao').append(d); setTimeout(() => d.remove(), ms); }
const sao = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const mauToc = id => TOC_THEO[id].mau;

async function khoiDong() {
  const nutAm = document.createElement('button'); nutAm.id = 'am-nut'; nutAm.title = 'Bật/tắt âm thanh (phím M)'; document.body.append(nutAm);
  const veAm = () => { nutAm.textContent = caiDat().tat ? '🔇' : '🔊'; nutAm.classList.toggle('tat', caiDat().tat); };
  const doiAm = () => { datCai('tat', !caiDat().tat); veAm(); }; nutAm.onclick = doiAm; veAm();
  addEventListener('keydown', ev => { if (ev.key === 'm' || ev.key === 'M') { const t = ev.target.tagName; if (t !== 'INPUT' && t !== 'TEXTAREA') doiAm(); } });
  document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (b && !b.disabled && !b.closest('.tran-dau') && b.id !== 'am-nut') amHieu('bam', { gian: 60, to: .5 }); });
  nap_truoc('bam', 'dung', 'sai', 'hoa-than-phim', 'hoa-than-xa');
  C.khoiTao(document.getElementById('goc'));
  const j = await fetch('cau-hoi.json').then(r => r.json()); BANK = j.cauHoi; CD = j.chuDe;
  if (nap()) { if (THU === '1') { thuBatDau(); luu(); } else if (THU === '0') { S.s.thu = false; luu(); } moRong(); chinh(); api.dangKy().then(h => { S.s.hs = h; S.s.nangLuc = h.nangLuc; luu(); }).catch(() => {}); } else vao();
}

// ---------------- vào game ----------------
function vao(loi = '') {
  nhac('menu');
  C.dungDoi([]); gd.className = 'man vao';
  gd.innerHTML = `<div class="hop vao-hop"><h1>Chiến Tuyến<br>Tri Thức</h1><p class="mo">Giải đề Vật lí 12, chương Chất khí. Giải đúng để có vàng và phép, dựng đội hình rồi hạ Trùm Bình Áp.</p>
    <label>Tên của bạn (hiện trên bảng xếp hạng)<input id="ten" maxlength="20" placeholder="Ví dụ: Minh Anh" autocomplete="nickname"></label><div class="loi" id="loi">${e(loi)}</div><button class="chinh lon" id="vao">Vào chơi</button>
    <p class="nho-chu">Không cần mật khẩu. Máy này nhớ bạn là chủ của tên đó, nên người khác không thể dùng lại tên của bạn.</p></div>`;
  const ok = async () => {
    const ten = $('#ten').value.replace(/\s+/g, ' ').trim(); if (ten.length < 2) return $('#loi').textContent = 'Tên cần ít nhất 2 ký tự'; $('#vao').disabled = true; $('#loi').textContent = '';
    vaoGame(ten); if (THU === '1') { thuBatDau(); luu(); } try { const h = await api.dangKy(); S.s.hs = h; S.s.nangLuc = h.nangLuc; luu(); } catch (er) { if (er.ma === 409) { dangXuat(); $('#vao').disabled = false; return $('#loi').textContent = er.message; } thongBao('Chưa kết nối được máy chủ. Bạn vẫn chơi được, kết quả sẽ gửi sau.', '#ffd24a', 3500); }
    moRong(); if (!S.s.cua.length) lamMoiCua(); luu(); chinh();
  };
  $('#vao').onclick = ok; $('#ten').onkeydown = ev => { if (ev.key === 'Enter') ok(); }; $('#ten').focus();
}

// ---------------- khung chung ----------------
const dau = () => { const s = S.s; return `<header class="dau"><div class="dau-t"><b class="logo">CTTT</b><span class="ten-ng">${e(s.ten)}</span><span class="hang">${HANG(s.nangLuc)} · ${Math.round(s.nangLuc)}</span>${s.thu ? '<span class="thu-tag" title="Quân 3 sao, không mất quân, vàng và năng lượng đầy. Chỉ có ở localhost.">CHẾ ĐỘ THỬ</span>' : ''}</div>
  <div class="dau-p"><span class="tien" title="Vàng">🪙 ${Math.floor(s.vang)}</span><span class="tien" title="Năng lượng Hóa thân (100 mỗi cấp)">⚡ ${s.nang}</span><button class="nho" data-a="chinh">Trang chính</button></div></header>`; };
const THU = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('thu') : null;   // ?thu=1 bật, ?thu=0 tắt chế độ thử
const NHAC_MAN = { cay: 'menu', chinh: 'menu', chuanbi: 'chuan-bi', hs: 'menu', xh: 'menu', ket: false, giai: false };
function man(ten, html, lop = '') { { const nm = ten in NHAC_MAN ? NHAC_MAN[ten] : 'menu'; if (nm) nhac(nm); } gd.className = 'man ' + ten + ' ' + lop; gd.innerHTML = dau() + html; $$('[data-a]').forEach(b => b.onclick = () => ({ chinh, cay, chuanBi, thi, xepHang, hoSo: () => hoSo(S.s.ten), tran: vaoTranDau, doi: () => { dangXuat(); vao(); }, phim }[b.dataset.a]?.())); }
async function nenDoi() { const ds = doiTran().map(u => ({ toc: u.toc, loai: u.loai, sao: u.sao })); await C.dungDoi(ds); }

// ---------------- trang chính ----------------
function chinh() {
  const s = S.s; nenDoi(); const boss = s.vong === 5;
  man('chinh', `<main class="chinh-bo"><section class="hop tiendo"><h2>${TEN_KY[s.theKy - 1]} · ${boss ? 'Trùm Bình Áp' : 'Vòng ' + s.vong + '/4'}</h2>
      <div class="vong">${[1, 2, 3, 4, 5].map(v => `<i class="${v < s.vong ? 'xong' : v === s.vong ? 'nay' : ''}">${v === 5 ? '👑' : v}</i>`).join('')}</div>
      ${s.xong ? '<p class="dung">Bạn đã hạ Trùm ở cả bốn thế kỷ. Cứ tiếp tục đánh để leo bảng xếp hạng!</p>' : ''}
      <p class="mo">${doiTran().length ? 'Đội ra trận: ' + doiTran().length + '/' + nTran() + ' quân' : 'Chưa có quân ra trận. Hãy cày đề lấy vàng rồi vào Chuẩn bị.'}${boss && s.trumMau < 1 ? ` · Trùm còn <b>${Math.round(s.trumMau * 100)}%</b> máu` : ''}</p>
      <div class="nut-hang"><button class="chinh lon" data-a="tran">Ra trận</button><button class="lon" data-a="chuanBi">Chuẩn bị đội</button></div>
      <div class="nut-hang"><button data-a="cay">Cày đề</button><button data-a="thi">Thi thử</button><button data-a="xepHang">Bảng xếp hạng</button><button data-a="hoSo">Hồ sơ</button></div></section>
    <section class="hop thao"><h3>Độ thạo 8 Tộc</h3>${TOC.map(t => { const k = thao(t.cd), g = s.gan[t.cd] || []; return `<div class="thao-h" style="--m:${t.mau}"><b>${t.ten}</b><span class="sao">${sao(k)}</span><span class="mo">${g.length < 10 ? `${g.length}/10 câu` : pc(g.reduce((a, b) => a + b, 0), g.length) + '%'}</span></div>`; }).join('')}
      <p class="nho-chu">Đúng từ 60%, 75%, 90% trong 20 câu gần nhất: quân của Tộc đó mạnh thêm 10%, 20%, 30%.</p><div class="nut-hang"><button class="nho" data-a="phim">▶ Xem phim Hóa thân</button><button class="nho" data-a="doi">Đổi người chơi</button></div></section></main>`);
}

// ---------------- cày đề ----------------
function cay() {
  const s = S.s, goi = { nhe: ['Nhẹ mà nhiều', '15 câu Nhận biết và Thông hiểu, kiếm vàng nhanh'], can: ['Cân bằng', '15 câu đủ bốn bậc, vàng đều'], sau: ['Ít mà sâu', '8 câu Vận dụng và Vận dụng cao, nhiều năng lượng Hóa thân'], sai: ['Ôn câu sai', 'Làm lại những câu từng sai']};
  man('cay', `<main class="hop rong"><h2>Cày đề</h2><p class="mo">Luyện không giới hạn, sai không mất gì. Câu làm đúng rồi vẫn ra lại nhưng chỉ được 50% vàng (câu đã thạo được 30%). Cứ 5 câu đúng cùng một Tộc cho 1 phép bổ trợ.</p>
    <label>Chủ đề<select id="cd"><option value="">Tất cả chủ đề</option>${TOC.map(t => `<option value="${t.cd}">${t.ten}: ${e(CD[t.cd])}</option>`).join('')}</select></label>
    <div class="goi">${Object.entries(goi).map(([k, [t, m]]) => `<button class="goi-n" data-g="${k}"><b>${t}</b><span>${m}</span></button>`).join('')}</div>
    <p class="nho-chu">Trợ giúp: mỗi phiên 2 lượt, thêm 1 cho mỗi quân Hỗ trợ ra trận (tối đa 4). Câu dùng trợ giúp chỉ được nửa vàng và không cho phép hay năng lượng.</p></main>`);
  $$('.goi-n').forEach(b => b.onclick = async () => {
    const g = b.dataset.g, cd = $('#cd').value || null, quy = { nhe: [{ bac: [1], n: 7 }, { bac: [2], n: 8 }], can: [{ bac: [1], n: 5 }, { bac: [2], n: 4 }, { bac: [3], n: 4 }, { bac: [4], n: 2 }], sau: [{ bac: [3], n: 4 }, { bac: [4], n: 4 }], sai: [{ bac: [1, 2, 3, 4], n: 12 }] }[g];
    let ds = chonCau(BANK, quy, { cd, chiSai: g === 'sai' }); if (g === 'sai' && !ds.length) return thongBao('Chưa có câu sai nào để ôn. Hãy thử gói khác.', '#ffd24a'); if (!ds.length) return thongBao('Không đủ câu cho lựa chọn này.', '#ffd24a');
    C.dungDoi([]); const tro = Math.min(4, 2 + doiTran().filter(u => u.loai === 'ho').length); await phienGiai(ds, { thi: false, tro, tieuDe: goi[g][0] });
  });
}
async function phienGiai(ds, opts) {
  nhac(opts.thi ? 'thi-thu' : 'cay-de'); gd.className = 'man giai'; gd.innerHTML = ''; const r = await chayPhien(gd, ds, opts), t = tongKet(r); luu(); if (!r.kq.length) return opts.thi ? chinh() : cay();
  let hs = null; gd.innerHTML = '<div class="hop rong"><p class="mo">Đang lưu kết quả…</p></div>'; const nlTruoc = S.s.nangLuc; try { hs = await gui({ phien: goiPhien(r, opts.thi) }); } catch {} if (opts.thi && hs && hs.nangLuc > nlTruoc && HANG(hs.nangLuc) !== HANG(nlTruoc)) amHieu('len-hang');
  const vang = r.kq.reduce((a, k) => a + k.th.vang, 0), phep = r.kq.reduce((a, k) => a + k.th.phep, 0), nang = r.kq.reduce((a, k) => a + k.th.nang, 0);
  const theoBac = [1, 2, 3, 4].map(b => { const k = r.kq.filter(x => x.q.bac === b); return k.length ? `<tr><td>${TEN_BAC[b - 1]}</td><td>${k.length}</td><td>${pc(k.reduce((a, x) => a + x.d, 0), k.length)}%</td><td>${fmt(k.reduce((a, x) => a + x.s, 0) / k.length)} giây</td><td class="mo">chuẩn ${GIAY_BAC[b - 1]} giây</td></tr>` : ''; }).join('');
  const sai = r.kq.filter(k => k.d < .99);
  man('giai', `<main class="hop rong"><h2>${opts.thi ? 'Kết quả thi thử' : 'Kết quả'}</h2><div class="so-lon"><div><b>${fmt(t.d)}/${t.n}</b><span>câu đúng (${Math.round(t.tl * 100)}%)</span></div><div><b>${fmt(t.tb)} s</b><span>trung bình mỗi câu</span></div><div><b>${gio(t.g)}</b><span>tổng thời gian</span></div>
    ${opts.thi ? `<div><b>${hs ? Math.round(hs.nangLuc) : '?'}</b><span>Năng lực mới (${hs ? hs.hang : 'chưa kết nối'})</span></div>` : `<div><b>+${fmt(vang)}</b><span>vàng${phep ? ` · +${phep} phép` : ''}${nang ? ` · +${nang} ⚡` : ''}</span></div>`}</div>
    <table class="bang"><tr><th>Bậc</th><th>Câu</th><th>Đúng</th><th>Thời gian TB</th><th></th></tr>${theoBac}</table>
    ${sai.length ? `<h3>Câu chưa đúng (${sai.length})</h3><ol class="sai-ds">${sai.map(k => `<li>${e(k.q.hoi.slice(0, 140))}${k.q.hoi.length > 140 ? '…' : ''}</li>`).join('')}</ol><p class="nho-chu">Gói "Ôn câu sai" trong Cày đề sẽ đưa các câu này ra lại.</p>` : '<p class="dung">Không sai câu nào, tuyệt!</p>'}
    ${hs ? '' : '<p class="nho-chu">Chưa gửi được lên máy chủ. Game sẽ tự gửi lại ở lần sau.</p>'}<div class="nut-hang"><button class="chinh" data-a="${opts.thi ? 'thi' : 'cay'}">${opts.thi ? 'Thi lại' : 'Cày tiếp'}</button><button data-a="chuanBi">Chuẩn bị đội</button><button data-a="xepHang">Bảng xếp hạng</button></div></main>`);
}

// ---------------- thi thử ----------------
function thi() {
  man('cay', `<main class="hop rong"><h2>Thi thử</h2><p class="mo">20 câu đủ cả tám chủ đề, 25 phút, không trợ giúp. Kết quả quyết định <b>điểm Năng lực</b> và vị trí trên bảng xếp hạng. Luyện thoải mái ở Cày đề trước, vào đây khi đã sẵn sàng.</p>
    <p class="mo">Điểm Năng lực hiện tại: <b>${Math.round(S.s.nangLuc)}</b> (${HANG(S.s.nangLuc)}). Câu khó đúng thì tăng nhiều, câu dễ sai thì mất nhiều. Tốc độ từng câu cũng được ghi lại và người khác xem được.</p><div class="nut-hang"><button class="chinh lon" id="bd">Bắt đầu thi</button><button data-a="chinh">Để sau</button></div></main>`);
  $('#bd').onclick = async () => { const quy = [{ bac: [1], n: 4 }, { bac: [2], n: 5 }, { bac: [3], n: 7 }, { bac: [4], n: 4 }], ds = []; const cds = TOC.map(t => t.cd); for (const g of quy) ds.push(...xao(chonCau(BANK, [{ ...g, n: 40 }])).slice(0, g.n)); if (!ds.length) return;
    const cung = new Set(); const dau2 = []; for (const q of ds) { dau2.push(q); cung.add(q.chuDe); } await phienGiai(dau2.sort((a, b) => a.bac - b.bac), { thi: true, gioiHan: 1500, tieuDe: 'Thi thử' }); };
}

// ---------------- chuẩn bị ----------------
let chon = null;
function the(u, vi) {
  const t = TOC_THEO[u.toc], c = vi === 'tran' || vi === 'cho'; return `<div class="the ${chon === u.id ? 'chon' : ''}" data-u="${u.id}" style="--m:${t.mau}"><div class="the-a">${t.ten}</div><b>${LOAI[u.loai].ten}</b><div class="the-s"><span class="sao">${sao(u.sao)}</span>${u.ct ? `<span class="ct" title="Chiến tích: +${u.ct * 5}% máu và sát thương">⚔${u.ct}</span>` : ''}</div></div>`;
}
function chuanBi() {
  const s = S.s; if (!s.cua.length) lamMoiCua(); moRong(); const slots = (k, n) => Array.from({ length: n }, (_, i) => { const u = quan(s[k][i]); return `<div class="o ${k}" data-k="${k}" data-i="${i}">${u ? the(u, k) : `<span class="mo">${k === 'tran' ? 'Ô trận ' + (i + 1) : 'Chờ'}</span>`}</div>`; }).join('');
  const dem = {}; for (const u of s.doi) dem[u.toc + u.loai + u.sao] = (dem[u.toc + u.loai + u.sao] || 0) + 1;
  const cuaHtml = s.cua.map((c, i) => c ? `<button class="cua-the" data-m="${i}" style="--m:${mauToc(c.toc)}"><div class="the-a">${TOC_THEO[c.toc].ten}</div><b>${LOAI[c.loai].ten}</b><span class="mo">${LOAI[c.loai].ghi}</span><span class="gia">🪙 ${c.gia}</span>${dem[c.toc + c.loai + 1] ? `<span class="co">đã có ${dem[c.toc + c.loai + 1]}/3</span>` : ''}</button>` : '<div class="cua-the trong"></div>').join('');
  const cho = tongPhep(), mang = s.phepMang.map((p, i) => `<button class="phep-o" data-p="${i}">${p ? `<b style="color:${mauToc(p.toc)}">${TOC_THEO[p.toc].phep}</b><span class="sao">${sao(p.sao)}</span>` : '<span class="mo">+ chọn phép</span>'}</button>`).join('');
  const sel = chon && quan(chon); man('chuanbi', `<main class="cb"><section class="hop cb-trai"><h3>Đội ra trận <span class="mo">(${doiTran().length}/${nTran()}, ${TEN_KY[s.theKy - 1]})</span></h3><div class="luoi tran-l">${slots('tran', nTran())}</div>
      <h3>Hàng chờ <span class="mo">(quân ở đây không ra trận nên không bao giờ mất)</span></h3><div class="luoi cho-l">${slots('cho', 6)}</div>
      <div class="hanh">${sel ? `<span>Đang chọn: <b>${TOC_THEO[sel.toc].ten} ${LOAI[sel.loai].ten} ${sao(sel.sao)}</b></span><button class="nho" id="ban">Bán (+${LOAI[sel.loai].gia * 3 ** (sel.sao - 1)} vàng)</button><button class="nho" id="bo">Bỏ chọn</button>` : '<span class="mo">Bấm một quân, rồi bấm ô muốn đặt (hoặc ô có quân để đổi chỗ).</span>'}</div>
      <p class="nho-chu">3 quân giống hệt (cùng Tộc, loại, sao) tự ghép thành 1 quân sao cao hơn. Quân bị hạ trong trận sẽ mất hẳn.</p></section>
    <section class="hop cb-phai"><h3>Cửa hàng <span class="tien">🪙 ${Math.floor(s.vang)}</span></h3><div class="cua">${cuaHtml}</div>
      <div class="hanh"><button id="roll" ${s.vang < GIA_ROLL ? 'disabled' : ''}>Làm mới (🪙 ${GIA_ROLL})</button><label class="nho-chu">Ưu tiên Tộc <select id="tc"><option value="">Ngẫu nhiên</option>${TOC.map(t => `<option value="${t.id}" ${s.tocChinh === t.id ? 'selected' : ''}>${t.ten}</option>`).join('')}</select></label></div>
      <h3>Phép mang vào trận <span class="mo">(tối đa 2 phép mỗi vòng)</span></h3><div class="phep-ds">${mang}</div><p class="nho-chu">Kho phép: ${cho.length ? cho.map(p => `${TOC_THEO[p.toc].phep} ${sao(p.sao)} x${p.n}`).join(', ') : 'trống. Cứ 5 câu đúng cùng Tộc khi cày đề được 1 phép.'}</p>
      <div class="nut-hang"><button class="chinh lon" data-a="tran">Ra trận</button><button data-a="cay">Cày thêm đề</button></div></section></main>`);
  nenDoi(); const lai = () => chuanBi();
  $$('.the').forEach(t => t.onclick = ev => { ev.stopPropagation(); chon = chon === t.dataset.u ? null : t.dataset.u; lai(); });
  $$('.o').forEach(o => o.onclick = () => { if (!chon) { const id = s[o.dataset.k][+o.dataset.i]; if (id) { chon = id; lai(); } return; } chuyen(chon, { k: o.dataset.k, i: +o.dataset.i }); chon = null; luu(); lai(); });
  $$('.cua-the[data-m]').forEach(b => b.onclick = () => { const er = mua(+b.dataset.m); if (er) thongBao(er, '#ff8a8a'); else amHieu('mua'); luu(); lai(); });
  $('#roll').onclick = () => { amHieu('lam-moi'); quay(); luu(); lai(); }; $('#tc').onchange = ev => { s.tocChinh = ev.target.value || null; luu(); };
  if ($('#ban')) { $('#ban').onclick = () => { ban(chon); chon = null; luu(); lai(); }; $('#bo').onclick = () => { chon = null; lai(); }; }
  $$('.phep-o').forEach(b => b.onclick = () => menuPhep(+b.dataset.p));
}
function menuPhep(i) {
  const ds = tongPhep(), m = document.createElement('div'); m.className = 'phu'; m.innerHTML = `<div class="hop hop-phu"><h3>Chọn phép cho ô ${i + 1}</h3>${ds.map(p => `<button class="goi-n" data-t="${p.toc}" data-s="${p.sao}"><b style="color:${mauToc(p.toc)}">${TOC_THEO[p.toc].phep} ${sao(p.sao)}</b><span>có ${p.n}. ${TOC_THEO[p.toc].pt ? 'Cộng hưởng: ' + TOC_THEO[p.toc].pt : ''}</span></button>`).join('') || '<p class="mo">Kho phép đang trống.</p>'}<div class="nut-hang">${S.s.phepMang[i] ? '<button id="go">Gỡ phép này</button>' : ''}<button id="dong">Đóng</button></div></div>`; document.body.append(m);
  m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { mangPhep(i, b.dataset.t, +b.dataset.s); luu(); m.remove(); chuanBi(); }); $('#dong', m).onclick = () => m.remove(); if ($('#go', m)) $('#go', m).onclick = () => { mangPhep(i, null); luu(); m.remove(); chuanBi(); };
}

// ---------------- phim Hóa thân ----------------
function phim(sauKhi) {   // chiếu toàn màn hình, tự đóng khi hết phim (nút "Bỏ qua" ở góc)
  const m = document.createElement('div'); m.className = 'phu phu-phim'; m.innerHTML = `<div class="phim-ld">Đang tải phim Hóa thân… (trận đang tạm dừng)</div><iframe src="hoa-than.html" title="Phim Hóa thân"></iframe><button class="chinh" id="bo">Bỏ qua ▸▸</button>`; document.body.append(m); S.s.daXemPhim = true; luu();
  let xong = false, hen = 0; const am = amDai('hoa-than-phim'); const dong = () => { if (xong) return; xong = true; clearInterval(hen); am.dung(.35); m.remove(); sauKhi?.(); }; $('#bo', m).onclick = dong;
  const f = $('iframe', m); f.onload = () => { try {   // cùng nguồn gốc nên chỉnh được trang phim: ẩn thanh điều khiển, phủ kín màn, tự đóng khi tới cảnh cuối
    const d = f.contentDocument, st = d.createElement('style'); st.textContent = 'body{padding:0!important;gap:0!important;background:#000!important;align-items:center} .dk{display:none!important} #khung{width:min(100vw,calc(100vh * 16 / 9))!important;border-radius:0!important;pointer-events:none}'; d.head.append(st); f.contentWindow.dispatchEvent(new Event('resize'));
    hen = setInterval(() => { if (d.querySelector('#chay')?.textContent === 'Xem lại') dong(); else am.dat(+d.querySelector('#thanh').value); }, 120);
  } catch { /* không chỉnh được thì vẫn có nút Bỏ qua */ } };
}

// ---------------- trận đánh ----------------
async function vaoTranDau() {
  const s = S.s, ds = doiTran(); if (!ds.length) { thongBao('Chưa có quân ra trận! Vào Chuẩn bị để mua và đặt quân.', '#ffd24a', 3000); return chuanBi(); }
  const hoi = s.vong === 5 ? s.trumMau + (1 - s.trumMau) / 2 : 1, ta = dungDoi(ds, s.theKy, thaoToc()), dich = quanDich(s.vong, s.theKy, hoi), T = new Tran({ ta, dich, phep: s.phepMang, no: s.no, nang: s.nang, theKy: s.theKy, vong: s.vong }); dongTran = T;
  nhac(s.vong === 5 ? 'trum-1' : 'tran-' + s.theKy); gd.className = 'man tran'; gd.innerHTML = '<div class="cho-t">Đang dựng sàn đấu…</div>'; let tocDo = 1, dangPhim = false; const boss0 = s.vong === 5;
  await C.vaoTran(T, { sanSang: dungHud, moi: capNhat, xong: ketThuc, thongBao: (t, m) => thongBao(t, m, 1800) });
  function dungHud() {
    if (innerHeight > innerWidth * 1.15) thongBao('Xoay ngang điện thoại để xem trận rõ hơn.', '#ffd24a', 4500);
    const boss = s.vong === 5; gd.innerHTML = `<div class="tran-dau"><div class="t-t"><b>${TEN_KY[s.theKy - 1]} · ${boss ? 'Trùm Bình Áp' : 'Vòng ' + s.vong}</b><span id="gh" class="dh"></span><div class="t-p">${[1, 2, 3].map(k => `<button class="nho tdo ${k === 1 ? 'dang' : ''}" data-v="${k}">x${k}</button>`).join('')}<button class="nho" id="rut">Rút quân</button></div></div>
      ${boss ? `<div class="boss-bar"><span>Trùm Bình Áp</span><div><i id="bb"></i><u id="bb2"></u></div></div>` : ''}
      <div class="t-d"><div class="no"><span>Nộ <b id="no-n">0</b></span><div><i id="no"></i><s style="left:40%"></s><s style="left:60%"></s><s style="left:70%"></s></div></div><div class="t-nut">${[0, 1, 2].map(i => `<button class="phep-t" data-p="${i}"><kbd>${i + 1}</kbd><span id="pt${i}"></span></button>`).join('')}<button class="vua" id="hat"><kbd>W</kbd>Cuồng Phong<small id="hat-s">hất tung · 40 Nộ</small></button><button class="vua" id="vua"><kbd>Q</kbd>Tất sát<small>60 Nộ</small></button><button class="vua" id="phao"><kbd>R</kbd>Pháo Chấn Khí<small id="phao-s">70 Nộ</small></button><button class="lon-b" id="lon"><kbd>E</kbd>Hóa thân<small id="lon-s"></small></button></div></div></div>`;
    $$('.tdo').forEach(b => b.onclick = () => { tocDo = +b.dataset.v; C.datTocDo(tocDo); $$('.tdo').forEach(x => x.classList.toggle('dang', x === b)); }); $('#rut').onclick = () => { if (confirm('Rút quân? Vòng này tính thua nhưng quân còn sống được giữ.')) T.rut(); };
    $$('.phep-t').forEach(b => b.onclick = () => T.tungPhep(+b.dataset.p)); const thieu = (ok, nd, can) => { if (!ok) thongBao(T.no < can ? `Cần ${can} Nộ (đang có ${Math.floor(T.no)}). Nộ tăng theo thời gian và khi hạ địch.` : nd, '#ffd24a'); };
    $('#vua').onclick = () => thieu(T.tatSatVua(), 'Chưa dùng được lúc này', 60); $('#hat').onclick = () => thieu(T.hatTung(), T.cdHat > 0 ? 'Cuồng Phong đang hồi, chờ ' + Math.ceil(T.cdHat) + ' giây' : 'Không có địch trong tầm', NO_HAT); $('#phao').onclick = () => thieu(T.phao(), T.daPhao ? 'Mỗi vòng chỉ bắn Pháo Chấn Khí một lần' : 'Không có địch phía trước', NO_PHAO); $('#lon').onclick = () => {
      if (dangPhim) return; if (T.daHoaThan) return thongBao('Mỗi vòng chỉ Hóa thân một lần', '#ffd24a');
      if (!T.duocHoaThan()) return thongBao(T.nang < 100 ? 'Cần ít nhất 100 năng lượng ⚡ (giải câu Vận dụng khi cày đề)' : `Cần đủ 100 Nộ (đang có ${Math.floor(T.no)})`, '#ffd24a');
      dangPhim = true; C.datTocDo(0); C.tamDungVe(true); phim(() => { dangPhim = false; C.tamDungVe(false); C.datTocDo(tocDo); T.tatSatLon(); });   // dừng trận, chiếu phim, xong mới tung đòn
    };
  }
  let caoTrao = false;
  function capNhat(t) {
    if (!$('#gh')) return; if (!caoTrao && !boss0 && t.gioiHan - t.t <= 10) { caoTrao = true; nhac('cao-trao'); } $('#gh').textContent = Math.max(0, Math.ceil(t.gioiHan - t.t)) + ' s'; $('#no').style.width = t.no + '%'; $('#no-n').textContent = Math.floor(t.no); const sk = (id, ok) => { $(id).classList.toggle('khoa', !ok); $(id).classList.toggle('san', ok); }; sk('#vua', t.no >= 60); sk('#hat', t.no >= NO_HAT && t.cdHat <= 0); sk('#phao', t.no >= NO_PHAO && !t.daPhao && t.phaoLich == null); $('#hat-s').textContent = t.cdHat > 0 ? 'hồi ' + Math.ceil(t.cdHat) + ' s' : 'hất tung · 40 Nộ'; $('#phao-s').textContent = t.daPhao ? 'đã bắn' : '70 Nộ';
    const du = t.duocHoaThan(); $('#lon').classList.toggle('khoa', !du); $('#lon').classList.toggle('san', du); $('#lon-s').textContent = t.daHoaThan ? 'đã dùng' : t.nang >= 100 ? 'thắng ngay · 100⚡' : 'cần 100⚡';
    t.phep.forEach((p, i) => { const b = $('#pt' + i); if (!b) return; b.parentElement.disabled = !p || t.dungPhep >= 2 || t.cdPhep > 0; b.innerHTML = p ? `<b style="color:${mauToc(p.toc)}">${TOC_THEO[p.toc].phep}</b>${sao(p.sao)}${t.cdPhep > 0 ? ' ' + Math.ceil(t.cdPhep) + 's' : ''}` : '<span class="mo">trống</span>'; });
    const b = t.dich.find(u => u.kieu === 'trum'); if (b && $('#bb')) { $('#bb').style.width = Math.max(0, b.hp / b.hpMax * 100) + '%'; }
  }
  const phim_ = ev => { if (!dongTran || dongTran !== T || T.xong) return; if (ev.key === '1' || ev.key === '2' || ev.key === '3') T.tungPhep(+ev.key - 1); else if (ev.key === 'q' || ev.key === 'Q') $('#vua').click(); else if (ev.key === 'w' || ev.key === 'W') $('#hat').click(); else if (ev.key === 'r' || ev.key === 'R') $('#phao').click(); else if (ev.key === 'e' || ev.key === 'E') $('#lon').click(); };
  removeEventListener('keydown', window._ph); window._ph = phim_; addEventListener('keydown', phim_);
}
async function ketThuc(T) {
  const s = S.s, r = T.ketQua(), boss = s.vong === 5; let ghi = [];
  for (const id of (s.thu ? [] : r.chet)) { const u = quan(id); if (u) { s.doi = s.doi.filter(o => o !== u); for (const k of ['tran', 'cho']) { const i = s[k].indexOf(id); if (i >= 0) s[k][i] = null; } ghi.push(u); } }
  T.phep.forEach((p, i) => { if (!p) s.phepMang[i] = null; }); dieu(r.thang ? 'thang' : 'thua', 'chuan-bi'); s.no = Math.floor(r.no); s.nang = r.nang; const truoc = { theKy: s.theKy, vong: s.vong };
  let tin = '', thuong = 0;
  if (r.thang) { for (const id of r.sot) { const u = quan(id); if (u) u.ct = Math.min(4, (u.ct || 0) + 1); } thuong = 3 + s.vong * 2; if (boss) { thuong += 10 * s.theKy; s.trumMau = 1; if (s.theKy < 4) { s.theKy++; s.vong = 1; moRong(); tin = `Bạn hạ Trùm và bước sang ${TEN_KY[s.theKy - 1]}: thêm ô ra trận, Trùm mạnh hơn.`; } else { s.xong = true; s.vong = 1; tin = 'Bạn đã hạ Trùm ở thế kỷ cuối cùng! Chiến dịch hoàn thành.'; } } else s.vong++; s.vang += thuong; lamMoiCua(); }
  else if (boss && r.mauTrum != null) s.trumMau = Math.max(.05, r.mauTrum);
  if (s.thu) thuLamDay(); s.cua.length || lamMoiCua(); luu(); if (!s.thu) gui({ tran: { thang: r.thang, trum: r.thang && boss ? truoc.theKy : 0, theKy: s.theKy } }).catch(() => {}); removeEventListener('keydown', window._ph); C.roiCanh(); dongTran = null;
  const goiY = []; if (!r.thang) { if (!T.phepDung.length && T.phep.some(Boolean)) goiY.push('Bạn chưa dùng phép bổ trợ. Hãy tung phép khi địch dồn lại.'); if (!T.daHoaThan && s.nang >= 100) goiY.push('Bạn còn ⚡ Năng lượng nhưng chưa gọi Hóa thân: giữ đủ 100 Nộ rồi bấm E.'); if (s.doi.filter(u => u.sao === 1).length > s.doi.length / 2) goiY.push('Nhiều quân còn 1 sao. Cày đề kiếm vàng rồi ghép sao sẽ mạnh lên nhiều.'); if (r.hetGio) goiY.push('Hết giờ mà chưa hạ được địch: cần thêm quân Tấn công.'); if (boss && r.mauTrum != null) goiY.push(`Trùm còn ${Math.round(r.mauTrum * 100)}% máu. Lần sau Trùm chỉ hồi một nửa số máu đã mất.`); }
  man('ket', `<main class="hop rong ket-tran"><h1 class="${r.thang ? 'dung' : 'sai'}">${r.thang ? 'Chiến thắng!' : r.rut ? 'Đã rút quân' : 'Thất bại'}</h1><p class="mo">${gio(r.giay)} · ${boss ? 'Trận Trùm' : 'Vòng ' + truoc.vong}${thuong ? ` · +${thuong} vàng` : ''}</p>
    <div class="so-lon"><div><b>${r.sot.length}</b><span>quân sống sót${r.thang ? ' (+1 Chiến tích)' : ''}</span></div><div><b class="${ghi.length ? 'sai' : ''}">${ghi.length}</b><span>quân đã mất hẳn</span></div>${boss && r.mauTrum != null && !r.thang ? `<div><b>${Math.round(r.mauTrum * 100)}%</b><span>máu Trùm còn lại</span></div>` : ''}</div>
    ${ghi.length ? `<p class="mo">Đã mất: ${ghi.map(u => TOC_THEO[u.toc].ten + ' ' + LOAI[u.loai].ten + ' ' + sao(u.sao)).join(', ')}. Muốn có lại phải mua lại ở cửa hàng.</p>` : ''}${tin ? `<p class="dung">${tin}</p>` : ''}
    ${goiY.length ? `<h3>Gợi ý cho lần sau</h3><ul>${goiY.map(g => `<li>${e(g)}</li>`).join('')}</ul>` : ''}<div class="nut-hang"><button class="chinh" data-a="${r.thang ? 'tran' : 'cay'}">${r.thang ? 'Trận tiếp theo' : 'Cày đề kiếm thêm'}</button><button data-a="chuanBi">Chuẩn bị đội</button><button data-a="chinh">Trang chính</button></div></main>`);
}

// ---------------- bảng xếp hạng, hồ sơ ----------------
async function xepHang(k = 'nangLuc') {
  man('xh', `<main class="hop rong"><h2>Bảng xếp hạng</h2><div class="tab">${[['nangLuc', 'Năng lực'], ['dung', 'Độ chính xác'], ['toc', 'Tốc độ'], ['cau', 'Số câu']].map(([a, t]) => `<button class="nho ${a === k ? 'dang' : ''}" data-k="${a}">${t}</button>`).join('')}</div><div id="bx"><p class="mo">Đang tải…</p></div><p class="nho-chu">Chỉ tính các bài Thi thử. Bấm vào tên để xem hồ sơ chi tiết của người đó.</p></main>`);
  $$('.tab button').forEach(b => b.onclick = () => xepHang(b.dataset.k));
  try { const r = await api.xepHang(k), c = document.getElementById('bx'); if (!c) return;
    c.innerHTML = r.ds.length ? `<table class="bang xh-b"><tr><th>#</th><th>Tên</th><th>Hạng</th><th>Năng lực</th><th>Thi: đúng</th><th>s/câu</th><th>Trùm</th></tr>${r.ds.map((p, i) => `<tr class="${p.ten.toLowerCase() === S.s.ten.toLowerCase() ? 'toi' : ''}" data-t="${e(p.ten)}"><td>${i + 1}</td><td><a>${e(p.ten)}</a></td><td>${p.hang}</td><td><b>${Math.round(p.nangLuc)}</b></td><td>${p.thi.cau ? pc(p.thi.dung, p.thi.cau) + '%' : '-'}</td><td>${p.thi.cau ? fmt(p.thi.giay / p.thi.cau) : '-'}</td><td>${p.trum ? '👑'.repeat(p.trum) : '-'}</td></tr>`).join('')}</table><p class="nho-chu">${r.tong} người chơi</p>` : '<p class="mo">Chưa có ai trên bảng. Hãy làm bài Thi thử để là người đầu tiên!</p>';
    $$('tr[data-t]', c).forEach(t => t.onclick = () => hoSo(t.dataset.t, k)); } catch { const c = document.getElementById('bx'); if (c) c.innerHTML = '<p class="sai">Chưa kết nối được máy chủ. Hãy thử lại sau.</p>'; }
}
async function hoSo(ten, quayLai) {
  man('hs', `<main class="hop rong"><h2>Hồ sơ: ${e(ten)}</h2><div id="hs"><p class="mo">Đang tải…</p></div><div class="nut-hang"><button data-a="${quayLai ? 'xepHang' : 'chinh'}">Quay lại</button></div></main>`); let p;
  try { p = await api.nguoi(ten); if (ten.toLowerCase() === S.s.ten.toLowerCase()) { S.s.nangLuc = p.nangLuc; luu(); } } catch { if (document.getElementById('hs')) document.getElementById('hs').innerHTML = '<p class="sai">Không tải được hồ sơ (chưa kết nối máy chủ hoặc chưa có dữ liệu).</p>'; return; }
  const tong = p.cay.cau + p.thi.cau, dung = p.cay.dung + p.thi.dung, giay = p.cay.giay + p.thi.giay, c = document.getElementById('hs'); if (!c) return;
  const hangCd = TOC.map(t => { const a = p.cd[t.cd]; return a ? `<tr><td style="color:${t.mau}"><b>${t.ten}</b></td><td>${a.cau}</td><td><div class="thanh"><i style="width:${pc(a.dung, a.cau)}%;background:${t.mau}"></i></div> ${pc(a.dung, a.cau)}%</td><td>${fmt(a.giay / a.cau)} s</td><td>${p.nlCd[t.cd] ?? '-'}</td></tr>` : `<tr><td style="color:${t.mau}"><b>${t.ten}</b></td><td colspan="4" class="mo">chưa làm</td></tr>`; }).join('');
  const hangBac = [1, 2, 3, 4].map(b => { const a = p.bac[b]; return a ? `<tr><td>${TEN_BAC[b - 1]}</td><td>${a.cau}</td><td>${pc(a.dung, a.cau)}%</td><td>${fmt(a.giay / a.cau)} s</td><td class="mo">${a.giay / a.cau <= GIAY_BAC[b - 1] ? 'nhanh hơn chuẩn' : 'chậm hơn chuẩn'} (${GIAY_BAC[b - 1]} s)</td></tr>` : ''; }).join('');
  c.innerHTML = `<div class="so-lon"><div><b>${Math.round(p.nangLuc)}</b><span>Năng lực · ${p.hang}</span></div><div><b>${tong}</b><span>câu đã làm</span></div><div><b>${pc(dung, tong)}%</b><span>trả lời đúng</span></div><div><b>${tong ? fmt(giay / tong) : 0} s</b><span>mỗi câu</span></div></div>
    <div class="so-lon nho-so"><div><b>${p.thi.phien}</b><span>lần thi thử${p.thi.phien ? ` (tốt nhất ${Math.round(p.thi.tot)}%)` : ''}</span></div><div><b>${p.tran.thang}/${p.tran.thang + p.tran.thua}</b><span>trận thắng</span></div><div><b>${p.tran.trum ? '👑'.repeat(p.tran.trum) : '-'}</b><span>Trùm đã hạ (thế kỷ)</span></div></div>
    <h3>Theo chủ đề</h3><table class="bang"><tr><th>Tộc</th><th>Câu</th><th>Đúng</th><th>Thời gian TB</th><th>Năng lực</th></tr>${hangCd}</table>
    <h3>Theo mức khó</h3><table class="bang"><tr><th>Bậc</th><th>Câu</th><th>Đúng</th><th>Thời gian TB</th><th></th></tr>${hangBac}</table>
    <h3>Các phiên gần đây</h3><table class="bang"><tr><th>Ngày</th><th>Loại</th><th>Câu</th><th>Đúng</th><th>Thời gian</th><th>Năng lực</th></tr>${p.lichSu.slice(0, 12).map(l => `<tr><td>${new Date(l.ngay).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td><td>${l.loai === 'thi' ? 'Thi thử' : 'Cày đề'}</td><td>${l.cau}</td><td>${pc(l.dung, l.cau)}%</td><td>${gio(l.giay)}</td><td>${l.nl}</td></tr>`).join('') || '<tr><td colspan="6" class="mo">Chưa có</td></tr>'}</table>`;
}

khoiDong().catch(er => { console.error(er); gd.innerHTML = '<div class="hop"><p class="sai">Không tải được game: ' + e(er.message) + '</p></div>'; });
window.__cttt = { S, C, vaoTranDau, chuanBi, themQuan, themPhep, ghep, luu, chinh, moRong, lamMoiCua };

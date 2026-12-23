// Mục "Tướng" trong Thể lệ: so sức mạnh 33 tướng, xem kỹ năng từng tướng ở mọi cấp và mọi sao, xem đường mạnh lên từng bước.
// Số liệu do suc-manh.js đo bằng chính bộ mô phỏng trận đánh.
import { TOC, TOC_THEO, LOAI, SAO, SAO_KN, KY, BAC_NHAN, KN_HS, KN_MANA, KN_TEN, KN_MAX, PRO_TU, TOI_TU, CONG_HUONG, bacQuan, kyNang, giaKn, moSt, e } from './luat.js';
import { bangGoc, doTuong, duongTien, dongMoi, VAI_4 } from './suc-manh.js';
import { S, coQuan, capKnNay } from './kho.js';
import { huyHieu, bieuVai, saoH, chanDung, mauKhung } from './bieu-tuong.js';

const nghin = x => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, '.'), hs = x => String(+x.toFixed(2)).replace('.', ','), phan = x => Math.round(x * 100) + '%';
const XEP = [['bac', 'Bậc'], ['toc', 'Tộc'], ['hp', 'Máu'], ['dps', 'Đánh thường'], ['don', 'Kỹ năng']];
const NHAN = { hp: 'máu', dps: 'sát thương mỗi giây', don: 'sát thương mỗi lần tung' };
const VI_TRI = { do: 'Hàng đầu', binh: 'Hàng giữa, đánh gần', tan: 'Phía sau, đánh xa', ho: 'Sau cùng, hồi máu', ky: 'Hàng giữa, đánh xa' };
let x = null;   // đang xem: { toc, loai, sao, lv, xep, vai }

const tenT = t => t.loai === 'ky' ? 'Kỵ Sĩ Rồng' : `${TOC_THEO[t.toc].ten} ${LOAI[t.loai].ten}`;
const cuaToi = (toc, loai) => S.s?.doi?.filter(u => u.toc === toc && u.loai === loai) || [];
function chonT(toc, loai) { const co = cuaToi(toc, loai); Object.assign(x, { toc, loai, sao: co.reduce((a, u) => Math.max(a, u.sao), 1), lv: S.s ? capKnNay(toc, loai) : 1 }); }
function khoiTao() { if (x) return; x = { xep: 'bac', vai: '' }; const co = S.s?.doi?.[0]; chonT(co?.toc || 'nen', co?.loai || 'tan'); }

// ----- bên trái: danh sách so sánh -----
function theT(t, xep, max, thu) {
  const v = xep === 'don' && t.hoi ? t.hoi : t[xep], so = NHAN[xep] || xep === 'don' ? `<span class="tg-v">${v ? nghin(v) : '–'}</span><i class="tg-th"><i style="width:${v ? Math.min(100, Math.max(4, v / max * 100)) : 0}%"></i></i>` : '';
  return `<button class="tg-the ${t.toc === x.toc && t.loai === x.loai ? 'dang' : ''}" data-tg="${t.toc}_${t.loai}" aria-pressed="${t.toc === x.toc && t.loai === x.loai}" title="${e(tenT(t))} (bậc ${t.bac})" style="--m:${TOC_THEO[t.toc].mau};--g:${mauKhung(t.bac)};${chanDung(t.toc, t.loai)}"><span class="the-art"></span><span class="tg-toc">${huyHieu(t.toc)}</span><span class="tg-vai">${bieuVai(t.loai)}</span>${thu ? `<span class="tg-thu">${thu}</span>` : ''}${coQuan(t.toc, t.loai) ? '<span class="tg-co" title="Bạn đang có tướng này">✓</span>' : ''}<b>${t.loai === 'ky' ? 'Kỵ Sĩ' : TOC_THEO[t.toc].ten}</b>${so}</button>`;
}
function dsT() {
  const ds = bangGoc().filter(t => !x.vai || t.loai === x.vai), xep = x.xep, nhom = (ten, g, thu) => g.length ? `<section class="tg-nhom"><h4>${ten}</h4><div class="tg-luoi">${g.map((t, i) => theT(t, xep, max, thu ? i + 1 : 0)).join('')}</div></section>` : ''; let max = 1;
  if (xep === 'bac') return [1, 2, 3, 4, 5, 7].map(b => nhom(`<i class="bac-chip" style="--g:${mauKhung(b)}">Bậc ${b}</i> 🪙 ${b} · máu và sát thương gốc ×${hs(BAC_NHAN[b])}`, ds.filter(t => t.bac === b))).join('');
  if (xep === 'toc') return [...TOC, TOC_THEO.rong].map(t => nhom(t.id === 'rong' ? 'Kỵ Sĩ Rồng' : `Tộc ${t.ten}`, ds.filter(u => u.toc === t.id))).join('');
  // xếp hạng: Kỵ Sĩ Rồng mạnh vượt hẳn nên thanh so theo tướng mạnh nhì, kẻo mọi thanh khác đều cụt
  const hang = (ten, k, g) => { max = Math.max(1, ...g.filter(t => t.loai !== 'ky').map(t => t[k])); return nhom(ten, g.slice().sort((a, b) => b[k] - a[k]), true); };
  if (xep === 'don') return hang('Sát thương mỗi lần tung kỹ năng', 'don', ds.filter(t => t.don)) + hang('Máu hồi mỗi lần tung (cho đồng đội 1.000 máu)', 'hoi', ds.filter(t => t.hoi));
  return hang(xep === 'hp' ? 'Máu, từ dày đến mỏng' : 'Sát thương đánh thường mỗi giây', xep, ds.filter(t => t[xep] > 0)) + (xep === 'dps' && ds.some(t => !t.dps) ? '<p class="mo tg-gc">Quân Hỗ trợ không đánh, chỉ hồi máu nên không có trong bảng này.</p>' : '');
}

// ----- bên phải: chi tiết một tướng -----
function chiTiet() {
  const { toc, loai, sao, lv } = x, T = TOC_THEO[toc], ky = loai === 'ky', bac = bacQuan(toc, loai), g = bangGoc().find(t => t.toc === toc && t.loai === loai), d = doTuong({ toc, loai, sao, lv }), k = kyNang(toc, loai, lv, sao), moi = dongMoi(toc, loai, lv), co = cuaToi(toc, loai), caoSao = co.reduce((a, u) => Math.max(a, u.sao), 0), lvToi = capKnNay(toc, loai);
  const hang = key => g.hang?.[key] ? `<small>cao thứ ${g.hang[key][0]} trong ${g.hang[key][1]} tướng</small>` : '';
  const o = (so, ten, phu = '') => `<div><b>${so}</b><span>${ten}</span>${phu}</div>`;
  return `<div class="tg-dau" style="--m:${T.mau};--g:${mauKhung(bac)};${chanDung(toc, loai)}"><span class="the-art"></span><div><h3>${e(tenT(x))}</h3>
      <p><i class="bac-chip" style="--g:${mauKhung(bac)}">Bậc ${bac}</i> 🪙 ${bac} · ${VI_TRI[loai]}</p><p class="mo">${co.length ? `Bạn có ${co.length} quân, cao nhất ${caoSao} sao, kỹ năng cấp ${lvToi}.` : 'Bạn chưa có tướng này.'}</p></div></div>
    <div class="tg-chinh">${ky ? '' : `<span class="tg-nut" role="group" aria-label="Số sao"><i>Sao</i>${[1, 2, 3].map(n => `<button class="nho ${n === sao ? 'dang' : ''}" data-tgs="${n}" aria-pressed="${n === sao}" aria-label="${n} sao">${'★'.repeat(n)}</button>`).join('')}</span>`}
      <span class="tg-nut" role="group" aria-label="Cấp kỹ năng"><i>Kỹ năng</i>${[1, 2, 3, 4].map(n => `<button class="nho ${n === lv ? 'dang' : ''}" data-tgl="${n}" aria-pressed="${n === lv}" title="${KN_TEN[n]}">${n === PRO_TU ? 'Pro' : n === TOI_TU ? 'Tối thượng' : 'Cấp ' + n}</button>`).join('')}</span></div>
    <div class="tg-so">${o(nghin(d.hp), 'máu', hang('hp'))}${loai === 'ho' ? o(nghin(d.hoi), 'máu hồi mỗi lần tung', '<small>cho đồng đội 1.000 máu</small>') : o(nghin(d.dps), 'sát thương mỗi giây', hang('dps')) + o(nghin(d.don), 'sát thương mỗi lần tung', hang('don'))}${o(d.mana, 'mana để tung', `<small>${lv > 1 ? 'cấp 1 cần ' + g.mana : 'cấp 4 chỉ còn ' + doTuong({ toc, loai, lv: 4 }).mana}</small>`)}</div>
    <div class="tg-kn"><div class="tg-kn-t"><h4>${e(k.ten)}</h4><span class="kn-cap lv${lv}">${lv >= PRO_TU ? KN_TEN[lv] : 'Cấp ' + lv}</span></div>
      <ul class="kn-dong">${k.dong.map((t, i) => `<li>${e(t)}${moi.includes(i) ? ' <em class="tg-moi">mới</em>' : ''}</li>`).join('')}</ul>
      <div class="hang-nut"><button class="chinh" id="tg-san">▶ Xem trên sân tập 3D</button>${lv < KN_MAX ? `<span class="mo">Lên cấp ${lv + 1} tốn 🪙 ${giaKn(toc, loai, lv + 1)}</span>` : '<span class="mo">Đã là cấp cao nhất</span>'}</div></div>
    ${tienTrinh()}
    ${ky ? '<p class="mo">Kỵ Sĩ Rồng chỉ có 1 bản nên không ghép sao, và không thuộc 8 Tộc nên không có cộng hưởng. Bù lại, có Kỵ Sĩ ra trận thì Nộ của cả đội đầy nhanh hơn 50%.</p>' : `<h4>Cộng hưởng ${e(CONG_HUONG[toc].ten)}</h4><p class="mo">Đủ 2 loại quân Tộc ${T.ten}: ${e(moSt(CONG_HUONG[toc].bac[0][1]))}. Đủ 4 loại: ${e(moSt(CONG_HUONG[toc].bac[1][1]))}.</p>`}`;
}
function tienTrinh() {
  const ds = duongTien(x.toc, x.loai), a = ds[0], z = ds.at(-1), mh = z.hp, mk = z.kn, thanh = (v, m, lop) => `<span class="tg-bar ${lop}"><i style="width:${Math.max(1.5, v / m * 100)}%"></i></span><b>${nghin(v)}</b>`;
  return `<h4>Thăng tiến: mạnh lên từng bước</h4><p class="mo">Từ lúc mới mua đến mức cao nhất: máu gấp <b>${hs(+(z.hp / a.hp).toFixed(1))}</b> lần, kỹ năng gấp <b>${hs(+(z.kn / a.kn).toFixed(1))}</b> lần. Mỗi bước cộng dồn lên bước trước.</p>
    <div class="tg-tt" role="table"><div class="tg-r tg-h" role="row"><span role="columnheader">Bước</span><span role="columnheader">Tổng vàng</span><span role="columnheader">Máu</span><span role="columnheader">${x.loai === 'ho' ? 'Hồi mỗi lần tung' : 'Sát thương kỹ năng'}</span></div>
    ${ds.map((b, i) => `<div class="tg-r" role="row"><span role="cell"><b>${b.ten}</b><small>${b.lam}</small></span><span role="cell" class="tg-vg">${!i || b.tien ? '🪙 ' + b.vang : '–'}</span><span role="cell" class="tg-o">${thanh(b.hp, mh, 'mau')}</span><span role="cell" class="tg-o">${thanh(b.kn, mk, 'don')}</span></div>`).join('')}</div>`;
}

// ----- chung cho mọi tướng -----
const CACH = () => [
  ['Chọn tướng bậc cao', `máu và sát thương ×${hs(BAC_NHAN[2])} ở bậc 2, đến ×${hs(BAC_NHAN[5])} ở bậc 5`, 'lên cấp người chơi để cửa hàng ra tướng bậc cao', 'mất'],
  ['Ghép sao', `máu và sát thương ×${hs(SAO[1])} (2 sao), ×${hs(SAO[2])} (3 sao), Tấn công và Lính đánh đau hơn nữa, Hỗ trợ hồi khỏe hơn; tầm và thời lượng kỹ năng ×${hs(SAO_KN[1])}, ×${hs(SAO_KN[2])}`, '3 quân giống hệt ra 2 sao, 9 quân ra 3 sao', 'mất'],
  ['Nâng kỹ năng', `kỹ năng mạnh ${[2, 3, 4].map(n => phan(KN_HS[n])).join(', ')}; cấp 4 chỉ cần ${phan(KN_MANA[4])} mana; cấp 3 mở kỹ năng Pro`, 'trả vàng ở màn Kỹ năng', '<b class="dung">giữ nguyên</b>'],
  ['Cộng hưởng Tộc', 'tùy Tộc: thêm máu, sát thương, mana hoặc kỹ năng', 'ra trận 2 hoặc 4 loại quân cùng Tộc', 'tính lại mỗi trận'],
  ['Thạo Tộc', 'máu và sát thương +10%, +20%, +30%', 'trả lời đúng từ 60%, 75%, 90% câu của Tộc (ít nhất 10 câu)', '<b class="dung">giữ nguyên</b>'],
  ['Chiến tích', 'máu và sát thương +5% mỗi lần, tối đa 4 lần', 'sống sót sau trận thắng', 'mất'],
  ['Sang thế kỷ mới', `máu và sát thương ×${KY.slice(1).map(hs).join(', ×')}`, 'hạ Trùm cuối thế kỷ (quái cũng mạnh lên)', '<b class="dung">giữ nguyên</b>'],
];
export function tuongHtml() {
  khoiTao();
  return `<p class="mo">Game có <b>33 tướng</b>: 8 Tộc, mỗi Tộc 4 vai, cộng Kỵ Sĩ Rồng. Bấm một tướng để xem chỉ số, kỹ năng ở từng cấp và cách làm tướng đó mạnh lên.</p>
    <div class="tg"><div class="tg-trai"><div class="tg-loc"><span class="tg-nut" role="group" aria-label="Xếp theo"><i>Xếp theo</i>${XEP.map(([k, t]) => `<button class="nho ${x.xep === k ? 'dang' : ''}" data-tgx="${k}" aria-pressed="${x.xep === k}">${t}</button>`).join('')}</span>
      <span class="tg-nut" role="group" aria-label="Lọc theo vai"><button class="nho ${x.vai ? '' : 'dang'}" data-tgv="" aria-pressed="${!x.vai}">Tất cả</button>${VAI_4.map(v => `<button class="nho tg-v4 ${x.vai === v ? 'dang' : ''}" data-tgv="${v}" aria-pressed="${x.vai === v}" title="${LOAI[v].ten}" aria-label="${LOAI[v].ten}">${bieuVai(v)}</button>`).join('')}</span></div>
      <div class="tg-ds" id="tg-ds">${dsT()}</div><p class="mo tg-gc">Bảng so sánh tính ở mức gốc: 1 sao, kỹ năng cấp 1, thế kỷ I. Dấu ✓ là tướng bạn đang có.</p></div>
      <div class="tg-phai" id="tg-ct">${chiTiet()}</div></div>
    <h3>Bảy cách làm tướng mạnh lên</h3><p class="mo">Các cách này nhân dồn với nhau, nên làm đều nhiều cách lợi hơn dồn hết vào một cách.</p>
    <div class="tl-cuon"><table class="bang tl-bang"><tr><th>Cách</th><th>Được gì</th><th>Làm sao có</th><th>Khi tướng bị hạ</th></tr>${CACH().map(h => `<tr>${h.map((c, i) => `<td>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</table></div>
    <p class="mo">Số sát thương ở trên là số thật đo trong trận, tính ngay lúc tung lên một mục tiêu không có giáp. Chưa tính phần nổ lan, phần đốt cháy theo thời gian của Tộc Nhiệt và lính nhỏ do Tộc Mol gọi ra.</p>`;
}
export function ganTuong(goc, { moSan }) {
  const $ = s => goc.querySelector(s), $$ = s => [...goc.querySelectorAll(s)];
  const veCt = () => { $('#tg-ct').innerHTML = chiTiet(); ganCt(); };
  const ganDs = () => $$('[data-tg]').forEach(b => b.onclick = () => { const [toc, loai] = b.dataset.tg.split('_'); chonT(toc, loai); $$('[data-tg]').forEach(y => { y.classList.toggle('dang', y === b); y.setAttribute('aria-pressed', y === b); }); veCt(); });
  const veDs = () => { $('#tg-ds').innerHTML = dsT(); ganDs(); };
  const danh = (k, b) => $$(`[data-${k}]`).forEach(y => { y.classList.toggle('dang', y === b); y.setAttribute('aria-pressed', y === b); });
  const ganCt = () => {
    $$('[data-tgs]').forEach(b => b.onclick = () => { x.sao = +b.dataset.tgs; veCt(); }); $$('[data-tgl]').forEach(b => b.onclick = () => { x.lv = +b.dataset.tgl; veCt(); });
    $('#tg-san').onclick = () => moSan({ toc: x.toc, loai: x.loai, sao: x.sao, lv: x.lv });
  };
  $$('[data-tgx]').forEach(b => b.onclick = () => { x.xep = b.dataset.tgx; danh('tgx', b); veDs(); }); $$('[data-tgv]').forEach(b => b.onclick = () => { x.vai = b.dataset.tgv; danh('tgv', b); veDs(); });
  const dau = $('.dau'), tg = $('.tg'); if (dau && tg) new ResizeObserver((_, o) => { if (!tg.isConnected) return o.disconnect(); tg.style.setProperty('--dau', dau.offsetHeight + 'px'); }).observe(dau);   // thanh đầu trang cao thấp tùy màn, danh sách phải nằm dưới nó
  ganDs(); ganCt();
}

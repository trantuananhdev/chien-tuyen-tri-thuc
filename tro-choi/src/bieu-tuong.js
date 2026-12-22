// Bộ biểu tượng vẽ tay bằng SVG (không dùng ảnh của ai): 8 Tộc, 4 vai, 4 kỹ năng, phép, sao, chân dung.
// Mọi hình nằm trong ô 48x48, nét tròn dày, một màu nhấn (a) và nét trắng, giống phong cách biểu tượng Tộc của Đấu Trường Chân Lý.
import { TOC, TOC_THEO, LOAI, MAU_BAC, TP, donTb, laThanhPham } from './luat.js';
const B = '#fff', D = '#1a1538';
const nen = (a, p = '') => `stroke-linecap="round" stroke-linejoin="round" ${p}`;

// ---------- hình Tộc ----------
const TOC_H = {
  nen: a => `<rect x="12" y="19" width="24" height="21" rx="3.5" fill="${D}" stroke="${B}" stroke-width="3"/><rect x="14.5" y="23" width="19" height="6" rx="2" fill="${a}" stroke="${B}" stroke-width="2"/><path d="M24 23V7M17 7h14" stroke="${B}" stroke-width="3.4" fill="none" ${nen()}/><circle cx="18" cy="35" r="1.8" fill="${B}"/><circle cx="24" cy="35" r="1.8" fill="${B}"/><circle cx="30" cy="35" r="1.8" fill="${B}"/>`,
  hat: a => `<circle cx="17" cy="30" r="8.5" fill="${a}" stroke="${B}" stroke-width="2.6"/><circle cx="34" cy="34" r="5.5" fill="${B}"/><circle cx="31" cy="13" r="4.2" fill="${a}" stroke="${B}" stroke-width="2.2"/><path d="M20 21Q25 13 27 13.5M38 27Q42 20 40 14" stroke="${B}" stroke-width="2.6" fill="none" stroke-dasharray="1 5" ${nen()}/><circle cx="14.5" cy="27.5" r="2.2" fill="${B}" opacity=".75"/>`,
  nhiet: a => `<path d="M24 4c1.6 8 11 11.5 11 22.5a11 11 0 0 1-22 0c0-5.6 3.4-9 5.8-12.4.2 4.4 2.2 6.4 4.2 6.8-1.4-5.4-1.2-11.6 1-16.9z" fill="${a}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/><path d="M24 26c1.8 3.4 5.4 4.6 5.4 8.8a5.4 5.4 0 0 1-10.8 0c0-3.2 3.4-4.6 5.4-8.8z" fill="${B}"/>`,
  trangthai: a => `<path d="M9 7v32h32" stroke="${B}" stroke-width="3.2" fill="none" ${nen()}/><path d="M14 13Q15.5 31 38 35" stroke="${a}" stroke-width="4.2" fill="none" ${nen()}/><circle cx="15.2" cy="20" r="4" fill="${B}" stroke="${D}" stroke-width="1.6"/><circle cx="32" cy="33.5" r="4" fill="${B}" stroke="${D}" stroke-width="1.6"/><path d="M18 11l6 0M36 29v6" stroke="${B}" stroke-width="2.4" opacity=".6" ${nen()}/>`,
  mol: a => `<path d="M19.5 6h9M21 6v12.5L9.6 37.6a3.6 3.6 0 0 0 3.1 5.4h22.6a3.6 3.6 0 0 0 3.1-5.4L27 18.5V6" fill="${D}" stroke="${B}" stroke-width="3" ${nen()}/><path d="M14 30h20l3.9 7.6a3.6 3.6 0 0 1-3.1 5.4H13.2a3.6 3.6 0 0 1-3.1-5.4z" fill="${a}"/><circle cx="21.5" cy="34.5" r="2.4" fill="${B}"/><circle cx="28.5" cy="37.5" r="1.8" fill="${B}"/><circle cx="24" cy="13" r="1.8" fill="${B}" opacity=".8"/>`,
  tocdo: a => `<path d="M5 15h14M2 24h17M7 33h13" stroke="${B}" stroke-width="3.2" fill="none" ${nen()}/><path d="M24 9l18 15-18 15v-9.5h-4v-11h4z" fill="${a}" stroke="${B}" stroke-width="2.8" stroke-linejoin="round"/>`,
  cotap: a => `<circle cx="24" cy="25" r="16.5" fill="${D}" stroke="${B}" stroke-width="3.2"/><path d="M11.5 25h4M32.5 25h4M24 12.5v4M15.2 16.2l2.8 2.8M32.8 16.2L30 19" stroke="${B}" stroke-width="2.6" fill="none" ${nen()}/><path d="M24 25l8.6-9.2" stroke="${a}" stroke-width="4.2" ${nen()}/><circle cx="24" cy="25" r="3.8" fill="${a}" stroke="${B}" stroke-width="2"/><path d="M15 43h18" stroke="${B}" stroke-width="3.2" ${nen()}/>`,
  rong: a => `<path d="M6 36c3-13 10-21 20-23 4-.8 7 .2 9 2.6-2.2-.2-3.6.4-4.6 1.8 4.6.2 8 2.4 9.6 6.4-3.2-1.6-6-1.4-8.4.4 2.6 2 3.4 5 2.2 8.4-2.4-3.2-5.6-4-9.4-2.6 1 2.2.8 4.4-.6 6.6-2.8-4.8-7.4-6-13.8-3.4z" fill="${a}" stroke="${B}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="30" cy="20" r="2.1" fill="${B}"/><path d="M31 13.5l5-7.5M26 12.5l1-8" stroke="${B}" stroke-width="2.6" ${nen()}/>`,
  noinang: a => `<circle cx="24" cy="24" r="18" fill="none" stroke="${B}" stroke-width="2.8" stroke-dasharray="3.5 5" ${nen()}/><path d="M28 4L13.5 26h9.6L19.5 44 35 20.5h-9.8z" fill="${a}" stroke="${B}" stroke-width="2.8" stroke-linejoin="round"/>`,
};
// ---------- hình vai ----------
const VAI_H = {
  binh: a => `<path d="M39 8l1.2 8.6L21 35.8l-8.8-8.8L31.4 7.8z" fill="${B}" stroke="${D}" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 22l14 14" stroke="${a}" stroke-width="4.6" ${nen()}/><path d="M17.5 30.5L8 40" stroke="${B}" stroke-width="4.6" ${nen()}/><circle cx="7" cy="41" r="3.2" fill="${a}" stroke="${B}" stroke-width="2"/>`,
  do: a => `<path d="M24 4l16 5.4V22c0 10.6-7 17.4-16 22-9-4.6-16-11.4-16-22V9.4z" fill="${a}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/><path d="M24 10l10 3.4V22c0 6.6-4 11.4-10 15z" fill="${B}" opacity=".35"/><path d="M24 11v26" stroke="${B}" stroke-width="2.4" ${nen()}/>`,
  tan: a => `<circle cx="24" cy="24" r="11.5" fill="none" stroke="${B}" stroke-width="3.2"/><path d="M24 3v10M24 35v10M3 24h10M35 24h10" stroke="${B}" stroke-width="3.2" ${nen()}/><circle cx="24" cy="24" r="4.6" fill="${a}" stroke="${B}" stroke-width="2"/>`,
  ky: a => `<circle cx="13" cy="35" r="7.5" fill="${D}" stroke="${B}" stroke-width="2.8"/><circle cx="37" cy="35" r="7.5" fill="${D}" stroke="${B}" stroke-width="2.8"/><path d="M13 35L22 22h9l6 13M22 22l-2-7h-6M31 22l3-8" stroke="${a}" stroke-width="4" fill="none" ${nen()}/><circle cx="24" cy="13" r="4.6" fill="${B}"/>`,
  ho: a => `<path d="M24 42C7 30.5 4.6 18.6 12.2 12.6c5.2-3.6 9.6-.4 11.8 4.2 2.2-4.6 6.6-7.8 11.8-4.2C43.4 18.6 41 30.5 24 42z" fill="${a}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/><path d="M24 19.5v11M18.5 25h11" stroke="${B}" stroke-width="3.6" ${nen()}/>`,
};
// ---------- kỹ năng ----------
const SK_H = {
  tatsat: a => `<circle cx="24" cy="24" r="16" fill="none" stroke="${B}" stroke-width="3"/><path d="M24 2v8M24 38v8M2 24h8M38 24h8" stroke="${B}" stroke-width="3.2" ${nen()}/><path d="M29 8L15.5 26h8.2l-3.4 15L34 21.2h-8.4z" fill="${a}" stroke="${B}" stroke-width="2.6" stroke-linejoin="round"/>`,
  hat: a => `<path d="M7 10q17 6 34 0" stroke="${B}" stroke-width="4" fill="none" ${nen()}/><path d="M10 18.5q14 5 28 0" stroke="${a}" stroke-width="4" fill="none" ${nen()}/><path d="M13.5 27q10.5 4 21 0" stroke="${B}" stroke-width="4" fill="none" ${nen()}/><path d="M18 35q6 3.2 12 0" stroke="${a}" stroke-width="4" fill="none" ${nen()}/><path d="M22 42.5q2 1.4 4 0" stroke="${B}" stroke-width="4" fill="none" ${nen()}/><circle cx="8" cy="29" r="2" fill="${B}"/><circle cx="41" cy="25" r="1.6" fill="${a}"/><circle cx="38" cy="38" r="1.4" fill="${B}"/>`,
  phao: a => `<rect x="3" y="19" width="23" height="11" rx="3.4" fill="${a}" stroke="${B}" stroke-width="2.8"/><rect x="22" y="16.5" width="6" height="16" rx="2" fill="${B}"/><circle cx="12" cy="34" r="5.6" fill="${D}" stroke="${B}" stroke-width="2.8"/><path d="M32 14a14 14 0 0 1 0 21M37 8.6a21 21 0 0 1 0 31.8M42.4 3a28 28 0 0 1 0 43" stroke="${B}" stroke-width="3.2" fill="none" ${nen()} opacity=".95"/>`,
  hoathan: a => `<path d="M24 1.5v7M24 39.5v7M1.5 24h7M39.5 24h7M8 8l5 5M35 35l5 5M40 8l-5 5M13 35l-5 5" stroke="${a}" stroke-width="3.4" ${nen()}/><circle cx="24" cy="21" r="5.6" fill="${B}"/><path d="M12.5 39a11.5 9.5 0 0 1 23 0z" fill="${B}"/><path d="M24 28.2l1.7 3.6 3.6 1.7-3.6 1.7L24 38.8l-1.7-3.6-3.6-1.7 3.6-1.7z" fill="${a}"/>`,
};

const svg = (ds, ten = '', vb = '0 0 48 48') => `<svg class="bt ${ten}" viewBox="${vb}" aria-hidden="true" focusable="false">${ds}</svg>`;
export const bieuToc = (id, mau) => svg(TOC_H[id](mau || TOC_THEO[id]?.mau || '#fff'), 'bt-toc');
export const bieuVai = (id, mau = '#ffd27a') => svg(VAI_H[id](mau), 'bt-vai');
export const bieuSkill = (id, mau) => svg(SK_H[id](mau), 'bt-sk');
// Huy hiệu Tộc: lục giác tối viền màu Tộc, hình ở giữa
export const huyHieu = id => { const t = TOC_THEO[id]; return `<svg class="bt bt-hh" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2.5l19.2 11v21L24 45.5 4.8 34.5v-21z" fill="${D}" stroke="${t.mau}" stroke-width="3.4" stroke-linejoin="round"/><path d="M24 6.5l15.6 9v17L24 41.5 8.4 32.5v-17z" fill="${t.mau}" opacity=".18"/><g transform="translate(11.5 11.5) scale(.52)">${TOC_H[id](t.mau)}</g></svg>`; };
// Quả cầu phép: hình Tộc trong quả cầu sáng
export const quaCau = id => { const t = TOC_THEO[id], u = 'o' + id; return `<svg class="bt bt-orb" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${u}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${t.mau}"/><stop offset="1" stop-color="${D}"/></radialGradient></defs><circle cx="24" cy="24" r="21" fill="url(#${u})" stroke="${B}" stroke-width="2.4"/><g transform="translate(10.5 10.5) scale(.56)">${TOC_H[id]('#ffffff')}</g></svg>`; };

// ---------- sao: đồng (1), bạc (2), vàng (3), mỗi sao là một thẻ <i> để hiện lần lượt ----------
export const saoH = n => `<span class="st s${n}" aria-label="${n} sao">${'<i>★</i>'.repeat(n)}</span>`;

// ---------- chân dung: ô trong bảng ảnh 8 Tộc x 4 vai (xem tao-hinh/ra.mjs). Kỵ Sĩ Rồng có ảnh riêng ----------
const HANG = Object.fromEntries(TOC.map((t, i) => [t.id, i])), COT = { do: 0, tan: 1, ho: 2, binh: 3 };
export const chanDung = (toc, loai) => loai === 'ky' ? '--art:url(hinh-quan/ky-si.webp);--px:50%;--py:50%;--asz:cover' : `--px:${COT[loai] * 100 / 3}%;--py:${HANG[toc] * 100 / 7}%`;
// Màu khung theo bậc (bậc 1 xám, 2 xanh lá, 3 xanh dương, 4 tím, 5 vàng cam, 7 hồng đỏ): giống bậc giá của Đấu Trường Chân Lý
export const mauKhung = bac => MAU_BAC[bac] || MAU_BAC[1];

// ---------- trang bị: 5 thành phần vẽ tay; thành phẩm là hai thành phần chồng lên nhau trong vòng vàng ----------
const TB_H = {
  pit: a => `<rect x="14.5" y="27" width="19" height="14" rx="3" fill="${a}" stroke="${B}" stroke-width="2.6"/><path d="M24 27V9" stroke="${B}" stroke-width="5" ${nen()}/><rect x="12" y="5" width="24" height="6" rx="2.5" fill="${B}"/>`,
  nhk: a => `<rect x="19.5" y="5" width="9" height="28" rx="4.5" fill="${D}" stroke="${B}" stroke-width="2.8"/><circle cx="24" cy="35.5" r="7.6" fill="${a}" stroke="${B}" stroke-width="2.8"/><path d="M24 14v21" stroke="${a}" stroke-width="3.6" ${nen()}/>`,
  bin: a => `<rect x="12.5" y="14" width="23" height="29" rx="9" fill="${a}" stroke="${B}" stroke-width="2.8"/><rect x="19" y="5" width="10" height="9" rx="2.5" fill="${B}"/><path d="M18.5 22v12" stroke="${B}" stroke-width="3" opacity=".65" ${nen()}/>`,
  van: a => `<circle cx="24" cy="26" r="14.5" fill="${D}" stroke="${B}" stroke-width="3"/><path d="M24 5v8M24 17v18M15 26h18" stroke="${B}" stroke-width="3.4" ${nen()}/><circle cx="24" cy="26" r="4.6" fill="${a}" stroke="${B}" stroke-width="2"/>`,
  acq: a => `<rect x="6.5" y="16" width="35" height="24" rx="4.5" fill="${D}" stroke="${B}" stroke-width="2.8"/><rect x="12" y="10.5" width="7" height="6" rx="1.5" fill="${B}"/><rect x="29" y="10.5" width="7" height="6" rx="1.5" fill="${B}"/><path d="M26 19l-8 10h6l-2 8 8-10h-6z" fill="${a}" stroke="${B}" stroke-width="1.6" stroke-linejoin="round"/>`,
};
const tbSvg = id => `<svg class="bt" viewBox="0 0 48 48" aria-hidden="true">${TB_H[id](TP[id].mau)}</svg>`;
export function bieuTb(id) {
  const d = donTb(id); if (!d) return ''; const t = `${d.ten}: ${d.mo}`;
  if (!laThanhPham(id)) return `<span class="tb" data-id="${id}" style="--m:${TP[id].mau}" title="${t}">${tbSvg(id)}</span>`;
  const [a, b] = id.split('+'); return `<span class="tb ht" data-id="${id}" style="--m:${TP[a].mau};--n:${TP[b].mau}" title="${t}"><i class="tb-a">${tbSvg(a)}</i><i class="tb-b">${tbSvg(b)}</i></span>`;
}

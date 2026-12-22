// Vẽ lại một màn mà không phá màn cũ: so cây mới với cây đang có, chỉ sửa chỗ khác nhau.
// Nhờ vậy thẻ không đổi thì giữ nguyên (ảnh không nháy, hiệu ứng không chạy lại từ đầu) và trang không bị cuộn về đầu.
const GIU = ['len-sao', 'cho-sao'];   // lớp do hiệu ứng gắn lúc đang chạy, vẽ lại không được gỡ
const khoa = n => n.nodeType !== 1 ? '' : n.dataset?.u || (n.classList.contains('cua-the') ? (n.dataset.m ?? 'trong') + n.getAttribute('style') : '') || n.id || n.dataset?.a || '';
export function vaDom(goc, html) { const t = document.createElement('template'); t.innerHTML = html; vaCon(goc, t.content); }
function vaCon(cu, moi) {
  const a = [...cu.childNodes], b = [...moi.childNodes];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i], y = b[i];
    if (!y) x.remove(); else if (!x) cu.append(y);
    else if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || khoa(x) !== khoa(y)) { x.replaceWith(y); if (y.nodeType === 1 && y.classList.contains('cua-the') && y.dataset.m) hienThe(y); }
    else if (x.nodeType !== 1) { if (x.data !== y.data) x.data = y.data; }
    else { x.onclick = null; vaThuoc(x, y); vaCon(x, y); }      // nút giữ lại thì người gọi gắn lại việc bấm
  }
}
// thẻ mới của cửa hàng hiện dần lần lượt; không gắn lớp hay style lên thẻ để lần vẽ sau vẫn nhận ra thẻ cũ
function hienThe(y) { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) y.animate([{ opacity: 0, transform: 'translateY(10px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: y.dataset.m * 35, easing: 'ease-out', fill: 'backwards' }); }
function vaThuoc(x, y) {
  const giu = GIU.filter(c => x.classList.contains(c));
  for (const t of [...x.attributes]) if (!y.hasAttribute(t.name)) x.removeAttribute(t.name);
  for (const t of y.attributes) if (x.getAttribute(t.name) !== t.value) x.setAttribute(t.name, t.value);
  if (giu.length) x.classList.add(...giu);
}

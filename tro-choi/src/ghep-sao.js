// Hiệu ứng nâng sao kiểu Đấu Trường Chân Lý: hai quân cùng loại bay vào quân thứ ba, tụ năng lượng, bùng nổ tia sáng,
// sao hiện lần lượt (đồng, bạc, vàng). Sao 2 gọn và lấp lánh, sao 3 có cột sáng, chớp màn hình, rung nhẹ.
import { hieu as amHieu } from './am-thanh.js';

const giam = () => matchMedia('(prefers-reduced-motion: reduce)').matches, cho = ms => new Promise(r => setTimeout(r, ms));
let tang = null;
const lop = () => tang ||= Object.assign(document.createElement('div'), { id: 'fx-sao' }),
  them = (cls, css = {}, html = '') => { const d = document.createElement('div'); d.className = cls; Object.assign(d.style, css); d.innerHTML = html; if (!lop().isConnected) document.body.append(lop()); lop().append(d); return d; },
  chay = (d, kf, opt) => { const a = d.animate(kf, { fill: 'forwards', ...opt }); a.finished.then(() => d.remove(), () => d.remove()); return a; };

// sk: {giu, bi:[id,id], sao, toc, loai}; truoc: Map id -> DOMRect (vị trí cũ của thẻ); goc: DOMRect của nút cửa hàng (cho quân vừa mua)
// hamThe(u) trả HTML của một thẻ tướng để làm "bóng" bay vào.
export async function chayGhep(sk, truoc, goc, hamThe, bung, idHien) {
  const el = document.querySelector(`.the[data-u="${idHien || sk.giu}"]`); if (!el) { amHieu(sk.sao >= 3 ? 'gp_merge_3star' : 'gp_merge_2star'); return; }
  const R = el.getBoundingClientRect(), cx = R.left + R.width / 2, cy = R.top + R.height / 2, s3 = sk.sao >= 3, mau = s3 ? ['#ffd24a', '#ffb02e', '#fff6c8'] : ['#bfe6ff', '#8cc8ff', '#ffffff'];
  if (giam()) { amHieu(s3 ? 'gp_merge_3star' : 'gp_merge_2star'); bung?.(); el.classList.add('len-sao'); setTimeout(() => el.classList.remove('len-sao'), 800); return; }
  el.classList.add('cho-sao');
  // 1. hai quân bay vào, tụ thành quả cầu năng lượng
  amHieu('gp_merge_charge');
  const nang = them('fx-nang', { left: cx + 'px', top: cy + 'px', background: `radial-gradient(circle, #fff 0%, ${mau[0]} 35%, transparent 70%)` });
  chay(nang, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: .8 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: 520, easing: 'ease-in' });
  const bay = sk.bi.map((id, i) => {
    const r0 = truoc.get(id) || goc || { left: innerWidth * (.3 + .4 * i) - 55, top: -140, width: 110, height: 130 }, g = them('fx-ma', { left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px' }, hamThe({ toc: sk.toc, loai: sk.loai, sao: sk.sao - 1, id: 'ma' }));
    const dx = cx - (r0.left + r0.width / 2), dy = cy - (r0.top + r0.height / 2), xoay = (i ? 1 : -1) * 220;
    return chay(g, [{ transform: 'translate(0,0) scale(1) rotate(0)', filter: 'brightness(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - 40}px) scale(.85) rotate(${xoay / 2}deg)`, filter: 'brightness(1.5)', offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.25) rotate(${xoay}deg)`, filter: 'brightness(3)', opacity: .9 }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.45,0,.85,.4)' }).finished;
  });
  await Promise.all(bay).catch(() => 0);
  // 2. bùng nổ
  el.classList.remove('cho-sao'); el.classList.add('len-sao'); setTimeout(() => el.classList.remove('len-sao'), 1300);
  amHieu(s3 ? 'gp_merge_3star' : 'gp_merge_2star'); bung?.();
  const to = Math.max(R.width, R.height);
  if (s3) {
    const chop = them('fx-chop'); chay(chop, [{ opacity: 0 }, { opacity: .85, offset: .12 }, { opacity: 0 }], { duration: 700 });
    const tru = them('fx-tru', { left: cx + 'px', height: cy + 40 + 'px', bottom: innerHeight - cy - 20 + 'px' }); chay(tru, [{ transform: 'translateX(-50%) scaleX(0)', opacity: 1 }, { transform: 'translateX(-50%) scaleX(1)', opacity: 1, offset: .25 }, { transform: 'translateX(-50%) scaleX(.2)', opacity: 0 }], { duration: 1100, easing: 'ease-out' });
    document.getElementById('gd')?.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,4px)' }, { transform: 'translate(5px,-4px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(0,0)' }], { duration: 380 });
  }
  for (let i = 0; i < 2; i++) { const v = them('fx-vong', { left: cx + 'px', top: cy + 'px', width: to + 'px', height: to + 'px', borderColor: mau[i] }); chay(v, [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${s3 ? 3.4 : 2.4})`, opacity: 0 }], { duration: s3 ? 900 : 700, delay: i * 120, easing: 'cubic-bezier(.1,.7,.3,1)' }); }
  const tia = them('fx-tia', { left: cx + 'px', top: cy + 'px', width: to * (s3 ? 3.6 : 2.6) + 'px', height: to * (s3 ? 3.6 : 2.6) + 'px', '--c': mau[0] }); chay(tia, [{ transform: 'translate(-50%,-50%) rotate(0) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(40deg) scale(1)', opacity: .95, offset: .25 }, { transform: 'translate(-50%,-50%) rotate(100deg) scale(1.15)', opacity: 0 }], { duration: s3 ? 1200 : 900, easing: 'ease-out' });
  const n = s3 ? 30 : 16;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, d = (s3 ? 90 : 60) + Math.random() * (s3 ? 190 : 110), sz = 8 + Math.random() * (s3 ? 16 : 11), p = them('fx-lap', { left: cx + 'px', top: cy + 'px', width: sz + 'px', height: sz + 'px', background: mau[i % 3] });
    chay(p, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 20}px)) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.15}px), calc(-50% + ${Math.sin(a) * d + 40}px)) scale(0) rotate(${Math.random() * 540}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 600, delay: Math.random() * 80, easing: 'ease-out' });
  }
  const nhan = them('fx-nhan' + (s3 ? ' s3' : ''), { left: Math.max(130, Math.min(innerWidth - 130, cx)) + 'px', top: cy - R.height * .55 + 'px' }, s3 ? '★★★ LÊN 3 SAO!' : '★★ LÊN 2 SAO');
  chay(nhan, [{ transform: 'translate(-50%,0) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.15)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-22px) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-52px) scale(1)', opacity: 0 }], { duration: s3 ? 1700 : 1300 });
  await cho(s3 ? 900 : 520);
}

// ----- mua và bán: chỉ dùng transform và opacity nên không làm trình duyệt vẽ lại bố cục -----
export function bayMua(anh, goc, el) {   // ảnh quân bay từ ô cửa hàng về ô của nó, tới nơi thì thẻ thật nảy nhẹ
  if (!el || giam()) return; const R = el.getBoundingClientRect(), g = them('fx-anh', { left: R.left + 'px', top: R.top + 'px', width: R.width + 'px', height: R.height + 'px' }), a = g.appendChild(document.createElement('div')); a.className = 'the-art'; a.setAttribute('style', anh || '');
  const dx = goc.left + goc.width / 2 - (R.left + R.width / 2), dy = goc.top + goc.height / 2 - (R.top + R.height / 2), T = 300;
  chay(g, [{ transform: `translate(${dx}px,${dy}px) scale(1.12)`, opacity: .95 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: T, easing: 'cubic-bezier(.3,.7,.25,1)' });
  el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: T - 20 }); el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)', offset: .4 }, { transform: 'scale(1)' }], { duration: 220, delay: T - 20, easing: 'ease-out' });
}
export function tanBan(anh, r, nut, vang) {   // thẻ thu nhỏ rồi mờ đi, số vàng nhận được bay lên
  if (giam()) return; const thay = r && r.bottom > 0 && r.top < innerHeight, o = thay ? r : nut;
  if (thay) { const g = them('fx-anh', { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }), a = g.appendChild(document.createElement('div')); a.className = 'the-art'; a.setAttribute('style', anh || ''); chay(g, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.55)', opacity: 0 }], { duration: 260, easing: 'ease-in' }); }
  const v = them('fx-vang', { left: o.left + o.width / 2 + 'px', top: o.top + o.height / 2 + 'px' }, `+${vang} 🪙`); chay(v, [{ transform: 'translate(-50%,-30%) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-150%) scale(1)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-210%) scale(1)', opacity: 0 }], { duration: 850, easing: 'ease-out' });
}

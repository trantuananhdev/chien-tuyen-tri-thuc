// Động tác của quân: mỗi clip là hàm của thời gian, trả về {T: tư thế cho Khung.dat, goc: xoay cả người [x(độ), dz, dy]}
// Dương/âm: xoay X âm = đưa ra trước (mặt hướng -Y). Chạy với mọi Tộc vì cùng khung xương.
const S = Math.sin, DO = Math.PI / 180, kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), em = k => k * k * (3 - 2 * k), tr = (a, b, k) => a + (b - a) * k;
const doan = (t, a, b) => em(kep((t - a) / (b - a)));
export const DAI = { nghi: 2.2, chay: .55, danh: .8, phep: 1.3, chet: 1.2, trung: .35 };    // giây; nghi/chay lặp, còn lại chạy một lần

export const CLIP = {
  nghi(t) {
    const w = t / DAI.nghi * 2 * Math.PI, h = S(w);
    return { T: { 'hong@': [0, 0, .008 * h], than: [1.5 * h, 0, 0], dau: [-1.5 * h + 1, 2 * S(w * .5), 0], canhT: [3 * h, 0, 0], canhP: [3 * h, 0, 0], cangT: [-12 - 4 * h, 0, 0], cangP: [-14 - 4 * h, 0, 0], duiT: [0, 0, 3], duiP: [0, 0, -3] }, goc: [0, 0, 0] };
  },
  chay(t) {
    const w = t / DAI.chay * 2 * Math.PI, a = S(w), b = S(w + Math.PI), ka = Math.max(0, Math.cos(w)), kb = Math.max(0, -Math.cos(w));
    return { T: { 'hong@': [0, -.02, .03 * Math.abs(Math.cos(w)) - .01], than: [-9, 5 * a, 0], dau: [5, -5 * a, 0], duiT: [-42 * a, 0, 2], duiP: [-42 * b, 0, -2], chanT: [10 + 62 * (a > 0 ? 0 : -a) * 0 + 55 * Math.max(0, -a), 0, 0], chanP: [10 + 55 * Math.max(0, -b), 0, 0],
      canhT: [38 * b, 0, 8], canhP: [38 * a, 0, -8], cangT: [-45 - 20 * b, 0, 0], cangP: [-45 - 20 * a, 0, 0] }, goc: [0, 0, 0] };
  },
  danh(t) {          // 0..DAI.danh: gồng lùi, vung/đâm ra trước, thu về
    const u = t / DAI.danh, g = doan(u, 0, .38), d = doan(u, .38, .52), v = doan(u, .6, 1), k = g * (1 - d) * (1 - v) * 0 + 0, ra = d * (1 - v), gong = g * (1 - d);
    const tien = tr(tr(0, .13, gong * -1), 0, 0);
    return { T: { 'hong@': [0, .1 * ra - .05 * gong, -.015 * gong], than: [18 * gong - 22 * ra, 14 * gong - 12 * ra, 0], dau: [-6 * ra, 0, 0],
      canhP: [45 * gong - 62 * ra, -15 * gong, 0], cangP: [-14 - 10 * gong - 12 * ra, 0, 0], canhT: [-30 * gong - 40 * ra, 0, 12], cangT: [-35 * (1 - ra) - 25, 0, 0],
      duiT: [-8 * gong - 30 * ra, 0, 10 * (gong + ra)], chanT: [10 * gong + 22 * ra, 0, 0], duiP: [14 * gong + 8 * ra, 0, -10 * (gong + ra)], chanP: [14 * gong + 6 * ra, 0, 0] }, goc: [0, 0, 0] };
  },
  phep(t) {          // giơ cao hai tay, nhón người, thả xuống
    const u = t / DAI.phep, l = doan(u, 0, .35), x = doan(u, .75, 1), c = l * (1 - x), r = S(u * 20) * c;
    return { T: { 'hong@': [0, .02 * c, .045 * c], than: [-8 * c, 0, 0], dau: [-22 * c, 0, 0], canhT: [-135 * c + 2 * r, 0, 16 * c], canhP: [-135 * c - 2 * r, 0, -16 * c], cangT: [-12 - 18 * c, 0, 0], cangP: [-14 - 18 * c, 0, 0],
      duiT: [-10 * c, 0, 8 * c], duiP: [-4 * c, 0, -8 * c], chanT: [12 * c, 0, 0], chanP: [8 * c, 0, 0] }, goc: [0, 0, 0] };
  },
  trung(t) {         // bị đánh trúng, giật lùi rồi đứng lại
    const u = t / DAI.trung, k = Math.sin(Math.PI * kep(u)) ;
    return { T: { 'hong@': [0, .06 * k, 0], than: [20 * k, 0, 0], dau: [18 * k, 0, 0], canhT: [30 * k, 0, 20 * k], canhP: [30 * k, 0, -20 * k], cangT: [-12, 0, 0], cangP: [-14, 0, 0] }, goc: [0, 0, 0] };
  },
  chet(t) {          // giật lùi, gục xuống ngửa ra sau
    const u = t / DAI.chet, a = doan(u, 0, .22), f = doan(u, .18, .7), b = Math.abs(S(f * Math.PI * 1.25)) * (1 - f) * .15;
    return { T: { 'hong@': [0, .05 * a, 0], than: [26 * a, 0, 0], dau: [20 * a, 0, 0], canhT: [-20 * f + 20 * a, 0, 70 * f], canhP: [-20 * f + 20 * a, 0, -70 * f], cangT: [-10 + 10 * f, 0, 0], cangP: [-10 + 10 * f, 0, 0],
      duiT: [-18 * f, 0, 12 * f], duiP: [8 * f, 0, -12 * f], chanT: [22 * f, 0, 0], chanP: [10 * f, 0, 0] }, goc: [-92 * f, -.0 + .12 * f - b * 0, .25 * f + .15 * a] };
  },
};
// áp clip vào: khung (Khung), nhom (THREE.Group chứa model, chân ở gốc)
export function ap(khung, nhom, ten, t) {
  const c = CLIP[ten](t); khung.dat(c.T); nhom.rotation.x = c.goc[0] * DO; nhom.userData.nen ??= nhom.position.y; nhom.position.y = nhom.userData.nen + c.goc[1]; nhom.position.z = (nhom.userData.nz ??= nhom.position.z) + c.goc[2];
}

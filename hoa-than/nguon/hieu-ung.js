// Hiệu ứng: mọi thứ là hàm của thời gian t nên tua tới tua lui đều đúng.
import { THREE, V, canh, quay, kep, rnd } from './san-khau.js';
export const C = { ngoc: '#5ef0e0', lua: '#ff9a3c', vang: '#ffd36b', trang: '#f4fffd', do: '#ff4d5e', tim: '#9a6bff', khoi: '#cfd6f2', toi: '#3a3263' };
export const TOC8 = ['#5ef0e0', '#ff9a3c', '#ff5d73', '#8ab4ff', '#ffd36b', '#b78bff', '#7dee8a', '#ff8fd0'];      // màu 8 đạo quân
const CONG = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }, TT = { value: 0 };
const mauT = (c, k = 1) => new THREE.Color(c).multiplyScalar(k);

// ---------- hạt ----------
const VX = `attribute vec4 a, h, c; attribute vec3 v; uniform float T, cao; varying vec4 vc; varying float vk; varying float vr;
void main(){ float k = (T - a.x) / a.y; vk = k; vc = c; vr = fract(a.x * 91.7 + c.r * 13.1 + v.x * 7.); if (k < 0. || k > 1.) { gl_Position = vec4(9.); gl_PointSize = 0.; return; }
  float s = T - a.x; vec3 p;
  if (h.w != 0.) { float e = k * k * (1.6 - .6 * k); vec3 d = position - h.xyz; float g = h.w * e; d.xz = mat2(cos(g), -sin(g), sin(g), cos(g)) * d.xz; p = h.xyz + d * (1. - e); }
  else p = position + v * (1. - exp(-a.w * s)) / a.w + vec3(0., c.w, 0.) * s * s * .5;
  if (p.y < .02) p.y = .02 + abs(p.y - .02) * .25;
  vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(CO * cao * projectionMatrix[1][1] / -m.z, 0., 400.); }`;
class Hat {
  constructor(khoi) { this.d = []; this.khoi = khoi; }
  them(p, v, t0, song, co, mau, { can = 2, g = 0, hut = null, xoay = 4, k = 1 } = {}) { const c = mauT(mau, k); this.d.push([p.x, p.y, p.z, v.x, v.y, v.z, t0, song, co, can, hut?.x || 0, hut?.y || 0, hut?.z || 0, hut ? xoay : 0, c.r, c.g, c.b, g]); }
  no(p, n, t0, { toc = 6, song = .7, co = .12, mau = [C.ngoc, C.trang], can = 3, g = -4, len = .3, rai = 0, rong = .1, dep = 1, k = 1.6, huong = null, loe = 1 } = {}) {        if (this.khoi) k = .86;        // nổ toả
    for (let i = 0; i < n; i++) { const s = this.d.length * 1.7, u = rnd(s) * 6.283, z = rnd(s + .3) * 2 - 1, r = Math.sqrt(1 - z * z), d = V(Math.cos(u) * r, (z + len) * dep, Math.sin(u) * r); if (huong) d.multiplyScalar(loe).add(huong); d.multiplyScalar(toc * (.35 + .65 * rnd(s + .6)));
      this.them(p.clone().add(V(rnd(s + 1.1) - .5, rnd(s + 1.4) - .5, rnd(s + 1.7) - .5).multiplyScalar(rong * 2)), d, t0 + rnd(s + 2.1) * rai, song * (.5 + .5 * rnd(s + 2.4)), co * (.5 + .8 * rnd(s + 2.9)), mau[Math.floor(rnd(s + 3.3) * mau.length)], { can, g, k }); }
  }
  xong() {
    const n = this.d.length, g = new THREE.BufferGeometry(), A = [['position', 0, 3], ['v', 3, 3], ['a', 6, 4], ['h', 10, 4], ['c', 14, 4]];
    for (const [t, o, s] of A) { const f = new Float32Array(n * s); this.d.forEach((r, i) => { for (let j = 0; j < s; j++) f[i * s + j] = r[o + j]; }); g.setAttribute(t, new THREE.BufferAttribute(f, s)); }
    const m = new THREE.ShaderMaterial({ uniforms: { T: TT, cao: hat.cao }, transparent: true, depthWrite: false, blending: this.khoi ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: VX.replace('CO', this.khoi ? 'a.z * (.35 + .9 * sqrt(k))' : 'a.z * (1. - k * k)'),
      fragmentShader: this.khoi ? `varying vec4 vc; varying float vk, vr; void main(){ vec2 u = gl_PointCoord * 2. - 1.; float g = vr * 6.28, w = atan(u.y, u.x), d = length(u) + .055 * sin(w * 3. + g) + .02 * sin(w * 5. + g * 5.); if (d > .92) discard;
          if (d > .92 * (1. - smoothstep(.42, 1., vk))) discard; float s = step(.80 - .25 * vk, length(u + vec2(.30, .36))); float m = .92 * (1. - smoothstep(.42, 1., vk)); gl_FragColor = vec4(vc.rgb * mix(1.04, .74, s), smoothstep(m, m - .10, d) * .94); }`
        : `varying vec4 vc; varying float vk; void main(){ float d = length(gl_PointCoord * 2. - 1.); float a = smoothstep(1., 0., d); gl_FragColor = vec4(vc.rgb * (a * a + .9 * smoothstep(.42, .2, d)), 1.); }` });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = this.khoi ? 3 : 6; canh.add(o); return o;
  }
}
export const hat = { sang: new Hat(false), khoi: new Hat(true), cao: { value: 720 } };

// ---------- hình vẽ tức thì: mỗi khung hình gọi lại từ đầu ----------
const KHO = {};
function lay(loai, tao) { const k = KHO[loai] ||= { ds: [], i: 0 }; if (k.i >= k.ds.length) { const o = tao(); o.frustumCulled = false; canh.add(o); k.ds.push(o); } const o = k.ds[k.i++]; o.visible = true; return o; }
export function dauKhung(t) { TT.value = t; for (const k in KHO) { KHO[k].i = 0; KHO[k].ds.forEach(o => o.visible = false); } }
const VS = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const tam1 = new THREE.PlaneGeometry(1, 1), lop = (fs, u, o = {}) => new THREE.Mesh(o.g || tam1, new THREE.ShaderMaterial({ uniforms: Object.assign({ mau: { value: new THREE.Color() }, mo: { value: 1 }, T: TT }, u()), vertexShader: VS, fragmentShader: 'varying vec2 u; uniform vec3 mau; uniform float mo, T;' + fs, ...CONG, ...(o.m || {}) }));
const datMat = (o, p, n) => { o.position.copy(p); if (n === 'cam') o.quaternion.copy(quay.quaternion); else o.quaternion.setFromUnitVectors(V(0, 0, 1), n || V(0, 1, 0)); };
// vành sóng chấn động
export function vong(p, r, day, mau, mo = 1, n = null) { if (mo <= 0 || r <= 0) return; const o = lay('vong', () => lop('uniform float d; void main(){ float l = length(u * 2. - 1.); float a = smoothstep(1. - d, 1., l) * step(l, 1.); gl_FragColor = vec4(mau * a * a * mo, 1.); }', () => ({ d: { value: .2 } }))); datMat(o, p, n); o.scale.setScalar(r * 2); const U = o.material.uniforms; U.d.value = day; U.mau.value.copy(mauT(mau)); U.mo.value = mo; }
// loé sao chữ thập
export function loe(p, r, mau, mo = 1, goc = 0) { if (mo <= 0 || r <= 0) return; const o = lay('loe', () => lop('void main(){ vec2 q = abs(u * 2. - 1.); float d = length(q); float a = pow(max(0., 1. - d), 3.) * 1.4 + .035 / (.03 + q.y * 9.) * pow(max(0., 1. - q.x), 2.) + .022 / (.03 + q.x * 12.) * pow(max(0., 1. - q.y), 3.); gl_FragColor = vec4(mau * a * mo * smoothstep(1., .7, max(q.x, q.y)), 1.); }', () => ({}))); datMat(o, p, 'cam'); o.rotateZ(goc); o.scale.setScalar(r * 2); o.renderOrder = 7; o.material.uniforms.mau.value.copy(mauT(mau)); o.material.uniforms.mo.value = mo; }
// cột sáng
const truG = new THREE.CylinderGeometry(1, 1, 1, 40, 1, true).translate(0, .5, 0);
export function cot(p, r, cao, mau, mo = 1) { if (mo <= 0) return; const o = lay('cot', () => lop('void main(){ float s = .6 + .4 * sin(u.x * 75. + T * 9.) * sin(u.x * 31. - T * 13.); gl_FragColor = vec4(mau * mo * s * pow(1. - u.y, 1.6), 1.); }', () => ({}), { g: truG })); o.position.copy(p); o.scale.set(r, cao, r); o.material.uniforms.mau.value.copy(mauT(mau)); o.material.uniforms.mo.value = mo; }
// tia pháo: ba lớp ống lồng nhau
const tiaG = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5);
export function tia(p, q, r, mau, mo = 1) { if (mo <= 0) return; const d = q.clone().sub(p), L = d.length(); if (L < .01) return; d.normalize();
  [[1, mau, .26, 1], [.66, mau, .55, 2], [.30, C.trang, .8, 0]].forEach(([k, m, s, b]) => { const o = lay('tia' + b, () => lop(`uniform float L; void main(){ float x = u.y * L, w = ${b ? 'pow(.5 + .5 * sin(u.x * 18.85 + x * ' + (b * 1.4).toFixed(1) + ' - T * 42.), ' + (b * 2).toFixed(1) + ')' : '1.'}; gl_FragColor = vec4(mau * mo * (.35 + w) * smoothstep(0., .02, u.y), 1.); }`, () => ({ L: { value: 1 } }), { g: tiaG })); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 0, 1), d); o.scale.set(r * k, r * k, L); const U = o.material.uniforms; U.mau.value.copy(mauT(m, s)); U.mo.value = mo; U.L.value = L; }); }
// viên đạn khí
const vienG = new THREE.SphereGeometry(1, 16, 10);
export function dan(p, d, r, dai, mau, k = 2) { const o = lay('dan', () => new THREE.Mesh(vienG, new THREE.MeshBasicMaterial({ color: '#fff', ...CONG }))); o.position.copy(p); o.quaternion.setFromUnitVectors(V(0, 0, 1), d); o.scale.set(r, r, dai); o.material.color.copy(mauT(mau, k)); }
// vòng đồng hồ áp suất
function veVong() { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.translate(512, 512); g.strokeStyle = g.fillStyle = '#fff'; const v = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  v(500, 8); v(478, 3); v(380, 4); v(250, 7); v(236, 2); for (let i = 0; i < 80; i++) { g.save(); g.rotate(i * Math.PI / 40); g.fillRect(-2, -478, i % 5 ? 3 : 7, i % 5 ? 16 : 34); g.restore(); }
  g.font = '700 46px "Cambria Math", Cambria, serif'; g.textAlign = 'center'; 'p·V = nRT   ✦   p₁V₁ = p₂V₂   ✦   V/T = hằng số   ✦   '.split('').forEach((x, i, a) => { g.save(); g.rotate(i * 2 * Math.PI / a.length); g.fillText(x, 0, -398); g.restore(); });
  for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -380); g.lineTo(95, -250); g.lineTo(-95, -250); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, -318, 20, 0, 7); g.fill(); g.restore(); } const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
let hoa; export function vongTron(p, r, mau, mo, goc, n = null) { if (mo <= 0 || r <= 0) return; hoa ||= veVong(); const o = lay('hoa', () => new THREE.Mesh(tam1, new THREE.MeshBasicMaterial({ map: hoa, ...CONG }))); datMat(o, p, n); o.rotateZ(goc); o.scale.setScalar(r * 2); o.material.color.copy(mauT(mau, mo)); }
// dấu đúng bay lên khi sửa xong một Bóng Sai
let tick; export function dung(p, r, mo) { if (mo <= 0) return; tick ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#0f3a3a'; g.lineWidth = 62; const d = () => { g.beginPath(); g.moveTo(58, 138); g.lineTo(108, 188); g.lineTo(200, 70); g.stroke(); }; d(); g.strokeStyle = '#aaffd9'; g.lineWidth = 36; d(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(); const o = lay('dung', () => new THREE.Mesh(tam1, new THREE.MeshBasicMaterial({ map: tick, transparent: true, depthWrite: false }))); datMat(o, p, 'cam'); o.scale.setScalar(r); o.material.opacity = kep(mo); o.material.color.setScalar(1.25); o.renderOrder = 8; }

// ---------- dải khí chạy theo đường cong ----------
export class Dai {
  constructor(diem, r, mau, k = 1.5, doan_ = 160) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem), doan_, 1, 8); this.u = { h: { value: 0 }, dai: { value: .3 }, r: { value: r }, mau: { value: mauT(mau, k) }, T: TT };
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, ...CONG, vertexShader: `uniform float h, dai, r, T; varying float w, vz; varying vec2 vu; void main(){ vu = uv; float q = (h - uv.x) / dai; w = (q < 0. || q > 1.) ? 0. : pow(1. - q, .8) * smoothstep(0., .06, q); vec3 p = position - normal + normal * r * w * (1. + .25 * sin(uv.x * 60. - T * 20.)); vec4 m = modelViewMatrix * vec4(p, 1.); vz = -m.z; gl_Position = projectionMatrix * m; }`,
      fragmentShader: 'uniform vec3 mau; uniform float T; varying float w, vz; varying vec2 vu; void main(){ if (w <= .001) discard; float s = .55 + .45 * sin(vu.y * 12.56 + vu.x * 90. - T * 16.); gl_FragColor = vec4(mau * w * s * smoothstep(.5, 2.6, vz), 1.); }' })); this.o.frustumCulled = false; this.o.renderOrder = 5; this.o.visible = false; canh.add(this.o); }
  dat(h, dai = .3) { this.o.visible = h > 0 && h - dai < 1; this.u.h.value = h; this.u.dai.value = dai; }
}
// ---------- khăn năng lượng của dạng giáp: hai dải sọc lấy từ khăn của thầy ----------
export class Khan {
  constructor(mau, n = 26, m = 9) { this.n = n; this.m = m; const g = new THREE.BufferGeometry(), c = [], ix = []; this.p = new Float32Array((n + 1) * m * 2 * 3);
    for (let j = 0; j <= n; j++) for (let i = 0; i < m; i++) for (let e = 0; e < 2; e++) { const k = new THREE.Color(mau[i % mau.length]); c.push(k.r, k.g, k.b); }
    for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = (j * m + i) * 2, b = a + m * 2; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); this.o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, color: new THREE.Color(1.15, 1.15, 1.15) })); this.o.frustumCulled = false; this.o.castShadow = true; canh.add(this.o); }
  dat(goc, gio, ngang, dai, rong, t, pha) {        // goc: gốc khăn; gio: hướng bay; ngang: bề ngang
    this.o.visible = dai > .01; const d = gio.clone().normalize(), w = ngang.clone().normalize(), up = w.clone().cross(d), L = dai * gio.length(); let k = 0; const q = goc.clone(), a = V(), b = V();
    for (let j = 0; j <= this.n; j++) { const s = j / this.n, so = Math.sin(s * 7 - t * 11 + pha) * .16 * s + Math.sin(s * 13 - t * 17 + pha * 2) * .05 * s; q.copy(goc).addScaledVector(d, L * s).addScaledVector(up, so * Math.min(1.5, dai)).addScaledVector(w, Math.sin(s * 5 - t * 7 + pha) * .10 * s); q.y -= s * s * .22 * dai / (.6 + gio.length()); const r = rong * (.6 + .5 * Math.min(1, s * 3)) * (s > .97 ? .8 : 1);
      for (let i = 0; i < this.m; i++) for (let e = 0; e < 2; e++) { const x = ((i + e) / this.m - .5) * r * 2; a.copy(q).addScaledVector(w, x).addScaledVector(up, Math.sin((i + e) * .9 + s * 4) * .012); this.p[k++] = a.x; this.p[k++] = a.y; this.p[k++] = a.z; } }
    this.o.geometry.attributes.position.needsUpdate = true; }
}

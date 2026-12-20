// Sân khấu: vẽ toon, viền, nạp model, điều khiển khung xương. Mặt nhân vật hướng +Z, tay trái ở +X.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const kep = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), tron = (a, b, k) => a + (b - a) * k, doan = (t, a, b) => kep((t - a) / (b - a));
export const em = k => k * k * (3 - 2 * k), ra = k => 1 - (1 - k) ** 3, vao = k => k ** 3, bat = k => k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export const may = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
may.shadowMap.enabled = true; may.shadowMap.type = THREE.PCFShadowMap; may.outputColorSpace = THREE.LinearSRGBColorSpace;   // đổi sang sRGB ở bước cuối
export const canh = new THREE.Scene(); canh.fog = new THREE.Fog('#2a2350', 26, 95);
export const quay = new THREE.PerspectiveCamera(38, 16 / 9, .05, 400);
export const bauTroi = new THREE.HemisphereLight('#b9c8ff', '#7a5f86', 1.5); canh.add(bauTroi);
export const nang = new THREE.DirectionalLight('#ffe9cf', 2.1); nang.castShadow = true; nang.shadow.mapSize.set(2048, 2048); nang.shadow.bias = -.0004; nang.shadow.normalBias = .02;
Object.assign(nang.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 40 }); canh.add(nang, nang.target);
export const ven = new THREE.DirectionalLight('#62b8ff', .9); canh.add(ven, ven.target);
export function denTheo(p) { nang.position.copy(p).add(V(5, 11, 8)); nang.target.position.copy(p); ven.position.copy(p).add(V(-7, 5, -9)); ven.target.position.copy(p); }
denTheo(V());

const doc = new THREE.DataTexture(new Uint8Array([96, 96, 176, 255, 255]), 5, 1, THREE.RedFormat); doc.minFilter = doc.magFilter = THREE.NearestFilter; doc.needsUpdate = true;
export const U = { gio: { value: 0 } };
// lớp: mỗi nhóm (áo thầy, đồ giáp…) có độ tan theo chiều cao và độ loé riêng
export const lopMoi = () => ({ tan: { value: -9 }, huong: { value: 1 }, loe: { value: 0 }, mau: { value: new THREE.Color('#5ef0e0') } });
const TAN = `float cao = vNghi.y + sin(vNghi.x * 40. + gio * 9.) * .012 + sin(vNghi.z * 31. - gio * 7.) * .012; float kc = (cao - tan_) * huong; if (kc < 0.) discard;`;
function va(m, lop, vien) {
  m.onBeforeCompile = s => {
    s.uniforms.tan_ = lop.tan; s.uniforms.huong = lop.huong; s.uniforms.loe = lop.loe; s.uniforms.mauLoe = lop.mau; s.uniforms.gio = U.gio;
    s.vertexShader = `varying vec3 vNghi; ${vien ? 'attribute vec3 nMuot; uniform float day;' : ''}\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vNghi = position; ${vien ? 'transformed += nMuot * ' + vien.toFixed(4) + ';' : ''}`);
    s.fragmentShader = 'varying vec3 vNghi; uniform float tan_, huong, loe, gio; uniform vec3 mauLoe;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', TAN)
      .replace('#include <opaque_fragment>', `${vien ? 'outgoingLight = mix(outgoingLight, mauLoe * 1.6, loe);' : `
        float ria = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); outgoingLight += vec3(.34, .50, .85) * smoothstep(.35, .6, ria) * .38;
        outgoingLight = mix(outgoingLight, mauLoe * (1.25 + 1.6 * ria), loe);`}
        outgoingLight += mauLoe * 3.2 * smoothstep(.07, 0., kc) * step(-5., tan_); \n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'va' + (vien || 0); return m;
}
const toon = lop => va(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: doc, side: THREE.DoubleSide }), lop);
const sang = k => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(k, k, k), side: THREE.DoubleSide });
export const matKinh = (mau = '#bfe6ff', mo = .18) => new THREE.MeshBasicMaterial({ color: mau, transparent: true, opacity: mo, depthWrite: false, side: THREE.DoubleSide });

function phapMuot(g) {          // pháp tuyến mượt cho viền: gộp các đỉnh trùng vị trí
  const p = g.attributes.position, n = g.attributes.normal, M = new Map(), K = [], o = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 5e3)).join(); K.push(k); const a = M.get(k) || M.set(k, [0, 0, 0]).get(k); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  K.forEach((k, i) => { const a = M.get(k), l = Math.hypot(...a) || 1; o[i * 3] = a[0] / l; o[i * 3 + 1] = a[1] / l; o[i * 3 + 2] = a[2] / l; }); g.setAttribute('nMuot', new THREE.BufferAttribute(o, 3));
}
function matCau(g) {            // mặt người: pháp tuyến ngả về trước và lên trên để bóng không bẩn
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = THREE.MathUtils.smoothstep(z, .01, .07); v.set(p.getX(i) * 5.2, (p.getY(i) - 1.60) * 2.2 + .42, Math.max(z, 0) * 6 + .2).normalize(); n.setXYZ(i, tron(n.getX(i), v.x, k), tron(n.getY(i), v.y, k), tron(n.getZ(i), v.z, k)); }
}
const nap = new GLTFLoader(), BO_NHO = {};
export async function taiModel(b64, { vien = .0045, lopCua = () => null, khongVien = () => false, sangDo = () => 1.9 } = {}) {
  const buf = /\.glb$/.test(b64) ? await (BO_NHO[b64] ||= fetch(b64).then(r => r.arrayBuffer())) : Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;   // chuỗi base64 hoặc đường dẫn .glb
  const g = (await nap.parseAsync(buf.slice(0), '')).scene, ds = []; g.traverse(o => o.isMesh && ds.push(o)); const chung = lopMoi(), M = {};
  for (const o of ds) {
    const ten = o.parent?.isGroup && o.parent !== g && !o.parent.isBone && /_\d+$/.test(o.name) ? o.parent.name : o.name, lop = lopCua(ten) || chung, loai = o.material.name;
    o.frustumCulled = false; o.userData.lop = lop; (M[ten] ||= []).push(o);
    if (loai === 'kinh') { o.material = matKinh(); o.renderOrder = 5; continue; }
    if (loai === 'sang') { o.material = sang(sangDo(ten)); continue; }
    o.material = toon(lop); o.castShadow = o.receiveShadow = true;
    o.customDepthMaterial = va(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), lop);
    if (khongVien(ten)) continue;
    if (ten === 'khuon_mat') { o.receiveShadow = false; matCau(o.geometry); }
    phapMuot(o.geometry); const m = va(new THREE.MeshBasicMaterial({ color: '#120f24', side: THREE.BackSide }), lop, vien * (/^toc/.test(ten) ? .28 : /^(kinh|gang)/.test(ten) ? .5 : /^(khuon|ban)/.test(ten) ? .7 : 1));
    const v = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, m) : new THREE.Mesh(o.geometry, m); if (o.isSkinnedMesh) v.bind(o.skeleton, o.bindMatrix); v.frustumCulled = false; v.userData.vien = 1; o.add(v); if (o.isSkinnedMesh) { v.position.set(0, 0, 0); }
  }
  return { g, M, hien: (ten, co) => (M[ten] || []).forEach(o => o.visible = co) };
}

// ---------- khung xương: góc xoay theo trục thế giới ở tư thế nghỉ ----------
const DO = Math.PI / 180, _e = new THREE.Euler(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export class Khung {
  constructor(g, goc = {}) {
    this.x = {}; g.updateMatrixWorld(true); const g0 = g.getWorldQuaternion(new THREE.Quaternion()).invert();
    g.traverse(b => { if (b.isBone) { const w = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(g0), p = b.parent.getWorldQuaternion(new THREE.Quaternion()).premultiply(g0); this.x[b.name] = { b, w, p: p.invert(), vt: b.position.clone(), goc: goc[b.name] ? new THREE.Quaternion().setFromEuler(_e.set(...goc[b.name].map(a => a * DO))) : null }; } });
  }
  xoay(ten, r) { const o = this.x[ten]; _q.setFromEuler(_e.set(r[0] * DO, r[1] * DO, r[2] * DO, 'XYZ')); if (o.goc) _q.multiply(o.goc); o.b.quaternion.copy(o.p).multiply(_q).multiply(o.w); }
  dat(T) {        // T: {xương: [x,y,z]}, 'hong@': dời hông [x,y,z]
    for (const ten in this.x) this.xoay(ten, T[ten] || [0, 0, 0]);
    const h = this.x.hong, d = T['hong@'] || [0, 0, 0]; h.b.position.copy(V(...d).applyQuaternion(h.p)).add(h.vt);
  }
}
export function pha(A, B, k) {  // trộn hai tư thế
  const o = {}; for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[n] || [0, 0, 0], b = B[n] || [0, 0, 0]; o[n] = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); } return o;
}

// ---------- hậu kỳ ----------
export const hau = new EffectComposer(may, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
hau.addPass(new RenderPass(canh, quay)); export const loa = new UnrealBloomPass(new THREE.Vector2(640, 360), .55, .55, 1.0); hau.addPass(loa);
export const cuoi = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, gio: U.gio, trang: { value: 0 }, mauTrang: { value: new THREE.Color('#eafffb') }, lech: { value: 0 }, toc: { value: 0 }, tam: { value: new THREE.Vector2(.5, .5) }, toi: { value: .35 } },
  vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float gio, trang, lech, toc, toi; uniform vec3 mauTrang; uniform vec2 tam; varying vec2 u;
    float h(float n){ return fract(sin(n) * 43758.5); }
    void main(){ vec2 d = u - tam; vec3 c = vec3(texture2D(tDiffuse, u + d * lech).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - d * lech).b);
      if (toc > 0.) { float a = atan(d.y * .5625, d.x) * 34., i = floor(a), t = floor(gio * 18.); float v = smoothstep(.42, 0., abs(fract(a) - .5)) * step(.62, h(i + t * 7.)); c += vec3(.75, 1., 1.) * v * smoothstep(.22 + .2 * h(i * 3. + t), .75, length(d * vec2(1., .8))) * toc; }
      c *= 1. - toi * smoothstep(.35, .95, length(d)); c = mix(c, mauTrang, trang); c = min(c, vec3(1.));
      gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)), 1.); }`,
}); hau.addPass(cuoi);
export function co(w, h) { may.setPixelRatio(1); may.setSize(w, h, false); hau.setPixelRatio(1); hau.setSize(w, h); loa.setSize(w / 2, h / 2); quay.aspect = w / h; quay.updateProjectionMatrix(); }

// Trang soi model: ?o=thay:20:body,thay:0:mat,giap:200:body  (dạng:góc:khung hình)
import { THREE, V, may, canh, quay, hau, co, denTheo } from './san-khau.js';
import { taiNhanVat, TU_THE } from './nhan-vat.js';
const Q = new URLSearchParams(location.hash.slice(1) || location.search), O = (Q.get('o') || 'thay:20:than').split(','), cot = +Q.get('cot') || O.length, w = +Q.get('w') || 620, h = +Q.get('h') || 900;
canh.background = new THREE.Color('#3b3566'); canh.fog = null;
const dat = new THREE.Mesh(new THREE.CircleGeometry(1.2, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#5a5390' })); dat.receiveShadow = true; canh.add(dat);
const KH = { than: [V(0, .95, 0), 4.3], mat: [V(0, 1.67, 0), 1.05], nguc: [V(0, 1.38, 0), 1.9], gang: [V(-.36, 1.02, 0), 1.0], chan: [V(0, .5, 0), 2.2], xa: [V(0, 1, 0), 9], rong: [V(0, .95, 0), 7], dauRong: [V(0, 1.25, 1.1), 2.6] };
const nv = await taiNhanVat(); canh.add(nv.g, nv.rong, nv.quai, nv.trum); co(w, h); quay.fov = 26; quay.updateProjectionMatrix();
const a = document.createElement('canvas'); a.width = w * cot; a.height = h * Math.ceil(O.length / cot); const g = a.getContext('2d');
O.forEach((s, i) => {
  const [dang, goc, kh, tt] = s.split(':'), [t, d] = KH[kh], r = goc * Math.PI / 180; nv.g.visible = true; for (const k of ['rong', 'quai', 'trum']) if (nv[k]) nv[k].visible = dang === k; if (nv[dang]) nv.g.visible = false; else nv.dang(dang); nv.khung.dat(TU_THE[tt || 'dung']); nv.g.updateMatrixWorld(true);
  quay.position.set(t.x + Math.sin(r) * d, t.y + d * .07, t.z + Math.cos(r) * d); quay.lookAt(t); denTheo(V()); hau.render(); g.drawImage(may.domElement, (i % cot) * w, Math.floor(i / cot) * h);
});
document.body.replaceChildren(a); document.body.style.margin = 0; document.title = 'xong';

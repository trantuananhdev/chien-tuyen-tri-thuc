// Soi Trùm: #w=&h= ; cột = thế 1,2,3 ; hàng = góc nhìn, rồi các động tác
import { THREE, V, may, canh, quay, hau, co, denTheo, taiModel, Khung } from './san-khau.js';
import { DAI, ap } from './dong-tac.js'; import TRUM from '../model/trum_binh_ap.glb';
const Q = new URLSearchParams(location.hash.slice(1)), w = +Q.get('w') || 520, h = +Q.get('h') || 560;
canh.background = new THREE.Color('#3b3566'); canh.fog = null;
const dat = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#5a5390' })); dat.receiveShadow = true; canh.add(dat);
co(w, h); quay.fov = 26; quay.updateProjectionMatrix();
const m = await taiModel(TRUM, { vien: .012, sangDo: () => 1.7 }), p = new THREE.Group(); p.add(m.g); canh.add(p); const k = new Khung(m.g);
const HANG = [['nghi', 0, 15, 17], ['nghi', 0, 160, 17], ['danh', .45, 50, 17], ['phep', .6, 15, 17], ['chet', .8, 40, 17]];
const a = document.createElement('canvas'); a.width = w * 3; a.height = h * HANG.length; const g = a.getContext('2d');
HANG.forEach(([c, u, goc, d], i) => { for (let s = 0; s < 3; s++) {
  m.hien('nut2', s >= 1); m.hien('cuong', s >= 2); ap(k, p, c, u * DAI[c]); const r = goc * Math.PI / 180;
  quay.position.set(Math.sin(r) * d, 2.1 + d * .07, Math.cos(r) * d); quay.lookAt(V(0, 2.0, 0)); denTheo(V()); hau.render(); g.drawImage(may.domElement, s * w, i * h);
} });
document.body.replaceChildren(a); document.body.style.margin = 0; document.title = 'xong';

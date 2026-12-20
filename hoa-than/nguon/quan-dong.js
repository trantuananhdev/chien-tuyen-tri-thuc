// Trang soi động tác: #toc=nen&loai=tan&w=330&h=360  -> hàng = clip, cột = các mốc thời gian
import { THREE, V, may, canh, quay, hau, co, denTheo, taiModel, Khung } from './san-khau.js';
import { CLIP, DAI, ap } from './dong-tac.js';
import nen_do from '../model/nen_do.glb'; import nen_tan from '../model/nen_tan.glb'; import nen_ho from '../model/nen_ho.glb'; import nen_binh from '../model/nen_binh.glb';
const B = { do: nen_do, tan: nen_tan, ho: nen_ho, binh: nen_binh };
const Q = new URLSearchParams(location.hash.slice(1)), w = +Q.get('w') || 330, h = +Q.get('h') || 360, loai = Q.get('loai') || 'tan', goc = +(Q.get('goc') ?? 50), d = +(Q.get('d') || 4.6), N = +Q.get('n') || 6, cl = (Q.get('clip') || 'nghi,chay,danh,phep,trung,chet').split(',');
canh.background = new THREE.Color('#3b3566'); canh.fog = null;
const dat = new THREE.Mesh(new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#5a5390' })); dat.receiveShadow = true; canh.add(dat);
co(w, h); quay.fov = 26; quay.updateProjectionMatrix();
const m = await taiModel(B[loai], { vien: .006 }); m.hien('sao2', false); m.hien('sao3', false); const p = new THREE.Group(); p.add(m.g); canh.add(p); const k = new Khung(m.g);
const a = document.createElement('canvas'); a.width = w * N; a.height = h * cl.length; const g = a.getContext('2d'), r = goc * Math.PI / 180;
cl.forEach((c, i) => { for (let j = 0; j < N; j++) {
  const t = c === 'nghi' || c === 'chay' ? DAI[c] * j / N : DAI[c] * j / (N - 1) * .999; ap(k, p, c, t);
  quay.position.set(Math.sin(r) * d, .6 + d * .07, Math.cos(r) * d); quay.lookAt(V(0, .52, 0)); denTheo(V()); hau.render(); g.drawImage(may.domElement, j * w, i * h);
} });
document.body.replaceChildren(a); document.body.style.margin = 0; document.title = 'xong';

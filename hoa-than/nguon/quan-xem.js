// Trang soi quân: #toc=hat,nhiet&goc=15&d=4.6&sao=1&w=1500&h=420 (mỗi Tộc một hàng, 4 quân)
import { THREE, V, may, canh, quay, hau, co, denTheo, taiModel } from './san-khau.js';
import nen_do from '../model/nen_do.glb';
import nen_tan from '../model/nen_tan.glb';
import nen_ho from '../model/nen_ho.glb';
import nen_binh from '../model/nen_binh.glb';
import hat_do from '../model/hat_do.glb';
import hat_tan from '../model/hat_tan.glb';
import hat_ho from '../model/hat_ho.glb';
import hat_binh from '../model/hat_binh.glb';
import nhiet_do from '../model/nhiet_do.glb';
import nhiet_tan from '../model/nhiet_tan.glb';
import nhiet_ho from '../model/nhiet_ho.glb';
import nhiet_binh from '../model/nhiet_binh.glb';
import trangthai_do from '../model/trangthai_do.glb';
import trangthai_tan from '../model/trangthai_tan.glb';
import trangthai_ho from '../model/trangthai_ho.glb';
import trangthai_binh from '../model/trangthai_binh.glb';
import mol_do from '../model/mol_do.glb';
import mol_tan from '../model/mol_tan.glb';
import mol_ho from '../model/mol_ho.glb';
import mol_binh from '../model/mol_binh.glb';
import tocdo_do from '../model/tocdo_do.glb';
import tocdo_tan from '../model/tocdo_tan.glb';
import tocdo_ho from '../model/tocdo_ho.glb';
import tocdo_binh from '../model/tocdo_binh.glb';
import cotap_do from '../model/cotap_do.glb';
import cotap_tan from '../model/cotap_tan.glb';
import cotap_ho from '../model/cotap_ho.glb';
import cotap_binh from '../model/cotap_binh.glb';
import noinang_do from '../model/noinang_do.glb';
import noinang_tan from '../model/noinang_tan.glb';
import noinang_ho from '../model/noinang_ho.glb';
import noinang_binh from '../model/noinang_binh.glb';
const B = { nen_do, nen_tan, nen_ho, nen_binh, hat_do, hat_tan, hat_ho, hat_binh, nhiet_do, nhiet_tan, nhiet_ho, nhiet_binh, trangthai_do, trangthai_tan, trangthai_ho, trangthai_binh, mol_do, mol_tan, mol_ho, mol_binh, tocdo_do, tocdo_tan, tocdo_ho, tocdo_binh, cotap_do, cotap_tan, cotap_ho, cotap_binh, noinang_do, noinang_tan, noinang_ho, noinang_binh };
const Q = new URLSearchParams(location.hash.slice(1)), w = +Q.get('w') || 1500, h = +Q.get('h') || 420, ds = (Q.get('toc') || 'nen').split(','), goc = +(Q.get('goc') ?? 15), d = +(Q.get('d') || 4.6), sao = +(Q.get('sao') || 1);
canh.background = new THREE.Color('#3b3566'); canh.fog = null;
const dat = new THREE.Mesh(new THREE.CircleGeometry(5, 64).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#5a5390' })); dat.receiveShadow = true; canh.add(dat);
co(w, h); quay.fov = 26; quay.updateProjectionMatrix();
const a = document.createElement('canvas'); a.width = w; a.height = h * ds.length; const g = a.getContext('2d');
for (const [n, t] of ds.entries()) {
  const U = []; for (const [i, l] of ['do', 'tan', 'ho', 'binh'].entries()) { const m = await taiModel(B[t + '_' + l], { vien: .006 }), p = new THREE.Group(); p.add(m.g); p.position.set((i - 1.5) * 1.4, 0, 0); canh.add(p); m.hien('sao2', sao >= 2); m.hien('sao3', sao >= 3); U.push(p); }
  const r = goc * Math.PI / 180, tg = V(0, .6, 0); quay.position.set(Math.sin(r) * d, .6 + d * .07, Math.cos(r) * d); quay.lookAt(tg); denTheo(V()); hau.render(); g.drawImage(may.domElement, 0, n * h); U.forEach(p => canh.remove(p));
}
document.body.replaceChildren(a); document.body.style.margin = 0; document.title = 'xong';

// Dựng bảng ảnh chân dung cho thẻ tướng: 8 Tộc (hàng) x 4 vai (cột: đỡ đòn, tấn công, hỗ trợ, lính thường).
// Mỗi ô có nền gradient theo màu Tộc. Chạy qua ra.mjs, không dùng trong game.
import { THREE, V, may, canh, quay, hau, co, denTheo, taiModel, Khung, bauTroi, nang } from '../../hoa-than/nguon/san-khau.js';
import { ap } from '../../hoa-than/nguon/dong-tac.js';
import { TOC } from '../src/luat.js';
const S = +new URLSearchParams(location.hash.slice(1)).get('s') || 256, VAI = ['do', 'tan', 'ho', 'binh'];
co(S, S); quay.fov = 22; quay.updateProjectionMatrix(); canh.fog = null;
const nen = mau => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), k = g.createRadialGradient(128, 118, 8, 128, 128, 190), m = new THREE.Color(mau);
  const sang = m.clone().lerp(new THREE.Color('#ffffff'), .25).getStyle(), toi = m.clone().multiplyScalar(.22).getStyle(); k.addColorStop(0, sang); k.addColorStop(.45, m.clone().multiplyScalar(.55).getStyle()); k.addColorStop(1, toi); g.fillStyle = k; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 120, 256); g.stroke(); } return new THREE.CanvasTexture(c); };
const a = document.createElement('canvas'); a.width = S * 4; a.height = S * 8; const g = a.getContext('2d');
const dat = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#2a2550' })); dat.receiveShadow = true; canh.add(dat);
for (const [i, t] of TOC.entries()) {
  canh.background = nen(t.mau); dat.material.color.set(t.mau).multiplyScalar(.28);
  for (const [j, l] of VAI.entries()) {
    const m = await taiModel(window.__B[t.id + '_' + l], { vien: .006 }); m.hien('sao2', false); m.hien('sao3', false); const p = new THREE.Group(); p.add(m.g); canh.add(p); ap(new Khung(m.g), p, 'nghi', .3);
    const r = 24 * Math.PI / 180, d = 3.7; quay.position.set(Math.sin(r) * d, .98, Math.cos(r) * d); quay.lookAt(V(.05, .8, 0)); denTheo(V()); hau.render(); g.drawImage(may.domElement, j * S, i * S); canh.remove(p);
  }
}
document.body.textContent = a.toDataURL('image/webp', .9); document.title = 'xong';

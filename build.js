// Dựng khối cho từng món đồ. Gốc = tâm chân đế, mặt trước hướng +z. Kích thước vào là mm, cảnh dùng mét.
import * as THREE from 'three';
import { PAL } from './palettes.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const cache = {};
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o);
  return cache[k] ??= new THREE.MeshStandardMaterial({ color: c, roughness: .75, metalness: 0, ...o });
}
const glass = () => mat('#bfe3e6', { transparent: true, opacity: .35, roughness: .1, depthWrite: false });
const steel = () => mat('#aab0b8', { roughness: .35, metalness: .4 });
const dark = '#2b2838', wood = '#a97c50', white = '#ffffff';
const shade = (c, k) => '#' + new THREE.Color(c).lerp(new THREE.Color(k < 0 ? '#000' : '#fff'), Math.abs(k)).getHexString();

// Vách chạm thủng: nền hoa chanh, hoa sen, giữa là bánh xe pháp. W, H tính bằng mm.
function carved(W, H) {
  const sh = new THREE.Shape([[0, 0], [W, 0], [W, H], [0, H]].map(p => new THREE.Vector2(p[0] / 1e3, p[1] / 1e3)));
  const leaf = (x, y, a, r0, r1, hw) => { const c = Math.cos(a), s = Math.sin(a), P = (r, t) => [(x + r * c - t * s) / 1e3, (y + r * s + t * c) / 1e3], m = (r0 + r1) / 2, h = new THREE.Path(); h.moveTo(...P(r0, 0)); h.quadraticCurveTo(...P(m, hw * 2), ...P(r1, 0)); h.quadraticCurveTo(...P(m, -hw * 2), ...P(r0, 0)); sh.holes.push(h); };
  const arc = (x, y, r0, r1, a0, a1) => { const h = new THREE.Path(), n = 5, q = []; for (let i = 0; i <= n; i++) q.push([r1, a0 + (a1 - a0) * i / n]); for (let i = n; i >= 0; i--) q.push([r0, a0 + (a1 - a0) * i / n]); h.setFromPoints(q.map(([r, a]) => new THREE.Vector2((x + r * Math.cos(a)) / 1e3, (y + r * Math.sin(a)) / 1e3))); h.closePath(); sh.holes.push(h); };
  const cx = W / 2, cols = Math.max(2, Math.floor((W - 44) / 56)), k = (W - 44) / cols, PI = Math.PI;
  const chanh = (y, rows) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) for (let i = 0; i < 4; i++) leaf(22 + k * (c + .5), y + k * (r + .5), PI / 4 + i * PI / 2, k * .1, k * .63, k * .14); };
  const sen = y => { for (const [a, r0, r1, w] of [[90, 26, 112, 14], [60, 26, 104, 13], [120, 26, 104, 13], [31, 28, 104, 12], [149, 28, 104, 12], [4, 34, 100, 9], [176, 34, 100, 9]]) leaf(cx, y, a * PI / 180, r0, r1, w); for (const e of [-1, 1]) { leaf(cx + e * 8, y - 20, e > 0 ? -.12 : PI + .12, 6, 98, 8); leaf(cx + e * 70, y + 100, e > 0 ? .5 : PI - .5, 4, 56, 9); } };
  const banhxe = y => { for (let i = 0; i < 8; i++) { leaf(cx, y, i * PI / 4, 18, 80, 13); arc(cx, y, 92, 108, i * PI / 4 + .07, (i + 1) * PI / 4 - .07); } for (const e of [-1, 1]) for (const f of [-1, 1]) leaf(cx + e * 92, y + f * 92, Math.atan2(f, e), 0, 52, 10); };
  const mid = H / 2, rows = Math.max(1, Math.floor((mid - 130 - 160 - 40) / k)), r1 = Math.ceil(rows / 2), r2 = rows - r1;
  banhxe(mid); chanh(22, r1); chanh(H - 22 - r1 * k, r1);
  const lo = 22 + r1 * k, hi = mid - 132, gap = (hi - lo - r2 * k - 150) / 2; sen(lo + gap + 38); sen(H - lo - gap - 112); if (r2) { chanh(hi - r2 * k, r2); chanh(H - hi, r2); }
  return new THREE.ExtrudeGeometry(sh, { depth: .018, bevelEnabled: false, curveSegments: 5 });
}

export function buildItem(it, cut) {
  const g = new THREE.Group(), { w, d, h, c, t } = it;
  const fc = PAL.door || c; // màu cánh tủ
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x / 1e3, y / 1e3, z / 1e3); o.castShadow = !o.material.transparent; o.receiveShadow = true; g.add(o); return o; };
  // hộp: rộng, cao, sâu, tâm x, đáy y, tâm z
  const b = (W, H, D, x, y, z, m, r = 0) => add(r ? new RoundedBoxGeometry(W / 1e3, H / 1e3, D / 1e3, 3, Math.min(r, W / 2.01, H / 2.01, D / 2.01) / 1e3) : new THREE.BoxGeometry(W / 1e3, H / 1e3, D / 1e3), m, x, y + H / 2, z);
  const cyl = (r, r2, H, x, y, z, m, s = 20) => add(new THREE.CylinderGeometry(r2 / 1e3, r / 1e3, H / 1e3, s), m, x, y + H / 2, z);
  const ball = (r, x, y, z, m) => add(new THREE.IcosahedronGeometry(r / 1e3, 1), m, x, y, z);
  // khối góc bo tròn 1/4: tâm ở góc sau (x, z), bán kính r, sx = hướng bo theo x
  const quad = (r, H, x, y, z, sx, m) => { const S = new THREE.Shape(), n = 14; S.moveTo(0, 0); for (let i = 0; i <= n; i++) S.lineTo(sx * r * Math.cos(i / n * Math.PI / 2) / 1e3, r * Math.sin(i / n * Math.PI / 2) / 1e3); S.closePath(); const G = new THREE.ExtrudeGeometry(S, { depth: H / 1e3, bevelEnabled: false }); G.rotateX(Math.PI / 2); return add(G, m, x, y + H, z); };
  const legs = (H, s, m) => { for (const i of [-1, 1]) for (const j of [-1, 1]) b(s, H, s, i * (w / 2 - s), 0, j * (d / 2 - s), m); };
  const doors = (n, y, H, z, col) => { const q = w / n; for (let i = 0; i < n; i++) { b(q - 8, H, 18, -w / 2 + q * (i + .5), y, z, col); b(12, Math.min(160, H * .4), 14, -w / 2 + q * (i + (i % 2 ? .1 : .9)), y + H * .45, z + 16, steel()); } };

  if (t === 'bed' || t === 'bed1') {
    b(w, 260, d - 60, 0, 40, 30, wood); b(w, h, 60, 0, 0, -d / 2 + 30, shade(wood, -.15), 20);
    b(w - 40, 210, d - 100, 0, 300, 30, '#f7f5f0', 60);
    b(w - 10, 225, d * .62, 0, 300, d * .19 - 15, c, 60); b(w - 10, 235, 200, 0, 300, -d * .14, shade(c, .55), 50);
    const n = w > 1300 ? 2 : 1, q = (w - 120) / n; for (let i = 0; i < n; i++) b(q - 60, 130, 400, (i - (n - 1) / 2) * q, 490, -d / 2 + 330, white, 60);
  } else if (t === 'ward') { b(w, h, d - 20, 0, 0, -10, shade(c, -.2)); doors(Math.max(1, Math.round(w / 450)), 60, h - 80, d / 2 - 10, fc); }
  else if (t === 'tab') { b(w, h, d - 16, 0, 0, -8, shade(c, -.15)); b(w - 16, h / 2 - 30, 16, 0, 20, d / 2 - 8, c); b(w - 16, h / 2 - 12, 16, 0, h / 2, d / 2 - 8, c); cyl(60, 40, 30, 0, h, 0, steel()); cyl(20, 20, 180, 0, h + 20, 0, steel()); cyl(120, 80, 150, 0, h + 190, 0, mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .5 })); }
  else if (t === 'desk' || t === 'vanity') {
    b(w, 30, d, 0, h - 30, 0, c); b(30, h - 30, d - 30, -w / 2 + 25, 0, 0, white); b(Math.min(400, w * .35), h - 30, d - 30, w / 2 - Math.min(200, w * .175), 0, 0, white);
    if (t === 'desk') { b(Math.min(560, w * .5), 330, 20, -w * .1, h + 90, -d / 2 + 140, dark); b(60, 90, 60, -w * .1, h, -d / 2 + 130, dark); b(380, 15, 130, -w * .1, h, d * .12, '#d8d9e0'); }
    else { const m = cyl(260, 260, 18, 0, 0, 0, mat('#dcebf0', { roughness: .08, metalness: .3 }), 40); m.rotation.x = Math.PI / 2; m.position.set(0, (h + 330) / 1e3, (-d / 2 + 14) / 1e3); }
  } else if (t === 'chair') { b(w, 70, d - 40, 0, 400, 20, c, 30); b(w - 30, h - 440, 50, 0, 440, -d / 2 + 30, c, 24); for (const i of [-1, 1]) for (const j of [-1, 1]) cyl(12, 16, 400, i * (w / 2 - 40), 0, j * (d / 2 - 50), wood, 8); }
  else if (t === 'sofa' || t === 'arm') {
    const a = Math.min(130, w * .16), n = t === 'arm' ? 1 : Math.max(2, Math.round((w - 2 * a) / 560)), q = (w - 2 * a) / n;
    b(w, 240, d, 0, 80, 0, shade(c, -.15), 50); b(w, h - 80, 170, 0, 80, -d / 2 + 85, c, 60);
    for (const s of [-1, 1]) b(a, 500, d, s * (w / 2 - a / 2), 80, 0, c, 50);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * q; b(q - 10, 150, d - 160, x, 310, 75, shade(c, .15), 50); b(q - 30, 300, 120, x, 450, -d / 2 + 215, shade(c, .22), 50); }
  } else if (t === 'coffee') { b(w, 30, d, 0, h - 30, 0, c, 10); b(w - 80, 20, d - 80, 0, 120, 0, shade(c, .2)); legs(h - 30, 40, dark); cyl(45, 60, 90, w * .2, h, 0, white); ball(75, w * .2, h + 140, 0, '#5d9b50'); }
  else if (t === 'dining') {
    const dd = d - 640; b(w, 35, dd, 0, h - 35, 0, c, 10); for (const i of [-1, 1]) for (const j of [-1, 1]) b(50, h - 35, 50, i * (w / 2 - 60), 0, j * (dd / 2 - 60), shade(c, -.25));
    const n = Math.max(1, Math.floor(w / 560)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = (i - (n - 1) / 2) * (w / n), z = s * (d / 2 - 215); b(420, 50, 400, x, 420, z, '#4d5375', 20); b(400, 360, 40, x, 470, s * (d / 2 - 22), '#4d5375', 18); for (const p of [-1, 1]) for (const r of [-1, 1]) cyl(12, 14, 420, x + p * 170, 0, z + r * 160, wood, 8); }
    cyl(90, 130, 60, 0, h, 0, white); ball(50, -20, h + 70, 10, '#e0a83c'); ball(48, 40, h + 72, -10, '#d9643c');
  } else if (t === 'tv' || t === 'low') { b(w, h - 80, d - 16, 0, 80, -8, shade(c, -.1)); const n = Math.max(2, Math.round(w / 560)), q = w / n; for (let i = 0; i < n; i++) b(q - 8, h - 100, 16, -w / 2 + q * (i + .5), 90, d / 2 - 8, fc); b(w - 60, 80, d - 60, 0, 0, -20, dark); if (t === 'tv') b(w * .74, w * .42, 40, 0, h + 180, -d / 2 + 40, mat('#15131f', { roughness: .2 })); }
  else if (t === 'tele') b(w, h, d, 0, 0, 0, mat(c, { roughness: .2 }), 8);
  else if (t === 'tvtho') { // bàn thờ ở đầu +x, TV ở phần còn lại, chung lưng ốp và chân kệ
    const A = Math.min(810, w * .4), T = w - A, H = Math.min(h, cut), xt = -w / 2 + T / 2, xa = w / 2 - A / 2, zb = -d / 2, lam = shade(c, -.18);
    b(w, H, 20, 0, 0, zb + 10, c); for (let x = -w / 2 + 40; x < -w / 2 + T - 20; x += 90) b(22, H, 16, x, 0, zb + 26, lam);
    const R = 300, T2 = T - R, x2 = -w / 2 + R; b(w - R, 70, 260, R / 2, 0, zb + 130, dark); quad(260, 70, x2, 0, zb, -1, dark); b(T2, 330, 300, x2 + T2 / 2, 70, zb + 150, shade(c, -.1)); quad(R + 14, 308, x2, 80, zb, -1, fc); quad(R + 18, 14, x2, 388, zb, -1, c); b(T2, 14, 318, x2 + T2 / 2, 388, zb + 159, c); const n = Math.max(2, Math.round(T2 / 520)); for (let i = 0; i < n; i++) b(T2 / n - 8, 306, 16, x2 + T2 / n * (i + .5), 80, zb + 306, fc);
    const tw = Math.min(1230, T - 200); b(tw, tw * .575, 40, xt, 800, zb + 60, mat('#15131f', { roughness: .2 }));
    const S = d * .7, zs = -d / 2 + S / 2, f = d / 2 - 9, ex = it.o ? d - 90 : 0, zt = -5 + ex; // S: bề sâu hai vách hông, bằng nhau
    b(A, 940, d - 16, xa, 70, -8, shade(c, -.1)); for (const e of [-1, 1]) b(24, 60, d - 10, xa + e * (A / 2 - 12), 1010, -5, c); b(A, 60, 14, xa, 1010, zb + 8, shade(c, -.2)); b(A, 30, d, xa, 1070, 0, shade(c, -.4));
    for (const e of [-1, 1]) { b(A / 2 - 8, 696, 16, xa + e * A / 4, 78, f, fc); b(12, 150, 14, xa + e * 30, 560, f + 14, steel()); b(A / 2 - 8, 218, 16, xa + e * A / 4, 782, f, fc); b(150, 12, 14, xa + e * A / 4, 890, f + 14, steel()); }
    b(A - 54, 40, d - 30, xa, 1018, ex - 4, c, 4); // mặt kéo mỏng 4 cm, hai chữ Thọ tròn ở cạnh trước
    for (const e of [-1, 1]) { const X = xa + e * A * .24, Z = d / 2 - 19 + ex, dk = shade(c, -.45); const o = add(new THREE.TorusGeometry(.0165, .0018, 8, 28), dk, X, 1038, Z + 1); for (const [W2, H2, y] of [[2.6, 25, 1025.5], [17, 2.4, 1037], [12, 2.4, 1043], [12, 2.4, 1031]]) b(W2, H2, 3, X, y, Z, dk); }
    if (it.o) { cyl(205, 215, 14, xa, 1058, zt + 5, '#c9973a', 40); for (const [x, z, r, H2, m] of [[0, 0, 62, 34, '#d9643c'], [-105, -70, 55, 26, '#6f9a5b'], [105, -70, 55, 26, '#e0c070'], [-105, 75, 48, 40, '#ffffff'], [105, 75, 48, 40, '#ffffff'], [0, 130, 40, 22, '#b98d63']]) { cyl(r * .7, r, H2, xa + x, 1072, zt + z, '#fbfaf6', 24); cyl(r * .8, r * .8, 5, xa + x, 1072 + H2 - 3, zt + z, m, 24); } }
    for (const e of [-1, 1]) { const x = xa + e * (A / 2 - 9); b(18, Math.min(1100, H), S, x, 0, zs, c); if (H >= 2250) { const o = add(carved(S, 1150), mat(c, { side: THREE.DoubleSide }), 0, 0, 0); o.rotation.y = -Math.PI / 2; o.position.set((x + 9) / 1e3, 1.1, zb / 1e3); } }
    if (H > 2250) b(A, H - 2250, S, xa, 2250, zs, c);
    const y = 1100; cyl(50, 65, 95, xa, y, 20, '#e8e3d6'); for (const i of [-18, 0, 18]) cyl(3, 3, 150, xa + i, y + 85, 20, '#b3261e', 6); for (const s of [-1, 1]) { cyl(35, 48, 150, xa + s * A * .32, y, -50, '#e8e3d6'); ball(62, xa + s * A * .32, y + 200, -50, s < 0 ? '#e9b93c' : '#d9643c'); } b(A * .42, 260, 20, xa, y, zb + 60, '#c9973a');
  }
  else if (t === 'hocac') { // hốc gỗ hở mặt trước ôm dàn lạnh; rộng trên 1,5 m thì có nan hai bên và đầu +x bo tròn như tủ rượu bên dưới
    const long = w > 1500, R = long ? d : 0, L = w - R, x0 = -w / 2, xq = w / 2 - R, zb = -d / 2, dk = shade(c, -.14), op = Math.min(1120, w - 40);
    b(w - (long ? 6 : 0), h, 12, 0, 0, zb + 6, dk); b(L, 26, d, x0 + L / 2, h - 26, 0, c); b(L, 18, d, x0 + L / 2, 0, 0, c); b(20, h, d, x0 + 10, 0, 0, c); if (!long) b(20, h, d, w / 2 - 10, 0, 0, c);
    if (long) { quad(R, 26, xq, h - 26, zb, 1, c); quad(R, 18, xq, 0, zb, 1, c); for (let x = x0 + 40; x < xq; x += 46) if (Math.abs(x) > op / 2) b(20, h - 44, 24, x, 18, d / 2 - 14, c); for (let i = 1; i < 9; i++) { const g2 = i / 9 * Math.PI / 2; const o = b(20, h - 44, 24, xq + (R - 14) * Math.sin(g2), 18, zb + (R - 14) * Math.cos(g2), c); o.rotation.y = g2; } for (const e of [-1, 1]) b(20, h - 44, d - 20, e * op / 2, 18, -4, c); }
  }
  else if (t === 'phanb') { // giường phản không tủ, tấm tựa đầu mỏng ở -z
    const hb = 60, L = d - hb, zf = -d / 2 + hb, zl = zf + L / 2, mw = w - 80;
    b(w, h, hb - 25, 0, 0, -d / 2 + (hb - 25) / 2, c); for (let i = 0; i < 3; i++) b(w / 3 - 10, h - 480, 40, (i - 1) * w / 3, 470, zf - 8, PAL.pad, 18);
    b(w - 60, 80, L - 60, 0, 0, zl - 30, dark); b(w, 230, L, 0, 80, zl, c, 6); for (let i = 0; i < 3; i++) { const q = (L - 60) / 3; b(8, 190, q - 10, -w / 2 - 3, 100, zf + 30 + q * (i + .5), PAL.door || shade(c, .15)); b(10, 14, 160, -w / 2 - 10, 240, zf + 30 + q * (i + .5), steel()); }
    b(mw, 150, L - 40, 0, 310, zl, '#f7f5f0', 45); b(mw + 10, 162, L * .6, 0, 310, zf + L * .7 - 10, PAL.bed, 45); b(mw + 10, 170, 180, 0, 310, zf + L * .37, PAL.throw, 45); for (const s of [-1, 1]) b(mw * .405, 120, 400, s * mw * .242, 455, zf + 250, white, 55);
  }
  else if (t === 'tuao') { // tủ áo hai tầng, cánh kín tới trần
    const n = Math.max(2, Math.round((w - 40) / 460)), q = (w - 40) / n, sp = Math.min(2150, h - 300), f = d / 2; b(w, h, d - 18, 0, 0, -9, shade(c, -.15)); for (const e of [-1, 1]) b(20, h, d, e * (w / 2 - 10), 0, 0, c); b(w - 40, 70, 10, 0, 0, f - 14, dark);
    for (let i = 0; i < n; i++) for (const [y0, y1] of [[74, sp], [sp, h]]) { b(q - 6, y1 - y0 - 8, 18, -w / 2 + 20 + q * (i + .5), y0 + 4, f - 9, fc); b(12, 180, 12, -w / 2 + 20 + q * (i + .5) + (i % 2 ? -1 : 1) * (q / 2 - 36), y0 === sp ? y0 + 60 : 1000, f + 6, steel()); }
  }
  else if (t === 'tvtreo') { b(w, h, 20, 0, 0, -d / 2 + 10, shade(c, -.12)); for (const e of [-1, 1]) for (let i = 0; i < 5; i++) b(22, h, 22, e * (w / 2 - 12 - i * 40), 0, -d / 2 + 26, c); b(1115, 645, 40, 0, 930, d / 2 - 22, '#15151a'); b(1090, 620, 4, 0, 943, d / 2, '#22242c'); }
  else if (t === 'dlanh') { b(w, h - 60, d, 0, 60, 0, c, 30); b(w - 40, 70, d - 60, 0, 0, -20, shade(c, -.06), 16); b(w - 90, 12, 90, 0, 40, d / 2 - 50, '#c3c9ce'); b(w - 60, 26, 8, 0, 60, d / 2 - 2, shade(c, -.12)); b(46, 16, 4, w / 2 - 80, 150, d / 2 + 1, '#4fb0a5'); }
  else if (t === 'vachtv') { // vách phẳng tới trần, nan ở hai mép; kệ treo cách sàn 15 cm, đầu +x bo tròn
    const H = Math.min(h, cut), zb = -d / 2, R = d, L = w - R, x0 = -w / 2, xq = w / 2 - R, E = Math.min(330, w * .18), dk = shade(c, -.14);
    b(w, H, 20, 0, 0, zb + 10, c); for (const e of [-1, 1]) { b(8, H, 22, e * (w / 2 - E - 10), 0, zb + 11, dk); for (let i = 0; i < 6; i++) b(22, H, 14, e * (w / 2 - 25 - i * (E - 30) / 5), 0, zb + 27, dk); }
    const tw = Math.min(1230, w - 2 * E + 60); b(tw, tw * .577, 36, 0, 850, zb + 62, mat('#15131f', { roughness: .2 })); b(300, 180, 26, 0, 1100, zb + 32, dark);
    b(L, 286, d - 18, x0 + L / 2, 150, -9, dk); quad(R - 4, 286, xq, 150, zb, 1, fc); b(L, 14, d, x0 + L / 2, 436, 0, c); quad(R, 14, xq, 436, zb, 1, c); const n = 3; for (let i = 0; i < n; i++) b(L / n - 6, 280, 16, x0 + L / n * (i + .5), 153, d / 2 - 9, fc);
    b(w - R, 8, 14, x0 + L / 2, 142, d / 2 - 60, mat('#fff0cf', { emissive: '#ffd98a', emissiveIntensity: .05 }));
  }
  else if (t === 'bang' || t === 'luoiho' || t === 'trauba' || t === 'thaomoc') {
    const pot = t === 'thaomoc' ? '#c98b66' : t === 'bang' ? '#d9d2c4' : '#efe9dd', ph = t === 'bang' ? h * .2 : t === 'luoiho' ? h * .3 : h * .42, pr = w * (t === 'bang' ? .36 : .4); cyl(pr * .78, pr, ph, 0, 0, 0, pot, 28); cyl(pr * .9, pr * .9, 6, 0, ph - 8, 0, '#4a3428', 24);
    const rnd = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(11), leaf = (x, y, z, L, W2, yaw, pit, col) => { const o = add(new THREE.SphereGeometry(.5, 10, 6), col, x, y, z); o.scale.set(L / 1e3, L * .05 / 1e3, W2 / 1e3); o.rotation.set(0, -yaw, pit, 'YXZ'); return o; };
    if (t === 'luoiho') for (let i = 0; i < 13; i++) { const a = i * 2.4, r = pr * .62 * Math.sqrt(i / 13), l = (h - ph) * (1 - .45 * (i / 13)) * (.9 + rnd() * .1), o = add(new THREE.ConeGeometry(pr * .2 / 1e3, l / 1e3, 4), mat(shade(c, i % 3 ? -.05 : .22), { flatShading: true }), r * Math.cos(a) * 1.25, ph + l / 2 - 10, r * Math.sin(a) * 1.25); o.scale.z = .28; o.rotation.set(Math.sin(a) * .13, a, -Math.cos(a) * .13); }
    else if (t === 'bang') { cyl(13, 9, h * .72, 0, ph - 10, 0, '#7a5a3e', 8); for (let i = 0; i < 22; i++) { const a = i * 2.4, u = i / 21, y = ph + h * (.2 + .56 * u), R2 = w * (.3 - .1 * Math.abs(u - .4)); leaf(R2 * Math.cos(a), y, R2 * Math.sin(a), w * .42, w * .27, a, .35 + u * .5, shade(c, i % 3 * .1 - .08)); } }
    else if (t === 'trauba') for (let i = 0; i < 26; i++) { const a = i * 2.4, u = i / 25, r = pr * (.35 + .95 * u); leaf(r * Math.cos(a), ph + (h - ph) * (.85 - .85 * u * u) - 5, r * Math.sin(a), w * .3, w * .2, a, .5 - u * 1.2, shade(c, i % 4 * .1 - .1)); }
    else for (let i = 0; i < 18; i++) { const a = i * 2.4, r = pr * Math.sqrt(i / 18); ball(w * .11, r * Math.cos(a), ph + (h - ph) * (.75 - .4 * i / 18), r * Math.sin(a), mat(shade(c, i % 3 * .12 - .1), { flatShading: true })); }
  }
  else if (t === 'vitrine') { // đầu +x bo tròn làm kệ trưng bày hở; phần trong có cánh kính, dưới là tủ kín
    const H = Math.min(h, cut), full = H === h, R = d, W = w - R, x0 = -w / 2, xq = w / 2 - R, zb = -d / 2, bh = Math.min(800, h * .4), n = Math.max(2, Math.round(W / 330)), q = W / n, cs = ['#3f6b4a', '#7a2436', '#c9973a', '#4d5375', '#e9e4da'], f = d / 2, A = PAL.art;
    b(w - 6, H, 14, -3, 0, zb + 7, shade(c, -.12)); b(W, 60, d - 40, x0 + W / 2, 0, -20, dark); b(W, bh - 60, d - 18, x0 + W / 2, 60, -9, shade(c, -.1)); for (let i = 0; i < n; i++) { b(q - 6, bh - 70, 18, x0 + q * (i + .5), 65, f - 9, fc); b(12, 150, 14, x0 + q * (i + (i % 2 ? .12 : .88)), bh - 230, f + 6, steel()); }
    for (const x of [x0 + 10, xq - 10]) b(20, H, d, x, 0, 0, c); quad(R - 30, 60, xq, 0, zb, 1, dark); quad(R, bh - 60, xq, 60, zb, 1, fc);
    const m = Math.max(2, Math.round((h - bh) / 400)), sh = (h - bh) / m;
    for (let j = 0; j <= m; j++) { const y = j === m ? h - 20 : bh + j * sh; if (y + 20 > H) break; b(W, 20, d - 26, x0 + W / 2, y, -13, c); quad(R, 20, xq, y, zb, 1, c); if (j === m || y + sh > H + 1) continue;
      for (let i = 0; i < n; i++) for (let u = 0; u < 3; u++) { const x = x0 + q * i + q * (u + 1) / 4, z = (i * 3 + j * 5 + u) % 5; if ((i + j) % 3 === 2) { if (u % 2) { cyl(30, 38, 90, x, y + 70, -20, mat('#dcebf0', { transparent: true, opacity: .6, roughness: .1 }), 18); cyl(5, 5, 60, x, y + 20, -20, '#dcebf0', 8); cyl(30, 30, 5, x, y + 20, -20, '#dcebf0', 18); } } else { cyl(32, 32, 190, x, y + 20, -20, cs[z], 14); cyl(12, 11, 90, x, y + 205, -20, cs[z], 8); } }
      const X = xq + 95, Z = zb + 100, y1 = y + 20; // đồ trưng bày trên kệ bo tròn
      if (j % 4 === 0) { cyl(38, 62, 110, X, y1, Z, A[1], 28); cyl(62, 30, 80, X, y1 + 110, Z, A[1], 28); ball(26, X, y1 + 215, Z, A[0]); }
      else if (j % 4 === 1) { cyl(46, 58, 70, X, y1, Z, '#efe9dd', 24); ball(70, X, y1 + 125, Z, '#6f9a5b'); }
      else if (j % 4 === 2) { ball(52, X - 10, y1 + 52, Z, A[3]); ball(34, X + 45, y1 + 34, Z + 35, A[2]); }
      else { b(100, 26, 80, X, y1, Z, A[0]); b(90, 24, 74, X, y1 + 26, Z, A[4]); cyl(24, 36, 90, X, y1 + 50, Z, '#c9973a', 22); }
    }
    if (full) for (let i = 0; i < n; i++) { const X = x0 + q * (i + .5), y = bh + 22, G = h - bh - 44, e = i % 2 ? -1 : 1; b(q - 40, G - 36, 5, X, y + 18, f - 9, mat('#d5e6ea', { transparent: true, opacity: .2, roughness: .05, depthWrite: false })); for (const k of [-1, 1]) b(20, G, 18, X + k * (q / 2 - 13), y, f - 9, c); for (const Y of [y, y + G - 20]) b(q - 6, 20, 18, X, Y, f - 9, c); b(10, 160, 14, X + e * (q / 2 - 13), y + G * .3, f + 6, steel()); }
  }
  else if (t === 'phan') { // đầu giường ở -z; tủ kín hoàn toàn, mọi cánh mở ra phía trước (+z)
    const C = 700, zc = -d / 2 + C / 2, zf = -d / 2 + C, L = d - C, zl = zf + L / 2, mw = w - 80, N = 600, dk = shade(c, -.15);
    b(w, h, C - 18, 0, 0, zc - 9, dk); for (const e of [-1, 1]) b(20, h, C, e * (w / 2 - 10), 0, zc, c); b(w - 40, N - 4, 18, 0, 0, zf - 9, fc);
    const n = Math.max(2, Math.round((w - 40) / 460)), q = (w - 40) / n, two = h > 2400, sp = 2150;
    for (let i = 0; i < n; i++) for (const [y0, y1] of two ? [[N, sp], [sp, h]] : [[N, h]]) { const x = -w / 2 + 20 + q * (i + .5), hx = x + (i % 2 ? -1 : 1) * (q / 2 - 36); b(q - 6, y1 - y0 - 8, 18, x, y0 + 4, zf - 9, fc); b(12, 180, 12, hx, y0 === N ? 1050 : y0 + 60, zf + 6, steel()); }
    b(w - 60, 80, L - 60, 0, 0, zl - 30, dark); b(w, 230, L, 0, 80, zl, c, 6); for (let i = 0; i < 3; i++) { const q = (L - 60) / 3; b(8, 190, q - 10, -w / 2 - 3, 100, zf + 30 + q * (i + .5), PAL.door || shade(c, .15)); b(10, 14, 160, -w / 2 - 10, 240, zf + 30 + q * (i + .5), steel()); }
    b(mw, 150, L - 40, 0, 310, zl, '#f7f5f0', 45); b(mw + 10, 162, L * .6, 0, 310, zf + L * .7 - 10, PAL.bed, 45); b(mw + 10, 170, 180, 0, 310, zf + L * .37, PAL.throw, 45); for (const s of [-1, 1]) b(mw * .405, 120, 400, s * mw * .242, 455, zf + 290, white, 55);
  }
  else if (t === 'tien') { // dưới: để đồ và ngăn kéo mỹ phẩm; giữa: gương trang điểm; trên: tủ kín
    const dk = shade(c, -.15), q = w / 2, f = d / 2, T = 900, M = 1750; b(w, 60, d - 50, 0, 0, -25, dark); b(w, h, 16, 0, 0, -f + 8, dk); for (const x of [-w / 2 + 9, w / 2 - 9]) b(18, h, d - 18, x, 0, -9, c); b(18, T - 32, d - 18, 0, 0, -9, dk); b(w, 18, d - 18, 0, h - 18, -9, c);
    b(q - 8, 610, 18, -q / 2, 64, f - 9, fc); for (let i = 0; i < 6; i++) b(q - 110, 10, 6, -q / 2, 290 + i * 45, f + 2, shade(fc, -.15)); b(160, 14, 16, -q / 2, 610, f + 8, steel());
    b(q - 8, 610, 18, q / 2, 64, f - 9, fc); b(12, 150, 14, 34, 450, f + 6, steel());
    for (const e of [-1, 1]) { b(q - 8, 170, 18, e * q / 2, 684, f - 9, PAL.door || shade(c, .12)); b(140, 12, 16, e * q / 2, 765, f + 8, steel()); }
    b(w, 30, d, 0, T - 30, 0, '#f3f1ec'); b(w - 60, M - T - 40, 12, 0, T + 20, -f + 24, mat('#dcebf0', { roughness: .06, metalness: .35 })); for (const e of [-1, 1]) b(14, M - T - 60, 14, e * (w / 2 - 34), T + 30, -f + 36, mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .9 }));
    for (const [x, r, H, m] of [[-300, 22, 120, '#d9a3a0'], [-245, 16, 90, '#e9e4da'], [-200, 20, 60, '#c9973a'], [290, 24, 100, '#7c6fd0'], [240, 15, 70, '#d9643c']]) cyl(r, r, H, x, T, -90, m, 14);
    b(w, h - M, d - 18, 0, M, -9, dk); for (const e of [-1, 1]) { b(q - 6, h - M - 8, 18, e * q / 2, M + 4, f - 9, fc); b(12, 160, 14, e * 34, M + 60, f + 6, steel()); }
  }
  else if (t === 'upper2') { // hai tầng tới trần, máy hút mùi âm ở tầng dưới, thẳng bếp nấu
    const n = Math.max(1, Math.round(w / 430)), k = h / 2; b(w, h, d - 18, 0, 0, -9, shade(c, -.12)); doors(n, 6, k - 10, d / 2 - 9, c); doors(n, k + 4, k - 10, d / 2 - 9, c); b(700, 45, d + 12, w * .132, -2, 6, '#3a3550');
  }
  else if (t === 'hoclanh') { // hai vách hông tới trần, khe thoát nhiệt, tủ tầng hai bên trên
    const f = d / 2, y = 2100, in_ = w - 40, F = Math.min(910, in_ - 40), fd = d - 60; for (const e of [-1, 1]) b(20, h, d, e * (w / 2 - 10), 0, 0, c); b(in_, h, 12, 0, 0, -f + 6, shade(c, -.2));
    b(F, 1770, fd - 40, 0, 30, -10, '#8d949b'); for (const e of [-1, 1]) { b(F / 2 - 5, 1750, 46, e * F / 4, 40, f - 28, mat('#aeb4ba', { roughness: .35, metalness: .3 }), 10); b(18, 720, 24, e * 40, 630, f + 6, dark); }
    b(in_, h - y, d - 20, 0, y, -10, shade(c, -.12)); for (const e of [-1, 1]) { b(in_ / 2 - 5, h - y - 10, 18, e * in_ / 4, y + 5, f - 9, c); b(12, 160, 14, e * 30, y + 50, f + 6, steel()); }
  }
  else if (t === 'rack') { for (const s of [-1, 1]) { b(w, 20, 20, 0, h - 200, s * d * .4, c); for (const e of [-1, 1]) b(8, 200, 8, e * w * .42, h - 200, s * d * .4, c); } const cs = ['#e9e4da', '#7c86b8', '#e0a83c', '#5f8a86', '#d9643c', '#ffffff']; for (let i = 0; i < 6; i++) b(w * .11, 520 + i * 53 % 160, 14, (i - 2.5) * w * .15, h - 215 - 520 - i * 53 % 160, (i % 2 ? 1 : -1) * d * .4, cs[i]); }
  else if (t === 'ac') { b(w, h, d - 10, 0, 0, -5, c, 12); for (const [r, m] of [[h * .42, '#4b4a57'], [h * .1, '#c9ccd2']]) { const o = cyl(r, r, 10, 0, 0, 0, m, 32); o.rotation.x = Math.PI / 2; o.position.set(-w * .12 / 1e3, h * .5 / 1e3, (d / 2 - (r > 100 ? 6 : 2)) / 1e3); } }
  else if (t === 'louver') { const H = Math.min(h, cut); for (const e of [-1, 1]) b(40, H, d, e * (w / 2 - 20), 0, 0, c); for (let y = 120; y < H - 40; y += 110) { const o = b(w - 80, 12, d * 1.3, 0, y, 0, c); o.rotation.x = .6; } }
  else if (t === 'altar') { b(w, h * .4, d, 0, h * .6, 0, c, 8); b(w - 60, h * .6, d - 80, 0, 0, -40, shade(c, -.25)); const y = h; cyl(55, 70, 100, 0, y, 40, '#e8e3d6'); for (const i of [-20, 0, 20]) cyl(3, 3, 170, i, y + 90, 40, '#b3261e', 6); for (const s of [-1, 1]) { cyl(40, 55, 170, s * w * .34, y, -40, '#e8e3d6'); ball(70, s * w * .34, y + 230, -40, s < 0 ? '#e9b93c' : '#d9643c'); } b(w * .4, 260, 25, 0, y, -d / 2 + 60, '#c9973a'); }
  else if (t === 'shoe') { b(w, h - 60, d - 18, 0, 60, -9, shade(c, -.12)); b(w - 60, 60, d - 60, 0, 0, -20, dark); doors(2, 70, h - 90, d / 2 - 9, c); }
  else if (t === 'rug') { b(w, h, d, 0, 0, 0, c); b(w - 160, h + 2, d - 160, 0, 0, 0, shade(c, .35)); }
  else if (t === 'cauvong') { b(w, 70, 70, 0, h - 70, 0, c, 10); const sh = mat(c, { transparent: true, opacity: .45, depthWrite: false }), n = Math.max(2, Math.round((h - 100) / 75)), k = (h - 100) / n; for (let i = 0; i < n; i++) b(w - 30, k, 6, 0, 30 + i * k, 0, i % 2 ? sh : shade(c, -.12)); b(w - 20, 30, 24, 0, 0, 0, shade(c, -.2), 8); }
  else if (t === 'curtain1') { const H = Math.min(h, cut), n = Math.max(4, Math.round(w * .24 / 34)); for (let i = 0; i < n; i++) cyl(34, 34, H, w / 2 - 34 - i * 34, 0, i % 2 ? 24 : -24, i % 2 ? c : shade(c, -.05), 10); if (H === h) b(w, 40, 40, 0, h - 20, 0, wood); }
  else if (t === 'micro') { b(w, h - 10, d - 20, 0, 10, -10, c, 8); b(w * .7, h - 60, 14, -w * .12, 35, d / 2 - 16, mat('#23212e', { roughness: .15 })); b(14, h - 90, 20, w * .24, 50, d / 2 - 6, steel()); b(w * .16, 34, 8, w * .38, h - 80, d / 2 - 17, '#15131f'); cyl(16, 16, 8, w * .38, 0, 0, steel(), 18).rotation.x = Math.PI / 2; g.children.at(-1).position.set(w * .38 / 1e3, .09, (d / 2 - 14) / 1e3); }
  else if (t === 'tranh') { // nhiều khung nhỏ xếp cụm, tranh trừu tượng tự vẽ; ẩn khi tường bị cắt thấp hơn tranh
    if (cut >= it.z + h * .6) {
      const A = PAL.art, G = 50, r = w / h, P = r > 1.8 ? [[0, 0, .22, 1], [.22, 0, .3, .5], [.22, .5, .3, .5], [.52, 0, .26, 1], [.78, 0, .22, .5], [.78, .5, .22, .5]] : r > 1.2 ? [[0, 0, .42, 1], [.42, 0, .29, .5], [.71, 0, .29, .5], [.42, .5, .58, .5]] : [[0, .5, .5, .5], [.5, .5, .5, .5], [0, 0, 1, .5]];
      P.forEach(([px, py, pw, ph], k) => {
        const W = pw * w - G, H = ph * h - G, x = -w / 2 + (px + pw / 2) * w, y = py * h + G / 2, iw = W - 90, ih = H - 90, y0 = y + 45, z = d / 2 - 6, F = (e) => A[(k * 2 + e) % 5];
        b(W, H, d - 12, x, y, -6, c); b(W - 24, H - 24, 4, x, y + 12, z, '#fbfaf6'); b(iw, ih, 4, x, y0, z + 3, shade(F(2), .45));
        const disc = (R, X, Y, col) => { const o = cyl(R, R, 3, X, 0, 0, col, 36); o.rotation.x = Math.PI / 2; o.position.y = Y / 1e3; o.position.z = (z + 9) / 1e3; };
        if (k % 3 === 0) { b(iw, ih * .3, 3, x, y0, z + 5, F(0)); b(iw, ih * .16, 3, x, y0 + ih * .3, z + 5, F(1)); disc(Math.min(iw, ih) * .17, x + iw * .15, y0 + ih * .7, F(4)); }
        else if (k % 3 === 1) { disc(Math.min(iw, ih) * .34, x - iw * .1, y0 + ih * .5, F(0)); b(iw * .3, ih * .62, 3, x + iw * .2, y0 + ih * .1, z + 10, F(3)); }
        else { for (let i = 0; i < 3; i++) b(iw * (.8 - i * .2), ih * .13, 3, x, y0 + ih * (.14 + i * .24), z + 5, F(i)); }
      });
    }
  }
  else if (t === 'curtain') { const H = Math.min(h, cut), n = Math.max(3, Math.round(w * .3 / 70)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) cyl(38, 38, H, s * (w / 2 - 38 - i * w * .3 / n), 0, i % 2 ? 18 : -18, c, 10); if (H === h) b(w, 40, 40, 0, h - 20, 0, wood); }
  else if (t === 'shelf') { b(w, h, 15, 0, 0, -d / 2 + 8, shade(c, -.2)); for (const s of [-1, 1]) b(22, h, d, s * (w / 2 - 11), 0, 0, c); const n = Math.max(2, Math.round(h / 380)); const cs = [...PAL.art, '#e9e4da']; for (let i = 0; i <= n; i++) { const y = i * (h - 22) / n; b(w - 44, 22, d - 10, 0, y, 0, c); if (i < n && (i || it.z)) { let x = -w / 2 + 50, k = i; while (x < w / 2 - 80 - (i % 2) * w * .3) { const q = 28 + (k * 37 % 30); b(q, 190 + (k * 53 % 90), d * .6, x + q / 2, y + 22, -10, cs[k % 6]); x += q + 3; k++; } } } }
  else if (t === 'kit' || t === 'hob' || t === 'sink') {
    b(w, h - 130, d - 50, 0, 90, -25, shade(c, -.12)); b(w - 20, 90, d - 90, 0, 0, -45, dark); doors(Math.max(1, Math.round(w / 480)), 95, h - 145, d / 2 - 40, c); b(w, 40, d, 0, h - 40, 0, PAL.stone);
    if (t === 'hob') { const x = w >= 1700 ? 120 : w > 700 && w < 1000 ? -(w / 2 - 360) : 0; b(600, 8, 470, x, h, 0, mat('#121019', { roughness: .15 })); for (const [p, q, r] of [[-150, 60, 105], [150, 60, 105], [0, -140, 70]]) cyl(r, r, 3, x + p, h + 8, q, '#55526b', 28); }
    if (t === 'sink') { const x = w * .1; b(660, 6, 450, x, h, 0, steel()); b(600, 4, 390, x, h + 5, 10, '#6d747c'); cyl(14, 14, 280, x, h, -d / 2 + 60, steel()); b(24, 22, 200, x, h + 270, -d / 2 + 150, steel()); }
  } else if (t === 'upper') { b(w, h, d - 18, 0, 0, -9, shade(c, -.12)); doors(Math.max(1, Math.round(w / 450)), 6, h - 12, d / 2 - 9, c); }
  else if (t === 'fridge') { b(w, h - 30, d - 50, 0, 30, -25, shade(c, -.2)); for (const s of [-1, 1]) { b(w / 2 - 5, h - 50, 46, s * w / 4, 40, d / 2 - 25, mat(c, { roughness: .35, metalness: .3 }), 10); b(18, h * .4, 24, s * 40, h * .35, d / 2 + 10, dark); } }
  else if (t === 'washer') { b(w, h, d - 20, 0, 0, -10, c, 20); for (const [r, m, e] of [[w * .33, steel(), 14], [w * .26, mat('#3a4456', { roughness: .15 }), 24]]) { const o = cyl(r, r, e, 0, 0, 0, m, 32); o.rotation.x = Math.PI / 2; o.position.set(0, h * .44 / 1e3, (d / 2 - 20 + e / 2) / 1e3); } b(w - 60, 70, 8, 0, h - 105, d / 2 - 18, dark); }
  else if (t === 'wc') { b(w * .82, h - 380, 190, 0, 380, -d / 2 + 95, c, 30); b(w * .6, 380, d - 160, 0, 0, -40, c, 60); const o = cyl(w / 2 * .82, w / 2 * .82, 60, 0, 380, 0, c, 32); o.scale.z = 1.35; o.position.z = (d / 2 - w * .56) / 1e3; const p = cyl(w / 2 * .6, w / 2 * .6, 8, 0, 440, 0, '#dfe3ea', 32); p.scale.z = 1.35; p.position.z = o.position.z; }
  else if (t === 'lava') { b(w, h - 330, d - 30, 0, 250, -15, c); b(w, 40, d, 0, h - 80, 0, '#f3f1ec'); const o = cyl(170, 215, 120, 0, h - 40, 20, white, 32); o.scale.z = .8; const p = cyl(180, 180, 4, 0, h + 80, 20, '#c9dbe3', 32); p.scale.z = .8; cyl(12, 12, 250, 0, h - 40, -d / 2 + 50, steel()); b(20, 18, 120, 0, h + 200, -d / 2 + 100, steel()); b(w - 40, 700, 20, 0, h + 350, -d / 2 + 12, mat('#dcebf0', { roughness: .08, metalness: .3 })); }
  else if (t === 'shower') { cyl(11, 11, h - 700, 0, 700, -d / 2 + 40, steel(), 10); b(24, 20, 260, 0, h, 20, steel()); cyl(110, 110, 18, 0, h - 20, d / 2 + 30, steel(), 28); b(260, 50, 50, 0, 1000, -d / 2 + 30, steel(), 10); b(130, 6, 130, 0, 0, d / 2 + 200, steel()); }
  else if (t === 'glass' || t === 'gwall') { const H = Math.min(h, cut); b(w, H, Math.max(12, d * .3), 0, 0, 0, glass()); for (const y of [0, H - 30]) b(w, 30, d, 0, y, 0, dark); const n = Math.max(1, Math.round(w / 900)); for (let i = 0; i <= n; i++) b(26, H, d, -w / 2 + 13 + i * (w - 26) / n, 0, 0, dark); }
  else if (t === 'plant') { cyl(w * .2, w * .28, h * .32, 0, 0, 0, '#c7643f'); cyl(w * .25, w * .25, 6, 0, h * .31, 0, '#4a3428'); cyl(14, 10, h * .35, 0, h * .3, 0, '#6b4a32', 8); const r = w * .27; for (const [x, y, z, k] of [[0, .82, 0, 1], [.24, .62, .1, .8], [-.22, .66, .14, .8], [.04, .6, -.24, .85], [.1, .55, .24, .65]]) ball(r * k, x * w, Math.min(h * y, h - r * k), z * w, mat(shade(c, (y - .62) * .8), { flatShading: true })); }
  else if (t === 'lamp') { cyl(w * .35, w * .35, 25, 0, 0, 0, dark); cyl(12, 12, h - 250, 0, 25, 0, dark, 10); cyl(w * .5, w * .34, 270, 0, h - 270, 0, mat(c, { emissive: c, emissiveIntensity: .5 })); }
  else if (t === 'wall' || t === 'walld') {
    const H = Math.min(h, cut), m = [mat(c), mat(c), mat('#6a5fb0'), mat(c), mat(c), mat(c)], o = Math.min(860, w - 200);
    if (t === 'wall') b(w, H, d, 0, 0, 0, m);
    else { const s = w - o - 100; b(100, H, d, -w / 2 + 50, 0, 0, m); b(s, H, d, w / 2 - s / 2, 0, 0, m); if (H > 2200) b(o, H - 2200, d, -w / 2 + 100 + o / 2, 2200, 0, m); const q = Math.min(2160, H); b(40, q, o - 20, -w / 2 + 125, 0, d / 2 + o / 2, wood); }
  } else b(w, h, d, 0, 0, 0, c, 10);
  g.position.set(it.x / 1e3, it.z / 1e3, it.y / 1e3); g.rotation.y = -it.r * Math.PI / 180;
  g.traverse(o => { o.userData.item = it.id; });
  return g;
}

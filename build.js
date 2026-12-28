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

export function buildItem(it, cut) {
  const g = new THREE.Group(), { w, d, h, c, t } = it;
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m); o.position.set(x / 1e3, y / 1e3, z / 1e3); o.castShadow = !o.material.transparent; o.receiveShadow = true; g.add(o); return o; };
  // hộp: rộng, cao, sâu, tâm x, đáy y, tâm z
  const b = (W, H, D, x, y, z, m, r = 0) => add(r ? new RoundedBoxGeometry(W / 1e3, H / 1e3, D / 1e3, 3, Math.min(r, W / 2.01, H / 2.01, D / 2.01) / 1e3) : new THREE.BoxGeometry(W / 1e3, H / 1e3, D / 1e3), m, x, y + H / 2, z);
  const cyl = (r, r2, H, x, y, z, m, s = 20) => add(new THREE.CylinderGeometry(r2 / 1e3, r / 1e3, H / 1e3, s), m, x, y + H / 2, z);
  const ball = (r, x, y, z, m) => add(new THREE.IcosahedronGeometry(r / 1e3, 1), m, x, y, z);
  const legs = (H, s, m) => { for (const i of [-1, 1]) for (const j of [-1, 1]) b(s, H, s, i * (w / 2 - s), 0, j * (d / 2 - s), m); };
  const doors = (n, y, H, z, col) => { const q = w / n; for (let i = 0; i < n; i++) { b(q - 8, H, 18, -w / 2 + q * (i + .5), y, z, col); b(12, Math.min(160, H * .4), 14, -w / 2 + q * (i + (i % 2 ? .1 : .9)), y + H * .45, z + 16, steel()); } };

  if (t === 'bed' || t === 'bed1') {
    b(w, 260, d - 60, 0, 40, 30, wood); b(w, h, 60, 0, 0, -d / 2 + 30, shade(wood, -.15), 20);
    b(w - 40, 210, d - 100, 0, 300, 30, '#f7f5f0', 60);
    b(w - 10, 225, d * .62, 0, 300, d * .19 - 15, c, 60); b(w - 10, 235, 200, 0, 300, -d * .14, shade(c, .55), 50);
    const n = w > 1300 ? 2 : 1, q = (w - 120) / n; for (let i = 0; i < n; i++) b(q - 60, 130, 400, (i - (n - 1) / 2) * q, 490, -d / 2 + 330, white, 60);
  } else if (t === 'ward') { b(w, h, d - 20, 0, 0, -10, shade(c, -.2)); doors(Math.max(1, Math.round(w / 450)), 60, h - 80, d / 2 - 10, c); }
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
  } else if (t === 'tv' || t === 'low') { b(w, h - 80, d - 16, 0, 80, -8, shade(c, -.1)); const n = Math.max(2, Math.round(w / 560)), q = w / n; for (let i = 0; i < n; i++) b(q - 8, h - 100, 16, -w / 2 + q * (i + .5), 90, d / 2 - 8, c); b(w - 60, 80, d - 60, 0, 0, -20, dark); if (t === 'tv') b(w * .74, w * .42, 40, 0, h + 180, -d / 2 + 40, mat('#15131f', { roughness: .2 })); }
  else if (t === 'tele') b(w, h, d, 0, 0, 0, mat(c, { roughness: .2 }), 8);
  else if (t === 'tvtho') { // bàn thờ ở đầu +x, TV ở phần còn lại, chung lưng ốp và chân kệ
    const A = Math.min(810, w * .4), T = w - A, H = Math.min(h, cut), xt = -w / 2 + T / 2, xa = w / 2 - A / 2, zb = -d / 2, lam = shade(c, -.18);
    b(w, H, 20, 0, 0, zb + 10, c); for (let x = -w / 2 + 40; x < -w / 2 + T - 20; x += 90) b(22, H, 16, x, 0, zb + 26, lam);
    b(w, 70, 260, 0, 0, zb + 130, dark); b(T, 330, 300, xt, 70, zb + 150, shade(c, -.1)); const n = Math.max(2, Math.round(T / 600)); for (let i = 0; i < n; i++) b(T / n - 8, 310, 16, -w / 2 + T / n * (i + .5), 80, zb + 306, c);
    const tw = Math.min(1230, T - 200); b(tw, tw * .575, 40, xt, 800, zb + 60, mat('#15131f', { roughness: .2 }));
    b(A, 1000, d - 16, xa, 70, -8, shade(c, -.1)); for (const s of [-1, 1]) b(A / 2 - 8, 960, 16, xa + s * A / 4, 80, d / 2 - 8, c); b(A, 30, d, xa, 1070, 0, shade(c, -.4));
    for (const s of [-1, 1]) b(25, H, s < 0 ? d : d * .7, xa + s * (A / 2 - 12), 0, s < 0 ? 0 : -d * .15, c); if (H > 2250) b(A, H - 2250, d, xa, 2250, 0, c);
    const y = 1100; cyl(50, 65, 95, xa, y, 20, '#e8e3d6'); for (const i of [-18, 0, 18]) cyl(3, 3, 150, xa + i, y + 85, 20, '#b3261e', 6); for (const s of [-1, 1]) { cyl(35, 48, 150, xa + s * A * .32, y, -50, '#e8e3d6'); ball(62, xa + s * A * .32, y + 200, -50, s < 0 ? '#e9b93c' : '#d9643c'); } b(A * .42, 260, 20, xa, y, zb + 60, '#c9973a');
  }
  else if (t === 'vitrine') { const n = Math.max(2, Math.round(w / 460)), q = w / n, H = Math.min(h, cut), bh = Math.min(800, h * .4), cs = ['#3f6b4a', '#7a2436', '#c9973a', '#4d5375', '#e9e4da'];
    b(w, H, 14, 0, 0, -d / 2 + 7, shade(c, -.2)); b(w, bh, d - 16, 0, 0, -8, shade(c, -.1)); doors(n, 40, bh - 50, d / 2 - 8, c); for (let i = 0; i <= n; i++) b(20, H, d, -w / 2 + 10 + i * (w - 20) / n, 0, 0, c); if (H === h) b(w, 24, d, 0, h - 24, 0, c);
    const m = Math.max(2, Math.round((h - bh) / 400)), sh = (h - bh) / m; for (let j = 0; j < m; j++) { const y = bh + j * sh; if (y > H) break; b(w - 20, 18, d - 10, 0, y, 0, c); if (y + 320 > H) continue; for (let i = 0; i < n; i++) for (let u = 0; u < 4; u++) { const x = -w / 2 + q * i + q * (u + 1) / 5, z = (i * 3 + j * 5 + u) % 5; if ((i + j) % 3 === 2) { if (u % 2) cyl(38, 26, 150, x, y + 18, 0, cs[(z + 2) % 5], 14); } else { cyl(32, 32, 190, x, y + 18, 0, cs[z], 12); cyl(12, 11, 90, x, y + 205, 0, cs[z], 8); } } } }
  else if (t === 'phan') { // đầu giường ở -z; hốc đầu giường và mọi cánh tủ đều mở ra phía trước (+z)
    const C = 700, zc = -d / 2 + C / 2, zf = -d / 2 + C, L = d - C, zl = zf + L / 2, mw = w - 80, N = 1200, dk = shade(c, -.15);
    b(w, 560, C, 0, 0, zc, dk); b(w, N - 560, C - 280, 0, 560, zc - 140, shade(c, .22)); for (const e of [-1, 1]) b(20, h, C, e * (w / 2 - 10), 0, zc, c); b(w - 40, 24, 280, 0, 560, zf - 140, c); b(20, N - 584, 270, 0, 584, zf - 145, c);
    const n = Math.max(2, Math.round((w - 40) / 460)), q = (w - 40) / n, two = h > 2400, sp = two ? 2150 : h; b(w - 40, h - N, C - 18, 0, N, zc - 9, dk);
    for (let i = 0; i < n; i++) for (const [y0, y1] of two ? [[N, sp], [sp, h]] : [[N, h]]) { const x = -w / 2 + 20 + q * (i + .5), hx = x + (i % 2 ? -1 : 1) * (q / 2 - 36); b(q - 6, y1 - y0 - 8, 18, x, y0 + 4, zf - 9, c); b(12, 180, 12, hx, y0 + 60, zf + 6, steel()); }
    b(w - 80, 8, 14, 0, N - 10, zf - 40, mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .9 }));
    for (const e of [-1, 1]) { const x = e * (w / 2 - 150); cyl(45, 35, 25, x, 584, zf - 140, steel()); cyl(75, 50, 130, x, 640, zf - 140, mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .5 })); } for (let i = 0; i < 4; i++) b(28, 170 + i * 12, 130, 140 + i * 32, 584, zf - 170, PAL.art[i]);
    for (const e of [-1, 1]) b(mw / 2 - 10, 150, 45, e * mw / 4, 440, zf + 22, PAL.pad, 20);
    b(w - 60, 80, L - 60, 0, 0, zl - 30, dark); b(w, 230, L, 0, 80, zl, c, 6); for (let i = 0; i < 3; i++) { const q = (L - 60) / 3; b(8, 190, q - 10, -w / 2 - 3, 100, zf + 30 + q * (i + .5), shade(c, .15)); b(10, 14, 160, -w / 2 - 10, 240, zf + 30 + q * (i + .5), steel()); }
    b(mw, 150, L - 40, 0, 310, zl, '#f7f5f0', 45); b(mw + 10, 162, L * .6, 0, 310, zf + L * .7 - 10, PAL.bed, 45); b(mw + 10, 170, 180, 0, 310, zf + L * .37, PAL.throw, 45); for (const s of [-1, 1]) b(mw * .405, 120, 400, s * mw * .242, 455, zf + 290, white, 55);
  }
  else if (t === 'tien') { // dưới: để đồ và ngăn kéo mỹ phẩm; giữa: gương trang điểm; trên: tủ kín
    const dk = shade(c, -.15), q = w / 2, f = d / 2, T = 900, M = 1750; b(w, 60, d - 50, 0, 0, -25, dark); b(w, h, 16, 0, 0, -f + 8, dk); for (const x of [-w / 2 + 9, w / 2 - 9]) b(18, h, d - 18, x, 0, -9, c); b(18, T - 32, d - 18, 0, 0, -9, dk); b(w, 18, d - 18, 0, h - 18, -9, c);
    b(q - 8, 610, 18, -q / 2, 64, f - 9, c); for (let i = 0; i < 6; i++) b(q - 110, 10, 6, -q / 2, 290 + i * 45, f + 2, dk); b(160, 14, 16, -q / 2, 610, f + 8, steel());
    b(q - 8, 610, 18, q / 2, 64, f - 9, c); b(12, 150, 14, 34, 450, f + 6, steel());
    for (const e of [-1, 1]) { b(q - 8, 170, 18, e * q / 2, 684, f - 9, shade(c, .12)); b(140, 12, 16, e * q / 2, 765, f + 8, steel()); }
    b(w, 30, d, 0, T - 30, 0, '#f3f1ec'); b(w - 60, M - T - 40, 12, 0, T + 20, -f + 24, mat('#dcebf0', { roughness: .06, metalness: .35 })); for (const e of [-1, 1]) b(14, M - T - 60, 14, e * (w / 2 - 34), T + 30, -f + 36, mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .9 }));
    for (const [x, r, H, m] of [[-300, 22, 120, '#d9a3a0'], [-245, 16, 90, '#e9e4da'], [-200, 20, 60, '#c9973a'], [290, 24, 100, '#7c6fd0'], [240, 15, 70, '#d9643c']]) cyl(r, r, H, x, T, -90, m, 14);
    b(w, h - M, d - 18, 0, M, -9, dk); for (const e of [-1, 1]) { b(q - 6, h - M - 8, 18, e * q / 2, M + 4, f - 9, c); b(12, 160, 14, e * 34, M + 60, f + 6, steel()); }
  }
  else if (t === 'upper2') { // hai tầng tới trần, máy hút mùi âm ở tầng dưới, thẳng bếp nấu
    const n = Math.max(1, Math.round(w / 430)), k = h / 2; b(w, h, d - 18, 0, 0, -9, shade(c, -.12)); doors(n, 6, k - 10, d / 2 - 9, c); doors(n, k + 4, k - 10, d / 2 - 9, c); b(700, 45, d + 12, Math.min(300, w / 2 - 350), -2, 6, '#3a3550');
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
    if (t === 'hob') { const x = w >= 1700 ? 120 : 0; b(600, 8, 470, x, h, 0, mat('#121019', { roughness: .15 })); for (const [p, q, r] of [[-150, 60, 105], [150, 60, 105], [0, -140, 70]]) cyl(r, r, 3, x + p, h + 8, q, '#55526b', 28); }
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

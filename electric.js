// Đèn, ổ cắm và ánh sáng ngày/đêm. Tọa độ mm như data.js, z = độ cao lắp so với sàn.
import * as THREE from 'three';
import { W, D, WALLS, OPENINGS } from './data.js';

export const GROUP_NAMES = { sanh: 'Sảnh', khach: 'Phòng khách', hat: 'Đèn hắt TV, tủ rượu, bàn thờ', bep: 'Bếp', hatbep: 'Đèn dưới tủ bếp', ngu1: 'Phòng ngủ 1', hat1: 'Đèn hắt TV phòng ngủ 1', dem1: 'Đèn đêm phòng ngủ 1', ngu2: 'Phòng ngủ 2', dem2: 'Đèn gương, đèn đêm phòng ngủ 2', wc: 'Hai WC', lg: 'Hai lô gia' };
const EXTRA = ['hat', 'hatbep', 'hat1', 'dem1', 'dem2']; // nhóm chỉ có trong phương án A2+
export const SCENES = { 'Bật hết': ['sanh', 'khach', 'hat', 'bep', 'hatbep', 'ngu1', 'hat1', 'ngu2', 'wc', 'lg'], 'Tiếp khách': ['sanh', 'khach', 'hat', 'bep', 'hatbep'], 'Xem TV': ['hat', 'hatbep'], 'Đi ngủ': ['dem1', 'dem2'], 'Tắt hết': [] };
// Downlight âm trần 12 W, khoảng 1.150 lm mỗi đèn
export const DOWN = {
  sanh: [[2800, 1200]],
  khach: [[1500, 3150], [2550, 3150], [1500, 4650], [2550, 4650]],
  bep: [[1500, 6200], [2650, 6200], [1450, 7350]],
  ngu1: [[4950, 2640], [6750, 2640], [7000, 1100], [5750, 1180]],
  ngu2: [[4800, 5750], [6050, 6150], [4750, 7500]],
  wc: [[1100, 1250], [4550, 3950], [5900, 4150]],
};
const OUT = [[2000, 8250], [7430, 6000]]; // đèn chống ẩm lô gia
// Đèn hắt: [nhóm, x0, y0, x1, y1, độ mạnh]
const STRIP = [['hat', 3180, 3300, 3180, 4800, .3], ['hat', 350, 2560, 1800, 2560, .3], ['hat', 3000, 5000, 3000, 5650, .35], ['hatbep', 640, 6300, 640, 7400, .55], ['dem1', 4500, 2180, 6300, 2180, .16], ['dem1', 7440, 350, 7440, 2000, .1], ['hat1', 7430, 450, 7430, 1900, .3], ['dem2', 4100, 6620, 6000, 6620, .16], ['dem2', 4220, 5000, 4220, 5600, .28]];
// Mảng sáng trên tường: [nhóm, trục, vị trí, từ, tới, z0, z1, kiểu]
const GLOW = [['hat1', 'x', 7776, 420, 1940, 660, 1760, 'mid', -1], ['hatbep', 'x', 256, 6190, 7690, 860, 1500, 'top', 1], ['hat', 'x', 3462, 3180, 4900, 480, 1900, 'mid', -1], ['hat', 'x', 3477, 4950, 5720, 1100, 2250, 'top', -1], ['hat', 'y', 2277, 262, 1840, 800, 2240, 'top', 1]];
// Điểm điện: [loại, x, y, z, tên]. o = ổ thường, r = đường dây riêng, c = công tắc, t = tủ điện, a = điều hòa dự kiến
export const POINTS = [
  ['t', 2118, 850, 1700, 'Tủ điện hiện có (vị trí gần đúng)'],
  ['c', 2118, 400, 1200, 'Công tắc cửa chính: sảnh, phòng khách, nút tắt tất cả'], ['c', 2118, 1180, 1200, 'Công tắc WC1, đèn và bình nóng lạnh'], ['c', 3488, 6780, 1200, 'Công tắc bếp, phòng khách (hai chiều), lô gia 1'],
  ['c', 3950, 2122, 1200, 'Công tắc phòng ngủ 1, gắn hông tủ, hai chiều với đầu giường'], ['c', 6972, 3480, 1200, 'Công tắc lô gia 2'], ['c', 3775, 6688, 1200, 'Công tắc phòng ngủ 2 cạnh cửa mới, hai chiều với đầu giường'], ['c', 5035, 4835, 1200, 'Công tắc WC2, đèn và bình nóng lạnh'],
  ['o', 3488, 1960, 1200, 'Ngay trên mặt tủ giày: sạc điện thoại, máy sấy giày'], ['o', 265, 2700, 450, 'Đầu sofa phía tủ rượu, có USB'], ['o', 265, 5080, 450, 'Đầu sofa phía tủ lạnh, có USB'], ['o', 3455, 4040, 1100, 'Sau TV phòng khách: 4 ổ và mạng'], ['o', 3455, 4780, 500, 'Mặt kệ TV phòng khách: loa, bộ phát wifi, sạc'], ['o', 3470, 5500, 1250, 'Hốc bàn thờ, nguồn đèn thờ'], ['o', 3190, 4720, 250, 'Hông kệ TV, cắm bếp lẩu khi ngồi đất'], ['o', 300, 2285, 2150, 'Nguồn đèn trong tủ rượu'],
  ['o', 262, 6120, 1150, 'Mặt bếp cạnh tủ lạnh'], ['o', 262, 7560, 500, 'Trong tủ góc bếp, cách chậu rửa: lọc nước, máy rửa bát'],
  ['o', 4480, 262, 700, 'Đầu giường phòng ngủ 1, phía trong'], ['o', 4270, 2122, 700, 'Đầu giường phòng ngủ 1, phía ngoài, kèm công tắc'], ['o', 7788, 1180, 1100, 'Sau TV phòng ngủ 1: 3 ổ và mạng'], ['o', 7776, 1900, 550, 'Mặt kệ TV phòng ngủ 1: sạc, đèn, máy đo huyết áp'], ['o', 5300, 3158, 400, 'Lối đi phòng ngủ 1, thiết bị chăm sóc'],
  ['o', 248, 1480, 1300, 'Gương WC1, có nắp che'], ['o', 5450, 3335, 1300, 'Gương WC2, có nắp che'],
  ['o', 6040, 8466, 700, 'Đầu giường phòng ngủ 2, phía cửa sổ'], ['o', 6230, 6682, 700, 'Đầu giường phòng ngủ 2, phía ngoài, kèm công tắc'], ['o', 3908, 7585, 1100, 'Chân giường phòng ngủ 2, dự phòng TV'], ['o', 3690, 5100, 1150, 'Tủ góc phòng ngủ 2, máy sấy tóc'], ['o', 6650, 4835, 500, 'Cạnh sofa phòng ngủ 2, dưới giá sách'], ['o', 7098, 5200, 1300, 'Lô gia 2, có nắp che'],
  ['r', 262, 5728, 1950, 'Tủ lạnh'], ['r', 300, 6745, 500, 'Bếp từ, chờ dây công suất lớn'], ['r', 262, 7250, 1150, 'Lò vi sóng'], ['r', 1942, 560, 1900, 'Bình nóng lạnh WC1'], ['r', 3655, 3600, 1900, 'Bình nóng lạnh WC2'], ['r', 608, 7960, 1200, 'Máy giặt lô gia 1, có nắp che'], ['r', 7800, 7350, 1900, 'Cục nóng điều hòa'],
  ['a', 1560, 2275, 2450, 'Dàn lạnh phòng khách, trên tủ rượu, thổi dọc phòng'], ['a', 6540, 3158, 2450, 'Dàn lạnh phòng ngủ 1, thổi ngang chân giường'], ['a', 4625, 4835, 2450, 'Dàn lạnh phòng ngủ 2, trên cửa WC2, thổi về chân giường'],
];
const KIND = { o: ['Ổ cắm', '#185fa5'], r: ['Đường dây riêng', '#d85a30'], c: ['Công tắc', '#5f5a78'], t: ['Tủ điện', '#201a3d'], a: ['Dàn lạnh điều hòa', '#0f8f7f'] };
export const lite = { night: false, plan: false, on: new Set(), air: new Set() };
// Luồng gió minh họa: [tên, x, y miệng gió, hướng y, tầm thổi, bề rộng, độ xòe]
const AIR = { khach: ['Phòng khách, khoảng 18.000 BTU', 1560, 2480, 1, 4500, 760, .16], ngu1: ['Phòng ngủ 1, khoảng 9.000 BTU', 6540, 2950, -1, 2620, 660, .17], ngu2: ['Phòng ngủ 2, khoảng 9.000 BTU', 4625, 5040, 1, 3300, 660, .15] };
const NA = 90, still = matchMedia('(prefers-reduced-motion:reduce)').matches, puffs = new THREE.InstancedMesh(new THREE.ConeGeometry(.013, .17, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8, depthWrite: false }), NA * 3); puffs.frustumCulled = false; puffs.count = 0;
let big = 1; // phóng to vệt gió khi nhìn từ xa
export const airOn = () => lite.air.size > 0 && puffs.visible && !still;
export function stepAir(t) {
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color(), a = new THREE.Color('#1f7fd6'), b = new THREE.Color(big > 1 ? '#5fb4f2' : '#a9dcff'); let n = 0;
  for (const g of lite.air) { const [, x, y, dir, L, w, sp] = AIR[g]; for (let i = 0; i < NA; i++) {
    const u = (i * .618034) % 1 - .5, k = (i * .7548777) % 1, f = (k + t / 5200) % 1, s = f * L, z0 = 2370, at = f0 => { const d = f0 * L; return p.set((x + u * (w + 2 * sp * d)) / 1e3, (z0 - (z0 - 330 - 500 * ((i * .33) % 1)) * f0 ** 1.9) / 1e3, (y + dir * d) / 1e3).clone(); };
    const A = at(f), B = at(Math.min(1, f + .02)); v.copy(B).sub(A); if (v.lengthSq() < 1e-9) v.set(0, -1, 0); q.setFromUnitVectors(up, v.normalize()); const e = Math.min(1, f * 8, (1 - f) * 5); sc.set(e * big * 1.25, e * big * (1.1 - f * .4), e * big * 1.25); M.compose(A, q, sc); puffs.setMatrixAt(n, M); puffs.setColorAt(n, c.copy(a).lerp(b, f)); n++; } }
  puffs.count = n; puffs.instanceMatrix.needsUpdate = true; if (puffs.instanceColor) puffs.instanceColor.needsUpdate = true;
}

// ---- Bản đồ sáng nhìn từ trên xuống, tính cả tường chắn ----
const NX = 116, NY = 126, N = NX * NY, tex = new THREE.DataTexture(new Uint8Array(N * 4), NX, NY); tex.magFilter = tex.minFilter = THREE.LinearFilter;
const U = { uLit: { value: tex }, uGain: { value: 1 }, uSize: { value: new THREE.Vector2(W / 1e3, D / 1e3) } };
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (s) {
  Object.assign(s.uniforms, U);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = mat3(modelMatrix) * objectNormal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D uLit; uniform float uGain; uniform vec2 uSize;').replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { vec3 wn = normalize(vWN) * (gl_FrontFacing ? 1. : -1.); vec3 e = texture2D(uLit, (vWP.xz + wn.xz * .13) / uSize).rgb; e = e * e * 4. * uGain;
      float hh = clamp(vWP.y / 2.7, 0., 1.), side = mix(.72, .42, hh); reflectedLight.indirectDiffuse += diffuseColor.rgb * e * (wn.y > 0. ? mix(side, 1., wn.y) : mix(side, .4, -wn.y)); }`);
};
let cache = {}, key = '';
function field(points, blocks, kern, reach) {
  const a = new Float32Array(N);
  for (const [px, py, w] of points) for (let j = 0; j < NY; j++) { const y = (j + .5) / NY * D, dy = y - py; if (Math.abs(dy) > reach) continue;
    for (let i = 0; i < NX; i++) { const x = (i + .5) / NX * W, dx = x - px, r2 = dx * dx + dy * dy; if (r2 > reach * reach) continue; let ok = true;
      for (const b of blocks) { let t0 = 0, t1 = 1; if (dx) { const u = (b[0] - px) / dx, v = (b[2] - px) / dx; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } else if (px < b[0] || px > b[2]) continue; if (dy) { const u = (b[1] - py) / dy, v = (b[3] - py) / dy; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } else if (py < b[1] || py > b[3]) continue; if (t0 < t1) { ok = false; break; } }
      if (ok) a[j * NX + i] += w * kern(r2 / 1e6); } }
  // nới 1 ô vào trong tường để mép tường không bị viền tối
  const o = a.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const q = j * NX + i; if (!a[q]) o[q] = Math.max(a[q - 1], a[q + 1], a[q - NX], a[q + NX], a[q - NX - 1], a[q - NX + 1], a[q + NX - 1], a[q + NX + 1]); }
  return o;
}
const line = (x0, y0, x1, y1, w, n) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * (i + .5) / n, y0 + (y1 - y0) * (i + .5) / n, w / n * 3]);
function build(alive, full) {
  const blocks = WALLS.filter(w => alive(w[4])).concat(OPENINGS.filter(o => alive(o.g) && (o.t === 'hatch' || o.main)).map(o => o.r));
  const down = r2 => .62 * (6.8 / (6.8 + r2)) ** 2 + .1 / (1 + r2 / 5), soft = r2 => 1 / (1 + r2 * 3), day = r2 => 1 / (1 + r2 / 2.2); const f = {};
  for (const g in DOWN) f[g] = field(DOWN[g].map(p => [...p, 1.64]), blocks, down, 5500); f.lg = field(OUT.map(p => [...p, 1]), blocks, down, 4500);
  if (full) for (const g of EXTRA) f[g] = field(STRIP.filter(s => s[0] === g).flatMap(s => line(s[1], s[2], s[3], s[4], s[5], 5)), blocks, soft, 3500);
  const half = full ? .45 : 1; // rèm cầu vồng và bếp che nửa cửa lô gia 1
  f.day = field([...line(720, 7690, 2075, 7690, .5 * half, 4), ...line(2075, 7690, 3430, 7690, .5, 4), ...line(4415, 8470, 6125, 8470, .6, 5), ...line(6790, 3900, 6790, 4600, .13, 2), ...line(7050, 3660, 7700, 3660, .28, 2), ...line(700, 8400, 3400, 8400, .8, 5), ...line(7300, 4300, 7300, 7900, .45, 5)], blocks, day, 9000);
  return f;
}
const WARM = [1, .83, .6], COOL = [1, .94, .82], COL = { bep: COOL, hatbep: COOL, wc: COOL, lg: COOL };

// ---- Hình: mặt đèn, mảng hắt sáng, ký hiệu điện ----
const gLamp = new THREE.Group(), gPlan = new THREE.Group();
const ramp = kind => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = kind === 'top' ? g.createLinearGradient(0, 0, 0, 64) : g.createRadialGradient(32, 32, 6, 32, 32, 32); q.addColorStop(0, '#ffd9a0'); q.addColorStop(.45, '#7a5a30'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
const icon = (k, col) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); if (k === 'c') g.arc(32, 32, 28, 0, 7); else g.roundRect(4, 4, 56, 56, 12); g.fill(); g.stroke(); g.fillStyle = '#fff'; if (k === 'o' || k === 'r') { g.fillRect(20, 20, 7, 24); g.fillRect(37, 20, 7, 24); } else { g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText({ c: 'S', t: 'T', a: 'A' }[k], 32, 34); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const icons = {}; for (const k in KIND) icons[k] = icon(k, KIND[k][1]);
const bulbOn = new THREE.MeshBasicMaterial({ color: '#fff3d6' }), bulbOff = new THREE.MeshBasicMaterial({ color: '#b9b4ac' }), ring = new THREE.MeshStandardMaterial({ color: '#ffffff' }), dot = new THREE.MeshBasicMaterial({ color: '#ffb52e', depthTest: false, transparent: true }), dotE = new THREE.MeshBasicMaterial({ color: '#7a4a05', depthTest: false, transparent: true }), glowM = {}; for (const k of ['top', 'mid']) glowM[k] = new THREE.MeshBasicMaterial({ map: ramp(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide });

export function initElectric(scene) { scene.add(gLamp, gPlan, puffs); }
// Gọi lại mỗi khi đổi tường, góc nhìn, ngày/đêm hoặc bật tắt đèn
export function updateLight({ view, H, removed, alive, full, hemi, sun, scene, bg, top }) {
  const k = removed.join() + full; if (k !== key) { key = k; cache = build(alive, full); }
  const out = tex.image.data, on = [...lite.on].filter(g => cache[g]), wd = view === 'walk' && !lite.night;
  for (let i = 0; i < N; i++) { let r = 0, g = 0, b = 0; for (const q of on) { const v = cache[q][i], c = COL[q] || WARM; r += v * c[0]; g += v * c[1]; b += v * c[2]; } if (wd) { const v = Math.min(1.5, cache.day[i]) * .95; r += v; g += v * 1.01; b += v * 1.03; } const kx = 1 / (1 + .95 * Math.max(r, g, b)); for (const [n, v] of [[0, r * kx], [1, g * kx], [2, b * kx]]) out[i * 4 + n] = Math.min(255, Math.sqrt(v / 4) * 255); }
  tex.needsUpdate = true;
  const n = lite.night; U.uGain.value = n ? 1.2 : view === 'walk' ? .62 : .22;
  hemi.intensity = n ? (view === 'walk' ? .16 : .34) : view === 'walk' ? 1.2 : 2; hemi.color.set(n ? '#8fa0d8' : '#ffffff'); hemi.groundColor.set(n ? '#3c4058' : '#d3c9bd');
  sun.intensity = n ? .1 : view === 'walk' ? .55 : 2.1; sun.color.set(n ? '#9fb4ff' : '#fff3dc'); scene.background = new THREE.Color(n ? (view === 'walk' ? '#0d1020' : '#1a1833') : bg);
  for (const G of [gLamp, gPlan]) for (const c of [...G.children]) { c.geometry?.dispose(); G.remove(c); if (c.isSprite) c.material.dispose(); }
  const put = (g, x, y) => {
    if (view === 'walk') { const a = new THREE.Mesh(new THREE.CylinderGeometry(.072, .072, .012, 24), ring), b = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .014, 24), lite.on.has(g) ? bulbOn : bulbOff); a.position.set(x / 1e3, H / 1e3 - .005, y / 1e3); b.position.set(x / 1e3, H / 1e3 - .008, y / 1e3); gLamp.add(a, b); }
    else if (lite.plan) { const a = new THREE.Mesh(new THREE.CircleGeometry(.11, 24), dotE), b = new THREE.Mesh(new THREE.CircleGeometry(.085, 24), dot); for (const [m, o] of [[a, 20], [b, 21]]) { m.rotation.x = -Math.PI / 2; m.position.set(x / 1e3, .03, y / 1e3); m.renderOrder = o; gPlan.add(m); } }
  };
  for (const g in DOWN) for (const p of DOWN[g]) put(g, ...p); for (const p of OUT) put('lg', ...p);
  puffs.visible = full; big = view === 'walk' ? 1 : 1.9; puffs.renderOrder = 12; stepAir(performance.now());
  if (full) {
    for (const [g, ax, at, a, b, z0, zt, kind, s] of GLOW) { const z1 = g === 'hat' || g === 'hat1' ? Math.min(zt, top) : zt; if (!lite.on.has(g) || z1 - z0 < 100) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry((b - a) / 1e3, (z1 - z0) / 1e3), glowM[kind]); if (ax === 'x') { m.rotation.y = s * Math.PI / 2; m.position.set(at / 1e3, (z0 + z1) / 2e3, (a + b) / 2e3); } else m.position.set((a + b) / 2e3, (z0 + z1) / 2e3, at / 1e3); gLamp.add(m); }
    glowM.top.opacity = glowM.mid.opacity = n ? .75 : .3;
    if (lite.plan) for (const [t, x, y, z, name] of POINTS) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: icons[t], depthTest: view === 'walk' })); const q = view === 'walk' ? .1 : .19; s.scale.set(q, q, 1); s.position.set(x / 1e3, z / 1e3, y / 1e3); s.renderOrder = 30; s.userData.point = { t, z, name }; gPlan.add(s); }
  }
}
export const pickPoint = ray => lite.plan ? ray.intersectObjects(gPlan.children.filter(c => c.isSprite), false)[0]?.object.userData.point : null;

// ---- Bảng điều khiển ----
export function electricUI({ $, change, isFull }) {
  const mk = (t, s) => { const e = document.createElement(t); if (s) e.textContent = s; return e; }, box = $('lamps'), btn = (s, f) => { const b = mk('button', s); b.onclick = f; return b; };
  const sc = mk('div'), gr = mk('div'), lg = mk('ul'); sc.className = 'sc'; gr.className = 'gr'; lg.className = 'lg';
  const same = a => a.length === lite.on.size && a.every(x => lite.on.has(x));
  const bs = Object.entries(SCENES).map(([n, a]) => { const b = btn(n, () => { lite.on = new Set(a); sync(); }); b.a = a; sc.append(b); return b; });
  const bg = Object.entries(GROUP_NAMES).map(([g, n]) => { const b = btn('', () => { lite.on.has(g) ? lite.on.delete(g) : lite.on.add(g); sync(); }); b.append(mk('span', n), mk('i')); b.g = g; b.setAttribute('role', 'switch'); gr.append(b); return b; });
  const n28 = Object.values(DOWN).flat().length, rows = [['#ffb52e', 'Downlight âm trần 12 W', n28]].concat(Object.entries(KIND).map(([k, v]) => [v[1], v[0], POINTS.filter(p => p[0] === k).length]));
  for (const [c, n, q] of rows) { const li = mk('li'), i = mk('i'); i.style.background = c; li.append(i, mk('span', n), mk('b', String(q))); lg.append(li); }
  const h1 = mk('h3', 'Cảnh đèn'), h2 = mk('h3', 'Từng nhóm'), h3 = mk('h3', 'Ký hiệu sơ đồ điện'), h4 = mk('h3', 'Luồng gió điều hòa'), ga = mk('div'); ga.className = 'gr';
  const ba = Object.entries(AIR).map(([g, a]) => { const b = btn('', () => { lite.air.has(g) ? lite.air.delete(g) : lite.air.add(g); sync(); }); b.append(mk('span', a[0]), mk('i')); b.g = g; b.setAttribute('role', 'switch'); ga.append(b); return b; }); const show = v => { box.hidden = !v; $('lbtn').setAttribute('aria-expanded', v); }, hd = mk('div'), x = btn('Đóng', () => { show(false); $('lbtn').focus(); }); hd.className = 'hd'; hd.append(mk('b', 'Đèn và điều hòa'), x); box.append(hd, h3, lg, h4, ga, h1, sc, h2, gr);
  // Đóng bằng nút, phím Esc, hoặc chạm vào mô hình khi khung nhìn hẹp
  addEventListener('keydown', e => { if (e.key === 'Escape') show(false); }); $('stage').addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS' && $('stage').clientWidth < 760) show(false); }, true);
  function sync() {
    $('day').setAttribute('aria-pressed', !lite.night); $('night').setAttribute('aria-pressed', lite.night); $('eplan').setAttribute('aria-pressed', lite.plan); $('eplan').hidden = !isFull();
    bs.forEach(b => b.setAttribute('aria-pressed', same(b.a))); bg.forEach(b => { b.setAttribute('aria-checked', lite.on.has(b.g)); b.hidden = !isFull() && EXTRA.includes(b.g); }); h3.hidden = lg.hidden = !(lite.plan && isFull()); h4.hidden = ga.hidden = !isFull(); ba.forEach(b => b.setAttribute('aria-checked', lite.air.has(b.g))); change();
  }
  $('day').onclick = () => { lite.night = false; sync(); }; $('night').onclick = () => { lite.night = true; if (!lite.on.size) lite.on = new Set(SCENES['Bật hết']); sync(); };
  $('eplan').onclick = () => { lite.plan = !lite.plan; sync(); }; $('lbtn').onclick = () => show(box.hidden);
  return sync;
}

// ---- Ô thông tin khi rê chuột hoặc chạm ----
const cm = v => (v / 10).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
export function info(it, name) {
  const L = [`Rộng ${cm(it.w)} × sâu ${cm(it.d)} × cao ${cm(it.h)} cm`]; if (it.z) L.push(`Cách sàn ${cm(it.z)} cm`);
  if (it.t === 'phan') L[0] = `Rộng ${cm(it.w)} × dài ${cm(it.d)} × cao ${cm(it.h)} cm`, L.push(`Phần nằm dài ${cm(it.d - 700)} cm, tủ đầu giường sâu 70 cm`);
  if (it.t === 'vachtv') L.push(`Kệ sâu ${cm(it.d)} cm, mặt kệ cao 45 cm, cách sàn 15 cm`);
  if (it.t === 'tvtho') L.push(`Phần TV ${cm(it.w - 810)} cm, bàn thờ 81 cm`); if (it.t === 'hoclanh') L.push(`Hốc lọt lòng ${cm(it.w - 40)} cm`);
  return [name, ...L];
}
export const pointInfo = p => [p.name, `${KIND[p.t][0]}, cao ${cm(p.z)} cm`];
export function tip(el, lines, x, y, w) { el.hidden = !lines; if (!lines) return; el.replaceChildren(...lines.map((s, i) => { const e = document.createElement(i ? 'span' : 'b'); e.textContent = s; return e; })); const a = el.offsetWidth; el.style.left = Math.max(8, Math.min(w - a - 8, x + 14)) + 'px'; el.style.top = Math.max(8, y - el.offsetHeight - 12) + 'px'; }

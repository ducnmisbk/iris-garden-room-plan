import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { W, D, WALLS, OPENINGS, ROOMS } from './data.js';
import { PLANS } from './plans.js';
import { buildItem, mat } from './build.js';
import { drawNotes } from './notes.js';
import { initElectric, updateLight, electricUI, pickPoint, info, pointInfo, tip, lite, airOn, stepAir } from './electric.js';
import { PAL, PALS, setPal, tint } from './palettes.js';

const $ = i => document.getElementById(i), all = s => [...document.querySelectorAll(s)];
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2e6;
const fromHash = () => PLANS.find(p => '#' + p.id === location.hash);
const isFull = () => S.id === 'a2';
let S = fromHash() || PLANS.find(p => p.id === 'a2'), view = '3d', cut = 1200;

// ---------- Cảnh ----------
const stage = $('stage'), scene = new THREE.Scene();
let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { $('load').textContent = 'Trình duyệt này chưa bật WebGL nên không hiện được 3D. Hãy thử Chrome, Edge hoặc Safari bản mới.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; stage.prepend(renderer.domElement); $('load').remove();
const cx = W / 2e3, cz = D / 2e3;
const hemi = new THREE.HemisphereLight('#ffffff', '#d3c9bd', 2); scene.add(hemi); initElectric(scene); let ready = false;
const sun = new THREE.DirectionalLight('#fff3dc', 2.1); sun.position.set(cx - 7, 13, cz + 5); sun.target.position.set(cx, 0, cz); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.normalBias = .02; sun.shadow.bias = -.0006; scene.add(sun, sun.target);
const persp = new THREE.PerspectiveCamera(38, 1, .05, 100); persp.position.set(cx + 4.6, 14.2, cz + 10.4);
const orth = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60); orth.position.set(cx, 30, cz);
const walk = new THREE.PerspectiveCamera(72, 1, .05, 60); walk.rotation.order = 'YXZ';
const oc = new OrbitControls(persp, renderer.domElement); oc.target.set(cx + .1, 0, cz + .5); oc.maxPolarAngle = 1.5; oc.minDistance = 2; oc.maxDistance = 32;
const pc = new OrbitControls(orth, renderer.domElement); pc.target.set(cx, 0, cz); pc.enableRotate = false; pc.mouseButtons.LEFT = THREE.MOUSE.PAN; pc.touches.ONE = THREE.TOUCH.PAN; pc.minZoom = .5; pc.maxZoom = 8; pc.enabled = false;
pc.minAzimuthAngle = pc.maxAzimuthAngle = 0; oc.update(); pc.update();
let dirty = true; const touch = () => { dirty = true; }; oc.addEventListener('change', touch); pc.addEventListener('change', touch);
const cam = () => view === '3d' ? persp : view === '2d' ? orth : walk;
const bgColor = () => view === 'walk' ? '#dfe9f1' : getComputedStyle(stage).backgroundColor;
const theme = () => { scene.background = new THREE.Color(bgColor()); if (ready) relight(); touch(); };
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); theme();

const home = new THREE.Group(), gShell = new THREE.Group(), gFloor = new THREE.Group(), gItems = new THREE.Group(), gHelp = new THREE.Group(); home.add(gShell, gFloor, gItems); scene.add(home, gHelp);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .22 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -.2; ground.receiveShadow = true; scene.add(ground);

function tex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); let size = 1.2;
  if (kind.startsWith('go')) {
    const base = { go: [214, 176, 130], godam: [128, 88, 62], goxam: [193, 179, 160] }[kind]; let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 8; i++) { const off = rnd() * 512; for (const o of [off - 512, off]) { const k = .9 + ((i * 5 + (o < 0 ? 0 : 3)) % 7) / 7 * .2; g.fillStyle = `rgb(${base.map(v => v * k | 0)})`; g.fillRect(i * 64, o, 64, 512); g.fillStyle = 'rgba(60,35,15,.35)'; g.fillRect(i * 64, o, 64, 2); } for (let n = 0; n < 9; n++) { g.fillStyle = `rgba(80,45,20,${.05 + rnd() * .08})`; g.fillRect(i * 64 + rnd() * 62, 0, 1.5, 512); } g.fillStyle = 'rgba(60,35,15,.35)'; g.fillRect(i * 64, 0, 1.5, 512); }
  } else { size = kind === 'gach' ? .6 : 1.2; g.fillStyle = kind === 'gach' ? '#dfe5ea' : '#b9b6bd'; g.fillRect(0, 0, 512, 512); g.fillStyle = kind === 'gach' ? '#d3dbe2' : '#b0adb5'; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256); g.strokeStyle = kind === 'gach' ? '#f7f9fa' : '#98959e'; g.lineWidth = 5; for (const p of [0, 256, 512]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size, 1 / size); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const fmat = {}; const floorMat = k => fmat[k] ??= new THREE.MeshStandardMaterial({ map: tex(k), roughness: .7, side: THREE.DoubleSide });
const wm = mat('#f6f4ef', { roughness: .9 }), cap = mat('#4b3cab'), wallM = [wm, wm, cap, wm, wm, wm], cap2 = mat('#6a5fb0'), wallP = [wm, wm, cap2, wm, wm, wm], cap3 = mat('#f2a51f'), wallN = [wm, wm, cap3, wm, wm, wm];
for (const m of [wm, cap, cap2]) m.shadowSide = THREE.DoubleSide;
const frame = mat('#3a3550'), leafM = mat('#b88a5b', { roughness: .74 }), gl = mat('#bfe3e6', { transparent: true, opacity: .32, roughness: .1, depthWrite: false });
function box(p, r, y0, y1, m, ud) { if (y1 - y0 < 5) return; const o = new THREE.Mesh(new THREE.BoxGeometry((r[2] - r[0]) / 1e3, (y1 - y0) / 1e3, (r[3] - r[1]) / 1e3), m); o.position.set((r[0] + r[2]) / 2e3, (y0 + y1) / 2e3, (r[1] + r[3]) / 2e3); o.castShadow = m !== gl; o.receiveShadow = true; if (ud) o.userData = ud; p.add(o); return o; }
const wipe = g => { for (const c of [...g.children]) { c.traverse(o => o.geometry?.dispose()); g.remove(c); } };
const cutH = () => view === 'walk' ? S.H : Math.min(cut, S.H), alive = g => !g || g.split('&').every(q => q[0] === '!' ? S.removed.includes(q.slice(1)) : !S.removed.includes(q));

const LED = mat('#fff1cf', { emissive: '#ffd98a', emissiveIntensity: .9 }), LED1 = mat('#fff0cf', { emissive: '#ffd98a', emissiveIntensity: .05 });
function relight() { ready = true; updateLight({ view, H: S.H, removed: S.removed, alive, full: isFull(), hemi, sun, scene, bg: bgColor(), top: cutH() }); LED.emissiveIntensity = lite.on.has('dem2') || lite.on.has('ngu2') ? 1 : .05; LED1.emissiveIntensity = lite.on.has('dem1') || lite.on.has('hat1') ? 1.1 : .05; touch(); }
function drawShell() {
  wipe(gShell); const h = cutH(); cap.color.set(view === 'walk' ? PAL.wall : '#4b3cab'); cap2.color.set(view === 'walk' ? PAL.wall : '#6a5fb0'); cap3.color.set(view === 'walk' ? PAL.wall : '#f2a51f');
  box(gShell, [0, 0, W, D], -200, -2, mat('#cdb796'));
  for (const w of WALLS) if (alive(w[4])) box(gShell, w, 0, h, w[4]?.includes('!') ? wallN : w[4] ? wallP : wallM, { g: w[4] || '-' });
  for (const o of OPENINGS) {
    if (!alive(o.g)) continue; const [a, b, c, d] = o.r, ud = { g: o.g || '-' }, hor = c - a > d - b, wmm = o.g ? wallP : wallM;
    if (o.t === 'rail') { box(gShell, o.r, 0, 150, wmm, ud); const m = hor ? [a, (b + d) / 2 - 20, c, (b + d) / 2 + 20] : o.r; box(gShell, m, 1060, 1100, frame, ud); box(gShell, [m[0], m[1] + 14, m[2], m[3] - 14], 150, 1060, gl, ud); continue; }
    if (o.g?.includes('!') && view !== 'walk') box(gShell, o.r, 0, 12, mat('#1d9e75'), ud);
    if (o.sill) box(gShell, o.r, 0, Math.min(o.sill, h), wmm, ud);
    if (h > o.head) box(gShell, o.r, o.head, h, wmm, ud);
    const top = Math.min(o.head, h);
    if (o.t === 'hatch') box(gShell, hor ? [a, (b + d) / 2 - 15, c, (b + d) / 2 + 15] : [(a + c) / 2 - 15, b, (a + c) / 2 + 15, d], 0, top, mat('#c9c4dc'), ud);
    else if (o.t === 'door') { for (const e of hor ? [[a, b, a + 40, d], [c - 40, b, c, d]] : [[a, b, c, b + 40], [a, d - 40, c, d]]) box(gShell, e, 0, top, frame, ud); if (h > o.head) box(gShell, o.r, o.head - 40, o.head, frame, ud); box(gShell, o.leaf, 5, Math.min(o.head - 45, h), o.main ? mat('#6d4630') : leafM, ud); }
    else if (top > o.sill) {
      const n = o.p, len = hor ? c - a : d - b, q = len / n, base = hor ? (d - b > 200 ? d - 110 : (b + d) / 2) : (a + c) / 2;
      for (let i = 0; i < n; i++) { const off = base + (i % 2 ? 22 : -22), p0 = i * q - (i ? 25 : 0), p1 = (i + 1) * q + (i < n - 1 ? 25 : 0), R = (u, v, t) => hor ? [a + u, off - t, a + v, off + t] : [off - t, b + u, off + t, b + v];
        box(gShell, R(p0, p1, 5), o.sill, top, gl, ud); box(gShell, R(p0, p0 + 45, 18), o.sill, top, frame, ud); box(gShell, R(p1 - 45, p1, 18), o.sill, top, frame, ud); box(gShell, R(p0, p1, 18), o.sill, o.sill + 45, frame, ud); if (h >= o.head) box(gShell, R(p0, p1, 18), o.head - 45, o.head, frame, ud); }
    }
  }
  drawNotes({ V3: THREE.Vector3, labels: $('labels'), lab, removed: S.removed, top: h, box: $('note'), list: $('nlist') }); if (view === 'walk') $('note').hidden = true;
  if (view === 'walk') { const o = box(gShell, [0, 0, W, D], S.H, S.H + 60, mat('#f6f4f0', { roughness: .95 })); o.castShadow = false; }
  relight();
}
function drawFloors() {
  wipe(gFloor);
  for (const r of ROOMS) { const s = new THREE.Shape(r.p.map(([x, y]) => new THREE.Vector2(x / 1e3, y / 1e3))), o = new THREE.Mesh(new THREE.ShapeGeometry(s), floorMat(S.floors[r.id])); o.rotation.x = Math.PI / 2; o.position.y = .002; o.receiveShadow = true; o.userData.room = r.id; gFloor.add(o); }
  touch();
}
const objs = new Map();
function drawItem(it) { const o = objs.get(it.id); if (o) { o.traverse(q => q.geometry?.dispose()); gItems.remove(o); } const g = buildItem(it, cutH()); objs.set(it.id, g); gItems.add(g); touch(); }
function drawItems() { wipe(gItems); objs.clear(); S.items.forEach(drawItem); }

// ---------- Nhãn phòng ----------
const lab = ROOMS.map(r => { const e = document.createElement('div'), n = document.createElement('div'), m = document.createElement('div'); e.className = 'rl'; n.textContent = r.name; m.textContent = area(r.p).toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' m²'; e.append(n, m); $('labels').append(e); return { e, p: new THREE.Vector3(r.at[0] / 1e3, .05, r.at[1] / 1e3) }; });

// ---------- Chọn mặt bằng và góc nhìn ----------
const press = (sel, k, v) => all(sel).forEach(b => b.setAttribute('aria-pressed', b.dataset[k] === v));
let pal = 'xanh';
function drawAll() {
  const on = S.id === 'a2'; $('eplan').hidden = !on; $('tip').hidden = true; setPal(on && pal); wm.color.set(PAL.wall); leafM.color.set(PAL.wood); $('pals').hidden = !on; press('[data-m]', 'm', pal);
  if (on) { S.items.forEach(i => tint(i, pal)); for (const r in S.floors) if (S.floors[r].startsWith('go')) S.floors[r] = PALS[pal].floor; }
  drawShell(); drawFloors(); drawItems(); }
function setPlan(id) { S = PLANS.find(p => p.id === id); press('[data-p]', 'p', id); if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id); drawAll(); }
const keys = new Set(); let yaw = Math.PI, pitch = -.12;
const HINT = { '3d': 'Kéo để xoay, cuộn hoặc chụm hai ngón để phóng.', '2d': 'Kéo để dời, cuộn hoặc chụm hai ngón để phóng.', walk: 'Kéo để nhìn quanh. Dùng phím W A S D hoặc các nút mũi tên để đi.' };
function setView(v) {
  view = v; press('[data-v]', 'v', v); $('cuts').hidden = $('labels').hidden = v === 'walk'; $('pad').hidden = v !== 'walk'; oc.enabled = v === '3d'; pc.enabled = v === '2d'; keys.clear(); $('hint').textContent = HINT[v];
  if (v === 'walk') { walk.position.set(2.75, 1.55, 1.6); yaw = Math.PI + .12; pitch = -.12; } theme(); drawShell(); drawItems(); size();
}
all('[data-p]').forEach(b => b.onclick = () => setPlan(b.dataset.p)); all('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v));
for (const [k, p] of Object.entries(PALS)) { const b = document.createElement('button'); b.dataset.m = k; b.title = p.name; for (const c of ['wood', 'low', 'sofa', 'bed']) { const e = document.createElement('i'); e.style.background = p[c]; b.append(e); } const t = document.createElement('span'); t.textContent = p.name; b.append(t); b.onclick = () => { pal = k; drawAll(); }; $('pals').append(b); }
all('[data-c]').forEach(b => b.onclick = () => { cut = +b.dataset.c; press('[data-c]', 'c', b.dataset.c); drawShell(); drawItems(); });
$('home').onclick = () => { persp.position.set(cx + 4.6, 14.2, cz + 10.4); oc.target.set(cx + .1, 0, cz + .5); oc.update(); orth.zoom = 1; orth.position.set(cx, 30, cz); pc.target.set(cx, 0, cz); orth.updateProjectionMatrix(); pc.update(); touch(); };
let sw = 1, sh = 1; function size() { sw = stage.clientWidth || 1; sh = stage.clientHeight || 1; renderer.setSize(sw, sh); const a = sw / sh; persp.aspect = walk.aspect = a; persp.fov = a < 1.05 ? Math.min(64, 38 * 1.05 / a) : 38; const k = Math.max((D / 1e3 + 1.6) / 2, (W / 1e3 + 1) / 2 / a); Object.assign(orth, { left: -k * a, right: k * a, top: k, bottom: -k }); for (const c of [persp, walk, orth]) c.updateProjectionMatrix(); touch(); }
if (stage.clientWidth < 1000) $('note').open = false;
const ro = new ResizeObserver(size); ro.observe(stage);

addEventListener('hashchange', () => { const p = fromHash(); if (p) setPlan(p.id); });
let look = null; const cv = renderer.domElement;
cv.addEventListener('pointerdown', e => { if (view === 'walk') { look = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); } });
cv.addEventListener('pointermove', e => { if (!look) return; yaw += (e.clientX - look[0]) * .004; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - look[1]) * .004)); look = [e.clientX, e.clientY]; touch(); });
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { look = null; });
// Bấm vào tủ thờ để kéo ngăn bày mâm cơm ra hoặc đẩy vào
const ray = new THREE.Raycaster(); let tap = null;
cv.addEventListener('pointerdown', e => { tap = [e.clientX, e.clientY]; });
cv.addEventListener('pointerup', e => {
  if (!tap || Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 6) return; const r = cv.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam());
  const h = ray.intersectObjects([gItems, gShell], true).find(q => q.object.material !== gl), i = S.items.find(q => q.id === h?.object.userData.item); if (i?.t === 'tvtho') { if (i.o) delete i.o; else i.o = 1; drawItem(i); }
  if (e.pointerType !== 'mouse') hover(e);
});
// Rê chuột hoặc chạm vào đồ để xem kích thước, vào ký hiệu điện để xem độ cao lắp
function hover(e) {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; ray.setFromCamera(new THREE.Vector2(x / r.width * 2 - 1, 1 - y / r.height * 2), cam());
  const pn = pickPoint(ray), h = pn ? null : ray.intersectObjects([gItems, gShell], true).find(q => q.object.material !== gl), i = h && S.items.find(q => q.id === h.object.userData.item); tip($('tip'), pn ? pointInfo(pn) : i ? info(i, i.n) : null, x, y, sw);
}
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) hover(e); }); cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') $('tip').hidden = true; });
addEventListener('keydown', e => { if (view === 'walk' && !e.ctrlKey && !e.metaKey && /^(Key[WASD]|Arrow)/.test(e.code)) { keys.add(e.code); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
all('#pad button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); keys.add(b.dataset.k); touch(); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys.delete(b.dataset.k); });
function step(dt) {
  const f = (keys.has('KeyW') || keys.has('ArrowUp')) - (keys.has('KeyS') || keys.has('ArrowDown')), s = keys.has('KeyD') - keys.has('KeyA'); yaw += ((keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0)) * 1.6 * dt;
  const v = 1.7 * dt, dx = (-Math.sin(yaw) * f + Math.cos(yaw) * s) * v * 1e3, dy = (-Math.cos(yaw) * f - Math.sin(yaw) * s) * v * 1e3, R = 180;
  const blk = [...WALLS.filter(w => alive(w[4])), ...OPENINGS.filter(o => alive(o.g) && (o.t === 'rail' || o.t === 'hatch' || o.sill)).map(o => o.r), OPENINGS[0].r];
  const ok = (x, y) => !blk.some(r => x > r[0] - R && x < r[2] + R && y > r[1] - R && y < r[3] + R); let x = walk.position.x * 1e3, y = walk.position.z * 1e3; if (ok(x + dx, y)) x += dx; if (ok(x, y + dy)) y += dy; walk.position.set(x / 1e3, 1.55, y / 1e3);
}
let last = 0; const v3 = new THREE.Vector3();
function draw() {
  const c = cam(); if (view === 'walk') walk.rotation.set(pitch, yaw, 0); renderer.render(scene, c);
  for (const o of lab) { v3.copy(o.p).project(c); o.e.style.transform = `translate(${(v3.x + 1) / 2 * sw}px,${(1 - v3.y) / 2 * sh}px) translate(${o.note ? "-100%" : "-50%"},-50%)`; o.e.style.visibility = v3.z < 1 ? '' : 'hidden'; }
}
renderer.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1e3); last = t; if (view === 'walk' && keys.size) { step(dt); dirty = true; } if (airOn()) { stepAir(t); dirty = true; } if (dirty) { dirty = false; draw(); } });


const sync = electricUI({ $, change: relight, isFull }); setPlan(S.id); size(); sync();

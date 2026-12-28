// Tham quan tự động phương án A2+: đi theo lối trống giữa các phòng, dừng ở từng chỗ sinh hoạt. Tọa độ mm.
const NODES = { cua: [2800, 1000], sanh: [2700, 2640], khach: [2550, 3000], sofa: [1275, 3150], giua: [2550, 5000], bep: [2300, 6250], ra1: [2750, 6850], cua1: [2750, 7780], lg1: [2550, 8150], cua2: [3577, 6260], n2: [4600, 6220], n2b: [5500, 6200], cuan1: [3570, 2640], n1: [5200, 2640], n1b: [7300, 2850], cual2: [7340, 3740], lg2: [7330, 4350] };
const LINKS = [['cua', 'sanh'], ['sanh', 'khach'], ['khach', 'sofa'], ['khach', 'giua'], ['giua', 'bep'], ['bep', 'ra1'], ['ra1', 'cua1'], ['cua1', 'lg1'], ['bep', 'cua2'], ['cua2', 'n2'], ['n2', 'n2b'], ['sanh', 'cuan1'], ['cuan1', 'n1'], ['n1', 'n1b'], ['n1b', 'cual2'], ['cual2', 'lg2']];
// [tên, mô tả, nút gần nhất, vị trí mắt x, y, z, điểm nhìn x, y, z]
export const STOPS = [
  ['Bước vào nhà', 'Nhìn từ cửa chính qua sảnh vào phòng khách.', 'cua', 2800, 800, 1550, 2500, 5500, 1150],
  ['Ngồi sofa xem TV', 'Mắt cách TV khoảng 2,5 m, bàn trà trong tầm tay.', 'sofa', 760, 3890, 1100, 3400, 4080, 1080],
  ['Thắp hương', 'Đứng trước bàn thờ, bên trái là kệ TV.', 'giua', 2150, 5335, 1550, 3400, 5335, 1250],
  ['Đứng nấu ăn', 'Bếp từ trước mặt, chậu rửa bên trái.', 'bep', 1330, 6600, 1550, 350, 6700, 1080],
  ['Đứng rửa bát', 'Nhìn qua rèm ra lô gia 1.', 'bep', 1463, 6720, 1550, 1430, 7700, 1230],
  ['Giặt đồ ở lô gia 1', 'Máy giặt trong góc, cây xanh dọc lan can.', 'lg1', 2650, 8130, 1550, 1000, 8250, 750],
  ['Soi gương, trang điểm', 'Tủ góc phòng ngủ 2.', 'n2', 5000, 5380, 1500, 3950, 5305, 1300],
  ['Ngồi sofa phòng ngủ 2', 'Nhìn ra giường và cửa sổ.', 'n2b', 5780, 5180, 1100, 5150, 8400, 950],
  ['Nằm giường phòng ngủ 2', 'Tựa đầu phía tủ, cửa sổ bên trái.', 'n2b', 5850, 7560, 880, 3910, 7450, 1200],
  ['Nằm giường xem TV', 'Phòng ngủ 1, giường phản đối diện TV.', 'n1', 4720, 1180, 880, 7700, 1230, 1050],
  ['Phơi đồ ở lô gia 2', 'Giàn phơi trên cao, cục nóng ở cuối.', 'lg2', 7330, 4250, 1550, 7430, 6400, 1500],
];
// Phòng ngủ 2 phương án 2 (số thứ tự điểm dừng -> nội dung thay)
const ALT = { 7: ['Ngồi sofa phòng ngủ 2', 'Sofa đơn, nhìn chéo ra TV và cửa sổ.', 'n2b', 5405, 5180, 1100, 4650, 8000, 1050], 8: ['Nằm giường phòng ngủ 2', 'Nhìn thẳng TV ở chân giường, cửa sổ bên trái.', 'n2b', 6420, 7585, 880, 3950, 7585, 1200] };
const UP = 1550, near = Object.fromEntries(Object.keys(NODES).map(k => [k, LINKS.filter(l => l.includes(k)).map(l => l[l[0] === k ? 1 : 0])]));
function route(a, b, seen = [a]) { if (a === b) return seen; for (const n of near[a]) if (!seen.includes(n)) { const r = route(n, b, [...seen, n]); if (r) return r; } return null; }
// Đường đi: các điểm và quãng đường cộng dồn
function leg(from, names, stop) { if (names.length === 1 && Math.hypot(stop[3] - from[0], stop[4] - from[1]) < 1600) names = []; const pts = [from, ...names.map(n => [...NODES[n], n]), [stop[3], stop[4]]], at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, at, L: at.at(-1) }; }
function on(p, s) { let i = 1; while (i < p.at.length - 1 && p.at[i] < s) i++; const d = p.at[i] - p.at[i - 1], k = d ? Math.min(1, Math.max(0, (s - p.at[i - 1]) / d)) : 1; return [0, 1].map(q => p.pts[i - 1][q] + (p.pts[i][q] - p.pts[i - 1][q]) * k); }
const round = (p, s) => { const r = Math.max(0, Math.min(260, s, p.L - s)), a = on(p, s - r), b = on(p, s), c = on(p, s + r); return [0, 1].map(q => (a[q] + b[q] * 2 + c[q]) / 4); };
const ss = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const legs = () => STOPS.map((s, i) => i ? leg([STOPS[i - 1][3], STOPS[i - 1][4]], route(STOPS[i - 1][2], s[2]), s) : null);

export function makeTour({ $, cam, getLook, setLook, enter, alt = () => false }) {
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, WAIT = 5.5;
  let i = -1, run = false, p = null, t = 0, T = 0, z0 = UP, wait = 0, off = [0, 0, 0];
  STOPS.forEach((s, k) => { const o = document.createElement('option'); o.value = k; o.textContent = `${k + 1}. ${s[0]}`; $('tsel').append(o); });
  const at = k => alt() && ALT[k] || STOPS[k];
  const ui = () => { $('tour').hidden = i < 0; $('tbtn').setAttribute('aria-pressed', i >= 0); document.querySelector('[data-v=walk]').setAttribute('aria-pressed', i < 0 && !$('pad').hidden); if (i < 0) return; const end = i === STOPS.length - 1 && !p && wait >= WAIT; $('tsel').value = i; $('tdesc').textContent = at(i)[1]; $('tplay').textContent = end ? 'Xem lại' : run ? 'Tạm dừng' : 'Đi tiếp'; $('tprev').disabled = !i; $('tnext').disabled = i === STOPS.length - 1; };
  const face = (x, y, z, q) => [Math.atan2(x - q[0], y - q[1]), Math.atan2(q[2] - z, Math.hypot(q[0] - x, q[1] - y))];
  const place = () => { const s = at(i); cam.position.set(s[3] / 1e3, s[5] / 1e3, s[4] / 1e3); setLook(...face(s[3], s[4], s[5], s.slice(6))); };
  function go(k) {
    const old = i, s = at(k); i = k; run = true; wait = 0; off = [0, 0, 0];
    if (old < 0 || still) { p = null; place(); return ui(); }
    const c = [cam.position.x * 1e3, cam.position.z * 1e3]; let a = STOPS[old][2];
    if (p) { const s0 = p.s || 0, j = p.pts.findIndex((q, n) => q[2] && p.at[n] >= s0); if (j > 0) a = p.pts[j][2]; }
    z0 = cam.position.y * 1e3; p = leg(c, route(a, s[2]), s); T = Math.min(10, .8 + p.L / 1350); t = 0; ui();
  }
  function step(dt) {
    if (i < 0 || !run) return false; const s = at(i), q = s.slice(6); let x = s[3], y = s[4], z = s[5], aim = q, rate = 2.2;
    if (p) {
      t += dt; const u = Math.min(1, t / T), a = Math.min(.5, .8 / T), e = u < a ? u * u / (2 * a * (1 - a)) : u > 1 - a ? 1 - (1 - u) ** 2 / (2 * a * (1 - a)) : (u - a / 2) / (1 - a), d = p.s = e * p.L, h = Math.min(800, p.L / 2);
      [x, y] = round(p, d); z = UP + (z0 - UP) * (1 - ss(d / h)) + (s[5] - UP) * ss((d - p.L + h) / h);
      if (p.L - d > 1000) { const f = on(p, d + 900); aim = [...f, z - 60]; } if (u >= 1) { p = null; wait = 0; }
    } else { wait += dt; rate = 2.6; }
    const k = Math.exp(-3 * dt); off = off.map(v => Math.abs(v) < 1 ? 0 : v * k); cam.position.set((x + off[0]) / 1e3, (z + off[2]) / 1e3, (y + off[1]) / 1e3);
    let [ya, pa] = face(x, y, z, aim); if (!p && !still) ya += Math.sin(Math.max(0, wait - 1) * 1.15) * .13; // đưa mắt nhẹ hai bên khi đứng yên
    const [cy, cp] = getLook(), m = 1.9 * dt, g = 1 - Math.exp(-rate * 1.6 * dt), lim = v => Math.max(-m, Math.min(m, v)); setLook(cy + lim(wrap(ya - cy) * g), cp + lim((pa - cp) * g));
    if (!p && wait >= WAIT) { if (i < STOPS.length - 1) go(i + 1); else { run = false; ui(); } } return true;
  }
  const pause = () => { if (i >= 0 && run) { run = false; ui(); } };
  function play() { if (i === STOPS.length - 1 && !p && wait >= WAIT) { i = -1; return go(0); } const s = at(i), c = p ? round(p, p.s || 0) : [s[3], s[4]], z = cam.position.y * 1e3; off = [cam.position.x * 1e3 - c[0], cam.position.z * 1e3 - c[1], p ? 0 : z - s[5]]; run = true; ui(); }
  const stop = () => { if (i < 0) return; i = -1; run = false; p = null; cam.position.y = UP / 1e3; $('pad').hidden = false; ui(); };
  const start = (k = 0) => { enter(); $('pad').hidden = true; i = -1; p = null; go(k); };
  $('tbtn').onclick = () => i < 0 ? start() : stop(); $('tplay').onclick = () => run ? pause() : play(); $('tprev').onclick = () => go(i - 1); $('tnext').onclick = () => go(i + 1); $('tend').onclick = stop; $('tsel').onchange = e => go(+e.target.value);
  const refresh = () => { if (i < 0) return; if (p) { const r = run; go(i); if (!r) pause(); } else if (!run) place(); ui(); };
  addEventListener('keydown', e => { if (e.key === 'Escape') stop(); });
  return { refresh, step, pause, stop, start, get at() { return i; }, get moving() { return !!p; } };
}

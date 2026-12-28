// Ghi chú tường đã thay đổi so với bản vẽ: nhãn trên mô hình và bảng tóm tắt.
import { GROUPS, NOTES } from './data.js';
let mine = [];
const el = (t, s, c) => { const e = document.createElement(t); if (s) e.textContent = s; if (c) e.className = c; return e; };
export function drawNotes({ V3, labels, lab, removed, top, box, list }) {
  for (const m of mine) { m.e.remove(); lab.splice(lab.indexOf(m), 1); } mine = [];
  const rows = [];
  for (const g of removed) {
    const n = NOTES[g]; if (!n) { rows.push(['pha', 'Phá bỏ: ' + GROUPS[g] + '.']); continue; }
    rows.push(...n.rows);
    for (const [k, x, y, s] of n.marks) { const e = el('div', '', 'nl ' + k); e.append(el('span', s), el('i')); labels.append(e); const m = { e, note: 1, p: new V3(x / 1e3, k === 'xay' ? top / 1e3 : .02, y / 1e3) }; lab.push(m); mine.push(m); }
  }
  box.hidden = !rows.length; list.replaceChildren(...rows.map(([k, s]) => { const li = el('li', '', k); li.append(el('i'), el('span', s)); return li; }));
}

// Phối màu nội thất. door: màu cánh tủ gỗ nếu khác màu khung (bỏ trống = cùng màu gỗ). wood: đồ gỗ, cab: tủ bếp trên, low: tủ bếp dưới, stone: mặt đá, bed: chăn, throw: tấm phủ, art: màu tranh.
export const PALS = {
  kem: { name: 'Sồi sáng, kem ấm', floor: 'go', wall: '#f8f4ea', wood: '#d3b48a', cab: '#f1ebdf', low: '#e4d9c6', stone: '#cfc6b8', sofa: '#b7a58b', bed: '#cbb99c', throw: '#eee6d6', pad: '#d9cdb9', rug: '#d8ccb8', curtain: '#efe7d9', art: ['#c9a981', '#8c7355', '#e3d3b8', '#a9b09a', '#d9b79a'] },
  xanh: { name: 'Óc chó, xanh xô thơm', floor: 'go', wall: '#f5f4ec', wood: '#8b6446', door: '#ece5d6', cab: '#eceade', low: '#a3b09b', stone: '#ebe7de', sofa: '#8a9a84', bed: '#9dad98', throw: '#e6e8dc', pad: '#d3cdbd', rug: '#d5d8c8', curtain: '#ebeadf', art: ['#7f937c', '#b99b72', '#d8d3bd', '#5f7566', '#c7a98b'] },
  xam: { name: 'Tần bì, xám khói', floor: 'goxam', wall: '#f3f4f3', wood: '#bda68a', cab: '#e3e5e4', low: '#929ca2', stone: '#f0efec', sofa: '#7d8a94', bed: '#a3b0b9', throw: '#e5e9eb', pad: '#c9cdcf', rug: '#cfd5d8', curtain: '#e4e7e8', art: ['#7f929f', '#c1b19a', '#d7dcdf', '#56646e', '#b7a49a'] },
};
const BASE = { door: null, wall: '#f6f4ef', wood: '#b88a5b', stone: '#4b4a57', bed: '#7f9488', throw: '#d5ded8', pad: '#d9cfc0', art: ['#7f9488', '#c9a27a', '#d9cfc0', '#5f8a86', '#d98a4e'] };
export const PAL = { ...BASE };
export const setPal = id => Object.assign(PAL, BASE, PALS[id] || {});
const ROLE = { sofa: 'sofa', arm: 'sofa', rug: 'rug', curtain: 'curtain', curtain1: 'curtain', cauvong: 'curtain', upper: 'cab', upper2: 'cab', hoclanh: 'cab', shoe: 'cab', kit: 'low', hob: 'low', sink: 'low', bed: 'bed', bed1: 'bed', tranh: 'wood' };
for (const t of ['phan', 'phanb', 'tuao', 'tvtreo', 'tien', 'tvtho', 'hocac', 'vachtv', 'vitrine', 'shelf', 'low', 'tv', 'ward', 'coffee', 'tab', 'desk', 'vanity', 'dining', 'lava']) ROLE[t] = 'wood';
export const tint = (i, id) => { const p = PALS[id], r = ROLE[i.t]; if (p && r) i.c = p[r]; return i; };

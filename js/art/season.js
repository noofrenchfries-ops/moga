// ฤดูแบบไทย: หนาว = นางพญาเสือโคร่งในหมอก, ร้อน = ราชพฤกษ์, ฝน = นาขั้นบันได และถนนต้นไม้ 12 เดือนของปี
import { PAD, TAU, stage, rng, mix, fade, lin, plate, sprite, glow, blob, shade, ridge, under, grass, tree, pine, tuft, floret, pop } from './kit.js';
import { SKY, toner, heavens, clouds, wideW } from './tones.js';

export const seasonOf = m => m >= 11 || m <= 2 ? 'cool' : m <= 5 ? 'hot' : 'rain';
const LEAF = { cool: ['#c55f8d', '#ea8fb2', '#ffbcd2', '#ffe8f0'], hot: ['#c4861f', '#eeb02c', '#ffd458', '#fff1a2'], rain: ['#3f9a68', '#62b96f', '#98d67c', '#d3f09c'] };
const LAND = { cool: ['#cfe3a8', '#8cc18c', '#548f78'], hot: ['#e3e59a', '#a9c878', '#6d9a62'], rain: ['#b4e58a', '#66b972', '#2f8a62'] };
const HILL = { cool: ['#b3bfe2', '#9cb3d2'], hot: ['#c9c6d8', '#b5c3b8'], rain: ['#9cc4cf', '#7fb8a8'] };
function base({ W, h, k, time, kind }) {
  const S = SKY[time], tone = toner(time), wide = wideW(W), L = LAND[kind].map(tone), T = LEAF[kind].map(tone), G = h - 30, ox = W * (wide ? .56 : .62), oy = wide ? 36 : 92;
  const f = x => G + Math.sin(x * .011 + 1) * 4 + Math.sin(x * .027) * 1.500;
  const sky = heavens(W, h, k, time, ox, oy, h * .78), cl = clouds(k, time, kind === 'rain' ? [[.44, 34, .62], [.7, 50, .56], [.95, 30, .66]] : wide ? [[.46, 40, .44], [.88, 28, .5]] : [[.3, 92, .4]]);
  const far = plate(W, k, g => { const q = rng(5), a = ridge(5, h * .5, 15, .66), b = ridge(11, h * .62, 9, .6), c = ridge(19, h * .72, 6, .58), [p, r] = HILL[kind].map(tone);
    under(g, W, a, lin(g, 0, h * .38, 0, h * .72, mix(p, S.haze, .25), mix(p, S.haze, .7)), 3); under(g, W, b, lin(g, 0, h * .52, 0, h * .8, mix(r, S.haze, .2), mix(r, S.haze, .55)), 3);
    under(g, W, c, lin(g, 0, h * .66, 0, h * .86, mix(L[1], S.haze, .4), mix(L[0], S.haze, .25)), 3); for (let x = -6; x < W + 6; x += 2 + q() * 3) { const z = 2.200 + q() * 2.800 + Math.sin(x * .05) * 1.200; blob(g, x, c(x) + 3 - q() * z, z, z * .9, mix(kind !== 'rain' && q() > .7 ? T[1] : mix(L[2], L[1], q()), S.haze, .42 + q() * .16)); }
    g.fillStyle = lin(g, 0, h * .44, 0, h * .76, fade(S.haze, 0), fade(S.haze, kind === 'cool' ? .62 : .3), fade(S.haze, 0)); g.fillRect(-PAD, h * .44, W + PAD * 2, h * .32); });
  const paddy = kind === 'rain' && plate(W, k, g => { const q = rng(12); for (let i = 0; i < 6; i++) { const u = i / 6, y = h * .69 + u * (G - h * .69) * 1.050, e = x => y + Math.sin(x * (.012 - u * .003) + i * 1.300) * (4 + u * 3) + Math.sin(x * .031 + i) * 1.500, d = 7 + u * 5; under(g, W, e, lin(g, 0, y - 5, 0, y + 20, mix(L[0], '#ffffff', .12), L[1])); under(g, W, x => e(x) + 2.500, lin(g, 0, y, 0, y + d, mix(S.sky[1], '#ffffff', .3), mix(S.sky[0], L[1], .3))); g.strokeStyle = fade(L[1], .85); g.lineWidth = .9 + u * .5; for (let x = -PAD; x < W + PAD; x += 3.500 + u * 2.500) { const b = e(x) + 3 + q() * d * .8; g.beginPath(); g.moveTo(x, b + 1); g.lineTo(x + q() * 1.500 - .7, b - 2 - u * 2.500); g.stroke(); } under(g, W, x => e(x) + 3 + d, L[1]); } });
  const near = trees => plate(W, k, g => { const q = rng(23); under(g, W, f, lin(g, 0, G - 6, 0, h + 6, ...L)); grass(g, W, f, h + 4, W * 2, L, q, [2.500, 7.500], .6); trees(g, q, f, T, L); g.fillStyle = lin(g, 0, h - 19, 0, h - 3, fade(L[0], 0), fade(mix(L[0], '#fff3dc', .5), S.dark ? .14 : .4), fade(L[0], 0)); g.fillRect(-PAD, h - 19, W + PAD * 2, 16); });
  const bits = [...Array(kind === 'rain' ? 46 : 18)].map((_, i) => { const q = rng(60 + i); return [q() * W, q() * h, q() * TAU, .6 + q() * .8]; });
  const fall = (g, t) => { if (kind === 'rain') { g.lineCap = 'round'; bits.forEach(([x, y, , s]) => { const Y = (y + t * 190 * s) % (h + 20) - 10, X = (x - Y * .14 + W) % W; g.strokeStyle = `rgba(232,246,255,${.24 + s * .2})`; g.lineWidth = .9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 1.300, Y + 9); g.stroke(); }); } else bits.forEach(([x, y, a, s], i) => { const Y = (y + t * 9 * s) % (h + 12) - 6, X = (x + Math.sin(t * .6 + a) * 14 + t * 4) % (W + 12) - 6; g.fillStyle = fade(T[1 + i % 3], .9); g.beginPath(); g.ellipse(X, Y, 2.600 * s, 1.500 * s, t * s + a, 0, TAU); g.fill(); }); };
  return { S, tone, wide, L, T, G, f, sky, cl, far, paddy, near, fall };
}
/** ภาพของเดือน: ดอกไม้หนึ่งดอกต่อเรื่องที่ทำเสร็จในเดือนนั้น */
const month = kind => { const make = ({ W, h, k, time }) => { stage(h); const B = base({ W, h, k, time, kind }), { wide, S } = B, heads = {}, at = make.spots(W, h);
  const land = B.near((g, q, f, T) => (wide ? [[.02, 78], [.075, 54], [.3, 62], [.345, 42], [.9, 70], [.975, 84]] : [[.03, 70], [.97, 82]]).forEach(([a, z]) => tree(g, W * a, f(W * a) + 5, z, T, q))); stage(360);
  return { draw(g, t, items, mx) { B.sky(g, mx * -1.500); B.cl(g, t, W); B.far(g, mx * 1); if (B.paddy) B.paddy(g, mx * 2); land(g, mx * 3.500); const n = items.length;
    items.forEach((m, i) => { const [x, y] = at(n, i), s = Math.sin(t * .9 + i) * 1.300, z = pop(Math.min(1, m.p)), H = 13 + i * 5 % 4 * 2; g.strokeStyle = B.L[2]; g.lineWidth = 1.800; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 1, y - H * .5, x + s, y - H); g.stroke(); if (S.dark) glow(g, x + s, y - H, 17, '#ffc9a0', .45); (heads[m.c + i % 3] ||= sprite(26, 26, 13, 13, k * 1.500, q => floret(q, 0, 0, 10.500, B.tone(m.c), rng(i), 5 + i % 3)))(g, x + s, y - H, .84 * z, s * .04); });
    B.fall(g, t); if (S.dark) for (let i = 0; i < 10; i++) glow(g, (W * .1 + i * 103 + Math.sin(t * .4 + i) * 18) % W, h * .72 + Math.sin(t * .5 + i * 2) * 18, 7, '#f0ff9a', Math.max(0, Math.sin(t * 1.100 + i * 1.900)) * .9); } }; };
  make.spots = (W, h) => (n, i) => { const w = wideW(W), a = w ? W * .36 + 96 : 96, z = W * (w ? .87 : .9), step = Math.min(38, (z - a) / Math.max(1, n)); return [a + step * (i + .5), h - 10 - (i % 3) * 5]; }; return make; };
export const MONTH = { cool: month('cool'), hot: month('hot'), rain: month('rain') };

/** ภาพของปี: ต้นไม้ 12 ต้น โตตามเรื่องที่ทำเสร็จในเดือนนั้น */
export function avenue({ W, h, k, time }) {
  stage(h); const B = base({ W, h, k, time, kind: 'cool' }), { S, tone, L, wide } = B, at = avenue.spots(W, h), land = B.near((g, q, f) => { if (wide) [[.02, 60], [.05, 44], [.3, 40]].forEach(([a, z]) => pine(g, W * a, f(W * a) + 5, z, ['#3f8a70', '#62ab82', '#a6d79a'].map(tone), q)); });
  const made = {}, grown = (i, z) => made[i + '-' + z] ||= sprite(z * 1.200, z * 1.200, z * .6, z * 1.120, k * 1.200, g => tree(g, 0, 0, z, LEAF[seasonOf(i + 1)].map(tone), rng(i + 70))); stage(360);
  return { draw(g, t, items, mx) { B.sky(g, mx * -1.500); B.cl(g, t, W); B.far(g, mx); land(g, mx * 3);
    items.forEach((m, i) => { const [x, y] = at(12, i), sway = Math.sin(t * .7 + i) * .012; if (m.now) { g.save(); g.translate(x, y + 1); g.scale(1, .3); glow(g, 0, 0, 34, '#ffd27a', .9); g.restore(); } if (m.n || !m.ahead) { const z = (wide ? 40 : 32) + Math.min(12, m.n) * (wide ? 2.600 : 1.500) | 0; grown(i, z)(g, x, y, 1, sway); if (S.dark && m.n) glow(g, x, y - z * .6, z * .7, '#ffc9a0', .28); } else { g.strokeStyle = tone('#5fae72'); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - 6, x, y - 13); g.stroke();[-1, 1].forEach(d => { g.fillStyle = tone(d > 0 ? '#8fd68e' : '#74c480'); g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo(x + d * 3, y - 21, x + d * 10, y - 19); g.quadraticCurveTo(x + d * 9, y - 11, x, y - 12); g.fill(); }); } });
    B.fall(g, t); } };
}
avenue.spots = (W, h) => (n, i) => { const w = wideW(W), a = w ? W * .36 + 82 : 82, z = W - (w ? 22 : 12); return [a + (z - a) * (i + .5) / 12, h - 13 - i % 2 * 7]; };

/** ทางเดินเจ็ดวัน */
const road = kind => { const make = ({ W, h, k, time }) => {
  stage(h); const B = base({ W, h, k, time, kind }), { S, tone, L, wide } = B, P = make.spots(W, h), way = g => { g.beginPath(); g.moveTo(-PAD, P[0][1] + 8); let [a, b] = [-PAD, P[0][1] + 8]; [...P, [W + PAD, P[6][1] - 6]].forEach(([x, y]) => { const m = (a + x) / 2; g.bezierCurveTo(m, b, m, y, x, y); a = x; b = y; }); };
  const f = x => h * .6 + Math.sin(x * .009 + 2) * 7 + Math.sin(x * .022) * 2, land = plate(W, k, g => { const q = rng(31); under(g, W, f, lin(g, 0, h * .55, 0, h + 4, ...L)); grass(g, W, f, h + 4, W * 2.200, L, q, [2, 7], .55); (wide ? [[.015, 50], [.13, 40], [.21, 32], [.36, 36], [.5, 30], [.64, 38], [.79, 34], [.985, 54]] : [[.02, 44], [.5, 28], [.985, 46]]).forEach(([a, z]) => tree(g, W * a, f(W * a) + 5, z, B.T, q));
    g.lineCap = 'round'; g.strokeStyle = 'rgba(40,50,60,.16)'; g.lineWidth = 20; g.save(); g.translate(0, 3); way(g); g.stroke(); g.restore(); g.strokeStyle = tone('#e6c39f'); g.lineWidth = 17; way(g); g.stroke(); g.strokeStyle = tone('#f8e2c6'); g.lineWidth = 12; way(g); g.stroke(); for (let i = 0; i < W * .14; i++) { const x = q() * W, y = f(x) + 12 + q() * (h - f(x) - 12); blob(g, x, y, 1.700, 1.400, tone(['#ffffff', '#ffb0c8', '#ffd971', '#d6b9ff'][q() * 4 | 0])); } }); stage(360);
  return { draw(g, t, items, mx) { B.sky(g, mx * -1.500); B.cl(g, t, W); B.far(g, mx); land(g); items.forEach((m, i) => { if (m.p < .02) return; const [x, y] = P[i], f = m.p * (.94 + Math.sin(t * 2.200 + i * 2) * .06); if (S.dark) { glow(g, x, y, m.now ? 82 : 50, '#ffb75e', (m.now ? .95 : .62) * f); glow(g, x, y, m.now ? 42 : 30, '#ffe6a4', .6 * f); } else if (m.now) glow(g, x, y, 44, '#ffd98a', .5 * f); }); B.fall(g, t); } };
}; make.spots = way7; return make; };
const way7 = (W, h) => { const w = wideW(W), a = w ? 62 : 30, z = W - a, y = [6, -5, 1, 8, 1, -7, 0]; return y.map((d, i) => [a + (z - a) * i / 6, h * (w ? .62 : .6) + d]); };
export const ROAD = { cool: road('cool'), hot: road('hot'), rain: road('rain') };

// คอนเทนต์: ทุ่งว่าว หนึ่งตัวต่อหนึ่งคลิป ไอเดียยังวางอยู่บนหญ้า ลงแล้วลอยสูงสุดและมีแสง
import { TAU, stage, rng, mix, fade, lin, plate, glow, blob, shade, ridge, under, grass, tree, floret } from './kit.js';
import { SKY, toner, heavens, clouds, wideW } from './tones.js';

const LAND = { dawn: ['#cfe3b4', '#8cc095'], day: ['#c6ea9f', '#7cc682'], dusk: ['#9dac9f', '#557a83'], night: ['#416a86', '#20416a'] }, LEAF = { dawn: ['#5c9a7c', '#7fbb87', '#aed694', '#dcedb0'], day: ['#3f9a68', '#62b96f', '#98d67c', '#d3f09c'], dusk: ['#41506f', '#5d6d83', '#8c8a8b', '#d5a992'], night: ['#1c3557', '#29496a', '#3d6680', '#648ea0'] };
const hand = (W, h) => wideW(W) ? [W * .34 + 30, h - 34] : [78, h - 34];
export function make({ W, h, k, time }) {
  stage(h); const S = SKY[time], tone = toner(time), wide = wideW(W), L = LAND[time], F = LEAF[time], f = x => h - 34 + Math.sin(x * .011 + 1) * 6, dim = S.dark ? c => mix(c, '#5a4f9c', .16) : tone, [hx, hy] = hand(W, h);
  const sky = heavens(W, h, k, time, W * (wide ? .4 : .14), wide ? 34 : 92, h * .85), cl = clouds(k, time, wide ? [[.24, 38, .44], [.55, 62, .36], [.86, 34, .46]] : [[.5, 100, .34], [.95, 84, .3]]);
  const land = plate(W, k, g => { const q = rng(9), m = ridge(8, h * .66, 9, .6); under(g, W, m, lin(g, 0, h * .55, 0, h, mix(S.sky[1], '#8fb0c8', .45), mix(S.haze, L[1], .45))); under(g, W, f, lin(g, 0, h - 44, 0, h, ...L)); grass(g, W, f, h, W * 1.2, [L[0], L[1], mix(L[1], '#2a6a4a', .25)], q, [2, 7], .6);
    (wide ? [[.03, 44], [.08, 30], [.27, 34], [.985, 40]] : [[.03, 36], [.97, 30]]).forEach(([u, z]) => tree(g, W * u, f(W * u) + 4, z, F, q)); for (let i = 0; i < W / 26; i++) { const x = q() * W, y = f(x) + 10 + q() * 18; floret(g, x, y, 2.8, tone(['#ffffff', '#ffd971', '#ffb3cf', '#c9b2ff'][q() * 4 | 0]), q); } });
  stage(360);
  const kite = (g, x, y, c, r, p, t, i) => { // ว่าวสี่เหลี่ยมข้าวหลามตัด หางยาวขึ้นตามขั้น
    const z = 13, tail = 14 + p * 34, d = mix(c, '#6a3f8f', .26), l = mix(c, '#ffffff', .5); g.save(); g.translate(x, y); g.rotate(r); g.strokeStyle = fade(d, .9); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, z * 1.35); const pt = u => [Math.sin(t * 2.2 + i + u * 5) * 5 * u, z * 1.35 + u * tail]; for (let u = .1; u <= 1.01; u += .1) g.lineTo(...pt(u)); g.stroke();
    for (let u = .35; u <= 1; u += .32) { const [a, b] = pt(u); g.fillStyle = l; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(a, b); g.lineTo(a + s * 5, b - 3); g.lineTo(a + s * 5, b + 3); g.fill(); }); }
    [[[0, -z * 1.2], [z, 0], l], [[z, 0], [0, z * 1.4], c], [[0, z * 1.4], [-z, 0], d], [[-z, 0], [0, -z * 1.2], c]].forEach(([a, b, s]) => { g.fillStyle = s; g.beginPath(); g.moveTo(0, 0); g.lineTo(...a); g.lineTo(...b); g.closePath(); g.fill(); });
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -z * 1.2); g.lineTo(z, 0); g.lineTo(0, z * 1.4); g.lineTo(-z, 0); g.closePath(); g.stroke(); g.restore(); };
  return { draw(g, t, items, mx) {
    sky(g, mx * -1.5); cl(g, t, W); land(g, mx * 3);
    const P = items.map((m, i) => { const [x, y0] = place(W, h, items.length, i, m.p), up = Math.min(1, m.p * 4); return [x + Math.sin(t * .7 + i * 2.1) * 5 * up, y0 + Math.sin(t * 1.1 + i * 1.7) * 3.5 * up, up]; });
    P.forEach(([x, y, up], i) => { if (up < .05) return shade(g, x + 2, y + 13, 18, 4, '#1c2a3a', .3); g.strokeStyle = S.dark ? `rgba(235,228,255,${.42 * up})` : `rgba(255,255,255,${.8 * up})`; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + mx * 3, hy); g.quadraticCurveTo(hx + (x - hx) * .55, hy - (hy - y) * .25, x, y + 2); g.stroke(); });
    P.forEach(([x, y, up], i) => { const m = items[i], c = dim(m.c); if (m.done) glow(g, x, y, 40, m.c, .5 + Math.sin(t * 1.5 + i) * .14); kite(g, x, y, c, up < .05 ? 1.25 : Math.sin(t * .9 + i * 1.3) * .16 * up + .22 * up + 1.25 * (1 - up), m.p, t, i); });
    if (items.some(m => m.p > .05)) blob(g, hx + mx * 3, hy, 2.6, 2.6, dim('#ffd564'));
  } };
}
/** ขั้นยิ่งไกล ยิ่งสูง */
function place(W, h, n, i, p) { const w = wideW(W), a = w ? W * .42 : 116, b = W - (w ? 34 : 24), s = Math.min(w ? 92 : 62, (b - a) / Math.max(1, n)), x = b - s * (i + .5), lo = h - (w ? 22 : 20), hi = w ? 32 : 82; return [x, p <= 0 ? lo : lo - 26 - (lo - 26 - hi) * p - Math.min(1, p * 6) * (i % 2 ? 0 : 7)]; }
make.spots = (W, h) => (items, i) => place(W, h, items.length, i, items[i].to);

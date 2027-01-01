// ทางเดินของ Moga: หนี้หนึ่งก้อนคือหินหนึ่งก้อน ยิ่งจ่ายหินยิ่งเล็กลงและมีต้นอ่อนโต จ่ายครบแล้วกลายเป็นดอกไม้
import { TAU, stage, rng, mix, fade, lin, plate, glow, blob, shade, ridge, under, grass, tree, floret } from './kit.js';
import { SKY, toner, heavens, clouds, wideW } from './tones.js';

const LAND = { dawn: ['#cfe3b4', '#8cc095'], day: ['#c6ea9f', '#7cc682'], dusk: ['#9dac9f', '#557a83'], night: ['#416a86', '#20416a'] }, LEAF = { dawn: ['#5c9a7c', '#7fbb87', '#aed694', '#dcedb0'], day: ['#3f9a68', '#62b96f', '#98d67c', '#d3f09c'], dusk: ['#41506f', '#5d6d83', '#8c8a8b', '#d5a992'], night: ['#1c3557', '#29496a', '#3d6680', '#648ea0'] };
export function make({ W, h, k, time }) {
  stage(h); const S = SKY[time], tone = toner(time), wide = wideW(W), L = LAND[time], F = LEAF[time], f = x => h - 46 + Math.sin(x * .009 + 2) * 6, dim = S.dark ? c => mix(c, '#5a4f9c', .18) : tone;
  const sky = heavens(W, h, k, time, W * (wide ? .56 : .84), wide ? 38 : 88, h * .8), cl = clouds(k, time, wide ? [[.3, 34, .42], [.72, 56, .36], [.93, 30, .4]] : [[.45, 98, .34]]), road = lin;
  const land = plate(W, k, g => { const q = rng(21), m = ridge(5, h * .6, 12, .7); under(g, W, m, lin(g, 0, h * .5, 0, h, mix(S.sky[1], '#a99bd0', .4), mix(S.haze, L[1], .4))); under(g, W, f, lin(g, 0, h - 56, 0, h, ...L)); grass(g, W, f, h, W * 1.1, [L[0], L[1], mix(L[1], '#2a6a4a', .25)], q, [2, 7], .6);
    g.fillStyle = road(g, 0, h - 26, 0, h - 4, tone('#f6e3c4'), tone('#e2c199')); g.beginPath(); g.moveTo(0, h - 25); for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, h - 24 + Math.sin(x * .02) * 1.6); for (let x = W + 20; x >= -20; x -= 20) g.lineTo(x, h - 7 + Math.sin(x * .023 + 1) * 1.6); g.fill();
    (wide ? [[.03, 46], [.075, 30], [.24, 38], [.985, 44]] : [[.03, 34], [.97, 30]]).forEach(([u, z]) => tree(g, W * u, f(W * u) + 5, z, F, q)); for (let i = 0; i < W / 22; i++) { const x = q() * W; floret(g, x, i % 3 ? h - 32 - q() * 7 : h - 3, 2.7, tone(['#ffffff', '#ffd971', '#ffb3cf', '#c9b2ff'][q() * 4 | 0]), q); } });
  stage(360);
  const G = ['#5fae78', '#8ed39a'].map(c => dim(c));
  const stone = (g, r, c) => { const b = dim(mix(c, '#c3bdd2', .3)); shade(g, 2, 1, r * 1.25, r * .3, '#3a2c4a', .28); g.fillStyle = lin(g, -r, -r * 1.3, r, 2, mix(b, '#ffffff', .5), mix(b, '#5d4a85', .24)); g.beginPath(); g.moveTo(-r * 1.1, 0); g.bezierCurveTo(-r * 1.3, -r * .9, -r * .6, -r * 1.35, 0, -r * 1.25); g.bezierCurveTo(r * .75, -r * 1.3, r * 1.3, -r * .7, r * 1.1, 0); g.quadraticCurveTo(0, r * .22, -r * 1.1, 0); g.fill(); blob(g, -r * .38, -r * .86, r * .3, r * .13, 'rgba(255,255,255,.55)'); [[-.5, -.18], [.1, -.08], [.6, -.2]].forEach(([a, y]) => blob(g, a * r, y * r, r * .28, r * .13, G[1])); };
  const plant = (g, H, p, c, done, t, i) => { const s = Math.sin(t * 1.1 + i * 1.7) * 1.8 * Math.min(1, H / 20); g.lineCap = 'round'; g.strokeStyle = G[0]; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0, -H * .6, s, -H); g.stroke();
    [[-1, .35], [1, .55]].forEach(([d, u]) => { if (H * u < 4) return; g.save(); g.translate(s * u, -H * u); g.rotate(d * .5); blob(g, d * 5, -1, 5, 2.5, G[1]); g.restore(); });
    g.save(); g.translate(s, -H); if (done) { for (let e = 0; e < 6; e++) { g.save(); g.rotate(e / 6 * TAU + Math.sin(t * .6 + i) * .05); g.fillStyle = lin(g, 0, -13, 0, 0, mix(c, '#ffffff', .4), c); g.beginPath(); g.ellipse(0, -7.500, 5, 7.500, 0, 0, TAU); g.fill(); g.restore(); } blob(g, 0, 0, 4.600, 4.600, dim('#ffe08a')); } else { g.fillStyle = lin(g, 0, -9, 0, 2, mix(c, '#ffffff', .35), c); g.beginPath(); g.ellipse(0, -3, 3 + p * 1.8, 5 + p * 2.4, 0, 0, TAU); g.fill(); blob(g, 0, 1, 3.4, 2.2, G[0]); } g.restore(); };
  return { draw(g, t, items, mx) {
    sky(g, mx * -1.5); cl(g, t, W); land(g, mx * 2);
    items.forEach((m, i) => { const [x, y] = place(W, h, items.length, i), p = m.p, c = dim(m.c); g.save(); g.translate(x + mx * 2, y);
      if (m.done && p > .5) glow(g, 0, -34, 40, m.c, .34 + Math.sin(t * 1.3 + i) * .1);
      if (m.done) { const u = 1 - p; if (u > .02) stone(g, m.r * u, m.c); g.translate(0, -m.r * u); plant(g, 12 + p * 24, p, c, p > .85, t, i); [[-8, 0], [9, 1], [3, 2]].forEach(([a, b]) => blob(g, a, m.r * u + b, 2.6, 1.7, dim('#d9cfe0'))); }
      else { const r = m.r * (1 - p * .5); stone(g, r, m.c); g.translate(r * .2, -r * 1.16); plant(g, 6 + p * 24, p, c, false, t, i); }
      g.restore(); });
    if (S.dark) items.forEach((m, i) => { const [x, y] = place(W, h, items.length, i); blob(g, x + Math.sin(t * .8 + i * 2) * 16, y - 44 + Math.cos(t * .6 + i) * 9, 1.6, 1.6, fade('#fff1b0', .5 + Math.sin(t * 2 + i) * .4)); });
  } };
}
const place = (W, h, n, i) => { const w = wideW(W), a = w ? W * .38 : 118, b = W - (w ? 40 : 14), s = Math.min(w ? 104 : 62, (b - a) / Math.max(1, n)); return [a + s * (i + .5), h - 14 - (i % 2) * 3]; };
make.spots = (W, h) => (items, i) => place(W, h, items.length, i);

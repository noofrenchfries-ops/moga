// ทุ่งดอกไม้ของฉัน (ตีนเขา): หนึ่งดอกคือหนึ่งเรื่องที่ภูมิใจ มีสามพันธุ์ตามคำถาม
import { TAU, stage, rng, mix, fade, lin, plate, glow, blob, shade, ridge, under, grass, pine, floret } from './kit.js';
import { SKY, toner, heavens, clouds, wideW } from './tones.js';

const LAND = { dawn: ['#cfe3b4', '#86bd90'], day: ['#c8eb9e', '#78c47d'], dusk: ['#9dac9f', '#527780'], night: ['#416a86', '#1f3f68'] }, PINE = { dawn: ['#4f8878', '#76aa8c', '#b5d3a0'], day: ['#3a8f6c', '#5fb181', '#a4db94'], dusk: ['#334a6c', '#4d6884', '#8f8d9c'], night: ['#16304f', '#27506a', '#4b7d8c'] };
export const KIND = [['#ff9dbd', '#ffe08a'], ['#b79bf5', '#fff0bd'], ['#ffcb52', '#a4683a']];
/** ดอกเดียว ใช้ทั้งในทุ่งและในปุ่ม: k พันธุ์, s ขนาด, o บานแค่ไหน */
export function bloom(g, k, s, o, tone = c => c, spin = 0) {
  const [c, m] = KIND[k].map(tone), n = [8, 5, 14][k], len = [11, 11, 12][k] * s * o, wid = [4, 6.2, 2.7][k] * s * (.4 + o * .6);
  for (let r = k === 2 ? 1 : 0; r >= 0; r--) for (let e = 0; e < n; e++) { g.save(); g.rotate((e + r * .5) / n * TAU + spin); g.fillStyle = lin(g, 0, -len - 3 * s, 0, 0, mix(c, '#ffffff', r ? .1 : .38), mix(c, '#8a3f7a', r ? .26 : .1)); g.beginPath(); if (k === 1) { g.moveTo(0, 0); g.bezierCurveTo(-wid * 1.3, -len * .5, -wid * .8, -len * 1.25, 0, -len * 1.12); g.bezierCurveTo(wid * .8, -len * 1.25, wid * 1.3, -len * .5, 0, 0); } else g.ellipse(0, -len * .62, wid, len * .62, 0, 0, TAU); g.fill(); g.restore(); }
  const z = [3.8, 2.9, 5][k] * s; g.fillStyle = lin(g, 0, -z, 0, z, mix(m, '#ffffff', .25), mix(m, '#7a4a20', .25)); g.beginPath(); g.arc(0, 0, z, 0, TAU); g.fill(); if (k === 2) for (let e = 0; e < 9; e++) blob(g, Math.cos(e * 2.4) * z * .62, Math.sin(e * 2.4) * z * .62, .7 * s, .7 * s, tone('#6d3f22'));
}
export function make({ W, h, k, time }) {
  stage(h); const S = SKY[time], tone = toner(time), wide = wideW(W), L = LAND[time], f = x => h - 112 + Math.sin(x * .008 + 1) * 7, dim = S.dark ? c => mix(c, '#5a4f9c', .14) : tone, green = ['#4d9c69', '#7cc98a'].map(c => dim(c));
  const sky = heavens(W, h, k, time, W * (wide ? .64 : .82), 44, h * .66), cl = clouds(k, time, wide ? [[.16, 40, .5], [.46, 62, .4], [.7, 32, .44]] : [[.25, 46, .4], [.75, 82, .34]]);
  const land = plate(W, k, g => { const q = rng(31), a = ridge(3, h * .36, 26, .8), b = ridge(11, h * .46, 16, .7); under(g, W, a, lin(g, 0, h * .2, 0, h * .7, mix('#b9b4ea', S.haze, S.dark ? .1 : .3), mix(S.haze, '#c9c4ef', .3))); under(g, W, b, lin(g, 0, h * .36, 0, h * .8, mix(L[0], S.sky[1], .55), mix(L[1], S.haze, .4)));
    for (let x = -6; x < W + 8; x += 9 + q() * 16) pine(g, x, f(x) + 3, 13 + q() * 15, PINE[time].map(c => mix(c, S.haze, .32)), q);
    under(g, W, f, lin(g, 0, h - 118, 0, h, ...L)); grass(g, W, f, h, W * 2.4, [L[0], L[1], mix(L[1], '#2a6a4a', .28)], q, [3, 10], .62);
    for (let i = 0; i < W / 7; i++) { const x = q() * W, y = f(x) + 8 + q() * (h - f(x) - 10); floret(g, x, y, 1.6 + (y - f(x)) / 90, tone(['#ffffff', '#ffe08a', '#ffc3d8', '#d5c6ff'][q() * 4 | 0]), q); } });
  stage(400); const blade = plate(W, k, g => { const q = rng(5); for (let i = 0; i < W / 5; i++) { const x = q() * W, z = 7 + q() * 15; g.strokeStyle = mix(L[1], q() > .5 ? L[0] : '#2a6a4a', .3); g.lineWidth = 1.5 + q(); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, h + 2); g.quadraticCurveTo(x + 1, h - z * .6, x + (q() - .5) * 9, h - z); g.stroke(); } });
  return { draw(g, t, items, mx, my, X) {
    sky(g, mx * -2); cl(g, t, W); land(g, mx * 2);
    const n = items.length, z = size(W, n), order = items.map((m, i) => [m, i, ...place(W, h, n, i)]).sort((a, b) => a[3] - b[3]);
    for (const [m, i, x, y] of order) { const p = m.p, H = tall(n, i) * z * (.25 + p * .75), sway = Math.sin(t * .9 + i * 1.9) * 3 * z, on = X.at === m.id, X0 = x + mx * 3; shade(g, X0, y + 1, 11 * z, 3 * z, '#183a2c', .3);
      g.strokeStyle = green[0]; g.lineCap = 'round'; g.lineWidth = 2.7 * z; g.beginPath(); g.moveTo(X0, y); g.quadraticCurveTo(X0 - sway * .5, y - H * .55, X0 + sway, y - H); g.stroke();
      [[-1, .3], [1, .5]].forEach(([d, u]) => { g.save(); g.translate(X0 + sway * u * .4, y - H * u); g.rotate(d * .55 + sway * .01); g.fillStyle = lin(g, 0, 0, d * 15 * z, 0, green[0], green[1]); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 8 * z, -8 * z, d * 16 * z * p, -2 * z); g.quadraticCurveTo(d * 8 * z, 4 * z, 0, 0); g.fill(); g.restore(); });
      if (on) glow(g, X0 + sway, y - H, 46 * z, KIND[m.k][0], .75 + Math.sin(t * 2) * .12); else if (S.dark) glow(g, X0 + sway, y - H, 30 * z, KIND[m.k][0], .3);
      g.save(); g.translate(X0 + sway, y - H); bloom(g, m.k, z * (on ? 1.5 : 1.32), .25 + p * .75, dim, Math.sin(t * .5 + i) * .06); g.restore(); }
    blade(g, mx * 5);
    if (n) [[.3, 0], [.66, 2.4]].forEach(([u, o], i) => { const x = W * u + Math.sin(t * .33 + o) * W * .12, y = h * .5 + Math.sin(t * .8 + o) * 20, w = Math.abs(Math.sin(t * 7 + o)) * .8 + .2, c = dim(['#ffb3cf', '#bfe0ff'][i]); g.save(); g.translate(x, y); g.rotate(Math.sin(t * .5 + o) * .4); [-1, 1].forEach(s => { blob(g, s * 4.5 * w, -2.5, 4.6 * w, 4.6, c); blob(g, s * 3.6 * w, 3, 3.3 * w, 3.3, mix(c, '#ffffff', .4)); }); blob(g, 0, 0, 1, 4.6, tone('#6d4a78')); g.restore(); });
  } };
}
const cap = W => wideW(W) ? 13 : 5, size = (W, n) => { const u = wideW(W) ? 1 : .82; return u * (n <= 3 ? 1.5 : n <= cap(W) ? 1.25 : 1); }, tall = (n, i) => 48 + (i * 37 % 19);
/** น้อยดอกอยู่กลางทุ่ง เยอะแล้วเรียงเป็นสองสามแถวตามระยะ */
function place(W, h, n, i) { const R = Math.min(3, Math.ceil(n / cap(W))), r = i % R, in_ = Math.ceil((n - r) / R), j = Math.floor(i / R), a = wideW(W) ? 70 : 30, step = Math.min((wideW(W) ? 118 : 78) * (R > 1 ? 1.45 : 1), (W - a * 2) / in_), x = W / 2 + (j - (in_ - 1) / 2) * step + (R > 1 ? (r - (R - 1) / 2) * step * .3 : 0) + ((i * 53) % 13 - 6); return [x, h - 16 - (R - 1 - r) * 32 - (i * 29 % 9)]; }
export const LIMIT = W => cap(W) * 3;
make.spots = (W, h) => (n, i) => { const [x, y] = place(W, h, n, i), z = size(W, n); return [x, y - tall(n, i) * z, z, y]; };

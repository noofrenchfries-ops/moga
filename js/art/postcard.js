// โปสการ์ดของหนึ่งวัน: ฟ้าจากอารมณ์ ดอกไม้จากเรื่องที่ทำ หิ่งห้อยจากเรื่องดี ๆ ต้นไม้ตามฤดู วิวเปลี่ยนไปตามวันที่ (320 x 240)
import { PAD, TAU, stage, rng, mix, fade, lin, rad, plate, sprite, blob, shade, sun, cloud, ridge, under, grass, tree, pine, tuft, floret } from './kit.js';
import { KIND } from './blooms.js';
import { seasonOf } from './season.js';

export const PW = 320, PH = 240;
/** อารมณ์ → แสงของวัน */
const MOOD = {
  great: { sky: ['#5fb4f2', '#a9dcfb', '#f1f9ee'], orb: [.76, 46, '#ffe27a'], hill: ['#a3cbe8', '#86bfcf'], land: ['#c3ea86', '#74c46f', '#3f9c5c'], water: ['#d8f2fb', '#68bbe4'], haze: '#f3fbf2', cl: ['#ffffff', '#b3d6ef'], n: 2 },
  good: { sky: ['#8fb6ea', '#ffcbb4', '#ffeccd'], orb: [.7, 104, '#ffc27e'], hill: ['#c3b0d6', '#b3b6cc'], land: ['#dce89b', '#97c97f', '#5a9f6c'], water: ['#ffe0c4', '#9fbfe0'], haze: '#ffe6cf', cl: ['#fffaf4', '#f0b9b0'], n: 3 },
  ok: { sky: ['#a7d5e6', '#d5ecec', '#f7f7ea'], orb: [.3, 62, '#fff0b8'], hill: ['#a9cfd3', '#93c4bd'], land: ['#c4e6a8', '#82c592', '#4c9b7a'], water: ['#e6f6f1', '#8fcbd0'], haze: '#f0f8f0', cl: ['#ffffff', '#c3dbe0'], n: 4 },
  tired: { sky: ['#7583b8', '#a9b5da', '#d9dfee'], orb: null, hill: ['#8e9bc6', '#7f9ab0'], land: ['#a9cdb0', '#6aa58e', '#417a70'], water: ['#d3dcee', '#8294c4'], haze: '#d5ddee', cl: ['#dfe4f4', '#8f9ac6'], n: 6, rain: 1 },
  stressed: { sky: ['#5b4f97', '#c078ab', '#ffb394'], orb: [.22, 122, '#ffa06a'], hill: ['#8f73b0', '#73659c'], land: ['#a4b088', '#648d7c', '#385f68'], water: ['#ffc2a4', '#8a70b2'], haze: '#ffb7a0', cl: ['#ffd0c4', '#8f64a4'], n: 5, wind: 1 },
  quiet: { sky: ['#c3bfe4', '#ead9ec', '#fbf1ea'], orb: [.62, 78, '#fff0d8'], hill: ['#c6bfe0', '#b4c2d2'], land: ['#d3e4bf', '#a3cba6', '#74a88e'], water: ['#f3e9f2', '#b9c6e2'], haze: '#f8eef2', cl: ['#ffffff', '#d3c6e2'], n: 2 },
};
const LEAF = { cool: ['#c55f8d', '#ea8fb2', '#ffbcd2', '#ffe8f0'], hot: ['#c4861f', '#eeb02c', '#ffd458', '#fff1a2'], rain: ['#3f9a68', '#62b96f', '#98d67c', '#d3f09c'] };

/** ตำแหน่งดอกไม้ กระจายจากไกลมาใกล้ เว้นที่ให้ Moga ทางซ้าย */
function spots(n, r) { const cols = Math.ceil(n / 2), out = []; for (let i = 0; i < n; i++) { const back = i % 2, u = (Math.floor(i / 2) + (back ? .5 : 0) + .5) / (cols + .5); out.push([104 + u * 204 + (r() - .5) * 10, (back ? 194 : 216) + (r() - .5) * 9, back ? .72 : 1]); } return n === 1 ? [[212, 210, 1.15]] : out; }

/** p = { mood, month, seed, flowers: [{ c, kind }], flies: [0-5] } คืนฉากที่วาดซ้ำได้ (t = วินาที) */
export function make({ W, k, p }) {
  stage(PH); const M = MOOD[p.mood] || MOOD.quiet, r = rng(p.seed * 7 + 11), kind = seasonOf(p.month), wash = p.mood === 'tired' ? .22 : p.mood === 'stressed' ? .24 : p.mood === 'quiet' ? .16 : 0, tone = c => mix(c, mix(M.sky[0], '#ffffff', p.mood === 'quiet' ? .4 : 0), wash), T = LEAF[kind].map(tone), view = p.seed % 4, L = M.land;
  const near = (() => { const a = r() * TAU, b = 5 + r() * 5; return x => 176 + Math.sin(x * .012 + a) * b + Math.sin(x * .03 + a) * 1.600; })(), far = ridge(p.seed + 3, 118, view === 1 ? 24 : 11, .64), mid = ridge(p.seed + 9, 136, 7, .58);
  const back = plate(W, k, g => {
    g.fillStyle = lin(g, 0, 0, 0, 160, ...M.sky); g.fillRect(-PAD, -PAD, W + PAD * 2, PH + PAD * 2); if (M.orb) sun(g, W * M.orb[0], M.orb[1], 13, M.orb[2]);
    under(g, W, far, lin(g, 0, 90, 0, 160, M.hill[0], mix(M.hill[0], M.haze, .7)), 3);
    if (view === 1) for (let x = -10; x < W + 10; x += 2) { const y = far(x), s = Math.max(0, 116 - y) * .5; if (s > 1) { g.fillStyle = fade('#ffffff', .78); g.fillRect(x, y, 2.300, s * (.72 + .2 * Math.sin(x * .19) + .12 * Math.sin(x * .33 + 1))); } }
    for (let i = 0; i < 90; i++) { const x = r() * W, y = far(x) + r() * 22; g.strokeStyle = fade(mix(M.hill[0], '#ffffff', .5), .18); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 + r() * 5, y + 7 + r() * 6); g.stroke(); }
    under(g, W, mid, lin(g, 0, 126, 0, 172, mix(M.hill[1], L[1], .25), mix(L[0], M.haze, .5)), 3);
    for (let x = -6; x < W + 6; x += 2.500 + r() * 3) { const z = 2 + r() * 3; blob(g, x, mid(x) + 3 - r() * z, z, z * .9, fade(mix(r() > .72 && kind !== 'rain' ? T[1] : L[2], M.haze, .4 + r() * .2), .95)); }
    g.fillStyle = lin(g, 0, 104, 0, 160, fade(M.haze, 0), fade(M.haze, .55), fade(M.haze, 0)); g.fillRect(-PAD, 104, W + PAD * 2, 56);
    if (view === 0 || view === 3) { g.fillStyle = lin(g, 0, 146, 0, 186, ...M.water); g.fillRect(-PAD, 146, W + PAD * 2, 50); for (let i = 0; i < 46; i++) { const v = r(), y = 149 + v * 32, l = 3 + v * 12; blob(g, r() * W, y, l, .5 + v * .6, `rgba(255,255,255,${.2 + r() * .4})`); } if (M.orb) for (let i = 0; i < 16; i++) { const v = i / 16; blob(g, W * M.orb[0] + (r() - .5) * 16 * (1 + v), 149 + v * 30, 4 + v * 9, .7 + v * .6, fade('#fff8dc', .55)); } if (view === 3) boat(g, W * (.4 + r() * .25), 163); }
    else { const h = x => mid(x) * .4 + 92; under(g, W, h, lin(g, 0, 142, 0, 190, mix(L[0], M.haze, .3), mix(L[1], M.haze, .12))); grass(g, W, h, 184, 260, [L[1], L[0]], r, [1.500, 4], .5); if (view === 2) windmill(g, W * (.56 + r() * .2), h(W * .66) + 3); }
  });
  function boat(g, x, y) { shade(g, x, y + 4, 17, 3, '#24406a', .35); g.fillStyle = tone('#c98a63'); g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.quadraticCurveTo(x + 9, y + 6, x, y + 6); g.quadraticCurveTo(x - 9, y + 6, x - 14, y); g.fill(); g.fillStyle = lin(g, x - 12, 0, x + 13, 0, tone('#ffffff'), tone('#ffd9e2')); g.beginPath(); g.moveTo(x + 1, y - 27); g.quadraticCurveTo(x + 15, y - 12, x + 13, y - 3); g.lineTo(x + 1, y - 3); g.fill(); g.beginPath(); g.moveTo(x - 2, y - 23); g.quadraticCurveTo(x - 10, y - 10, x - 11, y - 3); g.lineTo(x - 2, y - 3); g.fill(); g.strokeStyle = tone('#8a5c4a'); g.lineWidth = 1.300; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 29); g.stroke(); }
  function windmill(g, x, y) { shade(g, x + 3, y, 18, 3.500, '#24403a', .35); g.fillStyle = lin(g, x - 9, 0, x + 10, 0, tone('#fff8ee'), tone('#f3dccb')); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 5.500, y - 32); g.lineTo(x + 5.500, y - 32); g.lineTo(x + 9, y); g.fill(); g.fillStyle = tone('#f58fa0'); g.beginPath(); g.moveTo(x - 8, y - 31); g.quadraticCurveTo(x, y - 47, x + 8, y - 31); g.fill(); g.fillStyle = tone('#a96b58'); g.fillRect(x - 2.500, y - 8, 5, 8); g.save(); g.translate(x, y - 34); g.rotate(p.seed % 7 * .2); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = fade(tone('#ffffff'), .92); g.fillRect(1, -21, 5, 17); g.strokeStyle = tone('#c8a292'); g.lineWidth = .9; g.strokeRect(1, -21, 5, 17); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -22); g.stroke(); } blob(g, 0, 0, 1.800, 1.800, tone('#a96b58')); g.restore(); }
  const trees = p.seed % 2 ? [[.03, 74], [.955, 62], [.88, 40]] : [[.97, 82], [.045, 50], [.115, 36]];
  const front = plate(W, k, g => {
    trees.forEach(([a, h], i) => (view === 1 && i === 2 ? pine(g, W * a, near(W * a) + 4, h * 1.200, [L[2], mix(L[2], L[1], .5), L[1]], r) : tree(g, W * a, near(W * a) + 5, h, T, r)));
    under(g, W, near, lin(g, 0, 172, 0, 244, ...L)); grass(g, W, near, PH + 4, W * 3, [L[1], L[0], L[2], mix(L[0], '#fffbd0', .4)], r, [2.500, 9], .55);
    for (let i = 0; i < 46; i++) { const x = r() * W, y = near(x) + 6 + r() * 56, s = .7 + (y - 170) / 70; blob(g, x, y, s * 1.300, s, fade(tone(['#ffffff', '#ffb7cf', '#ffe07c', '#d6b9ff'][r() * 4 | 0]), .85)); }
    for (let i = 0; i < 16; i++) { const x = r() * W, y = near(x) + 8 + r() * 14; blob(g, x, y, 1.800, 1.100, fade(T[1 + i % 3], .8), r() * 3); }
  });
  const edge = plate(W, k, g => { for (let x = -6; x < W + 8; x += 9) { const e = Math.min(x, W - x) / W; tuft(g, x, PH + 5, 9 + r() * 7 + Math.max(0, .1 - e) * 190, 5, [mix(L[2], '#143048', .28), L[2], L[1]], r); } [.03, .08, .93, .975].forEach((a, i) => floret(g, W * a, PH - 14 - r() * 20, 5.500, tone(['#ffa9c6', '#ffffff', '#ffd95c', '#d6adff'][(i + p.seed) % 4]), r, 6)); });
  const head = {}, at = spots(Math.min(12, p.flowers.length), r), order = at.map((_, i) => i).sort((a, b) => at[a][1] - at[b][1]);
  const cl = [cloud(k, p.seed % 9 + 2, ...M.cl, .96), cloud(k, p.seed % 5 + 14, ...M.cl, .9)], sky = [...Array(M.n)].map((_, i) => [r(), 26 + r() * 48 + (M.rain ? -8 : 0), (.4 + r() * .34) * (M.rain ? 1.500 : 1), 1 + r()]);
  const drift = [...Array(M.wind ? 26 : 10)].map(() => [r() * W, r() * PH, r() * TAU, .6 + r() * .7]), fl = p.flies.slice(0, 9).map((n, i) => [96 + ((i * 83 + r() * 40) % 200), 128 + (i * 29 + r() * 14) % 44, n, r() * TAU]);
  return { draw(g, t, items, mx = 0) {
    back(g, mx * -1.500); sky.forEach(([a, y, s, v], i) => cl[i % 2](g, (W * a + t * v + 100) % (W + 200) - 100, y, s)); front(g, mx * 2);
    order.forEach(i => { const [x, y, s] = at[i], f = p.flowers[i], h = (34 + (i * 7 % 3) * 6) * s, sw = Math.sin(t * .9 + i * 1.300) * (M.wind ? 4 : 1.800) + (M.wind ? 5 : 0), X = x + sw, Y = y - h, n = f.kind % 3; shade(g, x + 4, y + 1, 13 * s, 3 * s, '#143048', .35);
      g.lineCap = 'round'; g.strokeStyle = mix(L[2], '#1d5a40', .25); g.lineWidth = 2.200 * s; g.beginPath(); g.moveTo(x, y + 2); g.quadraticCurveTo(x - 2, y - h * .5, X, Y); g.stroke(); [[-2.400, .25, 13], [-.75, .4, 12]].forEach(([q, u, l]) => { g.save(); g.translate(x - 1, y - h * u); g.rotate(q); g.fillStyle = lin(g, 0, -3, 0, 3, L[1], L[2]); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * s * .45, -5 * s, l * s, 0); g.quadraticCurveTo(l * s * .45, 4 * s, 0, 0); g.fill(); g.restore(); });
      (head[n + f.c] ||= sprite(48, 48, 24, 26, k * 1.200, q => KIND[n](q, tone(f.c))))(g, X, Y, .8 * s, sw * .02); });
    edge(g, mx * 3);
    fl.forEach(([x, y, n, a], i) => { const X = x + Math.sin(t * .5 + a) * 7, Y = y + Math.sin(t * .8 + a * 2) * 5, z = .92 + Math.sin(t * 2 + a) * .08, R = (7 + n * 2.200) * z; g.fillStyle = rad(g, X, Y, R, [0, 'rgba(255,240,130,.95)'], [.3, 'rgba(255,226,110,.6)'], [1, 'rgba(255,214,90,0)']); g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); blob(g, X, Y + .6, 1.500 + n * .4, 1.300 + n * .35, '#fffde8'); const e = .8 + n * .07; blob(g, X - .4 * e, Y - 2.600 * e, 1.100 * e, 1.900 * e, '#8a6656', .35); blob(g, X - 2.400 * e, Y - 3.600 * e, 2 * e, 1.050 * e, 'rgba(255,255,255,.85)', .5); blob(g, X + 1.700 * e, Y - 4 * e, 2 * e, 1.050 * e, 'rgba(255,255,255,.85)', -.5); });
    g.lineCap = 'round'; if (M.rain) { for (let i = 0; i < 52; i++) { const z = (i * 37 % 10) / 10, y = (i * 61.700 + t * (170 + z * 150)) % (PH + 30) - 15, x = (i * 83.300 + W * 2 - y * .16) % W; g.strokeStyle = `rgba(236,244,255,${.35 + z * .35})`; g.lineWidth = .8 + z * .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.600, y + 7 + z * 6); g.stroke(); } }
    else drift.forEach(([x, y, a, s], i) => { const v = M.wind ? 34 : 6, X = (x + t * v * s + Math.sin(t * .6 + a) * 10) % (W + 14) - 7, Y = (y + t * (M.wind ? 10 : 7) * s) % (PH + 12) - 6; blob(g, X, Y, 2.500 * s, 1.400 * s, fade(T[1 + i % 3], .9), t * s * (M.wind ? 2 : .8) + a); });
  } };
}

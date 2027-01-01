// ฉากของธีมสไตล์ iOS: วอลเปเปอร์ไล่สี กระจกใส และไอคอน รับข้อมูลและจุดกดชุดเดียวกับฉากสวน
import { PAD, TAU, stage, rng, mix, fade, lin, rad, plate, glow, pop, ridge, under } from '../art/kit.js';
import { wideW } from '../art/tones.js';
import { path } from '../space/art.js';
import { EMO, SPARE } from './emoji.js';
import { make as meadow } from '../art/meadow.js';
import { make as pond } from '../art/pond.js';
import { make as forest } from '../art/forest.js';
import { make as village } from '../art/village.js';
import { make as peaks } from '../art/peaks.js';
import { make as nightsky } from '../art/nightsky.js';
import { make as street } from '../art/street.js';
import { ROAD } from '../art/season.js';
import { BIGTREE } from '../art/bigtree.js';
import { make as keep, alone } from '../art/keep.js';
import { WAIT } from '../art/wait.js';
import { make as card, PH } from '../art/postcard.js';
import { make as pride, bloom } from '../art/pride.js';

const PAL = {
  dawn: { sky: ['#7a97e8', '#c3a6ee', '#ffbfd0', '#ffe2ba'], cloud: '#fff3f0', shade: '#cf8fc4', sun: '#fff1cf', mt: ['#d6a9de', '#ab8cd8', '#8076c6'], sea: ['#ffd2c6', '#a48fe2'], veil: 'rgba(70,60,150,.4)', dark: false },
  day: { sky: ['#3f7fe6', '#86b1fb', '#c8bdfa', '#ffd3df'], cloud: '#fffafd', shade: '#ab98e2', sun: '#fff6de', mt: ['#aeb0f0', '#8596e2', '#5f7acc'], sea: ['#c3c4fb', '#5684dc'], veil: 'rgba(30,60,160,.42)', dark: false },
  dusk: { sky: ['#3a3a8e', '#8a55b4', '#f07f9e', '#ffc48c'], cloud: '#ffb3bd', shade: '#74429c', sun: '#ffe3a8', mt: ['#9a60b4', '#66489e', '#3f377e'], sea: ['#f0929e', '#50409a'], veil: 'rgba(40,20,90,.36)', dark: true },
  night: { sky: ['#0b1034', '#1d2864', '#443f98', '#8c66bc'], cloud: '#8485d6', shade: '#1d2359', sun: '#e4dfff', mt: ['#4c499e', '#31367e', '#1d2359'], sea: ['#6a60b4', '#181e50'], veil: 'rgba(8,10,40,.36)', dark: true },
};
const FONT = '-apple-system,Anuphan,"Noto Sans Thai",sans-serif', OK = '#34c759';
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
/** ตัวอักษรในภาพ */
const say = (g, s, x, y, z, c = '#fff', w = 600, a = 'center') => { g.font = `${w} ${z}px ${FONT}`; g.textAlign = a; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
const drop = (g, on) => { const k = g.getTransform().a; g.shadowColor = on ? 'rgba(10,14,50,.28)' : 'transparent'; g.shadowBlur = on ? 12 * k : 0; g.shadowOffsetY = on ? 4 * k : 0; };
/** แผ่นกระจกฝ้า */
function frost(g, x, y, w, h, r, a = .26) { g.save(); drop(g, 1); box(g, x, y, w, h, r); g.fillStyle = `rgba(255,255,255,${a})`; g.fill(); drop(g, 0); box(g, x + .6, y + .6, w - 1.2, h - 1.2, r); g.lineWidth = 1.2; g.strokeStyle = lin(g, x, y, x + w * .4, y + h, 'rgba(255,255,255,.75)', 'rgba(255,255,255,.12)', 'rgba(255,255,255,.38)'); g.stroke(); g.restore(); }
/** สัญลักษณ์เส้นเรียบ อยู่ในกรอบ -10 ถึง 10 */
const GL = [
  g => { [-5, 0, 5].forEach(y => { g.moveTo(-3.5, y); g.lineTo(8, y); g.moveTo(-8, y); g.lineTo(-7.8, y); }); },
  g => { g.arc(0, 0, 3.8, 0, TAU); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.moveTo(Math.cos(a) * 6.8, Math.sin(a) * 6.8); g.lineTo(Math.cos(a) * 8.8, Math.sin(a) * 8.8); } },
  g => { g.moveTo(0, 8); g.bezierCurveTo(-14, -1, -7, -11, 0, -4.500); g.bezierCurveTo(7, -11, 14, -1, 0, 8); },
  g => { g.moveTo(0, 7); g.lineTo(0, -5); g.quadraticCurveTo(-4, -8, -9, -6.500); g.lineTo(-9, 5.500); g.quadraticCurveTo(-4, 4, 0, 7); g.quadraticCurveTo(4, 4, 9, 5.500); g.lineTo(9, -6.500); g.quadraticCurveTo(4, -8, 0, -5); },
  g => { g.arc(0, 0, 8.500, 0, TAU); g.moveTo(0, -4.800); g.lineTo(0, 0); g.lineTo(3.800, 2.500); },
  g => { for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU - TAU / 4, r = i % 2 ? 4.200 : 9; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } },
  g => { g.moveTo(0, -9); g.bezierCurveTo(9, 0, 6.500, 8.500, 0, 8.500); g.bezierCurveTo(-6.500, 8.500, -9, 0, 0, -9); },
];
const glyph = (g, i, x, y, s, c, w = 2) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); GL[((i % GL.length) + GL.length) % GL.length](g); g.stroke(); g.restore(); };
const tick = (g, x, y, s, c = '#fff', w = 2.4) => { g.save(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w * s; path(g, [[x - 3.800 * s, y + .3 * s], [x - 1 * s, y + 3 * s], [x + 4 * s, y - 3 * s]]); g.stroke(); g.restore(); };
const badge = (g, x, y, r, c = OK) => { g.beginPath(); g.arc(x, y, r + 1.600, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); tick(g, x, y, r / 7.500); };
const tuned = {}; const tune = (c, L, dh) => tuned[c + L] ??= (() => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (d < .06) return mix(c, '#5a6080', 1 - L); let h = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); if (h > 30 && h < 62) h = 42 - dh; else h += dh * (h > 180 && h < 330 ? 1 : -.6); const S = .9, a = S * Math.min(L, 1 - L), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; })();
const vivid = c => tune(c, .64, 0), deep = c => tune(c, .53, -4);
/** ไอคอนแอป (x, y = กลาง): อิโมจิของหมวดบนแผ่นขาว เสร็จแล้วแผ่นเต็มสีมีเครื่องหมายถูก */
function app(g, x, y, s, c, p, i, mark = true, e = '') {
  const r = s / 2, q = pop(Math.min(1, p)); g.save(); drop(g, 1); box(g, x - r, y - r, s, s, s * .26); g.fillStyle = lin(g, 0, y - r, 0, y + r, 'rgba(255,255,255,.97)', 'rgba(243,244,250,.92)'); g.fill(); drop(g, 0);
  if (p > .01) { g.globalAlpha *= Math.min(1, p); box(g, x - r, y - r, s, s, s * .26); g.fillStyle = lin(g, 0, y - r, 0, y + r, mix(c, '#ffffff', .42), mix(vivid(c), '#ffffff', .1)); g.fill(); } g.restore();
  emo(g, e || SPARE[((i % 7) + 7) % 7], x, y, s * .56); if (p > .5 && mark) badge(g, x + r - s * .06, y - r + s * .06, s * .15 * Math.max(.4, q));
}
/** โฟลเดอร์ชมพู (x, y = กลาง) */
function folder(g, x, y, w) { const h = w * .76, a = x - w / 2, b = y - h / 2; g.save(); drop(g, 1); g.fillStyle = '#eeb0c6'; g.beginPath(); g.roundRect(a, b, w * .46, h * .4, w * .08); g.fill(); drop(g, 0); g.beginPath(); g.roundRect(a, b + h * .13, w, h * .5, w * .08); g.fill(); g.fillStyle = lin(g, 0, b, 0, b + h, '#ffe0ea', '#f9cbdb'); g.beginPath(); g.roundRect(a, b + h * .24, w, h * .76, w * .08); g.fill(); g.restore(); }
const ring = (g, x, y, r, w, c, p, bg = 'rgba(255,255,255,.28)') => { g.save(); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = bg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); if (p > .005) { g.strokeStyle = lin(g, x - r, y - r, x + r, y + r, mix(c, '#ffffff', .35), c); g.beginPath(); g.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, p)); g.stroke(); } g.restore(); };
const emo = (g, e, x, y, z) => { g.save(); g.font = `${z}px ${EMO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(e, x, y + z * .06); g.restore(); };
/** ก้อนฟุ้งวาดไว้ครั้งเดียวแล้วประทับซ้ำ: ไล่สีซ้อนกันสด ๆ หลายสิบชั้นจะเห็นเป็นลายตาราง */
const soft = {}; const dab = (c, mid) => soft[c + mid] ||= (() => { const q = document.createElement('canvas'); q.width = q.height = 128; const g = q.getContext('2d'); g.fillStyle = rad(g, 64, 64, 63, [0, fade(c, 1)], [.5, fade(c, mid)], [1, fade(c, 0)]); g.fillRect(0, 0, 128, 128); return q; })();
/** เมฆนุ่มเหมือนภาพถ่าย: ประทับก้อนฟุ้งซ้อนกันจากเงาไปหาแสง */
function puffs(g, x, y, w, h, r, S, a) {
  const N = 90, at = [...Array(N)].map(() => { const u = r() * 2 - 1, top = Math.pow(1 - u * u, .7) * (.62 + .38 * Math.sin(u * 5 + x)); return [x + u * w * .5, y - r() * top * h, (.1 + r() * .13) * w * (1.100 - Math.abs(u) * .55)]; }), low = dab(S.shade, .5), top = dab(S.cloud, .47);
  g.save(); g.imageSmoothingQuality = 'high'; g.globalAlpha = .2 * a; at.forEach(([m, b, q]) => g.drawImage(low, m - q, b - q * .6, q * 2, q * 2)); g.globalAlpha = .34 * a; at.forEach(([m, b, q]) => { const z = q * .8; g.drawImage(top, m - z * 1.100, b - z * 1.150, z * 2, z * 2); }); g.restore();
}
/** วอลเปเปอร์: ฟ้าไล่สี แสงอาทิตย์หรือพระจันทร์ เมฆ ทิวเขาซ้อนชั้น และผิวน้ำสะท้อนแสง */
function wall({ W, h, k, time }, seed = 1, calm = 0) {
  stage(h); const S = PAL[time] || PAL.night, r = rng(seed * 31 + 7), w = wideW(W), sx = W * (w ? .66 + r() * .16 : .74), H = h * .77, small = document.createElement('canvas'), sw = Math.max(24, Math.round(W / 9)), sh = Math.max(10, Math.round(h / 9)), full = document.createElement('canvas');
  full.width = Math.max(1, Math.round(W * k)); full.height = Math.max(1, Math.round(h * k)); const paint = g => { g.scale(full.width / W, full.height / h); g.lineCap = g.lineJoin = 'round'; g.fillStyle = lin(g, 0, 0, 0, H, ...S.sky); g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2);
    if (time === 'night') for (let i = 0; i < W * h / 1500; i++) { g.fillStyle = `rgba(255,255,255,${.25 + r() * .6})`; g.beginPath(); g.arc(r() * W, r() * H * .75, .35 + r() * .9, 0, TAU); g.fill(); }
    glow(g, sx, H - h * .13, h * 1.100, S.sun, S.dark ? .4 : .55); glow(g, sx, H - h * .13, h * .42, '#ffffff', .4);
    const n = w ? 6 : 4; for (let i = 0; i < n; i++) { const u = (i + .3 + r() * .5) / n, low = i % 2, cw = h * (low ? 1.250 : .8) * (.8 + r() * .5); puffs(g, W * u, h * (low ? .74 : .34 + r() * .18), cw, cw * .4, r, S, (low ? .95 : .8) * (u < .3 && w ? .5 : 1) * (1 - calm * .5)); }
    if (S.dark && calm !== .5) { const R = h * .075; g.fillStyle = rad(g, sx - R * .3, H - h * .4 - R * .3, R * 1.600, '#ffffff', S.sun); g.beginPath(); g.arc(sx, H - h * .4, R, 0, TAU); g.fill(); }
    S.mt.forEach((c, i) => { const y = H - h * (.105 - i * .042), f = ridge(seed + i * 5, y, h * (.036 - i * .009), .62); under(g, W, f, lin(g, 0, y - h * .08, 0, H + 4, mix(c, S.sky[3], .12), mix(c, S.sky[3], .5 - i * .12))); });
    g.fillStyle = lin(g, 0, H, 0, h, ...S.sea); g.fillRect(-PAD, H, W + PAD * 2, h - H + PAD); g.fillStyle = lin(g, 0, H, 0, H + h * .05, 'rgba(255,255,255,.45)', 'rgba(255,255,255,0)'); g.fillRect(-PAD, H, W + PAD * 2, h * .05);
    for (let i = 0; i < (w ? 90 : 46); i++) { const u = r(), y = H + 1 + Math.pow(r(), 1.300) * (h - H), near = i % 3, x = near ? sx + (r() - .5) * h * (.2 + (y - H) / (h - H) * .7) : u * W, l = (3 + r() * 14) * (.5 + (y - H) / (h - H)); g.fillStyle = fade(near ? S.sun : '#ffffff', near ? .5 : .2); g.beginPath(); g.ellipse(x, y, l, .5 + (y - H) / (h - H) * .8, 0, 0, TAU); g.fill(); }
    g.fillStyle = lin(g, 0, 0, W * (w ? .46 : 1), 0, S.veil, fade(S.sky[0], 0)); g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2);
  }; paint(full.getContext('2d'));
  { // ภาพเบลอสำหรับแผ่นแก้ว: ย่อ เกลี่ยหลายรอบ แล้วขยายกลับสองจังหวะ จะได้ไม่เป็นเหลี่ยม
    const a = document.createElement('canvas'), b = document.createElement('canvas'), p = a.getContext('2d'), q = b.getContext('2d'); a.width = b.width = sw; a.height = b.height = sh; p.imageSmoothingQuality = 'high'; p.drawImage(full, 0, 0, sw, sh);
    for (const d of [1, 2, 3, 2]) { q.globalAlpha = 1; q.drawImage(a, 0, 0); [[d, 0], [-d, 0], [0, d], [0, -d], [d, d], [-d, -d], [d, -d], [-d, d]].forEach(([x, y], i) => { q.globalAlpha = 1 / (i + 2); q.drawImage(a, x, y); }); p.drawImage(b, 0, 0); }
    small.width = sw * 4; small.height = sh * 4; const m = small.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(a, 0, 0, small.width, small.height); }
  const back = g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(full, 0, 0); g.restore(); };
  const orbs = [...Array(w ? 9 : 5)].map(() => [r() * W, r() * h, 3 + r() * 9, r() * 9, r()]);
  return { S, dark: S.dark, w, sky(g, t) { back(g, 0); orbs.forEach(([x, y, q, a, u]) => glow(g, x + Math.sin(t * .16 + a) * 22, y - Math.sin(t * .2 + a * 2) * 10, q * 2.600, ['#ffffff', '#ffd3ef', '#bfe4ff'][Math.floor(u * 3)], .16 + Math.max(0, Math.sin(t * .6 + a)) * .3)); },
    /** แผ่นแก้วฝ้า: เบลอฉากด้านหลังจริง ๆ แล้วใส่ขอบสะท้อนแสงกับประกายรุ้ง */
    glass(g, x, y, a, b, q = 26) { if (a < 20) return; g.save(); drop(g, 1); g.shadowBlur *= 1.800; box(g, x, y, a, b, q); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); drop(g, 0); g.save(); box(g, x, y, a, b, q); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, h); g.fillStyle = lin(g, x, y, x + a * .5, y + b, `rgba(255,255,255,${S.dark ? .24 : .42})`, `rgba(255,255,255,${S.dark ? .08 : .16})`); g.fillRect(x, y, a, b); g.restore();
      g.lineWidth = 1.100; [['rgba(120,230,255,.55)', -.6], ['rgba(255,140,215,.5)', .6]].forEach(([c, d]) => { box(g, x + 2.200 + d, y + 2.200 + d, a - 4.400, b - 4.400, q - 2); g.strokeStyle = c; g.stroke(); }); box(g, x + .7, y + .7, a - 1.400, b - 1.400, q); g.lineWidth = 1.500; g.strokeStyle = lin(g, x, y, x + a, y + b, 'rgba(255,255,255,.95)', 'rgba(255,255,255,.3)', 'rgba(255,255,255,.8)'); g.stroke(); g.restore(); },
    /** แผ่นแก้วพอดีกับของที่วางเรียงกัน */
    tray(g, P, side, y, b, q) { if (P.length) { const xs = P.map(p => p[0]), a = Math.max(6, Math.min(...xs) - side), z = Math.min(W - 6, Math.max(...xs) + side); this.glass(g, a, y, z - a, b, q); } } };
}
const pad2 = n => String(n).padStart(2, '0');
/* ---------- โฮม: หน้าจอล็อก เวลาจริง และแถบไอคอน ---------- */
const BAR = 240, homeSpots = (W, wide) => n => { const g = Math.min(wide ? 88 : 54, (W - (wide ? 80 : 44)) / Math.max(1, n)); return [...Array(n)].map((_, i) => [W / 2 + (i - (n - 1) / 2) * g, BAR]); };
export function home(o) {
  const { W, wide } = o, h = 360, C = wall({ ...o, h }, 4, .7), at = homeSpots(W, wide), th = document.documentElement.lang !== 'en', still = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion:reduce)').matches;
  return { draw(g, t, items, mx = 0, my, E = {}) { C.sky(g, t, mx); if (E.deck) return; const n = items.length, P = at(n), d = new Date(), z = wide ? 88 : 50, X = W / 2, ty = wide ? 124 : 172; g.save(); g.shadowColor = 'rgba(10,30,90,.5)'; g.shadowBlur = 22 * g.getTransform().a; if (wide || still) say(g, d.toLocaleDateString(th ? 'th-TH' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), X, still ? ty : ty - z * .74, wide ? 20 : 15, 'rgba(255,255,255,.95)', 500); if (!still) say(g, pad2(d.getHours()) + ':' + pad2(d.getMinutes()), X, ty, z, '#fff', 600); g.restore();
    if (!n) return; const gap = n > 1 ? P[1][0] - P[0][0] : 88, s = Math.min(wide ? 58 : 42, gap * .8), a = P[0][0] - s / 2 - 13, b = P[n - 1][0] + s / 2 + 13; C.glass(g, a, BAR - s / 2 - 12, b - a, s + 24, 26); items.forEach((m, i) => app(g, P[i][0], BAR - (m.p > .5 ? 0 : Math.max(0, Math.sin(t * 1.200 - i * .7)) * 2), s, m.c, m.p, i, true, m.e)); } };
}
home.spots = homeSpots; home.hit = [58, 64, 0];
/* ---------- เป้าหมาย: วงแหวน ---------- */
function rings(o) {
  const { W, h } = o, C = wall(o, 6), at = peaks.spots(W, h); return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); const R0 = Math.min(37, h * .21), y9 = Math.min(at(items.length, 0)[1], h - R0 - 20); C.tray(g, items.map((_, i) => at(items.length, i)), R0 + 24, y9 - R0 - 20, R0 * 2 + 40, 30); items.forEach((m, i) => { const [x] = at(items.length, i), y0 = y9, r = Math.min(37, h * .21), y = Math.min(y0, h - r - 20), c = mix(m.c, '#ff5a7c', .1); g.save(); drop(g, 1); g.beginPath(); g.arc(x, y, r + 11, 0, TAU); g.fillStyle = 'rgba(16,18,54,.5)'; g.fill(); g.restore(); if (m.won) glow(g, x, y, r * 2, c, .5); ring(g, x, y, r, 9, c, m.won ? 1 : m.p, m.p > .01 ? fade(c, .3) : 'rgba(255,255,255,.3)'); m.won ? glyph(g, 5, x, y, 1.500, '#ffe07a', 2.200) : say(g, Math.round(m.p * 100) + '%', x, y + 1, 15, '#fff', 700); }); } };
}
/* ---------- โน้ต ---------- */
const noteSpots = (W, h) => i => { const w = wideW(W), cols = w ? 7 : 4, a = w ? W * .36 + 84 : 92, z = W - (w ? 30 : 12), slot = (w ? [3, 8, 5, 12, 1, 10, 6, 0, 9, 13, 2, 7, 4, 11] : [2, 5, 0, 7, 3, 4, 1, 6])[i % (cols * 2)], c = slot % cols, b = slot >= cols, y0 = w ? .27 : h < 200 ? .3 : .44, y1 = w ? .68 : h < 200 ? .68 : .7; return [a + (c + .5 + (b ? .12 : -.12)) * (z - a) / cols, h * (b ? y1 : y0) + Math.sin(i * 2.700) * 6]; };
function notes(o) {
  const { W, h } = o, C = wall(o, 9), at = noteSpots(W, h); return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); items.filter(m => !m.low).forEach((m, i) => { const [x, y0] = at(i), y = y0 + Math.sin(t * .7 + i * 1.900) * 2, w = 36 + i * 7 % 3 * 5, H = 32; g.save(); g.translate(x, y); g.rotate(Math.sin(i * 2.300) * .05); drop(g, 1); box(g, -w / 2, -H / 2, w, H, 8); g.fillStyle = '#ffffff'; g.fill(); drop(g, 0); g.save(); box(g, -w / 2, -H / 2, w, H, 8); g.clip(); g.fillStyle = vivid(m.c); g.fillRect(-w / 2, -H / 2, w, 9); g.restore(); g.strokeStyle = '#c3c6d6'; g.lineWidth = 2; g.lineCap = 'round'; [[-1, .78], [5, .78], [11, .48]].forEach(([q, u]) => { path(g, [[-w / 2 + 6, q], [-w / 2 + 6 + (w - 12) * u, q]]); g.stroke(); }); g.restore(); });
    const L = items.filter(m => m.low).slice(0, 8), a = W * (C.w ? .36 : .3) + (C.w ? 140 : 60); if (L.length) L.forEach((m, i) => { box(g, a + i * 32 - 10, h - 30, 20, 20, 6); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); glyph(g, 0, a + i * 32, h - 20, .62, '#6a6f94', 2.400); }); } };
}
notes.spots = noteSpots;
/* ---------- กระเป๋าเงิน: บัตรของแต่ละบิล ---------- */
function wallet(o) {
  const { W, h } = o, C = wall(o, 12), at = street.spots(W, h); return { draw(g, t, items, mx = 0, my, X = {}) { C.sky(g, t, mx); C.tray(g, items.map((_, i) => at(items.length, i)), 36, at(1, 0)[1] - 38, 92, 24); items.forEach((m, i) => { const [x, y0] = at(items.length, i), y = y0 + 8 + Math.sin(t * .8 + i) * 1.200, c = vivid(m.c); g.save(); drop(g, 1); box(g, x - 21, y - 28, 42, 56, 9); g.fillStyle = 'rgba(255,255,255,.93)'; g.fill(); drop(g, 0); if (m.p > .01) { g.globalAlpha = Math.min(1, m.p); box(g, x - 21, y - 28, 42, 56, 9); g.fillStyle = lin(g, x - 21, y - 28, x + 21, y + 28, mix(c, '#ffffff', .22), deep(m.c)); g.fill(); g.globalAlpha = 1; } const f = m.p > .5 ? '#ffffff' : deep(m.c); emo(g, m.e || '🧾', x, y - 8, 21); g.strokeStyle = f; g.globalAlpha = .6; g.lineWidth = 2.200; g.lineCap = 'round'; path(g, [[x - 14, y + 13], [x + 12, y + 13]]); g.stroke(); path(g, [[x - 14, y + 19], [x + 2, y + 19]]); g.stroke(); g.restore(); if (m.p > .5) badge(g, x + 19, y - 26, 7.500 * pop(Math.min(1, m.p))); });
    if (h < 180) return; const x = W - 38, y = h - 12, f = X.fill || 0, N = Math.ceil(f * 4 - .01); ['#ff9f0a', '#34c759', '#ff6482', '#40a9ff'].slice(0, N).forEach((c, i) => { box(g, x - 22, y - 44 + i * 6 - (1 - i / 4) * 4, 44, 24, 5); g.fillStyle = lin(g, 0, y - 50, 0, y - 20, mix(c, '#ffffff', .25), c); g.fill(); }); g.save(); drop(g, 1); box(g, x - 27, y - 28, 54, 29, 8); g.fillStyle = lin(g, 0, y - 28, 0, y, '#4a4e66', '#23263a'); g.fill(); g.restore(); g.beginPath(); g.arc(x, y - 28, 7, 0, Math.PI); g.fillStyle = '#171a2b'; g.fill(); } };
}
/* ---------- สัปดาห์ และปฏิทิน (แบนเนอร์หัวหน้าเพจอยู่ใน shelf.js) ---------- */
const HUE = ['#5ac8fa', '#ff6b8f', '#ff9f43', '#ffcc2e', '#4fd18b', '#5a8cff', '#a77bf5', '#ff7a6b', '#ffb03a', '#c07bf0', '#48c8d8', '#ff8fb8'];
const road = m => o => { const { W, h } = o, C = wall(o, 30), P = m.spots(W, h), u = Math.min(1, (P[1][0] - P[0][0] - 8) / 42), way = plate(W, o.k, g => { g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y + 4)); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 5; g.stroke(); P.forEach(([x, y]) => frost(g, x - 21 * u, y + 4 - 13 * u, 42 * u, 26 * u, 13 * u, .4)); });
  return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); way(g); items.forEach((q, i) => { if (q.p < .02 || !P[i]) return; const [x, y] = P[i]; g.globalAlpha = Math.min(1, q.p); if (q.now) glow(g, x, y + 4, 44, '#ffffff', .6); box(g, x - 18 * u, y + 4 - 10 * u, 36 * u, 20 * u, 10 * u); g.fillStyle = q.now ? '#ff3b30' : '#fff'; g.fill(); tick(g, x, y + 4, 1.300 * u, q.now ? '#fff' : '#2f7de0'); g.globalAlpha = 1; }); } }; };
const calendar = (W, h) => { const w = wideW(W), g = w ? Math.min(40, (h - 70) / 5) : Math.min(34, (h - 210) / 5, (W - 60) / 7), a = W / 2 - g * 3, b = w ? h / 2 - g * 2 : 168; return n => [...Array(n)].map((_, i) => [a + i % 7 * g, b + Math.floor(i / 7) * g]); };
const grid = () => { const make = o => { const { W, h } = o, C = wall(o, 33, .4), all = calendar(W, h), P = all(31), g0 = P[1][0] - P[0][0], a = P[0][0] - g0 * .75, b = P[6][0] + g0 * .75, c = P[0][1] - g0 * .75, d = P[30][1] + g0 * .75, pane = plate(W, o.k, g => { g.fillStyle = lin(g, W, 0, W * .62, 0, C.dark ? 'rgba(8,10,40,.5)' : 'rgba(20,70,150,.62)', 'rgba(20,70,150,0)'); g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2); });
  return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); pane(g, 0); C.glass(g, a, c, b - a, d - c, 28); items.forEach((q, i) => { const [x, y] = P[i], s = g0 * (q.now ? .94 : .74), e = g0 * .74, p = q.p; if (q.now) glow(g, x, y, g0 * 1.300, '#ffffff', .6 * p); g.save(); box(g, x - e / 2, y - e / 2, e, e, e * .3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); if (p > .02) { const z = s * pop(Math.min(1, p)); g.globalAlpha = Math.min(1, p * 2); box(g, x - z / 2, y - z / 2, z, z, z * .3); g.fillStyle = lin(g, 0, y - z / 2, 0, y + z / 2, mix(HUE[i % 12], '#ffffff', .25), HUE[i % 12]); g.fill(); if (q.now) { g.strokeStyle = '#fff'; g.lineWidth = 2.500; g.stroke(); } } g.globalAlpha = 1; say(g, i + 1, x, y + .5, g0 * .34, '#fff', 600); g.restore(); }); } }; }; make.spots = calendar; return make; };
/* ---------- พัก วันที่รอ โปสการ์ด และของที่ภูมิใจ ---------- */
export const heart = (g, x, y, s, c, a = 1, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.globalAlpha *= a; g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-15, -1.500, -8, -12, 0, -4.800); g.bezierCurveTo(8, -12, 15, -1.500, 0, 8); g.fillStyle = lin(g, 0, -9, 0, 8, mix(c, '#ffffff', .4), c); g.fill(); g.restore(); };
const rest = solo => o => { const { W, h } = o, C = wall({ ...o, time: o.time === 'night' ? 'night' : 'dusk' }, solo ? 36 : 39, .5); return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); if (!solo) return; const u = .5 + Math.sin(t * .75) * .5, x = C.w ? W * .74 : W * .78, y = h * .52, R = Math.min(h * .34, 96); [1, .74, .48].forEach((q, i) => { g.beginPath(); g.arc(x, y, R * q * (.72 + u * .28), 0, TAU); g.fillStyle = `rgba(255,255,255,${.12 + i * .08})`; g.fill(); }); } }; };
const TRIP = { trip: '#40a9ff', cake: '#ff7aa8', party: '#a77bf5' };
const waitFor = kind => o => { const { W, h } = o, C = wall(o, 42), s = Math.min(92, h * .46), x = C.w ? W * .62 : W * .6, y = h - s / 2 - 34; return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); const Y = y + Math.sin(t * .9) * 2, c = TRIP[kind] || '#ffb03a'; g.save(); drop(g, 1); box(g, x - s / 2, Y - s / 2, s, s, s * .26); g.fillStyle = lin(g, 0, Y - s / 2, 0, Y + s / 2, mix(c, '#ffffff', .35), c); g.fill(); drop(g, 0); g.translate(x, Y); g.scale(s / 62, s / 62); g.fillStyle = '#fff';
  if (kind === 'trip') { box(g, -17, -9, 34, 26, 6); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3.500; box(g, -8, -17, 16, 12, 4); g.stroke(); g.fillStyle = c; g.fillRect(-10, -9, 2.500, 26); g.fillRect(7.500, -9, 2.500, 26); }
  else if (kind === 'cake') { box(g, -18, -1, 36, 18, 5); g.fill(); g.strokeStyle = c; g.lineWidth = 2.600; g.beginPath(); g.moveTo(-18, 7); for (let i = 0; i < 6; i++) g.quadraticCurveTo(-15 + i * 6, i % 2 ? 3 : 11, -12 + i * 6, 7); g.stroke(); [-9, 0, 9].forEach(d => { g.fillStyle = '#fff'; g.fillRect(d - 1.300, -11, 2.600, 10); g.beginPath(); g.ellipse(d, -15, 2, 3.300, 0, 0, TAU); g.fillStyle = '#ffe07a'; g.fill(); }); }
  else if (kind === 'party') { [[-10, -2, .85], [10, -6, 1]].forEach(([a, b, q]) => { g.beginPath(); g.ellipse(a, b - 4, 9 * q, 11 * q, 0, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.800; g.beginPath(); g.moveTo(a, b + 7 * q); g.quadraticCurveTo(a * .6, b + 14, 0, 20); g.stroke(); }); }
  else { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, r = i % 2 ? 9 : 19; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fill(); } g.restore(); } }; };
const DAY = { great: 'day', good: 'dawn', ok: 'day', tired: 'night', stressed: 'dusk', quiet: 'dawn' };
function post({ W, k, p }) { const C = wall({ W, h: PH, k, time: DAY[p.mood] || 'night' }, p.seed % 40 + 1), n = Math.min(12, p.flowers.length), cols = Math.min(6, n), s = 30, r = rng(p.seed + 2), fl = p.flies.slice(0, 9).map((f, i) => [90 + (i * 83 + r() * 40) % 200, 88 + (i * 29 + r() * 14) % 58, f, r() * 6]); return { draw(g, t, items, mx = 0) { C.sky(g, t, mx); fl.forEach(([x, y, f, a]) => heart(g, x, y + Math.sin(t * .8 + a) * 3, .8 + f * .12, '#ff5f8a', .95, Math.sin(a) * .2)); for (let i = 0; i < n; i++) { const row = Math.floor(i / 6), m = Math.min(6, n - row * 6), x = 208 + (i % 6 - (m - 1) / 2) * 36; app(g, x, PH - 32 - (Math.ceil(n / 6) - 1 - row) * 36, s, p.flowers[i].c, 1, i, false); } } }; }
/** สามแบบของสามคำถาม: หัวใจ เหรียญ และดาว */
export function gem(g, k, s, o, tone, spin = 0) { g.save(); g.rotate(spin); const c = ['#ff5f8a', '#a77bf5', '#ffb52e'][k]; if (k === 0) heart(g, 0, 1 * s, 1.450 * s * o, c); else if (k === 1) { const r = 13 * s * o; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = lin(g, 0, -r, 0, r, mix(c, '#ffffff', .4), c); g.fill(); g.beginPath(); g.arc(0, 0, r * .72, 0, TAU); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.400 * s; g.stroke(); tick(g, 0, 0, 1.300 * s * o); } else { const r = 14.500 * s * o; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - TAU / 4, q = i % 2 ? r * .5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 3 * s; g.strokeStyle = g.fillStyle = lin(g, 0, -r, 0, r, mix(c, '#ffffff', .4), c); g.stroke(); g.fill(); } g.restore(); }
function mine(o) { const { W, h } = o, C = wall(o, 45), at = pride.spots(W, h); return { draw(g, t, items, mx = 0, my, X = {}) { C.sky(g, t, mx); const n = items.length; items.map((m, i) => [m, i, at(n, i)]).sort((a, b) => a[2][3] - b[2][3]).forEach(([m, i, [x, y0, z]]) => { const on = X.at === m.id, s = (on ? 52 : 44) * z * (.4 + m.p * .6), y = y0 + Math.sin(t * .8 + i * 1.700) * 1.500; if (on) glow(g, x, y, 56 * z, '#ffffff', .7); g.save(); drop(g, 1); box(g, x - s / 2, y - s / 2, s, s, s * .27); g.fillStyle = 'rgba(255,255,255,.93)'; g.fill(); g.restore(); g.save(); g.translate(x, y); gem(g, m.k, s / 46, .25 + m.p * .75); g.restore(); }); } }; }

/* ให้ shelf.js ใช้ต่อ */
export { wall, app, folder, ring, emo, box, say, drop, vivid, deep, badge, glyph, tick, OK, HUE };

export const PAIRS = new Map([[meadow, home], [pond, home], [forest, home], [village, home], [peaks, rings], [nightsky, notes], [street, wallet], [keep, rest(0)], [alone, rest(1)], [card, post], [pride, mine], [bloom, gem]]);
for (const m of Object.values(ROAD)) PAIRS.set(m, road(m)); for (const m of Object.values(BIGTREE)) PAIRS.set(m, grid()); for (const [k, m] of Object.entries(WAIT)) PAIRS.set(m, waitFor(k));

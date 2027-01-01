// ชุดเครื่องมือวาดฉาก: สี แสง เมฆ ต้นไม้ หญ้า วาดครั้งเดียวเก็บเป็นแผ่น แล้วขยับเฉพาะชิ้นที่ต้องขยับ
export let H = 360; export const PAD = 18, stage = h => { H = h; }; // ความสูงของฉากในหน่วยวาด และขอบเผื่อไว้ให้ชั้นภาพเลื่อนได้
export const TAU = Math.PI * 2;
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const fade = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
export const lin = (g, x0, y0, x1, y1, ...s) => { const l = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (s.length - 1), c)); return l; };
export const rad = (g, x, y, r, ...s) => { const l = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => Array.isArray(c) ? l.addColorStop(c[0], c[1]) : l.addColorStop(i / (s.length - 1), c)); return l; };
export const ease = t => t * t * (3 - 2 * t), pop = t => { const u = t - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };

export const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
/** แผ่นภาพเต็มฉาก มีขอบเผื่อ */
export function plate(W, k, paint) { const h = H, c = sheet((W + PAD * 2) * k, (h + PAD * 2) * k), g = c.getContext('2d'); g.scale(k, k); g.translate(PAD, PAD); g.lineCap = 'round'; g.lineJoin = 'round'; paint(g); return (to, dx = 0, dy = 0) => to.drawImage(c, dx - PAD, dy - PAD, W + PAD * 2, h + PAD * 2); }
/** ชิ้นเล็กที่ใช้ซ้ำ จุดหมุนอยู่ที่ (ox, oy) */
export function sprite(w, h, ox, oy, k, paint) { const c = sheet(w * k, h * k), g = c.getContext('2d'); g.scale(k, k); g.translate(ox, oy); g.lineCap = 'round'; g.lineJoin = 'round'; paint(g); return (to, x, y, s = 1, r = 0, sx = 1) => { to.save(); to.translate(x, y); if (r) to.rotate(r); to.scale(s * sx, s); to.drawImage(c, -ox, -oy, w, h); to.restore(); }; }
const glows = {};
export function glow(g, x, y, r, c, a = 1) { // ดวงแสงฟุ้ง วาดทับแบบเพิ่มแสง
  const s = glows[c] ||= (() => { const m = sheet(128, 128), q = m.getContext('2d'); q.fillStyle = rad(q, 64, 64, 64, [0, fade(c, 1)], [.18, fade(c, .62)], [.45, fade(c, .2)], [1, fade(c, 0)]); q.fillRect(0, 0, 128, 128); return m; })();
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.restore();
}
export const blob = (g, x, y, rx, ry, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); };
export const shade = (g, x, y, rx, ry, c = '#1c1838', a = .3) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rad(g, 0, 0, rx, [0, fade(c, a)], [.55, fade(c, a * .5)], [1, fade(c, 0)]); g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };

/* ---------- ท้องฟ้า ---------- */
export function stars(g, W, h, n, r) { for (let i = 0; i < n; i++) { const x = r() * W, y = Math.pow(r(), 1.3) * h, s = .35 + r() * r() * 1.25; g.fillStyle = `rgba(255,255,255,${.35 + r() * .6})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (s > 1.25) glow(g, x, y, 7, '#cfd9ff', .5); } }
export function moon(g, x, y, r) { glow(g, x, y, r * 6.5, '#8f9cf0', .4); glow(g, x, y, r * 2.8, '#fff3cf', .5); g.fillStyle = rad(g, x - r * .3, y - r * .3, r * 1.5, '#fffdf2', '#fdeec2', '#e6cf9a'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); [[-.3, -.2, .22], [.28, .1, .16], [-.05, .42, .19], [.35, -.42, .1], [-.52, .25, .1]].forEach(([a, b, c]) => blob(g, x + a * r, y + b * r, c * r, c * r * .9, 'rgba(196,170,120,.3)')); }
export function sun(g, x, y, r, c) { glow(g, x, y, r * 7, c, .3); glow(g, x, y, r * 2.6, '#fff0c4', .42); g.fillStyle = rad(g, x, y, r, '#ffffff', '#fffbe8', '#ffefb5'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
/** ก้อนเมฆฟู: เงาด้านล่างก่อน แล้วค่อยลงแสงด้านบน */
export const cloud = (k, seed, light, dark, a = 1) => sprite(210, 96, 105, 66, k, g => {
  const r = rng(seed), p = [...Array(16)].map((_, i) => { const u = (i + r()) / 16 * 2 - 1, q = 12 + (1 - u * u) * 17 * (.6 + r() * .5); return [u * 72, -q * .55 - r() * 9 * (1 - u * u), q]; });
  g.globalAlpha = a; p.forEach(([x, y, q]) => { g.fillStyle = rad(g, x, y + 5, q, [0, fade(dark, .9)], [.7, fade(dark, .72)], [1, fade(dark, 0)]); g.beginPath(); g.arc(x, y + 5, q, 0, TAU); g.fill(); });
  p.forEach(([x, y, q]) => { g.fillStyle = rad(g, x - q * .22, y - q * .3, q * .95, [0, fade(light, 1)], [.55, fade(light, .85)], [1, fade(light, 0)]); g.beginPath(); g.arc(x - q * .1, y - q * .12, q * .95, 0, TAU); g.fill(); });
});

/* ---------- ภูเขาและเนิน ---------- */
export const ridge = (seed, y, amp, rough) => { const r = rng(seed), w = [...Array(5)].map((_, i) => [(.0042 + r() * .003) * 1.95 ** i, r() * TAU, rough ** i]); return x => y - w.reduce((n, [f, p, a]) => n + Math.sin(x * f + p) * a, 0) * amp; };
export const under = (g, W, f, fill, step = 4) => { g.beginPath(); g.moveTo(-PAD, H + PAD); for (let x = -PAD; x <= W + PAD + step; x += step) g.lineTo(x, f(x)); g.lineTo(W + PAD + step, H + PAD); g.closePath(); g.fillStyle = fill; g.fill(); };
/** ขนหญ้าบนเนิน สั้นที่ไกล ยาวที่ใกล้ */
export function grass(g, W, f, to, n, cols, r, len = [2, 7], a = .55) {
  for (let i = 0; i < n; i++) { const u = i / n, x = -PAD + r() * (W + PAD * 2), top = f(x), y = top + (to - top) * u + r() * 3, l = len[0] + (len[1] - len[0]) * u * (.7 + r() * .6), b = (r() - .5) * l * .9; g.strokeStyle = fade(cols[r() * cols.length | 0], a * (.5 + r() * .5)); g.lineWidth = .6 + u * .9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * .2, y - l * .6, x + b, y - l); g.stroke(); }
}

/* ---------- ต้นไม้ ---------- */
export function pine(g, x, y, h, c, r, snow = 0, lit = -1) { // c = [เข้ม, กลาง, สว่าง, หิมะ, เงาหิมะ]
  const n = Math.max(5, Math.round(h / 9)), W = h * .3; shade(g, x + 2, y, W * 1.25, h * .055, '#141a30', .34); g.fillStyle = lin(g, x - 3, 0, x + 3, 0, '#7d5b4c', '#4a3436'); g.fillRect(x - h * .022, y - h * .12, h * .044, h * .125);
  for (let i = 0; i < n; i++) { const u = i / (n - 1), w = W * (1 - u * .93) * (.93 + r() * .14), yb = y - h * (.08 + u * .78), t = h / n * 1.75, top = yb - t, m = Math.max(3, Math.round(w / 3.1)), pts = [];
    for (let j = 0; j <= m; j++) { const v = j / m * 2 - 1; pts.push([x + v * w, yb - Math.abs(v) * -w * .16 + (j % 2 ? -t * .16 : r() * t * .1)]); }
    const body = () => { g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x - w * .3, yb - t * .35, pts[0][0], pts[0][1]); pts.forEach(p => g.lineTo(p[0], p[1])); g.quadraticCurveTo(x + w * .3, yb - t * .35, x, top); g.closePath(); };
    body(); g.fillStyle = lin(g, x + lit * w, top, x - lit * w, yb, c[2], c[1], c[0]); g.fill();
    for (let j = 0; j < m * 1.6; j++) { const v = r() * 2 - 1, px = x + v * w * .9, py = yb - (1 - Math.abs(v)) * t * .5 * r(); g.strokeStyle = fade(v * lit > 0 ? c[2] : c[0], .5); g.lineWidth = .8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + v * 3.4, py + 2.6 + r() * 1.5); g.stroke(); }
    if (snow) { const s = snow * (.75 + r() * .3); g.beginPath(); g.moveTo(x, top - t * .05); g.quadraticCurveTo(x - w * .32, yb - t * .5, x - w * .95 * s, yb - t * .06); for (let j = 0; j <= 6; j++) { const v = j / 6 * 2 - 1; g.quadraticCurveTo(x + (v - .16) * w * .95 * s, yb - t * (.02 + (j % 2) * .16), x + v * w * .95 * s, yb - t * (.2 + (1 - Math.abs(v)) * .24 + r() * .08)); } g.quadraticCurveTo(x + w * .3, yb - t * .55, x, top - t * .05); g.closePath(); g.fillStyle = lin(g, x + lit * w, 0, x - lit * w, 0, c[3], c[3], c[4]); g.fill(); } }
}
export function tree(g, x, y, h, c, r) { // ไม้พุ่มใบกลม ลงใบเป็นก้อนจากมืดไปสว่าง
  shade(g, x + h * .06, y, h * .42, h * .07, '#1b2a3a', .3); g.strokeStyle = lin(g, x - 4, 0, x + 5, 0, '#a37a62', '#63463f'); g.lineWidth = h * .055; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - h * .02, y - h * .2, x + h * .01, y - h * .5); g.stroke(); g.lineWidth = h * .025; g.beginPath(); g.moveTo(x, y - h * .26); g.lineTo(x - h * .13, y - h * .45); g.moveTo(x, y - h * .32); g.lineTo(x + h * .14, y - h * .48); g.stroke();
  const cx = x, cy = y - h * .63, R = h * .34; [[c[0], 1, .05], [c[1], .9, 0], [c[2], .72, -.08], [c[3], .46, -.16]].forEach(([col, s, d], l) => { for (let i = 0; i < 46 - l * 7; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R * s, px = cx + Math.cos(a) * q * 1.1 + d * R * 1.4, py = cy + Math.sin(a) * q * .92 + d * R * 1.7; blob(g, px, py, h * (.032 + r() * .032), h * (.026 + r() * .024), fade(mix(col, c[Math.min(3, l + 1)], r() * .35), .92), r() * 3); } });
}

/* ---------- ใบไม้และดอกใกล้ตา ---------- */
export function fern(g, x, y, len, ang, c, r) { const n = Math.round(len / 5); let px = x, py = y, a = ang; for (let i = 0; i < n; i++) { const u = i / n, nx = px + Math.cos(a) * 5, ny = py + Math.sin(a) * 5, l = len * .27 * Math.sin((u * .88 + .12) * Math.PI) + 1.5; g.strokeStyle = fade(mix(c[0], c[1], u), .95); g.lineWidth = 1.4 * (1 - u) + .4; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); [-1, 1].forEach(s => { const b = a + s * (1.05 - u * .3); g.save(); g.translate(nx, ny); g.rotate(b); g.fillStyle = lin(g, 0, 0, l, 0, c[0], s < 0 ? c[1] : mix(c[0], c[1], .5)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .4, -l * .17, l, 0); g.quadraticCurveTo(l * .4, l * .17, 0, 0); g.fill(); g.restore(); }); px = nx; py = ny; a += .035 * (ang > -1.57 && ang < 1.57 ? 1 : -1) * (.7 + r() * .5); } }
export function floret(g, x, y, s, c, r, n = 5) { const a = r() * TAU, d = mix(c, '#6a3f8f', .28), l = mix(c, '#ffffff', .5); for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate(a + i * TAU / n); g.fillStyle = lin(g, 0, 0, s, 0, d, c, l); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * .3, -s * .62, s * .95, -s * .55, s, 0); g.bezierCurveTo(s * .95, s * .55, s * .3, s * .62, 0, 0); g.fill(); g.restore(); } blob(g, x, y, s * .17, s * .17, '#fff2b8'); }
export function cluster(g, x, y, R, c, r) { shade(g, x + 3, y + 5, R * 1.3, R * 1.05, '#141432', .4); const p = [...Array(24)].map(() => { const a = r() * TAU, q = Math.sqrt(r()) * R; return [x + Math.cos(a) * q, y + Math.sin(a) * q * .82, q]; }).sort((a, b) => b[2] - a[2]); p.forEach(([a, b, q]) => floret(g, a, b, R * .33, mix(mix(c, '#4a3a86', Math.max(0, (b - y) / R) * .3), '#ffffff', Math.max(0, (y - b) / R) * .3), r)); }
export const tuft = (g, x, y, h, n, cols, r, spread = 1) => { for (let i = 0; i < n; i++) { const b = (r() - .5) * h * .9 * spread, l = h * (.55 + r() * .5), px = x + (r() - .5) * h * .5 * spread, w = 1.1 + h * .022; g.fillStyle = lin(g, 0, y, 0, y - l, cols[0], cols[1 + (r() * (cols.length - 1) | 0)]); g.beginPath(); g.moveTo(px - w, y); g.quadraticCurveTo(px + b * .1, y - l * .6, px + b, y - l); g.quadraticCurveTo(px + b * .25 + w, y - l * .5, px + w, y); g.fill(); } };
export const stone = (g, x, y, w, h, c, r) => { shade(g, x + 2, y + h * .5, w * 1.25, h * .62, '#141432', .4); g.fillStyle = rad(g, x - w * .35, y - h * .5, w * 1.7, mix(c, '#ffffff', .4), c, mix(c, '#1c1c3a', .5)); g.beginPath(); const n = 9; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = .9 + Math.sin(i * 2.3 + w) * .09; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * w * q, y + Math.sin(a) * h * q); } g.closePath(); g.fill(); g.lineWidth = 1.5; g.strokeStyle = fade(mix(c, '#1c1c3a', .4), .35); g.stroke(); };

// บ่อบัว: น้ำใสมีลายแสงระยิบ ปลาคาร์ปว่ายจริง หนึ่งดอกบัวต่อหนึ่งเรื่อง
import { H, PAD, TAU, rng, mix, fade, lin, rad, plate, sprite, sheet, glow, blob, shade, fern, cluster, tuft, stone, grass, ridge, under, pop, ease } from './kit.js';

export const LOOK = {
  dawn: { a: '#9fd3da', b: '#5fa9bd', c: '#377f9d', web: [255, 236, 214], amb: .54, leaf: ['#3f8f72', '#6fc08f', '#b6e6ac'], fern: ['#3d7f66', '#8bcb96'], bank: ['#b7d994', '#7db77b', '#4f8d68'], pet: ['#ffa9c6', '#d6adff', '#ffc3a6'] },
  day: { a: '#8fe0de', b: '#46b7c6', c: '#2489a8', web: [255, 255, 246], amb: .85, leaf: ['#2f9a6c', '#5fc98a', '#b9f0a4'], fern: ['#2f8a5e', '#86d88c'], bank: ['#c3e88f', '#86c974', '#4f9a64'], pet: ['#ff9dc0', '#c9a4ff', '#ffb59a'] },
  dusk: { a: '#c39ac4', b: '#6f73b4', c: '#40508f', web: [255, 206, 178], amb: .55, leaf: ['#3a6f78', '#5f9f8d', '#c5cf9e'], fern: ['#3b5f74', '#7d9f92'], bank: ['#a8b388', '#6d8f7c', '#456573'], pet: ['#f49abf', '#b79af0', '#ffab8f'], lamps: 1 },
  night: { a: '#3a63b4', b: '#223f86', c: '#121f52', web: [140, 184, 255], amb: .3, leaf: ['#1d4d5e', '#2f7a72', '#5fae8e'], fern: ['#1d4a5c', '#3f8078'], bank: ['#5b8f86', '#376a75', '#1f4058'], pet: ['#c68be0', '#8f86f2', '#e79ac4'], lamps: 1 },
};
/** ใบบัว ดอกบัว และโคมลอยน้ำ */
export function lotus(L, k, tone, night) {
  const petals = (g, open, c) => { // ดอกบัวมองเฉียง ซ้อนสามชั้น
    const hi = mix(c, '#ffffff', .78), lo = mix(c, '#b0467e', .22), one = (a, l, w, z) => { g.save(); g.rotate(a); g.fillStyle = lin(g, 0, 0, 0, -l, mix(lo, '#fff2c0', .25), mix(c, '#ffffff', .25 + z), hi); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -l * .35, -w * .8, -l * .8, 0, -l); g.bezierCurveTo(w * .8, -l * .8, w, -l * .35, 0, 0); g.fill(); g.strokeStyle = fade(lo, .28); g.lineWidth = .5; g.stroke(); g.restore(); };
    if (!open) { g.fillStyle = lin(g, 0, 0, 0, -22, L.leaf[0], L.leaf[1]); [-.34, .34].forEach(a => { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -9, 4, 10, 0, 0, TAU); g.fill(); g.restore(); }); one(-.2, 23, 7, 0); one(.2, 23, 7, 0); one(0, 26, 7.5, .1); return; }
    [-1.5, 1.5, -1.2, 1.2, -.92, .92].forEach(a => one(a, 25 - Math.abs(a) * 1.5, 7.5, 0)); [-.66, .66, -.36, .36, 0].forEach(a => one(a, 25, 7.5, .12)); g.fillStyle = rad(g, 0, -8, 9, '#fff6c4', '#ffd05e', fade('#ffb53e', 0)); g.beginPath(); g.ellipse(0, -8, 8, 6, 0, 0, TAU); g.fill();
    [-1.05, 1.05, -.62, .62, -.2, .2].forEach(a => one(a, 17 - Math.abs(a) * 2.5, 6.2, .3)); for (let i = 0; i < 9; i++) blob(g, (i - 4) * 1.2, -8 - Math.sin(i / 8 * Math.PI) * 3.4, .9, .9, '#ffc845');
  };
  const pad = seed => sprite(92, 62, 46, 31, k, g => { const q = rng(seed), a0 = q() * TAU, R = 38; g.scale(1, .6); g.beginPath(); for (let i = 0; i <= 60; i++) { const a = a0 + .24 + i / 60 * (TAU - .48), s = R * (1 + Math.sin(a * 5 + seed) * .018); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.lineTo(Math.cos(a0) * 5, Math.sin(a0) * 5); g.closePath(); g.save(); g.translate(0, 3.4); g.fillStyle = mix(L.leaf[0], '#10203c', .45); g.fill(); g.restore(); g.fillStyle = rad(g, -10, -14, 60, L.leaf[2], L.leaf[1], L.leaf[0]); g.fill(); g.save(); g.clip(); for (let i = 0; i < 15; i++) { const a = a0 + .3 + i / 14 * (TAU - .6); g.strokeStyle = fade(mix(L.leaf[2], '#ffffff', .2), .34); g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a + .06) * R * .6, Math.sin(a + .06) * R * .6, Math.cos(a) * R, Math.sin(a) * R); g.stroke(); } for (let i = 0; i < 16; i++) blob(g, (q() - .5) * 70, (q() - .5) * 70, 2 + q() * 5, 2 + q() * 4, fade(q() > .5 ? L.leaf[0] : L.leaf[2], .16)); g.restore(); g.lineWidth = 1.1; g.strokeStyle = fade(mix(L.leaf[2], '#ffffff', .35), .7); g.stroke(); if (!night) { blob(g, 14, -12, 3.2, 3.2, 'rgba(255,255,255,.35)'); blob(g, 13.2, -13, 1.1, 1.1, '#fff'); } });
  const pads = [1, 4, 7, 9, 13].map(pad), heads = {}, head = (c, o) => heads[c + o] ||= sprite(72, 46, 36, 36, k * 1.3, g => petals(g, o, tone(c)));
  const lamp = sprite(44, 40, 22, 26, k * 1.2, g => { g.fillStyle = mix('#8a5a3e', '#241c3c', .2); g.beginPath(); g.ellipse(0, 6, 15, 5, 0, 0, TAU); g.fill(); const f = lin(g, 0, -18, 0, 6, '#ffb45a', '#fff1b0', '#ffc766'); g.fillStyle = f; g.beginPath(); g.moveTo(-10, 5); g.lineTo(-11, -14); g.quadraticCurveTo(0, -11, 11, -14); g.lineTo(10, 5); g.quadraticCurveTo(0, 9, -10, 5); g.fill(); g.strokeStyle = 'rgba(150,80,40,.5)'; g.lineWidth = 1; [-4, 4].forEach(x => { g.beginPath(); g.moveTo(x, -12); g.lineTo(x * .9, 7); g.stroke(); }); blob(g, 0, -13.5, 11, 3, '#fff8d8'); });
  return { pads, head, lamp };
}
let web = null; // ลายแสงใต้น้ำ คำนวณครั้งเดียวแล้วเลื่อนซ้อนกันสองชั้น
const N = 128;
function caustic() { if (web) return web; const r = rng(11), p = [...Array(26)].map(() => [r() * N, r() * N]); web = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let a = 1e9, b = 1e9; const qx = x + Math.sin(y / N * TAU * 2) * 4, qy = y + Math.sin(x / N * TAU * 2) * 4; for (const [u, v] of p) { let dx = Math.abs(qx - u) % N, dy = Math.abs(qy - v) % N; if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a); web[y * N + x] = Math.max(0, 1 - e / 8.5) ** 2.3; } return web; }

const KOI = [['#fffaf2', '#f4663a', '#f4663a'], ['#ffb347', '#f98f2c', '#ffd98a'], ['#fffaf2', '#ef5136', '#2e2f45'], ['#fff5ea', '#ff8b4d', '#ffb98a'], ['#f7f3ff', '#e9e4f7', '#ffdf9a'], ['#ff8f4f', '#ef5f2f', '#fff1dc'], ['#fffaf2', '#f2583b', '#f2583b']];
export function make({ W, k, time, wide }) {
  const L = LOOK[time], r = rng(5), night = time === 'night', dim = night ? .5 : time === 'dusk' ? .28 : 0, tone = c => mix(c, '#233a7a', dim * .55), TOP = 34;
  const floor = plate(W, k, g => {
    g.fillStyle = lin(g, 0, 0, 0, H, L.b, L.a, L.b, L.c); g.fillRect(-PAD, -PAD, W + PAD * 2, H + PAD * 2);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 30 + r() * 300, q = 50 + r() * 120; g.fillStyle = rad(g, x, y, q, fade(i % 3 ? L.c : L.a, .3), fade(i % 3 ? L.c : L.a, 0)); g.fillRect(x - q, y - q, q * 2, q * 2); }
    for (let i = 0; i < 90; i++) { const x = r() * W, y = 70 + r() * 240, s = 2 + r() * 6; blob(g, x, y, s, s * .55, fade(mix(L.c, '#e9d8c0', r() * .4), .26)); }
    for (let i = 0; i < 9; i++) { const x = r() * W, y = 110 + r() * 170; for (let j = 0; j < 9; j++) { g.strokeStyle = fade(mix(L.leaf[1], L.b, .45), .3); g.lineWidth = 2.6; const b = (r() - .5) * 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * .3, y - 16, x + b, y - 20 - r() * 18); g.stroke(); } }
    g.fillStyle = lin(g, 0, 0, 0, 150, fade(L.c, .75), fade(L.c, 0)); g.fillRect(-PAD, -PAD, W + PAD * 2, 170 + PAD);
  });
  const { pads, head, lamp } = lotus(L, k, tone, night);
  const back = plate(W, k, g => { // ริมบ่อด้านไกล
    const q = rng(21), f = x => 6 + Math.sin(x * .021) * 7 + Math.sin(x * .057 + 2) * 4; g.save(); g.fillStyle = 'rgba(12,20,56,.34)'; g.beginPath(); g.moveTo(-PAD, -PAD); for (let x = -PAD; x <= W + PAD; x += 6) g.lineTo(x, f(x) + 16); g.lineTo(W + PAD, -PAD); g.fill(); g.restore();
    for (let i = 0; i < W / 15; i++) { const x = i * 15 + q() * 14 - 8; if (x > W * .12 && x < W * .5 && q() < .75) continue; fern(g, x, -14 + q() * 6, 30 + q() * 34, 1.57 + (q() - .5) * 1.7, L.fern, q); }
    for (let x = W * .54; x < W + 10; x += 40 + q() * 46) cluster(g, x, 4 + q() * 9, 13 + q() * 9, tone(L.pet[q() * 3 | 0]), q);
    cluster(g, 6, 2, 17, tone(L.pet[1]), q);
  });
  const shore = x => 316 + Math.sin(x * .013 + 1) * 7 + Math.sin(x * .041) * 3;
  const near = plate(W, k, g => {
    const q = rng(33); under(g, W, x => shore(x) - 7, 'rgba(12,20,56,.3)'); under(g, W, shore, lin(g, 0, 305, 0, 365, L.bank[0], L.bank[1], L.bank[2])); grass(g, W, shore, H + 6, W * 1.7, [L.bank[0], L.bank[2], L.bank[1], L.leaf[2]], q, [4, 9], .7);
    for (let x = -10; x < W + 20; x += 17 + q() * 26) stone(g, x, shore(x) + 3 + q() * 3, 7 + q() * 9, 4 + q() * 4, tone(['#c9bfc4', '#b3b0bd', '#d9cabd'][q() * 3 | 0]), q);
    for (let x = 0; x < W; x += 34 + q() * 60) tuft(g, x, shore(x) + 5, 15 + q() * 10, 7, [L.fern[0], L.fern[1], L.bank[0]], q, .8);
    g.fillStyle = lin(g, 0, 326, 0, 356, fade(L.bank[0], 0), fade(mix(L.bank[0], '#fff6e2', .3), .4), fade(L.bank[0], 0)); g.fillRect(-PAD, 326, W + PAD * 2, 30);
  });
  const front = plate(W, k, g => { const q = rng(8); [[-6, 1], [W + 6, -1]].forEach(([x, d]) => { for (let i = 0; i < 11; i++) fern(g, x + d * q() * 26, H + 10 - q() * 26, 46 + q() * 44, d > 0 ? -1.35 + q() * 1.15 : -1.8 - q() * 1.15, L.fern, q); cluster(g, x + d * 26, H - 14, 19, tone(L.pet[0]), q); cluster(g, x + d * 62, H - 2, 15, tone(L.pet[1]), q); cluster(g, x + d * 4, H - 50, 14, tone(L.pet[2]), q); }); });
  const fish = KOI.slice(0, wide ? 7 : 4).map((c, i) => { const q = rng(60 + i); return { c, a: W * (.26 + q() * .2), b: 62 + q() * 38, cx: W * (.36 + q() * .28), cy: 176 + q() * 34, u: .045 + q() * .03, v: .07 + q() * .045, p: q() * TAU, w: q() * TAU, s: .8 + q() * .45, d: i % 2 ? 1 : -1 }; });
  const at = (f, t) => [f.cx + Math.sin(t * f.u * 2.1 * f.d + f.p) * f.a + Math.sin(t * f.v * 1.7 + f.w) * 22, f.cy + Math.sin(t * f.v * 1.9 + f.w) * f.b * .8 + Math.cos(t * f.u * 3.1 + f.p) * 13];
  function koi(g, f, t) {
    const n = 11, len = 44 * f.s, P = [at(f, t)]; let [x, y] = P[0], q = t; // ลำตัวไหลตามเส้นทางที่เพิ่งว่ายผ่าน
    for (let i = 1; i < n; i++) { let nx, ny, d, m = 0; do { q -= .05; [nx, ny] = at(f, q); d = Math.hypot(nx - x, (ny - y) / .62); } while (d < len / n && ++m < 60); const e = Math.min(1, len / n / (d || 1)); x += (nx - x) * e; y += (ny - y) * e; P.push([x, y]); }
    const B = P.map(([a, b], i) => { const [c, d] = P[Math.min(n - 1, i + 1)], [e, h] = P[Math.max(0, i - 1)], dx = e - c, dy = h - d, l = Math.hypot(dx, dy) || 1, wig = Math.sin(t * 5.2 * (.7 + f.u * 6) - i * .62 + f.p) * i * .24 * f.s; return [a - dy / l * wig, b + dx / l * wig, -dy / l, dx / l, Math.sin(Math.min(1, (i + .7) / 3.4) * Math.PI / 2) * (1 - (i / n) ** 1.8 * .86) * 5.6 * f.s]; });
    const hull = () => { g.beginPath(); B.forEach(([a, b, c, d, w], i) => g[i ? 'lineTo' : 'moveTo'](a + c * w, b + d * w)); for (let i = n - 1; i >= 0; i--) g.lineTo(B[i][0] - B[i][2] * B[i][4], B[i][1] - B[i][3] * B[i][4]); g.closePath(); };
    g.save(); g.translate(5, 13); g.globalAlpha = .26; g.fillStyle = '#0b1238'; g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#0b1238'; hull(); g.fill(); g.stroke(); g.restore();
    const [tx, ty, ax, ay] = B[n - 1], bx = B[n - 2], dx = tx - bx[0], dy = ty - bx[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, sw = Math.sin(t * 5.2 * (.7 + f.u * 6) - 7 + f.p) * 4, F = 13 * f.s, fin = tone(f.c[0]);
    g.globalAlpha = .78; g.fillStyle = fin; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + ux * F * .5 + ax * 6 * f.s, ty + uy * F * .5 + ay * 6 * f.s, tx + ux * F + ax * (8 * f.s + sw), ty + uy * F + ay * (8 * f.s + sw)); g.quadraticCurveTo(tx + ux * F * .55, ty + uy * F * .55, tx + ux * F - ax * (7 * f.s - sw), ty + uy * F - ay * (7 * f.s - sw)); g.quadraticCurveTo(tx + ux * F * .4 - ax * 5 * f.s, ty + uy * F * .4 - ay * 5 * f.s, tx, ty); g.fill();
    [1, -1].forEach(s => { const [a, b, c, d, w] = B[3], [e, h] = B[5], fl = 1 + Math.sin(t * 2.4 + s + f.p) * .16; g.beginPath(); g.moveTo(a + c * w * s, b + d * w * s); g.quadraticCurveTo(a + c * w * 2.6 * s * fl, b + d * w * 2.6 * s * fl, e + c * w * 2.3 * s * fl, h + d * w * 2.3 * s * fl); g.quadraticCurveTo(e + c * w * s, h + d * w * s, a + c * w * s * .6, b + d * w * s * .6); g.fill(); }); g.globalAlpha = 1;
    hull(); const [hx, hy] = B[2]; g.fillStyle = tone(f.c[0]); g.fill(); g.save(); g.clip(); [[1.6, 4.6, 1], [4.8, 5.2, 1], [7.4, 4.2, 2]].forEach(([i, q, c]) => { const [a, b] = B[Math.round(i)]; blob(g, a + 1, b, q * f.s * 1.25, q * f.s, tone(f.c[c])); }); g.strokeStyle = 'rgba(30,20,70,.3)'; g.lineWidth = 4 * f.s; g.beginPath(); B.forEach(([a, b, c, d, w], i) => g[i ? 'lineTo' : 'moveTo'](a + Math.abs(c) * 0 + 0, b + w + 1)); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5 * f.s; g.beginPath(); B.slice(1, 8).forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b - 1.5)); g.stroke(); g.restore();
    const [ex, ey, cx, cy, ew] = B[1]; [1, -1].forEach(s => blob(g, ex + cx * ew * .82 * s, ey + cy * ew * .82 * s, 1 * f.s, 1 * f.s, '#251f3a'));
  }
  const cw = 230, ch = Math.round(230 * H / W * 1.15), low = sheet(cw, ch), lg = low.getContext('2d'), img = lg.createImageData(cw, ch), tex = caustic();
  const lamps = L.lamps ? (wide ? [[.33, 158], [.71, 112], [.9, 232]] : [[.36, 188], [.78, 128]]).map(([a, y], i) => ({ x: W * a, y, i })) : [];
  function water(g, t, lights) {
    const d = img.data, [R, G, B] = L.web, sx = W / cw, sy = H / ch; let o = 0;
    for (let j = 0; j < ch; j++) { const y = j * sy; for (let i = 0; i < cw; i++, o += 4) { const x = i * sx, a = tex[(((y * .86 + t * 3.1) & 127) << 7) + ((x * .5 + t * 4.3) & 127)], b = tex[(((y * .74 - t * 2.3 + 40) & 127) << 7) + ((x * .43 - t * 3.7 + 900) & 127)], c = Math.min(a, b) * 1.5 + a * b + (a + b) * .13; let w = 0; for (const l of lights) { const dx = x - l[0], dy = (y - l[1]) * 1.6, q = 1 - (dx * dx + dy * dy) / l[2]; if (q > 0) w += q * q * l[3]; } const v = c * L.amb + w * (.5 + c * 1.1), e = w / (w + .28); d[o] = R + (255 - R) * e; d[o + 1] = G + (190 - G) * e; d[o + 2] = B + (96 - B) * e; d[o + 3] = Math.min(235, v * 190); } }
    lg.putImageData(img, 0, 0); g.save(); g.globalCompositeOperation = night ? 'screen' : 'soft-light'; g.imageSmoothingQuality = 'high'; g.drawImage(low, 0, 0, W, H); if (!night) { g.globalCompositeOperation = 'screen'; g.globalAlpha = time === 'day' ? .42 : .34; g.drawImage(low, 0, 0, W, H); } g.restore();
  }
  const spots = make.spots(W, wide)(99);
  const idle = (wide ? [[.7, 74, .7], [.35, 200, .62], [.96, 214, .75], [.22, 214, .5], [.6, 150, .5], [.74, 262, .55]] : [[.86, 96, .7], [.4, 160, .5], [.95, 250, .7]]).map(([a, y, s]) => [W * a, y, s]);
  const drops = [...Array(8)].map((_, i) => { const q = rng(200 + i); return [q() * W, 80 + q() * 200, 6 + q() * 5, q() * 9]; }), leaf = [...Array(wide ? 10 : 6)].map((_, i) => { const q = rng(300 + i); return [q() * W, 70 + q() * 220, 2 + q() * 3, q() * TAU, L.pet[i % 3]]; });
  return { ink: 'light', line: 'lotus', ground: 344, 
    draw(g, t, items, mx, my) {
      floor(g, mx * -3, my * -2); const lights = lamps.map(l => [l.x + Math.sin(t * .13 + l.i * 2) * 16, l.y + Math.sin(t * .21 + l.i) * 5, 15500, night ? 1 : .55]);
      if (night) items.forEach((m, i) => { if (m.p > .05) lights.push([spots[i][0], spots[i][1], 2600, .42 * m.p]); }); fish.forEach(f => koi(g, f, t + 400)); water(g, t, lights);
      drops.forEach(([x, y, q, o]) => { const u = (t + o) % q / 3; if (u > 1) return; g.strokeStyle = `rgba(255,255,255,${.42 * (1 - u)})`; g.lineWidth = 1.1; [0, 7].forEach(e => { const R = u * 34 - e; if (R > 0) { g.beginPath(); g.ellipse(x, y, R, R * .55, 0, 0, TAU); g.stroke(); } }); });
      back(g, mx * 5, my * 2);
      idle.forEach(([x, y, s], i) => { const dx = Math.sin(t * .22 + i * 1.7) * 4, dy = Math.sin(t * .5 + i) * 1.2; shade(g, x + dx + 6, y + dy + 14 * s, 42 * s, 25 * s, '#0a1036', .42); pads[i % 5](g, x + dx, y + dy, s, Math.sin(t * .2 + i) * .03); });
      items.map((m, i) => [m, i, ...spots[i]]).sort((a, b) => a[3] - b[3]).forEach(([m, i, x, y]) => {
        const dx = Math.sin(t * .25 + i * 2.1) * 3.5, dy = Math.sin(t * .55 + i * 1.3) * 1.4, X = x + dx, Y = y + dy, p = m.p; shade(g, X + 7, Y + 15, 46, 27, '#0a1036', .45); pads[(i + 2) % 5](g, X, Y, 1.02, Math.sin(t * .22 + i) * .025); shade(g, X + 2, Y - 1, 21, 8, '#0a2036', .5);
        if (p > .02 && L.lamps) glow(g, X, Y - 10, 46, night ? '#ffc98a' : '#ffb39a', .55 * p); if (p < .98) { g.globalAlpha = 1 - p; head(m.c, 0)(g, X, Y, .94 + Math.sin(t * .9 + i) * .012); g.globalAlpha = 1; } if (p > .02) { g.globalAlpha = Math.min(1, p * 2); head(m.c, 1)(g, X, Y + 1, 1.12 * pop(p), Math.sin(t * .6 + i) * .02); g.globalAlpha = 1; } });
      lamps.forEach((l, i) => { const [x, y] = lights[i], f = .9 + Math.sin(t * 7 + i * 3) * .04 + Math.sin(t * 3.1 + i) * .05; glow(g, x, y - 6, 104, '#ff9d4a', .42 * f); lamp(g, x, y, 1, Math.sin(t * .8 + i) * .04); glow(g, x, y - 5, 30, '#ffcf7a', .42 * f); });
      leaf.forEach(([x, y, s, a, c], i) => { const px = (x + t * (1.2 + i % 3 * .5)) % (W + 30) - 15, py = y + Math.sin(t * .3 + a) * 6; blob(g, px + 2, py + 3, s * 1.2, s * .6, 'rgba(10,16,54,.25)'); blob(g, px, py, s * 1.25, s * .7, mix(tone(c), '#ffffff', .35), a + t * .1); });
      near(g, mx * 8, my * 2);
    },
    over(g, t, mx, my) { front(g, mx * 14, my * 4); },
  };
}
make.spots = (W, wide) => { const at = (wide ? [[.57, 92], [.16, 176], [.42, 142], [.8, 176], [.29, 246], [.66, 206], [.93, 122], [.5, 262], [.82, 268], [.1, 262]] : [[.62, 116], [.2, 176], [.84, 188], [.46, 214], [.16, 262], [.7, 268]]).map(([a, y]) => [W * a, y]); return n => at.slice(0, n); };

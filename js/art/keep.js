// การ์ดเรื่องดี ๆ: ทุ่งหญ้าตอนโพล้เพล้ เวลาที่หิ่งห้อยเริ่มออกมา โหมดมืดเป็นกลางคืน
import { PAD, TAU, stage, rng, mix, fade, lin, rad, plate, glow, stars, moon, cloud, ridge, under, grass, tree, tuft, floret, shade } from './kit.js';

const LOOK = {
  dusk: { sky: [[0, '#bfaaf3'], [.36, '#dfb9ec'], [.66, '#ffc3cb'], [1, '#ffdcae']], cl: ['#fff6f4', '#e3b4dc'], far: ['#c3b0ee', '#dcbfe8'], mid: ['#a99fdc', '#c9b3df'], back: ['#b5d3b4', '#8fbfa6'], near: ['#a4d6a0', '#63ab85'], leaf: ['#6f8fa0', '#86ae9f', '#a9cba6', '#e2dfb0'], blade: ['#d3efb0', '#8fcf98', '#5aa583'], fl: ['#ffffff', '#ffb3cf', '#d9c2ff', '#ffd98a'], fly: '#ffd96a' },
  night: { sky: [[0, '#25245c'], [.45, '#453d86'], [.8, '#7562a8'], [1, '#9a7cb8']], cl: ['#8b83cc', '#4a4590'], far: ['#57509a', '#6d5fa8'], mid: ['#3f4583', '#54529a'], back: ['#3c6a80', '#2c5470'], near: ['#3f7d7c', '#22505f'], leaf: ['#1f3a5c', '#2c5069', '#40707e', '#6b9c98'], blade: ['#6fae9c', '#458580', '#2c6269'], fl: ['#dcd8ff', '#d58fbd', '#a893e6', '#e6c887'], fly: '#ffe07a' },
};
export const alone = o => make({ ...o, solo: true });
export function make({ W, h, k, time, solo }) {
  stage(h); const C = LOOK[time], night = time === 'night', wide = W > 420, Y = h * .6, sx = W * (wide ? solo ? .7 : .428 : .86), sy = Y - 20, jx = W * (solo ? .5 : wide ? .235 : .2);
  const sky = plate(W, k, g => { g.fillStyle = lin(g, 0, 0, 0, Y + 10, ...C.sky); g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2);
    if (night) { stars(g, W, Y, W * .16, rng(3)); moon(g, W * (wide ? .43 : .8), h * .36, 12); } else { [[150, '#ffd9a0', .7], [52, '#ffe9b4', .8]].forEach(([r, c, a]) => { g.fillStyle = rad(g, sx, sy, r, [0, fade(c, a)], [.4, fade(c, a * .45)], [1, fade(c, 0)]); g.beginPath(); g.arc(sx, sy, r, 0, TAU); g.fill(); }); g.fillStyle = rad(g, sx, sy, 19, '#fffdf0', '#fff3c9'); g.beginPath(); g.arc(sx, sy, 19, 0, TAU); g.fill(); } });
  const cl = [cloud(k, 5, ...C.cl, .85), cloud(k, 12, ...C.cl, .75)];
  const f1 = ridge(21, Y - 2, 13, .5), f2 = ridge(8, Y + 13, 9, .5), b = x => Y + 26 - 14 * Math.exp(-(((x - W * .86) / (W * .22)) ** 2)) + Math.sin(x * .013) * 4, n = x => h * .79 + Math.sin(x * .009 + 1) * 5 - 9 * Math.exp(-(((x - jx) / 130) ** 2));
  const land = plate(W, k, g => { const q = rng(17);
    under(g, W, f1, lin(g, 0, Y - 24, 0, Y + 30, ...C.far)); under(g, W, f2, lin(g, 0, Y - 6, 0, Y + 44, ...C.mid));
    under(g, W, b, lin(g, 0, Y + 10, 0, h * .84, ...C.back)); grass(g, W, b, h * .82, W * .9, C.blade, q, [1.5, 4], .45);
    (wide ? [[.03, 40], [.075, 28], [.4, 22], [.435, 30], [.58, 22], [.8, 26], [.93, 44], [.975, 32]] : [[.62, 24], [.95, 36]]).forEach(([a, z]) => tree(g, W * a, b(W * a) + 4, z, C.leaf, q));
    under(g, W, n, lin(g, 0, h * .77, 0, h, ...C.near)); grass(g, W, n, h + 4, W * 2.2, C.blade, q, [3, 10], .6);
    shade(g, jx, h * (wide ? .81 : .925), 96, 12, '#2b3a5c', night ? .5 : .34);
  });
  const front = plate(W, k, g => { const q = rng(29), spots = wide ? [.018, .05, .42, .455, .5, .72, .9, .945, .985] : [.02, .44, .56, .97];
    spots.forEach((a, i) => { const x = W * a, y = h + 3; tuft(g, x, y, 24 + q() * 16, 9, C.blade, q, .9); for (let j = 0; j < 2 + i % 2; j++) { const X = x + (q() - .5) * 30, t = h - 17 - q() * 24; g.strokeStyle = C.blade[2]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + 2, t + 12, X, t); g.stroke(); floret(g, X, t, 5.500 + q() * 2.500, C.fl[(i + j) % 4], q); } });
  });
  const flies = [...Array(wide ? 11 : 6)].map((_, i) => { const q = rng(i * 31 + 5), a = wide ? [.05, .4, .11, .455, .53, .02, .37, .96, .7, .5, .86][i] : [.06, .5, .93, .36, .75, .42][i]; return [W * a, h * (.4 + q() * .46), 5 + q() * 5, q() * TAU, .7 + q() * .6]; });
  stage(360);
  return { draw(g, t, _, mx) {
    sky(g, mx * -1); cl.forEach((c, i) => c(g, (W * [.5, .8][i] + t * (.6 + i * .4) + 110) % (W + 220) - 110, h * [.13, .27][i], [.46, .4][i])); land(g, mx * 1.500); if (!night) { g.fillStyle = 'rgba(255,252,250,.3)'; g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2); }
    glow(g, jx, h * .72, 118, C.fly, night ? .34 : .3 + Math.sin(t * .8) * .03);
    flies.forEach(([x, y, r, p, v]) => { const X = x + Math.sin(t * .22 * v + p) * 13, Y2 = y + Math.sin(t * .34 * v + p * 2) * 8, a = .35 + .65 * (.5 + .5 * Math.sin(t * .9 * v + p * 3)); if (!night) { g.fillStyle = fade('#f0a63c', .2 * a); g.beginPath(); g.arc(X, Y2, r * 1.300, 0, TAU); g.fill(); } glow(g, X, Y2, r * 3.200, C.fly, .85 * a); g.fillStyle = `rgba(255,252,224,${.5 + a * .5})`; g.beginPath(); g.arc(X, Y2, r * .3, 0, TAU); g.fill(); });
    g.globalAlpha = night ? 1 : .82; front(g, mx * 3); g.globalAlpha = 1;
  } };
}

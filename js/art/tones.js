// ฟ้าสี่ช่วงเวลา ใช้ร่วมกันในแบนเนอร์ของทุกหน้า
import { PAD, mix, fade, lin, plate, stars, moon, sun, cloud, rng } from './kit.js';

export const SKY = {
  dawn: { sky: ['#a9c8ee', '#f3d3e0', '#ffe6cf'], orb: '#ffd0a6', cl: ['#ffffff', '#e5bccb'], haze: '#ffe9de', dim: 0, tint: '#8a4a86' },
  day: { sky: ['#7cc3f5', '#b9e2fb', '#eef8f6'], orb: '#ffe7a0', cl: ['#ffffff', '#b3d2ec'], haze: '#f1fbf6', dim: 0, tint: '#8a4a86' },
  dusk: { sky: ['#5f5da8', '#c583b8', '#ffc09a'], orb: '#ffae72', cl: ['#ffd2bd', '#a26fae'], haze: '#ffb99c', dim: .24, tint: '#63408c', dark: 1 },
  night: { sky: ['#151a4c', '#34377f', '#7c68ac'], orb: '', cl: ['#8f8bcf', '#3c3f86'], haze: '#8a7cc0', dim: .44, tint: '#26357e', dark: 1 },
};
export const toner = t => c => mix(c, SKY[t].tint, SKY[t].dim);
/** ฟ้า ดวงอาทิตย์หรือพระจันทร์ */
export const heavens = (W, h, k, time, ox, oy, low) => plate(W, k, g => { const S = SKY[time]; g.fillStyle = lin(g, 0, 0, 0, low, ...S.sky); g.fillRect(-PAD, -PAD, W + PAD * 2, h + PAD * 2); if (time === 'night') { stars(g, W, low, W * .22, rng(7)); moon(g, ox, oy, 15); } else sun(g, ox, oy, 14, S.orb); });
export const clouds = (k, time, list) => { const c = [cloud(k, 5, ...SKY[time].cl, .95), cloud(k, 12, ...SKY[time].cl, .88)]; return (g, t, W) => list.forEach(([a, y, s], i) => c[i % 2](g, (W * a + t * (1 + i * .4) + 110) % (W + 220) - 110, y, s)); };
export const wideW = W => W > 600;

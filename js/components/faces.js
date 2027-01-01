// ใบหน้าอารมณ์: ดอกไม้คนละพันธุ์ ทรงต่างกันจึงอ่านออกโดยไม่ต้องพึ่งสี (viewBox 0 0 100 100)
// ขนาดเล็กกว่า 30 ใช้รุ่นลดรายละเอียด เส้นหนา ไม่มีเงา
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';

const turn = (n, f) => [...Array(n)].map((_, i) => f(i * 360 / n));
const F = {
  great: { c: ['#fff0a8', '#ffd24d', '#e9a91c', '#6b4a0c'], petals: f => turn(12, r => html`<ellipse cx="50" cy="16" rx="8" ry="15" transform="rotate(${r} 50 50)" fill=${f} />`), look: 'M38 48q5-7 10 0M52 48q5-7 10 0', mouth: 'M41 55q9 12 18 0z' },
  good: { c: ['#ffdcc2', '#ffb27d', '#ee8a4e', '#74381a'], petals: f => turn(6, r => html`<circle cx="50" cy="22" r="16" transform="rotate(${r} 50 50)" fill=${f} />`), look: 'M42.500 46v3M57.500 46v3M42 56q8 7 16 0' },
  ok: { c: ['#c9f5dc', '#84ddb0', '#4db987', '#1c5a40'], petals: f => turn(4, r => html`<path d="M50 48C22 30 32 4 50 16 68 4 78 30 50 48z" transform="rotate(${r + 45} 50 50)" fill=${f} />`), look: 'M42.500 46v3M57.500 46v3M44 57h12' },
  tired: { c: ['#dde2ff', '#a7b2fa', '#7480dc', '#2f3780'], petals: f => turn(5, r => html`<ellipse cx="50" cy="22" rx="15" ry="18" transform="rotate(${r + 36} 50 50)" fill=${f} />`), look: 'M37 47q5 5 10 1M53 48q5 4 10-1M46 59q4-3 8 0' },
  stressed: { c: ['#ffd3df', '#ff9dba', '#e96a90', '#7a2144'], petals: f => turn(9, r => html`<path d="M39 34Q46 14 54 4 60 20 61 34z" transform="rotate(${r} 50 50)" fill=${f} />`), look: 'M39 44l8 4-8 4M61 44l-8 4 8 4M42 60l4-3 4 3 4-3 4 3' },
};
let made = 0;
const Flower = ({ m, s = 38 }) => {
  const [id] = useState(() => `fc${++made}`), { c, petals, look, mouth } = F[m], lines = w => html`<path d=${look} fill="none" stroke=${c[3]} stroke-width=${w} stroke-linecap="round" stroke-linejoin="round" />${mouth && html`<path d=${mouth} fill=${c[3]} stroke=${c[3]} stroke-width="2" stroke-linejoin="round" />`}`;
  if (s < 30) return html`<svg class="ff" width=${s} height=${s} viewBox="0 0 100 100" aria-hidden="true">${petals(c[1])}<circle cx="50" cy="50" r="30" fill=${c[0]} /><g transform="translate(50 50) scale(1.450) translate(-50 -51)">${lines(4.500)}</g></svg>`;
  return html`<svg class="ff" width=${s} height=${s} viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id=${id} cx=".36" cy=".28" r=".85"><stop stop-color="#fffdf3" /><stop offset=".55" stop-color=${c[0]} /><stop offset="1" stop-color=${c[1]} /></radialGradient><radialGradient id=${id + 'p'} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48"><stop offset=".35" stop-color=${c[2]} /><stop offset="1" stop-color=${c[1]} /></radialGradient></defs>
    <g transform=${m === 'tired' ? 'rotate(-9 50 50)' : undefined}>${petals(`url(#${id}p)`)}<circle cx="50" cy="52" r="26" fill=${c[2]} opacity=".5" /><circle cx="50" cy="50" r="25.500" fill="url(#${id})" /><ellipse cx="41" cy="34.500" rx="8" ry="4" fill="#fff" opacity=".75" transform="rotate(-25 41 34.500)" />
      ${lines(3.200)}<g fill="#ff7f9f" opacity=".45"><ellipse cx="34.500" cy="56" rx="4.500" ry="3" /><ellipse cx="65.500" cy="56" rx="4.500" ry="3" /></g></g>${m === 'tired' && html`<path d="M84 58q8 11 0 14.500-8-3.500 0-14.500z" fill="#8fd4f7" /><circle cx="82" cy="67" r="1.500" fill="#fff" opacity=".8" />`}</svg>`;
};
/** หน้าอารมณ์: ธีมที่มีหน้าของตัวเองใช้ของธีมนั้น */
export const Face = ({ m, s = 38 }) => away() && kit().mood ? kit().mood(m, s) : html`<${Flower} m=${m} s=${s} />`;

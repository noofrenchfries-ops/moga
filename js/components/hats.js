// ของแต่งตัว Moga ที่ได้จากกล่องของขวัญ วาดในพิกัดของหอยทาก (หัวอยู่แถว 30,-28 ยอดเปลือก -7,-49)
import { html } from '../core/i18n.js';
const at = (x, y, body) => html`<g transform="translate(${x} ${y})">${body}</g>`;
export const HATS = {
  bow: ['Berry bow', () => at(30, -31, html`<path d="M0 0C-6-9-15-9-14-1S-5 6 0 0C5 6 13 7 14-1S6-9 0 0z" fill="#ff89a8" /><circle r="3.4" fill="#cf5f80" />`)],
  straw: ['Straw hat', () => at(30, -30, html`<ellipse rx="19" ry="5" fill="#f6bb40" /><path d="M-11-1Q-11-15 0-15T11-1Q0 3-11-1z" fill="#ffd67a" /><path d="M-11-4q11 5 22 0v3.500q-11 4-22 0z" fill="#ff98a2" />`)],
  party: ['Party hat', () => at(30, -29, html`<path d="M-9 0 0-25 9 0Q0 4-9 0z" fill="#a8b7fe" /><path d="M-6-8 5-11M-8-2 8-5" stroke="#fff" stroke-width="2.6" /><circle cy="-25" r="4" fill="#ffd971" />`)],
  crown: ['Tiny crown', () => at(30, -30, html`<path d="M-11 0-13-14-6-7 0-17 6-7 13-14 11 0Q0 4-11 0z" fill="#ffd66a" stroke="#e9a700" stroke-width="1.2" /><circle cy="-4" r="2.2" fill="#ff89a8" /><circle cx="-7" cy="-3.5" r="1.6" fill="#7ecbff" /><circle cx="7" cy="-3.5" r="1.6" fill="#7ecbff" />`)],
  beanie: ['Cozy beanie', () => at(30, -28, html`<path d="M-12-2Q-12-18 0-18T12-2z" fill="#78d5ac" /><rect x="-13" y="-6" width="26" height="7" rx="3.5" fill="#5fae8b" /><circle cy="-20" r="4.5" fill="#fff" />`)],
  santa: ['Winter hat', () => at(30, -28, html`<path d="M-12-3Q-6-22 10-19 20-17 19-7 13-13 12-3z" fill="#e4626f" /><rect x="-14" y="-6" width="28" height="7" rx="3.5" fill="#fff" /><circle cx="19" cy="-6" r="4.5" fill="#fff" />`)],
  flowers: ['Flower crown', () => at(30, -29, html`${[[-12, 1, '#feb2c5'], [-5, -4, '#ffe293'], [3, -5, '#c9b1ff'], [11, -1, '#ffc297']].map(([x, y, c]) => html`<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => html`<circle cy="-3.6" r="2.9" fill=${c} transform="rotate(${a})" />`)}<circle r="2" fill="#fff" /></g>`)}`)],
  glasses: ['Round glasses', () => html`<g fill="#fff" fill-opacity=".45" stroke="#6b4e7c" stroke-width="2"><circle cx="26.5" cy="-22" r="5.5" /><circle cx="37" cy="-22" r="5" /><path d="M31.5-22.500h1" /></g>`],
  scarf: ['Knit scarf', () => html`<path d="M14-9Q27-3 40-10l1 6Q27 4 13-3z" fill="#ff9e41" /><path d="M17-4l-4 13 8 1 3-12z" fill="#d9853c" /><path d="M22-5v6M29-4.500v6M36-7v6" stroke="#fff" stroke-width="1.8" opacity=".7" />`],
  flag: ['Explorer flag', () => at(-7, -48, html`<path d="M0 3V-24" stroke="#8d6a62" stroke-width="2.6" stroke-linecap="round" /><path d="M1-24Q10-28 20-22 14-17 20-12 10-16 1-12z" fill="#ff8798" />`)],
  umbrella: ['Leaf umbrella', () => at(-7, -47, html`<path d="M0 4V-22" stroke="#6aa877" stroke-width="2.8" stroke-linecap="round" /><path d="M-27-16Q-20-38 0-37T27-16q-7-5-13 0-7-5-14 0-7-5-14 0-6-5-13 0z" fill="#8dde99" /><path d="M0-37Q-8-26-7-17M0-37Q8-26 7-17" stroke="#5cc075" stroke-width="1.6" fill="none" />`)],
  star: ['Lucky star', () => at(-7, -56, html`<g class="twinkle"><path d="M0-14 4-4 14-3 6 4 9 14 0 8-9 14-6 4-14-3-4-4z" fill="#ffd971" stroke="#f2b206" stroke-width="1.2" stroke-linejoin="round" /></g>`)],
};
export const HatIcon = ({ id }) => html`<svg viewBox=${{ flag: '-32 -80 60 60', umbrella: '-42 -92 70 70', star: '-32 -82 50 50', scarf: '4 -22 48 40', glasses: '14 -38 34 32' }[id] || '6 -62 48 46'} aria-hidden="true">${HATS[id][1]()}</svg>`;

// พา Moga ไปหาของขวัญ: เรื่องเล็ก ๆ สามอย่างของวัน ทำได้หนึ่งอย่าง ดอกไม้บานหนึ่งดอก Moga เดินไปอีกช่วง
import { kit } from '../core/kit.js';
import { away } from '../core/world.js';
import { html } from '../core/i18n.js';
import { useEffect, useRef, useState } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { giftSteps, giftReady, giftOpened, openGift } from '../core/play.js';
import { skyOf } from '../core/view.js';
import { ROAD, seasonOf } from '../art/season.js';
import { useCanvas } from './canvas.js';
import { act } from './scenes.js';
import { goDay } from './today.js';
import { Snail, petal } from './ui.js';
import { Icon } from './icons.js';

const PLACE = { bloom: '', feel: 'feel', good: 'good' }, STOP = [.9, 2.5, 4.1], WALK = [-.1, 1.65, 3.25, 5], H = () => 196;
const Bloom = ({ on, c = '#ff9dbd' }) => kit().Done && away() ? html`<g class=${on ? 'open3' : ''} transform="translate(0 -20)"><${kit().Done} on=${on} c=${c} /></g>` : html`<path d="M0 2V-24" stroke="#5fae78" stroke-width="3" stroke-linecap="round" /><path d="M0-5q9-1 10-9-9 0-10 9zM0-9q-8-1-9-8 8 0 9 8z" fill="#7fcb93" />${on ? html`<g class="open3"><g transform="translate(0 -30) scale(1.150)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill=${c} stroke="#fff" stroke-width="1" />`)}<circle r="4.200" fill="#ffe487" /></g></g>` : html`<path d="M-6-24Q-8-37 0-41 8-37 6-24z" fill="#e6d2f7" /><path d="M-7-24q7 5 14 0l-2.500-7L0-27l-4.500-4z" fill="#7fcb93" />`}`;
const Box = ({ open, shake }) => html`<ellipse cy="2" rx="28" ry="4" fill="#141a3c" opacity=".22" /><g class=${shake ? 'shake' : ''}>${shake && html`<circle cy="-20" r="38" fill="#fff3b0" opacity=".45" />`}<rect x="-22" y="-30" width="44" height="32" rx="6" fill="#b79bff" /><path d="M-5-30H5V2H-5z" fill="#ffe487" />
  ${open ? html`<g transform="translate(5 -52) rotate(16)"><rect x="-26" y="-7" width="52" height="13" rx="5" fill="#cbb4ff" /><path d="M-5-7H5V6H-5z" fill="#ffe487" /></g><g fill="#fff3c4"><circle cx="-13" cy="-37" r="2.500" /><circle cx="0" cy="-38" r="2" /><circle cx="-24" cy="-52" r="2" /></g>` : html`<rect x="-26" y="-41" width="52" height="13" rx="5" fill="#cbb4ff" /><path d="M-5-41H5V-28H-5z" fill="#ffe487" /><path d="M0-41C-7-56-22-54-18-45-15-39-6-40 0-41 6-40 15-39 18-45 22-54 7-56 0-41z" fill="#ffd95c" />`}</g>`;

let seen = { day: '', n: 0 }; // เดินต่อจากจุดที่เห็นครั้งก่อน
export function GiftWalk() {
  const ref = useRef(), live = useRef({ items: [] }), sky = skyOf(), kind = seasonOf(+S.day.slice(5, 7)), size = useCanvas(ref, live, 'gift' + kind, sky, H, ROAD[kind]), h = 196, w = size ? size[0] / size[1] * h : 500, at = ROAD[kind].spots(w, h);
  const steps = giftSteps().sort((a, b) => b.done - a.done), n = steps.filter(s => s.done).length, ready = giftReady(), opened = giftOpened(), [pos, setPos] = useState(seen.day === S.day ? seen.n : n);
  useEffect(() => { const id = setTimeout(() => { setPos(n); seen = { day: S.day, n }; }, 500); return () => clearTimeout(id); }, [n, S.day]);
  const on = t => { const i = Math.max(0, Math.min(5, Math.floor(t))), f = t - i, a = at[i], b = at[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * (f * f * (3 - 2 * f))]; }; // จุดบนทางเดิน
  const spot = on(WALK[pos]), bx = Math.min(w - 40, at[6][0]), left = 3 - n;
  return html`<section class="panel gwalk"><header><div><h2>${`Walk ${S.profile.buddy} to the gift`}</h2><p>${opened ? 'Gift opened. A new one arrives tomorrow.' : ready ? 'We are here! Open your gift.' : n ? `${left} more to go` : 'Three little things and we are there.'}</p></div>${ready && html`<button class="btn mini" onClick=${openGift}><${Icon} n="gift" s=${18} />Open</button>`}</header>
    <div class="gw" ref=${ref}><canvas aria-hidden="true"></canvas>${size && html`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${n} of 3">${steps.map((s, i) => html`<g key=${s.id} transform="translate(${on(STOP[i])[0]} ${on(STOP[i])[1] - 7})">${s.done && html`<ellipse cy="1" rx="34" ry="13" fill="#fff0b8" opacity=".3" /><ellipse cy="1" rx="19" ry="7" fill="#fff6d2" opacity=".45" />`}<${Bloom} on=${s.done} c=${['#ff9dbd', '#ffb27d', '#a7b2fa'][i]} /></g>`)}
      <g transform="translate(${bx} ${at[6][1] + 3})" ...${ready ? act('Open your gift', openGift) : {}}><${Box} open=${opened} shake=${ready} /></g><g class="gm" style="transform:translate(${spot[0]}px,${spot[1] + 5}px)"><g transform="scale(.720)"><${Snail} x=${0} y=${0} mood="happy" /></g></g></svg>`}</div>
    <ul>${steps.map((s, i) => html`<li key=${s.id} class=${s.done ? 'on' : ''}>${s.done ? html`<span><i style="--c:${['#ff9dbd', '#ffb27d', '#a7b2fa'][i]}"></i>${s.name}</span>` : html`<button onClick=${() => goDay(PLACE[s.id])}><i></i>${s.name}</button>`}</li>`)}</ul></section>`;
}

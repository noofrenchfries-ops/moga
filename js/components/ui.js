import { Cute, CUTE } from './cute.js';
import { away, onWorld, world, hero, PETAL } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html } from '../core/i18n.js';
import { useLayoutEffect, useRef, useEffect } from '../vendor/preact.js';
import { Icon } from './icons.js';
import { tint } from '../core/config.js';
import { HATS } from './hats.js';
import { burst } from '../core/play.js';
import { colorOf } from '../core/config.js';
import { S, setStatus } from '../core/store.js';

export let petal = PETAL[world()]; onWorld(() => { petal = PETAL[world()]; }); // สวนเป็นกลีบ อวกาศเป็นแฉกดาว
/** ช่องติ๊กของแอป: วงกลม → ดอกตูม → ดอกไม้บาน */
export function FlowerCheck({ task, size = 30, day }) {
  const { status, categoryId, title } = task, done = status === 'done';
  return html`<button class="fcheck ${status}" style=${tint(S.categories[categoryId]?.color)} role="checkbox" aria-checked=${done}
    aria-label=${done ? `Not done yet: ${title}` : `Done: ${title}`} title=${done ? 'Tap to turn it back into a bud' : 'Let it bloom'}
    onClick=${e => { e.stopPropagation(); setStatus(task.id, done ? 'todo' : 'done', day); if (!done) burst(e.currentTarget, colorOf(S.categories[categoryId]?.color)[0], `+${S.tasks[task.id]?.xp || 0} XP`); }}>
    <svg width=${size} height=${size} viewBox="-15 -15 30 30" aria-hidden="true">
      ${done ? html`<g class="bloom">${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a})" />`)}</g>
        <circle r="6.5" class="core" /><path d="m-3 .2 2.2 2.2L3.2-2.2" class="tick" />`
      : html`<circle r="10.5" class="ring" />${status === 'doing' && html`<path class="half" d="M0-6.5a6.5 6.5 0 0 1 0 13z" />`}`}
    </svg></button>`;
}
export const Dot = ({ color }) => html`<i class="dot" style=${tint(color)}></i>`;
export const Seg = ({ label, value, options, on, cls = '' }) => html`<div class="seg ${cls}" role="group" aria-label=${label}>
  ${options.map(([k, v, icon]) => html`<button type="button" class="k-${k}" aria-pressed=${k === value} onClick=${() => on(k)}>${CUTE[icon] ? html`<${Cute} n=${icon} s=${30} />` : icon && html`<${Icon} n=${icon} s=${17} />`}${v}</button>`)}</div>`;

export function Dialog({ label, cls = '', close, children }) {
  const ref = useRef();
  useLayoutEffect(() => { const d = ref.current; if (!d.open) d.showModal(); return () => d.open && d.close(); }, []);
  return html`<dialog ref=${ref} class=${cls} aria-label=${label} onCancel=${e => { e.preventDefault(); close(); }} onClose=${() => { if (ref.current) close(); }}
    onPointerDown=${e => { if (e.target === ref.current) close(); }}>${children}</dialog>`;
}
/** พื้นที่ว่างแบบมีน้องหอยทาก */
export const Empty = ({ title, text, action, run, mood = 'rest' }) => html`<div class="empty">
  <svg viewBox="0 0 170 92" width="170" height="92" aria-hidden="true">
    <ellipse cx="85" cy="80" rx="74" ry="8" fill="var(--ground)" /><${Snail} x=${78} y=${80} mood=${mood} />
    ${[[24, 'butter'], [142, 'rose'], [156, 'sky']].map(([x, c]) => html`<g transform="translate(${x} 78)" style=${tint(c)}><path d="M0 0V-14" stroke="#80c689" stroke-width="3" stroke-linecap="round" />
      <g transform="translate(0 -17) scale(.62)">${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a})" fill="var(--c)" />`)}<circle r="3.5" fill="#fff8e1" /></g></g>`)}
  </svg><b>${title}</b>${text && html`<p>${text}</p>`}${action && html`<button class="btn soft" onClick=${run}>${action}</button>`}</div>`;

export function Snail({ x, y, mood = 'walk', shell }) {
  const c = shell || S.profile.shell, hat = HATS[S.profile.hat];
  const [, Hero, at, top] = away() ? kit().heroes[hero()] : [];
  if (away()) return html`<g class="snail ${mood}" style="${tint(c)};transform:translate(${x}px,${y}px)"><g class="bob"><ellipse cx="2" cy="2" rx="27" ry="4" fill="#241a5a" opacity=".26" /><${Hero} mood=${mood} bare=${hat && !['scarf', 'glasses', 'flag', 'umbrella'].includes(S.profile.hat)} hat=${hat && html`<g transform=${at[S.profile.hat] || top}>${hat[1]()}</g>`} /></g></g>`;
  return html`<g class="snail ${mood}" style="${tint(c)};transform:translate(${x}px,${y}px)"><g class="bob">${mood !== 'hide' && html`<ellipse cx="4" cy="1" rx="44" ry="4.5" fill="#3d2b52" opacity=".26" />`}
    <g class="halo8" stroke-linejoin="round" stroke-linecap="round">${mood !== 'hide' && html`<path d="M-40 0c8-1 12-7 20-9h32c9 0 8-9 9-15 1-9 17-9 18 1 1 14-6 23-20 23z" /><g class="feel"><path d="M24-28 21-43M34-28l5-14" class="stalk8" /><circle cx="21" cy="-44" r="3.600" /><circle cx="39.500" cy="-43" r="3.600" /></g>`}<circle cx="-7" cy="-27" r="22" /></g>
    ${mood !== 'hide' && html`<path d="M-40 0c8-1 12-7 20-9h32c9 0 8-9 9-15 1-9 17-9 18 1 1 14-6 23-20 23z" fill="var(--snail)" />
    <path d="M-40 0c8-1 12-3 20-4h40c10 0 16-8 18-17 1 13-6 21-19 21z" fill="var(--snail2)" />
    <g class="feel"><path d="M24-28 21-43M34-28l5-14" stroke="var(--snail)" stroke-width="3.5" stroke-linecap="round" /><circle cx="21" cy="-44" r="3.6" class="shell8" /><circle cx="39.5" cy="-43" r="3.6" class="shell8" /></g>
    ${mood === 'rest' ? html`<path d="M23-21q3 3 6 0M33-21q2.5 3 5 0" stroke="#3f2f4c" stroke-width="2" fill="none" stroke-linecap="round" />`
    : html`<g class="blink"><circle cx="27" cy="-22" r="2.6" fill="#3f2f4c" /><circle cx="35.5" cy="-22" r="2.6" fill="#3f2f4c" /></g>`}
    <path d="M29.5-16q2 2 4 0" stroke="#3f2f4c" stroke-width="1.8" fill="none" stroke-linecap="round" />
    <circle cx="23" cy="-15.5" r="2.6" fill="#ffa6b4" opacity=".8" /><circle cx="38" cy="-15.5" r="2.2" fill="#ffa6b4" opacity=".8" />
    `}
    <circle cx="-7" cy="-27" r="22" class="shell8" /><path d="M-7-49a22 22 0 0 1 20 13 30 30 0 0 0-39 3 22 22 0 0 1 19-16z" fill="#fff" opacity=".22" /><ellipse cx="-14" cy="-38" rx="9" ry="5.5" transform="rotate(-32 -14 -38)" fill="#fff" opacity=".5" /><path d="M-26-16a22 22 0 0 0 40-3 26 26 0 0 1-40 3z" fill="var(--d)" opacity=".28" />
    <path d="M-7-27a4 4 0 0 1 7 3c0 7-10 9-14 3-5-8 2-17 11-16 9 1 13 9 11 17" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".96" />${mood !== 'hide' && hat && hat[1]()}
  </g></g>`;
}
/** จุดแดงเล็ก = วันหยุด */
export const HolIcon = () => html`<svg class="holi" viewBox="-6 -6 12 12" width="12" height="12" aria-hidden="true"><circle r="4.500" /></svg>`;

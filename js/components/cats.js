// ป้ายหมวดหมู่: รูปประจำหมวด และตารางเลือกหมวด (รวมหมวดแนะนำที่ยังไม่ได้สร้าง)
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html } from '../core/i18n.js';
import { catChoices } from '../core/store.js';
import { tint, STARTER } from '../core/config.js';
import { petal } from './ui.js';
import { Icon } from './icons.js';

export const CAT_ICONS = {
  work: html`<path d="M-6-8v-5H6v5" fill="none" stroke="var(--d)" stroke-width="3" /><rect x="-15" y="-9" width="30" height="21" rx="5" fill="var(--c)" /><path d="M-15-1h30v4h-30z" fill="var(--d)" opacity=".4" /><rect x="-3" y="-3" width="6" height="7" rx="1.5" fill="#fff" />`,
  home: html`<path d="M-11 13V-2h22v15z" fill="#fff" stroke="var(--d)" stroke-width="2" /><path d="M-16 0 0-14 16 0z" fill="var(--c)" stroke="var(--d)" stroke-width="2" stroke-linejoin="round" /><path d="M-4 13V5h8v8z" fill="var(--d)" />`,
  cook: html`<path d="M8 1l10-6" stroke="var(--d)" stroke-width="4" stroke-linecap="round" /><circle cx="-3" cy="2" r="13" fill="var(--d)" /><circle cx="-3" cy="2" r="10" fill="var(--c)" /><path d="M-9 1q2-6 7-4 6-1 5 4 0 5-6 4-6 1-6-4z" fill="#fff" /><circle cx="-2" cy="1" r="2.6" fill="#ffc757" />`,
  play: html`<path d="M-9-8H9q7 0 8 11 0 9-5 8-3-1-6-6h-12q-3 5-6 6-5 1-5-8 1-11 8-11z" fill="var(--c)" stroke="var(--d)" stroke-width="2" /><path d="M-8-3v6M-11 0h6" stroke="var(--d)" stroke-width="2.4" stroke-linecap="round" /><circle cx="7" cy="-2" r="1.9" fill="var(--d)" /><circle cx="11" cy="2" r="1.9" fill="var(--d)" />`,
  film: html`<rect x="-15" y="-3" width="30" height="16" rx="3" fill="var(--c)" /><g transform="rotate(-9 -14 -4)"><rect x="-15" y="-11" width="30" height="7" rx="2" fill="var(--d)" /><path d="M-9-11l-3 7M-1-11l-3 7M7-11l-3 7" stroke="#fff" stroke-width="2.6" /></g><path d="M-3 1l8 4-8 4z" fill="#fff" />`,
  coin: html`<path d="M-5-9Q-17 0-13 9-11 14 0 14T13 9Q17 0 5-9z" fill="var(--c)" stroke="var(--d)" stroke-width="2" /><path d="M-6-14H6L4-9h-8z" fill="var(--d)" /><circle cy="3" r="5" fill="#fff" opacity=".85" /><path d="M0 0v6" stroke="var(--d)" stroke-width="2" stroke-linecap="round" />`,
  leaf: html`<path d="M-13 13C-17-7-2-15 14-13 16 4 6 16-13 13z" fill="var(--c)" /><path d="M-14 15Q-4 3 7-7M-6 6l-1-8M0 0l8 1" stroke="var(--d)" stroke-width="2" fill="none" stroke-linecap="round" />`,
  car: html`<path d="M-11-2-7-10H6l5 8z" fill="#fff" stroke="var(--d)" stroke-width="2" stroke-linejoin="round" /><rect x="-17" y="-3" width="34" height="11" rx="4" fill="var(--c)" /><circle cx="-9" cy="9" r="4.5" fill="var(--d)" /><circle cx="9" cy="9" r="4.5" fill="var(--d)" /><circle cx="-9" cy="9" r="1.6" fill="#fff" /><circle cx="9" cy="9" r="1.6" fill="#fff" />`,
  book: html`<path d="M0-8Q-8-13-16-10V9Q-8 6 0 11 8 6 16 9V-10Q8-13 0-8z" fill="#fff" stroke="var(--d)" stroke-width="2" stroke-linejoin="round" /><path d="M0-8Q-8-13-16-10V9Q-8 6 0 11z" fill="var(--c)" /><path d="M0-8v19M5-4l7-2M5 1l7-2" stroke="var(--d)" stroke-width="1.8" fill="none" stroke-linecap="round" />`,
  cup: html`<path d="M10-3q8-1 7 5T8 8" fill="none" stroke="var(--d)" stroke-width="2.6" /><path d="M-13-5h24q0 18-12 18T-13-5z" fill="var(--c)" /><path d="M-6-9q-3-3 0-6M1-9q-3-3 0-6" stroke="var(--d)" stroke-width="2" fill="none" stroke-linecap="round" />`,
  jar: html`<rect x="-9" y="-14" width="18" height="5" rx="2" fill="var(--d)" /><path d="M-9-9Q-14-6-14 0v8q0 6 6 6H8q6 0 6-6V0q0-6-5-9z" fill="#fff" stroke="var(--d)" stroke-width="2" /><path d="M-13 2h26v6q0 5-5 5H-8q-5 0-5-5z" fill="var(--c)" />`,
  heart: html`<path d="M0 13C-22-2-16-15-6-14-2-13 0-9 0-7 0-9 2-13 6-14 16-15 22-2 0 13z" fill="var(--c)" stroke="var(--d)" stroke-width="2" />`,
  star: html`<path d="M0-15 4.5-5 15-4 7 3.5 9.5 14 0 8.5-9.5 14-7 3.5-15-4-4.5-5z" fill="var(--c)" stroke="var(--d)" stroke-width="2" stroke-linejoin="round" />`,
  flower: html`${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a}) scale(1.25)" fill="var(--c)" />`)}<circle r="5" fill="#fff5d2" stroke="var(--d)" stroke-width="1.6" />`,
};
const guess = name => STARTER.find(([n]) => n.toLowerCase() === (name || '').toLowerCase())?.[2];
export const iconOf = c => CAT_ICONS[c?.icon] ? c.icon : guess(c?.name) || 'flower';
export const CatIcon = ({ c, s = 22 }) => html`<svg class="caticon" width=${s} height=${s} viewBox="-19 -18 38 36" aria-hidden="true">${away() && kit().cat ? kit().cat(c) : CAT_ICONS[iconOf(c)]}</svg>`;

export const CatBadges = ({ value, on, onNew, small }) => html`<div class="badges ${small ? 'small' : ''}" role="group" aria-label="Category">${catChoices().map(c => html`<button type="button" key=${c.id} style=${tint(c.color)} aria-pressed=${c.id === value} onClick=${() => on(c.id === value ? '' : c.id)}><${CatIcon} c=${c} s=${small ? 20 : 26} /><span>${c.name}</span></button>`)}
  ${onNew && html`<button type="button" class="add" onClick=${onNew}><${Icon} n="plus" s=${18} /><span>New</span></button>`}</div>`;

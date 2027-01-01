// ต้นไม้ของตัวฉันที่อยากเป็น: การ์ด หน้าต่างปลูก และทุกครั้งที่ทำได้
import { html, U, tr } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { saveGoal, removeGoal } from '../core/vision.js';
import { selves, momentsOf } from '../core/become.js';
import { COLORS, tint } from '../core/config.js';
import { fmtMonth, fmtShort, relDay, pl } from '../core/dates.js';
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { Dialog, petal } from './ui.js';
import { Icon } from './icons.js';
import { Kinds, landed } from './kinds.js';
import { open, Form, Foot, Swatches, Flowers } from './modals.js';

const LEAF = 'M0 0C-7-4-9-15 0-23 9-15 7-4 0 0z', GREEN = ['#7ccb8d', '#5fb97c', '#a3dca0', '#8ed3a4'];
/** หนึ่งครั้ง = หนึ่งใบ ครั้งที่ให้ดอกไม้ 4-5 ดอกจะมีดอกบานข้างใบ ต้นสูงขึ้นเรื่อย ๆ */
export function BeTree({ list, size = 150 }) {
  if (away()) return html`<${kit().Be} list=${list} size=${size} />`;
  const n = list.length, m = Math.min(n, 70), h = 34 + Math.min(n, 26) * 2.700, w = 2.6 + Math.min(n, 40) * .16, old = [...list].reverse().slice(0, 70);
  const leaf = (x, y, r, s, i, k = '') => html`<path class=${k} d=${LEAF} transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill=${GREEN[i % 4]} />`;
  return html`<svg class="betree" viewBox="-80 -152 160 162" width=${size} height=${size} aria-hidden="true"><ellipse cy="2" rx="48" ry="7" fill="var(--ground)" /><path d="M${-w} 1Q${-w * .4} ${-h * .5} -1 ${-h}H1Q${w * .5} ${-h * .5} ${w} 1z" fill=${n > 9 ? '#b98a6d' : '#74bd84'} /><g>
    ${n > 9 && [[-.42, .72, .5], [.42, .74, .52], [0, 1.02, .6]].map(([a, b, q]) => { const R = 20 + Math.min(n, 30) * .620; return html`<ellipse cx=${a * R * 1.5} cy=${-h * b} rx=${R * q * 1.500} ry=${R * q * 1.250} fill="#a9dfae" opacity=".5" />`; })}
    ${old.map((q, i) => { const side = i % 2 ? 1 : -1, u = (i * .5698 + .15) % 1, by = -h * (.42 + .56 * u), L = (15 + Math.min(n, 32) * .95) * (1.05 - .5 * u) * (n > 9 ? .16 + .84 * Math.sqrt((i * .7549 + .3) % 1) : .55 + .45 * ((i * .37) % 1)), x = side * L, y = by - L * (n > 9 ? .62 : .42 + .3 * u); return html`<g key=${q.day + q.id}><path d="M0 ${by}Q${x * .5} ${by - 1} ${x} ${y}" fill="none" stroke=${n > 9 ? '#b98a6d' : '#74bd84'} stroke-width=${n > 9 ? 1 : 1.5} opacity=${n > 9 ? .16 : 1} stroke-linecap="round" />${leaf(x, y, side * (48 - 22 * u), .82 + (i % 3) * .1, i, i === old.length - 1 ? 'new7' : '')}${q.rate >= 4 && html`<g transform="translate(${x + side * 5} ${y + 1}) scale(.620)">${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a})" fill="var(--c)" stroke="#fff" stroke-width="1" />`)}<circle r="3.600" fill="#ffe487" /></g>`}</g>`; })}
    ${leaf(0, -h + 2, -30, .95, 1)}${leaf(0, -h + 2, 30, .95, 0)}</g></svg>`;
}
const HINTS = [['Stay calmer', 'I take a breath before I answer'], ['Say no more easily', 'I say no without explaining too much'], ['Be kinder to myself', 'I catch the harsh voice and soften it']];
function Self({ g }) {
  const list = momentsOf(g.id), n = list.length, now = list.filter(w => w.day.slice(0, 7) === S.day.slice(0, 7)).length, last = list[0], all = () => open('grown', { id: g.id });
  return html`<li class="be7" id="be-${g.id}" style=${tint(g.color)}><button class="pic7" aria-label="Every time: ${g.name}" onClick=${all}><${BeTree} list=${list} /></button>
    <div><h3><${U} t=${g.name} /></h3>${g.why && html`<p class="cue7"><${U} t=${g.why} /></p>`}
      <p class="sub2">${n ? html`<b>${`Did it ${n} times`}</b>${` · ${now} this month`}` : 'The first time you manage it, the first leaf opens.'}</p>
      ${last && html`<p class="last7"><small>${relDay(last.day)}</small><span><${U} t=${last.name} /></span></p>`}
      <span class="acts"><button class="btn mini go7" onClick=${() => open('win', { day: S.day, be: g.id })}><${Icon} n="sprout" s=${17} />I did it today</button>${n > 0 && html`<button class="btn soft mini" onClick=${all}>Every time</button>`}<button class="icon" aria-label="Edit ${g.name}" onClick=${() => open('be', { id: g.id })}><${Icon} n="edit" /></button></span></div></li>`;
}
export function Selves() {
  const list = selves();
  return html`<section class="block"><header><div><h2>Who I am growing into${list.length > 0 && html`<small>${list.length}</small>`}</h2><p class="sub2">No finish line here. Every time you manage it, a leaf opens, and leaves never fall.</p></div><button class="btn soft" onClick=${() => open('be')}><${Icon} n="plus" s=${18} />New tree</button></header>
    ${list.length ? html`<ul class="goals">${list.map(g => html`<${Self} key=${g.id} g=${g} />`)}</ul>` : html`<div class="blank start7"><${BeTree} list=${[]} size=${96} /><div><p>What would you like to be a little more of?</p><span>${HINTS.map(([name, why]) => html`<button class="btn soft mini" onClick=${() => open('be', { name, why })}>${name}</button>`)}</span></div></div>`}</section>`;
}
export function Be({ id, name = '', why = '', pick, task }) {
  const old = S.goals[id], [x, setX] = useState(() => ({ name: tr(name), why: tr(why), by: '', color: Object.keys(COLORS)[(Object.keys(S.goals).length * 3 + 1) % 9], year: S.day.slice(0, 4), kind: 'be', ...old })), set = p => setX({ ...x, ...p }), ok = x.name.trim(), save = () => { const g = saveGoal({ ...x, name: ok, why: x.why.trim() }); if (pick) landed('be', g, task); };
  return html`<${Form} pick=${pick} task=${task} title=${old ? 'Edit tree' : 'New tree'} submit=${() => ok ? void save() : false}>${pick && html`<${Kinds} at="be" name=${x.name} task=${task} />`}
    ${!old && selves().length > 1 && html`<p class="hint">You are already growing ${selves().length} trees. One or two at a time grow best.</p>`}
    <label>I want to<input id="be-name" autofocus maxlength="80" autocomplete="off" placeholder="e.g. Stay calmer" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <label>How will I know I did it? (optional)<textarea id="be-why" rows="2" maxlength="200" placeholder="e.g. I take a breath before I answer" value=${x.why} onInput=${e => set({ why: e.target.value })}></textarea></label>
    <${Swatches} value=${x.color} on=${color => set({ color })} /><${Foot} del=${old && (() => removeGoal(id))} ok=${ok} label=${old ? 'Save' : 'Plant it'} /></${Form}>`;
}
/** ทุกครั้งที่ทำได้ แยกตามเดือน */
export function Grown({ id }) {
  const g = S.goals[id], list = momentsOf(id), months = [...new Set(list.map(w => w.day.slice(0, 7)))], shut = () => setUI({ modal: null });
  return g && html`<${Dialog} label="Every time" cls="card grown7" close=${shut}><header style=${tint(g.color)}><${BeTree} list=${list} size=${190} /><h2><${U} t=${g.name} /></h2>${list.length > 0 && html`<p>${`Did it ${list.length} times since ${fmtShort(list[list.length - 1].day)}`}</p>`}</header>
    ${months.map(m => { const l = list.filter(w => w.day.startsWith(m)); return html`<section key=${m}><h3>${fmtMonth(m + '-01')}<small>${pl(l.length, 'time')}</small></h3><ul>${l.map(w => html`<li key=${w.day + w.id}><button onClick=${() => open('win', { day: w.day, id: w.id })}><small>${fmtShort(w.day)}</small><span><${U} t=${w.name} /></span>${w.rate > 0 && html`<${Flowers} n=${w.rate} />`}</button></li>`)}</ul></section>`; })}
    ${!list.length && html`<p class="hint">The first time you manage it, the first leaf opens.</p>`}<footer><button class="btn soft" onClick=${shut}>Close</button><button class="btn" onClick=${() => open('win', { day: S.day, be: id })}>I did it today</button></footer></${Dialog}>`;
}

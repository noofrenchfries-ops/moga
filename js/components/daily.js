import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html, U } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { burst } from '../core/play.js';
import { COLORS, tint, colorOf } from '../core/config.js';
import { MOODS, HABIT_XP, entry, saveEntry, todayHabits, toggleHabit, marked, habits, saveHabit, PARTS, partOf, removeHabit, moveUp, winsOf, planned } from '../core/habits.js';
import { winsIn } from '../core/jars.js';
import { DOW, fmtLong, fmtName, pl, parse, addDays } from '../core/dates.js';
import { Dialog, Seg, Snail, petal } from './ui.js';
import { open, Flowers } from './modals.js';
import { Face } from './faces.js';
import { Icon } from './icons.js';
import { Dusk } from './dusk.js';
import { Head7, Kinds, landed } from './kinds.js';
import { Cute } from './cute.js';

export { Face };

export function Mood({ day }) {
  const now = entry(day).mood;
  return html`<div class="moods" role="group" aria-label="Mood and energy, ${fmtLong(day)}">${Object.entries(MOODS).map(([k, [name, c]]) => html`<button key=${k} style=${tint(c)} aria-pressed=${k === now}
    onClick=${() => saveEntry(day, { mood: k === now ? '' : k })}><${Face} m=${k} s=${62} /><span>${name}</span></button>`)}</div>`;
}
export const Tick = ({ h, d }) => { const on = marked(h, d); return html`<button class="htick" style=${tint(h.color)} role="checkbox" aria-checked=${on} aria-label="${h.name} ${fmtLong(d)}" onClick=${e => { toggleHabit(h.id, d); if (!on) burst(e.currentTarget, colorOf(h.color)[0]); }}>${on && html`<${Icon} n="check" s=${20} />`}</button>`; };
const Part = ({ k }) => { const [name, icon, c] = PARTS[k]; return html`<h3 class="part" style=${tint(c)}><${Cute} n=${icon} s=${34} />${name}</h3>`; };
export { Part };
/** เดินไล่ทีละข้อ: เห็นแค่ข้อเดียว ติ๊กหรือข้าม */
export function RoutineDialog() {
  const k = S.ui.routine, [ids] = useState(() => todayHabits().filter(h => partOf(h) === k && !marked(h, S.day)).map(h => h.id)), [i, setI] = useState(0), shut = () => setUI({ routine: '' }), h = S.habits[ids[i]], did = ids.filter(id => S.habits[id] && marked(S.habits[id], S.day)).length, next = () => setI(i + 1);
  return html`<${Dialog} label=${PARTS[k][0]} cls="card flow" close=${shut}><${Part} k=${k} /><div class="dots7" role="img" aria-label="${Math.min(i + 1, ids.length)} of ${ids.length}">${ids.map((id, j) => html`<i key=${id} class="${S.habits[id] && marked(S.habits[id], S.day) ? 'on' : ''} ${j === i ? 'now' : ''}" style=${tint(S.habits[id]?.color)}></i>`)}</div>
    ${h ? html`<div class="step" key=${h.id} style=${tint(h.color)}><svg viewBox="-46 -58 92 64" width="118" height="82" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg><h2><${U} t=${h.name} /></h2><p>${i ? 'And then this one.' : 'Just this one for now.'}</p>
      <button class="btn big2" autofocus onClick=${e => { if (!marked(h, S.day)) { toggleHabit(h.id, S.day); burst(e.currentTarget, colorOf(h.color)[0]); } next(); }}><${Icon} n="check" s=${20} />Did it</button><button class="link" onClick=${next}>Skip this one today</button></div>`
    : html`<div class="step"><svg viewBox="-46 -58 92 64" width="118" height="82" aria-hidden="true"><${Snail} x=${0} y=${0} mood="rest" /></svg><h2>${did ? k === 'evening' ? 'Good night, gardener' : 'Ready for the day' : 'That is okay too'}</h2><p>${did ? `${pl(did, 'little thing')} for yourself. Moga is smiling.` : 'Rest is part of the garden.'}</p><button class="btn" autofocus onClick=${shut}>Close</button></div>`}</${Dialog}>`;
}
const PRESET = [['Every day', [0, 1, 2, 3, 4, 5, 6]], ['Weekdays', [1, 2, 3, 4, 5]], ['Weekends', [0, 6]]];
export function HabitDialog() {
  const { id, pick, task } = S.ui.habit, old = S.habits[id], [x, setX] = useState({ name: old?.name || S.ui.habit.name || '', color: old?.color || Object.keys(COLORS)[habits().length * 3 % 10], days: old?.days || PRESET[0][1], when: old ? partOf(old) : S.ui.habit.when || 'any', every: old?.every || 0, from: old?.from || '' }), [miss, setMiss] = useState(false);
  const shut = () => setUI({ habit: null }), ok = x.name.trim() && x.days.length, today = x.every && planned(x, S.day), from = n => setX({ ...x, every: 2, from: addDays(S.day, n) });
  const flip = d => setX({ ...x, every: 0, days: x.days.includes(d) ? x.days.filter(n => n !== d) : [...x.days, d].sort() });
  return html`<${Dialog} label="Habit" cls=${pick ? 'card pick7' : 'card'} close=${shut}><form onSubmit=${e => { e.preventDefault(); if (!ok) { setMiss(true); if (!x.name.trim()) document.getElementById('h-name').focus(); return; } const h = saveHabit({ ...(id && { id }), ...x, name: x.name.trim() }); shut(); if (pick) landed('habit', h, task); }}>
    ${pick ? html`<${Head7} task=${task} close=${shut} />` : html`<h2>${id ? 'Edit habit' : 'New habit'}</h2>`}${pick && html`<${Kinds} at="habit" name=${x.name} task=${task} />`}
    <label>Name<input id="h-name" autofocus maxlength="60" autocomplete="off" placeholder="e.g. Walk for 30 minutes" value=${x.name} onInput=${e => setX({ ...x, name: e.target.value })} /></label>${miss && !x.name.trim() && html`<p class="hint warn" role="alert">Give it a name first</p>`}
    <div class="fl">Part of the day<${Seg} label="Part of the day" cls="trio" value=${x.when} options=${Object.entries(PARTS).map(([k, p]) => [k, p[0], p[1]])} on=${when => setX({ ...x, when })} /></div>
    <div class="fl">Which days?${x.every ? html`<div class="alt2"><${Seg} label="Start" value=${today ? 'today' : 'next'} options=${[['today', 'Start today'], ['next', 'Start tomorrow']]} on=${v => from(v === 'today' ? 0 : 1)} /><p>${[0, 1, 2, 3].map(n => addDays(S.day, n * 2 + (today ? 0 : 1))).map(d => html`<span key=${d}><small>${DOW[parse(d).getDay()]}</small>${+d.slice(8)}</span>`)}<i>…</i></p></div>` : html`<div class="dows" role="group" aria-label="Days">${[1, 2, 3, 4, 5, 6, 0].map(d => html`<button type="button" aria-pressed=${x.days.includes(d)} onClick=${() => flip(d)}>${DOW[d]}</button>`)}</div>`}
      <div class="presets">${PRESET.map(([n, days]) => html`<button type="button" class="link" aria-pressed=${!x.every && days.join() === x.days.join()} onClick=${() => setX({ ...x, days, every: 0 })}>${n}</button>`)}<button type="button" class="link" aria-pressed=${!!x.every} onClick=${() => from(0)}>Every other day</button></div></div>
    ${!x.days.length && html`<p class="hint warn">Pick at least one day</p>`}
    <div class="fl">Color<div class="swatches" role="group" aria-label="Choose a color">${Object.entries(COLORS).map(([k, c]) => html`<button type="button" style=${tint(k)} aria-label=${c[2]} title=${c[2]} aria-pressed=${k === x.color} onClick=${() => setX({ ...x, color: k })}>${k === x.color && html`<${Icon} n="check" />`}</button>`)}</div></div>
    ${id && html`<div class="mins"><button type="button" class="btn soft mini" onClick=${() => moveUp(id)}><${Icon} n="up" s=${17} />Move up</button><button type="button" class="btn danger mini" onClick=${() => { shut(); removeHabit(id); }}><${Icon} n="trash" s=${17} />Delete</button></div>`}
    <footer><button type="button" class="btn soft" onClick=${shut}>Cancel</button><button class="btn ${ok ? '' : 'dim'}">${id ? 'Save' : 'Add habit'}</button></footer></form></${Dialog}>`;
}
export const habitHint = `Each habit you tick today earns ${HABIT_XP} XP. You can tick past days too, without XP.`;

/* ---------- ขวดหิ่งห้อย ---------- */
const JAR = 'M-34-74Q-44-68-44-54V-12Q-44 0-32 0H32Q44 0 44-12V-54Q44-68 34-74z';
/** หิ่งห้อยหนึ่งตัว ยิ่งให้ดอกไม้เยอะ ยิ่งตัวใหญ่และสว่าง */
const Bug = ({ n = 0 }) => away() ? html`<${kit().Light} n=${n} />` : html`<circle r=${5.5 + n * 2} fill="#ffe873" opacity=${.14 + n * .035} /><circle r=${3.4 + n * 1.1} fill="#ffe873" opacity=${.3 + n * .09} /><circle r=${1.9 + n * .5} fill="#fffbdc" />`;
export const Fly = ({ n, s = 40 }) => html`<svg class="fly" width=${s} height=${s} viewBox="-20 -20 40 40" aria-hidden="true"><rect x="-20" y="-20" width="40" height="40" rx="12" fill="#5b4a8c" /><${Bug} n=${n} /></svg>`;
const AT = [[4, -40], [-22, -24], [24, -22], [-20, -54], [23, -55], [1, -18]];
export const Jar = ({ list }) => away() && kit().Jar ? html`<${kit().Jar} list=${list} />` : html`<svg class="jar" viewBox="-54 -100 108 106" width="96" height="94" aria-hidden="true"><path d=${JAR} fill="#5b4a8c" opacity=".88" /><path d="M-44-14q22 8 44 2t44 2v-2Q44 0 32 0H-32Q-44 0-44-12z" fill="#6fae86" />
  ${list.slice(0, 22).map((w, i) => { const [x, y] = list.length <= AT.length ? AT[i] : [-32 + i * 29 % 65, -22 - i * 17 % 44]; return html`<g key=${(w.day || '') + w.id} transform="translate(${x} ${y})"><g class="bugs" style="animation-delay:${i * -.7}s"><${Bug} n=${w.rate} /></g></g>`; })}<path d=${JAR} fill="none" stroke="#fff" stroke-width="4" opacity=".9" /><path d="M-32-62q-5 6-4 22" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".6" /><rect x="-36" y="-90" width="72" height="17" rx="6" fill="#ff9fc0" /></svg>`;
/** เรื่องดี ๆ ของวัน กรอกในป๊อปอัพ */
export function Good({ day }) {
  const list = winsOf(day), m = day.slice(0, 7), n = winsIn(m).length, now = day === S.day, add = () => open('win', { day });
  return html`<section class="panel good good9 dusky8" id="good"><${Dusk} /><header><div><h2>${now ? 'One good thing today' : 'One good thing'}</h2><p>${n > 0 ? `${n} in the ${fmtName(m + '-01')} jar` : 'Each one becomes a firefly in the jar.'}</p></div>${list.length > 2 && html`<button class="btn soft mini" onClick=${add}><${Icon} n="plus" s=${17} />Add</button>`}</header>
    <button class="jar8" aria-label="The firefly jar" onClick=${() => setUI({ jar: m })}><${Jar} list=${list} /></button>
    <ul class="wins ${list.length > 3 ? 'more8' : ''}">${list.map(w => html`<li key=${w.id}><button aria-label="Edit ${w.name}" onClick=${() => open('win', { day, id: w.id })}><${Fly} n=${w.rate} /><span><b>${w.name ? html`<${U} t=${w.name} />` : '–'}</b><${Flowers} n=${w.rate} /></span></button></li>`)}${list.length < 3 && html`<li><button class="add9" onClick=${add}><${Icon} n="plus" s=${18} /><b>${list.length ? 'Keep another' : 'Keep a good thing'}</b></button></li>`}</ul></section>`;
}

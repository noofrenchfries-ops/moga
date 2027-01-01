import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, all, byName, setFilter, NO_FILTER, applyFilter, sortTasks, openTasks, isLate, setUI, setStatus, toast, go } from '../core/store.js';
import { zoomTo, openList, todayOpen } from '../core/days.js';
import { dayOf, relDay, diffDays, pl } from '../core/dates.js';
import { TaskList, AddRow, newTask } from '../components/tasks.js';
import { Icon } from '../components/icons.js';
import { Snail, Empty } from '../components/ui.js';

export const ToBaskets = () => html`<button class="btn soft mini backto" onClick=${() => zoomTo(S.ui.zoom === 'list' ? 'today' : S.ui.zoom)}><${Icon} n="left" s=${17} />Back to baskets</button>`;
/** ตะกร้าที่มีของ: เรียงแถวตามตะกร้าและให้สีของแถว */
function baskets(open) {
  const used = byName('categories').map(c => ({ key: c.id, color: c.color, cls: 'ribbon', tasks: open.filter(t => t.categoryId === c.id), patch: { categoryId: c.id } }));
  return [...used, { key: 'none', color: 'stone', cls: 'ribbon', tasks: open.filter(t => !S.categories[t.categoryId]), patch: { categoryId: '' } }].filter(g => g.tasks.length);
}
/** ให้ Moga เลือกให้: ถ่วงน้ำหนักงานที่ค้าง สำคัญ หรือถึงกำหนด */
function choose(skip) {
  const pool = (S.ui.zoom === 'list' ? openTasks() : todayOpen()).filter(t => t.id !== skip), bag = pool.flatMap(t => Array(1 + (isLate(t) ? 2 : 0) + (t.priority === 'high' ? 1 : 0) + (t.due && t.due <= S.day ? 2 : 0)).fill(t.id));
  setUI({ pickOne: bag.length ? bag[Math.floor(Math.random() * bag.length)] : skip });
}
export function PickOne() {
  const t = S.tasks[S.ui.pickOne];
  if (!t || t.status === 'done') return null;
  return html`<div class="pickme on" key=${t.id}><svg viewBox="-46 -52 92 58" width="66" height="42" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg><span><small>How about this one?</small><b><${U} t=${t.title} /></b></span>
    <div><button class="btn mini" onClick=${() => { setStatus(t.id, 'doing'); setUI({ pickOne: '' }); toast(`Enjoy it. ${S.profile.buddy} is cheering.`); }}>Let's do it</button>${(S.ui.zoom === 'list' ? openTasks() : todayOpen()).length > 1 && html`<button class="btn soft mini" onClick=${() => choose(t.id)}>Another one</button>`}<button class="icon" aria-label="Not now" onClick=${() => setUI({ pickOne: '' })}><${Icon} n="x" s=${18} /></button></div></div>`;
}
export const PickButton = () => html`<button class="btn soft mini pickme1" onClick=${() => choose()}><svg viewBox="-46 -52 92 58" width="34" height="22" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg><span>Pick one for me</span></button>`;
export function Ends() {
  const bloomed = all('tasks').filter(t => t.status === 'done').length, n = openTasks().length;
  return html`<div class="ends">${S.ui.zoom !== 'list' && n > 0 && html`<button class="link" onClick=${() => { setFilter(NO_FILTER); openList(); scrollTo(0, 0); }}>${`See everything (${n})`}</button>`}${bloomed > 0 && html`<button class="link bloomlink" onClick=${() => { go('done'); scrollTo(0, 0); }}>${pl(bloomed, 'flower')} already bloomed. Have a look</button>`}<button class="link tidy" onClick=${() => { go('organize'); scrollTo(0, 0); }}>Edit baskets</button></div>`;
}
/** เรื่องที่ยังไม่ได้กำหนดวัน หยิบมาวางในวันที่ดูอยู่ได้ */
export function Later({ day }) {
  const [more, setMore] = useState(false), list = sortTasks(openTasks().filter(t => !t.due && !t.start));
  if (!list.length) return null;
  return html`<details class="panel more2 later"><summary><span>${day === S.day ? 'Not for today yet' : 'No day yet'}<small>${pl(list.length, 'thing')}</small></span><${Icon} n="down" /></summary>${list.length > 0 && html`<div class="someday"><${TaskList} zone="someday" compact="later" groups=${[{ key: 'later', label: 'No day yet', tasks: more ? list : list.slice(0, 6), patch: { due: '', start: '', time: '' }, day }]} />${list.length > 6 && html`<button class="link" onClick=${() => setMore(!more)}>${more ? 'Show less' : `${list.length - 6} more`}</button>`}</div>`}</details>`;
}
/** ทุกเรื่องในหน้าเดียว แยกตามตะกร้า */
export function Lists() {
  const [limit, setLimit] = useState(150), f = S.ui.filter, cat = f.categoryId, only = cat === 'none' ? 'Bits and bobs' : S.categories[cat]?.name || S.goals[f.goalId]?.name;
  const total = openTasks().length, found = sortTasks(applyFilter(all('tasks').filter(t => t.status !== 'done'))), open = found.slice(0, limit), bloomed = all('tasks').length - total, add = () => newTask({ categoryId: S.categories[cat] ? cat : '' });
  return html`<div class="narrow"><section class="panel wants"><header><h2>Everything I want to do</h2>${total > 1 && html`<${PickButton} />`}</header>
    ${only && html`<button class="only" onClick=${() => setFilter(NO_FILTER)}><span>Only <${U} t=${only} /></span><${Icon} n="x" s=${16} /><em>Show everything</em></button>`}
    <${PickOne} />
    ${open.length ? html`<${TaskList} zone="ribbon" compact="ribbon" groups=${baskets(open)} />` : only ? html`<p class="calm">Nothing waiting here.</p>`
    : html`<${Empty} title=${bloomed ? 'Everything has bloomed' : 'An empty basket'} text=${bloomed ? 'Nothing is waiting for you. Enjoy the view.' : 'Put anything in it: a recipe, a film, a call to a friend.'} action="Add something" run=${add} />`}
    ${found.length > limit && html`<button class="btn soft wide" onClick=${() => setLimit(limit + 150)}>Show more (${found.length - limit} left)</button>`}
    <${AddRow} categoryId=${S.categories[cat] ? cat : ''} goalId=${f.goalId} />
    <${Ends} /></section></div>`;
}
export function Done() {
  const [limit, setLimit] = useState(60);
  const list = all('tasks').filter(t => t.status === 'done').sort((a, b) => b.completedAt - a.completedAt), shown = list.slice(0, limit);
  const days = [...new Set(shown.map(t => dayOf(t.completedAt)))], week = list.filter(t => diffDays(dayOf(t.completedAt), S.day) < 7).length;
  return html`<${ToBaskets} /><div class="narrow"><div class="tools"><p>${list.length ? `${pl(list.length, 'little thing')} bloomed so far, ${week} in the last 7 days` : ''}</p></div>
    ${list.length ? html`<${TaskList} zone="done" drag=${false} groups=${days.map(d => ({ key: d, label: relDay(d), tasks: shown.filter(t => dayOf(t.completedAt) === d) }))} />` : html`<${Empty} title="Nothing has bloomed yet" text="Tick your first little thing and a flower will bloom here." />`}
    ${list.length > limit && html`<button class="btn soft wide" onClick=${() => setLimit(limit + 60)}>Show more</button>`}</div>`;
}

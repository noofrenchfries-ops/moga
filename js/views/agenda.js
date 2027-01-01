// วันหนึ่งวันบนเส้นเดียว: เช้า → ตามเวลา → เย็น → เวลาไหนก็ได้ (รวมเรื่องที่ทำ นิสัย และบิล)
import { html, U } from '../core/i18n.js';
import { S, setUI, moveToDay } from '../core/store.js';
import { habits, planned, marked, partOf, habitStreak, freq } from '../core/habits.js';
import { billsOn, billsSoon, paidTx, groupColor, baht } from '../core/money.js';
import { nowTime, fmtShort, relDay } from '../core/dates.js';
import { tint } from '../core/config.js';
import { TaskList, TaskRow } from '../components/tasks.js';
import { Tick, Part } from '../components/daily.js';
import { Icon } from '../components/icons.js';
import { Snail } from '../components/ui.js';
import { PayTick } from './money.js';

export function agendaOf(d, open, small = true) {
  const mine = !small || d > S.day ? [] : habits().filter(h => planned(h, d) || marked(h, d)), part = k => mine.filter(h => partOf(h) === k), bills = d === S.day && small ? billsSoon() : billsOn(d);
  const slots = [...new Set(open.filter(t => t.time).map(t => t.time))].map(at => ({ key: at, at, tasks: open.filter(t => t.time === at) }));
  if (part('morning').length) slots.push({ key: 'morning', at: '06:00', part: 'morning', habits: part('morning') });
  if (part('evening').length) slots.push({ key: 'evening', at: '18:00', part: 'evening', habits: part('evening') });
  slots.sort((a, b) => a.at.localeCompare(b.at) || (a.part ? -1 : 1));
  const any = { key: 'any', tasks: open.filter(t => !t.time), habits: part('any'), bills };
  if (any.tasks.length || any.habits.length || bills.length) slots.push(any);
  return { slots, count: open.length + mine.length + bills.length, habits: mine.length, did: mine.filter(h => marked(h, d)).length };
}
/** ท้ายลิสต์ของวัน: ที่ทำแล้ว และที่ไม่ได้ทำ */
export const DayEnd = ({ day, done, skipped }) => html`${done.length > 0 && html`<${TaskList} zone="daydone" drag=${false} compact groups=${[{ key: 'done', label: 'In bloom', tasks: done }]} />`}${skipped.length > 0 && html`<${TaskList} zone="dayskip" drag=${false} compact="skip" groups=${[{ key: 'skip', label: 'Not done', tasks: skipped, day }]} />`}`;
const HabitRow = ({ h, d }) => { const st = habitStreak(h); return html`<li class="row hab ${marked(h, d) ? 'on' : ''}" style=${tint(h.color)}><${Tick} h=${h} d=${d} /><button class="body" onClick=${() => setUI({ habit: { id: h.id } })}><b><${U} t=${h.name} /></b><span class="meta"><span class="tag kind"><${Icon} n="sprout" s=${14} />Small habit</span><span class="tag">${st > 1 ? `${st} in a row` : freq(h)}</span></span></button></li>`; };
const BillRow = ({ x: { b, m, date } }) => { const t = paidTx(b, m), late = !t && date < S.day; return html`<li class="row hab ${t ? 'on' : ''}" style=${tint(groupColor(b.group))}><${PayTick} b=${b} m=${m} /><div class="body"><b><${U} t=${b.name} /></b><span class="meta"><span class="tag kind"><${Icon} n="lantern" s=${14} />Payment</span><span class="tag ${late ? 'late' : ''}">${baht((t || b).amount)} · ${t ? `paid ${relDay(t.date).replace('To', 'to')}` : late ? `overdue, ${fmtShort(date)}` : `due ${relDay(date).replace('To', 'to')}`}</span></span></div></li>`; };

export function Agenda({ day: d, plan }) {
  const now = d === S.day, clock = nowTime(), i = plan.slots.findIndex(s => !s.at || s.at > clock), mark = now && plan.slots.some(s => s.at) ? i < 0 ? plan.slots.length : i : -1;
  const Here = () => html`<div class="slot here" aria-hidden="true"><span class="when">Now</span><div><svg viewBox="-46 -52 92 58" width="46" height="29"><${Snail} x=${0} y=${0} mood="happy" /></svg><i></i></div></div>`;
  return html`<div class="agenda ribbon">${plan.slots.map((s, n) => { const left = now && s.part ? s.habits.filter(h => !marked(h, d)).length : 0;
    return html`${n === mark && html`<${Here} key="here" />`}<div class="slot s-${s.part || (s.at ? 'time' : 'any')}" key=${s.key}><span class="when">${s.part ? html`<${Part} k=${s.part} />` : s.at || 'Any time'}</span><div>
      ${s.at && s.tasks && html`<ul>${s.tasks.map(t => html`<${TaskRow} key=${t.id} t=${t} compact="day" day=${d} />`)}</ul>`}
      ${!s.at && s.tasks.length > 0 && html`<${TaskList} zone="day" compact="day" groups=${[{ key: 'open', tasks: s.tasks, day: d, patch: { due: d }, move: id => moveToDay(id, d) }]} />`}
      ${s.habits?.length > 0 && html`<ul>${s.habits.map(h => html`<${HabitRow} key=${h.id} h=${h} d=${d} />`)}</ul>`}
      ${s.bills?.length > 0 && html`<ul>${s.bills.map(x => html`<${BillRow} key=${x.b.id + x.m} x=${x} />`)}</ul>`}
      ${left > 1 && html`<button class="btn soft mini oneby" onClick=${() => setUI({ routine: s.part })}>One by one</button>`}${now && s.part && !left && html`<small class="alldone">All done. Lovely.</small>`}</div></div>`; })}
    ${mark === plan.slots.length && html`<${Here} />`}</div>`;
}

// การ์ดภาพรวมของวันนี้ในสวน: ติ๊กเสร็จได้จากตรงนี้ แตะที่อื่นไปกรอกต่อที่ตะกร้า
import { html, U } from '../core/i18n.js';
import { useRef } from '../vendor/preact.js';
import { burst } from '../core/play.js';
import { S, sortTasks, setUI, setStatus } from '../core/store.js';
import { winsIn } from '../core/jars.js';
import { openOn, doneFor, skipFor, zoomTo } from '../core/days.js';
import { MOODS, entry, weekOf, marked, winsOf, partOf, PARTS, toggleHabit } from '../core/habits.js';
import { paidTx, groupColor, togglePaid, dueDate, plan, shiftMonth } from '../core/money.js';
import { parse, fmtLong, fmtName, fmtShort, relDay, dayOf, DOW } from '../core/dates.js';
import { tint, colorOf } from '../core/config.js';
import { agendaOf } from '../views/agenda.js';
import { Face, Fly, Jar } from './daily.js';
import { Flowers } from './modals.js';
import { Purse } from './purse.js';
import { Dusk } from './dusk.js';
import { petal, Snail } from './ui.js';
import { Icon } from './icons.js';
import { Cute } from './cute.js';

/** ไปหน้าวันนี้ในตะกร้า แล้วเลื่อนไปที่ช่องนั้น */
export const goDay = id => { zoomTo('today', S.day); if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'center' }), 120); else scrollTo(0, 0); };
/** ทำหนึ่งเรื่องให้เสร็จจากสวนได้เลย กดซ้ำเพื่อเอาออก */
const Tick9 = ({ r }) => html`<button class="tk9" role="checkbox" aria-checked=${r.k === 'done'} aria-label="${r.name}" onClick=${e => { const el = e.currentTarget; r.flip(r.k !== 'done'); if (r.k !== 'done') burst(el, colorOf(r.c)[0], r.xp?.() ? `+${r.xp()} XP` : ''); }}><${Mark} k=${r.k} /></button>`;
const Mark = ({ k }) => html`<i class="mk ${k}" aria-hidden="true">${k === 'done' ? html`<svg viewBox="-15 -15 30 30" width="24" height="24">${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a})" />`)}<circle r="4.5" /></svg>` : k === 'skip' ? html`<${Icon} n="moon" s=${15} />` : ''}</i>`;

/** สองหมวดแยกกัน: สิ่งที่ต้องทำ (รวมบิล) กับนิสัยเล็ก ๆ */
export function TodayCard() {
  const d = S.day, { slots } = agendaOf(d, sortTasks(openOn(d))), color = t => S.categories[t.categoryId]?.color || 'stone', order = l => ['open', 'done', 'skip'].flatMap(k => l.filter(r => r.k === k));
  const row = (t, k) => ({ id: t.id, k, name: t.title, c: color(t), side: k === 'open' && t.time, flip: on => setStatus(t.id, on ? 'done' : 'todo'), xp: () => S.tasks[t.id]?.xp });
  const pay = ({ b, m }) => ({ id: b.id + m, k: paidTx(b, m) ? 'done' : 'open', name: b.name, c: groupColor(b.group), icon: 'lantern', kind: !dueDate(b, m) ? 'Payment' : dueDate(b, m) < d && !paidTx(b, m) ? `Overdue ${fmtShort(dueDate(b, m))}` : relDay(dueDate(b, m)), flip: () => togglePaid(b, m) });
  const due = slots.flatMap(s => s.bills || []).filter(x => x.date <= d), key = x => x.b.id + x.m, m0 = d.slice(0, 7), paid = [m0, shiftMonth(m0, 1)].flatMap(m => plan(m).map(b => ({ b, m }))).filter(x => { const t = paidTx(x.b, x.m); return t && dayOf(t.createdAt) === d && !due.some(y => key(y) === key(x)); }); // บิลโผล่เฉพาะวันครบกำหนดหรือเลยแล้ว จ่ายวันนี้แล้วยังเห็นอยู่ เอาติ๊กออกได้
  const seen = useRef([]), still = l => { for (const r of l) if (!seen.current.includes(r.id)) seen.current.push(r.id); return l.sort((a, b) => seen.current.indexOf(a.id) - seen.current.indexOf(b.id)); }; // ติ๊กแล้วแถวไม่กระโดด
  const jobs = still(order([...slots.flatMap(s => [...(s.tasks || []).map(t => row(t, 'open')), ]), ...due.map(pay), ...doneFor(d).map(t => row(t, 'done')), ...sortTasks(skipFor(d)).map(t => row(t, 'skip')), ...paid.map(pay)]));
  const small = still(order(slots.flatMap(s => (s.habits || []).map(h => ({ id: h.id, k: marked(h, d) ? 'done' : 'open', name: h.name, c: h.color, side: partOf(h) !== 'any' && PARTS[partOf(h)][0], flip: () => toggleHabit(h.id, d) })))));
  const part = (name, pic, l, max) => { const n = k => l.filter(r => r.k === k).length; return html`<span class="half8"><span class="hh8"><${Cute} n=${pic} s=${26} /><b>${name}</b><small>${`${n('done')} of ${l.length} done`}</small></span>
    <span class="plist ${l.length > 1 ? 'two2' : ''}">${l.slice(0, max).map(r => html`<span key=${r.id} class="pr ${r.k}" style=${tint(r.c)}>${r.k === 'skip' ? html`<i class="tk9"><${Mark} k="skip" /></i>` : html`<${Tick9} r=${r} />`}<span class="nm1"><${U} t=${r.name} /></span>${r.kind ? html`<small><${Icon} n=${r.icon} s=${14} />${r.kind}</small>` : r.side ? html`<small>${r.side}</small>` : ''}</span>`)}</span>${l.length > max && html`<small class="sum">${`and ${l.length - max} more`}</small>`}</span>`; };
  const n = jobs.length + small.length;
  return html`<section class="panel glimpse hold9"><button class="ph" onClick=${() => goDay()}><b>What today holds</b><${Icon} n="right" /></button>
    ${n ? html`<span class="halves8 ${jobs.length && small.length ? '' : 'one8'}">${jobs.length > 0 && part('To do', 'basket', jobs, 10)}${small.length > 0 && part('Small habits', 'loop', small, 6)}</span>` : html`<small class="sum">An open day. Tap to plan it.</small>`}
    <${Purse} />${n < 4 && html`<svg class="nap" viewBox="-150 -60 300 66" aria-hidden="true"><path d="M-150 6V-4Q-70-16 0-6T150-8V6z" fill="light-dark(#d9f0c9,#41583f)" /><g transform="translate(92 -4) scale(.6)"><${Snail} x=${0} y=${0} mood="happy" /></g></svg>`}</section>`;
}
/** เจ็ดวันนี้รู้สึกยังไง */
export function FeelCard() {
  const now = MOODS[entry(S.day).mood];
  return html`<button class="panel glimpse feel7" onClick=${() => goDay('feel')}><span class="ph"><b>How this week feels</b><${Icon} n="right" /></span>
    <span class="f7">${weekOf(S.day).map(d => { const m = S.journal[d]?.mood; return html`<span key=${d} class=${d === S.day ? 'now' : ''} title=${fmtLong(d)}>${MOODS[m] ? html`<${Face} m=${m} s=${40} />` : html`<i></i>`}<small>${DOW[parse(d).getDay()]}</small></span>`; })}</span>
    ${!now && html`<small class="sum">Tap to tell Moga about today</small>`}</button>`;
}
/** ขวดหิ่งห้อย: เห็นทีละ 3 เรื่อง ที่เหลือเลื่อนดูได้ */
export function GoodCard() {
  const m = S.day.slice(0, 7), list = winsIn(m), today = winsOf(S.day).filter(w => w.name.trim()).reverse(), see = () => goDay('good');
  return html`<section class="panel good glimpse keep6"><${Dusk} /><button class="ph go8" onClick=${see}><b>One good thing today</b><${Icon} n="right" /></button>
    <small class="sum">${list.length > 0 ? html`<span>${`${list.length} in the ${fmtName(m + '-01')} jar`}</span>` : html`<span>Tap to keep one for the jar</span>`}${today.length > 3 && html` · <span>Scroll for more</span>`}</small>
    <span class="kb6"><button class="jar8" aria-label="The firefly jar" onClick=${() => setUI({ jar: m })}><${Jar} list=${list} /></button><span class="kl6 ${today.length > 3 ? 'more8' : ''}" role="list" aria-label="One good thing" tabindex=${today.length > 3 ? 0 : undefined} onClick=${see}>${today.map(w => html`<span role="listitem" key=${w.id}><${Fly} n=${w.rate} s=${36} /><span><b><${U} t=${w.name} /></b><${Flowers} n=${w.rate} /></span></span>`)}${today.length < 3 && html`<span class="add8"><${Icon} n="plus" s=${18} /><b>${today.length ? 'Keep another' : 'Keep a good thing'}</b></span>`}</span></span></section>`;
}

// วันพิเศษบนปฏิทิน: ไอคอน ป้าย รายการของเดือน และหน้าต่างเพิ่ม
import { html, U, mine } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { tint } from '../core/config.js';
import { zoomTo } from '../core/days.js';
import { addDays, parse, diffDays, fmtShort, DOW } from '../core/dates.js';
import { holidaysIn, holidayNote, WHO } from '../core/holidays.js';
import { MARK, isSub, marksIn, subsSoon, leaveDays, saveMark, removeMark, addMonths } from '../core/marks.js';
import { Seg, HolIcon } from './ui.js';
import { DatePick, Hints } from './pop.js';
import { Icon } from './icons.js';
import { Form, Foot, open } from './modals.js';

const PIC = {
  off: () => html`<path d="M7 20V4M7 5h10l-2.500 3.500L17 12H7" />`,
  rest: () => html`<path d="M3.500 12a8.500 8.500 0 0 1 17 0zM12 3.500V2.500M12 12v6.500a2 2 0 0 0 4 0" />`,
  sick: () => html`<path d="M12 5v14M5 12h14" stroke-width="4.200" />`,
  sub: () => html`<path d="M7 3.500h10M7 20.500h10M8 3.500c0 5 8 5 8 8.500s-8 3.500-8 8.500M16 3.500c0 5-8 5-8 8.500s8 3.500 8 8.500" />`,
};
export const MarkIcon = ({ k, s = 16 }) => html`<svg class="mki" viewBox="0 0 24 24" width=${s} height=${s} fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]()}</svg>`;
export const MarkName = ({ x }) => x.name ? html`<${U} t=${x.name} />` : html`<span>${MARK[x.kind][0]}</span>`;
const edit = x => open('mark', { id: x.id });
/** ป้ายเล็กในช่องของวัน */
export const MarkChip = ({ x }) => html`<button class="chip mk" style=${tint(MARK[x.kind][1])} title=${mine(x.name) || MARK[x.kind][0]} onClick=${() => edit(x)}><${MarkIcon} k=${x.kind} s=${13} /><${MarkName} x=${x} /></button>`;
/** ป้ายในหน้าวัน */
export const MarkPill = ({ x }) => html`<button class="holpill mkp" style=${tint(MARK[x.kind][1])} onClick=${() => edit(x)}><${MarkIcon} k=${x.kind} /><${MarkName} x=${x} />${isSub(x) && html`<small>${x.every ? 'Renews' : 'Runs out'}</small>`}</button>`;
export const AddMark = ({ day, cls = 'btn soft mini' }) => html`<button class="${cls} addmk" onClick=${() => open('mark', { day })}><${Icon} n="plus" s=${16} />Special day</button>`;

const when = n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n < 0 ? pastDays(-n) : `In ${n} days`, pastDays = n => n === 1 ? 'Yesterday' : `${n} days ago`;
/** ในกระดิ่ง */
export const SoonSubs = ({ list }) => list.length > 0 && html`<h3>App subscriptions</h3><ul>${list.map(({ x, left }) => html`<li key=${x.id} class="mks" style=${tint('lilac')}><i><${MarkIcon} k="sub" s=${18} /></i><button class="body" onClick=${() => { setUI({ bell: false }); edit(x); }}><b><${MarkName} x=${x} /></b><span class="meta"><span class="tag">${x.every ? 'Renews' : 'Runs out'} · ${when(left)}</span></span></button></li>`)}</ul>`;

/** ใต้ปฏิทิน: วันหยุดไทยกับวันที่ใส่เอง เรียงตามวัน */
export function SpecialDays({ m }) {
  const y = m.slice(0, 4), note = holidayNote(y), rest = leaveDays('rest', y), sick = leaveDays('sick', y);
  const list = [...holidaysIn(m).map(h => ({ at: h.d, h })), ...marksIn(m)].sort((a, b) => a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  return html`<section class="hols"><header><h3><${HolIcon} />Special days this month</h3><${AddMark} day=${m === S.day.slice(0, 7) ? S.day : m + '-01'} /></header>
    ${list.length ? html`<ul>${list.map(({ at, h, x }) => { const end = x && !isSub(x) && x.to > x.from ? x.to : ''; return html`<li key=${h ? at : x.id} class="wd${parse(at).getDay()} ${(end || at) < S.day ? 'gone' : ''}" style=${x ? tint(MARK[x.kind][1]) : ''}><button onClick=${() => x ? edit(x) : zoomTo('today', at)}><i>${+at.slice(8)}<small>${DOW[parse(at).getDay()]}</small></i><span><b>${h ? html`<${U} t=${h.name} />` : html`<${MarkName} x=${x} />`}</b>${h ? WHO[h.who] && html`<small>${WHO[h.who]}</small>` : (isSub(x) || x.name || end) && html`<small class="mkk"><${MarkIcon} k=${x.kind} s=${14} />${isSub(x) ? x.every ? 'Renews' : 'Runs out' : x.name ? MARK[x.kind][0] : ''}${end && html`<span>${fmtShort(x.from)} – ${fmtShort(end)}</span>`}</small>`}</span></button></li>`; })}</ul>` : html`<p>Nothing special yet. Add a day off, a leave or an app that runs out.</p>`}
    ${(rest > 0 || sick > 0) && html`<p class="lv9">${[rest && `Vacation leave ${rest} days`, sick && `Sick leave ${sick} days`].filter(Boolean).map(t => html`<span key=${t}>${t}</span>`)}<span>${`in ${y}, weekends and holidays not counted`}</span></p>`}${note && html`<p>${note}</p>`}</section>`;
}

const HINT = { off: ['Company holiday', 'Day in lieu'], rest: ['Trip', 'Rest at home', 'Family time'], sick: ['Doctor visit', 'Rest at home'], sub: ['Netflix', 'YouTube Premium', 'Spotify', 'Canva', 'iCloud', 'ChatGPT', 'Claude'] };
export function MarkForm({ id, day = S.day, kind = 'off' }) {
  const old = S.marks[id], [x, setX] = useState(old ? { early: 3, every: '', since: '', note: '', ...old } : { kind, name: '', from: day, to: '', every: '', early: 3, since: '', note: '' }), set = p => setX({ ...x, ...p }), sub = isSub(x), ok = x.from && (!sub || x.name.trim());
  const save = () => { if (!ok) return false; const flip = !sub && x.to && x.to < x.from, o = { ...(id && { id }), kind: x.kind, name: x.name.trim(), note: x.note.trim(), from: flip ? x.to : x.from, to: sub || !x.to || x.to === x.from ? '' : flip ? x.from : x.to, every: sub ? x.every : '', early: sub ? +x.early : 0, since: sub ? x.since : '' }; saveMark(o); };
  const plus = (n, t) => { const at = addMonths(x.since || S.day, n); return html`<button type="button" class="pill ${x.from === at ? 'on' : ''}" aria-pressed=${x.from === at} onClick=${() => set({ from: at, every: !x.every || n === 3 ? '' : n === 12 ? 'year' : 'month' })}>${t}</button>`; }, days = !sub && x.to && x.from ? Math.abs(diffDays(x.from, x.to)) + 1 : 1;
  return html`<${Form} title=${old ? 'Edit special day' : 'Add a special day'} submit=${save}><div class="mkf">
    <div class="mk4" role="group" aria-label="What kind of day?">${Object.entries(MARK).map(([k, [n, c]]) => html`<button type="button" key=${k} style=${tint(c)} aria-pressed=${k === x.kind} onClick=${() => set({ kind: k })}><i><${MarkIcon} k=${k} s=${22} /></i><span>${n}</span></button>`)}</div>
    <label>${sub ? 'App or service' : 'Name (optional)'}<input id="mk-name" maxlength="60" autocomplete="off" placeholder=${sub ? 'e.g. Netflix' : MARK[x.kind][0]} value=${x.name} onInput=${e => set({ name: e.target.value })} /></label><${Hints} list=${HINT[x.kind]} value=${x.name} on=${name => set({ name })} />
    ${sub ? html`<div class="two"><div class="fl">Subscribed on<${DatePick} id="mk-since" label="Subscribed on" none="Not set" value=${x.since} on=${since => set({ since })} /></div><div class="fl">Runs out on<${DatePick} id="mk-from" label="Runs out on" need=${true} value=${x.from} on=${from => set({ from })} /></div></div>
      <div class="chips5">${plus(1, '1 month')}${plus(3, '3 months')}${plus(12, '1 year')}</div>
      <div class="fl">After that<${Seg} label="After that" value=${x.every || 'end'} options=${[['end', 'It ends'], ['month', 'Renews monthly'], ['year', 'Renews yearly']]} on=${v => set({ every: v === 'end' ? '' : v })} /></div>
      <div class="fl">Remind me in the bell<${Seg} label="Remind me in the bell" value=${String(x.early)} options=${[['0', 'That day'], ['1', '1 day before'], ['3', '3 days before'], ['7', '7 days before']]} on=${v => set({ early: +v })} /></div>`
    : html`<div class="two"><div class="fl">From<${DatePick} id="mk-from" label="From" need=${true} value=${x.from} on=${from => set({ from })} /></div><div class="fl">To<${DatePick} id="mk-to" label="To" none="One day" value=${x.to} on=${to => set({ to })} /></div></div>${days > 1 && html`<p class="hint">${`${days} days in a row`}</p>`}
      <label>Note<textarea id="mk-note" rows="3" maxlength="300" placeholder="Anything to remember" value=${x.note} onInput=${e => set({ note: e.target.value })}></textarea></label>`}</div>
    <${Foot} del=${old && (() => removeMark(id))} ok=${ok} label=${old ? 'Save' : 'Add'} /></${Form}>`;
}
export { subsSoon };

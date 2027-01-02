// หน้าต่างของรอบเดือน: จดหนึ่งวัน และแก้ไขรอบ
import { html } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { flowed, bodyOn, saveBody, savePeriod, removePeriod, inPeriod, usualDays, FLOW, FEEL, SEX } from '../core/cycle.js';
import { MOODS, entry, saveEntry } from '../core/habits.js';
import { addDays, fmtLong } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Form, Foot } from './modals.js';
import { DatePick } from './pop.js';
import { Face } from './daily.js';

const Row = (label, list, value, on) => html`<div class="fl">${label}<div class="when">${Object.entries(list).map(([k, n]) => html`<button type="button" key=${k} class="pill ${value === k ? 'on' : ''}" aria-pressed=${value === k} onClick=${() => on(value === k ? '' : k)}>${n}</button>`)}</div></div>`;
export function BodyDay({ day }) {
  const [x, setX] = useState(() => ({ ...bodyOn(day), mood: entry(day).mood || '' })), set = p => setX(v => ({ ...v, ...p })), flip = k => set({ feel: x.feel.includes(k) ? x.feel.filter(v => v !== k) : [...x.feel, k] });
  return html`<${Form} title="How was this day?" cls="bdy9" submit=${() => { const { mood, ...b } = x; saveBody(day, { ...b, note: b.note.trim() }); if (mood !== (entry(day).mood || '')) saveEntry(day, { mood }); if (b.flow && b.flow !== 'spot') flowed(day); }}><div class="bdf9"><p class="hint">${fmtLong(day)}</p>
    <div class="fl">Mood<div class="bmd9" role="group" aria-label="Mood">${Object.entries(MOODS).map(([k, [n]]) => html`<button type="button" key=${k} aria-pressed=${x.mood === k} onClick=${() => set({ mood: x.mood === k ? '' : k })}><${Face} m=${k} s=${34} /><small>${n}</small></button>`)}</div></div>
    ${Row('Period', FLOW, x.flow, flow => set({ flow }))}${x.flow && x.flow !== 'spot' && !inPeriod(day) && html`<p class="hint">Your cycle will be updated from this day too.</p>`}
    <div class="fl">Symptoms<div class="when fel9">${Object.entries(FEEL).map(([k, [n, c]]) => html`<button type="button" key=${k} class="pill ${x.feel.includes(k) ? 'on' : ''}" style=${tint(c)} aria-pressed=${x.feel.includes(k)} onClick=${() => flip(k)}>${n}</button>`)}</div></div>
    ${Row('Sex', SEX, x.sex, sex => set({ sex }))}${x.sex === 'open' && html`<p class="hint sft9">If you do not want to be pregnant, emergency pills work better the sooner they are taken. A pharmacist can help, no questions to be shy about.</p>`}
    <label>Note (optional)<textarea id="bd-note" rows="2" maxlength="1000" value=${x.note} onInput=${e => set({ note: e.target.value })}></textarea></label></div><${Foot} ok=${true} label="Save" /></${Form}>`;
}
export function PeriodForm({ id }) {
  const old = S.cycles[id], [from, setFrom] = useState(old?.id || addDays(S.day, -usualDays())), [end, setEnd] = useState(old ? old.end : addDays(from, usualDays() - 1)), bad = from > S.day || end && end < from;
  return html`<${Form} title=${old ? 'Edit this period' : 'Add a period'} submit=${() => bad ? false : savePeriod(id, from, end)}><div class="prd9"><label>First day<${DatePick} id="pr-from" label="First day" need=${true} value=${from} on=${d => { setFrom(d); if (end && (end < d || !old)) setEnd(addDays(d, usualDays() - 1)); }} /></label><label>Last day<${DatePick} id="pr-end" label="Last day" none="Not ended yet" value=${end} on=${setEnd} /></label>${bad && html`<p class="hint warn" role="alert">${from > S.day ? 'The first day has not come yet' : 'The last day is before the first day'}</p>`}</div><${Foot} del=${old && (() => removePeriod(id))} ok=${!bad} label="Save" /></${Form}>`;
}

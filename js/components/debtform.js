// หน้าต่างของหนี้: ชื่อ สี ยอดทั้งก้อน และวางงวดทีเดียวหลายเดือน แก้ทีละเดือนได้ในตาราง
import { html } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { shortOf, saveDebt, removeDebt, cellAmount, debts, salary, setSalary, nextMonths, debtTx } from '../core/debts.js';
import { monthOf, shiftMonth } from '../core/money.js';
import { fmtMonth } from '../core/dates.js';
import { Form, Foot, Swatches } from './modals.js';
import { Select } from './pop.js';

const HUES = ['rose', 'peach', 'butter', 'mint', 'sky', 'lilac', 'peri', 'lime', 'clay'], num = v => v ? String(v) : '';
const Amount = ({ id, label, value, on, hint }) => html`<label>${label}<input id=${id} inputmode="decimal" autocomplete="off" maxlength="14" placeholder="0" value=${value} aria-invalid=${cellAmount(value) === null} onInput=${e => on(e.target.value)} />${cellAmount(value) === null ? html`<small class="oops12" role="alert">Use a dot for satang, like 402.16</small>` : hint && html`<small class="hint">${hint}</small>`}</label>`;
export function DebtForm({ id }) {
  const old = S.debts[id], next = shiftMonth(monthOf(S.day), 1), [x, setX] = useState(() => ({ name: old?.name || '', short: old?.short || '', color: old?.color || HUES[debts().length % HUES.length], whole: num(old?.whole), each: '', from: next, n: '' })), set = p => setX(v => ({ ...v, ...p })), n = Math.min(60, Math.max(0, parseInt(x.n, 10) || 0)), bad = cellAmount(x.whole) === null || cellAmount(x.each) === null;
  const save = () => { if (!x.name.trim() || bad) return false; const pay = { ...old?.pay }, each = cellAmount(x.each); if (each && n) for (const m of nextMonths(x.from, n)) if (!old || !debtTx(old, m)) pay[m] = each; saveDebt({ name: x.name.trim(), short: x.short.trim(), color: x.color, whole: cellAmount(x.whole), pay }, id); };
  return html`<${Form} title=${old ? 'Edit debt' : 'A new debt'} submit=${save}><label>Name<input id="b-name" autofocus=${!old} maxlength="60" autocomplete="off" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <label>Short name for the table (optional)<input id="b-short" maxlength="8" autocomplete="off" placeholder=${x.name.trim() ? shortOf({ name: x.name.trim() }) : ''} value=${x.short} onInput=${e => set({ short: e.target.value })} /></label>
    <${Amount} id="b-whole" label="The whole amount (optional)" hint="Only needed when it is more than the instalments you set" value=${x.whole} on=${whole => set({ whole })} />
    <div class="set12"><b>${old ? 'Set several months at once' : 'Instalments'}</b><div><${Amount} id="b-each" label="Each month" value=${x.each} on=${each => set({ each })} /><label>How many months<input id="b-n" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="0" value=${x.n} onInput=${e => set({ n: e.target.value })} /></label><label>Starting<${Select} id="b-from" cls="field" label="Starting" value=${x.from} options=${nextMonths(monthOf(S.day), 24).map(m => [m, fmtMonth(m + '-01')])} on=${from => set({ from })} /></label></div><small class="hint">You can change any single month in the table later</small></div>
    <${Swatches} value=${x.color} on=${color => set({ color })} /><${Foot} del=${old && (() => removeDebt(id))} ok=${x.name.trim() && !bad} label=${old ? 'Save' : 'Add'} /></${Form}>`;
}
export function SalaryForm() {
  const [v, setV] = useState(num(salary())), n = cellAmount(v);
  return html`<${Form} title="Income used for planning" submit=${() => { if (!n) return false; setSalary(n); }}><${Amount} id="s-n" label="Income each month" hint="Used for the months ahead" value=${v} on=${setV} /><${Foot} ok=${!!n} label="Save" /></${Form}>`;
}

// ยอดรูด: สิ่งที่จ่ายด้วยช่องทางอื่นที่ไม่ใช่เงินสด ค้างไว้จนกว่าจะเคลียร์
import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { baht, cards, settles, settle, unsettle, readAmount, monthOf, shiftMonth, add, cents, METHODS } from '../core/money.js';
import { debts, debtTx, payOf } from '../core/debts.js';
import { relDay, fmtMonth } from '../core/dates.js';
import { Seg } from './ui.js';
import { Select, DatePick } from './pop.js';
import { Cute } from './cute.js';
import { Icon } from './icons.js';
import { Form, Foot, open, PIC } from './modals.js';

const Way = ({ m }) => METHODS.includes(m) ? m : html`<${U} t=${m} />`;
export function Charged({ m }) {
  const l = cards(m), done = settles(m); if (!l.length && !done.length) return '';
  return html`<section class="panel chg9"><header><${Cute} n=${PIC.debt} s=${42} /><div><h2>Charged, not paid yet</h2><p>Not taken from your cash</p></div><strong>${baht(add(l.map(x => ({ amount: x.left }))))}</strong></header>
    ${l.length > 0 && html`<ul>${l.map(x => { const notes = [...new Set(x.list.slice().reverse().map(t => t.note).filter(Boolean))].slice(0, 3); return html`<li key=${x.method}><span><b><${Way} m=${x.method} /></b><small>${notes.length ? html`<${U} t=${notes.join(', ')} />` : `${x.list.length} things`}</small></span><em>${baht(x.left)}</em><button class="btn soft" aria-label="Pay off ${x.method}" onClick=${() => open('settle', { method: x.method, m })}>Pay off</button></li>`; })}</ul>`}
    ${done.length > 0 && html`<h3>Cleared this month</h3><ul>${done.map(t => html`<li key=${t.id}><span><b><${Way} m=${t.method} /></b><small>${t.via === 'debt' ? html`<${U} t=${`${S.debts[t.toDebt]?.name || ''} ${fmtMonth(t.toMonth + '-01')}`} />` : relDay(t.date)}</small></span><em>${baht(t.amount)}</em><button class="icon" aria-label="Delete ${baht(t.amount)}" onClick=${() => unsettle(t)}><${Icon} n="trash" /></button></li>`)}</ul>`}</section>`;
}
const key = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
/** หาก้อนหนี้ที่ชื่อตรงกับช่องทาง ชื่อเท่ากันมาก่อน */
const match = (method, l) => l.find(d => key(d.name) === key(method)) || l.find(d => key(d.name).startsWith(key(method))) || l[0];
export function Settle({ method, m }) {
  const due = cards(m).find(x => x.method === method)?.left || 0, now = monthOf(S.day), list = debts(), d0 = match(method, list), free = d => [1, 2, 3, 4, 5, 6].map(n => shiftMonth(now, n)).filter(k => !d || !debtTx(d, k));
  const [x, setX] = useState({ via: 'cash', amount: String(due), date: m === now ? S.day : m + '-01', toDebt: d0?.id || '', toMonth: free(d0)[0] || '' }), set = p => setX({ ...x, ...p }), n = readAmount(x.amount), over = n > due, d = S.debts[x.toDebt], debt = x.via === 'debt', ok = n && !over && (!debt || d && x.toMonth);
  return html`<${Form} title="Pay off what I charged" submit=${() => ok ? void settle({ method, amount: n, via: x.via, date: x.date, ...(debt && { toDebt: x.toDebt, toMonth: x.toMonth }) }) : false}><div class="stl9">
    <label class="amt5"><span>฿</span><input id="st-amount" autofocus inputmode="decimal" autocomplete="off" aria-label="Amount (฿)" value=${x.amount} onInput=${e => set({ amount: e.target.value })} /></label>${over && html`<p class="hint warn">${`More than the ${baht(due)} you charged`}</p>`}
    <${Seg} label="How do you want to clear it?" value=${x.via} options=${[['cash', 'Paid in cash'], ['debt', 'Add to a debt']]} on=${via => set({ via })} />
    ${!debt ? html`<div class="fl">Paid on<${DatePick} id="st-date" label="Paid on" need=${true} value=${x.date} on=${date => set({ date })} /></div><p class="hint">Your cash goes down by this much. It is not counted as new spending.</p>`
    : d ? html`<div class="two"><div class="fl">Which debt<${Select} id="st-debt" label="Which debt" value=${x.toDebt} options=${list.map(k => [k.id, html`<${U} t=${k.name} />`, undefined, k.name])} on=${id => set({ toDebt: id, toMonth: free(S.debts[id])[0] || '' })} /></div><div class="fl">Which month<${Select} id="st-month" label="Which month" value=${x.toMonth} options=${free(d).map(k => [k, fmtMonth(k + '-01')])} on=${toMonth => set({ toMonth })} /></div></div>${n > 0 && html`<p class="hint">${`That month goes from ${baht(payOf(d, x.toMonth))} to ${baht(cents(payOf(d, x.toMonth) + n))}`}</p>`}`
    : html`<p class="hint">No debts on the list yet. Add one in the yearly view first.</p>`}</div>
    <${Foot} ok=${ok} label=${debt ? 'Move it' : 'Pay off'} /></${Form}>`;
}

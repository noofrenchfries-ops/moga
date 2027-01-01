// Moga ช่วยคิด: ขึ้นเฉพาะเดือนที่เงินเหลือน้อย บอกสถานการณ์ แล้วแนะไม่เกิน 3 ข้อ
import { html, U } from '../core/i18n.js';
import { S, setPrefs } from '../core/store.js';
import { advice } from '../core/advice.js';
import { baht, SPEND } from '../core/money.js';
import { Snail } from './ui.js';
import { Cute } from './cute.js';
import { Icon } from './icons.js';
import { open, PIC } from './modals.js';

function Step({ x, m }) {
  const { k } = x, go = (label, fn) => html`<button class="link" onClick=${fn}>${label}</button>`;
  if (k === 'first') return html`<li><b>Needs first: home, food and debt that is due</b><p>${x.togo ? `${baht(x.togo)} of bills still to pay. Everything else can wait.` : 'Everything else can wait until the next income.'}</p></li>`;
  if (k === 'wait') return html`<li><b>Can this one wait?</b><p><strong><${U} t=${x.t.note || SPEND[x.t.spend][0]} /> ${baht(x.t.amount)}</strong> ${x.then >= 0 ? `Moved to next month, you would have ${baht(x.then)} to spare` : `Moved to next month, you would only be ${baht(-x.then)} short`}</p>${go('Look at this one', () => open('spend', { t: x.t }))}</li>`;
  if (k === 'pace') return html`<li><b>The daily budget may be too small</b><p>${`You really use about ${baht(x.avg)} a day, but the plan is ${baht(x.each)}.`} ${x.pace >= 0 ? `At your usual pace ${baht(x.pace)} would be left` : `At your usual pace you would be ${baht(-x.pace)} short`}</p>${go('Change the daily budget', () => open('daily', { m }))}</li>`;
  if (k === 'save') return x.gap ? html`<li><b>Save a little less, just this month</b><p>${x.save >= x.gap ? `Taking ${baht(x.gap)} from savings covers it` : `Savings can cover ${baht(x.save)} of it`}</p>${x.bill && go('Change the savings', () => open('bill', { id: x.bill.id, month: m }))}</li>` : html`<li><b>Leave the savings alone</b><p>${`The ${baht(x.save)} you saved is there for surprises`}</p></li>`;
  return html`<li><b>${x.debt ? 'No new instalments for now' : 'Hold off on new things for now'}</b><p>${x.debt ? `Debt already takes ${x.debt}% of your income. Pay it on time first` : `Keep the ${baht(x.room)} for surprises until the next income`}</p></li>`;
}
export function Advice({ m }) {
  const a = advice(m); if (!a) return '';
  const shut = S.profile.prefs.tipShut === m;
  return html`<section class="panel tip11"><header><svg viewBox="-44 -56 88 62" width="74" height="52" aria-hidden="true"><${Snail} x=${0} y=${0} mood="walk" /></svg><div><h2>${a.short ? 'Not quite enough yet. Let us sort it out' : 'Not much left this month. Let us plan ahead'}</h2><p>${a.short ? `${baht(-a.room)} short after food and getting around` : `Free to use: ${baht(a.room)} for ${a.days} days, about ${baht(a.week)} a week`}</p></div><button class="icon" aria-expanded=${!shut} aria-label=${shut ? 'Show the advice' : 'Hide the advice'} onClick=${() => setPrefs({ tipShut: shut ? '' : m })}><${Icon} n=${shut ? 'down' : 'up'} /></button></header>
    ${!shut && html`${a.kinds.length > 0 && html`<div class="big11"><span>Most of it goes to</span>${a.kinds.map(x => html`<em key=${x.k}><${Cute} n=${PIC[x.k]} s=${26} /><b>${SPEND[x.k][0]}</b>${`${baht(x.n)}, ${x.pct}% of income`}</em>`)}</div>`}
    <ol>${a.steps.map(x => html`<${Step} key=${x.k} x=${x} m=${m} />`)}</ol>
    <footer><p>${`For some breathing room (10% of income), find ${baht(a.goal)} more by spending less or earning extra`}</p><small>Worked out from what you noted. A guide, not professional advice.</small></footer>`}</section>`;
}

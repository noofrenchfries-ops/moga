// เงินวันนี้: งบกินกับเดินทางของวัน เห็นว่ายังเหลือเท่าไร ไม่มีตัวแดงหรือคำดุ
import { html } from '../core/i18n.js';
import { S } from '../core/store.js';
import { saveEntry } from '../core/habits.js';
import { burst } from '../core/play.js';
import { baht, purse, purseOf, canFree } from '../core/money.js';
import { DOW, parse, fmtLong, fmtShort } from '../core/dates.js';
import { open } from './modals.js';
import { Cute } from './cute.js';
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { Icon } from './icons.js';

const Leaf = () => away() ? kit().Bonus() : html`<svg class="leaf9" viewBox="-10 -20 20 22" width="16" height="18" aria-hidden="true"><path d="M0 1V-9" stroke="#4fa873" stroke-width="2.2" stroke-linecap="round" /><path d="M0-7C-9-6-9-14-8-16-2-16 1-12 0-7z" fill="#7fd49a" /><path d="M0-9C8-8 9-15 8-18 2-18-1-14 0-9z" fill="#5fc286" /></svg>`;
const flip = (e, d, on) => { if (on) burst(e.currentTarget, '#7fd49a'); saveEntry(d, { noSpend: on }); };
export function Purse({ full }) {
  const p = purse();
  if (!p.limit) return full ? html`<section class="purse9 off9"><${Cute} n="pouch" s=${40} /><div class="pt9"><b>A little budget for each day?</b><small>For food and getting around only</small></div><button class="btn soft mini" onClick=${() => open('daily')}>Set it</button></section>` : '';
  const big = p.none ? 'Nothing spent today' : !p.notes ? `${baht(p.limit)} for today` : p.left > 0 ? `${baht(p.left)} left today` : p.left < 0 ? `${baht(-p.left)} over today` : 'Just right today';
  const small = p.none ? p.weekLeft > 0 ? `${baht(p.weekLeft)} still left this week` : `${baht(p.weekUsed)} used this week` : !p.notes ? 'Nothing noted yet' : p.left < 0 ? p.weekLeft > 0 ? `${baht(p.weekLeft)} still left this week` : `${baht(p.weekUsed)} used this week` : `Used ${baht(p.used)} of ${baht(p.limit)}`;
  return html`<section class="purse9 ${full ? 'full9' : ''}"><${Cute} n="pouch" s=${full ? 46 : 34} /><div class="pt9"><b>${big}</b><small>${small}</small></div>
    ${full && html`<ol class="week9" aria-label="This week">${p.days.map(x => html`<li key=${x.d} class="${x.d === S.day ? 'now' : ''} ${x.d > S.day ? 'far' : ''}" title=${x.none ? `${fmtLong(x.d)}` : `${fmtLong(x.d)} ${baht(x.n)}`}>${canFree(x.d) ? html`<button aria-pressed=${x.none} aria-label="Nothing spent ${fmtLong(x.d)}" onClick=${e => flip(e, x.d, !x.none)}><i>${x.none && html`<${Leaf} />`}</i></button>` : html`<i><b style="height:${Math.min(100, x.n / p.limit * 100)}%"></b></i>`}<small>${DOW[parse(x.d).getDay()]}</small></li>`)}</ol><p class="wk9"><small>${p.days.length < 7 ? `This week, ${p.days.length > 1 ? `${+p.days[0].d.slice(8)}–` : ''}${fmtShort(p.days[p.days.length - 1].d)}` : 'This week'}</small><b>${`${baht(p.weekUsed)} of ${baht(p.week)}`}</b></p><p class="wk9"><small>This month</small><b>${`${baht(p.monthUsed)} of ${baht(p.month)}`}</b></p>`}
    <span class="go9">${p.canFree && html`<button class="free9" aria-pressed=${p.none} onClick=${e => flip(e, S.day, !p.none)}>${p.none ? 'Undo' : html`<${Leaf} />No spending today`}</button>`}${full ? html`<button class="icon" aria-label="Change the daily budget" onClick=${() => open('daily')}><${Icon} n="edit" /></button>` : html`<button class="btn soft mini" onClick=${() => open('spend', { date: S.day })}><${Icon} n="plus" s=${16} />Note money</button>`}</span>
    <i class="bar9" role="img" aria-label=${small}><b style="width:${Math.max(0, p.left) / p.limit * 100}%"></b></i></section>`;
}
/** งบของเดือนอื่น: เดือนหน้าบอกว่าควรกันไว้เท่าไร เดือนที่ผ่านแล้วเป็นสรุป */
export function MonthPurse({ m }) {
  const p = purseOf(m), next = m > S.day.slice(0, 7);
  if (!p.each || !next && !p.monthUsed && !p.free) return '';
  const big = next ? `Set aside ${baht(p.month)}` : `Used ${baht(p.monthUsed)} of ${baht(p.month)}`, share = next ? 1 : Math.max(0, 1 - p.monthUsed / p.month);
  return html`<section class="purse9 full9 month9"><${Cute} n="pouch" s=${46} /><div class="pt9"><b>${big}</b><small>${next ? `Food and getting around, ${baht(p.each)} × ${p.n} days` : 'Food and getting around'}</small></div>
    ${next ? p.monthUsed > 0 && html`<p class="wk9"><small>Already noted</small><b>${baht(p.monthUsed)}</b></p>` : html`<p class="wk9"><small>Noted on</small><b>${`${p.noted} days`}</b></p>${p.free > 0 && html`<p class="wk9"><small>No spending</small><b class="lf9"><${Leaf} />${`${p.free} days`}</b></p>`}`}
    <span class="go9">${next && html`<button class="icon" aria-label="Change the daily budget" onClick=${() => open('daily', { m })}><${Icon} n="edit" /></button>`}</span><i class="bar9" aria-hidden="true"><b style="width:${share * 100}%"></b></i></section>`;
}

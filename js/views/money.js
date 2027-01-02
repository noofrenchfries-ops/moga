import { html, U, tr, mine } from '../core/i18n.js';
import { S, setUI, setPrefs } from '../core/store.js';
import { GROUPS, groupColor, baht, txs, sums, add, plan, extras, paidTx, dueDate, togglePaid, removeTx, monthOf, shiftMonth, SPEND, METHODS, noted, outgo, period, kindOf, spentOn, setAside, byKind, cents } from '../core/money.js';
import { fmtMonth, fmtShort, relDay, pl, DOW, parse, addDays } from '../core/dates.js';
import { burst } from '../core/play.js';
import { tint, colorOf } from '../core/config.js';
import { Icon } from '../components/icons.js';
import { Cute } from '../components/cute.js';
import { Seg } from '../components/ui.js';
import { DatePick } from '../components/pop.js';
import { useState } from '../vendor/preact.js';
import { Purse, MonthPurse } from '../components/purse.js';
import { LongRun, DebtPlan } from './longrun.js';
import { dueIn, debtTx } from '../core/debts.js';
import { Advice } from '../components/advice.js';
import { Charged } from '../components/charged.js';
import { Num, open, PIC } from '../components/modals.js';

export const PayTick = ({ b, m }) => { const on = !!paidTx(b, m); return html`<button class="htick" style=${tint(groupColor(b.group))} role="checkbox" aria-checked=${on} aria-label="${b.group === 'saving' ? 'Saved' : 'Paid'}: ${b.name}" onClick=${e => { togglePaid(b, m); if (!on) burst(e.currentTarget, colorOf(groupColor(b.group))[0]); }}>${on && html`<${Icon} n="check" s=${20} />`}</button>`; };
export const BillList = ({ list }) => html`<ul class="htoday">${list.map(({ b, m, date }) => { const t = paidTx(b, m); return html`<li key=${b.id + m} class=${t ? 'on' : ''} style=${tint(groupColor(b.group))}><${PayTick} b=${b} m=${m} /><span><b><${U} t=${b.name} /></b><small class=${!t && date < S.day ? 'late' : ''}>${baht((t || b).amount)} · ${t ? `paid ${relDay(t.date).replace('To', 'to')}` : date < S.day ? `overdue, ${fmtShort(date)}` : `due ${relDay(date).replace('To', 'to')}`}</small></span></li>`; })}</ul>`;
function Group({ g, m }) {
  const list = plan(m, g).sort((a, b) => (a.day || 99) - (b.day || 99)), [name, text] = GROUPS[g];
  return html`<section style=${tint(groupColor(g))}><header><${Cute} n=${PLAN[g]} s=${30} /><h3>${name}</h3><span>${list.length > 0 && baht(add(list.map(b => paidTx(b, m) || b)))}</span><button class="icon" aria-label="Add to ${name}" onClick=${() => open('bill', { group: g, month: m })}><${Icon} n="plus" /></button></header>
    ${list.length ? html`<ul>${list.map(b => { const t = paidTx(b, m), d = dueDate(b, m), late = !t && d && d < S.day;
      return html`<li key=${b.id} class=${t ? 'on' : ''}><${PayTick} b=${b} m=${m} /><button class="body" aria-label="Edit ${b.name}" onClick=${() => open('bill', { id: b.id, month: m })}><b><${U} t=${b.name} /></b><small class=${late ? 'late' : ''}>${t ? `${g === 'saving' ? 'Saved' : 'Paid'} ${fmtShort(t.date)}` : d ? `${late ? 'Overdue' : 'Due'} ${fmtShort(d)}` : 'Any day'}${b.once ? ' · only this month' : ''}</small></button><em>${baht((t || b).amount)}</em></li>`; })}</ul>` : html`<p class="hint">${text}</p>`}</section>`;
}
const Rows = ({ list }) => html`<ul class="txs">${list.map(t => { const name = t.type === 'income' ? t.category : t.note || t.category; return html`<li key=${t.id}><button class="body" aria-label="Edit ${name}" onClick=${() => open('tx', { t })}><span><b><${U} t=${name} /></b><small>${relDay(t.date)}${t.type === 'income' && t.note && ` · ${t.note}`}</small></span><em class=${t.type === 'income' ? 'income' : ''}>${t.type === 'income' ? '+' : ''}${baht(t.amount)}</em></button><button class="icon" aria-label="Delete ${name}" onClick=${() => removeTx(t)}><${Icon} n="trash" /></button></li>`; })}</ul>`;

/** สามตัวเลขของเดือน: เข้า ออก และเหลือหลังจ่ายครบทุกบิล */
function Stats({ m, s }) {
  const now = m === monthOf(S.day), out = add(noted(m).filter(t => t.type !== 'income')), add1 = () => open('spend', { date: now ? S.day : m + '-01', type: 'income' }), neg = s.income && s.cash < 0, hold = s.income ? setAside(m) : 0, after = s.left - hold;
  return html`<div class="tri7"><section class="in7"><div><span>Money in</span><b><${Num} n=${s.income} /></b>${s.income ? html`<p>${`From ${pl(txs(m).filter(t => t.type === 'income').length, 'note')}`}</p>` : html`<p><button class="link" onClick=${add1}>Add your income</button></p>`}</div><${Cute} n="coins" s=${46} /></section>
    <section class="out7"><div><span>Money out</span><b><${Num} n=${out} /></b><p>${s.togo ? `${baht(s.togo)} still to pay` : 'Nothing left to pay'}${now && html`<i>${`Today ${baht(spentOn(S.day))}`}</i>`}</p></div><${Cute} n="receipt" s=${46} /></section>
    <section class="left7 ${neg ? 'neg' : ''}"><div><span>${neg ? 'Short by' : 'Cash I really have'}</span><b>${s.income ? html`<${Num} n=${Math.abs(s.cash)} />` : '–'}</b><p>${s.income ? s.togo ? `${baht(s.togo)} of it is for bills still to pay` : 'Every bill is paid' : 'Add your income to see this.'}</p>${s.income > 0 && !neg && (hold > 0 || s.card > 0) && html`<p class="hold7">${s.card > 0 ? hold > 0 ? after >= 0 ? `${baht(after)} after what I charged, food and getting around` : `${baht(-after)} short with what I charged, food and getting around` : after >= 0 ? `${baht(after)} after what I charged` : `${baht(-after)} short with what I charged` : after >= 0 ? `${baht(after)} after food and getting around` : `${baht(-after)} short with food and getting around`}</p>`}</div><${Cute} n="lantern" s=${46} /></section></div>`;
}
const PLAN = { saving: 'nest', subs: 'loop', fixed: 'hut', everyday: 'eat' };
/** แผนเงินของเดือน: ออม สมาชิก ประจำ พับเก็บได้ */
function Plan({ m, s }) {
  const shut = !!S.profile.prefs.planShut, saved = extras(m).filter(t => t.type === 'saving'), all = plan(m), owed = dueIn(m), many = all.length + owed.length, n = all.filter(b => paidTx(b, m)).length + owed.filter(d => debtTx(d, m)).length;
  return html`<section class="panel plan7"><header><h2>This month’s plan</h2>${many > 0 && html`<span>${`${n} of ${many} paid`}</span>`}<button class="icon" aria-expanded=${!shut} aria-label=${shut ? 'Show the plan' : 'Hide the plan'} onClick=${() => setPrefs({ planShut: !shut })}><${Icon} n=${shut ? 'down' : 'up'} /></button></header>
    ${s.total > 0 && html`<i class="bar" aria-hidden="true"><b style="width:${s.paid / s.total * 100}%"></b></i>`}
    ${!shut && html`<div class="plan cols7">${['saving', 'subs', 'fixed', 'everyday'].filter(g => g !== 'everyday' || plan(m, g).length).map(g => html`<${Group} key=${g} g=${g} m=${m} />`)}<${DebtPlan} m=${m} /></div>${saved.length > 0 && html`<div class="also7"><h3>Also recorded</h3><${Rows} list=${saved} /></div>`}`}</section>`;
}
const arc = (from, to, r) => { const p = a => [Math.sin(a * 2 * Math.PI) * r, -Math.cos(a * 2 * Math.PI) * r], [x, y] = p(from), [u, v] = p(Math.min(to, from + .9999)); return `M${x} ${y}A${r} ${r} 0 ${to - from > .5 ? 1 : 0} 1 ${u} ${v}`; };
/** สรุปว่าเงินไปไหน: รายสัปดาห์หรือรายเดือน */
function Summary({ m }) {
  const by = S.ui.sumBy || 'week', empty = b => !outgo(period('week', m, b).a, period('week', m, b).b).length, [back, setBack] = useState(() => empty(0) && !empty(-1) ? -1 : 0), P = period(by, m, by === 'week' ? back : 0);
  const list = outgo(P.a, P.b), total = add(list), before = add(outgo(P.pa, P.pb)), kinds = byKind(list), top = kinds[0], diff = cents(total - before), many = {}; let at = 0;
  for (const t of list) if (t.note && t.spend) { const x = many[t.note] ||= { name: t.note, n: 0, sum: 0 }; x.n++; x.sum = cents(x.sum + t.amount); }
  const often = Object.values(many).filter(x => x.n > 1).sort((a, b) => b.n - a.n || b.sum - a.sum)[0], pct = n => Math.round(n / total * 100), week = by === 'week';
  const cols = week ? [0, 1, 2, 3, 4, 5, 6].map(i => { const d = addDays(P.a, i); return { name: DOW[parse(d).getDay()], n: add(list.filter(t => t.date === d)), now: d === S.day }; }) : [...Array(Math.ceil(+P.b.slice(8) / 7))].map((_, i) => { const a = i * 7 + 1, b = Math.min(a + 6, +P.b.slice(8)), d = +S.day.slice(8); return { name: `${a}–${b}`, n: add(list.filter(t => +t.date.slice(8) >= a && +t.date.slice(8) <= b)), now: monthOf(S.day) === m && d >= a && d <= b }; }), high = Math.max(...cols.map(c => c.n), 1);
  return html`<section class="panel sum5"><header><h2>Where my money went</h2><${Seg} label="Summary of" value=${by} options=${[['week', 'Week'], ['month', 'Month']]} on=${v => setUI({ sumBy: v })} /></header>
    <div class="per5">${week ? html`<button class="icon" aria-label="Previous week" onClick=${() => setBack(back - 1)}><${Icon} n="left" s=${19} /></button>` : ''}<b>${week && monthOf(S.day) === m && back === 0 ? 'This week' : week && monthOf(S.day) === m && back === -1 ? 'Last week' : week ? `${fmtShort(P.a)} – ${fmtShort(P.b)}` : fmtMonth(m + '-01')}</b>${week ? html`<button class="icon" aria-label="Next week" disabled=${back >= 0} onClick=${() => setBack(back + 1)}><${Icon} n="right" s=${19} /></button>` : ''}</div>
    ${!list.length ? html`<p class="hint">${week ? 'No spending noted this week.' : 'No spending noted this month.'}</p>` : html`<div class="ring5"><svg viewBox="-60 -60 120 120" role="img" aria-label=${baht(total)}>${kinds.map(({ k, n }) => { const a = at, w = n / total; at += w; const gap = kinds.length > 1 ? Math.min(.012, w * .25) : 0; return html`<path key=${k} d=${arc(a + gap, a + w - gap, 48)} fill="none" stroke=${colorOf(SPEND[k][1])[0]} stroke-width="17" stroke-linecap=${w > .06 ? 'round' : 'butt'} />`; })}<g transform="translate(-19 -21)"><${Cute} n=${PIC[top.k]} s=${38} /></g></svg>
      <div><small>Spent</small><strong>${baht(total)}</strong><p>${`Mostly ${tr(SPEND[top.k][0])}, ${pct(top.n)}%`}</p></div></div>
    <ul class="bars5">${kinds.map(({ k, n }) => html`<li key=${k} style=${tint(SPEND[k][1])}><${Cute} n=${PIC[k]} s=${30} /><span><small>${SPEND[k][0]}<em><u>${pct(n) || '<1'}%</u>${baht(n)}</em></small><i><b style="width:${Math.max(3, n / top.n * 100)}%"></b></i></span></li>`)}</ul>
    <div class="cols5" role="img" aria-label=${cols.map(c => `${c.name} ${baht(c.n)}`).join(', ')}>${cols.map(c => html`<span key=${c.name} class=${c.now ? 'now' : ''}><i><b style="height:${c.n ? Math.max(6, c.n / high * 100) : 0}%"></b></i><small>${c.name}</small></span>`)}</div>
    ${(before > 0 || often) && html`<ul class="facts5">${before > 0 && html`<li>${diff === 0 ? 'The same as the time before' : `${P.open ? 'So far, ' : ''}${baht(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than ${P.open ? 'the same days of ' : ''}${week ? 'the week before' : 'the month before'}`}</li>`}${often && html`<li><span>Most often</span> <${U} t=${often.name} />${` ${often.n} times, ${baht(often.sum)}`}</li>`}</ul>`}`}</section>`;
}
const brief = n => n < 1000 ? String(Math.round(n)) : `${n < 10000 ? Math.round(n / 100) / 10 : Math.round(n / 1000)}k`;
/** แถบเจ็ดวันของสัปดาห์ เห็นว่าวันไหนใช้เงิน แตะเพื่อเปิดวันนั้น */
function DayStrip({ m, d, go }) {
  const mon = addDays(d, -((parse(d).getDay() + 6) % 7)), week = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(mon, n)), first = m + '-01', last = addDays(shiftMonth(m, 1) + '-01', -1), prev = addDays(mon, -1), next = addDays(mon, 7);
  return html`<div class="strip9"><button class="icon" aria-label="Previous week" disabled=${prev < first} onClick=${() => go(prev)}><${Icon} n="left" s=${19} /></button><div role="group" aria-label="Pick a day">${week.map(x => { const inM = monthOf(x) === m, n = inM ? spentOn(x) : 0, any = inM && noted(m).some(t => t.date === x); return html`<button key=${x} class="${x === S.day ? 'now' : ''} ${any ? 'has' : ''}" disabled=${!inM} aria-pressed=${x === d} aria-label="${relDay(x)}${n ? `, ${baht(n)}` : ''}" onClick=${() => go(x)}><small>${DOW[parse(x).getDay()]}</small><b>${+x.slice(8)}</b><i>${n ? brief(n) : ''}</i></button>`; })}</div><button class="icon" aria-label="Next week" disabled=${next > last} onClick=${() => go(next)}><${Icon} n="right" s=${19} /></button></div>`;
}
/** ประวัติ: เปิดมาเห็นวันเดียว (วันนี้) เลือกวันอื่นได้ ส่วนค้นหา หมวด และรายรับ ดูทั้งเดือน */
function History({ m }) {
  const [show, setShow] = useState('all'), [kind, setKind] = useState(''), [q, setQ] = useState(''), [whole, setWhole] = useState(false), all = noted(m), key = q.trim().toLowerCase().replace(/[฿,]/g, '');
  const words = t => [t.note, t.category, tr(t.category), t.method, tr(t.method || ''), String(t.amount)].join(' ').toLowerCase(), list = all.filter(t => (show === 'all' || (show === 'income') === (t.type === 'income')) && (!kind || (t.type !== 'income' && kindOf(t) === kind)) && (!key || words(t).includes(key))), days = [...new Set(list.map(t => t.date))], pick = S.ui.histDay, day = pick && monthOf(pick) === m ? pick : monthOf(S.day) === m ? S.day : all[0]?.date || m + '-01', one = !whole && !key && !kind && show !== 'income', shown = one ? [day] : days, go = d => setUI({ histDay: d === S.day ? null : d, ...(monthOf(d) !== m && { moneyMonth: monthOf(d) }) }), sum = cents(list.reduce((n, t) => n + (t.type === 'income' ? t.amount : -t.amount), 0));
  const used = Object.keys(SPEND).filter(k => all.some(t => t.type !== 'income' && kindOf(t) === k));
  return html`<section class="panel hist5"><header><h2>History</h2>${(key || kind) && list.length > 0 && html`<span>${`${pl(list.length, 'note')}, ${baht(sum)}`}</span>`}</header>
    ${all.length ? html`<${Seg} label="Show" value=${show} options=${[['all', 'All'], ['expense', 'Money out'], ['income', 'Money in']]} on=${v => { setShow(v); if (v === 'income') setKind(''); }} />
    <label class="find5"><${Icon} n="search" s=${18} /><input type="search" autocomplete="off" aria-label="Find in this month" placeholder="Find a word or an amount" value=${q} onInput=${e => setQ(e.target.value)} /></label>
    ${show !== 'income' && used.length > 1 && html`<div class="pick5" role="group" aria-label="What for">${used.map(k => html`<button key=${k} style=${tint(SPEND[k][1])} aria-pressed=${kind === k} onClick=${() => setKind(kind === k ? '' : k)}><${Cute} n=${PIC[k]} s=${24} />${SPEND[k][0]}</button>`)}</div>`}
    ${show !== 'income' && !key && !kind && html`<div class="pickday9">${one && html`<${DatePick} id="h-day" cls="pill" label="Pick a day" need=${true} value=${day} on=${go} />${day !== S.day && html`<button class="link" onClick=${() => go(S.day)}>Back to today</button>`}`}<button class="link" aria-pressed=${whole} onClick=${() => setWhole(!whole)}>${whole ? 'One day at a time' : 'Whole month'}</button></div>${one && html`<${DayStrip} m=${m} d=${day} go=${go} />`}`}
    ${one && !list.some(t => t.date === day) ? html`<div class="free9"><p>${day === S.day ? 'Nothing noted today yet.' : 'Nothing noted on this day.'}</p><button class="btn soft" onClick=${() => open('spend', { date: day })}><${Icon} n="plus" s=${18} />Note money</button></div>` : list.length ? html`<div class="days5">${shown.map(d => { const l = list.filter(t => t.date === d), out = add(l.filter(t => t.type !== 'income')); return html`<section key=${d}><h3>${relDay(d)}${out > 0 && html`<span>-${baht(out)}</span>`}</h3><ul>${l.map(t => { const inn = t.type === 'income', bill = S.bills[t.billId], kindName = inn ? '' : SPEND[kindOf(t)][0], main = inn ? t.category : t.note || kindName; return html`<li key=${t.id}><button aria-label="Edit ${!inn && t.note ? main : tr(main)}" onClick=${() => bill ? open('bill', { id: bill.id, month: m }) : open(t.spend || inn ? 'spend' : 'tx', { t })}><${Cute} n=${inn ? 'coins' : PIC[kindOf(t)]} s=${34} /><span><b><${U} t=${!inn && t.note ? main : tr(main)} /></b><small>${inn ? t.note && html`<i><${U} t=${t.note} /></i>` : t.note && html`<i>${kindName}</i>`}${bill && html`<i>Bill</i>`}${t.method && html`<i>${METHODS.includes(t.method) || t.method === 'Bank transfer' ? t.method : html`<${U} t=${t.method} />`}</i>`}</small></span><em class=${inn ? 'plus5' : ''}>${inn ? '+' : '-'}${baht(t.amount)}</em></button></li>`; })}</ul></section>`; })}</div>` : html`<p class="hint">Nothing like that this month.</p>`}`
    : html`<p class="hint">Bought something? Note the amount and pick a picture. That is all.</p>`}</section>`;
}
export function Money() {
  const at = S.profile.prefs.moneyTab === 'long' ? 'long' : 'month';
  return html`<div class="top13"><${Seg} cls="side10" label="Side of the street" value=${at} options=${[['month', 'By month', 'cal'], ['long', 'Whole year', 'chart']]} on=${moneyTab => setPrefs({ moneyTab })} />${at === 'long' && html`<button class="btn soft" onClick=${() => open('breath')}><${Icon} n="wind" s=${19} />A breath with Moga</button>`}</div>${at === 'long' ? html`<${LongRun} />` : html`<${Month} />`}`;
}
function Month() {
  const m = S.ui.moneyMonth || monthOf(S.day), s = sums(m), now = m === monthOf(S.day), show = x => setUI({ moneyMonth: x });
  return html`<div class="mhead"><button class="icon" aria-label="Previous month" onClick=${() => show(shiftMonth(m, -1))}><${Icon} n="left" /></button><h2>${fmtMonth(m + '-01')}</h2><button class="icon" aria-label="Next month" onClick=${() => show(shiftMonth(m, 1))}><${Icon} n="right" /></button>
      ${!now && html`<button class="btn soft mini" onClick=${() => show(monthOf(S.day))}>This month</button>`}<button class="btn note7" onClick=${() => open('spend', { date: now ? S.day : m + '-01' })}><${Icon} n="plus" s=${20} />Note money</button></div>
    <${Stats} m=${m} s=${s} /><${Charged} m=${m} />${now ? html`<${Purse} full=${true} />` : html`<${MonthPurse} m=${m} />`}<${Advice} m=${m} /><${Plan} m=${m} s=${s} />
    <div class="cash7 ${noted(m).length ? '' : 'calm7'}"><${Summary} key=${'s' + m} m=${m} /><${History} key=${m} m=${m} /></div>`;
}

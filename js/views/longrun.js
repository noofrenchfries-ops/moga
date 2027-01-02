// โคมไฟ ฝั่งทั้งปี: ภาพรวม กราฟเงินเหลือ หนี้แต่ละก้อน และตารางงวดที่แก้ได้
import { html, U, mine } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI, toast } from '../core/store.js';
import { debts, shortOf, debtInfo, debtTx, payOf, setPay, toggleDebt, toggleMonth, dueIn, cellAmount, salary, rowOf, years, monthsOf, outlook } from '../core/debts.js';
import { baht, monthOf, plan } from '../core/money.js';
import { fmtMonth, fmtMon, fmtMonYear } from '../core/dates.js';
import { tint, colorOf } from '../core/config.js';
import { burst } from '../core/play.js';
import { Icon } from '../components/icons.js';
import { Cute } from '../components/cute.js';
import { Seg } from '../components/ui.js';
import { open } from '../components/modals.js';

const two = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), day1 = m => m + '-01', slim = n => Number.isInteger(n) ? n.toLocaleString('en-US') : two(n);
function Cell({ d, m }) {
  const paid = debtTx(d, m), n = paid?.amount ?? payOf(d, m), [bad, setBad] = useState(false);
  if (paid) return html`<span class="paid12" title="Paid">${two(n)}</span>`;
  const done = e => { const v = cellAmount(e.target.value); if (v === null) { setBad(true); return toast('Use a dot for satang, like 402.16'); } setBad(false); e.target.value = v ? two(v) : '–'; if (v !== n) setPay(d.id, m, v); };
  return html`<input class=${bad ? 'bad12' : n ? '' : 'nil12'} inputmode="decimal" autocomplete="off" maxlength="14" aria-label="${d.name} ${fmtMonth(day1(m))}" aria-invalid=${bad} key=${n} defaultValue=${n ? two(n) : '–'} value=${bad ? undefined : n ? two(n) : '–'} onFocus=${e => { if (e.target.value === '–') e.target.value = ''; e.target.select(); }} onKeyDown=${e => e.key === 'Enter' && e.target.blur()} onBlur=${done} />`;
}
/** ติ๊กทั้งเดือน = จ่ายครบทุกก้อนของเดือน */
const MonthTick = ({ m }) => { const l = dueIn(m), on = l.length > 0 && l.every(d => debtTx(d, m)); return l.length > 0 && html`<button class="mt12" role="checkbox" aria-checked=${on} aria-label=${`All paid in ${fmtMonth(day1(m))}`} onClick=${e => { if (!on) burst(e.currentTarget, '#7fd49a'); toggleMonth(m); }}>${on && html`<${Icon} n="check" s=${15} />`}</button>`; };
function Table({ y }) {
  const ms = monthsOf(y), [at, setAt] = useState(''), box = useRef(), [w, setW] = useState(0), every = debts(), room = n => 290 + 64 * n <= w; // ความกว้างน้อยสุดที่อ่านออกของ n ก้อน
  useEffect(() => { const o = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width))); o.observe(box.current); return () => o.disconnect(); }, []);
  const l = room(every.length) ? every : every.filter(d => ms.some(m => payOf(d, m) || debtTx(d, m))); // ไม่พอ: ซ่อนก้อนที่ปีนี้ไม่มีงวด ยังไม่พออีก: ดูทีละเดือน
  return html`<div ref=${box} class="fit12">${w > 0 && (room(l.length) ? grid() : single())}</div>`;
  function single() { const l = every; const now = ms.includes(at) ? at : ms.find(m => m >= monthOf(S.day)) || ms[0], r = rowOf(now), i = ms.indexOf(now); return html`<div class="ph12"><div class="per5"><button class="icon" aria-label="Previous month" disabled=${i < 1} onClick=${() => setAt(ms[i - 1])}><${Icon} n="left" s=${19} /></button><b>${fmtMonth(day1(now))}</b><button class="icon" aria-label="Next month" disabled=${i >= ms.length - 1} onClick=${() => setAt(ms[i + 1])}><${Icon} n="right" s=${19} /></button></div>
    <ul>${l.map(d => html`<li key=${d.id + now} style=${tint(d.color)}><i class="dot"></i><span><${U} t=${d.name} /></span><${Cell} d=${d} m=${now} /></li>`)}</ul><dl><div><dt>Debt in all</dt><dd>${two(r.owe)}</dd></div><div><dt>Everything to pay</dt><dd>${two(r.out)}</dd></div><div><dt>Left over</dt><dd class=${r.left < 0 ? 'low12' : 'ok12'}>${two(r.left)}</dd></div></dl></div>`; }
  function grid() { const big = w > 1150, mid = w >= 312 + 66 * l.length; return html`<div class="wrap12" style="--f:${big ? 15 : mid ? 14 : 13}px"><table aria-label="Debt table"><colgroup><col style="width:${big ? 92 : mid ? 76 : 68}px" />${l.map(d => html`<col key=${d.id} />`)}<col style="width:${big ? 96 : mid ? 76 : 70}px" /><col style="width:${big ? 96 : mid ? 76 : 70}px" /><col style="width:${big ? 104 : mid ? 84 : 82}px" /></colgroup><thead><tr><th scope="col">Month</th>${l.map(d => html`<th key=${d.id} scope="col" style=${tint(d.color)}><button onClick=${() => open('debt', { id: d.id })} title=${mine(d.name)} aria-label="Edit ${d.name}"><i class="dot"></i><${U} t=${shortOf(d)} /></button></th>`)}<th scope="col">Debt in all</th><th scope="col">Everything to pay</th><th scope="col">Left over</th></tr></thead>
    <tbody>${ms.map(m => { const r = rowOf(m); return html`<tr key=${m} class="${m === monthOf(S.day) ? 'now12' : ''}"><th scope="row"><span class="mo12"><${MonthTick} m=${m} />${fmtMon(day1(m))}</span></th>${l.map(d => html`<td key=${d.id}><${Cell} d=${d} m=${m} /></td>`)}<td class="sum12">${two(r.owe)}</td><td class="sum12">${two(r.out)}</td><td><b class=${r.left < 0 ? 'low12' : 'ok12'}>${two(r.left)}</b></td></tr>`; })}</tbody>
    <tfoot><tr><th scope="row">Still to pay</th>${l.map(d => html`<td key=${d.id}>${slim(debtInfo(d).left)}</td>`)}<td>${slim(Math.round(every.reduce((n, d) => n + debtInfo(d).left, 0) * 100) / 100)}</td><td></td><td></td></tr></tfoot></table></div>`; }
}
export function LongRun() {
  const o = outlook(), l = debts();
  if (!l.length || !o) return html`<section class="panel start12"><${Cute} n="slip" s=${56} /><div><h2>See the months ahead</h2><p>Add each debt or instalment once. The table works out what is left every month.</p></div><button class="btn" onClick=${() => open('debt')}><${Icon} n="plus" s=${20} />Add a debt</button></section>`;
  const ys = years(), y = ys.includes(S.ui.debtYear) ? S.ui.debtYear : ys.find(k => k >= S.day.slice(0, 4)) || ys[ys.length - 1], rows = monthsOf(y).map(rowOf), top = Math.max(...rows.map(r => r.left), 1), deep = Math.max(...rows.map(r => -r.left), 0), unit = 130 / Math.max(top, deep), short = m => ys.length > 1 ? fmtMonYear(day1(m)) : fmtMon(day1(m)), bills = plan(rows[0].m, 'fixed');
  const pick = html`${ys.length > 1 && html`<${Seg} label="Year" value=${y} options=${ys.map(k => [k, k])} on=${debtYear => setUI({ debtYear })} />`}`;
  return html`<div class="kpi12"><section><span>${o.none ? 'The month with least left' : 'Not enough in'}</span><b>${o.tight.length > 3 ? `${o.tight.length} months` : o.tight.map(r => short(r.m)).join(', ')}</b><small>${o.none ? `${baht(o.tight[0]?.left || 0)} left` : `Short by ${baht(o.need)} in all`}</small></section>
      <section><span>Easier from</span><b>${o.clear ? short(o.clear) : '–'}</b><small>${o.clear ? 'At least 10% of income left every month' : 'Not within this plan yet'}</small></section>
      <section><span>${o.long.length ? 'Shorter debts end' : 'All debts end'}</span><b>${o.done ? short(o.done) : '–'}</b><small>${o.long.length ? html`<span>Then only</span> <${U} t=${o.long.map(x => x.d.name).join(', ')} />` : 'Well done getting there'}</small></section></div>
    <section class="panel bars12"><header><div><h2>What is left each month</h2><p>The same as Left over in the table. Food is not taken off yet.</p></div>${pick}</header>
      <div class="ch12" role="img" aria-label=${rows.map(r => `${fmtMon(day1(r.m))} ${baht(Math.round(r.left))}`).join(', ')} style="--n:${rows.length};--up:${top > 0 ? Math.max(20, top * unit) + 24 : 24}px;--dn:${deep ? deep * unit + 26 : 6}px">${rows.map(r => html`<div key=${r.m}><span class="up12">${r.left >= 0 && html`<em>${Math.round(r.left).toLocaleString('en-US')}</em><i style="height:${Math.max(3, r.left * unit)}px"></i>`}</span><span class="dn12">${r.left < 0 && html`<i style="height:${Math.max(3, -r.left * unit)}px"></i><em>${Math.round(r.left).toLocaleString('en-US')}</em>`}</span><small>${fmtMon(day1(r.m))}</small></div>`)}</div></section>
    <section class="panel tab12"><header><div><h2>Instalments month by month</h2><p>Tap a number to change it. Full names are below.</p></div>${pick}<button class="btn soft mini" onClick=${() => open('debt')}><${Icon} n="plus" s=${18} />Add a debt</button></header>
      <div class="base12"><button onClick=${() => open('salary')}><small>Income</small><b>${baht(salary())}</b><${Icon} n="edit" s=${15} /></button>${bills.map(b => html`<button key=${b.id} onClick=${() => open('bill', { id: b.id, month: rows[0].m })}><small><${U} t=${b.name} /></small><b>${baht(b.amount)}</b><${Icon} n="edit" s=${15} /></button>`)}</div>
      <${Table} y=${y} key=${y} /></section>
    <section class="panel debts12"><header><div><h2>Each debt</h2><p>${`${baht(l.reduce((n, d) => n + debtInfo(d).left, 0))} still to pay in all`}</p></div></header><ul>${l.map(d => ({ d, ...debtInfo(d) })).sort((a, b) => a.long - b.long || (a.end || '9').localeCompare(b.end || '9')).map(x => html`<li key=${x.d.id} style=${tint(x.d.color)}><button onClick=${() => open('debt', { id: x.d.id })}><i class="ab12"><${U} t=${shortOf(x.d)} /></i><span><b><${U} t=${x.d.name} /></b><small>${x.long ? 'Long term' : !x.end ? 'No instalments yet' : x.left <= 0 ? 'All paid' : `Ends ${fmtMonYear(day1(x.end))}`}</small></span><em>${baht(x.left)}</em><i class="bar"><b style="width:${x.total ? Math.min(100, x.paid / x.total * 100) : 0}%"></b></i></button></li>`)}</ul></section>`;
}
/** งวดหนี้ของเดือน แสดงข้างบิลในแผนเดือนนี้ */
export function DebtPlan({ m }) {
  const l = dueIn(m); if (!l.length) return '';
  return html`<section style=${tint('rose')}><header><${Cute} n="slip" s=${30} /><h3>Debt and loans</h3><span>${baht(Math.round(l.reduce((n, d) => n + (debtTx(d, m)?.amount ?? payOf(d, m)), 0) * 100) / 100)}</span></header><ul>${l.map(d => { const t = debtTx(d, m); return html`<li key=${d.id} class=${t ? 'on' : ''}><button class="htick" style=${tint(d.color)} role="checkbox" aria-checked=${!!t} aria-label="${'Paid'}: ${d.name}" onClick=${e => { if (!t) burst(e.currentTarget, colorOf(d.color)[0]); toggleDebt(d, m); }}>${t && html`<${Icon} n="check" s=${20} />`}</button><button class="body" aria-label="Edit ${d.name}" onClick=${() => open('debt', { id: d.id })}><b><${U} t=${d.name} /></b></button><em>${baht(t?.amount ?? payOf(d, m))}</em></li>`; })}</ul></section>`;
}

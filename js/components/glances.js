// การ์ดสรุปในสวน: ใบละหนึ่งเรื่องที่มีประโยชน์ที่สุดตอนนี้ ภาพวาดครั้งเดียว ไม่ขยับ
import { html, U } from '../core/i18n.js';
import { useEffect, useRef } from '../vendor/preact.js';
import { S, all, go, sortTasks } from '../core/store.js';
import { zoomTo, openOn, doneFor } from '../core/days.js';
import { weekOf } from '../core/habits.js';
import { parse, dayOf, diffDays, DOW, pl } from '../core/dates.js';
import { billsOn, plan, paidTx, monthOf, dueDate, groupColor, spentOn, baht } from '../core/money.js';
import { goalsOf, steps, floating } from '../core/vision.js';
import { year } from '../core/journey.js';
import { holiday } from '../core/holidays.js';
import { colorOf } from '../core/config.js';
import { skyOf } from '../core/view.js';
import { skin } from '../core/skin.js';
import { make as peaks } from '../art/peaks.js';
import { make as street } from '../art/street.js';
import { make as nightsky } from '../art/nightsky.js';
import { ROAD, seasonOf } from '../art/season.js';
import { HolIcon } from './ui.js';
import { Icon } from './icons.js';

const col = k => colorOf(k)[0], H = 176;
/** ภาพนิ่งจากฉากจริง */
function Still({ make, items, sky }) {
  const ref = useRef(), key = JSON.stringify(items) + sky;
  useEffect(() => { const c = ref.current, draw = () => { const w = c.clientWidth, h = c.clientHeight, q = Math.min(2, devicePixelRatio || 1); if (!w) return; c.width = w * q; c.height = h * q; const k = h / H * q, g = c.getContext('2d'), s = skin(make)({ W: w / h * H, h: H, k, time: sky }); g.setTransform(k, 0, 0, k, 0, 0); s.draw(g, 14, items, 0, 0, {}); }; let wide = 0, id = 0; const ro = new ResizeObserver(([e]) => { const w = Math.round(e.contentRect.width); if (w === wide) return; wide = w; clearTimeout(id); id = setTimeout(draw, 40); }); ro.observe(c); return () => { ro.disconnect(); clearTimeout(id); }; }, [skin(make), key]);
  return html`<canvas class="gpic" ref=${ref} aria-hidden="true"></canvas>`;
}
const Card = ({ name, run, make, items, sky, cls = '', children }) => html`<section class="gcard ${cls}"><button class="gmain" onClick=${() => { run(); scrollTo(0, 0); }}><${Still} make=${make} items=${items} sky=${sky} /><span class="gtext"><b>${name}<${Icon} n="right" s=${16} /></b>${children}</span></button></section>`;

function Mountain({ sky }) {
  const list = goalsOf().filter(g => !g.achievedAt), left = g => sortTasks(steps(g).filter(t => t.status !== 'done'), 'due'), goal = list.find(g => left(g).length) || list[0], st = goal ? steps(goal) : [], next = goal && left(goal)[0], y = year();
  return html`<${Card} name="Mountain" sky=${sky} make=${peaks} run=${() => go('vision')} items=${goal ? [{ c: col(goal.color), p: st.length ? st.filter(t => t.status === 'done').length / st.length : 0 }] : []}>
    ${goal ? html`<span class="one"><${U} t=${goal.name} /></span>${next ? html`<small>Next step: <${U} t=${next.title} /></small>` : html`<small>${st.length ? 'Every step is done. Plant the flag?' : 'Ready for the first step'}</small>`}` : html`<small>${`Where would you like to climb in ${y}?`}</small>`}</${Card}>`;
}
function Lanterns({ sky }) {
  const m = monthOf(S.day), bills = plan(m), due = bills.filter(b => !paidTx(b, m)).map(b => [b, dueDate(b, m)]).sort((a, b) => (a[1] || '9').localeCompare(b[1] || '9')), [b, d] = due[0] || [], n = d ? diffDays(S.day, d) : null;
  return html`<${Card} name="Lanterns" sky=${sky} make=${street} run=${() => go('money')} items=${bills.slice(0, 5).map(x => ({ c: col(groupColor(x.group)), p: paidTx(x, m) ? 1 : 0 }))}>
    ${b ? html`<span class="one"><${U} t=${b.name} /></span><small class=${n < 0 && n !== null ? 'late' : ''}>${n === null ? 'Any day this month' : n < 0 ? `${pl(-n, 'day')} overdue` : n ? `Due in ${pl(n, 'day')}` : 'Due today'}</small><small>${`${bills.length - due.length} of ${bills.length} lit`}</small>` : html`<small>${bills.length ? 'Every lantern is lit' : 'Hang a bill here so you never forget it.'}</small>`}${spentOn(S.day) > 0 && html`<small>${`Spent today ${baht(spentOn(S.day))}`}</small>`}</${Card}>`;
}
/** ไอเดียวันละอัน หยิบของเก่ากลับมาให้เห็น */
function Sky({ sky }) {
  const list = all('ideas').filter(floating).sort((a, b) => a.createdAt - b.createdAt), x = list[Math.floor(parse(S.day) / 864e5) % (list.length || 1)], n = x && diffDays(dayOf(x.createdAt), S.day);
  return html`<${Card} name="Night sky" sky=${sky} make=${nightsky} run=${() => go('ideas')} items=${list.slice(-7).map(i => ({ c: { note: '#ffe293', ref: '#9fdcff' }[i.kind] || '#d9b8ff', p: 1 }))}>
    ${x ? html`<span class="one two"><${U} t=${x.text} /></span><small>${n > 0 ? `You caught this ${pl(n, 'day')} ago` : 'You caught this today'}</small>` : html`<small>Whatever comes to mind, catch it here first.</small>`}</${Card}>`;
}
export function Glances() {
  const week = weekOf(S.day), sky = skyOf();
  return html`<div class="glances"><${Card} name="This week" cls="wk" sky=${sky} make=${ROAD[seasonOf(+S.day.slice(5, 7))]} run=${() => zoomTo('week', S.day)} items=${week.map(d => ({ p: d <= S.day ? 1 : 0, now: d === S.day }))}><span class="wk7">${week.map(d => { const n = openOn(d).length + doneFor(d).length + billsOn(d).length; return html`<i key=${d} class="${d === S.day ? 'now' : ''} ${n ? 'has' : ''}"><small>${DOW[parse(d).getDay()]}</small>${+d.slice(8)}${holiday(d) ? html`<${HolIcon} />` : html`<u></u>`}</i>`; })}</span></${Card}>
    <${Mountain} sky=${sky} /><${Lanterns} sky=${sky} /><${Sky} sky=${sky} /></div>`;
}

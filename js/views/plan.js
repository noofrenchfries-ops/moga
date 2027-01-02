// ตะกร้า: รายการ / วัน / ทางเดินของสัปดาห์ / เดือน / สวน 12 แปลงของปี
import { html, U, mine } from '../core/i18n.js';
import { useRef } from '../vendor/preact.js';
import { S, setUI, sortTasks, moveToDay } from '../core/store.js';
import { zoomTo, openOn, doneFor, skipFor } from '../core/days.js';
import { MOODS, habits, weekOf, winsOf } from '../core/habits.js';
import { skyOf } from '../core/view.js';
import { ROAD, seasonOf } from '../art/season.js';
import { useCanvas } from '../components/canvas.js';
import { iso, parse, addDays, fmtShort, fmtLong, fmtMonth, DOW, pl } from '../core/dates.js';
import { billsOn, paidTx } from '../core/money.js';
import { holiday } from '../core/holidays.js';
import { marksOn, offOn, markName } from '../core/marks.js';
import { MarkChip, MarkPill, AddMark, SpecialDays } from '../components/marks.js';
import { tint } from '../core/config.js';
import { onZone, startDrag } from '../core/dnd.js';
import { world } from '../core/world.js';
import { Moga, act, Banner } from '../components/scenes.js';
import { TaskList, AddRow, openTask, newTask } from '../components/tasks.js';
import { Mood, Good, Face } from '../components/daily.js';
import { Agenda, DayEnd, agendaOf } from './agenda.js';
import { Year } from './year.js';
import { Lists, PickOne, PickButton, Later, Ends, ToBaskets } from './lists.js';
import { Album } from '../components/postcard.js';
import { HabitsWeek } from './habits.js';
import { Seg, Snail, HolIcon, petal } from '../components/ui.js';
import { Icon } from '../components/icons.js';
import { CycleMark } from './cycle.js';
import { PlanSide, MealPills } from './food.js';

const colorOfDay = d => MOODS[S.journal[d]?.mood]?.[1];

/* ---------- แถบซูม ---------- */
function Lens() {
  const { zoom, pick, month } = S.ui, week = weekOf(pick), here = zoom === 'today' ? pick === S.day : zoom === 'week' ? week.includes(S.day) : zoom === 'year' ? month.slice(0, 4) === S.day.slice(0, 4) : month === S.day.slice(0, 7);
  const step = n => { if (zoom === 'year') { const y = +month.slice(0, 4) + n; return zoomTo('year', String(y) === S.day.slice(0, 4) ? S.day : `${y}-01-01`); } if (zoom !== 'month') return zoomTo(zoom, addDays(pick, zoom === 'week' ? n * 7 : n)); const f = parse(month + '-01'), m = iso(new Date(f.getFullYear(), f.getMonth() + n, 1)); zoomTo('month', m.slice(0, 7) === S.day.slice(0, 7) ? S.day : m); };
  const word = { today: 'day', week: 'week', month: 'month', year: 'year' }[zoom], name = zoom === 'today' ? pick === S.day ? 'Today' : `${DOW[parse(pick).getDay()]} ${fmtShort(pick)}` : zoom === 'week' ? `${fmtShort(week[0])} to ${fmtShort(week[6])}` : zoom === 'year' ? month.slice(0, 4) : fmtMonth(month + '-01');
  return html`<div class="lens"><${Seg} label="Zoom" cls="zoom" value=${zoom} options=${[['today', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']]} on=${z => zoomTo(z, pick)} />
    ${html`<div>${!here && html`<button class="btn soft mini" onClick=${() => zoomTo(zoom, S.day)}>Back to today</button>`}<button class="icon" aria-label="Previous ${word}" onClick=${() => step(-1)}><${Icon} n="left" /></button><h2 aria-live="polite">${name}</h2><button class="icon" aria-label="Next ${word}" onClick=${() => step(1)}><${Icon} n="right" /></button></div>`}</div>`;
}

/* ---------- มองใกล้: หนึ่งวัน ---------- */
function Day() {
  const d = S.ui.pick, now = d === S.day, past = d < S.day, open = sortTasks(openOn(d)), done = doneFor(d), skipped = sortTasks(skipFor(d)), plan = agendaOf(d, open, false), hol = holiday(d), sum = plan.count + done.length + skipped.length, did = done.length + billsOn(d).filter(x => paidTx(x.b, x.m)).length;
  const feel = html`<section class="panel" id="feel"><header><h2>${now ? 'How is your energy?' : 'How it felt'}</h2></header><${Mood} day=${d} /></section>`, good = html`<${Good} key=${'g' + d} day=${d} />`;
  // วางความรู้สึกกับเรื่องดี ๆ ใต้ฝั่งไหนก็ได้ที่ทำให้สองคอลัมน์สูงใกล้กันที่สุด (ประมาณความสูงจากจำนวนแถว)
  const kids = winsOf(d).length, a = 140 + sum * 70 + (done.length ? 40 : 0) + (skipped.length ? 40 : 0), b = 200 + habits().length * 72, fh = 180, gh = 270;
  const [left, right] = d > S.day ? ['', ''] : [[a + fh - b - gh, feel, good], [a - b - fh - gh, '', html`${feel}${good}`], [a + fh + gh - b, html`${feel}${good}`, '']].map(([n, l, r]) => [n * (n < 0 ? l ? 1 : 2.500 : r ? 1 : 2.500), l, r]).sort((x, y) => Math.abs(x[0]) - Math.abs(y[0]))[0].slice(1);
  return html`<${Banner} view="tasks" day=${d} /><div class="bcols"><div class="bcol"><section class="panel wants"><header><div><h2>${now ? 'To do today' : past ? 'The list of that day' : 'To do this day'}</h2>${sum > 0 && html`<p>${did ? `${did} of ${sum} done` : pl(sum, 'thing')}${skipped.length > 0 && html` · ${`${skipped.length} not done`}`}</p>`}</div>${now && open.length > 1 && html`<${PickButton} />`}</header>
      <div class="mkrow">${hol && html`<span class="holpill"><${HolIcon} /><${U} t=${hol.name} /></span>`}${marksOn(d).map(x => html`<${MarkPill} key=${x.id} x=${x} />`)}<${MealPills} day=${d} /><${AddMark} day=${d} /></div><${PickOne} />
      ${plan.slots.length ? html`<${Agenda} day=${d} plan=${plan} />` : !done.length && !skipped.length && html`<p class="calm">${past ? 'A quiet day' : 'An open day'}</p>`}
      ${!past && html`<${AddRow} due=${d} />`}<${DayEnd} day=${d} done=${done} skipped=${skipped} /></section>
    ${left}</div><div class="bcol"><${HabitsWeek} key=${'h' + weekOf(d)[0]} day=${d} />${right}</div></div>
    <div class="side2">${!past && html`<${Later} day=${d} />`}<${Ends} /></div>`;
}

/* ---------- ถอยออกมา: ทางเดินเจ็ดวัน เส้นเดียว จุดเดียวต่อวัน ---------- */
const tall7 = w => w > 560 ? 190 : 230;
function Path({ week }) {
  const ref = useRef(), live = useRef({ items: [] }), sky = skyOf(), kind = seasonOf(+week[3].slice(5, 7)), size = useCanvas(ref, live, 'road' + kind, sky, tall7, ROAD[kind]), h = size ? tall7(size[0]) : 190, w = size ? size[0] / size[1] * h : 890, wide = w > 600, at = ROAD[kind].spots(w, h), i0 = week.indexOf(S.day), r = wide ? 21 : 18;
  live.current.items = week.map(d => ({ id: d, done: d <= S.day, now: d === S.day })); // ไฟติดเฉพาะวันที่มาถึงแล้ว
  return html`<div class="banner view road sky-${sky}" ref=${ref}><canvas aria-hidden="true"></canvas>${size && html`<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="Seven stops of the week">${week.map((d, i) => { const [x, y] = at[i], done = doneFor(d), open = openOn(d), show = [...done, ...open].slice(0, 4), gap = 12;
      return html`<g key=${d} transform="translate(${x} ${y})" ...${act(`${fmtLong(d)}, ${done.length} in bloom, ${open.length} waiting`, () => zoomTo('today', d))} class="tap day7 wd${parse(d).getDay()} ${d === S.day ? 'now' : d < S.day ? 'gone' : 'later7'}"><title>${fmtLong(d)}</title><rect x=${-r - 5} y=${-r - 6} width=${r * 2 + 10} height=${r * 2 + 48} fill="transparent" /><circle r=${r} /><text y="6" text-anchor="middle" font-size="17" font-weight="600">${+d.slice(8)}</text><text y=${r + 18} text-anchor="middle" font-size="14" class="nm7">${DOW[parse(d).getDay()]}</text>${holiday(d) && html`<circle cx=${r * .72} cy=${-r * .72} r="4.500" class="hol8" />`}
        ${show.map((t, j) => html`<g transform="translate(${(j - (show.length - 1) / 2) * gap} ${r + 31})" style=${tint(S.categories[t.categoryId]?.color)}>${t.status === 'done' ? html`<g transform="scale(.420)">${[0, 72, 144, 216, 288].map(k => html`<path d=${petal} transform="rotate(${k})" fill="var(--c)" />`)}<circle r="4" fill="#fff5d2" /></g>` : html`<circle r="3.600" class="seed7" />`}</g>`)}</g>`; })}
    ${i0 >= 0 && html`<${Moga} x=${at[i0][0] + 3} y=${at[i0][1] - r + 1} s=${wide ? .7 : .66} stay=${true} />`}</svg>`}</div>`;
}
const Chip = ({ t, d }) => html`<button data-task=${t.id} class="chip ${t.status}" style=${tint(S.categories[t.categoryId]?.color)} title=${mine(t.title)} onPointerDown=${e => e.pointerType === 'mouse' && startDrag(e, t.id, t.title)} onClick=${() => openTask(t.id)}><${U} t=${t.title} /></button>`;
const BillChip = ({ b, m, d }) => html`<button class="chip bill ${paidTx(b, m) ? 'done' : ''}" title="Payment: ${mine(b.name)}" onClick=${() => zoomTo('today', d)}>฿ <${U} t=${b.name} /></button>`;
const things = d => [...sortTasks(openOn(d), 'due'), ...doneFor(d), ...skipFor(d)];
function Week() {
  const week = weekOf(S.ui.pick);
  return html`${world() === 'ios' ? html`<${Banner} view="week" day=${S.ui.pick} />` : html`<${Path} week=${week} />`}<div class="stack2"><section class="panel"><header><h2>What each day holds</h2></header><ol class="stops">${week.map(d => { const l = things(d), bills = billsOn(d); onZone(`day:${d}`, id => moveToDay(id, d));
      return html`<li key=${d} class="wd${parse(d).getDay()} ${d === S.day ? 'now' : ''}" data-zone="day:${d}" data-flat="1"><button class="stop" aria-label="Open ${fmtLong(d)}${holiday(d) ? `, ${holiday(d).name}` : ''}" onClick=${() => zoomTo('today', d)}><small>${DOW[parse(d).getDay()]}</small><b>${+d.slice(8)}</b>${holiday(d) && html`<i class="hol7" title=${holiday(d).name}><${HolIcon} /></i>`}${MOODS[S.journal[d]?.mood] && html`<i class="felt7"><${Face} m=${S.journal[d].mood} s=${18} /></i>`}</button>
        <div class="holds">${marksOn(d).map(x => html`<${MarkChip} key=${x.id} x=${x} />`)}${l.map(t => html`<${Chip} key=${t.id} t=${t} />`)}${bills.map(x => html`<${BillChip} key=${x.b.id} ...${x} d=${d} />`)}${!l.length && !bills.length && !marksOn(d).length && html`<p>${d < S.day ? 'A quiet day' : 'Open sky'}</p>`}</div>
        ${d >= S.day && html`<button class="icon" aria-label="Add something on ${fmtLong(d)}" onClick=${() => newTask({ due: d })}><${Icon} n="plus" /></button>`}</li>`; })}</ol></section></div>`;
}

/* ---------- มองจากฟ้า: แผนที่ของเดือน ---------- */
function Month() {
  const { month } = S.ui, first = parse(month + '-01'), len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, days = [...Array(len)].map((_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const felt = days.filter(colorOfDay).length, bloom = days.reduce((n, d) => n + doneFor(d).length, 0), good = days.reduce((n, d) => n + winsOf(d).length, 0);
  const top = html`<${Banner} view="month" day=${month + '-01'} /><div class="swap5"><${Seg} label="Show the month as" value=${S.ui.album ? 'album' : 'plan'} options=${[['plan', 'Calendar', 'cal'], ['album', 'Pictures', 'image']]} on=${v => setUI({ album: v === 'album' })} /><${AddMark} day=${month === S.day.slice(0, 7) ? S.day : month + '-01'} /></div>`;
  if (S.ui.album) return html`${top}<${Album} key=${month} days=${days} lead=${lead} />`;
  return html`${top}<section class="map"><div class="plots">${[1, 2, 3, 4, 5, 6, 0].map(d => html`<b class="dow wd${d}">${DOW[d]}</b>`)}${days.map((d, i) => { const l = things(d), open = l.filter(t => t.status !== 'done' && t.status !== 'skip'), done = l.filter(t => t.status === 'done'), bills = billsOn(d).filter(x => !paidTx(x.b, x.m)), mood = S.journal[d]?.mood, marks = marksOn(d); onZone(`day:${d}`, id => moveToDay(id, d));
    return html`<div key=${d} class="plot wd${parse(d).getDay()} ${marks.length ? 'mk9' : ''} ${mood ? 'felt' : ''} ${holiday(d) || offOn(d) ? 'offday' : ''} ${offOn(d) ? 'mine9' : ''} ${d === S.day ? 'now' : ''} ${d > S.day ? 'ahead' : d < S.day ? 'past5' : ''}" style=${i ? '' : `grid-column:${lead + 1}`} data-zone="day:${d}" data-flat="1"><button class="num" aria-label="${fmtLong(d)}, ${done.length} in bloom, ${open.length} waiting${mood ? `, felt ${MOODS[mood][0].toLowerCase()}` : ''}${holiday(d) ? `, ${holiday(d).name}` : ''}${marks.map(x => `, ${markName(x)}`).join('')}" onClick=${() => zoomTo('today', d)}><span>${i + 1}</span>${holiday(d) && html`<i class="hflag" title=${holiday(d).name}><${HolIcon} /></i>`}${mood && html`<i class="face"><${Face} m=${mood} s=${20} /></i>`}${winsOf(d).length > 0 && html`<i class="spark" title="A good thing was caught here"></i>`}</button>
      ${done.length > 0 && html`<svg class="blooms" viewBox="0 0 ${Math.min(done.length, 5) * 22} 30" height="26" aria-hidden="true">${done.slice(0, 5).map((t, j) => html`<g transform="translate(${11 + j * 22} 15)" style=${tint(S.categories[t.categoryId]?.color)}>${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="var(--c)" stroke="#fff" stroke-width="1.2" />`)}<circle r="3.6" fill="#fff5d2" /></g>`)}</svg>`}
      <${CycleMark} day=${d} /><div class="chips">${marks.slice(0, 2).map(x => html`<${MarkChip} key=${x.id} x=${x} />`)}${open.slice(0, 2).map(t => html`<${Chip} key=${t.id} t=${t} />`)}${bills.slice(0, 1).map(x => html`<${BillChip} key=${x.b.id} ...${x} d=${d} />`)}${open.length > 2 && html`<button class="rest" onClick=${() => zoomTo('today', d)}>+${open.length - 2}</button>`}</div>
      ${d === S.day && html`<svg class="me2" viewBox="-46 -52 92 58" aria-hidden="true"><${Snail} x=${0} y=${0} /></svg>`}</div>`; })}</div>
    <footer><ul>${Object.entries(MOODS).map(([k, [n]]) => html`<li><${Face} m=${k} s=${20} />${n}</li>`)}</ul><p>${felt || bloom || good ? [bloom && `${pl(bloom, 'flower')} in bloom`, felt && `${pl(felt, 'day')} with a feeling`, good && `${pl(good, 'good thing')} caught`].filter(Boolean).join(' · ') : 'Tell Moga how a day feels and its little face appears here.'}</p></footer></section><${SpecialDays} m=${month} />`;
}
const VIEW = { list: Lists, today: Day, week: Week, month: Month, year: Year };
/** ตะกร้า: วัน สัปดาห์ เดือน ปี ส่วน list คือหน้ารวมทุกเรื่อง เข้าจากลิงก์ ไม่มีแถบ */
export function Plan() {
  const { zoom, zdir, pick, month } = S.ui, V = VIEW[zoom];
  return html`${zoom === 'list' ? html`<${ToBaskets} />` : html`<${PlanSide} at="plan" /><${Lens} />`}<div class="zoomed ${zdir}" key=${zoom + (zoom === 'list' ? '' : zoom === 'today' ? pick : zoom === 'week' ? weekOf(pick)[0] : zoom === 'year' ? month.slice(0, 4) : month)}><${V} /></div>`;
}

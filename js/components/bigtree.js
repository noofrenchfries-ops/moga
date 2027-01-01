// ล่างสุดของสวน: ต้นไม้ของเดือน บอกวันที่เหลือ และตารางทุกวันของปีที่ลากดูได้
import { html } from '../core/i18n.js';
import { useMemo, useRef, useState } from '../vendor/preact.js';
import { S, all } from '../core/store.js';
import { habits, marked, winsOf } from '../core/habits.js';
import { zoomTo } from '../core/days.js';
import { iso, parse, addDays, diffDays, dayOf, fmtName, fmtLong, pl } from '../core/dates.js';
import { skyOf } from '../core/view.js';
import { BIGTREE } from '../art/bigtree.js';
import { seasonOf } from '../art/season.js';
import { skin } from '../core/skin.js';
import { useCanvas } from './canvas.js';
import { act } from './scenes.js';
import { Snail } from './ui.js';

const tall = w => w > 640 ? 360 : 440;
export function BigTree() {
  const ref = useRef(), live = useRef({ items: [] }), [far, setFar] = useState(null), y = S.day.slice(0, 4), start = `${y}-01-01`, total = diffDays(start, `${y}-12-31`) + 1, here = diffDays(start, S.day), n = far === null ? here : Math.min(far, total - 1), d = addDays(start, n), now = d === S.day, month = d.slice(0, 7), date = +d.slice(8), len = new Date(+y, +d.slice(5, 7), 0).getDate(), left = len - date, sky = skyOf(), dark = sky === 'dusk' || sky === 'night', kind = seasonOf(+d.slice(5, 7));
  const did = useMemo(() => { const m = {}; for (const t of all('tasks')) if (t.status === 'done') { const x = dayOf(t.completedAt); if (x?.startsWith(y)) m[x] = (m[x] || 0) + 1; } for (const h of habits()) for (let i = 0; i <= here; i++) { const x = addDays(start, i); if (marked(h, x)) m[x] = (m[x] || 0) + 1; } return m; }, [S.tasks, S.habits, S.day, all('tasks').filter(t => t.status === 'done').length, habits().reduce((k, h) => k + Object.keys(h.marks || {}).length, 0)]);
  live.current.items = [...Array(len)].map((_, i) => ({ id: i, done: i < date, now: i === date - 1 }));
  const size = useCanvas(ref, live, 'tree' + kind, sky, tall, BIGTREE[kind]), h = size ? tall(size[0]) : 360, W = size ? size[0] / size[1] * h : 800, spots = size ? (skin(BIGTREE[kind]).spots || BIGTREE[kind].spots)(W, h, sky)(len) : [], lead = (parse(start).getDay() + 6) % 7, cols = Math.ceil((lead + total) / 7), c = 14;
  const bloom = Object.entries(did).reduce((k, [x, v]) => x.startsWith(month) && x <= d ? k + v : k, 0), good = all('journal').filter(j => j.id.startsWith(month) && j.id <= d).reduce((n, j) => n + winsOf(j.id).length, 0), go = k => setFar(k === here ? null : k);
  const pick = e => { const b = e.currentTarget.getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / b.width * cols) * 7 + Math.floor((e.clientY - b.top) / b.height * 7) - lead; if (i >= 0 && i < total) go(i); };
  return html`<section class="bigtree ${dark ? 'dusky' : ''}" aria-label="The tree of the month"><div class="bt sky-${sky}" ref=${ref}><canvas aria-hidden="true"></canvas>
      ${size && html`<svg viewBox="0 0 ${W} ${h}" role="group" aria-label="${`${fmtName(d)}: ${date} of ${len} days`}">${spots.map(([x, Y], i) => { const at = `${month}-${String(i + 1).padStart(2, '0')}`; return html`<g key=${i} ...${act(fmtLong(at), () => zoomTo('today', at))}><title>${fmtLong(at)}</title><circle class="hit" cx=${x} cy=${Y} r="15" /></g>`; })}<g transform="translate(${W * .5 + (W > 560 ? 92 : 74)} ${h - 24}) scale(.86)"><${Snail} x=${0} y=${0} mood="happy" /></g></svg>`}
      <div class="bl"><span>${now ? 'Left this month' : fmtLong(d)}</span>${left ? html`<p><b>${left}</b><em>${!now ? 'to the end of that month' : left === 1 ? 'day' : 'days'}</em></p>` : html`<p class="last">Last day of the month</p>`}<strong>${`${date} of ${len} days`}</strong><small>${dark ? 'One lantern for each day' : 'One flower for each day'}</small></div>
      <dl class="br"><div><dt>${total - 1 - n}</dt><dd>${'days to the end of the year'}</dd></div><div><dt>${bloom}</dt><dd>bloomed this month</dd></div><div><dt>${good}</dt><dd>good things this month</dd></div></dl></div>
    <div class="by"><header><b>${`${n + 1} of ${total} days of ${y}`}</b>${!now && html`<button class="btn soft mini" onClick=${() => setFar(null)}>Back to today</button>`}</header>
      <svg class="bg" viewBox="0 0 ${cols * c} ${7 * c}" aria-hidden="true" onClick=${pick}>${[...Array(total)].map((_, i) => { const x = addDays(start, i), v = did[x] || 0, k = lead + i; return html`<rect x=${Math.floor(k / 7) * c + 1} y=${k % 7 * c + 1} width="12" height="12" rx="4" class="${i > n ? 'ah' : v > 3 ? 'v3' : v > 1 ? 'v2' : v ? 'v1' : 'v0'} ${i === n ? 'pick8' : ''}" />`; })}</svg>
      <input type="range" min="0" max=${total - 1} value=${n} aria-label="Look at any day of the year" aria-valuetext=${fmtLong(d)} style="--at:${n / (total - 1) * 100}%" onInput=${e => go(+e.target.value)} /><p>Dark squares are days already counted. The deepest ones had things in bloom. Drag to look at any day.</p></div></section>`;
}

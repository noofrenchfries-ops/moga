// ทั้งปี: ปฏิทิน 12 เดือน เลขแดง = วันหยุด วงสี = ความรู้สึก จุดม่วง = มีเรื่องวางไว้
import { offOn } from '../core/marks.js';
import { html } from '../core/i18n.js';
import { S, all } from '../core/store.js';
import { zoomTo } from '../core/days.js';
import { MOODS, winsOf } from '../core/habits.js';
import { dayOf, parse, fmtName, DOW, pl } from '../core/dates.js';
import { holiday, holidaysIn } from '../core/holidays.js';
import { tint } from '../core/config.js';
import { petal } from '../components/ui.js';
import { Banner } from '../components/scenes.js';

const Bud = ({ c }) => html`<svg viewBox="-11 -11 22 22" width="15" height="15" style=${tint(c)}>${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="var(--c)" stroke="var(--d)" stroke-opacity=".25" />`)}<circle r="3.800" fill="#fff5d2" /></svg>`;
function Plot({ m, done, ahead }) {
  const first = parse(m + '-01'), len = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, now = m === S.day.slice(0, 7), name = fmtName(m + '-01'), dates = [...Array(len)].map((_, i) => `${m}-${String(i + 1).padStart(2, '0')}`), plans = new Set(ahead.map(t => t.due || t.start)), off = holidaysIn(m).length;
  const sum = [done.length && pl(done.length, 'flower'), ahead.length && `${ahead.length} planned`, off && pl(off, 'holiday')].filter(Boolean);
  return html`<li><button class="mplot ${now ? 'now' : ''}" aria-label="${`${name}: ${done.length} in bloom, ${ahead.length} planned`}" onClick=${() => zoomTo('month', now ? S.day : m + '-01')}>
    <span class="mh"><b>${name}</b><span aria-hidden="true">${done.slice(-3).map(t => html`<${Bud} key=${t.id} c=${S.categories[t.categoryId]?.color || 'rose'} />`)}</span></span>
    <span class="nums" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 0].map(d => html`<i>${DOW[d]}</i>`)}${dates.map((d, i) => { const k = MOODS[S.journal[d]?.mood]; return html`<span key=${d} class="${d === S.day ? 'tod' : ''} ${holiday(d) || offOn(d) ? 'hol' : ''} ${plans.has(d) ? 'plan' : ''} ${k ? 'felt' : ''}" style="${k ? tint(k[1]) : ''}${i ? '' : `;grid-column:${lead + 1}`}">${i + 1}</span>`; })}</span>
    <small>${sum.join(' · ') || 'Open sky'}</small></button></li>`;
}
export function Year() {
  const y = S.ui.month.slice(0, 4), months = [...Array(12)].map((_, i) => `${y}-${String(i + 1).padStart(2, '0')}`), done = {}, ahead = {};
  for (const t of all('tasks')) { const ok = t.status === 'done', d = ok ? dayOf(t.completedAt) : t.due || t.start; if (d?.startsWith(y) && (ok || d >= S.day)) (((ok ? done : ahead)[d.slice(0, 7)]) ||= []).push(t); }
  const notes = all('journal').filter(j => j.id.startsWith(y)), felt = notes.filter(j => MOODS[j.mood]).length, good = notes.reduce((n, j) => n + winsOf(j.id).length, 0), bloom = Object.values(done).flat().length;
  return html`<${Banner} view="year" day=${y + '-01-01'} /><section class="yearmap" aria-label="Twelve gardens of the year"><ul class="mplots">${months.map(m => html`<${Plot} key=${m} m=${m} done=${done[m] || []} ahead=${ahead[m] || []} />`)}</ul>
    <footer><ul>${Object.values(MOODS).map(([n, c]) => html`<li style=${tint(c)}><i></i>${n}</li>`)}<li class="pl"><i></i>Something planned</li><li class="hl"><i></i>Holiday</li></ul><p>${felt || bloom || good ? [bloom && `${pl(bloom, 'flower')} in bloom`, felt && `${pl(felt, 'day')} with a color`, good && `${pl(good, 'good thing')} caught`].filter(Boolean).join(' · ') : ''}</p></footer></section>`;
}

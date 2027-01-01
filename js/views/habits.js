// นิสัยทั้งสัปดาห์ในหน้าตะกร้า: ต้นอ่อนที่บานเป็นดอกไม้เมื่อทำแล้ว
import { kit } from '../core/kit.js';
import { away } from '../core/world.js';
import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { habits, planned, marked, habitStreak, freq, PARTS, inParts, weekOf, toggleHabit } from '../core/habits.js';
import { DOW, parse, addDays, diffDays, fmtShort, fmtLong } from '../core/dates.js';
import { tint, colorOf } from '../core/config.js';
import { burst } from '../core/play.js';
import { Icon } from '../components/icons.js';
import { habitHint } from '../components/daily.js';
import { Cute } from '../components/cute.js';
import { petal } from '../components/ui.js';

const Sprout = () => away() ? html`<g transform="scale(.820)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="var(--c)" stroke="var(--d)" stroke-opacity=".45" />`)}</g>` : html`<path d="M0 11V-1" stroke="var(--d)" stroke-width="2.200" stroke-linecap="round" /><path d="M0 2C-9 3-11-4-10-8-3-9 1-5 0 2zM0 0C8 0 10-6 9-10 3-10-1-7 0 0z" fill="var(--c)" stroke="var(--d)" stroke-width="1" stroke-opacity=".45" />`;
const Bloom = () => away() && kit().Done ? html`<${kit().Done} />` : html`<g transform="scale(1.120)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="var(--c)" stroke="var(--d)" stroke-opacity=".35" stroke-width=".8" />`)}<circle r="4.400" fill="#fff5d2" /></g>`;
const Pot = ({ children }) => html`<svg viewBox="-14 -14 28 28" aria-hidden="true">${children}</svg>`;
function Bud({ h, d }) {
  const on = marked(h, d);
  if (!on && !planned(h, d)) return html`<i class="bud off" title="A day to rest"><${Pot}><path d="M-6 6C-8-3 0-8 8-7 8 2 2 8-6 6zM-8 8L2-2" fill="var(--todo)" stroke="var(--card)" stroke-width="1.200" stroke-linecap="round" /></${Pot}></i>`;
  if (d > S.day) return html`<i class="bud ahead" title="Not yet"><${Pot}><${Sprout} /></${Pot}></i>`;
  return html`<button class="bud htick ${on ? 'on' : ''}" role="checkbox" aria-checked=${on} aria-label="${h.name} ${fmtLong(d)}" onClick=${e => { toggleHabit(h.id, d); if (!on) burst(e.currentTarget, colorOf(h.color)[0]); }}><${Pot}>${on ? html`<${Bloom} />` : html`<${Sprout} />`}</${Pot}></button>`;
}
export function HabitsWeek({ day = S.day }) {
  const [back, setBack] = useState(() => Math.min(0, Math.round(diffDays(weekOf(S.day)[0], weekOf(day)[0]) / 7))), week = weekOf(addDays(S.day, back * 7)), list = habits();
  return html`<section class="panel habits" id="habits"><header><div><h2>Small habits</h2><p>${`${fmtShort(week[0])} – ${fmtShort(week[6])}`}</p></div>
      <button class="icon" aria-label="Previous week" onClick=${() => setBack(back - 1)}><${Icon} n="left" s=${19} /></button><button class="icon" aria-label="Next week" disabled=${back >= 0} onClick=${() => setBack(back + 1)}><${Icon} n="right" s=${19} /></button><button class="btn soft mini" aria-label="Add habit" onClick=${() => setUI({ habit: {} })}><${Icon} n="plus" s=${17} /><span>Add habit</span></button></header>
    ${!list.length ? html`<p class="hint">Each habit becomes a shrub in your garden. It grows every time you do it, and never wilts if you miss a day.</p>` : html`<div class="hgrid"><div class="hrow head"><span></span>${week.map(d => html`<span key=${d} class=${d === S.day ? 'now' : ''}><small>${DOW[parse(d).getDay()]}</small>${+d.slice(8)}</span>`)}<span class="sum"></span></div>
    ${inParts(list).map(([k, group]) => html`${group.map(h => { const st = habitStreak(h), want = week.filter(d => planned(h, d) || marked(h, d)).length, did = week.filter(d => marked(h, d)).length;
      return html`<div class="hrow" key=${h.id} style=${tint(h.color)}><button class="nm" aria-label="Edit ${h.name}" onClick=${() => setUI({ habit: { id: h.id } })}><b><${U} t=${h.name} /></b><small class="pt"><${Cute} n=${PARTS[k][1]} s=${20} /><span>${PARTS[k][0]}</span><span>${st > 1 ? `${st} in a row` : freq(h)}</span></small></button>
        ${week.map(d => html`<span key=${d}><${Bud} h=${h} d=${d} /></span>`)}<span class="sum"><em class=${did && did === want ? 'full' : ''}>${did}/${want}</em></span></div>`; })}`)}</div>
    <p class="hint">Tap a name to edit it. ${habitHint}</p>`}</section>`;
}

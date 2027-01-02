// ดูแลตัวเอง: รอบเดือน ปฏิทิน อาการ และรอบที่ผ่านมา
import { html, U } from '../core/i18n.js';
import { S, setUI, setPrefs } from '../core/store.js';
import { today, begin, finish, ongoing, inPeriod, expected, bodyOn, starts, lastOf, gaps, often, FEEL, SEX } from '../core/cycle.js';
import { MOODS } from '../core/habits.js';
import { iso, parse, addDays, diffDays, fmtShort, fmtMonth, fmtLong, DOW } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Icon } from '../components/icons.js';
import { Face } from '../components/daily.js';
import { open } from '../components/modals.js';
import { PlanSide } from './food.js';

export const Drop = ({ s = 14, soft }) => html`<svg class=${soft ? 'drp9 soft' : 'drp9'} width=${s} height=${s} viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2c4 5 6 7.500 6 10.500a6 6 0 0 1-12 0C4 9.500 6 7 10 2z" /></svg>`;
const Heart = ({ k, s = 13 }) => html`<svg class=${`hrt9 ${k}`} width=${s} height=${s} viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17C3 12.500 1.800 9 2.300 6.500 3 3 7.600 2.400 10 6c2.400-3.600 7-3 7.700.5C18.200 9 17 12.500 10 17z" /></svg>`;
const Bloom = ({ x, y, s, o }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`} opacity=${o}>${[0, 72, 144, 216, 288].map(a => html`<path d="M0 0C-16-10-15-30 0-34 15-30 16-10 0 0Z" transform=${`rotate(${a})`} fill="#ffd3e0" />`)}${[36, 108, 180, 252, 324].map(a => html`<path d="M0 0C-9-6-9-19 0-22 9-19 9-6 0 0Z" transform=${`rotate(${a})`} fill="#ff9dbb" />`)}<circle r="6" fill="#ffe2a0" /></g>`;

function Ring({ t }) {
  const n = Math.max(t.gap, t.day), R = 92, at = d => { const a = (d / n) * Math.PI * 2 - Math.PI / 2; return [130 + Math.cos(a) * R, 130 + Math.sin(a) * R]; };
  const arc = (a, b) => { const [x1, y1] = at(a), [x2, y2] = at(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${R} ${R} 0 ${(b - a) / n > .5 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; }, [mx, my] = at(t.day - .5);
  return html`<svg class="rng9" viewBox="0 0 260 260" role="img" aria-label=${`Day ${t.day} of the cycle`}><circle cx="130" cy="130" r=${R} class="r0" /><path d=${arc(.15, Math.max(.6, t.days - .15))} class="r1" />${t.day > 1 && html`<path d=${arc(.15, Math.min(n - .1, t.day - .5))} class="r2" />`}<circle cx=${mx} cy=${my} r="13" class="r3" /><text x="130" y="112" class="rt1">Cycle day</text><text x="130" y="158" class="rt2">${t.day}</text><text x="130" y="182" class="rt1">${`of about ${t.gap}`}</text></svg>`;
}
function Now() {
  const t = today(), on = ongoing();
  const line = !t ? '' : t.on ? 'Your period is here' : t.left > 0 ? `About ${t.left} days to go` : t.left === 0 ? 'It may come today' : `${-t.left} days later than expected`;
  return html`<section class="cnow9" aria-label="Right now"><svg class="bls9" viewBox="0 0 900 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><${Bloom} x=${800} y=${70} s=${1.5} o=".75" /><${Bloom} x=${872} y=${176} s=${1.1} o=".6" /><${Bloom} x=${716} y=${212} s=${.8} o=".5" /></svg>
    ${t ? html`<${Ring} t=${t} />` : html`<span class="fst9"><${Drop} s=${64} /></span>`}<div><h2>${t ? line : 'Get to know your own rhythm'}</h2><p>${!t ? 'Tell me the first day of your last period. That is all it takes to start.' : t.on ? `Usually lasts about ${t.days} days` : t.left < 0 ? 'Cycles shift for many reasons: stress, sleep, travel. To be sure, take a test or talk to a doctor.' : `Around ${fmtShort(t.due)}, give or take ${t.wide} days`}</p>
      <div>${on ? html`<button class="btn" onClick=${() => finish()}>It has ended</button>` : html`<button class="btn" onClick=${() => begin()}><${Icon} n="plus" s=${18} />It started today</button>`}<button class="btn soft" onClick=${() => open('bodyday', { day: S.day })}>Note how I feel today</button>${!t && html`<button class="btn soft" onClick=${() => open('period')}>It started another day</button>`}</div></div></section>`;
}
function Cal() {
  const m = S.ui.bodyMonth || S.day.slice(0, 7), f = parse(m + '-01'), len = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), lead = (f.getDay() + 6) % 7, turn = n => () => setUI({ bodyMonth: iso(new Date(f.getFullYear(), f.getMonth() + n, 1)).slice(0, 7) }), hide = !!S.profile.prefs.bodyHide;
  return html`<section class="panel bcal9"><header><h2>${fmtMonth(m + '-01')}</h2><span><button class="icon" aria-label=${hide ? 'Show private marks' : 'Hide private marks'} title=${hide ? 'Show private marks' : 'Hide private marks'} aria-pressed=${hide} onClick=${() => setPrefs({ bodyHide: !hide })}><${Icon} n=${hide ? 'eyeoff' : 'eye'} s=${20} /></button><button class="icon" aria-label="Previous month" onClick=${turn(-1)}><${Icon} n="left" /></button><button class="icon" aria-label="Next month" onClick=${turn(1)}><${Icon} n="right" /></button></span></header>
    <div class="bgr9">${[1, 2, 3, 4, 5, 6, 0].map(d => html`<b key=${'h' + d}>${DOW[d]}</b>`)}${Array.from({ length: len }, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, '0')}`, p = inPeriod(d) && d <= S.day || inPeriod(d) && d > S.day, e = expected(d), b = bodyOn(d), mood = S.journal[d]?.mood;
      return html`<button key=${d} class="${p ? 'per9' : e ? 'exp9' : ''} ${d === S.day ? 'tdy9' : ''}" style=${i ? '' : `grid-column:${lead + 1}`} disabled=${d > S.day} aria-label=${`${fmtLong(d)}${p ? ', period' : e ? ', expected' : ''}`} onClick=${() => open('bodyday', { day: d })}><span>${i + 1}</span><i>${!hide && b.sex && html`<${Heart} k=${b.sex} />`}${b.feel.length > 0 && html`<u></u>`}${MOODS[mood] && html`<${Face} m=${mood} s=${15} />`}</i></button>`; })}</div>
    <footer><span><i class="k1"></i>Period</span><span><i class="k2"></i>Expected</span><span><u></u>Symptoms</span>${!hide && html`<span><${Heart} k="safe" />${SEX.safe}</span><span><${Heart} k="open" />${SEX.open}</span>`}</footer></section>`;
}
function Past() {
  const l = starts(), g = gaps(), top = often(), rows = l.slice(-6).reverse().map(c => { const i = l.indexOf(c), next = l[i + 1]; return { c, n: next ? diffDays(c.id, next.id) : null, d: diffDays(c.id, lastOf(c)) + 1 }; }), max = Math.max(28, ...rows.map(r => r.n || diffDays(r.c.id, S.day) + 1));
  return html`<div class="bsd9"><section class="panel"><header><h2>Past cycles</h2><button class="link" onClick=${() => open('period')}>Add one</button></header>${rows.length ? html`<ul class="pst9">${rows.map(({ c, n, d }) => { const w = n || Math.min(max, diffDays(c.id, S.day) + 1); return html`<li key=${c.id}><button onClick=${() => open('period', { id: c.id })}><span>${fmtShort(c.id)}</span><i style=${`width:${w / max * 100}%`}><u style=${`width:${Math.min(100, d / w * 100)}%`}></u></i><b>${n ? `${n} days` : 'Now'}</b></button></li>`; })}</ul>` : html`<p class="calm">Add a few past ones and the guess gets closer</p>`}<p class="hint">${g.length ? `Worked out from your last ${g.length + 1} cycles` : 'Using 28 days until there are two cycles to compare'}</p></section>
    ${top.length > 0 && html`<section class="panel"><header><h2>What keeps coming back</h2></header><ul class="oft9">${top.map(([k, n, d]) => html`<li key=${k} style=${tint(FEEL[k][1])}><b>${FEEL[k][0]}</b><small>${d ? `${n} times, mostly around day ${d}` : `${n} times`}</small></li>`)}</ul></section>`}
    <section class="panel set99"><label><input type="checkbox" checked=${S.profile.prefs.cycleCal !== false} onChange=${e => setPrefs({ cycleCal: e.target.checked })} /><span>Show a small drop in the month calendar<small>Only the drop. Nothing else from this page appears anywhere.</small></span></label><p class="hint">All of this is a guess from what you noted. It cannot be used as birth control, and it does not replace a doctor.</p></section></div>`;
}
export const Cycle = () => html`<${PlanSide} at="cycle" /><${Now} /><div class="bcl9"><${Cal} /><${Past} /></div>`;
/** หยดเล็ก ๆ ในปฏิทินเดือนของหน้าแผน */
export const CycleMark = ({ day }) => S.profile.prefs.cycleCal !== false && starts().length > 0 && (inPeriod(day) ? html`<i class="cmk9" title="Period"><${Drop} s=${15} /></i>` : expected(day) ? html`<i class="cmk9" title="Period expected"><${Drop} s=${15} soft=${true} /></i>` : '');

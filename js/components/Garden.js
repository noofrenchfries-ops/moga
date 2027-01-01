// สวนของวันนี้: งาน = ต้นไม้, หอยทาก = ความคืบหน้า, ของแต่งสวน = เลเวล
import { html } from '../core/i18n.js';
import { useState, useRef } from '../vendor/preact.js';
import { S, setUI, go, sortTasks } from '../core/store.js';
import { pl } from '../core/dates.js';
import { openOn, doneFor } from '../core/days.js';
import { stroll, share } from '../core/stroll.js';
import { habits, total, marked, entry, seeHabits } from '../core/habits.js';
import { goalsOf, growth } from '../core/vision.js';
import { levelInfo } from '../core/game.js';
import { DECOR, STATUS, tint } from '../core/config.js';
import { useScene, walkTo } from '../core/motion.js';
import { Moga, Weather, Birds, act } from './scenes.js';
import { season, giftReady, openGift } from '../core/play.js';
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { petal } from './ui.js';
import { IslandDefs, Sky, Under, DEPTH } from './island.js';

// พุ่มไม้ของนิสัย: โตตามจำนวนครั้งที่ทำ ไม่มีวันเหี่ยว
const SPOTS = [[0, -21], [-15, -12], [15, -13], [-6, -8], [8, -27], [-12, -24], [5, -5]];
function Shrub({ h, x, y }) {
  const n = total(h), on = marked(h, S.day), s = .85 + Math.min(1, n / 40) * .45, open = seeHabits;
  return html`<g class="plant shrub" style=${tint(h.color)} transform="translate(${x} ${y}) scale(${s})" role="button" tabindex="0" aria-label="Habit ${h.name}, done ${pl(n, 'time')}${on ? ', done today' : ''}" onClick=${open} onKeyDown=${e => { if (e.key === 'Enter') open(); }}>
    <title>${h.name} · ${pl(n, 'time')}</title><g class="grow"><path d="M-27 0a13 13 0 0 1 2-19 15 15 0 0 1 17-13 14 14 0 0 1 22 3 13 13 0 0 1 12 14 11 11 0 0 1 0 15z" fill="#6ec57f" /><path d="M-27 0a13 13 0 0 1-3-8q20 9 57-6a11 11 0 0 1-1 14z" fill="#55ab6b" opacity=".55" />
    ${n > 0 && SPOTS.slice(0, 1 + Math.floor(n / 5)).map(([a, b]) => html`<g transform="translate(${a} ${b}) scale(${on ? .52 : .32})">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="var(--c)" />`)}<circle r="3.6" fill="#fff8e1" /></g>`)}</g></g>`;
}
const skyNow = () => { const h = new Date().getHours(); return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; };

const Bloom = ({ kind }) => kind === 0
  ? html`<g>${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a}) scale(1.5)" fill="var(--c)" />`)}<circle r="6.5" fill="#fff5d2" /><circle r="3" fill="var(--d)" opacity=".5" /></g>`
  : kind === 1
    ? html`<g transform="translate(0 6)"><path d="M-14-20q2 22 14 22T14-20Q9-19 6-11 4-20 0-24-4-20-6-11-9-19-14-20z" fill="var(--c)" /><path d="M0 2C10 2 13-9 14-20 9-19 6-11 5-2z" fill="var(--d)" opacity=".25" /></g>`
    : html`<g>${[...Array(10)].map((_, i) => html`<ellipse cy="-11" rx="4" ry="9" transform="rotate(${i * 36})" fill="var(--c)" />`)}<circle r="7" fill="#ffe293" /><path d="M-5 4a7 7 0 0 0 11-2 9 9 0 0 1-11 2z" fill="#e19900" opacity=".5" /></g>`;

function Plant({ t, x, y }) {
  const c = S.categories[t.categoryId];
  const kind = [...(t.categoryId || t.id)].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3;
  const s = { low: .85, medium: 1, high: 1.18 }[t.priority], open = () => setUI({ editor: { id: t.id } });
  return html`<g class="plant ${t.status}" style=${tint(c?.color)} transform="translate(${x} ${y}) scale(${s})" role="button" tabindex="0"
    aria-label="${t.title}, ${STATUS[t.status]}" onClick=${open} onKeyDown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}>
    <title>${t.title}</title><rect x="-24" y="-84" width="48" height="96" fill="transparent" />
    <ellipse cy="2" rx="21" ry="6.5" fill="var(--soil2)" />
    <g class="grow">${t.status === 'todo' ? html`<path d="M0 0V-17" class="stem" /><path d="M0-15C-3-27-15-27-18-24-15-14-7-12 0-15z" class="leaf" /><path d="M0-15c2-13 13-15 17-12-1 9-9 14-17 12z" class="leaf b" />`
    : html`<path d=${t.status === 'done' ? 'M0 0Q3-28 0-54' : 'M0 0Q2-18 0-34'} class="stem" /><path d="M1-12C6-24 17-24 20-20 16-11 8-9 1-12z" class="leaf b" /><path d="M1-18C-4-29-15-30-18-26-15-17-7-15 1-18z" class="leaf" />
      ${t.status === 'doing' ? html`<path d="M0-32c-9-3-9-16 0-23 9 7 9 20 0 23z" fill="var(--c)" /><path d="M-7-36q7 8 14 0-1 6-7 7-6-1-7-7z" class="leaf" />`
      : html`<g transform="translate(0 -58)"><g class="bloom"><${Bloom} kind=${kind} /></g></g>`}`}</g>
  </g>`;
}
/** ต้นไม้ของเป้าหมาย n = 0 ถึง 1 */
export const GoalTree = ({ n, won }) => away() ? html`<${kit().Goal} n=${won ? 1 : n} won=${won} />` : n < .1 ? html`<g transform="scale(1.5)"><path d="M0 0V-17" class="stem" /><path d="M0-15C-3-27-15-27-18-24-15-14-7-12 0-15z" class="leaf" /><path d="M0-15c2-13 13-15 17-12-1 9-9 14-17 12z" class="leaf b" /></g>`
  : html`<g transform="scale(${.42 + n * .53})"><path d="M-6 0Q-2-30-4-56L8-56Q4-28 8 0z" fill="#c68f78" /><circle cx="-22" cy="-62" r="24" fill="var(--c)" /><circle cx="23" cy="-60" r="25" fill="var(--c)" /><circle cx="2" cy="-81" r="30" fill="var(--c)" /><path d="M-44-54a24 24 0 0 0 38 12Q10-34 24-36 42-38 47-54q-12 13-28 8-20 8-34 0-14 4-29-8z" fill="var(--d)" opacity=".28" />
    ${won && [[-24, -66], [4, -92], [25, -64], [0, -58]].map(([a, b]) => html`<g transform="translate(${a} ${b}) scale(.8)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill="#fff" />`)}<circle r="3.6" fill="#ffd971" /></g>`)}</g>`;
const Tree = ({ x, y, s = 1, c = '#ffbacc', d = '#fb93b1' }) => html`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0Q-2-30-4-52L8-52Q4-28 8 0z" fill="#c68f78" />
  <circle cx="-22" cy="-62" r="24" fill=${d} /><circle cx="22" cy="-60" r="25" fill=${d} /><circle cy="-80" r="31" fill=${c} /><circle cx="-24" cy="-68" r="18" fill=${c} /><circle cx="19" cy="-68" r="17" fill=${c} /><ellipse cx="-9" cy="-96" rx="14" ry="8" transform="rotate(-24 -9 -96)" fill="#fff" opacity=".4" /></g>`;

const D = {
  rainbow: w => html`<g fill="none" stroke-width="11" opacity=".65">${['#ffb1bd', '#fed5a1', '#ffe882', '#a9e6ae', '#a7d6ff'].map((c, i) => html`<path d="M${w * .3 + i * 11} 235A${w * .2 - i * 11} ${175 - i * 11} 0 0 1 ${w * .7 - i * 11} 235" stroke=${c} />`)}</g>`,
  balloon: w => html`<g class="float" ><g transform="translate(${w * .72} 78)"><path d="M0 34c-28-12-34-34-26-52a28 28 0 0 1 52 0c8 18 2 40-26 52z" fill="#fec0af" /><path d="M0 34C-14 14-14-22 0-35 14-22 14 14 0 34z" fill="#fff2e2" /><path d="M-7 33-5 44M7 33 5 44" stroke="#ab806e" stroke-width="1.5" /><path d="M-7 43H7l-1.5 10h-11z" fill="#cd997a" /></g></g>`,
  mill: w => html`<g transform="translate(${w * .84} 214)"><path d="M-17 0-10-58h20L17 0z" fill="#fff6ef" /><path d="M4 0 3-58h7L17 0z" fill="#eed4cb" /><path d="M-13-57Q0-82 13-57z" fill="#fc9da2" /><path d="M-5 0v-14a5 5 0 0 1 10 0V0z" fill="#cc8f7e" />
    <g transform="translate(0 -56)"><g class="spin">${[0, 90, 180, 270].map(a => html`<path d="M-1.5 0V-38H10V-9L1.5-6V0z" transform="rotate(${a})" fill="#fff9f3" stroke="#dcb8ac" stroke-width="1.2" />`)}</g><circle r="3.5" fill="#cc8f7e" /></g></g>`,
  tree: w => html`<${Tree} x=${w * .1} y=${232} />`,
  pond: w => html`<g transform="translate(${w * .53} 219)"><ellipse rx="66" ry="14" fill="#75c8ec" /><ellipse cy="-2" rx="60" ry="11" fill="#b3e9fb" /><path d="M-34-3h22M8 2h26M-4-7h14" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8" /><ellipse cx="32" cy="-4" rx="9" ry="3.5" fill="#7acf8f" /><path d="M31-6q2-8 6-1z" fill="#ffb4c6" /></g>`,
  lamp: w => html`<g transform="translate(${w * .26} 232)"><circle cy="-62" r="26" fill="#ffebb1" class="glow" /><path d="M0 0V-54" stroke="#89708d" stroke-width="4" stroke-linecap="round" /><path d="M-8-54h16l3-17h-22z" fill="#fff4c9" /><path d="M-13-71 0-80l13 9z" fill="#89708d" /><path d="M-8 0H8" stroke="#89708d" stroke-width="4" stroke-linecap="round" /></g>`,
  bench: w => html`<g transform="translate(${w * .385} 230)"><path d="M-22 0v-14M22 0v-14" stroke="#9d6f65" stroke-width="4" stroke-linecap="round" /><path d="M-28-16h56M-26-25h52M-26-33h52" stroke="#dba389" stroke-width="6" stroke-linecap="round" /></g>`,
  fence: w => html`<g fill="#fffaf6" stroke="#e4c5c5" stroke-width="1.5">${[...Array(6)].map((_, i) => html`<path d="M${w * .66 + i * 17} 236v-24l5-6 5 6v24z" />`)}<path d="M${w * .66 - 6} 218h107v5H${w * .66 - 6}zM${w * .66 - 6} 228h107v4H${w * .66 - 6}z" /></g>`,
  butterfly: w => html`<g class="flutter"><g transform="translate(${w * .46} 168)"><path d="M0 0C-14-15-20-4-11 2-16 9-5 12 0 2 5 12 16 9 11 2 20-4 14-15 0 0z" fill="#cdb5ff" /><path d="M0-5V7" stroke="#6b5a86" stroke-width="2.2" stroke-linecap="round" /></g></g>`,
  house: w => html`<g transform="translate(${w - 46} 306)"><ellipse cy="1" rx="44" ry="6" fill="#000" opacity=".1" /><path d="M-22 0q-3-30 2-42h40q5 12 2 42z" fill="#fff7ee" /><path d="M8 0q4-24 2-42h10q5 12 2 42z" fill="#f1d7c6" />
    <path d="M-48-38Q-44-86 0-86t48 48q-24 10-48 10t-48-10z" fill="#ff98a2" /><path d="M10-85q34 6 38 47-14 6-30 8 6-28-8-55z" fill="#f37d8d" opacity=".55" /><path d="M-38-48Q-34-74-10-79" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45" />
    <g fill="#fef9f4"><ellipse cx="-22" cy="-57" rx="8" ry="7" /><ellipse cx="6" cy="-70" rx="7" ry="6" /><ellipse cx="27" cy="-49" rx="7" ry="6" /><ellipse cx="-3" cy="-43" rx="5" ry="4" /></g>
    <path d="M-9 0v-16a8 8 0 0 1 16 0V0z" fill="#bc7b6d" /><circle cx="3.5" cy="-9" r="1.5" fill="#ffe293" /><circle cx="15" cy="-22" r="4.5" fill="#ffebb1" /></g>`,
};
export const DecorIcon = ({ id }) => { // ภาพย่อในหน้าสวน
  const at = { rainbow: '100 40 200 200', balloon: '232 30 112 112', mill: '270 96 132 132', tree: '-20 116 120 120', pond: '136 150 152 100', lamp: '54 138 100 100', bench: '110 172 88 72', fence: '258 180 116 80', butterfly: '154 140 60 60', house: '290 212 104 100' }[id];
  return html`<svg viewBox=${at} aria-hidden="true">${D[id](400)}</svg>`;
};

/* ---------- ของประกอบฉาก: ให้สวนดูเต็มและสมดุลแม้ยังไม่มีเรื่องในวันนั้น ---------- */
const Round = ({ x, y, s = 1, c = 0 }) => { const [a, b] = [['#a9d98f', '#8ecb7c'], ['#bfe0a0', '#a3d088'], ['#9fd6a8', '#83c592']][c]; return html`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0-2-24h4L3 0z" fill="#c99a80" /><ellipse cy="-42" rx="21" ry="25" fill=${b} /><ellipse cx="-3" cy="-45" rx="17" ry="20" fill=${a} /><ellipse cx="-8" cy="-54" rx="6" ry="4.5" transform="rotate(-28 -8 -54)" fill="#fff" opacity=".4" /></g>`; };
const Tuft = ({ x, y, c, s = 1 }) => html`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0Q-10-9-14-13-6-11-4-3-3-13 0-18 3-13 4-3 6-11 14-13 10-9 9 0z" fill="#7cc98a" />${c && html`<g transform="translate(0 -20) scale(.62)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" fill=${c} />`)}<circle r="4" fill="#fff5d2" /></g>`}</g>`;
const FAR = { wide: [[.045, 214, .62, 0], [.085, 208, .84, 1], [.128, 206, .58, 2], [.70, 190, .5, 1], [.735, 188, .7, 0]], slim: [[.07, 212, .66, 0], [.15, 206, .9, 1], [.72, 192, .6, 2]] };
const NEAR = { wide: [[.03, '#ffb0c8', 1], [.115, '', .8], [.2, '#fff', .9], [.31, '#d6b5ff', 1], [.405, '', .8], [.6, '', .8], [.69, '#ffd971', 1], [.8, '#fff', .9], [.885, '', .8], [.97, '#ffb0c8', 1]], slim: [[.06, '#ffb0c8', .9], [.27, '', .8], [.73, '#ffd971', .9], [.94, '#d6b5ff', .9]] };

export const Gift = ({ x, y }) => html`<g transform="translate(${x} ${y})" ...${act('Open your gift', openGift)}><title>Open your gift</title><g class="shake"><circle cy="-20" r="38" fill="#fff8d4" opacity=".6" /><rect x="-21" y="-30" width="42" height="30" rx="5" fill="#b2bcff" /><rect x="-25" y="-40" width="50" height="13" rx="4" fill="#dab0ff" /><path d="M-4-40h8v40h-8z" fill="#fff" /><path d="M0-40C-7-54-21-52-17-43-15-38-6-39 0-40 6-39 15-38 17-43 21-52 7-54 0-40z" fill="#ff89a8" /></g></g>`;

export function Garden({ day = S.day }) {
  const ref = useRef(), drop = useRef(), [wide, setWide] = useState(true), [rain, setRain] = useState(false);
  useScene(ref, x => setWide(x > 640));
  const w = wide ? 1000 : 480, max = wide ? 12 : 6, now = day === S.day, sky = now ? skyNow() : 'day', mood = day <= S.day ? entry(day).mood : '', airy = S.profile.prefs.season !== false;
  const done = doneFor(day), open = openOn(day), list = [...sortTasks(open, 'due'), ...done].sort((a, b) => a.createdAt - b.createdAt);
  // ถ้างานเยอะเกินแปลง ให้งานที่ยังไม่เสร็จได้ที่ก่อน
  const show = list.length > max ? [...list.filter(t => t.status !== 'done'), ...done].slice(0, max).sort((a, b) => a.createdAt - b.createdAt) : list;
  const pct = list.length ? done.length / list.length : 0, { level } = levelInfo(S.profile.xp);
  const on = id => DECOR.find(d => d.id === id).level <= level && !S.profile.hidden.includes(id);
  const bush = habits().slice(0, wide ? 12 : 6), H = 378;
  const x0 = 48, step = (w - 180) / Math.max(1, max), left = x0 + (w - 170 - step * show.length) / 2 - (wide ? 0 : 10);
  const trip = now ? stroll() : null, mx = 54 + (trip ? share(trip) : pct) * (w - 215), moga = S.ui.moga;
  const pour = () => { setRain(true); clearTimeout(drop.current); drop.current = setTimeout(() => setRain(false), 4500); };
  return html`<div class="scene ${sky} ${rain ? 'wet' : ''}" ref=${ref}><svg viewBox="0 0 ${w} ${H + DEPTH}" onClick=${e => walkTo(e, w)} role="group" aria-label="The garden, ${done.length} of ${pl(list.length, 'little thing')} in bloom">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky1)" /><stop offset="1" stop-color="var(--sky2)" /></linearGradient>
      <linearGradient id="hill" x2="0" y2="1"><stop stop-color="var(--hill1)" /><stop offset="1" stop-color="var(--hill2)" /></linearGradient><${IslandDefs} id="g" w=${w} h=${H} /></defs>
    <${Under} id="g" w=${w} h=${H} /><${Sky} id="g" w=${w} h=${H} fill="url(#sky)" />
    ${sky === 'night' ? html`<path transform="translate(${w * .88} 78)" d="M6-29A30 30 0 1 0 28 10 26 26 0 0 1 6-29z" fill="var(--orb)" />` : html`<g transform="translate(${w * .88} 50)"><g class="rays" stroke="var(--orb)" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(r => html`<path d="M0-42v-10" transform="rotate(${r})" />`)}</g></g><circle cx=${w * .88} cy="50" r="30" fill="var(--orb)" />`}${sky === 'night' && html`<g fill="#fff" opacity=".8">${[[.4, 40], [.52, 74], [.6, 30], [.69, 60], [.78, 26], [.96, 110], [.46, 116]].map(([a, b]) => html`<circle cx=${w * a} cy=${b} r="1.8" />`)}</g>`}
    <g clip-path="url(#land-g)"><${Birds} w=${w} y=${sky === 'night' ? 130 : 96} c=${sky === 'night' ? '#d3c2f1' : '#9586ac'} /></g><g class="clouds par" style="--k:-26" fill="var(--cloud)">${[[.56, 66, 1], [.74, 116, .7]].map(([a, b, s], i) => html`<g class="drift" style="animation-duration:${15 + i * 7}s"><path ...${act('Make it rain', pour)} transform="translate(${w * a} ${b}) scale(${s})" d="M-46 12a14 14 0 0 1 6-27 22 22 0 0 1 40-6 18 18 0 0 1 28 10 12 12 0 0 1 4 23z" /></g>`)}</g>
    ${(on('rainbow') || (airy && mood === 'great')) && D.rainbow(w)}
    <g clip-path="url(#land-g)"><path class="par" style="--k:-16" data-rim="1" d="M-40 205Q${w * .16} 140 ${w * .36} 194T${w * .7} 176T${w + 40} 190V${H}H-40z" fill="var(--far)" />${FAR[wide ? 'wide' : 'slim'].map(([a, y, s, c]) => html`<${Round} x=${w * a} y=${y + 8} s=${s} c=${c} />`)}</g>
    ${on('mill') && D.mill(w)}
    <g clip-path="url(#land-g)"><path d="M0 226Q${w * .25} 196 ${w * .5} 214T${w} 206V${H}H0z" fill="url(#hill)" class="rim" /></g>
    ${goalsOf().filter(g => g.year === S.day.slice(0, 4) || !g.achievedAt).slice(0, wide ? 5 : 3).map((g, i) => html`<g key=${g.id} class="plant" style=${tint(g.color)} transform="translate(${w * (wide ? [.33, .6, .185, .46, .79] : [.4, .62, .22])[i]} 216) scale(.92)" role="button" tabindex="0" aria-label="Goal: ${g.name}" onClick=${() => go('vision')} onKeyDown=${e => { if (e.key === 'Enter') go('vision'); }}><title>${g.name}</title><g class="grow"><${GoalTree} n=${growth(g)} won=${!!g.achievedAt} /></g></g>`)}
    ${['balloon', 'tree', 'pond', 'bench', 'lamp', 'fence', 'butterfly'].filter(on).map(id => D[id](w))}
    <g clip-path="url(#land-g)"><path d="M0 262Q${w * .3} 246 ${w * .55} 254T${w} 250V${H}H0z" fill="var(--soil)" class="rim" /><path d="M0 290Q${w * .4} 282 ${w} 288V${H}H0z" fill="var(--path)" class="rim" /></g>
    <g fill="var(--soil2)" opacity=".35">${[.09, .23, .37, .52, .66, .79].map((k, i) => html`<ellipse cx=${w * k} cy=${i % 2 ? 327 : 300} rx=${7 + i % 3 * 2} ry=${3.4 + i % 2} />`)}</g><path d="M20 314H${w - 130}" stroke="var(--soil2)" stroke-width="3" stroke-dasharray="1 13" stroke-linecap="round" opacity=".7" />
    ${on('house') && D.house(w)}
    <g class="par" style="--k:7">${show.map((t, i) => html`<${Plant} key=${t.id} t=${t} x=${left + step * (i + .5)} y=${272} />`)}</g>
    <${Moga} x=${mx} y=${322} pace=${trip?.on && !trip.done} mood=${trip ? trip.on && !trip.done ? 'walk' : 'rest' : !list.length || pct === 1 ? 'rest' : 'walk'} />
    ${now && giftReady() && html`<${Gift} x=${w * .5} y=${318} />`}
    ${(rain || (airy && mood === 'tired')) && html`<g clip-path="url(#land-g)"><g class="rain" stroke="#7cc3f2" stroke-width="3" stroke-linecap="round">${[...Array(26)].map((_, i) => html`<path style="animation-delay:${-i * .13}s" d="M${i * 137 % w} -10v13" />`)}</g></g>`}
    ${airy && html`<g clip-path="url(#land-g)"><${Weather} kind=${{ good: 'petal', great: 'petal', stressed: 'firefly' }[mood] || season()} w=${w} h=${H} /></g>`}
    ${html`<g class="par front" style="--k:14"><g clip-path="url(#land-g)"><path d="M-30 340Q${w * .3} 330 ${w * .6} 338T${w + 30} 334V${H + 10}H-30z" fill="var(--hill1)" class="rim" /></g>${NEAR[wide ? 'wide' : 'slim'].filter(([k]) => !bush.some((_, i) => Math.abs(k - (i + .5) / bush.length) < (wide ? .045 : .1))).map(([k, c, z]) => html`<${Tuft} x=${w * k} y=${366} c=${c} s=${z} />`)}${bush.map((h, i) => html`<${Shrub} key=${h.id} h=${h} x=${w * (i + .5) / bush.length} y=${372} />`)}</g>`}
  </svg>${moga && html`<p class="bubble" key=${moga.n} style="left:clamp(8px,${(S.ui.walk ? S.ui.walk.x : mx) / w * 100}% - 40px,100% - 236px);bottom:${(H + DEPTH - 246) / (H + DEPTH) * 100}%">${moga.say}</p>`}${list.length > max && html`<span class="more">and ${list.length - max} more</span>`}</div>`;
}

// ฉากหัวหน้าเพจ: แต่ละหน้าวาดจากข้อมูลจริง และกดเล่นได้
import { skin } from '../core/skin.js';
import { emojiOf } from '../ios/emoji.js';
import { html, lang, mine } from '../core/i18n.js';
import { useRef, useEffect } from '../vendor/preact.js';
import { S, setUI, all, doneToday, sortTasks } from '../core/store.js';
import { goalsOf, steps, floating } from '../core/vision.js';
import { weekOf } from '../core/habits.js';
import { year, camp, backDone, resetDone } from '../core/journey.js';
import { plan, paidTx, togglePaid, groupColor, sums, baht, monthOf } from '../core/money.js';
import { walkTo, setBase, visit } from '../core/motion.js';
import { poke, burst } from '../core/play.js';
import { pl, dayOf, fmtName, fmtLong, parse, DOW } from '../core/dates.js';
import { colorOf } from '../core/config.js';
import { skyOf } from '../core/view.js';
import { openOn, doneFor, zoomTo } from '../core/days.js';
import { holidaysIn } from '../core/holidays.js';
import { away, world } from '../core/world.js';
import { SHELF, SIDE, row } from '../ios/shelf.js';
import { Side, withTail } from '../ios/bar.js';
import { kit } from '../core/kit.js';
import { Snail, petal } from './ui.js';
import { openTask } from './tasks.js';
import { useCanvas } from './canvas.js';
import { make as lake } from '../art/lake.js';
import { make as peaks } from '../art/peaks.js';
import { make as nightsky } from '../art/nightsky.js';
import { make as street } from '../art/street.js';
import { make as glasshouse } from '../art/glasshouse.js';
import { job, pickedOn, waiting, hueOf, trees, worksIn, isShut } from '../core/work.js';
import { make as stones } from '../art/stones.js';
import { debts, debtInfo, debtTx, payOf } from '../core/debts.js';
import { make as kites } from '../art/kites.js';
import { flying, clips, hueOf as clipHue, stepOf, stageOf } from '../core/clips.js';
import { MONTH, avenue, seasonOf } from '../art/season.js';
import { open } from './modals.js';

export const act = (label, fn, role = 'button') => ({ class: 'tap', role, tabindex: 0, 'aria-label': label, onClick: fn, onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } } });
/** บัวรดน้ำบนหัว Moga */
const Can = ({ pour }) => away() ? html`<${kit().Charge} pour=${pour} />` : html`<g class="can9 ${pour ? 'pour' : ''}"><g class="tip9c"><path d="M12-4 27-14" stroke="#6fb3dc" stroke-width="3.6" stroke-linecap="round" /><ellipse cx="28" cy="-15" rx="4.6" ry="2.600" transform="rotate(-50 28 -15)" fill="#a9dcf7" /><path d="M-11-8a8 8 0 1 0 0 12" fill="none" stroke="#6fb3dc" stroke-width="3" /><rect x="-12" y="-13" width="25" height="21" rx="6" fill="#8fd0f2" /><rect x="-8" y="-10" width="6" height="14" rx="3" fill="#fff" opacity=".45" /></g>${pour && [0, 1, 2, 3, 4, 5].map(i => html`<ellipse key=${i} class="drop9" style="animation-delay:${i * -.12}s" cx=${31 + i % 3 * 5} cy="0" rx="1.700" ry="3.200" />`)}</g>`;
export function Moga({ x, y, mood = 'walk', s = 1, stay, pace, can }) {
  setBase(stay ? null : x);
  const m = S.ui.moga, go = !stay && S.ui.walk, at = go ? go.x : x, k = go ? go.dir : 1;
  return html`<g class="stroll ${go || pace ? 'going' : ''}" style="transform:translate(${at}px,${y}px);${go ? `transition-duration:${go.ms}ms` : pace ? 'transition-duration:1s' : ''}"><g ...${act('Say hi to Moga', poke)}><g transform="scale(${s * k * 1.16} ${s * 1.16})"><rect x="-44" y="-60" width="92" height="66" fill="transparent" /><g key=${m?.n || 0} class=${m ? 'hop' : ''}><${Snail} x=${0} y=${0} mood=${m?.hide ? 'hide' : m || can === 'pour' ? 'happy' : go ? 'walk' : mood} /></g></g>${can && html`<g transform="translate(20 -66)"><${Can} pour=${can === 'pour'} /></g>`}
    ${m && !m.hide && html`<g key=${'h' + m.n} class="hearts" fill="#ff89a8">${[[18, -58, 1], [44, -52, .7]].map(([a, b, r]) => html`<path transform="translate(${a} ${b}) scale(${r})" d="M0 5C-9-1-6-9 0-5 6-9 9-1 0 5z" />`)}</g>`}</g></g>`;
}
/** นกบินผ่านฉาก */
export const Birds = ({ w, y = 40, c = '#796b8f' }) => html`<g class="birds" style="--w:${w}px" fill="none" stroke=${c} stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${[[0, 0], [-26, 12], [-50, 2]].map(([a, b], i) => html`<g transform="translate(${a - 40} ${y + b})"><path class="flap" style="animation-delay:${i * -.2}s" d="M-9-4Q-4-6 0 0 4-6 9-4" /></g>`)}</g>`;
/* ---------- แบนเนอร์ของแต่ละหน้า: ภาพวาดอยู่ใน js/art ของที่แตะได้อยู่ตรงนี้ ---------- */
const col = k => colorOf(k)[0], wideW = W => W > 600;
export const VIEW = {
  tasks: { make: lake, hit: [56, 46, -8], list: (W, d) => [...sortTasks(openOn(d), 'due'), ...doneFor(d)].slice(0, wideW(W) ? 10 : 6).map(t => ({ id: t.id, name: t.title, c: col(S.categories[t.categoryId]?.color || 'rose'), e: emojiOf(S.categories[t.categoryId]), done: t.status === 'done', half: t.status === 'doing', tap: () => openTask(t.id) })),
    moga: (W, h) => away() ? html`<${Moga} x=${wideW(W) ? W * .36 + 58 : 54} y=${h - 9} s=${.78} mood=${openOn(S.day).length ? 'walk' : 'rest'} stay=${true} />` : html`<g transform="translate(${wideW(W) ? W * .36 + 58 : 54} ${h - 15})"><g class="float2"><linearGradient id="hull" x2="0" y2="1"><stop stop-color="#c98d6f" /><stop offset="1" stop-color="#7d5044" /></linearGradient><ellipse cy="13" rx="50" ry="5" fill="#0a1036" opacity=".28" /><path d="M-46-3Q0 6 50-3q-8 17-48 17T-46-3z" fill="url(#hull)" /><path d="M-46-3Q0 7 50-3 0-9-46-3z" fill="#e0a888" /><path d="M-40 4q38 8 82 0" stroke="#5f3b36" stroke-width="1" fill="none" opacity=".45" /><${Moga} x=${0} y=${-1} s=${.76} mood=${openOn(S.day).length ? 'walk' : 'rest'} stay=${true} /></g></g>` },
  vision: { make: peaks, hit: [84, 0, 0], list: W => goalsOf(year()).slice(0, wideW(W) ? 5 : 2).map(g => { const n = steps(g); return { id: g.id, name: g.name, label: `Goal: ${g.name}`, c: col(g.color), won: !!g.achievedAt, to: g.achievedAt ? 1 : n.length ? n.filter(t => t.status === 'done').length / n.length : 0, tap: () => open('goal', { id: g.id }) }; }),
    moga: (W, h) => html`<${Moga} x=${wideW(W) ? W * .36 + 40 : 46} y=${h - 8} s=${.78} />` },
  ideas: { make: nightsky, hit: [34, 34, 0], list: W => { const l = all('ideas').sort((x, y) => y.createdAt - x.createdAt), up = l.filter(floating).slice(0, wideW(W) ? 14 : 8), low = l.filter(x => !floating(x)).slice(0, 8); return [...up, ...low].map(x => ({ id: x.id, name: x.text.slice(0, 80), c: { idea: '#d9b8ff', note: '#ffe293', ref: '#9fdcff' }[x.kind] || '#d9b8ff', done: true, low: !floating(x), tap: () => open('idea', { id: x.id }) })); },
    moga: (W, h) => html`<${Moga} x=${wideW(W) ? W * .36 + 38 : 50} y=${h - 8} s=${.78} mood="rest" />` },
  money: { make: street, hit: [48, 60, 0], list: W => { const m = S.ui.moneyMonth || monthOf(S.day); return plan(m).slice(0, wideW(W) ? 8 : 5).map(b => { const on = !!paidTx(b, m); return { id: b.id + m, t: b.name, name: `${b.name} ${baht(b.amount)}`, c: col(groupColor(b.group)), e: { subs: '🔁', debt: '💳', saving: '🐷', fixed: '🏠' }[b.group] || '🧾', done: on, check: true, tap: e => { togglePaid(b, m); if (!on) burst(e.currentTarget, '#ffd971'); } }; }); },
    extra: () => { const s = sums(S.ui.moneyMonth || monthOf(S.day)); return { fill: s.income ? Math.max(0, Math.min(1, s.cash / s.income)) : 0, income: !!s.income }; },
    moga: (W, h, x) => html`<g><title>${x.income ? `${Math.round(x.fill * 100)}% of your income is left` : 'Add income to fill the jar'}</title><rect x=${W - 66} y=${h - 64} width="56" height="54" fill="transparent" /></g><${Moga} x=${wideW(W) ? W - 122 : 56} y=${h - 9} s=${.76} />` },
};
const potsOf = W => pickedOn(job()).sort((a, b) => a.createdAt - b.createdAt).slice(0, wideW(W) ? 7 : 3), wet = id => S.ui.water?.id === id && !S.ui.water.pour; // บานเมื่อ Moga ไปถึง
VIEW.work = { make: glasshouse, hit: [40, 60, -10], list: W => [...potsOf(W).map(w => ({ id: w.id, name: w.title, c: col(hueOf(job(), w.cat)), done: !!w.doneAt && !wet(w.id), tap: () => open('work', { id: w.id }) })),
    ...trees(job()).slice(0, wideW(W) ? 5 : 2).map((p, i) => { const n = worksIn(p).filter(w => w.doneAt && !wet(w.id)).length; return { id: p.id, tree: true, name: p.name, label: `Project: ${p.name}`, c: ['#ff9dbd', '#c9b2ff', '#ffd95c', '#8dd2ff', '#ffbb8a'][i % 5], done: !!p.doneAt, to: p.doneAt ? 1 : Math.min(.9, n / 10), n, st: p.doneAt ? 'bloom' : p.wait ? 'wait' : p.rest ? 'rest' : 'go', hit: [62, 92, -34], tap: () => open('project', { id: p.id }) }; })],
  extra: () => ({ shut: isShut(), water: !!S.ui.water?.on }), moga: (W, h) => { const w = S.ui.water; return html`<${Moga} x=${wideW(W) ? W * .34 : 46} y=${h - 9} s=${.78} mood=${isShut() ? 'rest' : 'walk'} can=${w?.on ? w.pour ? 'pour' : 'carry' : ''} />`; } };
VIEW.clips = { make: kites, hit: [44, 52, 4], list: W => flying(S.channels[S.ui.chan] ? S.ui.chan : '').slice(0, wideW(W) ? 11 : 4).map(c => ({ id: c.id, name: c.title, label: `Clip: ${c.title}`, c: col(clipHue(c)), done: c.stage === 'posted', to: stepOf(stageOf(c)) / 4, tap: () => open('clip', { id: c.id }) })),
  moga: (W, h) => html`<${Moga} x=${wideW(W) ? W * .34 : 46} y=${h - 9} s=${.78} />` };
/** หนี้เรียงตามก้อนที่จะหมดก่อน จ่ายครบ = ดอกไม้ */
const loads = () => debts().map(d => ({ d, ...debtInfo(d) })).filter(x => x.total > 0).sort((a, b) => a.long - b.long || (a.end || '9').localeCompare(b.end || '9')), over = x => !x.long && x.left <= 0;
const onPath = W => { const l = loads(), n = wideW(W) ? 9 : 4, i = Math.max(0, Math.min(l.findIndex(x => !over(x)) - 1, l.length - n)); return l.slice(i, i + n); };
VIEW.debts = { make: stones, hit: [46, 58, -16], list: W => onPath(W).map(x => ({ id: x.d.id, name: x.d.name, label: `Debt: ${x.d.name}`, c: col(x.d.color), r: 9 + Math.log10(x.total) * 2.7, done: over(x), to: over(x) ? 1 : Math.min(.9, x.paid / x.total), tap: () => open('debt', { id: x.d.id }) })),
  moga: (W, h) => html`<${Moga} x=${wideW(W) ? W * .33 : 50} y=${h - 11} s=${.78} />` };
const flowersIn = m => all('tasks').filter(t => t.status === 'done' && dayOf(t.completedAt).startsWith(m)), plansIn = m => all('tasks').filter(t => t.status !== 'done' && (t.due || t.start || '').startsWith(m) && (t.due || t.start) >= S.day);
const walk = (W, h) => html`<${Moga} x=${wideW(W) ? W * .36 + 40 : 46} y=${h - 7} s=${.78} />`;
Object.assign(VIEW, {
  month: { scene: d => { const k = seasonOf(+d.slice(5, 7)); return [k, MONTH[k]]; }, hit: [30, 40, -10], moga: walk, list: (W, d) => flowersIn(d.slice(0, 7)).slice(0, wideW(W) ? 12 : 7).map(t => ({ id: t.id, name: t.title, c: col(S.categories[t.categoryId]?.color || 'rose'), e: emojiOf(S.categories[t.categoryId]), done: true, tap: () => openTask(t.id) })),
    say: d => { const m = d.slice(0, 7), n = flowersIn(m).length, p = plansIn(m).length, h = holidaysIn(m).length; return [n && `${pl(n, 'flower')} in bloom`, p && `${p} planned`, h && pl(h, 'holiday')].filter(Boolean).join(' · ') || 'A quiet month. Plenty of room.'; } },
  week: { hit: [0, 0, 0], list: (W, d) => weekOf(d).map(x => { const n = doneFor(x).length, o = openOn(x).length; return { id: x, name: DOW[parse(x).getDay()], label: fmtLong(x), c: '#ffffff', done: true, num: +x.slice(8), n: x <= S.day && n || o, left: !(x <= S.day && n), now: x === S.day, ahead: x > S.day, tap: () => zoomTo('today', x) }; }), // เฉพาะสไตล์ iOS โลกอื่นใช้ทางเดินเจ็ดวันใน plan.js
    say: d => { const o = weekOf(d).filter(x => x >= S.day).reduce((a, x) => a + openOn(x).length, 0); return lang() === 'th' ? o ? `มี ${o} เรื่องรออยู่ แตะวันเพื่อเปิดดู` : 'แตะวันไหนก็ได้เพื่อเปิดดู' : o ? `${o} waiting this week. Tap a day to open it` : 'Tap any day to open it'; } },
  year: { make: avenue, hit: [40, 62, -26], moga: (W, h) => html`<${Moga} x=${wideW(W) ? W * .36 + 34 : 44} y=${h - 7} s=${.74} />`, list: (W, d) => [...Array(12)].map((_, i) => { const m = `${d.slice(0, 4)}-${String(i + 1).padStart(2, '0')}`, n = flowersIn(m).length, now = S.day.slice(0, 7); return { id: m, name: fmtName(m + '-01'), c: '#ffffff', done: true, n, now: m === now, ahead: m > now, sys: true, tap: () => zoomTo('month', m === now ? S.day : m + '-01') }; }),
    say: d => { const n = flowersIn(d.slice(0, 4)).length; return d.slice(0, 4) > S.day.slice(0, 4) ? 'Twelve little seedlings. Which month first?' : n ? `${pl(n, 'flower')} this year. The trees remember.` : 'Each month is a tree. It grows with what you finish.'; } },
});
const LINE = {
  work: () => { if (isShut()) return 'The lights are off. Work can wait until tomorrow.'; if (S.ui.water?.on) return 'A little water for this one'; const l = pickedOn(job()), n = l.filter(w => !w.doneAt).length, w = waiting(job()).length; return n ? `${pl(n, 'pot')} on the bench today. One at a time.` : l.length ? 'All watered. Close the door and rest!' : w ? `Waiting for others on ${pl(w, 'thing')}. Not yours to carry.` : 'Work stays in here. What is for today?'; },
  tasks: () => { const n = openOn(S.day).length, d = doneToday().length; return n ? `${pl(n, 'lotus').replace('lotuss', 'lotuses')} on my pond. No rush, just float along.` : d ? 'The whole pond is in bloom. Stay a while!' : 'A quiet pond. What would make today nice?'; },
  vision: () => { const y = year(), l = goalsOf(y), n = l.filter(g => g.achievedAt).length; return { back: backDone(y) ? 'I remember that! What else happened?' : 'Before we climb, shall we look back together?', reset: resetDone(y) ? 'My shell feels lighter already.' : 'I only carry what matters. What about you?', forward: !l.length ? 'No mountains yet. Where do you want to climb?' : n ? `${pl(n, 'flag')} planted at the top!` : `${pl(l.length, 'mountain')} ahead. We climb slowly.` }[camp()]; },
  ideas: () => { const n = all('ideas').filter(floating).length; return n ? `${pl(n, 'star')} in your sky. Tap one to look closer.` : 'A quiet sky. Your first idea will be the first star.'; },
  debts: () => { const l = loads(), fl = l.filter(over).length, x = l.find(v => !over(v)), k = x ? Object.keys(x.d.pay || {}).filter(m => payOf(x.d, m) && !debtTx(x.d, m)).length : 0; return !x ? 'Every stone is a flower now. You did it!' : S.day.slice(-1) % 3 === 1 ? 'Slow is fine. I walk slowly too, and I always get there.' : fl && S.day.slice(-1) % 3 === 2 ? `${pl(fl, 'stone')} turned into flowers already` : k === 1 ? `Next to bloom: ${x.d.name}, just one payment` : k ? `Next to bloom: ${x.d.name}, ${k} payments to go` : 'One stone at a time. We have the whole road.'; },
  clips: () => { const l = clips(), up = flying().filter(c => c.stage === 'posted').length, n = l.filter(c => c.stage !== 'posted').length; return !l.length ? 'Every clip is a kite. Shall we make the first one?' : up ? `${pl(up, 'kite')} up high this week, ${n} still on the way` : `${pl(n, 'kite')} on the way up. One step at a time.`; },
  money: () => { const m = S.ui.moneyMonth || monthOf(S.day), l = plan(m), n = l.filter(b => !paidTx(b, m)).length; return !l.length ? 'Lantern street is dark. Hang the first bill below.' : n ? `${pl(n, 'lantern')} to light. Tap one when you have paid.` : 'Every lantern is lit. You did it!'; },
};
/** คำพูดเมื่อดูวันอื่น */
const dayLine = d => { const o = openOn(d).length, n = doneFor(d).length; return d < S.day ? n ? `${pl(n, 'little thing')} bloomed here.` : 'A day that has gone by.' : o ? `${pl(o, 'seed')} waiting for this day.` : 'Open sky. Nothing planned yet.'; };
const tallSky = w => w > 560 ? 350 : 230;
const tall0 = w => w > 560 ? 190 : 230; // หน่วยความสูงของภาพ จอแคบเผื่อที่ให้คำพูดของ Moga
export function Banner({ view, day = S.day }) {
  const ios = world() === 'ios', big = !ios && (view === 'ideas' && all('ideas').length <= 6 || view === 'work' && isShut()), tall = big ? tallSky : tall0; // ท้องฟ้ายังมีดาวไม่มาก ให้เห็นฟ้ากว้างขึ้น
  const ref = useRef(), live = useRef({}), sky = skyOf(), v = VIEW[view], [key, make] = ios ? ['', SHELF[view]] : v.scene ? v.scene(day) : ['', v.make], size = useCanvas(ref, live, view + key + (big ? 'big' : ''), sky, tall, make), h = size ? tall(size[0]) : 190, W = size ? size[0] / size[1] * h : 890, items = ios ? withTail(view, v.list(W, day), day, wideW(W)) : v.list(W, day), extra = v.extra?.() || {}, up = ios ? items : items.filter(x => !x.low), R = ios && row(W, h, items.length, view === 'week'), at = !ios && (skin(make).spots || make.spots)(W, h), spot = i => ios ? R.at(i) : view === 'ideas' ? at(i) : view === 'work' || view === 'clips' || view === 'debts' ? at(items, i) : at(items.length, i), [hw, hh, hy] = v.hit;
  useEffect(() => { // ติ๊กเสร็จ: Moga ไปรดน้ำกระถางหรือต้นไม้ของงานนั้น
    const w = S.ui.water; if (view !== 'work' || !w || w.on || !size) return;
    const i = Math.max(items.findIndex(x => x.id === w.id), -1), k = i < 0 ? items.findIndex(x => x.id === w.proj) : i, end = () => { if (S.ui.water?.n === w.n) setUI({ water: null }); };
    if (k < 0) return end();
    w.on = true; visit(Math.max(46, spot(k)[0] - 52), 1900, () => { if (S.ui.water?.n === w.n) setUI({ water: { ...w, pour: true } }); }, end);
  }, [S.ui.water?.n, !!size]);
  live.current.items = items; live.current.extra = extra;
  return html`<div class="banner b-${view} ${big ? 'big9' : ''} view sky-${sky}" ref=${ref}><canvas aria-hidden="true"></canvas>${size && html`<svg viewBox="0 0 ${W} ${h}" role="group" aria-label="Scene" onClick=${e => walkTo(e, W)}>
    ${up.map((x, i) => { const [a, b, t] = spot(i), [hw, hh, hy] = ios ? [R.step - 4, R.s + (R.lab ? 34 : 8), R.lab ? 10 : 0] : x.hit || v.hit, H = hh || t + 26; return html`<g key=${x.id} ...${act(x.label || (x.sys ? x.name : mine(x.name)), x.tap, x.check ? 'checkbox' : 'button')} aria-checked=${x.check ? x.done : undefined}><title>${x.sys ? x.name : mine(x.name)}</title><rect class="hit" x=${a - hw / 2} y=${b + hy - H / 2 - (hh ? 0 : 8)} width=${hw} height=${H} rx="12" /></g>`; })}${ios ? html`<${Moga} x=${wideW(W) ? 60 : 44} y=${wideW(W) ? h / 2 + 37 : h - 42} s=${wideW(W) ? 1.05 : .86} mood=${view === 'ideas' || view === 'work' && isShut() ? 'rest' : 'walk'} can=${view === 'work' && S.ui.water?.on ? S.ui.water.pour ? 'pour' : 'carry' : ''} />` : v.moga(W, h, extra)}</svg>`}${ios && W >= SIDE && html`<${Side} view=${view} day=${day} />`}<p class="bubble" aria-live="polite" key=${S.ui.moga?.say || 'x'}>${S.ui.moga?.say || (v.say ? v.say(day) : day === S.day ? LINE[view]() : dayLine(day))}</p></div>`;
}
/** หิมะ กลีบดอก ใบไม้ หรือหิ่งห้อย ตามเดือน */
export const Weather = ({ kind, w, h }) => html`<g class="fall ${kind}" aria-hidden="true">${[...Array(16)].map((_, i) => { const x = (i * 173 + 40) % w, s = `animation-delay:${-i * 1.3}s;animation-duration:${9 + i % 5 * 1.6}s`; return html`<g transform="translate(${x} ${kind === 'firefly' ? 120 + i * 47 % (h - 190) : 0})">${kind === 'snow' ? html`<circle style=${s} r=${2 + i % 3} fill="#fff" />` : kind === 'firefly' ? html`<circle style=${s} r="3" fill="#ffeb96" />` : html`<path style=${s} d=${petal} fill=${kind === 'leaf' ? ['#fda134', '#f07f4f', '#f8c21f'][i % 3] : ['#ffc3d2', '#fedae3', '#ecceff'][i % 3]} />`}</g>`; })}</g>`;

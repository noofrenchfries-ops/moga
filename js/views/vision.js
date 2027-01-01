import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { openList } from '../core/days.js';
import { S, setUI, setPrefs, setFilter, NO_FILTER, go, sortTasks } from '../core/store.js';
import { goalsOf, steps, growth, toggleGoal, canUpload, addPhotos } from '../core/vision.js';
import { AREAS, RESET, year, camp, goCamp, back, reset, backDone, resetDone, cardsOf, addMemory, editMemory, removeMemory, setReset, addLeaf, flipLeaf, removeLeaf } from '../core/journey.js';
import { fmtShort, pl } from '../core/dates.js';
import { still } from '../core/motion.js';
import { burst } from '../core/play.js';
import { tint, colorOf } from '../core/config.js';
import { Icon } from '../components/icons.js';
import { Cute } from '../components/cute.js';
import { Snail, petal } from '../components/ui.js';
import { newTask, openTask } from '../components/tasks.js';
import { GoalTree } from '../components/Garden.js';
import { Board, spot } from '../components/board.js';
import { Auto, open } from '../components/modals.js';
import { Selves } from '../components/become.js';
import { Meadow } from '../components/pride.js';
import { toSelf, selves } from '../core/become.js';

/* ---------- ภาพประจำแต่ละด้าน (ยังไม่เขียน = สีจาง, เขียนแล้ว = สีเต็ม) ---------- */
const PIC = {
  growth: html`<path d="M-15 10h30l-4 16h-22z" fill="var(--d)" opacity=".8" /><path d="M0 10V-8" stroke="var(--d)" stroke-width="3.5" stroke-linecap="round" /><path d="M0-4C-4-18-18-19-22-15-18-5-9-1 0-4zM0-8C3-23 16-26 22-22 20-11 11-6 0-8z" fill="var(--c)" />`,
  career: html`<path d="M-8-12v-6h16v6" fill="none" stroke="var(--d)" stroke-width="4" /><rect x="-24" y="-12" width="48" height="34" rx="7" fill="var(--c)" /><path d="M-24 0h48v5h-48z" fill="var(--d)" opacity=".35" /><rect x="-4" y="-2" width="8" height="9" rx="2" fill="#fff" />`,
  money: html`<path d="M-16-14Q-24-8-24 2v14q0 8 8 8h32q8 0 8-8V2q0-10-8-16z" fill="#fff" fill-opacity=".7" stroke="var(--d)" stroke-width="2.6" /><path d="M-24 6h48v10q0 8-8 8h-32q-8 0-8-8z" fill="var(--c)" /><rect x="-17" y="-22" width="34" height="9" rx="3.5" fill="var(--d)" opacity=".7" /><circle cy="14" r="6" fill="#fff" opacity=".7" />`,
  people: html`<path d="M-4 22C-34 0-27-22-13-20-7-19-4-13-4-11-4-13-1-19 5-20 19-22 26 0-4 22z" fill="var(--c)" /><path d="M12 24C-3 12 1 1 8 2 11 2 12 5 12 7 12 5 13 2 16 2 23 1 27 12 12 24z" fill="var(--d)" opacity=".75" />`,
  mind: html`<path d="M-21 16a13 13 0 0 1-1-26 18 18 0 0 1 32-6 14 14 0 0 1 14 14 10 10 0 0 1-2 18z" fill="var(--c)" />`,
  moments: html`<g fill="none" stroke-width="6.5"><path d="M-23 20a23 23 0 0 1 46 0" stroke="#ff8b9e" /><path d="M-16.5 20a16.5 16.5 0 0 1 33 0" stroke="#ffd971" /><path d="M-10 20a10 10 0 0 1 20 0" stroke="var(--c)" /></g><g fill="#fff"><circle cx="-18" cy="20" r="7" /><circle cx="18" cy="20" r="7" /></g>`,
  wins: html`<path d="M-15-20h30v10q0 18-15 20-15-2-15-20z" fill="var(--c)" /><path d="M-15-14h-9q0 13 11 14M15-14h9q0 13-11 14" fill="none" stroke="var(--d)" stroke-width="3.5" /><path d="M-3 9h6v8h-6zM-12 17h24v7h-24z" fill="var(--d)" opacity=".8" /><path d="M0-16 2.5-10 8-9 4-5.5 5 0 0-3-5 0-4-5.5-8-9-2.5-10z" fill="#fff" />`,
  lessons: html`<path d="M0 25V-22" stroke="var(--d)" stroke-width="4.5" stroke-linecap="round" /><path d="M-4-19h22l8 7.5-8 7.500H-4z" fill="var(--c)" /><path d="M4 0h-20l-8 7 8 7H4z" fill="var(--d)" opacity=".55" />`,
};
const Pic = ({ k, on }) => html`<svg class="pic8 ${on ? 'on' : ''}" viewBox="-30 -30 60 60" width="58" height="58" aria-hidden="true">${away() && kit().area ? kit().area(k) : away() && k === 'growth' ? html`<${kit().Growth} />` : PIC[k]}</svg>`;

/* ---------- แคมป์ 1: มองย้อนกลับ ---------- */
function Area({ k, y, fill }) {
  const [name, color, asks] = AREAS[k], list = back(y)[k] || [], add = () => open('line', { title: name, asks, label: `Add to ${name}`, place: 'A few words are enough', button: 'Add', save: t => { setUI({ camp: 'back' }); addMemory(y, k, t); } });
  return html`<li class="area ${list.length ? 'awake' : ''} ${fill ? 'fill14' : ''}" style="${tint(color)}${fill ? `;--sp:${fill}` : ''}"><button class="top3" onClick=${add}><${Pic} k=${k} on=${list.length > 0} /><span><b>${name}</b><small>${list.length ? pl(list.length, 'memory').replace('memorys', 'memories') : 'Still asleep'}</small></span><${Icon} n="plus" /></button>
    ${list.length > 0 && html`<ul>${list.map(x => html`<li key=${x.id}><${Auto} area rows="1" maxlength="600" aria-label="Memory in ${name}" value=${x.text} save=${v => editMemory(y, k, x.id, v)} />${k === 'lessons' && html`<button class="icon" title="Turn into a goal" aria-label="Turn into a goal: ${x.text}" onClick=${() => open('goal', { year: y, name: x.text.slice(0, 80) })}><${Icon} n="tree" s=${18} /></button>`}<button class="icon" aria-label="Remove: ${x.text}" onClick=${() => removeMemory(y, k, x.id)}><${Icon} n="x" s=${16} /></button></li>`)}</ul>`}</li>`;
}
/** เจ็ดด้านในตาราง 4 ช่อง: ตื่นแล้วกินสองช่อง ยังหลับหนึ่งช่อง ใบท้ายของแต่ละแถวกว้างเติมให้เต็ม */
const SEVEN = Object.keys(AREAS).filter(k => k !== 'wins');
const spans = y => { const out = {}; let left = 4, last = ''; for (const k of SEVEN) { const s = back(y)[k]?.length ? 2 : 1; if (s > left) { out[last] += left; left = 4; } out[last = k] = s; left -= s; if (!left) left = 4; } if (left < 4) out[last] += left; return out; };
const Back = ({ y }) => { const n = backDone(y), wide = spans(y); return html`<section><header class="camp"><div><h2>Look back at ${y - 1}</h2><p>With understanding, not judgement. Wake each one up with a memory.</p></div><b>${n} of 8 awake</b></header><i class="bar"><b style="width:${n / 8 * 100}%"></b></i>
  <ul class="areas">${SEVEN.map(k => html`<${Area} key=${y + k} k=${k} y=${y} fill=${wide[k]} />`)}</ul><${Meadow} key=${'m' + y} y=${y} />${n > 0 && html`<${Next} to="reset" text=${n === 8 ? 'Everyone is awake. Ready to travel lighter?' : 'You can come back here any time.'} label="On to Reset" />`}</section>`; };
const Next = ({ to, text, label }) => html`<div class="next"><p>${text}</p><button class="btn" onClick=${() => { goCamp(to); document.querySelector('.trail')?.scrollIntoView({ block: 'start' }); }}>${label}<${Icon} n="next" s=${18} /></button></div>`;

/* ---------- แคมป์ 2: จัดกระเป๋าใหม่ ---------- */
const HEAD = {
  keep: html`<${Snail} x=${0} y=${20} />`, change: html`<g transform="translate(0 22) scale(1.3)"><path d="M0 0V-17" class="stem" /><path d="M0-15C-3-27-15-27-18-24-15-14-7-12 0-15z" class="leaf" /><path d="M0-15c2-13 13-15 17-12-1 9-9 14-17 12z" class="leaf b" /></g>`,
  create: html`<g transform="translate(0 24) scale(.62)"><path d="M-22 0q-3-30 2-42h40q5 12 2 42z" fill="#ffddba" /><path d="M-48-38Q-44-86 0-86t48 48q-24 10-48 10t-48-10z" fill="#ff98a2" /><g fill="#fef9f4"><circle cx="-22" cy="-57" r="7" /><circle cx="6" cy="-70" r="6" /><circle cx="27" cy="-49" r="6" /></g><path d="M-9 0v-16a8 8 0 0 1 16 0V0z" fill="#a9776c" /></g>`,
};
function LetGo({ y }) {
  const [fly, setFly] = useState(''), list = reset(y).letgo, add = () => open('line', { title: 'Leaves to let go', label: 'Something to let go', place: 'A worry, a habit, an old story', max: 200, button: 'Add leaf', save: t => addLeaf(y, t) });
  const blow = (e, x) => { if (x.gone) return flipLeaf(y, x.id); burst(e.currentTarget, '#8dde99'); setFly(x.id); setTimeout(() => { setFly(''); flipLeaf(y, x.id); }, still() ? 0 : 850); };
  return html`<li class="pack go" style=${tint('sky')}><svg viewBox="-44 -40 88 66" aria-hidden="true"><g fill="none" stroke="#94d4ff" stroke-width="4" stroke-linecap="round"><path d="M-38-8h46a9 9 0 1 0-9-9M-30 6h60a9 9 0 1 1-9 9M-38 18h30" /></g><path transform="translate(26 -22) rotate(30) scale(1.6)" d=${petal} fill="#8dde99" /></svg><div><h3>Leaves to let go</h3><p>What I am ready to put down. Write it on a leaf, then let the wind have it.</p></div>
    ${list.length > 0 && html`<ul>${list.map(x => html`<li key=${x.id} class="${x.gone ? 'gone' : ''} ${fly === x.id ? 'fly' : ''}"><span><${U} t=${x.text} /></span><button class="btn soft mini" onClick=${e => blow(e, x)}>${x.gone ? 'Take back' : 'Let it go'}</button><button class="icon" aria-label="Remove: ${x.text}" onClick=${() => removeLeaf(y, x.id)}><${Icon} n="x" s=${16} /></button></li>`)}</ul>`}
    <button class="plantrow" onClick=${add}><${Icon} n="plus" s=${18} />Add leaf</button></li>`;
}
/** เมล็ดที่เขียนไว้ แตะแล้วปลูกเป็นต้นไม้ของตัวฉันที่อยากเป็น */
function Seeds({ text }) {
  const list = [...new Set((text || '').split('\n').map(t => t.replace(/^[\s\-•*\d.)]+/, '').trim()).filter(t => t.length > 1))].slice(0, 6), own = selves().map(g => g.name);
  return list.length > 0 && html`<div class="seeds7"><small>Tap to plant it as a tree</small>${list.map(t => own.includes(t.slice(0, 80)) ? html`<span key=${t}><${Icon} n="check" s=${16} /><${U} t=${t.slice(0, 80)} /></span>` : html`<button key=${t} class="btn soft mini" onClick=${() => open('be', { name: t.slice(0, 80), pick: true })}><${Icon} n="sprout" s=${16} /><${U} t=${t.length > 46 ? t.slice(0, 45) + '…' : t} /></button>`)}</div>`;
}
const Reset = ({ y }) => { const r = reset(y), n = resetDone(y); return html`<section><header class="camp"><div><h2>Reset myself</h2><p>Repack before the climb. Choose what comes along and what stays behind.</p></div><b>${n} of 4 packed</b></header><i class="bar"><b style="width:${n / 4 * 100}%"></b></i>
  <ul class="packs">${[['keep'], ['go'], ['change'], ['create']].map(([k]) => k === 'go' ? html`<${LetGo} key="${y}go" y=${y} />` : html`<li key=${y + k} class="pack" style=${tint(RESET[k][3])}><svg viewBox="-44 -40 88 66" aria-hidden="true">${k === 'keep' ? html`<${Snail} x=${0} y=${20} />` : away() && kit()[k] ? kit()[k]() : HEAD[k]}</svg><div><h3>${RESET[k][0]}</h3><p>${RESET[k][1]}</p></div><${Auto} area id="r-${k}" rows="4" maxlength="3000" aria-label=${RESET[k][1]} placeholder=${RESET[k][2]} value=${r[k]} save=${v => setReset(y, { [k]: v })} />${k === 'change' && html`<${Seeds} text=${r[k]} />`}</li>`)}</ul>
  ${n > 0 && html`<${Next} to="forward" text="Lighter already. Let us see the view from up there." label="On to Look forward" />`}</section>`; };

/* ---------- แคมป์ 3: มองไปข้างหน้า ---------- */
function Goal({ g }) {
  const list = steps(g), done = list.filter(t => t.status === 'done').length, next = sortTasks(list, 'due').find(t => t.status !== 'done');
  const see = () => { setFilter({ ...NO_FILTER, goalId: g.id }); openList(); scrollTo(0, 0); };
  return html`<li class="goal ${g.achievedAt ? 'won' : ''}" style=${tint(g.color)}><svg viewBox="-56 -112 112 122" aria-hidden="true"><ellipse cy="3" rx="46" ry="7" fill="var(--ground)" /><${GoalTree} n=${growth(g)} won=${!!g.achievedAt} /></svg>
    <div><h3><${U} t=${g.name} /></h3>${g.why && html`<p><${U} t=${g.why} /></p>`}<i class="bar"><b style="width:${g.achievedAt ? 100 : list.length ? done / list.length * 100 : 0}%"></b></i>
      <p class="sub2">${g.achievedAt ? 'Achieved' : list.length ? html`${done} of ${pl(list.length, 'step')} done` : 'No steps yet'}${g.by && ` · by ${fmtShort(g.by)}`}</p>
      ${next && !g.achievedAt && html`<button class="link" onClick=${() => openTask(next.id)}>Next: ${next.title}</button>`}
      ${!list.length && !g.achievedAt && html`<button class="link soft7" onClick=${() => toSelf(g.id)}>No finish line? Grow it as a tree instead</button>`}
      <span class="acts">${!g.achievedAt && html`<button class="btn soft mini" onClick=${() => newTask({ goalId: g.id })}><${Icon} n="plus" s=${16} />Step</button>`}${list.length > 0 && html`<button class="btn soft mini" onClick=${see}>See steps</button>`}
        <button class="btn soft mini" aria-pressed=${!!g.achievedAt} onClick=${e => { if (!g.achievedAt) burst(e.currentTarget, colorOf(g.color)[0], '+50 XP'); toggleGoal(g.id); }}><${Icon} n="check" s=${16} />${g.achievedAt ? 'Reopen' : 'Achieved'}</button><button class="icon" aria-label="Edit ${g.name}" onClick=${() => open('goal', { id: g.id })}><${Icon} n="edit" /></button></span></div></li>`;
}
function Forward({ y }) {
  const goals = goalsOf(y), cards = cardsOf(y);
  return html`<section><div class="${goals.length < 2 && selves().length < 2 ? 'pair9' : ''}"><section class="block"><header><h2>Goals & dreams<small>${goals.length}</small></h2><button class="btn soft" onClick=${() => open('goal', { year: y })}><${Icon} n="plus" s=${18} />New goal</button></header>
      ${goals.length ? html`<ul class="goals">${goals.map(g => html`<${Goal} key=${g.id} g=${g} />`)}</ul>` : html`<p class="blank">Big or small, all welcome: a dream, a trip, a birthday. Each one becomes a mountain above and a tree in your garden, and grows with every step you take.</p>`}</section>
    <${Selves} /></div>
    <section class="block"><header><div><h2>${`My ${y} vision board`}<small>${cards.length}</small></h2><p class="sub2 wideonly">Drag to arrange, pull a corner to resize, tap to edit.</p></div><span class="right">
        ${canUpload() && html`<label class="btn soft file"><${Icon} n="image" s=${18} />${S.ui.uploading ? 'Adding…' : 'Photo'}<input id="v-photo" type="file" accept="image/*" multiple disabled=${!!S.ui.uploading} onChange=${e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) addPhotos(f, () => spot(y)); }} /></label>`}
        <button class="btn soft" onClick=${() => open('card', { at: spot(y), kind: 'note' })}><${Icon} n="note" s=${18} />Text</button><button class="btn soft wideonly" onClick=${() => open('stickers', { at: spot(y) })}><${Icon} n="flower" s=${18} />Sticker</button></span></header>
      <${Board} key=${y} y=${y} /></section></section>`;
}

/* ---------- เส้นทาง ---------- */
export function Vision() {
  const y = year(), at = camp(), move = n => { setUI({ year: String(+y + n), camp: at }); setPrefs({ visionYear: String(+y + n) }); };
  const stops = [['back', 'Look back', `${backDone(y)} of 8`, 'sky', 'pool'], ['reset', 'Reset', `${resetDone(y)} of 4`, 'mint', 'pack'], ['forward', 'Look forward', pl(goalsOf(y).length, 'goal'), 'lilac', 'trailhead']];
  return html`<nav class="trail" aria-label="Your year in three camps"><div class="yr"><button class="icon" aria-label="Previous year" onClick=${() => move(-1)}><${Icon} n="left" /></button><span>My year<b>${y}</b></span><button class="icon" aria-label="Next year" onClick=${() => move(1)}><${Icon} n="right" /></button></div>
      <ol>${stops.map(([k, name, count, c, pic]) => html`<li key=${k} style=${tint(c)}><button aria-current=${k === at ? 'step' : undefined} onClick=${() => goCamp(k)}><${Cute} n=${pic} s=${56} /><span><b>${name}</b><small>${count}</small></span></button></li>`)}</ol></nav>
    <div class="campin" key=${at + y}>${at === 'back' ? html`<${Back} y=${y} />` : at === 'reset' ? html`<${Reset} y=${y} />` : html`<${Forward} y=${y} />`}</div>`;
}

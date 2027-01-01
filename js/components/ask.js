// การ์ดคำถามของ Moga: ปัดหรือกดตอบ แล้วดูว่าช่วงนี้เป็นยังไง
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html, tr } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI, addTask, toast } from '../core/store.js';
import { TOPICS, ASK, NEED, cardsFor, answers, answered, answer, wellDone, daysWith, topics, strip, links, repeats } from '../core/ask.js';
import { still } from '../core/motion.js';
import { burst } from '../core/play.js';
import { tint, colorOf } from '../core/config.js';
import { cardDay, fmtShort } from '../core/dates.js';
import { Dialog, Snail, petal } from './ui.js';
import { Icon } from './icons.js';
import { ART } from './askart.js';

const Face = ({ mood = 'happy', w = 62 }) => html`<svg class="walker" viewBox="-46 -52 92 58" width=${w} height=${w * .63} aria-hidden="true"><${Snail} x=${0} y=${0} mood=${mood} /></svg>`;
/** กางไพ่ของวันนี้ให้เห็นภาพ ใบที่ตอบแล้วมีดอกไม้ติด */
/** พื้นหลังเงียบ ๆ โทนเดียวตามธีม: วงแสงหลัง Moga เนินจาง ๆ กลีบดอกไม่กี่กลีบ ไม่ขยับ */
const Quiet = () => away() ? html`<${kit().Quiet} />` : html`<svg class="quiet6" viewBox="0 0 640 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="q1" cx="320" cy="205" r="168" /><circle class="q2" cx="320" cy="205" r="118" />
  <path class="q2" d="M-400 300Q-180 236 40 284T420 262 760 288 1060 262V400H-400z" /><g class="q3">${[[62, 281, 1], [84, 284, .7], [560, 268, 1.1], [588, 271, .75], [-60, 266, .9], [700, 280, .9]].map(([x, y, s]) => html`<path transform="translate(${x} ${y}) scale(${s})" d="M-1.500 2V-12C-14-10-15-27-4-29-2-39 12-37 11-27 20-22 14-10 1.500-12V2z" />`)}</g>
  <path class="q3" d="M-400 334Q-120 290 180 326T640 312 1060 330V400H-400z" /><g class="q4">${[[34, 340, 1], [118, 352, .8], [548, 346, .9], [612, 338, 1.1]].map(([x, y, s]) => html`<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r}) scale(.620)" />`)}</g>`)}</g>
  <g class="q3">${[[70, 214, 40], [150, 176, -25], [486, 82, 70], [566, 138, 15], [28, 158, -50], [604, 208, 100]].map(([x, y, r]) => html`<path d=${petal} transform="translate(${x} ${y}) rotate(${r}) scale(.900)" />`)}</g></svg>`;
export function AskPanel() {
  const list = cardsFor(cardDay()), a = answers(cardDay()), n = answered(cardDay()), full = n >= 5, open = () => setUI({ ask: 'cards' });
  return html`<section class="panel askp"><${Quiet} /><header><div><h2>${`${S.profile.buddy}’s cards`}</h2><p>${full ? 'All five answered. New cards at 7 in the morning.' : n ? `${n} of 5 answered` : 'Five little questions. Answer any time today.'}</p></div></header>
    <button class="fan5" aria-label=${full ? 'Look at the cards again' : 'Open today’s cards'} onClick=${open}>${list.map((k, i) => { const t = TOPICS[ASK[k][0]]; return html`<span key=${k} class=${k in a ? 'on' : ''} style="${tint(t[1])};--k:${i - 2};--a:${Math.abs(i - 2)}"><svg viewBox="0 0 300 250" aria-hidden="true">${ART[ASK[k][0]]()}</svg><em>${t[0]}</em>${i === 2 && html`<svg class="pk" viewBox="-52 -56 104 60" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg>`}${k in a && html`<svg class="ok5" viewBox="-15 -15 30 30" aria-hidden="true"><circle r="14" fill="#fff" />${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r}) scale(.880)" fill="#ff9dbd" />`)}<circle r="3.600" fill="#ffe487" /></svg>`}</span>`; })}</button>
    <div class="mins">${!full && html`<button class="btn mini" onClick=${open}>${n ? 'Go on' : 'Answer'}</button>`}<button class="btn soft mini" onClick=${() => setUI({ ask: 'notes' })}>What Moga noticed</button></div></section>`;
}

function Cards() {
  const day = useRef(cardDay()).current, list = cardsFor(day), [i, setI] = useState(() => { const n = list.findIndex(k => !(k in answers(day))); return n < 0 ? 0 : n; }), [pull, setPull] = useState(null), [out, setOut] = useState(0), from = useRef(null), busy = useRef(false);
  const shut = () => setUI({ ask: '' }), k = list[i], q = ASK[k], topic = q && TOPICS[q[0]], next = list[i + 1] && TOPICS[ASK[list[i + 1]][0]][1];
  const go = v => {
    if (busy.current || !k) return;
    busy.current = true; setPull(null); setOut(v === 1 ? 1 : v === 0 ? -1 : 2);
    setTimeout(() => { if (v !== null) answer(day, k, v); busy.current = false; setOut(0); setI(i + 1); }, still() ? 0 : 260);
  };
  const act = useRef(); act.current = go;
  useEffect(() => { const f = e => { if (e.key === 'ArrowLeft') act.current(0); if (e.key === 'ArrowRight') act.current(1); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const down = e => { if (e.button) return; from.current = e.clientX; e.currentTarget.setPointerCapture?.(e.pointerId); }, move = e => { if (from.current !== null) setPull(e.clientX - from.current); }, up = () => { const d = pull; from.current = null; setPull(null); if (d > 90) go(1); else if (d < -90) go(0); };
  const x = out ? out === 2 ? 0 : out * 620 : pull || 0, side = x > 24 ? 'yes' : x < -24 ? 'no' : '';
  return html`<${Dialog} label=${`${S.profile.buddy}’s cards`} cls="askd" close=${shut}><div class="asker" tabindex="-1" autofocus style=${tint(topic ? topic[1] : 'lilac')}>
    <header><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" s=${22} /></button><div class="pips" role="img" aria-label="${Math.min(i + 1, 5)} of 5">${list.map((n, j) => html`<i key=${n} class="${n in answers(day) ? 'on' : ''} ${j === i ? 'now' : ''}"></i>`)}</div><span></span></header>
    ${q ? html`<div class="pile">${next && html`<i class="under" style=${tint(next)}></i>`}<article key=${k} class="qcard ${pull === null ? 'ease' : ''} ${out ? 'gone' : ''}" style="transform:translate(${x}px,${out === 2 ? 60 : 0}px) rotate(${x / 22}deg)" onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}>
        <em>${topic[0]}</em><svg viewBox="0 0 300 250" aria-hidden="true">${ART[q[0]]()}</svg><h2 aria-live="polite">${q[1]}</h2>${side && html`<b class="stamp ${side}">${side === 'yes' ? 'Yes' : 'No'}</b>`}</article></div>
      <div class="yn"><button class="btn soft" onClick=${() => go(0)}><${Icon} n="x" s=${22} />No</button><button class="btn soft" onClick=${() => go(1)}><${Icon} n="check" s=${22} />Yes</button></div><button class="link" onClick=${() => go(null)}>Skip this one</button>`
    : html`<${Thanks} day=${day} shut=${shut} />`}</div></${Dialog}>`;
}
function Thanks({ day, shut }) {
  const a = answers(day), list = cardsFor(day).filter(k => k in a), low = list.find(k => !wellDone(k, a[k])), good = list.filter(k => wellDone(k, a[k])), tip = low && ASK[low][4];
  return html`<div class="thanks"><svg viewBox="-60 -84 124 94" width="190" height="144" aria-hidden="true"><ellipse cy="3" rx="50" ry="6" fill="#3d2b52" opacity=".1" /><${Snail} x=${0} y=${0} mood="happy" /></svg><h2>${list.length ? 'Thank you for telling me' : 'Another time, then'}</h2>
    ${good.length > 0 && html`<ul>${good.map(k => html`<li style=${tint(TOPICS[ASK[k][0]][1])}><${Icon} n="check" s=${16} />${ASK[k][3]}</li>`)}</ul>`}
    ${tip ? html`<div class="tip"><small>One small thing, if you like</small><b>${tip}</b><button class="btn mini" onClick=${e => { burst(e.currentTarget, colorOf('mint')[0]); addTask({ title: tr(tip), due: S.day, priority: 'low' }); toast('Planted in today’s garden'); shut(); }}><${Icon} n="sprout" s=${17} />Plant it for today</button></div>` : list.length > 0 && html`<p>A gentle kind of day. Keep it close.</p>`}
    <div class="mins"><button class="btn soft mini" onClick=${() => setUI({ ask: 'notes' })}>What Moga noticed</button><button class="btn soft mini" onClick=${shut}>Back to the garden</button></div></div>`;
}

/* ---------- สิ่งที่ Moga สังเกตเห็น ---------- */
const word = r => r >= .75 ? 'Going well' : r >= .45 ? 'So-so' : 'Could use some care';
function report() { // ข้อความธรรมดาไว้คัดลอกเก็บหรือให้คนที่ดูแลเรา
  const l = Object.keys(ASK).map(k => { const s = strip(k).filter(x => x.v !== null); return s.length ? `${tr(ASK[k][3])}: ${s.filter(x => x.v).length}/${s.length}` : ''; }).filter(Boolean);
  return `${tr('My last 14 days')} (${fmtShort(strip('slept')[0].d)} – ${fmtShort(cardDay())})\n${l.join('\n')}`;
}
function Notes() {
  const shut = () => setUI({ ask: '' }), have = daysWith(), ready = have >= NEED, list = topics(), pairs = links(), again = repeats(), [text, setText] = useState('');
  const copy = async () => { const r = report(); try { await navigator.clipboard.writeText(r); toast('Copied'); } catch { setText(r); } };
  return html`<${Dialog} label="What Moga noticed" cls="card notesd" close=${shut}><header tabindex="-1" autofocus><${Face} /><div><h2>What ${S.profile.buddy} noticed</h2><p>Your answers from the last 14 days</p></div><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" s=${20} /></button></header>
    ${!ready ? html`<div class="soon"><div class="pips">${[...Array(NEED)].map((_, i) => html`<svg viewBox="-15 -15 30 30" width="38" height="38" class=${i < have ? 'on' : ''} aria-hidden="true">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" />`)}<circle r="4" /></svg>`)}</div><p>${`${have} of ${NEED} days so far. A few more and I can start to see how you are.`}</p></div>`
    : html`<section><h3>Day by day</h3>${['slept', 'energy'].map(k => html`<div class="strip" style=${tint(TOPICS[ASK[k][0]][1])}><span>${ASK[k][3]}</span><div role="img" aria-label="${strip(k).filter(x => x.v).length} of ${strip(k).filter(x => x.v !== null).length}">${strip(k).map(x => html`<i class=${x.v === null ? 'skip' : x.v ? 'yes' : 'no'} title=${fmtShort(x.d)}></i>`)}</div></div>`)}<p class="hint">Full color is a good day, a ring is a harder one, a small dot was not asked.</p></section>
      ${list.length > 0 && html`<section><h3>How each part is doing</h3><ul class="parts">${list.map(x => html`<li key=${x.t} style=${tint(TOPICS[x.t][1])}><b>${TOPICS[x.t][0]}</b><i class="bar"><b style="width:${Math.max(4, x.rate * 100)}%"></b></i><small>${word(x.rate)}${x.move ? html`<em>${x.move > 0 ? 'Better than before' : 'Harder than before'}</em>` : ''}</small></li>`)}</ul></section>`}
      ${pairs.length > 0 && html`<section><h3>These often come together</h3>${pairs.map(p => html`<div class="pairc"><b>${ASK[p.b][3]}</b><p><span>${ASK[p.a][3]}</span><em>${p.w.good} of ${p.w.n}</em></p><p><span>Other days</span><em>${p.o.good} of ${p.o.n}</em></p></div>`)}<p class="hint">Coming together does not mean one causes the other.</p></section>`}
      ${again.map(x => html`<div class="carec" key=${x.k}><b>${`${tr({ slept: 'Hard to sleep well', head: 'Headache', tense: 'Tight neck or shoulders', tummy: 'Upset tummy', heavy: 'Something weighing on you', worry: 'A worry going round' }[x.k])} · ${x.bad}/${x.n}`}</b><p>${['heavy', 'worry'].includes(x.k) ? 'You do not have to carry it alone. Someone you trust, or a professional, can listen.' : 'If it goes on, gets worse or worries you, a doctor or pharmacist can help.'}</p></div>`)}`}
    ${text && html`<textarea rows="7" readonly aria-label="Summary" onFocus=${e => e.target.select()}>${text}</textarea>`}
    <p class="hint">These are your own answers counted up. It is not a medical check.</p><footer>${ready && html`<button class="btn soft" onClick=${copy}>Copy a summary</button>`}<button class="btn" onClick=${shut}>Close</button></footer></${Dialog}>`;
}
export const AskDialog = () => S.ui.ask === 'notes' ? html`<${Notes} key="n" />` : html`<${Cards} key="c" />`;

// พักหายใจ: เลือกฉาก เวลา จังหวะ และเสียง ดอกบัวบานตามลมหายใจ หยุดเมื่อไรก็ได้ ไม่นับ ไม่เก็บสถิติ
import { html } from '../core/i18n.js';
import { useState, useEffect } from '../vendor/preact.js';
import { S, setUI, setPrefs } from '../core/store.js';
import { still } from '../core/motion.js';
import { hush, quiet, bell } from '../core/hush.js';
import { SCENES, Scene } from '../art/calm.js';
import { Dialog } from './ui.js';
import { Icon } from './icons.js';

/** จังหวะ: [ชื่อ, คำอธิบาย, [ช่วง, วินาที]…] */
const WAYS = { soft: ['Soft', 'In 4, out 6', [['in', 4], ['out', 6]]], box: ['Steady', 'In 4, hold 4, out 4, hold 4', [['in', 4], ['full', 4], ['out', 4], ['empty', 4]]], sleep: ['Sleepy', 'In 4, hold 4, out 8', [['in', 4], ['full', 4], ['out', 8]]] };
const SAY = { in: 'Breathe in', full: 'Hold softly', out: 'Breathe out slowly', empty: 'Rest' }, MINS = [1, 3, 5, 10];
const sceneNow = () => SCENES[S.profile.prefs.calm] ? S.profile.prefs.calm : 'aurora';
const Lotus = () => html`<svg class="lot9" viewBox="-150 -150 300 300" aria-hidden="true"><circle r="140" class="hal9" />${[[12, 118, 25, .34, 0], [12, 92, 23, .5, 15], [8, 64, 20, .78, 0]].map(([n, l, w, o, a], i) => html`<g class=${`pt9${'abc'[i]}`}>${Array.from({ length: n }, (_, j) => html`<path transform=${`rotate(${a + j * 360 / n})`} d=${`M0 0C${-w}-${l * .35} ${-w * .9}-${l * .75} 0-${l}C${w * .9}-${l * .75} ${w}-${l * .35} 0 0Z`} fill="#fff8ee" opacity=${o} />`)}</g>`)}<circle r="15" fill="#ffd070" /><circle r="7" fill="#fff0bf" /></svg>`;

export function Breath({ scene }) {
  const p = S.profile.prefs, [k, setK] = useState(SCENES[scene] ? scene : sceneNow()), [s, setS] = useState(null), mins = MINS.includes(p.calmMin) ? p.calmMin : 1, way = WAYS[p.calmWay] ? p.calmWay : 'soft', loud = p.calmSound !== false;
  const steps = WAYS[way][2], round = steps.reduce((n, x) => n + x[1], 0), rounds = Math.max(1, Math.round(mins * 60 / round)), total = rounds * round, on = s !== null, done = on && s >= total, shut = () => { quiet(); setUI({ modal: null }); };
  let at = on && s >= 0 && !done ? s % round : -1, now = ['', 0], left = 0; if (at >= 0) for (const x of steps) { if (at < x[1]) { now = x; left = x[1] - at; break; } at -= x[1]; }
  useEffect(() => { if (!on || done) return; const t = setTimeout(() => setS(s + 1), 1000); return () => clearTimeout(t); }, [s]);
  useEffect(() => { if (on && !done && loud) hush(k); else quiet(); }, [on, done, loud, k]);
  useEffect(() => { if (done && loud) bell(); }, [done]);
  useEffect(() => () => quiet(), []);
  const rest = Math.max(0, total - Math.max(0, s || 0)), mmss = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`, pick = x => { setK(x); setPrefs({ calm: x }); };
  return html`<${Dialog} label="A quiet moment" cls="calm9 ${on && !done ? 'run9' : ''} ${still() ? 'still9' : ''}" close=${shut}><div class="bk9" key=${k}><${Scene} k=${k} u="d" /></div>
    <header><span>${on && !done ? html`<b class="tm9">${mmss}</b>` : SCENES[k]}</span><span><button class="rb9" aria-pressed=${loud} aria-label="Nature sound" title="Nature sound" onClick=${() => setPrefs({ calmSound: !loud })}><${Icon} n=${loud ? 'sound' : 'mute'} s=${21} /></button><button class="rb9" aria-label="Close" onClick=${shut}><${Icon} n="x" s=${21} /></button></span></header>
    <div class="mid9"><div class=${`flw9 ${now[0] || (done ? 'full' : 'idle')}`} style=${`--t:${now[1] || 1.6}s`}><${Lotus} /></div><p aria-live="polite">${done ? 'Well done. Carry this calm with you.' : !on ? 'Nothing to get right here. Just breathe.' : s < 0 ? 'Sit comfortably' : SAY[now[0]]}</p>${on && !done && s >= 0 && html`<i class="sec9" aria-hidden="true">${left}</i>`}</div>
    <footer>${on && !done ? html`<button class="bgo9 hsh9" onClick=${() => { setS(null); }}>That is enough</button>` : html`<div class="set9"><div role="group" aria-label="How long">${MINS.map(m => html`<button key=${m} aria-pressed=${m === mins} onClick=${() => setPrefs({ calmMin: m })}>${`${m} min`}</button>`)}</div><div role="group" aria-label="Rhythm">${Object.entries(WAYS).map(([w, [n, d]]) => html`<button key=${w} aria-pressed=${w === way} title=${d} onClick=${() => setPrefs({ calmWay: w })}>${n}</button>`)}</div></div><p class="wy9">${WAYS[way][1]}</p><button class="bgo9" onClick=${() => setS(-3)}>${done ? 'Once more' : 'Start'}</button><ul class="ths9">${Object.entries(SCENES).map(([x, n]) => html`<li key=${x}><button aria-pressed=${x === k} aria-label=${n} title=${n} onClick=${() => pick(x)}><${Scene} k=${x} u="t" /></button></li>`)}</ul>`}</footer></${Dialog}>`;
}
/** การ์ดชวนพักบนหน้าโฮม แตะฉากไหนเปิดฉากนั้น */
export const CalmCard = () => html`<section class="panel calmc9"><header><div><h2>A quiet moment</h2><p>Pick a place and breathe there for a minute</p></div></header><ul>${Object.entries(SCENES).map(([k, n]) => html`<li key=${k}><button onClick=${() => { setPrefs({ calm: k }); setUI({ modal: { type: 'breath', scene: k } }); }}><${Scene} k=${k} u="h" /><b>${n}</b></button></li>`)}</ul></section>`;

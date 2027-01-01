// พักหายใจกับ Moga: หนึ่งนาที เข้า 4 ออก 6 หยุดเมื่อไรก็ได้ ไม่นับ ไม่เก็บสถิติ
import { html } from '../core/i18n.js';
import { useState, useEffect } from '../vendor/preact.js';
import { setUI } from '../core/store.js';
import { still } from '../core/motion.js';
import { Dialog, Snail } from './ui.js';
import { Icon } from './icons.js';

const IN = 4, OUT = 6, ROUNDS = 6;
export function Breath() {
  const [s, setS] = useState(-3), shut = () => setUI({ modal: null }), all = ROUNDS * (IN + OUT), done = s >= all, at = s < 0 ? -1 : s % (IN + OUT), inn = at >= 0 && at < IN;
  useEffect(() => { if (done) return; const t = setTimeout(() => setS(s + 1), 1000); return () => clearTimeout(t); }, [s]);
  return html`<${Dialog} label="A breath with Moga" cls="card breath13" close=${shut}><header><h2>A breath with Moga</h2><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    <div class="air13 ${done || s < 0 ? '' : inn ? 'in13' : 'out13'} ${still() ? 'still13' : ''}"><i></i><i></i><i></i><svg viewBox="-46 -58 92 66" width="118" height="84" aria-hidden="true"><${Snail} x=${0} y=${0} mood=${done ? 'happy' : 'rest'} /></svg></div>
    <p class="say13" aria-live="polite">${done ? 'That was one good minute' : s < 0 ? 'Sit comfortably' : inn ? 'Breathe in' : 'Breathe out slowly'}</p><p class="hint">${done ? 'The numbers will wait. One month at a time is enough.' : 'About one minute. Stop any time.'}</p>
    <i class="bar"><b style="width:${Math.max(0, Math.min(1, s / all)) * 100}%"></b></i>
    <footer>${done && html`<button class="btn soft" onClick=${() => setS(-3)}>Once more</button>`}<button class="btn" onClick=${shut}>${done ? 'I feel ready' : 'That is enough'}</button></footer></${Dialog}>`;
}

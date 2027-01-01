// ท้องฟ้า: ไอเดียไปต่อยังไง หนึ่งดวงต่อสัปดาห์ กับก้าวแรกเล็ก ๆ
import { html, U, tr } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { starNow, askedThisWeek, firstStep, keepStar, letStarGo } from '../core/vision.js';
import { addDays, dayOf, parse, relDay } from '../core/dates.js';
import { Seg, Snail, petal } from './ui.js';
import { Icon } from './icons.js';
import { open, Form, Foot } from './modals.js';

export function FirstStep({ id }) {
  const x = S.ideas[id], sat = addDays(S.day, (6 - parse(S.day).getDay() + 7) % 7), [title, setTitle] = useState(''), [due, setDue] = useState(S.day), ok = title.trim();
  const days = [[S.day, 'Today'], [addDays(S.day, 1), 'Tomorrow'], ...(sat > addDays(S.day, 1) ? [[sat, 'Saturday']] : []), ['', 'Any day']];
  return x && html`<${Form} title="One small step" submit=${() => ok ? void firstStep(id, ok, due) : false}><p class="hint star7q"><${U} t=${x.text.slice(0, 160)} /></p>
    <label>What could you do in 10 minutes?<input id="fs-t" class="big" autofocus maxlength="120" autocomplete="off" placeholder="e.g. Compare three prices" value=${title} onInput=${e => setTitle(e.target.value)} /></label>
    <div class="fl">When?<${Seg} label="When?" value=${due} options=${days} on=${setDue} /></div><${Foot} ok=${ok} label="Put it in the basket" /></${Form}>`;
}
const STAR = 'M0-15C1.600-4.500 4.500-1.600 15 0 4.500 1.600 1.600 4.500 0 15-1.600 4.500-4.500 1.600-15 0-4.500-1.600-1.600-4.500 0-15z';
/** Moga หยิบดาวหนึ่งดวงมาถาม ตอบแล้วค่อยเจอกันสัปดาห์หน้า */
export function WeekStar() {
  const x = starNow();
  if (!x) return '';
  if (askedThisWeek() && !S.ui.another) return html`<p class="done7">Moga will bring another star next week. <button class="link" onClick=${() => setUI({ another: true })}>Look at one more now</button></p>`;
  const long = x.text.length > 90;
  return html`<section class="panel star7" key=${x.id}><svg viewBox="0 0 230 170" aria-hidden="true"><g class="s7a">${[[22, 34, .32], [58, 14, .22], [196, 26, .34], [214, 78, .22], [16, 92, .2]].map(([a, b, s]) => html`<path d=${STAR} transform="translate(${a} ${b}) scale(${s})" />`)}</g><circle class="s7b" cx="128" cy="62" r="44" /><circle class="s7c" cx="128" cy="62" r="27" /><path class="s7d" d=${STAR} transform="translate(128 62) scale(1.500)" /><path class="s7b" d="M0 150Q60 128 120 142T230 136V170H0z" /><${Snail} x=${92} y=${150} mood="happy" />
      ${[[30, 158], [190, 154]].map(([a, b]) => html`<g class="s7c" transform="translate(${a} ${b}) scale(.550)">${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r})" />`)}</g>`)}</svg>
    <div><small>${`${S.profile.buddy} picked this star for you`}</small><h2 class=${long ? 'long7' : ''}><${U} t=${x.text.slice(0, 220)} /></h2><p>${`From ${tr(relDay(dayOf(x.createdAt)))}. Do you still want this?`}</p>
      <span class="four7"><button class="btn" onClick=${() => open('first', { id: x.id })}><${Icon} n="sprout" s=${18} />Try 10 minutes</button><button class="btn soft" onClick=${() => open('goal', { idea: x.id, name: x.text.split('\n')[0].slice(0, 80) })}><${Icon} n="tree" s=${18} />Make it a goal</button><button class="btn soft" onClick=${() => keepStar(x.id)}><${Icon} n="moon" s=${18} />Keep it for later</button><button class="btn soft" onClick=${() => letStarGo(x.id)}><${Icon} n="next" s=${18} />Let it go</button></span></div></section>`;
}

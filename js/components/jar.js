// ชั้นวางขวดหิ่งห้อย: เดือนละใบ ขวดของเดือนที่จบแล้วมีสรุป
import { html, U } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { shelf, winsIn, recap, nextMonth, monthNow } from '../core/jars.js';
import { zoomTo } from '../core/days.js';
import { fmtMonth, fmtName, fmtShort, relDay } from '../core/dates.js';
import { Dialog, Snail } from './ui.js';
import { Flowers } from './modals.js';
import { Jar, Fly } from './daily.js';

const Row = ({ w, shut }) => html`<li><button onClick=${() => { shut(); zoomTo('today', w.day); }}><${Fly} n=${w.rate} s=${34} /><span><b><${U} t=${w.name || '–'} /></b><small>${relDay(w.day)}</small></span><${Flowers} n=${w.rate} /></button></li>`;
/** จับหิ่งห้อยมาดูทีละตัว */
function Catch({ list }) {
  const [at, setAt] = useState(() => Math.floor(Math.random() * list.length)), one = list[at] || list[0];
  return html`<div class="one2" key=${one.day + one.id}><small>${relDay(one.day)}</small><p><${U} t=${one.name} /></p>${list.length > 1 && html`<button class="btn soft mini" onClick=${() => setAt((at + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length)}>Catch another</button>`}</div>`;
}
export function JarDialog() {
  const { jar, jarNew } = S.ui, now = monthNow(), [m, setM] = useState(typeof jar === 'string' ? jar : now), row = useRef(), months = shelf(), soon = nextMonth(now), shut = () => setUI({ jar: false, jarNew: false });
  const past = m < now, r = recap(m), named = r.list.filter(w => w.name.trim()), rest = past ? named.filter(w => !r.best.includes(w)) : named, fresh = jarNew && m === jar;
  useEffect(() => { row.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, []);
  return html`<${Dialog} label="The firefly jar" cls="card jar9" close=${shut}><header>${fresh ? html`<svg viewBox="-46 -58 92 64" width="92" height="64" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg><div><h2>${`Your ${fmtName(m + '-01')} jar is full of light`}</h2><p>Moga put it on the shelf for you</p></div>` : html`<div><h2>The firefly jar</h2><p>One jar a month</p></div>`}</header>
    <div class="shelf9" ref=${row}>${months.map(x => html`<button key=${x} aria-pressed=${x === m} onClick=${() => setM(x)}><${Jar} list=${winsIn(x)} /><b>${fmtName(x + '-01')}</b></button>`)}<span class="soon9"><${Jar} list=${[]} /><b>${fmtName(soon + '-01')}</b><small>${`Opens ${fmtShort(soon + '-01')}`}</small></span></div>
    <div class="in9" key=${m}><div class="sum9"><b>${fmtMonth(m + '-01')}</b><span>${r.list.length ? `${r.list.length} good things over ${r.days} days` : 'Still empty. The first firefly is waiting'}</span></div>
      ${past ? html`<h3>Brightest</h3><ul>${r.best.map(w => html`<${Row} key=${w.day + w.id} w=${w} shut=${shut} />`)}</ul>
        ${(r.often.length > 0 || r.tree) && html`<div class="more9">${r.often.length > 0 && html`<div><h3>Came back often</h3><p>${r.often.map(([n, c]) => html`<span key=${n}><${U} t=${n} /> <i>×${c}</i></span>`)}</p></div>`}${r.tree && html`<div><h3>Grew the most</h3><p><span><${U} t=${S.goals[r.tree[0]].name} /> <i>${`${r.tree[1]} leaves`}</i></span></p></div>`}</div>`}`
      : named.length > 0 && html`<${Catch} list=${named} /><p class="tip9">${`Moga sums this jar up on ${fmtShort(soon + '-01')}`}</p>`}
      ${rest.length > (past ? 0 : 1) && html`<h3>${past ? 'The rest of the jar' : 'Everything so far'}</h3><ul>${rest.map(w => html`<${Row} key=${w.day + w.id} w=${w} shut=${shut} />`)}</ul>`}</div>
    <footer><button class="btn" autofocus onClick=${shut}>${fresh ? 'Keep it' : 'Close the lid'}</button></footer></${Dialog}>`;
}

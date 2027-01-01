// วันที่รอคอย ใต้ต้นไม้ใหญ่ของสวน
import { html, U } from '../core/i18n.js';
import { useRef } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { waits, daysTo } from '../core/waits.js';
import { fmtLong } from '../core/dates.js';
import { skyOf } from '../core/view.js';
import { WAIT } from '../art/wait.js';
import { useCanvas } from './canvas.js';
import { Snail } from './ui.js';
import { Icon } from './icons.js';
import { open } from './modals.js';

const nameOf = x => html`<${U} t=${x.name} />`;
function Waiting() {
  const ref = useRef(), live = useRef({ items: [] }), list = waits(), x = list.find(w => w.id === S.ui.wait) || list[0], n = daysTo(x), pic = WAIT[x.pic] ? x.pic : 'lantern';
  useCanvas(ref, live, pic, skyOf(), 230, WAIT[pic]);
  return html`<section class="waiting" ref=${ref} aria-label="A day to look forward to"><canvas aria-hidden="true"></canvas><div class="wt"><small>A day to look forward to</small><h2>${nameOf(x)}</h2><p class="wn">${n ? html`<b>${n}</b><span>${n === 1 ? 'day to go' : 'days to go'}</span>` : html`<b class="here8">Today!</b>`}</p><small>${fmtLong(x.date)}</small></div>
    <div class="wb">${list.length > 1 && list.map(w => html`<button key=${w.id} class="wchip" aria-pressed=${w === x} onClick=${() => setUI({ wait: w.id })}>${nameOf(w)}${` · ${daysTo(w)}`}</button>`)}</div>
    <div class="wtop">${html`<button class="icon wedit" aria-label="Edit ${x.name}" onClick=${() => open('wait', { id: x.id })}><${Icon} n="edit" s=${18} /></button>`}<button class="wchip" onClick=${() => open('wait')}><${Icon} n="plus" s=${16} />Add a day</button></div>${pic !== 'cake' && html`<svg class="wm" viewBox="-46 -72 92 78" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg>`}</section>`;
}
/** โชว์เฉพาะเมื่อผู้ใช้เพิ่มวันเองแล้ว */
export const Countdowns = () => waits().length > 0 && html`<div class="counts"><${Waiting} /></div>`;

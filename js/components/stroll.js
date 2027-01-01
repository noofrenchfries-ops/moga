import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setStatus, sortTasks, go } from '../core/store.js';
import { todayOpen } from '../core/days.js';
import { STROLLS, stroll, left, share, setOff, rest, goOn, arrive, clearStroll } from '../core/stroll.js';
import { Select } from './pop.js';
import { Snail } from './ui.js';
import { Icon } from './icons.js';

const Walker = ({ mood }) => html`<svg class="walker" viewBox="-46 -52 92 58" width="62" height="39" aria-hidden="true"><${Snail} x=${0} y=${0} mood=${mood} /></svg>`;
/** การ์ดในสวน: เลือกเวลา / กำลังเดิน / ถึงบ้านแล้ว */
export function StrollCard() {
  const s = stroll(), t = s && S.tasks[s.task], [task, setTask] = useState(''), pick = S.tasks[task]?.status !== 'done' ? task : '';
  if (!s) return html`<section class="stroll-card"><${Walker} mood="happy" /><div class="says"><b>Walk with ${S.profile.buddy}</b><small>Do one thing while Moga walks home. No rush.</small></div>
    <div class="mins">${todayOpen().length > 0 && html`<${Select} id="walk-with" label="Walk with" empty="Anything" value=${pick} options=${sortTasks(todayOpen()).slice(0, 12).map(x => [x.id, html`<${U} t=${x.title} />`, null, x.title])} on=${setTask} />`}${STROLLS.map(n => html`<button class="btn soft mini" key=${n} onClick=${() => setOff(n, pick)}>${n} min</button>`)}</div></section>`;
  if (s.done) return html`<section class="stroll-card home" role="status"><${Walker} mood="rest" /><div class="says"><b>${s.early ? 'A lovely short walk' : `${S.profile.buddy} is home!`}</b><small>${s.min} minutes, one small step after another. +${s.min} XP</small></div>
    <div class="mins">${t && t.status !== 'done' && html`<button class="btn mini" onClick=${() => { setStatus(t.id, 'done'); clearStroll(); }}><${Icon} n="flower" s=${17} />Let it bloom</button>`}<button class="btn soft mini" onClick=${() => setOff(s.early ? 5 : s.min, t?.status !== 'done' ? s.task : '')}>Walk again</button><button class="btn soft mini" onClick=${clearStroll}>Rest now</button></div></section>`;
  return html`<section class="stroll-card on"><time role="timer" aria-label="Time left">${left(s)}</time><div class="says"><b>${t ? html`<${U} t=${t.title} />` : 'Just walking'}</b><small>${s.on ? 'Moga is on the way home. Stay with this one thing.' : 'Resting by the path. Go on when you like.'}</small><i class="bar"><b style="width:${share(s) * 100}%"></b></i></div>
    <div class="mins"><button class="btn mini" onClick=${s.on ? rest : goOn}>${s.on ? 'Rest a bit' : 'Go on'}</button><button class="btn soft mini" onClick=${() => arrive(true)}>End here</button></div></section>`;
}
/** แถบเล็กบนหน้าอื่น ๆ ระหว่างเดิน */
export function StrollChip() {
  const s = stroll();
  if (!s || S.ui.view === 'home') return null;
  return html`<button class="stroll-chip" onClick=${() => go('home')}><${Walker} mood=${s.done ? 'rest' : 'walk'} />${s.done ? html`<b>${`${S.profile.buddy} is home!`}</b>` : html`<b>${left(s)}</b><span>${s.on ? 'Walking home' : 'Resting'}</span>`}</button>`;
}

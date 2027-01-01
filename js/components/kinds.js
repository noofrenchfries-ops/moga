// ปุ่มเดียวเพิ่มได้ทุกอย่าง: เรื่องนี้เป็นแบบไหน และย้ายรายการที่ใส่ผิดช่อง
import { html } from '../core/i18n.js';
import { S, setUI, emitPut, emitDrop, toast, go, blankTask } from '../core/store.js';
import { zoomTo } from '../core/days.js';
import { Cute } from './cute.js';
import { Icon } from './icons.js';

export const KIND7 = {
  once: ['Do it once', 'Tick it when it is done', 'basket'],
  habit: ['Repeat as a habit', 'You can choose to do it, no waiting for anyone', 'loop'],
  goal: ['Goal', 'One day you can say you made it', 'mountain'],
  be: ['Who I am growing into', 'No finish line. Note it whenever you manage it', 'grow'],
  idea: ['Just an idea', 'Nothing to decide yet', 'night'],
};
/** เปิดหน้าต่างของแบบนั้น พาชื่อที่พิมพ์ไว้ไปด้วย task = รายการเดิมที่กำลังย้าย */
export function openKind(k, name = '', { task = '', notes = '' } = {}) {
  const x = { name, pick: true, task, why: notes }, off = { editor: null, habit: null, modal: null };
  if (k === 'once') setUI({ ...off, editor: { draft: blankTask({ title: name, due: S.day }), swap: true } });
  else if (k === 'habit') setUI({ ...off, habit: x });
  else setUI({ ...off, modal: { type: k, ...x, ...(k === 'idea' && { text: [name, notes].filter(Boolean).join('\n') }) } });
}
/** หัวหน้าต่างเดียวกันทุกแบบ สลับแล้วจะได้ไม่กระโดด */
export const Head7 = ({ task, close }) => html`<header class="head7"><h2>${task ? 'Move this' : 'Something new'}</h2><button type="button" class="icon" aria-label="Close" onClick=${close}><${Icon} n="x" /></button></header>`;
const SEE = { habit: () => zoomTo('today', S.day), goal: () => { setUI({ camp: 'forward' }); go('vision'); }, be: () => { setUI({ camp: 'forward' }); go('vision'); }, idea: () => go('ideas') };
const NEWS = { habit: 'Your new habit is in Baskets', goal: 'Your new goal is on the Mountain', be: 'Your new tree is on the Mountain', idea: 'Your idea is up in the Night sky' };
/** บันทึกแล้วบอกว่าไปอยู่ไหน ถ้าย้ายมา เอารายการเดิมออก และเลิกทำได้ทั้งสองอย่าง */
export function landed(k, doc, task) {
  const list = { habit: 'habits', goal: 'goals', be: 'goals', idea: 'ideas' }[k];
  if (S.tasks[task]) { const old = emitDrop('tasks', task); toast(NEWS[k], 'Undo', () => { emitPut('tasks', old); if (S[list][doc.id]) emitDrop(list, doc.id); }); } else toast(NEWS[k], 'See it', SEE[k]);
}
export const Kinds = ({ at, name = '', task }) => html`<div class="kinds7"><div role="group" aria-label="What kind of thing is it?">${Object.entries(KIND7).filter(([k]) => !task || k !== 'once').map(([k, [n, , pic]]) => html`<button type="button" key=${k} aria-pressed=${k === at} onClick=${() => k !== at && openKind(k, name, { task })}><${Cute} n=${pic} s=${32} /><span>${n}</span></button>`)}</div><p>${KIND7[at][1]}</p></div>`;

import { html, U } from '../core/i18n.js';
import { S, setUI, removeTask, reorder, updateTask, isLate, blankTask, setStatus, moveToDay } from '../core/store.js';
import { relDay, addDays } from '../core/dates.js';
import { skip, carry } from '../core/days.js';
import { startDrag, onZone, justDragged } from '../core/dnd.js';
import { tint } from '../core/config.js';
import { Icon } from './icons.js';
import { CatIcon } from './cats.js';
import { FlowerCheck, Dot } from './ui.js';

export const openTask = id => { if (!justDragged) setUI({ editor: { id }, bell: false }); };
export const newTask = x => setUI({ editor: { draft: blankTask(x) }, bell: false });

export function DueTag({ t }) {
  if (!t.due && !t.start) return null;
  const late = isLate(t), now = !late && t.status !== 'done' && t.due === S.day;
  const text = t.due ? (t.start && t.start !== t.due ? `${relDay(t.start)} → ${relDay(t.due)}` : relDay(t.due)) : `Starts ${relDay(t.start)}`;
  return html`<span class="tag ${!late && !(t.start && t.start !== t.due) ? 'due' : ''} ${late ? 'late' : now ? 'now' : ''}"><${Icon} n="cal" s=${14} />${late && t.due < S.day && 'From '}${text}${t.time && ` ${t.time}`}</span>`;
}
export function Meta({ t }) {
  const c = S.categories[t.categoryId], g = S.goals[t.goalId];
  return html`<span class="meta"><${DueTag} t=${t} />
    ${t.priority === 'high' && html`<span class="tag p-high"><${Icon} n="star" s=${14} />Important</span>`}
    ${c && html`<span class="tag cat" style=${tint(c.color)}><${CatIcon} c=${c} s=${16} />${c.name}</span>`}
    ${g && html`<span class="tag"><${Icon} n="tree" s=${14} /><${U} t=${g.name} /></span>`}
    ${t.notes && html`<span class="tag" title="Has details"><${Icon} n="note" s=${14} /></span>`}</span>`;
}
/** สลับระหว่างเมล็ดกับกำลังโต แทนเมนูสถานะ */
const Stage = ({ t }) => { const on = t.status === 'doing'; return html`<button class="stage ${on ? 'on' : ''}" aria-pressed=${on} title=${on ? 'Tap to pause' : 'Tap when you begin'} aria-label="${on ? 'Growing' : 'Start'}: ${t.title}" onClick=${() => setStatus(t.id, on ? 'todo' : 'doing')}><${Icon} n="sprout" s=${17} />${on ? 'Growing' : 'Start'}</button>`; };
export function TaskRow({ t, drag, compact, day }) {
  const keys = e => {
    const d = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!d) return;
    e.preventDefault();
    drag.step(t.id, d);
  };
  if (compact === 'skip') return html`<li class="row skip" data-task=${t.id}><button class="moonb" aria-label="Take it back: ${t.title}" title="Tap to take it back" onClick=${() => setStatus(t.id, 'todo')}><${Icon} n="moon" s=${18} /></button><button class="body" onClick=${() => openTask(t.id)}><b><${U} t=${t.title} /></b></button><span class="acts"><button class="btn soft mini" aria-label="${day < S.day ? 'Bring to today' : 'Move to tomorrow'}: ${t.title}" onClick=${() => carry(t, day < S.day ? S.day : addDays(day, 1))}>${day < S.day ? 'Bring to today' : 'Move to tomorrow'}</button></span></li>`;
  return html`<li class="row ${t.status}" data-task=${t.id} style=${compact === 'day' || compact === 'later' ? tint(S.categories[t.categoryId]?.color || 'stone') : ''}>
    ${drag && html`<button class="grip" aria-label="Drag to reorder ${t.title}, or use the up and down arrow keys" onPointerDown=${e => startDrag(e, t.id, t.title)} onKeyDown=${keys}><${Icon} n="grip" /></button>`}
    <${FlowerCheck} task=${t} day=${compact === 'day' ? day : undefined} />
    <button class="body" onClick=${() => openTask(t.id)}><b><${U} t=${t.title} /></b><${Meta} t=${t} /></button>
    ${compact === 'later' ? html`<span class="acts"><button class="btn soft mini" aria-label="Put on this day: ${t.title}" onClick=${() => moveToDay(t.id, day)}>${day === S.day ? 'Today' : 'This day'}</button><button class="icon" aria-label="Delete ${t.title}" onClick=${() => removeTask(t.id)}><${Icon} n="x" /></button></span>` : compact === 'day' ? html`<span class="acts">${day <= S.day && html`<button class="icon notdone" aria-label="Not done: ${t.title}" title="Not done" onClick=${() => skip(t)}><${Icon} n="moon" s=${19} /></button>`}<button class="icon" aria-label="Delete ${t.title}" onClick=${() => removeTask(t.id)}><${Icon} n="x" /></button></span>` : compact === 'ribbon' ? html`<span class="acts"><button class="icon pen" aria-label="Edit ${t.title}" onClick=${() => openTask(t.id)}><${Icon} n="edit" /></button><button class="icon" aria-label="Delete ${t.title}" onClick=${() => removeTask(t.id)}><${Icon} n="x" /></button></span>` : !compact && html`${t.status !== 'done' && html`<${Stage} t=${t} />`}<span class="acts"><button class="icon" aria-label="Delete ${t.title}" onClick=${() => removeTask(t.id)}><${Icon} n="trash" /></button></span>`}
  </li>`;
}
/** groups: [{key, label, tasks, patch, color}] ลากในกลุ่ม = จัดลำดับ, ลากข้ามกลุ่ม = ใส่ค่า patch ของกลุ่มนั้น */
export function TaskList({ groups, zone, compact, drag = true, tail }) {
  const flat = groups.flatMap(g => g.tasks);
  return html`<div class="groups">${groups.map(g => {
    const key = `${zone}:${g.key}`;
    const drop = (id, before) => {
      const inside = g.tasks.some(t => t.id === id);
      if (!inside) { if (!g.patch) return; g.move ? g.move(id) : updateTask(id, g.patch); if (S.profile.prefs.sort !== 'manual') return; }
      const shown = inside ? flat : [...flat.filter(t => t.id !== id), S.tasks[id]];
      const last = g.tasks.filter(t => t.id !== id).at(-1), after = last && shown[shown.findIndex(t => t.id === last.id) + 1];
      reorder(id, shown, before || (after?.id === id ? shown[shown.findIndex(t => t.id === id) + 1]?.id : after?.id) || null);
    };
    if (drag) onZone(key, drop);
    const step = (id, d) => { const i = g.tasks.findIndex(t => t.id === id), j = i + d; if (j < 0 || j >= g.tasks.length) return; drop(id, d < 0 ? g.tasks[j].id : g.tasks[j + 1]?.id || null); };
    return html`<section key=${g.key} class="group ${g.cls || ''}" style=${g.color ? tint(g.color) : ''} data-zone=${drag ? key : undefined}>
      ${g.label && html`<h3 class=${g.tone || ''}>${g.art}${g.color && html`<${Dot} color=${g.color} />`}${g.label}<small>${g.tasks.length}</small></h3>`}
      <ul>${g.tasks.map(t => html`<${TaskRow} key=${t.id} t=${t} compact=${compact} day=${g.day} drag=${drag && { step }} />`)}</ul>
      ${!g.tasks.length && html`<p class="hint">${g.empty || 'Drop something here'}</p>`}</section>`;
  })}${tail}</div>`;
}

/** ปุ่มเพิ่มเรื่อง เปิดป๊อปอัพ */
export const AddRow = x => html`<button class="plantrow" onClick=${() => newTask(x)}><${Icon} n="plus" s=${20} />Plant something new</button>`;

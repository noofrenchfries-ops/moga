import { away } from '../core/world.js';
import { html } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI, addTask, updateTask, removeTask, saveEntity, byName, catChoices, closeToast } from '../core/store.js';
import { quickParse } from '../core/quickparse.js';
import { COLORS, STATUS, PRIORITY, tint } from '../core/config.js';
import { fmtShort, dayOf, addDays } from '../core/dates.js';
import { HATS } from './hats.js';
import { Dialog, Seg, Snail } from './ui.js';
import { Select, DatePick, TimePick, dot } from './pop.js';
import { Icon } from './icons.js';
import { Cute } from './cute.js';
import { Kinds, KIND7, openKind } from './kinds.js';
import { CatBadges, CAT_ICONS, iconOf } from './cats.js';
import { DecorIcon } from './Garden.js';

const close = () => setUI({ editor: null }), goals = () => byName('goals').filter(g => g.kind !== 'be');

/** ฟอร์มงาน: งานเดิมบันทึกเองทุกครั้งที่แก้, งานใหม่รอกดเพิ่ม */
export function Editor() {
  const { id, draft } = S.ui.editor, saved = id ? S.tasks[id] : draft;
  const [text, setText] = useState({}), timer = useRef(), pending = useRef({}), own = useRef(new Set()), [grown, setGrown] = useState(0);
  const flush = () => { clearTimeout(timer.current); const p = pending.current; pending.current = {}; if (id && S.tasks[id] && Object.keys(p).length) updateTask(id, p); };
  useEffect(() => { addEventListener('pagehide', flush); return () => { removeEventListener('pagehide', flush); flush(); }; }, []);
  useEffect(() => { if (id && !S.tasks[id]) close(); });
  if (!saved) return null;
  // เรื่องใหม่: พิมพ์ "ดูหนัง พรุ่งนี้ 19:00 #พักผ่อน" ได้ แต่ถ้ากดเลือกเองแล้ว ใช้ค่าที่เลือก
  const read = id ? {} : quickParse(draft.title, catChoices(), goals()), heard = Object.fromEntries(Object.entries(read).filter(([k]) => k !== 'title' && !own.current.has(k)));
  const v = { ...saved, ...heard, ...text };
  const set = patch => { if (id) return updateTask(id, patch); Object.keys(patch).forEach(k => own.current.add(k)); setUI({ editor: { ...S.ui.editor, draft: { ...draft, ...patch } } }); };
  const type = (k, x) => {
    if (!id) return set({ [k]: x });
    setText({ ...text, [k]: x });
    if (k === 'title' && !x.trim()) { delete pending.current.title; return; }
    pending.current[k] = x; clearTimeout(timer.current); timer.current = setTimeout(flush, 450);
  };
  const submit = e => { e.preventDefault(); if (id) return shut(); if (plant()) close(); else document.getElementById('t-title').focus(); };
  const plant = () => addTask({ ...v, title: Object.keys(heard).length ? read.title : draft.title }), another = () => { if (!plant()) return; setGrown(grown + 1); own.current = new Set(); setUI({ editor: { ...S.ui.editor, draft: { ...draft, title: '', notes: '', time: '' } } }); document.getElementById('t-title').focus(); };
  const shut = () => { flush(); close(); };
  const start = x => set(x && v.due && x > v.due ? { start: x, due: x } : { start: x });
  const due = x => set(x && v.start && x < v.start ? { due: x, start: x } : { due: x });
  const pickOrNew = (kind, field) => x => x === '+' ? setUI({ entity: { kind, field } }) : set({ [field]: x });
  const [more, setMore] = useState(!!id && !!(v.notes || v.start || v.goalId)), tomorrow = addDays(S.day, 1), other = v.due && v.due !== S.day && v.due !== tomorrow;
  const Day = (d, name) => html`<button type="button" class="pill ${v.due === d ? 'on' : ''}" aria-pressed=${v.due === d} onClick=${() => due(d)}>${name}</button>`;
  return html`<${Dialog} label=${id ? 'Edit' : 'Something new'} cls="sheet ${id ? '' : 'fresh tall7'} ${S.ui.editor.swap ? 'swap7' : ''}" close=${shut}><form onSubmit=${submit}>
    <header><h2>${id ? 'Edit' : 'Something new'}</h2>${id && html`<span>${S.saving || Object.keys(pending.current).length ? 'Saving…' : 'Saved'}</span>`}${grown > 0 && html`<span role="status">${`${grown} planted`}</span>`}<button type="button" class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    <div class="fields">${!id && !draft.goalId && html`<${Kinds} at="once" name=${draft.title} />`}
      <textarea id="t-title" ref=${el => { if (el && !id && !el.dataset.f) { el.dataset.f = 1; setTimeout(() => el.focus(), 60); } }} class="title" rows="1" maxlength="200" placeholder="What are we planting today?" aria-label="Name" value=${v.title} onInput=${e => type('title', e.target.value.replace(/\n/g, ' '))}
        onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); submit(e); } }}></textarea>
      ${id && !v.title.trim() && html`<p class="hint warn">Add a name. The old one is kept until you do.</p>`}
      <div class="fl">Category<${CatBadges} value=${v.categoryId} on=${categoryId => set({ categoryId })} onNew=${() => setUI({ entity: { kind: 'categories', field: 'categoryId' } })} /></div>
      <div class="fl">When<div class="when">${Day(S.day, 'Today')}${Day(tomorrow, 'Tomorrow')}<${DatePick} id="t-due" cls="pill ${other ? '' : 'off'}" label="Date" value=${v.due} text=${other ? '' : 'Pick a date'} on=${due} />${Day('', 'No date')}${v.due && html`<${TimePick} id="t-time" cls="pill" label="Time" value=${v.time || ''} on=${time => set({ time })} />`}</div></div>
      <div class="two"><div class="fl">How important<${Seg} label="How important" cls="prio" value=${v.priority} options=${Object.entries(PRIORITY).reverse()} on=${x => set({ priority: x })} /></div>
        ${id && html`<div class="fl">How far along<${Seg} label="How far along" cls="status" value=${v.status} options=${Object.entries(STATUS)} on=${x => set({ status: x })} /></div>`}</div>
      ${id && v.status !== 'done' && html`<div class="fl move7">Not a one-time thing? Move it to<div>${['habit', 'goal', 'be', 'idea'].map(k => html`<button type="button" key=${k} class="btn soft mini" onClick=${() => { flush(); openKind(k, v.title.trim() || saved.title, { task: id, notes: v.notes }); }}><${Cute} n=${KIND7[k][2]} s=${22} />${k === 'habit' ? 'Habit' : k === 'idea' ? 'Idea' : KIND7[k][0]}</button>`)}</div></div>`}
      <button type="button" class="moreopt" aria-expanded=${more} onClick=${() => setMore(!more)}><${Icon} n=${more ? 'x' : 'plus'} s=${17} />${more ? 'Fewer options' : 'Details and goal'}</button>
      ${more && html`<label>Details<textarea id="t-notes" rows="3" maxlength="5000" placeholder="Notes or smaller steps" value=${v.notes} onInput=${e => type('notes', e.target.value)}></textarea></label>
      <div class="two"><div class="fl">Start date<${DatePick} id="t-start" label="Start date" none="No start" value=${v.start} on=${start} /></div></div>
      <label>Part of a goal<${Select} id="t-goal" cls="field" label="Goal" empty="Just by itself" value=${v.goalId || ''} options=${[...goals().map(g => [g.id, `${g.name} (${g.year})`, dot(g.color)]), ['+', 'New goal…']]} on=${pickOrNew('goals', 'goalId')} /></label>`}
      ${!id && v.goalId && !more && S.goals[v.goalId] && html`<p class="hint">A step towards ${S.goals[v.goalId].name}</p>`}
      ${id && html`<p class="hint">Created ${fmtShort(dayOf(v.createdAt))}${v.completedAt ? ` · Bloomed ${fmtShort(dayOf(v.completedAt))} (+${v.xp} XP)` : ''}</p>`}
    </div>
    <footer>${id ? html`<button type="button" class="btn danger" onClick=${() => removeTask(id)}><${Icon} n="trash" s=${18} />Delete</button><button class="btn">Done</button>`
      : html`<button type="button" class="btn soft" disabled=${!v.title.trim()} onClick=${another}><${Icon} n="plus" s=${18} />Plant and add another</button><button class="btn ${v.title.trim() ? '' : 'dim'}"><${Icon} n="sprout" s=${19} />Plant it</button>`}</footer>
  </form></${Dialog}>`;
}

export function EntityDialog() {
  const { kind, id, field } = S.ui.entity, old = S[kind][id], word = kind === 'categories' ? 'category' : 'goal';
  const [x, setX] = useState({ name: old?.name || '', color: old?.color || Object.keys(COLORS)[byName(kind).length % 10], icon: old ? iconOf(old) : 'flower' });
  const name = x.name.trim(), dup = byName(kind).some(c => c.id !== id && c.name.toLowerCase() === name.toLowerCase());
  const shut = () => setUI({ entity: null });
  const submit = e => {
    e.preventDefault();
    if (!name || dup) return;
    const doc = saveEntity(kind, { ...(id && { id }), name, color: x.color, ...(kind === 'categories' ? { icon: x.icon } : !id && { why: '', by: '', year: S.day.slice(0, 4), achievedAt: null }) }), ed = S.ui.editor;
    if (field && ed) { if (ed.id) updateTask(ed.id, { [field]: doc.id }); else setUI({ editor: { draft: { ...ed.draft, [field]: doc.id } } }); }
    shut();
  };
  return html`<${Dialog} label=${word} cls="card" close=${shut}><form onSubmit=${submit}>
    <h2>${id ? `Edit ${word}` : `New ${word}`}</h2>
    <label>Name<input id="e-name" autofocus maxlength="40" autocomplete="off" value=${x.name} onInput=${e => setX({ ...x, name: e.target.value })} /></label>
    ${dup && html`<p class="hint warn">There is already a ${word} with this name</p>`}
    <div class="fl">Color<div class="swatches" role="group" aria-label="Choose a color">${Object.entries(COLORS).map(([k, c]) => html`<button type="button" style=${tint(k)} aria-label=${c[2]} title=${c[2]} aria-pressed=${k === x.color} onClick=${() => setX({ ...x, color: k })}>${k === x.color && html`<${Icon} n="check" />`}</button>`)}</div></div>
    ${kind === 'categories' && html`<div class="fl">Picture<div class="pics" style=${tint(x.color)} role="group" aria-label="Choose a picture">${Object.keys(CAT_ICONS).map(k => html`<button type="button" aria-label=${k} aria-pressed=${k === x.icon} onClick=${() => setX({ ...x, icon: k })}><svg viewBox="-19 -18 38 36" width="30" height="30" aria-hidden="true">${CAT_ICONS[k]}</svg></button>`)}</div></div>`}
    <footer><button type="button" class="btn soft" onClick=${shut}>Cancel</button><button class="btn" disabled=${!name || dup}>${id ? 'Save' : 'Create'}</button></footer>
  </form></${Dialog}>`;
}
export function LevelUp() {
  const { level, items } = S.ui.levelUp, shut = () => setUI({ levelUp: null });
  return html`<${Dialog} label="Level up" cls="card level" close=${shut}><h2>You reached level ${level}</h2>
    ${items.length && !away() ? html`<div class="prize">${items.map(d => html`<${DecorIcon} id=${d.id} />`)}</div><p>Unlocked: ${items.map((d, i) => html`${i ? ' ' : ''}<span>${d.name}</span>`)}. Already placed in your garden.</p>` : html`<p>${S.profile.buddy} is proud of you. This garden grows from work you really finished.</p>`}
    <button class="btn" autofocus onClick=${shut}>Keep going</button></${Dialog}>`;
}
export function GiftDialog() {
  const { hat } = S.ui.gift, shut = () => setUI({ gift: null });
  return html`<${Dialog} label="Your gift" cls="card level" close=${shut}><h2>${HATS[hat][0]}!</h2><div class="prize"><svg viewBox="-52 -92 106 98" aria-hidden="true"><ellipse cy="1" rx="46" ry="5" fill="var(--ground)" /><${Snail} x=${0} y=${0} mood="happy" /></svg></div><p>${S.profile.buddy} loves it. Change outfits any time at Moga’s home.</p><button class="btn" autofocus onClick=${shut}>So cute</button></${Dialog}>`;
}
export function Toasts() {
  // popover ทำให้ข้อความอยู่เหนือหน้าต่างEdit task
  const ref = useRef(), list = S.ui.toasts;
  useEffect(() => { const n = ref.current; if (!n.showPopover) return; if (n.matches(':popover-open')) n.hidePopover(); if (list.length) n.showPopover(); }, [list.map(t => t.id).join()]);
  return html`<div class="toasts" ref=${ref} popover="manual" role="status">${list.map(t => html`<div key=${t.id}><span>${t.text}</span>${t.action && html`<button onClick=${() => { t.run(); closeToast(t.id); }}>${t.action}</button>`}<button class="icon" aria-label="Dismiss" onClick=${() => closeToast(t.id)}><${Icon} n="x" s=${16} /></button></div>`)}</div>`;
}

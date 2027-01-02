// รายการ (ซีรีส์ คลิปเดี่ยว) และประเภทคลิปของช่อง: แผงในหน้าคลิป และหน้าต่างแก้ไข
import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { partsOf, clipsIn, savePart, removePart, stageOf, STEPS, SHOW_STATES, HUES } from '../core/clips.js';
import { tint } from '../core/config.js';
import { Seg } from './ui.js';
import { Icon } from './icons.js';
import { Form, Foot, Swatches, open } from './modals.js';

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function Row({ ch, x }) {
  const n = clipsIn(ch, 'show', x.id).length + (+x.past || 0), fin = x.state === 'done', word = x.state === 'open' ? plural(n, 'clip') : !x.total ? plural(n, 'episode') : fin ? plural(x.total, 'episode') : `${Math.min(n, x.total)} of ${x.total} episodes`;
  return html`<li><button onClick=${() => open('part', { ch, k: 'show', id: x.id })}><span><b><${U} t=${x.name} /></b><small>${word}</small>${x.state === 'go' && x.total > 0 && html`<u><i style="width:${Math.min(100, n / x.total * 100)}%"></i></u>`}</span><em class=${fin ? 'fin' : ''}>${SHOW_STATES.find(s => s[0] === x.state)?.[1]}</em></button></li>`;
}
export function Parts({ c, on }) {
  const shows = partsOf(c.id, 'show'), types = partsOf(c.id, 'type'), add = k => () => open('part', { ch: c.id, k }); if (!on && !shows.length && !types.length) return '';
  return html`<section class="panel shp9" style=${tint(c.color)}><header><h2>Shows and types</h2>${!on && html`<em><i class="dot" style="background:var(--c)"></i><${U} t=${c.name} /></em>`}</header>${!shows.length && !types.length && html`<p class="hint">Put clips into a show or a type, and see how far each one has come.</p>`}
    <div><div><h3>Shows<button class="link" onClick=${add('show')}>Add a show</button></h3><ul>${shows.map(x => html`<${Row} key=${x.id} ch=${c.id} x=${x} />`)}</ul></div>
    <div><h3>Types of clip<button class="link" onClick=${add('type')}>Add a type</button></h3><ul class="tys9">${types.map(x => { const n = clipsIn(c.id, 'type', x.id).length; return html`<li key=${x.id} style=${tint(x.color)}><button onClick=${() => open('part', { ch: c.id, k: 'type', id: x.id })}><span><b><${U} t=${x.name} /></b><small><${U} t=${x.look || ''} /></small></span><em>${n || 'Not used yet'}</em></button></li>`; })}</ul></div></div></section>`;
}
/** own = { list, put, del } และ done: เปิดซ้อนบนหน้าต่างแก้ไขช่อง แก้ในร่างของช่องนั้น */
export function PartForm({ ch, k, id, own, done }) {
  const show = k === 'show', l = own?.list || partsOf(ch, k), old = l.find(x => x.id === id), [x, setX] = useState(() => ({ name: '', state: 'go', color: HUES[l.length % HUES.length], look: '', ...old, total: old?.total || '', past: old?.past || '' })), set = p => setX(v => ({ ...v, ...p })), ok = x.name.trim(), num = v => Math.max(0, Math.min(999, parseInt(v, 10) || 0)), inside = old && !own ? clipsIn(ch, k, id) : [];
  const save = () => { if (!ok) return false; const p = show ? { name: ok, total: num(x.total), past: num(x.past), state: x.state } : { name: ok, color: x.color, look: x.look.trim() }; if (own) own.put(p); else savePart(ch, k, p, id); };
  return html`<${Form} title=${show ? old ? 'Edit show' : 'Add a show' : old ? 'Edit type' : 'Add a type'} submit=${save} done=${done}><div class="prt9"><label>${show ? 'Show name' : 'Name of the type'}<input id="pt-name" autofocus=${!old} maxlength="60" autocomplete="off" placeholder=${show ? 'e.g. Secrets of time' : 'e.g. Science'} value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    ${show ? html`<div class="fl">How it is going<${Seg} label="How it is going" value=${x.state} options=${SHOW_STATES} on=${state => set({ state })} /></div><div class="two"><label>How many episodes<input id="pt-total" inputmode="numeric" maxlength="3" autocomplete="off" value=${x.total} onInput=${e => set({ total: e.target.value })} /></label><label>Made before this app<input id="pt-past" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="0" value=${x.past} onInput=${e => set({ past: e.target.value })} /></label></div><p class="hint">Leave empty if there is no end</p>`
    : html`<label>Look and background<input id="pt-look" maxlength="80" autocomplete="off" placeholder="e.g. Night sky, old newspaper" value=${x.look} onInput=${e => set({ look: e.target.value })} /></label><${Swatches} value=${x.color} on=${color => set({ color })} />`}
    ${old && !own && html`<div class="fl">Clips in it${inside.length ? html`<ul class="in9">${inside.map(c => html`<li key=${c.id}><button type="button" onClick=${() => open('clip', { id: c.id })}><span><${U} t=${c.title} /></span><small>${STEPS.find(s => s[0] === stageOf(c))?.[1]}</small></button></li>`)}</ul>` : html`<p class="hint">No clips yet</p>`}</div><button type="button" class="btn soft mini" onClick=${() => open('clip', { ch, ...(show ? { show: id, sort: inside.filter(c => c.type).pop()?.type || '' } : { sort: id }) })}><${Icon} n="plus" s=${16} />${show ? 'New clip in this show' : 'New clip of this type'}</button>`}</div>
    <${Foot} del=${old && (() => own ? own.del() : removePart(ch, k, id))} ok=${ok} label=${old ? 'Save' : 'Add'} done=${done} /></${Form}>`;
}

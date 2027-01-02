// หน้าต่างของคอนเทนต์: คลิป (สคริปต์ แคปชัน แฮชแท็ก ลิงก์) และช่อง
import { html, U } from '../core/i18n.js';
import { useState, useRef } from '../vendor/preact.js';
import { S, setUI, toast, emitPut, newId } from '../core/store.js';
import { STEPS, stageOf, postedIn, setUp, moveClip, hueOf, APPS, HUES, channels, chanOf, kinds, saveClip, removeClip, saveChannel, removeChannel, fullCaption, partsOf, partOf, clipsIn, SHOW_STATES } from '../core/clips.js';
import { fmtMonth, fmtShort } from '../core/dates.js';
import { tint } from '../core/config.js';
import { linkIn } from '../core/vision.js';
import { Form, Foot, Swatches, open } from './modals.js';
import { Dialog } from './ui.js';
import { Select, DatePick, Hints, dot } from './pop.js';
import { Icon } from './icons.js';
import { PartForm } from './shows.js';

const shut = () => setUI({ modal: null });
export async function copyText(text, box) {
  try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement('textarea'); t.value = text; (box || document.body).append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) return toast('Could not copy here'); }
  toast('Copied');
}
/** ปิดด้วย X, Esc หรือแตะข้างนอก = เก็บให้เอง สคริปต์ที่พิมพ์ไว้จะไม่หาย */
export function ClipForm({ id, ch = '', stage = 'idea', plan = '', title = '', script = '', idea = '', show = '', sort = '' }) {
  const old = S.clips[id], one = channels().length === 1 ? channels()[0].id : '', first = old ? { ...old, stage: stageOf(old) } : { title, ch: ch || one, kind: '', show, type: sort, stage, script, caption: '', tags: S.channels[ch || one]?.tags || '', link: '', plan, posted: '', up: {}, idea }, [x, setX] = useState({ ...first }), [miss, setMiss] = useState(false), [past, setPast] = useState(false), box = useRef(), set = p => { setMiss(false); setX(v => ({ ...v, ...p })); };
  // ช่องบทหรือโน้ตเอาออกตามที่เจ้าของขอ เหลือให้เห็นเฉพาะใบที่มีข้อความอยู่แล้ว (เช่นไอเดียหลายบรรทัดที่ทำเป็นคลิป) จะได้ไม่มีอะไรหาย
  const c = S.channels[x.ch], some = [x.title, x.script, x.caption].find(t => t.trim()), dirty = JSON.stringify(x) !== JSON.stringify(first), href = linkIn(x.link);
  const keep = () => { saveClip({ ...x, show: partOf(x, 'show')?.id || '', type: partOf(x, 'type')?.id || '', title: x.title.trim() || some.trim().split('\n')[0].slice(0, 80), kind: x.kind.trim(), tags: x.tags.trim(), link: x.link.trim() }, id); shut(); };
  const close = () => { if (dirty && some) keep(); else shut(); }, send = e => { e.preventDefault(); if (some) return keep(); setMiss(true); document.getElementById('c-title').focus(); };
  const pick = v => { const was = S.channels[x.ch]?.tags || ''; set({ ch: v, show: '', type: '', ...((!x.tags.trim() || x.tags.trim() === was.trim()) && { tags: S.channels[v]?.tags || '' }) }); };
  // รายการที่จบแล้วไม่ขึ้นในเมนู (ยกเว้นคลิปนี้อยู่ในนั้น) กดดูได้ท้ายเมนู
  const Part = (k, label, none) => { const every = c ? partsOf(x.ch, k) : [], l = every.filter(v => past || v.state !== 'done' || v.id === x[k]), hid = every.length - l.length, on = v => set({ [k]: v, ...(k === 'show' && v && !x.type && { type: clipsIn(x.ch, 'show', v).filter(q => partOf(q, 'type')).pop()?.type || '' }) });
    return html`<div class="fl">${label}<${Select} id=${'c-' + k} cls="field" label=${label} empty=${!c ? 'Pick a channel first' : every.length ? none : 'None in this channel'} value=${l.some(v => v.id === x[k]) ? x[k] : ''} options=${l.map(v => [v.id, html`<${U} t=${v.name} />`, k === 'type' ? dot(v.color) : undefined, v.name])} on=${on} more=${hid > 0 && [`Show finished ones (${hid})`, () => setPast(true)]} /></div>`; };
  return html`<${Dialog} label=${old ? 'Edit clip' : 'New clip'} cls="card clipd" close=${close}><form noValidate onSubmit=${send} ref=${box}><header><h2>${old ? 'Edit clip' : 'New clip'}</h2><button type="button" class="icon" aria-label="Close" onClick=${close}><${Icon} n="x" /></button></header>${miss && html`<p class="hint warn" role="alert">Something is still empty. Fill it in first.</p>`}
    <div class="clipf"><div><label>What is the clip about<input id="c-title" autofocus=${!old} maxlength="140" autocomplete="off" placeholder="e.g. A tissue holder worth having" value=${x.title} onInput=${e => set({ title: e.target.value })} /></label>
        <label>Channel<${Select} id="c-ch" cls="field" label="Channel" empty="No channel yet" value=${c ? x.ch : ''} options=${channels().map(v => [v.id, html`<${U} t=${v.name} />`, dot(v.color), v.name])} on=${pick} /></label>
        <div class="two parts9">${Part('show', 'Show name', 'No show')}${Part('type', 'Type of clip', 'No type')}</div>
        <label>Where it is now<${Select} id="c-stage" cls="field" label="Where it is now" value=${x.stage} options=${STEPS.map(([k, n, i]) => [k, n, html`<${Icon} n=${i} s=${17} />`])} on=${stage => set({ stage })} /></label>
        ${x.stage === 'posted' ? html`<label>Posted on<${DatePick} id="c-posted" label="Posted on" need=${true} value=${x.posted || S.day} on=${posted => set({ posted })} /></label>` : html`<label>Plan to post on<${DatePick} id="c-plan" label="Plan to post on" none="No date" value=${x.plan} on=${plan => set({ plan })} /></label>`}
        ${first.kind && html`<label>Style of clip (optional)<input id="c-kind" maxlength="40" autocomplete="off" placeholder="e.g. Review, tips, story" value=${x.kind} onInput=${e => set({ kind: e.target.value })} /></label><${Hints} list=${kinds()} value=${x.kind} on=${kind => set({ kind })} />`}
        ${x.stage === 'posted' && html`<label>Link to the clip<input id="c-link" type="url" inputmode="url" maxlength="600" autocomplete="off" placeholder="https://" value=${x.link} onInput=${e => set({ link: e.target.value })} /></label>${href && html`<a class="link" href=${href} target="_blank" rel="noopener noreferrer">Open the clip</a>`}`}</div>
      <div>${first.script && html`<label>Script or notes<textarea id="c-script" rows="7" maxlength="12000" placeholder="Opening line, what to say, shots to take" value=${x.script} onInput=${e => set({ script: e.target.value })}></textarea></label>`}
        <label>Caption<textarea id="c-cap" rows=${first.script ? 4 : 8} maxlength="5000" value=${x.caption} onInput=${e => set({ caption: e.target.value })}></textarea></label>
        <label>Hashtags<textarea id="c-tags" rows="2" maxlength="1000" placeholder="#example" value=${x.tags} onInput=${e => set({ tags: e.target.value })}></textarea></label>
        <button type="button" class="btn soft copy10" disabled=${!fullCaption(x)} onClick=${() => copyText(fullCaption(x), box.current)}><${Icon} n="copy" s=${17} />Copy caption and hashtags</button></div></div>
    <${Foot} del=${old && (() => removeClip(id))} ok=${some} label=${old ? 'Save' : 'Add'} /></form></${Dialog}>`;
}
/** ทุกอย่างของช่องอยู่ที่นี่ รวมรายการและประเภทคลิป แก้ในร่างก่อน กดบันทึกหรือปิดด้วยการแตะข้างนอกจึงเก็บ กดยกเลิก = ทิ้งทั้งหมด */
export function ChannelForm({ id }) {
  const old = S.channels[id], [first] = useState(() => ({ name: '', apps: [], tags: '', color: HUES[channels().length % HUES.length], shows: [], types: [], ...old })), [x, setX] = useState(first), [pen, setPen] = useState(null), set = p => setX(v => ({ ...v, ...p })), ok = x.name.trim(), dirty = JSON.stringify(x) !== JSON.stringify(first);
  const save = () => { if (!ok) return false; const c = saveChannel({ name: ok, apps: APPS.filter(a => x.apps.includes(a)), tags: x.tags.trim(), color: x.color, shows: x.shows, types: x.types }, id); if (!old) setUI({ chan: c.id }); if (old && ['shows', 'types'].some(k => (old[k] || []).some(v => !x[k].some(w => w.id === v.id)))) toast('Removed. Its clips are still here.', 'Undo', () => S.channels[id] && emitPut('channels', old)); };
  const drop = (k, v) => set({ [k]: x[k].filter(w => w.id !== v) }), own = pen && { list: x[pen.k + 's'], put: p => { const k = pen.k + 's', v = { id: pen.id || newId(), ...x[k].find(w => w.id === pen.id), ...p }; set({ [k]: pen.id ? x[k].map(w => w.id === pen.id ? v : w) : [...x[k], v] }); }, del: () => drop(pen.k + 's', pen.id) };
  const List = (k, label, add, hint) => html`<div class="fl"><span class="hd9">${label}<button type="button" class="link" onClick=${() => setPen({ k: k.slice(0, -1) })}><${Icon} n="plus" s=${15} />${add}</button></span><ul class="lst9 ${k}">${x[k].map(v => html`<li key=${v.id} style=${v.color && tint(v.color)}><button type="button" class="body" onClick=${() => setPen({ k: k.slice(0, -1), id: v.id })}>${k === 'types' && html`<i class="dot"></i>`}<b><${U} t=${v.name} /></b>${k === 'shows' && html`<small>${SHOW_STATES.find(s => s[0] === v.state)?.[1]}</small>`}</button><button type="button" class="icon" aria-label="Delete" title="Delete" onClick=${() => drop(k, v.id)}><${Icon} n="x" s=${16} /></button></li>`)}${!x[k].length && html`<li class="non9">${hint}</li>`}</ul></div>`;
  return html`<${Form} title=${old ? 'Edit channel' : 'A new channel'} cls="chnd9" submit=${save} close=${() => { if (dirty && ok) save(); shut(); }}><div class="clipf"><div><label>Channel name<input id="h-name" autofocus=${!old} maxlength="60" autocomplete="off" placeholder="e.g. My review corner" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
      <div class="fl">Where it is posted<div class="when">${APPS.map(a => html`<button type="button" key=${a} class="pill ${x.apps.includes(a) ? 'on' : ''}" aria-pressed=${x.apps.includes(a)} onClick=${() => set({ apps: x.apps.includes(a) ? x.apps.filter(v => v !== a) : [...x.apps, a] })}><${U} t=${a} /></button>`)}</div></div>
      <label>Hashtags it always uses<textarea id="h-tags" rows="2" maxlength="1000" placeholder="Filled in for every new clip" value=${x.tags} onInput=${e => set({ tags: e.target.value })}></textarea></label><${Swatches} value=${x.color} on=${color => set({ color })} /></div>
    <div>${List('shows', 'Shows', 'Add a show', 'A series or single clips')}${List('types', 'Types of clip', 'Add a type', 'e.g. Science')}</div></div>
    <${Foot} del=${old && (() => { if (S.ui.chan === id) setUI({ chan: '' }); removeChannel(id); })} ok=${ok} label=${old ? 'Save' : 'Add'} /></${Form}>${pen && html`<${PartForm} key=${pen.k + pen.id} k=${pen.k} id=${pen.id} own=${own} done=${() => setPen(null)} />`}`;
}
/** คลังคลิปที่โพสต์แล้ว: ดูย้อนหลังรายเดือน แยกช่องได้ */
export function Archive({ ch = '' }) {
  const [on, setOn] = useState(ch), [m, setM] = useState(''), every = postedIn(on), months = [...new Set(every.map(c => c.posted.slice(0, 7)))], at = months.includes(m) ? m : '', box = useRef(), link = c => linkIn(c.link || '');
  return html`<${Dialog} label="Clip archive" cls="card jobw arch10" close=${shut}><div ref=${box}><header><div><h2>Clip archive</h2><p>${every.length ? `${every.length} clips posted` : 'Nothing posted yet'}</p></div><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    <div class="mon9"><${Select} id="ar-ch" label="Channel" empty="All channels" value=${on} options=${channels().map(v => [v.id, html`<${U} t=${v.name} />`, dot(v.color), v.name])} on=${setOn} />${months.length > 1 && html`<${Select} id="ar-m" label="Month" empty="All months" value=${at} options=${months.map(x => [x, fmtMonth(x + '-01')])} on=${setM} />`}</div>
    ${every.length ? html`<div class="arl10">${(at ? [at] : months).map(x => { const l = every.filter(c => c.posted.startsWith(x)); return html`<section key=${x}><h3>${fmtMonth(x + '-01')}<small>${`${l.length} clips posted`}</small></h3><ul>${l.map(c => { const v = chanOf(c), apps = v?.apps || []; return html`<li key=${c.id} style=${tint(hueOf(c))}><button class="body" onClick=${() => open('clip', { id: c.id })}><b><${U} t=${c.title} /></b><small>${v && html`<em><${U} t=${v.name} /></em>`}${partOf(c, 'show') && html`<span><${U} t=${partOf(c, 'show').name} /></span>`}<span>${fmtShort(c.posted)}</span></small></button>
        <span class="act10">${link(c) && html`<a class="icon" href=${link(c)} target="_blank" rel="noopener noreferrer" aria-label="Open the clip" title="Open the clip"><${Icon} n="next" s=${17} /></a>`}${fullCaption(c) && html`<button class="icon" aria-label="Copy caption and hashtags" title="Copy caption and hashtags" onClick=${() => copyText(fullCaption(c), box.current)}><${Icon} n="copy" s=${17} /></button>`}<button class="link" onClick=${() => moveClip(c.id, 'ready')}>Undo posted</button></span>
        ${apps.length > 1 && html`<div class="ups10" role="group" aria-label="Posted where">${apps.map(a => html`<button key=${a} role="checkbox" aria-checked=${!!c.up?.[a]} onClick=${() => setUp(c, a)}>${c.up?.[a] && html`<${Icon} n="check" s=${14} />`}<${U} t=${a} /></button>`)}</div>`}</li>`; })}</ul></section>`; })}</div>` : html`<p class="hint">Clips you tick as posted are kept here</p>`}</div></${Dialog}>`;
}

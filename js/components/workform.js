// หน้าต่างของเรือนกระจก: งาน ที่ทำงาน หน้าที่ และงานที่เสร็จแล้ว
import { html, U, tr } from '../core/i18n.js';
import { useState, useRef } from '../vendor/preact.js';
import { S, setUI, newId, toast } from '../core/store.js';
import { pickedOn, leftover, carry, patchWork, tomorrow, doneOn, shutDoor, openProjects, projOf, saveProject, removeProject, finishProject, projects, CATS, job, jobs, pastJobs, catsOf, hueOf, saveJob, changeJob, saveWork, removeWork, doneWork, finish } from '../core/work.js';
import { fmtMonth, fmtShort, dayOf } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Form, Foot, open } from './modals.js';
import { Dialog, Seg } from './ui.js';
import { Select, DatePick, dot } from './pop.js';
import { Icon } from './icons.js';

const shut = () => setUI({ modal: null }), lines = t => t.split('\n').map(x => x.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '').trim()).filter(Boolean);

function Steps({ list, on }) {
  const box = useRef(), focus = i => requestAnimationFrame(() => box.current?.querySelectorAll('input')[i]?.focus());
  const put = (i, t) => on(list.map((s, n) => n === i ? { ...s, t } : s)), add = (i, texts = ['']) => { on([...list.slice(0, i), ...texts.map(t => ({ id: newId(), t, ok: false })), ...list.slice(i)]); focus(i + texts.length - 1); };
  return html`<div class="fl">Small steps (optional)<div class="stepw" ref=${box}>${list.map((s, i) => html`<span key=${s.id}><i>${i + 1}</i><input maxlength="120" autocomplete="off" aria-label="${`Step ${i + 1}`}" value=${s.t} onInput=${e => put(i, e.target.value)}
      onKeyDown=${e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); add(i + 1); } if (e.key === 'Backspace' && !s.t) { e.preventDefault(); on(list.filter((_, n) => n !== i)); focus(Math.max(0, i - 1)); } }}
      onPaste=${e => { const l = lines(e.clipboardData.getData('text')); if (l.length > 1) { e.preventDefault(); add(i + 1, l); } }} /><button type="button" class="icon" aria-label="Remove this step" onClick=${() => on(list.filter((_, n) => n !== i))}><${Icon} n="x" s=${16} /></button></span>`)}
    <button type="button" class="link" onClick=${() => add(list.length)}><${Icon} n="plus" s=${16} />Add a small step</button></div></div>`;
}
export function WorkForm({ id, proj = '', day = '' }) {
  const old = S.work[id], j = old ? S.jobs[old.job] : job(), [x, setX] = useState(() => ({ title: '', cat: S.ui.lastCat || '', star: false, due: '', steps: [], note: '', wait: null, proj, day, ...old })), big = openProjects(j), set = p => setX(v => ({ ...v, ...p })), ok = x.title.trim();
  const cats = [...new Set([...catsOf(j), ...(x.cat ? [x.cat] : [])])];
  const save = () => { if (!ok) return false; S.ui.lastCat = x.cat; saveWork({ ...x, title: ok, note: x.note.trim(), steps: x.steps.map(s => ({ ...s, t: s.t.trim() })).filter(s => s.t), wait: x.wait && { ...x.wait, who: x.wait.who.trim() }, ...(x.wait && { day: '' }) }, id); };
  return html`<${Form} title=${old ? 'Edit work' : 'Add work'} submit=${save}><label>What needs doing<input id="w-title" autofocus maxlength="140" autocomplete="off" placeholder="e.g. Ask for a pipe quote" value=${x.title} onInput=${e => set({ title: e.target.value })} /></label>
    <div class="two"><label>Kind of work<${Select} id="w-cat" cls="field" label="Kind of work" empty="No kind" value=${x.cat} options=${cats.map(c => [c, c, dot(hueOf(j, c))])} on=${cat => set({ cat })} /></label><label>Hand in by<${DatePick} id="w-due" label="Hand in by" none="No date" value=${x.due} on=${due => set({ due })} /></label></div>
    <div class="when"><button type="button" class="pill ${x.star ? 'on' : ''}" aria-pressed=${x.star} onClick=${() => set({ star: !x.star })}><${Icon} n="star" s=${17} />Matters most</button><button type="button" class="pill ${x.wait ? 'on' : ''}" aria-pressed=${!!x.wait} onClick=${() => set({ wait: x.wait ? null : old?.wait || { who: '', since: S.day } })}><${Icon} n="clock" s=${17} />Waiting for someone</button></div>
    ${x.wait && html`<label>Waiting for<input id="w-who" maxlength="60" autocomplete="off" placeholder="e.g. The supplier" value=${x.wait.who} onInput=${e => set({ wait: { ...x.wait, who: e.target.value } })} /></label>`}
    ${big.length > 0 && html`<label>Part of a project<${Select} id="w-proj" cls="field" label="Part of a project" empty="On its own" value=${projOf(x) ? x.proj : ''} options=${big.map(p => [p.id, html`<${U} t=${p.name} />`, '', p.name])} on=${v => set({ proj: v })} /></label>`}
    <${Steps} list=${x.steps} on=${steps => set({ steps })} /><label>Note (optional)<textarea id="w-note" rows="2" maxlength="2000" value=${x.note} onInput=${e => set({ note: e.target.value })}></textarea></label>
    <${Foot} del=${old && (() => removeWork(id))} ok=${ok} label=${old ? 'Save' : 'Add'} /></${Form}>`;
}
/** โปรเจกต์ใหญ่ ใช้เวลานาน มีช่วงรออนุมัติ */
export function ProjectForm({ id }) {
  const old = S.workproj[id], [x, setX] = useState(() => ({ name: '', due: '', note: '', rest: false, wait: null, ...old })), set = p => setX(v => ({ ...v, ...p })), ok = x.name.trim(), now = x.wait ? 'wait' : x.rest ? 'rest' : 'go';
  const to = v => set({ rest: v === 'rest', wait: v === 'wait' ? x.wait || old?.wait || { who: '', since: S.day } : null });
  return html`<${Form} title=${old ? 'Edit project' : 'A big project'} submit=${() => ok ? void saveProject({ name: ok, due: x.due, note: x.note.trim(), rest: x.rest, wait: x.wait && { ...x.wait, who: x.wait.who.trim() } }, id) : false}><label>Project name<input id="p-name" autofocus maxlength="120" autocomplete="off" placeholder="e.g. A new product under our brand" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <div class="fl">Where it is now<${Seg} label="Where it is now" value=${now} options=${[['go', 'Moving'], ['wait', 'Waiting for approval'], ['rest', 'On hold']]} on=${to} /></div>
    ${x.wait && html`<div class="two"><label>Who approves<input id="p-who" maxlength="60" autocomplete="off" placeholder="e.g. My manager" value=${x.wait.who} onInput=${e => set({ wait: { ...x.wait, who: e.target.value } })} /></label><label>Sent on<${DatePick} id="p-since" label="Sent on" need=${true} value=${x.wait.since} on=${since => set({ wait: { ...x.wait, since } })} /></label></div>`}
    <label>Aim to finish by<${DatePick} id="p-due" label="Aim to finish by" none="No date" value=${x.due} on=${due => set({ due })} /></label>
    <label>Note (optional)<textarea id="p-note" rows="3" maxlength="3000" value=${x.note} onInput=${e => set({ note: e.target.value })}></textarea></label>
    ${old && html`<button type="button" class="btn soft doneP" onClick=${() => { shut(); finishProject(old, true); }}><${Icon} n="check" s=${18} />The whole project is finished</button>`}<${Foot} del=${old && (() => removeProject(id))} ok=${ok} label=${old ? 'Save' : 'Start'} /></${Form}>`;
}
/** เลิกงาน: ทบทวนสั้น ๆ เลือกว่าเรื่องที่ไม่เสร็จจะยกไปไหม แล้วปิดประตู */
export function Leave() {
  const j = job(), did = doneOn(j), left = [...pickedOn(j).filter(w => !w.doneAt), ...leftover(j)], [keep, setKeep] = useState({});
  const go = () => { left.forEach(w => keep[w.id] ? patchWork(w.id, { day: '' }) : carry(w, tomorrow())); shut(); shutDoor(true); scrollTo({ top: 0, behavior: 'smooth' }); };
  return html`<${Dialog} label="Leave work" cls="card jobw leave9" close=${shut}><header><div><h2>Leave work</h2><p>${did.length ? `${did.length} pieces done today` : 'A slow day is fine too'}</p></div><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    ${did.length > 0 && html`<ul class="did9">${did.map(w => html`<li key=${w.id}><${Icon} n="check" s=${16} /><span><${U} t=${w.title} /></span></li>`)}</ul>`}
    ${left.length > 0 && html`<h3>Not finished. Carry it on?</h3><ul class="ask9">${left.map(w => html`<li key=${w.id}><b><${U} t=${w.title} /></b><${Seg} label="Carry on" value=${keep[w.id] ? 'later' : 'next'} options=${[['next', 'Tomorrow'], ['later', 'Keep for later']]} on=${v => setKeep({ ...keep, [w.id]: v === 'later' })} /></li>`)}</ul>`}
    <footer><button class="btn soft" onClick=${shut}>Stay a bit</button><button class="btn" autofocus onClick=${go}><${Icon} n="moon" s=${18} />Lights off</button></footer></${Dialog}>`;
}
/** ข้อมูลที่ทำงาน: วางหน้าที่ทีเดียวหลายบรรทัดได้ */
export function JobForm({ id, fresh }) {
  const old = fresh ? null : S.jobs[id] || job(), had = catsOf(old), [x, setX] = useState({ name: old?.name || '', role: old?.role || '', duties: (old?.duties || []).join('\n'), cats: had.map(tr).join('\n') }), set = p => setX({ ...x, ...p }), ok = x.name.trim() || x.role.trim();
  const save = () => { if (!ok) return false; const cats = [...new Set(lines(x.cats).map(c => had.find(h => tr(h) === c) || c))], p = { name: x.name.trim(), role: x.role.trim(), duties: lines(x.duties), cats: cats.join() === CATS.join() ? [] : cats }; if (fresh) changeJob(p); else saveJob({ ...old, ...p }); };
  return html`<${Form} title=${fresh ? 'A new workplace' : 'My workplace'} submit=${save}>${fresh && html`<p class="hint">Everything from the old place is kept, finished or not. You can open it any time.</p>`}
    <div class="two"><label>Workplace<input id="j-name" autofocus maxlength="80" autocomplete="off" placeholder="Company or team" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label><label>My role<input id="j-role" maxlength="80" autocomplete="off" placeholder="e.g. Product marketing" value=${x.role} onInput=${e => set({ role: e.target.value })} /></label></div>
    <label>What I look after, one per line<textarea id="j-duties" rows="6" maxlength="6000" placeholder="You can paste a whole list" value=${x.duties} onInput=${e => set({ duties: e.target.value })}></textarea></label>
    <label>Kinds of work, one per line<textarea id="j-cats" rows="4" maxlength="800" value=${x.cats} onInput=${e => set({ cats: e.target.value })}></textarea></label><${Foot} ok=${ok} label=${fresh ? 'Start here' : 'Save'} /></${Form}>`;
}
export function JobCard({ id }) {
  const j = S.jobs[id] || job(), past = pastJobs().filter(p => p.id !== j?.id), now = j && !j.until;
  return html`<${Dialog} label="What I look after" cls="card jobw" close=${shut}><header><h2>What I look after</h2><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    ${j && (j.name || j.role) && html`<p class="who9"><b><${U} t=${j.role || j.name} /></b>${j.role && j.name && html`<span><${U} t=${j.name} /></span>`}</p>`}
    ${j?.duties?.length ? html`<ol class="duty9">${j.duties.map((d, i) => html`<li key=${i}><${U} t=${d} /></li>`)}</ol>` : html`<p class="hint">Nothing here yet. Paste your job description and it becomes a list.</p>`}
    ${past.length > 0 && html`<h3>Past workplaces</h3><ul class="past9">${past.map(p => html`<li key=${p.id}><button onClick=${() => setUI({ oldJob: p.id, modal: null })}><span><b><${U} t=${p.name || p.role} /></b><small>${`${fmtShort(p.since)} ${p.since.slice(0, 4)} – ${fmtShort(p.until)} ${p.until.slice(0, 4)}`}</small></span><${Icon} n="right" s=${18} /></button></li>`)}</ul>`}
    <footer>${now && html`<button class="btn soft first" onClick=${() => open('job', { fresh: true, id: 'new' })}>I have a new job</button>`}<button class="btn" onClick=${() => open('job', { id: j?.id })}><${Icon} n="edit" s=${17} />${j ? 'Edit' : 'Fill it in'}</button></footer></${Dialog}>`;
}
/** งานที่เสร็จ รายเดือน คัดลอกไปทำรายงานหรือประเมินผลงานได้ */
export function DoneWork({ id }) {
  const j = S.jobs[id] || job(), list = [...projects(j).filter(p => p.doneAt).map(p => ({ ...p, title: p.name, big: true })), ...doneWork(j)].sort((a, b) => b.doneAt - a.doneAt), months = [...new Set(list.map(w => dayOf(w.doneAt).slice(0, 7)))], [m, setM] = useState(months[0] || ''), at = months.includes(m) ? m : months[0], l = list.filter(w => dayOf(w.doneAt).startsWith(at)), box = useRef();
  const copy = async () => { const text = `${fmtMonth(at + '-01')}\n${l.map(w => `- ${w.big ? `[${tr('Project')}] ` : ''}${w.title}${w.cat ? ` (${tr(w.cat)})` : ''}`).join('\n')}`; try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement('textarea'); t.value = text; box.current.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) return toast('Could not copy here'); } toast('Copied'); };
  return html`<${Dialog} label="Finished work" cls="card jobw" close=${shut}><div ref=${box}><header><h2>Finished work</h2><button class="icon" aria-label="Close" onClick=${shut}><${Icon} n="x" /></button></header>
    ${at ? html`<div class="mon9"><${Select} id="w-month" label="Month" value=${at} options=${months.map(x => [x, fmtMonth(x + '-01')])} on=${setM} /><small>${`${l.length} pieces finished`}</small><button class="btn soft mini" onClick=${copy}>Copy as text</button></div>
      <ul class="fin9">${l.map(w => html`<li key=${w.id}><i class="dot" style=${tint(hueOf(j, w.cat))}></i><span><b><${U} t=${w.title} /></b><small>${w.big && html`<em class="big9p">Project</em> `}${w.cat && html`<${U} t=${tr(w.cat)} /> · `}${fmtShort(dayOf(w.doneAt))}</small></span>${!j.until && html`<button class="link" onClick=${() => (w.big ? finishProject : finish)(w, false)}>Not done yet</button>`}</li>`)}</ul>` : html`<p class="hint">Finished work will be kept here, month by month.</p>`}</div></${Dialog}>`;
}

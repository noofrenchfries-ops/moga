// เรือนกระจก: งานประจำ แยกจากชีวิตส่วนตัวทั้งหมด
import { away } from '../core/world.js';
import { kit } from '../core/kit.js';
import { html, U, tr } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { job, openWork, doneWork, pickedOn, waitingAll, waited, followed, leftover, carry, tomorrow, openProjects, projOf, worksIn, projects, isShut, shutDoor, doneOn, works, hueOf, catsOf, patchWork, finish, tickStep, backTo } from '../core/work.js';
import { fmtShort, relDay } from '../core/dates.js';
import { tint, colorOf } from '../core/config.js';
import { burst } from '../core/play.js';
import { open } from '../components/modals.js';
import { Select, dot } from '../components/pop.js';
import { Icon } from '../components/icons.js';

const edit = w => open('work', { id: w.id });
const Due = ({ w }) => w.due && !w.doneAt ? html`<em class="due9 ${w.due < S.day ? 'late' : w.due === S.day ? 'now' : ''}">${w.due < S.day ? `Since ${fmtShort(w.due)}` : relDay(w.due)}</em>` : '';
const Meta = ({ w, j, flat }) => { const n = w.steps.length, ok = w.steps.filter(s => s.ok).length; return (w.cat || n > 0 || w.note || projOf(w)) && html`<small>${[projOf(w) && !flat && html`<span class="in9p"><${Icon} n="flag" s=${14} /><${U} t=${projOf(w).name} /></span>`, w.cat && html`<span><i class="dot" style=${tint(hueOf(j, w.cat))}></i><${U} t=${tr(w.cat)} /></span>`, n > 0 && html`<span>${`${ok}/${n} small steps`}</span>`, w.note && html`<span class="nt9"><${U} t=${w.note} /></span>`].filter(Boolean)}</small>`; };
const Tick = ({ w, j }) => html`<button class="tick9" role="checkbox" aria-checked=${!!w.doneAt} aria-label="Done: ${w.title}" style=${tint(hueOf(j, w.cat))} onClick=${e => { if (!w.doneAt) burst(e.currentTarget, colorOf(hueOf(j, w.cat))[0]); finish(w, !w.doneAt); }}><i>${w.doneAt ? html`<${Icon} n="check" s=${15} />` : ''}</i></button>`;
const Name = ({ w, j, children }) => html`<button class="body" onClick=${() => edit(w)}><b>${w.star && html`<svg class="st9" viewBox="0 0 24 24" width="15" height="15" aria-label="Matters most"><path d="m12 4 2.400 5 5.600.8-4 3.900.9 5.500L12 16.600 7.100 19.200l.9-5.500-4-3.900 5.600-.8z" /></svg>`}<${U} t=${w.title} /></b>${children || html`<${Meta} w=${w} j=${j} />`}</button>`;

/** ค้างจากวันก่อน ให้เลือกทีละเรื่อง ไม่ยกมาเองและไม่ทำให้รู้สึกผิด */
function Left({ j }) {
  const list = leftover(j);
  return list.length > 0 && html`<div class="left9"><header><b>Not finished last time</b>${list.length > 1 && html`<button class="link" onClick=${() => list.forEach(w => carry(w, S.day))}>Bring them all</button>`}</header><ul>${list.map(w => html`<li key=${w.id}><${Tick} w=${w} j=${j} /><button class="body" onClick=${() => edit(w)}><b><${U} t=${w.title} /></b><small>${`From ${relDay(w.day)}`}${w.moved > 1 && ` · ${`Moved ${w.moved} times`}`}</small></button><span class="two9b"><button class="btn mini" onClick=${() => carry(w, S.day)}>Do it today</button><button class="btn soft mini" onClick=${() => patchWork(w.id, { day: '' })}>Keep for later</button></span></li>`)}</ul></div>`;
}
function Today({ j }) {
  const list = pickedOn(j), left = list.filter(w => !w.doneAt).length;
  return html`<section class="panel"><header><div><h2>On my desk today</h2><p>${list.length ? left ? `${left} left for today` : 'All done here. You can close the door.' : 'Pick one to three things'}</p></div><button class="btn soft mini" onClick=${() => open('work', { day: S.day })}><${Icon} n="plus" s=${16} />Add</button></header><${Left} j=${j} />
    ${list.length ? html`<ul class="wk9l">${list.map(w => html`<li key=${w.id} class=${w.doneAt ? 'done9' : ''}><div><${Tick} w=${w} j=${j} /><${Name} w=${w} j=${j} /><${Due} w=${w} />${!w.doneAt && html`<button class="day9 to9" onClick=${() => carry(w, tomorrow())}>Tomorrow<${Icon} n="next" s=${15} /></button><button class="icon" aria-label="Put back: ${w.title}" title="Put back" onClick=${() => patchWork(w.id, { day: '' })}><${Icon} n="x" s=${17} /></button>`}</div>
      ${w.steps.length > 0 && !w.doneAt && html`<ul class="st9l">${w.steps.map(s => html`<li key=${s.id}><button role="checkbox" aria-checked=${s.ok} onClick=${() => tickStep(w, s.id)}><i>${s.ok && html`<${Icon} n="check" s=${12} />`}</i><span><${U} t=${s.t} /></span></button></li>`)}</ul>`}</li>`)}</ul>`
    : !leftover(j).length && html`<p class="soft9"><${Icon} n="sun" s=${20} /><span>Tap “Today” on any work below. If something is not finished, you choose tomorrow whether to carry it on.</span></p>`}</section>`;
}
function Waiting({ j }) {
  const list = waitingAll(j);
  return html`<section class="panel"><header><div><h2>Waiting for others</h2><p>${list.length ? 'Not in my hands right now' : 'Nobody to follow up'}</p></div></header>
    ${list.length ? html`<ul class="wk9l">${list.map(o => { const w = o.x, n = waited(w); return html`<li key=${w.id}><div><button class="body" onClick=${() => o.big ? open('project', { id: w.id }) : edit(w)}><b><${U} t=${o.big ? w.name : w.title} /></b><small>${o.big && html`<em class="big9p">Project</em>`}<span>${w.wait.who ? `Waiting for ${w.wait.who}` : 'Not said who'}</span><span class=${n > 4 ? 'long9' : ''}>${n ? `${n} days` : 'Since today'}</span>${w.wait.n > 0 && html`<span>${`Followed up ${w.wait.n} times`}</span>`}</small></button><${Due} w=${w} /><span class="two9b"><button class="btn soft mini" onClick=${() => followed(o)}>Followed up</button><button class="btn soft mini" onClick=${() => o.put({ wait: null, ...(!o.big && { day: S.day }) })}>${o.big ? 'Approved' : 'Got it'}</button></span></div></li>`; })}</ul>`
    : html`<p class="soft9"><${Icon} n="clock" s=${20} /><span>Waiting for a price, a reply or a file? Mark it inside the work and it moves here.</span></p>`}</section>`;
}
/* ---------- โปรเจกต์ใหญ่ ---------- */
const leaf = 'M0 0C-7-3-8-12-1-17 7-13 8-4 0 0z';
/** หนึ่งใบต่อหนึ่งงาน เขียวเมื่อเสร็จ */
const Vine = ({ list }) => { const n = list.length, ok = list.filter(w => w.doneAt).length, m = Math.min(n, 16), k = n ? Math.round(ok / n * m) : 0; return html`<svg class="vine9" viewBox="0 0 ${16 * 17 + 12} 40" aria-hidden="true"><path d="M4 21q${[...Array(8)].map((_, i) => `17 ${i % 2 ? 7 : -7} 34 0`).join('t').replace(/t17 -?7 /g, 't')}" class="bg9" />${[...Array(m)].map((_, i) => html`<path d=${away() ? kit().BIT : leaf} class=${i < k ? 'on' : ''} transform="translate(${14 + i * 17} ${21 + (i % 2 ? 1 : -1)}) rotate(${away() ? i * 9 : i % 2 ? 158 : 22})" />`)}</svg>`; };
function Project({ p, j }) {
  const list = worksIn(p), rest = list.filter(w => !w.doneAt), ok = list.length - rest.length, [all, setAll] = useState(false), show = all ? rest : rest.slice(0, 3);
  return html`<li class="proj9 ${p.wait ? 'wait9p' : p.rest ? 'rest9p' : ''}"><header><button class="body" onClick=${() => open('project', { id: p.id })}><b><${U} t=${p.name} /></b><small><em class="sta9">${p.wait ? p.wait.who ? `Waiting for ${p.wait.who} to approve` : 'Waiting for approval' : p.rest ? 'On hold' : 'Moving'}</em>${p.due && html`<span class=${p.due < S.day ? 'long9' : ''}>${`Aim: ${fmtShort(p.due)}`}</span>`}</small></button><button class="icon" aria-label="Edit project: ${p.name}" onClick=${() => open('project', { id: p.id })}><${Icon} n="edit" s=${18} /></button></header>
    ${list.length ? html`<div class="grow9"><${Vine} list=${list} /><small>${`${ok} of ${list.length} pieces done`}</small></div>` : html`<button class="first9p" onClick=${() => open('work', { proj: p.id })}><${Icon} n="plus" s=${18} />Add the first small piece</button>`}
    ${show.length > 0 && html`<ul>${show.map(w => html`<li key=${w.id}><${Tick} w=${w} j=${j} /><button class="body" onClick=${() => edit(w)}><b><${U} t=${w.title} /></b></button>${w.wait ? html`<em class="due9">Waiting</em>` : html`<${Due} w=${w} /><${Pick} w=${w} />`}</li>`)}</ul>`}
    ${list.length > 0 && html`<footer>${rest.length > 3 && html`<button class="link" onClick=${() => setAll(!all)}>${all ? 'Show less' : `${rest.length - 3} more pieces`}</button>`}<button class="link add9p" onClick=${() => open('work', { proj: p.id })}><${Icon} n="plus" s=${16} />Add a piece of work</button></footer>`}</li>`;
}
function Projects({ j }) {
  const list = openProjects(j);
  return html`<section class="panel projs9"><header><div><h2>Big projects</h2><p>${list.length ? 'Each piece of daily work grows a leaf here' : 'For things that take weeks and need approval'}</p></div><button class="btn soft mini" onClick=${() => open('project')}><${Icon} n="plus" s=${16} />Add a project</button></header>
    ${list.length > 0 && html`<ul class="projl9">${list.map(p => html`<${Project} key=${p.id} p=${p} j=${j} />`)}</ul>`}</section>`;
}
/** ปุ่มเลือกมาทำวันนี้ */
const Pick = ({ w }) => { const now = w.day === S.day, later = w.day > S.day; return html`<button class="day9" aria-pressed=${now} onClick=${() => patchWork(w.id, { day: now ? '' : S.day })}><${Icon} n="sun" s=${16} />${later ? relDay(w.day) : 'Today'}</button>`; };
function Rest({ j }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), every = openWork(j), t = q.trim().toLowerCase(), find = t || cat, has = w => (!cat || w.cat === cat) && (!t || [w.title, w.note, w.wait?.who, projOf(w)?.name, ...w.steps.map(s => s.t)].join(' ').toLowerCase().includes(t));
  const list = find ? every.filter(has) : every.filter(w => !w.wait && w.day !== S.day && !projOf(w) && !(w.day && w.day < S.day)), used = [...new Set([...catsOf(j), ...every.map(w => w.cat).filter(Boolean)])];
  return html`<section class="panel rest9"><header><div><h2>${find ? 'Found' : 'Other work'}</h2><p>${`${list.length} still open`}</p></div>${every.length > 0 && html`<label class="search"><${Icon} n="search" s=${17} /><input type="search" autocomplete="off" placeholder="Search work" aria-label="Search work" value=${q} onInput=${e => setQ(e.target.value)} /></label><${Select} id="w-filter" label="Kind of work" empty="Every kind" value=${cat} options=${used.map(c => [c, c, dot(hueOf(j, c))])} on=${setCat} />`}</header>
    ${list.length > 0 && html`<ul class="wk9l">${list.map(w => html`<li key=${w.id}><div><${Tick} w=${w} j=${j} /><${Name} w=${w} j=${j} /><${Due} w=${w} />${w.wait ? html`<em class="due9">Waiting</em>` : html`<${Pick} w=${w} />`}</div></li>`)}</ul>`}
    ${!list.length && (find || every.length > 0) && html`<p class="hint">${find ? 'Nothing matches' : 'No loose work. It is all on the desk, in a project or waiting.'}</p>`}
    <button class="plantrow" onClick=${() => open('work')}><${Icon} n="plus" s=${18} />Add work</button></section>`;
}
/** ที่ทำงานเก่า: เปิดดูอย่างเดียว */
function Past({ j }) {
  const rest = [...openProjects(j).map(p => ({ ...p, title: `${p.name}`, cat: '', steps: [] })), ...openWork(j)], n = doneWork(j).length + projects(j).filter(p => p.doneAt).length;
  return html`<section class="panel head9w"><div><b><${U} t=${j.name || j.role} /></b><p>Past workplace, kept as it was</p></div><span><button class="btn soft" onClick=${() => open('duties', { id: j.id })}>What I look after</button><button class="btn soft" onClick=${() => open('workdone', { id: j.id })}>${`${n} pieces finished`}</button><button class="btn soft" onClick=${() => backTo(j)}>Work here again</button><button class="btn" onClick=${() => setUI({ oldJob: '' })}>Back to now</button></span></section>
    <section class="panel rest9"><header><div><h2>Left unfinished</h2><p>${`${rest.length} still open`}</p></div></header>${rest.length ? html`<ul class="wk9l ro9">${rest.map(w => html`<li key=${w.id}><div><span class="body"><b><${U} t=${w.title} /></b><${Meta} w=${w} j=${j} /></span></div></li>`)}</ul>` : html`<p class="hint">Nothing was left behind.</p>`}</section>`;
}
/** เลิกงานแล้ว: เหลือแค่สิ่งที่ทำไปกับเรื่องของพรุ่งนี้ */
function Closed({ j }) {
  const did = doneOn(j), next = openWork(j).filter(w => w.day > S.day && !w.wait);
  return html`<section class="panel head9w shut9"><div><b>Work is done for today</b><p>The door opens by itself tomorrow.</p></div><span><button class="btn soft" onClick=${() => open('work')}><${Icon} n="note" s=${18} />Jot something down</button><button class="btn soft" onClick=${() => shutDoor(false)}><${Icon} n="sun" s=${18} />Open again</button></span></section>
    <div class="desk9"><section class="panel"><header><div><h2>Done today</h2><p>${did.length ? `${did.length} pieces, well done` : 'Some days are like that. It still counts as a day.'}</p></div></header>${did.length > 0 && html`<ul class="wk9l">${did.map(w => html`<li key=${w.id} class="done9"><div><${Tick} w=${w} j=${j} /><span class="body"><b><${U} t=${w.title} /></b><${Meta} w=${w} j=${j} /></span></div></li>`)}</ul>`}</section>
      <section class="panel"><header><div><h2>Waiting for tomorrow</h2><p>${next.length ? 'Leave it here tonight' : 'Nothing set. Decide in the morning.'}</p></div></header>${next.length > 0 && html`<ul class="wk9l ro9">${next.map(w => html`<li key=${w.id}><div><span class="body"><b><${U} t=${w.title} /></b><${Meta} w=${w} j=${j} /></span></div></li>`)}</ul>`}</section></div>`;
}
export function Work() {
  const old = S.jobs[S.ui.oldJob], j = job(), n = doneWork(j).length + projects(j).filter(p => p.doneAt).length;
  if (old?.until) return html`<${Past} j=${old} />`;
  if (isShut()) return html`<${Closed} j=${j} />`;
  return html`<section class="panel head9w"><div><b>${j?.role || j?.name ? html`<${U} t=${j.role || j.name} />` : 'Where do you work?'}</b><p>${j?.role && j?.name ? html`<${U} t=${j.name} />` : j?.role || j?.name ? 'Only seen in here' : 'Fill it in once. Change it when you get a new job.'}</p></div>
      <span><button class="btn soft" onClick=${() => j ? open('duties') : open('job')}><${Icon} n="note" s=${18} />${j ? 'What I look after' : 'Fill it in'}</button>${n > 0 && html`<button class="btn soft" onClick=${() => open('workdone')}><${Icon} n="done" s=${18} />${`${n} pieces finished`}</button>`}${works(j).length > 0 && html`<button class="btn" onClick=${() => open('leave')}><${Icon} n="moon" s=${18} />Leave work</button>`}</span></section>
    <div class="desk9"><${Today} j=${j} /><${Waiting} j=${j} /></div><${Projects} j=${j} /><${Rest} j=${j} />`;
}

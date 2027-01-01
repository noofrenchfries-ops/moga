import { html, U } from '../core/i18n.js';
import { S, all, setUI, setPrefs, go } from '../core/store.js';
import { KINDS, linkIn, collections } from '../core/vision.js';
import { dayOf, relDay, pl } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Icon } from '../components/icons.js';
import { Empty, Seg } from '../components/ui.js';
import { Select, dot } from '../components/pop.js';
import { openTask } from '../components/tasks.js';
import { open } from '../components/modals.js';
import { Content } from './content.js';
import { clipOfIdea } from '../core/clips.js';
import { WeekStar } from '../components/sky7.js';

/** ท้องฟ้ามีสองฝั่ง: ไอเดีย กับคอนเทนต์ จำฝั่งล่าสุดไว้ให้ */
export function Ideas() {
  const at = S.profile.prefs.skyTab === 'clips' ? 'clips' : 'ideas';
  return html`<${Seg} cls="side10" label="Side of the sky" value=${at} options=${[['ideas', 'Ideas', 'star'], ['clips', 'Content', 'film']]} on=${skyTab => { setPrefs({ skyTab }); }} />${at === 'clips' ? html`<${Content} />` : html`<${Stars} />`}`;
}
const toClip = x => { const c = clipOfIdea(x.id), [t, ...r] = x.text.trim().split('\n'); if (c) open('clip', { id: c.id }); else open('clip', { title: t.slice(0, 140), script: r.join('\n').trim(), idea: x.id }); };
function Stars() {
  const f = S.ui.ideaFilter || {}, filter = p => setUI({ ideaFilter: { ...f, ...p } });
  const every = all('ideas').sort((a, b) => b.createdAt - a.createdAt), any = f.kind || f.collection;
  const list = every.filter(x => (!f.kind || x.kind === f.kind) && (!f.collection || x.collection === f.collection));
  return html`<button class="plantrow bigrow" onClick=${() => open('idea')}><${Icon} n="plus" s=${20} />Catch a new idea</button><${WeekStar} />
    ${every.length > 0 && html`<div class="filters" role="group" aria-label="Filters"><${Select} id="i-kind" label="Filter by kind" empty="Any kind" value=${f.kind} options=${Object.entries(KINDS).map(([k, v]) => [k, v[0], dot(v[1])])} on=${kind => filter({ kind })} />${collections().length > 0 && html`<${Select} id="i-col" label="Filter by collection" empty="Any collection" value=${f.collection} options=${collections().map(c => [c, c])} on=${collection => filter({ collection })} />`}
      ${any && html`<button class="link" onClick=${() => setUI({ ideaFilter: {} })}>Clear filters</button>`}<small>${pl(list.length, 'item')}</small></div>`}
    ${list.length ? html`<ul class="wall ideas">${list.slice(0, 200).map(x => { const link = linkIn(x.text), task = S.tasks[x.taskId], goal = S.goals[x.goalId]; let host = ''; try { host = link && new URL(link).hostname.replace(/^www\./, ''); } catch { /* ลิงก์ไม่สมบูรณ์ */ }
      return html`<li key=${x.id} style=${tint(KINDS[x.kind][1])}><span class="top2"><em>${KINDS[x.kind][0]}</em><small>${relDay(dayOf(x.createdAt))}</small></span><p><${U} t=${x.text} /></p>${host && html`<a href=${link} target="_blank" rel="noopener noreferrer">${host}</a>`}${x.collection && html`<button class="link" onClick=${() => filter({ collection: x.collection })}><${U} t=${x.collection} /></button>`}
        ${goal ? html`<p class="way7">${'Now a goal: '}<${U} t=${goal.name} /></p>` : task ? html`<p class="way7 ${task.status === 'done' ? 'ok7' : ''}">${task.status === 'done' ? 'Step done: ' : 'Next step: '}<${U} t=${task.title} /></p>` : ''}
        <span class="acts">${goal ? html`<button class="btn mini" onClick=${() => { setPrefs({ visionYear: goal.year }); setUI({ year: goal.year, camp: 'forward' }); go('vision'); }}><${Icon} n="tree" s=${16} />See it</button>` : task && task.status !== 'done' ? html`<button class="btn mini" onClick=${() => openTask(task.id)}><${Icon} n="flower" s=${16} />See it</button>` : html`<span class="two7"><button class="btn mini" onClick=${() => open('first', { id: x.id })}><${Icon} n="sprout" s=${16} />${task ? 'Next step' : 'First step'}</button>${task && html`<button class="btn mini" onClick=${() => open('goal', { idea: x.id, name: x.text.split('\n')[0].slice(0, 80) })}><${Icon} n="tree" s=${16} />Make it a goal</button>`}</span>`}<span class="ends10"><button class="icon" aria-label=${clipOfIdea(x.id) ? 'See its clip' : 'Make it a clip'} title=${clipOfIdea(x.id) ? 'See its clip' : 'Make it a clip'} onClick=${() => toClip(x)}><${Icon} n="film" /></button><button class="icon" aria-label="Edit ${x.text.slice(0, 40)}" onClick=${() => open('idea', { id: x.id })}><${Icon} n="edit" /></button></span></span></li>`; })}</ul>`
    : any ? html`<${Empty} title="Nothing matches" text="Try clearing the filters." />` : html`<${Empty} title="A quiet place for seeds" text="Drop notes, ideas and links here without planning them. When one is ready, plant it and it moves into your baskets." />`}`;
}

// คอนเทนต์: ช่อง ตารางลงของสัปดาห์ และกระดานลากวางตามขั้น
import { html, U, mine } from '../core/i18n.js';
import { useRef, useEffect } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { STAGES, STEPS, stageOf, postedIn, channels, chanOf, hueOf, clips, inStage, moveClip, setUp, planOn, fullCaption, weekFrom, onDay, lastPost, stepOf, partOf } from '../core/clips.js';
import { startDrag, onZone, justDragged } from '../core/dnd.js';
import { addDays, DOW, parse, relDay, fmtShort } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Icon } from '../components/icons.js';
import { Select } from '../components/pop.js';
import { open } from '../components/modals.js';
import { copyText } from '../components/clipform.js';
import { Parts } from '../components/shows.js';
import { burst } from '../core/play.js';
import { colorOf } from '../core/config.js';

const openClip = id => { if (!justDragged) open('clip', { id }); };
const grab = c => e => { if (e.pointerType === 'mouse' && !e.target.closest('.nodrag')) startDrag(e, c.id, c.title); };

function Channels({ on }) {
  const l = channels();
  return html`<div class="chans ${l.length ? '' : 'none10'}" role="group" aria-label="Channels">${l.length > 0 && html`<button class="chan all10" aria-pressed=${!on} onClick=${() => setUI({ chan: '' })}><b>All channels</b><small>${`${clips().filter(c => c.stage !== 'posted').length} clips in the making`}</small></button>`}
    ${l.map(c => { const n = clips(c.id).filter(x => x.stage !== 'posted').length, last = lastPost(c.id); return html`<span key=${c.id} class="chan ${on === c.id ? 'on' : ''}" style=${tint(c.color)}><button aria-pressed=${on === c.id} onClick=${() => setUI({ chan: on === c.id ? '' : c.id })}><b><i class="dot"></i><${U} t=${c.name} /></b><small>${n ? `${n} clips in the making` : 'Nothing in the making'}</small><small>${last ? `Last posted ${fmtShort(last)}` : 'Not posted yet'}</small></button><button class="icon" aria-label="Edit channel" title="Edit channel" onClick=${() => open('channel', { id: c.id })}><${Icon} n="edit" s=${17} /></button></span>`; })}
    <button class="chan new10" onClick=${() => open('channel')}><${Icon} n="plus" s=${18} />${l.length ? 'Add a channel' : 'Add your first channel'}</button></div>`;
}
function Week({ on }) {
  const at = S.ui.clipWeek || 0, from = weekFrom(at), days = [...Array(7)].map((_, i) => addDays(from, i)), turn = n => setUI({ clipWeek: at + n }), row = useRef();
  useEffect(() => { const e = row.current, d = e.querySelector('.now10'); e.scrollLeft = d ? d.offsetLeft - e.offsetLeft - 14 : 0; }, [at]); // จอแคบ: เลื่อนมาที่วันนี้
  return html`<section class="panel week10"><header><div><h2>Posting plan</h2><p>Drag a clip onto a day to plan it</p></div><span><button class="icon" aria-label="Previous week" onClick=${() => turn(-1)}><${Icon} n="left" /></button><button class="link" disabled=${!at} onClick=${() => setUI({ clipWeek: 0 })}>${at === 0 ? 'This week' : `${fmtShort(from)} – ${fmtShort(days[6])}`}</button><button class="icon" aria-label="Next week" onClick=${() => turn(1)}><${Icon} n="right" /></button></span></header>
    <ol ref=${row}>${days.map(d => { const l = onDay(d, on); onZone('plan:' + d, id => planOn(id, d)); return html`<li key=${d} data-zone=${'plan:' + d} data-flat="1" class="${d === S.day ? 'now10' : ''} ${d < S.day ? 'gone10' : ''}"><small>${DOW[parse(d).getDay()]} <b>${+d.slice(8)}</b></small>${l.map(c => html`<button key=${c.id} class="pc10 ${c.stage === 'posted' ? 'up10' : ''}" style=${tint(hueOf(c))} title=${mine(c.title)} onPointerDown=${c.stage === 'posted' ? undefined : grab(c)} onClick=${() => openClip(c.id)}>${c.stage === 'posted' && html`<${Icon} n="check" s=${14} />`}<span><${U} t=${c.title} /></span></button>`)}${d >= S.day && html`<button class="add10" aria-label=${`Plan a clip for ${fmtShort(d)}`} onClick=${() => open('clip', { ch: on, plan: d })}><${Icon} n="plus" s=${16} /></button>`}</li>`; })}</ol></section>`;
}
function Card({ c, on }) {
  const ch = chanOf(c), apps = ch?.apps || [], cap = fullCaption(c), now = stageOf(c), show = partOf(c, 'show'), type = partOf(c, 'type'), next = STAGES[stepOf(now) + 1], post = e => { burst(e.currentTarget, colorOf(hueOf(c))[0], ''); moveClip(c.id, 'posted'); };
  return html`<li data-task=${c.id} style=${tint(hueOf(c))} onPointerDown=${grab(c)}><div class="ct10"><button class="body" onClick=${() => openClip(c.id)}>${(!on && ch || c.kind || show || type) && html`<small>${!on && ch && html`<em><${U} t=${ch.name} /></em>`}${c.kind && html`<span><${U} t=${c.kind} /></span>`}${show && html`<span class="shw9"><${U} t=${show.name} /></span>`}${type && html`<span class="typ9" style=${tint(type.color)}><i class="dot"></i><${U} t=${type.name} /></span>`}</small>`}<b><${U} t=${c.title} /></b></button><button class="grip10" aria-label="Drag to move" onPointerDown=${e => { e.stopPropagation(); startDrag(e, c.id, c.title); }}><${Icon} n="grip" s=${18} /></button></div>
    ${c.plan && html`<small class="day10"><${Icon} n="cal" s=${15} />${`Plan to post ${relDay(c.plan)}`}</small>`}
    ${now === 'ready' && apps.length > 1 && html`<div class="ups10 nodrag" role="group" aria-label="Posted where">${apps.map(a => html`<button key=${a} role="checkbox" aria-checked=${!!c.up?.[a]} onClick=${() => setUp(c, a)}>${c.up?.[a] && html`<${Icon} n="check" s=${14} />`}<${U} t=${a} /></button>`)}</div>`}
    ${now === 'ready' && html`<button class="post10 nodrag" role="checkbox" aria-checked="false" onClick=${post}><i></i>Mark as posted</button>`}
    <footer class="nodrag"><${Select} id=${'st-' + c.id} label="Move to" value=${now} cls="pill mv10" options=${STEPS.map(([k, n, ic]) => [k, n, html`<${Icon} n=${ic} s=${16} />`])} on=${s => moveClip(c.id, s)} />${c.caption?.trim() && html`<button class="icon" aria-label="Copy caption and hashtags" title="Copy caption and hashtags" onClick=${() => copyText(cap)}><${Icon} n="copy" s=${17} /></button>`}${next && html`<button class="icon go10" aria-label=${`Next: ${next[1]}`} title=${`Next: ${next[1]}`} onClick=${() => moveClip(c.id, next[0])}><${Icon} n="right" s=${19} /></button>`}</footer></li>`;
}
/** คลัง: นับคลิปที่โพสต์แล้ว ลากการ์ดมาวางที่นี่ก็ได้ */
function Shelf({ on }) {
  const l = postedIn(on), m = postedIn(on, S.day.slice(0, 7)).length;
  return html`<button class="shelf10" data-zone="clip:posted" data-flat="1" onClick=${() => open('archive', { ch: on })}><i><${Icon} n="box" s=${24} /></i><span><b>Clip archive</b><small>${l.length ? `${l.length} clips posted, ${m} this month` : 'Clips you tick as posted are kept here'}</small></span>${!on && channels().length > 0 && l.length > 0 && html`<em>${channels().map(c => html`<span key=${c.id} style=${tint(c.color)}><i class="dot"></i><${U} t=${c.name} /> <b>${postedIn(c.id).length}</b></span>`)}</em>`}<${Icon} n="right" s=${20} /></button>`;
}
export function Content() {
  const on = S.channels[S.ui.chan] ? S.ui.chan : '', tab = S.ui.clipTab || 'idea';
  STEPS.forEach(([k]) => onZone('clip:' + k, (id, before) => moveClip(id, k, before)));
  return html`<${Channels} on=${on} /><${Week} on=${on} />
    <section class="board10" aria-label="Clips by step"><div class="tabs10" role="group" aria-label="Clips by step">${STAGES.map(([k, n, ic]) => html`<button key=${k} data-zone=${'clip:' + k} data-flat="1" aria-pressed=${k === tab} onClick=${() => setUI({ clipTab: k })}><${Icon} n=${ic} s=${19} /><span>${n}</span><i>${inStage(k, on).length}</i></button>`)}</div>
      ${STAGES.map(([k, n, ic]) => { const l = inStage(k, on); return html`<div key=${k} class="col10 s-${k} ${k === tab ? 'at10' : ''}" data-zone=${'clip:' + k}><header><${Icon} n=${ic} s=${19} /><h2>${n}</h2><i>${l.length}</i></header>${l.length > 0 && html`<ul>${l.map(c => html`<${Card} key=${c.id} c=${c} on=${on} />`)}</ul>`}
        ${html`<button class="drop10" onClick=${() => open('clip', { stage: k, ch: on })}><${Icon} n="plus" s=${17} />${k === 'idea' ? 'Add a clip idea' : 'Add or drag here'}</button>`}</div>`; })}</section>${channels().filter(c => !on || c.id === on).map(c => html`<${Parts} key=${c.id} c=${c} on=${on} />`)}<${Shelf} on=${on} />`;
}

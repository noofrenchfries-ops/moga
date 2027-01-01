// ทุ่งดอกไม้ของฉัน: ความสำเร็จของปี เขียนตามสามคำถาม แต่ละเรื่องบานเป็นหนึ่งดอก แตะเพื่ออ่าน
import { html, U } from '../core/i18n.js';
import { useRef, useState, useEffect } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { back, addWin, editWin, removeMemory, ASKS } from '../core/journey.js';
import { still } from '../core/motion.js';
import { useCanvas } from './canvas.js';
import { skyOf } from '../core/view.js';
import { act } from './scenes.js';
import { make, bloom, LIMIT, KIND } from '../art/pride.js';
import { skin } from '../core/skin.js';
import { Snail } from './ui.js';
import { Icon } from './icons.js';
import { Form, Foot, open } from './modals.js';

const kindOf = x => x.ask ?? 1, tall = w => w > 640 ? 290 : 300;
/** ดอกเล็กในปุ่ม วาดด้วยพู่กันเดียวกับในทุ่ง */
export const Bud = ({ k, s = 40 }) => { const r = useRef(); useEffect(() => { const c = r.current, g = c.getContext('2d'), q = 2; c.width = c.height = s * q; g.setTransform(q, 0, 0, q, s * q / 2, s * q / 2); skin(bloom)(g, k, s / 32, 1); }, [k, s, skin(bloom)]); return html`<canvas ref=${r} style="width:${s}px;height:${s}px" aria-hidden="true"></canvas>`; };
export function Meadow({ y }) {
  const box = useRef(), live = useRef({ items: [] }), list = back(y).wins || [], sky = skyOf(), size = useCanvas(box, live, 'pride', sky, tall, make), h = size ? tall(size[0]) : 290, W = size ? size[0] / size[1] * h : 900, shown = list.slice(-LIMIT(W)), at = list.find(x => x.id === S.ui.bloom) || list[list.length - 1], i = list.indexOf(at), spots = make.spots(W, h), pick = x => setUI({ bloom: x.id }), k = shown.indexOf(at), spot = k >= 0 ? spots(shown.length, k) : [W / 2 + 40, 0, 1, h - 18];
  const grow = live.current.grow; live.current.items = shown.map(x => ({ id: x.id, k: kindOf(x), done: true })); live.current.extra = { at: at?.id };
  if (grow && S.ui.sprout) { const id = S.ui.sprout; S.ui.sprout = ''; if (!grow.has(id)) grow.set(id, 0); }
  return html`<section class="mead14" aria-label="My flower field"><header><div><h2>My flower field</h2><p>${`Everything I did in ${y - 1}, big or small`}</p></div>${list.length > 0 && html`<b>${`${list.length} flowers in bloom`}</b>`}</header>
    <div class="sc14 sky-${sky}" ref=${box}><canvas aria-hidden="true"></canvas>${size && html`<svg viewBox="0 0 ${W} ${h}" role="group" aria-label="My flower field"><g class="mg14 ${still() ? 'still14' : ''}" style="transform:translate(${Math.max(28, spot[0] - (W > 640 ? 44 : 30) * spot[2])}px,${Math.min(h - 10, spot[3] + 3)}px)"><g transform="scale(${W > 640 ? .78 : .56})"><${Snail} x=${0} y=${0} mood=${list.length ? 'happy' : 'walk'} /></g></g>
      ${shown.map((x, j) => { const [a, b, z] = spots(shown.length, j); return html`<g key=${x.id} transform="translate(${a} ${b})" ...${act(x.text.slice(0, 80), () => pick(x))} aria-pressed=${x === at}><title>${x.text.slice(0, 80)}</title><rect x=${-24 * z} y=${-24 * z} width=${48 * z} height=${72 * z} rx="16" fill="transparent" /></g>`; })}</svg>`}${!list.length && html`<p class="wait14">The field is waiting for its first flower</p>`}</div>
    ${at && html`<div class="read14" key=${at.id} style="--c:${KIND[kindOf(at)][0]}"><${Bud} k=${kindOf(at)} s=${46} /><div><small>${ASKS[kindOf(at)][0]}</small><p><${U} t=${at.text} /></p></div><span>${list.length > 1 && html`<button class="icon" aria-label="Previous flower" onClick=${() => pick(list[(i - 1 + list.length) % list.length])}><${Icon} n="left" s=${19} /></button><button class="icon" aria-label="Next flower" onClick=${() => pick(list[(i + 1) % list.length])}><${Icon} n="right" s=${19} /></button>`}<button class="icon" aria-label="Edit this flower" title="Edit this flower" onClick=${() => open('proud', { y, id: at.id })}><${Icon} n="edit" s=${19} /></button></span></div>`}
    <div class="asks14" role="group" aria-label="Plant a flower">${ASKS.map(([q], n) => html`<button key=${n} style="--c:${KIND[n][0]}" onClick=${() => open('proud', { y, ask: n })}><${Bud} k=${n} s=${42} /><span>${q}</span><${Icon} n="plus" s=${19} /></button>`)}</div></section>`;
}
export function Proud({ y, id, ask = 0 }) {
  const old = back(y).wins?.find(x => x.id === id), [k, setK] = useState(old ? kindOf(old) : ask), [text, setText] = useState(old?.text || ''), [n, setN] = useState(0), hints = ASKS[k][1], ok = text.trim();
  return html`<${Form} title=${old ? 'Edit this flower' : 'Plant a flower'} submit=${() => { if (!ok) return false; if (old) editWin(y, id, { text: ok, ask: k }); else { const x = addWin(y, ok, k); setUI({ bloom: x, sprout: x }); setTimeout(() => document.querySelector('.sc14')?.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }), 60); } }}>
    <div class="pick14" role="group" aria-label="Which question">${ASKS.map(([q], i) => html`<button type="button" key=${i} aria-pressed=${i === k} style="--c:${KIND[i][0]}" onClick=${() => { setK(i); setN(0); }}><${Bud} k=${i} s=${38} />${q}</button>`)}</div>
    <p class="ask1">${hints[n % hints.length]} <button type="button" class="link" onClick=${() => setN(n + 1)}>Another question</button></p>
    <textarea id="p-text" class="big" rows="6" autofocus maxlength="3000" aria-label=${ASKS[k][0]} placeholder="Write it the way you would tell a good friend" value=${text} onInput=${e => setText(e.target.value)}></textarea>
    <${Foot} del=${old && (() => removeMemory(y, 'wins', id))} ok=${ok} label=${old ? 'Save' : 'Let it bloom'} /></${Form}>`;
}

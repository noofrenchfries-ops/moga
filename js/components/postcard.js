// โปสการ์ดของวัน: ซองตอนเช้า ภาพใบใหญ่ และอัลบั้มในแท็บเดือน
import { html, U } from '../core/i18n.js';
import { useEffect, useRef, useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { zoomTo } from '../core/days.js';
import { MOODS } from '../core/habits.js';
import { drawing, picture, pictured, lookBack } from '../core/postcards.js';
import { DOW, fmtLong, parse, pl, addDays } from '../core/dates.js';
import { make, PW, PH } from '../art/postcard.js';
import { skin } from '../core/skin.js';
import { still } from '../core/motion.js';
import { useCanvas } from './canvas.js';
import { Dialog, Snail, petal } from './ui.js';
import { Icon } from './icons.js';

const Moga = ({ p }) => html`<svg class="pm" viewBox="0 0 ${PW} ${PH}" aria-hidden="true"><g transform="translate(58 222) scale(.660)"><${Snail} x=${0} y=${0} mood=${p.mood === 'tired' || p.mood === 'stressed' ? 'rest' : 'happy'} /></g></svg>`;
/* ภาพนิ่ง วาดทีละใบเมื่อเครื่องว่าง และเฉพาะใบที่เลื่อนมาถึง */
const queue = []; let busy = false;
const next = () => { const f = queue.shift(); if (!f) { busy = false; return; } f(); setTimeout(next, 8); }, later = f => { queue.push(f); if (!busy) { busy = true; setTimeout(next, 16); } return () => { const i = queue.indexOf(f); if (i > -1) queue.splice(i, 1); }; };
function Photo({ p }) {
  const ref = useRef(), key = JSON.stringify(p);
  useEffect(() => { const c = ref.current; let stop = () => {}, wide = 0; const draw = () => { const w = c.clientWidth; if (!w) return; const k = w / PW * Math.min(2, devicePixelRatio || 1); c.width = Math.round(PW * k); c.height = Math.round(PH * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); skin(make)({ W: PW, k, p }).draw(g, 14); c.classList.add('in'); };
    const io = new IntersectionObserver(([e]) => { const w = Math.round(e.boundingClientRect.width); if (!e.isIntersecting || Math.abs(w - wide) < 3) return; wide = w; stop(); stop = later(draw); }, { rootMargin: '300px' }); io.observe(c); return () => { io.disconnect(); stop(); }; }, [key, skin(make)]);
  return html`<span class="photo5"><canvas ref=${ref} aria-hidden="true"></canvas><${Moga} p=${p} /></span>`;
}
/** ใบใหญ่ เมฆลอย ดอกไม้ไหว หิ่งห้อยกะพริบ */
function Living({ p }) {
  const ref = useRef(), live = useRef({ items: [] }), key = JSON.stringify(p);
  useCanvas(ref, live, key, 'card', PH, ({ W, k }) => skin(make)({ W, k, p }));
  return html`<span class="photo5" ref=${ref}><canvas class="in" aria-hidden="true"></canvas><${Moga} p=${p} /></span>`;
}
const words = p => [p.flowers.length && pl(p.flowers.length, 'flower'), p.flies.length && pl(p.flies.length, 'firefly').replace('fireflys', 'fireflies')].filter(Boolean);
const say = p => p.words.length ? p.words.slice(0, 3).map(w => html`<p key=${w}><${U} t=${w} /></p>`) : html`<p class="soft5">${p.flowers.length ? `${pl(p.flowers.length, 'little thing')} done that day` : p.mood ? 'A day to remember, just as it was' : 'A quiet day is lovely too'}</p>`;

export function CardDialog() {
  const { day, sealed } = S.ui.card, [open, setOpen] = useState(!sealed), [d, setD] = useState(day), p = picture(d), list = pictured(), i = list.indexOf(d), back = sealed && d === day && lookBack(day), shut = () => setUI({ card: null }), yes = day === addDays(S.day, -1);
  if (!open) return html`<${Dialog} label="A postcard for you" cls="card envd" close=${shut}><button class="env" autofocus onClick=${() => setOpen(true)}><svg viewBox="0 0 320 236" aria-hidden="true"><ellipse cx="160" cy="226" rx="128" ry="8" fill="#3d2b52" opacity=".12" /><g transform="translate(160 66) scale(1.250)"><${Snail} x=${0} y=${0} mood="happy" /></g><rect x="24" y="62" width="272" height="158" rx="16" fill="#ffd3df" /><path d="M24 206V78l118 74q18 11 36 0l118-74v128q0 14-16 14H40q-16 0-16-14z" fill="#ffe3ea" /><path d="M30 214l108-74M290 214l-108-74" stroke="#ffc0d0" stroke-width="2.500" stroke-linecap="round" /><g transform="translate(160 152)"><circle r="23" fill="#fff" />${[0, 72, 144, 216, 288].map(r => html`<path d=${petal} transform="rotate(${r}) scale(1.500)" fill="#ff9dbd" />`)}<circle r="6" fill="#ffe487" /></g></svg><b>${yes ? 'Yesterday sent you a postcard' : 'A postcard for you'}</b><small>${fmtLong(day)}</small><span class="btn">Open it</span></button></${Dialog}>`;
  return html`<${Dialog} label="Postcard" cls="card postd" close=${shut}><div class="post5 ${sealed && !still() ? 'fresh' : ''}" key=${d}><${Living} p=${p} /><div class="say5"><small><span>${fmtLong(d)}</span>${p.mood && html`<span>${MOODS[p.mood][0]}</span>`}</small>${say(p)}${words(p).length > 0 && html`<small class="cnt5">${words(p).map(w => html`<span>${w}</span>`)}</small>`}</div></div>
    ${back && html`<button class="back5" onClick=${() => setD(back.d)}><${Photo} p=${picture(back.d)} /><span><small>${back.when}</small><b>${picture(back.d).words[0] ? html`<${U} t=${picture(back.d).words[0]} />` : 'Look at that day again'}</b></span><${Icon} n="right" s=${18} /></button>`}
    <footer><span class="nav5"><button class="icon" aria-label="Earlier postcard" disabled=${i < 1} onClick=${() => setD(list[i - 1])}><${Icon} n="left" /></button><button class="icon" aria-label="Later postcard" disabled=${i < 0 || i >= list.length - 1} onClick=${() => setD(list[i + 1])}><${Icon} n="right" /></button></span>
      ${sealed ? html`<button class="btn soft" onClick=${() => { shut(); setUI({ album: true }); zoomTo('month', day); }}>See the album</button><button class="btn" autofocus onClick=${shut}>Keep it</button>` : html`<button class="btn soft" onClick=${() => { shut(); zoomTo('today', d); }}>Open that day</button><button class="btn" autofocus onClick=${shut}>Close</button>`}</footer></${Dialog}>`;
}
/** กำแพงภาพของเดือน เรียงตามวันในสัปดาห์ */
export function Album({ days, lead }) {
  const list = new Set(pictured()), first = [...list][0] || drawing(), n = days.filter(d => list.has(d)).length;
  return html`<section class="wall5"><div class="grid5">${[1, 2, 3, 4, 5, 6, 0].map(d => html`<b class="dow wd${d}">${DOW[d]}</b>`)}${days.map((d, i) => { const style = i ? '' : `grid-column-start:${lead + 1}`, num = +d.slice(8);
      if (d === drawing()) return html`<div key=${d} class="t5 today5" style=${style}><svg viewBox="-60 -62 120 76" aria-hidden="true"><path d="M-34 12-18-46M34 12 18-46M-26-6h52" stroke="#c98d6f" stroke-width="4" stroke-linecap="round" /><rect x="-30" y="-50" width="60" height="44" rx="4" fill="#fff" stroke="#e8d3c0" stroke-width="2" /><path d="M-24-14q12-12 24-5t24-6v13h-48z" fill="#bfe6b0" /><circle cx="12" cy="-36" r="5" fill="#ffe487" /><g transform="translate(6 12) scale(.420)"><${Snail} x=${0} y=${0} mood="happy" /></g></svg><small>Still painting today</small><i>${num}</i></div>`;
      if (d > drawing() || d < first) return html`<div key=${d} class="t5 blank5" style=${style}><i>${num}</i></div>`;
      const p = picture(d); return html`<button key=${d} class="t5 ${p.any ? '' : 'calm5'}" style=${style} aria-label=${fmtLong(d)} onClick=${() => setUI({ card: { day: d } })}><${Photo} p=${p} /><i>${num}</i></button>`; })}</div>
    <p class="hint">${n ? `${pl(n, 'picture')} this month. Tap one to see it move.` : 'Each day you note something becomes a picture here the next morning.'}</p></section>`;
}

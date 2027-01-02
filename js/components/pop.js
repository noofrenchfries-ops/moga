// ป๊อปอัพของแอป: ตัวเลือก ปฏิทิน และเวลา ใช้แทนของเบราว์เซอร์ทั้งหมด
import { away, world, PETAL } from '../core/world.js';
import { html, tr } from '../core/i18n.js';
import { useState, useRef, useLayoutEffect } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { addDays, iso, parse, fmtMonth, fmtLong, relDay, DOW } from '../core/dates.js';
import { tint } from '../core/config.js';
import { Icon } from './icons.js';
import { Snail, petal } from './ui.js';

/** ปุ่มที่เปิดกล่องลอย: children(close) คือเนื้อหา, ปุ่มที่ติด data-now จะได้โฟกัสก่อน */
function Pop({ id, label, cls, face, value, role = 'dialog', wide = 0, keys, children }) {
  const btn = useRef(), box = useRef(), was = useRef(false), [open, setOpen] = useState(false);
  const close = () => { setOpen(false); btn.current?.focus({ preventScroll: true }); };
  useLayoutEffect(() => {
    if (!open) return;
    const el = box.current;
    el.showPopover?.();
    const place = () => {
      const b = btn.current.getBoundingClientRect(), w = Math.min(innerWidth - 16, Math.max(b.width, wide || 190)), under = innerHeight - b.bottom - 16, over = b.top - 40;
      el.style.width = `${w}px`;
      const h = el.offsetHeight, up = under < h && over > under;
      el.style.left = `${Math.min(innerWidth - w - 8, Math.max(8, b.left))}px`;
      el.style.top = `${Math.max(34, up ? b.top - Math.min(h, over) - 8 : Math.min(b.bottom + 10, innerHeight - Math.min(h, innerHeight - 50) - 8))}px`;
      el.dataset.up = up ? '1' : '';
    };
    place();
    const now = el.querySelector('[data-now]') || el.querySelector('button');
    now?.scrollIntoView({ block: 'nearest' }); now?.focus({ preventScroll: true });
    const scrolled = e => { if (!el.contains(e.target)) place(); };
    addEventListener('resize', place); addEventListener('scroll', scrolled, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', scrolled, true); };
  }, [open]);
  return html`<button type="button" ref=${btn} id=${id} class=${cls} data-value=${value} aria-label=${label} aria-haspopup=${role} aria-expanded=${open}
      onPointerDown=${() => { was.current = open; }} onClick=${() => { setOpen(!was.current && !open); was.current = false; }} onKeyDown=${e => { if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); setOpen(true); } }}>${face}</button>
    ${open && html`<div ref=${box} class="popbox" popover="auto" role=${role} aria-label=${label} onToggle=${e => { if (e.newState === 'closed') setOpen(false); }}
      onClick=${e => { e.stopPropagation(); if (!e.target.closest('button')) e.preventDefault(); }} onKeyDown=${e => { if (e.key === 'Escape' && !box.current.showPopover) { e.preventDefault(); close(); } keys?.(e, box.current); }}>
      <svg class="peek" viewBox="-42 -72 86 76" aria-hidden="true"><${Snail} x=${0} y=${0} mood="happy" /></svg><div class="popin">${children(close)}</div></div>`}`;
}

/* ---------- ตัวเลือก: options = [ค่า, ชื่อ, รูป] ---------- */
let typed = '', typedAt = 0;
const optionKeys = (e, box) => {
  const all = [...box.querySelectorAll('[role=option]')], i = all.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
  if (to !== undefined) { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, to))]?.focus(); return; }
  if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey) { typed = Date.now() - typedAt < 700 ? typed + e.key : e.key; typedAt = Date.now(); all.find(o => o.textContent.trim().toLowerCase().startsWith(typed.toLowerCase()))?.focus(); }
};
/** edit = [ป้ายปุ่ม, ฟังก์ชัน] ใส่ดินสอให้ตัวเลือกที่ค่าที่ 5 เป็นจริง, more = [ข้อความ, ฟังก์ชัน] ปุ่มท้ายเมนูที่กดแล้วเมนูไม่ปิด */
export function Select({ id, label, value = '', options, empty, on, cls = 'pill', edit, more }) {
  const list = empty !== undefined ? [['', empty], ...options] : options, now = list.find(o => o[0] === value) || list[0], short = list.filter(o => String(o[3] ?? o[1]).length < 3).length > 12;
  return html`<${Pop} id=${id} label="${label}: ${now?.[3] ?? now?.[1] ?? ''}" cls="${cls} drop ${value ? 'on' : ''}" value=${value} role="listbox" keys=${optionKeys} wide=${short ? 270 : edit ? 250 : 0} face=${html`${now?.[2] && html`<span class="art">${now[2]}</span>`}<span>${now?.[1]}</span><${Icon} n="down" s=${16} />`}>
    ${close => html`<div class="opts2 ${short ? 'tiny' : ''}">${list.map(([k, name, art, , pen]) => { const row = html`<button type="button" role="option" key=${k} class=${short && String(name).length > 2 ? 'wide' : ''} data-value=${k} data-now=${k === value ? '1' : undefined} aria-selected=${k === value} onClick=${() => { close(); if (k !== value) on(k); }}>${art && html`<span class="art">${art}</span>`}<span>${name}</span>${k === value && !short && html`<${Icon} n="check" s=${18} />`}</button>`; return edit && pen ? html`<div key=${k} class="opr9" role="presentation">${row}<button type="button" class="pen9" aria-label=${edit[0]} title=${edit[0]} onClick=${() => { close(); edit[1](k); }}><${Icon} n="edit" s=${16} /></button></div>` : row; })}${more && html`<button type="button" class="mor9" onClick=${() => { more[1](); setTimeout(() => dispatchEvent(new Event('resize')), 30); }}>${more[0]}</button>`}</div>`}</${Pop}>`;
}

/* ---------- ปฏิทินเลือกวัน ---------- */
function Month({ value, pick, need }) {
  const [at, setAt] = useState(value || S.day), move = useRef(false), box = useRef(), m = at.slice(0, 7), first = parse(m + '-01'), from = addDays(m + '-01', -first.getDay());
  const n = Math.ceil((first.getDay() + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7) * 7;
  const turn = k => { const d = new Date(first.getFullYear(), first.getMonth() + k, 1); setAt(iso(d)); };
  useLayoutEffect(() => { if (move.current) { move.current = false; box.current.querySelector(`[data-day="${at}"]`)?.focus(); } }, [at]);
  const keys = e => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (d && e.target.dataset.day) { e.preventDefault(); move.current = true; setAt(addDays(e.target.dataset.day, d)); } };
  return html`<div class="cal2" ref=${box} onKeyDown=${keys}><header><button type="button" class="icon" aria-label="Previous month" onClick=${() => turn(-1)}><${Icon} n="left" /></button><b aria-live="polite">${fmtMonth(m + '-01')}</b><button type="button" class="icon" aria-label="Next month" onClick=${() => turn(1)}><${Icon} n="right" /></button></header>
    <div class="days">${DOW.map(d => html`<i key=${d}>${d.slice(0, 2)}</i>`)}${[...Array(n)].map((_, i) => { const d = addDays(from, i), on = d === value; return html`<button type="button" key=${d} data-day=${d} data-now=${d === (value || S.day) ? '1' : undefined} tabindex=${d === at ? 0 : -1} class="${d.slice(0, 7) !== m ? 'out' : ''} ${d === S.day ? 'today2' : ''} ${on ? 'on' : ''}" aria-label=${fmtLong(d)} aria-pressed=${on} onClick=${() => pick(d)}>
      ${on && html`<svg viewBox="-20 -20 40 40" aria-hidden="true">${[0, 60, 120, 180, 240, 300].map(a => html`<path d=${petal} transform="rotate(${a}) scale(1.6)" />`)}<circle r="11" /></svg>`}<span>${+d.slice(8)}</span></button>`; })}</div>
    <footer><button type="button" onClick=${() => pick(S.day)}>Today</button><button type="button" onClick=${() => pick(addDays(S.day, 1))}>Tomorrow</button>${!need && html`<button type="button" onClick=${() => pick('')}>No date</button>`}</footer></div>`;
}
export const DatePick = ({ id, label, value = '', on, cls = 'field', need, none = 'Pick a date', text }) => html`<${Pop} id=${id} label="${label}: ${value ? fmtLong(value) : none}" cls="${cls} drop dpick ${value ? 'on' : ''}" value=${value} wide=${306} face=${html`<${Icon} n="cal" s=${17} /><span>${text || (value ? `${relDay(value)}${value.slice(0, 4) !== S.day.slice(0, 4) ? ` ${value.slice(0, 4)}` : ''}` : none)}</span>`}>
  ${close => html`<${Month} value=${value} need=${need} pick=${d => { close(); if (d !== value) on(d); }} />`}</${Pop}>`;

/* ---------- เวลา ---------- */
const pad = n => String(n).padStart(2, '0');
function Clock({ value, on, close }) {
  const [h, setH] = useState(value ? value.slice(0, 2) : ''), m = value.slice(3), mins = [...Array(12)].map((_, i) => pad(i * 5));
  const row = (list, now, fn, unit) => html`<div class="times">${list.map(x => html`<button type="button" key=${x} data-now=${x === now ? '1' : undefined} aria-label="${x} ${unit}" aria-pressed=${x === now} onClick=${() => fn(x)}>${unit === 'minutes' ? `:${x}` : x}</button>`)}</div>`;
  return html`<div class="clock2"><b>${h ? `${h}:${value && h === value.slice(0, 2) ? m : '--'}` : 'What time?'}</b>${row([...Array(24)].map((_, i) => pad(i)), h, x => { setH(x); on(`${x}:${m || '00'}`); }, "o'clock")}
    ${h && row(mins.includes(m) || !m ? mins : [...mins, m].sort(), m, x => { on(`${h}:${x}`); close(); }, 'minutes')}<footer><button type="button" onClick=${() => { on(''); close(); }}>No time</button><button type="button" onClick=${close}>Done</button></footer></div>`;
}
export const TimePick = ({ id, label, value = '', on, off, cls = 'field' }) => off ? html`<button type="button" id=${id} class="field drop dpick" disabled><span>No time</span></button>`
  : html`<${Pop} id=${id} label="${label}: ${value || 'none'}" cls="${cls} drop dpick ${value ? 'on' : ''}" value=${value} wide=${300} face=${html`<${Icon} n="clock" s=${17} /><span>${value || 'Any time'}</span>`}>${close => html`<${Clock} value=${value} on=${on} close=${close} />`}</${Pop}>`;

/** คำแนะนำที่แตะเติมได้ แทนรายการแนะนำของเบราว์เซอร์ */
export const Hints = ({ list, value, on }) => { const q = value.trim().toLowerCase(), l = [...new Set(list.map(tr))].filter(x => x.toLowerCase() !== q && (!q || x.toLowerCase().includes(q))).slice(0, 6); return l.length > 0 && html`<div class="hints" role="group" aria-label="Suggestions">${l.map(x => html`<button type="button" key=${x} onClick=${() => on(x)}>${x}</button>`)}</div>`; };

/* ---------- รูปประจำตัวเลือก ---------- */
const art = (vb, body) => html`<svg viewBox=${vb} width="24" height="24" aria-hidden="true">${body}</svg>`;
const sprout = () => away() ? html`<g transform="translate(0 -12) scale(.900)">${[0, 72, 144, 216, 288].map(r => html`<path d=${PETAL[world()]} transform="rotate(${r})" fill="#a9b4ff" />`)}</g>` : html`<path d="M0 0V-17" class="stem" /><path d="M0-15C-3-27-15-27-18-24-15-14-7-12 0-15z" class="leaf" /><path d="M0-15c2-13 13-15 17-12-1 9-9 14-17 12z" class="leaf b" />`;
const bloom = c => html`${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a}) scale(1.25)" fill=${c} />`)}<circle r="4.8" fill="#fff5d2" />`;
const Live = ({ f }) => f(); // วาดตอนใช้ เปลี่ยนธีมแล้วเปลี่ยนตาม
export const PRI = [['high', 'Important', art('-17 -17 34 34', html`<path d="M0-15 4.5-5 15-4 7 3.5 9.5 14 0 8.5-9.5 14-7 3.5-15-4-4.5-5z" fill="#ffd564" stroke="#e09600" stroke-width="2" stroke-linejoin="round" />`)], ['medium', 'Normal', art('-17 -17 34 34', html`<${Live} f=${() => bloom('#ffb0c2')} />`)], ['low', 'Little', art('-21 -30 42 32', html`<${Live} f=${sprout} />`)]];
export const dot = c => html`<i class="dot" style=${tint(c)}></i>`;

// บอร์ดแรงบันดาลใจแบบลากวาง พิกัดเป็นหน่วยบนความกว้าง 1000 จึงย่อขยายตามจอได้
import { html, U, mine } from '../core/i18n.js';
import { useRef, useState, useEffect, useLayoutEffect } from '../vendor/preact.js';
import { photoSrc } from '../core/cloud.js';
import { saveCard, addPhotos, canUpload } from '../core/vision.js';
import { cardsOf } from '../core/journey.js';
import { tint } from '../core/config.js';
import { Snail, petal } from './ui.js';
import { open } from './modals.js';
import { Paper, lookOf, paperCls } from './papers.js';

const face = (y = 0) => html`<circle cx="-7" cy=${y} r="2.2" fill="#5b4a5e" /><circle cx="7" cy=${y} r="2.2" fill="#5b4a5e" /><path d="M-3 ${y + 4}q3 3 6 0" stroke="#5b4a5e" stroke-width="1.8" fill="none" stroke-linecap="round" /><circle cx="-12" cy=${y + 4} r="2.6" fill="#ffa6b4" /><circle cx="12" cy=${y + 4} r="2.6" fill="#ffa6b4" />`;
export const STICKERS = {
  star: ['Star', () => html`<path d="M0-30 9-10 30-8 14 7 19 28 0 17-19 28-14 7-30-8-9-10z" fill="#ffd971" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke" />${face(0)}`],
  heart: ['Heart', () => html`<path d="M0 27C-38 0-29-29-10-26-3-25 0-19 0-16 0-19 3-25 10-26 29-29 38 0 0 27z" fill="#ff89a8" stroke="#fff" stroke-width="4" paint-order="stroke" />${face(-3)}`],
  flower: ['Flower', () => html`${[0, 72, 144, 216, 288].map(a => html`<path d=${petal} transform="rotate(${a}) scale(2.4)" fill="#dab0ff" stroke="#fff" stroke-width="1.6" paint-order="stroke" />`)}<circle r="13" fill="#fff5d2" />`],
  cloud: ['Cloud', () => html`<path d="M-24 16a13 13 0 0 1-2-26 18 18 0 0 1 32-7 14 14 0 0 1 20 13 11 11 0 0 1 0 20z" fill="#cbe9ff" stroke="#fff" stroke-width="4" paint-order="stroke" />${face(0)}`],
  sun: ['Sun', () => html`${[0, 45, 90, 135, 180, 225, 270, 315].map(a => html`<path d="M-4-22 0-32 4-22z" fill="#ffb754" transform="rotate(${a})" />`)}<circle r="20" fill="#ffe193" />${face(-2)}`],
  rainbow: ['Rainbow', () => html`<g fill="none" stroke-width="6">${['#ff8b9e', '#ffc297', '#ffe293', '#8edeb8', '#94d4ff'].map((c, i) => html`<path d="M${-29 + i * 5.5} 18a${29 - i * 5.5} ${29 - i * 5.5} 0 0 1 ${58 - i * 11} 0" stroke=${c} />`)}</g><g fill="#fff"><circle cx="-20" cy="18" r="9" /><circle cx="-10" cy="20" r="7" /><circle cx="20" cy="18" r="9" /><circle cx="10" cy="20" r="7" /></g>`],
  mushroom: ['Mushroom', () => html`<path d="M-10 0q-2 20 0 26 10 4 20 0 2-6 0-26z" fill="#fff7ee" /><path d="M-29 4Q-28-28 0-28T29 4Q0 14-29 4z" fill="#ff98a2" /><g fill="#fff"><circle cx="-13" cy="-8" r="5" /><circle cx="5" cy="-17" r="4.5" /><circle cx="15" cy="-3" r="4" /></g>`],
  leaf: ['Leaf', () => html`<path d="M-26 22C-32-14 0-32 28-26 32 6 10 30-26 22z" fill="#8dde99" stroke="#fff" stroke-width="4" paint-order="stroke" /><path d="M-26 22Q-4 2 20-18M-8 7l-3-14M4-4l14 1" stroke="#5f9d6d" stroke-width="2.6" fill="none" stroke-linecap="round" />`],
  moga: ['Moga', () => html`<g transform="translate(0 24) scale(.68)"><${Snail} x=${0} y=${0} mood="happy" /></g>`],
};
export const Sticker = ({ id }) => html`<svg viewBox="-36 -36 72 72" aria-hidden="true">${STICKERS[id]?.[1]()}</svg>`;
const WIDTH = { photo: 250, note: 220, quote: 280, sticker: 100 };
export const spot = y => { const n = cardsOf(y).length; return { year: y, x: 30 + n % 4 * 238, y: 30 + Math.floor(n / 4) * 250 + n % 2 * 22, rot: [-3, 2, -1, 3, -2][n % 5], z: Date.now() }; };

const paper = c => c.kind === 'note' || c.kind === 'quote'; // กระดาษข้อความ ยืดได้ทั้งกว้างและสูง
export function Photo({ id, alt }) {
  const [, again] = useState(0), src = photoSrc(id, () => again(n => n + 1));
  return src ? html`<img src=${src} alt=${alt} draggable="false" />` : html`<span class="waitpic" role="img" aria-label=${alt}></span>`;
}
const Body = ({ c }) => paper(c) ? html`<${Paper} k=${lookOf(c)} /><div class="txt">${c.text && html`<p><${U} t=${c.text} /></p>`}${c.by && html`<small><${U} t=${c.by} /></small>`}</div>` : c.kind === 'sticker' ? html`<${Sticker} id=${c.sticker} />` : html`${c.asset && html`<${Photo} id=${c.asset} alt=${c.text || 'Vision photo'} />`}${c.text && html`<p><${U} t=${c.text} /></p>`}${c.by && html`<small>${c.by}</small>`}`;
const label = c => c.kind === 'sticker' ? `${STICKERS[c.sticker]?.[0]} sticker` : `${{ photo: 'Photo', quote: 'Quote' }[c.kind] || 'Note'}${c.text ? `: ${c.text}` : ''}`;

// ตัวหนังสือใหญ่ที่สุดเท่าที่ลงกระดาษพอดีโดยไม่ตัดกลางคำ ถ้าเล็กสุดแล้วยังไม่พอ กระดาษจะสูงขึ้นเอง
const fit = n => {
  const h = +n.dataset.h, key = `${h}|${n.style.width}|${n.className.replace(/ (up|fitting)\b/g, '')}|${n.textContent}`;
  if (n.fitKey !== key) {
    const t = n.querySelector('.txt'), ok = f => { n.style.fontSize = `${f}px`; return n.offsetHeight <= h + 1 && t.scrollWidth <= t.clientWidth; };
    n.classList.add('fitting');
    let lo = 13, hi = 44;
    while (hi - lo > .5) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
    n.classList.remove('fitting');
    n.fitKey = key; n.fitSize = lo;
  }
  n.style.fontSize = `${n.fitSize}px`;
};

export function Board({ y }) {
  const ref = useRef(), [box, setBox] = useState(0), [live, setLive] = useState(null), [tall, setTall] = useState(560), [over, setOver] = useState(false);
  useEffect(() => { const ro = new ResizeObserver(([e]) => setBox(e.contentRect.width)); ro.observe(ref.current); return () => ro.disconnect(); }, []);
  const k = box / 1000, wide = box >= 620;
  const cards = cardsOf(y).sort((a, b) => a.createdAt - b.createdAt).map((c, i) => { const w = c.w || WIDTH[c.kind] || 220; return { x: 30 + i % 4 * 238, y: 30 + Math.floor(i / 4) * 250, rot: [-2, 1, -1, 2][i % 4], z: 0, ...c, w, ...(live?.id === c.id ? live : null) }; });
  const rank = new Map([...cards].sort((a, b) => a.z - b.z).map((c, i) => [c.id, i + 1]));
  // รูปที่เอียงกินที่กว้างกว่ากรอบของมัน ขยับเข้ามาให้เห็นครบทุกมุมโดยไม่แก้ตำแหน่งที่บันทึกไว้
  const keepIn = n => { const w = n.offsetWidth, h = n.offsetHeight, a = Math.abs(parseFloat(n.style.rotate) || 0) * Math.PI / 180, ex = (w * Math.cos(a) + h * Math.sin(a) - w) / 2, ey = (w * Math.sin(a) + h * Math.cos(a) - h) / 2, l = n.offsetLeft - ex, t = n.offsetTop - ey, W = ref.current.clientWidth, dx = Math.max(12 - l, Math.min(0, W - 12 - (l + w + ex * 2))), dy = Math.max(0, 14 - t); n.style.translate = dx || dy ? `${dx}px ${dy}px` : ''; return t + h + ey * 2 + dy; };
  const measure = () => { if (!wide || !ref.current) return; const ends = [...ref.current.querySelectorAll('.pin')].map(keepIn); if (live) return; const m = Math.max(cards.length ? 560 : 260, ...ends.map(v => Math.round(v) + 36)); if (Math.abs(m - tall) > 1) setTall(m); };
  const fitAll = () => { if (wide) ref.current?.querySelectorAll('.pin[data-h]').forEach(fit); };
  useLayoutEffect(() => { fitAll(); measure(); });
  const again = useRef(); again.current = () => { ref.current?.querySelectorAll('.pin[data-h]').forEach(n => { n.fitKey = ''; }); fitAll(); measure(); };
  useEffect(() => { const run = () => ref.current && again.current(); document.fonts?.ready.then(run); document.fonts?.addEventListener?.('loadingdone', run); return () => document.fonts?.removeEventListener?.('loadingdone', run); }, []); // ฟอนต์ลายมือมาทีหลัง วัดขนาดใหม่
  const start = (e, c, size) => {
    if (e.button) return;
    e.stopPropagation(); if (size) e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY, h0 = size && paper(c) ? e.currentTarget.parentNode.offsetHeight / k : 0; let now = null;
    const move = ev => {
      const dx = (ev.clientX - x0) / k, dy = (ev.clientY - y0) / k;
      if (!now && Math.hypot(dx * k, dy * k) < 5) return;
      ev.preventDefault();
      now = size ? { w: Math.round(Math.min(700, 1000 - c.x, Math.max(60, c.w + dx))), ...(h0 ? { h: Math.round(Math.min(900, Math.max(50, h0 + dy))) } : null) } : { x: Math.round(Math.min(1000 - c.w, Math.max(0, c.x + dx))), y: Math.round(Math.max(0, c.y + dy)) };
      now = { ...now, id: c.id, z: Date.now() }; setLive(now);
    };
    const end = ok => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', no); setLive(null); if (now && ok) saveCard({ x: c.x, y: c.y, rot: c.rot, w: c.w, ...now }); else if (!now && ok && !size) open('card', { id: c.id }); };
    const up = () => end(true), no = () => end(false);
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', no);
  };
  const keys = (e, c) => {
    if (e.key === 'Enter') { e.preventDefault(); return open('card', { id: c.id }); }
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (!d) return;
    e.preventDefault();
    if (e.shiftKey && d[1] && paper(c)) return saveCard({ id: c.id, rot: c.rot, x: c.x, y: c.y, w: c.w, h: Math.min(900, Math.max(50, Math.round(e.currentTarget.offsetHeight / k) + d[1])) });
    saveCard({ id: c.id, rot: c.rot, ...(e.shiftKey ? { x: c.x, y: c.y, w: Math.min(1000 - c.x, Math.max(60, c.w + d[0] + d[1])) } : { w: c.w, x: Math.min(1000 - c.w, Math.max(0, c.x + d[0])), y: Math.max(0, c.y + d[1]) }) });
  };
  const drop = e => { e.preventDefault(); setOver(false); const f = [...(e.dataTransfer?.files || [])]; if (f.length && canUpload()) addPhotos(f, () => spot(y)); };
  return html`<div ref=${ref} class="board2 ${wide ? 'free' : ''} ${over ? 'over' : ''}" style=${wide ? `height:${tall}px` : ''} onDragOver=${e => { if (canUpload()) { e.preventDefault(); setOver(true); } }} onDragLeave=${() => setOver(false)} onDrop=${drop} onLoadCapture=${measure}>
    ${!cards.length && html`<p class="none">An empty sky for your ${y}. Add a picture, some words or a sticker, then drag them anywhere.</p>`}
    ${wide ? cards.map(c => html`<div key=${c.id} class="pin ${c.kind} ${paper(c) ? paperCls(c) : ''} ${c.sticker ? `stk-${c.sticker}` : ''} ${live?.id === c.id ? 'up' : ''}" style="${tint(c.color)};left:${c.x * k}px;top:${c.y * k}px;width:${c.w * k}px;rotate:${c.rot || 0}deg;z-index:${rank.get(c.id)};font-size:${Math.max(13, Math.min(26, c.w * k / 13.5))}px${paper(c) && c.h ? `;min-height:${c.h * k}px` : ''}" data-h=${paper(c) && c.h ? c.h * k : undefined}
        role="button" tabindex="0" aria-label="${label(c)}. Arrow keys move it, Shift and arrow keys resize it, Enter edits it." onPointerDown=${e => start(e, c)} onKeyDown=${e => keys(e, c)}><${Body} c=${c} /><i class="size" onPointerDown=${e => start(e, c, true)} title="Drag to resize"></i></div>`)
    : html`<ul class="wall">${cards.filter(c => c.kind !== 'sticker').map(c => html`<li key=${c.id} class="${c.kind} ${paper(c) ? paperCls(c) : ''}" style=${tint(c.color)}><button aria-label="Edit ${label(c)}" onClick=${() => open('card', { id: c.id })}><${Body} c=${c} /></button></li>`)}</ul>`}</div>`;
}

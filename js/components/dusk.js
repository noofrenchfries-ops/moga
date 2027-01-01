// ทุ่งหญ้าโพล้เพล้หลังเรื่องดี ๆ ใช้ทั้งในสวนและในตะกร้า
import { html } from '../core/i18n.js';
import { useEffect, useRef, useState } from '../vendor/preact.js';
import { useCanvas } from './canvas.js';
import { make as keep, alone } from '../art/keep.js';

/** โหมดมืดหรือธีมกลางคืนไหม ฟังการสลับของเครื่องด้วย */
function useDark() {
  const q = matchMedia('(prefers-color-scheme: dark)'), [, again] = useState(0), cs = getComputedStyle(document.documentElement).colorScheme;
  useEffect(() => { const f = () => again(n => n + 1), o = new MutationObserver(f); q.addEventListener('change', f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-look', 'data-mode', 'data-theme'] }); return () => { q.removeEventListener('change', f); o.disconnect(); }; }, []);
  return cs.includes('light') && cs.includes('dark') ? q.matches : cs.includes('dark');
}
export function Dusk({ solo }) {
  const box = useRef(), live = useRef({ items: [] });
  useCanvas(box, live, solo ? 'alone' : 'keep', useDark() ? 'night' : 'dusk', 300, solo ? alone : keep);
  return html`<span class="dusk6" ref=${box} aria-hidden="true"><canvas></canvas></span>`;
}

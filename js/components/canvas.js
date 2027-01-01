// ผืนผ้าใบที่ขยับได้: วาดราว 30 ภาพต่อวินาที พักเมื่อพ้นจอ และลดความละเอียดเองถ้าเครื่องช้า
import { useEffect, useState } from '../vendor/preact.js';
import { still } from '../core/motion.js';
import { world } from '../core/world.js';
import { skin } from '../core/skin.js';

/** ฝนโปรยเบา ๆ ในวันที่เหนื่อย */
function rainfall(g, W, H, t) { g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const z = (i * 37 % 10) / 10, y = (i * 61.7 + t * (210 + z * 190)) % (H + 40) - 20, x = (i * 83.3 + W * 2 - y * .16) % W; g.strokeStyle = `rgba(226,240,255,${.28 + z * .34})`; g.lineWidth = .8 + z * .8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 9 + z * 9); g.stroke(); } }
/** live.current = { items: [{ id, c, done, to?, ... }], rain?, extra? } คืนขนาด [กว้าง, สูง] เมื่อรู้แล้ว */
export function useCanvas(box, live, name, sky, H, make) {
  const [size, setSize] = useState(null);
  useEffect(() => { const ro = new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; if (w && h) setSize(s => s && Math.abs(s[0] - w) < 1 && Math.abs(s[1] - h) < 1 ? s : [w, h]); }); ro.observe(box.current); return () => ro.disconnect(); }, []);
  useEffect(() => {
    if (!size) return;
    const el = box.current, c = el.querySelector('canvas'), L = live.current, G = L.grow ||= new Map(), g = c.getContext('2d'), h = typeof H === 'function' ? H(size[0]) : H, W = size[0] / size[1] * h; let q = Math.min(2, devicePixelRatio || 1), scene, raf = 0, seen = true, last = 0, slow = 0, count = 0, mx = 0, my = 0, tx = 0, ty = 0, mode = null;
    const k = () => size[1] / h * q, build = () => { c.width = Math.round(size[0] * q); c.height = Math.round(size[1] * q); scene = skin(make)({ W, h, k: k(), time: sky, wide: size[0] > 640 }); };
    build();
    const paint = (now, dt) => { // เรื่องที่เพิ่งเสร็จค่อย ๆ บานหรือสว่างขึ้น
      const quiet = still(), list = L.items.map(x => { const to = x.to ?? (x.done ? 1 : 0), p = G.has(x.id) && !quiet ? G.get(x.id) : to, n = to > p ? Math.min(to, p + dt / 1.1) : Math.max(to, p - dt / .5); G.set(x.id, n); return { ...x, p: n }; });
      mx += (tx - mx) * .08; my += (ty - my) * .08; g.setTransform(k(), 0, 0, k(), 0, 0); g.globalAlpha = 1; scene.draw(g, now, list, mx, my, L.extra || {}); scene.over?.(g, now, mx, my); if (L.rain) rainfall(g, W, h, now);
    };
    const step = ms => {
      raf = requestAnimationFrame(step); if (!seen) return; const quiet = still(); if (quiet !== mode) { mode = quiet; last = 0; } const sig = quiet && L.items.map(x => `${x.id}${x.done}${x.to}`).join() + L.rain + JSON.stringify(L.extra); if (quiet && last && L.sig === sig) return; L.sig = sig;
      if (last && ms - last < 30) return; const dt = last ? Math.min(.1, (ms - last) / 1000) : 0, t0 = performance.now(); last = ms; paint(quiet ? 12 : ms / 1000 + 12, dt);
      slow += performance.now() - t0; if (++count === 45) { if (slow / 45 > 17 && q > 1) { q = Math.max(1, q - .5); build(); } slow = count = 0; }
    };
    raf = requestAnimationFrame(step);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }); io.observe(el);
    const move = e => { if (e.pointerType !== 'mouse') return; const b = el.getBoundingClientRect(); tx = -((e.clientX - b.left) / b.width * 2 - 1); ty = -((e.clientY - b.top) / b.height * 2 - 1); }, out = () => { tx = ty = 0; };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); };
  }, [name, sky, world(), size && size.join()]);
  return size;
}

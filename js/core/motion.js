// การเคลื่อนไหวทั้งแอป: ตามเครื่องเป็นค่าเริ่มต้น แต่ผู้ใช้เปิดหรือปิดเองได้ใน My garden
import { useEffect } from '../vendor/preact.js';
import { S, setUI, setPrefs } from './store.js';

const sys = matchMedia('(prefers-reduced-motion:reduce)');
export const deviceStill = () => sys.matches;
export const still = () => { const m = S.profile.prefs.motion; return m === 'off' || (m !== 'on' && sys.matches); };
export const setMotion = on => setPrefs({ motion: on ? 'on' : 'off' });
export const applyMotion = () => { document.documentElement.dataset.motion = still() ? 'off' : 'on'; };

/** ฉากหนึ่งฉาก: วัดความกว้าง ขยับชั้นตามเมาส์ และหยุดพักเมื่อเลื่อนพ้นจอ */
export function useScene(ref, onWidth) {
  useEffect(() => {
    const el = ref.current, box = el.closest('.hero') || el, ro = new ResizeObserver(([e]) => onWidth(e.contentRect.width)), io = new IntersectionObserver(([e]) => { if (e.isIntersecting) delete el.dataset.away; else el.dataset.away = '1'; });
    ro.observe(el); io.observe(el);
    let raf = 0;
    const move = e => { if (e.pointerType !== 'mouse' || raf || still()) return; raf = requestAnimationFrame(() => { raf = 0; const b = el.getBoundingClientRect(); box.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 2 - 1).toFixed(2)); box.style.setProperty('--my', ((e.clientY - b.top) / b.height * 2 - 1).toFixed(2)); }); };
    const leave = () => { box.style.setProperty('--mx', 0); box.style.setProperty('--my', 0); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);
}

/* ---------- Moga เดินไปหาจุดที่แตะ แล้วค่อยเดินกลับ ---------- */
let base = null, t1 = 0, t2 = 0;
export const setBase = x => { base = x; };
export const stopWalk = () => { clearTimeout(t1); clearTimeout(t2); S.ui.walk = null; };
const trip = (from, to) => ({ x: to, dir: to < from ? -1 : 1, ms: still() ? 0 : Math.min(5200, Math.max(600, Math.abs(to - from) * 9)) });
export function walkTo(e, w) {
  if (base === null || e.target.closest('.tap,.plant')) return;
  const svg = e.currentTarget, m = svg.getScreenCTM();
  if (!m) return;
  const x = Math.min(w - 46, Math.max(46, new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x)), home = base, go = trip(S.ui.walk?.x ?? home, x);
  clearTimeout(t1); clearTimeout(t2); setUI({ walk: go });
  t1 = setTimeout(() => { const b = trip(x, base ?? home); setUI({ walk: b }); t2 = setTimeout(() => setUI({ walk: null }), b.ms); }, go.ms + 5000);
}

/** ไปหาจุดหนึ่ง หยุดทำอะไรสักครู่ แล้วกลับ */
export function visit(x, stay, arrive, done) {
  if (base === null || still()) { arrive(); return done(); }
  const home = base, go = trip(S.ui.walk?.x ?? home, x); go.ms = Math.min(1500, go.ms);
  clearTimeout(t1); clearTimeout(t2); setUI({ walk: go });
  t1 = setTimeout(() => { S.ui.walk = { x, dir: 1, ms: 0 }; arrive(); t2 = setTimeout(() => { const b = trip(x, base ?? home); b.ms = Math.min(2600, b.ms); setUI({ walk: b }); done(); t2 = setTimeout(() => setUI({ walk: null }), b.ms); }, stay); }, go.ms);
}

// สองภาษา: โค้ดเขียนข้อความเป็นอังกฤษ แล้วแปลตอนวาด (คำแปลอยู่ใน th.js)
// สิ่งที่ผู้ใช้พิมพ์เองให้ครอบด้วย <${U} t=${...} /> จะไม่ถูกแปล
import { h, htm } from '../vendor/preact.js';
import { TH, RULES } from './th.js';
import { away, world, onWorld } from './world.js';
import { spaced, ungreen, homeOf } from './words.js';

let now = 'th';
try { now = localStorage.getItem('moga.lang') === 'en' ? 'en' : 'th'; } catch { /* ไม่มีที่เก็บในเครื่อง */ }
export const lang = () => now;
export function setLang(l, fresh) {
  if (l !== 'th') l = 'en';
  if (fresh) memo.clear();
  if (l === now) return;
  memo.clear(); // คำที่จำไว้เป็นของภาษาเดิม
  now = l; document.documentElement.lang = l;
  try { localStorage.setItem('moga.lang', l); } catch { /* ใช้ได้เฉพาะครั้งนี้ */ }
}
document.documentElement.lang = now;

const memo = new Map(); onWorld(() => memo.clear());
export function tr(s) {
  if (typeof s === 'string' && s[0] === '\u2060') return s.slice(1);
  if (now === 'en' && !away() || typeof s !== 'string' || !/[A-Za-z]{2}/.test(s)) return s;
  if (memo.has(s)) return memo.get(s);
  const [, a, x, z] = s.match(/^(\s*)([^]*?)(\s*)$/);
  if (now === 'en') { const o = a + spaced(x, x, false) + z; memo.set(s, o); return o; }
  let out = TH[x];
  if (out === undefined) for (const [re, fn] of RULES) { const m = x.match(re); if (m) { out = fn(...m.slice(1).map(v => v ?? ''), tr); break; } }
  if (out !== undefined && away()) out = spaced(x, out, true);
  if (out === undefined && away() && x.startsWith('บ้านของ ')) out = homeOf();
  if (out === undefined) { globalThis.mogaMiss?.add(x); out = x; }
  if (memo.size > 3000) memo.clear();
  out = a + out + z; memo.set(s, out);
  return out;
}
const kid = c => typeof c === 'string' ? tr(c) : Array.isArray(c) ? c.map(kid) : c, ATTR = ['placeholder', 'aria-label', 'title'];
function hth(type, props, ...kids) {
  if (typeof type === 'string' && props) for (const k of ATTR) if (props[k]) props = { ...props, [k]: tr(props[k]) };
  return h(type, props, ...kids.map(kid));
}
/** โลกอวกาศ: แปลเหมือนกัน และเปลี่ยนเขียวของสวนเป็นม่วงฟ้า */
const INK = ['fill', 'stroke', 'stop-color'];
function hsp(type, props, ...kids) {
  if (type === 'circle' && (props?.fill === '#fff5d2' || props?.fill === '#fff8e1')) props = { ...props, fill: '#ffffff', 'fill-opacity': .35 }; // เกสร → แสงกลางดาว
  if (typeof type === 'string' && props) for (const k of INK) { const c = props[k]; if (typeof c === 'string' && c.startsWith('light-dark')) props = { ...props, [k]: c.replace(/#[0-9a-f]{6}/gi, ungreen) }; else if (c && c[0] === '#') { const n = ungreen(c); if (n !== c) props = { ...props, [k]: n }; } }
  return hth(type, props, ...kids);
}
// htm จำส่วนที่ไม่มีตัวแปรไว้ต่อหนึ่งฟังก์ชัน จึงแยกคนละตัวต่อธีมและภาษา ไม่งั้นคำของธีมก่อนหน้าจะค้าง
const by = {};
export const html = (...a) => { const k = away() ? world() + now : now; return (by[k] ??= htm.bind(away() ? (...x) => hsp(...x) : now === 'en' ? h : hth))(...a); };
/** ข้อความของผู้ใช้ ไม่แปล */
export const U = ({ t }) => t;
/** แบบเดียวกันสำหรับ title, aria-label: ติดเครื่องหมายที่มองไม่เห็นไว้ข้างหน้า tr จะไม่แปล */
const MARK = '\u2060';
export const mine = s => s ? MARK + s : s;

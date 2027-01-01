// โปสการ์ดของวัน: 1 วัน = 1 ภาพ วาดจากสิ่งที่บันทึกไว้จริงเท่านั้น ไม่ต้องเก็บรูป
import { S, all, setPrefs } from './store.js';
import { doneFor } from './days.js';
import { habits, marked, winsOf } from './habits.js';
import { addDays, cardDay, dayOf, parse, iso } from './dates.js';
import { colorOf } from './config.js';

const kind = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
/** วันนี้ใช้ doneFor ส่วนวันก่อน ๆ ก็เหมือนกัน นิสัยที่ติ๊กนับเป็นดอกไม้ด้วย */
export function picture(d) {
  const mood = S.journal[d]?.mood || '', wins = winsOf(d), tasks = doneFor(d), small = habits().filter(h => marked(h, d));
  const flowers = [...tasks.map(t => ({ c: colorOf(S.categories[t.categoryId]?.color || 'rose')[0], kind: kind(t.categoryId || t.id) })), ...small.map(h => ({ c: colorOf(h.color)[0], kind: kind(h.id) }))];
  const best = [...wins].filter(w => w.name.trim()).sort((a, b) => b.rate - a.rate);
  return { d, mood, month: +d.slice(5, 7), seed: Math.round(parse(d).getTime() / 864e5), flowers, flies: wins.map(w => w.rate), words: best.map(w => w.name), any: !!(mood || flowers.length || wins.length) };
}
const has = d => !!(S.journal[d]?.mood || winsOf(d).length || doneFor(d).length || habits().some(h => marked(h, d)));
/** วันที่ภาพยังวาดไม่เสร็จ (ส่งตอน 7 โมงเช้าของวันถัดไป) */
export const drawing = () => { const d = cardDay(), seen = S.profile.prefs.card; return seen && seen >= d ? addDays(seen, 1) : d; };
/** ทุกวันที่มีอะไรบันทึกไว้ เก่าไปใหม่ ไม่รวมวันนี้ (ภาพของวันนี้ยังวาดอยู่) */
export function pictured() {
  const s = new Set(); for (const j of all('journal')) if (j.mood || winsOf(j.id).length) s.add(j.id); for (const t of all('tasks')) if (t.status === 'done') s.add(dayOf(t.completedAt)); for (const h of habits()) Object.keys(h.marks || {}).forEach(d => marked(h, d) && s.add(d));
  return [...s].filter(d => d < drawing()).sort();
}
/** ใบล่าสุดที่ยังไม่ได้เปิด */
export function newCard() { const d = pictured().at(-1); return d && d > (S.profile.prefs.card || '') ? d : ''; }
export const cardSeen = d => { if (d > (S.profile.prefs.card || '')) setPrefs({ card: d }); };
/** วันนี้เมื่อปีก่อน เดือนก่อน หรือสัปดาห์ก่อน */
export function lookBack(skip) {
  const now = parse(S.day), at = (y, m) => { const x = new Date(now.getFullYear() - y, now.getMonth() - m, now.getDate()); return x.getDate() === now.getDate() ? iso(x) : ''; };
  const [d, when] = [[at(1, 0), 'A year ago today'], [at(0, 6), 'Six months ago today'], [at(0, 1), 'A month ago today'], [addDays(S.day, -7), 'A week ago today']].find(([x]) => x && x !== skip && has(x)) || [];
  return d ? { d, when } : null;
}

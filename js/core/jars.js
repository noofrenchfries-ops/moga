// ขวดเดือนละใบ: เรื่องดี ๆ ของแต่ละเดือนอยู่ในขวดของเดือนนั้น ไม่ต้องเก็บอะไรเพิ่ม นับจากบันทึกของแต่ละวัน
import { S, setPrefs } from './store.js';
import { allWins } from './habits.js';
import { addDays, cardDay } from './dates.js';

export const monthNow = () => S.day.slice(0, 7);
export const winsIn = m => allWins().filter(w => w.day.startsWith(m));
/** เดือนที่มีขวดบนชั้น เก่าไปใหม่ เดือนนี้อยู่ด้วยเสมอ */
export const shelf = () => [...new Set([...allWins().map(w => w.day.slice(0, 7)), monthNow()])].sort();
export const nextMonth = m => addDays(m + '-01', 32).slice(0, 7);
/** ขวดของเดือนที่แล้วที่ Moga ยังไม่ได้เอามาให้ดู (มาตอน 7 โมงเช้าวันแรกของเดือน) */
export function newJar() { const m = addDays(cardDay().slice(0, 7) + '-01', -1).slice(0, 7); return m > (S.profile.prefs.jar || '') && winsIn(m).length ? m : ''; }
export const jarSeen = m => { if (m > (S.profile.prefs.jar || '')) setPrefs({ jar: m }); };
/** สรุปจากที่จดไว้จริง: กี่เรื่อง กี่วัน สามเรื่องที่ให้ดอกไม้มากที่สุด เรื่องที่ชื่อซ้ำ และต้นที่ได้ใบมากที่สุด */
export function recap(m) {
  const list = winsIn(m), named = list.filter(w => w.name.trim()), count = {}, trees = {};
  for (const w of named) count[w.name.trim()] = (count[w.name.trim()] || 0) + 1;
  for (const w of list) if (S.goals[w.be]) trees[w.be] = (trees[w.be] || 0) + 1;
  const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]), seen = new Set();
  return { list, days: new Set(list.map(w => w.day)).size, best: [...named].sort((a, b) => b.rate - a.rate).filter(w => !seen.has(w.name.trim()) && seen.add(w.name.trim())).slice(0, 3),
    often: top(count).filter(x => x[1] > 1).slice(0, 3), tree: top(trees)[0] };
}

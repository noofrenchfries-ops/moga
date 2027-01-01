// นิสัยและบันทึกประจำวัน
// habit: {id,name,color,days:[0-6],every?,from?,marks:{'YYYY-MM-DD': xpที่ได้}}   journal: {id:'YYYY-MM-DD',mood,what,rate,text}
import { S, all, byName, emitPut, emitDrop, toast, gainXp, newId, go, setUI } from './store.js';
import { addDays, diffDays, parse, today, pl } from './dates.js';

export const HABIT_XP = 5;
export const MOODS = { great: ['Great', 'butter'], good: ['Good', 'peach'], ok: ['Neutral', 'mint'], tired: ['Tired', 'peri'], stressed: ['Stressed', 'rose'] };
export const habits = () => byName('habits').sort((a, b) => (a.pos ?? a.createdAt) - (b.pos ?? b.createdAt));
/** ช่วงของวัน: [ชื่อ, ไอคอน, สี] */
export const PARTS = { morning: ['Morning', 'dawn', 'butter'], any: ['Any time', 'flutter', 'mint'], evening: ['Evening', 'asleep', 'peri'] };
export const partOf = h => PARTS[h.when] ? h.when : 'any';
/** แบ่งนิสัยเป็นชุด เอาชุดที่ตรงกับเวลาตอนนี้ขึ้นก่อน */
export function inParts(list, byClock) {
  const order = byClock && new Date().getHours() >= 16 ? ['evening', 'any', 'morning'] : ['morning', 'any', 'evening'];
  return order.map(k => [k, list.filter(h => partOf(h) === k)]).filter(p => p[1].length);
}
/** เลื่อนขึ้นหนึ่งลำดับในชุดเดียวกัน */
export function moveUp(id) {
  const l = habits().filter(h => partOf(h) === partOf(S.habits[id])), i = l.findIndex(h => h.id === id), a = l[i - 1], b = l[i];
  if (!a) return;
  const p = a.pos ?? a.createdAt, q = b.pos ?? b.createdAt;
  emitPut('habits', { ...a, pos: q }); emitPut('habits', { ...b, pos: p });
}
/** ไปที่ตารางนิสัยในหน้าตะกร้า */
export const seeHabits = () => { setUI({ zoom: 'today', zdir: '', pick: S.day }); go('tasks'); setTimeout(() => document.getElementById('habits')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 120); };
export const dow = d => parse(d).getDay();
/** every: ทุกกี่วัน (2 = วันเว้นวัน) นับจากวัน from ถ้าไม่มีใช้วันในสัปดาห์ */
export const planned = (h, d) => h.every ? diffDays(h.from, d) % h.every === 0 : h.days.includes(dow(d));
export const marked = (h, d) => d in h.marks;
export const total = h => Object.keys(h.marks).length;
export const todayHabits = () => habits().filter(h => planned(h, S.day) || marked(h, S.day));
export const weekOf = d => { const m = addDays(d, -((dow(d) + 6) % 7)); return [0, 1, 2, 3, 4, 5, 6].map(n => addDays(m, n)); };
export const freq = h => h.every ? 'Every other day' : h.days.length === 7 ? 'Every day' : `${pl(h.days.length, 'day')} a week`;

/** จำนวนครั้งที่ทำติดกันตามวันที่ตั้งไว้ วันนี้ยังไม่ติ๊กไม่นับว่าขาด */
export function habitStreak(h) {
  let d = S.day, n = 0;
  if (!marked(h, d)) d = addDays(d, -1);
  for (let i = 0; i < 1500; i++, d = addDays(d, -1)) { if (marked(h, d)) n++; else if (planned(h, d)) break; }
  return n;
}
export function toggleHabit(id, d) {
  const h = S.habits[id];
  if (!h || d > today()) return;
  const marks = { ...h.marks };
  if (d in marks) { const xp = marks[d]; delete marks[d]; emitPut('habits', { ...h, marks }); if (xp) gainXp(Math.max(0, S.profile.xp - xp)); return; }
  const xp = d === today() ? HABIT_XP : 0; // ติ๊กย้อนหลังได้ แต่ไม่ได้ XP
  marks[d] = xp;
  emitPut('habits', { ...h, marks });
  if (xp) { gainXp(S.profile.xp + xp); toast(`${h.name} +${xp} XP`); }
}
export function saveHabit(x) {
  const old = x.id && S.habits[x.id];
  const h = old ? { ...old, ...x } : { ...x, id: newId(), createdAt: Date.now(), marks: {} };
  emitPut('habits', h); return h;
}
export function removeHabit(id) {
  const h = emitDrop('habits', id);
  toast(`Deleted "${h.name}"`, 'Undo', () => emitPut('habits', h));
}

export const entry = d => ({ mood: '', what: '', rate: 0, text: '', good: '', ...S.journal[d] });
export function saveEntry(d, patch) {
  const e = { ...entry(d), ...patch, id: d };
  if (e.mood || e.what.trim() || e.rate || e.text.trim() || e.good.trim() || e.wins?.length || e.noSpend || Object.keys(e.ask || {}).length) emitPut('journal', e);
  else if (S.journal[d]) emitDrop('journal', d);
}

/* ---------- เรื่องดี ๆ: 1 เรื่อง = หิ่งห้อย 1 ตัว ดอกไม้ที่ให้ (rate 0-5) กำหนดขนาดและความสว่าง ---------- */
/** ของเดิมจากช่องแบบเก่า (good และ what+rate) นับเป็นเรื่องแรก ๆ */
export const winsOf = d => { const e = entry(d); return [...(e.good.trim() ? [{ id: 'good', name: e.good, rate: e.goodRate || 0 }] : []), ...(e.what.trim() || e.rate ? [{ id: 'old', name: e.what, rate: e.rate }] : []), ...(e.wins || [])]; };
export function saveWin(d, x) {
  if (x.id === 'good') return saveEntry(d, { good: x.name, goodRate: x.rate });
  if (x.id === 'old') return saveEntry(d, { what: x.name, rate: x.rate });
  const list = entry(d).wins || [], doc = { id: x.id || newId(), name: x.name, rate: x.rate, ...(x.be && { be: x.be }) };
  saveEntry(d, { wins: x.id ? list.map(w => w.id === x.id ? doc : w) : [...list, doc] });
}
export function removeWin(d, x) {
  const { what, rate, good, goodRate = 0, wins = [] } = entry(d);
  saveEntry(d, x.id === 'good' ? { good: '', goodRate: 0 } : x.id === 'old' ? { what: '', rate: 0 } : { wins: wins.filter(w => w.id !== x.id) });
  toast(`Deleted "${x.name}"`, 'Undo', () => saveEntry(d, { what, rate, good, goodRate, wins }));
}
/** ทุกเรื่องในขวด ใหม่สุดก่อน */
export const allWins = () => all('journal').sort((a, b) => b.id.localeCompare(a.id)).flatMap(j => winsOf(j.id).reverse().map(w => ({ ...w, day: j.id })));
/** ชื่อที่เคยใส่ เรียงตามที่ใช้บ่อย ไว้แตะแทนการพิมพ์ */
export const winNames = () => { const m = {}; for (const j of all('journal')) for (const w of winsOf(j.id)) if (w.name.trim() && w.name.trim().length < 32) m[w.name.trim()] = (m[w.name.trim()] || 0) + 1; return Object.keys(m).sort((a, b) => m[b] - m[a]); };

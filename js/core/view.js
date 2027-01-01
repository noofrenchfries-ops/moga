// มุมของสวน: เลือกฉากและช่วงเวลา และของในวันนั้นที่จะไปอยู่ในฉาก
import { emojiOf } from '../ios/emoji.js';
import { away } from './world.js';
import { S, setUI, go, sortTasks, setStatus } from './store.js';
import { openOn, doneFor } from './days.js';
import { habits, planned, marked, seeHabits, toggleHabit } from './habits.js';
import { billsOn, billsSoon, paidTx, groupColor, togglePaid } from './money.js';
import { colorOf } from './config.js';

export const VIEWS = { meadow: 'Flower meadow', pond: 'Lotus pond', forest: 'Firefly forest', village: 'Snow village', classic: 'Moga’s first garden' };
export const TIMES = [['auto', 'By the clock'], ['dawn', 'Dawn'], ['day', 'Daylight'], ['dusk', 'Sunset'], ['night', 'Nighttime']];
export const viewNow = () => away() ? 'meadow' : VIEWS[S.profile.prefs.view] ? S.profile.prefs.view : 'meadow';
export function skyOf(day = S.day) { const p = S.profile.prefs.sky; if (p && p !== 'auto') return p; if (day !== S.day) return 'day'; const h = new Date().getHours(); return h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night'; }
export const inkOf = (view, sky) => away() || view === 'pond' || sky === 'dusk' || sky === 'night' ? 'light' : 'dark';

/** ทุกเรื่องของวัน: สิ่งที่อยากทำ นิสัย และบิล */
export function thingsOf(day) {
  const kind = id => [...id].reduce((a, c) => a + c.charCodeAt(0), 0), tasks = [...sortTasks(openOn(day), 'due'), ...doneFor(day)].map(t => ({ id: t.id, name: t.title, at: t.createdAt, c: colorOf(S.categories[t.categoryId]?.color || 'rose')[0], e: emojiOf(S.categories[t.categoryId]), done: t.status === 'done', kind: kind(t.categoryId || t.id), flip: on => setStatus(t.id, on ? 'done' : 'todo'), xp: () => S.tasks[t.id]?.xp, open: () => setUI({ editor: { id: t.id } }) }));
  const small = day > S.day ? [] : habits().filter(h => planned(h, day) || marked(h, day)).map(h => ({ id: h.id, name: h.name, at: h.createdAt, c: colorOf(h.color)[0], e: '🔁', done: marked(h, day), kind: kind(h.id), flip: () => toggleHabit(h.id, day), open: seeHabits }));
  const bills = (day === S.day ? billsSoon() : billsOn(day)).map(({ b, m }) => ({ id: b.id + m, name: b.name, at: b.createdAt, c: colorOf(groupColor(b.group))[0], e: '💸', done: !!paidTx(b, m), kind: kind(b.id), flip: () => togglePaid(b, m), open: () => go('money') }));
  return [...tasks, ...small, ...bills].sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
}
/** ถ้ามีมากกว่าที่ฉากวางได้ เลือกมาให้สัดส่วนเสร็จกับยังไม่เสร็จใกล้ของจริง */
export function pickSome(list, max) { if (list.length <= max) return list; const did = list.filter(x => x.done), n = did.length ? Math.min(did.length, Math.max(1, Math.round(max * did.length / list.length))) : 0, keep = new Set([...(n ? did.slice(-n) : []), ...list.filter(x => !x.done).slice(0, max - n)]); return list.filter(x => keep.has(x)).slice(0, max); }
const WORD = { meadow: ['flower', 'in bloom'], pond: ['lotus', 'in bloom'], forest: ['mushroom', 'glowing'], village: ['house', 'lit'], classic: ['flower', 'in bloom'] };
export function lineOf(view, list) { const n = list.filter(x => x.done).length, m = list.length, [a, b] = WORD[view]; if (!m) return ''; const s = a === 'lotus' ? 'lotuses' : a + 's'; return n === m ? `Every ${a} is ${b}` : `${n} of ${m} ${s} ${b}`; }
export const heroCls = day => { const v = viewNow(); return v === 'classic' ? '' : `painted ink-${inkOf(v, skyOf(day))}`; };

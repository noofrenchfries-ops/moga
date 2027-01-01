// วันของฉัน: ซูมสวน, เรื่องที่ทำและไม่ได้ทำ, เรื่องดี ๆ ในขวด และคำพูดจากสิ่งที่เกิดขึ้นจริง
import { S, all, setUI, go, dueNow, doneToday, onDay, updateTask, setStatus, moveToDay, toast } from './store.js';
import { dayOf, pl } from './dates.js';
import { entry } from './habits.js';

const FAR = { list: 0, today: 1, week: 2, month: 3, year: 4 };
/** แถบในตะกร้า: list = ทุกเรื่องรวมกัน (ไม่มีแถบ), today = วันเดียว, week = ทางเดิน 7 วัน, month = แผนที่, year = สวน 12 แปลง */
export function zoomTo(zoom, day = S.ui.pick) {
  const dir = FAR[zoom] < FAR[S.ui.zoom] ? 'in' : FAR[zoom] > FAR[S.ui.zoom] ? 'out' : '';
  setUI({ zoom, zdir: dir, pick: day, month: day.slice(0, 7), find: '', bell: false });
  go('tasks');
}
/** รายการทั้งหมดในตะกร้า */
export const openList = () => { setUI({ zoom: 'list', zdir: '' }); go('tasks'); };
// แต่ละวันจบในตัวเอง เรื่องของวันก่อนไม่ตามมาเอง
const isPast = t => (t.due || t.start) < S.day && !(t.due >= S.day);
export const todayOpen = () => dueNow().filter(t => !isPast(t));
const doneOn = d => all('tasks').filter(t => t.status === 'done' && dayOf(t.completedAt) === d);
export const openOn = d => d === S.day ? todayOpen() : onDay(d).filter(t => t.status !== 'done' && t.status !== 'skip');
export const skipFor = d => onDay(d).filter(t => t.status === 'skip');
export const doneFor = d => d === S.day ? doneToday() : doneOn(d);
export function skip(t) {
  setStatus(t.id, 'skip');
  toast('Not done today, and that is okay', 'Undo', () => setStatus(t.id, t.status));
}
/** ยกไปวันอื่น เกิดขึ้นเมื่อกดเท่านั้น */
export function carry(t, day) {
  const { due, start, time, status } = t;
  moveToDay(t.id, day);
  toast(day === S.day ? 'Moved to today' : 'Moved to tomorrow', 'Undo', () => updateTask(t.id, { due, start, time, status }));
}

const DID = { work: 'You took care of work today. Now breathe.', cooking: 'You cooked today. The garden smells lovely.', health: 'You looked after yourself today. I noticed.', outing: 'You went out today! What did you see?', learning: 'You learned something today. A new leaf for you.', rest: 'You rested today. That counts too.', personal: 'Life feels a little tidier today.', entertainment: 'You had fun today. More of that, please.', 'content creation': 'You made something today. How lovely.', 'side hustle': 'You planted a seed for future you today.', finance: 'Money feels a bit calmer today.' };
const FEEL = { great: 'What a bright day. I can feel it from here.', good: 'A good day smells like petals.', ok: 'A steady kind of day. I like those.', tired: 'Tired is okay. Soft rain, slow day.', stressed: 'Breathe with me. I lit some fireflies for you.' };
export function mogaLine() {
  const done = doneToday().sort((a, b) => b.completedAt - a.completedAt), said = done.map(t => DID[S.categories[t.categoryId]?.name.toLowerCase()]).find(Boolean);
  if (said) return said;
  if (done.length) return `${pl(done.length, 'little thing')} bloomed today. Look at that.`;
  return FEEL[entry(S.day).mood] || (todayOpen().length ? 'Start with whichever feels nice.' : 'An open day. Plenty of room to wander.');
}

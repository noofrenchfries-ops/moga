// เป้าหมาย บอร์ดแรงบันดาลใจ และไอเดีย
import { S, all, emitPut, emitDrop, toast, newId, gainXp, addTask, updateTask, removeEntity, setUI, setPrefs } from './store.js';
import { addDays, dayOf, diffDays, parse } from './dates.js';

export const GOAL_XP = 50;
export const yearDoc = y => ({ word: '', text: '', ...S.vision[y] });
export function saveYear(y, patch) {
  const d = { ...yearDoc(y), ...patch, id: y };
  const r = d.reset || {}, any = d.word.trim() || d.text.trim() || Object.values(d.back || {}).some(l => l.length) || r.letgo?.length || [r.keep, r.change, r.create].some(t => t?.trim());
  if (any) emitPut('vision', d); else if (S.vision[y]) emitDrop('vision', y);
}
export const goalsOf = y => all('goals').filter(g => g.kind !== 'be' && (!y || g.year === y)).sort((a, b) => !!a.achievedAt - !!b.achievedAt || a.createdAt - b.createdAt);
export const steps = g => all('tasks').filter(t => t.goalId === g.id);
/** ต้นไม้โตตามขั้นที่ทำเสร็จ การเพิ่มขั้นใหม่ไม่ทำให้หดลง */
export const growth = g => g.achievedAt ? 1 : Math.min(.9, steps(g).filter(t => t.status === 'done').length * .15);
export const saveGoal = x => { const g = x.id ? { ...S.goals[x.id], ...x } : { ...x, id: newId(), createdAt: Date.now(), achievedAt: null }; emitPut('goals', g); return g; };
export const removeGoal = id => removeEntity('goals', id);
export function toggleGoal(id) {
  const g = S.goals[id], on = !g.achievedAt;
  emitPut('goals', { ...g, achievedAt: on ? Date.now() : null });
  gainXp(Math.max(0, S.profile.xp + (on ? GOAL_XP : -GOAL_XP)));
  if (on) toast(`Goal achieved! +${GOAL_XP} XP`, 'Undo', () => toggleGoal(id));
}

/* ---------- บอร์ด: ข้อความและรูป ---------- */
import { photos as assets } from './cloud.js';
export const canUpload = () => true;
async function shrink(file) { // ย่อรูปก่อนเก็บ จะได้ไม่เปลืองพื้นที่
  if (file.type === 'image/gif') return file;
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('encode')), 'image/jpeg', .86));
}
export async function addPhotos(files, place = () => ({})) {
  let bad = 0;
  setUI({ uploading: files.length });
  for (const f of files) {
    try {
      if (!f.type.startsWith('image/')) throw Error('type');
      const r = await assets.upload(await shrink(f));
      emitPut('cards', { id: newId(), kind: 'photo', asset: r.id, text: '', by: '', color: 'stone', createdAt: Date.now(), ...place() });
    } catch { bad++; }
  }
  setUI({ uploading: 0 });
  if (bad) toast(`${bad === 1 ? 'One photo' : `${bad} photos`} could not be added. Try a JPG or PNG.`);
}
export const saveCard = x => emitPut('cards', x.id ? { ...S.cards[x.id], ...x } : { ...x, id: newId(), createdAt: Date.now() });
export function removeCard(id) {
  const c = emitDrop('cards', id);
  toast(`${{ photo: 'Photo', sticker: 'Sticker' }[c.kind] || 'Text'} removed`, 'Undo', () => emitPut('cards', c));
  if (c.asset) setTimeout(() => { if (!S.cards[id]) assets.delete(c.asset); }, 9000); // พ้นช่วงเลิกทำแล้วค่อยลบไฟล์จริง
}

/* ---------- ไอเดีย ---------- */
export const KINDS = { idea: ['Idea', 'lilac'], note: ['Note', 'butter'], ref: ['Reference', 'sky'] };
export const linkIn = s => s.match(/https?:\/\/[^\s<>"']+/)?.[0] || '';
export const saveIdea = x => { const d = x.id ? { ...S.ideas[x.id], ...x } : { ...x, id: newId(), createdAt: Date.now(), taskId: '' }; emitPut('ideas', d); return d; };
export function removeIdea(id) { const x = emitDrop('ideas', id); toast('Deleted', 'Undo', () => emitPut('ideas', x)); }
export const collections = () => [...new Set(all('ideas').map(x => x.collection).filter(Boolean))].sort();
/** ยังลอยอยู่บนฟ้า ไม่ได้ลงมือและยังไม่ใช่เป้าหมาย */
export const floating = x => !S.tasks[x.taskId] && !S.goals[x.goalId];
/** ไอเดียกลายเป็นเป้าหมาย ก้าวแรกที่เคยทำไว้ตามไปด้วย */
export function goalFrom(id, g) { if (!S.ideas[id]) return; saveIdea({ id, goalId: g.id }); const t = S.tasks[S.ideas[id].taskId]; if (t && !t.goalId) updateTask(t.id, { goalId: g.id }); settled(); }
/** ก้าวแรกเล็ก ๆ ของไอเดีย */
export function firstStep(id, title, due) { const x = S.ideas[id], t = addTask({ title, due, goalId: S.goals[x.goalId] ? x.goalId : '', notes: x.text.trim() }); saveIdea({ id, taskId: t.id }); settled(); return t; }
/* สัปดาห์ละหนึ่งดวง: ไอเดียที่ยังลอยอยู่ เก่าสุดก่อน ที่บอกว่าเก็บไว้ก่อนจะพัก 4 สัปดาห์ */
const monday = d => addDays(d, -((parse(d).getDay() + 6) % 7));
export const askedThisWeek = () => S.profile.prefs.star === monday(S.day);
export const settled = () => { setPrefs({ star: monday(S.day) }); setUI({ another: false }); };
export const starNow = () => all('ideas').filter(x => x.kind === 'idea' && floating(x) && dayOf(x.createdAt) < S.day && (!x.rest || diffDays(x.rest, S.day) >= 28)).sort((a, b) => a.createdAt - b.createdAt)[0];
export const keepStar = id => { saveIdea({ id, rest: S.day }); settled(); toast('Kept in the sky. Moga will ask again in a month.', 'Undo', () => saveIdea({ id, rest: '' })); };
export const letStarGo = id => { settled(); const x = emitDrop('ideas', id); toast('Let go. The sky feels lighter.', 'Undo', () => emitPut('ideas', x)); };
export function plant(id) {
  const x = S.ideas[id], [head, ...rest] = x.text.trim().split('\n'), long = head.length > 120;
  const t = addTask({ title: long ? head.slice(0, 117) + '…' : head, notes: (long ? x.text : rest.join('\n')).trim() });
  saveIdea({ id, taskId: t.id });
  setUI({ editor: { id: t.id } });
}

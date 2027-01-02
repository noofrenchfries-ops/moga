// คอนเทนต์ (หน้าท้องฟ้า): หนึ่งคลิปคือว่าวหนึ่งตัว ยิ่งใกล้ลงยิ่งลอยสูง แยกตามช่อง ไม่มี XP
import { S, all, emitPut, emitDrop, newId, toast } from './store.js';
import { addDays, parse, diffDays } from './dates.js';

/** ขั้นของคลิป: [รหัส, ชื่อ, ไอคอน] */
export const STAGES = [['idea', 'Clip ideas', 'bulb'], ['film', 'Filming', 'film'], ['edit', 'Editing', 'cut'], ['ready', 'Ready to post', 'clock']];
/** โพสต์แล้วไม่อยู่บนกระดาน แต่ไปเก็บในคลัง */
export const STEPS = [...STAGES, ['posted', 'Posted', 'send']];
/** ขั้นเขียนบทถูกเอาออก คลิปเก่าที่เคยอยู่ขั้นนั้นนับเป็นไอเดีย */
export const stageOf = c => c.stage === 'script' ? 'idea' : c.stage;
export const stepOf = s => Math.max(0, STEPS.findIndex(x => x[0] === s));
export const APPS = ['TikTok', 'YouTube', 'Instagram', 'Facebook', 'Lemon8', 'X'];
export const HUES = ['rose', 'sky', 'butter', 'mint', 'lilac', 'peach', 'peri', 'lime'];

/* ---------- ช่อง ---------- */
export const channels = () => all('channels').sort((a, b) => a.createdAt - b.createdAt);
export const chanOf = c => S.channels[c?.ch];
export const hueOf = c => chanOf(c)?.color || 'stone';
export function saveChannel(p, id) { const x = { name: '', apps: [], tags: '', note: '', color: HUES[channels().length % HUES.length], id: newId(), createdAt: Date.now(), ...S.channels[id], ...p }; emitPut('channels', x); return x; }
/** ลบช่องแล้วคลิปยังอยู่ แค่ไม่มีช่อง */
export function removeChannel(id) { const x = emitDrop('channels', id); toast('Channel removed. Its clips are still here.', 'Undo', () => emitPut('channels', x)); }

/* ---------- รายการและหมวดของช่อง ----------
   channel.shows = [{ id, name, total, state: 'go' | 'done' | 'open', past }]  total 0 = ไม่กำหนดจำนวน, past = คลิปที่ทำไว้ก่อนจดในแอป
   channel.types = [{ id, name, color, look }]  คลิปเก็บแค่ show และ type เป็น id */
const LISTS = { show: 'shows', type: 'types' };
export const SHOW_STATES = [['go', 'In the making'], ['done', 'Finished'], ['open', 'Keeps going']];
export const partsOf = (ch, k) => S.channels[ch]?.[LISTS[k]] || [];
export const partOf = (c, k) => partsOf(c?.ch, k).find(x => x.id === c[k]);
export const clipsIn = (ch, k, id) => clips(ch).filter(c => c[k] === id).sort((a, b) => a.createdAt - b.createdAt);
export function savePart(ch, k, p, id) { const c = S.channels[ch]; if (!c) return; const l = partsOf(ch, k), x = { id: id || newId(), ...(k === 'show' ? { name: '', total: 0, state: 'go', past: 0 } : { name: '', color: HUES[l.length % HUES.length], look: '' }), ...l.find(v => v.id === id), ...p }; emitPut('channels', { ...c, [LISTS[k]]: l.some(v => v.id === x.id) ? l.map(v => v.id === x.id ? x : v) : [...l, x] }); return x; }
/** ลบแล้วคลิปยังอยู่ แค่ไม่มีป้ายนั้น เลิกทำได้ */
export function removePart(ch, k, id) { const c = S.channels[ch]; if (!c) return; const before = partsOf(ch, k); emitPut('channels', { ...c, [LISTS[k]]: before.filter(x => x.id !== id) }); toast('Removed. Its clips are still here.', 'Undo', () => S.channels[ch] && emitPut('channels', { ...S.channels[ch], [LISTS[k]]: before })); }

/* ---------- คลิป ---------- */
const rank = c => c.order ?? c.createdAt;
export const clips = ch => all('clips').filter(c => !ch || c.ch === ch);
export const inStage = (stage, ch) => clips(ch).filter(c => stageOf(c) === stage).sort(stage === 'posted' ? (a, b) => (b.posted || '').localeCompare(a.posted || '') || rank(b) - rank(a) : (a, b) => rank(a) - rank(b));
export const kinds = () => [...new Set(all('clips').map(c => c.kind).filter(Boolean))].sort();
export function saveClip(p, id) {
  const old = S.clips[id], x = { title: '', ch: '', kind: '', show: '', type: '', stage: 'idea', script: '', caption: '', tags: '', link: '', plan: '', posted: '', up: {}, idea: '', id: newId(), createdAt: Date.now(), order: Date.now(), ...old, ...p };
  if (x.stage === 'posted' && !x.posted) x.posted = S.day; if (x.stage !== 'posted') x.posted = ''; if (stepOf(x.stage) < 3 || old?.stage === 'posted' && x.stage !== 'posted') x.up = {};
  // ไม่ได้ติ๊กแยกแพลตฟอร์มไว้ = ลงครบทุกที่ของช่อง
  if (x.stage === 'posted' && old?.stage !== 'posted' && !Object.keys(x.up || {}).length) x.up = Object.fromEntries((chanOf(x)?.apps || []).map(a => [a, x.posted]));
  emitPut('clips', x); return x;
}
/** ย้ายขั้น before = คลิปที่จะไปอยู่ก่อนหน้า */
export function moveClip(id, stage, before) {
  const old = S.clips[id]; if (!old) return; const l = inStage(stage).filter(c => c.id !== id), i = l.findIndex(c => c.id === before), order = stage === 'posted' ? rank(old) : !l.length ? rank(old) : i < 0 ? rank(l[l.length - 1]) + 1000 : i === 0 ? rank(l[0]) - 1000 : (rank(l[i - 1]) + rank(l[i])) / 2;
  if (stage === old.stage && (stage === 'posted' || order === rank(old))) return;
  saveClip({ stage, order }, id);
  if (stage === 'posted' && old.stage !== 'posted') toast('Posted! Kept in the archive.', 'Undo', () => S.clips[id] && emitPut('clips', old));
}
export function removeClip(id) { const x = emitDrop('clips', id); toast('Deleted', 'Undo', () => emitPut('clips', x)); }
/** ติ๊กทีละแพลตฟอร์ม ครบทุกที่แล้วเข้าคลังเอง */
export const setUp = (c, app) => { const up = { ...c.up }; if (up[app]) delete up[app]; else up[app] = S.day; emitPut('clips', { ...c, up }); if (c.stage === 'ready' && (chanOf(c)?.apps || []).every(a => up[a])) moveClip(c.id, 'posted'); };
export const planOn = (id, day) => { const c = S.clips[id]; if (c && c.stage !== 'posted') emitPut('clips', { ...c, plan: day }); };
export const fullCaption = c => [c.caption, c.tags].map(x => (x || '').trim()).filter(Boolean).join('\n\n');
export const clipOfIdea = id => all('clips').find(c => c.idea === id);

/* ---------- ตารางลงคลิป ---------- */
export const weekFrom = (n = 0) => addDays(S.day, -parse(S.day).getDay() + n * 7);
/** คลิปของวันนั้น: ที่ลงแล้ว และที่ตั้งใจจะลง */
export const onDay = (d, ch) => clips(ch).filter(c => c.stage === 'posted' ? c.posted === d : c.plan === d);
export const lastPost = ch => inStage('posted', ch)[0]?.posted || '';
/** ว่าวในภาพ: ที่ทำอยู่ และที่เพิ่งลงใน 7 วันนี้ */
export const flying = ch => clips(ch).filter(c => c.stage !== 'posted' || diffDays(c.posted, S.day) < 7).sort((a, b) => stepOf(b.stage) - stepOf(a.stage) || rank(a) - rank(b));
/* ---------- คลังคลิปที่โพสต์แล้ว ---------- */
export const postedIn = (ch, month = '') => inStage('posted', ch).filter(c => (c.posted || '').startsWith(month));

// งานประจำ (เรือนกระจก): แยกขาดจากทุกอย่างในแอป ไม่ขึ้นในสวน ตะกร้า ปฏิทิน กระดิ่ง หรือช่องค้นหา และไม่มี XP
import { S, all, emitPut, emitDrop, newId, toast, setUI, setPrefs } from './store.js';
import { addDays, diffDays, dayOf } from './dates.js';

/** หมวดตั้งต้น ที่ทำงานแต่ละที่แก้เป็นของตัวเองได้ */
export const CATS = ['Project & Event', 'Supplier & Sourcing', 'Sales Support', 'Admin & Report', 'Research & Strategy', 'Content & Digital'];
const HUES = ['peach', 'butter', 'rose', 'sky', 'lilac', 'mint', 'peri', 'lime'];

/* ---------- ที่ทำงาน ---------- */
export const jobs = () => all('jobs').sort((a, b) => b.createdAt - a.createdAt);
export const job = () => jobs().find(j => !j.until);
export const pastJobs = () => jobs().filter(j => j.until);
export const catsOf = j => j?.cats?.length ? j.cats : CATS;
export const hueOf = (j, c) => { const i = catsOf(j).indexOf(c); return !c ? 'mint' : i < 0 ? 'stone' : HUES[i % HUES.length]; };
export function saveJob(p) { const j = { name: '', role: '', duties: [], since: S.day, until: '', id: newId(), createdAt: Date.now(), ...p }; emitPut('jobs', j); return j; }
/** ได้งานใหม่: เก็บที่เดิมไว้ทั้งหมด แล้วเริ่มที่ใหม่แบบว่าง */
export function changeJob(p) {
  const old = job(), next = saveJob(p); if (old) emitPut('jobs', { ...old, until: S.day });
  setUI({ oldJob: '' }); if (old) toast('Old workplace kept. This one starts fresh.', 'Undo', () => { if (works(next).length) return toast('There is already work here'); emitPut('jobs', { ...old, until: '' }); emitDrop('jobs', next.id); });
}
export function backTo(j) { const now = job(); if (now) works(now).length || now.name || now.duties.length ? emitPut('jobs', { ...now, until: S.day }) : emitDrop('jobs', now.id); emitPut('jobs', { ...S.jobs[j.id], until: '' }); setUI({ oldJob: '' }); }

/* ---------- งาน ---------- */
export const works = j => j ? all('work').filter(w => w.job === j.id) : [];
const order = (a, b) => (a.due || '9') === (b.due || '9') ? !!b.star - !!a.star || a.createdAt - b.createdAt : (a.due || '9').localeCompare(b.due || '9');
export const openWork = j => works(j).filter(w => !w.doneAt).sort(order);
export const doneWork = j => works(j).filter(w => w.doneAt).sort((a, b) => b.doneAt - a.doneAt);
/** งานที่เลือกไว้ทำวันนี้ */
export const pickedOn = (j, d = S.day) => works(j).filter(w => w.day === d && !w.wait && (!w.doneAt || dayOf(w.doneAt) === d)).sort((a, b) => !!a.doneAt - !!b.doneAt || order(a, b));
/** ค้างจากวันก่อน: ถามว่าจะยกมาทำต่อ หรือเก็บไว้ก่อน */
export const leftover = j => openWork(j).filter(w => w.day && w.day < S.day && !w.wait);
export const carry = (w, day) => patchWork(w.id, { day, moved: (w.moved || 0) + 1 });
export const tomorrow = () => addDays(S.day, 1);

/* ---------- โปรเจกต์ใหญ่: งานรายวันผูกกับโปรเจกต์ ทำเสร็จหนึ่งงานได้หนึ่งใบ ---------- */
export const projects = j => j ? all('workproj').filter(p => p.job === j.id).sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || a.createdAt - b.createdAt) : [];
export const openProjects = j => projects(j).filter(p => !p.doneAt);
export const projOf = w => { const p = S.workproj[w.proj]; return p && !p.doneAt ? p : null; };
export const worksIn = p => all('work').filter(w => w.proj === p.id).sort((a, b) => !!a.doneAt - !!b.doneAt || (a.doneAt || 0) - (b.doneAt || 0) || order(a, b));
export function saveProject(p, id) { const old = S.workproj[id], j = old ? S.jobs[old.job] : job() || saveJob({}), x = { name: '', due: '', note: '', rest: false, wait: null, doneAt: 0, id: newId(), createdAt: Date.now(), ...old, ...p, job: j.id }; emitPut('workproj', x); return x; }
export const patchProject = (id, p) => emitPut('workproj', { ...S.workproj[id], ...p });
export function finishProject(p, on) { patchProject(p.id, on ? { doneAt: Date.now(), wait: null, rest: false } : { doneAt: 0 }); if (on) toast('Project finished!', 'Undo', () => patchProject(p.id, { doneAt: 0, wait: p.wait, rest: p.rest })); }
export function removeProject(id) { const p = emitDrop('workproj', id); toast('Deleted', 'Undo', () => emitPut('workproj', p)); }
/** ทุกอย่างที่รอคนอื่น ทั้งงานและโปรเจกต์ที่รออนุมัติ นานสุดก่อน */
export const waitingAll = j => [...openProjects(j).filter(p => p.wait).map(p => ({ x: p, big: true, put: v => patchProject(p.id, v) })), ...waiting(j).map(w => ({ x: w, put: v => patchWork(w.id, v) }))].sort((a, b) => a.x.wait.since.localeCompare(b.x.wait.since));
export const followed = o => o.put({ wait: { ...o.x.wait, since: S.day, n: (o.x.wait.n || 0) + 1 } });

export const waiting = j => openWork(j).filter(w => w.wait).sort((a, b) => a.wait.since.localeCompare(b.wait.since));
export const waited = w => Math.max(0, diffDays(w.wait.since, S.day));
export function saveWork(p, id) {
  const old = S.work[id], j = old ? S.jobs[old.job] : job() || saveJob({});
  emitPut('work', { title: '', cat: '', star: false, due: '', steps: [], note: '', wait: null, day: '', doneAt: 0, id: newId(), createdAt: Date.now(), ...old, ...p, job: j.id });
}
export const patchWork = (id, p) => emitPut('work', { ...S.work[id], ...p });
export function finish(w, on) { if (on) S.ui.water = { id: w.id, proj: w.proj, n: Date.now() }; patchWork(w.id, on ? { doneAt: Date.now(), wait: null } : { doneAt: 0 }); const p = on && projOf(w), l = p && worksIn(p); if (on) toast(p ? `Work done. The project is at ${l.filter(x => x.doneAt).length} of ${l.length}` : 'Work done', 'Undo', () => S.work[w.id] && patchWork(w.id, { doneAt: 0, wait: w.wait })); }
/* ---------- เลิกงาน: ปิดประตูเรือนกระจกของวันนั้น พรุ่งนี้เปิดเอง ---------- */
export const isShut = () => S.profile.prefs.workShut === S.day;
export const shutDoor = on => setPrefs({ workShut: on ? S.day : '' });
export const doneOn = (j, d = S.day) => doneWork(j).filter(w => dayOf(w.doneAt) === d);
/** โปรเจกต์ที่เป็นต้นไม้ในภาพ: ที่ยังทำอยู่ และที่เพิ่งเสร็จใน 7 วันนี้ (บานเต็มต้น) */
export const trees = j => projects(j).filter(p => !p.doneAt || diffDays(dayOf(p.doneAt), S.day) < 7);
export const tickStep = (w, id) => patchWork(w.id, { steps: w.steps.map(s => s.id === id ? { ...s, ok: !s.ok } : s) });
export function removeWork(id) { const w = emitDrop('work', id); toast('Deleted', 'Undo', () => emitPut('work', w)); }

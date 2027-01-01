// สถานะกลางของแอป + คำสั่งทั้งหมดที่แก้ข้อมูล (CRUD) + คิวบันทึกอัตโนมัติ
import { LISTS } from './lists.js';
import { supaAdapter } from './cloud.js';
import { today, addDays, diffDays, dayOf, nowTime, pl } from './dates.js';
import { levelInfo, pointsFor, unlockedAt, QUEST_XP } from './game.js';
import { RANK, STARTER } from './config.js';

const newProfile = () => ({ xp: 0, days: {}, buddy: 'Moga', shell: 'lilac', hidden: [], hats: [], hat: '', gift: '', claimed: {}, en: 2, prefs: { sort: 'due', group: 'none', layout: 'list' } });
const fixProfile = p => { const b = newProfile(); return { ...b, ...p, prefs: { ...b.prefs, ...p?.prefs } }; };

export const S = {
  mode: 'loading', slow: false, saving: 0, failed: false, day: today(),
  tasks: {}, categories: {}, projects: {}, habits: {}, journal: {}, vision: {}, goals: {}, cards: {}, ideas: {}, bills: {}, money: {}, jobs: {}, work: {}, workproj: {}, channels: {}, clips: {}, debts: {}, profile: newProfile(),
  ui: { view: 'home', zoom: 'today', zdir: '', find: '', editor: null, entity: null, modal: null, habit: null, bell: false, levelUp: null, month: today().slice(0, 7), pick: today(), toasts: [],
    filter: { q: '', status: '', priority: '', categoryId: '', goalId: '' } },
};
const subs = new Set();
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
export const emit = () => subs.forEach(f => f());
export const setUI = patch => { Object.assign(S.ui, patch); emit(); };
export const setFilter = patch => { S.ui.filter = { ...S.ui.filter, ...patch }; emit(); };
export const NO_FILTER = { q: '', status: '', priority: '', categoryId: '', goalId: '' };
export const go = view => { if (location.hash.slice(1) !== view) location.hash = view; else setUI({ view }); };

export const all = k => Object.values(S[k]);
export const byName = k => all(k).sort((a, b) => a.createdAt - b.createdAt);

/* ---------- บันทึกอัตโนมัติ: เขียนทีละครั้งต่อเอกสาร รวมการแก้ที่ถี่ ๆ ---------- */
let store = null, off = null;
const queue = new Map(); // key -> {list,id,doc,busy,dirty,bad}
function write(list, id, doc) {
  const key = `${list}/${id}`, q = queue.get(key) || { list, id };
  q.doc = doc ? structuredClone(doc) : null; q.dirty = true; q.bad = false;
  queue.set(key, q);
  if (!q.busy) flush(key, q);
}
async function flush(key, q) {
  q.busy = true;
  let tries = 0;
  while (q.dirty) {
    q.dirty = false; status();
    try { await (q.doc ? store.put(q.list, q.id, q.doc) : store.del(q.list, q.id)); tries = 0; }
    catch { q.dirty = true; if (++tries > 2) { q.bad = true; break; } await new Promise(r => setTimeout(r, 900 * tries)); }
  }
  q.busy = false;
  if (!q.bad) queue.delete(key);
  status();
}
function status() { S.saving = queue.size; S.wait = store?.pending() || 0; S.failed = [...queue.values()].some(q => q.bad); emit(); }
export function retrySave() { for (const [k, q] of queue) if (q.bad) { q.bad = false; flush(k, q); } }

function receive(data) {
  for (const l of LISTS) {
    const next = { ...data[l] };
    for (const q of queue.values()) if (q.list === l) { if (q.doc) next[q.id] = q.doc; else delete next[q.id]; }
    S[l] = next;
  }
  if (!queue.has('profile/me')) S.profile = fixProfile(data.profile);
  S.mode = store.kind; S.slow = false; S.wait = store.pending();
  if (data.profile && data.profile.en !== 2) toEnglish();
  mergePlans();
  emit();
}
export function boot(uid) {
  const slow = setTimeout(() => { S.slow = true; emit(); }, 10000);
  off?.(); store = supaAdapter(uid);
  off = store.subscribe(d => { clearTimeout(slow); receive(d); }, () => { S.slow = true; emit(); });
}
export const backend = () => store;

/* ---------- พื้นฐาน ---------- */
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function put(list, doc) { S[list] = { ...S[list], [doc.id]: doc }; write(list, doc.id, doc); emit(); }
function drop(list, id) { const { [id]: gone, ...rest } = S[list]; S[list] = rest; write(list, id, null); emit(); return gone; }
export { put as emitPut, drop as emitDrop }; // ให้โมดูลอื่นต่อยอดได้ เช่น habits.js
const saveProfile = () => write('profile', 'me', S.profile);
export function patchProfile(p) { S.profile = { ...S.profile, ...p }; saveProfile(); emit(); }
export const setPrefs = p => patchProfile({ prefs: { ...S.profile.prefs, ...p } });

let toastId = 0;
export function toast(text, action, run) {
  const id = ++toastId;
  setUI({ toasts: [...S.ui.toasts.slice(-1), { id, text, action, run }] });
  setTimeout(() => closeToast(id), action ? 7000 : 3800);
}
export const closeToast = id => setUI({ toasts: S.ui.toasts.filter(t => t.id !== id) });

/* ---------- งาน ---------- */
export const blankTask = (x = {}) => ({ title: '', notes: '', start: '', due: '', time: '', priority: 'medium', status: 'todo', categoryId: '', projectId: '', goalId: '', ...x });
const fixDates = t => { if (t.start && t.due && t.start > t.due) t.start = t.due; if (!t.due) t.time = ''; return t; };

export function addTask(x) {
  const now = Date.now(), { status = 'todo', ...rest } = x;
  const t = fixDates({ ...blankTask(rest), id: newId(), createdAt: now, order: now, completedAt: null, xp: 0 });
  t.title = t.title.trim();
  if (!t.title) return null;
  t.categoryId = realCat(t.categoryId);
  put('tasks', t);
  if (status !== 'todo') setStatus(t.id, status);
  return t;
}
export function updateTask(id, patch) {
  const t = S.tasks[id];
  if (!t) return;
  let { status, ...rest } = patch;
  // ย้ายเรื่องที่ติ๊กว่าไม่ได้ทำไปวันอื่น = เริ่มใหม่ในวันนั้น
  if (t.status === 'skip' && (status ?? 'skip') === 'skip' && 'due' in rest && rest.due !== t.due) status = 'todo';
  if (rest.categoryId) rest.categoryId = realCat(rest.categoryId);
  if (Object.keys(rest).length) put('tasks', fixDates({ ...t, ...rest }));
  if (status && status !== t.status) setStatus(id, status);
}
export function removeTask(id) {
  const t = drop('tasks', id);
  if (S.ui.editor?.id === id) setUI({ editor: null });
  toast(`Deleted "${t.title}"`, 'Undo', () => put('tasks', t));
}
/** on = วันที่กำลังดูอยู่ ติ๊กย้อนหลังแล้วดอกไม้จะบานในวันนั้น */
export function setStatus(id, status, on = today()) {
  const t = S.tasks[id];
  if (!t || t.status === status) return;
  const p = S.profile, days = { ...p.days };
  let xp = p.xp;
  if (status === 'done') {
    const day = on < today() ? on : today(), got = pointsFor(t, day);
    days[day] = (days[day] || 0) + 1; xp += got;
    put('tasks', { ...t, status, completedAt: day === today() ? Date.now() : new Date(`${day}T12:00`).getTime(), xp: got });
    toast(`It bloomed! +${got} XP`, 'Undo', () => setStatus(id, t.status));
  } else {
    if (t.status === 'done') { const d = dayOf(t.completedAt); days[d] = Math.max(0, (days[d] || 0) - 1); xp = Math.max(0, xp - (t.xp || 0)); }
    put('tasks', { ...t, status, completedAt: null, xp: 0 });
  }
  if (xp !== p.xp || status === 'done') gainXp(xp, days);
}
export function gainXp(xp, days = S.profile.days) {
  const from = levelInfo(S.profile.xp).level, to = levelInfo(xp).level;
  const old = addDays(today(), -400);
  patchProfile({ xp, days: Object.fromEntries(Object.entries(days).filter(([d, n]) => n > 0 && d > old)) });
  if (to > from) setUI({ levelUp: { level: to, items: Array.from({ length: to - from }, (_, i) => unlockedAt(from + 1 + i)).flat() } });
}
export function claimQuests(ids) {
  const c = S.profile.claimed, list = c.day === today() ? c.ids : [], add = ids.filter(x => !list.includes(x)), xp = add.length * QUEST_XP;
  if (!xp) return;
  patchProfile({ claimed: { day: today(), ids: [...list, ...add] } });
  gainXp(S.profile.xp + xp);
  toast(`${S.profile.buddy} walked on +${xp} XP`);
}
export const claimedToday = id => S.profile.claimed.day === today() && S.profile.claimed.ids.includes(id);

/** ย้ายวันครบกำหนด โดยเลื่อนวันเริ่มไปด้วยเท่ากัน */
export function moveToDay(id, day) {
  const t = S.tasks[id], from = t.due || t.start;
  if (from === day && t.due) return;
  updateTask(id, { due: day, start: t.start && day ? addDays(t.start, diffDays(from, day)) : '' });
}

/* ---------- จัดลำดับ ---------- */
const dueKey = t => (t.due || t.start || '9999') + (t.time || '99');
export function sortTasks(list, sort = S.profile.prefs.sort) {
  const cmp = {
    due: (a, b) => dueKey(a).localeCompare(dueKey(b)) || RANK[a.priority] - RANK[b.priority],
    priority: (a, b) => RANK[a.priority] - RANK[b.priority] || dueKey(a).localeCompare(dueKey(b)),
    manual: (a, b) => a.order - b.order,
    newest: (a, b) => b.createdAt - a.createdAt,
  }[sort];
  return [...list].sort((a, b) => (a.status === 'done') - (b.status === 'done') || cmp(a, b) || a.createdAt - b.createdAt);
}
export function reorder(id, shown, beforeId) {
  if (beforeId === id) return;
  const ids = shown.map(t => t.id).filter(x => x !== id), at = beforeId ? ids.indexOf(beforeId) : ids.length;
  ids.splice(at < 0 ? ids.length : at, 0, id);
  if (S.profile.prefs.sort !== 'manual') { setPrefs({ sort: 'manual' }); toast('Now sorted by your own order'); }
  // ใช้ค่าลำดับชุดเดิมของรายการนี้ แจกใหม่ตามตำแหน่งใหม่ เขียนเฉพาะงานที่เปลี่ยน
  const slots = shown.map(t => t.order).sort((a, b) => a - b);
  for (let i = 1; i < slots.length; i++) if (slots[i] <= slots[i - 1]) slots[i] = slots[i - 1] + 1;
  ids.forEach((x, i) => { if (S.tasks[x].order !== slots[i]) updateTask(x, { order: slots[i] }); });
}

/* ---------- ตัวกรองและมุมมอง ---------- */
export const isLate = t => t.status !== 'done' && t.status !== 'skip' && !!t.due && (t.due < S.day || (t.due === S.day && !!t.time && t.time < nowTime()));
/** skip = ติ๊กแล้วว่าไม่ได้ทำ จบอยู่ในวันนั้น ไม่นับเป็นเรื่องที่รออยู่ */
export const openTasks = () => all('tasks').filter(t => t.status !== 'done' && t.status !== 'skip');
export const doneToday = () => all('tasks').filter(t => t.status === 'done' && dayOf(t.completedAt) === S.day);
export const dueNow = () => openTasks().filter(t => (t.due && t.due <= S.day) || (t.start && t.start <= S.day));
export const upcoming = () => openTasks().filter(t => (t.due || t.start) > S.day);
export const onDay = d => all('tasks').filter(t => t.due === d || t.start === d || (t.start && t.due && t.start < d && d < t.due));
export function applyFilter(list) {
  const f = S.ui.filter, q = f.q.trim().toLowerCase();
  return list.filter(t => (!f.status || t.status === f.status) && (!f.priority || t.priority === f.priority)
    && (!f.categoryId || (f.categoryId === 'none' ? !S.categories[t.categoryId] : t.categoryId === f.categoryId)) && (!f.goalId || t.goalId === f.goalId)
    && (!q || [t.title, t.notes, S.categories[t.categoryId]?.name, S.goals[t.goalId]?.name].join(' ').toLowerCase().includes(q)));
}

/* ---------- หมวดหมู่และโปรเจกต์ ---------- */
export function saveEntity(kind, x) {
  const doc = x.id ? { ...S[kind][x.id], ...x } : { ...x, id: newId(), createdAt: Date.now() };
  put(kind, doc);
  return doc;
}
export function removeEntity(kind, id) {
  const field = { categories: 'categoryId', goals: 'goalId' }[kind];
  const used = all('tasks').filter(t => t[field] === id).map(t => t.id), gone = drop(kind, id);
  used.forEach(t => updateTask(t, { [field]: '' }));
  if (S.ui.filter[field] === id) setFilter({ [field]: '' });
  toast(`Deleted "${gone.name}". Everything inside is still here.`, 'Undo', () => { put(kind, gone); used.forEach(t => S.tasks[t] && updateTask(t, { [field]: id })); });
}
const missing = () => STARTER.filter(([n]) => !all('categories').some(c => c.name.toLowerCase() === n.toLowerCase()));
/** หมวดของผู้ใช้ + หมวดแนะนำ (id ขึ้นต้น s:) ซึ่งจะถูกสร้างจริงเมื่อถูกใช้ครั้งแรก */
export const catChoices = () => { // ตำแหน่งคงที่: หมวดแนะนำตามลำดับเดิม แล้วต่อด้วยหมวดที่ผู้ใช้สร้างเอง
  const mine = byName('categories'), same = n => mine.find(c => c.name.toLowerCase() === n.toLowerCase()), base = STARTER.map(([name, color, icon]) => same(name) || { id: `s:${name}`, name, color, icon });
  return [...base, ...mine.filter(c => !base.includes(c))];
};
function realCat(id) {
  if (!id?.startsWith('s:')) return id;
  const had = all('categories').find(c => c.name.toLowerCase() === id.slice(2).toLowerCase()), s = STARTER.find(([n]) => n === id.slice(2));
  return had ? had.id : s ? saveEntity('categories', { name: s[0], color: s[1], icon: s[2] }).id : '';
}
export const addStarters = () => missing().map(([name, color, icon], i) => { const c = { id: newId(), name, color, icon, createdAt: Date.now() + i }; put('categories', c); return c; });

/* ---------- งานตัวอย่าง (สร้างเมื่อกดเท่านั้น) ---------- */
export function addSamples() {
  const cat = n => `s:${n}`, d = n => addDays(today(), n);
  const p = saveEntity('goals', { name: 'New Year campaign', color: 'peach', why: '', by: '', year: today().slice(0, 4), achievedAt: null, sample: true });
  [
    { title: 'Draft launch post captions', due: d(0), start: d(-1), priority: 'high', categoryId: cat('Work'), goalId: p.id, status: 'doing', notes: 'Three versions: short, medium, long' },
    { title: 'Pay the internet bill', due: d(0), priority: 'medium', categoryId: cat('Finance') },
    { title: 'Take a 20-minute walk', due: d(0), priority: 'low', categoryId: cat('Health') },
    { title: 'Water the balcony plants', due: d(0), priority: 'low', categoryId: cat('Personal') },
    { title: "Sum up this month's campaign results", due: d(1), start: d(0), priority: 'high', categoryId: cat('Work'), goalId: p.id },
    { title: 'Editing course, lesson 2', due: d(3), priority: 'medium', categoryId: cat('Learning') },
    { title: 'Dentist appointment', due: d(6), time: '10:30', priority: 'medium', categoryId: cat('Health') },
  ].forEach((t, i) => { const x = addTask({ ...t, sample: true }); updateTask(x.id, { order: x.order + i }); });
}
export function removeSamples() {
  all('tasks').filter(t => t.sample).forEach(t => drop('tasks', t.id));
  all('goals').filter(p => p.sample && !all('tasks').some(t => t.goalId === p.id)).forEach(p => drop('goals', p.id));
  toast('Samples removed');
}

/* ---------- ย้ายจากเวอร์ชันภาษาไทย: แปลเฉพาะข้อความที่แอปสร้างให้ ไม่แตะสิ่งที่ผู้ใช้พิมพ์เอง ---------- */
const OLD_STARTER = { 'งาน': ['Work', 'sky'], 'ส่วนตัว': ['Personal', 'rose'], 'สุขภาพ': ['Health', 'mint'], 'การเงิน': ['Finance', 'butter'], 'เรียนรู้': ['Learning', 'lilac'] };
const OLD_SAMPLE = { 'แคมเปญปีใหม่': 'New Year campaign', 'ร่างแคปชันโพสต์เปิดตัว': 'Draft launch post captions', 'ขอ 3 แบบ: สั้น กลาง ยาว': 'Three versions: short, medium, long', 'จ่ายค่าอินเทอร์เน็ต': 'Pay the internet bill', 'เดินเล่น 20 นาที': 'Take a 20-minute walk', 'รดน้ำต้นไม้ที่ระเบียง': 'Water the balcony plants', 'สรุปผลแคมเปญเดือนนี้': "Sum up this month's campaign results", 'เรียนคอร์สตัดต่อ บทที่ 2': 'Editing course, lesson 2', 'นัดทำฟัน': 'Dentist appointment' };
function toEnglish() {
  for (const c of all('categories')) { const m = OLD_STARTER[c.name]; if (m && m[1] === c.color && !all('categories').some(x => x.name === m[0])) put('categories', { ...c, name: m[0] }); }
  for (const p of all('projects')) if (p.sample && OLD_SAMPLE[p.name]) put('projects', { ...p, name: OLD_SAMPLE[p.name] });
  for (const t of all('tasks')) if (t.sample && (OLD_SAMPLE[t.title] || OLD_SAMPLE[t.notes])) put('tasks', { ...t, title: OLD_SAMPLE[t.title] || t.title, notes: OLD_SAMPLE[t.notes] || t.notes });
  patchProfile({ en: 2, buddy: ['โมกะ', 'Mocha'].includes(S.profile.buddy) ? 'Moga' : S.profile.buddy });
}

/* ---------- รวม Plan เข้ากับ Goal: สร้างเป้าหมายจากแผนเดิมแล้วย้ายทุกเรื่องตามไป เก็บแผนเดิมไว้ในฐานข้อมูล ---------- */
function mergePlans() {
  for (const p of all('projects')) {
    const gid = `plan-${p.id}`;
    if (!p.moved) {
      if (!S.goals[gid]) put('goals', { id: gid, name: p.name, color: p.color, why: '', by: '', year: today().slice(0, 4), achievedAt: null, createdAt: p.createdAt || Date.now(), ...(p.sample && { sample: true }) });
      put('projects', { ...p, moved: gid });
    }
    for (const t of all('tasks')) if (t.projectId === p.id) {
      const keep = t.goalId && S.goals[t.goalId]; // ผูกเป้าหมายอื่นอยู่แล้ว: เก็บชื่อแผนไว้ในรายละเอียด
      put('tasks', { ...t, projectId: '', goalId: keep ? t.goalId : S.goals[gid] ? gid : '', notes: keep ? `${t.notes ? `${t.notes}\n` : ''}Plan: ${p.name}` : t.notes });
    }
  }
}

/* ---------- การเตือน ---------- */
export const reminders = () => {
  const t = sortTasks(openTasks().filter(x => x.due && x.due <= addDays(S.day, 1)), 'due');
  return { today: t.filter(x => x.due === S.day), next: t.filter(x => x.due > S.day) };
};
const told = new Set();
export function tick() {
  const day = today();
  if (day !== S.day) S.day = day;
  for (const t of openTasks()) if (t.due === day && t.time && !told.has(t.id + t.time)) {
    const [h, m] = t.time.split(':').map(Number), d = new Date(), left = h * 60 + m - d.getHours() * 60 - d.getMinutes();
    if (left >= 0 && left <= 15) { told.add(t.id + t.time); toast(left ? `"${t.title}" is in ${pl(left, 'minute')}` : `"${t.title}" is now`, 'Open', () => setUI({ editor: { id: t.id } })); }
  }
  emit();
}

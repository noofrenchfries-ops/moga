// เชื่อมกับ Supabase: เข้าสู่ระบบ เก็บข้อมูล และเก็บรูป
import { createClient } from '../vendor/supabase.js';
import { URL_, KEY } from './site.js';
import { LISTS } from './lists.js';

export const sb = createClient(URL_, KEY, { auth: { storageKey: 'moga.auth', flowType: 'implicit' } });

/* ---------- เข้าสู่ระบบ ---------- */
export const session = async () => (await sb.auth.getSession()).data.session;
export const signIn = (email, password) => sb.auth.signInWithPassword({ email, password });
export const forgot = email => sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
export const newPassword = password => sb.auth.updateUser({ password });
/** ออกจากระบบเฉพาะเครื่องนี้ และล้างสำเนาที่เก็บไว้ในเครื่อง */
export async function signOut() {
  await sb.auth.signOut({ scope: 'local' }).catch(() => {});
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('moga.copy.') || k.startsWith('moga.out.') || k === 'moga.auth') localStorage.removeItem(k); await caches.delete(PHOTOS); } catch { /* ไม่มีที่เก็บในเครื่อง */ }
  location.reload();
}

/* ---------- รวมการแก้จากสองเครื่อง ---------- */
const plain = x => x && typeof x === 'object' && !Array.isArray(x);
const same = (a, b) => a === b || stable(a) === stable(b);
const stable = x => JSON.stringify(x, (k, v) => plain(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
/** base = ที่เคยเห็นร่วมกันล่าสุด: ช่องไหนเครื่องนี้แก้ใช้ของเครื่องนี้ ช่องที่ไม่ได้แก้ใช้ของอีกเครื่อง */
export function merge(base, mine, theirs, add = []) {
  const out = { ...theirs };
  for (const k of new Set([...Object.keys(mine), ...Object.keys(base || {})])) {
    const b = base?.[k], m = mine[k], t = theirs[k];
    if (same(b, m)) continue;
    if (add.includes(k) && typeof m === 'number' && typeof t === 'number') out[k] = Math.max(0, t + m - (b || 0));
    else if (plain(m) && plain(t)) out[k] = merge(plain(b) ? b : {}, m, t);
    else if (m === undefined) delete out[k];
    else out[k] = m;
  }
  return out;
}

/* ---------- ข้อมูล ---------- */
const read = k => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* เต็มหรือปิดไว้: ใช้ต่อได้ แค่ไม่มีสำเนาในเครื่อง */ } };
const PAGE = 1000, ADD = { profile: ['xp'] }; // แต้มที่ได้จากสองเครื่องให้บวกรวมกัน

export function supaAdapter(uid) {
  const COPY = `moga.copy.${uid}`, OUT = `moga.out.${uid}`, rows = new Map(), out = read(OUT), line = new Map();
  let next = null, top = 0, pushing = 0, copying = 0, live = false;
  const keyOf = (l, id) => `${l}/${l === 'profile' ? 'me' : id}`;
  const split = k => { const i = k.indexOf('/'); return [k.slice(0, i), k.slice(i + 1)]; };
  const note = r => { const k = `${r.list}/${r.id}`, had = rows.get(k); if (had && had.rev >= r.rev) return false; rows.set(k, { rev: r.rev, doc: r.doc }); top = Math.max(top, r.rev); return true; };
  const view = () => {
    const d = { ...Object.fromEntries(LISTS.map(l => [l, {}])), profile: null }, set = (k, doc) => { const [l, id] = split(k); if (l === 'profile') d.profile = doc; else if (d[l]) { if (doc) d[l][id] = { ...doc, id }; else delete d[l][id]; } };
    for (const [k, r] of rows) if (r.doc) set(k, r.doc);
    for (const [k, o] of Object.entries(out)) set(k, o.doc);
    return structuredClone(d);
  };
  const push = () => { clearTimeout(pushing); pushing = setTimeout(() => next?.(view()), 30); clearTimeout(copying); copying = setTimeout(() => keep(COPY, [...rows]), 1500); };
  const ok = ({ data, error }) => { if (error) throw Object.assign(Error(error.message), error); return data; };
  const table = () => sb.from('docs');

  async function pull() {
    const from = Math.max(0, top - 50); let changed = false;
    for (let at = 0; ; at += PAGE) {
      const d = ok(await table().select('list,id,doc,rev').gt('rev', from).order('rev').range(at, at + PAGE - 1));
      for (const r of d) changed = note(r) || changed;
      if (d.length < PAGE) return changed;
    }
  }
  async function send(k) {
    const o = out[k]; if (!o) return;
    const [list, id] = split(k); let doc = o.doc, base = o.base, rev = o.rev;
    for (let n = 0; n < 5; n++) {
      let r;
      if (rev) r = ok(await table().update({ doc }).match({ user_id: uid, list, id }).eq('rev', rev).select('rev'))[0];
      else { const a = await table().insert({ user_id: uid, list, id, doc }).select('rev'); if (a.error && a.error.code !== '23505') ok(a); r = a.data?.[0]; }
      if (r) {
        note({ list, id, doc, rev: r.rev });
        if (out[k] === o) delete out[k]; else if (out[k]) { const p = out[k]; if (n && p.doc && o.doc && doc) p.doc = merge(o.doc, p.doc, doc, ADD[list]); p.rev = r.rev; p.base = doc; } // แก้ซ้ำระหว่างกำลังส่ง
        keep(OUT, out);
        if (n) push(); return; // มีการรวมกับอีกเครื่อง ให้หน้าจอแสดงผลที่รวมแล้ว
      }
      const now = ok(await table().select('doc,rev').match({ user_id: uid, list, id }))[0];
      if (!now) { rev = 0; continue; }
      if (doc && now.doc) doc = merge(base, doc, now.doc, ADD[list]);
      base = now.doc; rev = now.rev;
    }
    throw Error('busy');
  }
  const queue = k => { const p = (line.get(k) || Promise.resolve()).catch(() => {}).then(() => send(k)); line.set(k, p); return p; };
  const flush = () => Promise.allSettled(Object.keys(out).map(queue));
  function write(list, id, doc) {
    const k = keyOf(list, id), had = rows.get(k), was = out[k];
    out[k] = { doc: doc && structuredClone(doc), base: was ? was.base : had?.doc ?? null, rev: was ? was.rev : had?.rev ?? 0 };
    keep(OUT, out); // จดไว้ในเครื่องก่อนส่ง ปิดแอปหรือเน็ตหลุดก็ไม่หาย
    return queue(k).catch(() => {}); // ส่งไม่ได้ตอนนี้: อยู่ในคิวของเครื่อง แล้วส่งเองเมื่อเน็ตกลับมา
  }

  return {
    kind: 'cloud',
    subscribe(f, fail) {
      let off = false, started = false;
      const begin = () => { if (off) return; started = true; next = f; f(view()); };
      const sync = async () => { const had = Object.keys(out).length; try { await flush(); const c = await pull(); if (!started) begin(); else if (c || had) push(); return true; } catch { if (had) push(); return false; } };
      const fromCopy = () => { // ต่อเน็ตไม่ได้หรือช้ามาก: เปิดจากสำเนาในเครื่องก่อน ของใหม่ตามมาเอง
        if (started || off) return true;
        const copy = read(COPY); if (!Array.isArray(copy) || !copy.length) return false;
        for (const [k, r] of copy) if (!rows.has(k)) { rows.set(k, r); top = Math.max(top, r.rev); }
        begin(); return true;
      };
      if (!navigator.onLine) fromCopy();
      const late = setTimeout(fromCopy, 5000);
      (async () => {
        for (let n = 0; n < 3 && !off; n++) { if (await sync()) { clearTimeout(late); keep(COPY, [...rows]); return; } await new Promise(r => setTimeout(r, 1200)); }
        if (!fromCopy()) fail?.();
      })();
      const ch = sb.channel('docs').on('postgres_changes', { event: '*', schema: 'public', table: 'docs', filter: `user_id=eq.${uid}` }, p => { if (p.new?.id && note({ ...p.new, rev: Number(p.new.rev) }) && started) push(); })
        .subscribe(s => { live = s === 'SUBSCRIBED'; if (live) sync(); });
      const wake = () => { if (!document.hidden) sync(); };
      document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', wake);
      const timer = setInterval(() => { if (!document.hidden && (!live || !started || Object.keys(out).length)) sync(); }, 30000);
      return () => { off = true; next = null; clearInterval(timer); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); removeEventListener('pageshow', wake); sb.removeChannel(ch); };
    },
    put: (list, id, doc) => write(list, id, doc),
    del: (list, id) => write(list, id, null),
    /** ใส่ทีเดียวหลายรายการ (นำเข้าจากไฟล์) ทับเฉพาะรายการที่อยู่ในไฟล์ */
    async load(items) {
      for (let i = 0; i < items.length; i += 200) {
        const d = ok(await table().upsert(items.slice(i, i + 200).map(x => ({ user_id: uid, ...x }))).select('list,id,doc,rev'));
        d.forEach(note);
      }
      push();
    },
    pending: () => Object.keys(out).length,
  };
}

/* ---------- รูป: เก็บในที่ส่วนตัว และจำไว้ในเครื่องจะได้ไม่โหลดซ้ำ ---------- */
const PHOTOS = 'moga-photos', box = () => sb.storage.from('photos'), ready = new Map(), EXT = { 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp' };
let who = '';
export const ownPhotos = uid => { who = uid; };
const slot = id => new URL(`photo/${id}`, location.href.split('#')[0]).href;
async function store(id, blob) { try { await (await caches.open(PHOTOS)).put(slot(id), new Response(blob, { headers: { 'content-type': blob.type } })); } catch { /* ไม่มีที่เก็บในเครื่อง */ } }
export async function photoBlob(id) {
  try { const hit = await (await caches.open(PHOTOS)).match(slot(id)); if (hit) return await hit.blob(); } catch { /* โหลดจากฐานข้อมูลแทน */ }
  const { data, error } = await box().download(`${who}/${id}`);
  if (error) throw error;
  store(id, data); return data;
}
export const photos = {
  async upload(blob, id = `${crypto.randomUUID()}.${EXT[blob.type] || 'jpg'}`) {
    const { error } = await box().upload(`${who}/${id}`, blob, { contentType: blob.type, cacheControl: '31536000' });
    if (error && !/exist/i.test(error.message)) throw error;
    store(id, blob); return { id };
  },
  delete: id => box().remove([`${who}/${id}`]),
};
/** ที่อยู่รูปสำหรับแสดง ได้ค่าว่างระหว่างโหลด แล้วเรียก done เมื่อพร้อม */
export function photoSrc(id, done) {
  if (ready.has(id)) return ready.get(id);
  ready.set(id, '');
  photoBlob(id).then(b => { ready.set(id, URL.createObjectURL(b)); done(); }, () => setTimeout(() => ready.delete(id), 15000));
  return '';
}

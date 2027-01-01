// ไฟล์สำรอง: ดาวน์โหลดเก็บไว้เอง และนำเข้ากลับได้
import { S } from './store.js';
import { LISTS } from './lists.js';
import { photoBlob, photos } from './cloud.js';

const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
const unb64 = url => { const [h, d] = url.split(','), s = atob(d), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: h.slice(5, h.indexOf(';')) }); };

export async function saveFile() {
  const file = { app: 'moga', v: 1, at: new Date().toISOString(), lists: Object.fromEntries(LISTS.map(l => [l, S[l]])), profile: S.profile, photos: {} };
  let missed = 0;
  for (const c of Object.values(S.cards)) if (c.asset) try { file.photos[c.asset] = await b64(await photoBlob(c.asset)); } catch { missed++; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' })); a.download = `moga-backup-${S.day}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return missed;
}
export async function openFile(f) {
  let d; try { d = JSON.parse(await f.text()); } catch { return null; }
  if (d?.app !== 'moga' || !d.lists) return null;
  return { d, n: LISTS.reduce((a, l) => a + Object.keys(d.lists[l] || {}).length, 0), photos: Object.keys(d.photos || {}).length, at: d.at };
}
export async function loadFile({ d }, adapter) {
  for (const [id, url] of Object.entries(d.photos || {})) await photos.upload(unb64(url), id);
  const items = LISTS.flatMap(list => Object.entries(d.lists[list] || {}).map(([id, doc]) => ({ list, id, doc })));
  if (d.profile) items.push({ list: 'profile', id: 'me', doc: d.profile });
  await adapter.load(items);
}

// วันพิเศษที่ใส่เองบนปฏิทิน: วันหยุด ลาพักร้อน ลาป่วย และวันหมดอายุของแอปที่สมัครไว้
// { kind, name, from, to, every: '' | 'month' | 'year', early: เตือนก่อนกี่วัน, since: วันที่สมัคร, note }
import { S, all, emitPut, emitDrop, newId, toast } from './store.js';
import { iso, parse, addDays, diffDays } from './dates.js';
import { holiday } from './holidays.js';

/** [ชื่อ, สี] */
export const MARK = { off: ['Day off', 'rose'], rest: ['Vacation leave', 'mint'], sick: ['Sick leave', 'peach'], sub: ['App subscription', 'lilac'] };
export const isSub = x => x.kind === 'sub';
export const markName = x => x.name || MARK[x.kind][0];
/** เลื่อนทีละ n เดือน วันที่ 31 ในเดือนสั้นให้เป็นวันสุดท้ายของเดือน */
export function addMonths(d, n) { const a = parse(d), b = new Date(a.getFullYear(), a.getMonth() + n, 1), last = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(); b.setDate(Math.min(a.getDate(), last)); return iso(b); }
function hits(x, d) {
  if (!isSub(x)) return d >= x.from && d <= (x.to || x.from);
  if (d < x.from) return false; if (d === x.from) return true; if (!x.every) return false;
  const n = (+d.slice(0, 4) - +x.from.slice(0, 4)) * 12 + +d.slice(5, 7) - +x.from.slice(5, 7);
  return (x.every === 'month' || n % 12 === 0) && addMonths(x.from, n) === d;
}
const ORDER = Object.keys(MARK), sorted = () => all('marks').filter(x => MARK[x.kind] && x.from).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.createdAt - b.createdAt);
export const marksOn = d => sorted().filter(x => hits(x, d));
export const offOn = d => marksOn(d).find(x => !isSub(x));
/** ของเดือนนั้น หนึ่งเรื่องต่อหนึ่งบรรทัด at = วันแรกที่อยู่ในเดือน */
export function marksIn(m) { const days = [...Array(new Date(+m.slice(0, 4), +m.slice(5), 0).getDate())].map((_, i) => `${m}-${String(i + 1).padStart(2, '0')}`); return sorted().map(x => ({ x, at: days.find(d => hits(x, d)) })).filter(r => r.at); }
/** ครั้งถัดไปที่หมดอายุหรือต่ออายุ นับจากวัน d */
export function nextSub(x, d = S.day) { if (!x.every || d <= x.from) return x.from; let n = (+d.slice(0, 4) - +x.from.slice(0, 4)) * 12 + +d.slice(5, 7) - +x.from.slice(5, 7); if (x.every === 'year') n = Math.floor(n / 12) * 12; while (addMonths(x.from, n) < d) n += x.every === 'year' ? 12 : 1; return addMonths(x.from, n); }
/** ใกล้ถึงแล้ว (หรือเพิ่งหมดไปไม่เกินสามวัน) ใช้กับกระดิ่ง */
export const subsSoon = () => sorted().filter(isSub).map(x => { const at = nextSub(x); return { x, at, left: diffDays(S.day, at) }; }).filter(r => r.left <= (r.x.early ?? 3) && r.left >= -3).sort((a, b) => a.left - b.left);
/** วันลาที่ใช้ไปในปีนั้น ไม่นับเสาร์อาทิตย์และวันหยุด */
export function leaveDays(kind, y) { const s = new Set(); for (const x of sorted()) if (x.kind === kind) for (let d = x.from < `${y}-01-01` ? `${y}-01-01` : x.from; d <= (x.to || x.from) && d <= `${y}-12-31`; d = addDays(d, 1)) { const w = parse(d).getDay(), h = holiday(d); if (w && w < 6 && !(h && h.who !== 'gov') && !marksOn(d).some(k => k.kind === 'off')) s.add(d); } return s.size; }

export function saveMark(x) { const o = x.id ? { ...S.marks[x.id], ...x } : { ...x, id: newId(), createdAt: Date.now() }; emitPut('marks', o); return o; }
export function removeMark(id) { const x = emitDrop('marks', id); toast('Removed from the calendar', 'Undo', () => emitPut('marks', x)); }

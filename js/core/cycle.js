// รอบเดือน: วันที่มา คาดรอบถัดไป อาการ และความสัมพันธ์ เป็นการประมาณเท่านั้น ใช้คุมกำเนิดไม่ได้
//   cycles = { id: วันแรก 'YYYY-MM-DD', end: วันสุดท้าย หรือ '' }
//   body   = { id: วัน, flow: ''|'spot'|'light'|'mid'|'heavy', feel: [รหัสอาการ], sex: ''|'safe'|'open', note }
// ข้อมูลส่วนตัวมาก: ห้ามโผล่ในค้นหา กระดิ่ง หรือหน้าโฮม ในปฏิทินเดือนขึ้นแค่หยดเล็ก ๆ และปิดได้
import { S, all, emitPut, emitDrop, toast } from './store.js';
import { addDays, diffDays } from './dates.js';

export const FLOW = { spot: 'A little spot', light: 'Light flow', mid: 'Medium', heavy: 'Heavy' };
export const FEEL = { cramp: ['Cramps', 'rose'], back: ['Sore back', 'clay'], head: ['Headache', 'peri'], breast: ['Sore breasts', 'rose'], bloat: ['Bloated', 'butter'], tired: ['Tired', 'stone'], skin: ['Breaking out', 'peach'], crave: ['Craving sweets', 'butter'], sleep: ['Cannot sleep', 'lilac'], moody: ['Mood swings', 'lilac'], weepy: ['Easily teary', 'sky'], energy: ['Full of energy', 'mint'] };
export const SEX = { safe: 'Protected', open: 'Not protected' };
const USUAL = 28, DAYS = 5, LONGEST = 10;

export const starts = () => all('cycles').sort((a, b) => a.id.localeCompare(b.id));
/** วันสุดท้าย: ยังไม่ได้กดว่าหมด ก็นับตามปกติของตัวเอง */
export const lastOf = c => c.end || addDays(c.id, usualDays() - 1);
const mean = l => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
/** ความยาวรอบที่ผ่านมา ตัดช่วงที่น่าจะลืมจด (สั้นกว่า 15 หรือยาวกว่า 60 วัน) */
export const gaps = () => starts().slice(1).map((c, i) => diffDays(starts()[i].id, c.id)).filter(n => n >= 15 && n <= 60).slice(-6);
export const usualGap = () => gaps().length ? mean(gaps()) : USUAL;
export const usualDays = () => { const l = all('cycles').filter(c => c.end).map(c => diffDays(c.id, c.end) + 1).slice(-6); return l.length ? mean(l) : DAYS; };
export const latest = () => starts().filter(c => c.id <= S.day).pop();
export const ongoing = () => { const c = latest(); return c && !c.end && diffDays(c.id, S.day) < LONGEST ? c : null; };
export const inPeriod = d => starts().some(c => d >= c.id && d <= (c.end || (c === ongoing() && S.day > lastOf(c) ? S.day : lastOf(c))));
/** รอบที่คาดไว้ข้างหน้า [วันแรก, วันสุดท้าย] */
export function ahead(n = 3) { const c = latest(); if (!c) return []; let d = addDays(c.id, usualGap()); if (d < S.day) d = S.day; return Array.from({ length: n }, (_, i) => { const a = addDays(d, i * usualGap()); return [a, addDays(a, usualDays() - 1)]; }); }
export const expected = d => !inPeriod(d) && ahead().some(([a, b]) => d >= a && d <= b);
/** สรุปวันนี้: วันที่เท่าไรของรอบ อีกกี่วัน หรือช้าไปกี่วัน */
export function today() { const c = latest(); if (!c) return null; const day = diffDays(c.id, S.day) + 1, due = addDays(c.id, usualGap()), left = diffDays(S.day, due), g = gaps(), wide = g.length > 1 ? Math.max(1, Math.ceil((Math.max(...g) - Math.min(...g)) / 2)) : 2; return { c, day, due, left, wide, gap: usualGap(), days: usualDays(), on: !!ongoing() && inPeriod(S.day) }; }

export function begin(d = S.day) { if (S.cycles[d]) return; const near = starts().find(c => Math.abs(diffDays(c.id, d)) < 8); if (near && near.id > d) { emitDrop('cycles', near.id); emitPut('cycles', { ...near, id: d }); return; } if (near) { emitPut('cycles', { ...near, end: d < S.day ? d : '' }); return; } emitPut('cycles', { id: d, end: '', createdAt: Date.now() }); toast('Noted. Be gentle with yourself.', 'Undo', () => emitDrop('cycles', d)); }
export function finish(d = S.day) { const c = ongoing(); if (c) { emitPut('cycles', { ...c, end: d < c.id ? c.id : d }); toast('Noted', 'Undo', () => emitPut('cycles', c)); } }
/** จดว่ามีประจำเดือนในวันที่ยังไม่อยู่ในรอบไหน: ต่อรอบเดิมถ้าใกล้กัน ไม่งั้นเริ่มรอบใหม่ */
export const flowed = d => { if (!inPeriod(d)) begin(d); };
export function savePeriod(id, from, end) { const old = S.cycles[id]; if (old && id !== from) emitDrop('cycles', id); emitPut('cycles', { createdAt: Date.now(), ...old, id: from, end: end && end < from ? from : end }); }
export function removePeriod(id) { const c = emitDrop('cycles', id); toast('Deleted', 'Undo', () => emitPut('cycles', c)); }

export const bodyOn = d => ({ flow: '', feel: [], sex: '', note: '', ...S.body[d] });
export function saveBody(d, p) { const x = { ...bodyOn(d), ...p, id: d }; if (!x.flow && !x.feel.length && !x.sex && !x.note.trim()) { if (S.body[d]) emitDrop('body', d); } else emitPut('body', x); }
/** อาการที่จดบ่อยในสามรอบล่าสุด [รหัส, กี่ครั้ง, ส่วนใหญ่มาวันที่เท่าไรของรอบ] */
export function often() {
  const from = starts().slice(-4)[0]?.id || '', m = {};
  for (const b of all('body')) if (b.id >= from) for (const k of b.feel || []) { const c = starts().filter(x => x.id <= b.id).pop(); (m[k] ||= []).push(c ? diffDays(c.id, b.id) + 1 : 0); }
  return Object.entries(m).filter(([k, l]) => FEEL[k] && l.length > 1).map(([k, l]) => { const s = l.filter(Boolean).sort((a, b) => a - b); return [k, l.length, s[Math.floor(s.length / 2)] || 0]; }).sort((a, b) => b[1] - a[1]).slice(0, 5);
}

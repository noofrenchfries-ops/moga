// หนี้/ผ่อน: หนึ่งก้อนมีค่างวดรายเดือน (pay) ติ๊กจ่ายแล้วกลายเป็นรายจ่ายหมวดหนี้ของเดือนนั้น (debtId) จึงไม่นับซ้ำ
// debts/<id> = {id,name,color,whole,pay:{'YYYY-MM':จำนวน},order,createdAt} — whole = ยอดทั้งก้อน ใส่เมื่อมากกว่างวดที่วางไว้ เช่น กยศ.
import { S, all, emitPut, emitDrop, newId, toast, setPrefs } from './store.js';
import { txs, saveTx, removeTx, baht, cents, monthOf, shiftMonth, plan, paidTx } from './money.js';
import { today } from './dates.js';

export const debts = () => all('debts').sort((a, b) => (a.order ?? a.createdAt) - (b.order ?? b.createdAt));
/** ตัวย่อบนหัวตาราง: ตั้งเอง หรือย่อจากชื่อให้ */
export const shortOf = d => { if (d.short) return d.short; const [a, b] = d.name.trim().split(/\s+/); return d.name.length <= 7 ? d.name : [...a].slice(0, b ? 5 : 6).join('') + (b ? ' ' + [...b][0] : ''); };
export const payOf = (d, m) => d.pay?.[m] || 0;
export const debtTx = (d, m) => txs(m).find(t => t.debtId === d.id);
/** ก้อนที่มีงวดเดือนนี้ หรือจ่ายไปแล้ว */
export const dueIn = m => debts().filter(d => payOf(d, m) || debtTx(d, m));
const costOf = (d, m) => debtTx(d, m)?.amount ?? payOf(d, m);
export const unpaidIn = m => cents(dueIn(m).filter(d => !debtTx(d, m)).reduce((n, d) => n + payOf(d, m), 0));
/** จ่ายครบทั้งก้อน: หินกลายเป็นดอกไม้ */
const freed = d => { const x = debtInfo(d); return !x.long && x.left <= 0; }, cheer = d => `${d.name} is all paid. The stone became a flower!`;
/** ติ๊กทั้งเดือนทีเดียว: เขียนครั้งเดียว แจ้งครั้งเดียว ย้อนได้ */
export function toggleMonth(m) {
  const l = dueIn(m), on = l.every(d => debtTx(d, m)), was = S.money[m], now = today(), items = { ...was?.items };
  if (on) l.forEach(d => delete items[debtTx(d, m).id]);
  else l.filter(d => !debtTx(d, m)).forEach((d, i) => { const id = newId() + i; items[id] = { id, type: 'expense', spend: 'debt', category: 'Debt and loans', amount: payOf(d, m), note: d.name, method: '', billId: '', debtId: d.id, date: monthOf(now) === m ? now : m + '-01', createdAt: Date.now() + i }; });
  if (Object.keys(items).length) emitPut('money', { id: m, ...was, items }); else if (was) emitDrop('money', m);
  const won = on ? null : l.find(freed);
  toast(on ? 'Marked as not paid' : won ? cheer(won) : 'All paid this month', 'Undo', () => was ? emitPut('money', was) : emitDrop('money', m));
}
export function toggleDebt(d, m) {
  const t = debtTx(d, m), now = today(); if (t) return removeTx(t);
  saveTx({ type: 'expense', spend: 'debt', category: 'Debt and loans', amount: payOf(d, m), note: d.name, debtId: d.id, date: monthOf(now) === m ? now : m + '-01' }); toast(freed(d) ? cheer(d) : `${d.name} ${baht(payOf(d, m))} paid`);
}
export function setPay(id, m, n) { const d = S.debts[id]; if (!d) return; const pay = { ...d.pay }; if (n) pay[m] = n; else delete pay[m]; emitPut('debts', { ...d, pay }); }
export function saveDebt(x, id) { const d = { name: '', color: 'rose', whole: 0, pay: {}, id: newId(), createdAt: Date.now(), order: Date.now(), ...S.debts[id], ...x }; emitPut('debts', d); return d; }
export function removeDebt(id) { const d = emitDrop('debts', id); toast('Deleted. What you already paid is kept.', 'Undo', () => emitPut('debts', d)); }
/** ช่องตัวเลขในตาราง: ลูกน้ำต้องคั่นหลักพันเท่านั้น "402,16" จึงไม่ผ่าน (null) ว่าง = 0 */
export const cellAmount = s => { const t = String(s).trim().replace(/฿/g, ''); return !t || t === '–' ? 0 : /^(\d{1,9}|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(t) ? +t.replace(/,/g, '') : null; };

/** สรุปของก้อน: วางไว้เท่าไร จ่ายแล้ว เหลือ และงวดสุดท้าย */
export function debtInfo(d) {
  const ms = Object.keys(d.pay || {}).sort(), paidList = Object.keys(S.money).map(m => debtTx(d, m)).filter(Boolean), paid = cents(paidList.reduce((n, t) => n + t.amount, 0)), planned = cents(ms.reduce((n, m) => n + costOf(d, m), 0)), total = Math.max(d.whole || 0, planned), long = (d.whole || 0) > planned + 1;
  return { planned, paid, total, left: cents(Math.max(0, total - paid)), end: ms[ms.length - 1] || '', long };
}
/** เงินเดือนที่ใช้คิดล่วงหน้า: ตั้งเอง หรือรายรับของเดือนล่าสุดที่จดไว้ */
export function salary() {
  if (S.profile.prefs.salary) return S.profile.prefs.salary;
  const m = Object.keys(S.money).sort().reverse().find(k => txs(k).some(t => t.type === 'income')); return m ? cents(txs(m).filter(t => t.type === 'income').reduce((n, t) => n + t.amount, 0)) : 0;
}
export const setSalary = n => setPrefs({ salary: n });
const sumOf = (m, g) => cents(plan(m, g).reduce((n, b) => n + (paidTx(b, m) || b).amount, 0));
/** หนึ่งแถวของตาราง: left = เงินเดือน - (บิลประจำ + หนี้) แบบในชีต กราฟและสรุปใช้เลขเดียวกันนี้ */
export function rowOf(m) { const owe = cents(debts().reduce((n, d) => n + costOf(d, m), 0)), out = cents(sumOf(m, 'fixed') + owe); return { m, owe, out, left: cents(salary() - out) }; }
export const years = () => [...new Set(debts().flatMap(d => Object.keys(d.pay || {}).map(m => m.slice(0, 4))))].sort();
/** เดือนที่แสดงของปี: ตัดเดือนต้นปีที่ยังไม่มีงวดออก */
export function monthsOf(y) { const all12 = [...Array(12)].map((_, i) => `${y}-${String(i + 1).padStart(2, '0')}`), i = all12.findIndex(m => dueIn(m).length); return y === years()[0] && i > 0 ? all12.slice(i) : all12; }
/** ภาพรวม: เดือนที่ไม่พอหรือเหลือน้อยสุด เดือนที่เริ่มโล่ง และเดือนที่หนี้ระยะสั้นหมด */
export function outlook() {
  const now = monthOf(S.day), ys = years(); if (!ys.length) return null;
  const rows = ys.flatMap(monthsOf).filter(m => m >= now).map(rowOf), room = salary() * .1, low = rows.filter(r => r.left < 0), min = rows.reduce((a, r) => !a || r.left < a.left ? r : a, null); let i = rows.length; while (i > 0 && rows[i - 1].left >= room) i--;
  const info = debts().map(d => ({ d, ...debtInfo(d) })), short = info.filter(x => !x.long && x.end), long = info.filter(x => x.long);
  return { rows, tight: low.length ? low : min ? [min] : [], none: !low.length, need: cents(-low.reduce((n, r) => n + r.left, 0)), clear: rows[i]?.m || '', done: short.map(x => x.end).sort().pop() || '', long };
}
export const nextMonths = (from, n) => [...Array(n)].map((_, i) => shiftMonth(from, i));

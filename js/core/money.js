// การเงินแบบเบา: จดรายรับ + แผนว่าเดือนนี้ต้องจ่ายอะไรบ้าง
// money/<YYYY-MM> เก็บรายการของเดือน (income และรายการที่ติ๊กจ่าย), bills คือแผน: ทุกเดือน หรือเฉพาะเดือน (once)
import { S, all, byName, emitPut, emitDrop, toast, newId, setPrefs } from './store.js';
import { addDays, dayOf, diffDays, parse, today } from './dates.js';

export const GROUPS = { fixed: ['Fixed bills', 'Rent, insurance, utilities', 'peach'], subs: ['Subscriptions', 'Apps and services', 'lilac'], everyday: ['Everyday', 'A rough amount for food, transport and so on', 'mint'], saving: ['Savings', 'Money to set aside', 'sky'] };
export const groupColor = g => GROUPS[g]?.[2] || 'stone';

const whole = new Intl.NumberFormat('en-US'), exact = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const baht = n => `${n < 0 ? '-' : ''}฿${(Number.isInteger(n) ? whole : exact).format(Math.abs(n))}`;
export const cents = n => Math.round(n * 100) / 100;
export const readAmount = s => { const t = String(s).replace(/[,\s฿]/g, ''); return /^\d{1,9}(\.\d{1,2})?$/.test(t) && +t > 0 ? +t : 0; };
export const monthOf = d => d.slice(0, 7);
export const shiftMonth = (m, n) => { const d = parse(m + '-01'); return `${new Date(d.getFullYear(), d.getMonth() + n, 1).getFullYear()}-${String(new Date(d.getFullYear(), d.getMonth() + n, 1).getMonth() + 1).padStart(2, '0')}`; };

export const txs = m => Object.values(S.money[m]?.items || {}).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
export const add = list => cents(list.reduce((n, t) => n + t.amount, 0));
/** รายการจ่ายที่ไม่มีอยู่ในแผนแล้ว (เช่น ลบบิลไปหลังจ่าย) ยังนับและแสดงให้เห็น */
export const extras = m => txs(m).filter(t => t.type !== 'income' && t.type !== 'settle' && !t.spend && !S.bills[t.billId]);

/* ---------- รายจ่ายที่จดเอง: เก็บเป็นรายการของเดือน มี spend = หมวด แยกจากบิล ---------- */
export const SPEND = { eat: ['Food', 'peach'], go: ['Getting around', 'sky'], stuff: ['Shopping', 'lilac'], home: ['Home and bills', 'butter'], family: ['Family support', 'rose'], care: ['Health', 'mint'], fun: ['Fun', 'lime'], subs: ['Memberships', 'peri'], debt: ['Debt and loans', 'clay'], more: ['Other', 'stone'] };
/** หมวดที่มักจดซ้ำกับที่อื่น เตือนสั้น ๆ ตอนเลือก */
export const TWICE = { home: 'Already ticked it in the bills below? Then it is counted. No need to note it here.', subs: 'Already ticked it in the bills below? Then it is counted. No need to note it here.', debt: 'If you noted the things when you bought them, noting the repayment counts them twice. Use Paid in the charged box instead.' };
export const spends = m => txs(m).filter(t => t.spend);
/** วิธีจ่ายหรือรับเงิน แก้รายชื่อได้เอง */
export const METHODS = ['Cash', 'TrueMoney', 'SPayLater', 'Grab', 'KTC', 'SEasy Cash'];
/** เงินสดเท่านั้นที่หักทันที (ไม่ระบุ = เงินสด, โอนธนาคารของเก่า = เงินสด) ที่เหลือทุกช่องทางเป็นยอดรูด */
export const CASH = ['', 'Cash', 'Bank transfer'];
export const isCharge = t => t.type === 'expense' && !CASH.includes(t.method || '');
export const methods = () => { const p = S.profile.prefs; return !p.methods ? METHODS : p.payv === 2 ? p.methods : [...new Set([...METHODS, ...p.methods])]; };
export const setMethods = list => setPrefs({ methods: list, payv: 2 });
/** เงินเข้าออกทั้งหมดของเดือน รวมบิลที่ติ๊กจ่ายแล้ว ไม่รวมเงินออม */
export const noted = m => txs(m).filter(t => t.type !== 'saving' && t.type !== 'settle');
const FROM = { 'Fixed bills': 'home', Subscriptions: 'subs' };
export const kindOf = t => SPEND[t.spend] ? t.spend : FROM[t.category] || 'more';
/** เงินที่ออกไปจริงระหว่างสองวัน (รวมวันหัวท้าย) */
export const outgo = (a, b) => { const l = []; for (let m = monthOf(a); m <= monthOf(b); m = shiftMonth(m, 1)) l.push(...noted(m).filter(t => t.type !== 'income' && t.date >= a && t.date <= b)); return l; };
/** ช่วงของสรุป: สัปดาห์ (จ.-อา.) หรือเดือน ย้อนหลังกี่ช่วงด้วย back และช่วงก่อนหน้าสำหรับเทียบ ถ้ายังไม่จบช่วงจะเทียบถึงวันเดียวกัน */
export function period(by, m, back = 0) {
  const now = monthOf(S.day) === m;
  if (by === 'week') { const end0 = now ? S.day : addDays(shiftMonth(m, 1) + '-01', -1), a = addDays(end0, -((parse(end0).getDay() + 6) % 7) + back * 7), b = addDays(a, 6), n = S.day >= a && S.day <= b ? diffDays(a, S.day) : 6; return { a, b, pa: addDays(a, -7), pb: addDays(a, -7 + n), open: n < 6 }; }
  const a = m + '-01', b = addDays(shiftMonth(m, 1) + '-01', -1), p = shiftMonth(m, -1), last = addDays(a, -1), pb = now ? `${p}-${String(Math.min(+S.day.slice(8), +last.slice(8))).padStart(2, '0')}` : last;
  return { a, b, pa: p + '-01', pb, open: now && S.day < b };
}
/* ---------- งบรายวัน: กินกับเดินทางเท่านั้น ขึ้นวันใหม่เริ่มเต็มเสมอ ---------- */
export const DAILY = ['eat', 'go'];
/** งบต่อวันของเดือนนั้น (0 = ไม่ใช้) เปลี่ยนงบแล้วเดือนก่อน ๆ ยังเป็นงบเดิมของมัน */
export const daily = (m = monthOf(S.day)) => { const f = S.profile.prefs.dailyFrom, k = f && Object.keys(f).filter(x => x <= m).sort().pop(); return k ? f[k] : S.profile.prefs.daily ?? 150; };
/** ตั้งงบตั้งแต่เดือน m เป็นต้นไป */
export const setDaily = (n, m) => setPrefs({ dailyFrom: { ...Object.fromEntries(Object.entries(S.profile.prefs.dailyFrom || { '0000-00': daily() }).filter(([k]) => k < m)), [m]: n } });
const usedOn = (a, b) => add(outgo(a, b).filter(t => DAILY.includes(t.spend)));
const lastDay = m => addDays(shiftMonth(m, 1) + '-01', -1);
/** วันที่ไม่ได้ใช้เงินเลย: ผู้ใช้กดบอกเอง ถ้าจดรายจ่ายทีหลังก็ไม่นับแล้ว (บิลไม่เกี่ยว) */
const spentAny = d => outgo(d, d).some(t => !t.billId);
export const isFree = d => !!S.journal[d]?.noSpend && !spentAny(d);
export const canFree = d => d <= S.day && !spentAny(d);
/** สัปดาห์จันทร์ถึงอาทิตย์ แต่ตัดเมื่อขึ้นเดือนใหม่ งบจึงคิดตามจำนวนวันจริง */
export function purse() {
  const m = monthOf(S.day), limit = daily(), now = outgo(S.day, S.day).filter(t => DAILY.includes(t.spend)), used = add(now), mon = addDays(S.day, -((parse(S.day).getDay() + 6) % 7));
  const days = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(mon, n)).filter(d => monthOf(d) === m).map(d => ({ d, n: usedOn(d, d), none: isFree(d) })), weekUsed = cents(days.reduce((n, x) => n + x.n, 0)), week = limit * days.length;
  return { limit, used, notes: now.length, none: isFree(S.day), canFree: canFree(S.day), left: cents(limit - used), days, week, weekUsed, weekLeft: cents(week - weekUsed), ...purseOf(m) };
}
/** งบกินกับเดินทางทั้งเดือน */
export function purseOf(m) {
  const a = m + '-01', z = lastDay(m), n = +z.slice(8), each = daily(m); let free = 0;
  const noted = new Set(outgo(a, z).filter(t => DAILY.includes(t.spend)).map(t => t.date)).size;
  for (let d = a; d <= z && d <= S.day; d = addDays(d, 1)) if (isFree(d)) free++;
  return { each, n, month: cents(each * n), monthUsed: usedOn(a, z), free, noted };
}
/** เงินที่ควรกันไว้กินกับเดินทางจนจบเดือน: วันที่ผ่านแล้วไม่นับ วันนี้นับแค่ที่เหลือ */
export function setAside(m) {
  const now = monthOf(S.day), p = purseOf(m);
  if (m < now || !p.each) return 0;
  return m > now ? Math.max(0, cents(p.month - p.monthUsed)) : cents(Math.max(0, p.each - usedOn(S.day, S.day)) + p.each * (p.n - +S.day.slice(8)));
}
export const spentOn = d => add(outgo(d, d));
/** ยอดของแต่ละหมวด มากไปน้อย */
export const byKind = list => Object.keys(SPEND).map(k => ({ k, n: add(list.filter(t => kindOf(t) === k)) })).filter(x => x.n).sort((a, b) => b.n - a.n);
export const spendNotes = k => { const m = {}; for (const d of all('money')) for (const t of Object.values(d.items)) if (t.spend === k && t.note) m[t.note] = (m[t.note] || 0) + 1; return Object.keys(m).sort((a, b) => m[b] - m[a]); };
export function sums(m) {
  const list = plan(m), other = add(extras(m)), income = add(txs(m).filter(t => t.type === 'income'));
  const paid = cents(add(list.map(b => paidTx(b, m)).filter(Boolean)) + other), total = cents(list.reduce((n, b) => n + (paidTx(b, m) || b).amount, 0) + other);
  // งวดหนี้ที่ยังไม่ติ๊กจ่าย (debts.js): ที่จ่ายแล้วอยู่ใน spent อยู่แล้ว
  const spent = add(spends(m)), owe = cents(all('debts').reduce((n, d) => n + (d.pay?.[m] && !txs(m).some(t => t.debtId === d.id) ? d.pay[m] : 0), 0)), sum = cents(total + owe);
  // เงินสดจริง: หักเฉพาะที่ออกจากกระเป๋าแล้ว  left = เผื่อบิลที่รอและยอดรูดที่ยังไม่จ่ายด้วย
  const togo = cents(sum - paid), charged = add(txs(m).filter(isCharge)), cash = cents(income - paid - spent + charged - add(txs(m).filter(t => t.type === 'settle' && t.via === 'cash'))), card = cents(cards(m).reduce((n, x) => n + x.left, 0));
  return { income, paid, total: sum, spent, owe, togo, charged, card, cash, left: cents(cash - togo - card) };
}
/* ---------- ยอดรูด: จ่ายด้วยอย่างอื่นที่ไม่ใช่เงินสด ค้างข้ามเดือนจนกว่าจะเคลียร์ ----------
   เคลียร์ = รายการ type 'settle' { method, amount, via: 'cash' | 'debt', toDebt, toMonth } ไม่นับเป็นรายจ่ายซ้ำ */
/** ยอดค้างของแต่ละช่องทาง นับถึงสิ้นเดือน m */
export function cards(m = monthOf(S.day)) {
  const by = {};
  for (const k of Object.keys(S.money)) if (k <= m) for (const t of txs(k)) if (isCharge(t) || t.type === 'settle') { const x = by[t.method] ||= { method: t.method, left: 0, list: [] }; x.left = cents(x.left + (t.type === 'settle' ? -t.amount : t.amount)); if (t.type !== 'settle') x.list.push(t); }
  return Object.values(by).filter(x => x.left > 0).sort((a, b) => b.left - a.left);
}
export const settles = m => txs(m).filter(t => t.type === 'settle');
const shiftPay = (t, sign) => { const d = t.via === 'debt' && S.debts[t.toDebt]; if (!d) return; const pay = { ...d.pay }, n = cents((pay[t.toMonth] || 0) + sign * t.amount); if (n > 0) pay[t.toMonth] = n; else delete pay[t.toMonth]; emitPut('debts', { ...d, pay }); };
/** จ่ายยอดรูดด้วยเงินสด หรือยกไปบวกในงวดหนี้ของเดือนที่เลือก */
export function settle(x) { const t = saveTx({ type: 'settle', category: 'Charged', toDebt: '', toMonth: '', ...x }); shiftPay(t, 1); toast(x.via === 'debt' ? `${baht(t.amount)} moved to the debt plan` : `${baht(t.amount)} paid off`, 'Undo', () => { dropTx(t); shiftPay(t, -1); }); return t; }
export function unsettle(t) { dropTx(t); shiftPay(t, -1); toast(`Deleted ${baht(t.amount)}`, 'Undo', () => { putTx(t); shiftPay(t, 1); }); }
export const sources = () => [...new Set(['Salary', 'Freelance', 'Bonus', ...all('money').flatMap(d => Object.values(d.items)).filter(t => t.type === 'income').map(t => t.category)])];
const month = m => ({ id: m, items: {}, ...S.money[m] });
const putTx = t => { const m = month(monthOf(t.date)); emitPut('money', { ...m, items: { ...m.items, [t.id]: t } }); };
function dropTx(t) {
  const m = month(monthOf(t.date)), { [t.id]: gone, ...items } = m.items;
  if (Object.keys(items).length) emitPut('money', { ...m, items }); else emitDrop('money', m.id);
}
export function saveTx(x, old) {
  const t = { note: '', method: '', category: '', billId: '', ...old, ...x, id: old?.id || newId(), createdAt: old?.createdAt || Date.now() };
  if (old && monthOf(old.date) !== monthOf(t.date)) dropTx(old);
  putTx(t);
  return t;
}
export function removeTx(t) { dropTx(t); toast(`Deleted ${baht(t.amount)}`, 'Undo', () => putTx(t)); }

/* ---------- แผนรายเดือน ---------- */
export const plan = (m, g) => byName('bills').filter(b => (!g || b.group === g) && ((b.once ? b.once === m : m >= monthOf(dayOf(b.createdAt))) || paidTx(b, m)));
export const paidTx = (b, m) => txs(m).find(t => t.billId === b.id);
export const dueDate = (b, m) => { if (!b.day) return ''; const d = parse(m + '-01'); return `${m}-${String(Math.min(b.day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())).padStart(2, '0')}`; };
/** ติ๊กว่าจ่ายแล้ว: จำยอดและวันที่จ่ายของเดือนนั้นไว้ */
export function togglePaid(b, m) {
  const t = paidTx(b, m);
  if (t) { dropTx(t); toast(`${b.name} marked as not paid`); return; }
  const now = today();
  saveTx({ type: b.group === 'saving' ? 'saving' : 'expense', amount: b.amount, category: GROUPS[b.group][0], note: b.name, billId: b.id, date: monthOf(now) === m ? now : dueDate(b, m) || m + '-01' });
  toast(`${b.name} ${baht(b.amount)} ${b.group === 'saving' ? 'saved' : 'paid'}`);
}
export const saveBill = x => emitPut('bills', x.id ? { ...S.bills[x.id], ...x } : { ...x, id: newId(), createdAt: Date.now() });
export function removeBill(id) { const b = emitDrop('bills', id); toast(`Deleted "${b.name}". What you already paid is kept.`, 'Undo', () => emitPut('bills', b)); }
export const billsOn = d => plan(monthOf(d)).filter(b => dueDate(b, monthOf(d)) === d).map(b => ({ b, m: monthOf(d), date: d }));
/** บิลที่ยังไม่จ่าย ถึงกำหนดแล้วหรืออีกไม่เกิน 3 วัน */
export function billsSoon(day = S.day) {
  const end = addDays(day, 3), ms = [...new Set([monthOf(day), monthOf(end)])];
  return ms.flatMap(m => plan(m).map(b => ({ b, m, date: dueDate(b, m) }))).filter(x => x.date && x.date <= end && x.date >= dayOf(x.b.createdAt) && !paidTx(x.b, x.m)).sort((a, b) => a.date.localeCompare(b.date));
}

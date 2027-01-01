// คำแนะนำเมื่อเงินเดือนนั้นเหลือน้อย: คิดจากตัวเลขที่จดไว้เท่านั้น เรียงจากสิ่งที่ช่วยได้มากสุด ไม่ดุ
import { S } from './store.js';
import { addDays, diffDays } from './dates.js';
import { sums, setAside, plan, paidTx, extras, spends, noted, byKind, purseOf, outgo, isFree, add, cents, monthOf, shiftMonth, DAILY } from './money.js';

/** เหลือไม่ถึง 10% ของรายรับ = เริ่มตึง */
const ROOM = .1, LATER = ['stuff', 'fun'];
/** กินกับเดินทางที่ใช้จริงต่อวัน ใน 30 วันล่าสุด เฉพาะวันที่จดหรือกดว่าไม่ได้ใช้เงิน */
function usual() {
  const a = addDays(S.day, -30), l = outgo(a, S.day).filter(t => DAILY.includes(t.spend)), days = new Set(l.map(t => t.date));
  for (let d = a; d <= S.day; d = addDays(d, 1)) if (isFree(d)) days.add(d);
  return days.size >= 5 ? Math.round(add(l) / days.size) : 0;
}
export function advice(m) {
  const s = sums(m), now = monthOf(S.day), first = shiftMonth(m, 1) + '-01'; if (!s.income || m < now) return null;
  const days = diffDays(m === now ? S.day : m + '-01', first), hold = setAside(m), room = cents(s.left - hold);
  if (room >= s.income * ROOM || room >= 0 && days < 3) return null;
  const out = [...noted(m).filter(t => t.type !== 'income'), ...(s.owe ? [{ type: 'expense', spend: 'debt', amount: s.owe }] : [])], waiting = plan(m).filter(b => b.group !== 'saving' && !paidTx(b, m)), kinds = byKind(out).slice(0, 2).map(x => ({ ...x, pct: Math.round(x.n / s.income * 100) }));
  const save = cents(add(plan(m, 'saving').map(b => paidTx(b, m) || b)) + add(extras(m).filter(t => t.type === 'saving'))), debt = add(out.filter(t => t.spend === 'debt')), short = room < 0, gap = -room;
  const later = spends(m).filter(t => LATER.includes(t.spend) && t.date > S.day).sort((a, b) => b.amount - a.amount)[0], each = purseOf(m).each, avg = each ? usual() : 0, pace = cents(room - (avg - each) * days);
  const steps = { first: short && { k: 'first', togo: cents(add(waiting) + s.owe) }, wait: later && { k: 'wait', t: later, then: cents(room + later.amount) }, pace: avg > each * 1.15 && { k: 'pace', avg, each, pace }, save: save > 0 && { k: 'save', save, gap: Math.max(0, gap), bill: plan(m, 'saving')[0] }, hold: !short && { k: 'hold', debt: Math.round(debt / s.income * 100), room } };
  return { room, short, days, week: Math.floor(room / days * 7), kinds, goal: Math.ceil(s.income * ROOM - room), steps: (short ? ['first', 'wait', 'save', 'pace'] : ['wait', 'pace', 'hold', 'save']).map(k => steps[k]).filter(Boolean).slice(0, 3) };
}

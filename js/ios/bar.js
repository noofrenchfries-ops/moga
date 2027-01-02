// สองข้างของแบนเนอร์สไตล์ iOS: ปุ่มเพิ่มท้ายแถว ทางลัดเมื่อยังมีของน้อย และการ์ดสรุปฝั่งขวา
import { html, U, lang, tr } from '../core/i18n.js';
import { S, all, sortTasks } from '../core/store.js';
import { weekOf } from '../core/habits.js';
import { nowTime, parse, fmtName, fmtMonth } from '../core/dates.js';
import { openOn, doneFor, zoomTo } from '../core/days.js';
import { holidaysIn } from '../core/holidays.js';
import { marksIn, isSub, markName } from '../core/marks.js';
import { goalsOf } from '../core/vision.js';
import { year } from '../core/journey.js';
import { plan, paidTx, sums, baht, monthOf } from '../core/money.js';
import { debts, debtInfo } from '../core/debts.js';
import { clips } from '../core/clips.js';
import { job, pickedOn } from '../core/work.js';
import { newTask } from '../components/tasks.js';
import { open } from '../components/modals.js';

const more = tap => ({ id: '+', sys: true, add: true, name: 'Add', c: '#ffffff', tap }), quick = (id, e, name, tap) => ({ id, sys: true, quick: true, e, name, c: '#ffffff', tap });
const good = d => quick('q1', '💗', 'Good thing', () => open('win', { day: d })), spend = d => quick('q2', '💸', 'Note money', () => open('spend', { date: d })), nowM = d => d.slice(0, 7) === S.day.slice(0, 7);
const L = (th, en) => lang() === 'th' ? th : en, addClip = () => open('clip', { ch: S.channels[S.ui.chan] ? S.ui.chan : '' }), idea = () => quick('q4', '💡', L('จดไอเดีย', 'Note an idea'), () => open('idea')), clip = () => quick('q5', '🎬', L('คลิปใหม่', 'New clip'), addClip);
const TAIL = {
  tasks: (d, n) => [d >= S.day && more(() => newTask({ due: d })), n < 4 && d <= S.day && good(d), n < 4 && d <= S.day && spend(d)],
  month: (d, n) => [d.slice(0, 7) >= S.day.slice(0, 7) && more(() => newTask({ due: nowM(d) ? S.day : d })), n < 4 && nowM(d) && good(S.day), n < 4 && quick('q3', '☀️', 'Today', () => zoomTo('today', S.day))],
  vision: (d, n) => [more(() => open('goal', { year: year() })), n < 3 && idea(), n < 3 && good(S.day)], ideas: (d, n) => [more(() => open('idea')), n < 3 && clip(), n < 3 && good(S.day)],
  debts: (d, n) => [more(() => open('debt')), n < 3 && spend(S.day)], work: (d, n) => [more(() => open('work', { day: S.day })), n < 4 && quick('q6', '📁', L('โปรเจกต์ใหม่', 'New project'), () => open('project'))],
  clips: (d, n) => [more(addClip), n < 3 && idea()],
  money: (d, n) => { const m = S.ui.moneyMonth || monthOf(S.day); return [more(() => open('bill', { month: m })), n < 4 && m === monthOf(S.day) && spend(S.day)]; },
};
/** ของจริงก่อน แล้วปิดท้ายด้วยปุ่มเพิ่มและทางลัด */
export const withTail = (view, list, d, wide) => { const t = (TAIL[view]?.(d, list.length) || []).filter(Boolean); return [...list, ...(wide ? t : t.slice(0, Math.max(1, 4 - list.length)))]; }; // มือถือ: ทางลัดไม่ดันให้ขึ้นสองแถว

const date = d => [L('วันที่', 'Day'), +d.slice(8), fmtMonth(d)];
/** [บรรทัดเล็ก, ตัวใหญ่, คำอธิบาย] */
const SUM = {
  tasks: d => { const t = sortTasks(openOn(d), 'due').filter(x => x.time && (d !== S.day || x.time >= nowTime())).sort((a, b) => a.time < b.time ? -1 : 1)[0]; return t ? [d === S.day ? L('ต่อไป', 'Up next') : L('เรื่องแรก', 'First up'), t.time, t.title] : date(d); },
  week: d => { const w = weekOf(d), n = w.reduce((a, x) => a + doneFor(x).length, 0), now = w.includes(S.day); return n ? [now ? L('สัปดาห์นี้', 'This week') : L('สัปดาห์นั้น', 'That week'), n, L('เรื่องเสร็จแล้ว', 'done')] : [now ? L('สัปดาห์นี้', 'This week') : L('สัปดาห์', 'Week'), `${+w[0].slice(8)}–${+w[6].slice(8)}`, fmtMonth(w[6])]; },
  month: d => { const h = [...holidaysIn(d.slice(0, 7)), ...marksIn(d.slice(0, 7)).filter(r => !isSub(r.x)).map(r => ({ d: r.at < S.day && (r.x.to || r.x.from) >= S.day ? S.day : r.at, name: tr(markName(r.x)) }))].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0).find(x => x.d >= S.day); return h ? [h.d === S.day ? L('วันนี้วันหยุด', 'Holiday today') : L('วันหยุดถัดไป', 'Next holiday'), +h.d.slice(8), h.name] : [L('เดือนที่', 'Month'), +d.slice(5, 7), fmtMonth(d)]; },
  year: d => { const y = d.slice(0, 4), a = parse(y + '-01-01'), n = Math.round((parse(S.day) - a) / 864e5) + 1, all = Math.round((parse(`${+y + 1}-01-01`) - a) / 864e5); return y === S.day.slice(0, 4) ? [L('วันนี้วันที่', 'Today is day'), n, L(`จาก ${all} วันของปี ${y}`, `of ${all} in ${y}`)] : [L('ปี', 'Year'), y, L('สิบสองเดือน', 'Twelve months')]; },
  vision: () => { const y = year(), l = goalsOf(y), w = l.filter(g => g.achievedAt).length; return l.length ? [L(`ปี ${y}`, `${y}`), l.length, w ? L(`เป้าหมาย สำเร็จแล้ว ${w}`, `goals, ${w} reached`) : L('เป้าหมาย', 'goals')] : [L(`ปี ${y}`, `${y}`), '✨', L('เริ่มจากหนึ่งเรื่อง', 'Start with one')]; },
  ideas: () => { const n = all('ideas').length; return [L('เก็บไว้แล้ว', 'Kept'), n || '💡', n ? L('โน้ต', 'notes') : L('จดอะไรก็ได้', 'Anything goes')]; },
  clips: () => { const l = clips(), n = l.filter(c => c.stage === 'posted').length; return n ? [L('โพสต์แล้ว', 'Posted'), n, L('คลิป', 'clips')] : [L('กำลังทำ', 'In the making'), l.length || '🎬', l.length ? L('คลิป', 'clips') : L('เริ่มคลิปแรก', 'Make the first one')]; },
  money: () => { const m = S.ui.moneyMonth || monthOf(S.day), s = sums(m), l = plan(m), o = l.filter(b => !paidTx(b, m)).reduce((n, b) => n + b.amount, 0), name = fmtName(m + '-01'); return s.income ? [L('เงินสดเหลือจริง', 'Cash left'), baht(s.cash), name] : o ? [L('บิลรอจ่าย', 'Still to pay'), baht(o), name] : [name, l.length ? '🎉' : '👛', l.length ? L('จ่ายครบแล้ว', 'All paid') : L('ยังไม่มีบิล', 'No bills yet')]; },
  debts: () => { const l = debts().map(debtInfo).filter(x => x.total > 0), t = l.reduce((n, x) => n + x.total, 0), p = l.reduce((n, x) => n + Math.min(x.total, x.paid), 0); return [L('จ่ายไปแล้ว', 'Paid so far'), `${t ? Math.floor(p / t * 100) : 0}%`, L('ของทั้งหมด', 'of everything')]; },
  work: () => { const l = pickedOn(job()), n = l.filter(w => w.doneAt).length; return l.length ? [L('งานวันนี้', 'Work today'), `${n}/${l.length}`, L('เสร็จแล้ว', 'done')] : date(S.day); },
};
export const Side = ({ view, day }) => { const [a, b, c] = SUM[view](day), big = String(b); return html`<div class="g18 side19" key=${view}><small><${U} t=${a} /></small><b class=${big.length > 8 ? 'long' : ''}><${U} t=${big} /></b><small class="of19"><${U} t=${c} /></small></div>`; };

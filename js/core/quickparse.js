// อ่านคำสั่งลัดในช่องเพิ่มงานเร็ว: "ส่งรายงาน พรุ่งนี้ !high #งาน"
import { tr } from './i18n.js';
import { today, addDays } from './dates.js';
const DAYS = { 'วันนี้': 0, 'พรุ่งนี้': 1, 'มะรืน': 2, 'today': 0, 'tomorrow': 1 };
const PRI = { high: 'high', 'สูง': 'high', medium: 'medium', 'กลาง': 'medium', low: 'low', 'ต่ำ': 'low' };

export function quickParse(text, categories, goals) {
  const out = {};
  let s = ' ' + text + ' ';
  const take = (re, fn) => { const m = s.match(re); if (m && fn(m)) s = s.replace(m[0], ' '); };
  take(/\s!(high|medium|low|สูง|กลาง|ต่ำ)(?=\s)/i, m => out.priority = PRI[m[1].toLowerCase()]);
  take(/\s#(\S+)(?=\s)/, m => {
    const same = n => n.replace(/\s/g, '').toLowerCase() === m[1].toLowerCase(), find = list => list.find(x => same(x.name) || same(tr(x.name)));
    const c = find(categories), p = !c && find(goals);
    if (c) out.categoryId = c.id; if (p) out.goalId = p.id;
    return c || p;
  });
  take(/\s(วันนี้|พรุ่งนี้|มะรืน|today|tomorrow)(?=\s)/i, m => out.due = addDays(today(), DAYS[m[1].toLowerCase()]));
  if (!out.due) take(/(วันนี้|พรุ่งนี้|มะรืน)(?=\s*$)/, m => out.due = addDays(today(), DAYS[m[1]]));
  take(/\s([01]?\d|2[0-3]):([0-5]\d)(\s*น\.?)?(?=\s)/, m => out.time = `${m[1].padStart(2, '0')}:${m[2]}`);
  if (out.time && !out.due) out.due = today();
  out.title = s.replace(/\s+/g, ' ').trim();
  return out.title ? out : { title: text.trim() };
}

// วันที่ทั้งหมดเก็บเป็นข้อความ YYYY-MM-DD ตามเวลาท้องถิ่น
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const dayOf = ms => iso(new Date(ms));
/** วันของซองภาพวาดและการ์ดคำถาม: เริ่มวันใหม่ตอน 7 โมงเช้า */
export const CARD_HOUR = 7;
export const cardDay = () => { const d = new Date(); if (d.getHours() < CARD_HOUR) d.setDate(d.getDate() - 1); return iso(d); };
export const nowTime = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export const pl = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

import { lang } from './i18n.js';
const F = o => { const by = { en: new Intl.DateTimeFormat('en-GB', o), th: new Intl.DateTimeFormat('th-TH-u-ca-gregory', o) }; return s => by[lang()].format(parse(s)).replace('ค.ศ. ', ''); };
export const fmtShort = F({ day: 'numeric', month: 'short' });
export const fmtLong = F({ weekday: 'long', day: 'numeric', month: 'long' });
export const fmtMonth = F({ month: 'long', year: 'numeric' });
export const fmtMon = F({ month: 'short' });
export const fmtMonYear = F({ month: 'short', year: 'numeric' });
export const fmtName = F({ month: 'long' });
const DAYS = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], th: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'] };
export const DOW = new Proxy(DAYS.en, { get: (_, k) => Reflect.get(DAYS[lang()], k) });

export function relDay(s) {
  const n = diffDays(today(), s);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  return fmtShort(s);
}

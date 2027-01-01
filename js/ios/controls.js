// ปุ่มแบบศูนย์ควบคุม: แต่ละเรื่องของวันได้ไอคอนไม่ซ้ำกัน ทำเสร็จแล้วติดไฟ (เป็นหน้าตาเท่านั้น ไม่ได้สั่งงานเครื่องจริง)
import { html } from '../core/i18n.js';

const L = (d, w = 2) => html`<path d=${d} fill="none" stroke="currentColor" stroke-width=${w} stroke-linecap="round" stroke-linejoin="round" />`, F = d => html`<path d=${d} fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round" />`, SPK = 'M3.500 9.500h3.200L11.500 5.500v13L6.700 14.500H3.500z';
/** [สีไฟตอนติด, รูปในกรอบ 24x24] */
const SET = [
  ['#1a8cff', () => html`${L('M3 9.500a13 13 0 0 1 18 0M6.200 13a8.400 8.400 0 0 1 11.600 0', 2.300)}<circle cx="12" cy="17.300" r="2" fill="currentColor" />`], // ไวไฟ
  ['#ff3d6e', () => html`${F('M9 6.200 19 4v2.800L9 9z')}${L('M9 7v10.500M19 5v10.500', 1.900)}<ellipse cx="6.700" cy="17.600" rx="2.800" ry="2.200" fill="currentColor" /><ellipse cx="16.700" cy="15.600" rx="2.800" ry="2.200" fill="currentColor" />`], // เพลง
  ['#2f6bff', () => L('M7 7.500 17 16.500 12 21V3l5 4.500L7 16.500')], // บลูทูธ
  ['#ff9500', () => html`${F(SPK)}${L('M15 9a4.200 4.200 0 0 1 0 6M17.800 6.300a8 8 0 0 1 0 11.400')}`], // เพิ่มเสียง
  ['#22b455', () => html`<g fill="currentColor"><rect x="3" y="14.500" width="3.400" height="5" rx="1" /><rect x="8" y="11.500" width="3.400" height="8" rx="1" /><rect x="13" y="8" width="3.400" height="11.500" rx="1" /><rect x="18" y="4.500" width="3.400" height="15" rx="1" /></g>`], // สัญญาณ
  ['#7a5cff', () => F('M19.500 14.800A8.300 8.300 0 0 1 9.200 4.500a8.300 8.300 0 1 0 10.300 10.300z')], // โฟกัส
  ['#f2a900', () => html`<circle cx="12" cy="12" r="4" fill="currentColor" />${L('M12 2.800v2M12 19.200v2M2.800 12h2M19.200 12h2M5.500 5.500l1.400 1.400M17.100 17.100l1.400 1.400M5.500 18.500l1.400-1.400M17.100 6.900l1.400-1.400')}`], // ความสว่าง
  ['#ff3b30', () => F('M7.500 5v14l11.500-7z')], // เล่น
  ['#00a3c7', () => html`${F(SPK)}${L('M15.200 12h5.300', 2.300)}`], // ลดเสียง
  ['#ff7a1a', () => F('M21 12c0-1-.8-1.600-1.800-1.600h-4.400L10.300 3.500H8.200l2.200 6.900H6.300L4.600 8.300H3L4.200 12 3 15.700h1.600l1.700-2.100h4.100l-2.200 6.900h2.100l4.500-6.900h4.400c1 0 1.800-.6 1.800-1.600z')], // เครื่องบิน
  ['#ffb300', () => html`${F('M7.500 3.500h9V7l-2 3.500v9a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-9L7.500 7z')}<path d="M7.500 6.800h9" stroke="var(--lamp)" stroke-width="1.300" /><circle cx="12" cy="13.500" r="1.100" fill="var(--lamp)" />`], // ไฟฉาย
  ['#2bb673', () => html`<rect x="2.500" y="7.500" width="16.500" height="9.500" rx="2.800" fill="none" stroke="currentColor" stroke-width="1.900" /><rect x="5" y="10" width="9.500" height="4.500" rx="1.100" fill="currentColor" />${L('M21.500 10.800v2.900', 2.200)}`], // แบตเตอรี่
  ['#ff6b9d', () => html`${F('M4.500 8h3l1.500-2.500h6L16.500 8h3A1.500 1.500 0 0 1 21 9.500v8a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500v-8A1.500 1.500 0 0 1 4.500 8z')}<circle cx="12" cy="13.200" r="3.300" fill="none" stroke="var(--lamp)" stroke-width="1.700" />`], // กล้อง
  ['#ff8a00', () => html`<circle cx="12" cy="13.200" r="7.600" fill="none" stroke="currentColor" stroke-width="2" />${L('M12 9.300v4l2.600 1.700M10 2.800h4M12 3v2.500')}`], // จับเวลา
  ['#5b6cff', () => html`<rect x="3" y="5" width="18" height="12" rx="2.200" fill="none" stroke="currentColor" stroke-width="2" />${F('M12 13.500 16.500 20h-9z')}`], // แชร์จอ
  ['#e0457b', () => html`${F('M6 4.500h3.500v15H6zM14.500 4.500H18v15h-3.500z')}`], // หยุดชั่วคราว
];
/** ไอคอนตามรหัสของเรื่องนั้น ซ้ำกับตัวก่อนหน้าเมื่อไหร่ก็เลื่อนไปตัวถัดไป เพิ่มเรื่องใหม่แล้วของเดิมไม่เปลี่ยน */
export function deal(list) {
  const used = new Set(), at = {};
  for (const x of list) { let k = [...x.id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % SET.length; if (used.size >= SET.length) used.clear(); while (used.has(k)) k = (k + 1) % SET.length; used.add(k); at[x.id] = k; }
  return at;
}
export const glow = k => SET[k][0];
export const Glyph = ({ k }) => html`<svg viewBox="0 0 24 24" aria-hidden="true">${SET[k][1]()}</svg>`;

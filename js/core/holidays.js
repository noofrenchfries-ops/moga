// วันหยุดไทย เพิ่มปีใหม่ได้ใน BY_YEAR: 'ดด-วว': [อังกฤษ, ไทย, ใครหยุด]
// ใครหยุด: '' ทั้งราชการและธนาคาร, gov = เฉพาะราชการ, bank = ธนาคารและเอกชน
// ที่มา 2026: มติ ครม. และประกาศ ธปท. / 2027: ประกาศ ธปท. ที่ 37/2569 (วันหยุดราชการยังรอมติ ครม. ณ 28 ธ.ค. 2569)
import { S } from './store.js';
import { lang } from './i18n.js';

const NY = ['New Year’s Day', 'วันขึ้นปีใหม่'], CHAKRI = ['Chakri Day', 'วันจักรี'], SONG = ['Songkran', 'วันสงกรานต์'], CROWN = ['Coronation Day', 'วันฉัตรมงคล'], QUEEN = ['Queen Suthida’s Birthday', 'วันเฉลิมฯ พระราชินี'], KING = ['King’s Birthday', 'วันเฉลิมฯ ในหลวง ร.10'], MOM = ['Mother’s Day', 'วันแม่แห่งชาติ'], NAWA = ['Nawamin Maharat Day', 'วันนวมินทรมหาราช'], PIYA = ['Chulalongkorn Day', 'วันปิยมหาราช'], DAD = ['Father’s Day', 'วันพ่อแห่งชาติ'], CONST = ['Constitution Day', 'วันรัฐธรรมนูญ'], EVE = ['New Year’s Eve', 'วันสิ้นปี'], WORK = ['Labour Day', 'วันแรงงาน', 'bank'];
const MAKHA = ['Makha Bucha', 'วันมาฆบูชา'], VISA = ['Visakha Bucha', 'วันวิสาขบูชา'], ASAL = ['Asalha Bucha', 'วันอาสาฬหบูชา'];
const off = (x, who = x[2]) => [`${x[0]} (day off)`, `ชดเชย${x[1]}`, who];
/** วันที่ตายตัวทุกปี */
const FIXED = { '01-01': NY, '04-06': CHAKRI, '04-13': SONG, '04-14': SONG, '04-15': SONG, '05-01': WORK, '05-04': CROWN, '06-03': QUEEN, '07-28': KING, '08-12': MOM, '10-13': NAWA, '10-23': PIYA, '12-05': DAD, '12-10': CONST, '12-31': EVE };
const BY_YEAR = {
  2026: { '01-02': ['New Year extra day off', 'วันหยุดพิเศษปีใหม่'], '03-03': MAKHA, '05-13': ['Royal Ploughing Day', 'วันพืชมงคล', 'gov'], '05-31': VISA, '06-01': off(VISA), '07-29': ASAL, '07-30': ['Khao Phansa', 'วันเข้าพรรษา', 'gov'], '12-07': off(DAD), '12-16': ['Special government holiday', 'วันหยุดราชการกรณีพิเศษ', 'gov'] },
  2027: { '02-21': MAKHA, '02-22': off(MAKHA), '05-03': off(WORK), '05-20': VISA, '07-18': ASAL, '07-19': ['Khao Phansa, Asalha Bucha (day off)', 'วันเข้าพรรษา ชดเชยวันอาสาฬหบูชา'], '10-25': off(PIYA), '12-06': off(DAD) },
};
export const showHolidays = () => S.profile.prefs.holidays !== 'off';
export function holiday(d) {
  if (!showHolidays()) return null;
  const x = BY_YEAR[d.slice(0, 4)]?.[d.slice(5)] || FIXED[d.slice(5)];
  return x ? { d, name: x[lang() === 'th' ? 1 : 0], who: x[2] || '' } : null;
}
export const holidaysIn = m => [...Array(31)].map((_, i) => holiday(`${m}-${String(i + 1).padStart(2, '0')}`)).filter(Boolean);
export const WHO = { gov: 'Government offices only', bank: 'Banks and companies' };
/** หมายเหตุของปีที่ยังไม่ครบ */
export const holidayNote = y => y === '2027' ? 'From the Bank of Thailand list. Government holidays for 2027 are still waiting for the cabinet.' : BY_YEAR[y] ? '' : 'Only holidays with a fixed date for now. Buddhist days and days in lieu are not announced yet.';

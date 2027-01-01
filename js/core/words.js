// แปลงคำของสวนเป็นคำของโลกที่เปิดอยู่
import { world, away } from './world.js';
import space from '../space/words.js';
import magic from '../magic/words.js';
import ios from '../ios/words.js';
const DICT = { space, magic, ios }, dict = () => DICT[world()];
let pals = {}, was = 'Moga'; // ชื่อที่ผู้ใช้ตั้งให้ตัวเอกแต่ละโลก และชื่อเดิมของหอยทาก
export const friend = (th = true) => pals[world()] || dict()?.name[th ? 0 : 1] || was;
export const homeOf = () => dict().home + friend();
export function nameFriend(next, old) { old ||= 'Moga'; if (old === was && Object.keys(DICT).every(k => (next[k] || '') === (pals[k] || ''))) return false; pals = { ...next }; was = old; return true; }
const named = (s, th) => { const f = friend(th); s = th ? s.replace(/ ?(?:Moga|โมกะ|นีโอ|ลูน่า|โอบิ) ?/g, f) : s.replace(/Moga/g, f); return was !== 'Moga' ? s.split(was).join(f) : s; };
function say(en, out, th) {
  const d = dict();
  if (!th) { let s = d.EN[en] || en; for (const [a, b] of d.EN_SWAP) s = s.replace(a, b); return s; }
  const own = d.talk()?.[en] ?? d.EXACT[en]; if (own !== undefined) return own;
  for (const [re, f] of d.WHOLE) if (re.test(out)) { out = out.replace(re, f); break; }
  for (const [a, b] of d.SWAP) out = out.replace(a, b);
  return out;
}
/** en = ข้อความต้นทาง, out = ผลแปลของโลกสวน */
export const spaced = (en, out, th) => out.match(/^\s*/)[0] + named(say(en, out, th), th).trim() + (out.trim() ? out.match(/\s*$/)[0] : '');
/* ---------- สีเขียวของใบไม้และหญ้า → ม่วงฟ้า (อวกาศ) หรือเขียวน้ำทะเล (แฟนตาซี) ---------- */
const memo = { space: {}, magic: {}, ios: {} }, KEEP = new Set(['#c9f5dc', '#84ddb0', '#4db987', '#1c5a40']); // หน้าอารมณ์ "เฉย ๆ"
export function ungreen(c) {
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c;
  return memo[world()][c] ??= (() => { if (KEEP.has(c)) return c; const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (d < .06) return c;
    const h = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); if (h < 72 || h > 172) return c;
    const l = (M + m) / 2, s = d / (1 - Math.abs(2 * l - 1)), H = world() === 'magic' ? 166 + (h - 72) * .08 : world() === 'ios' ? 206 + (h - 72) * .08 : 238 + (h - 72) * .22, S = Math.min(.75, s * .95), L = Math.min(.9, l + .06), a = S * Math.min(L, 1 - L), f = n => { const k = (n + H / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; })();
}

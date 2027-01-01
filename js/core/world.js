// โลกของแอป: garden (Moga), space (หุ่นยนต์หรือแมวนักบิน), magic (แม่มดหรือมังกรน้อย), ios (ผู้ช่วยแสงหรือมือถือน้อย) เพิ่มโลกใหม่: เพิ่มชื่อที่นี่ ทำโฟลเดอร์ของตัวเอง แล้วลงทะเบียนใน kit.js, skin.js, words.js
const ALL = ['garden', 'space', 'magic', 'ios'], FIRST = 'ios', HERO = { space: ['robot', 'cat'], magic: ['witch', 'dragon'], ios: ['orb', 'phone'] };
/** ช่องในบัญชีที่เก็บตัวเอกและชื่อของแต่ละโลก */
export const KEPT = { space: ['hero', 'friend'], magic: ['hero2', 'friend2'], ios: ['hero3', 'friend3'] };
const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } }, save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ใช้ได้เฉพาะครั้งนี้ */ } };
let now = load('moga.world', FIRST); if (!ALL.includes(now)) now = FIRST; // ยังไม่ได้เลือกธีม: เริ่มที่สไตล์ iOS
export const world = () => now, away = () => now !== 'garden';
const heard = []; export const onWorld = f => heard.push(f);
export function setWorld(w) { if (!ALL.includes(w)) w = FIRST; if (w === now) return; now = w; save('moga.world', w); heard.forEach(f => f()); }
/* ตัวเอกของแต่ละโลก */
const who = Object.fromEntries(Object.entries(HERO).map(([w, l]) => { const h = load(w === 'space' ? 'moga.hero' : 'moga.hero.' + w, l[0]); return [w, l.includes(h) ? h : l[0]]; }));
export const hero = () => who[now];
export function setHero(w, h) { if (!HERO[w].includes(h)) h = HERO[w][0]; if (h === who[w]) return; who[w] = h; save(w === 'space' ? 'moga.hero' : 'moga.hero.' + w, h); heard.forEach(f => f()); }
/** รูปทรงกลีบ: หมุน 5 กลีบได้ดอกไม้ ในอวกาศได้ดาว ในแฟนตาซีได้ช่อคริสตัล สไตล์ iOS เป็นวงกลมเต็ม */
export const STAR = 'M0-12.500 3.700-4.500 12.300-3.700 5.900 2.100 7.700 10.600 0 6.300-7.700 10.600-5.900 2.100-12.300-3.700-3.700-4.500z';
export const PETAL = { garden: 'M0 0C-7-4-6.5-12 0-12S7-4 0 0', space: 'M0 0L-3.700-5.100Q-1.900-6.200-1-12Q0-14 1-12Q1.900-6.200 3.700-5.100Z', magic: 'M0 0L-3.800-6.200Q-3.400-8.400 0-13.500 3.400-8.400 3.800-6.200Z', ios: 'M-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0z' };

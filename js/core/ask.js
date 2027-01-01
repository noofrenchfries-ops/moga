// การ์ดคำถามประจำวัน: สุ่มจากวันที่ (ทุกเครื่องได้ชุดเดียวกัน) เก็บใน journal/<วัน>.ask = { คำถาม: 1 ใช่ | 0 ไม่ใช่ }
import { S, all, setPrefs, gainXp } from './store.js';
import { addDays, cardDay } from './dates.js';
import { entry, saveEntry } from './habits.js';

/** หัวข้อ: [ชื่อ, สี] */
export const TOPICS = { sleep: ['Sleep', 'peri'], body: ['Body', 'rose'], food: ['Food and water', 'lime'], move: ['Movement', 'sky'], mood: ['Heart', 'butter'], me: ['Time for me', 'lilac'], people: ['People', 'peach'], goal: ['Today', 'mint'] };
/** คำถาม: [หัวข้อ, ข้อความ, คำตอบที่ดี (1 ใช่ / 0 ไม่ใช่), ชื่อสั้นในหน้าสรุป, สิ่งเล็ก ๆ ที่ชวนทำ] เพิ่มคำถามใหม่ได้ที่นี่ */
export const ASK = {
  slept: ['sleep', 'Did you sleep well last night?', 1, 'Slept well', 'Go to bed 20 minutes earlier'],
  drift: ['sleep', 'Did you fall asleep easily?', 1, 'Fell asleep easily', 'Dim the lights before bed'],
  fresh: ['sleep', 'Did you wake up feeling rested?', 1, 'Woke up rested', 'Rest your eyes for 10 minutes'],
  phone: ['sleep', 'Did you use your phone right before sleeping?', 0, 'No phone before sleep', 'Leave the phone away from the bed tonight'],
  energy: ['body', 'Does your body have enough energy right now?', 1, 'Enough energy', 'Take a slow 10-minute break'],
  head: ['body', 'Have you had a headache since yesterday?', 0, 'No headache', 'Drink some water and rest your eyes'],
  tense: ['body', 'Do your neck or shoulders feel tight right now?', 0, 'Loose shoulders', 'Stretch neck and shoulders for 3 minutes'],
  tummy: ['body', 'Has your tummy been upset since yesterday?', 0, 'Happy tummy', 'Have something warm and gentle to eat'],
  eyes: ['body', 'Do your eyes feel tired right now?', 0, 'Rested eyes', 'Look far away for a minute'],
  water: ['food', 'Have you been drinking enough water since yesterday?', 1, 'Enough water', 'Drink a glass of water'],
  greens: ['food', 'Have you had any fruit or vegetables since yesterday?', 1, 'Fruit or vegetables', 'Add a fruit you like today'],
  meal: ['food', 'Have you had a meal you really enjoyed since yesterday?', 1, 'A meal I enjoyed', 'Eat one thing you love, slowly'],
  move: ['move', 'Have you moved your body since yesterday?', 1, 'Moved my body', 'Take a 10-minute walk'],
  air: ['move', 'Have you been out in the fresh air since yesterday?', 1, 'Fresh air', 'Step outside for 5 minutes'],
  sit: ['move', 'Have you been sitting for a long time without a break?', 0, 'Breaks from sitting', 'Stand up and stretch'],
  calm: ['mood', 'Does your heart feel calm right now?', 1, 'A calm heart', 'Take five slow breaths'],
  heavy: ['mood', 'Has something been weighing on you since yesterday?', 0, 'A light heart', 'Write down what feels heavy'],
  smile: ['mood', 'Has anything made you smile since yesterday?', 1, 'Something to smile about', 'Look at a photo that makes you happy'],
  worry: ['mood', 'Is there a worry going round in your head?', 0, 'A quiet mind', 'Put the worry on paper for now'],
  mine: ['me', 'Have you had time just for yourself since yesterday?', 1, 'Time for myself', 'Keep 15 minutes just for you'],
  kind: ['me', 'Have you been kind to yourself since yesterday?', 1, 'Kind to myself', 'Say one kind thing to yourself'],
  pause: ['me', 'Have you rested without feeling guilty since yesterday?', 1, 'Rested without guilt', 'Rest for a while, no reason needed'],
  talk: ['people', 'Have you talked with someone you like since yesterday?', 1, 'Talked with someone I like', 'Send a hello to someone you like'],
  laugh: ['people', 'Have you laughed with someone since yesterday?', 1, 'Laughed with someone', 'Share something funny with a friend'],
  hope: ['goal', 'Is there something you are looking forward to?', 1, 'Something to look forward to', 'Plan one small nice thing'],
  one: ['goal', 'Do you know the one thing that matters today?', 1, 'Knew what matters', 'Choose one thing for today'],
};
const DAILY = ['slept', 'energy'], OFTEN = ['water', 'move', 'calm', 'head']; // ถามบ่อยพอให้เห็นแนวโน้ม ที่เหลือสุ่ม
function dice(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x9e3779b9 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; }; }
export function cardsFor(day) {
  const roll = dice(day), out = [...DAILY, OFTEN[Math.floor(roll() * OFTEN.length)]], used = new Set(out.map(k => ASK[k][0])), rest = Object.keys(ASK).filter(k => !out.includes(k) && !OFTEN.includes(k)).map(k => [roll(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  for (const k of rest) { if (out.length >= 5) break; if (!used.has(ASK[k][0])) { out.push(k); used.add(ASK[k][0]); } }
  return [out[0], ...out.slice(1).map(k => [roll(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1])];
}
export const answers = d => entry(d).ask || {};
export const answered = d => cardsFor(d).filter(k => k in answers(d)).length;
export function answer(day, k, v) {
  const before = answered(day);
  saveEntry(day, { ask: { ...answers(day), [k]: v } });
  if (before < 5 && answered(day) === 5) gainXp(S.profile.xp + 5);
}
export const wellDone = (k, v) => v === ASK[k][2];
/** เปิดให้เองวันละครั้ง ปิดได้ในบ้านของ Moga */
export const wantsToAsk = () => S.profile.prefs.ask !== 'off' && S.profile.prefs.asked !== cardDay() && answered(cardDay()) < 5 && (all('tasks').length || all('habits').length || all('journal').length) > 0;
/** เคยเปิดหลังเที่ยงคืนก่อนเปลี่ยนมาใช้ 7 โมง: นับเป็นของเมื่อวาน เช้านี้จะได้มีการ์ดใหม่ */
export const settle = () => { if (S.profile.prefs.asked > cardDay()) setPrefs({ asked: cardDay() }); };
export const askedNow = () => setPrefs({ asked: cardDay() });

/* ---------- สรุปแนวโน้ม: นับจากคำตอบจริงเท่านั้น ---------- */
export const NEED = 4; // ต้องมีคำตอบอย่างน้อยกี่วันจึงเริ่มสรุป
const span = (from, n) => [...Array(n)].map((_, i) => addDays(from, -i));
const count = (days, keys) => { let n = 0, good = 0; for (const d of days) { const a = answers(d); for (const k of keys) if (k in a) { n++; if (wellDone(k, a[k])) good++; } } return { n, good, rate: n ? good / n : 0 }; };
const keysOf = t => Object.keys(ASK).filter(k => ASK[k][0] === t);
export const daysWith = (n = 14) => span(cardDay(), n).filter(d => Object.keys(answers(d)).length).length;
export function topics() {
  const now = span(cardDay(), 14), old = span(addDays(cardDay(), -14), 14);
  return Object.keys(TOPICS).map(t => { const a = count(now, keysOf(t)), b = count(old, keysOf(t)); return { t, ...a, move: a.n >= 3 && b.n >= 3 ? Math.sign(Math.round((a.rate - b.rate) * 5)) : 0 }; }).filter(x => x.n >= 3).sort((a, b) => b.rate - a.rate);
}
export const strip = k => span(cardDay(), 14).reverse().map(d => { const a = answers(d); return { d, v: k in a ? wellDone(k, a[k]) ? 1 : 0 : null }; });
const PAIRS = [['slept', 'energy'], ['slept', 'calm'], ['move', 'energy'], ['water', 'head'], ['water', 'energy'], ['move', 'slept'], ['phone', 'slept'], ['mine', 'calm']];
/** สองเรื่องที่มักมาด้วยกัน: ต้องมีอย่างน้อย 3 วันทั้งสองฝั่ง และต่างกันชัด */
export function links() {
  return PAIRS.map(([a, b]) => {
    const w = { n: 0, good: 0 }, o = { n: 0, good: 0 };
    for (const d of span(cardDay(), 60)) { const x = answers(d); if (a in x && b in x) { const s = wellDone(a, x[a]) ? w : o; s.n++; if (wellDone(b, x[b])) s.good++; } }
    return { a, b, w, o, gap: w.n && o.n ? w.good / w.n - o.good / o.n : 0 };
  }).filter(p => p.w.n >= 3 && p.o.n >= 3 && Math.abs(p.gap) >= .3).sort((p, q) => Math.abs(q.gap) - Math.abs(p.gap)).slice(0, 2);
}
/** เรื่องที่เกิดซ้ำจนควรใส่ใจ */
export const repeats = () => ['slept', 'head', 'tense', 'tummy', 'heavy', 'worry'].map(k => { const c = count(span(cardDay(), 14), [k]); return { k, n: c.n, bad: c.n - c.good }; }).filter(x => x.bad >= 3 && x.bad / x.n >= .6);

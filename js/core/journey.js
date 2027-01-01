// การเดินทางของปี: Look back (ปีที่แล้ว) > Reset > Look forward เก็บรวมใน vision/<ปี>
import { S, all, setUI, setPrefs, toast, newId } from './store.js';
import { yearDoc, saveYear, goalsOf } from './vision.js';

export const AREAS = {
  growth: ['Personal growth', 'mint', ['What did you get better at?', 'When did you surprise yourself?', 'What would last year’s you be proud of?']],
  career: ['Career', 'peach', ['What work made you feel alive?', 'What drained you?', 'Which project taught you the most?']],
  money: ['Money', 'butter', ['What was money well spent?', 'What would you spend less on?', 'When did money feel calm?']],
  people: ['Relationships', 'rose', ['Who made your year better?', 'Who do you want to see more?', 'When did you feel understood?']],
  mind: ['Mind & feelings', 'peri', ['What gave you peace?', 'What felt heavy?', 'What helped on hard days?']],
  moments: ['Experiences', 'sky', ['Which day would you live again?', 'What did you try for the first time?', 'Which place stayed with you?']],
  wins: ['Achievements', 'lime', ['What are you proud of, even if nobody saw?', 'What did you finish?', 'What was hard and you did it anyway?']],
  lessons: ['Lessons & next steps', 'lilac', ['What did this year teach you?', 'What will you do differently?', 'What is the next small step?']],
};
export const RESET = {
  keep: ['Keep in my shell', 'What I want to carry with me', 'Habits, people and good things worth protecting', 'lilac'],
  change: ['Seeds to plant', 'What I want to do differently', 'One thing you would like to change, and how', 'mint'],
  create: ['The home I am building', 'The life I want to live', 'How do you want your ordinary days to feel?', 'peach'],
};
export const year = () => { // ปลายปี ถ้ายังไม่เริ่มปีนี้ไว้ ให้ชวนวางแผนปีหน้า
  if (S.ui.year || S.profile.prefs.visionYear) return S.ui.year || S.profile.prefs.visionYear;
  const y = S.day.slice(0, 4);
  return S.day.slice(5, 7) === '12' && !S.vision[y] && !goalsOf(y).length && !cardsOf(y).length ? String(+y + 1) : y;
};
export const cardsOf = y => all('cards').filter(c => (c.year || String(new Date(c.createdAt).getFullYear())) === y);
export const back = y => yearDoc(y).back || {};
export const reset = y => ({ keep: '', change: '', create: '', letgo: [], ...yearDoc(y).reset });
export const backDone = y => Object.keys(AREAS).filter(k => back(y)[k]?.length).length;
export const resetDone = y => { const r = reset(y); return ['keep', 'change', 'create'].filter(k => r[k].trim()).length + (r.letgo.length ? 1 : 0); };
export const camp = () => S.ui.camp || S.profile.prefs.camp || (['12', '01'].includes(S.day.slice(5, 7)) && !backDone(year()) ? 'back' : 'forward');

const setBack = (y, k, list) => saveYear(y, { back: { ...back(y), [k]: list } });
export const addMemory = (y, k, text) => setBack(y, k, [...(back(y)[k] || []), { id: newId(), text: text.trim() }]);
/** ความสำเร็จ = ทุ่งดอกไม้ ask คือคำถามที่ตอบ (ของเดิมที่ไม่มี ask นับเป็น "สร้างอะไรมา") */
export const ASKS = [
  ['What did I do', ['What did you finish?', 'What was hard and you did it anyway?', 'Which small thing did you keep doing?', 'What did you try for the first time?']],
  ['What did I create', ['What exists now because of you?', 'What did you make with your own hands or ideas?', 'What did you build a little at a time?']],
  ['What am I good at', ['What are you proud of, even if nobody saw?', 'What do people come to you for?', 'What did you get better at?', 'Which strength carried you through?']],
];
export function addWin(y, text, ask) { const id = newId(); setBack(y, 'wins', [...(back(y).wins || []), { id, text: text.trim(), ask }]); return id; }
export const editWin = (y, id, p) => setBack(y, 'wins', back(y).wins.map(x => x.id === id ? { ...x, ...p } : x));
export const editMemory = (y, k, id, text) => { if (text.trim()) setBack(y, k, back(y)[k].map(x => x.id === id ? { ...x, text } : x)); };
export function removeMemory(y, k, id) {
  const old = back(y)[k];
  setBack(y, k, old.filter(x => x.id !== id));
  toast('Removed', 'Undo', () => setBack(y, k, old));
}
export const setReset = (y, patch) => saveYear(y, { reset: { ...reset(y), ...patch } });
export const addLeaf = (y, text) => setReset(y, { letgo: [...reset(y).letgo, { id: newId(), text: text.trim(), gone: false }] });
export const flipLeaf = (y, id) => setReset(y, { letgo: reset(y).letgo.map(x => x.id === id ? { ...x, gone: !x.gone } : x) });
export function removeLeaf(y, id) { const old = reset(y).letgo; setReset(y, { letgo: old.filter(x => x.id !== id) }); toast('Removed', 'Undo', () => setReset(y, { letgo: old })); }
export const goCamp = c => { setUI({ camp: c, area: '' }); setPrefs({ camp: c }); };

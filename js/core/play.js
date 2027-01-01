// ลูกเล่น: กลีบดอกกระจาย, คุยกับ Moga, กล่องของขวัญประจำวัน
import { S, setUI, patchProfile, gainXp, doneToday, toast, claimQuests, claimedToday } from './store.js';
import { todayOpen } from './days.js';
import { todayHabits, marked, entry, winsOf } from './habits.js';
import { streak, quests } from './game.js';
import { HATS } from '../components/hats.js';
import { still } from './motion.js';
import { pl, today } from './dates.js';

export function burst(el, color, text) {
  if (still() || !el?.getBoundingClientRect) return;
  const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, box = document.createElement('div');
  box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i'), a = i / 12 * 6.28 + Math.random() * .4, d = 34 + Math.random() * 44;
    p.style.background = i % 3 ? color : '#ffe293'; box.append(p);
    p.animate([{ transform: `translate(${x}px,${y}px) rotate(0) scale(.3)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) rotate(${a * 60}deg) scale(1)`, opacity: 1, offset: .45 },
      { transform: `translate(${x + Math.cos(a) * d * 1.2}px,${y + Math.sin(a) * d + 62}px) rotate(${a * 60 + 200}deg) scale(.6)`, opacity: 0 }], { duration: 1050, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  if (text) { const t = document.createElement('b'); t.textContent = text; box.append(t); t.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-10px) scale(.6)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) translate(-50%,-38px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(${x}px,${y}px) translate(-50%,-66px)`, opacity: 0 }], { duration: 1200, fill: 'forwards' }); }
  document.body.append(box); setTimeout(() => box.remove(), 1300);
}

/* ---------- คุยกับ Moga ---------- */
const CHAT = ['Slow is still moving.', 'I packed snacks. They are leaves.', 'One small thing, then a rest?', 'You smell like a good idea.', 'I carry my house so I am always home.', 'Did you drink some water?', 'Rushing gives me shell ache.', 'I like this garden. Good work, gardener.', 'That tickles!', 'A tiny step counts. I should know.', 'Be kind to tomorrow you.'];
let pokes = 0, last = 0, timer = 0;
export function poke() {
  const now = Date.now();
  pokes = now - last < 2600 ? pokes + 1 : 1; last = now;
  const left = todayOpen().length, st = streak(S.profile.days, S.day), hide = pokes >= 5;
  const facts = [left ? `${pl(left, 'bud')} in the garden today. No hurry.` : 'Nothing waiting today. Shall we look at clouds?', st > 1 && `${st} days in a row! My shell is glowing.`].filter(Boolean);
  let say = hide ? 'Hide and seek! You found me.' : (Math.random() < .35 ? facts : CHAT)[Math.floor(Math.random() * (Math.random() < .35 ? facts.length : CHAT.length))] || CHAT[pokes % CHAT.length];
  if (say === S.ui.moga?.say) say = CHAT[(CHAT.indexOf(say) + 1) % CHAT.length];
  if (hide) pokes = 0;
  clearTimeout(timer); setUI({ moga: { say, hide, n: now } });
  timer = setTimeout(() => setUI({ moga: null }), hide ? 2600 : 4600);
}

/* ---------- กล่องของขวัญ: พา Moga เดินไปหา ด้วยเรื่องเล็ก ๆ สามอย่างของวัน ---------- */
export const giftSteps = () => quests({ done: doneToday().length + todayHabits().filter(h => marked(h, S.day)).length, mood: entry(S.day).mood, good: winsOf(S.day).length }).map(q => ({ ...q, done: q.have >= q.goal || claimedToday(q.id) }));
const there = () => giftSteps().every(q => q.done);
/** ทำได้แล้วแต้มเข้าเอง ไม่ต้องกดรับ */
export const collect = () => { const ids = giftSteps().filter(q => q.done && !claimedToday(q.id)).map(q => q.id); if (ids.length) claimQuests(ids); };
export const giftOpened = () => S.profile.gift === S.day;
export const giftReady = () => !giftOpened() && there();
export function openGift() {
  if (S.profile.gift === today() || !there()) return;
  const own = S.profile.hats || [], rest = Object.keys(HATS).filter(h => !own.includes(h));
  if (rest.length) {
    const hat = rest[Math.floor(Math.random() * rest.length)];
    patchProfile({ gift: today(), hats: [...own, hat], hat });
    setUI({ gift: { hat } });
  } else { patchProfile({ gift: today() }); gainXp(S.profile.xp + 30); toast('Gift opened: +30 XP'); }
}
export const wear = hat => patchProfile({ hat: S.profile.hat === hat ? '' : hat });
export const season = () => S.profile.prefs.season === false ? '' : ({ 0: 'snow', 11: 'snow', 5: 'firefly', 6: 'firefly', 7: 'firefly', 8: 'firefly', 9: 'leaf', 10: 'leaf' })[+S.day.slice(5, 7) - 1] || 'petal';

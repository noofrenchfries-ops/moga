// เดินเล่นกับ Moga: จับเวลา เก็บไว้ในโปรไฟล์ เดินต่อได้แม้ปิดหน้าไปแล้วเปิดใหม่
// prefs.stroll = { min, at, used, on, task }  used = เวลาที่เดินไปแล้วก่อนพัก (ms), done = ถึงบ้านแล้ว
import { S, setPrefs, gainXp, emit } from './store.js';

export const STROLLS = [5, 15, 25];
export const stroll = () => S.profile.prefs.stroll || null;
export const spent = s => Math.min(s.min * 6e4, s.used + (s.on ? Math.max(0, Date.now() - s.at) : 0));
export const share = s => s.done ? 1 : spent(s) / (s.min * 6e4);
export const left = s => { const n = Math.max(0, Math.ceil((s.min * 6e4 - spent(s)) / 1000)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

let sound = null;
const wake = () => { try { sound ||= new AudioContext(); sound.resume(); } catch { sound = null; } };
function chime() { // เสียงกระดิ่งเบา ๆ สามโน้ต
  if (!sound || sound.state !== 'running') return;
  [523, 659, 784].forEach((f, i) => { const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + i * .28; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + 1.1); o.connect(g).connect(sound.destination); o.start(t); o.stop(t + 1.2); });
}
export const setOff = (min, task) => { wake(); setPrefs({ stroll: { min, task: task || '', at: Date.now(), used: 0, on: true } }); };
export const rest = () => { const s = stroll(); setPrefs({ stroll: { ...s, used: spent(s), on: false } }); };
export const goOn = () => { wake(); setPrefs({ stroll: { ...stroll(), at: Date.now(), on: true } }); };
export const clearStroll = () => setPrefs({ stroll: null });
/** ถึงบ้าน หรือหยุดกลางทาง: ได้ XP เท่ากับนาทีที่เดินจริง */
export function arrive(early) {
  const s = stroll();
  if (!s || s.done) return;
  const min = early ? Math.floor(spent(s) / 6e4) : s.min;
  if (early && !min) return clearStroll();
  setPrefs({ stroll: { min, task: s.task, used: 0, at: 0, on: false, done: true, early: !!early } });
  if (min) gainXp(S.profile.xp + min);
  if (!early) chime();
}
let timer = 0, name = '';
/** นาฬิกากลาง: เดินเฉพาะตอนที่มีการจับเวลา */
export function keepTime() {
  const s = stroll(), run = !!s?.on && !s.done;
  name ||= document.title;
  document.title = run ? `${left(s)} · Moga` : name;
  if (run && spent(s) >= s.min * 6e4) { setTimeout(() => arrive(), 0); return; }
  if (run && !timer) timer = setInterval(emit, 1000);
  if (!run && timer) { clearInterval(timer); timer = 0; }
}

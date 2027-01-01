// อิโมจิของเครื่อง: iPhone และ Mac เห็นแบบ Apple ส่วน Windows เห็นแบบ Windows เลือกเฉพาะตัวที่เครื่องเก่ารุ่นหนึ่งยังมี
import { STARTER } from '../core/config.js';
export const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
export const PICS = { dawn: '🌅', flutter: '☀️', asleep: '🌙', eat: '🍜', ride: '🚗', bag: '🛍️', play: '🎮', heal: '💊', pouch: '👛', coins: '💰', hut: '🏠', kin: '👨‍👩‍👧', loop: '🔁', slip: '💳', pool: '🪞', pack: '🎒', trailhead: '🚩', grow: '🌟', receipt: '🧾', nest: '🐷' };
PICS.pool = '📷';
export const CATS = { work: '💼', home: '🏠', cook: '🍳', play: '🎮', film: '🎬', coin: '💰', leaf: '💪', car: '🚗', book: '📖', cup: '☕', jar: '🐷', heart: '❤️', star: '⭐', flower: '🌸' };
export const MOOD = { great: '🥰', good: '😊', ok: '😐', tired: '😴', stressed: '😣' };
export const AREA = { growth: '🌱', career: '💼', money: '💸', people: '💞', mind: '💭', moments: '🌈', wins: '🏆', lessons: '📖' };
/** ตัวสำรองเมื่อเรื่องนั้นไม่มีหมวด */
export const SPARE = ['📝', '☀️', '💗', '📖', '⏰', '⭐', '💧'];
export const emojiOf = c => CATS[c?.icon] || CATS[STARTER.find(([n]) => n.toLowerCase() === (c?.name || '').toLowerCase())?.[2]] || (c ? '🌸' : '');

// กติกามินิเกม: XP, เลเวล, สตรีค, ภารกิจประจำวัน
import { today, addDays } from './dates.js';
import { DECOR } from './config.js';

export const POINTS = { low: 10, medium: 20, high: 30 };
export const pointsFor = (t, day) => POINTS[t.priority] + (t.due && day <= t.due ? 5 : 0);

export function levelInfo(xp) {
  let level = 1, need = 60, left = Math.max(0, xp);
  while (left >= need) { left -= need; level++; need += 30; }
  return { level, into: left, need, pct: Math.round(left / need * 100) };
}
export function streak(days, now = today()) {
  let d = days[now] > 0 ? now : addDays(now, -1), n = 0;
  while (days[d] > 0) { n++; d = addDays(d, -1); }
  return n;
}
export const unlockedAt = level => DECOR.filter(d => d.level === level);

export const QUEST_XP = 15;
export const quests = ({ done, mood, good }) => [
  { id: 'bloom', name: 'Let one little thing bloom', have: Math.min(1, done), goal: 1 },
  { id: 'feel', name: 'Notice how you feel', have: mood ? 1 : 0, goal: 1 },
  { id: 'good', name: 'Catch one good thing', have: good ? 1 : 0, goal: 1 },
];

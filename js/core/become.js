// ตัวฉันที่อยากเป็น: เรื่องที่ไม่มีเส้นชัย หนึ่งครั้งที่ทำได้ = ใบไม้หนึ่งใบ ใบไม่ร่วง
// เก็บเป็น goals ที่ kind = 'be' ส่วนครั้งที่ทำได้คือเรื่องดี ๆ ในขวด (wins) ที่มี be = id ของต้น จึงไม่ต้องจดสองที่
import { S, all, toast, setUI } from './store.js';
import { saveGoal } from './vision.js';
import { allWins } from './habits.js';

export const selves = () => all('goals').filter(g => g.kind === 'be').sort((a, b) => a.createdAt - b.createdAt);
/** ครั้งที่ทำได้ ใหม่สุดก่อน */
export const momentsOf = id => allWins().filter(w => w.be === id);
/** ย้ายเป้าหมายที่ไม่มีเส้นชัยมาเป็นต้นไม้ของตัวเอง */
export function toSelf(id) {
  const g = S.goals[id], from = { kind: g.kind || '', achievedAt: g.achievedAt };
  saveGoal({ id, kind: 'be', achievedAt: null }); setUI({});
  toast(`"${g.name}" is now a tree of its own`, 'Undo', () => saveGoal({ id, ...from }));
}

// แผงวิดเจ็ตแก้วบนแบนเนอร์หน้าโฮมของสไตล์ iOS: นาฬิกา ความคืบหน้า ปฏิทินย่อ และเรื่องของวันนี้ ทุกชิ้นแตะได้
import { html, U, lang, mine } from '../core/i18n.js';
import { useEffect, useLayoutEffect, useRef, useState } from '../vendor/preact.js';
import { S, setUI } from '../core/store.js';
import { zoomTo } from '../core/days.js';
import { parse, addDays, fmtMonth, fmtLong, DOW } from '../core/dates.js';
import { entry, winsOf } from '../core/habits.js';
import { thingsOf, pickSome } from '../core/view.js';
import { newTask } from '../components/tasks.js';
import { open } from '../components/modals.js';
import { Icon } from '../components/icons.js';
import { burst } from '../core/play.js';
import { deal, glow, Glyph } from './controls.js';

const two = n => String(n).padStart(2, '0'), day = d => { zoomTo('today', d); scrollTo(0, 0); };
/** เวลาเดินเองทุกนาที */
function Clock() {
  const [now, set] = useState(() => new Date());
  useEffect(() => { let id; const next = () => { id = setTimeout(() => { set(new Date()); next(); }, 60050 - Date.now() % 60000); }, wake = () => document.hidden || set(new Date()); next(); document.addEventListener('visibilitychange', wake); return () => { clearTimeout(id); document.removeEventListener('visibilitychange', wake); }; }, []);
  const f = o => now.toLocaleDateString(lang() === 'th' ? 'th-TH' : 'en-GB', o);
  return html`<button class="g18 clock18" onClick=${() => day(S.day)}><small><${U} t=${f({ weekday: 'long' })} /></small><time><${U} t=${`${two(now.getHours())}:${two(now.getMinutes())}`} /></time><small><${U} t=${f({ day: 'numeric', month: 'long' })} /></small></button>`;
}
/** การ์ดขอบโฮโลแกรม: วงแหวนของวันนี้ */
const Ring = ({ n, m }) => { const p = m ? n / m : 0, L = 2 * Math.PI * 40; return html`<button class="ring18" onClick=${() => day(S.day)}><span><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="40" /><circle r="40" class="on" stroke-dasharray=${`${Math.max(.01, L * p)} ${L}`} style=${p ? '' : 'opacity:0'} transform="rotate(-90)" /></svg><b><${U} t=${`${n}/${m}`} /></b></span><em>${m && n === m ? 'All done for today' : 'Done today'}</em></button>`; };
function Month() {
  const d0 = S.day.slice(0, 8) + '01', lead = (parse(d0).getDay() + 6) % 7, len = new Date(+S.day.slice(0, 4), +S.day.slice(5, 7), 0).getDate(), busy = d => entry(d).mood || winsOf(d).length || thingsOf(d).some(x => x.done);
  return html`<div class="g18 cal18" role="group" aria-label=${fmtMonth(d0)}><b>${fmtMonth(d0)}</b><div>${[1, 2, 3, 4, 5, 6, 0].map(i => html`<small key=${'h' + i}>${DOW[i]}</small>`)}${[...Array(len)].map((_, i) => { const d = addDays(d0, i); return html`<button key=${d} class="${d === S.day ? 'now' : d < S.day ? 'past' : ''} ${d < S.day && busy(d) ? 'did' : ''}" style=${i ? '' : `grid-column-start:${lead + 1}`} aria-label=${fmtLong(d)} onClick=${() => day(d)}>${i + 1}</button>`; })}</div></div>`;
}
export function Deck({ wide }) {
  const kept = useRef({}), shown = (l, max) => { const key = S.day + max, old = kept.current.key === key ? kept.current.ids.filter(id => l.some(x => x.id === id)) : [], rest = l.filter(x => !old.includes(x.id)), ids = [...old, ...pickSome(rest, Math.max(0, max - old.length)).map(x => x.id)]; kept.current = { key, ids }; return l.filter(x => ids.includes(x.id)); }; // แตะแล้วปุ่มอยู่ที่เดิม ไม่สลับหายไป
  const all = thingsOf(S.day), n = all.filter(x => x.done).length, max = wide ? 6 : 5, list = shown(all, max), pic = deal(all);
  return html`<div class="deck18"><${Clock} /><${Ring} n=${n} m=${all.length} /><${Month} />
    <div class="g18 dock18">${list.map(x => html`<button key=${x.id} class=${x.done ? 'done' : ''} style="--lamp:${glow(pic[x.id])}" role="checkbox" aria-checked=${x.done} aria-label=${mine(x.name)} onClick=${e => { const el = e.currentTarget.firstElementChild, up = !x.done; x.flip(up); if (up) burst(el, glow(pic[x.id]), x.xp?.() ? `+${x.xp()} XP` : ''); }}><i><${Glyph} k=${pic[x.id]} /></i><span><${U} t=${x.name} /></span></button>`)}${list.length < (wide ? 6 : 5) && html`<button class="more18" onClick=${() => newTask({ due: S.day })}><i><${Icon} n="plus" s=${22} /></i><span>Add</span></button>`}</div></div>`;
}

/** ปุ่มลัด: อยู่ต่อจากคำทักทาย ข้อความหรือป้ายวันหยุดยาวแค่ไหนก็ไม่ทับกัน */
export function Quick() {
  const box = useRef(); // บอกความสูงจริงของข้อความให้แผงแก้วขยับตาม
  useLayoutEffect(() => { const hi = box.current.parentElement, hero = hi.parentElement, fit = () => hero.style.setProperty('--hi', hi.offsetHeight + 'px'), ro = new ResizeObserver(fit); fit(); ro.observe(hi); return () => { ro.disconnect(); hero.style.removeProperty('--hi'); }; }, []);
  return html`<div class="quick18" ref=${box}><button onClick=${() => open('spend', { date: S.day })}><i>💸</i>Note money</button><button onClick=${() => open('win', { day: S.day })}><i>💗</i>Good thing</button></div>`;
}

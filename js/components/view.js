// แบนเนอร์สวนแบบภาพวาด: ผืนผ้าใบขยับได้ มี Moga และของแต่ละเรื่องให้แตะ
import { html } from '../core/i18n.js';
import { useEffect, useRef } from '../vendor/preact.js';
import { S } from '../core/store.js';
import { walkTo } from '../core/motion.js';
import { stroll, share } from '../core/stroll.js';
import { entry } from '../core/habits.js';
import { giftReady } from '../core/play.js';
import { VIEWS, viewNow, skyOf, thingsOf, pickSome } from '../core/view.js';
import { useCanvas } from './canvas.js';
import { Moga, act } from './scenes.js';
import { Garden, Gift } from './Garden.js';
import { world } from '../core/world.js';
import { Deck } from '../ios/deck.js';
import { skin } from '../core/skin.js';
import { make as meadow } from '../art/meadow.js';
import { make as pond } from '../art/pond.js';
import { make as forest } from '../art/forest.js';
import { make as village } from '../art/village.js';

const MAKE = { meadow, pond, forest, village }, H = 360;

function Painted({ view, day }) {
  const box = useRef(), sky = skyOf(day), all = thingsOf(day), live = useRef({}), size = useCanvas(box, live, view, sky, H, MAKE[view]), wide = !size || size[0] > 640, W = size ? size[0] / size[1] * H : 900, items = pickSome(all, wide ? 10 : 6);
  live.current.items = items; const deck = world() === 'ios'; live.current.extra = { deck }; live.current.rain = day <= S.day && entry(day).mood === 'tired' && S.profile.prefs.season !== false && view !== 'village';
  const now = day === S.day, trip = now ? stroll() : null, pct = all.length ? all.filter(x => x.done).length / all.length : 0, x0 = wide ? 74 : 46, mogaX = x0 + (trip ? share(trip) : pct) * ((world() === 'ios' && wide ? W * .27 : W) - x0 * 2), y = 343, moga = S.ui.moga, spots = size ? spotsOf(view, W, wide, items.length) : [], [hw, hh, hy] = skin(MAKE[view]).hit || HIT[view], done = all.filter(x => x.done).length;
  return html`<div class="view sky-${sky} ${live.current.rain ? 'raining' : ''}" ref=${box}><canvas aria-hidden="true"></canvas>${size && html`<svg viewBox="0 0 ${W} ${H}" onClick=${e => walkTo(e, W)} role="group" aria-label="The garden, ${done} of ${all.length} little ${all.length === 1 ? 'thing' : 'things'} in bloom">
    ${!deck && items.map((x, i) => spots[i] && html`<g key=${x.id} ...${act(`${x.name}, ${x.done ? 'Bloomed' : 'Seed'}`, x.open)}><title>${x.name}</title><rect class="hit" x=${spots[i][0] - hw / 2} y=${spots[i][1] + hy - hh / 2} width=${hw} height=${hh} rx="14" /></g>`)}
    <${Moga} x=${mogaX} y=${y} s=${wide ? .86 : .8} pace=${trip?.on && !trip.done} mood=${trip ? trip.on && !trip.done ? 'walk' : 'rest' : !all.length || pct === 1 ? 'rest' : 'walk'} />${now && giftReady() && html`<${Gift} x=${deck ? W * (wide ? .27 : .86) : W * .5} y=${344} />`}</svg>`}${deck && size && html`<${Deck} wide=${wide} />`}
    ${moga && size && html`<p class="bubble" key=${moga.n} style="left:clamp(8px,${(S.ui.walk ? S.ui.walk.x : mogaX) / W * 100}% - 40px,100% - 236px);bottom:22%">${moga.say}</p>`}</div>`;
}
/* ตำแหน่งของแต่ละเรื่องต้องตรงกับที่ฉากวาด */
const HIT = { meadow: [46, 70, -26], pond: [70, 52, -6], forest: [54, 58, -20], village: [66, 60, -24] }, memo = {};
function spotsOf(view, W, wide, n) { const own = skin(MAKE[view]).spots, key = (own ? world() : '') + view + Math.round(W) + wide; return (memo[key] ||= (own || MAKE[view].spots)(W, wide))(n); }

export const View = ({ day = S.day }) => { const v = viewNow(); return v === 'classic' ? html`<${Garden} day=${day} />` : html`<${Painted} key=${v} view=${v} day=${day} />`; };

/** ภาพย่อในแผงเลือก วาดจากฉากจริง */
export function Peek({ view, sky }) {
  const ref = useRef();
  useEffect(() => { const c = ref.current, w = 168, h = 100, W = w / h * H, id = setTimeout(() => { c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'), k = h / H * 2, s = skin(MAKE[view])({ W, k, time: sky, wide: false }); g.setTransform(k, 0, 0, k, 0, 0); s.draw(g, 14, ['#ffa9c6', '#ffd95c', '#8dd2ff', '#d6adff', '#ffbb8a'].map((c, i) => ({ c, kind: i, p: i % 2 ? .001 : 1 })), 0, 0); s.over?.(g, 14, 0, 0); }, 30); return () => clearTimeout(id); }, [view, sky]);
  return html`<canvas ref=${ref} aria-hidden="true"></canvas>`;
}
export { VIEWS };

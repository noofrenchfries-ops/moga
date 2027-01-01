// เลือกธีมทั้งโลก แบบเปลี่ยนธีมในแชต
import { html, U, lang } from '../core/i18n.js';
import { useEffect, useRef } from '../vendor/preact.js';
import { tint } from '../core/config.js';
import { S, setPrefs } from '../core/store.js';
import { world, away, hero, KEPT } from '../core/world.js';
import { skyOf } from '../core/view.js';
import { make as meadow } from '../art/meadow.js';
import { stage } from '../art/kit.js';
import { kit } from '../core/kit.js';
import { home as magic } from '../magic/art.js';
import { home as ios } from '../ios/art.js';
import { home } from '../space/art.js';

const LIST = [['ios', ['สไตล์ iOS', 'iOS style'], ios], ['garden', ['สวนของ Moga', 'Moga’s garden'], meadow], ['space', ['อวกาศ', 'Space'], home], ['magic', ['แฟนตาซี', 'Fantasy'], magic]];
function Look({ make, sky }) {
  const ref = useRef();
  useEffect(() => { const id = setTimeout(() => { const c = ref.current, w = 220, h = 110, k = h / 360 * 2, g = c.getContext('2d'); c.width = w * 2; c.height = h * 2; stage(360); g.setTransform(k, 0, 0, k, 0, 0); const s = make({ W: w / h * 360, k, time: sky, wide: make !== ios }); s.draw(g, 14, ['#ffa9c6', '#ffd95c', '#8dd2ff', '#d6adff', '#ffbb8a'].map((c, i) => ({ id: i, c, kind: i, p: 1 })), 0, 0); s.over?.(g, 14, 0, 0); }, 30); return () => clearTimeout(id); }, [sky]);
  return html`<canvas ref=${ref} aria-hidden="true"></canvas>`;
}
export const World = () => { const now = world(), sky = skyOf(); return html`<h3>World</h3><div class="worlds14" role="group" aria-label="World">${LIST.map(([k, name, make]) => html`<button type="button" key=${k} aria-pressed=${k === now} onClick=${() => setPrefs({ world: k })}><${Look} key=${k} make=${make} sky=${sky} /><span><${U} t=${lang() === 'th' ? name[0] : name[1]} /></span></button>`)}</div><p class="hint">Everything changes: scenes, friend, icons and words. What you wrote stays the same.</p>${away() && html`<h3>Main character</h3><div class="heroes15" role="group" aria-label="Main character">${Object.entries(kit().heroes).map(([k, [name, C]]) => html`<button type="button" key=${k} aria-pressed=${k === hero()} style=${tint(S.profile.shell)} onClick=${() => setPrefs({ [KEPT[now][0]]: k })}><svg viewBox="-34 -62 72 66" width="66" height="60" aria-hidden="true"><${C} mood="happy" /></svg><span>${name}</span></button>`)}</div>`}`; };

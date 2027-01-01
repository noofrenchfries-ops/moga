import { html, lang } from '../core/i18n.js';
import { friend } from '../core/words.js';
import { HATS, HatIcon } from '../components/hats.js';
import { still, setMotion } from '../core/motion.js';
import { wear } from '../core/play.js';
import { S, patchProfile, setPrefs } from '../core/store.js';
import { levelInfo, streak, POINTS } from '../core/game.js';
import { DECOR, COLORS, tint } from '../core/config.js';
import { away, world, KEPT } from '../core/world.js';
import { View } from '../components/view.js';
import { Garden, DecorIcon } from '../components/Garden.js';
import { habitHint } from '../components/daily.js';
import { LookPanel } from '../components/look.js';
import { Icon } from '../components/icons.js';
import { Account } from '../components/account.js';

export function MyGarden() {
  const p = S.profile, lv = levelInfo(p.xp), days = streak(p.days, S.day), total = Object.values(p.days).reduce((a, b) => a + b, 0);
  const flip = id => patchProfile({ hidden: p.hidden.includes(id) ? p.hidden.filter(x => x !== id) : [...p.hidden, id] });
  return html`<div class="hero ${away() ? 'painted' : 'plain'}"><${away() ? View : Garden} /></div>
    <div class="stats"><div class="lv"><span>Level</span><b>${lv.level}</b><i class="bar"><b style="width:${lv.pct}%"></b></i><small>${lv.need - lv.into} XP to level ${lv.level + 1}</small></div>
      <div><span>Streak</span><b>${days}</b><small>days in a row with something finished</small></div><div><span>Flowers grown</span><b>${total}</b><small>things finished in the last 400 days</small></div></div>
    <${LookPanel} /><section class="panel buddy"><header><h2>Your snail</h2><small class="savedas">${S.mode === 'cloud' ? 'Everything is saved to your account' : 'Saved in this browser'}</small></header><div><label>Name<input id="buddy" maxlength="16" autocomplete="off" value=${away() ? friend(lang() === 'th') : p.buddy} onChange=${e => { const v = e.target.value.trim(); if (away()) setPrefs({ [KEPT[world()][1]]: v }); else if (v) patchProfile({ buddy: v }); else e.target.value = p.buddy; }} /></label>
      <div class="fl">Shell color<div class="swatches" role="group" aria-label="Shell color">${Object.entries(COLORS).map(([k, c]) => html`<button style=${tint(k)} aria-label=${c[2]} title=${c[2]} aria-pressed=${k === p.shell} onClick=${() => patchProfile({ shell: k })}>${k === p.shell && html`<${Icon} n="check" />`}</button>`)}</div></div>
      <div class="sw9"><label class="switch"><input id="season" type="checkbox" checked=${p.prefs.season !== false} onChange=${e => setPrefs({ season: e.target.checked })} />Weather in the garden (seasons and your mood)</label>
      <label class="switch"><input id="motion" type="checkbox" checked=${!still()} onChange=${e => setMotion(e.target.checked)} />Moving scenes and effects</label>
      <label class="switch"><input id="asks" type="checkbox" checked=${p.prefs.ask !== 'off'} onChange=${e => setPrefs({ ask: e.target.checked ? 'on' : 'off' })} />Show Moga’s cards once a day</label>
      <label class="switch"><input id="hols" type="checkbox" checked=${p.prefs.holidays !== 'off'} onChange=${e => setPrefs({ holidays: e.target.checked ? 'on' : 'off' })} />Show Thai holidays</label></div></div></section>
    <section class="panel"><header><h2>Moga's wardrobe<small>${(p.hats || []).length}/${Object.keys(HATS).length}</small></h2></header><ul class="decor d6">${Object.keys(HATS).map(k => { const has = (p.hats || []).includes(k), on = p.hat === k; return html`<li key=${k}><button disabled=${!has} aria-pressed=${on} onClick=${() => wear(k)}><span class="pic">${has ? html`<${HatIcon} id=${k} />` : html`<i class="mystery">?</i>`}</span><b>${has ? HATS[k][0] : 'Mystery'}</b><small>${on ? 'Wearing it' : has ? 'Tap to wear' : 'In a daily gift'}</small></button></li>`; })}</ul><p class="hint">Walk Moga to the gift in the garden, one new thing to wear each day.</p></section>
    ${!away() && html`<section class="panel"><header><h2>Garden decorations</h2></header><ul class="decor d5">${DECOR.map(d => {
      const lock = d.level > lv.level, on = !lock && !p.hidden.includes(d.id);
      return html`<li key=${d.id}><button disabled=${lock} aria-pressed=${on} onClick=${() => flip(d.id)}><span class="pic"><${DecorIcon} id=${d.id} /></span><b>${d.name}</b><small>${lock ? html`<${Icon} n="lock" s=${14} />Level ${d.level}` : on ? 'In the garden' : 'Put away'}</small></button></li>`;
    })}</ul><p class="hint">Little ones earn ${POINTS.low} XP, normal ones ${POINTS.medium} and important ones ${POINTS.high}, plus 5 for finishing on time. ${habitHint}</p></section>`}<${Account} />`;
}

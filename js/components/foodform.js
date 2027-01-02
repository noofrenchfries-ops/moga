// หน้าต่างของหน้าอาหาร: วางเมนูหนึ่งมื้อ จานของฉัน และส่งวัตถุดิบเข้ารายการซื้อ
import { html, U } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, toast } from '../core/store.js';
import { MEALS, mealAt, mealName, setMeal, dishes, dishNamed, saveDish, removeDish, anyDish, needsOf, addShop, keepHave, saveShop, removeShop, AISLES, aisleFor, PICS, picFor, hueFor } from '../core/food.js';
import { weekOf } from '../core/habits.js';
import { fmtShort, relDay, DOW, parse } from '../core/dates.js';
import { tint } from '../core/config.js';
import { linkIn } from '../core/vision.js';
import { Dish } from '../art/dish.js';
import { Form, Foot, Swatches, open } from './modals.js';
import { Select, dot } from './pop.js';
import { Icon } from './icons.js';

export function MealForm({ day, k }) {
  const old = mealAt(day, k), [name, setName] = useState(old?.name || ''), [keep, setKeep] = useState(false), ok = name.trim(), known = ok && dishNamed(ok), q = ok.toLowerCase(), l = dishes(), near = !known && q ? l.filter(d => d.name.toLowerCase().includes(q)) : l;
  const save = () => { if (!ok) return false; if (keep && !known) saveDish({ name: ok, pic: picFor(ok), color: hueFor(picFor(ok)) }); setMeal(day, k, ok); };
  return html`<${Form} title=${`Meal: ${mealName(k)}`} submit=${save}><div class="mlf9"><p class="hint">${`${DOW[parse(day).getDay()]} ${fmtShort(day)}`}</p><div class="pick9"><input id="ml-name" class="big" autofocus maxlength="80" autocomplete="off" aria-label="What to eat" placeholder="e.g. Fried rice, soup, salad" value=${name} onInput=${e => setName(e.target.value)} />${l.length > 1 && html`<button type="button" class="btn soft" onClick=${() => setName(anyDish(weekOf(day), ok))}><${Icon} n="wand" s=${17} />Pick for me</button>`}</div>
    ${l.length ? html`<div class="fl">My dishes<ul class="dpick9">${(near.length ? near : l).map(d => html`<li key=${d.id} style=${tint(d.color)}><button type="button" aria-pressed=${known?.id === d.id} onClick=${() => setName(d.name)}><${Dish} n=${d.pic} s=${58} /><span><${U} t=${d.name} /></span></button></li>`)}</ul></div>` : html`<div class="none9" style=${tint(hueFor(picFor(ok)))}><${Dish} n=${picFor(ok)} s=${128} /><p class="hint">Type anything you feel like eating</p></div>`}
    ${ok && !known && html`<label class="check"><input type="checkbox" checked=${keep} onChange=${e => setKeep(e.target.checked)} />Keep it in my dishes</label>`}</div>
    <${Foot} del=${old && (() => setMeal(day, k, ''))} ok=${ok} label="Save" /></${Form}>`;
}
export function DishForm({ id, name = '' }) {
  const old = S.dishes[id], [x, setX] = useState(() => ({ name, how: '', link: '', pic: '', color: '', ...old, items: (old?.items || []).join('\n') })), set = p => setX(v => ({ ...v, ...p })), ok = x.name.trim(), pic = x.pic || picFor(ok), color = x.color || hueFor(pic), items = x.items.split('\n').map(s => s.trim()).filter(Boolean), href = linkIn(x.link);
  return html`<${Form} title=${old ? 'Edit dish' : 'A new dish'} cls="dshd9" submit=${() => { if (!ok) return false; saveDish({ name: ok, items, how: x.how.trim(), link: x.link.trim(), pic, color }, id); }}><div class="clipf"><div>
      <div class="pic9" style=${tint(color)}><${Dish} n=${pic} s=${132} /></div><label>Name of the dish<input id="ds-name" autofocus=${!old} maxlength="80" autocomplete="off" placeholder="e.g. Basil pork with rice" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
      <div class="fl">Picture<div class="pics9" role="group" aria-label="Picture" style=${tint(color)}>${PICS.map(p => html`<button type="button" key=${p} aria-label=${`Picture ${PICS.indexOf(p) + 1}`} aria-pressed=${p === pic} onClick=${() => set({ pic: p, ...(!x.color && { color: '' }) })}><${Dish} n=${p} s=${46} /></button>`)}</div></div><${Swatches} value=${color} on=${c => set({ color: c })} /></div>
    <div><label>What goes in it, one per line<textarea id="ds-items" rows="7" maxlength="3000" placeholder=${'Eggs 2\nMinced pork 200 g\nHoly basil'} value=${x.items} onInput=${e => set({ items: e.target.value })}></textarea></label>
      <label>How to make it (optional)<textarea id="ds-how" rows="6" maxlength="6000" value=${x.how} onInput=${e => set({ how: e.target.value })}></textarea></label>
      <label>Link to the recipe (optional)<input id="ds-link" type="url" inputmode="url" maxlength="600" autocomplete="off" placeholder="https://" value=${x.link} onInput=${e => set({ link: e.target.value })} /></label>
      <div class="dact9">${items.length > 0 && html`<button type="button" class="btn soft mini" onClick=${() => { const n = addShop(x.items); toast(n ? `${n} added to the shopping list` : 'Everything is on the list already'); }}><${Icon} n="basket" s=${16} />Add all to the shopping list</button>`}${href && html`<a class="link" href=${href} target="_blank" rel="noopener noreferrer">Open the recipe</a>`}</div></div></div>
    <${Foot} del=${old && (() => removeDish(id))} ok=${ok} label=${old ? 'Save' : 'Add'} /></${Form}>`;
}
/** ติ๊ก = ต้องซื้อ, ไม่ติ๊ก = มีติดครัวแล้ว จำไว้ให้ครั้งหน้า */
export function NeedsForm({ days }) {
  const list = needsOf(days), [off, setOff] = useState(() => new Set(list.filter(x => x.listed || x.have).map(x => x.key))), n = list.length - off.size, flip = k => setOff(v => { const s = new Set(v); s.has(k) ? s.delete(k) : s.add(k); return s; });
  const save = () => { const buy = list.filter(x => !off.has(x.key)); if (buy.length) addShop(buy.map(x => x.text.replace(/,/g, ' ')).join('\n')); keepHave(list.filter(x => off.has(x.key) && !x.listed).map(x => x.key), buy.map(x => x.key)); toast(`${buy.length} added to the shopping list`); };
  return html`<${Form} title="What do we need to buy?" submit=${save}><div class="ned9"><p class="hint">Untick what you already have. It stays unticked next time.</p><ul>${list.map(x => html`<li key=${x.key}><label class=${off.has(x.key) ? 'off9' : ''}><input type="checkbox" disabled=${x.listed} checked=${!off.has(x.key)} onChange=${() => flip(x.key)} /><span><b><${U} t=${x.text} /></b><small>${x.listed ? 'Already on the list' : html`<${U} t=${x.from.join(', ')} />`}</small></span></label></li>`)}</ul></div>
    <${Foot} ok=${n > 0} label=${`Add ${n}`} /></${Form}>`;
}
export function ShopForm({ id }) {
  const old = S.shop[id], [x, setX] = useState({ name: old?.name || '', aisle: old?.aisle || 'other' }), ok = x.name.trim(); if (!old) return '';
  return html`<${Form} title="Edit" submit=${() => { if (!ok) return false; saveShop(id, { name: ok, aisle: x.aisle }); }}><label>What to buy<input id="sh-name" maxlength="100" autocomplete="off" value=${x.name} onInput=${e => setX({ name: e.target.value, aisle: x.aisle === aisleFor(x.name) ? aisleFor(e.target.value) : x.aisle })} /></label>
    <label>Where in the shop<${Select} id="sh-aisle" cls="field" label="Where in the shop" value=${x.aisle} options=${Object.entries(AISLES).map(([k, [n, c]]) => [k, n, dot(c)])} on=${aisle => setX({ ...x, aisle })} /></label><${Foot} del=${() => removeShop(id)} ok=${ok} label="Save" /></${Form}>`;
}

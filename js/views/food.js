// อาหาร: โต๊ะของวันนี้ เมนูทั้งสัปดาห์ ของที่ต้องซื้อ และจานของฉัน
import { html, U, mine } from '../core/i18n.js';
import { useState } from '../vendor/preact.js';
import { S, setUI, go } from '../core/store.js';
import { MEALS, shownMeals, toggleMeal, mealAt, mealsOn, faceOf, dishes, needsOf, toBuy, inCart, addShop, tickShop, emptyCart, AISLES } from '../core/food.js';
import { weekOf } from '../core/habits.js';
import { zoomTo } from '../core/days.js';
import { addDays, parse, DOW, fmtShort } from '../core/dates.js';
import { tint } from '../core/config.js';
import { burst } from '../core/play.js';
import { Dish, NoDish } from '../art/dish.js';
import { Seg } from '../components/ui.js';
import { Icon } from '../components/icons.js';
import { open } from '../components/modals.js';

/** สลับระหว่างแผนกับอาหาร อยู่บนสุดของทั้งสองหน้า */
export const PlanSide = ({ at }) => html`<${Seg} cls="side10" label="Plans, food or self-care" value=${at} options=${[['plan', 'My plans', 'list'], ['food', 'Kitchen', 'cart'], ['cycle', 'Self-care', 'heart']]} on=${v => v === at ? 0 : v === 'food' || v === 'cycle' ? go(v) : zoomTo('today', S.day)} />`;
const edit = (day, k) => () => open('meal', { day, k });

function Table() {
  const show = MEALS.filter(([k]) => shownMeals().some(m => m[0] === k) || mealAt(S.day, k));
  return html`<section class="table9" aria-label="Today"><header><h2>What are we eating today?</h2><p>${mealsOn(S.day).length ? 'Tap a plate to change it' : 'Tap a plate and put something nice on it'}</p></header><ul>${show.map(([k, n]) => { const m = mealAt(S.day, k), f = faceOf(m); return html`<li key=${k} style=${tint(m ? f.color : 'stone')}><button onClick=${edit(S.day, k)}>${m ? html`<${Dish} n=${f.pic} s=${168} />` : html`<${NoDish} s=${168} />`}<small>${n}</small><b>${m ? html`<${U} t=${m.name} />` : 'Not decided yet'}</b></button></li>`; })}</ul></section>`;
}
function Week() {
  const at = S.ui.foodWeek || 0, week = weekOf(addDays(S.day, at * 7)), cols = shownMeals(), ahead = week.filter(d => d >= S.day), days = ahead.length ? ahead : week, need = needsOf(days).filter(x => !x.listed).length, some = days.some(d => mealsOn(d).length), turn = n => () => setUI({ foodWeek: at + n });
  return html`<section class="panel menu9"><header><h2>Menu of the week</h2><span><button class="icon" aria-label="Previous week" onClick=${turn(-1)}><${Icon} n="left" /></button><button class="link" disabled=${!at} onClick=${() => setUI({ foodWeek: 0 })}>${at ? `${fmtShort(week[0])} – ${fmtShort(week[6])}` : 'This week'}</button><button class="icon" aria-label="Next week" onClick=${turn(1)}><${Icon} n="right" /></button></span></header>
    <div class="cols9" role="group" aria-label="Meals to show">${MEALS.map(([k, n]) => html`<button key=${k} class="pill" aria-pressed=${cols.some(c => c[0] === k)} onClick=${() => toggleMeal(k)}>${n}</button>`)}</div>
    <div class="grid9" style=${`--n:${cols.length}`}><div class="hd" aria-hidden="true"><i></i>${cols.map(([k, n]) => html`<span key=${k}>${n}</span>`)}</div>${week.map(d => html`<div key=${d} class="rw ${d === S.day ? 'now9' : d < S.day ? 'gone9' : ''}"><div class="dyw9"><b>${DOW[parse(d).getDay()]}</b><small>${fmtShort(d)}</small></div>${cols.map(([k, n]) => { const m = mealAt(d, k), f = faceOf(m); return html`<button key=${k} class="cel9 ${m ? '' : 'no9'}" style=${m && tint(f.color)} aria-label=${m ? mine(m.name) : `Add ${n}`} onClick=${edit(d, k)}><em>${n}</em>${m ? html`<${Dish} n=${f.pic} s=${44} /><span><${U} t=${m.name} /></span>` : html`<${Icon} n="plus" s=${16} />`}</button>`; })}</div>`)}</div>
    <footer>${need > 0 ? html`<button class="btn" onClick=${() => open('needs', { days })}><${Icon} n="basket" s=${18} />Send ingredients to the shopping list</button>` : html`<p class="hint">${some ? 'Dishes that have ingredients can go to the shopping list in one tap' : 'Dinner for one day is enough to start'}</p>`}</footer></section>`;
}
function Shop() {
  const [t, setT] = useState(''), l = toBuy(), cart = inCart(), send = e => { e.preventDefault(); if (t.trim()) { addShop(t); setT(''); } document.getElementById('sh-add').focus(); };
  const Line = x => html`<li key=${x.id} class=${x.doneAt ? 'got9' : ''}><button class="tk9" role="checkbox" aria-checked=${!!x.doneAt} aria-label=${mine(x.name)} onClick=${e => { if (!x.doneAt) burst(e.currentTarget, '#8dde99', ''); tickShop(x); }}><${Icon} n="check" s=${15} /></button><button class="body" onClick=${() => open('shopitem', { id: x.id })}><${U} t=${x.name} /></button></li>`;
  return html`<section class="panel shop9"><header><h2>To buy</h2>${l.length > 0 && html`<em>${l.length}</em>`}</header><form onSubmit=${send}><input id="sh-add" maxlength="400" autocomplete="off" enterkeyhint="done" aria-label="Add to the shopping list" placeholder="e.g. Eggs, milk, rice" value=${t} onInput=${e => setT(e.target.value)} /><button class="btn" aria-label="Add"><${Icon} n="plus" s=${20} /></button></form>
    ${Object.entries(AISLES).map(([k, [n, c]]) => { const g = l.filter(x => (AISLES[x.aisle] ? x.aisle : 'other') === k); return g.length > 0 && html`<div key=${k} class="ais9" style=${tint(c)}><h3><i class="dot"></i>${n}</h3><ul>${g.map(Line)}</ul></div>`; })}
    ${!l.length && html`<p class="calm">${cart.length ? 'Got everything' : 'Nothing to buy right now'}</p>`}
    ${cart.length > 0 && html`<div class="ais9 cart9"><h3>Picked up<button class="link" onClick=${emptyCart}>Clear these</button></h3><ul>${cart.slice(0, 30).map(Line)}</ul></div>`}</section>`;
}
function Mine() {
  const l = dishes();
  return html`<section class="panel dsh9"><header><h2>My dishes</h2>${l.length > 0 && html`<button class="link" onClick=${() => open('dish')}>Add a dish</button>`}</header><ul>${l.map(d => html`<li key=${d.id} style=${tint(d.color)}><button onClick=${() => open('dish', { id: d.id })}><${Dish} n=${d.pic} s=${104} /><b><${U} t=${d.name} /></b><small>${d.items.length ? `${d.items.length} ingredients` : 'No ingredients yet'}</small></button></li>`)}<li class="new9"><button onClick=${() => open('dish')}><${Icon} n="plus" s=${26} /><b>Add a dish</b><small>Something you cook often</small></button></li></ul></section>`;
}
export const Food = () => html`<${PlanSide} at="food" /><${Table} /><div class="fcols9"><${Week} /><${Shop} /></div><${Mine} />`;
/** มื้อของวันในหน้าแผนรายวัน */
export const MealPills = ({ day }) => mealsOn(day).map(([k, n, m]) => html`<button key=${k} class="mpill9" style=${tint(faceOf(m).color)} onClick=${edit(day, k)}><${Dish} n=${faceOf(m).pic} s=${30} /><small>${n}</small><${U} t=${m.name} /></button>`);

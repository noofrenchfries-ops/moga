import { html } from '../core/i18n.js';
import { openList } from '../core/days.js';
import { setUI, setFilter, NO_FILTER, all, byName, removeEntity, addStarters } from '../core/store.js';
import { pl } from '../core/dates.js';
import { tint, STARTER } from '../core/config.js';
import { CatIcon } from '../components/cats.js';
import { Icon } from '../components/icons.js';
import { ToBaskets } from './lists.js';

function Card({ x }) {
  const list = all('tasks').filter(t => t.categoryId === x.id), open = list.filter(t => t.status !== 'done').length;
  return html`<li style=${tint(x.color)}><button class="body" onClick=${() => { setFilter({ ...NO_FILTER, categoryId: x.id }); openList(); }} aria-label="See everything in ${x.name}"><b><${CatIcon} c=${x} s=${28} />${x.name}</b><span>${list.length ? `${open} inside, ${list.length - open} in bloom` : 'Nothing here yet'}</span></button>
    <span class="acts"><button class="icon" aria-label="Edit ${x.name}" onClick=${() => setUI({ entity: { kind: 'categories', id: x.id } })}><${Icon} n="edit" /></button><button class="icon" aria-label="Delete ${x.name}" onClick=${() => removeEntity('categories', x.id)}><${Icon} n="trash" /></button></span></li>`;
}
export const Organize = () => { const list = byName('categories'); return html`<${ToBaskets} /><div class="organize"><section><header><h2>My baskets<small>${list.length}</small></h2><button class="btn soft" onClick=${() => setUI({ entity: { kind: 'categories' } })}><${Icon} n="plus" s=${18} />New basket</button></header>
  ${list.length ? html`<ul class="tiles">${list.map(x => html`<${Card} key=${x.id} x=${x} />`)}</ul>` : html`<p class="blank">One basket for each part of your life. Its color becomes the color of the flowers. <button class="link" onClick=${addStarters}>Add ${STARTER.length} suggested baskets</button></p>`}</section></div>`; };

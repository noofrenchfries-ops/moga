import { SoonSubs, subsSoon } from './components/marks.js';
import { world } from './core/world.js';
import { sb, session, ownPhotos } from './core/cloud.js';
import { Login } from './views/login.js';
import { html, U, tr, lang } from './core/i18n.js';
import { render, useState, useEffect } from './vendor/preact.js';
import { S, all, subscribe, setUI, go, boot, tick, retrySave, reminders } from './core/store.js';
import { levelInfo } from './core/game.js';
import { cardDay, DOW, parse, fmtLong, fmtShort, relDay, pl } from './core/dates.js';
import { zoomTo } from './core/days.js';
import { applyMotion, stopWalk } from './core/motion.js';
import { Banner, VIEW } from './components/scenes.js';
import { tint } from './core/config.js';
import { Icon } from './components/icons.js';
import { Editor, EntityDialog, LevelUp, GiftDialog, Toasts } from './components/dialogs.js';
import { newTask, openTask, DueTag } from './components/tasks.js';
import { FlowerCheck, Snail } from './components/ui.js';
import { Home } from './views/home.js';
import { Plan } from './views/plan.js';
import { Done } from './views/lists.js';
import { HabitDialog } from './components/daily.js';
import { JarDialog } from './components/jar.js';
import { newJar, jarSeen } from './core/jars.js';
import { Organize } from './views/organize.js';
import { Vision } from './views/vision.js';
import { Ideas } from './views/ideas.js';
import { Money, BillList } from './views/money.js';
import { Work } from './views/work.js';
import { Modal, open } from './components/modals.js';
import { billsSoon, monthOf, baht } from './core/money.js';
import { applyLook, LookButtons } from './components/look.js';
import { Cute } from './components/cute.js';
import { AskDialog } from './components/ask.js';
import { CardDialog } from './components/postcard.js';
import { newCard, cardSeen } from './core/postcards.js';
import { collect } from './core/play.js';
import { settle, wantsToAsk, askedNow } from './core/ask.js';
import { RoutineDialog } from './components/daily.js';
import { Cycle } from './views/cycle.js';
import { Food } from './views/food.js';
import { MyGarden } from './views/garden.js';

// ที่ต่าง ๆ ในโลกของ Moga: [ชื่อ, ความหมาย, ไอคอน, สี, หน้า] เพิ่มหน้าใหม่ใส่หนึ่งบรรทัดที่นี่
const PLACES = {
  home: ['Garden', 'Everything at a glance', 'garden', 'rose', Home], tasks: ['Baskets', 'Lists and plans', 'basket', 'mint', Plan], vision: ['Mountain', 'Dreams', 'mountain', 'lilac', Vision],
  ideas: ['Night sky', 'Ideas and content', 'night', 'peri', Ideas], money: ['Lanterns', 'Money', 'lantern', 'butter', Money],
  work: ['Greenhouse', 'Day job', 'glass', 'mint', Work], // งานประจำ แยกขาดจากหน้าอื่น
};
// หน้าที่เข้าจากในหน้าอื่น ไม่อยู่ในเมนู: ค่าสุดท้ายคือเมนูที่สังกัด
const INSIDE = { cycle: ['Self-care', 'Your cycle and how you feel', 'basket', 'rose', Cycle, 'tasks'], food: ['Kitchen', 'Meals and shopping', 'basket', 'mint', Food, 'tasks'], done: [...PLACES.tasks.slice(0, 4), Done, 'tasks'], organize: [...PLACES.tasks.slice(0, 4), Organize, 'tasks'], garden: ['Moga’s home', 'Outfits, garden and settings', 'home', 'peach', MyGarden, 'garden'] };
const VIEWS = { ...PLACES, ...INSIDE };
const OLD = { calendar: 'month', upcoming: 'week' }; // ลิงก์ของเวอร์ชันก่อน
const nav = v => { setUI({ bell: false, find: '', look: '', ...(v === 'tasks' && { zoom: 'today', zdir: '', pick: S.day, month: S.day.slice(0, 7) }) }); go(v); scrollTo(0, 0); };

function SaveState() {
  if (S.failed) return html`<button class="save bad" onClick=${retrySave}><${Icon} n="cloud" s=${17} /><span>Not saved. Try again</span></button>`;
  return html`<p class="save" role="status"><${Icon} n="cloud" s=${17} /><span>${S.saving ? 'Saving…' : S.wait ? 'Kept here, sends itself later' : 'Saved'}</span></p>`;
}
const Me = () => html`<svg viewBox="-44 -72 90 78" width="46" height="40" aria-hidden="true"><${Snail} x=${0} y=${0} /></svg>`;
const here = k => (VIEWS[S.ui.view][5] || S.ui.view) === k ? 'page' : undefined;
function Sidebar() {
  const lv = levelInfo(S.profile.xp);
  return html`<nav class="sidebar" aria-label="Main menu">${world() === 'ios' && html`<div class="lights16" aria-hidden="true"><i></i><i></i><i></i></div>`}<div class="logo"><b>My Planner<small>web Moga</small></b></div>
    ${world() === 'ios' && html`<h3 class="fav16">Favorites</h3>`}<ul>${Object.entries(PLACES).map(([k, [name, what, icon, c]]) => html`<li><button title="${name}: ${what}" aria-current=${here(k)} onClick=${() => nav(k)}><i class="pal"><${Cute} n=${icon} s=${46} /></i><span>${name}<small>${what}</small></span></button></li>`)}</ul>
    <button class="mini-lv" aria-current=${here('garden')} aria-label="Moga’s home, level ${lv.level}" onClick=${() => nav('garden')}><${Me} /><span><b>${lang() === 'th' ? `บ้านของ ${S.profile.buddy}` : `${S.profile.buddy}’s home`}</b><small>Level ${lv.level}</small></span><i class="bar"><b style="width:${lv.pct}%"></b></i></button><${SaveState} /></nav>`;
}
function Bell() {
  const r = reminders(), bills = billsSoon(), subs = subsSoon(), soon = r.today.filter(t => t.time), n = bills.length + subs.length + soon.length;
  const part = (name, list) => list.length > 0 && html`<h3>${name}</h3><ul>${list.map(t => html`<li key=${t.id}><${FlowerCheck} task=${t} /><button class="body" onClick=${() => openTask(t.id)}><b><${U} t=${t.title} /></b><span class="meta"><${DueTag} t=${t} /></span></button></li>`)}</ul>`;
  return html`<div class="bell"><button class="icon" aria-label="What is near, ${pl(bills.length, 'payment')}, ${pl(soon.length, 'thing')} with a time" aria-expanded=${S.ui.bell} onClick=${() => setUI({ bell: !S.ui.bell, find: '', look: '' })}><${Icon} n="bell" s=${22} />${n > 0 && html`<em class=${bills.some(b => b.date < S.day) ? 'late' : ''}>${n}</em>`}</button>
    ${S.ui.bell && html`<div class="pop" role="dialog" aria-label="What is near">${bills.length > 0 && html`<h3>Payments</h3><${BillList} list=${bills} />`}<${SoonSubs} list=${subs} />${part('Today', r.today)}${part('Tomorrow', r.next)}${!n && !r.today.length && !r.next.length && html`<p class="hint">Nothing near. All calm here.</p>`}</div>`}</div>`;
}
/** ค้นทั้งแอปจากช่องเดียว */
function found(q) {
  const has = (...x) => x.join(' ').toLowerCase().includes(q), cut = (l, f) => l.filter(f).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5);
  return [
    ['Little things', cut(all('tasks'), t => has(t.title, t.notes, S.categories[t.categoryId]?.name, tr(S.categories[t.categoryId]?.name), S.goals[t.goalId]?.name)).map(t => [t.id, t.title, t.status === 'done' ? 'In bloom' : t.due ? relDay(t.due) : 'In a basket', () => openTask(t.id)])],
    ['Dreams', cut(all('goals'), g => has(g.name, g.why)).map(g => [g.id, g.name, g.year, () => open(g.kind === 'be' ? 'be' : 'goal', { id: g.id })])],
    ['Ideas', cut(all('ideas'), x => has(x.text, x.collection)).map(x => [x.id, x.text.split('\n')[0], x.collection, () => open('idea', { id: x.id })])],
    ['Clips', cut(all('clips'), c => has(c.title, c.caption, c.script, c.kind, S.channels[c.ch]?.name, ...['show', 'type'].map(k => S.channels[c.ch]?.[k + 's']?.find(v => v.id === c[k])?.name))).map(c => [c.id, c.title, S.channels[c.ch]?.name, () => open('clip', { id: c.id })])],
    ['Dishes', cut(all('dishes'), x => has(x.name, ...x.items)).map(x => [x.id, x.name, '', () => open('dish', { id: x.id })])],
    ['Money', cut(all('bills'), b => has(b.name)).map(b => [b.id, b.name, baht(b.amount), () => open('bill', { id: b.id, month: monthOf(S.day) })])],
    ['Days', all('journal').filter(j => has(j.good, j.what, ...(j.wins || []).map(w => w.name))).sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5).map(j => [j.id, [j.good, j.what, ...(j.wins || []).map(w => w.name)].filter(x => x?.trim()).join(', '), fmtShort(j.id), () => zoomTo('today', j.id)])],
  ].filter(g => g[1].length);
}
function Search() {
  const q = S.ui.find, list = q.trim() ? found(q.trim().toLowerCase()) : [], pick = f => { setUI({ find: '' }); f(); document.activeElement?.blur?.(); };
  const keys = e => { if (e.key === 'Enter' && list.length) { e.preventDefault(); pick(list[0][1][0][3]); } if (e.key === 'Escape') { setUI({ find: '' }); e.currentTarget.blur(); } };
  return html`<div class="finder ${q ? 'on' : ''}"><label class="search"><${Icon} n="search" s=${18} /><input id="search" type="search" autocomplete="off" placeholder="Search everything" aria-label="Search everything" value=${q} onInput=${e => setUI({ find: e.target.value, bell: false })} onKeyDown=${keys} /></label>
    ${q.trim() && html`<div class="pop" role="region" aria-label="Search results">${list.length ? list.map(([name, l]) => html`<h3>${name}</h3><ul>${l.map(([id, t, sub, f]) => html`<li key=${id}><button class="body" onClick=${() => pick(f)}><b><${U} t=${t} /></b>${sub && html`<small>${sub}</small>`}</button></li>`)}</ul>`) : html`<p class="hint">Nothing found for “${q.trim()}”.</p>`}</div>`}</div>`;
}
function Topbar() {
  const v = S.ui.view, [name, what] = VIEWS[v], due = v === 'home' ? S.day : v === 'tasks' && S.ui.zoom === 'today' && S.ui.pick >= S.day ? S.ui.pick : '';
  return html`<header class="top"><div><h1>${name}</h1><p>${v === 'home' ? html`<span class="wide2">${fmtLong(S.day)}</span><span class="slim2">${DOW[parse(S.day).getDay()]} ${fmtShort(S.day)}</span>` : what}</p></div>${v === 'work' ? html`<span class="finder"></span><${LookButtons} /><button class="btn add" aria-label="Add work" onClick=${() => open('work')}><${Icon} n="plus" s=${20} /><span>Add work</span></button>` : html`<${Search} /><${LookButtons} /><${Bell} />
    ${v === 'cycle' ? html`<button class="btn add" aria-label="Note today" onClick=${() => open('bodyday', { day: S.day })}><${Icon} n="plus" s=${20} /><span>Note today</span></button>` : v === 'food' ? html`<button class="btn add" aria-label="Add a dish" onClick=${() => open('dish')}><${Icon} n="plus" s=${20} /><span>Add a dish</span></button>` : atClips() ? html`<button class="btn add" aria-label="Add a clip" onClick=${newClip}><${Icon} n="plus" s=${20} /><span>Add a clip</span></button>` : html`<button class="btn add" aria-label="Plant something new" onClick=${() => newTask({ due })}><${Icon} n="plus" s=${20} /><span>Plant something</span></button>`}`}<button class="me" aria-label="Moga’s home" onClick=${() => nav('garden')}><${Me} /></button></header>${S.failed && html`<div class="oops"><${SaveState} /></div>`}`;
}
/** อยู่ฝั่งคอนเทนต์ของท้องฟ้า */
const atClips = () => S.ui.view === 'ideas' && S.profile.prefs.skyTab === 'clips', newClip = () => open('clip', { ch: S.channels[S.ui.chan] ? S.ui.chan : '' });
const Tabs = () => html`<nav class="tabs" aria-label="Bottom menu">${Object.entries(PLACES).map(([k, [name, what, icon, c]]) => html`<button aria-current=${here(k)} style=${tint(c)} onClick=${() => nav(k)}><i><${Cute} n=${icon} s=${36} /></i>${name}<small>${k === 'tasks' ? 'Plans' : k === 'ideas' ? 'Ideas' : k === 'home' ? 'Overview' : what}</small></button>`)}</nav>`;

function App() {
  const [, bump] = useState(0), ui = S.ui;
  useEffect(() => {
    const off = subscribe(() => bump(n => n + 1));
    const hash = () => { stopWalk(); const v = location.hash.slice(1); setUI({ view: Object.hasOwn(VIEWS, v) ? v : v === 'habits' || OLD[v] ? 'tasks' : 'home', bell: false, look: '', ...(v === 'habits' && { zoom: 'today', zdir: '' }), ...(OLD[v] && { zoom: OLD[v], zdir: '', pick: S.day, month: S.day.slice(0, 7) }) }); };
    const keys = e => {
      if (e.key === 'Escape' && (S.ui.bell || S.ui.find || S.ui.look)) return setUI({ bell: false, find: '', look: '' });
      if (e.target.closest('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
      if (e.code === 'KeyN') { e.preventDefault(); if (S.ui.view === 'work') return open('work'); if (atClips()) return newClip(); if (S.ui.view === 'cycle') return open('bodyday', { day: S.day }); if (S.ui.view === 'food') return open('dish'); newTask({ due: S.ui.view === 'home' ? S.day : S.ui.view === 'tasks' && S.ui.zoom === 'today' ? S.ui.pick : '' }); }
      if (e.key === '/' && document.getElementById('search')) { e.preventDefault(); document.getElementById('search').focus(); }
    };
    const away = e => { if (!e.target.isConnected) return; if (S.ui.bell && !e.target.closest('.bell')) setUI({ bell: false }); if (S.ui.look && !e.target.closest('.looker')) setUI({ look: '' }); if (S.ui.find && !e.target.closest('.finder')) setUI({ find: '' }); };
    addEventListener('hashchange', hash); addEventListener('keydown', keys); document.addEventListener('click', away);
    document.addEventListener('visibilitychange', tick); const timer = setInterval(tick, 30000);
    hash();
    return () => { off(); clearInterval(timer); };
  }, []);
  useEffect(() => { // วันละครั้ง: ส่งโปสการ์ดของเมื่อวานก่อน แล้วค่อยชวนตอบการ์ด เมื่อเปิดสวน และไม่มีหน้าต่างอื่นเปิดอยู่
    if (S.mode !== 'loading') settle();
    if (S.mode === 'loading' || ui.view !== 'home' || ui.card || ui.jar || !(newCard() || newJar() || wantsToAsk())) return;
    const t = setTimeout(() => { if (S.ui.view !== 'home' || document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea')) return; const day = newCard(); if (day) { cardSeen(day); setUI({ card: { day, sealed: true } }); } else if (newJar()) { const jar = newJar(); jarSeen(jar); setUI({ jar, jarNew: true }); } else if (wantsToAsk()) { askedNow(); setUI({ ask: 'cards' }); } }, 1400);
    return () => clearTimeout(t);
  }, [S.mode, cardDay(), ui.view, !!ui.card]);
  useEffect(() => { if (S.mode !== 'loading') collect(); }); // Moga เดินต่อเองเมื่อทำได้หนึ่งอย่าง
  applyMotion(); applyLook();
  if (S.mode === 'loading') return html`<div class="loading"><svg viewBox="0 0 170 70" width="170" height="70" aria-hidden="true"><${Snail} x=${85} y=${60} /></svg><p>${S.slow ? 'Taking longer than usual to connect. Still trying' : 'Opening your garden…'}</p></div>`;
  const View = VIEWS[ui.view][4], page = VIEWS[ui.view][5] || ui.view, scene = atClips() ? 'clips' : page === 'money' && S.profile.prefs.moneyTab === 'long' && all('debts').length ? 'debts' : page;
  return html`<${Sidebar} /><main class="v-${ui.view}" style=${tint(VIEWS[ui.view][3])}><${Topbar} />${VIEW[ui.view] && ui.view !== 'tasks' && html`<${Banner} key=${scene} view=${scene} />`}<div class="page" key=${ui.view}><${View} /></div></main><${Tabs} />
    ${ui.editor && html`<${Editor} key=${ui.editor.id || 'new'} />`}${ui.entity && html`<${EntityDialog} />`}${ui.modal && html`<${Modal} key=${ui.modal.type + (ui.modal.id || '')} />`}${ui.habit && html`<${HabitDialog} />`}${ui.routine && html`<${RoutineDialog} key=${ui.routine} />`}${ui.ask && html`<${AskDialog} />`}${ui.jar && html`<${JarDialog} />`}${ui.card && html`<${CardDialog} key=${ui.card.day} />`}${ui.levelUp && html`<${LevelUp} />`}${ui.gift && !ui.levelUp && html`<${GiftDialog} />`}<${Toasts} />`;
}
/** ไม่มีเน็ตและบัตรผ่านหมดอายุ: ยังเปิดสำเนาในเครื่องได้ */
const lastUser = () => { try { return JSON.parse(localStorage.getItem('moga.auth'))?.user?.id || ''; } catch { return ''; } };
const root = document.getElementById('app');
let inside = false, resetting = false;
function enter(uid) {
  if (inside) return;
  inside = true; ownPhotos(uid); render(null, root); root.textContent = ''; render(html`<${App} />`, root); boot(uid);
}
const login = reset => { root.textContent = ''; render(html`<${Login} key=${reset ? 'r' : 'l'} reset=${reset} done=${async () => { resetting = false; const s = await session(); if (s) enter(s.user.id); }} />`, root); };
sb.auth.onAuthStateChange(e => {
  if (e === 'PASSWORD_RECOVERY') { resetting = true; if (!inside) setTimeout(() => login(true)); }
  if (e === 'SIGNED_OUT' && inside && navigator.onLine) location.reload();
});
applyLook();
const s0 = await session().catch(() => null), uid0 = s0?.user.id || (!navigator.onLine && lastUser());
await new Promise(r => setTimeout(r)); // รอให้รู้ก่อนว่ามาจากลิงก์ตั้งรหัสใหม่หรือเปล่า
if (!resetting) uid0 ? enter(uid0) : login(false);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});

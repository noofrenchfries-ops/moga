// หน้าต่างของ Vision / Ideas / Money เปิดด้วย setUI({ modal: { type, ... } })
import { html, U } from '../core/i18n.js';
import { useState, useRef, useEffect } from '../vendor/preact.js';
import { S, setUI, setPrefs } from '../core/store.js';
import { still } from '../core/motion.js';
import { COLORS, tint } from '../core/config.js';
import { GROUPS, baht, sources, readAmount, saveTx, removeTx, SPEND, spendNotes, METHODS, methods, setMethods, TWICE, saveBill, removeBill, paidTx, daily, setDaily, CASH } from '../core/money.js';
import { fmtMonth, addDays } from '../core/dates.js';
import { Cute } from './cute.js';
import { winsOf, saveWin, removeWin, winNames } from '../core/habits.js';
import { KINDS, saveGoal, removeGoal, saveCard, removeCard, saveIdea, goalFrom, removeIdea, collections } from '../core/vision.js';
import { Dialog, Seg, petal } from './ui.js';
import { Select, DatePick, Hints, dot } from './pop.js';
import { Sticker, STICKERS } from './board.js';
import { Icon } from './icons.js';
import { Fly } from './daily.js';
import { Be, Grown } from './become.js';
import { FirstStep } from './sky7.js';
import { selves } from '../core/become.js';
import { year as visionYear } from '../core/journey.js';
import { WorkForm, Leave, ProjectForm, JobForm, JobCard, DoneWork } from './workform.js';
import { MarkForm } from './marks.js';
import { Settle } from './charged.js';
import { PartForm } from './shows.js';
import { Proud } from './pride.js';
import { PaperPick, PaperView, lookOf, fontOf } from './papers.js';
import { Breath } from './breath.js';
import { BodyDay, PeriodForm } from './cycleform.js';
import { MealForm, DishForm, NeedsForm, ShopForm } from './foodform.js';
import { DebtForm, SalaryForm } from './debtform.js';
import { ClipForm, ChannelForm, Archive } from './clipform.js';
import { Head7, Kinds, landed } from './kinds.js';
import { burst } from '../core/play.js';
import { PICTURES, saveWait, removeWait } from '../core/waits.js';
import { world, STAR } from '../core/world.js';
import { skin } from '../core/skin.js';
import { WAIT } from '../art/wait.js';

const shut = () => setUI({ modal: null });
export const open = (type, x = {}) => setUI({ modal: { type, ...x } });
export const Swatches = ({ value, on }) => html`<div class="fl">Color<div class="swatches" role="group" aria-label="Choose a color">${Object.entries(COLORS).map(([k, c]) => html`<button type="button" style=${tint(k)} aria-label=${c[2]} title=${c[2]} aria-pressed=${k === value} onClick=${() => on(k)}>${k === value && html`<${Icon} n="check" />`}</button>`)}</div></div>`;
export const Foot = ({ del, ok, label, done = shut }) => html`<footer>${del && html`<button type="button" class="btn danger first" onClick=${() => { done(); del(); }}>Delete</button>`}<button type="button" class="btn soft" onClick=${done}>Cancel</button><button class="btn ${ok ? '' : 'dim'}">${label}</button></footer>`;
/** ปุ่มบันทึกกดได้เสมอ ถ้ายังกรอกไม่ครบจะบอกและพาไปที่ช่องนั้น */
export function Form({ title, submit, children, pick, task, cls = '', done = shut, close = done }) {
  const [miss, setMiss] = useState(false), send = e => { e.preventDefault(); if (submit() !== false) return done(); setMiss(true); [...e.currentTarget.querySelectorAll('input:not([type=range]), textarea')].find(x => !x.value.trim())?.focus(); };
  return html`<${Dialog} label=${title} cls=${pick ? 'card pick7' : `card ${cls}`} close=${close}><form noValidate onSubmit=${send} onInput=${() => miss && setMiss(false)}>${pick ? html`<${Head7} task=${task} close=${shut} />` : html`<h2>${title}</h2>`}${miss && html`<p class="hint warn" role="alert">Something is still empty. Fill it in first.</p>`}${children}</form></${Dialog}>`;
}

/** ตัวเลขเงินที่วิ่งไปหาค่าใหม่ */
export function Num({ n }) {
  const [v, setV] = useState(n), from = useRef(n);
  useEffect(() => {
    const a = from.current; from.current = n;
    if (a === n || still()) { setV(n); return; }
    let raf, t0; const step = t => { t0 ??= t; const p = Math.min(1, (t - t0) / 550); setV(p === 1 ? n : Math.round(a + (n - a) * (1 - (1 - p) ** 3))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => { cancelAnimationFrame(raf); setV(n); };
  }, [n]);
  return html`${baht(v)}`;
}
/** ช่องพิมพ์ที่บันทึกเองเมื่อหยุดพิมพ์ */
export function Auto({ value, save, area, ...rest }) {
  const [text, setText] = useState(null), wait = useRef(null), timer = useRef(), fn = useRef(save);
  fn.current = save;
  const flush = () => { clearTimeout(timer.current); if (wait.current === null) return; const v = wait.current; wait.current = null; fn.current(v); setText(null); };
  useEffect(() => { addEventListener('pagehide', flush); return () => { removeEventListener('pagehide', flush); flush(); }; }, []);
  const on = e => { wait.current = e.target.value; setText(e.target.value); clearTimeout(timer.current); timer.current = setTimeout(flush, 500); };
  return area ? html`<textarea ...${rest} value=${text ?? value} onInput=${on} onBlur=${flush}></textarea>` : html`<input ...${rest} value=${text ?? value} onInput=${on} onBlur=${flush} />`;
}

/* ---------- เงิน ---------- */
export const readTx = x => { const amount = readAmount(x.amount); return amount && x.date ? { ...x, type: x.type || 'income', amount, category: x.category.trim() || 'Income', note: (x.note || '').trim() } : null; };
const wrong = x => String(x.amount).trim() && !readAmount(x.amount) && html`<p class="hint warn">Enter an amount above 0, with up to 2 decimals.</p>`;
export const IncomeFields = ({ x, set, id }) => html`<div class="two"><label>Amount (฿)<input id="${id}-amount" autofocus inputmode="decimal" autocomplete="off" placeholder="0.00" value=${x.amount} onInput=${e => set({ amount: e.target.value })} /></label>
    <div class="fl">Date<${DatePick} id="${id}-date" label="Date" need=${true} value=${x.date} on=${date => set({ date })} /></div></div>${wrong(x)}
  <label>From<input id="${id}-from" maxlength="60" autocomplete="off" placeholder="e.g. Salary, freelance" value=${x.category} onInput=${e => set({ category: e.target.value })} /></label><${Hints} list=${sources()} value=${x.category} on=${category => set({ category })} />`;
function Tx({ t, date }) {
  const income = !t || t.type === 'income', [x, setX] = useState(t ? { ...t, amount: String(t.amount) } : { type: 'income', amount: '', category: '', note: '', date }), set = p => setX({ ...x, ...p }), ok = readTx(x);
  return html`<${Form} title=${!t ? 'Add income' : income ? 'Edit income' : 'Edit payment'} submit=${() => { if (!ok) return false; saveTx(ok, t); if (!t) setUI({ moneyMonth: ok.date.slice(0, 7) }); }}>${income ? html`<${IncomeFields} id="x" x=${x} set=${set} />` : html`<label>Name<input id="x-note" maxlength="120" autocomplete="off" value=${x.note} onInput=${e => set({ note: e.target.value })} /></label>
    <div class="two"><label>Amount (฿)<input id="x-amount" inputmode="decimal" autocomplete="off" value=${x.amount} onInput=${e => set({ amount: e.target.value })} /></label><div class="fl">Date<${DatePick} id="x-date" label="Date" need=${true} value=${x.date} on=${date => set({ date })} /></div></div>${wrong(x)}`}<${Foot} del=${t && (() => removeTx(t))} ok=${ok} label=${t ? 'Save' : 'Add'} /></${Form}>`;
}
export const PIC = { eat: 'eat', go: 'ride', stuff: 'bag', home: 'hut', family: 'kin', care: 'heal', fun: 'play', subs: 'loop', debt: 'slip', more: 'pouch' };
/** วิธีจ่าย: แตะเลือก แตะซ้ำเพื่อไม่ระบุ กดจัดการเพื่อเพิ่มหรือลบ */
function Methods({ value, on, income }) {
  const [edit, setEdit] = useState(false), [name, setName] = useState(''), list = [...new Set([...methods(), ...(value ? [value] : [])])], plus = () => { const n = name.trim(); if (!n) return; if (!methods().includes(n)) setMethods([...methods(), n]); on(n); setName(''); setEdit(false); };
  return html`<div class="fl meth5"><span>${income ? 'Received by' : 'Paid with'}<button type="button" class="link" aria-pressed=${edit} onClick=${() => setEdit(!edit)}>${edit ? 'Done' : 'Manage'}</button></span>
    <div class="chips5">${list.map(m => edit ? html`<button type="button" key=${m} class="pill" aria-label="Delete ${m}" onClick=${() => { setMethods(methods().filter(x => x !== m)); if (value === m) on(''); }}>${METHODS.includes(m) ? m : html`<${U} t=${m} />`}<${Icon} n="x" s=${14} /></button>` : html`<button type="button" key=${m} class="pill ${value === m ? 'on' : ''}" aria-pressed=${value === m} onClick=${() => on(value === m ? '' : m)}>${METHODS.includes(m) ? m : html`<${U} t=${m} />`}</button>`)}</div>
    ${edit && html`<div class="addm5"><input maxlength="24" autocomplete="off" aria-label="New way to pay" placeholder="e.g. KBank" value=${name} onInput=${e => { e.stopPropagation(); setName(e.target.value); }} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); plus(); } }} /><button type="button" class="btn soft mini" onClick=${plus}>Add</button></div>`}${!income && !edit && html`<p class="hint paid9">${CASH.includes(value || '') ? 'Comes out of your cash right away' : 'Goes to the charged total. Your cash stays the same'}</p>`}</div>`;
}
/** จดเงินเข้าออกในที่เดียว: จ่ายหรือรับ ตัวเลข หมวด วิธีจ่าย จดติดกันหลายรายการได้ */
function Spend({ t, date, type = 'expense' }) {
  const last = useRef(null), blank = { type, amount: '', spend: S.ui.lastSpend || 'eat', category: '', note: '', method: S.ui.lastMethod || 'Cash', date }, [x, setX] = useState(t ? { ...blank, ...t, amount: String(t.amount), spend: t.spend || blank.spend, category: t.type === 'income' ? t.category : '' } : blank), [did, setDid] = useState([]), set = p => setX({ ...x, ...p }), income = x.type === 'income', amount = readAmount(x.amount), yesterday = addDays(S.day, -1);
  const save = () => { if (!amount) return false; saveTx({ type: x.type, amount, spend: income ? '' : x.spend, category: income ? x.category.trim() || 'Income' : SPEND[x.spend][0], note: x.note.trim(), method: x.method, date: x.date }, t); if (!income) S.ui.lastSpend = x.spend; S.ui.lastMethod = x.method; setUI({ moneyMonth: x.date.slice(0, 7), histDay: x.date === S.day ? null : x.date }); };
  const again = () => { if (save() === false) return last.current.focus(); setDid([...did, 1]); setX({ ...blank, type: x.type, spend: x.spend, method: x.method, date: x.date }); last.current.focus(); };
  const day = (d, name) => html`<button type="button" class="pill ${x.date === d ? 'on' : ''}" aria-pressed=${x.date === d} onClick=${() => set({ date: d })}>${name}</button>`;
  return html`<${Form} title=${t ? 'Edit' : 'Note money'} submit=${() => !amount && did.length && !String(x.amount).trim() ? undefined : save()}>
    <${Seg} label="In or out" cls="money inout5" value=${x.type} options=${[['expense', 'Money out'], ['income', 'Money in']]} on=${v => set({ type: v })} />
    <label class="amt5"><span>฿</span><input ref=${last} id="s-amount" autofocus inputmode="decimal" autocomplete="off" aria-label="Amount (฿)" placeholder="0" value=${x.amount} onInput=${e => set({ amount: e.target.value })} /></label>${wrong(x)}
    ${income ? html`<label>From<input id="s-from" maxlength="60" autocomplete="off" placeholder="e.g. Salary, freelance" value=${x.category} onInput=${e => set({ category: e.target.value })} /></label><${Hints} list=${sources()} value=${x.category} on=${category => set({ category })} />`
    : html`<div class="kinds5" role="group" aria-label="What for">${Object.entries(SPEND).map(([k, [name, c]]) => html`<button type="button" key=${k} style=${tint(c)} aria-pressed=${k === x.spend} onClick=${() => set({ spend: k })}><${Cute} n=${PIC[k]} s=${40} />${name}</button>`)}</div>${TWICE[x.spend] && html`<p class="hint twice5">${TWICE[x.spend]}</p>`}`}
    <label>Note (optional)<input id="s-note" maxlength="60" autocomplete="off" placeholder="e.g. Iced coffee" value=${x.note} onInput=${e => set({ note: e.target.value })} /></label>${!income && html`<${Hints} list=${spendNotes(x.spend)} value=${x.note} on=${note => set({ note })} />`}
    <${Methods} value=${x.method} on=${method => set({ method })} income=${income} />
    <div class="when">${day(S.day, 'Today')}${day(yesterday, 'Yesterday')}<${DatePick} id="s-date" cls="pill ${x.date === S.day || x.date === yesterday ? 'off' : ''}" label="Date" need=${true} value=${x.date} text=${x.date === S.day || x.date === yesterday ? 'Pick a date' : ''} on=${d => set({ date: d })} /></div>
    ${did.length > 0 && html`<p class="did5" role="status">${`Noted ${did.length} so far`}</p>`}
    ${t ? html`<${Foot} del=${() => removeTx(t)} ok=${amount} label="Save" />` : html`<footer><button type="button" class="btn soft first" onClick=${again}><${Icon} n="plus" s=${18} />Keep and add another</button><button class="btn ${amount || did.length ? '' : 'dim'}">${did.length && !amount ? 'Done' : 'Keep it'}</button></footer>`}</${Form}>`;
}
/** งบต่อวันของกินกับเดินทาง */
function Daily({ m = S.day.slice(0, 7) }) {
  const was = daily(m), [x, setX] = useState({ amount: String(was || 150) }), n = readAmount(x.amount);
  return html`<${Form} title="Daily budget" submit=${() => n ? void setDaily(n, m) : false}><label class="amt5"><span>฿</span><input id="d-amount" autofocus inputmode="decimal" autocomplete="off" aria-label="Amount (฿)" value=${x.amount} onInput=${e => setX({ amount: e.target.value })} /></label>${wrong(x)}
    <p class="hint">${n ? `About ${baht(n * 7)} a week. Counts food and getting around only.` : 'Counts food and getting around only.'}</p><p class="hint">Every day starts full again. Bills, shopping and savings are not part of it.</p><p class="hint">${`Used from ${fmtMonth(m + '-01')} on`}</p>
    <footer>${was > 0 && html`<button type="button" class="btn soft first" onClick=${() => { setDaily(0, m); setUI({ modal: null }); }}>Turn it off</button>`}<button class="btn ${n ? '' : 'dim'}">Save</button></footer></${Form}>`;
}
function Bill({ id, group = 'fixed', month }) {
  const old = S.bills[id], [x, setX] = useState(old ? { ...old, amount: String(old.amount), day: String(old.day || '') } : { name: '', group, amount: '', day: '', once: '' });
  const set = p => setX({ ...x, ...p }), amount = readAmount(x.amount), ok = amount && x.name.trim(), only = x.once || month, paid = old && paidTx(old, month);
  return html`<${Form} title=${old ? 'Edit payment' : 'Add a payment'} submit=${() => ok ? void saveBill({ ...(id && { id }), name: x.name.trim(), group: x.group, amount, day: +x.day || 0, once: x.once || '' }) : false}>
    <label>What to pay<input id="b-name" autofocus maxlength="60" autocomplete="off" placeholder="e.g. Rent" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <div class="two"><label>Amount (฿)<input id="b-amount" inputmode="decimal" autocomplete="off" placeholder="0.00" value=${x.amount} onInput=${e => set({ amount: e.target.value })} /></label>
      <label>Due day<${Select} id="b-day" cls="field" label="Due day" empty="No fixed day" value=${x.day} options=${[...Array(31)].map((_, i) => [String(i + 1), String(i + 1)])} on=${day => set({ day })} /></label></div>${wrong(x)}
    <div class="fl">How often<${Seg} label="How often" value=${x.once ? 'once' : 'every'} options=${[['every', 'Every month'], ['once', `Only ${fmtMonth(only + '-01')}`]]} on=${v => set({ once: v === 'once' ? only : '' })} /></div>
    <label>Group<${Select} id="b-group" cls="field" label="Group" value=${x.group} options=${Object.entries(GROUPS).filter(([k]) => k !== 'everyday' || x.group === k).map(([k, g]) => [k, g[0], dot(g[2])])} on=${g => set({ group: g })} /></label>
    ${paid && html`<p class="hint">Already ticked for ${fmtMonth(month + '-01')} at ${baht(paid.amount)}. A new amount applies the next time you tick it.</p>`}<${Foot} del=${old && (() => removeBill(id))} ok=${ok} label=${old ? 'Save' : 'Add'} /></${Form}>`;
}

/* ---------- Vision และ Ideas ---------- */
function Goal({ id, year = visionYear(), name = '', idea = '', why = '', pick, task }) {
  const old = S.goals[id], [x, setX] = useState({ name, why, by: '', color: Object.keys(COLORS)[Object.keys(S.goals).length * 3 % 9], year, ...old }), set = p => setX({ ...x, ...p }), y = +S.day.slice(0, 4);
  const save = () => { const g = saveGoal({ ...x, name: x.name.trim(), why: x.why.trim() }); goalFrom(idea, g); if (pick) landed('goal', g, task); };
  const years = [...new Set([x.year, ...[0, 1, 2, 3, 4, 5].map(n => String(y + n))])].sort();
  return html`<${Form} pick=${pick} task=${task} title=${old ? 'Edit goal' : 'New goal'} submit=${() => x.name.trim() ? void save() : false}>${pick && html`<${Kinds} at="goal" name=${x.name} task=${task} />`}
    <label>Goal or dream<input id="g-name" autofocus maxlength="80" autocomplete="off" placeholder="e.g. Run a 10K" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <label>Why it matters<textarea id="g-why" rows="2" maxlength="400" value=${x.why} onInput=${e => set({ why: e.target.value })}></textarea></label>
    <div class="two"><label>Year<${Select} id="g-year" cls="field" label="Year" value=${x.year} options=${years.map(n => [n, n])} on=${v => set({ year: v })} /></label><div class="fl">Target date<${DatePick} id="g-by" label="Target date" none="No date" value=${x.by} on=${by => set({ by })} /></div></div>
    <${Swatches} value=${x.color} on=${color => set({ color })} /><${Foot} del=${old && (() => removeGoal(id))} ok=${x.name.trim()} label=${old ? 'Save' : 'Plant goal'} /></${Form}>`;
}
function Card({ id, at, kind = 'note' }) {
  const old = S.cards[id], [x, setX] = useState({ kind, text: '', by: '', color: 'butter', rot: 0, ...at, ...old }), set = p => setX({ ...x, ...p }), photo = x.kind === 'photo', words = !photo && x.kind !== 'sticker', ok = !words || x.text.trim();
  return html`<${Form} title=${words ? old ? 'Edit text' : 'New text' : `Edit ${x.kind}`} submit=${() => ok ? void saveCard({ ...x, text: x.text.trim(), by: x.by.trim(), ...(words && { look: lookOf(x), font: fontOf(x) }) }) : false}>
    ${words && html`<${PaperView} c=${x} />`}${x.kind === 'sticker' ? html`<div class="one"><${Sticker} id=${x.sticker} /></div>` : html`<label>${photo ? 'Caption' : 'Text'}<textarea id="c-text" autofocus rows=${photo ? 2 : 3} maxlength="600" value=${x.text} onInput=${e => set({ text: e.target.value })}></textarea></label>`}
    ${words && html`<label>From (optional)<input id="c-by" maxlength="60" autocomplete="off" placeholder="Who said it" value=${x.by} onInput=${e => set({ by: e.target.value })} /></label>`}
    ${words && html`<${PaperPick} c=${x} set=${set} /><${Swatches} value=${x.color} on=${color => set({ color })} />`}
    ${old && html`<label>Tilt<input id="c-rot" type="range" min="-15" max="15" value=${x.rot || 0} onInput=${e => set({ rot: +e.target.value })} /></label>`}
    <${Foot} del=${old && (() => removeCard(id))} ok=${ok} label=${old ? 'Save' : 'Pin it'} /></${Form}>`;
}
const Stickers = ({ at }) => html`<${Dialog} label="Stickers" cls="card" close=${shut}><h2>Pick a sticker</h2><ul class="stk">${Object.entries(STICKERS).map(([k, v]) => html`<li key=${k}><button aria-label=${v[0]} title=${v[0]} onClick=${() => { saveCard({ kind: 'sticker', sticker: k, text: '', by: '', color: 'stone', ...at }); shut(); }}><${Sticker} id=${k} /></button></li>`)}</ul><footer><button class="btn soft" onClick=${shut}>Cancel</button></footer></${Dialog}>`;
export const IdeaFields = ({ x, set, id, rows }) => html`<textarea id="${id}-text" class="big" autofocus rows=${rows} maxlength="4000" aria-label="Idea" placeholder="What is on your mind? Paste a link too." value=${x.text} onInput=${e => set({ text: e.target.value })}></textarea>
  <div class="opts"><${Seg} label="Kind" value=${x.kind} options=${Object.entries(KINDS).map(([k, v]) => [k, v[0]])} on=${kind => set({ kind })} /><input id="${id}-collection" class="pill" maxlength="40" autocomplete="off" aria-label="Collection" placeholder="Collection (optional)" value=${x.collection} onInput=${e => set({ collection: e.target.value })} /></div>${(x.text.trim() || x.collection) && html`<${Hints} list=${collections()} value=${x.collection} on=${collection => set({ collection })} />`}`;
const Again = ({ ok, run, label }) => html`<footer><button type="button" class="btn soft first" disabled=${!ok} onClick=${run}><${Icon} n="plus" s=${18} />Keep and add another</button><button class="btn ${ok ? '' : 'dim'}">${label}</button></footer>`;
/** ไอเดียใหม่จำข้อความที่พิมพ์ค้างไว้ ถ้าเผลอปิดจะไม่หาย */
function Idea({ id, pick, task, text = '' }) {
  const blank = { text: '', kind: 'idea', collection: '' }, [x, setX] = useState(id ? S.ideas[id] : { ...blank, ...S.ui.idea, ...(text && { text }) }), ok = x.text.trim(), set = p => { const n = { ...x, ...p }; setX(n); if (!id) S.ui.idea = n; };
  const save = () => { if (!ok) return false; const d = saveIdea({ ...x, text: x.text.trim(), collection: x.collection.trim() }); if (pick) landed('idea', d, task); if (!id) set({ text: '' }); };
  return html`<${Form} pick=${pick} task=${task} title=${id ? 'Edit' : 'New idea'} submit=${save}>${pick && html`<${Kinds} at="idea" name=${x.text.split('\n')[0].slice(0, 80)} task=${task} />`}<${IdeaFields} id="i2" rows=${id ? 6 : 5} x=${x} set=${set} />${id ? html`<${Foot} del=${() => removeIdea(id)} ok=${ok} label="Save" />` : html`<${Again} ok=${ok} label="Keep it" run=${() => { save(); document.getElementById('i2-text').focus(); }} />`}</${Form}>`;
}
/** เพิ่มข้อความสั้น ๆ หนึ่งบรรทัด เช่น ความทรงจำ หรือใบไม้ที่อยากปล่อย */
function Line({ title, asks = [], label, place, max = 600, save, button }) {
  const [text, setText] = useState(''), [n, setN] = useState(0), ok = text.trim();
  return html`<${Form} title=${title} submit=${() => ok ? void save(text) : false}>${asks.length > 0 && html`<p class="ask1">${asks[n]} <button type="button" class="link" onClick=${() => setN((n + 1) % asks.length)}>Another question</button></p>`}<textarea id="l-text" class="big" rows="3" autofocus maxlength=${max} aria-label=${label} placeholder=${place} value=${text} onInput=${e => setText(e.target.value)}></textarea><${Again} ok=${ok} label=${button} run=${() => { save(text); setText(''); document.getElementById('l-text').focus(); }} /></${Form}>`;
}
const Small = ({ pic }) => { const ref = useRef(); useEffect(() => { const id = setTimeout(() => { const c = ref.current, g = c.getContext('2d'); c.width = 240; c.height = 178; const k = 178 / 230, s = skin(WAIT[pic])({ W: 310, h: 230, k, time: 'day' }); g.setTransform(k, 0, 0, k, 0, 0); s.draw(g, 14.2, []); }, 30); return () => clearTimeout(id); }, []); return html`<canvas ref=${ref} aria-hidden="true"></canvas>`; };
function Wait({ id }) {
  const old = (S.profile.prefs.waits || []).find(x => x.id === id), [x, setX] = useState(old || { name: '', date: '', pic: 'lantern' }), set = p => setX({ ...x, ...p }), ok = x.name.trim() && x.date >= S.day;
  return html`<${Form} title=${old ? 'Edit' : 'A day to look forward to'} submit=${() => ok ? void saveWait(x) : false}><label>What is it?<input id="w-name" autofocus maxlength="60" autocomplete="off" placeholder="e.g. Trip to the sea" value=${x.name} onInput=${e => set({ name: e.target.value })} /></label>
    <div class="fl">Which day<${DatePick} id="w-date" cls="field" label="Which day" need=${true} text=${x.date ? '' : 'Pick a date'} value=${x.date} on=${date => set({ date })} /></div>${x.date && x.date < S.day && html`<p class="hint warn">Pick today or a day ahead.</p>`}
    <div class="fl">Picture<div class="wpics" role="group" aria-label="Picture">${Object.entries(PICTURES).map(([k, n]) => html`<button type="button" key=${k} aria-pressed=${k === x.pic} onClick=${() => set({ pic: k })}><${Small} pic=${k} />${n}</button>`)}</div></div><${Foot} del=${old && (() => removeWait(id))} ok=${ok} label=${old ? 'Save' : 'Start counting'} /></${Form}>`;
}
export const Flowers = ({ n, on }) => html`<${on ? 'div' : 'span'} class="stars ${on ? '' : 'seen'}" role=${on ? 'group' : 'img'} aria-label=${on ? 'Rating' : `${n} of 5 flowers`}>${[1, 2, 3, 4, 5].map(i => { const pic = html`<svg width=${on ? 36 : 17} height=${on ? 36 : 17} viewBox="-14 -14 28 28" aria-hidden="true">${[0, 72, 144, 216, 288].map(a => html`<path d=${world() === 'ios' ? STAR : petal} transform="rotate(${a})" />`)}<circle r="4" /></svg>`; return on ? html`<button type="button" key=${i} class=${i <= n ? 'on' : ''} aria-label="${i} out of 5" aria-pressed=${i === n} onClick=${() => on(i === n ? 0 : i)}>${pic}</button>` : html`<i key=${i} class=${i <= n ? 'on' : ''}>${pic}</i>`; })}</${on ? 'div' : 'span'}>`;
/** เรื่องดี ๆ หนึ่งเรื่อง ดอกไม้ที่ให้กำหนดขนาดหิ่งห้อย เห็นตัวอย่างโตตามทันที */
function Win({ day, id, be = '' }) {
  const old = winsOf(day).find(w => w.id === id), [x, setX] = useState(old || { name: '', rate: 0, be }), trees = id === 'good' || id === 'old' ? [] : selves(), cue = be && S.goals[be]?.why, set = p => setX({ ...x, ...p }), ok = x.name.trim(), save = () => { saveWin(day, { ...x, name: ok }); setTimeout(() => burst(document.querySelector(x.be ? `#be-${x.be} .betree` : '#good .jar'), x.be ? '#8dde99' : '#ffe873'), 60); };
  return html`<${Form} title=${old ? 'Edit' : be ? 'I did it today' : 'Keep a good thing'} submit=${() => ok ? void save() : false}><input id="n-name" class="big" autofocus maxlength="120" autocomplete="off" aria-label="Good thing" placeholder=${cue ? 'What happened? A few words are enough' : 'e.g. Took out the trash, saw a new place'} value=${x.name} onInput=${e => set({ name: e.target.value })} />
    ${be && html`<p class="hint tree7"><${Icon} n="sprout" s=${17} /><span><${U} t=${S.goals[be]?.name || ''} />${cue && html` · <${U} t=${cue} />`}</span></p>`}${!old && !be && html`<${Hints} list=${winNames().filter(n => !winsOf(day).some(w => w.name === n))} value=${x.name} on=${name => set({ name })} />`}<div class="fl">How many flowers? More flowers, bigger firefly<div class="lit5"><${Flowers} n=${x.rate} on=${rate => set({ rate })} /><${Fly} n=${x.rate} s=${64} /></div></div>${trees.length > 0 && !be && html`<div class="fl">A leaf for which tree?<div class="trees7" role="group" aria-label="Tree">${trees.map(g => html`<button type="button" key=${g.id} style=${tint(g.color)} aria-pressed=${x.be === g.id} onClick=${() => set({ be: x.be === g.id ? '' : g.id })}><${Icon} n="sprout" s=${16} /><${U} t=${g.name} /></button>`)}</div></div>`}
    ${old ? html`<${Foot} del=${() => removeWin(day, old)} ok=${ok} label="Save" />` : html`<${Again} ok=${ok} label="Keep it" run=${() => { save(); setX({ name: '', rate: 0, be }); document.getElementById('n-name').focus(); }} />`}</${Form}>`;
}
const ALL = { bodyday: BodyDay, period: PeriodForm, meal: MealForm, dish: DishForm, needs: NeedsForm, shopitem: ShopForm, part: PartForm, settle: Settle, mark: MarkForm, proud: Proud, breath: Breath, debt: DebtForm, salary: SalaryForm, clip: ClipForm, archive: Archive, channel: ChannelForm, work: WorkForm, leave: Leave, project: ProjectForm, job: JobForm, duties: JobCard, workdone: DoneWork, be: Be, grown: Grown, first: FirstStep, spend: Spend, daily: Daily, win: Win, wait: Wait, line: Line, tx: Tx, bill: Bill, goal: Goal, card: Card, stickers: Stickers, idea: Idea };
export const Modal = () => { const { type, ...x } = S.ui.modal, M = ALL[type]; return html`<${M} ...${x} />`; };

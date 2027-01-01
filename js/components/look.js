// สีของสวนและภาษา: ปุ่มมุมขวาบน และแผงเดียวกันในบ้านของ Moga
import { html, lang, setLang } from '../core/i18n.js';
import { S, setUI, setPrefs, emit } from '../core/store.js';
import { Seg, Snail } from './ui.js';
import { setWorld, setHero, away, world, KEPT } from '../core/world.js';
import { nameFriend } from '../core/words.js';
import { World } from './worlds.js';
import { Icon } from './icons.js';
import { Peek } from './view.js';
import { VIEWS, TIMES, viewNow, skyOf } from '../core/view.js';

// [ชื่อ, พื้น, แถบ, สีหลัก, ดอกไม้] สีเต็มชุดอยู่ใน app.css ที่ data-look
export const LOOKS = {
  lilac: ['Lilac shell', '#fffafc', '#fdeaf4', '#7846c9', '#ffa9c6'], strawberry: ['Strawberry milk', '#fff8f9', '#ffdfe8', '#c8326a', '#ffd95c'], sky: ['Clear sky', '#f7fbff', '#d6ebff', '#1f6fb8', '#ffbb8a'],
  mint: ['Mint leaf', '#f6fdf9', '#d0f3e2', '#137a58', '#ffa9c6'], honey: ['Honey toast', '#fffcf3', '#ffebb5', '#98590a', '#bfe86f'], night: ['Starry night', '#222858', '#12163a', '#ffe08a', '#a9b4ff'],
};
const keep = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ใช้ได้เฉพาะครั้งนี้ */ } }, kept = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const night = matchMedia('(prefers-color-scheme: dark)'); night.addEventListener?.('change', () => emit());
/** เรียกก่อนวาดทุกครั้ง: ระหว่างรอข้อมูลใช้ค่าที่จำไว้ในเครื่อง จะได้ไม่กะพริบ */
export function applyLook() {
  const root = document.documentElement.dataset, wait = S.mode === 'loading', p = S.profile.prefs, look = away() ? world() : (wait ? kept('moga.look') : p.look) || 'lilac', mode = (wait ? kept('moga.mode') : p.mode) || 'auto';
  if (!wait) { for (const w in KEPT) setHero(w, p[KEPT[w][0]]); setWorld(p.world); if (nameFriend(Object.fromEntries(Object.entries(KEPT).map(([w, k]) => [w, p[k[1]]])), S.profile.buddy)) setLang(lang(), true); } root.world = world();
  if (!wait) { setLang(p.lang || 'th'); if (root.look !== look && !away()) keep('moga.look', look); if (root.mode !== mode) keep('moga.mode', mode); }
  root.look = look; root.mode = mode;
  if (look === 'night' || mode === 'dark' || mode === 'auto' && night.matches) root.dark = ''; else delete root.dark;
}
const Views = () => { const now = viewNow(), sky = skyOf(); return html`${!away() && html`<h3>Your view</h3><div class="looks views" role="group" aria-label="Your view">${Object.entries(VIEWS).map(([k, name]) => html`<button type="button" key=${k} class="v-${k}" aria-pressed=${k === now} onClick=${() => setPrefs({ view: k })}>${k === 'classic' ? html`<svg viewBox="0 0 340 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="340" height="72" fill="#c9eaff" /><path d="M0 44Q90 22 180 40T340 32V72H0z" fill="#b9e0a4" /><path d="M0 58Q120 50 340 56V72H0z" fill="#e3b99d" /><g transform="translate(170 62) scale(.8)"><${Snail} x=${0} y=${0} mood="happy" /></g></svg>` : html`<${Peek} view=${k} sky=${sky} />`}<span>${name}</span>${k === now && html`<${Icon} n="check" s=${17} />`}</button>`)}</div>`}
  ${now !== 'classic' && html`<h3>Time in the view</h3><div class="langs skyopts" role="group" aria-label="Time in the view">${TIMES.map(([k, name]) => html`<button type="button" key=${k} aria-pressed=${k === (S.profile.prefs.sky || 'auto')} onClick=${() => setPrefs({ sky: k })}><i class="t-${k}"></i><span>${name}</span></button>`)}</div>`}`; };
const Themes = () => { if (away()) return ''; const now = S.profile.prefs.look || 'lilac'; return html`<h3>Colors of the garden</h3><div class="looks" role="group" aria-label="Colors of the garden">${Object.entries(LOOKS).map(([k, [name, bg, side, main, dot]]) => html`<button type="button" key=${k} aria-pressed=${k === now} onClick=${() => setPrefs({ look: k })}><svg viewBox="0 0 120 70" aria-hidden="true"><rect width="120" height="70" rx="14" fill=${bg} /><path d="M0 48Q40 30 76 44T120 38V56a14 14 0 0 1-14 14H14A14 14 0 0 1 0 56z" fill=${side} /><rect x="10" y="10" width="42" height="11" rx="5.5" fill=${main} /><circle cx="98" cy="18" r="8" fill=${dot} /><g transform="translate(66 60) scale(.62)"><${Snail} x=${0} y=${0} mood="happy" /></g></svg><span>${name}</span>${k === now && html`<${Icon} n="check" s=${17} />`}</button>`)}</div>
`; };
const Mode = () => { const now = S.profile.prefs.look || 'lilac', mode = S.profile.prefs.mode || 'auto'; return html`<h3>Light or dark</h3>${now === 'night' && !away() ? html`<p class="hint">This one is always dark.</p>` : html`<${Seg} label="Light or dark" value=${mode} options=${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]} on=${m => setPrefs({ mode: m })} />`}`; };
const Langs = () => html`<h3>Language</h3><div class="langs" role="group" aria-label="Language">${[['th', 'ไทย', 'ก'], ['en', 'English', 'A']].map(([k, name, a]) => html`<button type="button" key=${k} lang=${k} aria-pressed=${k === lang()} onClick=${() => setPrefs({ lang: k })}><i>${a}</i><span>${name}</span>${k === lang() && html`<${Icon} n="check" s=${18} />`}</button>`)}</div><p class="hint">What you write yourself stays as you wrote it.</p>`;
export const LookPanel = () => html`<section class="panel lookp"><header><h2>Look and language</h2></header><${World} /><${Views} /><${Themes} /><div class="two9"><div><${Mode} /></div><div><${Langs} /></div></div></section>`;
export function LookButtons() {
  const on = S.ui.look, flip = k => setUI({ look: on === k ? '' : k, bell: false, find: '' });
  return html`<div class="looker"><button class="icon lang" aria-label="Change language" title="Change language" aria-expanded=${on === 'lang'} onClick=${() => flip('lang')}><b>${lang() === 'th' ? 'ไทย' : 'EN'}</b></button><button class="icon" aria-label="Change the view and colors" title="Change the view and colors" aria-expanded=${on === 'theme'} onClick=${() => flip('theme')}><${Icon} n="palette" s=${22} /></button>
    ${on && html`<div class="pop" role="dialog" aria-label=${on === 'lang' ? 'Language' : 'Your view'}>${on === 'lang' ? html`<${Langs} />` : html`<${World} /><${Views} /><${Themes} /><${Mode} /><div class="slimonly"><${Langs} /></div>`}</div>`}</div>`;
}

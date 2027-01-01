// กระดาษของข้อความบนบอร์ดความฝัน: 7 แบบ เปลี่ยนสีได้ทุกแบบ ตัวหนังสือ 3 แบบ
import { html, U } from '../core/i18n.js';
import { tint } from '../core/config.js';

export const PAPERS = { note: 'Notepad', memo: 'Sticky', letter: 'Letter', torn: 'Torn', ticket: 'Ticket', dream: 'Dreamy', night: 'Starry' };
const FONTS = { plain: 'Plain', hand: 'Handwritten', book: 'Storybook' };
/** ใบเก่าที่ยังไม่เคยเลือก: ข้อความยาวเป็นกระดาษโน้ต สั้นเป็นกระดาษแปะหมุด */
export const lookOf = c => PAPERS[c.look] ? c.look : c.kind === 'quote' || (c.text || '').length > 70 ? 'note' : 'memo';
export const fontOf = c => FONTS[c.font] ? c.font : ['memo', 'note'].includes(lookOf(c)) ? 'hand' : 'plain';
export const paperCls = c => `paper pp-${lookOf(c)} pf-${fontOf(c)}`;

// ขอบฉีก: จุดเดิมทุกครั้ง ไม่ขยับเวลาวาดใหม่
const J = [3, 0, 4, 1, 5, 2, 0, 4, 1, 3, 5, 0, 2, 4, 1, 5, 0, 3, 1, 4, 2, 5, 1, 3], at = i => J[i % J.length];
const TORN = `polygon(${[...[...Array(25)].map((_, i) => `${i * 4.166}% ${at(i)}px`), ...[...Array(9)].map((_, i) => `calc(100% - ${at(i + 5) / 2}px) ${10 + i * 10}%`), ...[...Array(25)].map((_, i) => `${100 - i * 4.166}% calc(100% - ${at(i + 9) + (i % 3)}px)`), ...[...Array(9)].map((_, i) => `${at(i + 2) / 2}px ${90 - i * 10}%`)].join(',')})`;
const star = (x, y, r, o = 1) => html`<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z" opacity=${o} />`;
const Corner = ({ cls, children }) => html`<svg class="pdeco ${cls}" viewBox="0 0 60 60" aria-hidden="true">${children}</svg>`;
const DECO = {
  memo: () => html`<svg class="ppin" viewBox="0 0 30 34" aria-hidden="true"><ellipse cx="18" cy="29" rx="8" ry="3" fill="#3a2a4a33" /><path d="M15 17v12" stroke="#8d8798" stroke-width="2.200" stroke-linecap="round" /><circle cx="15" cy="12" r="9.500" class="pc" /><circle cx="11.800" cy="8.600" r="2.800" fill="#fff" opacity=".75" /></svg>`,
  note: () => html`<i class="ptape"></i>`,
  letter: () => html`<i class="ptape"></i><svg class="pquote" viewBox="0 0 44 32" aria-hidden="true"><path d="M18 3C8 7 3 14 3 21a7.500 7.500 0 1 0 8-7.500C11.500 10 14 7 18.500 5zM40 3C30 7 25 14 25 21a7.500 7.500 0 1 0 8-7.500C33.500 10 36 7 40.500 5z" /></svg>`,
  torn: () => html`<i class="ptape"></i>`,
  ticket: () => html`<${Corner} cls="ptr">${star(38, 22, 11)}${star(20, 14, 5, .7)}</${Corner}><${Corner} cls="pbl">${star(22, 38, 11)}${star(40, 46, 5, .7)}</${Corner}>`,
  dream: () => html`<${Corner} cls="ptr">${star(40, 20, 13)}${star(20, 12, 5, .8)}${star(52, 40, 4, .8)}</${Corner}><${Corner} cls="pbl">${star(16, 42, 9)}${star(32, 50, 4, .8)}</${Corner}>`,
  night: () => html`<${Corner} cls="ptr"><path d="M42 12a14 14 0 1 0 8 20 12 12 0 0 1-8-20z" />${star(20, 14, 5, .9)}</${Corner}><${Corner} cls="pbl">${star(16, 40, 8)}${star(34, 50, 4, .8)}${star(12, 20, 3, .7)}</${Corner}>`,
};
export const Paper = ({ k }) => html`<i class="pap" aria-hidden="true"><i style=${k === 'torn' ? `clip-path:${TORN}` : ''}></i></i>${DECO[k]()}`;

/** ตัวอย่างสดในหน้าต่างแก้ไข */
export const PaperView = ({ c }) => { const t = c.text.trim(), n = t.length; return html`<div class="pview" aria-hidden="true"><div class=${paperCls(c)} style="${tint(c.color)};font-size:${n > 320 ? 9 : n > 200 ? 10.5 : n > 110 ? 12.5 : n > 45 ? 15 : 20}px"><${Paper} k=${lookOf(c)} /><div class="txt"><p>${t ? html`<${U} t=${t} />` : 'Your words will be here'}</p>${c.by && html`<small><${U} t=${c.by} /></small>`}</div></div></div>`; };
export const PaperPick = ({ c, set }) => html`<div class="fl">Paper<div class="ppick" role="group" aria-label="Paper">${Object.entries(PAPERS).map(([k, n]) => html`<button type="button" key=${k} aria-pressed=${k === lookOf(c)} onClick=${() => set({ look: k, font: fontOf(c) })}><span class="paper pp-${k}" style=${tint(c.color)}><${Paper} k=${k} /></span>${n}</button>`)}</div></div>
  <div class="fl">Lettering<div class="pfont" role="group" aria-label="Lettering">${Object.entries(FONTS).map(([k, n]) => html`<button type="button" key=${k} class="pill pf-${k} ${k === fontOf(c) ? 'on' : ''}" aria-pressed=${k === fontOf(c)} onClick=${() => set({ font: k, look: lookOf(c) })}>${n}</button>`)}</div></div>`;

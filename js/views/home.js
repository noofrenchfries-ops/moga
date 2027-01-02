// สวน: ภาพรวมทั้งหมดในหน้าเดียว ดูอย่างเดียว อยากกรอกอะไรให้แตะแล้วไปหน้านั้น
import { html, U } from '../core/i18n.js';
import { S, all, addSamples, removeSamples } from '../core/store.js';
import { mogaLine } from '../core/days.js';
import { deviceStill, setMotion } from '../core/motion.js';
import { holiday } from '../core/holidays.js';
import { Glances } from '../components/glances.js';
import { Countdowns } from '../components/waits.js';
import { BigTree } from '../components/bigtree.js';
import { world } from '../core/world.js';
import { Quick } from '../ios/deck.js';
import { View } from '../components/view.js';
import { heroCls, lineOf, thingsOf, viewNow } from '../core/view.js';
import { TodayCard, FeelCard, GoodCard } from '../components/today.js';
import { GiftWalk } from '../components/gift.js';
import { AskPanel } from '../components/ask.js';
import { CalmCard } from '../components/breath.js';
import { StrollCard } from '../components/stroll.js';
import { Empty, HolIcon } from '../components/ui.js';

const hello = () => { const h = new Date().getHours(); return h < 5 ? 'Still up?' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

export function Home() {
  const d = S.day, none = !all('tasks').length, hol = holiday(d), line = lineOf(viewNow(), thingsOf(d));
  return html`<div class="hero ${heroCls(d)}"><div class="hi"><h2>${hello()}</h2><p>${mogaLine()}</p>${line && html`<p class="count">${line}</p>`}${hol && html`<span class="holpill"><${HolIcon} /><${U} t=${hol.name} /></span>`}${world() === 'ios' && html`<${Quick} />`}</div><${View} day=${d} /></div>
    ${deviceStill() && !S.profile.prefs.motion && html`<p class="note">Your device asks for less motion, so the garden is standing still. <button class="link" onClick=${() => setMotion(true)}>Turn motion on</button> <button class="link" onClick=${() => setMotion(false)}>Keep it still</button></p>`}
    ${all('tasks').some(t => t.sample) && html`<p class="note">Your garden has samples in it. <button class="link" onClick=${removeSamples}>Remove all samples</button></p>`}
    <div class="duo"><${FeelCard} /><${StrollCard} /></div><${Glances} />
    ${none && html`<section class="panel"><${Empty} title="Start with one small thing" text="Plant it in Baskets, or play with samples first. One click removes them." action="Add samples" run=${addSamples} /></section>`}
    <div class="cols dayc"><${TodayCard} /><${GoodCard} /></div><div class="duo pair2"><${AskPanel} /><${GiftWalk} /></div><${CalmCard} /><${BigTree} /><${Countdowns} />`;
}

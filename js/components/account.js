// บัญชีและไฟล์สำรอง อยู่ล่างสุดของบ้านโมกะ
import { html, U, lang } from '../core/i18n.js';
import { useState, useRef } from '../vendor/preact.js';
import { S, toast, backend } from '../core/store.js';
import { signOut } from '../core/cloud.js';
import { saveFile, openFile, loadFile } from '../core/backup.js';

const T = ({ th, en }) => html`<${U} t=${lang() === 'th' ? th : en} />`;
export function Account() {
  const [busy, setBusy] = useState(''), [file, setFile] = useState(null), [bye, setBye] = useState(false), pick = useRef();
  const th = lang() === 'th', say = (a, b) => toast(th ? a : b);
  const save = async () => { setBusy('save'); try { const n = await saveFile(); n ? say(`ดาวน์โหลดแล้ว แต่มีรูป ${n} รูปที่ยังโหลดไม่ได้`, `Downloaded, but ${n} photos could not be included`) : say('ดาวน์โหลดไฟล์สำรองแล้ว', 'Backup downloaded'); } catch { say('ทำไฟล์สำรองไม่ได้ ลองใหม่อีกครั้ง', 'Could not make the backup. Try again'); } setBusy(''); };
  const choose = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const x = await openFile(f); if (x) setFile(x); else say('ไฟล์นี้ไม่ใช่ไฟล์สำรองของโมกะ', 'This is not a Moga backup'); };
  const load = async () => { setBusy('load'); try { await loadFile(file, backend()); setFile(null); say('นำข้อมูลเข้าครบแล้ว', 'Everything is in'); } catch { say('นำเข้ายังไม่ครบ ลองกดอีกครั้งได้ ข้อมูลไม่ซ้ำ', 'Not finished. Try again, nothing is doubled'); } setBusy(''); };
  return html`<section class="panel acct"><header><h2><${T} th="บัญชีและไฟล์สำรอง" en="Account and backup" /></h2></header>
    ${file ? html`<div class="ask17"><p><b><${T} th="นำข้อมูลนี้เข้าใช่ไหม" en="Bring this in?" /></b><small><${T} th=${`${file.n} รายการ รูป ${file.photos} รูป รายการเดียวกันในเว็บจะถูกแทนด้วยของในไฟล์`} en=${`${file.n} things and ${file.photos} photos. The same things on the web are replaced by the file`} /></small></p><button class="btn" disabled=${!!busy} onClick=${load}><${T} th=${busy ? 'กำลังนำเข้า…' : 'นำเข้าเลย'} en=${busy ? 'Working…' : 'Bring in'} /></button><button class="btn soft" disabled=${!!busy} onClick=${() => setFile(null)}><${T} th="ยังก่อน" en="Not now" /></button></div>`
    : bye ? html`<div class="ask17"><p><b><${T} th="ออกจากระบบในเครื่องนี้ใช่ไหม" en="Sign out on this device?" /></b><small>${S.wait ? html`<${T} th=${`ยังมี ${S.wait} รายการที่ยังไม่ได้ส่งขึ้นเว็บ ถ้าออกตอนนี้จะหายไป ต่อเน็ตให้ส่งเสร็จก่อนนะ`} en=${`${S.wait} changes have not been sent yet and would be lost. Connect first`} />` : html`<${T} th="ข้อมูลยังอยู่ครบ เข้ามาใหม่ได้ทุกเมื่อ" en="Everything stays safe. Come back any time" />`}</small></p><button class="btn" onClick=${signOut}><${T} th="ออกจากระบบ" en="Sign out" /></button><button class="btn soft" onClick=${() => setBye(false)}><${T} th="อยู่ต่อ" en="Stay" /></button></div>`
    : html`<p class="hint"><${T} th="ดาวน์โหลดเก็บไว้เดือนละครั้งก็อุ่นใจ ในไฟล์มีทุกอย่างรวมถึงรูป" en="Once a month is plenty. The file holds everything, photos too" /></p><div class="row17"><button class="btn soft" disabled=${!!busy} onClick=${save}><${T} th=${busy ? 'กำลังทำไฟล์…' : 'ดาวน์โหลดไฟล์สำรอง'} en=${busy ? 'Working…' : 'Download a backup'} /></button><button class="btn soft" disabled=${!!busy} onClick=${() => pick.current.click()}><${T} th="นำเข้าจากไฟล์" en="Bring in a file" /></button><button class="btn soft" onClick=${() => setBye(true)}><${T} th="ออกจากระบบ" en="Sign out" /></button></div>`}
    <input ref=${pick} type="file" accept=".json,application/json" hidden onChange=${choose} /></section>`;
}

// หน้าเข้าสู่ระบบ ใช้ครั้งแรกของแต่ละเครื่อง และหน้าตั้งรหัสผ่านใหม่
import { h, htm, useState } from '../vendor/preact.js';
import { signIn, forgot, newPassword } from '../core/cloud.js';
const html = htm.bind(h);
const why = e => !navigator.onLine || /fetch|network|load failed/i.test(e.message) ? 'ต่อเน็ตไม่ได้ ลองใหม่อีกครั้งนะ' : /invalid login/i.test(e.message) ? 'อีเมลหรือรหัสผ่านไม่ตรง ลองพิมพ์ใหม่อีกครั้ง' : e.code === 'weak_password' || /at least/i.test(e.message) ? 'รหัสผ่านสั้นหรือเดาง่ายไป ลองยาวขึ้นอีกหน่อย' : e.code === 'same_password' ? 'รหัสนี้ใช้อยู่แล้ว ลองตั้งรหัสใหม่' : e.status === 429 ? 'ลองบ่อยไปหน่อย พักสักครู่แล้วลองใหม่' : 'ยังทำไม่ได้ ลองใหม่อีกครั้งนะ';
const Art = () => html`<img class="mark" src="app-192.png" width="96" height="96" alt="" />`;

export function Login({ reset, done }) {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [show, setShow] = useState(false);
  const run = async (f, ok) => { setBusy(true); setMsg(''); try { const { error } = await f(); if (error) setMsg(why(error)); else ok(); } catch (e) { setMsg(why(e)); } setBusy(false); };
  const send = e => { e.preventDefault(); const f = new FormData(e.currentTarget); if (reset) run(() => newPassword(f.get('password')), done); else run(() => signIn(f.get('email').trim(), f.get('password')), done); };
  const lost = e => { const m = e.currentTarget.form.email; if (!m.value.trim() || !m.checkValidity()) { setMsg('พิมพ์อีเมลในช่องด้านบนก่อน แล้วกดลืมรหัสผ่านอีกครั้ง'); m.focus(); return; } run(() => forgot(m.value.trim()), () => setMsg('ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลแล้ว')); };
  return html`<main class="gate"><form onSubmit=${send}><${Art} /><h1>My Planner<small>web Moga</small></h1>
    <p>${reset ? 'ตั้งรหัสผ่านใหม่ได้เลย' : 'กลับมาแล้ว ทุกอย่างรออยู่นะ'}</p>
    ${!reset && html`<label>อีเมล<input name="email" type="email" autocomplete="username" inputmode="email" required /></label>`}
    <label>${reset ? 'รหัสผ่านใหม่' : 'รหัสผ่าน'}<input name="password" type=${show ? 'text' : 'password'} autocomplete=${reset ? 'new-password' : 'current-password'} minlength=${reset ? 8 : 1} required /></label>
    <label class="see"><input type="checkbox" checked=${show} onChange=${e => setShow(e.target.checked)} />แสดงรหัสผ่าน</label>
    <p class="say" role="status">${msg}</p>
    <button class="btn" disabled=${busy}>${busy ? 'รอสักครู่…' : reset ? 'บันทึกรหัสใหม่' : 'เข้าสู่ระบบ'}</button>
    ${!reset && html`<button type="button" class="link" disabled=${busy} onClick=${lost}>ลืมรหัสผ่าน</button>`}</form></main>`;
}

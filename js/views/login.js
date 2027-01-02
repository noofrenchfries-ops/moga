// หน้าเข้าสู่ระบบ ใช้ครั้งแรกของแต่ละเครื่อง และหน้าตั้งรหัสผ่านใหม่
import { h, htm, useState } from '../vendor/preact.js';
import { signIn, forgot, newPassword } from '../core/cloud.js';
import { lang, setLang } from '../core/i18n.js';
const html = htm.bind(h), L = (th, en) => lang() === 'th' ? th : en;
const why = e => !navigator.onLine || /fetch|network|load failed/i.test(e.message) ? L('ต่อเน็ตไม่ได้ ลองใหม่อีกครั้งนะ', 'No connection. Please try again') : /invalid login/i.test(e.message) ? L('อีเมลหรือรหัสผ่านไม่ตรง ลองพิมพ์ใหม่อีกครั้ง', 'The email or password does not match. Please try again') : e.code === 'weak_password' || /at least/i.test(e.message) ? L('รหัสผ่านสั้นหรือเดาง่ายไป ลองยาวขึ้นอีกหน่อย', 'That password is too short or easy to guess. Try a longer one') : e.code === 'same_password' ? L('รหัสนี้ใช้อยู่แล้ว ลองตั้งรหัสใหม่', 'You already use this password. Pick a new one') : e.status === 429 ? L('ลองบ่อยไปหน่อย พักสักครู่แล้วลองใหม่', 'Too many tries. Wait a moment and try again') : L('ยังทำไม่ได้ ลองใหม่อีกครั้งนะ', 'That did not work. Please try again');
const Art = () => html`<img class="mark" src="app-192.png" width="96" height="96" alt="" />`;

export function Login({ reset, done }) {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [show, setShow] = useState(false), [, again] = useState(0);
  const run = async (f, ok) => { setBusy(true); setMsg(''); try { const { error } = await f(); if (error) setMsg(why(error)); else ok(); } catch (e) { setMsg(why(e)); } setBusy(false); };
  const send = e => { e.preventDefault(); const f = new FormData(e.currentTarget); if (reset) run(() => newPassword(f.get('password')), done); else run(() => signIn(f.get('email').trim(), f.get('password')), done); };
  const lost = e => { const m = e.currentTarget.form.email; if (!m.value.trim() || !m.checkValidity()) { setMsg(L('พิมพ์อีเมลในช่องด้านบนก่อน แล้วกดลืมรหัสผ่านอีกครั้ง', 'Type your email above first, then tap Forgot password again')); m.focus(); return; } run(() => forgot(m.value.trim()), () => setMsg(L('ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลแล้ว', 'We sent a link to set a new password to your email'))); };
  return html`<main class="gate"><form onSubmit=${send}><button type="button" class="glang" aria-label=${L('เปลี่ยนเป็นภาษาอังกฤษ', 'Change to Thai')} onClick=${() => { setLang(L('en', 'th')); again(n => n + 1); }}>${L('English', 'ไทย')}</button><${Art} /><h1>My Planner<small>web Moga</small></h1>
    <p>${reset ? L('ตั้งรหัสผ่านใหม่ได้เลย', 'Set your new password') : L('กลับมาแล้ว ทุกอย่างรออยู่นะ', 'Welcome back. Everything is waiting for you')}</p>
    ${!reset && html`<label>${L('อีเมล', 'Email')}<input name="email" type="email" autocomplete="username" inputmode="email" required /></label>`}
    <label>${reset ? L('รหัสผ่านใหม่', 'New password') : L('รหัสผ่าน', 'Password')}<input name="password" type=${show ? 'text' : 'password'} autocomplete=${reset ? 'new-password' : 'current-password'} minlength=${reset ? 8 : 1} required /></label>
    <label class="see"><input type="checkbox" checked=${show} onChange=${e => setShow(e.target.checked)} />${L('แสดงรหัสผ่าน', 'Show password')}</label>
    <p class="say" role="status">${msg}</p>
    <button class="btn" disabled=${busy}>${busy ? L('รอสักครู่…', 'One moment…') : reset ? L('บันทึกรหัสใหม่', 'Save new password') : L('เข้าสู่ระบบ', 'Sign in')}</button>
    ${!reset && html`<button type="button" class="link" disabled=${busy} onClick=${lost}>${L('ลืมรหัสผ่าน', 'Forgot password')}</button>`}</form></main>`;
}

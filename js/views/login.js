// หน้าเข้าสู่ระบบ ใช้ครั้งแรกของแต่ละเครื่อง และหน้าตั้งรหัสผ่านใหม่
import { h, htm, useState } from '../vendor/preact.js';
import { signIn, forgot, newPassword } from '../core/cloud.js';
const html = htm.bind(h);
const why = e => !navigator.onLine || /fetch|network|load failed/i.test(e.message) ? 'ต่อเน็ตไม่ได้ ลองใหม่อีกครั้งนะ' : /invalid login/i.test(e.message) ? 'อีเมลหรือรหัสผ่านไม่ตรง ลองพิมพ์ใหม่อีกครั้ง' : e.code === 'weak_password' || /at least/i.test(e.message) ? 'รหัสผ่านสั้นหรือเดาง่ายไป ลองยาวขึ้นอีกหน่อย' : e.code === 'same_password' ? 'รหัสนี้ใช้อยู่แล้ว ลองตั้งรหัสใหม่' : e.status === 429 ? 'ลองบ่อยไปหน่อย พักสักครู่แล้วลองใหม่' : 'ยังทำไม่ได้ ลองใหม่อีกครั้งนะ';
const Art = () => html`<svg viewBox="0 0 240 96" width="240" aria-hidden="true"><path d="M0 74Q60 48 120 68T240 60V96H0z" fill="#cdeecb" /><path d="M0 84Q80 66 150 80T240 76V96H0z" fill="#b2e2b4" />${[[34, 64, '#ffa9c6'], [70, 70, '#ffd95c'], [176, 66, '#c9a5f5'], [212, 68, '#ffa9c6']].map(([x, y, c]) => html`<g transform="translate(${x} ${y})"><path d="M0 0v16" stroke="#6cb47a" stroke-width="2.5" />${[0, 72, 144, 216, 288].map(a => html`<circle r="4.2" cy="-5" fill=${c} transform="rotate(${a})" />`)}<circle r="3" fill="#fff8e1" /></g>`)}<path d="M96 84q34 6 58-2 4-18-4-22-7 0-8 10-4 8-46 14z" fill="#ffe6c9" /><circle cx="116" cy="62" r="20" fill="#d9bdfb" /><path d="M116 62a6 6 0 1 1 6 6 12 12 0 1 1 7-15" fill="none" stroke="#a77fe0" stroke-width="3.5" stroke-linecap="round" /><path d="M147 61l-3-12M152 61l5-11" stroke="#ffe6c9" stroke-width="3" stroke-linecap="round" /><circle cx="144" cy="48" r="2.8" fill="#5b4a5e" /><circle cx="157" cy="49" r="2.8" fill="#5b4a5e" /></svg>`;

export function Login({ reset, done }) {
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState(''), [show, setShow] = useState(false);
  const run = async (f, ok) => { setBusy(true); setMsg(''); try { const { error } = await f(); if (error) setMsg(why(error)); else ok(); } catch (e) { setMsg(why(e)); } setBusy(false); };
  const send = e => { e.preventDefault(); const f = new FormData(e.currentTarget); if (reset) run(() => newPassword(f.get('password')), done); else run(() => signIn(f.get('email').trim(), f.get('password')), done); };
  const lost = e => { const m = e.currentTarget.form.email; if (!m.value.trim() || !m.checkValidity()) { setMsg('พิมพ์อีเมลในช่องด้านบนก่อน แล้วกดลืมรหัสผ่านอีกครั้ง'); m.focus(); return; } run(() => forgot(m.value.trim()), () => setMsg('ส่งลิงก์ตั้งรหัสใหม่ไปที่อีเมลแล้ว')); };
  return html`<main class="gate"><form onSubmit=${send}><${Art} /><h1>My Planner<small>web Moga</small></h1>
    <p>${reset ? 'ตั้งรหัสผ่านใหม่ได้เลย' : 'กลับมาแล้ว สวนรออยู่นะ'}</p>
    ${!reset && html`<label>อีเมล<input name="email" type="email" autocomplete="username" inputmode="email" required /></label>`}
    <label>${reset ? 'รหัสผ่านใหม่' : 'รหัสผ่าน'}<input name="password" type=${show ? 'text' : 'password'} autocomplete=${reset ? 'new-password' : 'current-password'} minlength=${reset ? 8 : 1} required /></label>
    <label class="see"><input type="checkbox" checked=${show} onChange=${e => setShow(e.target.checked)} />แสดงรหัสผ่าน</label>
    <p class="say" role="status">${msg}</p>
    <button class="btn" disabled=${busy}>${busy ? 'รอสักครู่…' : reset ? 'บันทึกรหัสใหม่' : 'เข้าสวน'}</button>
    ${!reset && html`<button type="button" class="link" disabled=${busy} onClick=${lost}>ลืมรหัสผ่าน</button>`}</form></main>`;
}

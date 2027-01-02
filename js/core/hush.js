// เสียงธรรมชาติของฉากพักใจ สร้างสดในเครื่องด้วย Web Audio ไม่มีไฟล์เสียง ไม่ต้องใช้เน็ต
//   hiss = [ความถี่ตัดต่ำ, สูง, ความดัง], sway = [รอบต่อวินาที, ความแรง] ให้เสียงขึ้นลงเหมือนคลื่นหรือลม, hum = โน้ตคลอเบา ๆ
const MIX = {
  aurora: { hiss: [60, 420, .30], sway: [.05, .6], hum: [130.8, 196, 246.9, 329.6] }, lavender: { hiss: [200, 1100, .12], sway: [.09, .7], hum: [174.6, 220, 261.6, 349.2] }, sea: { hiss: [70, 700, .75], sway: [.1, .85], hum: [] },
  rain: { hiss: [700, 7000, .22], sway: [.06, .15], hum: [] }, autumn: { hiss: [260, 1500, .24], sway: [.08, .8], hum: [146.8, 220, 277.2] }, dawn: { hiss: [200, 900, .12], sway: [.07, .6], hum: [196, 246.9, 293.7, 392] },
};
let ctx = null, out = null, live = [];
function noise() { const n = ctx.sampleRate * 6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let a = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = (a + .04 * w) / 1.02; d[i] = a * 2.6 + w * .18; } const f = ctx.sampleRate * .5; for (let i = 0; i < f; i++) { const t = i / f; d[i] = d[i] * t + d[n - f + i | 0] * (1 - t); } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 5.5; return s; }
const wobble = (rate, depth, to) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(to); o.start(); live.push(o); };
export function hush(k) {
  quiet(0); const m = MIX[k], C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!m || !C) return;
  try {
    ctx ||= new C(); ctx.resume?.(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); out.gain.linearRampToValueAtTime(.5, ctx.currentTime + 2.5);
    const s = noise(), lo = ctx.createBiquadFilter(), hi = ctx.createBiquadFilter(), g = ctx.createGain(); hi.type = 'highpass'; hi.frequency.value = m.hiss[0]; lo.type = 'lowpass'; lo.frequency.value = m.hiss[1]; g.gain.value = m.hiss[2]; s.connect(hi).connect(lo).connect(g).connect(out); s.start(); live.push(s); wobble(m.sway[0], m.hiss[2] * m.sway[1], g.gain);
    m.hum.forEach((f, i) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; v.gain.value = .03; o.connect(v).connect(out); o.start(); live.push(o); wobble(.04 + i * .017, .024, v.gain); });
  } catch { /* เครื่องนี้ไม่มีเสียง ฉากยังใช้ได้ */ }
}
export function quiet(sec = 1.2) { if (!out) return; const o = out, l = live; out = null; live = []; try { o.gain.cancelScheduledValues(ctx.currentTime); o.gain.setValueAtTime(o.gain.value, ctx.currentTime); o.gain.linearRampToValueAtTime(0, ctx.currentTime + sec); l.forEach(x => x.stop(ctx.currentTime + sec + .05)); } catch { /* หยุดไปแล้ว */ } }
/** ระฆังเบา ๆ ตอนจบ */
export function bell() { if (!ctx) return; try { [523.3, 1046.5, 1569.8].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12 / (i + 1), t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 3.5 - i * .6); o.connect(g).connect(ctx.destination); o.start(); o.stop(t + 3.6); }); } catch { /* ไม่มีเสียง */ } }

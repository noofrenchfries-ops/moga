// เปิดแอปได้แม้ไม่มีเน็ต: ใช้ไฟล์ล่าสุดจากเว็บก่อนเสมอ ต่อไม่ได้ค่อยใช้ของที่เก็บไว้
const BOX = 'moga-app';
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(clients.claim()));
addEventListener('fetch', e => {
  const u = new URL(e.request.url), mine = u.origin === location.origin, font = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname) && u.hostname.startsWith('fonts.');
  if (e.request.method !== 'GET' || !(mine || font)) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX), key = e.request.mode === 'navigate' ? new URL('./', registration.scope).href : e.request;
    if (font) { const hit = await box.match(key); if (hit) return hit; }
    try { const r = await fetch(mine ? new Request(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache' }) : e.request); if (r.ok || r.type === 'opaque') e.waitUntil(box.put(key, r.clone())); return r; }
    catch (err) { const hit = await box.match(key); if (hit) return hit; throw err; }
  })());
});

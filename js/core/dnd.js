// ลากวางด้วย Pointer Events ใช้ได้ทั้งเมาส์และนิ้ว
// โซนรับ: <div data-zone="key"> ที่ลงทะเบียนด้วย onZone; แถวข้างใน: data-task="id"
const zones = new Map();
export const onZone = (key, fn) => { zones.set(key, fn); };
export let justDragged = false;

export function startDrag(e, id, label) {
  if (e.button) return;
  const x0 = e.clientX, y0 = e.clientY;
  let ghost = null, target = null, raf = 0, px = x0, py = y0;
  const src = e.currentTarget.closest('[data-task]');
  const clear = () => document.querySelectorAll('.drop-before,.drop-in').forEach(n => n.classList.remove('drop-before', 'drop-in'));
  const look = () => {
    clear(); target = null;
    const zone = document.elementFromPoint(px, py)?.closest('[data-zone]');
    if (!zone) return;
    const rows = [...zone.querySelectorAll('[data-task]')].filter(r => r !== src);
    const row = zone.dataset.flat ? null : rows.find(r => { const b = r.getBoundingClientRect(); return py < b.top + b.height / 2; });
    (row || zone).classList.add(row ? 'drop-before' : 'drop-in');
    target = { key: zone.dataset.zone, before: row?.dataset.task || null };
  };
  const scroll = () => {
    const v = py < 90 ? -9 : py > innerHeight - 90 ? 9 : 0;
    if (v) { scrollBy(0, v); look(); }
    raf = requestAnimationFrame(scroll);
  };
  const move = ev => {
    px = ev.clientX; py = ev.clientY;
    if (!ghost) {
      if (Math.hypot(px - x0, py - y0) < 6) return;
      ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.textContent = label;
      document.body.append(ghost); src?.classList.add('dragging'); document.body.classList.add('is-dragging');
      raf = requestAnimationFrame(scroll);
    }
    ev.preventDefault();
    ghost.style.transform = `translate(${px + 12}px,${py + 10}px)`;
    look();
  };
  const end = drop => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up);
    removeEventListener('pointercancel', cancel); removeEventListener('keydown', key);
    cancelAnimationFrame(raf); clear(); src?.classList.remove('dragging'); document.body.classList.remove('is-dragging');
    if (!ghost) return;
    ghost.remove(); justDragged = true; setTimeout(() => { justDragged = false; }, 60);
    if (drop && target) zones.get(target.key)?.(id, target.before);
  };
  const up = () => end(true), cancel = () => end(false), key = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); end(false); } };
  addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up);
  addEventListener('pointercancel', cancel); addEventListener('keydown', key);
}

// วันที่รอคอย: เก็บใน prefs.waits
import { S, setUI, setPrefs, newId, toast } from './store.js';
import { diffDays } from './dates.js';

export const PICTURES = { lantern: 'Lanterns', party: 'Fireworks', trip: 'By the sea', cake: 'Birthday' };
const saved = () => S.profile.prefs.waits || [];
export const waits = () => saved().filter(x => x.date >= S.day).sort((a, b) => a.date.localeCompare(b.date));
export const daysTo = x => diffDays(S.day, x.date);
export function saveWait(x) { const old = saved().filter(o => o.id !== x.id && o.date >= S.day), doc = { id: x.id || newId(), name: x.name.trim(), date: x.date, pic: x.pic }; setPrefs({ waits: [...old, doc].slice(-12) }); setUI({ wait: doc.id }); }
export function removeWait(id) { const old = saved(); setPrefs({ waits: old.filter(x => x.id !== id) }); toast('Removed', 'Undo', () => setPrefs({ waits: old })); }

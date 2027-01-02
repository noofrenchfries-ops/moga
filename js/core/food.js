// อาหาร: เมนูของแต่ละวัน จานของฉัน และของที่ต้องซื้อ
//   menus  = { id: 'YYYY-MM-DD', dinner: { name, dish }, … }   dish = id ของจาน หรือ ''
//   dishes = { id, name, items: [บรรทัดละอย่าง], how, link, pic, color }
//   shop   = { id, name, aisle, doneAt }
import { S, all, emitPut, emitDrop, newId, toast, setPrefs } from './store.js';

/** มื้อ: [รหัส, ชื่อ] มื้อที่โชว์เลือกเองได้ เริ่มต้นที่กลางวันกับเย็น */
export const MEALS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['snack', 'Snack'], ['dinner', 'Dinner']];
export const mealName = k => MEALS.find(m => m[0] === k)?.[1];
export const shownMeals = () => { const on = S.profile.prefs.meals; return MEALS.filter(([k]) => (on?.length ? on : ['lunch', 'dinner']).includes(k)); };
export function toggleMeal(k) { const on = shownMeals().map(m => m[0]), next = on.includes(k) ? on.filter(x => x !== k) : [...on, k]; if (next.length) setPrefs({ meals: next }); }

/* ---------- รูปจาน เดาจากชื่อ คำที่ยาวกว่าชนะ ---------- */
const longest = (groups, s) => { const t = s.toLowerCase(); let best = '', at = ''; for (const [k, words] of Object.entries(groups)) for (const w of words) if (w.length > best.length && t.includes(w)) { best = w; at = k; } return at; };
const LOOKS = {
  rice: ['ข้าว', 'กะเพรา', 'กระเพรา', 'ผัด', 'คะน้า', 'rice', 'stir'], noodle: ['ก๋วยเตี๋ยว', 'เส้น', 'บะหมี่', 'มาม่า', 'ราเมง', 'ราเม็ง', 'สปาเก็ตตี้', 'สปาเกตตี', 'พาสต้า', 'ผัดไทย', 'ผัดซีอิ๊ว', 'ราดหน้า', 'อุด้ง', 'วุ้นเส้น', 'noodle', 'pasta', 'ramen', 'spaghetti'],
  soup: ['ต้ม', 'แกง', 'ซุป', 'สุกี้', 'ชาบู', 'จืด', 'หม้อไฟ', 'โจ๊ก', 'ข้าวต้ม', 'ต้มยำ', 'soup', 'curry', 'stew'], salad: ['สลัด', 'ยำ', 'ส้มตำ', 'ลาบ', 'น้ำตก', 'ผัก', 'salad'],
  egg: ['ไข่', 'ไข่เจียว', 'ไข่ดาว', 'egg', 'omelette'], fish: ['ปลา', 'กุ้ง', 'หมึก', 'ทะเล', 'ซูชิ', 'แซลมอน', 'fish', 'shrimp', 'salmon', 'sushi'],
  meat: ['หมู', 'ไก่', 'เนื้อ', 'สเต็ก', 'หมูกระทะ', 'ปิ้งย่าง', 'ย่าง', 'ไก่ทอด', 'chicken', 'pork', 'beef', 'steak'], bread: ['ขนมปัง', 'แซนด์วิช', 'แซนวิช', 'เบอร์เกอร์', 'พิซซ่า', 'โทสต์', 'bread', 'sandwich', 'burger', 'pizza', 'toast'],
  sweet: ['เค้ก', 'ขนม', 'ไอติม', 'ไอศกรีม', 'บัวลอย', 'คุกกี้', 'บราวนี่', 'ผลไม้', 'แพนเค้ก', 'cake', 'cookie', 'dessert', 'fruit', 'ice cream'], drink: ['กาแฟ', 'ชานม', 'ชาเย็น', 'ชาเขียว', 'นม', 'น้ำปั่น', 'สมูทตี้', 'โกโก้', 'น้ำผลไม้', 'coffee', 'tea', 'smoothie', 'milk'],
};
export const PICS = Object.keys(LOOKS);
export const picFor = name => longest(LOOKS, name || '') || 'rice';
const HUE = { rice: 'butter', noodle: 'peach', soup: 'clay', salad: 'mint', egg: 'sky', fish: 'peri', meat: 'rose', bread: 'lime', sweet: 'lilac', drink: 'peach' };
export const faceOf = m => { const d = S.dishes[m?.dish], pic = d?.pic || picFor(m?.name); return { pic, color: d?.color || HUE[pic] }; };
export const hueFor = pic => HUE[pic];

/* ---------- จานของฉัน ---------- */
export const dishes = () => all('dishes').sort((a, b) => a.name.localeCompare(b.name, 'th'));
export const dishNamed = name => all('dishes').find(d => d.name.trim().toLowerCase() === name.trim().toLowerCase());
export function saveDish(p, id) { const x = { name: '', items: [], how: '', link: '', pic: '', color: '', id: newId(), createdAt: Date.now(), ...S.dishes[id], ...p }; emitPut('dishes', x); return x; }
export function removeDish(id) { const x = emitDrop('dishes', id); toast('Deleted', 'Undo', () => emitPut('dishes', x)); }

/* ---------- เมนูของวัน ---------- */
export const mealAt = (day, k) => { const m = S.menus[day]?.[k]; if (!m?.name) return null; const d = S.dishes[m.dish]; return { ...m, name: d?.name || m.name }; };
export const mealsOn = day => MEALS.map(([k, n]) => [k, n, mealAt(day, k)]).filter(x => x[2]);
export function setMeal(day, k, name) { name = name.trim(); emitPut('menus', { ...S.menus[day], id: day, [k]: name ? { name, dish: dishNamed(name)?.id || '' } : null }); }
/** สุ่มจากจานของฉัน เลี่ยงจานที่อยู่ในสัปดาห์นี้แล้ว */
export function anyDish(week, not = '') { const used = week.flatMap(d => mealsOn(d).map(x => x[2].name)), l = dishes().filter(d => d.name !== not), fresh = l.filter(d => !used.includes(d.name)), from = fresh.length ? fresh : l; return from[Math.floor(Math.random() * from.length)]?.name || ''; }

/* ---------- ของที่ต้องซื้อ ---------- */
export const AISLES = { veg: ['Fruit and vegetables', 'mint'], meat: ['Meat, eggs and seafood', 'rose'], fresh: ['Milk and bakery', 'sky'], dry: ['Dry goods and seasoning', 'butter'], home: ['For the home', 'lilac'], other: ['Everything else', 'stone'] };
const WORDS = {
  veg: ['ผัก', 'ผลไม้', 'กะหล่ำ', 'คะน้า', 'มะเขือ', 'แตง', 'หอม', 'กระเทียม', 'พริก', 'ขิง', 'ข่า', 'ตะไคร้', 'ใบมะกรูด', 'มะนาว', 'กะเพรา', 'โหระพา', 'แครอท', 'เห็ด', 'ฟักทอง', 'มันฝรั่ง', 'ข้าวโพด', 'ถั่วงอก', 'ถั่วฝักยาว', 'บรอกโคลี', 'กล้วย', 'ส้ม', 'แอปเปิล', 'สตรอว์เบอร์รี', 'มะม่วง', 'อะโวคาโด', 'เลมอน', 'ต้นหอม', 'vegetable', 'fruit', 'onion', 'garlic', 'tomato', 'banana', 'lime', 'mushroom', 'avocado', 'chili', 'basil'],
  meat: ['หมู', 'ไก่', 'เนื้อ', 'ปลา', 'กุ้ง', 'หมึก', 'ไข่', 'ไข่ไก่', 'เบคอน', 'ไส้กรอก', 'แฮม', 'ลูกชิ้น', 'ปูอัด', 'หอยลาย', 'เต้าหู้', 'egg', 'chicken', 'pork', 'beef', 'fish', 'shrimp', 'bacon', 'tofu'],
  fresh: ['นม', 'โยเกิร์ต', 'เนย', 'ชีส', 'ขนมปัง', 'ครีม', 'milk', 'yogurt', 'butter', 'cheese', 'bread', 'cream'],
  dry: ['ข้าว', 'ข้าวสาร', 'เส้น', 'วุ้นเส้น', 'บะหมี่', 'มาม่า', 'พาสต้า', 'แป้ง', 'น้ำตาล', 'เกลือ', 'น้ำปลา', 'น้ำมัน', 'น้ำมันหอย', 'ซีอิ๊ว', 'ซอส', 'ซอสมะเขือเทศ', 'ซอสพริก', 'พริกไทย', 'พริกแกง', 'พริกป่น', 'กะทิ', 'ผงปรุงรส', 'น้ำส้มสายชู', 'กาแฟ', 'ชา', 'ถั่วลิสง', 'ปลากระป๋อง', 'กะปิ', 'rice', 'noodle', 'pasta', 'flour', 'sugar', 'salt', 'sauce', 'oil', 'coconut milk', 'pepper', 'coffee', 'tea'],
  home: ['ทิชชู่', 'ทิชชู', 'กระดาษ', 'น้ำยา', 'สบู่', 'แชมพู', 'ยาสีฟัน', 'ผงซักฟอก', 'ถุงขยะ', 'ฟองน้ำ', 'ครีมนวด', 'ครีมอาบน้ำ', 'ผ้าอนามัย', 'สำลี', 'tissue', 'soap', 'shampoo', 'detergent', 'trash bag'],
};
export const aisleFor = name => longest(WORDS, name) || 'other';
/** แยกชื่อกับจำนวน: "ไข่ไก่ 2 ฟอง" → ["ไข่ไก่", "2 ฟอง"] */
const cutQty = s => { const m = s.trim().match(/^(\D+?)\s*([\d½¼¾].*)$/); return m ? [m[1], m[2]] : [s.trim(), '']; };
export const keyOf = s => cutQty(s)[0].toLowerCase();
export const toBuy = () => all('shop').filter(x => !x.doneAt).sort((a, b) => a.createdAt - b.createdAt);
export const inCart = () => all('shop').filter(x => x.doneAt).sort((a, b) => b.doneAt - a.doneAt);
const waiting = key => toBuy().find(x => keyOf(x.name) === key);
/** พิมพ์หลายอย่างคั่นด้วยจุลภาคหรือขึ้นบรรทัดใหม่ได้ ของที่รออยู่แล้วไม่ซ้ำ */
export function addShop(text) { let n = 0; text.split(/[,\n،、]/).map(s => s.trim()).filter(Boolean).forEach((name, i) => { if (waiting(keyOf(name))) return; n++; emitPut('shop', { id: newId() + i, name: name.slice(0, 100), aisle: aisleFor(name), doneAt: null, createdAt: Date.now() + i }); }); return n; }
export const tickShop = x => emitPut('shop', { ...x, doneAt: x.doneAt ? null : Date.now() });
export const saveShop = (id, p) => S.shop[id] && emitPut('shop', { ...S.shop[id], ...p });
export function removeShop(id) { const x = emitDrop('shop', id); toast('Deleted', 'Undo', () => emitPut('shop', x)); }
export function emptyCart() { const l = inCart(); l.forEach(x => emitDrop('shop', x.id)); toast('Cleared what was picked up', 'Undo', () => l.forEach(x => emitPut('shop', x))); }

/** วัตถุดิบของหลายวันรวมกัน ของชื่อเดียวกันรวมเป็นบรรทัดเดียว */
export function needsOf(days) {
  const got = new Map(), have = S.profile.prefs.have || [];
  for (const d of days) for (const [, , m] of mealsOn(d)) for (const s of S.dishes[m.dish]?.items || []) {
    const [name, qty] = cutQty(s), key = name.toLowerCase(), x = got.get(key) || { key, name, qty: [], from: [] };
    if (qty) x.qty.push(qty); if (!x.from.includes(m.name)) x.from.push(m.name); got.set(key, x);
  }
  return [...got.values()].map(x => ({ ...x, text: [x.name, x.qty.join(' + ')].filter(Boolean).join(' '), listed: !!waiting(x.key), have: have.includes(x.key) }));
}
/** จำไว้ว่าอะไรมีติดครัว ครั้งหน้าไม่ติ๊กให้ */
export function keepHave(yes, no) { const have = new Set(S.profile.prefs.have || []); yes.forEach(k => have.add(k)); no.forEach(k => have.delete(k)); setPrefs({ have: [...have].slice(-300) }); }

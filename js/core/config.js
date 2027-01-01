// ค่าคงที่ของระบบ: เพิ่มสี ของแต่งสวน หรือหมวดเริ่มต้นได้ที่นี่
export const COLORS = {
  rose: ['#ffa9c6', '#a8325f', 'Rose'], peach: ['#ffbb8a', '#96480f', 'Peach'], butter: ['#ffd95c', '#765700', 'Butter'],
  lime: ['#bfe86f', '#456812', 'Leaf'], mint: ['#86e3b9', '#126a48', 'Mint'], sky: ['#8dd2ff', '#0f5f92', 'Sky'],
  peri: ['#aab6ff', '#4049b0', 'Periwinkle'], lilac: ['#d6adff', '#7338ab', 'Lilac'], clay: ['#ffb3a0', '#94402b', 'Clay'],
  stone: ['#d3cbe0', '#5b5170', 'Pebble'],
};
export const colorOf = k => COLORS[k] || COLORS.stone;
/** โหมดมืด: สีเดียวกันแต่หรี่ลง จะได้ไม่จ้าบนพื้นเข้ม */
const dim = (h, to, t) => '#' + [1, 3, 5].map(i => { const a = parseInt(h.slice(i, i + 2), 16), b = parseInt(to.slice(i, i + 2), 16); return Math.round(a + (b - a) * t).toString(16).padStart(2, '0'); }).join('');
const TINT = Object.fromEntries(Object.entries(COLORS).map(([k, [c, d]]) => [k, `--c:light-dark(${c},${dim(c, '#56526a', .3)});--d:light-dark(${d},${dim(d, '#120e1c', .5)})`]));
export const tint = k => TINT[k] || TINT.stone;

export const STATUS = { todo: 'Seed', doing: 'Growing', done: 'Bloomed', skip: 'Not done' };
export const PRIORITY = { high: 'Important', medium: 'Normal', low: 'Little' };
export const RANK = { high: 0, medium: 1, low: 2 };

// ชื่อ, สี, รูป (js/components/cats.js)
export const STARTER = [['Work', 'sky', 'work'], ['Personal', 'rose', 'home'], ['Cooking', 'peach', 'cook'], ['Entertainment', 'peri', 'play'], ['Content creation', 'clay', 'film'], ['Side hustle', 'butter', 'coin'],
  ['Health', 'mint', 'leaf'], ['Outing', 'lime', 'car'], ['Learning', 'lilac', 'book'], ['Rest', 'stone', 'cup'], ['Finance', 'butter', 'jar']];

export const DECOR = [
  { id: 'house', level: 1, name: 'Mushroom house' }, { id: 'fence', level: 2, name: 'Wooden fence' },
  { id: 'lamp', level: 3, name: 'Lamp' }, { id: 'pond', level: 4, name: 'Pond' },
  { id: 'bench', level: 5, name: 'Bench' }, { id: 'mill', level: 6, name: 'Windmill' },
  { id: 'tree', level: 7, name: 'Blossom tree' }, { id: 'butterfly', level: 8, name: 'Butterfly' },
  { id: 'rainbow', level: 9, name: 'Rainbow' }, { id: 'balloon', level: 10, name: 'Balloon' },
];

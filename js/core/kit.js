// ชิ้นส่วนของโลกที่เปิดอยู่: ตัวเอก ไอคอน และของชิ้นเล็ก
import { world } from './world.js';
import { KIT as space } from '../space/look.js';
import { KIT as magic } from '../magic/look.js';
import { KIT as ios } from '../ios/look.js';
const KITS = { space, magic, ios };
export const kit = () => KITS[world()] || space;

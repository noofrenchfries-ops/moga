// เลือกฉากให้ตรงกับโลกที่เปิดอยู่
import { world } from './world.js';
import { PAIRS as space } from '../space/art.js';
import { PAIRS as magic } from '../magic/art.js';
import { PAIRS as ios } from '../ios/art.js';
const SKINS = { space, magic, ios };
export const skin = make => SKINS[world()]?.get(make) || make;

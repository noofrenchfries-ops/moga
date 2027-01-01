// แผ่นสวน: สี่เหลี่ยมมุมมน ไม่มีกรอบ มีความหนาด้านล่าง ของบางชิ้นโผล่พ้นขอบให้ดูมีมิติ
import { html } from '../core/i18n.js';

export const DEPTH = 40; // พื้นที่ใต้แผ่นสำหรับความหนาและเงา
const TOP = 22; // เหลือขอบบนไว้ให้พระอาทิตย์โผล่
const R = w => w > 600 ? 38 : 34;
export const IslandDefs = ({ id, w, h }) => html`<clipPath id="land-${id}"><rect y=${TOP} width=${w} height=${h - TOP} rx=${R(w)} /></clipPath><radialGradient id="under-${id}"><stop stop-color="#3d2b52" stop-opacity=".3" /><stop offset="1" stop-color="#3d2b52" stop-opacity="0" /></radialGradient>`;
export const Sky = ({ w, h, fill }) => html`<rect y=${TOP} width=${w} height=${h - TOP} rx=${R(w)} fill=${fill} />`;
/** ความหนาของแผ่น วาดก่อนฟ้าและผืนดิน */
export const Under = ({ id, w, h }) => html`<ellipse cx=${w / 2} cy=${h + 21} rx=${w * .49} ry="18" fill="url(#under-${id})" />${[[17, 'lip2'], [8, 'lip1']].map(([d, c]) => html`<rect y=${h - 120 + d} width=${w} height="120" rx=${R(w)} class=${c} />`)}`;

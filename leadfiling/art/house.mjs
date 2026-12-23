// Draws static/house.svg: a Chicago two-flat cut open, one zone per trade.
// Run `node art/house.mjs` after changing it. Zones must match ZONES in lib/house.mjs.
import fs from 'node:fs';
const K = '#1b1c1d'; const WOOD = '#dba65c'; const WOOD2 = '#b57f3a'; const GALV = '#b4bfc4'; const CONC = '#a9aca6';
const r = (x, y, w, h, f, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const p = (d, f = 'none', s = K, w = 2, x = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x}/>`;
const c = (x, y, q, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${x2}/>`;
const L = `stroke="${K}" stroke-width="2"`;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const zone = (id, x, y, w, h, art) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${art}</g>`;

function bricks(x, y, w, h, bw = 17, bh = 7) {
  let s = r(x, y, w, h, '#d9b9a4');
  for (let j = 0; j * bh < h; j++) for (let i = -1; i * bw < w; i++) {
    const bx = x + i * bw + (j % 2 ? bw / 2 : 0); const f = ['#b5563b', '#a94c33', '#bf6245', '#9d4530'][Math.floor(rnd() * 4)];
    const x0 = Math.max(x, bx); const x1 = Math.min(x + w, bx + bw - 1.3);
    if (x1 > x0) s += r(x0.toFixed(1), y + j * bh, (x1 - x0).toFixed(1), Math.min(bh - 1.3, h - j * bh).toFixed(1), f);
  }
  return s;
}
const joists = (y) => r(14, y, 372, 8, WOOD, L) + Array.from({ length: 18 }, (_, i) => r(24 + i * 20.5, y + 1, 5, 6, WOOD2)).join('');

/* roof: membrane rolled out over the deck */
let roofing = '';
for (let i = 0; i < 9; i++) roofing += r(i * 30, 80, 29, 12, i % 2 ? WOOD : '#d09a4e', `stroke="${K}" stroke-width="1"`);
roofing += r(0, 71, 178, 9, '#34383a', L) + p('M0 74H176', 'none', '#6d7477', 1.5)
  + c(186, 58, 21, '#34383a', L) + c(186, 58, 14, 'none', 'stroke="#6d7477" stroke-width="2"') + c(186, 58, 7, 'none', 'stroke="#6d7477" stroke-width="2"') + c(186, 58, 3, '#dfe4e5')
  + r(40, 44, 12, 28, GALV, L) + p('M34 44H58L52 36H40Z', GALV)
  + r(224, 62, 20, 18, '#e9e9e4', L) + p('M224 63Q234 48 244 63', 'none', K, 1.6) + r(224, 66, 20, 5, '#ff7f1f');

/* brick parapet going up, with the mason's line */
const masonry = bricks(268, 52, 132, 40) + bricks(302, 38, 98, 14) + bricks(336, 24, 64, 14)
  + p('M268 92V52H302V38H336V24H400', 'none', K, 2) + p('M262 36H336', 'none', '#ff7f1f', 1.6) + r(258, 32, 8, 8, WOOD, L)
  + p('M286 50l14-10 6 10z', GALV, K, 1.6) + p('M301 44l9-7', 'none', WOOD2, 4) + p('M301 44l9-7', 'none', K, 0.5);

/* insulation: pink batts between studs */
let insulation = r(14, 92, 124, 84, '#cf9f5f');
for (let i = 0; i < 40; i++) insulation += r((16 + rnd() * 116).toFixed(1), (94 + rnd() * 78).toFixed(1), 7, 2, '#b98847');
for (let i = 0; i < 4; i++) { const x = 21 + i * 24; insulation += p(`M${x} 94q-3 10 0 20t0 20 0 20 0 22h19q3-10 0-20t0-20 0-20 0-22z`, '#f39ab2', '#c8647f', 1.4) + p(`M${x + 6} 98v72M${x + 13} 98v72`, 'none', '#f8bccb', 2); }
insulation += p('M117 94q-4 14 0 26 8 8 16 2V94z', '#f39ab2', '#c8647f', 1.4);
for (let i = 0; i < 6; i++) insulation += r(14 + i * 24, 92, 5, 84, WOOD, `stroke="${K}" stroke-width="1.4"`);

/* drywall: boards hung, seams mudded */
let drywall = r(142, 92, 120, 84, '#bfc4c1') + r(142, 128, 92, 11, '#f1f1ec') + r(186, 92, 10, 84, '#f1f1ec');
for (const y of [100, 114, 150, 164]) for (const x of [150, 168, 206, 224]) drywall += c(x, y, 2.6, '#f1f1ec');
drywall += r(234, 92, 28, 84, '#8b6a3f') + r(234, 92, 5, 84, WOOD, L) + r(254, 92, 5, 84, WOOD, L) + p('M234 92V176', 'none', K, 2)
  + p('M203 122l16-3 4 16-18 1z', GALV, K, 1.6) + p('M221 126l15-3', 'none', K, 6) + p('M221 126l15-3', 'none', '#ff7f1f', 3);

/* painting: half rolled out */
const painting = r(268, 92, 118, 84, '#ecece6') + p('M268 92H330V100L324 104V112L331 116V126L322 130V142L329 146V176H268Z', '#f2b41f', 'none', 0)
  + r(318, 100, 28, 11, '#f7cf6a', L) + p('M346 105H353V124H339V132', 'none', K, 2.4) + p('M339 132V176', 'none', WOOD2, 5)
  + r(357, 146, 24, 26, GALV, L) + p('M357 150H381', 'none', '#f2b41f', 6) + p('M359 147Q369 126 379 147', 'none', K, 1.8) + p('M268 173Q290 168 310 173T360 172 386 174V176H268Z', '#fff', K, 1.2);

/* carpentry: stairs and open studs */
let carpentry = r(14, 184, 124, 84, '#cfe0e4');
for (let i = 0; i < 6; i++) carpentry += r(14 + i * 24, 184, 5, 84, WOOD, `stroke="${K}" stroke-width="1.4"`);
carpentry += r(14, 184, 124, 6, WOOD, `stroke="${K}" stroke-width="1.4"`) + r(14, 214, 124, 5, WOOD, `stroke="${K}" stroke-width="1.4"`);
let st = 'M30 268'; for (let i = 0; i < 7; i++) st += `V${257 - i * 11.5}H${45 + i * 15}`; carpentry += p(`${st}V214L62 268Z`, '#e8bd7c', K, 2);

/* tile: subway tile over the tub */
let tile = r(142, 184, 120, 84, '#8e979a');
for (let j = 0; j < 8; j++) for (let i = -1; i < 7; i++) { const x = 142 + i * 22 + (j % 2 ? 11 : 0); if (!(j < 3 && x > 214 - j * 11)) tile += r(x, 184 + j * 9.5, 20.6, 8.1, '#fbfbf8'); }
for (let i = 0; i < 6; i++) tile += p(`M${226 + i * 6} 186q4 6 0 12t0 10`, 'none', '#c5cbcc', 1.4);
tile += p('M150 236H232V254Q230 266 216 266H168Q152 266 150 254Z', '#fff', K, 2) + r(146, 232, 90, 6, '#fff', L) + p('M244 268V206H226', 'none', K, 5) + p('M244 268V206H226', 'none', '#e6b04a', 2.4) + p('M218 206h14l2 5h-18z', '#e6b04a', K, 1.4);

/* flooring: oak going down */
let flooring = r(268, 184, 118, 84, '#e9ddc4') + r(268, 212, 118, 5, '#fff', `stroke="${K}" stroke-width="1.2"`) + r(268, 217, 118, 51, '#8a7a5d');
const rows = [217, 224, 232, 242, 254, 268];
for (let j = 0; j < 5; j++) { let x = 268 - rnd() * 30; const end = [386, 372, 352, 334, 318][j]; while (x < end) { const w = 34 + rnd() * 18; const x1 = Math.min(x + w, end); flooring += r(x.toFixed(1), rows[j], (x1 - x).toFixed(1), rows[j + 1] - rows[j], ['#c98a45', '#d79a54', '#bd7c38', '#e0a964'][Math.floor(rnd() * 4)], `stroke="#7d4d1e" stroke-width="1"`); x = x1; } }
flooring += [0, 1, 2].map((i) => r(338 + i * 3, 257 - i * 6, 44, 6, '#d79a54', `stroke="${K}" stroke-width="1.4"`)).join('');

/* basement */
const plumbing = r(14, 276, 124, 84, '#c6c8c2') + p('M88 276V360', 'none', K, 16) + p('M88 276V360', 'none', '#fff', 12) + p('M88 326L114 300V276', 'none', K, 13) + p('M88 326L114 300V276', 'none', '#fff', 9) + r(79, 296, 18, 7, '#fff', L) + r(79, 334, 18, 7, '#fff', L)
  + r(26, 298, 32, 62, '#e8ebea', L) + p('M26 304Q42 290 58 304', '#e8ebea', K, 2) + r(33, 336, 18, 9, '#ff7f1f', `stroke="${K}" stroke-width="1.4"`)
  + p('M35 297V284H138M49 297V290H138', 'none', K, 5) + p('M35 297V284H138M49 297V290H138', 'none', '#d5793c', 3);
let hvac = r(142, 276, 120, 84, '#c6c8c2') + r(142, 280, 120, 20, GALV, L);
for (const x of [166, 192, 218, 244]) hvac += p(`M${x} 280V300`, 'none', K, 1.4) + p(`M${x + 3} 280V300`, 'none', '#dfe6e8', 1.6);
hvac += p('M168 300H204L208 316H164Z', GALV, K, 2) + r(162, 316, 48, 44, '#7e9aa8', L) + r(169, 324, 34, 12, '#5d7886', `stroke="${K}" stroke-width="1.4"`) + p('M173 327v6M179 327v6M185 327v6M191 327v6M197 327v6', 'none', '#c4d5dc', 1.6)
  + p('M236 300V360', 'none', K, 16) + p('M236 300V360', 'none', GALV, 12) + p('M230 312h12M230 326h12M230 340h12', 'none', K, 1.2);
let electrical = r(268, 276, 118, 84, '#c6c8c2') + p('M304 298V276M314 298V284H352V300M352 300V360', 'none', K, 5) + p('M304 298V276M314 298V284H352V300M352 300V360', 'none', '#e3e8ea', 2.8)
  + r(292, 298, 34, 52, '#8b979c', L) + r(297, 303, 24, 42, '#2f3436');
for (let i = 0; i < 6; i++) electrical += r(299, 306 + i * 6.2, 9, 4.4, '#e8ebea') + r(310, 306 + i * 6.2, 9, 4.4, i === 2 ? '#ff7f1f' : '#e8ebea');
electrical += p('M326 298L338 303V354L326 350Z', '#a5b0b4', K, 1.6) + r(345, 308, 14, 16, GALV, L) + p('M359 316H372V332', 'none', K, 2) + c(372, 340, 8, '#ffe07a', L);

/* slab and footing */
let concrete = r(0, 360, 400, 18, CONC, L);
for (let i = 0; i < 130; i++) concrete += c((rnd() * 400).toFixed(1), (363 + rnd() * 12).toFixed(1), (0.7 + rnd() * 1.6).toFixed(1), rnd() > 0.5 ? '#7f837d' : '#d2d4ce');
concrete += r(0, 378, 400, 12, '#7b6a57'); for (let i = 0; i < 110; i++) concrete += c((rnd() * 400).toFixed(1), (380 + rnd() * 9).toFixed(1), (2 + rnd() * 2).toFixed(1), ['#c9c2b4', '#a89f8f', '#8d8374'][Math.floor(rnd() * 3)]);
for (const x of [0, 150, 340]) concrete += p(`M${x + 6} 378V398H${x - 8 < 0 ? 0 : x - 8}V424H${x + 68}V398H${x + 54}V378Z`, CONC, K, 2) + [0, 1, 2].map((i) => c(x + 14 + i * 16, 414, 2.6, '#8a4a2a')).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 424">
${zone('soil', 0, 378, 400, 46, r(0, 378, 400, 46, '#5b4433'))}
<g>${roofing}</g><g>${masonry}</g>
${zone('a', 14, 92, 124, 84, insulation)}${zone('b', 142, 92, 120, 84, drywall)}${zone('c', 266, 92, 120, 84, painting)}
${zone('d', 14, 184, 124, 84, carpentry)}${zone('e', 142, 184, 120, 84, tile)}${zone('f', 266, 184, 120, 84, flooring)}
${zone('g', 14, 276, 124, 84, plumbing)}${zone('h', 142, 276, 120, 84, hvac)}${zone('i', 266, 276, 120, 84, electrical)}
${joists(176)}${joists(268)}
${[[138, 4], [262, 6]].map(([x, w]) => r(x, 92, w, 268, '#f4f4ef', `stroke="${K}" stroke-width="1.4"`)).join('')}
${bricks(0, 92, 13, 186, 14, 7)}${bricks(387, 92, 13, 186, 14, 7)}${r(0, 276, 14, 84, CONC)}${r(386, 276, 14, 84, CONC)}
${p('M0 92H400M14 92V360M386 92V360M0 92V360M400 92V360M0 276H14M386 276H400')}
${concrete}
</svg>`.replace(/ +\/>/g, '/>').replace(/\n/g, '');
fs.writeFileSync(new URL('../static/house.svg', import.meta.url), svg);
console.log('house.svg', Math.round(svg.length / 1024), 'KB');

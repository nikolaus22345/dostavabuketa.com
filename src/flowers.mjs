// Ilustracije buketa: crta se točno onoliko cvjetova koliko ih buket stvarno ima.
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const f = n => +n.toFixed(1);

// paleta: [tamna, osnovna, svijetla, rub]
export const COL = {
  crvena: ['#5c0a17', '#a3142a', '#cf2c40', '#e4566a'],
  bordo: ['#3f0a1b', '#741a35', '#97304f', '#b9557a'],
  roza: ['#b8506f', '#e88aa2', '#f5b3c2', '#fcd6de'],
  malina: ['#7d1246', '#c42a6c', '#e0588f', '#f08db3'],
  puder: ['#c98f85', '#eebfb4', '#f8dcd3', '#fff0ea'],
  breskva: ['#c4663c', '#f09c6c', '#f9be98', '#fddcc4'],
  bijela: ['#cfc2a8', '#f1e9d8', '#fbf7ec', '#ffffff'],
  zuta: ['#b87a10', '#efb52f', '#f9d268', '#fde9a6'],
  ljubicasta: ['#4d3478', '#8462b5', '#ab8fd2', '#d1bfe8'],
  plava: ['#3f5c96', '#7694c9', '#a0b8de', '#cdd9ef'],
};

const petal = (w, h, k = .2) => `M0 0C${f(-w)} ${f(-h * k)} ${f(-w * 1.05)} ${f(-h * .92)} ${f(-w * .18)} ${f(-h)}Q0 ${f(-h * .95)} ${f(w * .18)} ${f(-h)}C${f(w * 1.05)} ${f(-h * .92)} ${f(w)} ${f(-h * k)} 0 0Z`;
const ring = (n, w, h, off, fill, stroke, sw = .7) => Array.from({ length: n }, (_, i) => `<path d="${petal(w, h)}" transform="rotate(${f(off + i * 360 / n)})" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`).join('');

const HEAD = {
  ruza: ([d, b, l, e], id) => `<g id="${id}"><circle r="21" fill="${d}"/>${ring(5, 17, 25, 0, b, d)}${ring(5, 14, 20.5, 36, l, d)}${ring(5, 11.5, 16, 8, b, d)}${ring(4, 9, 12, 40, l, d)}${ring(3, 7, 8.5, 10, b, d)}<path d="M-3.6 1.5C-4.5-3.500 2-5.500 4-1.800C5.400 1.500 1.800 4.200-.6 2.800C-2.200 1.600-1-.9.8-.4" fill="${d}" stroke="${e}" stroke-width="1" stroke-linecap="round"/><path d="M-15-13Q-6-23 7-20" fill="none" stroke="${e}" stroke-width="1.700" stroke-linecap="round" opacity=".75"/><path d="M-9.500-8Q-4-14 4-12" fill="none" stroke="${e}" stroke-width="1.200" stroke-linecap="round" opacity=".7"/></g>`,
  bozur: ([d, b, l, e], id) => `<g id="${id}"><circle r="24" fill="${b}"/>${ring(8, 13, 28, 0, b, d, .5)}${ring(8, 11, 24, 22, l, d, .5)}${ring(8, 9, 19, 5, e, b, .6)}${ring(7, 7, 14.5, 25, l, d, .5)}${ring(6, 5.500, 10, 0, e, b, .6)}${ring(5, 4, 6, 20, l, d, .5)}</g>`,
  ranunkul: ([d, b, l, e], id) => `<g id="${id}">${[21, 18, 15, 12, 9, 6.500].map((r, i) => `<circle r="${r}" cx="${i % 2 ? .8 : -.6}" cy="${i % 3 ? -.5 : .7}" fill="${[b, l, b, l, e, l][i]}" stroke="${d}" stroke-width=".7" stroke-dasharray="${r * 1.5} 1.500" stroke-dashoffset="${i * 7}"/>`).join('')}<circle r="3.500" fill="#7d8f3f"/></g>`,
  gerber: ([d, b, l, e], id) => `<g id="${id}">${ring(16, 4.200, 25, 0, b, d, .4)}${ring(16, 3.400, 19, 11, l, d, .4)}<circle r="7" fill="${d}"/><circle r="4.500" fill="#3a2414"/><circle r="6" fill="none" stroke="${e}" stroke-width="1.200" stroke-dasharray="1 1.400"/></g>`,
  tratincica: (_, id) => `<g id="${id}">${ring(13, 2.600, 12, 0, '#fff', '#d9cfc0', .4)}<circle r="4" fill="#edb32c"/><circle r="4" fill="none" stroke="#b87a10" stroke-width=".8" stroke-dasharray=".8 1"/></g>`,
  tulipan: ([d, b, l, e], id) => `<g id="${id}"><path d="M0 24C-17 24-19 4-14-20C-9-17-6-13-4-8C-2-16 0-22 0-25C1-22 3-16 4-8C6-13 9-17 14-20C19 4 17 24 0 24Z" fill="${b}"/><path d="M-14-20C-19 4-17 24 0 24C-9 14-10-4-14-20Z" fill="${d}" opacity=".45"/><path d="M0-25C-11-10-11 14 0 24C11 14 11-10 0-25Z" fill="${l}"/><path d="M0-21C-4-6-4 8 0 20" fill="none" stroke="${b}" stroke-width="1"/><path d="M5-11C8 0 7 10 3 17" fill="none" stroke="${e}" stroke-width="1.400" stroke-linecap="round"/></g>`,
  hortenzija: ([d, b, l, e], id) => { const r = rng(9); let s = `<g id="${id}"><circle r="28" fill="${d}"/>`; for (let i = 0; i < 38; i++) { const a = i * 2.39996, q = 27 * Math.sqrt((37 - i + .5) / 38); s += `<g transform="translate(${f(Math.cos(a) * q)} ${f(Math.sin(a) * q)})rotate(${f(r() * 90)})"><path d="M0 0C-5-1-5-6 0-6.500C5-6 5-1 0 0C1-5 6-5 6.500 0C6 5 1 5 0 0C5 1 5 6 0 6.500C-5 6-5 1 0 0C-1 5-6 5-6.500 0C-6-5-1-5 0 0Z" fill="${[b, l, l, e][i % 4]}"/><circle r="1" fill="${d}"/></g>`; } return s + '</g>'; },
};
const SIZE = { ruza: 25, bozur: 29, ranunkul: 21, gerber: 25, tratincica: 12, tulipan: 21, hortenzija: 31 };

const leafSprig = (len, c1, c2) => { let s = `<path d="M0 0Q${f(len * .06)} ${f(-len / 2)} 0 ${-len}" stroke="${c1}" stroke-width="2" fill="none"/>`; for (let i = 1; i < 8; i++) { const y = -len * i / 7.5, z = 13 - i * .8; s += `<ellipse cx="${f(-z * .8)}" cy="${f(y)}" rx="${f(z)}" ry="${f(z * .62)}" transform="rotate(28 ${f(-z * .8)} ${f(y)})" fill="${i % 2 ? c1 : c2}"/><ellipse cx="${f(z * .8)}" cy="${f(y - 5)}" rx="${f(z)}" ry="${f(z * .62)}" transform="rotate(-28 ${f(z * .8)} ${f(y - 5)})" fill="${i % 2 ? c2 : c1}"/>`; } return s; };
const bladeSprig = (len, c1, c2) => [-16, 0, 17].map((a, i) => `<path d="M0 0C${-9 - i} ${f(-len * .4)}-7 ${f(-len * .8)} 0 ${-len}C9 ${f(-len * .7)} 8 ${f(-len * .3)} 0 0Z" fill="${i % 2 ? c2 : c1}" transform="rotate(${a})"/>`).join('');
const gypSprig = len => { const r = rng(len); let s = ''; for (let i = 0; i < 17; i++) { const a = (r() - .5) * 1.3, q = len * (.6 + r() * .42), x = f(Math.sin(a) * q), y = f(-Math.cos(a) * q); s += `<path d="M0 ${f(-len * .3)}L${x} ${y}" stroke="#9fae8b" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="${f(2.400 + r() * 1.600)}" fill="#fff" stroke="#e3dccf" stroke-width=".5"/>`; } return s; };

/** flowers: [[vrsta, boja, broj], ...]; wrap: [svijetla, osnovna, tamna]; vraća samostalni SVG 480x600 */
export function bouquet({ flowers, green = 'euk', wrap = ['#fbe9e6', '#f3cfd0', '#dfacb1'], ribbon = '#7A1F3D', seed = 1, bg = null }) {
  const r = rng(seed * 7919 + 13), W = 480, H = 600, cx = 240;
  const all = [];
  const total = flowers.reduce((s, x) => s + x[2], 0);
  flowers.forEach(([t, c, n]) => { for (let i = 0; i < n; i++) all.push({ t, c, k: (i + .5) / n + (r() - .5) * .22 }); });
  all.sort((a, b) => a.k - b.k);
  // veličina glave ovisi o broju: malo cvjetova = veći crtež
  const area = all.reduce((s, x) => s + SIZE[x.t] ** 2, 0);
  const R = Math.min(172, 74 + Math.sqrt(area) * .78), scale = Math.min(1.62, R / Math.sqrt(area) * 1.0);
  const cy = 330 - R * .78, ry = R * .82;
  // raspored: filotaksija pa kratko razmicanje
  const P = all.map((x, i) => { const q = Math.sqrt((i + .5) / total), a = i * 2.39996 + seed; return { ...x, x: Math.cos(a) * q * R * .84, y: Math.sin(a) * q * ry * .84, s: scale * (.95 + r() * .1), rot: r() * 360 }; });
  for (let it = 0; it < 90; it++) for (let i = 0; i < P.length; i++) { const a = P[i];
    for (let j = i + 1; j < P.length; j++) { const b = P[j]; const m = (SIZE[a.t] * a.s + SIZE[b.t] * b.s) * .84; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .1; if (d < m) { const u = (m - d) / d * .25; a.x -= dx * u; a.y -= dy * u; b.x += dx * u; b.y += dy * u; } }
    const ra = SIZE[a.t] * a.s * .7, e = Math.hypot(a.x / (R - ra), a.y / (ry - ra)); if (e > 1) { a.x /= e; a.y /= e; } }
  P.sort((a, b) => (Math.hypot(b.x / R, b.y / ry) + (b.y < 0 ? .25 : 0)) - (Math.hypot(a.x / R, a.y / ry) + (a.y < 0 ? .25 : 0)));
  const ids = {}, defs = []; let n = 0;
  P.forEach(p => { const k = p.t + p.c; if (!ids[k]) { ids[k] = 'c' + n++; defs.push(HEAD[p.t](COL[p.c] || COL.bijela, ids[k])); } });
  const [w1, w2, w3] = wrap, tie = 452, gx = R + 34;
  // zelenilo lepezasto iza cvijeća
  const G = { euk: ['#7f9a83', '#9db59d'], tamno: ['#4F6B4A', '#6b8a5f'], tulip: ['#6f9a58', '#8db56f'] }[green === 'gips' ? 'euk' : green];
  let greens = ''; const gn = 13;
  for (let i = 0; i < gn; i++) { const a = -78 + i * 156 / (gn - 1) + (r() - .5) * 8, L = 50 + r() * 20; const t = a * Math.PI / 180; const x = cx + Math.sin(t) * R * .78, y = cy - Math.cos(t) * ry * .74;
    greens += `<g transform="translate(${f(x)} ${f(y)})rotate(${f(a)})">${green === 'gips' && i % 2 ? gypSprig(70) : green === 'tamno' || green === 'tulip' ? bladeSprig(L + 12, ...G) : leafSprig(L, ...G)}</g>`; }
  const topY = cy - ry * .5, sway = f((r() - .5) * 14);
  const back = `<path d="M${cx - 22} ${tie}L${f(cx - gx - 14)} ${f(topY + 34)}Q${f(cx - gx * .8)} ${f(topY - 22)} ${f(cx - gx * .42)} ${f(topY - 6)}L${cx} ${f(topY - 40)}L${f(cx + gx * .46)} ${f(topY - 2)}Q${f(cx + gx * .84)} ${f(topY - 26)} ${f(cx + gx + 14)} ${f(topY + 30)}L${cx + 22} ${tie}Z" fill="${w3}"/><path d="M${cx - 20} ${tie}L${f(cx - gx - 2)} ${f(cy + 4)}L${f(cx - gx * .6)} ${f(topY + 14)}L${f(cx + gx * .64)} ${f(topY + 18)}L${f(cx + gx + 4)} ${f(cy + 8)}L${cx + 20} ${tie}Z" fill="${w2}"/>`;
  const lip = cy + ry * .5, low = cy + ry * .98;
  const front = `<path d="M${cx - 21} ${tie + 6}L${f(cx - gx + 2)} ${f(lip - 12)}Q${f(cx - gx * .55)} ${f(lip + 26)} ${f(cx + 26)} ${f(low + 14)}L${cx + 22} ${tie + 6}Z" fill="${w1}"/><path d="M${cx + 21} ${tie + 6}L${f(cx + gx + 2)} ${f(lip - 18)}Q${f(cx + gx * .5)} ${f(lip + 20)} ${f(cx - 34)} ${f(low + 24)}L${cx - 12} ${tie + 6}Z" fill="${w2}"/><path d="M${f(cx + gx + 2)} ${f(lip - 18)}Q${f(cx + gx * .5)} ${f(lip + 20)} ${f(cx - 34)} ${f(low + 24)}" fill="none" stroke="${w1}" stroke-width="3"/><path d="M${cx + 8} ${tie}L${f(cx + gx * .62)} ${f(lip + 28)}M${cx - 8} ${tie}L${f(cx - gx * .6)} ${f(lip + 30)}M${cx} ${tie}L${f(cx + 26)} ${f(low + 26)}" stroke="${w3}" stroke-width="1.500" opacity=".7" fill="none"/><path d="M${cx - 21} ${tie}L${cx - 62} 566Q${cx - 26} 552 ${cx - 4} 570Q${cx + 24} 554 ${cx + 58} 564L${cx + 21} ${tie}Z" fill="${w2}"/><path d="M${cx + 4} ${tie}L${cx - 4} 570Q${cx + 24} 554 ${cx + 58} 564L${cx + 21} ${tie}Z" fill="${w3}" opacity=".6"/>`;
  const bow = `<g transform="translate(${cx} ${tie + 4})rotate(${sway})"><path d="M-4 4C-14 34-30 52-34 84L-22 78L-14 88C-10 56 0 34 4 6ZM4 4C12 30 26 48 34 74L22 72L16 84C10 54 2 34-4 6Z" fill="${ribbon}"/><path d="M0 0C-14-24-50-30-54-10C-56 10-22 14 0 0ZM0 0C14-24 50-30 54-10C56 10 22 14 0 0Z" fill="${ribbon}"/><path d="M0 0C-16-14-36-18-42-9C-40 2-18 6 0 0ZM0 0C16-14 36-18 42-9C40 2 18 6 0 0Z" fill="#000" opacity=".22"/><rect x="-24" y="-6" width="48" height="12" rx="5" fill="${ribbon}"/><rect x="-9" y="-10" width="18" height="20" rx="6" fill="${ribbon}"/><path d="M-5-7Q0-9 5-7" stroke="#fff" stroke-width="1.500" opacity=".35" fill="none"/></g>`;
  const heads = P.map(p => { const x = f(cx + p.x), y = f(cy + p.y), s = f(p.s * 100) / 100; const rot = p.t === 'tulipan' ? f(p.x / R * 46) : f(p.rot); return `<ellipse cx="${x}" cy="${f(+y + 5)}" rx="${f(SIZE[p.t] * s * .98)}" ry="${f(SIZE[p.t] * s * .95)}" fill="#2a1a1f" opacity=".16"/><use href="#${ids[p.t + p.c]}" transform="translate(${x} ${y})rotate(${rot})scale(${s})"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs.join('')}<radialGradient id="v" cx=".38" cy=".25" r=".8"><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1a1f" stop-opacity=".2"/></radialGradient></defs>${bg ? `<rect width="${W}" height="${H}" fill="${bg}"/>` : ''}<ellipse cx="${cx}" cy="572" rx="96" ry="11" fill="#2a1a1f" opacity=".13"/>${back}<ellipse cx="${cx}" cy="${f(cy + 8)}" rx="${f(R * .92)}" ry="${f(ry * .94)}" fill="${G[0]}"/>${greens}${heads}<ellipse cx="${cx}" cy="${f(cy)}" rx="${f(R)}" ry="${f(ry)}" fill="url(#v)"/>${front}${bow}</svg>`;
}

// Draws the menu text over the original artwork.
// Text that still matches the printed menu is drawn with the menu's own lettering, at its exact printed position.
// Prices use the printed number shapes too. Only text changed in the admin uses the web fonts.

import { DIGITS } from './digits.js';

export const FONTS = {
  b: { css: '"Menu Bold"', w: 400, scale: 1.008, ls: 0 },
  l: { css: '"Menu Light"', w: 400, scale: 0.985, ls: -0.001 },
  h: { css: '"Menu Heading"', w: 400, scale: 1.07, ls: 0 },
  m: { css: '"Menu Humanist"', w: 400, scale: 0.985, ls: 0 },
  tb: { css: '"Menu Table Bold"', w: 400, scale: 1, ls: 0 },
  t: { css: '"Menu Table"', w: 400, scale: 1, ls: 0 },
  c: { css: '"Menu Contact"', w: 400, scale: 1, ls: 0 },
  tl: { css: '"Menu Table Label"', w: 400, scale: 1, ls: 0 },
};
export function useAdobe() {
  FONTS.b = { css: 'acumin-pro, "Menu Bold"', w: 600, scale: 1, ls: 0 };
  FONTS.l = { css: 'acumin-pro, "Menu Light"', w: 200, scale: 1, ls: 0 };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const same = (a, b) => String(a || '').replace(/\s+/g, ' ').trim() === String(b || '').replace(/\s+/g, ' ').trim();
const n2 = (v) => +v.toFixed(2);

let ctx;
function width(str, f, size) {
  ctx ??= document.createElement('canvas').getContext('2d');
  const F = FONTS[f];
  ctx.font = `${F.w} 100px ${F.css}`;
  return ((ctx.measureText(str).width / 100) * F.scale + F.ls * F.scale * str.length) * size;
}
function text(str, x, y, f, size, { fill = '#fff', anchor, max } = {}) {
  const F = FONTS[f];
  const w = max ? width(str, f, size) : 0;
  const fit = max && w > max ? ` textLength="${n2(max)}" lengthAdjust="spacingAndGlyphs"` : '';
  return `<text x="${n2(x)}" y="${n2(y)}" font-size="${n2(size * F.scale)}" font-weight="${F.w}" fill="${fill}" style='font-family:${F.css};letter-spacing:${F.ls}em'${anchor ? ` text-anchor="${anchor}"` : ''}${fit}>${esc(str)}</text>`;
}
// Prices are drawn with the printed menu's own number shapes and spacing.
function price(str, x, y, size, max = Infinity, track = 0) {
  const { g, a, k } = DIGITS;
  let at = 0, o = '';
  const c = [...str];
  if (c.some((q) => !g[q])) return text(str, x, y, 'b', size, { max });
  c.forEach((q, i) => {
    o += `<path transform="translate(${+at.toFixed(4)} 0)" d="${g[q]}"/>`;
    at += (k[q + c[i + 1]] ?? a[q]) + track;
  });
  const fit = Math.min(1, max / (at * size));
  return `<g fill="#fff" transform="matrix(${+(size * fit).toFixed(3)} 0 0 ${-n2(size)} ${n2(x)} ${n2(y)})">${o}</g>`;
}
function wrap(str, f, size, max) {
  const out = [];
  let line = '';
  for (const w of str.split(/\s+/)) {
    const t = line ? line + ' ' + w : w;
    if (line && width(t, f, size) > max) { out.push(line); line = w; } else line = t;
  }
  return line ? [...out, line] : out;
}
// A longer description gets slightly smaller letters before it is cut.
function block(str, x, y, f, size, pitch, max, room) {
  room = Math.max(1, room);
  let k = 1, lines = wrap(str, f, size, max);
  while (lines.length > room && k > 0.72) { k -= 0.04; lines = wrap(str, f, size * k, max); }
  if (lines.length > room) { lines = lines.slice(0, room); lines[room - 1] += '…'; }
  return lines.map((l, i) => text(l, x, y + i * pitch * k, f, size * k, { max: max + 2 })).join('');
}

const run = (r, id, fill) => {
  const sx = n2(r.s * (r.sx || 1)), sy = n2(r.s);
  return `<g${fill ? ` fill="${fill}"` : ''}>` + r.g.map(([g, x]) => `<use href="#${id}${g}" transform="matrix(${sx} 0 0 ${-sy} ${x} ${r.y})"/>`).join('') + '</g>';
};

export function money(n, slot, style, suffix = 'RWF', second = false) {
  const comma = style === 'comma' || (style !== 'plain' && (slot ? (second ? slot.comma2 : slot.comma) : 1));
  return (comma ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : String(n)) + (slot ? slot.suf || '' : suffix);
}

const YELLOW = '#f9d701';
const say = (it) => esc([it.name, it.price != null ? `${it.price} RWF` : '', it.price2 != null ? `${it.price2} RWF` : '', it.desc].filter(Boolean).join(', '));
const group = (it, inner, box) =>
  `<g role="listitem" data-id="${esc(it.id)}" aria-label="${say(it)}">${inner}${it.photo && box ? `<rect class="hit" role="button" tabindex="0" aria-label="See a photo of ${esc(it.name)}" data-item="${esc(it.id)}" x="${n2(box[0])}" y="${n2(box[1])}" width="${n2(box[2])}" height="${n2(box[3])}"/>` : ''}</g>`;

function listItem(it, s, p, id, style) {
  const N = s.n, y = N ? N.y : s.y, size = N ? N.s : s.s, x0 = N ? N.g[0][1] : s.nx;
  let o = '';
  if (s.kind === 'note') {
    o += same(it.name, s.name) ? run(N, id) : text(it.name, s.cx, y, 'b', size, { anchor: 'middle' });
  } else if (same(it.name, s.name)) {
    o += N ? run(N, id) + run(s.l, id) : `<path d="${s.ns.join('')}${s.ldots.map((d) => d[1]).join('')}"/>`;
  } else {
    const max = s.px - x0 - 8, end = x0 + Math.min(max, width(it.name, 'b', size)) + 0.6;
    o += text(it.name, x0, y, 'b', size, { max });
    // keep the printed dots, and add or drop some so they start right after the new name
    if (N) {
      const L = s.l.g, pitch = L[1][1] - L[0][1], g = L.filter(([, x]) => x > end);
      for (let x = L[0][1] - pitch; x > end; x -= pitch) g.unshift([L[0][0], n2(x)]);
      o += run({ ...s.l, g }, id);
    } else {
      const D = s.ldots, pitch = D[1][0] - D[0][0];
      o += `<path d="${D.filter(([x]) => x > end).map((d) => d[1]).join('')}"/>`;
      for (let i = 1, x = D[0][0] - pitch; x > end; i++, x -= pitch) o += `<path transform="translate(${n2(-i * pitch)} 0)" d="${D[0][1]}"/>`;
    }
  }
  // Two beers share a line: the left price stops before the next name.
  const beside = Object.values(p.slots).find((q) => q !== s && Math.abs(q.y - s.y) < 1 && q.nx > s.px);
  if (it.price != null && s.kind !== 'note') o += price(money(it.price, s, style), s.px, y, size, (beside ? beside.nx - 3 : p.maxX + 6) - s.px, s.tr);
  if (same(it.desc, s.desc)) {
    for (const r of s.d) o += run(r, id);
  } else if (it.desc) {
    const d0 = s.d[0], f = d0?.f === 'M' ? 'm' : 'l';
    o += block(it.desc, d0 ? d0.x : x0, y + (s.lf || 12.6), f, d0 ? d0.s : size, s.lp || 12.9, p.maxX - x0 - 4, s.room);
  }
  return group(it, o, [x0 - 6, y - size, p.maxX - x0 + 6, size + 6 + (it.desc ? (s.d.length || 1) * (s.lp || 12.9) : 0)]);
}

function tableRow(it, s, style, showLabel, cat, catName) {
  const f = s.bold ? 'tb' : 't', shape = (a) => a.length ? `<path d="${a.join('')}"/>` : '';
  let o = '';
  if (showLabel && s.ts.length) o += same(cat.name, catName) ? shape(s.ts) : text(cat.name, s.tx, s.y, s.bold ? 'tl' : 't', s.bold ? 15.2 : s.s, { max: s.bold ? 63 : 84 });
  if (it) {
    if (same(it.name, s.name)) o += shape(s.ns);
    else {
      const max = s.bold ? 119 : 128, L = wrap(it.name, f, s.s, max).slice(0, 2);
      o += L.map((l, i) => text(l, s.nx, s.y + (L.length > 1 ? i * 10 - 4.6 : 0), f, s.s, { max })).join('');
    }
    o += same(it.measure, s.measure) ? shape(s.ms) : text(it.measure, s.mx, s.y, f, s.s, { max: s.bold ? 53 : 47 });
    if (it.price != null) o += text(money(it.price, s, style), s.rx[0], s.y, f, s.s, { anchor: 'end', max: 60 });
    if (it.price2 != null) o += text(money(it.price2, s, style, '', true), s.rx[1], s.y, f, s.s, { anchor: 'end', max: 58 });
    o = group(it, o, [s.tx, s.y - 14, 385, 20]);
  }
  return `<g fill="${s.fill}">${o}</g>`;
}

export function drawPage(p, menu, layout) {
  const id = `g${p.n}_`, cats = new Map(menu.cats.map((c) => [c.id, c])), was = new Map(layout.cats.map((c) => [c.id, c.name]));
  const at = new Map(menu.items.filter((i) => i.slot).map((i) => [i.slot, i]));
  let o = '<defs>' + Object.entries(p.glyphs).map(([k, d]) => `<path id="${id}${k}" d="${d}"/>`).join('');
  if (p.clip) o += `<clipPath id="${id}clip"><rect width="${p.maxX}" height="${p.h}"/></clipPath>`;
  o += '</defs>';
  for (const [cid, h] of Object.entries(p.heads)) {
    const c = cats.get(cid);
    if (!c) continue;
    o += `<g role="heading" aria-level="2" aria-label="${esc(c.name)}" fill="${YELLOW}">`;
    if (same(c.name, h.name)) o += h.runs ? h.runs.map((r) => run(r, id)).join('') : `<path d="${h.shapes.join('')}"/>`;
    else {
      const w = width(c.name, 'h', h.s), mid = (h.x0 + h.x1) / 2, room = Math.min(mid - 40, p.maxX - mid) * 2;
      o += text(c.name, mid, h.y, 'h', h.s * Math.min(1, room / w), { fill: YELLOW, anchor: 'middle' });
    }
    o += '</g>';
  }
  // phone, email and website on the cover pages
  if (p.contact) {
    const c = p.contact, now = menu.contact || {};
    const max = { phone: c.email.x - c.phone.x - c.phone.s * 1.95, email: c.web.x - c.email.x - c.email.s * 1.95, web: p.w - c.web.x - 14 };
    for (const k of ['phone', 'email', 'web']) {
      const v = now[k] ?? c[k].text;
      o += `<g role="listitem" aria-label="${esc(v)}">${same(v, c[k].text) ? run(c[k], id) : text(v, c[k].x, c[k].y, 'c', c[k].s, { max: max[k] })}</g>`;
    }
  }
  const slots = Object.entries(p.slots);
  const labelled = new Set(slots.filter(([k, s]) => s.kind === 'table' && s.ts.length && at.has(k)).map(([, s]) => s.cat));
  const alive = new Set(slots.filter(([k]) => at.has(k)).map(([, s]) => s.cat));
  for (const [k, s] of slots) {
    const it = at.get(k), c = cats.get(s.cat);
    if (!c) continue;
    if (s.kind === 'table') {
      // the group's name stays while the group still has drinks, even if its first drink is hidden
      const label = !!it || (alive.has(s.cat) && !labelled.has(s.cat) && s.ts.length > 0);
      if (label && !it) labelled.add(s.cat);
      if (it || label) o += tableRow(it, s, menu.style, label, c, was.get(s.cat));
    } else if (it) o += listItem(it, s, p, id, menu.style);
  }
  return `<svg viewBox="0 0 ${p.w} ${p.h}" fill="#fff" role="list" aria-label="Menu page ${p.n}"><g${p.clip ? ` clip-path="url(#${id}clip)"` : ''}>${o}</g></svg>`;
}

// ---------- continuation pages for items that have no printed position
const DOT = 'M0 0h1.45v-1.82h-1.45Z';
const LIST = {
  food: { art: 'p03', w: 496.063, h: 765.354, x: 82, px: 345, mid: 236, top: 38, end: 672, size: 10.95, head: 20.8, maxX: 420 },
  drinks: { art: 'p21', w: 481.89, h: 765.354, x: 100, px: 338, mid: 238, top: 100, end: 640, size: 10.6, head: 24.3, maxX: 402 },
};
const COLS = [42, 121, 247, 305, 375, 440];

export function planPages(menu, layout) {
  const extra = new Map(), out = [];
  for (const it of menu.items) if (!it.slot) (extra.get(it.cat) || extra.set(it.cat, []).get(it.cat)).push(it);
  const after = new Map(), near = { food: 11, drinks: 24 };
  for (const c of menu.cats) {
    // A section with no printed page follows the section before it.
    const own = layout.pages.filter((p) => p.cats.includes(c.id)).at(-1);
    const n = near[c.section] = own ? own.n : near[c.section];
    if (!extra.has(c.id)) continue;
    (after.get(n) || after.set(n, []).get(n)).push(c);
  }
  // A short list waits for the next one, so that two of them share a page.
  const tall = (cs, sec) => cs.reduce((h, c) => h + 38 + extra.get(c.id).reduce((k, it) => k + 25 + (it.desc ? 12.9 * Math.ceil(it.desc.length / 62) : 0), 0), 0) / (LIST[sec].end - LIST[sec].top);
  for (const p of layout.pages) {
    const mine = (after.get(p.n) || []).filter((c) => c.layout === 'list'), next = layout.pages.find((q) => q.n === p.n + 1 && q.section === p.section && (after.get(q.n) || []).some((c) => c.layout === 'list'));
    if (!mine.length || !next) continue;
    const then = after.get(next.n).filter((c) => c.layout === 'list');
    if (tall([...mine, ...then], p.section) <= 1) {
      after.set(p.n, after.get(p.n).filter((c) => c.layout !== 'list'));
      after.set(next.n, [...mine, ...after.get(next.n)]);
    }
  }
  for (const p of layout.pages) {
    out.push({ kind: 'printed', key: 'p' + p.n, art: 'p' + String(p.n).padStart(2, '0'), ...p });
    const cs = after.get(p.n) || [];
    for (const kind of ['list', 'table']) {
      const mine = cs.filter((c) => c.layout === kind);
      if (mine.length) (kind === 'list' ? listPages : tablePages)(mine, extra, menu, p.section).forEach((q, i) => out.push({ ...q, kind: 'extra', key: `p${p.n}-${kind}${i + 1}`, section: p.section }));
    }
  }
  return out;
}
function listPages(cats, extra, menu, section) {
  const G = LIST[section], pages = [];
  let o, y, on;
  const open = () => { o = ''; y = G.top; on = new Set(); };
  const close = () => pages.push({ cats: [...on], art: G.art, w: G.w, h: G.h, svg: `<svg viewBox="0 0 ${G.w} ${G.h}" fill="#fff" role="list">${o}</svg>` });
  const head = (c) => { on.add(c.id); o += `<g role="heading" aria-level="2" aria-label="${esc(c.name)}">${text(c.name, G.mid, y, 'h', G.head, { fill: YELLOW, anchor: 'middle' })}</g>`; y += 24; };
  open();
  for (const c of cats) {
    if (y > G.top) y += 14;
    if (y > G.end - 60) { close(); open(); }
    head(c);
    for (const it of extra.get(c.id)) {
      const D = it.desc ? wrap(it.desc, 'l', G.size, G.maxX - G.x - 4) : [];
      if (y + D.length * 12.9 > G.end) { close(); open(); head(c); }
      const max = G.px - G.x - 8, end = G.x + Math.min(max, width(it.name, 'b', G.size)) + 0.6;
      let s = text(it.name, G.x, y, 'b', G.size, { max }), dots = '';
      for (let x = G.px - 2.6; x > end; x -= 2.56) dots += `<use href="#dot" x="${n2(x)}" y="${n2(y)}"/>`;
      s += `<defs><path id="dot" d="${DOT}"/></defs>${dots}`;
      if (it.price != null) s += price(money(it.price, null, menu.style), G.px, y, G.size);
      s += D.map((l, i) => text(l, G.x, y + 12.6 + i * 12.9, 'l', G.size)).join('');
      o += group(it, s, [G.x - 6, y - 11, G.maxX - G.x + 6, 17 + D.length * 12.9]);
      y += D.length * 12.9 + 25;
    }
  }
  close();
  return pages;
}
function tablePages(cats, extra, menu) {
  const rows = cats.flatMap((c) => extra.get(c.id).map((it) => [c, it])), pages = [], w = 481.89, h = 765.354, H = 20.45, Y = 82;
  for (let a = 0; a < rows.length; a += 24) {
    const part = rows.slice(a, a + 24), bottom = Y + part.length * H;
    let o = '<g stroke="#fff" stroke-width="1.4" stroke-linecap="square">';
    for (let i = 0; i <= part.length; i++) o += `<path d="M${COLS[0]} ${n2(Y + i * H)}H${COLS[5]}"/>`;
    for (const x of COLS) o += `<path d="M${x} ${Y}V${n2(bottom)}"/>`;
    o += '</g><g fill="#efecee">';
    part.forEach(([c, it], i) => {
      const y = Y + i * H + 13.6;
      o += group(it, text(c.name, 54, y, 'tl', 15.2, { max: 63 }) + text(it.name, 123, y, 'tb', 10.28, { max: 121 }) + text(it.measure, 250, y, 'tb', 10.28, { max: 52 })
        + (it.price != null ? text(money(it.price, null, menu.style, ''), 372, y, 'tb', 10.28, { anchor: 'end' }) : '')
        + (it.price2 != null ? text(money(it.price2, null, menu.style, ''), 432, y, 'tb', 10.28, { anchor: 'end' }) : ''), [42, y - 14, 398, 20]);
    });
    pages.push({ cats: [...new Set(part.map(([c]) => c.id))], art: 'blank-table', w, h, svg: `<svg viewBox="0 0 ${w} ${h}" role="list">${o}</g></svg>` });
  }
  return pages;
}

export const fontsReady = () => Promise.race([
  Promise.all(Object.values(FONTS).map((f) => document.fonts.load(`${f.w} 16px ${f.css}`, 'A5'))),
  new Promise((r) => setTimeout(r, 3000)),
]);

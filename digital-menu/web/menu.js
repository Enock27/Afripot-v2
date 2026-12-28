import gsap from 'gsap';
import { drawPage, planPages, fontsReady, useAdobe, money } from './render.js';
import { Book, calm } from './book.js';
import { index, search } from './find.js';

const $ = (s, el = document) => el.querySelector(s);
const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const icon = (id) => { const t = document.createElement('template'); t.innerHTML = `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`; return t.content.firstChild; };
const json = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const body = document.body, home = $('#home'), shell = $('#book'), groups = $('.groups'), pill = $('.pill'), panel = $('#panel'), dock = $('.dock'), finder = $('#finder'), dish = $('#dish');

const pageData = new Map();
const load = (n) => pageData.get(n) || pageData.set(n, json(`/data/p${String(n).padStart(2, '0')}.json?v=2`).catch((e) => { pageData.delete(n); throw e; })).get(n);

let layout, menu, plan, list, book;

async function fetchMenu() {
  const m = await json('/api/menu');
  store.set('menu', m);
  return m;
}

// ---------- pages
const pages = new Map();
function newPage(p, eager) {
  const el = make('section', { className: 'page' });
  el.innerHTML = `<img src="/art/${p.art}-900.webp?v=2" srcset="/art/${p.art}-900.webp?v=2 900w, /art/${p.art}-1200.webp?v=2 1200w, /art/${p.art}-1800.webp?v=2 1800w" sizes="${eager || '100vw'}" alt="" decoding="async" draggable="false">`;
  el.plan = p;
  return el;
}
function page(p) {
  let el = pages.get(p.key);
  if (!el) {
    el = newPage(p);
    el.append(make('i', { className: 'fold' }), make('i', { className: 'shade' }));
    pages.set(p.key, el);
  }
  el.plan = p;
  return el;
}
async function draw(el) {
  const p = el.plan;
  if (el.drawn === menu) return;
  el.drawn = menu;
  const m = menu;
  const cats = m.cats.filter((c) => p.cats?.includes(c.id)).map((c) => c.name).join(', ');
  el.setAttribute('aria-label', cats || (p.section === 'food' ? 'Food menu' : 'Drinks menu'));
  try {
    const html = p.svg || (p.has ? drawPage(await load(p.n), m, layout) : '');
    if (el.drawn !== m) return;
    $(':scope > svg', el)?.remove();
    if (html) el.firstElementChild.insertAdjacentHTML('afterend', html);
  } catch (e) { el.drawn = null; console.error(e); }
}

// ---------- what is open now
const sectionOf = () => book.open()[0]?.section || 'food';
const shown = (i) => new Set(book.open(i).flatMap((p) => p.cats || []));
const pageOf = (cat) => plan.find((p) => p.cats?.includes(cat));
const holds = (p, it) => (it.slot ? p.kind === 'printed' && p.slots?.has(it.slot) : p.kind === 'extra' && p.svg.includes(`data-id="${CSS.escape(it.id)}"`));

function changed(i) {
  const open = book.open(i), sec = open[0].section, cats = shown(i);
  if (body.dataset.book !== sec || !groups.dataset.for) { body.dataset.book = sec; fillGroups(sec); }
  const on = menu.cats.filter((c) => c.section === sec && cats.has(c.id));
  if (!cats.has(want)) want = '';
  // A page can hold sections of two groups: the one the customer chose wins, then the one with most sections here.
  const count = (g) => on.filter((c) => groupOf(c) === g.id).length;
  const now = want ? groupOf(on.find((c) => c.id === want)) : on.length ? [...GROUPS[sec]].sort((a, b) => count(b) - count(a))[0].id : '';
  movePill(now);
  for (const b of panel.querySelectorAll('[data-cat]')) cats.has(b.dataset.cat) ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current');
  const mine = plan.filter((p) => p.section === sec), last = mine.indexOf(open.at(-1)) + 1;
  gsap.to('.progress', { scaleX: last / mine.length, duration: calm() ? 0 : .5, ease: 'power2.out' });
  $('.prev').disabled = (i ?? book.at) === 0;
  $('.next').disabled = (i ?? book.at) === book.views.length - 1;
  if (i !== undefined && !calm()) return; // still turning: the rest waits until the page has landed
  const names = on.map((c) => c.name).join(', ');
  $('#say').textContent = names || (sec === 'food' ? 'Food menu cover' : 'Drinks menu cover');
  history.replaceState(history.state, '', '#' + (want || on[0]?.id || sec));
}
// The sections in a few groups that always fit on the bar. A section the owner adds later goes to the last group (food) or by its kind (drinks).
const GROUPS = {
  food: [
    { id: 'starters', name: 'Starters', full: 'Breakfast & starters', cats: ['break-fast', 'starters-soupes', 'salad-bar'] },
    { id: 'mains', name: 'Mains', full: 'Main dishes', cats: ['main-courses', 'grills-bbq', 'specialities', 'asian-dishes', 'sizzling', 'noodles'] },
    { id: 'fast', name: 'Burgers', full: 'Pizza & burgers', cats: ['pizza', 'burgers', 'sandwiches', 'wraps', 'pasta'] },
    { id: 'local', name: 'Local', full: 'Local food', cats: ['luwombo', 'boilo', 'ugali', 'veg-plates', 'boilo-2', 'gnut-box', 'accompagnements'] },
    { id: 'more', name: 'More', full: 'Snacks & more', cats: ['snacks', 'bakery', 'kids-menu', 'extras', 'reservation'] },
  ],
  drinks: [
    { id: 'coffee', name: 'Coffee', full: 'Coffee', cats: ['coffee', 'flavored-coffee', 'special-coffees', 'speciality-coffee', 'iced-coffee', 'blended-coffees'] },
    { id: 'tea', name: 'Tea', full: 'Tea', cats: ['tea', 'iced-tea', 'fruits-tea', 'iced-fruits-tea'] },
    { id: 'cold', name: 'Juices', full: 'Juices & soft drinks', cats: ['fresh-juices', 'smoothies', 'milk-shakes', 'mojito', 'soft-drinks'] },
    { id: 'bar', name: 'Bar', full: 'Beer & spirits', cats: ['beers', 'cocktail', 'whiskey', 'gin', 'vodka', 'tequila', 'cognac', 'liquors', 'liquor'] },
    { id: 'wine', name: 'Wine', full: 'Wine & champagne', cats: ['champagne', 'sparkling-wine', 'red-wines', 'white-wines', 'wines', 'wine-glasses'] },
  ],
};
const groupOf = (c) => (GROUPS[c.section].find((g) => g.cats.includes(c.id)) || GROUPS[c.section].find((g) => g.id === (c.section === 'food' ? 'more' : c.layout === 'table' ? 'bar' : 'cold'))).id;
const inGroup = (sec, id) => {
  const g = GROUPS[sec].find((k) => k.id === id), at = (c) => { const i = g.cats.indexOf(c.id); return i < 0 ? 99 : i; };
  return menu.cats.filter((c) => c.section === sec && groupOf(c) === id && pageOf(c.id)).sort((a, b) => at(a) - at(b));
};
const plain = (n) => (n === n.toUpperCase() ? n[0] + n.slice(1).toLowerCase() : n);
let want = '', opened = '';

function fillGroups(sec) {
  groups.dataset.for = sec;
  closePanel(true);
  groups.replaceChildren(pill, ...GROUPS[sec].filter((g) => inGroup(sec, g.id).length).map((g) => {
    const b = make('button', { type: 'button', onclick: () => (opened === g.id ? closePanel() : openPanel(sec, g.id)) }, icon(g.id), make('span', { className: 'short', textContent: g.name }), make('span', { className: 'long', textContent: g.full }));
    b.dataset.group = g.id;
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'panel');
    return b;
  }));
  for (const b of document.querySelectorAll('.books button')) b.setAttribute('aria-pressed', b.dataset.to === sec);
  gsap.set(pill, { opacity: 0 });
}
function movePill(id) {
  const b = id && groups.querySelector(`[data-group="${id}"]`);
  for (const k of groups.querySelectorAll('button')) k === b ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current');
  if (!b) { gsap.to(pill, { opacity: 0, duration: .2 }); return; }
  const first = +gsap.getProperty(pill, 'opacity') < .05;
  gsap.to(pill, { x: b.offsetLeft, width: b.offsetWidth, opacity: 1, duration: first || calm() ? 0 : .5, ease: 'power3.out', overwrite: true });
}

// The bar itself grows upwards and shows the sections of one group.
function openPanel(sec, id) {
  const g = GROUPS[sec].find((k) => k.id === id), other = sec === 'food' ? 'drinks' : 'food', cats = shown(), seen = new Set(), inner = $('.inner', panel);
  const from = opened ? panel.offsetHeight : 0;
  inner.replaceChildren(
    make('div', { className: 'top' }, make('h2', { textContent: g.full }), make('button', { type: 'button', className: 'swap', textContent: other === 'food' ? 'Food menu' : 'Drinks menu', onclick: () => { closePanel(); toCover(other); } })),
    make('div', { className: 'tiles' }, ...inGroup(sec, id).map((c) => {
      const own = menu.items.filter((i) => i.cat === c.id && i.slot !== 'p11-13'), key = c.name.toLowerCase().replace(/s$/, '');
      // two sections can share a name (Boilo): the second one also says what is in it
      const name = plain(c.name) + (seen.has(key) && own.length ? `: ${own[0].name.trim().toLowerCase()}` : '');
      seen.add(key);
      const b = make('button', { type: 'button', onclick: () => { closePanel(); toSection(c.id); } }, make('b', { textContent: name }), make('small', { textContent: own.length, ariaLabel: `${own.length} ${sec === 'food' ? 'dishes' : 'drinks'}` }));
      b.dataset.cat = c.id;
      if (cats.has(c.id)) b.setAttribute('aria-current', 'true');
      return b;
    })));
  opened = id;
  panel.hidden = false;
  dock.classList.add('open');
  for (const b of groups.querySelectorAll('button')) b.setAttribute('aria-expanded', b.dataset.group === id);
  gsap.killTweensOf([panel, '.veil']);
  gsap.to('.veil', { autoAlpha: 1, duration: calm() ? 0 : .25 });
  gsap.set(panel, { height: 'auto' });
  if (calm()) return;
  gsap.from(panel, { height: from, duration: .42, ease: 'expo.out', clearProps: 'height' });
  gsap.from(inner.querySelectorAll('.top, .tiles button'), { opacity: 0, y: 12, duration: .3, stagger: { amount: .1 }, ease: 'power3.out', clearProps: 'all' });
}
function closePanel(now) {
  if (!opened) return;
  opened = '';
  dock.classList.remove('open');
  for (const b of groups.querySelectorAll('button')) b.setAttribute('aria-expanded', 'false');
  gsap.killTweensOf([panel, '.veil']);
  const still = now === true || calm();
  gsap.to('.veil', { autoAlpha: 0, duration: still ? 0 : .2 });
  if (still) { panel.hidden = true; gsap.set(panel, { clearProps: 'height' }); return; }
  gsap.to(panel, { height: 0, duration: .24, ease: 'power3.inOut', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height' }); } });
}

const viewOf = (p) => book.find(p.key);
const toCover = (sec) => book.go(viewOf(plan.find((p) => p.section === sec)));
async function toSection(id) {
  const p = pageOf(id);
  if (!p) return;
  want = id;
  if (shown().has(id) && book.open().includes(p)) changed(); else await book.go(viewOf(p));
  history.replaceState(history.state, '', '#' + id);
  const el = pages.get(p.key), name = menu.cats.find((c) => c.id === id).name;
  const head = [...el.querySelectorAll('[role=heading]')].find((h) => h.getAttribute('aria-label') === name);
  const rows = menu.items.filter((i) => i.cat === id).map((i) => el.querySelector(`[data-id="${CSS.escape(i.id)}"]`)).filter(Boolean);
  mark(el, head ? [head] : rows);
}
async function toItem(it) {
  const p = plan.find((q) => holds(q, it)) || pageOf(it.cat);
  if (!p) return;
  if (body.dataset.view === 'home') await enter(p.section, p); else await book.go(viewOf(p));
  const el = pages.get(p.key);
  await draw(el);
  mark(el, [el.querySelector(`[data-id="${CSS.escape(it.id)}"]`)].filter(Boolean), 2.6);
}
function mark(el, parts, hold = .9) {
  document.querySelectorAll('.mark').forEach((m) => m.remove());
  if (!parts.length) return;
  const P = el.getBoundingClientRect(), r = parts.map((x) => x.getBoundingClientRect());
  const x = Math.min(...r.map((q) => q.left)) - P.left - 9, y = Math.min(...r.map((q) => q.top)) - P.top - 6;
  const m = make('i', { className: 'mark' });
  Object.assign(m.style, { left: `${x}px`, top: `${y}px`, width: `${Math.max(...r.map((q) => q.right)) - P.left - x + 9}px`, height: `${Math.max(...r.map((q) => q.bottom)) - P.top - y + 6}px` });
  el.append(m);
  const S = book.stage;
  if (S.classList.contains('scroll')) S.scrollTo({ top: Math.max(0, y - S.clientHeight / 3), behavior: calm() ? 'auto' : 'smooth' });
  gsap.timeline({ onComplete: () => m.remove() }).from(m, { opacity: 0, scale: calm() ? 1 : 1.04, duration: .22, ease: 'power3.out' }).to(m, { opacity: 0, duration: .4, delay: hold });
}

// ---------- first screen and opening a booklet
function fillHome() {
  for (const a of document.querySelectorAll('.cover')) {
    const p = plan.find((q) => q.section === a.dataset.book), front = $('.front', a);
    let el = front.firstElementChild;
    if (!el) front.append((el = newPage(p, 'min(43vw, 330px)')));
    el.plan = p;
    draw(el);
    const own = new Set(menu.cats.filter((c) => c.section === a.dataset.book).map((c) => c.id));
    const n = menu.items.filter((i) => own.has(i.cat) && i.slot !== 'p11-13').length;
    $('small', a).textContent = a.dataset.book === 'food' ? `${n} dishes` : `${n} drinks`;
  }
}
function view(v) {
  body.dataset.view = v;
  shell.hidden = v !== 'book';
  home.inert = v !== 'home';
}
async function enter(sec, target) {
  const cover = plan.find((p) => p.section === sec), front = $(`.cover[data-book="${sec}"] .front`), a = front.getBoundingClientRect();
  if (body.dataset.view === 'book') return;
  body.dataset.book = sec;
  history.pushState({ book: true }, '', '#' + sec);
  view('book');
  groups.dataset.for = '';
  book.zoom = false;
  book.fit();
  book.arrange(cover.key);
  changed();
  // phones open on the first dishes; wide screens show the inside cover beside them
  const first = target || plan.find((p) => p.section === sec && p.cats?.length);
  if (calm()) { home.hidden = true; if (first) await book.go(viewOf(first)); hint(); return; }
  await draw(pages.get(cover.key));
  const el = pages.get(cover.key), b = el.getBoundingClientRect();
  front.style.visibility = 'hidden';
  gsap.to(home, { opacity: 0, duration: .25, ease: 'power2.out', onComplete: () => { home.hidden = true; front.style.visibility = ''; } });
  gsap.from('.dock', { y: 90, duration: .5, ease: 'power3.out', delay: .15, clearProps: 'transform' });
  gsap.from('.arrow', { opacity: 0, duration: .3, delay: .4, clearProps: 'opacity' });
  await gsap.from(el, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.width / b.width, rotation: sec === 'food' ? -2.2 : 2.2, transformOrigin: '50% 50%', duration: .46, ease: 'power3.inOut', clearProps: 'transform,transformOrigin' });
  if (first && body.dataset.view === 'book') await book.go(viewOf(first), .8);
  hint();
}
function leave() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  closePanel(true);
  book.finish();
  home.hidden = false;
  view('home');
  if (calm()) { gsap.set(home, { opacity: 1 }); return; }
  gsap.killTweensOf(home);
  gsap.fromTo(home, { opacity: 0 }, { opacity: 1, duration: .3, ease: 'power2.out' });
  gsap.from('.booklet', { scale: 1.06, duration: .45, ease: 'power3.out', clearProps: 'transform' });
}
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) { if (body.dataset.view === 'book') leave(); return; }
  const p = pageOf(id) || plan.find((q) => q.section === id);
  if (!p) return;
  want = pageOf(id) ? id : '';
  if (body.dataset.view === 'book') { closePanel(); book.go(viewOf(p)); return; }
  home.hidden = true;
  body.dataset.book = p.section;
  view('book');
  book.fit();
  book.arrange(p.key);
  changed();
}
function hint() {
  if (store.get('hinted')) return;
  store.set('hinted', 1);
  const h = $('.hint'), touch = matchMedia('(pointer: coarse)').matches;
  h.textContent = touch ? 'Swipe to turn the page. Tap a dish to read it larger.' : 'Use the arrows or drag to turn the page. Click a dish to read it larger.';
  h.hidden = false;
  const t = gsap.timeline({ onComplete: () => { h.hidden = true; } });
  addEventListener('pointerdown', () => { if (t.time() < 4.8) t.time(4.8); }, { once: true });
  t.fromTo(h, { opacity: 0, y: calm() ? 0 : 12 }, { opacity: 1, y: 0, duration: .3, ease: 'power3.out' }).to(h, { opacity: 0, duration: .3, delay: 4.5 });
}

// ---------- sheets
function openSheet(d) {
  d.showModal();
  if (calm()) return;
  const wide = innerWidth >= 700;
  gsap.fromTo(d, wide ? { opacity: 0, scale: .97, y: 10 } : { yPercent: 100 }, { opacity: 1, scale: 1, y: 0, yPercent: 0, duration: wide ? .26 : .42, ease: wide ? 'power3.out' : 'expo.out', clearProps: 'transform,opacity' });
  gsap.fromTo(d, { '--dim': 0 }, { '--dim': 1, duration: .25 });
}
function closeSheet(d) {
  if (!d.open || calm()) { d.close(); return Promise.resolve(); }
  const wide = innerWidth >= 700;
  gsap.to(d, { '--dim': 0, duration: .2 });
  return new Promise((r) => gsap.to(d, { ...(wide ? { opacity: 0, scale: .98 } : { yPercent: 100 }), duration: wide ? .16 : .24, ease: 'power2.out', onComplete: () => { d.close(); gsap.set(d, { clearProps: 'all' }); r(); } }));
}
for (const d of [finder, dish]) {
  d.addEventListener('cancel', (e) => { e.preventDefault(); closeSheet(d); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.close')) closeSheet(d); });
}

const cost = (n) => money(n, null, menu.style === 'plain' ? 'plain' : 'comma', '');
const input = $('input', finder);
function openFinder(typing) {
  input.value = '';
  results();
  openSheet(finder);
  $('.body', finder).scrollTop = 0;
  if (typing) input.focus(); else input.blur();
}
function sections() {
  return ['food', 'drinks'].map((s) => make('div', { className: 'group' }, make('h2', { textContent: s === 'food' ? 'Food' : 'Drinks' }),
    make('ul', {}, ...menu.cats.filter((c) => c.section === s && pageOf(c.id)).map((c) => make('li', {}, make('button', {
      type: 'button', textContent: c.name,
      onclick: async () => { await closeSheet(finder); if (body.dataset.view === 'home') await enter(s, pageOf(c.id)); toSection(c.id); },
    }))))));
}
function results() {
  const q = input.value.trim(), out = $('.body', finder), say = $('.count', finder);
  if (!q) { out.replaceChildren(...sections()); say.textContent = ''; return; }
  const found = search(list, q).slice(0, 60);
  say.textContent = found.length ? `${found.length} found` : 'Nothing found';
  if (!found.length) { out.replaceChildren(make('p', { className: 'none', textContent: `Nothing matches “${q}”. Try a shorter word, or pick a section.` }), ...sections()); return; }
  out.replaceChildren(make('ul', { className: 'found' }, ...found.map(({ it, cat }) => make('li', {}, make('button', { type: 'button', onclick: async () => { await closeSheet(finder); toItem(it); } },
    make('b', { textContent: it.name }),
    make('span', { className: 'cost', textContent: it.price != null && it.price2 != null ? `${units(it)[0]} ${cost(it.price)}\nBottle ${cost(it.price2)}` : [part(it), ...[it.price, it.price2].filter((n) => n != null).map(cost)].filter(Boolean).join(' ') }),
    make('small', { textContent: [cat.name, it.desc].filter(Boolean).join(': ') }))))));
  out.scrollTop = 0;
}
input.addEventListener('input', results);
$('form', finder).addEventListener('submit', (e) => { e.preventDefault(); $('.found button', finder)?.click(); });

// What the two prices of a drinks table are for: one shot (or glass), and the whole bottle.
// A line can also be a part of a bottle, a double shot, a glass or a pitcher; then its size is the label.
const PART = { '1/2 bottle': 'Half bottle', '1/4 bottle': 'Quarter bottle', '1/8 bottle': '1/8 bottle', '2 shots': '2 shots', '1 shot': '1 shot', '1 glass': '1 glass', '1 pitcher': '1 pitcher' };
const part = (it) => PART[it.measure];
const units = (it) => part(it) ? [part(it), part(it)] : [/glass/i.test(it.measure) ? '1 glass' : /shot/i.test(it.measure) ? '1 shot' : 'Price', it.cat === 'wine-glasses' ? 'Price' : 'Whole bottle'];
function openDish(it) {
  const c = menu.cats.find((k) => k.id === it.cat), table = c?.layout === 'table';
  const [one, whole] = table ? units(it) : ['Price', ''];
  const prices = [[one, it.price], [whole, it.price2]].filter(([, n]) => n != null);
  const box = $('.body', dish);
  box.className = it.photo ? 'body with-photo' : 'body';
  box.replaceChildren(...[
    it.photo && make('img', { src: `/api/photo/${it.photo}`, alt: '' }),
    make('button', { type: 'button', className: 'close', ariaLabel: 'Close' }, icon('close')),
    make('h2', { id: 'dish-name', textContent: it.name, tabIndex: -1, autofocus: true }),
    c && make('p', { className: 'where', textContent: c.name }),
    it.desc && make('p', { className: 'desc', textContent: it.desc }),
    it.measure && it.measure !== 'bottle' && !part(it) && make('p', { className: 'desc', textContent: it.measure }),
    prices.length && make('dl', {}, ...prices.map(([k, n]) => make('div', {}, make('dt', { textContent: k }), make('dd', { textContent: `${cost(n)} RWF` })))),
  ].filter(Boolean));
  openSheet(dish);
}
// The dish under the finger, or the closest line to it.
function tap(e) {
  const el = e.target.closest?.('.page');
  if (!el) return;
  const P = el.getBoundingClientRect(), side = (e.clientX - P.left) / P.width;
  let best = null, gap = P.height * .012;
  for (const g of el.querySelectorAll('[data-id]')) {
    const r = g.getBoundingClientRect();
    if (!r.height || e.clientX < r.left - 14 || e.clientX > r.right + 14) continue;
    const d = Math.max(r.top - e.clientY, e.clientY - r.bottom, 0);
    if (d <= gap) { best = g; gap = d - .01; }
  }
  const it = best && menu.items.find((i) => i.id === best.dataset.id);
  if (it) return openDish(it);
  const left = el.classList.contains('left');
  if (!el.plan.cats?.length) { book.step(left ? -1 : 1); return; } // covers: a tap turns them
  if (side < .13 && (left || !book.spread)) book.step(-1);
  else if (side > .87 && !left) book.step(1);
}
shell.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.hit')) { e.preventDefault(); openDish(menu.items.find((i) => i.id === e.target.dataset.item)); } });

// ---------- buttons and keys
document.querySelectorAll('.cover').forEach((a) => a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); if (book) enter(a.dataset.book); }));
$('.find').onclick = () => book && openFinder(true);
$('.dock .search').onclick = () => { closePanel(); openFinder(true); };
$('.veil').onclick = () => closePanel();
for (const b of document.querySelectorAll('.books button')) b.onclick = () => { closePanel(); if (body.dataset.book !== b.dataset.to) toCover(b.dataset.to); };
addEventListener('resize', () => { const b = groups.querySelector('[aria-current]'); if (b) gsap.set(pill, { x: b.offsetLeft, width: b.offsetWidth }); });
$('.prev').onclick = () => book.step(-1);
$('.next').onclick = () => book.step(1);
$('.dock .zoom').onclick = (e) => {
  book.finish();
  book.zoom = !book.zoom;
  book.fit();
  const b = e.currentTarget;
  b.setAttribute('aria-pressed', book.zoom);
  $('span', b).textContent = book.zoom ? 'Fit page' : 'Larger';
};
addEventListener('keydown', (e) => {
  if (!book || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); openFinder(true); return; }
  if (body.dataset.view !== 'book') return;
  const d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
  if (d) { e.preventDefault(); closePanel(); book.step(d, .4); }
  if (e.key === 'Home') book.go(0, .4);
  if (e.key === 'End') book.go(book.views.length - 1, .4);
  if (e.key === 'Escape' && opened) { const b = groups.querySelector('[aria-expanded=true]'); closePanel(); b?.focus(); return; }
  if (e.key === 'Escape') history.state?.book ? history.back() : (history.replaceState(null, '', location.pathname), leave());
});
addEventListener('popstate', route);

// ---------- data
function build() {
  plan = planPages(menu, layout);
  for (const p of plan) if (p.kind === 'printed') p.slots = new Set(menu.items.filter((i) => i.slot && +i.slot.slice(1, 3) === p.n).map((i) => i.slot)); // p04-10 is on page 4
  list = index(menu);
  const keys = new Set(plan.map((p) => p.key));
  for (const k of pages.keys()) if (!keys.has(k)) { pages.get(k).remove(); pages.delete(k); }
  fillHome();
  const key = book.open()[0]?.key;
  book.set(plan, keys.has(key) ? key : plan[0].key);
  if (body.dataset.view === 'book') { groups.dataset.for = ''; changed(); }
}
async function refresh() {
  if (document.hidden) return;
  try {
    const m = await fetchMenu();
    if (m.rev !== menu.rev) { menu = m; build(); }
  } catch {}
}
// If the server cannot be reached, show the last menu this phone saw, or the printed menu without prices.
async function printed() {
  const items = [];
  for (const p of layout.pages.filter((p) => p.has)) for (const [slot, s] of Object.entries((await load(p.n)).slots)) items.push({ id: slot, slot, cat: s.cat, name: s.name, desc: s.desc || '', measure: s.measure || '' });
  return { rev: 0, style: 'printed', cats: layout.cats, items };
}

const [l, m] = await Promise.all([json('/data/layout.json?v=2'), fetchMenu().catch(() => null)]);
layout = l;
menu = m || store.get('menu') || (await printed());
if (menu.kit) {
  useAdobe();
  await new Promise((r) => { const k = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://use.typekit.net/${menu.kit}.css`, onload: r, onerror: r }); document.head.append(k); setTimeout(r, 2500); });
}
await fontsReady();
book = new Book($('.stage'), { page, draw, changed, tap });
build();
body.classList.add('ready');
route();
if (body.dataset.view === 'home' && !calm()) gsap.from('.booklet', { y: 70, opacity: 0, rotation: (i) => (i ? 14 : -14), duration: .75, stagger: .09, ease: 'power3.out', clearProps: 'transform,opacity' });
(window.requestIdleCallback || setTimeout)(() => layout.pages.filter((p) => p.has).forEach((p) => load(p.n).catch(() => {})));
setInterval(refresh, 60_000);
document.addEventListener('visibilitychange', refresh);

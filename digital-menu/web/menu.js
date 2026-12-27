import { drawPage, planPages, fontsReady, useAdobe } from './render.js';

const root = document.getElementById('menu');
const json = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };
const pageData = new Map();
const load = (n) => pageData.get(n) || pageData.set(n, json(`/data/p${String(n).padStart(2, '0')}.json?v=2`).catch((e) => { pageData.delete(n); throw e; })).get(n);
const saved = () => { try { return JSON.parse(localStorage.getItem('menu')); } catch { return null; } };

let layout, menu, near;

async function fetchMenu() {
  const m = await json('/api/menu');
  try { localStorage.setItem('menu', JSON.stringify(m)); } catch {}
  return m;
}

async function draw(el) {
  const p = el.plan;
  if (p.kind !== 'printed' || !p.has) return;
  const m = menu;
  try {
    const html = drawPage(await load(p.n), m, layout);
    if (m !== menu) return;
    el.querySelector('svg')?.remove();
    el.insertAdjacentHTML('beforeend', html);
  } catch (e) { console.error(e); }
}

function build() {
  const widest = Math.max(...layout.pages.map((p) => p.w));
  const plan = planPages(menu, layout), old = new Map([...root.children].map((e) => [e.dataset.key, e]));
  near?.disconnect();
  near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); draw(e.target); } }), { rootMargin: '1600px 0px' });
  root.replaceChildren(...plan.map((p, i) => {
    let el = old.get(p.key);
    if (!el) {
      el = document.createElement('section');
      el.className = 'page';
      el.dataset.key = p.key;
      el.innerHTML = `<img src="/art/${p.art}-900.webp?v=2" srcset="/art/${p.art}-900.webp?v=2 900w, /art/${p.art}-1200.webp?v=2 1200w, /art/${p.art}-1800.webp?v=2 1800w" sizes="(max-width: 760px) 100vw, 760px" alt="" decoding="async" ${i < 2 ? '' : 'loading="lazy"'}>`;
    }
    el.style.aspectRatio = `${p.w} / ${p.h}`;
    el.style.width = `${(p.w / widest) * 100}%`; // drinks pages are a little narrower than food pages, as printed
    el.plan = p;
    if (p.svg) { el.querySelector('svg')?.remove(); el.insertAdjacentHTML('beforeend', p.svg); }
    near.observe(el);
    return el;
  }));
  jump();
}

// Optional "Menu sections" button. Off unless the owner turns it on in Settings.
function jump() {
  document.querySelector('.jump')?.remove();
  if (!menu.jump) return;
  const b = document.createElement('button');
  b.className = 'jump';
  b.textContent = 'Menu sections';
  b.onclick = () => {
    const box = document.createElement('div');
    box.className = 'jumplist';
    for (const s of ['food', 'drinks']) {
      box.append(Object.assign(document.createElement('b'), { textContent: s === 'food' ? 'Food' : 'Drinks' }));
      for (const c of menu.cats.filter((c) => c.section === s)) {
        const el = [...root.children].find((e) => e.plan.cats?.includes(c.id));
        if (!el) continue;
        const a = Object.assign(document.createElement('a'), { href: '#', textContent: c.name });
        a.onclick = (e) => { e.preventDefault(); dlg.close(); el.scrollIntoView({ behavior: 'smooth' }); };
        box.append(a);
      }
    }
    const dlg = show(box);
  };
  document.body.append(b);
}
function show(...nodes) {
  const d = document.createElement('dialog');
  d.append(...nodes);
  d.onclick = (e) => { if (e.target === d) d.close(); };
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  return d;
}
function photo(id) {
  const it = menu.items.find((i) => i.id === id);
  if (!it?.photo) return;
  const d = show(Object.assign(new Image(), { src: `/api/photo/${it.photo}`, alt: it.name }), Object.assign(document.createElement('p'), { textContent: it.name }),
    Object.assign(document.createElement('button'), { className: 'close', textContent: '×', ariaLabel: 'Close', onclick: () => d.close() }));
}
root.addEventListener('click', (e) => { const h = e.target.closest?.('.hit'); if (h) photo(h.dataset.item); });
root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.hit')) { e.preventDefault(); photo(e.target.dataset.item); } });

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
menu = m || saved() || (await printed());
if (menu.kit) {
  useAdobe();
  await new Promise((r) => { const k = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://use.typekit.net/${menu.kit}.css`, onload: r, onerror: r }); document.head.append(k); setTimeout(r, 2500); });
}
await fontsReady();
build();
setInterval(refresh, 60_000);
document.addEventListener('visibilitychange', refresh);

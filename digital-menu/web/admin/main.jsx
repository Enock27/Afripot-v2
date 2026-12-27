import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api, fmt, parsePrice, shrink } from './api.js';
import { qr, qrSvg, qrPng, qrPdf } from './qr.js';
import { drawPage, planPages, fontsReady } from '../render.js';
import './admin.css';

const useTask = () => {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const run = async (fn) => { setBusy(true); setError(''); try { return await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return { busy, error, setError, run };
};
const Field = ({ label, hint, children }) => <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
const Err = ({ children }) => (children ? <p className="error" role="alert">{children}</p> : null);

function App() {
  const [s, setS] = useState(null), [down, setDown] = useState('');
  const load = useCallback(() => api('/session').then(setS, (e) => setDown(e.message)), []);
  useEffect(() => { load(); const f = () => setS((v) => ({ ...v, user: null })); addEventListener('logged-out', f); return () => removeEventListener('logged-out', f); }, [load]);
  if (down) return <main className="gate"><Err>{down}</Err></main>;
  if (!s) return null;
  if (!s.user) return <Gate setup={s.needsSetup} done={(user) => setS({ user, needsSetup: false })} />;
  return <Shell user={s.user} logout={() => api('/logout', 'POST').finally(load)} />;
}

function Gate({ setup, done }) {
  const t = useTask();
  const submit = (e) => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    t.run(async () => done((await api(setup ? '/setup' : '/login', 'POST', b)).user));
  };
  return (
    <main className="gate">
      <form onSubmit={submit}>
        <img src="/icon.png" alt="" width="64" height="64" />
        <h1>{setup ? 'Create the owner account' : 'AfriPot menu admin'}</h1>
        {setup && <p>This is the first login. The setup code was given when the system was installed.</p>}
        {setup && <Field label="Setup code"><input name="code" required autoComplete="off" /></Field>}
        {setup && <Field label="Your name"><input name="name" required autoComplete="name" /></Field>}
        <Field label="Email"><input name="email" type="email" required autoComplete="username" /></Field>
        <Field label="Password" hint={setup ? 'At least 10 characters.' : null}><input name="password" type="password" required minLength={setup ? 10 : 1} autoComplete={setup ? 'new-password' : 'current-password'} /></Field>
        <Err>{t.error}</Err>
        <button className="primary" disabled={t.busy}>{setup ? 'Create account' : 'Log in'}</button>
      </form>
    </main>
  );
}

const TABS = [['menu', 'Menu and prices'], ['categories', 'Categories'], ['qr', 'QR code'], ['people', 'People', 1], ['settings', 'Settings']];

function Shell({ user, logout }) {
  const [tab, setTab] = useState(() => (TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'menu'));
  const [data, setData] = useState(null), [layout, setLayout] = useState(null), [note, setNote] = useState(''), [err, setErr] = useState('');
  const dirty = useRef(false), owner = user.role === 'owner';
  const reload = useCallback(() => api('/admin/menu').then(setData, (e) => setErr(e.message)), []);
  useEffect(() => { reload(); fetch('/data/layout.json?v=2').then((r) => r.json()).then(setLayout); }, [reload]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 3500); return () => clearTimeout(t); }, [note]);
  useEffect(() => { const f = (e) => { if (dirty.current) e.preventDefault(); }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, []);
  const go = (k) => { if (dirty.current && !confirm('You have prices that are not published yet. Leave without publishing them?')) return; dirty.current = false; setTab(k); history.replaceState(null, '', '#' + k); };
  const p = { data, layout, reload, say: setNote, owner, user, dirty };
  return (
    <>
      <header>
        <div className="brand"><img src="/icon.png" alt="" width="36" height="36" /><b>AfriPot menu</b></div>
        <nav>{TABS.filter((t) => !t[2] || owner).map(([k, l]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>{l}</button>)}</nav>
        <div className="who"><a href="/" target="_blank" rel="noreferrer">View menu</a><button className="link" onClick={logout}>Log out</button></div>
      </header>
      <main>
        <Err>{err}</Err>
        {data && layout && (tab === 'menu' ? <Menu {...p} /> : tab === 'categories' ? <Categories {...p} /> : tab === 'qr' ? <Qr {...p} /> : tab === 'people' && owner ? <People {...p} /> : <Settings {...p} />)}
      </main>
      <div className="toast" role="status">{note}</div>
    </>
  );
}

// ---------- items and prices
// Two printed categories are both called Boilo, so staff also see the page number.
const label = (c, cats, layout) => cats.filter((k) => k.name === c.name).length > 1 ? `${c.name} (page ${layout.pages.find((p) => p.cats.includes(c.id))?.n ?? 'extra'})` : c.name;
const twoPrices = (c) => c.layout === 'table';

function Menu({ data, layout, reload, say, dirty }) {
  const [section, setSection] = useState('food'), [find, setFind] = useState(''), [only, setOnly] = useState('all');
  const [draft, setDraft] = useState({}), [edit, setEdit] = useState(null);
  const t = useTask();
  const byCat = useMemo(() => Map.groupBy ? Map.groupBy(data.items, (i) => i.category_id) : data.items.reduce((m, i) => m.set(i.category_id, [...(m.get(i.category_id) || []), i]), new Map()), [data]);
  const val = (i, k) => (draft[i.id]?.[k] !== undefined ? draft[i.id][k] : fmt(i[k]));
  const changed = data.items.filter((i) => draft[i.id] && ['price', 'price2'].some((k) => parsePrice(val(i, k)) !== i[k]));
  const bad = changed.filter((i) => ['price', 'price2'].some((k) => parsePrice(val(i, k)) === undefined));
  useEffect(() => { dirty.current = changed.length > 0; });
  const set = (i, k, v) => setDraft((d) => ({ ...d, [i.id]: { ...d[i.id], [k]: v } }));
  const publish = () => t.run(async () => {
    await api('/admin/prices', 'PUT', { prices: changed.map((i) => ({ id: i.id, price: parsePrice(val(i, 'price')), price2: parsePrice(val(i, 'price2')) })) });
    await reload(); setDraft({}); say(`${changed.length} price${changed.length > 1 ? 's' : ''} published`);
  });
  const toggle = (i) => t.run(async () => { await api(`/admin/items/${i.id}/active`, 'PATCH', { active: !i.active }); await reload(); say(i.active ? `${i.name} is hidden` : `${i.name} is showing`); });
  const q = find.trim().toLowerCase();
  const none = (i, c) => i.price == null && (!twoPrices(c) || i.price2 == null) && !i.slot_id?.match(/^p11-13$/);
  const match = (i, c) => (!q || (i.name + ' ' + i.description).toLowerCase().includes(q)) && (only === 'all' || (only === 'none' ? none(i, c) : !i.active));
  const cats = data.categories.filter((c) => c.section === section || q);
  const missing = data.categories.reduce((n, c) => n + (byCat.get(c.id) || []).filter((i) => none(i, c)).length, 0);
  let shown = 0;
  // Puts every old printed price into the empty boxes. Nothing is published until Publish is pressed.
  const refill = data.items.filter((i) => ['price', 'price2'].some((k) => i['printed_' + k] != null && val(i, k) === ''));
  const fillAll = () => setDraft((d) => {
    const n = { ...d };
    for (const i of refill) for (const k of ['price', 'price2']) if (i['printed_' + k] != null && val(i, k) === '') n[i.id] = { ...n[i.id], [k]: fmt(i['printed_' + k]) };
    return n;
  });
  return (
    <>
      <div className="tools">
        <div className="seg" role="group" aria-label="Menu">{['food', 'drinks'].map((s) => <button key={s} aria-pressed={section === s && !q} onClick={() => { setSection(s); setFind(''); }}>{s === 'food' ? 'Food' : 'Drinks'}</button>)}</div>
        <input type="search" placeholder="Search all items" aria-label="Search all items" value={find} onChange={(e) => setFind(e.target.value)} />
        <select aria-label="Show" value={only} onChange={(e) => setOnly(e.target.value)}><option value="all">All items</option><option value="none">No price yet ({missing})</option><option value="hidden">Hidden items</option></select>
        <button className="primary" onClick={() => setEdit({ category_id: cats[0].id })}>Add item</button>
      </div>
      <Err>{t.error}</Err>
      {refill.length > 0 && !q && <div className="fill"><span>{refill.length} items have no price yet.</span><button onClick={fillAll}>Fill in the prices from the printed menu</button><small>You can check and change them before you publish.</small></div>}
      {cats.map((c) => {
        const items = (byCat.get(c.id) || []).filter((i) => match(i, c));
        shown += items.length;
        if (!items.length) return null;
        return (
          <section className="cat" key={c.id}>
            <h2>{label(c, data.categories, layout)}{!c.active && <em>Hidden category</em>}{twoPrices(c) && <span className="cols"><i>Per shot</i><i>Per bottle</i></span>}</h2>
            {items.map((i) => (
              <div className={'row' + (i.active ? '' : ' off')} key={i.id}>
                <button className="name" onClick={() => setEdit(i)}><b>{i.name}</b>{i.measure && <span> · {i.measure}</span>}<small>{i.description}</small></button>
                {i.slot_id === 'p11-13' ? <span className="noprice">Text only</span> : (twoPrices(c) ? ['price', 'price2'] : ['price']).map((k) => {
                  const old = i['printed_' + k], v = val(i, k), wrong = parsePrice(v) === undefined;
                  return (
                    <div className="price" key={k}>
                      <input inputMode="numeric" aria-label={`${i.name} ${k === 'price2' ? 'price per bottle' : twoPrices(c) ? 'price per shot' : 'price'}`} aria-invalid={wrong} placeholder="No price" value={v} onChange={(e) => set(i, k, e.target.value)} onBlur={() => { const n = parsePrice(v); if (n != null) set(i, k, fmt(n)); }} />
                      {old != null && v === '' && <button className="link" title="Use the price from the printed menu" onClick={() => set(i, k, fmt(old))}>Was {fmt(old)}</button>}
                    </div>
                  );
                })}
                <button className="switch" role="switch" aria-checked={i.active} aria-label={`Show ${i.name} on the menu`} title={i.active ? 'Showing on the menu' : 'Hidden from the menu'} disabled={t.busy} onClick={() => toggle(i)} />
                <button className="edit" onClick={() => setEdit(i)}>Edit</button>
              </div>
            ))}
          </section>
        );
      })}
      {!shown && <p className="empty">{only === 'hidden' ? 'No hidden items here.' : only === 'none' && !q ? 'Every item here has a price.' : 'No items match.'}</p>}
      {changed.length > 0 && (
        <div className="publish">
          <span>{bad.length ? `${bad[0].name}: enter a whole number, for example 5000.` : `${changed.length} price${changed.length > 1 ? 's' : ''} changed`}</span>
          <button onClick={() => setDraft({})} disabled={t.busy}>Undo</button>
          <button className="primary" onClick={publish} disabled={t.busy || bad.length > 0}>Publish</button>
        </div>
      )}
      {edit && <Editor item={edit} data={data} layout={layout} close={() => setEdit(null)} saved={async (m) => { await reload(); setEdit(null); say(m); }} reload={reload} />}
    </>
  );
}

function Editor({ item, data, layout, close, saved, reload }) {
  const ref = useRef(), t = useTask(), isNew = !item.id;
  const [f, setF] = useState({ name: '', description: '', measure: '', active: true, ...item, price: fmt(item.price), price2: fmt(item.price2) });
  const [photo, setPhoto] = useState(null), [drop, setDrop] = useState(false);
  const url = useMemo(() => (photo ? URL.createObjectURL(photo) : !drop && item.image_id ? `/api/photo/${item.image_id}` : null), [photo, drop, item]);
  useEffect(() => { ref.current.showModal(); }, []);
  const cat = data.categories.find((c) => c.id === f.category_id), tab = twoPrices(cat), note = item.slot_id === 'p11-13';
  const on = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const save = (e) => {
    e.preventDefault();
    const price = parsePrice(f.price), price2 = parsePrice(f.price2);
    if (price === undefined || price2 === undefined) return t.setError('A price must be a whole number in RWF, for example 5000.');
    t.run(async () => {
      const b = { name: f.name, description: f.description, measure: f.measure, category_id: f.category_id, active: f.active, price, price2 };
      const small = photo && (await shrink(photo));
      const id = isNew ? (await api('/admin/items', 'POST', b)).id : (await api(`/admin/items/${item.id}`, 'PUT', b), item.id);
      try {
        if (small) await api(`/admin/items/${id}/photo`, 'PUT', small);
        else if (drop && item.image_id) await api(`/admin/items/${id}/photo`, 'DELETE');
      } catch (x) { await reload(); throw new Error(`The item was saved, but the photo was not. ${x.message}`); }
      await saved(isNew ? 'Item added to the menu' : 'Item published');
    });
  };
  const remove = () => confirm(`Delete ${item.name} for good? To take it off the menu for a while, hide it instead.`) && t.run(async () => { await api(`/admin/items/${item.id}`, 'DELETE'); await saved(`${item.name} deleted`); });
  return (
    <dialog ref={ref} className="editor" onClose={close}>
      <form onSubmit={save}>
        <h2>{isNew ? 'Add item' : 'Edit item'}</h2>
        <Preview f={f} item={item} data={data} layout={layout} />
        <Field label="Name"><input required maxLength={90} value={f.name} onChange={on('name')} /></Field>
        {!tab && <Field label="Description"><textarea rows={2} maxLength={300} value={f.description} onChange={on('description')} /></Field>}
        <div className="two">
          <Field label="Category"><select value={f.category_id} onChange={on('category_id')} disabled={note}>{['food', 'drinks'].map((s) => <optgroup key={s} label={s === 'food' ? 'Food' : 'Drinks'}>{data.categories.filter((c) => c.section === s).map((c) => <option key={c.id} value={c.id}>{label(c, data.categories, layout)}</option>)}</optgroup>)}</select></Field>
          {tab && <Field label="Size"><input placeholder="30 shots" maxLength={30} value={f.measure} onChange={on('measure')} /></Field>}
          {!note && <Field label={tab ? 'Price per shot (RWF)' : 'Price (RWF)'}><input inputMode="numeric" placeholder="No price" value={f.price} onChange={on('price')} /></Field>}
          {tab && <Field label="Price per bottle (RWF)"><input inputMode="numeric" placeholder="No price" value={f.price2} onChange={on('price2')} /></Field>}
        </div>
        {!note && <div className="photo">
          {url && <img src={url} alt="" />}
          <div>
            <label className="btn">{url ? 'Change photo' : 'Add photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { if (e.target.files[0]) { setPhoto(e.target.files[0]); setDrop(false); } }} /></label>
            {url && <button type="button" className="link" onClick={() => { setPhoto(null); setDrop(true); }}>Remove</button>}
            <small>Customers see it when they tap the item. The page design stays the same.</small>
          </div>
        </div>}
        {!isNew && <label className="check"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> Show on the menu</label>}
        <Err>{t.error}</Err>
        <footer>
          {!isNew && <button type="button" className="danger" onClick={remove} disabled={t.busy}>Delete</button>}
          <span />
          <button type="button" onClick={() => ref.current.close()}>Cancel</button>
          <button className="primary" disabled={t.busy}>{isNew ? 'Add to menu' : 'Publish'}</button>
        </footer>
      </form>
    </dialog>
  );
}

// The real menu page, drawn with what is being typed.
const cache = new Map();
function Preview({ f, item, data, layout }) {
  const box = useRef(), [html, setHtml] = useState(null);
  const id = item.id || 'new';
  useEffect(() => {
    let live = true;
    (async () => {
      await fontsReady();
      const moved = f.category_id !== item.category_id || !item.id;
      const used = new Set(data.items.map((i) => i.slot_id)), free = moved ? Object.keys(layout.room).find((s) => !used.has(s) && layout.pages.find((p) => p.n === +s.slice(1, 3)).cats.includes(f.category_id) && s !== 'p11-13') : null;
      const conv = (i) => ({ id: i.id, cat: i.category_id, slot: i.slot_id, name: i.name, desc: i.description, measure: i.measure, price: i.price, price2: i.price2, photo: null });
      const mine = { ...conv({ ...item, ...f }), id, name: f.name || 'New item', price: parsePrice(f.price) ?? null, price2: parsePrice(f.price2) ?? null, slot: moved ? null : item.slot_id };
      let items = data.items.filter((i) => i.active && i.id !== id).map(conv);
      if (free) mine.slot = free;
      items = [...items, mine];
      const menu = { cats: data.categories, items, style: data.settings.number_style };
      let page;
      if (mine.slot) {
        const n = +mine.slot.slice(1, 3), key = 'p' + String(n).padStart(2, '0');
        if (!cache.has(key)) cache.set(key, await fetch(`/data/${key}.json?v=2`).then((r) => r.json()));
        page = { art: key, w: cache.get(key).w, h: cache.get(key).h, svg: drawPage({ ...cache.get(key), n: 'x' }, menu, layout) };
      } else page = planPages(menu, layout).find((p) => p.svg?.includes(`data-id="${id}"`));
      if (live) setHtml(page);
    })();
    return () => { live = false; };
  }, [f, item, data, layout, id]);
  useEffect(() => {
    const g = box.current?.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!g) return;
    const b = g.getBBox(), W = box.current.clientWidth, k = W / html.w, inner = box.current.firstChild;
    const y = Math.max(0, Math.min(html.h * k - 190, (b.y + b.height / 2) * k - 95));
    inner.style.transform = `translateY(${-y}px)`;
  }, [html, id]);
  return <div className="preview" ref={box} aria-label="How it looks on the menu">{html && <div style={{ aspectRatio: `${html.w}/${html.h}`, backgroundImage: `url(/art/${html.art}-900.webp?v=2)` }} dangerouslySetInnerHTML={{ __html: html.svg }} />}</div>;
}

// ---------- categories
function Categories({ data, reload, say }) {
  const t = useTask(), [names, setNames] = useState({});
  const act = (fn, m) => t.run(async () => { await fn(); await reload(); say(m); });
  const add = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); act(async () => { await api('/admin/categories', 'POST', b); form.reset(); }, `${b.name} added. It shows on the menu once it has an item.`); };
  return (
    <>
      <h1>Categories</h1>
      <form className="inline" onSubmit={add}>
        <Field label="New category"><input name="name" required maxLength={40} /></Field>
        <Field label="Menu"><select name="section"><option value="food">Food</option><option value="drinks">Drinks</option></select></Field>
        <button className="primary" disabled={t.busy}>Add category</button>
      </form>
      <Err>{t.error}</Err>
      {['food', 'drinks'].map((s) => (
        <section className="cat" key={s}>
          <h2>{s === 'food' ? 'Food' : 'Drinks'}</h2>
          {data.categories.filter((c) => c.section === s).map((c) => {
            const v = names[c.id] ?? c.name;
            return (
              <div className={'row' + (c.active ? '' : ' off')} key={c.id}>
                <input className="grow" aria-label="Category name" maxLength={40} value={v} onChange={(e) => setNames({ ...names, [c.id]: e.target.value })} />
                {v !== c.name && <button className="primary" disabled={t.busy || !v.trim()} onClick={() => act(async () => { await api(`/admin/categories/${c.id}`, 'PUT', { name: v, active: c.active }); setNames({ ...names, [c.id]: undefined }); }, 'Category published')}>Save</button>}
                <span className="count">{c.items} item{c.items === 1 ? '' : 's'}</span>
                <button className="switch" role="switch" aria-checked={c.active} aria-label={`Show ${c.name} on the menu`} disabled={t.busy} onClick={() => act(() => api(`/admin/categories/${c.id}`, 'PUT', { name: c.name, active: !c.active }), c.active ? `${c.name} is hidden` : `${c.name} is showing`)} />
                <button className="edit" disabled={t.busy || c.items > 0} title={c.items ? 'Move or delete its items first' : 'Delete this category'} onClick={() => confirm(`Delete the category ${c.name}?`) && act(() => api(`/admin/categories/${c.id}`, 'DELETE'), `${c.name} deleted`)}>Delete</button>
              </div>
            );
          })}
        </section>
      ))}
    </>
  );
}

// ---------- QR code
function Qr({ data, reload, say, owner }) {
  const t = useTask(), saved = data.settings.menu_url, [url, setUrl] = useState(saved);
  const code = useMemo(() => qr(saved), [saved]);
  const local = /localhost|127\.0\.0\.1|\/\/192\.168|\/\/10\./.test(saved);
  const give = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `afripot-menu-qr.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  return (
    <>
      <h1>QR code</h1>
      <div className="qr">
        <div className="code" dangerouslySetInnerHTML={{ __html: qrSvg(code) }} />
        <div>
          <p>Scanning this opens <b>{saved}</b></p>
          <p>The code only depends on this address. Changing prices, items or photos never changes it.</p>
          <div className="btns">
            <button className="primary" onClick={() => give(qrPdf(code), 'pdf')}>PDF for printing</button>
            <button onClick={() => give(new Blob([qrSvg(code)], { type: 'image/svg+xml' }), 'svg')}>SVG</button>
            <button onClick={async () => give(await qrPng(code), 'png')}>PNG</button>
          </div>
          <p className="warn">{local ? 'This address only works on your own network. Set your real web address before you print.' : 'Before you print, scan the code with a phone and check that the menu opens.'}</p>
          {owner && <form onSubmit={(e) => { e.preventDefault(); if (url !== saved && !confirm('Changing the address makes a new QR code. Codes you already printed keep opening the old address. Continue?')) return; t.run(async () => { await api('/admin/settings', 'PUT', { menu_url: url }); await reload(); say('Address saved'); }); }}>
            <Field label="Menu web address"><input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} /></Field>
            <Err>{t.error}</Err>
            <button disabled={t.busy || url === saved}>Save address</button>
          </form>}
        </div>
      </div>
    </>
  );
}

// ---------- people
function People({ user, say }) {
  const t = useTask(), [users, setUsers] = useState([]);
  const load = useCallback(() => api('/admin/users').then((r) => setUsers(r.users)), []);
  useEffect(() => { t.run(load); }, [load]); // eslint-disable-line
  const add = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); t.run(async () => { await api('/admin/users', 'POST', b); form.reset(); await load(); say(`${b.name} can now log in`); }); };
  const reset = (u) => { const p = prompt(`New password for ${u.name} (at least 10 characters):`); if (p) t.run(async () => { await api(`/admin/users/${u.id}/password`, 'PUT', { password: p }); say(`Password changed for ${u.name}`); }); };
  return (
    <>
      <h1>People</h1>
      <p>Editors can change prices, items, categories and photos. Owners can also manage people, the QR address and settings.</p>
      <section className="cat">
        {users.map((u) => (
          <div className="row" key={u.id}>
            <div className="name"><b>{u.name}</b><small>{u.email}</small></div><span className="count">{u.role === 'owner' ? 'Owner' : 'Editor'}</span>
            {u.id !== user.id && <><button className="edit" onClick={() => reset(u)}>New password</button><button className="edit" onClick={() => confirm(`Remove ${u.name}? They will be logged out.`) && t.run(async () => { await api(`/admin/users/${u.id}`, 'DELETE'); await load(); say(`${u.name} removed`); })}>Remove</button></>}
          </div>
        ))}
      </section>
      <Err>{t.error}</Err>
      <h2>Add a person</h2>
      <form className="inline" onSubmit={add}>
        <Field label="Name"><input name="name" required /></Field>
        <Field label="Email"><input name="email" type="email" required autoComplete="off" /></Field>
        <Field label="Password"><input name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
        <Field label="Can"><select name="role"><option value="editor">Edit the menu</option><option value="owner">Do everything</option></select></Field>
        <button className="primary" disabled={t.busy}>Add person</button>
      </form>
    </>
  );
}

// ---------- backup
function Backup({ data, reload, say }) {
  const t = useTask(), [step, setStep] = useState('');
  const save = () => t.run(async () => {
    const items = [];
    for (const i of data.items) {
      let photo;
      if (i.image_id) photo = await fetch(`/api/photo/${i.image_id}`).then((r) => r.blob()).then((b) => new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }));
      items.push({ ...i, image_id: undefined, photo });
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ kind: 'afripot-menu', categories: data.categories, items })], { type: 'application/json' }));
    a.download = 'afripot-menu-backup.json'; a.click();
  });
  const restore = (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file || !confirm('This replaces every category, item, price and photo on this menu with the ones in the file. Continue?')) return;
    t.run(async () => {
      let b; try { b = JSON.parse(await file.text()); } catch { throw new Error('This is not an AfriPot menu backup file.'); }
      const photos = (b.items || []).filter((i) => i.photo);
      await api('/admin/restore', 'POST', { ...b, items: (b.items || []).map(({ photo, ...i }) => i) });
      for (const [n, i] of photos.entries()) { setStep(`Photo ${n + 1} of ${photos.length}`); await api(`/admin/items/${i.id}/photo`, 'PUT', await dataBlob(i.photo)); }
      await reload(); say('Backup restored');
    }).finally(() => setStep(''));
  };
  return (
    <section className="card">
      <h2>Backup</h2>
      <p>Save the whole menu to a file, or load it on another copy of this system. Use this to move your prices from your computer to the online site.</p>
      <div className="btns"><button onClick={save} disabled={t.busy}>Download backup</button><label className="btn">Restore from file<input type="file" accept=".json,application/json" onChange={restore} disabled={t.busy} /></label></div>
      {step && <p>{step}</p>}<Err>{t.error}</Err>
    </section>
  );
}
function dataBlob(url) {
  const [h, d] = url.split(','), s = atob(d), b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  return new Blob([b], { type: h.slice(5).split(';')[0] });
}

// ---------- settings
function Settings({ data, reload, say, owner }) {
  const t = useTask(), p = useTask(), s = data.settings, [kit, setKit] = useState(s.adobe_kit);
  const set = (b) => t.run(async () => { await api('/admin/settings', 'PUT', b); await reload(); say('Setting published'); });
  const pass = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); p.run(async () => { await api('/admin/me/password', 'PUT', b); form.reset(); say('Password changed'); }); };
  return (
    <>
      <h1>Settings</h1>
      {owner && <section className="card">
        <Field label="How prices are written" hint="The printed menu mixes both styles from line to line.">
          <select value={s.number_style} disabled={t.busy} onChange={(e) => set({ number_style: e.target.value })}><option value="printed">Same as the printed menu</option><option value="comma">Always 5,000</option><option value="plain">Always 5000</option></select>
        </Field>
        <label className="check"><input type="checkbox" checked={s.jump_button === 'on'} disabled={t.busy} onChange={(e) => set({ jump_button: e.target.checked ? 'on' : 'off' })} /> Show a “Menu sections” button so customers can jump to a category. This adds a button that is not in the original design.</label>
        <Field label="Adobe Fonts project ID (optional)" hint="With a Creative Cloud plan, make a web project with Acumin in it and paste its ID here. Names and descriptions you change then use the original font.">
          <span className="join"><input value={kit} onChange={(e) => setKit(e.target.value)} placeholder="abc1def" /><button type="button" disabled={t.busy || kit === s.adobe_kit} onClick={() => set({ adobe_kit: kit })}>Save</button></span>
        </Field>
        <form onSubmit={(e) => { e.preventDefault(); set(Object.fromEntries(new FormData(e.target))); }}>
          <h2>Contact line on the cover pages</h2>
          <Field label="Phone"><input name="contact_phone" required maxLength={60} defaultValue={s.contact_phone} /></Field>
          <Field label="Email"><input name="contact_email" type="email" required maxLength={60} defaultValue={s.contact_email} /></Field>
          <Field label="Website"><input name="contact_web" required maxLength={60} defaultValue={s.contact_web} /></Field>
          <button disabled={t.busy}>Save contact line</button>
        </form>
        <Err>{t.error}</Err>
      </section>}
      {owner && <Backup data={data} reload={reload} say={say} />}
      <form className="card" onSubmit={pass}>
        <h2>Change my password</h2>
        <Field label="Current password"><input name="current" type="password" required autoComplete="current-password" /></Field>
        <Field label="New password" hint="At least 10 characters. Other devices are logged out."><input name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
        <Err>{p.error}</Err>
        <button className="primary" disabled={p.busy}>Change password</button>
      </form>
    </>
  );
}

createRoot(document.getElementById('app')).render(<App />);

import { useEffect, useMemo, useRef, useState } from 'react';
import { api, fmt, parsePrice, shrink } from './api.js';
import { drawPage, planPages, fontsReady } from '../render.js';
import { Icon } from './icons.jsx';
import { Err, Field, Sheet, Switch, ask, useTask } from './ui.jsx';
import { GROUPS, NOTE, catsOf, label, twoPrices } from './shared.js';

export default function Editor({ item, typed, data, layout, close: gone, saved, reload }) {
  const t = useTask(), isNew = !item.id;
  const start = useMemo(() => ({ name: '', description: '', measure: '', active: true, ...item, price: typed?.price ?? fmt(item.price), price2: typed?.price2 ?? fmt(item.price2) }), []); // eslint-disable-line
  const [f, setF] = useState(start), [photo, setPhoto] = useState(null), [drop, setDrop] = useState(false), [over, setOver] = useState(false);
  const url = useMemo(() => (photo ? URL.createObjectURL(photo) : !drop && item.image_id ? `/api/photo/${item.image_id}` : null), [photo, drop, item]);
  const cat = data.categories.find((c) => c.id === f.category_id), tab = twoPrices(cat), note = item.slot_id === NOTE, fixed = data.shop?.includes(item.id);
  const on = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }));
  const pick = (file) => { if (file && /^image\/(jpeg|png|webp)$/.test(file.type)) { setPhoto(file); setDrop(false); t.setError(''); } else if (file) t.setError('Please use a JPG, PNG or WebP photo.'); };
  const save = (e, close) => {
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
      await saved(isNew ? `${f.name} added to the menu` : `${f.name} published`); close();
    });
  };
  const remove = async (close) => { if (await ask(`Delete ${item.name} for good?`, { more: 'To take it off the menu for a while, hide it instead.', yes: 'Delete', danger: true })) t.run(async () => { await api(`/admin/items/${item.id}`, 'DELETE'); await saved(`${item.name} deleted`); close(); }); };
  return (
    <Sheet className="editor" label={isNew ? 'Add item' : `Edit ${item.name}`} onClose={gone}>
      {(close) => (
        <form onSubmit={(e) => save(e, close)} onDragOver={(e) => { e.preventDefault(); if (!note) setOver(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }} onDrop={(e) => { e.preventDefault(); setOver(false); if (!note) pick(e.dataTransfer.files[0]); }}>
          <header><h2>{isNew ? 'Add item' : 'Edit item'}</h2><button type="button" className="round" onClick={close} aria-label="Close"><Icon n="close" /></button></header>
          <div className="scroll">
            <Preview f={f} item={item} data={data} layout={layout} />
            <Field label="Name"><input required maxLength={90} value={f.name} onChange={on('name')} autoFocus={isNew} /></Field>
            {!tab && <Field label="Description"><textarea rows={2} maxLength={300} value={f.description} onChange={on('description')} /></Field>}
            <div className="two">
              {!note && <Field label={tab ? 'Price per shot (RWF)' : 'Price (RWF)'}><input className="money" inputMode="numeric" placeholder="No price" disabled={fixed} value={f.price} onChange={on('price')} /></Field>}
              {tab && <Field label="Price per bottle (RWF)"><input className="money" inputMode="numeric" placeholder="No price" disabled={fixed} value={f.price2} onChange={on('price2')} /></Field>}
              <Field label="Category"><select value={f.category_id} onChange={on('category_id')} disabled={note}>{['food', 'drinks'].flatMap((s) => GROUPS[s].map((g) => <optgroup key={g.id} label={g.full}>{catsOf(data.categories, s, g.id).map((c) => <option key={c.id} value={c.id}>{label(c, data.categories, layout)}</option>)}</optgroup>))}</select></Field>
              {tab && <Field label="Size"><input placeholder="30 shots" maxLength={30} value={f.measure} onChange={on('measure')} /></Field>}
            </div>
            {fixed && <p className="same">The price comes from the order manager. Change it there: the website, the menu and the app all follow.</p>}
            {!note && <div className={'photo' + (over ? ' over' : '')}>
              {url ? <img src={url} alt="" /> : <span className="pic"><Icon n="photo" /></span>}
              <div>
                <b>{url ? 'Photo' : 'No photo yet'}</b>
                <small>Customers see it when they tap the item.</small>
                <span className="btns"><label className="btn">{url ? 'Change' : 'Add photo'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pick(e.target.files[0])} /></label>
                  {url && <button type="button" onClick={() => { setPhoto(null); setDrop(true); }}>Remove</button>}</span>
              </div>
            </div>}
            {!isNew && <div className="onoff"><div><b>{f.active ? 'Showing on the menu' : 'Hidden from the menu'}</b><small>{f.active ? 'Turn off when it is finished for today.' : 'Customers cannot see it now.'}</small></div><Switch on={f.active} label="Show on the menu" onClick={() => setF({ ...f, active: !f.active })} /></div>}
            {!isNew && <button type="button" className="danger quiet" onClick={() => remove(close)} disabled={t.busy}><Icon n="bin" />Delete this item</button>}
          </div>
          <Err>{t.error}</Err>
          <footer><button type="button" onClick={close}>Cancel</button><button className="gold" disabled={t.busy}>{t.busy ? 'Saving' : isNew ? 'Add to menu' : 'Publish'}</button></footer>
        </form>
      )}
    </Sheet>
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
      const used = new Set(data.items.map((i) => i.slot_id)), free = moved ? Object.keys(layout.room).find((s) => !used.has(s) && layout.pages.find((p) => p.n === +s.slice(1, 3)).cats.includes(f.category_id) && s !== NOTE) : null;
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
    const y = Math.max(0, Math.min(html.h * k - box.current.clientHeight, (b.y + b.height / 2) * k - box.current.clientHeight / 2));
    inner.style.transform = `translateY(${-y}px)`;
    const m = box.current.lastChild;
    m.style.transform = `translate(${b.x * k - 8}px,${b.y * k - y - 6}px)`; m.style.width = b.width * k + 16 + 'px'; m.style.height = b.height * k + 12 + 'px'; m.style.opacity = 1;
  }, [html, id]);
  return <div className="preview" ref={box} aria-label="How it looks on the menu">{html && <div style={{ aspectRatio: `${html.w}/${html.h}`, backgroundImage: `url(/art/${html.art}-900.webp?v=2)` }} dangerouslySetInnerHTML={{ __html: html.svg }} />}<i className="mark" /></div>;
}

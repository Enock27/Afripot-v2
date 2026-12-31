import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { api, fmt, parsePrice } from './api.js';
import { Icon } from './icons.jsx';
import { Err, Glide, Head, Roll, Switch, useTask } from './ui.jsx';
import { GROUPS, NOTE, catsOf, groupOf, label, noPrice, twoPrices } from './shared.js';
import Editor from './editor.jsx';

const s_ = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const valueOf = (draft, i, k) => (draft[i.id]?.[k] !== undefined ? draft[i.id][k] : fmt(i[k]));

export default function Menu({ data, layout, reload, say, draft, setDraft, view, setView }) {
  const [edit, setEdit] = useState(null), [limit, setLimit] = useState(100);
  const t = useTask(), { section, group, cat, only, find } = view;
  const shop = useMemo(() => new Set(data.shop), [data]);
  const to = (v) => { setLimit(100); setView((o) => ({ ...o, ...v })); };
  const byCat = useMemo(() => data.items.reduce((m, i) => (m.has(i.category_id) ? m.get(i.category_id).push(i) : m.set(i.category_id, [i]), m), new Map()), [data]);
  const of = (c) => byCat.get(c.id) || [];
  const set = (i, k, v) => setDraft((d) => ({ ...d, [i.id]: { ...d[i.id], [k]: v } }));
  const q = useDeferredValue(find).trim().toLowerCase();
  const all = q !== '' || !group; // a search or a check from Home looks through the whole menu
  const fits = (i, c) => (!q || `${i.name} ${i.description} ${c.name}`.toLowerCase().includes(q)) && (only === 'all' || (only === 'none' ? noPrice(i, c) : only === 'photo' ? !i.image_id && i.slot_id !== NOTE : !i.active)) && (all || !cat || c.id === cat);
  const cats = all ? ['food', 'drinks'].flatMap((s) => GROUPS[s].flatMap((g) => catsOf(data.categories, s, g.id))) : catsOf(data.categories, section, group);
  const scope = cats.flatMap((c) => of(c).map((i) => [i, c])), hits = scope.filter(([i, c]) => fits(i, c)).length;
  const count = { none: scope.filter(([i, c]) => noPrice(i, c)).length, hidden: scope.filter(([i]) => !i.active).length, photo: scope.filter(([i]) => !i.image_id && i.slot_id !== NOTE).length };
  const toggle = (i, back) => t.run(async () => { await api(`/admin/items/${i.id}/active`, 'PATCH', { active: !i.active }); await reload(); say(i.active ? `${i.name} is hidden` : `${i.name} is showing`, back ? undefined : () => toggle({ ...i, active: !i.active }, true)); });
  const add = () => setEdit({ category_id: (cat && !all ? cat : (all ? catsOf(data.categories, section, GROUPS[section][0].id) : cats)[0].id) });
  useEffect(() => { if (view.add) { add(); setView((o) => ({ ...o, add: 0 })); } }, [view.add]); // eslint-disable-line
  // Puts every old printed price into the empty boxes. Nothing is published until Publish is pressed.
  const refill = data.items.filter((i) => !shop.has(i.id) && ['price', 'price2'].some((k) => i['printed_' + k] != null && valueOf(draft, i, k) === ''));
  const fillAll = () => setDraft((d) => {
    const n = { ...d };
    for (const i of refill) for (const k of ['price', 'price2']) if (i['printed_' + k] != null && valueOf(d, i, k) === '') n[i.id] = { ...n[i.id], [k]: fmt(i['printed_' + k]) };
    return n;
  });
  let left = limit;
  return (
    <>
      <Head title="Menu and prices">
      <div className="top">
        <Glide className="seg" role="group" aria-label="Menu">{['food', 'drinks'].map((s) => <button key={s} aria-pressed={section === s && !all} onClick={() => to({ section: s, group: GROUPS[s][0].id, cat: '', only: 'all', find: '' })}>{s === 'food' ? 'Food' : 'Drinks'}</button>)}</Glide>
        <label className="find"><Icon n="search" /><input type="search" placeholder="Search the whole menu" aria-label="Search the whole menu" value={find} onChange={(e) => to({ find: e.target.value })} onKeyDown={(e) => { if (e.key === 'Escape' && find) { e.preventDefault(); to({ find: '' }); } }} /><kbd>/</kbd></label>
        <button className="primary add" onClick={add}><Icon n="plus" /><span>Add item</span></button>
      </div>
      </Head>
      <Glide className="groups" role="group" aria-label="Part of the menu">
        {GROUPS[section].map((g) => { const n = catsOf(data.categories, section, g.id).reduce((a, c) => a + of(c).filter((i) => i.slot_id !== NOTE).length, 0); return <button key={g.id} aria-pressed={!all && group === g.id} onClick={() => to({ group: g.id, cat: '', only: 'all', find: '' })}><Icon n={g.id} /><span className="long">{g.full}</span><span className="short">{g.name}</span><small>{n}</small></button>; })}
      </Glide>
      <Err>{t.error}</Err>
      {refill.length > 0 && !q && <div className="fill"><span>{s_(refill.length, 'item')} can take the price from the printed menu.</span><button onClick={fillAll}>Fill them in</button><small>You can check and change them before you publish.</small></div>}
      {shop.size > 0 && <p className="same">Prices come from the order manager. Change a price there: the website, the menu and the app all follow in about a minute. Only items that are not sold online have a price box here.</p>}
      <div className="chips">
        {!all && cats.length > 1 && cats.map((c) => <button key={c.id} aria-pressed={cat === c.id} onClick={() => to({ cat: cat === c.id ? '' : c.id })}>{label(c, data.categories, layout)}</button>)}
        {all && only !== 'all' && !q && <button aria-pressed="true" onClick={() => to({ group: GROUPS[section][0].id, only: 'all' })}>{only === 'none' ? 'No price' : only === 'hidden' ? 'Hidden' : 'No photo'}, whole menu<Icon n="close" /></button>}
        {!(all && !q) && [['none', 'No price', 'price'], ['hidden', 'Hidden', 'hidden'], ['photo', 'No photo', 'photo']].map(([k, l, i]) => (count[k] > 0 || only === k) && <button key={k} className="flag" aria-pressed={only === k} onClick={() => to({ only: only === k ? 'all' : k })}><Icon n={i} />{l} <small>{count[k]}</small></button>)}
        <output>{hits === scope.length && !q ? s_(hits, 'item') : `${hits} of ${s_(scope.length, 'item')}`}</output>
      </div>
      {cats.map((c) => {
        let items = of(c), on = items.filter((i) => fits(i, c));
        if (all) { items = on = on.slice(0, Math.max(0, left)); left -= on.length; if (!on.length) return null; }
        if (!items.length) return null;
        return (
          <section className={'fold' + (on.length ? '' : ' off')} key={c.id} inert={!on.length}><div>
            <h2 className="head">{label(c, data.categories, layout)}{!c.active && <em>Hidden category</em>}{twoPrices(c) && <span className="cols"><i>Per shot</i><i>Per bottle</i></span>}</h2>
            {items.map((i) => <Row key={i.id} {...{ i, c, draft, set, busy: t.busy, toggle, setEdit, fixed: shop.has(i.id) }} off={!all && !fits(i, c)} />)}
          </div></section>
        );
      })}
      {all && hits > limit && <button className="wide" onClick={() => setLimit(limit + 100)}>Show more ({hits - limit} left)</button>}
      {!hits && <div className="empty"><p>{q ? `Nothing on the menu matches “${find.trim()}”.` : only === 'hidden' ? 'Nothing is hidden here.' : only === 'none' ? 'Every item here has a price.' : 'There is nothing here yet.'}</p>{q ? <button onClick={() => to({ find: '' })}>Clear the search</button> : <button onClick={add}>Add an item</button>}</div>}
      {edit && <Editor item={edit} typed={draft[edit.id]} data={data} layout={layout} close={() => setEdit(null)} saved={async (m) => { if (edit.id) setDraft((d) => ({ ...d, [edit.id]: undefined })); await reload(); say(m); }} reload={reload} />}
    </>
  );
}

function Row({ i, c, draft, set, busy, toggle, setEdit, off, fixed }) {
  const two = twoPrices(c), was = draft[i.id];
  return (
    <div className={'fold' + (off ? ' off' : '')} inert={off}><div>
      <div className={'row' + (i.active ? '' : ' out')}>
        <button className="name" onClick={() => setEdit(i)}>
          {i.image_id ? <img src={`/api/photo/${i.image_id}`} alt="" loading="lazy" /> : <span className="pic"><Icon n={groupOf(c)} /></span>}
          <span><b>{i.name}</b>{i.measure && <small> {i.measure}</small>}{i.description && <small className="desc">{i.description}</small>}</span>
        </button>
        {i.slot_id === NOTE ? <span className="soft">Text only</span> : <div className="prices">{(two ? ['price', 'price2'] : ['price']).map((k) => <Price key={k} {...{ i, k, two, set, fixed }} v={was?.[k] !== undefined ? was[k] : fmt(i[k])} />)}</div>}
        <Switch on={i.active} label={`Show ${i.name} on the menu`} disabled={busy} onClick={() => toggle(i)} />
        <button className="edit" onClick={() => setEdit(i)} aria-label={`Edit ${i.name}`} title="Edit"><Icon n="next" /></button>
      </div>
    </div></div>
  );
}

function Price({ i, k, two, set, v, fixed }) {
  if (fixed) return <div className="price fixed" title="Change this price in the order manager">{two && <span className="lbl" aria-hidden="true">{k === 'price' ? 'Shot' : 'Bottle'}</span>}<output>{i[k] == null ? 'No price' : fmt(i[k])}</output></div>;
  const n = parsePrice(v), wrong = n === undefined, new_ = !wrong && n !== i[k], old = i['printed_' + k], by = k === 'price2' ? 5000 : 500;
  const step = (d) => set(i, k, fmt(Math.max(0, (n || 0) + d * by)));
  const key = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); step(e.key === 'ArrowUp' ? 1 : -1); }
    if (e.key === 'Enter') { const a = [...document.querySelectorAll('.price input')].filter((x) => !x.closest('[inert]')), b = a[a.indexOf(e.target) + 1]; e.preventDefault(); b ? b.focus() : e.target.blur(); }
    if (e.key === 'Escape') { set(i, k, undefined); e.target.blur(); }
  };
  return (
    <div className={'price' + (new_ ? ' new' : '') + (wrong ? ' wrong' : '')}>
      {two && <span className="lbl" aria-hidden="true">{k === 'price' ? 'Shot' : 'Bottle'}</span>}
      <button type="button" tabIndex={-1} aria-hidden="true" onPointerDown={(e) => e.preventDefault()} onClick={() => step(-1)}><Icon n="minus" /></button>
      <input inputMode="numeric" aria-label={`${i.name} ${k === 'price2' ? 'price per bottle' : two ? 'price per shot' : 'price'}`} aria-invalid={wrong} placeholder="No price" value={v} onFocus={(e) => e.target.select()} onChange={(e) => set(i, k, e.target.value)} onKeyDown={key} onBlur={() => { if (n != null) set(i, k, fmt(n)); }} />
      <button type="button" tabIndex={-1} aria-hidden="true" onPointerDown={(e) => e.preventDefault()} onClick={() => step(1)}><Icon n="plus" /></button>
      {new_ ? <small>was {i[k] == null ? 'empty' : fmt(i[k])}</small> : old != null && v === '' && <small><button type="button" onClick={() => set(i, k, fmt(old))}>Use {fmt(old)}</button></small>}
    </div>
  );
}

// Prices that were typed but not published yet. Follows the person to every page until they publish or discard.
export function Publish({ data, draft, setDraft, changed, reload, say }) {
  const t = useTask(), [open, setOpen] = useState(false), last = useRef([]);
  const lines = changed.flatMap((i) => ['price', 'price2'].filter((k) => draft[i.id][k] !== undefined && parsePrice(draft[i.id][k]) !== i[k]).map((k) => ({ i, k, to: parsePrice(draft[i.id][k]) })));
  const bad = lines.find((l) => l.to === undefined);
  if (lines.length) last.current = lines;
  useEffect(() => { if (!changed.length) setOpen(false); }, [changed.length]);
  const put = (list) => api('/admin/prices', 'PUT', { prices: list });
  const publish = () => t.run(async () => {
    const before = changed.map((i) => ({ id: i.id, price: i.price, price2: i.price2 })), n = lines.length;
    await put(changed.map((i) => ({ id: i.id, price: draft[i.id].price === undefined ? i.price : parsePrice(draft[i.id].price), price2: draft[i.id].price2 === undefined ? i.price2 : parsePrice(draft[i.id].price2) })));
    await reload(); setDraft({});
    say(`${s_(n, 'price')} published`, async () => { try { await put(before); await reload(); say(`${s_(n, 'price')} put back`); } catch (e) { t.setError(e.message); say(e.message); } });
  });
  const cat = new Map(data.categories.map((c) => [c.id, c]));
  const show = lines.length ? lines : last.current;
  return (
    <div className={'publish' + (changed.length ? ' up' : '') + (open ? ' open' : '')} inert={!changed.length} role="region" aria-label="Changed prices">
      <div className="fold list"><div><ul>{show.map(({ i, k, to }) => <li key={i.id + k}><span>{i.name}{twoPrices(cat.get(i.category_id)) && <small> {k === 'price' ? 'shot' : 'bottle'}</small>}</span><s>{i[k] == null ? 'none' : fmt(i[k])}</s><b>{to === undefined ? '?' : to == null ? 'no price' : fmt(to)}</b><button aria-label={`Keep the old price of ${i.name}`} title="Keep the old price" onClick={() => setDraft((d) => ({ ...d, [i.id]: { ...d[i.id], [k]: undefined } }))}><Icon n="close" /></button></li>)}</ul></div></div>
      <Err>{t.error}</Err>
      <div className="line">
        <button className="what" aria-expanded={open} onClick={() => setOpen(!open)}>{bad ? <span>{bad.i.name}: type a whole number, like 5000</span> : <><b><Roll n={lines.length} /></b><span>{lines.length === 1 ? 'price' : 'prices'} changed</span></>}<Icon n="next" /></button>
        <button onClick={() => { setDraft({}); t.setError(''); }} disabled={t.busy}>Discard</button>
        <button className="gold" onClick={publish} disabled={t.busy || !!bad}>{t.busy ? 'Publishing' : 'Publish'}</button>
      </div>
    </div>
  );
}

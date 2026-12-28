import { useMemo, useState } from 'react';
import { Icon } from './icons.jsx';
import { Roll } from './ui.jsx';
import { GROUPS, NOTE, groupOf, noPrice } from './shared.js';

const hello = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Home({ data, user, go }) {
  const [q, setQ] = useState('');
  const n = useMemo(() => {
    const cat = new Map(data.categories.map((c) => [c.id, c])), groups = {}, live = { food: 0, drinks: 0 };
    let hidden = 0, none = 0, photo = 0;
    for (const i of data.items) {
      if (i.slot_id === NOTE) continue;
      const c = cat.get(i.category_id), k = `${c.section}/${groupOf(c)}`;
      groups[k] = (groups[k] || 0) + 1;
      if (i.active && c.active) live[c.section]++;
      if (!i.active) hidden++;
      if (noPrice(i, c)) none++;
      if (!i.image_id) photo++;
    }
    return { groups, live, hidden, none, photo };
  }, [data]);
  const most = Math.max(...Object.values(n.groups));
  const Book = ({ s, art, title, unit }) => (
    <section className={'book ' + s}>
      <button className="cover" onClick={() => go('menu', { section: s, group: GROUPS[s][0].id })} aria-label={`Open ${title}`}><span className="leaf" /><img src={`/art/${art}-900.webp?v=2`} alt="" /></button>
      <div className="in">
        <h2>{title}</h2>
        <p className="count"><b><Roll n={n.live[s]} /></b> {unit} on the menu</p>
        <ul>
          {GROUPS[s].map((g) => { const k = n.groups[`${s}/${g.id}`] || 0; return (
            <li key={g.id}><button onClick={() => go('menu', { section: s, group: g.id })}><i className="bar" style={{ width: `${(k / most) * 100}%` }} /><Icon n={g.id} /><span>{g.full}</span><b>{k}</b></button></li>
          ); })}
        </ul>
      </div>
    </section>
  );
  const Check = ({ i, k, title, ok, only }) => (
    <button className={k ? 'check-tile' : 'check-tile fine'} onClick={() => k && go('menu', { group: '', only })} disabled={!k}>
      <Icon n={k ? i : 'check'} /><b><Roll n={k} /></b><span>{k ? title : ok}</span>
    </button>
  );
  return (
    <>
      <header className="hero">
        <h1>{hello()}, {user.name.trim().split(/\s+/)[0]}</h1>
        <form className="find" role="search" onSubmit={(e) => { e.preventDefault(); go('menu', { find: q }); }}>
          <Icon n="search" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a dish to change its price" aria-label="Find a dish or a drink" /><button className="primary">Find</button>
        </form>
      </header>
      <div className="books"><Book s="food" art="p01" title="Food" unit="dishes" /><Book s="drinks" art="p13" title="Drinks" unit="drinks" /></div>
      <h2 className="mini">Worth a look</h2>
      <div className="checks">
        <Check i="price" k={n.none} only="none" title={n.none === 1 ? 'item has no price' : 'items have no price'} ok="Every item has a price" />
        <Check i="hidden" k={n.hidden} only="hidden" title={n.hidden === 1 ? 'item is hidden' : 'items are hidden'} ok="Nothing is hidden" />
        <Check i="photo" k={n.photo} only="photo" title={n.photo === 1 ? 'item has no photo' : 'items have no photo'} ok="Every item has a photo" />
        <button className="check-tile add" onClick={() => go('menu', { find: '', add: Date.now() })}><Icon n="plus" /><span>Add a dish or drink</span></button>
      </div>
    </>
  );
}

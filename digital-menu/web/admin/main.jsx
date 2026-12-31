import { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api.js';
import { Icon } from './icons.jsx';
import { Asker, Err, Field, Glide, Sheet, Toast, ask, useTask } from './ui.jsx';
import { GROUPS, changedItems } from './shared.js';
import Home from './home.jsx';
import Menu, { Publish } from './menu.jsx';
import { Categories, People, Qr, Settings } from './pages.jsx';
import './admin.css';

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
      <div className="stack" aria-hidden="true"><img src="/art/p13-900.webp?v=2" alt="" /><img src="/art/p01-900.webp?v=2" alt="" /></div>
      <form onSubmit={submit}>
        <h1>{setup ? 'Create the owner account' : 'Welcome back'}</h1>
        <p>{setup ? 'This is the first login. The setup code was given when the system was installed.' : 'Log in to change the AfriPot menu.'}</p>
        {setup && <Field label="Setup code"><input name="code" required autoComplete="off" /></Field>}
        {setup && <Field label="Your name"><input name="name" required autoComplete="name" /></Field>}
        <Field label="Email"><input name="email" type="email" required autoComplete="username" /></Field>
        <Field label="Password" hint={setup ? 'At least 10 characters.' : null}><input name="password" type="password" required minLength={setup ? 10 : 1} autoComplete={setup ? 'new-password' : 'current-password'} /></Field>
        <Err>{t.error}</Err>
        <button className="primary big" disabled={t.busy}>{t.busy ? 'One moment' : setup ? 'Create account' : 'Log in'}</button>
      </form>
    </main>
  );
}

const TABS = [['home', 'Home', 'home'], ['menu', 'Menu and prices', 'menu', 'Menu'], ['categories', 'Categories', 'categories'], ['qr', 'QR code', 'qr'], ['people', 'People', 'people', 'People', 1], ['settings', 'Settings', 'settings']];
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

function Shell({ user, logout }) {
  const owner = user.role === 'owner', tabs = TABS.filter((t) => !t[4] || owner);
  const read = () => { const k = location.hash.slice(1); return tabs.some((t) => t[0] === k) ? k : 'home'; };
  const [tab, setTab] = useState(read), [data, setData] = useState(null), [layout, setLayout] = useState(null), [note, setNote] = useState(null), [err, setErr] = useState('');
  const [draft, setDraft] = useState({}), [slim, setSlim] = useState(store.get('slim') === '1'), [more, setMore] = useState(false);
  const [view, setView] = useState({ section: 'food', group: 'starters', cat: '', only: 'all', find: '' });
  const reload = useCallback(() => api('/admin/menu').then(setData, (e) => setErr(e.message)), []);
  const say = useCallback((text, undo) => setNote({ text, undo, id: Date.now() }), []), clear = useCallback(() => setNote(null), []);
  const changed = useMemo(() => (data ? changedItems(data.items, draft) : []), [data, draft]);
  useEffect(() => { reload(); fetch('/data/layout.json?v=2').then((r) => r.json()).then(setLayout); }, [reload]);
  useEffect(() => { const f = (e) => { if (changed.length) e.preventDefault(); }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [changed.length]);
  useEffect(() => { const f = () => setTab(read()); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }); // eslint-disable-line
  useEffect(() => { document.body.dataset.book = tab === 'menu' ? view.section : 'food'; }, [tab, view.section]);
  const go = useCallback((k, v) => { setMore(false); if (v) setView((o) => ({ ...o, cat: '', only: 'all', find: '', ...v })); setTab((was) => { if (was !== k) history.pushState(null, '', '#' + k); return k; }); scrollTo(0, 0); }, []);
  useEffect(() => {
    const f = (e) => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); go('menu'); setTimeout(() => document.querySelector('.find input')?.focus(), 30); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [go]);
  const leave = async () => { if (!changed.length || (await ask('Log out without publishing?', { more: `You changed ${changed.length} price${changed.length > 1 ? 's' : ''} that customers cannot see yet. Logging out forgets them.`, yes: 'Log out' }))) logout(); };
  const p = { data, layout, reload, say, owner, user, view, setView, go, draft, setDraft, changed };
  const Item = ([k, long, i, short]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => { go(k); if (k === 'menu') setView((o) => (o.find || !o.group ? { section: o.section, group: GROUPS[o.section][0].id, cat: '', only: 'all', find: '' } : o)); }} title={slim ? long : undefined}><Icon n={i} /><span className="long">{long}</span><span className="short">{short || long}</span>{k === 'menu' && changed.length > 0 && <em>{changed.length}</em>}</button>;
  return (
    <div className={'shell' + (slim ? ' slim' : '')}>
      <aside>
        <div className="brand"><span className="logo"><img src="/site-home/img/logo-woman.webp" alt="" width="360" height="385" /></span><div><img src="/site-home/img/logo-name.webp" alt="AfriPot Cuisine" width="480" height="288" /></div></div>
        <nav aria-label="Admin"><Glide>{tabs.map(Item)}</Glide></nav>
        <div className="who">
          <a href="/" target="_blank" rel="noreferrer" title="View menu"><Icon n="open" /><span>View menu</span></a>
          <button onClick={leave} title="Log out"><Icon n="out" /><span>Log out</span></button>
          <button onClick={() => { setSlim(!slim); store.set('slim', slim ? '0' : '1'); }} aria-expanded={!slim} title={slim ? 'Open the side menu' : 'Make the side menu small'}><Icon n="side" /><span>Smaller</span></button>
        </div>
      </aside>
      <main key={tab} className={'page-' + tab}>
        <Err>{err}</Err>
        {data && layout ? (tab === 'home' ? <Home {...p} /> : tab === 'menu' ? <Menu {...p} /> : tab === 'categories' ? <Categories {...p} /> : tab === 'qr' ? <Qr {...p} /> : tab === 'people' ? <People {...p} /> : <Settings {...p} />) : !err && <p className="empty">Opening the menu</p>}
      </main>
      <nav className="bottom" aria-label="Admin"><Glide>{tabs.slice(0, 4).map(Item)}<button aria-current={tabs.slice(4).some((t) => t[0] === tab) ? 'page' : undefined} aria-expanded={more} onClick={() => setMore(true)}><Icon n="settings" /><span className="short">More</span></button></Glide></nav>
      {more && <Sheet className="moresheet" label="More" onClose={() => setMore(false)}>{(close) => <>{tabs.slice(4).map(([k, l, i]) => <button key={k} onClick={() => go(k)}><Icon n={i} />{l}</button>)}<a href="/" target="_blank" rel="noreferrer" onClick={close}><Icon n="open" />View menu</a><button onClick={() => { close(); leave(); }}><Icon n="out" />Log out</button></>}</Sheet>}
      {data && <Publish {...p} />}
      <Toast note={note} clear={clear} />
      <Asker />
    </div>
  );
}

createRoot(document.getElementById('app')).render(<App />);

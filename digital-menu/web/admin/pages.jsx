import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import { qr, qrSvg, qrPng, qrPdf } from './qr.js';
import { Icon } from './icons.jsx';
import { Err, Field, Head, Switch, ask, useTask } from './ui.jsx';
import { GROUPS, catsOf } from './shared.js';

// ---------- categories
export function Categories({ data, reload, say, go }) {
  const t = useTask(), [names, setNames] = useState({});
  const act = (fn, m, undo) => t.run(async () => { await fn(); await reload(); say(m, undo); });
  const put = (c, b) => api(`/admin/categories/${c.id}`, 'PUT', { name: c.name, active: c.active, ...b });
  const add = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); act(async () => { await api('/admin/categories', 'POST', b); form.reset(); }, `${b.name} added. It shows on the menu once it has an item.`); };
  const flip = (c) => act(() => put(c, { active: !c.active }), c.active ? `${c.name} is hidden` : `${c.name} is showing`, () => act(() => put(c, {}), c.active ? `${c.name} is showing` : `${c.name} is hidden`));
  return (
    <>
      <Head title="Categories" sub="The sections of the menu, in the order customers see them." />
      <form className="inline tile" onSubmit={add}>
        <Field label="New category"><input name="name" required maxLength={40} placeholder="For example, Desserts" /></Field>
        <Field label="Menu"><select name="section"><option value="food">Food</option><option value="drinks">Drinks</option></select></Field>
        <button className="primary" disabled={t.busy}><Icon n="plus" />Add</button>
      </form>
      <Err>{t.error}</Err>
      <div className="halves">
        {['food', 'drinks'].map((s) => (
          <section className={'half ' + s} key={s}>
            <h2 className="head">{s === 'food' ? 'Food' : 'Drinks'}</h2>
            {GROUPS[s].map((g) => { const cs = catsOf(data.categories, s, g.id); return cs.length > 0 && (
              <div className="bunch" key={g.id}>
                <h3><Icon n={g.id} />{g.full}</h3>
                {cs.map((c) => {
                  const v = names[c.id] ?? c.name, save = () => act(async () => { await put(c, { name: v }); setNames((o) => ({ ...o, [c.id]: undefined })); }, `${v} published`);
                  return (
                    <form className={'row slim' + (c.active ? '' : ' out')} key={c.id} onSubmit={(e) => { e.preventDefault(); if (v !== c.name && v.trim()) save(); }}>
                      <input className="plainbox" aria-label="Category name" maxLength={40} value={v} onChange={(e) => setNames({ ...names, [c.id]: e.target.value })} />
                      {v !== c.name ? <button className="gold small" disabled={t.busy || !v.trim()}>Save</button>
                        : c.items ? <button type="button" className="tag" onClick={() => go('menu', { section: s, group: g.id, cat: c.id })}>{c.items} item{c.items === 1 ? '' : 's'}</button>
                          : <button type="button" className="tag red" disabled={t.busy} onClick={async () => (await ask(`Delete the category ${c.name}?`, { yes: 'Delete', danger: true })) && act(() => api(`/admin/categories/${c.id}`, 'DELETE'), `${c.name} deleted`)}>Empty, delete</button>}
                      <Switch on={c.active} label={`Show ${c.name} on the menu`} disabled={t.busy} onClick={() => flip(c)} />
                    </form>
                  );
                })}
              </div>
            ); })}
          </section>
        ))}
      </div>
    </>
  );
}

// ---------- QR code
export function Qr({ data, reload, say, owner }) {
  const t = useTask(), saved = data.settings.menu_url, [url, setUrl] = useState(saved);
  const code = useMemo(() => qr(saved), [saved]);
  const local = /localhost|127\.0\.0\.1|\/\/192\.168|\/\/10\./.test(saved);
  const give = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `afripot-menu-qr.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say(`${ext.toUpperCase()} saved to your downloads`); };
  const save = async (e) => {
    e.preventDefault();
    if (!(await ask('Make a new QR code?', { more: 'Changing the address makes a new code. Codes you already printed keep opening the old address.', yes: 'Change address' }))) return;
    t.run(async () => { await api('/admin/settings', 'PUT', { menu_url: url }); await reload(); say('Address saved'); });
  };
  return (
    <>
      <Head title="QR code" sub="Customers scan it and the menu opens." />
      <div className="qr">
        <div className="code" dangerouslySetInnerHTML={{ __html: qrSvg(code) }} />
        <div>
          <div className="addr"><a href={saved} target="_blank" rel="noreferrer">{saved.replace(/^https?:\/\//, '')}</a><button onClick={async () => { try { await navigator.clipboard.writeText(saved); say('Address copied'); } catch { say(saved); } }}><Icon n="copy" />Copy</button></div>
          <div className="gets">
            <button onClick={() => give(qrPdf(code), 'pdf')}><Icon n="down" /><b>PDF</b><span>For printing</span></button>
            <button onClick={async () => give(await qrPng(code), 'png')}><Icon n="down" /><b>PNG</b><span>For WhatsApp and social media</span></button>
            <button onClick={() => give(new Blob([qrSvg(code)], { type: 'image/svg+xml' }), 'svg')}><Icon n="down" /><b>SVG</b><span>For a designer</span></button>
          </div>
          <p className="warn">{local ? 'This address only works on your own network. Set your real web address before you print.' : 'Before you print many, print one and scan it with a phone.'}</p>
          <p className="soft">Changing prices, items or photos never changes this code.</p>
          {owner && <form className="tile" onSubmit={save}>
            <Field label="Menu web address"><span className="join"><input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} /><button disabled={t.busy || url === saved}>Save</button></span></Field>
            <Err>{t.error}</Err>
          </form>}
        </div>
      </div>
    </>
  );
}

// ---------- people
export function People({ user, say }) {
  const t = useTask(), [users, setUsers] = useState([]);
  const load = useCallback(() => api('/admin/users').then((r) => setUsers(r.users)), []);
  useEffect(() => { t.run(load); }, [load]); // eslint-disable-line
  const add = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); t.run(async () => { await api('/admin/users', 'POST', b); form.reset(); await load(); say(`${b.name} can now log in`); }); };
  const reset = async (u) => { const p = await ask(`New password for ${u.name}`, { input: 'At least 10 characters', yes: 'Change password' }); if (p) t.run(async () => { await api(`/admin/users/${u.id}/password`, 'PUT', { password: p }); say(`Password changed for ${u.name}`); }); };
  const remove = async (u) => (await ask(`Remove ${u.name}?`, { more: 'They are logged out and can no longer change the menu.', yes: 'Remove', danger: true })) && t.run(async () => { await api(`/admin/users/${u.id}`, 'DELETE'); await load(); say(`${u.name} removed`); });
  return (
    <>
      <Head title="People" sub="Editors change prices, items, categories and photos. Owners also manage people, the QR address and settings." />
      <div className="persons">
        {users.map((u) => (
          <div className="person" key={u.id}>
            <span className="face" aria-hidden="true">{u.name.trim()[0]?.toUpperCase()}</span>
            <div><b>{u.name}{u.id === user.id && ' (you)'}</b><small>{u.email}</small></div>
            <span className="tag">{u.role === 'owner' ? 'Owner' : 'Editor'}</span>
            {u.id !== user.id && <span className="btns"><button onClick={() => reset(u)}><Icon n="key" />New password</button><button className="danger" onClick={() => remove(u)}><Icon n="bin" />Remove</button></span>}
          </div>
        ))}
      </div>
      <Err>{t.error}</Err>
      <form className="tile" onSubmit={add}>
        <h2>Add a person</h2>
        <div className="inline">
          <Field label="Name"><input name="name" required /></Field>
          <Field label="Email"><input name="email" type="email" required autoComplete="off" /></Field>
          <Field label="Password"><input name="password" type="password" required minLength={10} autoComplete="new-password" /></Field>
          <Field label="Can"><select name="role"><option value="editor">Edit the menu</option><option value="owner">Do everything</option></select></Field>
          <button className="primary" disabled={t.busy}><Icon n="plus" />Add</button>
        </div>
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
  const restore = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file || !(await ask('Replace the whole menu?', { more: 'Every category, item, price and photo on this menu is replaced with the ones in the file.', yes: 'Replace', danger: true }))) return;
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
export function Settings({ data, reload, say, owner }) {
  const t = useTask(), p = useTask(), s = data.settings, [kit, setKit] = useState(s.adobe_kit);
  const set = (b) => t.run(async () => { await api('/admin/settings', 'PUT', b); await reload(); say('Setting published'); });
  const pass = (e) => { e.preventDefault(); const form = e.target, b = Object.fromEntries(new FormData(form)); p.run(async () => { await api('/admin/me/password', 'PUT', b); form.reset(); say('Password changed'); }); };
  return (
    <>
      <Head title="Settings" />
      <div className="cards">
      {owner && <section className="card">
        <Field label="How prices are written" hint="The printed menu mixes both styles from line to line.">
          <select value={s.number_style} disabled={t.busy} onChange={(e) => set({ number_style: e.target.value })}><option value="printed">Same as the printed menu</option><option value="comma">Always 5,000</option><option value="plain">Always 5000</option></select>
        </Field>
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
      </div>
    </>
  );
}

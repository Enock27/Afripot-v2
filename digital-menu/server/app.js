import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { createHash, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import * as auth from './auth.js';
import * as shop from './shop.js';

// The host fills this in: it runs after every published change, to clear copies kept near customers.
export const hooks = { changed: async () => {} };

const app = new Hono().basePath('/api');
class Bad extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }

app.onError((e, c) => {
  if (e instanceof Bad) return c.json({ error: e.message }, e.status);
  if (e instanceof SyntaxError) return c.json({ error: 'The request could not be read.' }, 400);
  console.error(e);
  return c.json({ error: 'Something went wrong on the server. Nothing was saved. Please try again.' }, 500);
});
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// ---------- checks on what comes in
const text = (v, label, max, required = false) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim();
  if (required && !s) throw new Bad(`${label} is needed.`);
  if (s.length > max) throw new Bad(`${label} is too long (${max} letters at most).`);
  return s;
};
const money = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 99_999_999) throw new Bad('A price must be a whole number in RWF, for example 5000.');
  return n;
};
const emailOf = (v) => {
  const s = String(v ?? '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) || s.length > 200) throw new Bad('Please enter a valid email address.');
  return s;
};
const passwordOf = (v) => {
  const s = String(v ?? '');
  if (s.length < 10) throw new Bad('The password must have at least 10 characters.');
  if (s.length > 200) throw new Bad('The password is too long.');
  return s;
};
const bump = (q) => q("UPDATE settings SET value=(value::bigint+1)::text WHERE key='revision'");
const settings = async (q) => Object.fromEntries((await q('SELECT key,value FROM settings')).map((r) => [r.key, r.value]));

// ---------- public menu (no login)
app.get('/menu', async (c) => {
  const d = await db();
  const state = await shop.sync(d); // prices and sold-out dishes, as they are in the order manager
  const s = await settings(d.query);
  // the time of the last change to a dish: a text corrected by a migration must reach browsers that keep a copy too
  const [{ at }] = await d.query('SELECT extract(epoch FROM max(updated_at))::bigint::text AS at FROM items');
  const tag = `"v4-r${s.revision}-${at}-${state.tag}"`; // raise v4 when the shape of this answer changes
  c.header('Cache-Control', 'public, max-age=0, must-revalidate');
  c.header('ETag', tag);
  if ((c.req.header('if-none-match') || '').includes(tag)) return c.body(null, 304);
  c.header('Netlify-CDN-Cache-Control', 'public, durable, s-maxage=60, stale-while-revalidate=120');
  c.header('Netlify-Cache-Tag', 'menu');
  const cats = await d.query('SELECT id,name,section,layout FROM categories WHERE active ORDER BY sort,id');
  const items = await d.query(
    `SELECT i.id,i.category_id cat,i.slot_id slot,i.name,i.description "desc",i.measure,i.price,i.price2,i.image_id photo
     FROM items i JOIN categories k ON k.id=i.category_id WHERE i.active AND k.active ORDER BY i.sort,i.id`);
  return c.json({ rev: +s.revision, style: s.number_style, jump: s.jump_button === 'on', kit: s.adobe_kit, contact: { phone: s.contact_phone, email: s.contact_email, web: s.contact_web }, cats, items: items.map((i) => ({ ...i, ...state.of(i.id) })) });
});

app.get('/photo/:id', async (c) => {
  const [r] = await (await db()).query('SELECT mime,bytes FROM images WHERE id=$1', [c.req.param('id')]);
  if (!r) return c.json({ error: 'Not found' }, 404);
  return c.body(new Uint8Array(r.bytes), 200, {
    'Content-Type': r.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'Netlify-CDN-Cache-Control': 'public, durable, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff',
  });
});

// ---------- everything below changes data or needs a login
app.use('*', async (c, next) => {
  c.header('Cache-Control', 'no-store');
  if (!['GET', 'HEAD'].includes(c.req.method)) {
    const origin = c.req.header('origin');
    const host = c.req.header('x-forwarded-host') || c.req.header('host') || new URL(c.req.url).host;
    if (c.req.header('x-afripot') !== '1' || (origin && origin.replace(/^https?:\/\//, '') !== host)) throw new Bad('Request refused.', 403);
  }
  await next();
});
app.use('*', bodyLimit({ maxSize: 4 * 1024 * 1024, onError: (c) => c.json({ error: 'That file is too big.' }, 413) }));

const pub = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role });
const ipOf = (c) => c.env?.ip || 'unknown';

app.get('/session', async (c) => {
  const u = await auth.currentUser(c);
  const [n] = await (await db()).query('SELECT count(*)::int n FROM users');
  return c.json({ user: u ? pub(u) : null, needsSetup: n.n === 0 });
});

// The very first account. Needs the setup code, and only works while no account exists.
app.post('/setup', async (c) => {
  const b = await c.req.json();
  const ip = ipOf(c);
  if (await auth.tooManyTries('setup', ip)) throw new Bad('Too many tries. Please wait 15 minutes.', 429);
  const print = (s) => createHash('sha256').update(s).digest('hex');
  const got = Buffer.from(print(String(b.code ?? '').trim()));
  const wanted = [(await settings((await db()).query)).setup_hash, (process.env.SETUP_CODE || '').length >= 8 && print(process.env.SETUP_CODE)].filter(Boolean);
  if (!wanted.some((w) => timingSafeEqual(Buffer.from(w), got))) { await auth.noteFailure('setup', ip); throw new Bad('That setup code is not right.', 403); }
  const id = auth.newId(), email = emailOf(b.email), name = text(b.name, 'Your name', 80, true), hash = await auth.hashPassword(passwordOf(b.password));
  const made = await (await db()).tx(async (q) => {
    await q('LOCK TABLE users IN EXCLUSIVE MODE');
    return q("INSERT INTO users(id,email,name,role,password_hash) SELECT $1,$2,$3,'owner',$4 WHERE NOT EXISTS (SELECT 1 FROM users) RETURNING id", [id, email, name, hash]);
  });
  if (made.length) await (await db()).query("DELETE FROM settings WHERE key='setup_hash'");
  if (!made.length) throw new Bad('An owner account already exists. Please log in.', 409);
  await auth.startSession(c, id);
  return c.json({ user: { id, email, name, role: 'owner' } });
});

app.post('/login', async (c) => {
  const b = await c.req.json();
  const email = String(b.email ?? '').trim().toLowerCase().slice(0, 200), ip = ipOf(c);
  if (await auth.tooManyTries(email, ip)) throw new Bad('Too many wrong tries. Please wait 15 minutes.', 429);
  const [u] = await (await db()).query('SELECT * FROM users WHERE email=$1', [email]);
  const ok = await auth.checkPassword(String(b.password ?? '').slice(0, 200), u ? u.password_hash : await auth.decoyHash());
  if (!u || !ok) { await auth.noteFailure(email, ip); throw new Bad('The email or password is not right.', 401); }
  await auth.clearFailures(email);
  await auth.startSession(c, u.id);
  return c.json({ user: pub(u) });
});
app.post('/logout', async (c) => { await auth.endSession(c); return c.json({ ok: true }); });

const admin = new Hono();
admin.use('*', async (c, next) => {
  const u = await auth.currentUser(c);
  if (!u) throw new Bad('Please log in.', 401);
  c.set('user', u);
  await next();
  if (c.req.method !== 'GET' && c.res.ok) await hooks.changed().catch((e) => console.error('could not clear the cached menu:', e.message));
});
const ownerOnly = async (c, next) => {
  if (c.get('user').role !== 'owner') throw new Bad('Only an owner can do this.', 403);
  await next();
};

admin.get('/menu', async (c) => {
  const d = await db();
  await shop.sync(d);
  return c.json({
    shop: shop.linked(),
    categories: await d.query('SELECT id,name,section,layout,active,(SELECT count(*)::int FROM items WHERE category_id=c.id) items FROM categories c ORDER BY sort,id'),
    items: await d.query('SELECT id,category_id,slot_id,name,description,measure,price,price2,printed_price,printed_price2,image_id,active FROM items ORDER BY sort,id'),
    settings: { ...(await settings(d.query)), setup_hash: undefined },
  });
});

// Save many prices together: all of them are published, or none. Dishes that can be ordered online
// take their price from the order manager, so those are refused here.
admin.put('/prices', async (c) => {
  const { prices } = await c.req.json();
  if (!Array.isArray(prices) || !prices.length || prices.length > 2000) throw new Bad('No prices to save.');
  const rows = prices.map((p) => [String(p.id), money(p.price), money(p.price2)]);
  await (await db()).tx(async (q) => {
    for (const r of rows) {
      if (shop.owns(r[0])) throw new Bad(MANAGED, 409);
      const hit = await q('UPDATE items SET price=$2,price2=$3,updated_at=now() WHERE id=$1 RETURNING id', r);
      if (!hit.length) throw new Bad('One of these items no longer exists. Please reload the page.', 409);
    }
    await bump(q);
  });
  return c.json({ saved: rows.length });
});

const MANAGED = 'This price comes from the order manager. Change it there: the website and the app follow.';
const categoryOf = async (q, id) => {
  const [k] = await q('SELECT * FROM categories WHERE id=$1', [String(id)]);
  if (!k) throw new Bad('Please choose a category.');
  return k;
};
const freeSlot = async (q, cat) => (await q(
  "SELECT id FROM slots s WHERE category_id=$1 AND kind<>'note' AND NOT EXISTS (SELECT 1 FROM items WHERE slot_id=s.id) ORDER BY id LIMIT 1", [cat]))[0]?.id ?? null;

admin.post('/items', async (c) => {
  const b = await c.req.json();
  const v = [text(b.name, 'The item name', 90, true), text(b.description, 'The description', 300), text(b.measure, 'The size', 30), money(b.price), money(b.price2)];
  const id = await (await db()).tx(async (q) => {
    const k = await categoryOf(q, b.category_id), id = auth.newId();
    await q(`INSERT INTO items(id,category_id,slot_id,name,description,measure,price,price2,sort)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,(SELECT coalesce(max(sort),0)+10 FROM items))`,
      [id, k.id, await freeSlot(q, k.id), v[0], v[1], v[2], v[3], k.layout === 'table' ? v[4] : null]);
    await bump(q);
    return id;
  });
  return c.json({ id });
});

admin.put('/items/:id', async (c) => {
  const b = await c.req.json(), id = c.req.param('id');
  const v = [text(b.name, 'The item name', 90, true), text(b.description, 'The description', 300), text(b.measure, 'The size', 30), money(b.price), money(b.price2), b.active !== false];
  await (await db()).tx(async (q) => {
    const [it] = await q('SELECT * FROM items WHERE id=$1 FOR UPDATE', [id]);
    if (!it) throw new Bad('This item no longer exists.', 404);
    if (shop.owns(id)) [v[3], v[4]] = [it.price, it.price2]; // set in the order manager
    const k = await categoryOf(q, b.category_id);
    const slot = k.id === it.category_id ? it.slot_id : await freeSlot(q, k.id);
    await q('UPDATE items SET name=$2,description=$3,measure=$4,price=$5,price2=$6,active=$7,category_id=$8,slot_id=$9,updated_at=now() WHERE id=$1',
      [id, ...v.slice(0, 4), k.layout === 'table' ? v[4] : null, v[5], k.id, slot]);
    await bump(q);
  });
  return c.json({ ok: true });
});

admin.patch('/items/:id/active', async (c) => {
  const { active } = await c.req.json();
  await (await db()).tx(async (q) => {
    const r = await q('UPDATE items SET active=$2,updated_at=now() WHERE id=$1 RETURNING id', [c.req.param('id'), active === true]);
    if (!r.length) throw new Bad('This item no longer exists.', 404);
    await bump(q);
  });
  return c.json({ ok: true });
});

admin.delete('/items/:id', async (c) => {
  await (await db()).tx(async (q) => {
    const [r] = await q('DELETE FROM items WHERE id=$1 RETURNING image_id', [c.req.param('id')]);
    if (!r) throw new Bad('This item no longer exists.', 404);
    if (r.image_id) await q('DELETE FROM images WHERE id=$1', [r.image_id]);
    await bump(q);
  });
  return c.json({ ok: true });
});

const kindOf = (b) => {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  throw new Bad('Please choose a JPG, PNG or WebP photo.');
};
admin.put('/items/:id/photo', async (c) => {
  const bytes = Buffer.from(await c.req.arrayBuffer());
  if (bytes.length < 100) throw new Bad('That photo is empty.');
  const mime = kindOf(bytes), pid = auth.newId();
  await (await db()).tx(async (q) => {
    const [it] = await q('SELECT image_id FROM items WHERE id=$1 FOR UPDATE', [c.req.param('id')]);
    if (!it) throw new Bad('This item no longer exists.', 404);
    await q('INSERT INTO images(id,mime,bytes) VALUES ($1,$2,$3)', [pid, mime, bytes]);
    await q('UPDATE items SET image_id=$2,updated_at=now() WHERE id=$1', [c.req.param('id'), pid]);
    if (it.image_id) await q('DELETE FROM images WHERE id=$1', [it.image_id]);
    await bump(q);
  });
  return c.json({ image_id: pid });
});
admin.delete('/items/:id/photo', async (c) => {
  await (await db()).tx(async (q) => {
    await q('DELETE FROM images WHERE id=(SELECT image_id FROM items WHERE id=$1)', [c.req.param('id')]);
    await bump(q);
  });
  return c.json({ ok: true });
});

admin.post('/categories', async (c) => {
  const b = await c.req.json();
  const name = text(b.name, 'The category name', 40, true);
  if (!['food', 'drinks'].includes(b.section)) throw new Bad('Choose the food or the drinks menu.');
  const id = auth.newId();
  await (await db()).tx(async (q) => {
    await q('INSERT INTO categories(id,name,section,sort) VALUES ($1,$2,$3,(SELECT max(sort)+10 FROM categories WHERE section=$3))', [id, name, b.section]);
    await bump(q);
  });
  return c.json({ id });
});
admin.put('/categories/:id', async (c) => {
  const b = await c.req.json();
  await (await db()).tx(async (q) => {
    const r = await q('UPDATE categories SET name=$2,active=$3 WHERE id=$1 RETURNING id', [c.req.param('id'), text(b.name, 'The category name', 40, true), b.active !== false]);
    if (!r.length) throw new Bad('This category no longer exists.', 404);
    await bump(q);
  });
  return c.json({ ok: true });
});
admin.delete('/categories/:id', async (c) => {
  await (await db()).tx(async (q) => {
    const [n] = await q('SELECT count(*)::int n FROM items WHERE category_id=$1', [c.req.param('id')]);
    if (n.n) throw new Bad(`This category still has ${n.n} item${n.n > 1 ? 's' : ''}. Move or delete them first.`, 409);
    await q('DELETE FROM categories WHERE id=$1', [c.req.param('id')]);
    await bump(q);
  });
  return c.json({ ok: true });
});

admin.put('/settings', ownerOnly, async (c) => {
  const b = await c.req.json(), set = {};
  if ('menu_url' in b) {
    let u; try { u = new URL(String(b.menu_url).trim()); } catch { throw new Bad('Please enter a full address, for example https://menu.afripotcuisine.kitchen'); }
    if (!['https:', 'http:'].includes(u.protocol)) throw new Bad('The address must start with https://');
    set.menu_url = u.href.replace(/\/$/, '');
  }
  if ('number_style' in b) { if (!['printed', 'comma', 'plain'].includes(b.number_style)) throw new Bad('Unknown number style.'); set.number_style = b.number_style; }
  if ('jump_button' in b) set.jump_button = b.jump_button === 'on' ? 'on' : 'off';
  if ('adobe_kit' in b) { const k = String(b.adobe_kit).trim(); if (k && !/^[a-z0-9]{5,12}$/.test(k)) throw new Bad('An Adobe project ID is about 7 small letters and numbers.'); set.adobe_kit = k; }
  for (const [k, label] of [['contact_phone', 'The phone number'], ['contact_email', 'The email'], ['contact_web', 'The website']]) if (k in b) set[k] = text(b[k], label, 60, true);
  await (await db()).tx(async (q) => {
    for (const [k, v] of Object.entries(set)) await q('UPDATE settings SET value=$2 WHERE key=$1', [k, v]);
    await bump(q);
  });
  return c.json({ ok: true });
});

// Puts a backup file back: used to move the menu from a computer to the online site. Photos follow one by one.
admin.post('/restore', ownerOnly, async (c) => {
  const b = await c.req.json();
  if (b.kind !== 'afripot-menu' || !Array.isArray(b.categories) || !Array.isArray(b.items) || !b.categories.length || b.items.length > 5000) throw new Bad('This is not an AfriPot menu backup file.');
  const idOf = (v) => { if (!/^[\w-]{1,60}$/.test(String(v))) throw new Bad('The backup file is damaged.'); return String(v); };
  const cats = b.categories.map((k, i) => {
    if (!['food', 'drinks'].includes(k.section) || !['list', 'table'].includes(k.layout)) throw new Bad('The backup file is damaged.');
    return [idOf(k.id), text(k.name, 'A category name', 40, true), k.section, k.layout, (i + 1) * 10, k.active !== false];
  });
  const items = b.items.map((i, n) => [idOf(i.id), idOf(i.category_id), i.slot_id ? idOf(i.slot_id) : null, text(i.name, 'An item name', 90, true), text(i.description, 'A description', 300), text(i.measure, 'A size', 30),
    money(i.price), money(i.price2), money(i.printed_price), money(i.printed_price2), i.active !== false, (n + 1) * 10]);
  if (items.some((i) => !cats.some((k) => k[0] === i[1]))) throw new Bad('The backup file is damaged.');
  await (await db()).tx(async (q) => {
    await q('DELETE FROM items'); await q('DELETE FROM images'); await q('DELETE FROM categories');
    for (const k of cats) await q('INSERT INTO categories(id,name,section,layout,sort,active) VALUES ($1,$2,$3,$4,$5,$6)', k);
    for (const i of items) await q('INSERT INTO items(id,category_id,slot_id,name,description,measure,price,price2,printed_price,printed_price2,active,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)', i);
    await bump(q);
  });
  return c.json({ items: items.length });
});

// ---------- people
admin.get('/users', ownerOnly, async (c) => c.json({ users: await (await db()).query('SELECT id,email,name,role FROM users ORDER BY created_at') }));
admin.post('/users', ownerOnly, async (c) => {
  const b = await c.req.json();
  const v = [auth.newId(), emailOf(b.email), text(b.name, 'The name', 80, true), b.role === 'owner' ? 'owner' : 'editor', await auth.hashPassword(passwordOf(b.password))];
  const r = await (await db()).query('INSERT INTO users(id,email,name,role,password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (email) DO NOTHING RETURNING id', v);
  if (!r.length) throw new Bad('Someone already uses that email address.', 409);
  return c.json({ id: v[0] });
});
admin.put('/users/:id/password', ownerOnly, async (c) => {
  const hash = await auth.hashPassword(passwordOf((await c.req.json()).password)), id = c.req.param('id');
  if (id === c.get('user').id) throw new Bad('Change your own password under Settings.');
  await (await db()).tx(async (q) => {
    const r = await q('UPDATE users SET password_hash=$2 WHERE id=$1 RETURNING id', [id, hash]);
    if (!r.length) throw new Bad('That person no longer has an account.', 404);
    await q('DELETE FROM sessions WHERE user_id=$1', [id]);
  });
  return c.json({ ok: true });
});
admin.delete('/users/:id', ownerOnly, async (c) => {
  if (c.req.param('id') === c.get('user').id) throw new Bad('You cannot remove your own account.');
  await (await db()).query('DELETE FROM users WHERE id=$1', [c.req.param('id')]);
  return c.json({ ok: true });
});
admin.put('/me/password', async (c) => {
  const b = await c.req.json(), u = c.get('user');
  if (await auth.tooManyTries(u.email, ipOf(c))) throw new Bad('Too many wrong tries. Please wait 15 minutes.', 429);
  if (!(await auth.checkPassword(String(b.current ?? '').slice(0, 200), u.password_hash))) { await auth.noteFailure(u.email, ipOf(c)); throw new Bad('Your current password is not right.', 403); }
  const hash = await auth.hashPassword(passwordOf(b.password));
  await (await db()).tx(async (q) => {
    await q('UPDATE users SET password_hash=$2 WHERE id=$1', [u.id, hash]);
    await q('DELETE FROM sessions WHERE user_id=$1', [u.id]); // log out everywhere
  });
  await auth.startSession(c, u.id);
  return c.json({ ok: true });
});

app.route('/admin', admin);
export default app;

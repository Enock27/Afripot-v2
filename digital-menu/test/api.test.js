import { test, before } from 'node:test';
import assert from 'node:assert/strict';
process.env.SETUP_CODE = 'unit-test-code';
const { openDatabase, migrate } = await import('../server/local-db.js');
const { db } = await import('../server/db.js');
const { default: app, hooks } = await import('../server/app.js');
const { source } = await import('../server/shop.js');
const fromManager = source.load;
source.load = null; // no order manager in these tests, except in the last ones
let cleared = 0;
hooks.changed = async () => { cleared++; };

let ip = 0;
const call = async (path, { method = 'GET', body, cookie, headers = {}, from = '10.0.0.' + ++ip } = {}) => {
  const raw = body instanceof Uint8Array;
  const r = await app.fetch(new Request('https://menu.test/api' + path, { method, body: raw ? body : body && JSON.stringify(body), headers: { host: 'menu.test', 'x-afripot': '1', ...(cookie ? { cookie } : {}), ...headers } }), { ip: from });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch {}
  return { status: r.status, json, text, headers: r.headers, cookie: r.headers.get('set-cookie')?.split(';')[0] };
};
let owner, editor;
before(async () => { openDatabase('memory'); await migrate(); });

test('the menu starts complete, with no prices', async () => {
  const { json, text } = await call('/menu');
  assert.equal(json.items.length, 324); // 323 items and the accompaniments note
  assert.equal(json.cats.length, 53);
  assert.ok(json.items.every((i) => i.price === null && i.price2 === null));
  assert.ok(!text.includes('printed'.concat('_price')), 'old prices must stay private');
});
test('admin is closed without a login', async () => {
  for (const [m, p] of [['GET', '/admin/menu'], ['PUT', '/admin/prices'], ['POST', '/admin/items'], ['DELETE', '/admin/items/p03-01'], ['GET', '/admin/users']]) assert.equal((await call(p, { method: m, body: m === 'GET' ? undefined : {} })).status, 401, p);
});
test('the code in the setup file is accepted by the online database', async () => {
  const [r] = await (await db()).query("SELECT value FROM settings WHERE key='setup_hash'");
  assert.match(r.value, /^[0-9a-f]{64}$/);
  assert.equal((await (await db()).query("SELECT value FROM settings WHERE key='menu_url'"))[0].value, 'https://menu.afripotcuisine.kitchen');
});
test('the cover pages carry the new email and website', async () => {
  assert.equal((await call('/menu')).json.contact.email, 'afripotcuisine@gmail.com');
  assert.equal((await call('/menu')).json.contact.web, 'afripotcuisine.kitchen');
});
test('first account needs the setup code and works once', async () => {
  const b = { name: 'O', email: 'O@Test.com', password: 'long-password-1' };
  assert.equal((await call('/setup', { method: 'POST', body: { ...b, code: 'nope' } })).status, 403);
  assert.equal((await call('/setup', { method: 'POST', body: { ...b, code: 'unit-test-code', password: 'short' } })).status, 400);
  const r = await call('/setup', { method: 'POST', body: { ...b, code: 'unit-test-code' } });
  assert.equal(r.status, 200); owner = r.cookie;
  assert.match(r.headers.get('set-cookie'), /^__Host-afripot=.*HttpOnly.*Secure.*SameSite=Strict/);
  assert.equal((await call('/setup', { method: 'POST', body: { ...b, email: 'x@y.zz', code: 'unit-test-code' } })).status, 409);
});
test('the setup code disappears after use and is never shown', async () => {
  assert.equal((await (await db()).query("SELECT 1 FROM settings WHERE key='setup_hash'")).length, 0);
  assert.ok(!(await call('/admin/menu', { cookie: owner })).text.includes('setup_hash'));
});
test('requests from other websites are refused', async () => {
  assert.equal((await call('/admin/prices', { method: 'PUT', cookie: owner, headers: { origin: 'https://evil.test' }, body: { prices: [{ id: 'p03-01', price: 1 }] } })).status, 403);
  assert.equal((await call('/admin/prices', { method: 'PUT', cookie: owner, headers: { 'x-afripot': '' }, body: {} })).status, 403);
});
test('prices publish at once, all or nothing', async () => {
  const before = (await call('/menu')).headers.get('etag');
  assert.equal((await call('/menu', { headers: { 'if-none-match': before } })).status, 304);
  assert.equal((await call('/admin/prices', { method: 'PUT', cookie: owner, body: { prices: [{ id: 'p03-01', price: 3500 }, { id: 'p22-01', price: 6000, price2: 130000 }] } })).status, 200);
  assert.equal(cleared, 1, 'the cached public menu is cleared after publishing');
  const m = (await call('/menu', { headers: { 'if-none-match': before } })).json;
  assert.equal(m.items.find((i) => i.id === 'p03-01').price, 3500);
  assert.equal(m.items.find((i) => i.id === 'p22-01').price2, 130000);
  assert.equal((await call('/admin/prices', { method: 'PUT', cookie: owner, body: { prices: [{ id: 'p03-01', price: 9 }, { id: 'gone', price: 1 }] } })).status, 409);
  for (const price of [-5, 1.5, 'abc', 1e12]) assert.equal((await call('/admin/prices', { method: 'PUT', cookie: owner, body: { prices: [{ id: 'p03-01', price }] } })).status, 400);
  assert.equal((await call('/menu')).json.items.find((i) => i.id === 'p03-01').price, 3500);
  await call('/admin/prices', { method: 'PUT', cookie: owner, body: { prices: [{ id: 'p03-01', price: null }] } });
  assert.equal((await call('/menu')).json.items.find((i) => i.id === 'p03-01').price, null);
});
test('a new item takes the place of a deleted one, else it goes to an extra page', async () => {
  const add = (name) => call('/admin/items', { method: 'POST', cookie: owner, body: { name, category_id: 'pizza', price: 9000 } });
  const a = (await add('A <b>pizza</b>')).json.id;
  assert.equal((await call('/menu')).json.items.find((i) => i.id === a).slot, null);
  await call('/admin/items/p06-10', { method: 'DELETE', cookie: owner });
  const b = (await add('B')).json.id;
  assert.equal((await call('/menu')).json.items.find((i) => i.id === b).slot, 'p06-10');
});
test('hiding an item or category removes it from the public menu', async () => {
  await call('/admin/items/p03-02/active', { method: 'PATCH', cookie: owner, body: { active: false } });
  await call('/admin/categories/beers', { method: 'PUT', cookie: owner, body: { name: 'Beers', active: false } });
  const { items, cats } = (await call('/menu')).json;
  assert.ok(!items.some((i) => i.id === 'p03-02' || i.cat === 'beers') && !cats.some((c) => c.id === 'beers'));
  assert.equal((await call('/admin/categories/wraps', { method: 'DELETE', cookie: owner })).status, 409);
});
test('photos: only real pictures are accepted, old ones are removed', async () => {
  const put = (body) => call('/admin/items/p03-03/photo', { method: 'PUT', cookie: owner, body });
  assert.equal((await put(new TextEncoder().encode('<script>alert(1)</script>'.repeat(9)))).status, 400);
  const png = new Uint8Array(200); png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const one = (await put(png)).json.image_id, two = (await put(png)).json.image_id;
  assert.equal((await call('/photo/' + one)).status, 404);
  assert.equal((await call('/photo/' + two)).headers.get('content-type'), 'image/png');
  assert.equal((await put(new Uint8Array(5 * 1024 * 1024))).status, 413);
});
test('editors can edit the menu but not people or settings', async () => {
  await call('/admin/users', { method: 'POST', cookie: owner, body: { name: 'E', email: 'e@test.com', password: 'editor-password', role: 'editor' } });
  editor = (await call('/login', { method: 'POST', body: { email: 'E@test.com ', password: 'editor-password' } })).cookie;
  assert.equal((await call('/admin/prices', { method: 'PUT', cookie: editor, body: { prices: [{ id: 'p03-04', price: 3000 }] } })).status, 200);
  assert.equal((await call('/admin/users', { cookie: editor })).status, 403);
  assert.equal((await call('/admin/settings', { method: 'PUT', cookie: editor, body: { menu_url: 'https://evil.test' } })).status, 403);
});
test('changing a password logs out other devices', async () => {
  const other = (await call('/login', { method: 'POST', body: { email: 'e@test.com', password: 'editor-password' } })).cookie;
  const r = await call('/admin/me/password', { method: 'PUT', cookie: editor, body: { current: 'editor-password', password: 'editor-password-2' } });
  assert.equal(r.status, 200);
  assert.equal((await call('/admin/menu', { cookie: other })).status, 401);
  assert.equal((await call('/admin/menu', { cookie: r.cookie })).status, 200);
});
test('passwords are stored hashed and guessing is blocked', async () => {
  const [u] = await (await db()).query("SELECT password_hash FROM users WHERE email='o@test.com'");
  assert.ok(!u.password_hash.includes('long-password'));
  for (let i = 0; i < 8; i++) assert.equal((await call('/login', { method: 'POST', body: { email: 'o@test.com', password: 'guess' + i } })).status, 401);
  assert.equal((await call('/login', { method: 'POST', body: { email: 'o@test.com', password: 'long-password-1' } })).status, 429);
});
test('a backup moves the whole menu to another copy', async () => {
  const { categories, items } = (await call('/admin/menu', { cookie: owner })).json;
  const file = { kind: 'afripot-menu', categories, items };
  await call('/admin/prices', { method: 'PUT', cookie: owner, body: { prices: [{ id: 'p03-05', price: 777 }] } });
  assert.equal((await call('/admin/restore', { method: 'POST', cookie: owner, body: { ...file, kind: 'x' } })).status, 400);
  assert.equal((await call('/admin/restore', { method: 'POST', cookie: owner, body: { ...file, items: [...items, items[0]] } })).status, 500);
  assert.equal((await call('/admin/menu', { cookie: owner })).json.items.find((i) => i.id === 'p03-05').price, 777, 'a failed restore changes nothing');
  assert.equal((await call('/admin/restore', { method: 'POST', cookie: owner, body: file })).status, 200);
  const now = (await call('/admin/menu', { cookie: owner })).json.items;
  assert.deepEqual(now.map((i) => [i.id, i.name, i.price, i.slot_id]), items.map((i) => [i.id, i.name, i.price, i.slot_id]));
});
test('log out ends the session on the server', async () => {
  await call('/logout', { method: 'POST', cookie: owner });
  assert.equal((await call('/admin/menu', { cookie: owner })).status, 401);
});

test('prices and sold-out dishes follow the order manager', async () => {
  const p = (slug, current_price, is_available = true, options = []) => ({ slug, current_price, is_available, categories: { is_active: true }, product_modifier_groups: options.length ? [{ modifier_groups: { is_active: true, modifier_options: options } }] : [] });
  let rolex = p('rolex', 3300);
  const rest = Array.from({ length: 60 }, (_, n) => p('other-' + n, 100));
  source.load = async () => [rolex, p('grilled-tilapia', 15000, false), p('jameson-irish-whiskey-shot', 5500), p('jameson-irish-whiskey-bottle', 91000), p('whole-fish-or-chicken', 25000, true, [{ name: 'Fish', price_delta: 6000, is_active: true }]), ...rest];
  source.every = 0;
  const item = async (id) => (await call('/menu')).json.items.find((i) => i.id === id);
  assert.deepEqual([(await item('p03-01')).price, (await item('p03-01')).o], [3300, 'rolex']);
  assert.equal((await item('p05-03')).out, true);
  assert.equal((await item('p05-03')).o, undefined);
  const j = await item('p22-01');
  assert.deepEqual([j.price, j.price2, j.o], [5500, 91000, ['jameson-irish-whiskey-shot', 'jameson-irish-whiskey-bottle']]);
  assert.equal((await item('p07-11')).price, 31000); // a dish that is one option of a product
  assert.equal((await item('p04-09')).o, undefined); // not sold online

  const tag = (await call('/menu')).headers.get('etag');
  rolex = p('rolex', 3300, false);
  assert.notEqual((await call('/menu')).headers.get('etag'), tag);

  // The order manager cannot be reached, or sends nonsense: the last prices stay.
  source.load = async () => [];
  assert.equal((await item('p03-01')).price, 3300);
  source.load = async () => { throw new Error('offline'); };
  assert.equal((await item('p03-01')).price, 3300);
});
test('every link names a line of the menu', async () => {
  const { default: links } = await import('../server/order-links.js');
  const ids = new Set((await (await db()).query('SELECT id FROM items')).map((r) => r.id));
  // The t… lines came later, straight into the live database; p06-10 was deleted by a test above.
  assert.deepEqual(Object.keys(links).filter((id) => id[0] === 'p' && id !== 'p06-10' && !ids.has(id)), []);
  assert.equal(typeof fromManager, 'function');
});

test('a text corrected by a database migration reaches browsers that keep a copy', async () => {
  const tag = (await call('/menu')).headers.get('etag');
  await (await db()).query("UPDATE items SET description='New words', updated_at=now()+interval '1 hour' WHERE id='p03-01'");
  const again = await call('/menu', { headers: { 'if-none-match': tag } });
  assert.equal(again.status, 200);
  assert.equal(again.json.items.find((i) => i.id === 'p03-01').desc, 'New words');
});

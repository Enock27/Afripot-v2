// One price list: dishes that can be ordered online take their price, and "sold out today", from the
// order manager's database (Supabase), the same one the phone app uses. The prices are copied into the
// menu's own database, so the menu still opens, with the last known prices, if that one cannot be reached.
import { createHash } from 'node:crypto';
import LINKS from './order-links.js';

const URL = 'https://sobwafvbutemfrxvgfti.supabase.co/rest/v1/products?select=slug,current_price,is_available,categories!inner(is_active),product_modifier_groups(modifier_groups(is_active,modifier_options(name,price_delta,is_active)))&is_published=eq.true&archived_at=is.null&categories.is_active=eq.true&limit=1000';
const KEY = 'sb_publishable_Wb_0WnAs24ORrai3qh76Fw_a_k51oLq'; // public by design: it only reads what customers may see

export const source = {
  every: 30_000, // look again at most this often
  async load() {
    const r = await fetch(URL, { headers: { apikey: KEY }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(`order manager answered ${r.status}`);
    return r.json();
  },
};

const split = (link) => { const [slug, option] = link.split(':'); return { slug, option }; };
const pair = (id) => { const l = LINKS[id]; return !l ? null : Array.isArray(l) ? l : [l, null]; };
let last = { at: 0, products: null }, busy = null;

// Price now, or null when it is not on the app's menu any more.
function priceOf(link) {
  if (!link) return null;
  const { slug, option } = split(link), p = last.products?.get(slug);
  if (!p) return null;
  let n = Number(p.current_price);
  if (option) {
    const o = p.product_modifier_groups.map((g) => g.modifier_groups).filter((g) => g?.is_active).flatMap((g) => g.modifier_options).find((x) => x.is_active && x.name === option);
    if (!o) return null;
    n += Number(o.price_delta);
  }
  return Number.isInteger(n) && n > 0 ? n : null;
}

async function read(d) {
  const rows = await source.load();
  if (!Array.isArray(rows) || rows.length < 50) throw new Error('the order manager sent no menu'); // never empty the website because of a bad answer
  last = { at: Date.now(), products: new Map(rows.map((p) => [p.slug, p])) };
  const ids = Object.keys(LINKS), changed = [];
  for (const i of await d.query('SELECT id,price,price2 FROM items WHERE id = ANY($1)', [ids])) {
    const [a, b] = pair(i.id), one = priceOf(a) ?? i.price, two = priceOf(b) ?? i.price2;
    if (one !== i.price || two !== i.price2) changed.push([i.id, one, two]);
  }
  if (changed.length) await d.tx(async (q) => {
    for (const r of changed) await q('UPDATE items SET price=$2,price2=$3,updated_at=now() WHERE id=$1', r);
    await q("UPDATE settings SET value=(value::bigint+1)::text WHERE key='revision'");
  });
}

export async function sync(d) {
  if (source.load && Date.now() - last.at > source.every) {
    busy ??= read(d).catch((e) => { console.error('order manager:', e.message); last.at = Date.now() - source.every + 10_000; }).finally(() => { busy = null; });
    await busy;
  }
  const out = last.products ? Object.keys(LINKS).filter((id) => pair(id).filter(Boolean).every((l) => !can(l))) : [];
  return { tag: last.products ? createHash('sha1').update(out.join()).digest('hex').slice(0, 8) : 'x', of };
}
const can = (l) => priceOf(l) != null && last.products.get(split(l).slug).is_available;

// What the menu needs to know about a line: `o`, how to order it (one name, or shot and bottle), or `out`, sold out today.
function of(id) {
  const l = pair(id);
  if (!l || !last.products) return {};
  const ok = l.map((x) => (x && can(x) ? x : null));
  if (ok[0] || ok[1]) return { o: LINKS[id].map ? ok : ok[0] };
  return l.some((x) => x && last.products.has(split(x).slug)) ? { out: true } : {};
}
export const owns = (id) => !!source.load && id in LINKS;
export const linked = () => (source.load ? Object.keys(LINKS) : []);

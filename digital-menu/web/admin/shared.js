import { GROUPS, groupOf } from '../groups.js';
import { parsePrice } from './api.js';

export { GROUPS, groupOf };
export const NOTE = 'p11-13'; // a line of text on the printed menu, not a dish
export const twoPrices = (c) => c.layout === 'table';
export const plain = (n) => (n === n.toUpperCase() ? n[0] + n.slice(1).toLowerCase() : n);
// Two printed categories are both called Boilo, so staff also see the page number.
export const label = (c, cats, layout) => plain(cats.filter((k) => k.name === c.name).length > 1 ? `${c.name} (page ${layout.pages.find((p) => p.cats.includes(c.id))?.n ?? 'extra'})` : c.name);
export const noPrice = (i, c) => i.price == null && (!twoPrices(c) || i.price2 == null) && i.slot_id !== NOTE;
export const changedItems = (items, draft) => items.filter((i) => draft[i.id] && ['price', 'price2'].some((k) => draft[i.id][k] !== undefined && parsePrice(draft[i.id][k]) !== i[k]));
// The sections of a group, in the same order as the bar of the public menu.
export const catsOf = (cats, sec, id) => {
  const g = GROUPS[sec].find((k) => k.id === id), at = (c) => { const i = g.cats.indexOf(c.id); return i < 0 ? 99 : i; };
  return cats.filter((c) => c.section === sec && groupOf(c) === id).sort((a, b) => at(a) - at(b));
};

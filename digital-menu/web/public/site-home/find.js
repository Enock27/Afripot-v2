// A copy of the search of the digital menu (web/find.js).
// Search that forgives spelling: "omelette" also finds "OMOLETTE".
export const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();

export function near(a, b, max) { // letters to change, add, remove or swap, up to max
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two, one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(row[j - 1] + 1, one[j] + 1, one[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    [two, one] = [one, row];
  }
  return one[b.length];
}

const hit = (word, words) => {
  let best = 0;
  for (const w of words) {
    if (w === word) return 4;
    if (w.startsWith(word)) best = Math.max(best, 3);
    else if (word.length > 2 && w.includes(word)) best = Math.max(best, 2);
    else if (word.length > 3) {
      const max = word.length > 5 ? 2 : 1;
      if (w[0] === word[0] && (near(w, word, max) <= max || near(w.slice(0, word.length), word, 1) <= 1)) best = Math.max(best, 1);
    }
  }
  return best;
};

export function index(menu) {
  const cats = new Map(menu.cats.map((c) => [c.id, c]));
  return menu.items.filter((i) => cats.has(i.cat)).map((it) => {
    const cat = cats.get(it.cat);
    return { it, cat, name: plain(it.name).split(' '), more: plain(`${it.desc} ${cat.name}`).split(' ') };
  });
}

export function search(list, q) {
  const words = plain(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  const out = [];
  let sure = false;
  list.forEach((e, n) => {
    let score = 0, loose = false;
    for (const w of words) {
      const a = hit(w, e.name), b = a > 1 ? 0 : hit(w, e.more);
      if (!a && !b) return;
      if (w.length < 6 && Math.max(a, b) === 1) loose = true; // a short word that is only close
      score += Math.max(a * 10 + (e.name[0].startsWith(w) ? 3 : 0), b * 3);
    }
    sure ||= !loose;
    out.push({ ...e, score, n, loose });
  });
  return out.filter((e) => !sure || !e.loose).sort((a, b) => b.score - a.score || a.n - b.n);
}

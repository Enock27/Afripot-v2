export async function api(path, method = 'GET', body) {
  const raw = body instanceof Blob;
  let r;
  try {
    r = await fetch('/api' + path, { method, headers: { 'x-afripot': '1', ...(body && !raw ? { 'content-type': 'application/json' } : {}) }, body: body ? (raw ? body : JSON.stringify(body)) : undefined });
  } catch { throw new Error('No connection. Nothing was saved. Check your internet and try again.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && path !== '/login') dispatchEvent(new Event('logged-out'));
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}
export const fmt = (n) => (n == null ? '' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','));
// Accepts 5000, 5,000 or 5 000. Returns null when empty and undefined when it is not a price.
export function parsePrice(s) {
  const t = String(s ?? '').replace(/rwf/i, '').replace(/[,\s]/g, '');
  return t === '' ? null : /^\d{1,8}$/.test(t) ? +t : undefined;
}
// Photos are made smaller in the browser before they are sent.
export async function shrink(file) {
  let img;
  try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error('This photo could not be opened. Please use a JPG, PNG or WebP photo.'); }
  const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.84));
}

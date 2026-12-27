import QRCode from 'qrcode';

const QUIET = 4;
export function qr(url) {
  const m = QRCode.create(url, { errorCorrectionLevel: 'Q' }).modules, n = m.size, runs = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (!m.get(y, x)) continue;
    let w = 1; while (x + w < n && m.get(y, x + w)) w++;
    runs.push([x + QUIET, y + QUIET, w]); x += w;
  }
  return { size: n + QUIET * 2, runs };
}
export const qrSvg = ({ size, runs }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="100mm" height="100mm" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path d="${runs.map(([x, y, w]) => `M${x} ${y}h${w}v1h-${w}z`).join('')}"/></svg>`;
export function qrPng({ size, runs }) {
  const k = Math.ceil(2400 / size), c = document.createElement('canvas');
  c.width = c.height = size * k;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#000';
  for (const [x, y, w] of runs) g.fillRect(x * k, y * k, w * k, k);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
// A vector PDF, 100 x 100 mm, sharp at any print size.
export function qrPdf({ size, runs }) {
  const P = 283.465, k = P / size, f = (v) => v.toFixed(3);
  const s = '0 g\n' + runs.map(([x, y, w]) => `${f(x * k)} ${f(P - (y + 1) * k)} ${f(w * k)} ${f(k + 0.02)} re`).join('\n') + '\nf';
  const o = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${P} ${P}]/Contents 4 0 R/Resources<<>>>>`, `<</Length ${s.length}>>stream\n${s}\nendstream`];
  let out = '%PDF-1.4\n'; const at = [];
  o.forEach((b, i) => { at.push(out.length); out += `${i + 1} 0 obj\n${b}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 5\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 5/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}

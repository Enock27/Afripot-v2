import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const useTask = () => {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const run = async (fn) => { setBusy(true); setError(''); try { return await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return { busy, error, setError, run };
};
export const Field = ({ label, hint, children }) => <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
// The green top of a page: the title, one line about it, and maybe a search.
export const Head = ({ title, sub, children }) => <header className="pagehead"><h1>{title}</h1>{sub && <p>{sub}</p>}{children}</header>;
export const Err = ({ children }) => (children ? <p className="error" role="alert">{children}</p> : null);
export const Switch = ({ on, label, ...p }) => <button type="button" className="switch" role="switch" aria-checked={on} aria-label={label} title={on ? 'Showing on the menu' : 'Hidden from the menu'} {...p} />;

// A number that counts to its new value.
export function Roll({ n }) {
  const [v, setV] = useState(calm() ? n : 0), at = useRef(calm() ? n : 0);
  useEffect(() => {
    const a = at.current, t0 = performance.now(), d = 700;
    if (a === n) return;
    if (calm() || document.hidden) { at.current = n; setV(n); return; }
    let id = requestAnimationFrame(function f(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / d));
      at.current = Math.round(a + (n - a) * (1 - (1 - k) ** 4)); setV(at.current);
      if (k < 1) id = requestAnimationFrame(f);
    });
    return () => cancelAnimationFrame(id);
  }, [n]);
  return <>{v}</>;
}

// Buttons with one highlight that slides to the chosen one.
export function Glide({ className = '', children, ...p }) {
  const box = useRef(), pill = useRef();
  useLayoutEffect(() => {
    const put = () => {
      const b = box.current?.querySelector('[aria-pressed="true"],[aria-current]'), s = pill.current?.style;
      if (!s) return;
      s.opacity = b ? 1 : 0;
      if (b) { s.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; s.width = b.offsetWidth + 'px'; s.height = b.offsetHeight + 'px'; }
    };
    put();
    const o = new ResizeObserver(put); o.observe(box.current);
    return () => o.disconnect();
  });
  return <div className={'glide ' + className} ref={box} {...p}><span className="pill" ref={pill} aria-hidden="true" />{children}</div>;
}

// A dialog that slides in, and out again when it closes.
export function Sheet({ className, onClose, children, label }) {
  const ref = useRef();
  useEffect(() => { ref.current.showModal(); }, []);
  const close = useCallback(() => {
    const d = ref.current;
    if (!d?.open || d.classList.contains('bye')) return;
    if (calm()) { d.close(); return; }
    d.classList.add('bye');
    setTimeout(() => d.close(), 210);
  }, []);
  return (
    <dialog ref={ref} className={className} aria-label={label} onClose={(e) => e.target === ref.current && onClose()} onCancel={(e) => { if (e.target === ref.current) { e.preventDefault(); close(); } }}
      onPointerDown={(e) => { if (e.target === ref.current) { const b = ref.current.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close(); } }}>
      {typeof children === 'function' ? children(close) : children}
    </dialog>
  );
}

// ask('Delete it?', { yes: 'Delete' }) answers true or false. With `input` it answers the text that was typed.
let show;
export const ask = (text, o = {}) => new Promise((ok) => show({ text, ...o, ok }));
export function Asker() {
  const [q, setQ] = useState(null), answer = useRef(false);
  show = (v) => { answer.current = v.input ? null : false; setQ(v); };
  if (!q) return null;
  return (
    <Sheet className="ask" label={q.text} onClose={() => { q.ok(answer.current); setQ(null); }}>
      {(close) => (
        <form onSubmit={(e) => { e.preventDefault(); answer.current = q.input ? new FormData(e.target).get('v') : true; close(); }}>
          <h2>{q.text}</h2>
          {q.more && <p>{q.more}</p>}
          {q.input && <Field label={q.input}><input name="v" type="password" required minLength={10} autoComplete="new-password" autoFocus /></Field>}
          <footer><button type="button" onClick={close} autoFocus={!q.input}>Cancel</button><button className={q.danger ? 'danger' : 'primary'}>{q.yes || 'Yes'}</button></footer>
        </form>
      )}
    </Sheet>
  );
}

export function Toast({ note, clear }) {
  useEffect(() => { if (!note) return; const t = setTimeout(clear, note.undo ? 7000 : 3500); return () => clearTimeout(t); }, [note, clear]);
  return <div className="toasts" role="status">{note && <div className="toast" key={note.id}><i><Icon n="check" /></i><span>{note.text}</span>{note.undo && <button onClick={() => { clear(); note.undo(); }}>Undo</button>}</div>}</div>;
}

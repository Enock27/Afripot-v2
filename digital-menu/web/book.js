// The booklet: which pages are open, turning them, dragging them, and fitting them to the screen.
import gsap from 'gsap';

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const RATIO = 496.063 / 765.354, OUT = { single: 104, spread: 180 };

export class Book {
  constructor(stage, { page, draw, changed, tap }) {
    Object.assign(this, { stage, box: stage.querySelector('.pages'), page, draw, changed, tap, plan: [], views: [], at: 0, zoom: false, t: { p: 0 } });
    this.drag();
    new ResizeObserver(() => this.fit()).observe(stage);
  }

  // ---- pages and sizes
  set(plan, key) {
    this.plan = plan;
    this.finish();
    this.arrange(key ?? plan[0].key);
  }
  arrange(key) {
    this.views = [];
    if (!this.spread) this.views = this.plan.map((p) => ({ R: p }));
    else for (const s of ['food', 'drinks']) {
      const [cover, ...rest] = this.plan.filter((p) => p.section === s);
      if (cover) this.views.push({ R: cover });
      for (let i = 0; i < rest.length; i += 2) this.views.push({ L: rest[i], R: rest[i + 1] });
    }
    this.at = Math.max(0, this.find(key));
    this.show();
  }
  find(key) { return this.views.findIndex((v) => v.L?.key === key || v.R?.key === key); }
  open(i = this.at) { const v = this.views[i]; return v ? [v.L, v.R].filter(Boolean) : []; }
  fit() {
    const W = this.stage.clientWidth, H = this.stage.clientHeight;
    if (!W || !H) return;
    const spread = innerWidth >= 900 && W / H > 1.2, low = innerHeight < 520;
    const pad = innerWidth >= 900 ? 26 : 0;
    let pw = spread ? Math.min((W - 170) / 2, (H - pad * 2) * RATIO) : Math.min(W, (H - pad * 2) * RATIO);
    if (this.zoom && spread) pw = Math.min((W - 40) / 2, pw * 1.7);
    else if (this.zoom || low) pw = Math.min(W - (low ? 0 : 40), 900);
    pw = Math.floor(pw);
    this.pw = pw;
    this.box.querySelectorAll('.mark').forEach((m) => m.remove());
    this.stage.classList.toggle('scroll', this.zoom || low);
    this.stage.style.setProperty('--pw', `${pw}px`);
    this.stage.style.setProperty('--ph', `${pw / RATIO}px`);
    this.stage.style.setProperty('--n', spread ? 2 : 1);
    if (spread !== this.spread) {
      const key = this.open()[0]?.key;
      this.spread = spread;
      if (this.plan.length) { this.finish(); this.arrange(key); }
    } else this.show();
  }

  // ---- showing
  el(p, side) {
    const el = this.page(p);
    el.classList.toggle('left', side === 'L');
    el.style.setProperty('--w', `${(this.pw * p.w) / 496.063}px`);
    const img = el.firstElementChild, size = `${this.pw}px`;
    if (img.sizes !== size) img.sizes = size;
    if (el.parentNode !== this.box) this.box.append(el);
    this.draw(el);
    return el;
  }
  shift(v) { return this.spread ? (!v.L ? -this.pw / 2 : !v.R ? this.pw / 2 : 0) : 0; } // a closed booklet sits in the middle
  show() {
    if (!this.views.length || !this.pw || this.turning) return;
    const v = this.views[this.at], keep = new Set();
    for (const i of [this.at, this.at + 1, this.at - 1]) {
      const w = this.views[i];
      if (!w) continue;
      for (const s of ['L', 'R']) if (w[s]) {
        const el = this.el(w[s], s), on = i === this.at;
        keep.add(el);
        el.classList.toggle('on', on);
        el.classList.toggle('near', !on);
        el.classList.remove('turning');
        el.inert = !on;
        el.style.transform = el.style.zIndex = '';
        el.querySelector('.shade').style.opacity = 0;
      }
    }
    for (const el of [...this.box.children]) if (!keep.has(el)) el.remove();
    this.box.style.transform = `translateX(${this.shift(v)}px)`;
  }

  // ---- turning. p runs from 0 (this view) to 1 (the next one)
  start(to) {
    const from = this.views[this.at], next = this.views[to], fwd = to > this.at, far = this.spread ? OUT.spread : OUT.single;
    const face = (p, s) => p && this.el(p, s);
    const A = { L: face(from.L, 'L'), R: face(from.R, 'R') }, B = { L: face(next.L, 'L'), R: face(next.R, 'R') };
    this.turning = { to, fwd, far, A, B, x0: this.shift(from), x1: this.shift(next), s0: this.stage.scrollTop };
    for (const el of this.box.children) el.classList.toggle('on', [A.L, A.R, B.L, B.R].includes(el));
    const movers = this.spread ? (fwd ? [A.R, B.L] : [A.L, B.R]) : [fwd ? A.R : B.R];
    for (const el of [A.L, A.R, B.L, B.R]) if (el) { const m = movers.includes(el); el.style.zIndex = m ? 3 : 1; el.classList.toggle('turning', m); }
    this.pose(0);
  }
  pose(p) {
    const T = this.turning;
    if (!T) return;
    this.t.p = p;
    const { A, B, fwd, far } = T, persp = `perspective(${Math.round(this.pw * 5)}px)`;
    const rot = (el, deg, dark, light) => {
      if (!el) return;
      el.style.transform = `${persp} rotateY(${deg}deg)`;
      const s = el.querySelector('.shade');
      s.style.background = `linear-gradient(${el.classList.contains('left') ? 270 : 90}deg, rgb(0 0 0 / .55), rgb(0 0 0 / .1) 45%, rgb(255 255 255 / .2) 78%, rgb(0 0 0 / .2))`;
      s.style.opacity = Math.sin(Math.min(1, p) * Math.PI) * .9;
    };
    const under = (el, q) => { if (el) { const s = el.querySelector('.shade'); s.style.background = `linear-gradient(${el.classList.contains('left') ? 270 : 90}deg, rgb(0 0 0 / .75), rgb(0 0 0 / .15))`; s.style.opacity = q * .75; } };
    if (!this.spread) {
      if (fwd) { rot(A.R, -far * p); under(B.R, 1 - p); } else { rot(B.R, -far * (1 - p)); under(A.R, p); }
    } else if (fwd) { rot(A.R, -180 * p); rot(B.L, 180 * (1 - p)); under(B.R, 1 - p); under(A.L, p > .5 ? p - .5 : 0); }
    else { rot(A.L, 180 * p); rot(B.R, -180 * (1 - p)); under(B.L, 1 - p); under(A.R, p > .5 ? p - .5 : 0); }
    this.box.style.transform = `translateX(${T.x0 + (T.x1 - T.x0) * p}px)`;
  }
  end(done) {
    const T = this.turning;
    if (!T) return;
    this.tween?.kill();
    this.tween = null;
    this.turning = null;
    if (done) { this.at = T.to; this.stage.scrollTop = 0; }
    this.show();
    if (done) this.changed();
    T.resolve?.(done);
  }
  finish() { if (this.turning) this.end(this.tween?.done ?? false); }
  run(done, seconds, ease = 'power2.out') {
    const T = this.turning;
    return new Promise((r) => {
      T.resolve = r;
      this.tween = gsap.to(this.t, { p: done ? 1 : 0, duration: seconds, ease, onUpdate: () => this.pose(this.t.p), onComplete: () => this.end(done) });
      this.tween.done = done;
    });
  }
  async go(to, seconds = .72) {
    this.finish();
    to = Math.max(0, Math.min(this.views.length - 1, to));
    if (to === this.at) return false;
    const mine = (this.asked = {});
    await Promise.race([Promise.all(this.open(to).map((p) => this.draw(this.page(p)))), new Promise((r) => setTimeout(r, 700))]);
    if (mine !== this.asked) return false; // another page was asked for meanwhile
    this.finish();
    if (to === this.at) return false;
    if (calm()) { this.at = to; this.stage.scrollTop = 0; this.show(); this.changed(); return true; }
    this.start(to);
    this.changed(to);
    return this.run(true, seconds, 'power2.inOut');
  }
  step(d, s) { return this.go((this.turning && this.tween?.done ? this.turning.to : this.at) + d, s); }

  // ---- finger and mouse
  drag() {
    let g = null, moved = -1e4;
    const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.05;
    window.visualViewport?.addEventListener('resize', () => { this.stage.style.touchAction = zoomed() ? 'auto' : ''; });
    const S = this.stage;
    S.addEventListener('pointerdown', (e) => {
      if (e.button || !e.isPrimary || zoomed()) { g = null; return; }
      g = { x: e.clientX, y: e.clientY, id: e.pointerId, px: e.clientX, t: e.timeStamp, v: 0, on: false };
    });
    S.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.on) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { g = null; return; }
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.1) return;
        this.finish();
        this.asked = {};
        g.on = true; g.dir = dx < 0 ? 1 : -1; g.x = e.clientX;
        S.setPointerCapture(g.id);
        this.box.classList.add('held');
        g.edge = !this.views[this.at + g.dir];
        if (!g.edge && !calm()) this.start(this.at + g.dir);
        return;
      }
      const dt = e.timeStamp - g.t;
      if (dt > 0) { g.v = .6 * ((e.clientX - g.px) / dt) + .4 * g.v; g.t = e.timeStamp; g.px = e.clientX; }
      const far = -(e.clientX - g.x) * g.dir;
      if (g.edge) this.box.style.transform = `translateX(${this.shift(this.views[this.at]) - g.dir * Math.max(0, far) ** .75}px)`;
      else this.pose(Math.max(0, Math.min(1, far / (this.pw * (this.spread ? 1.7 : .95)))));
    });
    const up = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const h = g; g = null;
      this.box.classList.remove('held');
      if (!h.on) return;
      moved = e.timeStamp;
      if (h.edge) { gsap.to(this.box, { x: this.shift(this.views[this.at]), duration: .35, ease: 'power3.out', onComplete: () => this.show() }); return; }
      if (calm()) { this.go(this.at + h.dir); return; }
      if (!this.turning) return;
      const still = e.timeStamp - h.t > 90, speed = still ? 0 : -h.v * h.dir, p = this.t.p;
      const done = e.type === 'pointerup' && (speed > .25 || (p > .33 && speed > -.2));
      if (done) this.changed(this.turning.to);
      this.run(done, Math.max(.16, (done ? 1 - p : p) * .5));
    };
    S.addEventListener('pointerup', up);
    S.addEventListener('pointercancel', up);
    S.addEventListener('click', (e) => { if (e.timeStamp - moved > 80) this.tap(e); }); // not the click that ends a drag
    let sum = 0, last = 0;
    S.addEventListener('wheel', (e) => {
      if (e.ctrlKey) return;
      const across = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!across && S.classList.contains('scroll')) return;
      e.preventDefault();
      const now = performance.now();
      if (now - last < 620) return;
      sum = now - (this.wheelAt ?? 0) > 260 ? 0 : sum;
      this.wheelAt = now;
      sum += across ? e.deltaX : e.deltaY;
      if (Math.abs(sum) > 36) { last = now; this.step(Math.sign(sum), .6); sum = 0; }
    }, { passive: false });
  }
}

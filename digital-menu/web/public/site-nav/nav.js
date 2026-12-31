/* AfriPot Cuisine website navigation.
   Loaded on afripotcuisine.kitchen by a Netlify snippet. It replaces the panel that the header's
   "Menu" button opens. If this file can't load, the website's own panel still works. */
/* The new About, Gallery and Contact pages, instead of the website's old ones. */
(function () {
  var p = /^\/(about|gallery|contact)\/?$/.exec(location.pathname);
  if (p) location.replace("/site-home/" + p[1] + ".html" + location.hash);
})();

/* What browsers and Google read about each page: the round logo, the page's own title and its real address.
   The website's files still name the old address, afripotcuisine.com. */
(function () {
  "use strict";
  if (window.__afripotHead) return;
  window.__afripotHead = true;
  var SITE = "https://afripotcuisine.kitchen", MENU = "https://menu.afripotcuisine.kitchen";
  var PAGES = {
    "/": ["AfriPot Cuisine | African restaurant in Kigali, Rwanda", "AfriPot Cuisine is an African restaurant in Kigali, Rwanda. Mbuzi Choma, Chicken Luwombo, grilled tilapia and more. Open every day, 7:00 to midnight. See the menu and book a table."],
    "/about": ["About us | AfriPot Cuisine, Kigali", "The story of AfriPot Cuisine, an African restaurant in Kigali, Rwanda: traditional recipes, fresh ingredients and a warm welcome."],
    "/events": ["Events | AfriPot Cuisine, Kigali", "Events at AfriPot Cuisine, an African restaurant in Kigali, Rwanda."],
    "/gallery": ["Gallery | AfriPot Cuisine, Kigali", "Photos of the food and the restaurant at AfriPot Cuisine in Kigali, Rwanda."],
    "/reservation": ["Book a table | AfriPot Cuisine, Kigali", "Book a table at AfriPot Cuisine, an African restaurant in Kigali, Rwanda. Open every day, 7:00 to midnight."],
    "/contact": ["Contact and map | AfriPot Cuisine, Kigali", "Find AfriPot Cuisine at 19 KN 51 St, Nyarugenge, Kigali. Call +250 795 304 581. Open every day, 7:00 to midnight."],
  };
  var head = document.head;
  function tag(sel, name, attrs) {
    var e = head.querySelector(sel) || head.appendChild(document.createElement(name));
    for (var k in attrs) if (e.getAttribute(k) !== attrs[k]) e.setAttribute(k, attrs[k]);
    return e;
  }
  function meta(key, name, v) { tag("meta[" + key + '="' + name + '"]', "meta", (function (o) { o[key] = name; o.content = v; return o; })({})); }
  // Only while the website's own files still have the old, small logo.
  if (!head.querySelector('link[href="/icon-192.png"]')) {
  head.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach(function (e) { e.remove(); });
  [["icon", "/favicon.ico", "48x48"], ["icon", "/icon-192.png", "192x192"], ["apple-touch-icon", "/apple-touch-icon.png", "180x180"]].forEach(function (i) {
    var l = document.createElement("link"); l.rel = i[0]; l.sizes = i[2]; l.href = MENU + i[1]; head.appendChild(l);
  });
  }
  meta("property", "og:image", MENU + "/share.jpg");
  meta("name", "twitter:image", MENU + "/share.jpg");
  tag('script[type="application/ld+json"]', "script", { type: "application/ld+json" }).textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": "Restaurant", "@id": SITE + "/#restaurant", name: "AfriPot Cuisine", url: SITE + "/",
    logo: MENU + "/icon-512.png", image: MENU + "/share.jpg", telephone: "+250795304581", email: "afripotcuisine@gmail.com",
    description: "African restaurant in Kigali, Rwanda.", servesCuisine: ["African", "Rwandan"], openingHours: "Mo-Su 07:00-00:00",
    address: { "@type": "PostalAddress", streetAddress: "19 KN 51 St, Nyarugenge", addressLocality: "Kigali", addressCountry: "RW" },
    hasMenu: MENU + "/", acceptsReservations: SITE + "/reservation",
  });
  var last = "";
  function page() {
    var p = location.pathname.replace(/\/+$/, "") || "/", v = PAGES[p];
    if (p === last) return;
    last = p;
    if (!v) { var c = head.querySelector('link[rel="canonical"]'); if (c) c.remove(); return; }
    document.title = v[0];
    tag('link[rel="canonical"]', "link", { rel: "canonical", href: SITE + p });
    meta("name", "description", v[1]);
    meta("property", "og:title", v[0]);
    meta("property", "og:description", v[1]);
    meta("property", "og:url", SITE + p);
  }
  page();
  ["pushState", "replaceState"].forEach(function (k) {
    var was = history[k];
    history[k] = function () { var r = was.apply(this, arguments); setTimeout(page, 0); return r; };
  });
  addEventListener("popstate", function () { setTimeout(page, 0); });
})();
(function () {
  "use strict";
  if (window.__afripotNav || !window.HTMLDialogElement) return;
  window.__afripotNav = true;

  var OPENER = 'header button[aria-label="Open menu"]';
  var CALM = matchMedia("(prefers-reduced-motion: reduce)");
  var FOOD = "https://menu.afripotcuisine.kitchen/";
  var HERE = document.currentScript ? document.currentScript.src : FOOD + "site-nav/nav.js";
  var PAGES = [
    ["/", "Home"],
    [FOOD, "Full menu"],
    ["/events", "Events"],
    ["/gallery", "Gallery"],
    ["/about", "About"],
    ["/contact", "Contact"],
  ];

  var outside = document.createElement("style");
  outside.textContent =
    '@font-face{font-family:"AfriPot Wide";font-weight:700;font-display:swap;src:url(data:font/woff2;base64,d09GMgABAAAAAAOwAA8AAAAABwwAAANZAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGhYbZBwqBmA/U1RBVEwATBEICoMUgl0BNgIkAxILDAAEIAWEGAcgG8QFUZQwygcgPw7shq8iEHRyYPGIoQ1is+QTjkRXRNWS9eweOaoUNYURyUk8Go0wWUms+7/y6l8ny/TaimqSATv7Bd9g3cQzIJ5PNvbuQ2R0WmckCJXqnHYt1mY0NWe2xPufc+midBz9SUbTGVbQcGDFZaNdGZ7ovdFFihb52eEdEJxui/DZQxjSPCt6esEyoEQMESw6k4Zaqxo6wOnOEj04GTD9F+QmmvVghyCGMi/mlXWAXX4d61Ls5BbtT7FeiKF9bgFgZFemmqM+mY93WSc/aX6BOf7fy9FUC+c1Ugb9/yQwdrQegZqpvThCi5jX2EbhDvUQiIQQeL1IBIFcCatFfijDOgRZTAJaqfIHCCg0ttGCbVYegEXzSnki0lP6P9iw372pV/USN3h5RHqyhpgBi5jBGz4BAxAlkh8TyPj5Ymvcu+7AAV+84dAh/35sxdDTtmzxZlZu3OjRw/St37vZi1m1aROEnX//Ppr24AFecO8emDZduIcXXLt1yh9PvYvJPsdpe09eZebfPY+tcSfel5iHoSPYUbdFD9GYmrrnxJGVPbjECiumi9ldfvLwvp+ru0e6F8+1naWRzat7v+zbtt4V+zrbNf/+ZTi8br15lZn44aOdgy32Wg8vrFqZ1zJuaKBp/IoCUV5aUEs6kz8HP2r1zfLupZO9V8bGVremk8C/jb0Ba1+eDk9r8L4Am7PC9NofrY1vc4up4xNTh2orlyeGBPn9CYqvC38e5w0n2GCSdG4uITTQH3kXLStD7e+iLr7VDeAJCECg7FN/1sph54Kvdk2/gO/fgAOAf684DlL/f+kp++RiVoHwqaIzzkh1dRGKkYUe4+8Bw3knNbdVKYMw4woFQqaWfWgZ7YE/GMSR7VBW/UO7d39xZMGMw3LQZx1VVAOB5apigGCx2sCXSw3EfkJqUf/tx0I5A6NxzGQqEiJEmhSbh+jwoeJ1pcx4EtkogxAtzAzURDySwSqIYmBmSWN6bSKMLPIkS6Yi66dScJLwDHSSNdPRk3EUFok6jGMkSp65OvYM36idSEdWxkBL0EakotBimaVJkiJFqnzNGjWpld/FOBHpcm8wkBnohdBxtUh38II2U2QC8oMqjWXE0hOIBLUIlpaM18ZAh6VHA5NWAgA=) format("woff2")}';
  document.head.appendChild(outside);

  function list(items) {
    return "<ul>" + items.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul>";
  }

  /* A black panel on the right; the page stays behind it, blurred. Everything sits on two columns. */
  var panel = document.createElement("div");
  panel.attachShadow({ mode: "open" }).innerHTML = `<style>
*{box-sizing:border-box;margin:0;padding:0}ul{list-style:none}a,button{color:inherit;font:inherit;text-decoration:none;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
:host{all:initial}
dialog{--row:clamp(44px,6dvh,58px);--name:clamp(44px,7.2dvh,72px);--pad:24px;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;background:none;color:#fff;
  font:400 clamp(17px,4.7vw,20px)/1.2 "DM Sans",system-ui,sans-serif;letter-spacing:-.02em;overflow:hidden;overscroll-behavior:contain;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
dialog::backdrop{background:none}
:focus-visible{outline:2px solid #fff;outline-offset:4px;border-radius:2px}
.veil{position:absolute;inset:0;background:rgba(0,0,0,.38);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);opacity:0;transition:opacity .24s}
.on .veil{opacity:1;transition-duration:.45s}
.sheet{position:absolute;inset:0 0 0 auto;width:100%;overflow:hidden auto;overscroll-behavior:contain;background:#000;
  display:flex;flex-direction:column;gap:clamp(14px,3dvh,40px);padding:max(18px,env(safe-area-inset-top)) var(--pad) calc(18px + env(safe-area-inset-bottom));
  transform:translateX(100%);transition:transform .24s cubic-bezier(.5,0,.8,.4)}
.on .sheet{transform:none;transition:transform .5s cubic-bezier(.2,.8,.2,1)}
.top{flex:none;display:flex;align-items:center;justify-content:space-between}
h2{font:700 22px/1 "AfriPot Wide","DM Sans",sans-serif;letter-spacing:-.01em}
.close{display:grid;place-items:center;width:48px;height:48px;margin-right:-5px;border-radius:50%}
.close svg{width:38px;height:38px;border-radius:50%;background:#fff;color:#000;transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.two{flex:none;display:grid;grid-template-columns:1fr 1fr;column-gap:20px}
li a,.lines a,.lines span{display:flex;align-items:center;min-height:var(--row);white-space:nowrap}
li a:active,.lines a:active{color:#b7d63a}
nav{flex:none;font-size:1.45em;letter-spacing:-.03em}
nav a{min-height:var(--name)}
nav a[aria-current]{color:#b7d63a}
nav a[aria-current]::after{content:"";width:7px;height:7px;margin-left:10px;border-radius:50%;background:currentColor}
.mid{margin-top:auto;align-items:center}
.lines a{width:fit-content;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}
.photo{display:block;aspect-ratio:840/550;background:#1c1c1c;overflow:hidden}
.photo img{display:block;width:100%;height:100%;object-fit:cover}
.end{align-items:end}
@media (max-width:359px){dialog{--pad:18px;font-size:16px}}
@media (max-width:699px) and (max-height:610px){dialog{--row:40px;--name:40px}.sheet{gap:10px;padding-top:8px;padding-bottom:8px}}
@media (min-width:700px){
  dialog{--pad:44px;--row:clamp(44px,5.4dvh,68px);font-size:clamp(19px,2.1dvh,24px)}
  .sheet{width:max(540px,46vw)}
  .two{column-gap:28px}}
/* Computers: smaller rows, because a mouse needs less room than a finger. */
@media (min-width:1000px) and (min-height:521px){
  dialog{--row:clamp(34px,5.2dvh,68px);--name:clamp(36px,6.8dvh,92px);--pad:clamp(40px,4.2vw,84px);font-size:clamp(17px,min(1.5vw,2.7dvh),30px)}
  .sheet{gap:clamp(12px,3.4dvh,56px);padding-top:clamp(18px,4dvh,44px);padding-bottom:clamp(18px,4.4dvh,52px)}
  h2{font-size:clamp(21px,1.7vw,34px)}
  .close svg{transition:transform .3s cubic-bezier(.2,.8,.2,1)}
  .photo{width:100%;max-height:20dvh}
  .photo img{transition:transform .6s cubic-bezier(.2,.8,.2,1)}}
@media (hover:hover){
  li a{width:fit-content}
  li a:hover{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.2em}
  .lines a:hover{text-decoration:none}
  .close:hover svg{transform:rotate(90deg)}
  .photo:hover img{transform:scale(1.04)}}
@media (min-width:1000px) and (min-height:521px) and (max-height:599px){dialog{--row:31px;--name:34px}.photo{max-height:110px}}
/* A phone held sideways: everything in one row of columns, without the photo. */
@media (max-height:520px){
  dialog{--row:44px;--name:44px;--pad:max(24px,env(safe-area-inset-left));font-size:17px}
  .sheet{width:100%;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto;gap:0 20px;padding-top:8px;padding-bottom:8px;align-content:start}
  .top{grid-column:1/-1}
  nav{grid-row:2/4}
  .mid,.end{display:block;margin:0}
  .photo,.where{display:none}}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01s!important}}
</style><dialog aria-label="Menu"><div class="veil"></div>
<div class="sheet"><div class="top"><h2>Menu</h2><button class="close" aria-label="Close menu" autofocus><svg viewBox="0 0 38 38" aria-hidden="true"><path d="M14 13l10 12M24 13L14 25" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
<nav aria-label="Website pages">` + list(PAGES) + `</nav>
<div class="two mid"><div class="lines"><span class="open"></span><span class="until"></span><a href="https://www.google.com/maps/search/?api=1&query=AfriPot+Cuisine+Kigali" target="_blank" rel="noopener">Directions</a></div>
<a class="photo" href="` + FOOD + `#luwombo"><img alt="Chicken luwombo, see it on the menu" width="840" height="550"></a></div>
<div class="two end"><div class="lines"><a href="https://wa.me/250795304581" target="_blank" rel="noopener">WhatsApp</a><a href="tel:+250795304581">+250 795 304 581</a></div>
<div class="lines where"><span>19 KN 51 St</span><span>Nyarugenge, Kigali</span></div></div>
</div></dialog>`;

  var $ = panel.shadowRoot.querySelector.bind(panel.shadowRoot);
  var dialog = $("dialog"), timer = 0;

  function here() { return location.pathname.replace(/\/+$/, "") || "/"; }

  function mark() {
    panel.shadowRoot.querySelectorAll("nav a").forEach(function (a) {
      if (a.getAttribute("href") === here()) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function open() {
    clearTimeout(timer);
    if (!$("img").src) $("img").src = new URL("luwombo.webp", HERE).href;
    var hour = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Africa/Kigali" }).format(new Date());
    $(".open").textContent = hour >= 7 ? "Open now" : "Closed now";
    $(".until").textContent = hour >= 7 ? "Until midnight" : "Opens at 7:00 am";
    mark();
    if (!dialog.open) dialog.showModal();
    $(".sheet").scrollTop = 0;
    document.documentElement.style.overflow = "hidden";
    dialog.offsetWidth;
    dialog.classList.add("on");
  }

  function close(now) {
    if (!dialog.open) return;
    clearTimeout(timer);
    dialog.classList.remove("on");
    if (now === true || CALM.matches) return dialog.close();
    timer = setTimeout(function () { dialog.close(); }, 240);
  }

  // The logo goes to the new home page too, not to the old one inside the website's own code.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="/"]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    location.assign("/");
  }, true);

  // Takes over the header's button before the website's own code sees the click.
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(OPENER)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    }
  }, true);

  $(".close").addEventListener("click", close);
  $(".veil").addEventListener("click", close);
  dialog.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  dialog.addEventListener("close", function () {
    dialog.classList.remove("on");
    document.documentElement.style.overflow = "";
  });
  // The page behind must not scroll while this is open.
  ["wheel", "touchmove"].forEach(function (t) {
    dialog.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
  });

  // Website pages change without a reload; the digital menu, phone, WhatsApp and map are other addresses.
  function follow(e) {
    var a = e.target.closest("a");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute("href");
    if (href[0] !== "/") return;
    // The home page is its own page now, so it always loads fresh.
    if (href === "/") return;
    e.preventDefault();
    if (here() !== href) history.pushState({}, "", href);
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(close, 60);
  }
  dialog.addEventListener("click", follow);
  addEventListener("popstate", function () { close(true); });
  addEventListener("pageshow", function (e) { if (e.persisted) close(true); });

  document.body.appendChild(panel);
})();

/* AfriPot Cuisine website navigation.
   Loaded on afripotcuisine.kitchen by a Netlify snippet. It replaces the panel that the header's
   "Menu" button opens. If this file can't load, the website's own panel still works. */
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

  var BASE = document.currentScript.src.replace(/[^/]*$/, "");
  var BUTTON = 'header button[aria-label="Open menu"]';
  var LINKS = [
    ["home", "/", "Home"],
    ["menu", "https://menu.afripotcuisine.kitchen/", "Menu"],
    ["events", "/events", "Events"],
    ["gallery", "/gallery", "Gallery"],
    ["about", "/about", "About"],
    ["contact", "/contact", "Contact"],
  ];
  var PATTERN = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 31.9 73.8' width='31.9' height='73.8'%3E%3Cpath fill='%23fbd573' fill-rule='nonzero' d='M27.49 2.92L15.95 23.24L4.41 2.92L27.49 2.92'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M21.84 12.39C24.25 8.4 26.37 4.94 27.33 3.58C28.29 2.23 27.73 3.63 25.7 7.47C24.62 9.5 23.22 12.05 21.66 14.84C19.86 18.02 17.89 21.47 15.95 24.9C14.74 22.75 13.54 20.6 12.38 18.53C11.47 16.87 10.58 15.27 9.76 13.78C8.2 10.89 6 6.81 3.68 2.49C4.72 2.51 5.77 2.54 6.82 2.56L9.23 2.63C10.84 2.69 12.43 2.74 13.97 2.79C17.04 2.92 19.89 3.03 22.18 3.13C26.74 3.35 29.03 3.56 26.32 3.68C25.24 3.73 22.44 3.75 18.57 3.75C16.64 3.74 14.44 3.73 12.05 3.73C10.86 3.72 9.62 3.71 8.34 3.7C7.7 3.7 7.06 3.69 6.4 3.69L5.91 3.69L5.83 3.68L5.8 3.68L5.71 3.67C7.33 6.61 9.04 9.71 10.75 12.8C11.71 14.54 12.67 16.27 13.61 17.98C14.08 18.84 14.54 19.69 15 20.53C15.22 20.94 15.45 21.34 15.67 21.75L15.95 22.28C18.16 18.57 20.19 15.16 21.84 12.39'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M20.02 7.26L15.95 14.44L11.87 7.26L20.02 7.26'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M17.97 10.57C18.85 9.18 19.64 7.98 20.02 7.53C20.4 7.08 20.26 7.6 19.58 8.98C19.21 9.71 18.73 10.61 18.19 11.6C17.48 12.84 16.71 14.2 15.95 15.54C15.45 14.65 14.96 13.76 14.48 12.9C14.16 12.31 13.86 11.74 13.57 11.21C13.02 10.13 12.23 8.61 11.39 6.98C11.81 6.99 12.25 7.01 12.68 7.03L13.58 7.08C14.14 7.11 14.71 7.15 15.25 7.18C16.32 7.26 17.33 7.34 18.15 7.4C19.76 7.55 20.57 7.69 19.61 7.77C19.23 7.81 18.24 7.82 16.87 7.82C16.19 7.81 15.42 7.81 14.57 7.8C14.15 7.8 13.71 7.79 13.26 7.79C12.62 7.78 12.86 7.78 12.74 7.77C12.76 7.81 12.73 7.77 12.8 7.9C12.96 8.2 13.13 8.5 13.29 8.81C13.62 9.42 13.95 10.04 14.29 10.65C14.62 11.27 14.95 11.89 15.27 12.49C15.44 12.8 15.6 13.1 15.75 13.4C15.82 13.53 15.88 13.67 15.95 13.8L16.09 13.59L16.3 13.26C16.5 12.93 16.7 12.6 16.89 12.29C17.28 11.67 17.64 11.09 17.97 10.57'/%3E%3Cpath fill='%23fbd573' fill-rule='nonzero' d='M27.49 52.78L15.95 32.45L4.41 52.78L27.49 52.78'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M22.24 43.08C24.44 47.19 26.32 50.79 26.99 52.3C27.66 53.82 26.75 52.62 24.49 48.91C23.3 46.94 21.83 44.43 20.24 41.66C18.88 39.28 17.41 36.68 15.95 34.11C14.21 37.1 12.49 40.05 10.99 42.61C10.2 43.94 9.25 45.55 8.2 47.32C7.67 48.2 7.11 49.13 6.54 50.08C6.26 50.55 5.96 51.03 5.67 51.52L5.38 51.98L5.14 52.35L5.72 52.39L6.82 52.42L9.23 52.5C10.84 52.55 12.43 52.6 13.97 52.66C17.04 52.78 19.89 52.9 22.18 52.99C26.74 53.21 29.03 53.42 26.32 53.54C25.23 53.59 22.44 53.61 18.57 53.61C14.35 53.59 8.97 53.56 3.11 53.53C5.21 49.91 7.43 46.09 9.64 42.27C11.79 38.6 13.93 34.93 15.95 31.49C17.2 33.78 18.4 35.98 19.52 38.03C20.51 39.86 21.42 41.55 22.24 43.08'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M15.95 41.26L20.02 48.43L11.88 48.43L15.95 41.26'/%3E%3Cpath fill='%23f66733' fill-rule='nonzero' d='M17.74 44.72C16.99 43.25 16.37 41.96 16.18 41.39C15.98 40.83 16.36 41.23 17.19 42.52C17.63 43.2 18.16 44.08 18.73 45.05C19.43 46.29 20.2 47.64 20.96 48.98C19.94 48.97 18.93 48.96 17.95 48.95C17.28 48.93 16.64 48.92 16.04 48.9C14.85 48.86 13.17 48.79 11.38 48.72C11.6 48.35 11.83 47.98 12.07 47.61L12.55 46.84C12.87 46.37 13.18 45.89 13.48 45.43C14.09 44.52 14.66 43.68 15.12 42.99C16.06 41.64 16.59 40.99 16.19 41.86C16.03 42.22 15.54 43.1 14.86 44.3C14.51 44.9 14.12 45.58 13.69 46.32C13.31 46.99 12.62 48.17 12.74 47.93C12.78 47.93 12.75 47.94 12.88 47.95C13.21 47.95 13.55 47.96 13.89 47.96C14.58 47.98 15.27 47.99 15.96 48.01C16.65 48.02 17.34 48.04 18.02 48.06C18.36 48.07 18.7 48.08 19.03 48.09C19.18 48.1 19.33 48.11 19.48 48.12L19.37 47.89L19.31 47.76L19.19 47.52C19.01 47.18 18.83 46.84 18.66 46.52C18.33 45.87 18.02 45.26 17.74 44.72'/%3E%3Cpath fill='%2354ac44' fill-rule='nonzero' d='M27.48 35.63C28.27 37.23 28.92 38.64 29.09 39.27C29.27 39.9 28.81 39.5 27.87 38.13C27.09 36.98 26.07 35.31 25.05 33.53C24.55 32.63 24.03 31.72 23.53 30.83C22.99 29.84 22.47 28.87 22 28C21.97 27.95 21.95 27.91 21.91 27.85C22.05 27.63 22.19 27.39 22.34 27.15C22.43 27.01 22.52 26.87 22.61 26.72C22.79 26.45 22.99 26.15 23.19 25.85C23.59 25.24 24.04 24.58 24.5 23.9C25.42 22.54 26.41 21.11 27.3 19.89C29.06 17.43 30.38 15.78 29.83 17.08C29.61 17.6 28.74 19.13 27.54 21.15C26.94 22.16 26.25 23.29 25.54 24.49C25.17 25.08 24.8 25.69 24.42 26.31L23.85 27.23L23.57 27.7C23.49 27.82 23.5 27.79 23.46 27.85C24.19 29.23 24.91 30.62 25.59 31.9C26.31 33.28 26.96 34.56 27.48 35.63'/%3E%3Cpath fill='%2354ac44' fill-rule='nonzero' d='M4.41 20.07C3.62 18.47 2.97 17.06 2.8 16.43C2.63 15.8 3.09 16.19 4.03 17.56C4.81 18.71 5.82 20.38 6.85 22.16C7.35 23.06 7.87 23.98 8.36 24.86C8.9 25.86 9.42 26.82 9.9 27.69C9.92 27.74 9.95 27.79 9.98 27.85C9.85 28.07 9.7 28.3 9.56 28.54C9.47 28.68 9.38 28.82 9.28 28.97C9.1 29.25 8.91 29.54 8.71 29.85C8.3 30.45 7.86 31.11 7.4 31.8C6.47 33.15 5.48 34.58 4.6 35.81C2.84 38.26 1.51 39.91 2.07 38.62C2.29 38.1 3.16 36.56 4.35 34.54C4.96 33.54 5.64 32.4 6.36 31.21C6.72 30.61 7.09 30 7.47 29.39L8.04 28.46L8.33 27.99C8.41 27.87 8.39 27.9 8.43 27.85C7.71 26.46 6.98 25.08 6.31 23.8C5.59 22.41 4.94 21.13 4.41 20.07'/%3E%3Cpath fill='%2354ac44' fill-rule='nonzero' d='M20.92 27.5C21.9 27.59 22.75 27.7 23.11 27.88C23.47 28.06 23.17 28.32 22.28 28.53C20.78 28.88 18.02 28.99 16.07 28.94C13.64 28.88 7.38 28.11 8.89 27.61C9.85 27.3 17.36 27.21 20.92 27.5'/%3E%3Cpath fill='%2354ac44' fill-rule='nonzero' d='M14.92 71.45C9.97 71.33 5.66 71.19 3.91 71.02C2.15 70.86 3.74 70.66 8.35 70.53C10.87 70.46 14.07 70.42 17.58 70.4C20.84 70.4 24.38 70.4 27.87 70.4C27.91 66.87 27.95 63.39 27.98 60.36C27.98 60.35 27.98 60.33 27.98 60.32C25.04 60.25 21.02 60.16 16.74 60.06C12.21 59.92 7.41 59.77 3.24 59.64C2.94 67.99 2.61 73.9 2.45 69.99C2.42 69.31 2.4 68.02 2.39 66.25C2.39 64.25 2.38 61.72 2.38 58.79C6.07 58.8 10.41 58.83 15.06 58.85C19.62 58.89 24.48 58.93 29.32 58.98C29.27 63.31 29.22 67.62 29.17 71.7C23.81 71.61 18.89 71.52 14.92 71.45'/%3E%3Cpath fill='%2354ac44' fill-rule='nonzero' d='M14.51 62.82C11.77 62.68 9.39 62.51 8.41 62.34C7.44 62.17 8.33 61.97 10.88 61.87C12.36 61.81 14.26 61.78 16.34 61.78C17.38 61.79 18.46 61.8 19.56 61.8C20.93 61.82 22.31 61.84 23.68 61.86C23.66 63.1 23.65 64.33 23.64 65.51C23.62 66.68 23.6 67.81 23.58 68.87L23.48 68.87C23.06 68.87 22.61 68.86 22.15 68.85C21.88 68.84 21.6 68.84 21.32 68.83C20.78 68.81 20.2 68.79 19.59 68.76C18.38 68.71 17.06 68.65 15.7 68.59C13 68.46 10.11 68.3 7.78 68.14C8.27 63.98 8.7 61.2 8.76 63.25C8.77 63.59 8.75 64.21 8.72 65.05C8.7 65.67 8.66 66.44 8.62 67.33C10.34 67.35 12.43 67.37 14.7 67.39C15.99 67.41 17.34 67.43 18.71 67.46C19.4 67.47 20.09 67.48 20.78 67.49L21.83 67.51L22.05 67.52L22.11 67.52L22.24 67.53L22.25 67.37L22.27 66.77C22.28 66.3 22.29 65.84 22.3 65.38C22.31 64.92 22.32 64.46 22.33 64.01L22.35 63.43L22.37 63.16C19.41 63.03 16.68 62.91 14.51 62.82'/%3E%3C/svg%3E";
  var OUT = "cubic-bezier(.2,.8,.2,1)";
  var calm = matchMedia("(prefers-reduced-motion: reduce)");

  var CSS = `
:host{all:initial}
*{box-sizing:border-box;margin:0;padding:0}
dialog{
  --pad:16px;--logo:64px;--band:44px;--fs:clamp(34px,min(11.5vw,calc((100dvh - var(--h) - 190px)/7.6)),62px);
  position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;background:none;
  color:#fff;font-family:"DM Sans",system-ui,sans-serif;overflow:hidden;overscroll-behavior:contain;-webkit-font-smoothing:antialiased}
dialog::backdrop{background:none}
a,button{color:inherit;font:inherit;text-decoration:none;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
:focus-visible{outline:2px solid #fad473;outline-offset:6px;border-radius:2px}

.bar{position:absolute;inset:0 0 auto;height:var(--h);z-index:2;background:#058a34}
.bar>div{max-width:1600px;height:100%;margin:auto;padding:0 var(--pad);display:flex;align-items:center;justify-content:space-between}
.bar img{display:block;width:var(--logo);height:var(--logo);object-fit:contain}
.close{display:flex;align-items:center;gap:8px;min-height:44px;font-size:12px;line-height:1;letter-spacing:.3em;text-transform:uppercase}
.close i{position:relative;width:20px;height:20px}
.close i::before,.close i::after{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;margin-top:-.75px;background:currentColor;transform:translateY(-3px);transition:transform .45s ${OUT}}
.close i::after{transform:translateY(3px)}
.on .close i::before{transform:rotate(45deg)}
.on .close i::after{transform:rotate(-45deg)}

.sheet{position:absolute;inset:var(--h) 0 0;display:grid;grid-template-columns:1fr var(--band) 34vw;overflow:hidden;
  background:radial-gradient(90% 70% at 0% 100%,#0b4a26 0%,rgba(11,74,38,0) 70%),radial-gradient(70% 60% at 45% 0%,#33261a 0%,rgba(51,38,26,0) 75%),#151515;
  clip-path:inset(0 0 100% 0);transition:clip-path .38s cubic-bezier(.6,0,.8,.3)}
.on .sheet{clip-path:inset(0);transition:clip-path .7s ${OUT}}

.side{position:relative;display:flex;flex-direction:column;min-width:0;padding:22px 0 20px var(--pad)}
nav{position:relative;margin:auto 0}
ul{list-style:none}
.mark{position:absolute;left:0;top:0;width:calc(var(--fs)*.34);height:calc(var(--fs)*1.22);display:grid;place-items:center;pointer-events:none;transition:transform .5s ${OUT},opacity .3s}
.mark svg{width:100%;display:block}
nav a{position:relative;display:block;overflow:hidden;width:fit-content;padding-right:.7em;font:400 var(--fs)/1.22 "Gilda Display",Georgia,serif;letter-spacing:-.015em}
nav a>span{display:block;transform:translateY(105%);transition:transform .3s,color .3s,opacity .3s}
.on nav a>span{transform:translateX(var(--x,0));transition:transform .75s ${OUT} var(--d,0s),color .3s,opacity .3s}
.ready nav a>span{transition:transform .5s ${OUT},color .3s,opacity .3s}
nav a.at{--x:.52em}
nav a[aria-current]{color:#fad473}
nav.pick a:not(.at)>span{opacity:.5}

.info{font-size:13px;line-height:1.55;font-style:normal;color:rgba(255,255,255,.78);opacity:0;transition:opacity .2s}
.on .info{opacity:1;transition:opacity .6s .35s}
.info a{display:inline-block;padding:4px 0;color:#fff;font-weight:500;font-size:15px;text-decoration:underline;text-decoration-color:rgba(255,255,255,.35);text-underline-offset:4px}
.info p+p{margin-top:2px}

.band{position:relative;z-index:1;background:#1b2021 url("${PATTERN}") 50% 0/calc(var(--band)*.68) auto repeat-y;
  background-position-y:var(--roll,0px);transition:background-position-y .8s ${OUT};box-shadow:0 0 30px rgba(0,0,0,.45)}
.photo{position:relative;overflow:hidden;background:#1b2021}
.photo picture{position:absolute;inset:0;visibility:hidden}
.photo picture.seen{visibility:visible}
.photo img{display:block;width:100%;height:100%;object-fit:cover}
.photo::after{content:"";position:absolute;inset:0;z-index:99999;pointer-events:none;background:linear-gradient(100deg,rgba(21,21,21,.35),rgba(21,21,21,0) 35%)}

@media (min-width:640px){dialog{--pad:24px;--logo:80px;--band:64px}
  .close{font-size:14px;gap:12px}.close i{width:24px;height:24px}
  .sheet{grid-template-columns:1fr var(--band) 42vw}}
@media (min-width:768px){dialog{--pad:32px;--logo:96px;--fs:min(11vw,calc((100dvh - var(--h) - 220px)/7.6))}
  .info{font-size:15px}.info a{font-size:17px}}
@media (min-width:1024px){
  dialog{--pad:48px;--band:84px;--fs:clamp(36px,min(6.2vw,calc((100dvh - var(--h) - 72px)/7.5)),108px)}
  .sheet{grid-template-columns:minmax(0,43fr) var(--band) minmax(0,57fr)}
  .side{padding:24px 0 24px max(var(--pad),calc((100vw - 1600px)/2 + var(--pad)))}
  .info{position:absolute;z-index:3;left:calc(43vw + 60px);bottom:32px;width:max-content;max-width:calc(57vw - 92px);display:flex;gap:36px;padding:20px 26px;border-radius:14px;font-size:14px;
    background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.07)),rgba(21,21,21,.5);
    -webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);
    border:1px solid rgba(255,255,255,.22);box-shadow:0 20px 50px -20px rgba(0,0,0,.7);color:#fff}
  .info a{padding:0;font-size:inherit}
  .info p+p{margin:0}
  .info p{white-space:nowrap}
  .info b{display:block;font-weight:500;color:#fad473}}
@media (min-width:1024px) and (max-width:1239px){.info{gap:22px;padding:16px 20px;font-size:13px}.info p:last-child{white-space:normal}}
@media (max-width:1023px){.info b{display:none}}
@media (max-height:520px) and (max-width:1023px){
  dialog{--fs:clamp(26px,calc((100dvh - var(--h) - 90px)/4),44px)}
  ul{display:grid;grid-template-columns:auto auto;grid-auto-flow:column;grid-template-rows:repeat(3,auto);justify-content:start;column-gap:36px}
  .mark{display:none}nav a.at{--x:0}
  .info{display:flex;gap:22px;align-items:center;white-space:nowrap;font-size:13px}.info p+p{margin:0}.info p:last-child{display:none}.info a{font-size:14px}.side{padding-block:12px}}
@media (hover:none){nav.pick a:not(.at)>span{opacity:1}}
@media (prefers-reduced-transparency:reduce){.info{backdrop-filter:none;-webkit-backdrop-filter:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01s!important;transition-delay:0s!important}}
`;

  var host = document.createElement("div");
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML =
    "<style>" + CSS + '</style><dialog aria-label="Website pages">' +
    '<div class="bar"><div><a class="logo" href="/"><img alt="AfriPot Cuisine, home"></a>' +
    '<button class="close" autofocus>Close<i></i></button></div></div>' +
    '<div class="sheet"><div class="side"><nav>' +
    '<svg-mark class="mark"><svg viewBox="0 0 24 27" aria-hidden="true"><path fill="#f56633" d="M0 0 24 13.5 0 27Z"/><path fill="#fad473" d="M1.6 2.8 20.6 13.5 1.6 24.2Z"/><path fill="#f56633" d="M5.2 8.9 13.4 13.5 5.2 18.1Z"/></svg></svg-mark><ul>' +
    LINKS.map(function (l, i) {
      return '<li><a href="' + l[1] + '" data-i="' + i + '" style="--d:' + (0.12 + i * 0.045) + 's"><span>' + l[2] + "</span></a></li>";
    }).join("") +
    '</ul></nav><address class="info"><p><b>Open every day</b>7:00 AM to 12:00 AM</p>' +
    '<p><b>Call us</b><a href="tel:+250795304581">+250 795 304 581</a></p>' +
    "<p><b>Find us</b>19 KN 51 St, Nyarugenge, Kigali</p></address></div>" +
    '<div class="band"></div><div class="photo">' +
    LINKS.map(function (l) {
      return '<picture><source media="(max-width:639px)" data-src="' + BASE + l[0] + '-tall.webp"><img alt="" data-src="' + BASE + l[0] + '.webp"></picture>';
    }).join("") +
    "</div></div></dialog>";

  var $ = root.querySelector.bind(root);
  var dialog = $("dialog"), nav = $("nav"), mark = $(".mark"), band = $(".band");
  var links = [].slice.call(root.querySelectorAll("nav a"));
  var photos = [].slice.call(root.querySelectorAll("picture"));
  var here = -1, shown = -1, layer = 1, timer = 0, swipe = null;

  function load(i) {
    var p = photos[i];
    if (p.ready) return p.ready;
    var s = p.querySelector("source"), m = p.querySelector("img");
    s.srcset = s.dataset.src;
    m.src = m.dataset.src;
    return (p.ready = m.decode().catch(function () {}));
  }

  function current() {
    var path = location.pathname.replace(/\/+$/, "") || "/";
    return LINKS.findIndex(function (l) { return l[1] === path; });
  }

  // Shows a section's photo. It slides in from the side of the list you came from.
  function photo(i, still) {
    if (i === shown) return;
    var down = i > shown;
    shown = i;
    band.style.setProperty("--roll", -i * band.offsetWidth * 0.68 * 2.3157 / 2 + "px");
    load(i).then(function () {
      if (shown !== i) return;
      var p = photos[i];
      p.classList.add("seen");
      p.style.zIndex = ++layer;
      if (still || calm.matches) return;
      if (swipe) swipe.finish();
      swipe = p.animate([{ clipPath: down ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], { duration: 650, easing: OUT });
      p.firstElementChild.nextElementSibling.animate([{ transform: "scale(1.14)" }, { transform: "none" }], { duration: 1100, easing: OUT });
    });
  }

  function point(i) {
    links.forEach(function (a, k) { a.classList.toggle("at", k === i); });
    mark.style.opacity = i < 0 ? 0 : 1;
    if (i >= 0) mark.style.transform = "translateY(" + links[i].offsetTop + "px)";
  }

  function pick(i) {
    nav.classList.toggle("pick", i >= 0);
    point(i < 0 ? here : i);
    photo(i < 0 ? Math.max(here, 0) : i);
  }

  function open() {
    var header = document.querySelector("header"), logo = header.querySelector("img");
    clearTimeout(timer);
    dialog.style.setProperty("--h", header.offsetHeight + "px");
    if (logo) $(".logo img").src = logo.currentSrc || logo.src;
    here = current();
    links.forEach(function (a, k) {
      if (k === here) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    nav.classList.remove("pick");
    dialog.classList.remove("ready");
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    shown = -1;
    point(here);
    photo(Math.max(here, 0), true);
    dialog.offsetWidth;
    dialog.classList.add("on");
    if (!calm.matches) {
      $(".photo").animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 1200, easing: OUT });
      band.animate([{ backgroundPositionY: "-260px" }, {}], { duration: 1200, easing: OUT });
    }
    timer = setTimeout(function () {
      dialog.classList.add("ready");
      LINKS.forEach(function (_, i) { load(i); });
    }, 950);
  }

  function close(now) {
    if (!dialog.open) return;
    clearTimeout(timer);
    dialog.classList.remove("on", "ready");
    document.documentElement.style.overflow = "";
    if (now === true || calm.matches) return dialog.close();
    timer = setTimeout(function () { dialog.close(); }, 380);
  }

  // Takes over the header's button before the website's own code sees the click.
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(BUTTON)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    }
  }, true);
  document.addEventListener("pointerover", function (e) {
    if (e.target.closest && e.target.closest(BUTTON)) load(Math.max(current(), 0));
  }, { passive: true });

  $(".close").addEventListener("click", close);
  dialog.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
  dialog.addEventListener("close", function () {
    dialog.classList.remove("on", "ready");
    document.documentElement.style.overflow = "";
  });
  // The page behind must not scroll while this is open.
  ["wheel", "touchmove"].forEach(function (t) {
    dialog.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
  });

  links.forEach(function (a, i) {
    a.addEventListener("pointerenter", function () { pick(i); });
    a.addEventListener("focus", function () { if (a.matches(":focus-visible")) pick(i); });
  });
  nav.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") pick(-1); });
  nav.addEventListener("focusout", function (e) { if (!nav.contains(e.relatedTarget) && !nav.matches(":hover")) pick(-1); });
  nav.addEventListener("keydown", function (e) {
    var step = { ArrowDown: 1, ArrowUp: -1 }[e.key], i = links.indexOf(root.activeElement);
    if (!step || i < 0) return;
    e.preventDefault();
    links[(i + step + links.length) % links.length].focus();
  });

  // Website pages change without a reload; the digital menu is a separate address.
  dialog.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute("href");
    if (href[0] !== "/") return;
    e.preventDefault();
    if (current() < 0 || LINKS[current()][1] !== href) history.pushState({}, "", href);
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(close, 60);
  });
  addEventListener("popstate", function () { close(true); });
  addEventListener("pageshow", function (e) { if (e.persisted) close(true); });

  document.body.appendChild(host);
})();

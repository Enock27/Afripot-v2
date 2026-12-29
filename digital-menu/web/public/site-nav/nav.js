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

  var OPENER = 'header button[aria-label="Open menu"]';
  var CALM = matchMedia("(prefers-reduced-motion: reduce)");
  var LINKS = [
    ["/", "Home"],
    ["https://menu.afripotcuisine.kitchen/", "Menu"],
    ["/events", "Events"],
    ["/gallery", "Gallery"],
    ["/about", "About"],
    ["/contact", "Contact"],
  ];
  var FACE = '"AfriPot Bold","DM Sans",system-ui,sans-serif';
  var RESET = "*{box-sizing:border-box;margin:0;padding:0}ul{list-style:none}a,button{color:inherit;font:inherit;text-decoration:none;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}";

  var outside = document.createElement("style");
  outside.textContent =
    '@font-face{font-family:"AfriPot Bold";font-weight:700;font-display:swap;src:url(data:font/woff2;base64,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) format("woff2")}';
  document.head.appendChild(outside);

  function links(extra) {
    return "<ul>" + LINKS.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + (extra || "") + "</a></li>"; }).join("") + "</ul>";
  }

  /* The green bar on top repeats the website's own header; the sheet under it is the menu. */
  var panel = document.createElement("div");
  panel.attachShadow({ mode: "open" }).innerHTML = "<style>" + RESET + `
:host{all:initial}
dialog{--pad:20px;--edge:16px;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;background:none;color:#fff;
  font:400 15px/1.4 "DM Sans",system-ui,sans-serif;overflow:hidden;overscroll-behavior:contain;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%}
dialog::backdrop{background:none}
:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:4px}
.bar{position:absolute;inset:0 0 auto;height:var(--h);z-index:2;background:#058a34}
.bar>div{max-width:1600px;height:100%;margin:auto;padding:0 var(--edge);display:flex;align-items:center;justify-content:space-between}
.bar img{display:block;width:var(--logo);height:var(--logo);object-fit:contain}
.close{display:flex;align-items:center;gap:8px;min-height:44px;font-size:12px;line-height:1;letter-spacing:.3em;text-transform:uppercase}
.close i{position:relative;width:20px;height:20px}
.close i::before,.close i::after{content:"";position:absolute;left:0;right:0;top:50%;height:1.5px;margin-top:-.75px;background:currentColor;transform:translateY(-3px);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
.close i::after{transform:translateY(3px)}
.on .close i::before{transform:rotate(45deg)}
.on .close i::after{transform:rotate(-45deg)}

.sheet{position:absolute;inset:var(--h) 0 0;display:flex;flex-direction:column;overflow:hidden auto;overscroll-behavior:contain;background:#0b0c0b;
  clip-path:inset(0 0 100% 0);transition:clip-path .24s cubic-bezier(.5,0,.8,.4)}
.on .sheet{clip-path:inset(0);transition:clip-path .42s cubic-bezier(.2,.8,.2,1)}
.back{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.figure{position:absolute;right:-11vmin;bottom:122px;height:min(80vmin,62%);width:auto;transform:translateY(5%);transition:transform .7s cubic-bezier(.2,.8,.2,1)}
.on .figure{transform:none}
.a{fill:#064a20}.b{fill:#7d9a22}

nav{position:relative;flex:1 0 auto;display:flex}
ul{flex:1;display:flex;flex-direction:column;padding:10px 0}
li{flex:1 0 48px;display:flex}
li a{flex:1;display:flex;align-items:center;gap:14px;padding:0 var(--pad);font:700 clamp(29px,min(10vw,5.6dvh),58px)/1 ${FACE};letter-spacing:-.022em}
li a:active{background:rgba(255,255,255,.1)}
li em{display:none;font:700 13px/1 ${FACE};letter-spacing:0;padding:7px 10px;border-radius:5px;background:#b7d63a;color:#0b0c0b}
li a[aria-current]{color:#b7d63a}
li a[aria-current] em{display:block}

.act{position:relative;flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 var(--pad) calc(14px + env(safe-area-inset-bottom))}
.act a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 6px;border-radius:6px;background:#262826;font:700 clamp(13px,3.7vw,16px)/1.1 ${FACE};white-space:nowrap}
.act a:active{background:#3a3d3a}
.act svg{width:18px;height:18px;flex:none}
.act .book{grid-column:1/-1;min-height:56px;font-size:18px;background:#058a34}
.act .book:active{background:#04702a}
.act p{grid-column:1/-1;padding-top:4px;color:#d4d6d2;text-align:center}
.act b{color:#fff;font-weight:700}
@media (max-width:349px){.act svg{display:none}}
@media (min-width:640px){
  dialog{--pad:24px;--edge:24px}.close{font-size:14px;gap:12px}.close i{width:24px;height:24px}
  .act{grid-template-columns:1.6fr 1fr 1fr 1fr;gap:10px;padding-bottom:22px}
  .act .book{grid-column:auto;min-height:60px}.act a{min-height:60px;font-size:17px}
  .act p{text-align:left;padding-top:6px;font-size:16px}
  .figure{right:-7vw;height:min(92vmin,72%)}}
@media (min-width:768px){dialog{--pad:32px;--edge:32px}}
/* Computers: the green of the bar runs down the right side, with the logo's figure on it as in the logo itself. */
@media (min-width:1000px) and (min-height:521px){
  dialog{--pad:max(48px,calc((100vw - 1600px)/2 + 48px));--edge:48px}
  .back{left:auto;width:42vw;background:#058a34}
  .a{fill:#0b0c0b}.b{fill:#fff}
  .figure{right:auto;left:50%;bottom:-7%;height:min(100%,44vw);transform:translate(-50%,6%)}
  .on .figure{transform:translate(-50%,0)}
  nav,.act{width:58vw}
  ul{padding:3vh 0 1vh}
  li{flex-basis:44px}
  li a{flex:none;width:fit-content;padding-right:24px;font-size:clamp(32px,min(5.4vw,calc((100dvh - var(--h) - 170px)/7.4)),92px);transition:color .15s}
  li a:hover{color:#b7d63a}
  li em{font-size:14px}
  .act{grid-template-columns:repeat(4,max-content);padding:0 32px 26px var(--pad)}
  .act a{min-height:52px!important;padding:0 20px;font-size:16px!important;transition:background .15s,color .15s}
  .act .book{padding:0 28px}
  .act a:hover{background:#fff;color:#0b0c0b}}
@media (min-width:1000px) and (max-width:1199px){.act svg{display:none}.act a{padding:0 14px}.act .book{padding:0 18px}}
/* A phone held sideways: names in two columns, buttons beside them. */
@media (max-height:520px){
  .sheet{flex-direction:row}
  nav{flex:1 1 0;min-width:0}
  ul{display:grid;grid-template-columns:auto 1fr;white-space:nowrap;grid-template-rows:repeat(3,minmax(48px,1fr));grid-auto-flow:column;padding:6px 0}
  li a{padding-right:14px;font-size:clamp(22px,min(8.4dvh,3.7vw),36px)}
  li em{display:none!important}
  .act{width:min(43%,340px);grid-template-columns:repeat(2,1fr);align-content:center;padding:10px var(--pad) 10px 0;gap:8px}
  .act a,.act .book{min-height:46px;font-size:15px}
  .act .book{grid-column:1/-1}.act a:nth-of-type(4){grid-column:1/-1}
  .act p{text-align:center;padding:0;font-size:13px}
  .back{display:none}}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01s!important}}
</style><dialog aria-label="Website pages">
<div class="bar"><div><a class="logo" href="/"><img alt="AfriPot Cuisine, home"></a>
<button class="close" autofocus>Close<i></i></button></div></div>
<div class="sheet"><div class="back"><svg class="figure" viewBox="0 0 96 101" aria-hidden="true"><path class="a" fill-rule="evenodd" d="M45.72 99.67C45.15 99.14 44.95 98.44 44.76 96.28C44.22 90.1 42.95 86.18 39.66 80.54C38.79 79.06 37.8 77.12 37.8 76.9C37.8 76.85 37.32 76.55 36.73 76.23C32.86 74.15 29.35 71.15 26.65 67.63C25.57 66.23 25.25 67.19 30.04 57.21C32.39 52.31 32.46 52.15 32.22 52.15C31.67 52.15 29.8 50.95 28.73 49.92L28.19 49.4L27.6 49.89C25.25 51.8 20.77 52.28 16.42 51.1C5.78 48.2 0.09 42.58 0.09 34.97C0.09 33.22 0.26 32.34 0.89 31C1.17 30.4 1.36 29.84 1.36 29.61C1.36 29.41 1.41 29 1.46 28.7C1.53 28.35 1.53 27.63 1.47 26.66C1.22 23.06 1.73 21.68 4.13 19.44C8.22 15.62 8.61 15.12 10.83 10.9C12.6 7.54 13.6 6.33 15.15 5.64C17.09 4.77 32.55 2.51 36.6 2.51C40.38 2.5 41.65 4.48 40.54 8.61L40.23 9.74L40.46 9.9C40.78 10.13 42.15 10.64 42.99 10.85C43.39 10.95 43.73 11.04 43.75 11.05C43.76 11.06 43.63 11.5 43.46 12.02C43.28 12.54 43.14 13.04 43.14 13.13C43.14 13.34 43.16 13.34 41.92 13.09C38.28 12.34 37.11 11.11 37.65 8.57C38.09 6.48 38.06 5.8 37.54 5.7C36.41 5.49 17.91 9.02 16.9 9.64C16.42 9.94 15.97 10.69 14.52 13.58C12.53 17.55 11.65 18.76 8.47 21.9C6.34 24 6.35 23.98 6.4 25.39C6.55 29.59 6.36 31.34 5.59 32.95L5.21 33.74L5.26 35.12C5.37 38.21 6.91 40.64 10.1 42.77C12.9 44.64 17.58 46.38 20.37 46.58C22.99 46.78 23.94 46.53 25.19 45.34C26.39 44.21 27.46 43.79 28.7 43.99C29.78 44.16 30.35 44.59 32.36 46.76C32.99 47.44 33.49 47.74 34.08 47.78L34.45 47.8L35.38 45.69C37.4 41.09 38.55 39.41 40.62 38.04C41.42 37.5 41.43 37.5 41.51 37.95C41.61 38.47 43.04 41.23 44.33 43.4C45.77 45.82 46.84 47.97 47.19 49.16C47.48 50.16 47.52 51.1 47.44 54.03C47.42 54.89 47.46 55.44 47.58 55.95C47.8 56.88 47.83 56.79 47.19 57.22C44.93 58.72 44.39 60.81 45.65 63.22C46.29 64.45 46.24 64.71 45.18 65.88C44.8 66.3 44.36 66.83 44.21 67.05L43.93 67.45L43.19 67.39C42.79 67.36 41.99 67.24 41.41 67.12C38.67 66.55 38.02 66.66 38.46 67.59C38.69 68.07 40.54 70.25 41.51 71.19L42.3 71.96L42.3 72.93C42.3 74.85 42.82 76.75 43.78 78.34C44.06 78.81 44.27 79.22 44.25 79.24C44.18 79.31 42.23 78.69 41.03 78.22C40.46 78 40 77.85 40 77.87C40 77.9 40.47 78.9 41.04 80.09C43.83 85.94 44.92 90.11 45.33 96.56C45.44 98.2 45.64 98.92 46.11 99.35L46.34 99.56L48.95 99.16C54.5 98.29 57.75 97.4 59.78 96.21C60.62 95.71 62.07 94.22 63.62 92.27L64.97 90.56L65.51 88.92C65.8 88.02 66.12 87.11 66.23 86.91C66.68 86.02 67.49 84.79 68.22 83.87C68.66 83.33 69.09 82.74 69.18 82.56C69.27 82.39 69.62 82.06 69.97 81.84C70.32 81.61 70.86 81.19 71.17 80.91C71.82 80.32 71.82 80.32 71.9 81.02C72.05 82.29 71.54 83.39 70.07 84.96C68.13 87.03 67.46 88.07 66.68 90.23C66.31 91.25 65.6 92.12 63.01 94.68C60.2 97.47 57.99 98.29 49.95 99.53C46.23 100.1 46.18 100.1 45.72 99.67ZM73.78 77.44C74.82 75.25 75.16 72.29 74.61 70.37C74.58 70.28 74.91 69.8 75.36 69.27C75.8 68.75 76.62 67.71 77.19 66.95C80.42 62.62 80.77 60.81 78.14 62.13C76.12 63.14 72.25 64.4 71.16 64.4C70.9 64.4 70.96 63.68 71.31 62.58C71.94 60.62 71.67 59.6 70.11 58.06C69.13 57.08 68.62 56.81 65.9 55.77C63.31 54.78 63.15 54.75 59.85 54.69L57.03 54.64L54.92 52.53C53.08 50.68 52.7 50.25 51.92 49.06C50.23 46.48 48.09 42.68 46.91 40.16C46.45 39.19 45.58 37.54 45.04 36.64L44.82 36.27L47.25 35.46C48.59 35.02 49.76 34.66 49.86 34.66C50.08 34.66 50.12 34.79 50.38 36.12C50.82 38.39 52.09 41.73 53.18 43.46C55.36 46.92 59.59 50.87 62.87 52.53C63.71 52.96 63.61 53.03 64.18 51.57C66.4 45.85 66.85 40.48 65.46 36.43C65.14 35.5 65.18 35.49 67.09 36.06C70.59 37.11 72.74 38.48 74.34 40.67C74.9 41.44 77.1 45.19 79.01 48.66C79.81 50.12 80.5 51.31 80.52 51.31C80.65 51.31 84.49 47.6 85.57 46.44C87.89 43.94 89.91 41.08 89.58 40.75C89.44 40.61 86.57 40.71 84.29 40.94C79.86 41.38 79.47 41.16 79.37 38.23C79.3 36.09 79.03 35.58 77.66 35.03C76.29 34.47 74.8 33.25 73.73 31.81L73.28 31.21L73.61 30.8C73.79 30.58 74.02 30.13 74.12 29.8L74.31 29.21L74.66 29.71C75.8 31.31 77.53 32.64 78.85 32.93C80.47 33.29 81.84 35.24 82.15 37.63C82.21 38.13 82.22 38.14 82.55 38.08C82.73 38.05 83.85 37.86 85.03 37.65C90.93 36.6 93.39 37.4 93.4 40.37C93.41 43.48 91.03 47.13 85.26 52.85L82.7 55.39L83.59 56.88C85.69 60.4 89.12 66.73 89.07 66.97C88.92 67.54 87.34 69.52 86.07 70.72C83.96 72.71 81.73 74.28 79.29 75.47C78.4 75.91 77.65 76.32 77.63 76.4C77.45 76.86 75.68 77.87 74.44 78.22C73.22 78.55 73.24 78.57 73.78 77.44ZM61.25 47.53C56.78 44.82 52.89 39.43 52.03 34.75C51.75 33.23 52.65 28.75 53.9 25.39C56.78 17.67 61.74 10.88 66.6 8.01L67.57 7.44L67.89 7.62C68.07 7.72 68.67 8.25 69.22 8.8C71.14 10.71 71.73 12.56 71.5 15.9C71.39 17.35 71.49 17.7 71.99 17.7C72.49 17.7 72.28 17.94 71.59 18.16C71.43 18.21 71.52 18.33 72.06 18.82C74.36 20.89 74.57 21.56 73.23 22.41L72.78 22.69L73.08 23.1C73.24 23.32 73.47 23.6 73.6 23.71C73.89 23.96 73.89 24.53 73.61 24.92L73.4 25.22L73.66 25.61C74.1 26.25 73.98 26.67 73.28 27.02C72.89 27.22 72.86 27.27 72.92 27.57C73.27 29.55 72.93 30.3 71.54 30.61C70.78 30.79 68.35 31.13 66.65 31.3C64.88 31.48 64.05 32.11 63.45 33.71C63.17 34.45 63.22 34.87 63.7 36.02C64.87 38.8 64.42 43.86 62.69 47.33C62.27 48.18 62.31 48.17 61.25 47.53ZM48.87 24.48C46.08 21.72 44.56 19.1 44.24 16.52L44.17 15.97L45.25 14.92C50.03 10.29 57.14 6.99 63.69 6.38C65.67 6.2 66.05 6.36 64.66 6.81C57.62 9.06 51.52 13.4 47.87 18.76C47.33 19.56 47.49 19.44 48.35 18.41C52.21 13.75 56.96 10.56 63.27 8.39C64.75 7.88 67.22 7.18 67.29 7.26C67.32 7.29 66.81 7.57 66.16 7.89C60.69 10.55 54.39 17.55 50.97 24.79C50.69 25.38 50.42 25.86 50.37 25.86C50.31 25.86 49.64 25.24 48.87 24.48ZM44.66 12.24C46.9 5.68 54.86 2.82 63.25 5.58L64.24 5.91L62.93 5.99C56.62 6.36 49.3 9.02 45 12.51L44.41 12.99L44.66 12.24ZM69.91 7.8C69.23 7.61 68.65 7.43 68.63 7.41C68.61 7.39 68.93 7.21 69.34 7.01L70.08 6.65L69.28 6.6L68.47 6.54L69.42 5.84C70.49 5.04 70.54 5.02 71 5.41C71.59 5.91 71.79 6.82 71.5 7.76C71.36 8.24 71.46 8.24 69.91 7.8ZM67.91 5.1C67.77 3.45 67.74 3.41 67.39 4.47C67.23 4.98 67.05 5.51 66.99 5.65C66.91 5.88 66.75 5.55 65.81 3.1C65.21 1.55 64.73 0.26 64.74 0.25C64.76 0.23 65.12 0.18 65.55 0.13C67.2 -0.08 68.66 0.36 69.63 1.36C70.21 1.95 70.59 2.86 70.41 3.24C70.29 3.51 68.17 5.97 68.06 5.97C68.02 5.97 67.95 5.58 67.91 5.1Z"/><path class="b" fill-rule="evenodd" d="M57.49 83.6C57.29 83.58 56.51 83.51 55.76 83.45C52.92 83.21 51.07 82.76 49.23 81.86C42.93 78.78 41.29 71.64 45.76 66.75C47.24 65.13 47.38 64.42 46.55 62.79C45.48 60.7 45.89 59.21 47.89 57.96C48.31 57.7 48.71 57.49 48.77 57.49C49 57.49 49 57.3 48.79 56.7C48.43 55.63 48.32 54.4 48.46 52.9C48.77 49.66 48.27 48.16 45.02 42.6C42.72 38.68 41.86 36.55 42.2 35.66C42.6 34.61 43.8 36.19 46.11 40.8C48.09 44.76 49.62 47.44 51.43 50.11C51.98 50.92 52.68 51.7 54.41 53.44L56.68 55.71L59.43 55.71C62.76 55.71 63.09 55.76 65.55 56.7C68.49 57.83 69.32 58.35 70.14 59.59C70.75 60.5 70.78 60.88 70.35 62.27C69.71 64.37 69.85 65.01 71.32 66.65C73.67 69.29 74.37 71.82 73.6 74.97C73.02 77.35 71.76 79.27 69.9 80.65C67.07 82.76 61.8 84.01 57.49 83.6ZM72.88 72.1C72.88 71.81 72.52 70.36 72.31 69.8C71.29 67.08 68.87 65.2 67.86 66.34C67.16 67.14 67.55 67.81 69.32 68.9C70.54 69.64 71.37 70.39 72.15 71.41C72.63 72.04 72.88 72.28 72.88 72.1ZM62.72 64.35C65.21 63.96 67.45 63.1 68.43 62.16C69.06 61.56 69.04 61.37 68.3 60.78C66.52 59.37 64.47 58.72 61.36 58.59C60.53 58.56 59.48 58.5 59.04 58.46L58.24 58.4L58.44 59.12C59.3 62.22 57.05 64.39 54.4 63.02C53.32 62.46 52.24 61.66 51.22 60.67L50.32 59.8L49.92 60.03C49.22 60.45 48.28 61.3 48.28 61.52C48.25 62.46 51.66 64 54.61 64.39C55.07 64.45 55.59 64.52 55.76 64.54C56.58 64.66 61.68 64.52 62.72 64.35ZM57.01 62.58C58.38 62 58.6 59.81 57.51 57.64C56.44 55.52 53.4 52.46 51.86 51.97C50.5 51.54 49.4 52.79 49.56 54.6C49.85 58.17 54.82 63.49 57.01 62.58ZM51.61 51.11C50.92 50.14 49.96 48.65 49.41 47.67C48.64 46.31 48.48 46.19 48.86 47.25C49.48 48.97 50.19 50.13 51.06 50.83C51.69 51.35 51.83 51.42 51.61 51.11Z"/></svg></div><nav aria-label="Website pages">` + links("<em>You are here</em>") + `</nav>
<div class="act"><a class="book" href="/reservation">Book a table</a>
<a href="tel:+250795304581"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.600 21 3 13.400 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.3 0 .7-.2 1z"/></svg>Call</a>
<a href="https://wa.me/250795304581" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm-3.300 5.300c.2 0 .4 0 .6.400l.8 1.900c.1.200 0 .4-.1.600l-.7.900c.8 1.500 2 2.600 3.600 3.300l1-1.200c.2-.2.4-.3.600-.2l1.900.9c.3.100.4.3.4.500 0 1.300-1.200 2.300-2.300 2.300-3.400 0-7.600-3.900-7.600-7.200 0-1.200.9-2.200 1.800-2.200Z"/></svg>WhatsApp</a>
<a href="https://www.google.com/maps/search/?api=1&query=AfriPot+Cuisine+Kigali" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 2a7 7 0 0 0-7 7c0 5.200 7 13 7 13s7-7.800 7-13a7 7 0 0 0-7-7Zm0 4.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5Z"/></svg>Directions</a>
<p></p></div></div></dialog>`;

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
    var header = document.querySelector("header"), logo = header.querySelector("img");
    clearTimeout(timer);
    dialog.style.setProperty("--h", header.offsetHeight + "px");
    if (logo) {
      $(".logo img").src = logo.currentSrc || logo.src;
      dialog.style.setProperty("--logo", logo.offsetHeight + "px");
    }
    var hour = +new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Africa/Kigali" }).format(new Date());
    $("p").innerHTML = hour >= 7 ? "<b>Open now</b>, until midnight" : "<b>Closed now</b>, opens at 7:00 am";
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

  // Takes over the header's button before the website's own code sees the click.
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(OPENER)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      open();
    }
  }, true);

  $(".close").addEventListener("click", close);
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

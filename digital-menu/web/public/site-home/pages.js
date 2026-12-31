/* About, Gallery and Contact */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// The short address in the address bar; the website's old page at that address opens this one.
if(location.hostname.endsWith("afripotcuisine.kitchen")&&!location.hostname.startsWith("menu."))history.replaceState(null,"","/"+document.body.dataset.page+location.hash);
const pm=$(".pm");$(".burger").onclick=()=>pm.showModal();pm.onclick=e=>{if(e.target.closest("a,.x"))pm.close()};
let tt;const say=t=>{const b=$(".toast");b.textContent=t;b.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>b.classList.remove("on"),1900)};
$(".ft form").onsubmit=e=>{e.preventDefault();const i=$("input",e.target),v=i.value.trim();if(!v){i.focus();return say("Write your question first")}open("https://wa.me/250795304581?text="+encodeURIComponent("Hello AfriPot, "+v),"_blank","noopener")};
// the scooter drives off first, then the order page opens
const ride=(b,to)=>{b.classList.add("go");setTimeout(()=>location.href=to,matchMedia("(prefers-reduced-motion:reduce)").matches?0:360)};
document.addEventListener("click",e=>{const b=e.target.closest("a.ob");if(!b||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();ride(b,b.href)});
addEventListener("pageshow",()=>document.querySelectorAll(".ob.go").forEach(b=>b.classList.remove("go")));
/* gallery */
const lb=$(".lb");if(lb){const all=$$(".ti"),on=()=>all.filter(t=>!t.hidden);let at=0;
  const show=n=>{const l=on();at=(n+l.length)%l.length;const s=$("img",l[at]),i=$("img",lb);i.src=s.src;i.alt=s.alt;$("figcaption",lb).textContent=$("span",l[at]).textContent};
  $(".ms").onclick=e=>{const t=e.target.closest(".ti");if(t){show(on().indexOf(t));lb.showModal()}};
  $(".hd .chips").onclick=e=>{const b=e.target.closest("button");if(!b)return;$$(".hd .chip").forEach(x=>x.setAttribute("aria-pressed",x===b));all.forEach(t=>t.hidden=b.dataset.k&&t.dataset.k!==b.dataset.k)};
  $(".pv",lb).onclick=()=>show(at-1);$(".nx",lb).onclick=()=>show(at+1);lb.onclick=e=>{if(e.target===lb||e.target.closest(".x"))lb.close()};
  lb.onkeydown=e=>{if(e.key==="ArrowRight")show(at+1);if(e.key==="ArrowLeft")show(at-1)};
  let x0;lb.ontouchstart=e=>x0=e.touches[0].clientX;lb.ontouchend=e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>45)show(at+(d<0?1:-1))}}
/* contact */
const op=$("#op span");if(op){const h=+new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Kigali",hourCycle:"h23",hour:"numeric"}).format(new Date());op.textContent=h>=7?"Open now, until midnight":"We open at 7:00 am";
  $(".seek").onsubmit=e=>{e.preventDefault();const v=$("input",e.target).value.trim();open("https://www.google.com/maps/dir/?api=1&destination=AfriPot+Cuisine+Kigali"+(v?"&origin="+encodeURIComponent(v+", Rwanda"):""),"_blank","noopener")};
  const m=$(".map");new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const f=document.createElement("iframe");f.title="AfriPot Cuisine on the map";f.src="https://www.google.com/maps?q=AfriPot+Cuisine+Kigali&z=17&output=embed";m.append(f)},{rootMargin:"300px"}).observe(m)}
})();

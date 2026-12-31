(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const M="https://menu.afripotcuisine.kitchen/#",WA="https://wa.me/250795304581?text=",OR="https://menu.afripotcuisine.kitchen/order/",rwf=n=>n.toLocaleString("en-US"),use=(i,c="")=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${i}"/></svg>`;
// Dishes and prices as on the digital menu. The three marks are appetite, sharing, napkins (0 to 5).
const D={
pot:{n:"Chicken luwombo",p:10000,i:"pot",d:"Chicken cooked slowly in a banana leaf, served in its own sauce.",m:[3,1,2],c:"luwombo",t:"local",l:"House favourite",k:"green"},
mixed:{n:"Mixed grills",p:35000,i:"mixed",d:"Goat, beef steak, chicken, sausage, chapati and chips on one board.",m:[5,5,5],c:"main-courses",t:"grill",l:"To share",k:""},
fish:{n:"Grilled tilapia",p:15000,i:"fish",d:"Marinated tilapia from the grill, with greens, vegetables or mash.",m:[3,2,4],c:"main-courses",t:"fish",l:"From the grill",k:"black"},
rice:{n:"AfriPot rice",p:35000,i:"rice",d:"A whole chicken cooked with half a kilo of basmati rice.",m:[5,5,2],c:"specialities",t:"local",l:"Our special",k:""},
bro:{n:"Beef brochette",p:10000,i:"brochette",d:"Two skewers from the grill with chips and salad.",m:[3,2,3],c:"grills-bbq",t:"grill",l:"2 skewers",k:"green"},
burger:{n:"Beef cheese burger",p:10000,i:"burger",d:"Beef patty, cheese, onion, tomato and lettuce, served with chips.",m:[3,1,4],c:"burgers",t:"quick",l:"With chips",k:""},
beef:{n:"AfriPot beef",p:14000,i:"beef",d:"Sliced beef steak with peppers and onions, and roast potatoes.",m:[4,2,2],c:"main-courses",t:"local",l:"Our own",k:"black"},
pizza:{n:"Four season pizza",p:13000,i:"pizza",d:"Bacon, chicken, sausage, beef, onion, green pepper and cheese.",m:[3,3,3],c:"pizza",t:"quick",l:"Family pick",k:""},
choma:{n:"Grilled chicken breast",p:12000,i:"choma",d:"Marinated chicken breast with spinach, vegetables, mash and rice.",m:[3,1,2],c:"main-courses",t:"grill",l:"From the grill",k:"green"}};
// The owner changes prices in the menu admin; these are the same items there.
const IDS={pot:"p10-03",mixed:"p04-10",fish:"p05-03",rice:"p09-09",bro:"p07-08",burger:"p06-06",beef:"p05-08",pizza:"p06-12",choma:"p04-11"},redo=[];
for(const k in IDS)D[k].id=IDS[k];
const kigali=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Kigali",hourCycle:"h23",weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"numeric",second:"numeric"}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{...p,s:+p.hour*3600+ +p.minute*60+ +p.second}};

const pop=()=>{};

/* order */
// the scooter drives off first, then the order page opens
const ride=(b,to)=>{b.classList.add("go");setTimeout(()=>location.href=to,matchMedia("(prefers-reduced-motion:reduce)").matches?0:360)};
document.addEventListener("click",e=>{const b=e.target.closest("a.ob");if(!b||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();ride(b,b.href)});
addEventListener("pageshow",()=>document.querySelectorAll(".ob.go").forEach(b=>b.classList.remove("go")));
let bag=[];try{bag=JSON.parse(localStorage.getItem("afripot-order"))||[]}catch{}
const box=$(".bag"),toast=$(".toast");let tt;
const say=t=>{toast.textContent=t;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("on"),1900)};
function drawBag(){
  const q=bag.reduce((a,b)=>a+b.q,0),sum=bag.reduce((a,b)=>a+b.q*b.p,0);$("#n").textContent=q;
  $("ul",box).innerHTML=bag.map((b,i)=>`<li>${b.i?`<img src="/site-home/img/${b.i}.webp" alt="">`:use("sp","pi0")}<div><strong>${b.n}</strong>${b.s?`<small>${b.s}</small><br>`:""}${rwf(b.p)} RWF</div><div class="q"><button data-d="${i}" aria-label="One less ${b.n}">−</button>${b.q}<button data-a="${i}" aria-label="One more ${b.n}">+</button></div></li>`).join("");
  $(".emp",box).hidden=!!q;$("ul",box).hidden=$(".pay",box).hidden=!q;$(".tot span+span",box).textContent=rwf(sum)+" RWF";
  const no=live?bag.filter(b=>!web(b)):[],all=no.length===bag.length;$(".on",box).hidden=$(".pay small",box).hidden=all;$(".wt",$(".pay",box)).textContent=all?"Send it on WhatsApp":"Send it on WhatsApp instead";
  $(".nt",box).textContent=!no.length?"":`${no.map(b=>b.n).join(", ")}: not sold online today. ${all?"Ask us on WhatsApp.":"We leave "+(no.length>1?"them":"it")+" out when you order and pay."}`;
  $(".pay .wt",box).href=WA+encodeURIComponent("Hello AfriPot, I would like to order:\n"+bag.map(b=>`${b.q} x ${b.n}${b.s?" ("+b.s+")":""}: ${rwf(b.q*b.p)} RWF`).join("\n")+`\nTotal: ${rwf(sum)} RWF`);
  try{localStorage.setItem("afripot-order",JSON.stringify(bag))}catch{}
}
// what the order page calls a dish: "chicken-luwombo", or "meat-wrap:Fish"
const web=b=>{const i=live?.items.find(i=>i.id===b.id)||live?.items.find(i=>i.name.toLowerCase()===b.n.toLowerCase());return i&&(Array.isArray(i.o)?i.o[b.w||0]:i.o)||""};
// the dishes go to the order page (the same cart, payment and tracking as the app), and leave this list
$(".on",box).onclick=async e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();e.currentTarget.classList.add("wait");await Promise.race([menuP,new Promise(r=>setTimeout(r,6000))]);
  const a=bag.filter(web).map(b=>web(b)+(b.q>1?"*"+Math.min(b.q,20):""));$(".on",box).classList.remove("wait");if(live){bag=bag.filter(b=>!web(b));drawBag();box.close()}location.href=OR+(a.length?"#/add?i="+a.join(","):"#/menu")};
function add(x){const o=bag.find(b=>b.n===x.n&&(b.s||"")===(x.s||"")&&b.p===x.p);o?o.q++:bag.push({id:x.id,w:x.w,n:x.n,p:x.p,i:x.i,s:x.s,q:1});drawBag();pop(600);say(x.n+" added");if(!calm)$("#n").animate([{transform:"scale(1)"},{transform:"scale(1.7)"},{transform:"scale(1)"}],320)}
box.onclick=e=>{const b=e.target.closest("button");if(e.target===box||b?.matches(".x"))return box.close();if(!b)return;
  if(b.dataset.a)bag[b.dataset.a].q++;if(b.dataset.d&&!--bag[b.dataset.d].q)bag.splice(b.dataset.d,1);drawBag();pop()};
$$("[data-bag]").forEach(b=>b.onclick=()=>{if(!bag.length&&b.matches(".ob"))return ride(b,OR+"#/menu");drawBag();box.showModal();pop()});
const pm=$(".pm");$(".burger").onclick=()=>pm.showModal();pm.onclick=e=>{if(e.target.closest("a,.x"))pm.close()};

/* the plates most people order: picture, name, price and one button */
const pl=$(".plates"),TOP=["pot","mixed","fish","rice","bro","burger","beef","pizza"];
const drawTop=()=>pl.innerHTML=TOP.filter(k=>D[k]).map(k=>{const d=D[k];return`<article class="it"><img src="/site-home/img/${d.i}.webp" alt="" loading="lazy"><h3>${d.n}</h3><div class="f"><span class="fat price">${rwf(d.p)}<small>RWF</small></span><button class="add" data-k="${k}" aria-label="Add ${d.n}"><svg viewBox="0 0 20 20"><use href="#pl"/></svg></button></div></article>`}).join("");
drawTop();redo.push(drawTop);pl.onclick=e=>{const b=e.target.closest(".add");if(b)add(D[b.dataset.k])};

/* find it fast: a picture or a word opens a plain list of dishes, each with its price as the button */
const T=[["Breakfast",["break-fast"]],["Soups and salads",["starters-soupes","salad-bar"]],["Local food",["luwombo","boilo","boilo-2","ugali","gnut-box","veg-plates","specialities","accompagnements"]],["Grills and main dishes",["grills-bbq","main-courses","sizzling","asian-dishes","noodles"]],["Pizza and pasta",["pizza","pasta"]],["Burgers and wraps",["burgers","wraps","sandwiches"]],["Snacks and bakery",["snacks","bakery","kids-menu","extras"]],
["Drinks",[["Coffee","coffee","flavored-coffee","special-coffees","speciality-coffee","iced-coffee","blended-coffees"],["Tea","tea","iced-tea","fruits-tea","iced-fruits-tea"],["Juices","fresh-juices","smoothies","milk-shakes","mojito"],["Soft drinks","soft-drinks"],["Beer","beers"],["Cocktails","cocktail"],["Wine","champagne","sparkling-wine","red-wines","white-wines","wines","wine-glasses"],["Spirits","whiskey","gin","vodka","tequila","cognac","liquors","liquor"]]]];
let live,got;const menuP=new Promise(r=>got=r),qk=$(".qk"),qi=$("input",qk),ql=$("ul",qk),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const PART={"1/2 bottle":"Half bottle","1/4 bottle":"Quarter bottle","1/8 bottle":"1/8 bottle","2 shots":"2 shots","1 shot":"1 shot","1 glass":"1 glass","1 pitcher":"1 pitcher"};
const unit=(i,k)=>live.k[i.cat]?.layout!=="table"?"":PART[i.measure]||(k?i.cat==="wine-glasses"?"":"Bottle":i.price2==null?"":/glass/i.test(i.measure)?"1 glass":/shot/i.test(i.measure)?"1 shot":"");
const kinds=t=>T[t][1].map(x=>Array.isArray(x)?[x[0],x.slice(1)]:[live.k[x]?.name,[x]]).filter(([n,c])=>n&&live.items.some(i=>c.includes(i.cat)));
const rows=a=>{ql.innerHTML=a.map(i=>`<li><div><strong>${esc(i.name)}</strong>${i.desc?`<small>${esc(i.desc)}</small>`:""}</div><div class="pr">${[i.price,i.price2].map((p,k)=>p==null?"":i.out?`<span>${rwf(p)} RWF</span>`:`<span>${unit(i,k)}<button data-id="${esc(i.id)}" data-w="${k}" aria-label="Add ${esc(i.name)} ${unit(i,k)}, ${rwf(p)} RWF"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>${rwf(p)}</button></span>`).join("")||"<span>Ask us</span>"}${i.out?"<em>Sold out today</em>":""}</div></li>`).join("");ql.scrollTop=0};
let table,tableB;
const goB=()=>{if(table){const b=$(".so",qk);b.hidden=false;return b.textContent=tableB()}const n=bag.reduce((a,b)=>a+b.q,0),b=$(".so",qk);b.hidden=!n;b.textContent=`See my order: ${rwf(bag.reduce((a,b)=>a+b.q*b.p,0))} RWF`};
let ks=[],tile="",find;
const show=n=>{$$("button",$(".cs",qk)).forEach((b,i)=>b.setAttribute("aria-pressed",i===n));$(".no",qk).textContent="";rows(live.items.filter(i=>ks[n][1].includes(i.cat)))};
const start=()=>{$(".t",qk).textContent=tile===""?"Find a dish":T[tile][0];ks=tile===""?T.map((t,i)=>[t[0],kinds(i).flatMap(k=>k[1])]):kinds(tile);$(".cs",qk).innerHTML=ks.length>1?ks.map(k=>`<button class="chip">${esc(k[0])}</button>`).join(""):"";$(".cs",qk).scrollLeft=0;if(ks[0])show(0)};
async function openQ(e){e.preventDefault();const a=e.currentTarget;tile=a.dataset.i===""?"":+a.dataset.i;if(!await Promise.race([menuP,new Promise(r=>setTimeout(r,6000))])){table=null;return location.href=a.href}qi.value="";start();if(table)$(".t",qk).textContent="Add to your table";goB();qk.showModal();if(tile===""&&matchMedia("(hover:hover)").matches||tile==="")qi.focus();else $(".x",qk).focus({focusVisible:false});pop(380)}
$$("a.fnd,.tl").forEach(a=>a.onclick=openQ);
$(".cs",qk).onclick=e=>{const b=e.target.closest("button");if(!b)return;qi.value="";show($$("button",$(".cs",qk)).indexOf(b));b.scrollIntoView({inline:"center",block:"nearest",behavior:calm?"auto":"smooth"});pop()};
qi.oninput=async()=>{find??=import("/site-home/find.js").then(f=>{const x=f.index({cats:live.cats,items:live.items});return q=>f.search(x,q)});const f=await find,q=qi.value.trim();if(!q)return start();const a=f(q).slice(0,50).map(x=>x.it);$$("button",$(".cs",qk)).forEach(b=>b.setAttribute("aria-pressed",false));rows(a);$(".no",qk).textContent=a.length?`${a.length===50?"50 or more":a.length} found`:`We have nothing called “${q}”. Try a shorter word.`};
qi.onkeydown=e=>{if(e.key==="Enter")qi.blur()};
ql.onclick=e=>{const b=e.target.closest("button");if(!b)return;const i=live.items.find(i=>i.id===b.dataset.id),k=+b.dataset.w;(table||add)({id:i.id,w:k,n:i.name,p:k?i.price2:i.price,i:Object.keys(IDS).find(x=>IDS[x]===i.id)||"",s:unit(i,k)});goB();b.classList.add("ok");const t=rwf(k?i.price2:i.price);b.lastChild.textContent="Added";clearTimeout(b.t);b.t=setTimeout(()=>{b.classList.remove("ok");b.lastChild.textContent=t},1100)};
$(".so",qk).onclick=()=>{const t=table;qk.close();if(t)return;drawBag();box.showModal()};qk.addEventListener("close",()=>table=null);
qk.onclick=e=>{if(e.target.closest(".x")||e.target===qk&&e.clientX<qk.getBoundingClientRect().left)qk.close()};

/* open or closed, in Kigali time */
const tick=()=>{const op=kigali().s>=25200;$("#line1").textContent=op?"Open today until midnight.":"We open at 7:00 am.";$("#now").textContent=op?"Open now, until midnight":"Opens at 7:00 am";$("#now").classList.toggle("on",op)};
tick();setInterval(tick,30000);

/* your table: how many people, a tap for each plate, and the price for the whole table */
{const O=[["Luwombo",10000,"pot","p10-03"],["Buffet",12000,"buffet","t889",1],["Tilapia",15000,"fish","p05-03"],["Brochette",10000,"brochette","p07-08"],["Burger",10000,"burger","p06-06"],["Pizza",13000,"pizza","p06-12"],["AfriPot beef",14000,"beef","p05-08"]].map(([n,p,i,id,per])=>({n,p,i,id,per,w:0,q:0})),bx=$(".eat"),st=$(".stp"),MIN='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12"/></svg>',PLUS='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg>';let n=4;
const draw=()=>{bx.style.setProperty("--a",3-O.length%3);bx.style.setProperty("--b",4-O.length%4);
  bx.innerHTML=O.map((x,i)=>`<div data-i="${i}"><button class="p" data-d="1">${x.i?`<img src="/site-home/img/${x.i}.webp" alt="">`:use("sp","pi0")}<strong>${esc(x.n)}</strong><small>${rwf(x.p)}${x.per?" each":""}</small></button><span class="ct"><button data-d="-1" aria-label="One less ${esc(x.n)}">${MIN}</button><b></b><button data-d="1" aria-label="One more ${esc(x.n)}">${PLUS}</button></span></div>`).join("")+`<a class="all" href="${M.slice(0,-1)}" data-i="">${PLUS}<strong>Other dishes</strong><small>See the whole menu</small></a>`;
  $(".all",bx).onclick=e=>{table=pick;openQ(e)};f()};
const f=()=>{const on=O.filter(x=>x.q),t=on.reduce((a,x)=>a+x.q*x.p,0),c=on.reduce((a,x)=>a+x.q,0),who=`${n} ${n===1?"person":"people"}`;$("#pn").textContent=n;$("[data-n='-1']",st).disabled=n<2;$("[data-n='1']",st).disabled=n>49;
  $$("div",bx).forEach((d,i)=>{const x=O[i];d.classList.toggle("on",x.q>0);$("b",d).textContent=x.q;$(".p",d).setAttribute("aria-label",`${x.n}, ${rwf(x.p)} RWF${x.q?`, ${x.q} chosen`:""}`)});
  $(".sum").classList.toggle("no",!c);$(".sum .fat").textContent=c?rwf(t)+" RWF":"";$(".sum small").textContent=c?`${c} ${c===1?"dish":"dishes"} for ${who}`:"Tap the dishes you'd like to see the price.";
  $("#tw").href=WA+encodeURIComponent(`Hello AfriPot, we are ${who} and we would like a table.`+(c?`\nWe would like:\n${on.map(x=>`${x.q} x ${x.n}`).join("\n")}\nAbout ${rwf(t)} RWF.`:"")+"\nWhen can we come?");return c};
// the buffet is for everybody at the table, every other dish is one plate for each tap
const put=(x,d)=>{x.q=x.per&&!x.q&&d>0?n:Math.min(50,Math.max(0,x.q+d));f();if(!calm&&d>0){const e=$$("div",bx)[O.indexOf(x)];$("img,.pi0",e)?.animate([{transform:"none"},{transform:"scale(1.12)"},{transform:"none"}],{duration:260,easing:"ease-out"})}};
const pick=y=>{let x=O.find(x=>x.id===y.id&&x.w===y.w);if(!x){x={id:y.id,w:y.w,n:(l=>l[0].toUpperCase()+l.slice(1))(y.n.toLowerCase())+(y.s?` (${y.s})`:""),p:y.p,i:y.i,q:0};O.push(x);draw()}put(x,1)};
bx.addEventListener("click",e=>{const b=e.target.closest("button");if(b)put(O[+b.closest("div").dataset.i],+b.dataset.d)});
tableB=()=>{const c=O.reduce((a,x)=>a+x.q,0);return c?`Back to my table: ${rwf(O.reduce((a,x)=>a+x.q*x.p,0))} RWF`:"Back to my table"};
const step=d=>{const w=n;n=Math.min(50,Math.max(1,n+d));if(n===w)return;O.forEach(x=>{if(x.per&&x.q===w)x.q=n});f();if(!calm)$("#pn").animate([{transform:`translateY(${d*9}px) scale(.8)`},{transform:"none"}],{duration:200,easing:"cubic-bezier(.3,1.7,.5,1)"})};
// holding the button counts on by itself
let h;const stop=()=>clearTimeout(h);st.onpointerdown=e=>{const b=e.target.closest("button");if(!b||e.button)return;const d=+b.dataset.n;step(d);const go=()=>{step(d);h=setTimeout(go,110)};h=setTimeout(go,480)};["pointerup","pointercancel","blur"].forEach(x=>addEventListener(x,stop));st.oncontextmenu=e=>e.preventDefault();st.onclick=e=>{const b=e.target.closest("button");if(b&&!e.detail)step(+b.dataset.n)};
redo.push(m=>{O.forEach(x=>{const i=m[x.id];if(i)x.p=(x.w?i.price2:i.price)??x.p});draw()});draw()}

$(".seek").onsubmit=e=>{e.preventDefault();const v=$("input",e.target).value.trim();open("https://www.google.com/maps/dir/?api=1&destination=AfriPot+Cuisine+Kigali"+(v?"&origin="+encodeURIComponent(v+", Rwanda"):""),"_blank","noopener")};
$(".ft form").onsubmit=e=>{e.preventDefault();const v=$("input",e.target).value.trim();if(!v){$("input",e.target).focus();return say("Write your question first")}open(WA+encodeURIComponent("Hello AfriPot, "+v),"_blank","noopener")};

/* back to top: the pot fills its ring on the way down and flies home on the way up */
{const u=$(".up"),im=$("img",u),tx=$("span",u);let busy=false;
const see=()=>{const y=scrollY,max=document.documentElement.scrollHeight-innerHeight,f=max>0?Math.min(1,y/max):0,end=max-y<170;
  if(!busy)u.classList.toggle("on",y>innerHeight*.8);u.classList.toggle("lift",end);u.classList.toggle("say2",end);u.style.setProperty("--o",100-f*100);tx.textContent=end?"Still hungry?":f>.5?"Back up?":"Up we go!"};
addEventListener("scroll",see,{passive:true});addEventListener("resize",see);see();
u.onclick=()=>{if(busy)return;const home=()=>$(".logo").focus({preventScroll:true});
  if(calm){scrollTo({top:0,behavior:"instant"});home();return}
  busy=true;[320,430,560,720].forEach((h,i)=>setTimeout(()=>pop(h),i*85));
  const r=im.getBoundingClientRect(),c=im.cloneNode();c.className="fly";c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px`;
  for(let i=0;i<6;i++){const p=document.createElement("i"),s=12+i%3*8;p.className="puff";p.style.cssText=`left:${r.left+r.width/2-s/2}px;top:${r.bottom-s}px;width:${s}px;height:${s}px`;document.body.append(p);p.animate([{transform:"scale(.3)",opacity:1},{transform:`translate(${(i-2.5)*22}px,${14-i%2*26}px) scale(1.3)`,opacity:1,offset:.6},{transform:`translate(${(i-2.5)*30}px,${4-i%2*34}px) scale(0)`,opacity:0}],{duration:620+i*40,easing:"ease-out"}).onfinish=()=>p.remove()}
  document.body.append(c);im.style.opacity=0;
  c.animate([{transform:"none"},{transform:"translateY(9px) scale(1.18,.78)",offset:.14},{transform:"translateY(-60px) scale(.9,1.2) rotate(-8deg)",offset:.3},{transform:`translate(-60px,${-r.top-160}px) rotate(-380deg) scale(1.5)`}],{duration:1050,easing:"cubic-bezier(.5,0,.6,1)"}).onfinish=()=>c.remove();
  setTimeout(()=>scrollTo({top:0,behavior:"smooth"}),170);
  let n=0;const wait=setInterval(()=>{if(scrollY>4&&n++<60)return;clearInterval(wait);u.classList.remove("on");home();
    $(".dish .pot").animate([{transform:"translateY(-150px) rotate(-12deg)"},{transform:"translateY(16px) scale(1.06,.9)",offset:.5},{transform:"translateY(-16px) scale(.98,1.03)",offset:.72},{transform:"none"}],{duration:700,easing:"ease-out"});pop(260);
    setTimeout(()=>{im.style.opacity="";busy=false;see()},500)},60)}}
/* the menu button follows the visitor whenever the big one in the hero is out of sight */
{const big=$(".say .call"),f=big.cloneNode(true),up=$(".up");f.className="call fl";up.before(f);
new IntersectionObserver(([e])=>f.classList.toggle("on",!e.isIntersecting),{threshold:.6}).observe($(".mb",big));
// while a table is being planned its own button is enough
new IntersectionObserver(([e])=>f.classList.toggle("off",e.isIntersecting),{threshold:.25}).observe($(".calc"));
const by=()=>{f.classList.toggle("by",up.classList.contains("lift"));f.classList.toggle("lift",up.classList.contains("lift")&&up.classList.contains("on"))};new MutationObserver(by).observe(up,{attributes:true,attributeFilter:["class"]});by()}
drawBag();
/* today's prices from the digital menu; without an answer the page keeps the ones above */
fetch(location.hostname.startsWith("menu.")?"/api/menu":"/site-home/menu").then(r=>r.ok?r.json():Promise.reject()).then(d=>{const m=Object.fromEntries(d.items.map(i=>[i.id,i]));if(!m["p10-03"]&&d.items.length<50)return got(0);
  for(const k in IDS){const i=m[IDS[k]];if(!i)delete D[k];else if(i.price)D[k].p=i.price}live={k:Object.fromEntries(d.cats.map(c=>[c.id,c])),cats:d.cats,items:d.items.filter(i=>i.cat!=="reservation")};got(1);$$(".tl").forEach((a,i)=>{const n=live.items.filter(x=>kinds(i).some(k=>k[1].includes(x.cat))).length;$("small",a).textContent=n+(i===7?" drinks":" dishes")});redo.forEach(f=>f(m));
  bag.forEach(b=>{const i=m[b.id],x=Object.values(D).find(x=>x.n===b.n);if(i)b.p=(b.w?i.price2:i.price)??b.p;else if(x&&!b.s)b.p=x.p});drawBag()}).catch(()=>got(0));
})();

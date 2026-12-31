(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const M="https://menu.afripotcuisine.kitchen/#",WA="https://wa.me/250795304581?text=",rwf=n=>n.toLocaleString("en-US"),use=(i,c="")=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><use href="#${i}"/></svg>`;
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
const IDS={pot:"p10-03",mixed:"p04-10",fish:"p05-03",rice:"p09-09",bro:"p07-08",burger:"p06-06",beef:"p05-08",pizza:"p06-12",choma:"p04-11"},SID={rice:"p07-17",greens:"t364",ubugali:"t573",matoke:"t355",iteke:"t357",cassava:"t356",avocado:"t634"},redo=[];
const kigali=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Kigali",hourCycle:"h23",weekday:"long",day:"numeric",month:"long",hour:"numeric",minute:"numeric",second:"numeric"}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{...p,s:+p.hour*3600+ +p.minute*60+ +p.second}};

/* sound: off until asked */
let ac,snd=false;const pop=(f=420)=>{if(!snd)return;ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g).connect(ac.destination);o.start();o.stop(t+.14)};
$(".wv").style.opacity=.25;$(".snd").onclick=e=>{snd=!snd;e.currentTarget.setAttribute("aria-pressed",snd);$(".wv").style.opacity=snd?1:.25;pop(520)};

/* order */
let bag=[];try{bag=JSON.parse(localStorage.getItem("afripot-order"))||[]}catch{}
const box=$(".bag"),toast=$(".toast");let tt;
const say=t=>{toast.textContent=t;toast.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove("on"),1900)};
function drawBag(){
  const q=bag.reduce((a,b)=>a+b.q,0),sum=bag.reduce((a,b)=>a+b.q*b.p,0);$("#n").textContent=q;
  $("ul",box).innerHTML=bag.map((b,i)=>`<li><img src="/site-home/img/${b.i}.webp" alt=""><div><strong>${b.n}</strong>${b.s?`<small>${b.s}</small><br>`:""}${rwf(b.p)} RWF</div><div class="q"><button data-d="${i}" aria-label="One less ${b.n}">−</button>${b.q}<button data-a="${i}" aria-label="One more ${b.n}">+</button></div></li>`).join("");
  $(".emp",box).hidden=!!q;$("ul",box).hidden=$(".pay",box).hidden=!q;$(".tot span+span",box).textContent=rwf(sum)+" RWF";
  $(".pay a",box).href=WA+encodeURIComponent("Hello AfriPot, I would like to order:\n"+bag.map(b=>`${b.q} x ${b.n}${b.s?" ("+b.s+")":""}: ${rwf(b.q*b.p)} RWF`).join("\n")+`\nTotal: ${rwf(sum)} RWF`);
  try{localStorage.setItem("afripot-order",JSON.stringify(bag))}catch{}
}
function add(x){const o=bag.find(b=>b.n===x.n&&b.s===x.s);o?o.q++:bag.push({n:x.n,p:x.p,i:x.i,s:x.s,q:1});drawBag();pop(600);say(x.n+" added");if(!calm)$("#n").animate([{transform:"scale(1)"},{transform:"scale(1.7)"},{transform:"scale(1)"}],320)}
box.onclick=e=>{const b=e.target.closest("button");if(e.target===box||b?.matches(".x"))return box.close();if(!b)return;if(b.dataset.close!==undefined){box.close();$("#menu").scrollIntoView();return}
  if(b.dataset.a)bag[b.dataset.a].q++;if(b.dataset.d&&!--bag[b.dataset.d].q)bag.splice(b.dataset.d,1);drawBag();pop()};
$$("[data-bag]").forEach(b=>b.onclick=()=>{drawBag();box.showModal();pop()});
const pm=$(".pm");$(".burger").onclick=()=>pm.showModal();pm.onclick=e=>{if(e.target.closest("a,.x"))pm.close()};

/* tapes */
const tape=(el,w)=>{const s=`<span>${w.map(t=>t+`<svg class="sp"><use href="#sp"/></svg>`).join("")}</span>`;el.innerHTML=`<div>${s+s}</div><div>${s+s}</div>`};
tape($(".t1"),["Luwombo","Mbuzi choma","Grilled tilapia","Isombe","Brochettes"]);tape($(".t2"),["Open till midnight","Live music","Free Wi-Fi","Catering","Breakfast from 7:00"]);

/* what are you hungry for */
const mood=[["Something local","pot"],["The grill","bro"],["Fish","fish"],["A feast","mixed"],["Quick bite","burger"],["Family time","rice"]],mc=$(".mood .chips"),im=$(".show img");
["fork","man","nap"].forEach((k,i)=>$(`.meter[data-k="${i}"] div`).innerHTML=use(k).repeat(5));
let cur;function setMood(k,first){const d=D[k];cur=k;$$("button",mc).forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===k));
  $(".card h3").textContent=d.n;$(".card p").textContent=d.d;$(".show .price").textContent=rwf(d.p);$(".card .foot a").href=M+d.c;
  d.m.forEach((v,i)=>{const q=$$(`.meter[data-k="${i}"] svg`);q.forEach((s,j)=>s.classList.toggle("on",j<v));q[0].parentNode.setAttribute("aria-label",v+" out of 5")});
  im.src=`/site-home/img/${d.i}.webp`;im.alt=d.n;if(!first){pop(380);if(!calm){im.animate([{transform:"translateY(-60px) rotate(-9deg) scale(.7)",opacity:0},{transform:"translateY(8px) rotate(2deg) scale(1.04)",opacity:1,offset:.65},{transform:"none"}],{duration:460,easing:"cubic-bezier(.2,.8,.3,1)"});$(".show .tag").animate([{transform:"rotate(-30deg) scale(.4)"},{transform:"rotate(8deg) scale(1)"}],{duration:420,easing:"cubic-bezier(.3,1.7,.5,1)"})}}}
const drawMood=()=>mc.innerHTML=mood.filter(x=>D[x[1]]).map(([t,k])=>`<button class="chip" data-k="${k}">${use(k==="pot"?"sp":"m-"+k,"sp")}${t}</button>`).join("");drawMood();redo.push(()=>{if(!D[cur])cur=Object.keys(D)[0];drawMood();setMood(cur,1)});mc.onclick=e=>{const b=e.target.closest("button");b&&setMood(b.dataset.k)};setMood("pot",1);
$(".card .btn").onclick=()=>add(D[cur]);

/* favourites */
const rail=$(".rail"),fl=[["Everything",""],["Local","local"],["Grill","grill"],["Fish","fish"],["Pizza and burgers","quick"]],fc=$(".line .chips"),tr=$(".track");
const drawRail=()=>rail.innerHTML=Object.entries(D).map(([k,d])=>`<article class="it ${d.k}" data-t="${d.t}"><span class="lab fat">${d.l}</span><img src="/site-home/img/${d.i}.webp" alt="${d.n}" loading="lazy"><h3>${d.n}</h3><p>${d.d}</p><div class="f"><span class="fat price">${rwf(d.p)}<small>RWF</small></span><button class="add" data-k="${k}" aria-label="Add ${d.n}"><svg viewBox="0 0 20 20"><use href="#pl"/></svg></button></div></article>`).join("");
drawRail();redo.push(()=>{const t=$("[aria-pressed=true]",fc).dataset.t;drawRail();$$(".it").forEach(x=>x.hidden=t&&x.dataset.t!==t);roll()});fc.innerHTML=fl.map(([t,k],i)=>`<button class="chip" data-t="${k}" aria-pressed="${!i}">${t}</button>`).join("");
fc.onclick=e=>{const b=e.target.closest("button");if(!b)return;$$("button",fc).forEach(x=>x.setAttribute("aria-pressed",x===b));$$(".it").forEach(x=>x.hidden=b.dataset.t&&x.dataset.t!==b.dataset.t);rail.scrollLeft=0;roll();pop()};
const roll=()=>{const max=rail.scrollWidth-rail.clientWidth,f=max>4?rail.scrollLeft/max:0;tr.style.visibility=max>4?"":"hidden";$("i",tr).style.width=f*100+"%";$("img",tr).style.left=f*100+"%";$("img",tr).style.transform=`translate(-50%,-54%) rotate(${f*540}deg)`};
rail.addEventListener("scroll",roll,{passive:true});addEventListener("resize",roll);
let dx=null,moved=0;rail.onpointerdown=e=>{if(e.pointerType!=="mouse")return;dx=e.clientX+rail.scrollLeft;moved=0};addEventListener("pointermove",e=>{if(dx===null)return;const v=dx-e.clientX;moved=Math.max(moved,Math.abs(v-rail.scrollLeft));if(moved>4)rail.classList.add("drag");rail.scrollLeft=v});addEventListener("pointerup",()=>{dx=null;rail.classList.remove("drag")});
rail.addEventListener("dragstart",e=>e.preventDefault());rail.onclick=e=>{const b=e.target.closest(".add");if(b&&moved<8)add(D[b.dataset.k]);moved=0};
const seekT=e=>{const r=tr.getBoundingClientRect();rail.classList.add("drag");rail.scrollLeft=(e.clientX-r.left)/r.width*(rail.scrollWidth-rail.clientWidth)};tr.onpointerdown=e=>{tr.setPointerCapture(e.pointerId);seekT(e);tr.onpointermove=seekT};tr.onpointerup=tr.onpointercancel=()=>{tr.onpointermove=null;rail.classList.remove("drag")};

/* plate */
const S=[["rice","Steamed rice","White and fluffy",2000],["greens","Spinach","Cooked soft",2000],["ubugali","Ubugali","Cassava ugali",3000],["matoke","Umunyigi","Mashed banana",1000],["iteke","Iteke","Taro",1000],["cassava","Umwumbati","Cassava",2000],["avocado","Avocado","One slice",1000]],pos={"greens": [20.74, 6.74, 35.56], "avocado": [49.81, 4.14, 31.02], "iteke": [53.52, 11.78, 16.39], "cassava": [68.89, 18.88, 20.28], "ubugali": [32.31, 21.67, 23.33], "matoke": [53.52, 33.72, 37.04], "rice": [23.8, 47.03, 44.17]},Z=["greens","avocado","iteke","cassava","ubugali","matoke","rice"],MAX=24;
let on=["rice","greens","avocado"];const ing=$(".ing"),pl=$(".plate"),rul=$(".ruler");
const drawIng=()=>ing.innerHTML=S.map(([k,n,d,p])=>`<button data-k="${k}"><span class="pic"><img src="/site-home/img/s-${k}.webp" alt=""></span><span><strong>${n}</strong><small>${d}</small></span><span class="fat">+${rwf(p)}</span></button>`).join("");
drawIng();redo.push(()=>{drawIng();drawPlate()});for(let i=0;i<=MAX;i+=2)rul.insertAdjacentHTML("beforeend",`<i class="${i%4?"s":""}" style="bottom:${i/MAX*100}%">${i%4?"":`<b>${i?i+"k":0}</b>`}</i>`);
function drawPlate(nw){
  S.forEach(([k,n])=>{let e=$(`.piece[data-k="${k}"]`,pl);const has=on.includes(k);
    if(has&&!e){e=new Image;e.className="piece";e.dataset.k=k;e.src=`/site-home/img/s-${k}.webp`;e.alt=n;const p=pos[k];e.style.cssText=`left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;z-index:${Z.indexOf(k)+1}`;pl.append(e);if(nw&&!calm)e.animate([{transform:"translateY(-230px) rotate(-14deg)",opacity:0},{opacity:1,offset:.3},{transform:"translateY(0) scale(1.06,.92)",offset:.72},{transform:"none"}],{duration:520,easing:"cubic-bezier(.45,0,.7,1)"})}
    if(!has&&e){e.removeAttribute("data-k");const x=()=>e.remove();calm?x():e.animate([{},{transform:"translateY(-90px) rotate(12deg)",opacity:0}],{duration:200}).onfinish=x}});
  $$("button",ing).forEach(b=>b.setAttribute("aria-pressed",on.includes(b.dataset.k)));
  const rows=on.map(k=>S.find(s=>s[0]===k)),base=D.pot?.p||10000,tot=base+rows.reduce((a,r)=>a+r[3],0);
  $(".slip ul").innerHTML=[["","Chicken luwombo","",base],...rows].map(r=>`<li>1 × ${r[1]}<i></i>${rwf(r[3])}</li>`).join("");
  $("#tot").textContent=rwf(tot)+" RWF";$("#sc").textContent=on.length+(on.length===1?" side":" sides");$("em",rul).textContent=rwf(tot);$("em",rul).style.bottom=Math.min(100,tot/1000/MAX*100)+"%";
  $("#msg").textContent=!on.length?"Just the luwombo?":on.length<4?"Keep going…":on.length<7?"Now it's a plate!":"The full AfriPot!";$("#undo").disabled=!on.length;return tot}
ing.onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;on=on.includes(k)?on.filter(x=>x!==k):[...on,k];drawPlate(1);pop(on.includes(k)?460:260)};
$("#undo").onclick=()=>{on.pop();drawPlate();pop(260)};$("#over").onclick=()=>{on=[];drawPlate();pop(220)};
$("#addp").onclick=()=>add({n:"Luwombo plate",p:drawPlate(),i:"pot",s:on.map(k=>S.find(s=>s[0]===k)[1]).join(", ")});drawPlate();

/* today */
const cb=$$(".clock b");let was;function tick(){const t=kigali(),op=t.s>=25200,left=(op?86400:25200)-t.s;
  if(op!==was){was=op;$("#th").innerHTML=op?"Kitchen<br>open<br>tonight":"Kitchen<br>opens<br>at seven";$("#tp").textContent=op?"We serve every day from 7:00 am until midnight. This is how long you still have today.":"The kitchen is resting. Breakfast starts at 7:00 am. This is how long you have to wait.";$("#line1").textContent=op?"Open today until midnight.":"We open at 7:00 am.";$("#line2").textContent=op?"Open until midnight in Kigali":"Opens at 7:00 am in Kigali";days()}
  [left/3600,left/60%60,left%60].forEach((v,i)=>{const s=String(Math.floor(v)).padStart(2,"0");if(cb[i].textContent!==s){cb[i].textContent=s;if(!calm&&!document.hidden)cb[i].animate([{transform:"perspective(300px) rotateX(-70deg)"},{transform:"none"}],{duration:260,easing:"ease-out"})}})}
function days(){const t=kigali(),W=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],n=W.indexOf(t.weekday),f=s=>`<span class="flap" aria-hidden="true">${[...s].map(c=>c===" "?'<i class="sp0"></i>':`<i>${c}</i>`).join("")}</span><span class="sr">${s}</span>`;
  $(".days tbody").innerHTML=W.map((d,i)=>{const k=(i-n+7)%7,x=new Date(Date.now()+k*864e5).toLocaleDateString("en-GB",{day:"numeric",month:"long",timeZone:"Africa/Kigali"});return[k,`<tr><td>${f(d.toUpperCase())}<small>${k?x:"Today, "+x}</small></td><td>${f("07:00")}</td><td><span class="stt ${!k&&t.s>=25200?"on":""}">${!k&&t.s>=25200?"Open now":k?"Until midnight":"Opens 7:00"}</span></td></tr>`]}).map(x=>x[1]).join("")}
tick();setInterval(tick,1000);

/* scratch card: a different dish each day */
{const c=$(".scratch canvas"),x=c.getContext("2d"),ks=Object.keys(D),d=D[ks[Math.floor((Date.now()+72e5)/864e5)%ks.length]],u=$(".under");$("img",u).src=`/site-home/img/${d.i}.webp`;$("h3",u).textContent=d.n;const pr=()=>$(".price",u).textContent=rwf(d.p)+" RWF";pr();redo.push(pr);$("button",u).onclick=()=>add(d);let done=0,last;
const paint=()=>{if(done)return;const r=c.getBoundingClientRect(),w=c.offsetWidth,h=c.offsetHeight,p=devicePixelRatio||1;c.width=w*p;c.height=h*p;x.scale(p,p);x.fillStyle="#fff";x.fillRect(0,0,w,h);x.strokeStyle="rgba(241,90,41,.35)";x.lineWidth=3;for(let i=-h*2.2;i<w;i+=w/15){x.beginPath();x.moveTo(i,0);x.lineTo(i+h*2.1,h);x.stroke()}
  x.textAlign="center";x.fillStyle="#04742c";x.font=`${w*.118}px "Bagel Fat One"`;x.fillText("Scratch here",w/2,h*.52);x.fillStyle="#111";x.font=`700 ${w*.036}px Archivo`;x.fillText("Today's dish is under this layer",w/2,h*.61);x.beginPath();x.arc(w*.83,h*.2,w*.061,0,7);x.fill();x.fillStyle="#fff";x.font=`${w*.055}px "Bagel Fat One"`;x.fillText("?",w*.83,h*.2+w*.02)};
document.fonts.load('40px "Bagel Fat One"').then(paint,paint);let rw=innerWidth;addEventListener("resize",()=>{if(innerWidth!==rw){rw=innerWidth;paint()}});
const at=e=>[e.offsetX,e.offsetY],end=()=>{done=1;c.style.opacity=0;c.style.pointerEvents="none";pop(700)};
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);last=at(e);go(e)};const go=e=>{if(!last)return;const a=at(e);x.globalCompositeOperation="destination-out";x.lineWidth=c.offsetWidth*.13;x.lineCap="round";x.strokeStyle="#000";x.beginPath();x.moveTo(...last);x.lineTo(a[0]+.1,a[1]);x.stroke();x.globalCompositeOperation="source-over";last=a};c.onpointermove=go;
c.onpointerup=c.onpointercancel=()=>{last=null;const q=x.getImageData(0,0,c.width,c.height).data;let n=0,t=0;for(let i=3;i<q.length;i+=4*97){t++;q[i]<60&&n++}if(n/t>.3)end()};c.tabIndex=0;c.setAttribute("role","button");c.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();end()}}}

/* your table */
{const O=[["Luwombo",10000,"luwombo"],["Buffet",12000,"the buffet"],["Tilapia",15000,"grilled tilapia"]],R=[[35000,"AfriPot rice","rice",20],[40000,"Meat platter","mixed",38],[50000,"Igisafuriya","#po",60],[300000,"Whole goat","#ppl2",94]],ch=$(".calc .chips"),rg=$("#ppl"),road=$(".road");let o=1;
const pic=i=>i[0]==="#"?`<svg class="pi" viewBox="0 0 24 24"><use href="${i}"/></svg>`:`<img src="/site-home/img/${i}.webp" alt="">`;const drawO=()=>ch.innerHTML=O.map((x,i)=>`<button class="chip" data-i="${i}">${x[0]} ${rwf(x[1])}</button>`).join("");const drawR=()=>{road.innerHTML="<i></i>"+R.map(r=>`<div style="left:${r[3]}%"><b>${pic(r[2])}</b><span>${r[1]} ${r[0]/1000}k</span></div>`).join("");
$(".phone ul").innerHTML=[R[0],R[1],R[2]].map(r=>`<li>${pic(r[2])}${r[1]}<span class="fat">${r[0]/1000}k</span></li>`).join("")};drawO();drawR();
redo.push(m=>{[["p10-03",O[0],1],["t889",O[1],1],["p05-03",O[2],1],["p09-09",R[0],0],["t940",R[1],0],["t394",R[2],0],["t916",R[3],0]].forEach(([i,r,k])=>{if(m[i]?.price)r[k]=m[i].price});drawO();drawR();f()});
const f=()=>{const n=+rg.value,t=n*O[o][1],P=[[0,0],...R.map(r=>[r[0],r[3]]),[450000,100]];rg.style.setProperty("--v",(n-1)/29*100+"%");$("#pn").textContent=n;$$("button",ch).forEach((b,i)=>b.setAttribute("aria-pressed",i===o));
  const can=R.filter(r=>r[0]<=t),nx=R.find(r=>r[0]>t),nm=["an AfriPot rice","a mixed meat platter","an igisafuriya","a whole stuffed goat"];$(".calc output").innerHTML=`That's <span class="fat">${rwf(t)}</span> RWF for ${n} ${n===1?"person":"people"}. ${can.length?`You could also share ${nm[R.indexOf(can.at(-1))]}.`:"A calm little table."}`;
  const j=P.findIndex(p=>p[0]>=t),a=P[Math.max(j-1,0)],b=P[Math.max(j,1)];$("i",road).style.width=Math.min(100,a[1]+(t-a[0])/(b[0]-a[0])*(b[1]-a[1]))+"%";$$("div",road).forEach((d,i)=>d.classList.toggle("on",R[i][0]<=t));
  const g=nx||R[3];$(".ring .fat").textContent=rwf(t);$(".ring circle+circle").style.strokeDashoffset=100-Math.max(4,Math.min(100,t/g[0]*100));$(".next").innerHTML=`${pic(g[2])}<span>${g[1]}<small>${nx?rwf(g[0]-t)+" RWF to go":"You can share one"}</small></span>`;
  $("#tw").href=WA+encodeURIComponent(`Hello AfriPot, we are ${n} ${n===1?"person":"people"} and we would like ${O[o][2]}. About ${rwf(t)} RWF. When can we come?`)};
rg.oninput=()=>{f();pop(300+rg.value*14)};ch.onclick=e=>{const b=e.target.closest("button");if(b){o=+b.dataset.i;f();pop()}};f()}

/* stickers */
$$(".stk").forEach(s=>{let a,b,x=0,y=0;const r=s.style.transform;s.onpointerdown=e=>{e.preventDefault();s.setPointerCapture(e.pointerId);a=e.clientX-x;b=e.clientY-y;s.style.zIndex=9;pop(340)};s.onpointermove=e=>{if(a===undefined)return;x=e.clientX-a;y=e.clientY-b;s.style.transform=`translate(${x}px,${y}px) ${r}`};s.onpointerup=s.onpointercancel=()=>{a=undefined;s.style.zIndex=""}});

$(".seek").onsubmit=e=>{e.preventDefault();const v=$("input",e.target).value.trim();open("https://www.google.com/maps/dir/?api=1&destination=AfriPot+Cuisine+Kigali"+(v?"&origin="+encodeURIComponent(v+", Rwanda"):""),"_blank","noopener")};
$(".ft form").onsubmit=e=>{e.preventDefault();const v=$("input",e.target).value.trim();if(!v){$("input",e.target).focus();return say("Write your question first")}open(WA+encodeURIComponent("Hello AfriPot, "+v),"_blank","noopener")};

/* the dish follows the mouse a little */
if(!calm&&matchMedia("(hover:hover) and (min-width:861px)").matches){const h=$(".hero"),d=$(".dish .pot"),s=$(".dish .side");h.onpointermove=e=>{const a=e.clientX/innerWidth-.5,b=e.clientY/innerHeight-.5;d.style.transform=`translate(${a*-16}px,${b*-10}px) rotate(${a*2.5}deg)`;s.style.translate=`${a*24}px ${b*16}px`}}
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
const by=()=>{f.classList.toggle("by",up.classList.contains("on"));f.classList.toggle("lift",up.classList.contains("lift")&&up.classList.contains("on"))};new MutationObserver(by).observe(up,{attributes:true,attributeFilter:["class"]});by()}
drawBag();
/* today's prices from the digital menu; without an answer the page keeps the ones above */
fetch(location.hostname.startsWith("menu.")?"/api/menu":"/site-home/menu").then(r=>r.ok?r.json():Promise.reject()).then(d=>{const m=Object.fromEntries(d.items.map(i=>[i.id,i]));if(!m["p10-03"]&&d.items.length<50)return;
  for(const k in IDS){const i=m[IDS[k]];if(!i)delete D[k];else if(i.price)D[k].p=i.price}S.forEach(s=>{const i=m[SID[s[0]]];if(i?.price)s[3]=i.price});if(D.pot)$("#hp").textContent=rwf(D.pot.p);redo.forEach(f=>f(m));
  bag.forEach(b=>{const x=Object.values(D).find(x=>x.n===b.n);if(x&&!b.s)b.p=x.p});drawBag()}).catch(()=>{});
})();

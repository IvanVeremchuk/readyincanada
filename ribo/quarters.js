/* Unlicensed insurers (task 358): a year picture for the quarterly return, and a one-screen map of when a client may buy cover from an
   insurer not licensed under the Insurance Act. Every rule is read in ribo/laws/reg991.js (RIBO's Consolidated Examinee Resource):
   s. 10 (1) (a)-(c) the three conditions, s. 10 (2) auto, s. 10 (3) (a)-(b) the return and the taxes within 30 days after the end of
   March, June, September and December. QUARTERS.due(m) works the due day out from that rule (m: 0 = January); yearHTML(m) draws it and
   wire(root) makes its months tappable and plays it when its step lights up; map() is the map; isUnlic(q) finds the questions it belongs to. */
(function(){
"use strict";
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"],MSH=MON.map(m=>m.slice(0,3));
const RULE={ends:[2,5,8,11],days:30,cite:"Reg. 991 s. 10 (3)"};   // the end of March, June, September and December; 30 days after
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const MS=4800;   // how long the year picture's step stays lit before the next one (its own play takes about 3.6 s)

function due(m){m=((Math.round(+m)%12)+12)%12;const Y=2027,qe=RULE.ends.find(e=>e>=m),q=RULE.ends.indexOf(qe)+1,qs=qe-2;
  const last=new Date(Date.UTC(Y,qe+1,0)).getUTCDate(),d=new Date(Date.UTC(Y,qe,last+RULE.days)),d1=new Date(Date.UTC(Y,qe,last+1));
  return {m,q,qs,qe,endDay:last,qend:`${MON[qe]} ${last}`,dm:d.getUTCMonth(),dd:d.getUTCDate(),next:d.getUTCFullYear()>Y,
    from:`${MSH[d1.getUTCMonth()]} ${d1.getUTCDate()}`,due:`${MON[d.getUTCMonth()]} ${d.getUTCDate()}`}}
const capOf=m=>{const r=due(m);return `${MON[r.m]} is in Q${r.q} (${MON[r.qs]} to ${MON[r.qe]}), which ends ${r.qend}`};

const css=`.qyr{container-type:inline-size;margin:4px 0 0;font:500 15px/1.35 var(--body,system-ui,sans-serif);color:var(--ink)}
.qyr .qygrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@container (min-width:520px){.qyr .qygrid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.qyr .qyq{border:2px solid transparent;border-radius:10px;padding:3px;background:color-mix(in srgb,var(--muted) 10%,transparent)}
.qyr .qyq.on{border-color:#7a5bd0;background:color-mix(in srgb,#7a5bd0 12%,transparent)}
.qyr .qyql{display:block;font:800 13px/1 var(--body,system-ui,sans-serif);color:var(--muted);padding:3px 2px 5px;letter-spacing:.03em}
.qyr .qyq.on .qyql{color:#7a5bd0}
.qyr .qyms{display:flex;gap:3px}
.qyr .qym{position:relative;flex:1 1 0;min-width:0;min-height:44px;padding:0;border:0;border-radius:7px;background:color-mix(in srgb,var(--muted) 26%,transparent);color:var(--ink);font:700 14px/1 var(--body,system-ui,sans-serif);cursor:pointer;-webkit-tap-highlight-color:transparent}
.qyr .qym:focus-visible{outline:3px solid var(--accent);outline-offset:1px}
.qyr .qym.pick{background:var(--ink);color:var(--card,#fff)}
.qyr .qym.wp{background:#e06c52;color:#fff}
.qyr .qym.end::after{content:"";position:absolute;right:-3px;top:-4px;bottom:-4px;width:4px;border-radius:2px;background:var(--ink)}
.qyr .qym.due{box-shadow:inset 0 0 0 3px #2e8b57}
.qyr .qyend{margin:10px 0 4px;font-size:15px}
.qyr .qybar{position:relative;height:44px;border-radius:8px;background:color-mix(in srgb,var(--muted) 18%,transparent);overflow:hidden}
.qyr .qybar i{position:absolute;inset:0;transform-origin:left center;background-color:#2e8b57;
 background-image:repeating-linear-gradient(90deg,transparent 0 calc(100%/30 - 1.5px),rgba(255,255,255,.55) calc(100%/30 - 1.5px) calc(100%/30))}
.qyr .qybar span{position:absolute;top:50%;transform:translateY(-50%);font:800 14px/1 var(--body,system-ui,sans-serif);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
.qyr .qybar .qyd1{left:8px} .qyr .qybar .qyd2{right:8px} .qyr .qybar .qyn{left:50%;transform:translate(-50%,-50%)}
.qyr .qydue{display:inline-flex;align-items:baseline;gap:6px;margin:8px 0 0;padding:8px 12px;border-radius:10px;background:#2e8b57;color:#fff;font-size:14px}
.qyr .qydue b{font:800 20px/1.2 var(--body,system-ui,sans-serif)}
.qyr .qyhint{margin:6px 0 0;font-size:14px;color:var(--muted)}
.qyr .qydt>summary,.umap .umd>summary,.umapd>summary{display:inline-block;list-style:none;cursor:pointer;font:700 14px/1.2 var(--body,system-ui,sans-serif);color:var(--accent);padding:10px 14px 10px 0;-webkit-tap-highlight-color:transparent}
.qyr .qydt>summary::-webkit-details-marker,.umap .umd>summary::-webkit-details-marker,.umapd>summary::-webkit-details-marker{display:none}
.qyr .qydt>summary::before,.umap .umd>summary::before,.umapd>summary::before{content:"▸ "} .qyr .qydt[open]>summary::before,.umap .umd[open]>summary::before,.umapd[open]>summary::before{content:"▾ "}
.qyr .qydt p,.umap .umd p,.umap .umd ol{margin:0 0 4px;font-size:14px;color:var(--muted)} .umap .umd ol{padding-left:20px}
.qyr.go .qym.pick{animation:qyPick .5s ease both}
.qyr.go .qyq.on{animation:qyOn .5s ease .4s both}
.qyr.go .qym.end::after,.qyr.go .qyend{animation:qyIn .4s ease 1s both}
.qyr.go .qybar i{animation:qyFill 1.6s linear 1.4s both,qyGreen .4s ease 3s both}
.qyr.go .qybar span{animation:qyIn .3s ease 1.4s both}
.qyr.go .qydue{animation:qyIn .4s ease 3.1s both}
.qyr.go .qym.due{animation:qyRing .4s ease 3.1s both}
@keyframes qyPick{from{background:color-mix(in srgb,var(--muted) 26%,transparent);color:var(--ink)}}
@keyframes qyOn{from{border-color:transparent;background:color-mix(in srgb,var(--muted) 10%,transparent)}}
@keyframes qyIn{from{opacity:0}}
@keyframes qyFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes qyGreen{from{background-color:#7a5bd0}to{background-color:#2e8b57}}
@keyframes qyRing{from{box-shadow:inset 0 0 0 0 transparent}}
.umap{margin:6px 0 0;font:500 15px/1.35 var(--body,system-ui,sans-serif);color:var(--ink)}
.umap .umt{margin:0 0 10px;font:800 17px/1.3 var(--body,system-ui,sans-serif)} .umv{display:block;margin-top:4px;font-weight:600;font-size:15px;color:var(--muted)}
.umap .umn{position:relative;display:flex;flex-direction:column;gap:2px;padding:10px 12px 8px 44px;border:2px solid var(--line);border-radius:10px;background:var(--card)}
.umap .umk{position:absolute;left:10px;top:10px;width:24px;height:24px;border-radius:50%;background:var(--ink);color:var(--paper);font:800 13px/24px var(--body,system-ui,sans-serif);text-align:center}
.umap .umn b{font-weight:700}
.umap .umc{font-size:13px;color:var(--muted);font-style:normal}
.umap .umar{display:block;text-align:left;padding:2px 0 2px 18px;font:800 15px/1.2 var(--body,system-ui,sans-serif);color:var(--muted)}
.umap .umfork{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:8px;margin:6px 0}
.umap .umy,.umap .umno{border-radius:10px;padding:8px 10px;font-size:14px}
.umap .umno{background:color-mix(in srgb,var(--muted) 14%,transparent)}
.umap .umy{background:color-mix(in srgb,var(--bad) 14%,transparent);border:2px solid var(--bad)}
.umap .umtag{display:inline-block;margin-right:4px;padding:1px 7px;border-radius:6px;background:var(--ink);color:var(--paper);font:800 12px/1.5 var(--body,system-ui,sans-serif)}
.umap .umy .umtag{background:var(--bad)}
.umap .umn.ok{border-color:#2e8b57;background:color-mix(in srgb,#2e8b57 12%,var(--card))} .umap .umn.ok .umk{background:#2e8b57;color:#fff}
.umap .umauto{margin:12px 0 0;padding:10px 12px;border:2px dashed #e06c52;border-radius:10px;display:grid;grid-template-columns:30px minmax(0,1fr);gap:2px 10px;align-items:start}
.umap .umauto svg{grid-row:span 3;width:30px;height:30px;fill:none;stroke:#e06c52;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.umap .umauto .umbig{font:800 17px/1.25 var(--body,system-ui,sans-serif)}
.umap .umnote{margin:12px 0 0;padding:10px 12px;border-left:4px solid var(--warn,#8a5a00);border-radius:6px;background:var(--warn-soft,#fbf0d9);font-size:15px}
.umap.go [data-st]{animation:qyIn .45s ease both;animation-delay:calc(var(--st)*.55s)}
.umapd{margin:8px 0 0}
@media (prefers-reduced-motion:reduce){.qyr.go *,.qyr.go *::after,.umap.go [data-st]{animation:none!important}}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

/* ---------- the year picture ---------- */
function inner(m,pk){const r=due(m);pk=pk==null||pk===r.dm?-1:+pk;   // pk: the month of a wrong due day the student picked (task 374d)
  return `<div class="qygrid">${[1,2,3,4].map(q=>{const s=(q-1)*3;return `<div class="qyq${q===r.q?" on":""}" data-q="${q}"><span class="qyql">Q${q}</span><div class="qyms">`+
      [s,s+1,s+2].map(k=>`<button type="button" class="qym${k===r.m?" pick":""}${k===pk?" wp":""}${k===r.qe&&q===r.q?" end":""}${k===r.dm?" due":""}" data-m="${k}" aria-pressed="${k===r.m}" aria-label="${MON[k]}">${MSH[k]}</button>`).join("")+`</div></div>`}).join("")}</div>`+
    `<p class="qyend"><b>Q${r.q}</b> (${MSH[r.qs]}–${MSH[r.qe]}) ends <b>${MSH[r.qe]} ${r.endDay}</b>, then 30 days</p>`+
    `<div class="qybar" role="img" aria-label="30 days: ${r.from} to ${MSH[r.dm]} ${r.dd}"><i></i><span class="qyd1">${r.from}</span><span class="qyn">30 days</span><span class="qyd2">${MSH[r.dm]} ${r.dd}</span></div>`+
    `<div class="qydue">Due <b>${esc(r.due)}</b>${r.next?" (next year)":""}</div>`}
function yearHTML(m,pk){const r=due(m);pk=pk==null?-1:pk;
  return `<div class="qyr" data-m="${r.m}" data-m0="${r.m}" data-pk="${pk}" data-due="${esc(r.due)}" data-noabbr="">${inner(m,pk)}<p class="qyhint">Tap any month</p>`+
    `<details class="qydt"><summary>Details</summary><p>Within 30 days after the end of March, June, September and December: a return under oath or affirmation to FSRA's Chief Executive Officer (${RULE.cite} (a)), and at the same time the premium taxes to the Minister of Finance (${RULE.cite} (b)).</p></details></div>`}
function run(y){if(RM())return;y.classList.remove("go");void y.offsetWidth;y.classList.add("go")}
function setMonth(y,m){const r=due(m),hint=y.querySelector(".qyhint");[...y.children].forEach(c=>{if(c!==hint&&!c.matches(".qyhint,.qydt"))c.remove()});
  y.insertAdjacentHTML("afterbegin",inner(m,r.m===+y.dataset.m0?+y.dataset.pk:-1));y.dataset.m=r.m;y.dataset.due=r.due;run(y)}
// wire(root): month taps; a year picture inside a step plays when its step lights up, one on its own when it comes into view
function wire(root){if(!root)return root;root.querySelectorAll(".qyr").forEach(y=>{if(y.dataset.wired)return;y.dataset.wired="1";
  y.addEventListener("click",e=>{const b=e.target.closest(".qym");if(!b)return;e.preventDefault();e.stopPropagation();setMonth(y,+b.dataset.m);
    const S=window.STEPS,l=[".qyend",".qydue"].map(s=>(y.querySelector(s)||{}).textContent||"").filter(Boolean).join(". ");if(S&&S.sayLine&&l)S.sayLine(l)});   // task 416: read the new line
  const sps=y.closest(".sps"),sp=y.closest(".sp");
  if(sps&&sp&&!sp.classList.contains("all")){let was=sps.classList.contains("cur");
    new MutationObserver(()=>{const now=sps.classList.contains("cur");if(now&&!was&&!sp.classList.contains("all"))run(y);was=now}).observe(sps,{attributes:true,attributeFilter:["class"]})}
  else playInView(y)});return root}
function playInView(el){if(RM())return;if(!window.IntersectionObserver){run(el);return}
  const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();run(el)}},{threshold:.2});io.observe(el)}
function year(m){const w=document.createElement("div");w.innerHTML=yearHTML(m);const y=w.firstChild;wire(w);return y}

/* ---------- the map: can a client buy cover from an unlicensed insurer? ---------- */
const CAR='<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="16.5" cy="18" r="1.5"/>';
function mapHTML(){let n=0;const s=()=>` data-st style="--st:${n++}"`;
  return `<div class="umap" data-map="unlicensed" data-noabbr="">`+
   `<p class="umt">Can a client buy cover from an unlicensed insurer (one not licensed under the Insurance Act)?<span class="umv">Only if boxes 1, 2 and 3 below all pass.</span></p>`+
   `<div class="umn" data-node="licensed"${s()}><span class="umk">1</span><b>Can licensed insurers give enough cover at reasonable rates, or on the form needed?</b><i class="umc">Reg. 991 s. 10 (1) (c)</i></div>`+
   `<div class="umfork"${s()}><div class="umno" data-node="no"><span class="umtag">No</span> go on ↓</div><div class="umy" data-node="yes"><span class="umtag">Yes</span> <b>Not allowed:</b> use a licensed insurer</div></div>`+
   `<div class="umn" data-node="risks"${s()}><span class="umk">2</span><b>The broker tells the client the 4 risks</b><i class="umc">Reg. 991 s. 10 (1) (a)</i>`+
    `<details class="umd"><summary>The 4 risks</summary><ol><li>Not regulated under the Insurance Act</li><li>Orderly payment of claims may be harder</li><li>The Chief Executive Officer of FSRA, the government regulator, has no authority over it</li><li>Provincial and federal taxes are payable</li></ol></details></div>`+
   `<span class="umar"${s()} aria-hidden="true">↓</span>`+
   `<div class="umn" data-node="consent"${s()}><span class="umk">3</span><b>The client consents IN WRITING</b><i class="umc">Reg. 991 s. 10 (1) (b)</i></div>`+
   `<span class="umar"${s()} aria-hidden="true">↓</span>`+
   `<div class="umn ok" data-node="allowed"${s()}><span class="umk">✓</span><b>Allowed</b><span>Then a sworn return (a written report) every quarter</span><i class="umc">Reg. 991 s. 10 (3)</i>`+
    `<details class="umd umyear"><summary>See the year</summary></details></div>`+
   `<div class="umauto" data-node="auto"${s()}><svg viewBox="0 0 24 24" aria-hidden="true">${CAR}</svg><span>Car insurance?</span><span class="umbig">No, except liability above the minimum</span>`+
    `<span class="umc">Only the liability above the minimum the Insurance Act requires; that part still needs 1, 2 and 3. Reg. 991 s. 10 (2)</span></div>`+
   `<div class="umnote" data-node="cheap"${s()}><b>Not a way to get cheap insurance.</b> It's a last resort, when licensed cover isn't available.`+
    `<details class="umd"><summary>Why</summary><p>If licensed insurers give enough cover at reasonable rates, a lower price elsewhere doesn't pass step 1 (Reg. 991 s. 10 (1) (c)).</p></details></div>`+
   `</div>`}
function map(){const w=document.createElement("div");w.innerHTML=mapHTML();const el=w.firstChild;
  const yd=el.querySelector(".umyear");yd.addEventListener("toggle",()=>{if(yd.open&&!yd.querySelector(".qyr"))yd.appendChild(year(4))});
  return el}
// the tap layer: "See the map", filled and played when opened
function mapLink(){const d=document.createElement("details");d.className="umapd";d.setAttribute("data-noabbr","");d.innerHTML="<summary>See the map</summary>";
  d.addEventListener("toggle",()=>{if(!d.open)return;let m=d.querySelector(".umap");if(!m){m=map();d.appendChild(m)}run(m);
    // on the page, the map's title lands just under the sticky top tabs, not behind them or below the fold (the side panel scrolls on its own)
    if(!d.closest("#side"))requestAnimationFrame(()=>{const nav=document.querySelector("nav.tabs"),nb=nav?nav.getBoundingClientRect().bottom:0,top=(m.querySelector(".umt")||m).getBoundingClientRect().top;
      if(top<nb+8||top>innerHeight*.5)scrollTo({top:scrollY+top-nb-8,behavior:RM()?"auto":"smooth"})})});return d}
// a question about placing insurance with an unlicensed insurer (not an unlicensed clerk or friend)
const UQ=/\bunlicensed insurers?\b|\binsurers? (?:that(?:'s| is) )?not licensed\b|\bnot licensed in Ontario\b|licensed in another country but not in Ontario/i;
const isUnlic=q=>!!(q&&q.q&&UQ.test(q.q));

window.QUARTERS={RULE,MON,due,capOf,yearHTML,year,wire,run,map,mapLink,isUnlic,MS};
})();

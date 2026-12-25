/* Fines and jail under the RIB Act: two roads, one screen (task 359). The picture for every question about these penalties.
   Road 1: RIBO's Discipline Committee finds misconduct (RIB Act s. 18 (5); the fine maximums are in Reg. 991 s. 22).
   Road 2: a court convicts someone of an offence under the RIB Act (s. 34).
   The result is a 2 x 2 grid: who decides (Road 1, Road 2) x who (an individual, a corporation), each cell its fine (s. 34 (1) words the $100,000 as a fine, not a maximum; the other three are maximums).
   The words are in layers you tap: a road or a number shows ONE line under the grid, the Laws tab's own line with its section
   (read at that moment from laws/rib.js and laws/reg991.js, so nothing here is typed twice); a second tap closes it.
   Where it shows: under the answer and in the "?" panel (pics.js, for a question with q.pm), and in the Laws side panel at
   Reg. 991 s. 22 and RIB Act s. 34 ("See the map", source.js).
   q.pm: the cell the question asks about ("1i", "1c", "2i", "2c"), a whole road ("1", "2"), or "" (the map with nothing lit). */
(function(){
"use strict";
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
/* each number with the law line it comes from: [law, map part, the line's section, a pattern the line must match] */
const CELL={
 "1i":{n:"$25,000",sub:"most the Discipline Committee can fine",who:"Road 1 · an individual member (a registered broker)",src:["reg991","disc","22",/\$25,000/],cite:"Reg. 991 s. 22",fb:"If the member is an individual, the maximum is $25,000."},
 "1c":{n:"$100,000",sub:"most the Discipline Committee can fine",who:"Road 1 · a member that is not an individual (e.g. a brokerage)",src:["reg991","disc","22",/\$100,000/],cite:"Reg. 991 s. 22",fb:"Maximum fine for misconduct: $100,000."},
 "2i":{n:"$100,000",sub:"court: at most this fine, or jail up to 6 months, or both",who:"Road 2 · a person",src:["rib","offence","s. 34 (1)",/\$100,000/],cite:"RIB Act s. 34 (1)",fb:"On conviction: a fine of up to $100,000, or jail for up to 6 months, or both."},
 "2c":{n:"$200,000",sub:"most a court can fine a corporation",who:"Road 2 · a corporation",src:["rib","offence","s. 34 (2)",/\$200,000/],cite:"RIB Act s. 34 (2)",fb:"A corporation: a maximum of $200,000, in place of the $100,000."}};
const ROAD={
 "1":{who:"Road 1 · RIBO Discipline Committee",rows:[["rib","discipline","s. 18 (5)",/^Penalties/,"RIB Act s. 18 (5)"]],more:"Jail is not on its list."},
 "2":{who:"Road 2 · Court, an offence under the RIB Act (the Registered Insurance Brokers Act)",rows:[["rib","offence","s. 34 (1)",/offence/,"RIB Act s. 34 (1)"],["rib","offence","s. 34 (3)",/5 years/,"RIB Act s. 34 (3)"]]}};
function lawLine(src){const [law,part,sec,re]=src;try{const P=window.LAWS&&LAWS.items[law]&&LAWS.items[law].data.MAP.find(p=>p.id===part);
  const l=P&&P.lines.find(a=>a[1]===sec&&re.test(a[0]));return l?l[0]:null}catch(e){return null}}

const CSS=`.pm{--xbg:#0f1a1f;--xcard:#16252b;--xline:#24383f;--xtext:#e8f1f0;--xmuted:#9db3b1;--r1:#5fc6b5;--r2:#f2b866;
 box-sizing:border-box;container-type:inline-size;max-width:460px;margin:0 auto;padding:14px 12px 12px;background:var(--xbg);color:var(--xtext);border-radius:14px;
 font:16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;text-align:left;-webkit-tap-highlight-color:transparent;font-variant-numeric:tabular-nums}
.pm *{box-sizing:border-box} .pm b{font-weight:800}
.pm button{font:inherit;margin:0;padding:0;border:0;background:none;color:inherit;text-transform:none;letter-spacing:0;box-shadow:none;min-height:0;border-radius:0;cursor:pointer;text-align:inherit}
.pmg{display:grid;grid-template-columns:62px minmax(0,1fr) minmax(0,1fr);column-gap:6px;row-gap:8px;align-items:stretch}
.pmstart{grid-column:2/4;justify-self:center;padding:6px 14px;border-radius:999px;background:#fff;color:var(--xbg);font-size:15px;font-weight:800}
.pmroads{grid-column:2/4;display:block;width:100%;height:30px;margin:-8px 0 -8px;overflow:visible}
.pmroads path{fill:none;stroke-width:5;stroke-linecap:round}
.pmroads .p1{stroke:var(--r1)} .pmroads .p2{stroke:var(--r2)}
.pm .pmroad{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-height:64px;padding:8px 4px;border-radius:12px;border:2px solid var(--c);text-align:center;font-size:15px;font-weight:800;line-height:1.2}
.pm .pmroad small{display:block;margin-top:3px;font-size:12.5px;font-weight:600;color:var(--xmuted)} .pm .pmroad i{display:block;margin-top:3px;font-style:normal;font-size:12px;font-weight:800;color:var(--c)}
.pm .pmroad[data-k="1"]{--c:var(--r1);grid-column:2} .pm .pmroad[data-k="2"]{--c:var(--r2);grid-column:3}
.pmroad .pmn{display:inline-grid;place-items:center;width:22px;height:22px;margin-bottom:3px;border-radius:50%;background:var(--c);color:var(--xbg);font-size:13px}
.pmrow{grid-column:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11px;letter-spacing:-.2px;font-weight:700;color:var(--xmuted);text-align:center}
.pmrow svg{width:26px;height:26px;fill:none;stroke:var(--xtext);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pm .pmc{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:72px;padding:8px 4px;border-radius:12px;background:var(--xcard);border-top:4px solid var(--c);text-align:center}
.pm .pmc[data-k^="1"]{--c:var(--r1)} .pm .pmc[data-k^="2"]{--c:var(--r2)}
.pmc b{font-size:min(28px,6.2cqi);line-height:1.1;color:var(--c);white-space:nowrap}
.pmc small{display:block;margin-top:3px;font-size:12px;line-height:1.25;color:var(--xtext);font-weight:600}
.pm .pmroad,.pm .pmc{position:relative} .pm .on,.pm .lit{box-shadow:0 0 0 3px #fff} .pm .pick{box-shadow:0 0 0 3px #e06c52}
.pmpick{margin:10px 0 0;padding:8px 12px;border-radius:10px;background:var(--xcard);border-left:4px solid #e06c52;font-size:14px;line-height:1.4}
.pm .lit::after{content:"";position:absolute;inset:-3px;border-radius:14px;box-shadow:0 0 18px 6px rgba(255,255,255,.45);opacity:0;pointer-events:none}
.pmtip{min-height:44px;margin:12px 0 0;padding:9px 12px;border-radius:10px;background:var(--xcard);border-left:4px solid var(--xline);font-size:15px;line-height:1.4}
.pmtip.hint{background:none;border-left-color:transparent;color:var(--xmuted);font-size:14px;padding:9px 0;text-align:center}
.pmtip[data-r="1"]{border-left-color:var(--r1)} .pmtip[data-r="2"]{border-left-color:var(--r2)}
.pmtip .pmtw{display:block;font-size:13px;font-weight:700;color:var(--xmuted);margin-bottom:2px} .pmtip .pmtl+.pmtl{display:block;margin-top:6px}
.pmtip .pmcite{white-space:nowrap;font-size:12.5px;font-weight:700;color:var(--xmuted)}
.pmtell{margin:12px 0 0;padding-top:10px;border-top:1px solid var(--xline);font-size:14px;line-height:1.35;color:var(--xtext)}
.pmtell>span{display:block;margin:0 0 6px;font-size:12.5px;font-weight:700;color:var(--xmuted)} .pmtell>b{display:grid;grid-template-columns:24px 1fr;gap:8px;align-items:center;margin:0 0 6px;font-weight:700}
.pmtell i{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font-style:normal;font-size:13px;font-weight:800;color:var(--xbg)} .pmtell .t1{background:var(--r1)} .pmtell .t2{background:var(--r2)}
.pm.go .pmstart{animation:pmin .4s both}
.pm.go .pmroads path{stroke-dasharray:1;stroke-dashoffset:1;animation:pmdraw .7s .25s ease-out forwards}
.pm.go .pmroad{animation:pmin .45s both} .pm.go .pmroad[data-k="1"]{animation-delay:.8s} .pm.go .pmroad[data-k="2"]{animation-delay:.95s}
.pm.go .pmrow{animation:pmin .4s 1.1s both}
.pm.go .pmc{animation:pmdrop .5s both} .pm.go .pmc[data-k="1i"]{animation-delay:1.25s} .pm.go .pmc[data-k="1c"]{animation-delay:1.4s}
.pm.go .pmc[data-k="2i"]{animation-delay:1.6s} .pm.go .pmc[data-k="2c"]{animation-delay:1.75s}
.pm.go .pmtell{animation:pmin .5s 2s both}
.pm.go .lit::after{animation:pmglow 1.6s 2.3s ease-in-out 2}
.pm.wait .pmstart,.pm.wait .pmroad,.pm.wait .pmrow,.pm.wait .pmc,.pm.wait .pmtell{opacity:0} .pm.wait .pmroads path{stroke-dasharray:1;stroke-dashoffset:1}
@keyframes pmin{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
@keyframes pmdrop{from{opacity:0;transform:translateY(-16px) scale(.94)}to{opacity:1;transform:none}}
@keyframes pmdraw{to{stroke-dashoffset:0}}
@keyframes pmglow{0%,100%{opacity:0}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){.pm *,.pm *::after{animation:none !important}}
.qpic.qpm{padding:0;border:0;background:none}
.pmlaw{margin:6px 0 4px} .pmlaw .pmopen{min-height:40px;padding:4px 14px;border:1px solid var(--accent,#2a7);border-radius:999px;background:var(--paper,#fff);color:var(--accent,#2a7);font:600 14px var(--body,system-ui,sans-serif);cursor:pointer}
.pmlaw .pm{margin-top:8px}`;
let styled=false;function style(){if(styled)return;styled=true;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s)}
const PERSON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>';
const CORP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3"/></svg>';

/* the map: opts.lit = the question's cell or road (see q.pm above) */
function el(opts){style();opts=opts||{};const lit=String(opts.lit||"");
  const root=document.createElement("div");root.className="pm";root.dataset.noread="";root.dataset.noabbr="";root.dataset.nogloss="";root.setAttribute("data-nocite","");
  root.setAttribute("role","group");root.setAttribute("aria-label","Fines and jail under the RIB Act: two roads. Road 1, RIBO, the brokers' regulator, its Discipline Committee: at most $25,000 for an individual member, $100,000 for another member. Road 2, a court, an offence under the RIB Act: a fine of up to $100,000 or jail up to 6 months or both, a corporation at most $200,000.");
  const cell=k=>{const c=CELL[k];return `<button type="button" class="pmc" data-k="${k}" aria-pressed="false"><b>${c.n}</b>${c.sub?`<small>${esc(c.sub)}</small>`:""}</button>`};
  root.innerHTML=`<div class="pmg">
<div class="pmstart">Broke a rule</div>
<svg class="pmroads" viewBox="0 0 200 30" aria-hidden="true"><path class="p1" pathLength="1" d="M100 0 C100 16 50 12 50 30"/><path class="p2" pathLength="1" d="M100 0 C100 16 150 12 150 30"/></svg>
<button type="button" class="pmroad" data-k="1" aria-pressed="false"><span class="pmn">1</span>RIBO<small>the brokers' regulator: its Discipline Committee</small><i>no jail</i></button>
<button type="button" class="pmroad" data-k="2" aria-pressed="false"><span class="pmn">2</span>Court<small>an offence under the RIB Act</small><i>fine, jail, or both</i></button>
<div class="pmrow">${PERSON}Individual</div>${cell("1i")}${cell("2i")}
<div class="pmrow">${CORP}Corporation</div>${cell("1c")}${cell("2c")}
</div>
<div class="pmtip hint" role="status">Tap a box or a number to see the law.</div>${opts.why?`<p class="pmpick">${esc(opts.why)}</p>`:""}
<p class="pmtell"><span>In a question:</span><b><i class="t2">2</i>“convicted in court”</b><b><i class="t1">1</i>“Discipline Committee found misconduct”</b></p>`;
  const tip=root.querySelector(".pmtip");let cur=null;
  const line=(t,c)=>`<span class="pmtl">${esc(t)} <span class="pmcite">${esc(c)}</span></span>`;
  function show(k){root.querySelectorAll("[data-k]").forEach(b=>{const on=b.dataset.k===k;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});
    if(!k){tip.className="pmtip hint";tip.removeAttribute("data-r");tip.textContent="Tap a box or a number to see the law.";return}
    tip.className="pmtip";tip.dataset.r=k[0];
    if(CELL[k]){const c=CELL[k];tip.innerHTML=`<span class="pmtw">${esc(c.who)}</span>`+line(lawLine(c.src)||c.fb,c.cite)}
    else{const r=ROAD[k];tip.innerHTML=`<span class="pmtw">${esc(r.who)}</span>`+r.rows.map(x=>line(lawLine(x)||"",x[4])).join("")+(r.more?`<span class="pmtl"><b>${esc(r.more)}</b></span>`:"")}}
  root.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b||!root.contains(b))return;e.stopPropagation();cur=cur===b.dataset.k?null:b.dataset.k;show(cur)});
  if(lit&&root.querySelector(`[data-k="${lit}"]`))root.querySelector(`[data-k="${lit}"]`).classList.add("lit");
  (opts.pick||[]).forEach(k=>{const b=root.querySelector(`.pmc[data-k="${k}"]`);if(b)b.classList.add("pick")});   // a wrong pick: its cell in the second colour
  // plays once, when it comes into view; with reduced motion (or no observer) the end state shows at once
  const rm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!rm&&window.IntersectionObserver){root.classList.add("wait");const io=new IntersectionObserver(es=>{if(es.some(en=>en.isIntersecting)){io.disconnect();root.classList.remove("wait");root.classList.add("go")}},{threshold:.3});
    requestAnimationFrame(()=>io.observe(root))}
  // the roads are drawn at the box's own pixel width, so the lines keep one thickness and meet the road boxes
  const svg=root.querySelector(".pmroads"),lay=()=>{const w=Math.round(svg.getBoundingClientRect().width);if(!w)return;const a=w/4,m=w/2,b=w*3/4;svg.setAttribute("viewBox",`0 0 ${w} 30`);
    svg.querySelector(".p1").setAttribute("d",`M${m} 0 C${m} 16 ${a} 12 ${a} 30`);svg.querySelector(".p2").setAttribute("d",`M${m} 0 C${m} 16 ${b} 12 ${b} 30`)};
  requestAnimationFrame(()=>{lay();if(window.ResizeObserver)new ResizeObserver(lay).observe(svg)});
  root.PM={show,cells:()=>Object.fromEntries(Object.entries(CELL).map(([k,c])=>[k,{n:c.n,cite:c.cite,line:lawLine(c.src)}]))};
  return root}

/* the questions that carry it: q.pm is set (mock/*.js, laws/*-play.js) */
/* a wrong pick (task 359b): the cell with its amount (where two cells have it, the one on the question's road, else in its row) and the
   question's own why-not line for it */
function pickOf(q,pick){if(pick==null||pick===q.a||!q.o||!q.o[pick])return null;const o=q.o[pick],m=o.match(/\$[\d,]+/),lit=String(q.pm||"");
  let ks=m?Object.keys(CELL).filter(k=>CELL[k].n===m[0]&&k!==lit):[];
  if(ks.length>1&&lit){const r=ks.filter(k=>k[0]===lit[0]),w=ks.filter(k=>lit[1]&&k[1]===lit[1]);ks=r.length?r:w.length?w:ks}
  const seg=((q.e||"").split("Why not the others:")[1]||"").split(/(?=“)/).find(x=>{const n=x.match(/^“([^”]*)”/);return n&&o.startsWith(n[1].replace(/…$/,""))});
  return {pick:ks,why:seg?"Your pick: "+seg.trim().replace(/[;.]$/,""):null}}
const ofQ=(q,pick)=>q&&typeof q.pm==="string"?Object.assign({lit:q.pm},pickOf(q,pick)||{}):null;
function fig(q,pick){const c=ofQ(q,pick);if(!c)return null;const f=document.createElement("figure");f.className="qpic qpm";f.dataset.kind="penalties";f.setAttribute("data-noabbr","");f.appendChild(el(c));return f}

/* the Laws side panel: "See the map" under Reg. 991 s. 22 (Fines and publishing) and RIB Act s. 34 (Offences); a tap opens it right there */
const AT={reg991:"disc",rib:"offence"};
function lawLink(box,law,parts){const id=AT[law];if(!id||!box)return;const pi=(parts||[]).findIndex(p=>p.id===id);if(pi<0)return;
  const sec=box.querySelectorAll(".lwrpart")[pi];if(!sec||sec.querySelector(".pmlaw"))return;style();
  const w=document.createElement("div");w.className="pmlaw";w.innerHTML='<button type="button" class="pmopen" aria-expanded="false">See the map: fines and jail</button>';sec.appendChild(w);
  const b=w.querySelector("button");let m=null;
  b.onclick=()=>{if(m){m.remove();m=null;b.setAttribute("aria-expanded","false");b.textContent="See the map: fines and jail";return}
    m=el({lit:law==="reg991"?"1":"2"});w.appendChild(m);b.setAttribute("aria-expanded","true");b.textContent="Hide the map";
    m.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}}

window.PENMAP={el,ofQ,fig,lawLink,CELL,ROAD,lawLine};
})();

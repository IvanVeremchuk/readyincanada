/* DC-PD + Collision at partial fault, as ONE calm screen (task 263). The picture for every fault-split sum: under the answer in Practice and in
   mock results, in the "?" panel (pics.js puts it there), and in the math recipes that are this sum (recipes.js).
   One fault slider. One damage bar, split in two: Collision takes the part you caused, DC-PD the part you did not. Each deductible is a red piece
   CUT OFF the end of its own part and dropped, with "−$X". Two big pay numbers, and "You pay $X". No steps, no Next.
   The explanation is in layers you tap, not paragraphs:
     - one fixed line under the slider: "Not your fault → DC-PD. Your fault → Collision."
     - a tap (or a mouse hover) on a part of the bar or on a red piece shows ONE line under the bar: the site glossary's own meaning with its cite
       (gloss.js: DC-PD, Collision or Upset, Deductible, DC-PD deductible, Collision deductible) and that thing's sum; a second tap closes it
     - "How it works": three short numbered lines, closed until tapped (the wording is the site's own: recipes 1 and 3, the Course's DC-PD line)
   The numbers are the card's own: el({bill, f, dc, co}) = damage, your fault in %, the DC-PD deductible, the Collision deductible.
     dc / co: a number (0 = no deductible), "none" (co only: no Collision coverage, so you pay that part), null = the question doesn't give it.
   The slider starts at the card's fault % and stops at 0, 25, 50, 75, 100 and the card's own %.
   forQ(q, d) reads the numbers from a question: its dp or rc numbers (mock files), else pics.js's own fault parse (d). It answers only when the
   sum it works out equals the question's key; otherwise null, and the page keeps the picture it had.
   Colours: teal = DC-PD, amber = Collision, red = cut off (yours to pay). Source: OAP 1 s. 6.4.2; s. 7.3. Nothing here is read aloud (data-noread). */
(function(){
const r2=n=>Math.round(n*100)/100;
const money=n=>{n=r2(n);return (n<0?"−$":"$")+Math.abs(n).toLocaleString("en-US",Number.isInteger(n)?{}:{minimumFractionDigits:2,maximumFractionDigits:2})};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");

/* ---- the sum: every number the screen shows ---- */
function calc(c,fault){const d=100-fault,f=fault,o={d,f};
  o.dMode=typeof c.dc==="number"?"ded":"na";o.cMode=typeof c.co==="number"?"ded":c.co==="none"?"none":"na";
  o.dDam=r2(c.bill*d/100);o.cDam=r2(c.bill*f/100);
  o.dDed=o.dMode==="ded"?r2(c.dc*d/100):0;o.cDed=o.cMode==="ded"?r2(c.co*f/100):0;
  o.dPay=o.dMode==="ded"?r2(o.dDam-o.dDed):null;o.cPay=o.cMode==="ded"?r2(o.cDam-o.cDed):o.cMode==="none"?0:null;
  o.tot=r2((o.dPay||0)+(o.cPay||0));
  o.you=o.dMode==="na"||o.cMode==="na"?null:r2(o.dDed+(o.cMode==="none"?o.cDam:o.cDed));
  return o}

const CSS=`.dx{--xbg:#0f1a1f;--xcard:#16252b;--xline:#24383f;--xtext:#e8f1f0;--xmuted:#9db3b1;--xd:#5fc6b5;--xc:#f2b866;--xred:#ff7b6b;--xp:25;
 box-sizing:border-box;max-width:460px;margin:0 auto;padding:16px 14px 12px;display:flex;flex-direction:column;gap:18px;background:var(--xbg);color:var(--xtext);border-radius:14px;
 font:16px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;text-align:left;-webkit-tap-highlight-color:transparent;font-variant-numeric:tabular-nums}
.dx *,.dx *::after{box-sizing:border-box} .dx b,.dx strong{font-weight:800}
.dx button{font:inherit;margin:0;padding:0;border:0;background:none;color:inherit;text-transform:none;letter-spacing:0;box-shadow:none;min-height:0;border-radius:0;cursor:pointer;text-align:inherit}
.dxfl{display:flex;justify-content:space-between;align-items:baseline} .dxfl span{font-size:18px;color:var(--xmuted)} .dxfv{font-size:40px;line-height:1.1;color:var(--xc)}
.dx input.dxrng{-webkit-appearance:none;appearance:none;width:100%;height:48px;margin:0;padding:0;border:0;background:transparent;touch-action:pan-y;cursor:pointer;display:block}
.dx input.dxrng:focus{outline:none} .dx input.dxrng:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 2px #fff,0 0 0 6px rgba(242,184,102,.6)}
.dx input.dxrng::-webkit-slider-runnable-track{height:16px;border-radius:8px;background:linear-gradient(to right,var(--xc) 0,var(--xc) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) 100%)}
.dx input.dxrng::-moz-range-track{height:16px;border-radius:8px;background:linear-gradient(to right,var(--xc) 0,var(--xc) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) calc(19px + (100% - 38px) * var(--xp) / 100),var(--xd) 100%)}
.dx input.dxrng::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:38px;height:38px;border-radius:50%;background:#fff;border:4px solid var(--xbg);box-shadow:0 0 0 2px #fff,0 3px 10px rgba(0,0,0,.5);margin-top:-11px}
.dx input.dxrng::-moz-range-thumb{width:30px;height:30px;border-radius:50%;background:#fff;border:4px solid var(--xbg);box-shadow:0 0 0 2px #fff}
.dxticks{display:flex;justify-content:space-between;gap:6px;margin-top:4px}
.dx .dxticks button{flex:1 1 0;min-width:0;max-width:56px;height:48px;border-radius:12px;border:1px solid var(--xline);color:var(--xmuted);font-size:17px;font-weight:700;text-align:center}
.dx .dxticks button.cur{background:#fff;color:var(--xbg);border-color:#fff}
.dxrule{margin:12px 0 0;font-size:14.5px;line-height:1.35;color:var(--xmuted);text-align:center} .dxrule span{white-space:nowrap} .dxrule b.d{color:var(--xd)} .dxrule b.c{color:var(--xc)}
.dxtotal{font-size:18px;color:var(--xmuted);margin-bottom:10px} .dxtotal b{color:var(--xtext);font-size:22px}
.dxbar{position:relative;height:52px;display:flex;margin-bottom:76px} .dx.nocuts .dxbar{margin-bottom:16px}
.dxseg{position:relative;height:100%;transition:width .35s cubic-bezier(.3,.8,.3,1)} .dxseg.c{--c:var(--xc)} .dxseg.d{--c:var(--xd)}
.dx .dxkeep{position:absolute;left:0;top:0;bottom:0;background:var(--c)} .dx .dxseg.c .dxkeep{border-radius:10px 0 0 10px} .dx .dxseg.d .dxkeep{border-left:2px solid var(--xbg)}
.dx .dxseg.d.all .dxkeep{border-left:0;border-radius:10px 0 0 10px} .dx .dxseg.nocut.d .dxkeep,.dx .dxseg.nocut.c.all .dxkeep{border-top-right-radius:10px;border-bottom-right-radius:10px}
.dx .dxseg.na .dxkeep{opacity:.4} .dx .dxseg.none .dxkeep{background:repeating-linear-gradient(135deg,rgba(255,123,107,.3) 0 6px,transparent 6px 12px);border:2px dashed var(--xred)}
.dxhole{position:absolute;right:0;top:0;bottom:0;border:2px dashed var(--xred);border-left:0;pointer-events:none} .dxseg.d .dxhole,.dxseg.c.all .dxhole{border-radius:0 10px 10px 0}
.dx .dxbit{position:absolute;right:0;top:0;bottom:0;min-width:3px;background:var(--xred);border-radius:3px;transform:translate(2px,30px) rotate(8deg);transform-origin:left top}
.dx .dxbit::after{content:"";position:absolute;inset:-6px -12px}
.dx .dxtag{position:absolute;top:100%;right:0;margin-top:30px;min-height:44px;padding:0 2px;font-size:20px;font-weight:800;color:var(--xred);white-space:nowrap}
.dxseg.zero .dxkeep,.dxseg.zero .dxhole,.dxseg.zero .dxbit,.dxseg.zero .dxtag,.dxseg.nocut .dxhole,.dxseg.nocut .dxbit,.dxseg.nocut .dxtag{display:none}
.dx .on.dxkeep{box-shadow:inset 0 0 0 3px #fff} .dx .on.dxbit{box-shadow:0 0 0 2px #fff} .dx .on.dxtag{text-decoration:underline;text-underline-offset:4px}
.dx.go .dxbit{animation:dxdrop .7s .3s ease-in both} .dx.go .dxtag,.dx.go .dxhole{animation:dxlate .7s .3s linear both}
@keyframes dxdrop{0%,30%{transform:none;background:var(--c)}45%{background:var(--xred)}100%{transform:translate(2px,30px) rotate(8deg);background:var(--xred)}}
@keyframes dxlate{0%,55%{opacity:0}100%{opacity:1}}
.dxtip{min-height:44px;margin:0 0 14px;padding:9px 12px;border-radius:10px;background:var(--xcard);border-left:4px solid var(--xline);font-size:15px;line-height:1.4;color:var(--xtext)}
.dxtip.hint{background:none;border-left-color:transparent;color:var(--xmuted);font-size:14px;padding:9px 0;text-align:center}
.dxtip[data-k=d]{border-left-color:var(--xd)} .dxtip[data-k=c]{border-left-color:var(--xc)} .dxtip[data-k=dd],.dxtip[data-k=cd]{border-left-color:var(--xred)}
.dxtn{font-weight:800} .dxtip[data-k=d] .dxtn{color:var(--xd)} .dxtip[data-k=c] .dxtn{color:var(--xc)} .dxtip[data-k=dd] .dxtn,.dxtip[data-k=cd] .dxtn{color:var(--xred)}
.dxts{display:block;margin-top:4px;font-weight:800} .dxtip[data-k=dd] .dxts,.dxtip[data-k=cd] .dxts{color:var(--xred)}
.dxpays{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end} .dxpay{min-width:0;font-size:17px;line-height:1.2;color:var(--c)} .dxpl{display:block} .dxpay.c{--c:var(--xc)} .dxpay.d{--c:var(--xd);text-align:right}
.dxpay b{display:inline-block;white-space:nowrap;font-size:38px;line-height:1.1;margin-top:2px} .dxpay.na{--c:var(--xmuted)} .dxpay.none{--c:var(--xred)}
.dxyou{text-align:center;font-size:22px;color:var(--xmuted);padding-top:14px;border-top:1px solid var(--xline)} .dxyou b{color:var(--xred);font-size:30px;margin-left:6px} .dxyou[hidden]{display:none}
.dxmore{text-align:center} .dx .dxhow{min-height:44px;padding:0 14px;border:1px solid var(--xline);border-radius:22px;color:var(--xmuted);font-size:15px;font-weight:700}
.dx .dxhow::after{content:"";display:inline-block;width:7px;height:7px;margin:0 0 3px 9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg)}
.dx .dxhow[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-2px}
.dxhowl{margin:10px 0 0;padding:0 0 0 22px;text-align:left;font-size:15px;line-height:1.4;color:var(--xtext)} .dxhowl li{margin:0 0 6px;padding:0} .dxhowl[hidden]{display:none}
.dxcite{font-size:11px;color:var(--xmuted);text-align:center;opacity:.85}
.qpic.qdx{padding:0;border:0;background:none} .qpic.qdx .pfdr{margin-bottom:8px}
@media (prefers-reduced-motion:reduce){.dx *,.dx *::after{transition:none !important;animation:none !important}}`;
let styled=false;
function style(){if(styled)return;styled=true;const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s)}

/* ---- the words: the site glossary's own lines (gloss.js), never a meaning written here ---- */
const gl=name=>{const G=window.GLOSSARY,e=G&&G.find?G.find(name):null;return e&&e.meaning?e.meaning:""};
const upTo=(m,cite)=>{const i=m.indexOf(cite);return i<0?m:m.slice(0,i+cite.length)+"."};   // a long glossary line, cut after the cite that is about this picture
const first=m=>m?m.split(";")[0].trim().replace(/\.?$/,"."):"";
const pc=v=>v+"%";
function tipOf(c,o,k){const B=money(c.bill);
  if(k==="d")return {name:c.name,text:upTo(gl("DC-PD"),"(OAP 1, 6.1)"),sum:`${B} × ${pc(o.d)} = ${money(o.dDam)}`};
  if(k==="c")return {name:"Collision",text:upTo(gl("Collision or Upset"),"(OAP 1, 7.3)"),sum:o.cMode==="none"?`No Collision here: you pay this ${money(o.cDam)}`:`${B} × ${pc(o.f)} = ${money(o.cDam)}`};
  if(k==="dd")return {name:c.name+" deductible",text:(first(gl("Deductible"))+" "+gl("DC-PD deductible")).trim(),sum:`${money(c.dc)} × ${pc(o.d)} = ${money(o.dDed)} comes off`};
  if(k==="cd")return {name:"Collision deductible",text:(first(gl("Deductible"))+" "+gl("Collision deductible")).trim(),sum:`${money(c.co)} × ${pc(o.f)} = ${money(o.cDed)} comes off`};
  return null}
// "How it works": the site's own lines (recipe 1's trap and the Course's DC-PD line; the night-before line on deductibles; the policy's example in the Laws page)
const how=n=>[`In Ontario with another insured car (OAP 1, 6.1), ${n} pays what the other driver caused; Collision, if bought, your at-fault part.`,
  `Each deductible counts only at its own %: ${n}'s × your not-at-fault %, Collision's × your at-fault %.`,
  `You pay the deductible pieces yourself, and the at-fault part too if you have no Collision or All Perils (OAP 1, 7.1.2).`];

const seg=(L,what)=>`<div class="dxseg ${L}"><button type="button" class="dxkeep" data-tip="${L}" aria-label="${what}'s part of the damage"></button><span class="dxhole"></span><button type="button" class="dxbit" data-tip="${L}d" aria-label="${what} deductible, cut off"></button><button type="button" class="dxtag" data-tip="${L}d"></button></div>`;

/* ---- one picture ---- */
function el(c){style();c=Object.assign({auto:true},c);c.name="DC-PD";   // the site's spelling everywhere in the picture, whatever the question writes
  if(c.dc===undefined)c.dc=null;if(c.co===undefined)c.co=null;
  const root=document.createElement("div");root.className="dx"+(c.dc>0||c.co>0?"":" nocuts");root.dataset.noread="";root.dataset.noabbr="";root.dataset.nogloss="";   // its words are explained by its own tap lines: no underlines inside
  const stops=[0,25,50,75,100].concat(c.f).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b),N=esc(c.name);
  root.innerHTML=`<div class="dxf"><div class="dxfl"><span>Your fault</span><strong class="dxfv"></strong></div>
<input class="dxrng" type="range" min="0" max="100" step="1" aria-label="Your fault, percent">
<div class="dxticks">${stops.map(v=>`<button type="button" data-v="${v}">${v}</button>`).join("")}</div>
<p class="dxrule"><span>Not your fault → <b class="d">${N}</b>.</span> <span>Your fault → <b class="c">Collision</b>.</span></p></div>
<div class="dxb"><div class="dxtotal"><b>${money(c.bill)}</b> damage</div>
<div class="dxbar">${seg("c","Collision")}${seg("d",N)}</div>
<div class="dxtip hint" role="status"></div>
<div class="dxpays"><div class="dxpay c"><span class="dxpl"></span><b></b></div><div class="dxpay d"><span class="dxpl"></span><b></b></div></div></div>
<div class="dxyou">You pay<b class="dxyv"></b></div>
<div class="dxmore"><button type="button" class="dxhow" aria-expanded="false">How it works</button><ol class="dxhowl" hidden>${how(N).map(t=>`<li>${t}</li>`).join("")}</ol></div>
<div class="dxcite">${esc(c.cite||"OAP 1 s. 6.4.2; s. 7.3")}</div>`;
  const $=s=>root.querySelector(s),rng=$(".dxrng"),tipEl=$(".dxtip"),bar=$(".dxbar"),howB=$(".dxhow"),howL=$(".dxhowl");
  const S={c:$(".dxseg.c"),d:$(".dxseg.d")},P={c:$(".dxpay.c"),d:$(".dxpay.d")};
  let fault=c.f,tip="",pinned=false;
  const now=()=>calc(c,fault);
  const fit=(b,max,min)=>{b.style.fontSize="";if(!b.parentNode.clientWidth)return;let fs=max;while(b.offsetWidth>b.parentNode.clientWidth-6&&fs>min){fs-=2;b.style.fontSize=fs+"px"}};

  function setSeg(L,part,cut,mode,all){const s=S[L],show=part>0,hasCut=show&&mode==="ded"&&cut>0,pct=hasCut?cut/part*100:0;
    s.style.width=(c.bill>0?part/c.bill*100:0)+"%";s.classList.toggle("zero",!show);s.classList.toggle("nocut",!hasCut);s.classList.toggle("all",all);
    s.classList.toggle("na",mode==="na");s.classList.toggle("none",mode==="none");
    s.querySelector(".dxkeep").style.width=(100-pct)+"%";s.querySelector(".dxhole").style.width=s.querySelector(".dxbit").style.width=pct+"%";
    s.querySelector(".dxtag").textContent="−"+money(cut)}
  // the two "−$X" labels never leave the bar and never sit on each other
  function tags(){const tc=S.c.querySelector(".dxtag"),td=S.d.querySelector(".dxtag");tc.style.transform=td.style.transform="";if(!root.clientWidth)return;
    const b=bar.getBoundingClientRect(),rc=tc.getBoundingClientRect(),rd=td.getBoundingClientRect();let x=0;
    if(rc.width&&rd.width&&rc.right+8>rd.left)x=rd.left-8-rc.right;if(rc.width&&rc.left+x<b.left)x=b.left-rc.left;
    if(x)tc.style.transform=`translateX(${x}px)`;
    if(rc.width&&rd.width&&rc.right+x+8>rd.left)td.style.transform=`translateX(${Math.min(0,b.right-rd.right)}px)`}
  function payCell(L,o){const p=P[L],mode=L==="c"?o.cMode:o.dMode,part=L==="c"?o.cDam:o.dDam,pay=L==="c"?o.cPay:o.dPay,nm=L==="c"?"Collision":c.name;
    p.className="dxpay "+L+(mode==="ded"?"":" "+mode);
    p.querySelector(".dxpl").textContent=mode==="ded"?nm+" pays":mode==="none"?"No Collision: you pay":L==="c"?"Collision, if you bought it":nm+", before its deductible";
    const b=p.querySelector("b");b.textContent=money(mode==="ded"?pay:part);fit(b,38,22)}
  function showTip(){const o=now(),t=tip?tipOf(c,o,tip):null;root.dataset.tip=tip;
    root.querySelectorAll("[data-tip]").forEach(e=>e.classList.toggle("on",!!tip&&e.dataset.tip===tip));
    if(!t){tipEl.className="dxtip hint";tipEl.removeAttribute("data-k");tipEl.textContent="Tap a part of the bar to see what it is.";return}
    tipEl.className="dxtip";tipEl.dataset.k=tip;
    tipEl.innerHTML=`<span class="dxtn">${esc(t.name)}.</span> <span class="dxtm">${esc(t.text)}</span><span class="dxts">${esc(t.sum)}</span>`}
  function render(v,animate){fault=v;const o=now();root.style.setProperty("--xp",v);root.dataset.f=v;rng.value=v;rng.setAttribute("aria-valuetext",v+"%");
    $(".dxfv").textContent=v+"%";root.querySelectorAll(".dxticks button").forEach(b=>b.classList.toggle("cur",+b.dataset.v===v));
    setSeg("c",o.cDam,o.cDed,o.cMode,v===100);setSeg("d",o.dDam,o.dDed,o.dMode,v===0);payCell("c",o);payCell("d",o);
    const y=$(".dxyou");y.hidden=o.you==null;$(".dxyv").textContent=o.you==null?"":money(o.you);
    if(tip&&((tip==="cd"&&!(o.cMode==="ded"&&o.cDed>0))||(tip==="dd"&&!(o.dMode==="ded"&&o.dDed>0))||(tip==="c"&&!(o.cDam>0))||(tip==="d"&&!(o.dDam>0)))){tip="";pinned=false}
    showTip();tags();
    if(animate){root.classList.remove("go");void root.offsetWidth;root.classList.add("go")}}
  const near=v=>stops.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,stops[0]);

  /* ---- controls ---- */
  rng.addEventListener("input",()=>{const v=near(+rng.value);if(v!==fault)render(v,true);else rng.value=v});
  rng.addEventListener("keydown",e=>{const i=stops.indexOf(fault),to={ArrowLeft:i-1,ArrowDown:i-1,PageDown:i-1,ArrowRight:i+1,ArrowUp:i+1,PageUp:i+1,Home:0,End:stops.length-1}[e.key];
    if(to===undefined)return;e.preventDefault();const v=stops[Math.max(0,Math.min(stops.length-1,to))];if(v!==fault)render(v,true)});
  $(".dxticks").addEventListener("click",e=>{const b=e.target.closest("button");if(b)render(+b.dataset.v,true)});
  // a tap pins the line (a second tap on the same thing closes it); a mouse over a part shows it while nothing is pinned
  root.addEventListener("click",e=>{e.stopPropagation();const t=e.target.closest("button[data-tip]");if(!t)return;   // a tap inside never folds the card or the mock answer it sits in
    if(pinned&&tip===t.dataset.tip){tip="";pinned=false}else{tip=t.dataset.tip;pinned=true}showTip()});
  root.addEventListener("pointerover",e=>{const t=e.pointerType==="mouse"&&e.target.closest?e.target.closest("button[data-tip]"):null;if(t&&!pinned&&tip!==t.dataset.tip){tip=t.dataset.tip;showTip()}});
  root.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse"||pinned||!tip)return;const to=e.relatedTarget&&e.relatedTarget.closest?e.relatedTarget.closest("button[data-tip]"):null;if(!to){tip="";showTip()}});
  howB.addEventListener("click",()=>{const open=howL.hidden;howL.hidden=!open;howB.setAttribute("aria-expanded",String(open));if(open)seen(howL)});
  // the opened lines are brought into view, above any bar stuck to the bottom of the screen (the answer's Next bar on a phone)
  function seen(e){e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();let lim=innerHeight;
    document.elementsFromPoint(Math.max(2,Math.min(innerWidth-2,r.left+20)),innerHeight-6).forEach(n=>{for(;n&&n.nodeType===1&&n!==document.body&&!n.contains(root);n=n.parentElement){
      const p=getComputedStyle(n).position;if(p==="sticky"||p==="fixed"){const t=n.getBoundingClientRect().top;if(t>innerHeight/2)lim=Math.min(lim,t)}}});
    if(r.bottom>lim-8)window.scrollBy(0,r.bottom-lim+12)}
  // on a phone the picture also takes the side padding of the box it is in (never over its border)
  function bleed(){root.style.marginLeft=root.style.marginRight="";const card=root.closest(".qinl,.qcard,details.miss,.mrpicbox");
    if(card&&root.clientWidth<360){const r=root.getBoundingClientRect(),k=card.getBoundingClientRect(),cs=getComputedStyle(card),side=(gap,b)=>Math.min(18,Math.max(0,Math.floor(gap-parseFloat(b)-2)));
      const l=side(r.left-k.left,cs.borderLeftWidth),rt=side(k.right-r.right,cs.borderRightWidth);if(l)root.style.marginLeft=-l+"px";if(rt)root.style.marginRight=-rt+"px"}}
  // watched only once it is on the page (the page also builds a picture just to see if there is one, and drops it): a new width lays it out again;
  // the red pieces drop once when it first comes into view in each place it is put (under the answer, then in the "?" panel)
  requestAnimationFrame(()=>{if(!root.isConnected)return;
    if(window.ResizeObserver){let w=-1;new ResizeObserver(()=>{const n=root.clientWidth;if(n===w)return;w=n;if(n){bleed();render(fault,false)}}).observe(root)}
    if(c.auto&&window.IntersectionObserver){let at=null;new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&at!==root.parentNode){at=root.parentNode;render(fault,true)}}),{threshold:.5}).observe(root)}});
  render(c.f,false);
  // for the page and its checks: the card, the stops, the settled numbers, and the controls without a pointer
  root.DX={card:c,stops,now,set(v){render(near(v),false)},tip(k){tip=k||"";pinned=!!k;showTip()},tipOf:k=>tipOf(c,now(),k)};
  return root}

/* ---- a question's own numbers, only when they give its key ---- */
const keyNums=q=>(String(q.o[q.a]).match(/\$\d[\d,]*(?:\.\d\d)?/g)||[]).map(s=>+s.replace(/[$,]/g,""));
function forQ(q,d){if(!q||!q.o||q.a==null)return null;const noCol=/\bno collision\b/i.test(q.q),src=q.dp||q.rc;let c=null;
  if(src)c={f:src.f,bill:src.bill,dc:src.dc,co:src.co};
  else if(d&&d.kind==="fault"&&d.L)c={f:Math.round(d.f*100),bill:d.L,dc:d.Dd,co:d.Dc};
  if(!c||!(c.bill>0)||!(c.f>=0&&c.f<=100)||c.f!==Math.round(c.f))return null;
  if(c.dc==null)c.dc=null;if(c.co==null)c.co=noCol?"none":null;
  if(typeof c.dc!=="number"&&typeof c.co!=="number")return null;
  const o=calc(c,c.f),K=keyNums(q),eq=(a,b)=>a!=null&&Math.abs(a-b)<.005,both=o.dMode==="ded"&&o.cMode==="ded";
  if(K.length===1){const k=K[0];c.ask=both&&eq(o.tot,k)&&!/\bcollision (coverage )?pay/i.test(q.q)?"t":eq(o.dPay,k)&&o.dMode==="ded"?"d":eq(o.cPay,k)&&o.cMode==="ded"?"c":both&&eq(o.tot,k)?"t":eq(o.you,k)?"y":null}
  else if(K.length===2&&both&&((eq(o.dPay,K[0])&&eq(o.cPay,K[1]))||(eq(o.dPay,K[1])&&eq(o.cPay,K[0]))))c.ask="dc";
  if(!c.ask)return null;
  return c}
// the same answer everywhere on the page (pics.js for the picture, explainers.js and recipes.js so no second DC-PD picture is offered): pics.js's own parse first
function ofQ(q){let d=null;try{d=window.PICS&&PICS.parse?PICS.parse(q):null}catch(e){}return forQ(q,d&&d.kind==="fdr"?d.bar:d)}
window.DCPD={el,forQ,ofQ,calc,money};
})();

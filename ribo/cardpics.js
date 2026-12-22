/* Flashcards: a small picture on every card, to help remember it.
   OPCF cards use the OPCF reference (opcf.js): the back says plainly what the form does. */
(function(){
if(typeof nextCard!=="function"||!document.getElementById("fcard"))return;
const css=`.fpic{display:block;width:72px;height:56px;margin:0 auto -4px}
.fpic svg{width:72px;height:56px;display:block}
.fpic .ci{fill:none;stroke:var(--accent);stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.fpic .cf{fill:var(--accent-soft);stroke:var(--accent);stroke-width:2.5;stroke-linejoin:round}
.fpic .ct{font:800 20px var(--mono,monospace);fill:var(--accent);text-anchor:middle}
.fpic .ocpic{width:72px;height:auto}
.fcard .fwhat{display:block;font-size:14px;color:var(--muted);margin-bottom:4px}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
const svg=b=>`<svg viewBox="0 0 72 56" aria-hidden="true">${b}</svg>`;
const I={
 reg:svg(`<path d="M12 20L36 8L60 20Z" class="cf"/><path d="M18 24V42M30 24V42M42 24V42M54 24V42M10 46H62" class="ci"/>`),
 car:svg(`<path d="M10 38L15 27Q17 23 22 23H48Q53 23 56 27L62 38Q66 39 66 43V46H6V43Q6 39 10 38Z" class="cf"/><circle cx="20" cy="47" r="5" class="ci"/><circle cx="52" cy="47" r="5" class="ci"/>`),
 house:svg(`<path d="M12 28L36 10L60 28" class="ci"/><path d="M18 26V48H54V26" class="cf"/><path d="M32 48V36H40V48" class="ci"/>`),
 brief:svg(`<rect x="12" y="18" width="48" height="30" rx="5" class="cf"/><path d="M28 18V12H44V18M12 30H60" class="ci"/>`),
 lock:svg(`<rect x="18" y="26" width="36" height="24" rx="5" class="cf"/><path d="M26 26V18Q26 8 36 8Q46 8 46 18V26" class="ci"/>`),
 cap:svg(`<path d="M8 22L36 10L64 22L36 34Z" class="cf"/><path d="M20 28V40Q36 48 52 40V28M64 22V36" class="ci"/>`),
 health:svg(`<rect x="14" y="8" width="44" height="44" rx="10" class="cf"/><path d="M36 18V42M24 30H48" class="ci"/>`),
 plane:svg(`<path d="M8 32L64 18L58 26L36 34L30 48L24 48L26 36L12 38Z" class="cf"/>`),
 money:svg(`<circle cx="36" cy="28" r="20" class="cf"/><text x="36" y="35" class="ct">$</text>`),
 cal:svg(`<rect x="12" y="12" width="48" height="38" rx="5" class="cf"/><path d="M12 22H60M24 8V16M48 8V16" class="ci"/><path d="M24 32H30M36 32H42M24 41H30" class="ci"/>`),
 num:svg(`<rect x="12" y="10" width="48" height="38" rx="8" class="cf"/><text x="36" y="36" class="ct">#</text>`),
 scale:svg(`<path d="M36 8V48M22 48H50M14 16H58" class="ci"/><path d="M14 16L6 32H22Z M58 16L50 32H66Z" class="cf"/>`),
 law:svg(`<path d="M18 8H46L56 18V50H18Z" class="cf"/><path d="M46 8V18H56M26 28H48M26 36H48M26 44H40" class="ci"/>`),
 shield:svg(`<path d="M36 6L58 14V28Q58 44 36 52Q14 44 14 28V14Z" class="cf"/><path d="M27 29L34 36L46 22" class="ci"/>`)
};
const ABBR={reg:/^(RIBO|FSRA|CCIR|CISRO|IBAO|IBC|OSFI|PACICC|GIO|MTO|WSIB|RIB Act)$/,car:/^(OAP|OAP 1|OAP 4|OPCF|DCPD|SABS|MIG|FA|MVACF|CAIA|CVOR|FDR|SPF 6)$/,brief:/^(CGL|BI|E&O|D&O|EPL|SIR|3-D|MGA)$/,
 house:/^(ACV|RC|ALE|TLL|WETT)$/,lock:/^(PIPEDA|CASL|PCI)$/,cap:/^(CE|CIP|FCIP|CAIB)$/,health:/^(OHIP)$/};
function iconFor(deck,front,back){const t=front+" "+back;
  if(deck==="abbr"){for(const [k,re] of Object.entries(ABBR))if(re.test(front))return I[k];return I.reg}
  if(deck==="cov")return /^Home|dwelling|contents|living/i.test(t)?I.house:/Section|auto|car|collision|DCPD|liability/i.test(t)?I.car:I.shield;
  if(deck==="num")return /\bdays?\b|weeks?|months?|years?/i.test(back)?I.cal:/\$/.test(back)?I.money:I.num;
  if(deck==="word"){const c=(window.WORDCARDS||[]).find(c=>c[0]===front);return I[c&&c[5]]||I.shield}
  if(deck==="term")return I.scale;
  if(deck==="laws")return I.law;
  if(/travel|trip|OHIP/i.test(t))return I.plane;
  return I.shield}
const fcard=document.getElementById("fcard"),front=document.getElementById("ffront"),back=document.getElementById("fback");
const pic=document.createElement("span");pic.className="fpic";pic.setAttribute("aria-hidden","true");front.before(pic);
function decorate(){
  if(!curCard){pic.innerHTML="";return}
  const m=deckKey==="opcf"&&String(curCard[0]).match(/^OPCF\s?(\d{1,2}[A-Z]?)$/),o=m&&window.OPCFREF&&OPCFREF.get(m[1]);
  if(o){pic.innerHTML=OPCFREF.pic(o.n);
    back.innerHTML=`<span class="fwhat">An endorsement: a change form added to the auto policy</span><b></b> <span></span>`;
    back.querySelector("b").textContent=o.name+".";back.querySelector("span:last-child").textContent=o.does;return}
  pic.innerHTML=iconFor(deckKey,String(curCard[0]),String(curCard[1]))}
const _nc=nextCard;nextCard=function(){_nc.apply(this,arguments);decorate()};
decorate();
if(window.wordCard)wordCard();   // the marked word of "Words in a sentence" (wordcards.js)
})();

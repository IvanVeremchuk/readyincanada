/* The "Laws" page: each law is its own file in laws/ and registers itself with LAWS.add({...}).
   A law: { id, n (number shown), title, sub (its citation), about (one line), source:{t,u}, render(host), search:[{t,a}] }.
   render(host) runs once, the first time the law is opened. Helpers from explainers.js are on window.XPL. */
window.LAWS=(function(){
  const ORDER=["oap","fsra","sabs","fdr","rib","reg991"]  /* the Sources page order; the shown number comes from here */,items={},list=()=>document.querySelector("#lawsList");
  function card(l){
    const d=document.createElement("details");d.className="lwdet";d.dataset.law=l.id;d.id="law-"+l.id;
    d.innerHTML='<summary><span class="lwn"></span><span class="lwt"><b></b><span class="lws"></span><span class="lwa"></span></span></summary><div class="lwbody"></div>';
    d.querySelector(".lwn").textContent=ORDER.indexOf(l.id)+1||l.n;d.querySelector("b").textContent=l.title;d.querySelector(".lws").textContent=l.sub;d.querySelector(".lwa").textContent=l.about;
    d.addEventListener("toggle",()=>{if(d.open)build(d,l)});
    return d}
  function build(d,l){const b=d.querySelector(".lwbody");if(!b.dataset.ready){b.dataset.ready="1";
      try{l.render(b)}catch(e){b.textContent="This part didn't load. Reload the page and try again.";console.error(e)}
      if(l.source){const p=document.createElement("p");p.className="xsrc";p.textContent="Source: ";const a=document.createElement("a");a.href=l.source.u;a.target="_blank";a.rel="noopener";a.textContent=l.source.t;p.append(a,".");b.appendChild(p)}}}
  function add(l){if(!l||items[l.id])return;items[l.id]=l;const L=list();if(!L)return;
    const c=card(l),i=ORDER.indexOf(l.id),after=[...L.children].find(x=>ORDER.indexOf(x.dataset.law)>i);L.insertBefore(c,after||null);
    if(typeof SEARCH!=="undefined"){SEARCH.push({k:"Law",t:l.title,a:l.sub+". "+l.about,go:()=>open(l.id)});(l.search||[]).forEach(s=>SEARCH.push({k:"Law",t:s.t,a:s.a,go:()=>open(l.id,s.at)}))}}
  /* "← Back to your question": opened from another tab (Practice, a mock result, Cards), the Laws tab shows a sticky chip that returns there, at the same place */
  function backChip(from,y){const v=document.getElementById("v-laws");if(!v)return;let c=document.getElementById("lawBack");
    if(!c){c=document.createElement("button");c.type="button";c.id="lawBack";c.className="lawback";c.setAttribute("data-noabbr","");v.prepend(c);
      /* task 457: the tab's own scroll to the question card (route) ran between these two, and on a busy computer after them: the page ended there, not at the answer */
      c.onclick=()=>{const f=c._from,yy=c._y,put=()=>scrollTo({top:yy,behavior:"instant"});c.hidden=true;window.placeBack=true;
        addEventListener("hashchange",()=>{put();[60,350].forEach(t=>setTimeout(put,t))},{once:true});location.hash=f};
      addEventListener("hashchange",()=>{if(!/^#laws/.test(location.hash))c.hidden=true})}
    c._from=from;c._y=y;c.textContent=/^#cards/.test(from)?"← Back to your card":/^#practice/.test(from)?"← Back to your question":"← Back";c.hidden=false}
  function open(id,at,sec){const from=location.hash||"";if(from&&!/^#laws/.test(from))backChip(from,scrollY);
    location.hash="#laws";setTimeout(()=>{const d=document.getElementById("law-"+id);if(!d)return;build(d,items[id]);d.open=true;
    if(sec)d.dispatchEvent(new CustomEvent("law:sec",{detail:sec}));   /* a law page can show the cited section (Reg. 668: that rule's crash) */
    const t=(at||"").split("|").filter(Boolean).map(x=>d.querySelector(/^[#.\[]/.test(x)?x:"#"+x)).find(Boolean)||d;  /* "a|b": first target that exists */
    for(let x=t!==d&&t.parentElement&&t.parentElement.closest("details");x&&x!==d;x=x.parentElement&&x.parentElement.closest("details"))x.open=true;  /* open folded parts around the target */
    t.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});if(t===d)d.querySelector("summary").focus({preventScroll:true});
    /* pictures above the target can still grow after the first scroll, and the view switch scrolls to the top: land again once it settles */
    setTimeout(()=>{const y=t.getBoundingClientRect().top;if(y<0||y>innerHeight*.3)t.scrollIntoView({block:"start"})},800)},150)}
  document.addEventListener("click",e=>{const b=e.target.closest("[data-open-law]");if(b){e.preventDefault();open(b.dataset.openLaw,b.dataset.at,b.dataset.sec)}});
  return {add,open,items}})();

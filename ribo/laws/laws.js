/* The "Laws" page: each law is its own file in laws/ and registers itself with LAWS.add({...}).
   A law: { id, n (number shown), title, sub (its citation), about (one line), source:{t,u}, render(host), search:[{t,a}] }.
   render(host) runs once, the first time the law is opened. Helpers from explainers.js are on window.XPL. */
window.LAWS=(function(){
  const ORDER=["fdr","sabs","rib","reg991","fsra"],items={},list=()=>document.querySelector("#lawsList");
  function card(l){
    const d=document.createElement("details");d.className="lwdet";d.dataset.law=l.id;d.id="law-"+l.id;
    d.innerHTML='<summary><span class="lwn"></span><span class="lwt"><b></b><span class="lws"></span><span class="lwa"></span></span></summary><div class="lwbody"></div>';
    d.querySelector(".lwn").textContent=l.n;d.querySelector("b").textContent=l.title;d.querySelector(".lws").textContent=l.sub;d.querySelector(".lwa").textContent=l.about;
    d.addEventListener("toggle",()=>{const b=d.querySelector(".lwbody");if(d.open&&!b.dataset.ready){b.dataset.ready="1";
      try{l.render(b)}catch(e){b.textContent="This part didn't load. Reload the page and try again.";console.error(e)}
      if(l.source){const p=document.createElement("p");p.className="xsrc";p.textContent="Source: ";const a=document.createElement("a");a.href=l.source.u;a.target="_blank";a.rel="noopener";a.textContent=l.source.t;p.append(a,".");b.appendChild(p)}}});
    return d}
  function add(l){if(!l||items[l.id])return;items[l.id]=l;const L=list();if(!L)return;
    const c=card(l),i=ORDER.indexOf(l.id),after=[...L.children].find(x=>ORDER.indexOf(x.dataset.law)>i);L.insertBefore(c,after||null);
    if(typeof SEARCH!=="undefined"){SEARCH.push({k:"Law",t:l.title,a:l.sub+". "+l.about,go:()=>open(l.id)});(l.search||[]).forEach(s=>SEARCH.push({k:"Law",t:s.t,a:s.a,go:()=>open(l.id,s.at)}))}}
  function open(id,at){location.hash="#laws";setTimeout(()=>{const d=document.getElementById("law-"+id);if(!d)return;d.open=true;
    const t=(at&&d.querySelector(at))||d;t.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});d.querySelector("summary").focus({preventScroll:true})},90)}
  document.addEventListener("click",e=>{const b=e.target.closest("[data-open-law]");if(b){e.preventDefault();open(b.dataset.openLaw,b.dataset.at)}});
  return {add,open,items}})();

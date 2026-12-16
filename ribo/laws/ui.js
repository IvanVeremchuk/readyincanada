/* Laws pages: small shared helpers. Load once, after explainers.js and laws/laws.js, before the law files.
   LAWUI.section(o)        -> <article class="lwsec"> in the shared markup (see laws.css)
   LAWUI.toc(law, items)   -> <nav class="lwtoc">; items: [["3.2","Title"], ...] or [{num,title}, ...]
   LAWUI.glossary(root, terms) wraps the first use of each term under root in a .lwterm button; terms = {"word or phrase": "plain explanation"}
   Term popovers work by themselves for any .lwterm[data-tip] on the page (tap, hover, focus; Esc or a tap outside closes). */
window.LAWUI=window.LAWUI||(function(){
  "use strict";
  const doc=document,RM=()=>{const x=window.XPL&&window.XPL.reducedMotion;return x?x.matches:matchMedia("(prefers-reduced-motion: reduce)").matches};
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  const el=(tag,cls,text)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
  const idOf=(law,num)=>"lw-"+law+"-"+String(num).replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"");

  /* ---------- term popover: one for the whole page ---------- */
  let pop=null,cur=null,pinned=false,hoverT=0;
  function popEl(){if(pop)return pop;pop=el("div","lwpop");pop.id="lwpop";pop.setAttribute("role","tooltip");pop.hidden=true;doc.body.appendChild(pop);
    pop.addEventListener("pointerenter",()=>clearTimeout(hoverT));
    pop.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!pinned)later(hide)});
    return pop}
  function later(f){clearTimeout(hoverT);hoverT=setTimeout(f,160)}
  function place(){if(!cur||!pop||pop.hidden)return;
    if(!cur.isConnected||!cur.getClientRects().length){hide();return}
    const vw=doc.documentElement.clientWidth,vh=innerHeight,r=cur.getClientRects()[0],m=8;
    pop.style.maxWidth=Math.min(320,vw-2*m)+"px";
    const w=pop.offsetWidth,h=pop.offsetHeight,cx=r.left+r.width/2;
    let left=Math.round(Math.min(Math.max(cx-w/2,m),vw-w-m)),top=r.bottom+10,side="bottom";
    if(top+h>vh-m&&r.top-10-h>=m){top=r.top-10-h;side="top"}
    top=Math.round(Math.min(Math.max(top,m),Math.max(m,vh-h-m)));
    pop.style.left=left+"px";pop.style.top=top+"px";pop.dataset.side=side;
    pop.style.setProperty("--ax",Math.round(Math.min(Math.max(cx-left,14),w-14))+"px")}
  function show(b,pin){const p=popEl();clearTimeout(hoverT);
    if(cur&&cur!==b)cur.setAttribute("aria-expanded","false");
    cur=b;pinned=!!pin;p.textContent=b.dataset.tip||"";p.hidden=false;
    b.setAttribute("aria-expanded","true");b.setAttribute("aria-describedby","lwpop");place()}
  function hide(){clearTimeout(hoverT);if(cur){cur.setAttribute("aria-expanded","false");cur.removeAttribute("aria-describedby")}cur=null;pinned=false;if(pop)pop.hidden=true}
  const termOf=t=>t&&t.closest?t.closest(".lwterm[data-tip]"):null;
  doc.addEventListener("click",e=>{const b=termOf(e.target);if(!b)return;e.preventDefault();
    if(cur===b&&pinned)hide();else show(b,true)});
  doc.addEventListener("pointerdown",e=>{if(!cur)return;if(termOf(e.target)||(pop&&pop.contains(e.target)))return;hide()},true);
  doc.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse"||!fine.matches)return;const b=termOf(e.target);if(!b||b===cur)return;
    if(pinned&&cur)return;clearTimeout(hoverT);hoverT=setTimeout(()=>show(b,false),120)});
  doc.addEventListener("pointerout",e=>{if(e.pointerType!=="mouse")return;const b=termOf(e.target);if(!b)return;
    if(e.relatedTarget&&(b.contains(e.relatedTarget)||(pop&&pop.contains(e.relatedTarget))))return;
    if(b===cur&&!pinned)later(hide);else if(b!==cur)clearTimeout(hoverT)});
  doc.addEventListener("focusin",e=>{const b=termOf(e.target);if(b&&b!==cur&&b.matches(":focus-visible"))show(b,false)});
  doc.addEventListener("focusout",e=>{const b=termOf(e.target);if(!b||b!==cur)return;const to=e.relatedTarget;
    if(to&&(termOf(to)||(pop&&pop.contains(to))))return;if(!pinned||to)hide()});
  doc.addEventListener("keydown",e=>{if(e.key==="Escape"&&cur){const b=cur;hide();if(doc.activeElement!==b&&b.isConnected)b.focus({preventScroll:true});e.stopPropagation()}});
  let raf=0;const re=()=>{if(!cur)return;cancelAnimationFrame(raf);raf=requestAnimationFrame(place)};
  addEventListener("scroll",re,{passive:true,capture:true});addEventListener("resize",re);
  addEventListener("hashchange",hide);

  /* ---------- glossary: wrap the first use of each term ---------- */
  const SKIP="svg,button,a,h1,h2,h3,h4,h5,h6,code,pre,kbd,summary,label,select,textarea,script,style,.lwquote,.lwterm,.lwsn,.lwtoc,[aria-hidden='true']";
  const W="A-Za-z0-9\\u00C0-\\u024F"; // letters and digits; an apostrophe after a term ("insurer's") still counts as its end
  function prep(root){if(!root||!root.querySelectorAll)return;
    root.querySelectorAll(".lwterm").forEach(b=>{if(b.tagName==="BUTTON")b.type="button";if(!b.hasAttribute("aria-expanded"))b.setAttribute("aria-expanded","false")})}
  function glossary(root,terms){if(!root)return root;prep(root);
    const keys=Object.keys(terms||{}).filter(k=>k.trim()).sort((a,b)=>b.length-a.length);
    keys.forEach(k=>{
      const pat=k.trim().replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+"),rx=new RegExp("(^|[^"+W+"])("+pat+")(?![" +W+"])","i");
      const tw=doc.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{const p=n.parentElement;return !p||p.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
      let n;while((n=tw.nextNode())){const m=rx.exec(n.data);if(!m)continue;
        const at=m.index+m[1].length,word=n.splitText(at);word.splitText(m[2].length);
        const b=el("button","lwterm",word.data);b.type="button";b.dataset.tip=terms[k];b.setAttribute("aria-expanded","false");word.replaceWith(b);break}});
    return root}

  /* ---------- one section, in the shared markup ---------- */
  function section(o){o=o||{};const a=el("article","lwsec");
    if(o.law&&o.num!=null)a.id=idOf(o.law,o.num);if(o.num!=null)a.dataset.sec=String(o.num);
    const h=el("h3");if(o.num!=null){h.appendChild(el("span","lwsn",String(o.num)));h.appendChild(doc.createTextNode(" "))}
    h.appendChild(doc.createTextNode(o.title||""));
    if(o.exam==="high"||o.exam==="med"){const x=el("span","lwexam",o.exam==="high"?"Exam favourite":"Often on the exam");x.dataset.l=o.exam;h.appendChild(doc.createTextNode(" "));h.appendChild(x)}
    a.appendChild(h);
    if(o.plain)a.appendChild(el("p","lwplain",o.plain));
    if(o.fig){let f=o.fig;if(!(f.tagName&&f.tagName.toLowerCase()==="figure")){f=el("figure","lwfig");f.appendChild(o.fig)}else f.classList.add("lwfig");a.appendChild(f)}
    if(o.remember&&o.remember.length){const r=el("div","lwrem");r.setAttribute("role","list");r.setAttribute("aria-label","Remember");
      o.remember.forEach(x=>{const c=el("span","lwchip");c.setAttribute("role","listitem");if(x[3])c.dataset.c=x[3];
        c.appendChild(el("b",null,x[0]));c.appendChild(doc.createTextNode(" "+(x[1]||"")+" "));if(x[2])c.appendChild(el("i",null,x[2]));r.appendChild(c)});
      a.appendChild(r)}
    if(o.body)a.appendChild(o.body);
    if(o.quote&&o.quote[0]){const q=el("blockquote","lwquote",o.quote[0]);if(o.quote[1])q.appendChild(el("cite",null,o.quote[1]));a.appendChild(q)}
    if(o.more){const d=el("details","lwmore");d.innerHTML="<summary>More detail</summary>"+o.more;a.appendChild(d)}
    return a}

  /* ---------- contents, plus a "you are here" bar once it scrolls away ---------- */
  const tocs=new Set();
  function toc(law,items){
    const list=(items||[]).map(x=>Array.isArray(x)?{num:x[0],title:x[1]}:x&&x.nodeType===1?{num:x.dataset.sec,title:(x.querySelector("h3")||x).textContent.replace(x.dataset.sec||"","").trim(),id:x.id}:x).filter(Boolean);
    const nav=el("nav","lwtoc");nav.id="lw-"+law+"-toc";nav.tabIndex=-1;nav.setAttribute("aria-label","Contents");
    const d=el("details"),s=el("summary");s.appendChild(doc.createTextNode("Contents "));s.appendChild(el("small",null,list.length+" sections"));d.appendChild(s);
    d.open=!matchMedia("(max-width: 700px)").matches||list.length<=8;
    const ol=el("ol");list.forEach(it=>{const li=el("li"),a=el("a");a.href="#";a.dataset.openLaw=law;a.dataset.at=it.id||idOf(law,it.num);
      a.appendChild(el("span","lwsn",String(it.num)));a.appendChild(el("span",null,it.title||""));li.appendChild(a);ol.appendChild(li)});
    d.appendChild(ol);nav.appendChild(d);
    const bar=el("div","lwtocbar"),inner=el("div"),now=el("span","lwnow"),btn=el("button",null,"Contents");btn.type="button";inner.hidden=true;
    now.setAttribute("aria-live","off");inner.append(now,btn);bar.appendChild(inner);
    btn.addEventListener("click",()=>{d.open=true;nav.scrollIntoView({block:"start",behavior:RM()?"auto":"smooth"});nav.focus({preventScroll:true})});
    tocs.add({law,nav,bar,inner,now,list,ol,last:null});tick();return nav}
  // the real height of the sticky tabs, measured now (fonts can load after --navh was set); the bar and the jump targets use it
  let navH=-1;function measure(){const n=doc.querySelector("nav.tabs"),h=n?n.offsetHeight:0;if(h!==navH){navH=h;doc.documentElement.style.setProperty("--lwtop",h+"px")}return h}
  function tick(){const top=measure()+8;
    tocs.forEach(t=>{if(!t.nav.isConnected){if(t.bar.isConnected)t.bar.remove();return}
      if(!t.bar.isConnected)t.nav.after(t.bar);
      const box=t.nav.parentElement,nb=t.nav.getBoundingClientRect(),pb=box.getBoundingClientRect();
      const on=nb.width>0&&nb.bottom<top&&pb.bottom>top+120;
      let k=-1;if(on)t.list.forEach((it,i)=>{const e=doc.getElementById(it.id||idOf(t.law,it.num));if(e&&e.getBoundingClientRect().top<=top+70)k=i});
      t.inner.hidden=!on||k<0;
      if(k!==t.last){t.last=k;t.ol.querySelectorAll("a").forEach((a,i)=>{if(i===k)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current")});
        t.now.textContent="";if(k>=0){t.now.appendChild(el("span","lwsn",String(t.list[k].num)));t.now.appendChild(doc.createTextNode(t.list[k].title||""))}}})}
  let traf=0;const tq=()=>{cancelAnimationFrame(traf);traf=requestAnimationFrame(()=>{if(tocs.size)tick();else measure()})};
  addEventListener("scroll",tq,{passive:true});addEventListener("resize",tq);doc.addEventListener("toggle",tq,true);addEventListener("hashchange",tq);
  if(doc.fonts&&doc.fonts.ready)doc.fonts.ready.then(tq);tq();

  return {section,toc,glossary,idOf,show,hide}
})();

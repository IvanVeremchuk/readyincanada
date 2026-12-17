/* After the exam: a calm "good luck" card the day before, and on the first visit after the exam date one short
   question card (task 171). The exam date is the one the student set on Today ("My exam date"); it stays on this device.
   Asked at most once per state: the first ask after the date, and, if they answered "waiting for the result", one more
   ask at least 3 days later. "Not now" closes it for that state. A small link under the date box stays for anyone who
   wants to answer later.
   Sent only from readyincanada.com, as JSON, to our own server (no form service, no tracker). Nothing else is sent:
   no name, no exam date, no device details. An email is sent only when its own box is ticked. If sending fails
   (for example before the server part is deployed), the answer waits on this device and is tried again on a later visit,
   for up to 60 days. */
(function(){
const ENDPOINT="https://app.pulsedispatchai.com/api/ribo-feedback";
const KEY="ribo-feedback",V=1,WAIT_DAYS=3,KEEP_DAYS=60;
/* CASL: a consent request must name a mailing address and a contact. Until the site owner fills this in, there is no "Email me"
   box and no email field at all; the other questions stay. Example: "123 Main St, Toronto ON M1M 1M1, hello@readyincanada.com" */
const CONTACT_ADDR="";
const consent=addr=>`Yes, Ready in Canada (readyincanada.com) may email me at this address about my feedback and about new free RIBO study material. I can unsubscribe at any time by replying "unsubscribe". Contact: Ready in Canada, ${addr}.`;
const $=s=>document.querySelector(s);
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};
const save=f=>{try{localStorage.setItem(KEY,JSON.stringify(f))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const days=v=>{if(!v)return null;const noon=new Date();noon.setHours(12,0,0,0);return Math.round((new Date(v+"T12:00")-noon)/864e5)};
const daysSince=iso=>iso?Math.round((Date.now()-Date.parse(iso))/864e5):1e9;

const canSend=()=>location.hostname==="readyincanada.com"&&!navigator.webdriver;
/* the transport is one small function, so tests can swap it */
const API={transport:p=>canSend()?fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(p),keepalive:true,credentials:"omit"}).then(r=>{if(!r.ok)throw new Error(r.status)}):Promise.reject(new Error("not sent from this address"))};

const css=`.fbcard{margin:0 0 16px} .fbcard p{margin:0} .fbcard .fbq{display:flex;flex-direction:column;gap:12px}
.fbcard fieldset{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}
.fbcard legend{font-weight:700;margin-bottom:6px;padding:0;width:100%}
.fbcard label{display:inline-flex;gap:6px;align-items:center;min-height:40px}
.fbcard .fbbox{align-items:flex-start;min-height:0} .fbcard .fbbox input{margin-top:4px;flex:0 0 auto}
.fbcard select,.fbcard textarea,.fbcard input[type=email]{font:inherit;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--paper);color:var(--ink);width:100%;box-sizing:border-box}
.fbcard textarea{min-height:80px;resize:vertical}
.fbcard .fbrow{display:flex;flex-wrap:wrap;gap:10px}
.fbcard button{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 16px var(--body,inherit);cursor:pointer}
.fbcard button.fbsend{background:var(--accent);border-color:var(--accent);color:#fff}
.fbcard .fbpriv,.fbcard .fbconsent{font-size:14px;color:var(--muted)} .fbcard .fberr{color:var(--bad);font-weight:600}
.fblater{display:block;width:100%;text-align:left;background:none;border:0;padding:6px 0;color:var(--accent);font:600 15px var(--body,inherit);text-decoration:underline;cursor:pointer}`;
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);

function box(){let b=$("#fbCard");if(!b){const c=$(".countdown");if(!c)return null;b=document.createElement("div");b.id="fbCard";b.setAttribute("data-noabbr","");c.after(b)}return b}

/* which ask is due, if any: "result" (first visit after the date) or "final" (after a "waiting" answer) */
function due(f,date){const d=days(date);if(d==null||d>=0)return null;const a=(f.asked||{})[date]||{};
  if(!a.result)return "result";
  if(a.result==="sent"&&f.pass&&f.pass[date]==="waiting"&&!a.final&&daysSince(a.at)>=WAIT_DAYS)return "final";
  return null}

function render(){const b=box();if(!b)return;const date=($("#examDate")||{}).value||"",d=days(date),f=load();b.innerHTML="";b.className="";
  const later=$(".countdown .fblater");if(later)later.remove();
  if(d===1&&!(f.luck||{})[date]){b.className="today fbcard";b.innerHTML=`<h2>Good luck tomorrow.</h2><p>You've done the work. Sleep well, bring your ID, and come back after to tell us how it went.</p><div class="fbrow"><button type="button" data-fb="luck">Thanks</button></div>`;return}
  const s=due(f,date);
  if(s){form(b,s,date);return}
  // the date has passed and nothing is due: a quiet link for anyone who wants to answer now
  const a=(f.asked||{})[date]||{},done=a.final==="sent"||(a.result==="sent"&&(f.pass||{})[date]!=="waiting");
  if(d!=null&&d<0&&!done){
    const a=document.createElement("button");a.type="button";a.className="fblater";a.dataset.fb="open";a.textContent="Tell us how your exam went";$(".countdown").appendChild(a)}
}

const esc=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;");
function form(b,state,date){b.className="today fbcard";const addr=API.contact;
  b.innerHTML=`<h2>${state==="final"?"Have you got your result?":"How did your exam go?"}</h2>
<p>Four quick questions. It helps us make this free course better for the next student.</p>
<form class="fbq" novalidate>
<fieldset><legend>Did you pass?</legend>
<label><input type="radio" name="pass" value="yes"> Yes</label><label><input type="radio" name="pass" value="no"> No</label><label><input type="radio" name="pass" value="waiting"> Waiting for the result</label></fieldset>
<div><label for="fbLevel" style="min-height:0;font-weight:700;margin-bottom:6px">Which level?</label>
<select id="fbLevel" name="level"><option value="1">Level 1</option><option value="2">Level 2</option><option value="3">Level 3</option></select></div>
<fieldset><legend>How useful was this course? (1 = not at all, 5 = very)</legend>
${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}"> ${n}</label>`).join("")}</fieldset>
<div><label for="fbComment" style="min-height:0;font-weight:700;margin-bottom:6px">Anything you want to tell us? (optional)</label>
<textarea id="fbComment" name="comment" maxlength="1000" placeholder="Please don't write your name."></textarea></div>
<label class="fbbox"><input type="checkbox" name="quote"> You may quote my comment on this site (never with a name).</label>
${addr?`<label class="fbbox"><input type="checkbox" name="mail"> Email me.</label>
<div class="fbmail" hidden><label for="fbEmail" style="min-height:0;font-weight:700;margin-bottom:6px">Your email</label>
<input type="email" id="fbEmail" name="email" autocomplete="email" maxlength="200"><p class="fbconsent">${esc(consent(addr))}</p></div>`:""}
<p class="fbpriv"><b>What we keep:</b> only your answers here${addr?', and your email only if you tick "Email me"':""}, sent to our own server to improve the course. No name, no tracking, no other company. Your exam date stays on this device. If it can't be sent right away, it waits on this device and tries again on a later visit.</p>
<p class="fberr" role="alert" hidden></p>
<div class="fbrow"><button type="submit" class="fbsend">Send</button><button type="button" data-fb="later">Not now</button></div>
</form>`;
  const fm=b.querySelector("form"),mail=fm.elements.mail||{checked:false},mb=b.querySelector(".fbmail");
  if(mb)mail.onchange=()=>{mb.hidden=!mail.checked;if(mail.checked)fm.elements.email.focus()};
  fm.onsubmit=e=>{e.preventDefault();const err=b.querySelector(".fberr"),pass=(fm.querySelector("[name=pass]:checked")||{}).value,rating=(fm.querySelector("[name=rating]:checked")||{}).value,email=mail.checked?fm.elements.email.value.trim():"";
    const no=m=>{err.textContent=m;err.hidden=false};
    if(!pass)return no("Please choose an answer to \"Did you pass?\".");
    if(mail.checked&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return no("Please check your email address, or untick \"Email me\".");
    const p={v:V,site:"ribo",ask:state,pass,level:+fm.elements.level.value,rating:rating?+rating:null,comment:fm.elements.comment.value.trim().slice(0,1000),quote:fm.elements.quote.checked};
    if(mail.checked&&addr){p.email=email;p.consent=consent(addr)}
    const f=load();f.asked=f.asked||{};f.asked[date]=Object.assign(f.asked[date]||{},{[state]:"sent",at:new Date().toISOString()});
    f.pass=f.pass||{};f.pass[date]=pass;save(f);
    send(p).then(ok=>{b.innerHTML=`<h2>Thank you!</h2><p>${ok?"Your answers were sent.":"We couldn't send it just now. This device will try again on a later visit."}${pass==="waiting"?" We'll ask once more in a few days, in case you have your result.":""}</p>`;b.className="today fbcard"})}}

/* send now; on failure keep it on this device to try again later */
function send(p){p.at=today();return API.transport(p).then(()=>true,()=>{const f=load();f.queue=(f.queue||[]).concat([p]);save(f);return false})}
function retry(){const f=load();if(!f.queue||!f.queue.length||!canSend())return;
  const keep=f.queue.filter(p=>daysSince(p.at)<=KEEP_DAYS);f.queue=[];save(f);
  keep.reduce((pr,p)=>pr.then(()=>API.transport(p).catch(()=>{const g=load();g.queue=(g.queue||[]).concat([p]);save(g)})),Promise.resolve())}

document.addEventListener("click",e=>{const t=e.target.closest("[data-fb]");if(!t)return;const f=load(),date=($("#examDate")||{}).value||"";
  if(t.dataset.fb==="luck"){f.luck=Object.assign(f.luck||{},{[date]:1});save(f);render()}
  else if(t.dataset.fb==="later"){const s=due(f,date)||"result";f.asked=f.asked||{};f.asked[date]=Object.assign(f.asked[date]||{},{[s]:"later"});save(f);render()}
  else if(t.dataset.fb==="open"){const b=box();if(b){form(b,(f.pass||{})[date]==="waiting"?"final":"result",date);t.remove();b.scrollIntoView({block:"start"})}}});

function init(){const i=$("#examDate");if(!i)return;i.addEventListener("change",render);render();retry()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
API.contact=CONTACT_ADDR;   // tests may set RIBOFB.contact to see the email part
window.RIBOFB=Object.assign(API,{render,canSend,endpoint:ENDPOINT,consent,key:KEY});
})();

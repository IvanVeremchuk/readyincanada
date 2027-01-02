/* Recorded AI-voice clips for the read-aloud buttons (task 210).
   A line finds its clip by a hash of its text. Files: <base><key>.mp3, listed in <base>index.json.
   Nothing is fetched until a read button is tapped. A line with no clip, or any fetch that fails, uses the device voice (Today reads its recorded lines only).
   #tts=off turns the recorded voice off on this device; #tts=on brings it back.
   On a test computer (localhost) the clips can come from the site itself: #tts=/tts/ . */
(function(){
const HOST="audio.readyincanada.com",BASE="https://"+HOST+"/tts/";   // where the clips live; an empty BASE means device voice only
const LS="ribo-tts-base",local=h=>/^(localhost|127\.0\.0\.1)$/.test(h);
// only our own audio address, or this computer while the page itself runs on this computer: a link can never point the reader at someone else's audio
function okBase(b){b=String(b||"").trim();if(!b)return"";
  if(/^\/(?!\/)/.test(b))return local(location.hostname)?b.replace(/\/*$/,"/"):"";
  try{const u=new URL(b);if(u.username||u.search||u.hash)return"";const p=u.origin+u.pathname.replace(/\/*$/,"/");
    if(u.protocol==="http:"&&local(u.hostname)&&local(location.hostname))return p;
    if(u.protocol==="https:"&&u.hostname===HOST&&!u.port)return p}catch(e){}
  return""}
const ls={get(){try{return localStorage.getItem(LS)||""}catch(e){return""}},set(v){try{v?localStorage.setItem(LS,v):localStorage.removeItem(LS)}catch(e){}}};
function takeHash(){const hm=location.hash.match(/^#tts=(.*)$/);if(!hm)return false;let v="";try{v=decodeURIComponent(hm[1])}catch(e){}
  if(v==="off")ls.set("off");else if(v==="on")ls.set("");else if(okBase(v))ls.set(okBase(v));
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}return true}
takeHash();addEventListener("hashchange",()=>{if(takeHash())location.reload()});   // typed into a page that is already open: start again with the new setting
const base=ls.get()==="off"?"":okBase(ls.get())||okBase(BASE);

// what the voice is given: arrows, signs and short forms in words (used for the device voice and for finding a clip)
function speakable(t){return String(t).replace(/[↓⬇]/g,"\n").replace(/([^.!?:;,\s])[ \t]*\n+\s*/g,"$1. ").replace(/\s+/g," ")
  .replace(/→/g,", then ").replace(/×/g," times ").replace(/÷/g," divided by ").replace(/ · /g,". ").replace(/·/g,", ")
  .replace(/\be\.g\.,?/gi,"for example").replace(/\bi\.e\.,?/gi,"that is").replace(/\bvs\.?(?=\s)/gi,"versus")
  .replace(/\$(\d+(?:\.\d+)?)K\b/g,"$1 thousand dollars").replace(/\$(\d+(?:\.\d+)?)M\b/g,"$1 million dollars")
  .replace(/(\d)\s*[–-]\s*(\d)/g,"$1 to $2").replace(/\b([A-H])\s*(?:–|-)\s*([A-H])\b/g,"$1 to $2").replace(/\s\/\s/g," or ").replace(/&/g," and ")
  .replace(/\bPDF\b/g,"P D F").trim()}
// file name of a clip: two FNV-1a passes over the UTF-8 bytes (forward and reversed), 16 hex. Same as site_audio.key_of in the recorder.
const enc=new TextEncoder();
function key(t){const u=enc.encode(String(t));let h=0x811c9dc5,g=0x811c9dc5;for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],0x01000193)>>>0;
  for(let i=u.length-1;i>=0;i--)g=Math.imul(g^u[i],0x01000193)>>>0;return h.toString(16).padStart(8,"0")+g.toString(16).padStart(8,"0")}
// second chance: the same words with capitals, spaces and punctuation ignored
const loose=t=>String(t).toLowerCase().replace(/[^a-z0-9$%]+/g,"");

let man=null,manP=null,missed=0,dead=false,rate=1,cur=null,run=0,fails=0;
// the list of clips is kept on the device (in the store sw.js keeps the played clips in): on the next visit it is there at once, and the newer one is
// fetched behind it. The live list takes one to two seconds, so on a first visit whoever reads waits for it (task 830; before, a list that came late
// counted as no list, and the device voice read everything)
const LIST=base+"index.json",good=j=>j&&j.clips?j:null;
async function stored(){try{const r=await (await caches.open("ribo-tts-v1")).match(LIST);return r?good(await r.json()):null}catch(e){return null}}
// a server that takes the request and never answers is given up after 6 seconds, so that the next tap asks again; a slow answer may take 25
const PATIENCE=6000;let asking=null;   // asking: the request the server has not answered yet
async function fresh(){const ctl=asking=new AbortController();let t=setTimeout(()=>ctl.abort(),PATIENCE);
  try{const r=await fetch(LIST,{signal:ctl.signal});clearTimeout(t);if(asking===ctl)asking=null;if(!r.ok)return null;t=setTimeout(()=>ctl.abort(),25000);const copy=r.clone(),j=good(await r.json());
    if(j){man=j;try{await (await caches.open("ribo-tts-v1")).put(LIST,copy)}catch(e){}}return j}catch(e){return null}finally{clearTimeout(t);if(asking===ctl)asking=null}}
// load(): at most PATIENCE, and each call after a failure tries again (a list still on its way goes on coming). load(ms): at most that long, and not again within 30 seconds of a miss: for readers that go on with the device voice
function load(ms){if(!base)return Promise.resolve(null);if(!ms){dead=false;fails=0}else if(dead||!man&&Date.now()-missed<30000)return Promise.resolve(null);
  if(!manP)manP=stored().then(j=>{if(!j)return fresh();man=j;fresh();return j}).then(j=>{if(!j){manP=null;missed=Date.now()}return j});
  return Promise.race([manP,new Promise(r=>setTimeout(()=>{if(!ms&&asking&&!man&&manP){asking.abort();manP.then(r);return}if(!man&&ms)missed=Date.now();r(man)},ms||PATIENCE))])}
function find(t){if(!man||dead||!t)return null;const k=key(t);if(man.clips[k])return k;const l=man.loose&&man.loose[key(loose(t))];return l&&man.clips[l]?l:null}

// one audio element for every clip: a phone lets an element go on playing by itself only after it was started by a tap
const A=new Audio();A.preload="auto";
const SIL="data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==";
const urls=new Map();   // key -> promise of a blob address (the whole file: Safari cannot play a cached file asked for in byte ranges)
function blob(k){if(urls.has(k))return urls.get(k);const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),6000);
  const p=fetch(base+k+".mp3",{signal:ctl.signal}).then(r=>{clearTimeout(t);if(!r.ok)throw new Error("clip "+r.status);return r.blob()}).then(b=>URL.createObjectURL(b));
  p.catch(()=>{clearTimeout(t);urls.delete(k)});urls.set(k,p);
  for(const old of urls.keys()){if(urls.size<=32)break;if(old===k||(cur&&cur.keys.includes(old)))continue;urls.get(old).then(u=>URL.revokeObjectURL(u),()=>{});urls.delete(old)}
  return p}
function stop(){run++;cur=null;try{A.pause()}catch(e){}}
// plays the clips in order; o.onend when all are done, o.onfail when one cannot be fetched or played, o.onblock when the browser wants a tap first
function play(keys,o){stop();const me=run,c=cur={keys,i:0,o:o||{}};
  const fail=()=>{if(me!==run)return;if(++fails>=3)dead=true;stop();c.o.onfail&&c.o.onfail()};
  const one=()=>{if(me!==run)return;if(c.i>=keys.length){cur=null;c.o.onend&&c.o.onend();return}
    blob(keys[c.i]).then(u=>{if(me!==run)return;A.src=u;A.defaultPlaybackRate=A.playbackRate=rate;const p=A.play();
      if(p)p.then(()=>{fails=0},e=>{if(me!==run)return;if(e&&e.name==="NotAllowedError"){c.o.onblock&&c.o.onblock()}else if(!e||e.name!=="AbortError")fail()})},fail)};
  c.next=()=>{c.i++;one()};c.fail=fail;one()}
A.addEventListener("ended",()=>{if(cur&&/^blob:/.test(A.src))cur.next()});
A.addEventListener("error",()=>{if(cur&&/^blob:/.test(A.src))cur.fail()});
function session(title,sub,h){if(!("mediaSession" in navigator))return;
  try{navigator.mediaSession.metadata=new MediaMetadata({title,artist:sub||"RIBO Level 1",album:"Read to me (recorded AI voice)",artwork:[{src:"icons/icon-512.png",sizes:"512x512",type:"image/png"}]});
    ["play","pause","previoustrack","nexttrack"].forEach(a=>{try{navigator.mediaSession.setActionHandler(a,h&&h[a]||null)}catch(e){}})}catch(e){}}
window.riboTTS={speakable,key,loose,base,load,find,play,stop,session,audio:A,
  on:()=>!!base&&!dead,
  playing:()=>!!cur,
  pause(){if(cur)A.pause();return !!cur},
  resume(){if(!cur)return false;const p=A.play();if(p)p.catch(()=>{});return true},
  rate(r){rate=r;A.defaultPlaybackRate=A.playbackRate=r},
  // call inside the tap that starts reading: it lets the element play the clips that follow without another tap
  unlock(){if(!base||cur)return;try{A.src=SIL;const p=A.play();if(p)p.catch(()=>{})}catch(e){}},
  preload(keys){(keys||[]).forEach(k=>{blob(k).catch(()=>{})})},
  // all of these clips are here, whole: true or false. A question is read by one voice, so this is asked before its first word
  ready:keys=>Promise.all(keys.map(blob)).then(()=>true,()=>false),
  voice:()=>man&&man.voices&&man.voices[0]||"Recorded AI voice"};
})();

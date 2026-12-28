/* ===== live "online now" for staff (table hub_presence: one row per account, server time) ===== */
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"এখন কে অনলাইনে":"Who is online now","এখন অনলাইন":"Online now","অনলাইন, কিছুক্ষণ কাজ নেই":"Online, idle for a while","অফলাইন":"Offline",
"অ্যাপ খোলা আছে কি না, প্রতি ২ মিনিটে খবর আসে। এই অংশ প্রতি মিনিটে নিজে থেকে নতুন হয়।":"Each open app reports every 2 minutes. This part refreshes by itself every minute.",
"কেউ এখনো এই নতুন ব্যবস্থায় অ্যাপ খোলেনি।":"Nobody has opened the app since this was added.","কোন পাতায়":"On page","শেষ খবর":"Last report","অবস্থা":"Status"});
const PRES_EVERY=2*60000,PRES_IDLE=10*60000,PRES_ONLINE=5*60000;
let presLast=0;
function presBody(online){return [{user_id:(HS&&HS.user&&HS.user.id)||hubLS('user'),online:!!online,idle:Date.now()-actLastInput>PRES_IDLE,view:String(curView||'').slice(0,40),device:actDev().slice(0,80)}]}
async function presPing(force){if(!hubOn()||!HS||!navigator.onLine||!presBody(true)[0].user_id)return;if(!force&&Date.now()-presLast<60000)return;presLast=Date.now();
 try{await hubReq('/rest/v1/hub_presence?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:presBody(true)})}catch(e){}}
function presGone(){if(!hubOn()||!HS||!HS.access_token||!presBody(false)[0].user_id)return;try{fetch(HUB.url+'/rest/v1/hub_presence?on_conflict=user_id',{method:'POST',keepalive:true,headers:{apikey:HUB.key,Authorization:'Bearer '+HS.access_token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(presBody(false))})}catch(e){}}
setInterval(()=>{if(document.visibilityState!=='hidden')presPing(true)},PRES_EVERY);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')presPing(false)});
window.addEventListener('pagehide',presGone);
(()=>{const s0=hubSignIn;hubSignIn=async function(a,b){const r=await s0(a,b);presPing(true);return r};
 const t0=hubStart;hubStart=async function(){const r=await t0();presPing(true);return r}})();
setTimeout(()=>presPing(true),4000);
function presState(p){if(!p)return 'off';const age=Date.now()-new Date(p.at).getTime();if(!p.online||age>PRES_ONLINE)return 'off';return p.idle?'idle':'on'}
const PRES_DOT={on:['var(--ok)','এখন অনলাইন'],idle:['var(--gold)','অনলাইন, কিছুক্ষণ কাজ নেই'],off:['var(--muted)','অফলাইন']};
function presPanel(acc){const box=h('div',{class:'panel',id:'presPanel'});
 const draw=rows=>{clear(box);const by={};(rows||[]).forEach(p=>by[p.user_id]=p);
  const list=acc.map(a=>({a,p:by[a.id],s:presState(by[a.id])})).sort((x,y)=>({on:0,idle:1,off:2}[x.s]-{on:0,idle:1,off:2}[y.s])||String(x.a.full_name||x.a.email).localeCompare(String(y.a.full_name||y.a.email)));
  const n=list.filter(x=>x.s!=='off').length;
  box.append(h('div',{class:'tbar'},h('h3',{class:'grow',style:'margin:0',text:T('এখন কে অনলাইনে')+' ('+bnd(n)+'/'+bnd(list.length)+')'}),btn('↻',()=>load(),'ghost')),
   list.length?table([{t:'কর্মী',v:x=>h('span',{style:'display:inline-flex;gap:8px;align-items:center'},h('span',{'aria-hidden':'true',style:'width:11px;height:11px;border-radius:50%;flex:none;background:'+PRES_DOT[x.s][0]+(x.s==='on'?';box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 25%,transparent)':'')}),h('a',{href:'#',style:'font-weight:700',text:x.a.full_name||x.a.email,onclick:e=>{e.preventDefault();meState.uid=x.a.id;meState.data=null;go('me')}}))},
     {t:'অবস্থা',v:x=>T(PRES_DOT[x.s][1])},{t:'কোন পাতায়',v:x=>x.s!=='off'&&x.p&&x.p.view?T(NAV_T[x.p.view]||x.p.view):'—'},
     {t:'শেষ খবর',v:x=>x.p?relTime(x.p.at):'—'}],list,''):null,
   h('p',{class:'muted small',style:'margin-bottom:0',text:'অ্যাপ খোলা আছে কি না, প্রতি ২ মিনিটে খবর আসে। এই অংশ প্রতি মিনিটে নিজে থেকে নতুন হয়।'}))};
 const load=async()=>{try{const r=await hubReq('/rest/v1/hub_presence?select=user_id,at,online,idle,view');draw(r)}catch(e){draw([])}};
 draw([]);load();
 const tm=setInterval(()=>{if(!document.body.contains(box)){clearInterval(tm);return}if(document.visibilityState!=='hidden')load()},60000);
 return box}
const _actView=VIEWS.activity;
VIEWS.activity=function(root){_actView(root);if(!hubOn()||!HS||hubRole()!=='admin')return;
 const wait=()=>{const acc=(actState.acc||[]).filter(a=>a.role&&a.role!=='student');if(!actState.acc){if(document.body.contains(root))setTimeout(wait,400);return}
  if(root.querySelector('#presPanel'))return;const bar=root.querySelector('.tbar.panel');const p=presPanel(acc);if(bar)bar.after(p);else root.prepend(p)};wait()};


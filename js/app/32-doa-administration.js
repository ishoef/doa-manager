/* ================= DOA Administration: staff sign-in, shared data in Supabase, roles ================= */
const HUB={url:'https://icoqdyfefkfbjotsnbau.supabase.co',key:'sb_publishable_GVVX_TybxGJaq175jCKtIA_bDqIonFQ'};
const ROLE_BN={admin:'অ্যাডমিন',office:'অফিস কর্মী',accountant:'হিসাবরক্ষক',teacher:'শিক্ষক',student:'শিক্ষার্থী (অ্যাপে ঢুকতে পারবে না)'};
// mirrors private.hub_can() in the database; the database is what really enforces it
const HUB_W={office:['students','enrollments','payments','classes','exams','leads','notices','tickets','tsubjects','treqs','tprogs','tsessions','tprogress','tfeedback','issued','donations','leaves'],
 accountant:['payments','ledger','donations','campaigns','transfers','payroll','leaves','issued','pdist'],teacher:['classes','exams','enrollments','tsessions','tprogress','leaves']};
const HUB_R={office:c=>!['payroll','transfers','partners','pdist'].includes(c),accountant:()=>true,teacher:c=>['settings','courses','batches','students','enrollments','classes','exams','staff','leaves','tsubjects','tprogs','tsessions','tprogress','tfeedback','notices','treqs'].includes(c)};
const ROLE_VIEWS={office:['dash','batches','students','leads','classes','exams','tutor','cert','idcard','pay','dues','donate','notice','comm','reports','hub'],
 accountant:['dash','students','pay','dues','acc','finance','donate','profit','partners','payroll','staff','reports','hub'],
 teacher:['dash','classes','exams','tutor','students','notice','hub']};
const hubLS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('doa_hub_'+k)||'null');if(v===null)localStorage.removeItem('doa_hub_'+k);else localStorage.setItem('doa_hub_'+k,JSON.stringify(v))}catch(e){return null}};
let HS=hubLS('session'),HME=hubLS('me');
const hubOn=()=>!!hubLS('on');
const hubRole=()=>hubOn()&&HME?HME.role:'admin';
const hubCanW=c=>{const r=hubRole();return r==='admin'||(HUB_W[r]||[]).includes(c)};
const hubCanR=c=>{const r=hubRole();return r==='admin'||(HUB_R[r]?HUB_R[r](c):false)};
const viewAllowed=v=>{const r=hubRole();return r==='admin'||(ROLE_VIEWS[r]||['dash']).includes(v)};
function hubMark(c,id){if(!hubOn())return;DB.meta.hubDirty=DB.meta.hubDirty||{};DB.meta.hubDirty[c+'\u0001'+id]=1;hubSoon()}
function hubLogQ(kind,c,title){if(!hubOn()||!HS)return;DB.meta.hubLogQ=DB.meta.hubLogQ||[];DB.meta.hubLogQ.push({kind,collection:c,title:String(title||'').slice(0,200)});if(DB.meta.hubLogQ.length>500)DB.meta.hubLogQ.splice(0,DB.meta.hubLogQ.length-500)}
/* ---- REST helpers ---- */
async function hubAuth(body,grant){const r=await fetch(HUB.url+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:HUB.key,'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(j.error_description||j.msg||j.error||('HTTP '+r.status));HS={access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(num(j.expires_in)||3600)*1000,user:{id:j.user&&j.user.id,email:j.user&&j.user.email}};hubLS('session',HS);return HS}
async function hubToken(){if(!HS)throw new Error('signed-out');if(Date.now()>HS.expires_at-90000){try{await hubAuth({refresh_token:HS.refresh_token},'refresh_token')}catch(e){if(/invalid|expired|not found|revoked/i.test(e.message)){hubSignedOut('আবার লগইন করুন');throw e}throw e}}return HS.access_token}
async function hubReq(path,opt){opt=opt||{};const tok=await hubToken();const r=await fetch(HUB.url+path,{method:opt.method||'GET',headers:Object.assign({apikey:HUB.key,Authorization:'Bearer '+tok,'Content-Type':'application/json'},opt.headers||{}),body:opt.body==null?undefined:JSON.stringify(opt.body)});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}if(r.status===401){hubSignedOut('আবার লগইন করুন');throw new Error('401')}if(!r.ok){const e=new Error((j&&(j.message||j.msg))||('HTTP '+r.status));e.status=r.status;throw e}return j}
const hubRpc=(fn,args)=>hubReq('/rest/v1/rpc/'+fn,{method:'POST',body:args||{}});
/* ---- records ↔ rows ---- */
const HUB_SKIP_SET=['syncUrl','syncKey','syncAutoOn','pinHash','lockMin'];
function recToRow(c,r){if(c==='settings'){const d={};Object.keys(DB.settings).forEach(k=>{if(!HUB_SKIP_SET.includes(k))d[k]=DB.settings[k]});return {collection:'settings',id:'main',data:d,deleted:false,updated_at:DB.settings.updatedAt||nowIso()}}
 const d=Object.assign({},r);delete d.id;delete d.updatedAt;delete d.deleted;delete d._srv;return {collection:c,id:r.id,data:d,deleted:!!r.deleted,updated_at:r.updatedAt||nowIso()}}
function mergeRow(row){if(row.collection==='settings'){if(String(row.updated_at)>String(DB.settings.updatedAt||'')){const keep={};HUB_SKIP_SET.forEach(k=>keep[k]=DB.settings[k]);DB.settings=Object.assign(defaultSettings(),DB.settings,row.data||{},keep,{updatedAt:row.updated_at});return 1}return 0}
 const c=row.collection;if(!DB[c])return 0;const i=DB[c].findIndex(x=>x.id===row.id);const loc=i<0?null:DB[c][i];
 if(loc&&DB.meta.hubDirty&&DB.meta.hubDirty[c+'\u0001'+row.id])return 0;
 const rec=Object.assign({},row.data||{},{id:row.id,updatedAt:row.updated_at,_srv:row.server_at});if(row.deleted)rec.deleted=true;
 if(loc&&hubSame(loc,rec)){loc._srv=row.server_at;return 0}
 if(loc&&(loc._srv?String(loc._srv)>=String(row.server_at):String(loc.updatedAt||'')>String(row.updated_at)))return 0;if(i<0)DB[c].push(rec);else DB[c][i]=rec;return 1}
/* ---- sync ---- */
let hubBusy=false,hubT=0,hubErr='';
function hubSoon(){clearTimeout(hubT);hubT=setTimeout(()=>hubSync(),2500)}
async function hubSync(opts){opts=opts||{};if(!hubOn()||!HS||hubBusy)return false;if(!navigator.onLine){hubErr='ইন্টারনেট নেই';hubStatus();return false}hubBusy=true;hubStatus();let got=0,sent=0;
 try{const dirty=Object.keys(DB.meta.hubDirty||{});const rows=[];
  dirty.forEach(k=>{const [c,id]=k.split('\u0001');if(c==='settings'){if(hubCanW('settings'))rows.push(recToRow('settings'));return}if(!DB[c]||!hubCanW(c))return;const r=DB[c].find(x=>x.id===id);if(r)rows.push(recToRow(c,r))});
  try{const clash=await hubClashes(rows);if(clash)toast(bnd(clash)+T('টি রেকর্ডে অন্য কেউ একই সময়ে বদল করেছিলেন। আপনার বদল রাখা হয়েছে, আগেরটা ইতিহাসে আছে।'))}catch(e){}
   sent+=await hubPush(rows);
  dirty.forEach(k=>delete DB.meta.hubDirty[k]);
  const lq=(DB.meta.hubLogQ||[]).splice(0);if(lq.length){try{await hubReq('/rest/v1/hub_log',{method:'POST',headers:{Prefer:'return=minimal'},body:lq.map(x=>Object.assign({user_id:HS.user.id},x))})}catch(e){}}
  let cur=DB.meta.hubCursor||'1970-01-01T00:00:00Z';for(let page=0;page<200;page++){const q='/rest/v1/hub_records?select=collection,id,data,deleted,updated_at,server_at&server_at=gt.'+encodeURIComponent(cur)+'&order=server_at.asc&limit=1000';const rs=await hubReq(q);
   rs.forEach(r=>{got+=mergeRow(r);cur=r.server_at});if(rs.length<1000)break}
  DB.meta.hubCursor=cur;DB.meta.hubLast=nowIso();hubRoleCheck();hubErr='';await persist();if(got&&!opts.quiet){refresh();toast(T('অনলাইন থেকে ')+bnd(got)+T('টি বদল এসেছে'))}return true}
 catch(e){hubErr=e.status===403||/row-level|permission/i.test(e.message)?'কিছু বদল পাঠানোর অনুমতি নেই':e.message==='signed-out'?'':'সিঙ্ক হয়নি: '+e.message;return false}
 finally{hubBusy=false;hubStatus()}}
setInterval(()=>{if(hubOn()&&HS&&document.visibilityState!=='hidden')hubSync({quiet:false})},60000);
window.addEventListener('online',()=>hubSync());
function hubStatus(){const e=$('hubSt');if(!e)return;e.textContent=!hubOn()?'':hubBusy?'☁ সিঙ্ক হচ্ছে...':hubErr?'☁ '+hubErr:'☁ '+(HME&&HS?(HS.user.email||'')+' · '+(ROLE_BN[HME.role]||HME.role):'')+(DB.meta.hubLast?' · '+relTime(DB.meta.hubLast):'');e.classList.toggle('warn',!!hubErr)}
/* ---- shared receipt numbers ---- */
async function hubReserveRc(no){if(!hubOn()||!HS||!navigator.onLine||!rcUni())return no;const pre=S().rcPrefix||'DOA-';if(!no||!no.startsWith(pre))return no;
 try{const loc=Number(no.slice(pre.length))||1;let n=await hubRpc('hub_next_number',{counter:'receipt:'+pre,at_least:loc});n=Number(n);const u=usedRcNos();while(u.has(pre+pad(n,5))){n=Number(await hubRpc('hub_next_number',{counter:'receipt:'+pre,at_least:n+1}))}return pre+pad(n,5)}catch(e){return no}}
/* ---- sign-in screen ---- */
function hubLoginScreen(msg){let o=$('hubLogin');if(!o){o=h('div',{class:'lock',id:'hubLogin'});document.body.append(o)}clear(o);
 const em=h('input',{type:'email',autocomplete:'username',placeholder:'ইমেইল',value:(HS&&HS.user&&HS.user.email)||hubLS('lastEmail')||''}),pw=h('input',{type:'password',autocomplete:'current-password',placeholder:'পাসওয়ার্ড'}),err=h('div',{class:'err',text:msg||''});
 const go2=async()=>{err.textContent='';if(!em.value||!pw.value){err.textContent=T('ইমেইল আর পাসওয়ার্ড দিন।');return}b.disabled=true;b.textContent=T('লগইন হচ্ছে...');try{await hubSignIn(em.value.trim(),pw.value);o.hidden=true}catch(e){err.textContent=T(/invalid/i.test(e.message)?'ইমেইল বা পাসওয়ার্ড মেলেনি।':/fetch|network/i.test(e.message)?'ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।':e.message)}finally{b.disabled=false;b.textContent=T('লগইন করুন')}};
 const b=h('button',{type:'button',class:'btn',text:'লগইন করুন',onclick:go2});pw.addEventListener('keydown',e=>{if(e.key==='Enter')go2()});
 o.append(h('div',{class:'lockbox',style:'text-align:left'},h('img',{src:S().certLogo||ASSET.certLogo,style:'width:64px;height:64px;object-fit:contain;display:block;margin:0 auto 8px'}),h('h2',{style:'text-align:center',text:'DOA Administration'}),h('p',{class:'muted',style:'text-align:center',text:'আপনার কর্মী অ্যাকাউন্ট দিয়ে লগইন করুন'}),
  h('label',{class:'l',text:'ইমেইল'}),em,h('label',{class:'l',style:'margin-top:8px',text:'পাসওয়ার্ড'}),pw,err,h('div',{class:'btns',style:'justify-content:center'},b),
  h('p',{class:'muted small',style:'text-align:center',text:'অ্যাকাউন্ট না থাকলে পরিচালকের কাছে চান। শিক্ষার্থীর অ্যাকাউন্ট দিয়ে এখানে ঢোকা যায় না।'}),
  !hubOn()?h('div',{class:'btns',style:'justify-content:center'},btn('এখন না',()=>{o.hidden=true},'ghost')):null));o.hidden=false;setTimeout(()=>em.value?pw.focus():em.focus(),50)}
async function hubSignIn(email,pw){await hubAuth({email,password:pw},'password');hubLS('lastEmail',email);
 const me=(await hubRpc('hub_me'))||[];const m=me[0];if(!m||!['admin','office','accountant','teacher'].includes(m.role)){HS=null;hubLS('session',null);throw new Error(T('এই অ্যাকাউন্টে DOA Administration ব্যবহারের অনুমতি নেই। পরিচালককে ভূমিকা দিতে বলুন।'))}
 const prevUser=hubLS('user');HME=m;hubLS('me',m);const first=!hubOn()||prevUser!==HS.user.id;const keepRecs=first&&m.role==='admin'?COLS.reduce((a,c)=>{(DB[c]||[]).forEach(r=>{if(r&&r.id&&!String(r.id).startsWith('seed_')&&!r._srv&&!r.deleted)a.push([c,r])});return a},[]):[];
 if(first){const keep={};HUB_SKIP_SET.concat(['logo','certLogo','sig']).forEach(k=>keep[k]=DB.settings[k]);const fresh=emptyDB();COLS.forEach(c=>DB[c]=[]);DB.log=[];DB.settings=Object.assign(fresh.settings,keep,{updatedAt:''});DB.meta.hubDirty={};DB.meta.onlySeed=false;
  DB.meta.hubCursor='';hubLS('user',HS.user.id)}
 hubLS('on',true);await persist();toast(T('লগইন হয়েছে, তথ্য মেলানো হচ্ছে...'));await hubSync({quiet:true});if(keepRecs.length){keepRecs.forEach(([c,r])=>{if(DB[c]&&!DB[c].some(x=>x.id===r.id)){DB[c].push(r);hubMark(c,r.id)}});await persist();await hubSync({quiet:true});toast(bnd(keepRecs.length)+T('টি রেকর্ড এই ডিভাইস থেকে অনলাইনে পাঠানো হয়েছে'))}if(first&&m.role==='admin'&&!DB.settings.updatedAt){setSettings({});hubSoon()}applyRole();if(!viewAllowed(curView))curView='dash';refresh();toast(T('DOA Administration চালু হয়েছে'))}
function hubSignedOut(msg){HS=null;hubLS('session',null);if(hubOn())hubLoginScreen(msg)}
async function hubSignOut(){if(!confirmBox(T('এই ডিভাইস থেকে লগআউট করবেন?')+(hubRole()!=='admin'?'\n'+T('নিরাপত্তার জন্য এই ডিভাইসের সব তথ্য মুছে যাবে, আবার লগইন করলে অনলাইন থেকে ফিরে আসবে।'):'')))return;
 if(Object.keys(DB.meta.hubDirty||{}).length){await hubSync({quiet:true})}
 try{if(typeof actPost==='function')await actPost('logout','',actDev());if(typeof presGone==='function')presGone()}catch(e){}
 try{await fetch(HUB.url+'/auth/v1/logout',{method:'POST',headers:{apikey:HUB.key,Authorization:'Bearer '+HS.access_token}})}catch(e){}
 if(hubRole()!=='admin'){const keep={};HUB_SKIP_SET.forEach(k=>keep[k]=DB.settings[k]);DB=emptyDB();Object.assign(DB.settings,keep);hubLS('user',null)}
 HS=null;HME=null;hubLS('session',null);hubLS('me',null);await persist();hubLoginScreen()}
function applyRole(){document.body.dataset.role=hubRole()}
/* ---- hub page: connection, accounts, steps ---- */
VIEWS.hub=function(root){clear(root);
 const st=h('div',{class:'panel'});root.append(st);
 if(!hubOn()||!HS){st.append(h('h3',{text:'DOA Administration-এ লগইন',style:'margin-top:0'}),h('p',{text:'লগইন করলে এই ডিভাইসের তথ্য অনলাইনে (Supabase) থাকবে, আর আপনার কর্মীরা নিজের অ্যাকাউন্ট দিয়ে একই তথ্যে কাজ করতে পারবেন। ইন্টারনেট না থাকলেও অ্যাপ চলবে, সংযোগ পেলে মিলে যাবে।'}),
  h('p',{class:'muted small',text:'প্রথম লগইনে এই ডিভাইসের আগের (নমুনা) তথ্য মুছে যাবে, আর অনলাইনের তথ্য নেমে আসবে। লোগো, সই, Google Sheet-এর চাবি আর পিন এই ডিভাইসেই থেকে যাবে।'}),h('div',{class:'btns'},btn('লগইন করুন',()=>hubLoginScreen(),'')));return}
 st.append(h('h3',{text:'সংযোগ',style:'margin-top:0'}),h('div',{class:'kv2'},...[['অ্যাকাউন্ট',HS.user.email],['ভূমিকা',ROLE_BN[hubRole()]||hubRole()],['শেষ সিঙ্ক',DB.meta.hubLast?relTime(DB.meta.hubLast):'—'],['পাঠানো বাকি',bnd(Object.keys(DB.meta.hubDirty||{}).length)+' টি বদল']].flatMap(([a,b])=>[h('span',{text:a}),h('span',{text:b})])),
  hubErr?h('p',{class:'err',text:hubErr}):null,h('div',{class:'btns'},btn('এখনই সিঙ্ক করুন',async()=>{await hubSync();refresh()},''),hubRole()==='admin'?btn('এই ডিভাইসের সব তথ্য আবার পাঠান',async()=>{DB.meta.hubDirty={};COLS.forEach(c=>DB[c].forEach(r=>DB.meta.hubDirty[c+'\u0001'+r.id]=1));DB.meta.hubDirty['settings\u0001main']=1;await hubSync();refresh();toast(T('পাঠানো হয়েছে'))}):null,btn('লগআউট',hubSignOut,'bad')),h('p',{class:'muted small',text:'ব্যাকআপ ফাইল বা Google Sheet থেকে তথ্য ফিরিয়ে আনলে “সব তথ্য আবার পাঠান” চাপুন, যাতে কর্মীরাও সেটা পান।'}));
 if(hubRole()!=='admin'){root.append(h('p',{class:'muted',text:'আপনার ভূমিকা অনুযায়ী মেনুতে শুধু আপনার কাজের অংশগুলো দেখা যায়।'}));return}
 const ac=h('div',{class:'panel'},h('h3',{text:'কর্মীদের অ্যাকাউন্ট ও ভূমিকা',style:'margin-top:0'}),h('p',{class:'muted',text:'লোড হচ্ছে...'}));root.append(ac);
 root.append(h('div',{class:'panel'},h('h3',{text:'নতুন কর্মী যোগ করবেন যেভাবে',style:'margin-top:0'}),h('ol',null,
  h('li',{text:'Supabase-এ DOA Website প্রজেক্ট খুলুন: Authentication > Users > Add user > Create new user।'}),h('li',{text:'কর্মীর ইমেইল আর একটা পাসওয়ার্ড দিন, “Auto Confirm User” টিক দিয়ে Create চাপুন।'}),
  h('li',{text:'এই পাতাটা রিফ্রেশ করুন। নতুন অ্যাকাউন্ট “শিক্ষার্থী” হিসেবে আসবে, পাশে তার ভূমিকা বেছে দিন। শিক্ষক হলে কোন শিক্ষক-প্রোফাইলের সাথে, সেটাও বেছে দিন।'}),
  h('li',{text:'কর্মীকে অ্যাপের লিংক, ইমেইল আর পাসওয়ার্ড দিন। প্রথম লগইনের পর পাসওয়ার্ড বদলাতে বলুন (ওয়েবসাইটের “পাসওয়ার্ড ভুলে গেছি” দিয়ে)।'})),
  h('div',{class:'muted small',text:'ভূমিকা: অফিস কর্মী (শিক্ষার্থী, ভর্তি, পেমেন্ট, হাজিরা, নোটিশ), হিসাবরক্ষক (পেমেন্ট, খরচ, অনুদান, বেতন), শিক্ষক (হাজিরা, নম্বর, প্রাইভেট সেশন)। কেউ নিজের অংশের বাইরের তথ্য অনলাইন থেকেও পড়তে পারবে না।'})));
 (async()=>{let rows;try{rows=await hubRpc('hub_accounts')}catch(e){clear(ac).append(h('h3',{text:'কর্মীদের অ্যাকাউন্ট ও ভূমিকা',style:'margin-top:0'}),h('p',{class:'err',text:'তালিকা আনা গেল না: '+e.message}));return}
  const stOpts=[['','—']].concat(all('staff').map(m=>[m.id,m.name]));
  clear(ac).append(h('h3',{text:'কর্মীদের অ্যাকাউন্ট ও ভূমিকা ('+bnd(rows.length)+')',style:'margin-top:0'}),table([{t:'ইমেইল',v:r=>h('span',null,h('b',{text:r.email}),r.full_name?h('div',{class:'muted small',text:r.full_name}):null)},
   {t:'ভূমিকা',v:r=>{const s=h('select');Object.entries(ROLE_BN).forEach(([k,t])=>s.append(h('option',{value:k,text:t})));s.value=r.role;s.disabled=r.id===HS.user.id;s.addEventListener('change',async()=>{try{await hubRpc('hub_set_role',{account:r.id,new_role:s.value,link_staff:r.staff_id||null});r.role=s.value;toast(T('ভূমিকা বদলানো হয়েছে'))}catch(e){toast(T('বদলানো গেল না'));s.value=r.role}});return s}},
   {t:'শিক্ষক / কর্মী প্রোফাইল',v:r=>{const s=h('select');stOpts.forEach(([k,t])=>s.append(h('option',{value:k,text:t})));s.value=r.staff_id||'';s.addEventListener('change',async()=>{try{await hubRpc('hub_set_role',{account:r.id,new_role:r.role,link_staff:s.value||null});r.staff_id=s.value;toast(T('সেভ হয়েছে'))}catch(e){toast(T('বদলানো গেল না'))}});return s}},
   {t:'শেষ লগইন',v:r=>r.last_sign_in?relTime(r.last_sign_in):'—'}],rows.filter(r=>r.role!=='student'||true),'কোনো অ্যাকাউন্ট নেই।'),
   h('p',{class:'muted small',text:'ওয়েবসাইটে যারা নিজে অ্যাকাউন্ট খোলেন (শিক্ষার্থী), তারাও এই তালিকায় আসেন। তাদের ভূমিকা “শিক্ষার্থী” রাখলে অ্যাপে ঢুকতে পারবেন না।'}))})()};
/* hide what the role can't use */
const _go=go;go=function(v){if(!viewAllowed(v))v='dash';const r=_go(v);setTimeout(hubDlgRc,80);return r};
const _buildNav=buildNav;buildNav=function(){_buildNav();if(hubRole()==='admin'&&!hubOn())return;document.querySelectorAll('#sideNav .nitem').forEach(b=>{if(!viewAllowed(b.dataset.v))b.remove()});document.querySelectorAll('#sideNav .ngrp').forEach(g=>{const n=g.nextElementSibling;if(!n||!n.classList.contains('nitem'))g.remove()});hubStatus()};
async function hubStart(){applyRole();if(!hubOn())return;if(!HS){hubLoginScreen();return}hubSync({quiet:true}).then(()=>{if(hubRole()!=='admin')refresh()});
 try{const m=((await hubRpc('hub_me'))||[])[0];if(m&&JSON.stringify(m)!==JSON.stringify(HME)){HME=m;hubLS('me',m);applyRole();refresh()}if(m&&!['admin','office','accountant','teacher'].includes(m.role)){hubLost()}}catch(e){}}
/* when a dialog shows the next shared receipt number, reserve it online so two devices never give the same one */
let hubRcHold='';
async function hubDlgRc(){if(!hubOn()||!HS||!navigator.onLine||!rcUni())return;const d=$('dlg');const want=nextUniRc();
 const scope=[...(d&&d.open?d.querySelectorAll('input'):[]),...document.querySelectorAll('#main .view:not([hidden]) input')];
 const inp=scope.find(i=>i.type!=='hidden'&&i.value===want);if(!inp||inp.dataset.hubRc===want)return;
 let no=hubRcHold&&!usedRcNos().has(hubRcHold)&&hubRcHold>=want?hubRcHold:'';if(!no){no=await hubReserveRc(want);if(no===want){/* reserve once more to bump the shared counter past this one */}}
 hubRcHold=no;if(inp.value===want){inp.value=no;inp.dataset.hubRc=no;inp.dispatchEvent(new Event('input',{bubbles:true}))}}
(function(){const start=()=>{const d=$('dlg');if(!d)return;new MutationObserver(()=>{if(d.open)setTimeout(hubDlgRc,60)}).observe(d,{attributes:true,attributeFilter:['open']});document.addEventListener('change',()=>setTimeout(hubDlgRc,60))};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start()})();


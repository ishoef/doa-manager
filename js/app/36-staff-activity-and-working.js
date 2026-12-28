/* ================= staff activity and working hours (admin page reads hub_log online) ================= */
const ACT_KIND={login:'লগইন করেছে',logout:'লগআউট করেছে',open:'অ্যাপ খুলেছে',seen:'সক্রিয় ছিল','work-start':'কাজ শুরু','work-end':'কাজ শেষ',save:'যোগ / বদল',delete:'মুছেছে',site:'ওয়েবসাইট বদল','site-revert':'ওয়েবসাইট নমুনায় ফেরানো',pdf:'PDF নামিয়েছে'};
const ACT_CHANGE=['save','delete','site','site-revert'];
function actColName(c){if(!c)return '';const m={students:'শিক্ষার্থী',enrollments:'ভর্তি',payments:'পেমেন্ট',ledger:'আয় / খরচ',batches:'ব্যাচ',courses:'কোর্স',classes:'ক্লাস ও হাজিরা',exams:'পরীক্ষা',staff:'শিক্ষক ও কর্মী',leads:'ভর্তি জিজ্ঞাসা',payroll:'বেতন',leaves:'ছুটি',donations:'অনুদান',campaigns:'ফান্ড',transfers:'ট্রান্সফার',notices:'নোটিশ',tickets:'সাপোর্ট',issued:'হাতে বানানো কার্ড / সার্টিফিকেট',partners:'অংশীদার',pdist:'অংশীদারের টাকা',cbuild:'কোর্স বিল্ডার',settings:'সেটিংস',tsubjects:'টিউটরিং বিষয়',treqs:'টিউটর অনুরোধ',tprogs:'প্রাইভেট প্রোগ্রাম',tsessions:'প্রাইভেট সেশন',tprogress:'অগ্রগতি রিপোর্ট',tfeedback:'মতামত'};return m[c]||(NAV_T[c]||c)}
const actDev=()=>{const u=navigator.userAgent||'';const os=/Android/i.test(u)?'Android ফোন':/iPhone|iPad/i.test(u)?'iPhone / iPad':/Windows/i.test(u)?'Windows কম্পিউটার':/Mac/i.test(u)?'Mac':/Linux/i.test(u)?'Linux':'অন্য ডিভাইস';let app=false;try{app=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches}catch(e){}return os+(app?' · ইনস্টল করা অ্যাপ':' · ব্রাউজার')};
async function actPost(kind,c,title,mustOnline){if(!hubOn()||!HS)return null;title=String(title||'').slice(0,200);
 if(!navigator.onLine){if(!mustOnline&&kind!=='seen')hubLogQ(kind,c,title+' (অফলাইনে, ডিভাইসের সময় '+new Date().toLocaleString('en-GB')+')');return null}
 try{const r=await hubReq('/rest/v1/hub_log',{method:'POST',headers:{Prefer:'return=representation'},body:[{user_id:HS.user.id,kind,collection:c||null,title}]});return (r&&r[0])||{at:nowIso()}}
 catch(e){if(!mustOnline&&kind!=='seen')hubLogQ(kind,c,title);return null}}
let actLastInput=Date.now();['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{actLastInput=Date.now()},{passive:true}));
setInterval(()=>{if(hubOn()&&HS&&document.visibilityState!=='hidden'&&Date.now()-actLastInput<15*60000)actPost('seen','',curView)},15*60000);
(()=>{const s0=hubSignIn;hubSignIn=async function(a,b){const r=await s0(a,b);actPost('login','',actDev());return r};
 const t0=hubStart;hubStart=async function(){const r=await t0();if(hubOn()&&HS)actPost('open','',actDev());return r}})();
const actTime=iso=>{const d=new Date(iso);if(LANG==='en')return d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});const H=d.getHours(),M=d.getMinutes();const w=H<5?'রাত':H<12?'সকাল':H<15?'দুপুর':H<18?'বিকেল':H<20?'সন্ধ্যা':'রাত';return w+' '+bnd((H%12||12)+':'+pad(M,2))};
const actDur=ms=>{const m=Math.max(0,Math.round(ms/60000));const hh=Math.floor(m/60),mm=m%60;return hh?bnd(hh)+' ঘণ্টা'+(mm?' '+bnd(mm)+' মিনিট':''):bnd(mm)+' মিনিট'};
const actDay=iso=>{const d=new Date(iso);return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)};
/* work start / end, for staff (not admin), on the dashboard */
const workKey=()=>'doa_work_'+(HS&&HS.user?HS.user.id:'');
function workGet(){try{return JSON.parse(localStorage.getItem(workKey())||'null')}catch(e){return null}}
function workSet(v){try{v?localStorage.setItem(workKey(),JSON.stringify(v)):localStorage.removeItem(workKey())}catch(e){}}
function workBar(){const w=workGet();const box=h('div',{class:'panel',style:'display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px'});
 const end=async()=>{const r=await actPost('work-end','',w?'কাজ: '+actDur(Date.now()-new Date(w.at).getTime()):'অন্য ডিভাইসে শুরু করা কাজ',true);if(!r){alert(T('কাজ শেষ লিখতে ইন্টারনেট লাগবে। সংযোগ পেলে আবার চাপুন।'));return}workSet(null);toast(T('কাজ শেষ লেখা হয়েছে'));refresh()};
 if(w)box.append(h('div',{class:'grow'},h('b',{text:'কাজ চলছে'}),h('div',{class:'muted small',text:'শুরু করেছেন '+actTime(w.at)+' · এ পর্যন্ত '+actDur(Date.now()-new Date(w.at).getTime())})),btn('কাজ শেষ করুন',end,''));
 else box.append(h('div',{class:'grow'},h('b',{text:'আজকের কাজ'}),h('div',{class:'muted small',text:'কাজ শুরু করার সময় “কাজ শুরু করুন” চাপুন, শেষ হলে “কাজ শেষ করুন”। সময় অনলাইনে লেখা থাকে, তাই ইন্টারনেট লাগবে।'})),
  btn('কাজ শুরু করুন',async()=>{const r=await actPost('work-start','',actDev(),true);if(!r){alert(T('কাজ শুরু লিখতে ইন্টারনেট লাগবে। সংযোগ পেলে আবার চাপুন।'));return}workSet({at:r.at||nowIso()});toast(T('কাজ শুরু লেখা হয়েছে'));refresh()},''),
  btn('অন্য ডিভাইসে শুরু করা কাজ শেষ করুন',end,'ghost'));
 return box}
(()=>{const o=VIEWS.dash;VIEWS.dash=function(root){o(root);if(hubOn()&&HS&&hubRole()!=='admin')root.prepend(workBar())}})();
/* admin page */
NAV.forEach(g=>{if(g[0]==='বিশ্লেষণ ও সিস্টেম'){const i=g[1].findIndex(x=>x[0]==='hub');g[1].splice(i+1,0,['activity','','কর্মীদের কার্যকলাপ'])}});NAV_T.activity='কর্মীদের কার্যকলাপ';
const actState={from:'',to:'',user:'',kind:'',data:null,key:'',acc:null};
async function actLoad(from,to){const a=new Date(from+'T00:00:00').toISOString(),b=new Date(to+'T23:59:59.999').toISOString();const out=[];
 for(let off=0;off<100000;off+=1000){const rs=await hubReq('/rest/v1/hub_log?select=at,user_id,kind,collection,title&at=gte.'+encodeURIComponent(a)+'&at=lte.'+encodeURIComponent(b)+'&order=at.asc,id.asc&limit=1000&offset='+off);out.push(...rs);if(rs.length<1000)break}return out}
function actCompute(logs){const by={};logs.forEach(l=>{(by[l.user_id]=by[l.user_id]||[]).push(l)});const now=Date.now(),td=today();const res={};
 Object.entries(by).forEach(([u,ls])=>{const days={};const D=k=>days[k]=days[k]||{date:k,first:null,last:null,work:0,changes:0,flags:[],open:false};
  ls.forEach(l=>{const d=D(actDay(l.at));if(!d.first)d.first=l.at;d.last=l.at;if(ACT_CHANGE.includes(l.kind))d.changes++});
  let open=null;const close=(endIso,flag)=>{const d=D(actDay(open));const ms=new Date(endIso)-new Date(open);if(ms>0)d.work+=ms;if(flag&&!d.flags.includes(flag))d.flags.push(flag);open=null};
  ls.forEach(l=>{if(open&&actDay(l.at)!==actDay(open))close(D(actDay(open)).last,'শেষ চাপা হয়নি');
   if(l.kind==='work-start'){if(open)close(l.at,'শেষ চাপা হয়নি');open=l.at}
   else if(l.kind==='work-end'){if(open)close(l.at);else{const d=D(actDay(l.at));if(!d.flags.includes('শুরু ছাড়া শেষ'))d.flags.push('শুরু ছাড়া শেষ')}}});
  if(open){if(actDay(open)===td){const d=D(td);d.work+=Math.max(0,now-new Date(open));d.open=true}else close(D(actDay(open)).last,'শেষ চাপা হয়নি')}
  res[u]={days:Object.values(days).sort((a,b)=>a.date.localeCompare(b.date)),logs:ls}});return res}
VIEWS.activity=function(root){clear(root);
 if(!hubOn()||!HS){root.append(h('div',{class:'panel'},h('h3',{text:'কর্মীদের কার্যকলাপ',style:'margin-top:0'}),h('p',{text:'এই পাতা অনলাইনের তথ্য থেকে দেখায়। আগে “অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা থেকে অ্যাডমিন অ্যাকাউন্টে লগইন করুন।'})));return}
 if(hubRole()!=='admin'){root.append(h('p',{class:'muted',text:'এই পাতা শুধু অ্যাডমিন দেখতে পারেন।'}));return}
 const st=actState;if(!st.to)st.to=today();if(!st.from){const d=new Date();d.setDate(d.getDate()-6);st.from=actDay(d.toISOString())}
 const fi=h('input',{type:'date',value:st.from}),ti=h('input',{type:'date',value:st.to});
 const setR=(f,t)=>{st.from=f;st.to=t;st.data=null;refresh()};
 const q=n=>{const d=new Date();d.setDate(d.getDate()-n);return actDay(d.toISOString())};
 const mStart=o=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-o);return actDay(d.toISOString())};const mEnd=o=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-o+1);d.setDate(0);return actDay(d.toISOString())};
 fi.addEventListener('change',()=>setR(fi.value||st.from,st.to));ti.addEventListener('change',()=>setR(st.from,ti.value||st.to));
 const us=h('select');const ks=h('select');[['','সব ধরনের কাজ'],['_change','শুধু যোগ / বদল / মোছা'],['_work','শুধু কাজ শুরু / শেষ'],['login','শুধু লগইন'],['logout','শুধু লগআউট']].forEach(([v,t])=>ks.append(h('option',{value:v,text:t})));ks.value=st.kind;ks.addEventListener('change',()=>{st.kind=ks.value;refresh()});
 root.append(h('div',{class:'tbar panel',style:'padding:10px;flex-wrap:wrap'},h('div',null,h('label',{text:'শুরু'}),fi),h('div',null,h('label',{text:'শেষ'}),ti),
  h('div',{class:'btns',style:'align-self:flex-end'},btn('আজ',()=>setR(today(),today()),'ghost'),btn('৭ দিন',()=>setR(q(6),today()),'ghost'),btn('এই মাস',()=>setR(mStart(0),today()),'ghost'),btn('গত মাস',()=>setR(mStart(1),mEnd(1)),'ghost'),btn('↻',()=>{st.data=null;st.acc=null;refresh()},'ghost')),
  h('div',{style:'flex:0 1 240px'},h('label',{text:'কর্মী'}),us)));
 const out=h('div');root.append(out);
 const key=st.from+'|'+st.to;
 const render=()=>{clear(out);const acc=(st.acc||[]).filter(a=>a.role&&a.role!=='student');const nm={};acc.forEach(a=>nm[a.id]=a);
  clear(us);us.append(h('option',{value:'',text:'সবাই'}));acc.forEach(a=>us.append(h('option',{value:a.id,text:(a.full_name||a.email)+' · '+(ROLE_BN[a.role]||a.role)})));us.value=st.user;us.onchange=()=>{st.user=us.value;render()};
  const who=id=>{const a=nm[id];return a?(a.full_name||a.email):'অজানা অ্যাকাউন্ট'};
  const comp=actCompute(st.data);const ids=acc.map(a=>a.id).filter(id=>!st.user||id===st.user);
  /* summary */
  const sum=ids.map(id=>{const c=comp[id]||{days:[],logs:[]};const work=c.days.reduce((a,d)=>a+d.work,0);const wd=c.days.filter(d=>d.work>0).length;const last=c.logs.length?c.logs[c.logs.length-1].at:null;return {id,a:nm[id],work,wd,act:c.days.length,changes:c.days.reduce((a,d)=>a+d.changes,0),last,open:c.days.some(d=>d.open)}});
  out.append(h('div',{class:'panel'},h('h3',{text:'সারাংশ ('+fmtDate(st.from)+' – '+fmtDate(st.to)+')',style:'margin-top:0'}),
   table([{t:'কর্মী',v:r=>h('span',null,h('b',{text:r.a.full_name||r.a.email}),h('div',{class:'muted small',text:(ROLE_BN[r.a.role]||r.a.role)+(r.a.full_name?' · '+r.a.email:'')}))},
    {t:'শেষ লগইন',v:r=>(r.a.last_sign_in||r.a.last_sign_in_at)?relTime(r.a.last_sign_in||r.a.last_sign_in_at):'কখনো না'},{t:'শেষ দেখা গেছে',v:r=>r.last?relTime(r.last):'—'},
    {t:'যেদিন অ্যাপ খুলেছে',cls:'num',v:r=>bnd(r.act)+' দিন'},{t:'কাজের ঘণ্টা',cls:'num',v:r=>r.work?actDur(r.work)+(r.open?' (চলছে)':''):'—'},{t:'কাজের দিন',cls:'num',v:r=>bnd(r.wd)},
    {t:'গড় প্রতি কাজের দিন',cls:'num',v:r=>r.wd?actDur(r.work/r.wd):'—'},{t:'যোগ / বদল / মোছা',cls:'num',v:r=>bnd(r.changes)}],sum,'কোনো কর্মী অ্যাকাউন্ট নেই। “অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা থেকে কর্মী যোগ করুন।'),
   h('p',{class:'muted small',text:'কাজের ঘণ্টা আসে কর্মীর “কাজ শুরু” আর “কাজ শেষ” চাপা থেকে। শেষ চাপতে ভুলে গেলে সেদিনের শেষ কাজের সময় পর্যন্ত ধরা হয়, পাশে লেখা থাকে। অ্যাপ খোলা থাকলেই কাজ হচ্ছে, তা নয়; তাই নিচের কাজের তালিকাও দেখুন।'})));
  /* per day */
  const dayRows=[];ids.forEach(id=>(comp[id]||{days:[]}).days.forEach(d=>dayRows.push(Object.assign({id},d))));dayRows.sort((a,b)=>b.date.localeCompare(a.date)||who(a.id).localeCompare(who(b.id)));
  out.append(h('div',{class:'panel'},h('h3',{text:'দিনভিত্তিক হিসাব',style:'margin-top:0'}),table([{t:'তারিখ',v:r=>fmtDate(r.date)},{t:'কর্মী',v:r=>who(r.id)},{t:'প্রথম কাজ',v:r=>r.first?actTime(r.first):''},{t:'শেষ কাজ',v:r=>r.last?actTime(r.last):''},
   {t:'কাজের ঘণ্টা',cls:'num',v:r=>(r.work?actDur(r.work):'—')+(r.open?' (চলছে)':'')+(r.flags.length?' · '+r.flags.join(', '):'')},{t:'যোগ / বদল / মোছা',cls:'num',v:r=>bnd(r.changes)}],dayRows,'এই সময়ে কোনো কাজ নেই।')));
  /* log list */
  let ls=[];ids.forEach(id=>(comp[id]||{logs:[]}).logs.forEach(l=>ls.push(l)));ls=ls.filter(l=>l.kind!=='seen');
  if(st.kind==='_change')ls=ls.filter(l=>ACT_CHANGE.includes(l.kind));else if(st.kind==='_work')ls=ls.filter(l=>/^work-/.test(l.kind));else if(st.kind)ls=ls.filter(l=>l.kind===st.kind);
  ls.sort((a,b)=>b.at.localeCompare(a.at));const shown=ls.slice(0,400);
  out.append(h('div',{class:'panel'},h('div',{class:'tbar'},h('h3',{class:'grow',text:'কে কখন কী করেছে ('+bnd(ls.length)+')',style:'margin:0'}),h('div',{style:'flex:0 1 240px'},ks),
    btn('ডাউনলোড (Excel / PDF)',()=>{const r=[['Time','Staff','Email','Role','Action','Section','Details']];ls.slice().reverse().forEach(l=>{const a=nm[l.user_id]||{};r.push([new Date(l.at).toLocaleString('en-GB'),a.full_name||'',a.email||'',a.role||'',ACT_KIND[l.kind]||l.kind,actColName(l.collection),l.title||''])});dlTable(r,'DOA_Staff_activity_'+st.from+'_'+st.to+'.csv')},'ghost')),
   table([{t:'সময়',v:l=>fmtDate(actDay(l.at))+' · '+actTime(l.at)},{t:'কর্মী',v:l=>who(l.user_id)},{t:'কী',v:l=>ACT_KIND[l.kind]||l.kind},{t:'কোথায়',v:l=>actColName(l.collection)},{t:'বিস্তারিত',v:l=>l.title||''}],shown,'এই সময়ে কিছু নেই।'),
   ls.length>shown.length?h('p',{class:'muted small',text:'সবচেয়ে নতুন '+bnd(shown.length)+'টা দেখানো হলো। সব দেখতে CSV নামান বা সময় ছোট করুন।'}):null))};
 if(st.data&&st.key===key&&st.acc){render();return}
 out.append(h('p',{class:'muted',text:'লোড হচ্ছে...'}));
 (async()=>{try{const [acc,logs]=await Promise.all([st.acc?Promise.resolve(st.acc):hubRpc('hub_accounts'),actLoad(st.from,st.to)]);st.acc=acc||[];st.data=logs||[];st.key=key;if(curView==='activity')render()}
  catch(e){clear(out).append(h('p',{class:'err',text:'তথ্য আনা গেল না: '+e.message}))}})()};
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"শিক্ষার্থী তালিকা PDF":"Student list PDF","PDF নামান":"Download PDF","PDF তৈরি করুন":"Make PDF","কাদের তালিকা":"Whose list","একটা ব্যাচ":"One batch","একটা কোর্সের সব ব্যাচ":"All batches of one course","সব শিক্ষার্থী একসাথে":"All students together","সব শিক্ষার্থী":"All students","শিক্ষার্থীর অবস্থা":"Student status","সাজানো":"Order","আইডি অনুযায়ী":"By ID","নাম অনুযায়ী":"By name","ব্যাচ অনুযায়ী":"By batch","শিরোনাম (ঐচ্ছিক)":"Title (optional)","শুধু যাদের টাকা বাকি":"Only those with dues","কোন কোন তথ্য থাকবে":"Which details to include","সব টিক":"Tick all","সব খালি":"Clear all","শিক্ষার্থী তালিকা":"Student list","ক্রম":"No.","আইডি":"ID","পিতার নাম":"Father's name","হোয়াটসঅ্যাপ":"WhatsApp","দেশ":"Country","বয়স":"Age","পেশা":"Occupation","ভর্তির তারিখ":"Admission date","ভর্তির অবস্থা":"Enrolment status","মোট প্রদেয়":"Total payable","দিয়েছে":"Paid","বাকি":"Due","পরীক্ষার নম্বর":"Exam marks","সার্টিফিকেট নং":"Certificate no.","সই / মন্তব্য":"Signature / note","PDF তৈরি হচ্ছে...":"Making the PDF...","PDF বানানো গেল না: ":"Couldn't make the PDF: ",
 "কর্মীদের কার্যকলাপ":"Staff activity","সারাংশ":"Summary","শেষ লগইন":"Last sign-in","শেষ দেখা গেছে":"Last seen","যেদিন অ্যাপ খুলেছে":"Days active","কাজের ঘণ্টা":"Working hours","কাজের দিন":"Working days","গড় প্রতি কাজের দিন":"Average per working day","যোগ / বদল / মোছা":"Adds / edits / deletes","দিনভিত্তিক হিসাব":"Day by day","প্রথম কাজ":"First activity","শেষ কাজ":"Last activity","কর্মী":"Staff","সময়":"Time","কী":"What","কোথায়":"Where","বিস্তারিত":"Details","সব ধরনের কাজ":"All kinds","শুধু যোগ / বদল / মোছা":"Only adds / edits / deletes","শুধু কাজ শুরু / শেষ":"Only work start / end","শুধু লগইন":"Only sign-ins","আজ":"Today","৭ দিন":"7 days","এই মাস":"This month","গত মাস":"Last month","সবাই":"Everyone","কাজ চলছে":"Working now","আজকের কাজ":"Today's work","কাজ শুরু করুন":"Start work","কাজ শেষ করুন":"End work","অন্য ডিভাইসে শুরু করা কাজ শেষ করুন":"End work started on another device","কাজ শুরু লেখা হয়েছে":"Work start recorded","কাজ শেষ লেখা হয়েছে":"Work end recorded","কাজ শুরু":"Work start","কাজ শেষ":"Work end","লগইন করেছে":"Signed in","অ্যাপ খুলেছে":"Opened the app","যোগ / বদল":"Added / edited","মুছেছে":"Deleted","ওয়েবসাইট বদল":"Website edit","PDF নামিয়েছে":"Downloaded PDF","কখনো না":"Never","এই পাতা শুধু অ্যাডমিন দেখতে পারেন।":"Only admin can see this page.","কাজ শুরু লিখতে ইন্টারনেট লাগবে। সংযোগ পেলে আবার চাপুন।":"Recording a work start needs internet. Press again once connected.","কাজ শেষ লিখতে ইন্টারনেট লাগবে। সংযোগ পেলে আবার চাপুন।":"Recording a work end needs internet. Press again once connected.","শেষ চাপা হয়নি":"End not pressed","শুরু ছাড়া শেষ":"End without start","প্রিভিউ দেখুন":"See preview","← বদলাতে ফিরে যান":"← Go back to change","PDF সেভ হয়েছে":"PDF saved","আড়াআড়ি":"landscape","লম্বালম্বি":"portrait"});


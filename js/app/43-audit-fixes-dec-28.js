/* ===== Audit fixes, Dec 28: website orders, admin-only money actions, history, leaving staff, role loss ===== */
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({
"ওয়েবসাইটের ভর্তি":"Website admissions","ওয়েবসাইট থেকে আসা ভর্তি ও পেমেন্ট":"Admissions and payments from the website","নতুন":"New","যোগাযোগ হয়েছে":"Contacted","ভর্তি হয়েছে":"Enrolled","বাতিল":"Cancelled","সব":"All",
"অর্ডার নং":"Order no","তারিখ":"Date","নাম":"Name","হোয়াটসঅ্যাপ":"WhatsApp","কোর্স":"Course","টাকা":"Amount","পেমেন্ট":"Payment","অবস্থা":"Status",
"যাচাই করে ভর্তি করুন":"Check and enrol","যোগাযোগ হয়েছে চিহ্ন দিন":"Mark contacted","বাতিল করুন":"Cancel it","হোয়াটসঅ্যাপে লিখুন":"Write on WhatsApp",
"এই পাতা দেখতে অনলাইনে লগইন থাকতে হবে।":"You need to be signed in online to see this page.","ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।":"No internet. Try again when you're connected.",
"এখনো ওয়েবসাইট থেকে কোনো ভর্তি আসেনি।":"No admissions from the website yet.","তালিকা আনা গেল না: ":"Couldn't load the list: ",
"ওয়েবসাইটে কেউ ভর্তি ফর্ম পূরণ করলে বা bKash/Nagad-এ টাকা পাঠিয়ে ট্রানজেকশন আইডি দিলে সেটা এখানে আসে। bKash/Nagad অ্যাপে টাকা এসেছে কিনা মিলিয়ে তারপর ভর্তি করুন।":"When someone fills the admission form on the website, or sends money by bKash/Nagad and gives the transaction ID, it comes here. Check in the bKash/Nagad app that the money arrived, then enrol them.",
"ভর্তি — ":"Enrol — ","কোন ব্যাচে ভর্তি হবে":"Which batch","শিক্ষার্থী":"Student","নতুন শিক্ষার্থী হিসেবে যোগ হবে":"Will be added as a new student","আগের শিক্ষার্থী":"Existing student",
"টাকা কি bKash/Nagad অ্যাপে এসেছে?":"Has the money arrived in the bKash/Nagad app?","হ্যাঁ, মিলিয়ে দেখেছি":"Yes, I checked","এখনো দেখিনি, শুধু ভর্তি করুন":"Not checked yet, only enrol",
"ব্যাচ বেছে নিন।":"Choose a batch.","ভর্তি হয়েছে। এখন পেমেন্টের রিসিপ্ট বানান।":"Enrolled. Now make the payment receipt.","ভর্তি হয়েছে":"Enrolled",
"কেন বাতিল করছেন?":"Why are you cancelling it?","বাতিল হয়েছে":"Cancelled","সেভ হয়েছে":"Saved","বদলানো গেল না":"Couldn't change it",
"শিক্ষার্থী আগেই এই ব্যাচে ভর্তি আছে। শুধু পেমেন্ট নিন।":"The student is already in this batch. Just take the payment.",
"পেমেন্ট":"Payment","ট্রানজেকশন আইডি":"Transaction ID","যে নম্বর থেকে":"From number","মাধ্যম":"Method","যোগাযোগ করে পেমেন্ট":"Pay after contact","ঠিকানা":"Address","নোট":"Note","কর্মীর নোট":"Staff note",
"টাকার হিসাব শুধু অ্যাডমিন মুছতে পারেন। ভুল হলে এডিট বা রিফান্ড করুন, অথবা অ্যাডমিনকে বলুন।":"Only admin can delete money records. If it's wrong, edit it or record a refund, or ask the admin.",
"অনুমোদন শুধু অ্যাডমিন দিতে পারেন।":"Only admin can approve.","ইতিহাস":"History","বদলের ইতিহাস":"Change history","কোনো বদলের ইতিহাস নেই।":"No change history.","তৈরি":"Created","বদল":"Changed","মোছা":"Deleted","কে":"Who","কী বদলেছে":"What changed","আগে":"Before","পরে":"After",
"ইতিহাস রাখা শুরু হয়েছে ২৮ ডিসেম্বর ২০২৬ থেকে।":"History is kept from 28 December 2026.",
"এই কর্মীর অনলাইন অ্যাকাউন্টও বন্ধ করবেন?":"Also close this staff member's online account?","অ্যাকাউন্ট বন্ধ হলে তিনি আর অ্যাপে ঢুকতে পারবেন না, আর তাঁর ডিভাইসের তথ্য মুছে যাবে। পরে চাইলে আবার ভূমিকা দিয়ে চালু করা যায়।":"Once closed, they can't sign in to the app, and the data on their device is removed. You can turn it on again later by giving a role.",
"অ্যাকাউন্ট বন্ধ হয়েছে":"Account closed","অ্যাকাউন্ট বন্ধ করা গেল না":"Couldn't close the account",
"এই অ্যাকাউন্টের ভূমিকা বদলে গেছে, তাই এই ডিভাইসের তথ্য মুছে দেওয়া হয়েছে। পরিচালকের সাথে যোগাযোগ করুন।":"This account's role changed, so the data on this device was removed. Contact the director.",
"টি রেকর্ডে অন্য কেউ একই সময়ে বদল করেছিলেন। আপনার বদল রাখা হয়েছে, আগেরটা ইতিহাসে আছে।":" records were changed by someone else at the same time. Your change was kept; the earlier one is in the history.",
"অনলাইন দৈনিক ব্যাকআপ":"Daily online backup","প্রতিদিন রাত ১২:৩০-এ (মিসর সময়) সব তথ্যের একটা কপি অনলাইনে রাখা হয়, শেষ ৩০ দিনের কপি থাকে।":"Every night at 12:30 (Egypt time) a copy of all data is kept online; the last 30 days are kept.",
"শেষ কপি":"Last copy","কপি আছে":"Copies kept","দিনের":"days",
"ওয়েবসাইটের দাম আর ব্যাচের ফি আলাদা:":"Website price and batch fee differ:","ওয়েবসাইট":"Website","ব্যাচ":"Batch",
"শুধু অ্যাডমিন":"Admin only","অনুদান হিসেবে লিখুন":"Record as donation","অনুদান":"Donation","লেখা হয়েছে":"Recorded","অনুদান লেখা হয়েছে":"Donation recorded","ওয়েবসাইটের অনুদান":"Website donation","ওয়েবসাইটের ভর্তি":"Website admission"});

const isAdm=()=>hubRole()==='admin';
const MONEY_COLS=['payments','donations','ledger','payroll','transfers','pdist'];
/* money records: only admin deletes (the server keeps the same rule) */
const _delMoney=del;del=function(c,id){if(hubOn()&&!isAdm()&&MONEY_COLS.includes(c)){alert(T('টাকার হিসাব শুধু অ্যাডমিন মুছতে পারেন। ভুল হলে এডিট বা রিফান্ড করুন, অথবা অ্যাডমিনকে বলুন।'));return}return _delMoney(c,id)};

/* ---- change history (admin) ---- */
async function recHistory(c,id,title){if(!hubOn()||!HS||!isAdm())return;if(!navigator.onLine){toast(T('ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।'));return}
 let rows=[],acc=[];try{rows=await hubReq('/rest/v1/hub_history?select=at,by,op,old_data,new_data,old_deleted,new_deleted&collection=eq.'+encodeURIComponent(c)+'&rid=eq.'+encodeURIComponent(id)+'&order=at.desc&limit=100');acc=await hubRpc('hub_accounts')}catch(e){toast(T('তালিকা আনা গেল না: ')+e.message);return}
 const who=u=>{const a=(acc||[]).find(x=>x.id===u);return a?(a.full_name||a.email):'—'};
 const skip=new Set(['updatedAt','createdAt','_srv']);const show=v=>v==null||v===''?'—':typeof v==='object'?JSON.stringify(v).slice(0,80):String(v).slice(0,80);
 const diff=r=>{if(r.op==='insert')return T('তৈরি');if(r.op==='delete')return T('মোছা');const a=r.old_data||{},b=r.new_data||{};const ks=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!skip.has(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k]));
  return ks.length?h('div',null,...ks.slice(0,8).map(k=>h('div',{class:'small'},h('b',{text:k+': '}),h('span',{style:'color:var(--bad);text-decoration:line-through',text:show(a[k])}),' → ',h('span',{style:'color:var(--ok)',text:show(b[k])})))):T('বদল')};
 const box=h('div',null,h('p',{class:'muted small',style:'margin-top:0',text:T('ইতিহাস রাখা শুরু হয়েছে ২৮ ডিসেম্বর ২০২৬ থেকে।')}),
  table([{t:'তারিখ',v:r=>actDay(r.at)+' '+actTime(r.at)},{t:'কে',v:r=>who(r.by)},{t:'কী বদলেছে',v:diff}],rows,'কোনো বদলের ইতিহাস নেই।'));
 infoDialog(T('বদলের ইতিহাস')+(title?' — '+title:''),box,[],true)}

/* ---- leaving staff: offer to close the online account ---- */
const _staffFormA=staffForm;staffForm=function(m){const before=m&&m.id?m.status:null;_staffFormA(m);
 if(!hubOn()||!HS||!isAdm()||!m||!m.id)return;const foot=$('dlgFoot');const save=foot&&[...foot.querySelectorAll('.btn')].pop();if(!save)return;
 save.addEventListener('click',()=>setTimeout(async()=>{const now=get('staff',m.id);if(!now||now.active!==false||before===now.status)return;
  let acc=[];try{acc=await hubRpc('hub_accounts')}catch(e){return}const a=acc.find(x=>x.staff_id===m.id&&x.role!=='student');if(!a)return;
  if(await askBox(T('এই কর্মীর অনলাইন অ্যাকাউন্টও বন্ধ করবেন?')+'\n'+a.email+'\n\n'+T('অ্যাকাউন্ট বন্ধ হলে তিনি আর অ্যাপে ঢুকতে পারবেন না, আর তাঁর ডিভাইসের তথ্য মুছে যাবে। পরে চাইলে আবার ভূমিকা দিয়ে চালু করা যায়।'))){
   try{await hubRpc('hub_set_role',{account:a.id,new_role:'student',link_staff:m.id});toast(T('অ্যাকাউন্ট বন্ধ হয়েছে'))}catch(e){toast(T('অ্যাকাউন্ট বন্ধ করা গেল না'))}}},400),{capture:false})};

/* ---- role taken away: clear this device ---- */
function hubLost(){const was=HME&&HME.role;if(was!=='admin'){const keep={};HUB_SKIP_SET.forEach(k=>keep[k]=DB.settings[k]);DB=emptyDB();Object.assign(DB.settings,keep);hubLS('user',null)}
 HS=null;HME=null;hubLS('session',null);hubLS('me',null);persist();hubLoginScreen(T('এই অ্যাকাউন্টের ভূমিকা বদলে গেছে, তাই এই ডিভাইসের তথ্য মুছে দেওয়া হয়েছে। পরিচালকের সাথে যোগাযোগ করুন।'))}
let hubRoleAt=0;
async function hubRoleCheck(force){if(!hubOn()||!HS||!navigator.onLine)return;if(!force&&Date.now()-hubRoleAt<5*60e3)return;hubRoleAt=Date.now();
 try{const m=((await hubRpc('hub_me'))||[])[0];if(!m||!['admin','office','accountant','teacher'].includes(m.role)){hubLost();return}
  if(JSON.stringify(m)!==JSON.stringify(HME)){HME=m;hubLS('me',m);applyRole();buildNav&&buildNav();refresh()}}catch(e){}}

/* ---- daily online backup, shown to admin on the backup page ---- */
(()=>{const o=VIEWS.sync;if(!o)return;VIEWS.sync=function(root){o(root);if(!hubOn()||!HS||!isAdm())return;
 const p=h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:T('অনলাইন দৈনিক ব্যাকআপ')}),h('p',{class:'muted small',style:'margin-top:0',text:T('প্রতিদিন রাত ১২:৩০-এ (মিসর সময়) সব তথ্যের একটা কপি অনলাইনে রাখা হয়, শেষ ৩০ দিনের কপি থাকে।')}));root.prepend(p);
 hubReq('/rest/v1/hub_backup?select=day&collection=eq.settings&order=day.desc&limit=31').then(r=>{if(!r||!r.length)return;p.append(h('div',{class:'kv2'},h('span',{text:T('শেষ কপি')}),h('span',{text:fmtDate(r[0].day)}),h('span',{text:T('কপি আছে')}),h('span',{text:bnd(r.length)+' '+T('দিনের')})))}).catch(()=>{})}})();

/* ---- website admissions and payments ---- */
const ordState={tab:'new',rows:null,at:0};
const ORD_ST={new:'নতুন',contacted:'যোগাযোগ হয়েছে',enrolled:'ভর্তি হয়েছে',rejected:'বাতিল'};
function ordDonate(o){const it=(o.items||[])[0]||{};const meth=methodOpts().find(x=>x[0].startsWith(String(o.pay_app||'').toLowerCase()+':'));
 donForm({donor:o.name&&o.name!=='—'?o.name:'',anon:!o.name||o.name==='—',mobile:o.pay_from||'',amount:num(o.amount_bdt),category:['zakat','sadaqah','general'].includes(it.type)?it.type:'general',method:meth?meth[0]:'',trx:o.trx||'',note:T('ওয়েবসাইটের অনুদান')+' '+o.no+(it.project?' · '+it.project:'')});
 const d=$('dlg');const done=async()=>{d.removeEventListener('close',done);if(all('donations').some(x=>(x.trx||'').toUpperCase()===String(o.trx||'').toUpperCase())){try{await ordPatch(o,{status:'enrolled',staff_note:T('অনুদান লেখা হয়েছে')});refresh()}catch(e){}}};d.addEventListener('close',done)}
const ordItems=o=>(o.items||[]).map(x=>x.name||x.id).filter(Boolean).join(', ');
async function ordLoad(){ordState.rows=await hubReq('/rest/v1/site_orders?select=*&order=created_at.desc&limit=300');ordState.at=Date.now();return ordState.rows}
async function ordPatch(o,patch){await hubReq('/rest/v1/site_orders?id=eq.'+o.id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:patch});Object.assign(o,patch)}
function ordFindStudent(o){const ph=String(o.phone||'').replace(/\D/g,'').slice(-10),em=String(o.email||'').trim().toLowerCase();
 return all('students').find(s=>(em&&String(s.email||'').trim().toLowerCase()===em)||(ph.length>=8&&[s.mobile,s.whatsapp].some(x=>String(x||'').replace(/\D/g,'').slice(-10)===ph)))}
function ordBatchGuess(o){const it=(o.items||[])[0]||{};const live=all('batches').filter(b=>!['completed','cancelled'].includes(b.status));
 const byCourse=it.ac?live.filter(b=>b.courseId===it.ac):[];if(byCourse.length)return (byCourse.find(b=>b.status==='open')||byCourse[0]).id;
 const nm=String(it.nameEn||it.name||'').toLowerCase();const c=nm&&all('courses').find(c=>[c.nameEn,c.nameBn].some(x=>x&&(nm.includes(String(x).toLowerCase())||String(x).toLowerCase().includes(nm))));
 const b=c&&live.find(b=>b.courseId===c.id);return b?b.id:''}
function ordEnroll(o){const found=ordFindStudent(o);const fields=[{info:o.no+' · '+o.name+' · '+o.phone+(o.trx?' · '+(o.pay_app||'')+' '+o.trx:'')},
 {k:'batchId',l:'কোন ব্যাচে ভর্তি হবে',type:'select',opts:()=>[['','—']].concat(batchOpts()),full:true},
 {info:found?T('আগের শিক্ষার্থী')+': '+(found.nameEn||found.nameBn)+' · '+found.sid:T('নতুন শিক্ষার্থী হিসেবে যোগ হবে')}];
 if(o.method==='manual')fields.push({k:'checked',l:'টাকা কি bKash/Nagad অ্যাপে এসেছে?',type:'radio',opts:[['yes','হ্যাঁ, মিলিয়ে দেখেছি'],['no','এখনো দেখিনি, শুধু ভর্তি করুন']],full:true});
 formDialog({title:T('ভর্তি — ')+o.name,fields,values:{batchId:ordBatchGuess(o),checked:'yes'},saveText:'যাচাই করে ভর্তি করুন',onSave:async v=>{if(!v.batchId)return T('ব্যাচ বেছে নিন।');if(!ordCapOk.has(o)&&!all('enrollments').some(x=>x.batchId===v.batchId&&found&&x.studentId===found.id)){const cap=batchFull(v.batchId);if(cap){ordCapOk.add(o);return T('এই ব্যাচের আসন পূর্ণ')+' ('+bnd(cap)+'). '+T('তবুও ভর্তি করতে আবার সেভ চাপুন।')}}const waitRc=o.method==='manual'&&v.checked==='yes'&&num(o.amount_bdt)>0;
  let st=found;if(!st){const n=nextSid();st=put('students',{sid:n.sid,nameEn:o.name,mobile:o.phone,whatsapp:o.phone,email:o.email||'',gender:o.who==='sis'?'f':o.who==='bro'?'m':'',country:o.country||'',address:o.address||'',joined:today(),note:T('ওয়েবসাইটের ভর্তি')+' '+o.no});
   DB.settings.nextStudent=Math.max(num(S().nextStudent),n.n+1);save()}
  let e=all('enrollments').find(x=>x.studentId===st.id&&x.batchId===v.batchId);const had=!!e;
  if(!e)e=put('enrollments',{studentId:st.id,batchId:v.batchId,sc:'none',disc:[],status:'active',date:today(),plan:o.plan==='two'?'২ কিস্তি (ওয়েবসাইট)':''});
  try{await ordPatch(o,{status:waitRc?'contacted':'enrolled',staff_note:(o.staff_note?o.staff_note+'\n':'')+st.sid+(o.method==='manual'?(v.checked==='yes'?' · টাকা মিলেছে':' · টাকা মেলানো বাকি'):'')})}catch(err){return T('বদলানো গেল না')+': '+err.message}
  if(waitRc)ordPending={o,enr:e.id};closeDlg();toast(T(had?'শিক্ষার্থী আগেই এই ব্যাচে ভর্তি আছে। শুধু পেমেন্ট নিন।':'ভর্তি হয়েছে। এখন পেমেন্টের রিসিপ্ট বানান।'));
  if(o.method==='manual'&&v.checked==='yes'&&num(o.amount_bdt)>0){payState.batch=v.batchId;payState.enr=e.id;go('pay');setTimeout(()=>{const r=$('v_pay');if(!r)return;const ins=[...r.querySelectorAll('input')];
   const amt=ins.find(i=>i.type==='number');if(amt){amt.value=num(o.amount_bdt);amt.dispatchEvent(new Event('input',{bubbles:true}))}
   const trx=ins.find(i=>/8N7A6B5C4D/.test(i.placeholder||''));if(trx){trx.value=o.trx||'';trx.dispatchEvent(new Event('input',{bubbles:true}))}
   const ms=[...r.querySelectorAll('select')].find(s=>[...s.options].some(op=>/^(bkash|nagad):/.test(op.value)));if(ms){const want=String(o.pay_app||'').toLowerCase()+':';const op=[...ms.options].find(op=>op.value.startsWith(want));if(op){ms.value=op.value;ms.dispatchEvent(new Event('change',{bubbles:true}))}}},350)}
  else refresh();return false}})}
VIEWS.orders=function(root){clear(root);root.append(h('div',{class:'tbar'},h('h2',{class:'grow',style:'margin:0',text:T('ওয়েবসাইট থেকে আসা ভর্তি ও পেমেন্ট')}),btn('↻',()=>{ordState.rows=null;refresh()},'ghost')),
 h('p',{class:'muted small',text:T('ওয়েবসাইটে কেউ ভর্তি ফর্ম পূরণ করলে বা bKash/Nagad-এ টাকা পাঠিয়ে ট্রানজেকশন আইডি দিলে সেটা এখানে আসে। bKash/Nagad অ্যাপে টাকা এসেছে কিনা মিলিয়ে তারপর ভর্তি করুন।')}));
 if(!hubOn()||!HS){root.append(h('p',{class:'err',text:T('এই পাতা দেখতে অনলাইনে লগইন থাকতে হবে।')}));return}
 const out=h('div',{class:'panel'},h('p',{class:'muted',text:T('লোড হচ্ছে...')}));root.append(out);
 const draw=rows=>{clear(out);const cnt=k=>rows.filter(o=>k==='all'||o.status===k).length;
  out.append(h('div',{class:'btns',style:'margin-bottom:10px'},...[['new','নতুন'],['contacted','যোগাযোগ হয়েছে'],['enrolled','ভর্তি হয়েছে'],['rejected','বাতিল'],['all','সব']].map(([k,t0])=>btn(T(t0)+' ('+bnd(cnt(k))+')',()=>{ordState.tab=k;draw(rows)},ordState.tab===k?'':'ghost'))));
  const list=rows.filter(o=>ordState.tab==='all'||o.status===ordState.tab);
  out.append(table([{t:'অর্ডার নং',v:o=>h('span',null,h('b',{text:o.no}),h('div',{class:'muted small',text:actDay(o.created_at)+' '+actTime(o.created_at)}))},
   {t:'নাম',v:o=>h('span',null,h('b',{text:o.name}),h('div',{class:'small'},h('a',{href:'https://wa.me/'+String(o.phone).replace(/\D/g,''),target:'_blank',rel:'noopener',text:o.phone})),o.email?h('div',{class:'muted small',text:o.email}):null)},
   {t:'কোর্স',v:o=>h('span',null,o.kind==='donation'?h('span',{class:'tag gold',text:T('অনুদান')}):null,o.kind==='donation'?' '+(((o.items||[])[0]||{}).project||''):ordItems(o),o.address?h('div',{class:'muted small',text:T('ঠিকানা')+': '+o.address}):null,o.note?h('div',{class:'muted small',text:T('নোট')+': '+o.note}):null)},
   {t:'পেমেন্ট',v:o=>o.method==='manual'?h('span',null,h('b',{text:tk(o.amount_bdt)}),o.price_ok===false?h('div',null,h('span',{class:'tag bad',text:T('দাম মেলেনি')})):null,h('div',{class:'small',text:(o.pay_app||'')+' · '+(o.pay_from||'')}),h('div',{class:'small',style:'font-family:monospace',text:o.trx||''})):h('span',{class:'tag',text:T('যোগাযোগ করে পেমেন্ট')})},
   {t:'অবস্থা',v:o=>h('span',null,h('span',{class:'tag '+(o.status==='new'?'warn':o.status==='enrolled'?'ok':o.status==='rejected'?'bad':''),text:T(o.kind==='donation'&&o.status==='enrolled'?'লেখা হয়েছে':ORD_ST[o.status]||o.status)}),o.staff_note?h('div',{class:'muted small',text:o.staff_note}):null)},
   {t:'',cls:'act',v:o=>h('span',null,o.status!=='enrolled'&&o.status!=='rejected'?(o.kind==='donation'?btn('অনুদান হিসেবে লিখুন',()=>ordDonate(o),'gold'):btn('যাচাই করে ভর্তি করুন',()=>ordEnroll(o),'gold')):null,o.status==='new'?btn('যোগাযোগ হয়েছে চিহ্ন দিন',async()=>{try{await ordPatch(o,{status:'contacted'});draw(rows)}catch(e){toast(T('বদলানো গেল না'))}}):null,
     o.status!=='enrolled'&&o.status!=='rejected'?btn('বাতিল করুন',async()=>{const why=await askFrom('prompt',T('কেন বাতিল করছেন?'),'');if(why==null)return;try{await ordPatch(o,{status:'rejected',staff_note:String(why).slice(0,900)});toast(T('বাতিল হয়েছে'));draw(rows)}catch(e){toast(T('বদলানো গেল না'))}},'bad'):null)}],list,'এখনো ওয়েবসাইট থেকে কোনো ভর্তি আসেনি।'))};
 if(ordState.rows&&Date.now()-ordState.at<60e3){draw(ordState.rows);return}
 if(!navigator.onLine){clear(out).append(h('p',{class:'err',text:T('ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।')}));return}
 ordLoad().then(draw).catch(e=>{clear(out).append(h('p',{class:'err',text:T('তালিকা আনা গেল না: ')+e.message}))})};
NAV.forEach(g=>{const i=g[1].findIndex(x=>x[0]==='pay');if(i>=0)g[1].splice(i,0,['orders','🛒','ওয়েবসাইটের ভর্তি'])});NAV_T.orders='ওয়েবসাইটের ভর্তি';
ROLE_VIEWS.office.push('orders');ROLE_VIEWS.accountant.push('orders');
/* new-order count beside the menu item, checked every 3 minutes */
let ordCount=0;const _navCountO=navCount;navCount=function(k){return k==='orders'?ordCount:_navCountO(k)};
async function ordBadge(){if(!hubOn()||!HS||!navigator.onLine||!viewAllowed('orders'))return;try{const r=await hubReq('/rest/v1/site_orders?select=id&status=eq.new&limit=99');if(r.length!==ordCount){ordCount=r.length;buildNav()}}catch(e){}}
setInterval(ordBadge,180e3);setTimeout(ordBadge,6000);
/* ---- sync helpers: same content check and clash count ---- */
function hubCanon(v){if(Array.isArray(v))return v.map(hubCanon);if(v&&typeof v==='object'){const o={};Object.keys(v).sort().forEach(k=>{if(k!=='updatedAt'&&k!=='_srv'&&k!=='id')o[k]=hubCanon(v[k])});return o}return v}
function hubSame(a,b){try{return JSON.stringify(hubCanon(a))===JSON.stringify(hubCanon(b))}catch(e){return false}}
async function hubClashes(rows){const me=HS&&HS.user&&HS.user.id;const by={};
 rows.forEach(r=>{if(r.collection==='settings')return;const loc=(DB[r.collection]||[]).find(x=>x.id===r.id);if(loc&&loc._srv)(by[r.collection]=by[r.collection]||[]).push([r.id,loc._srv])});
 let n=0;for(const c of Object.keys(by)){for(let i=0;i<by[c].length;i+=60){const part=by[c].slice(i,i+60);
  const q='/rest/v1/hub_records?select=id,server_at,updated_by&collection=eq.'+encodeURIComponent(c)+'&id=in.('+part.map(x=>'"'+encodeURIComponent(x[0])+'"').join(',')+')';
  const got=await hubReq(q);got.forEach(g=>{const p=part.find(x=>x[0]===g.id);if(p&&String(g.server_at)>String(p[1])&&g.updated_by&&g.updated_by!==me)n++})}}
 return n}

/* course builder: show when the website price and the linked batch fee differ */
(()=>{const o=cbPubPanel;cbPubPanel=function(r,compact){const box=o(r,compact);try{if(r.courseId&&r.bdt!==''&&r.bdt!=null){const bs=all('batches').filter(b=>b.courseId===r.courseId&&!['completed','cancelled'].includes(b.status)&&num(b.fee)>0&&num(b.fee)!==num(r.bdt));
 if(bs.length)box.prepend(h('p',{class:'note warn',style:'margin-top:0'},T('ওয়েবসাইটের দাম আর ব্যাচের ফি আলাদা:')+' '+T('ওয়েবসাইট')+' '+tk(r.bdt)+' · '+bs.map(b=>T('ব্যাচ')+' '+batchName(b)+' '+tk(b.fee)).join(', ')))}}catch(e){}return box}})();


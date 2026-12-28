/* ================= second audit fixes (Dec 28): salaries, safe deletes, refunds, duplicates, seats, certificates, sync ================= */
COLS.push('staffpay');COL_BN.staffpay='বেতনের তথ্য';
const SPAY_K=['basic','allowance','bank'];
const spay=m=>{if(!m)return m;const p=(DB.staffpay||[]).find(x=>x.id==='pay_'+m.id&&!x.deleted)||{};const o=Object.assign({},m);SPAY_K.forEach(k=>{if(p[k]!=null&&p[k]!=='')o[k]=p[k]});return o};
let ordPending=null;
const canPay=()=>!hubOn()||hubRole()==='admin'||hubRole()==='accountant';
/* salary fields are kept in their own record (staffpay), which office staff and teachers cannot read */
(()=>{const _p=put;put=function(c,rec){
 if(c==='staff'&&rec&&SPAY_K.some(k=>k in rec)){const pay={};SPAY_K.forEach(k=>{if(k in rec){pay[k]=rec[k];delete rec[k]}});const r0=_p('staff',rec);
  if(canPay()){const ex=(DB.staffpay||[]).find(x=>x.id==='pay_'+r0.id);_p('staffpay',Object.assign(ex?Object.assign({},ex):{id:'pay_'+r0.id},{staffId:r0.id,deleted:false},pay))}return r0}
 if(c==='payments'&&rec&&!rec.id&&ordPending&&rec.enrollmentId===ordPending.enr&&num(rec.amount)>0){const po=ordPending;ordPending=null;rec.orderNo=po.o.no;const r0=_p(c,rec);
  ordPatch(po.o,{status:'enrolled',staff_note:(po.o.staff_note?po.o.staff_note+'\n':'')+T('রিসিপ্ট')+' '+r0.receiptNo}).then(()=>{ordState.rows=null}).catch(()=>toast(T('ওয়েবসাইটের অর্ডারটা “ভর্তি হয়েছে” করা গেল না, পরে নিজে করে দিন।')));return r0}
 return _p(c,rec)}})();
function spayMigrate(){if(!canPay())return;all('staff').forEach(m=>{if(SPAY_K.some(k=>k in m))put('staff',Object.assign({},m))})}

/* ---- deletes that would leave broken records ---- */
(()=>{const _d=del;del=function(c,id){
 if(c==='payments'&&all('payments').some(p=>p.refundOf===id)){alert(T('এই পেমেন্টের রিফান্ড আছে। আগে রিফান্ডটা মুছুন।'));return}
 if(c==='staff'&&!del._ok){
  const busy=all('batches').some(b=>b.teacherId===id&&!['completed','cancelled'].includes(b.status))||all('payroll').some(r=>r.staffId===id&&r.status!=='cancelled');
  if(busy){alert(T('এই কর্মী কোনো চালু ব্যাচের শিক্ষক বা বেতন শিটে আছেন। মুছে না ফেলে অবস্থা “আর্কাইভ” করে দিন।'));return}
  if(hubOn()&&HS){if(!navigator.onLine){alert(T('কর্মী মুছতে ইন্টারনেট লাগবে, যাতে তাঁর লগইনও বন্ধ করা যায়।'));return}
   (async()=>{try{const acc=(await hubRpc('hub_accounts'))||[];const a=acc.find(x=>x.staff_id===id&&x.role!=='student');
     if(a){if(!await askBox(T('এই কর্মীর একটা লগইন অ্যাকাউন্ট আছে')+' ('+a.email+'). '+T('অ্যাকাউন্টটা বন্ধ করে কর্মীকে মুছবেন?')))return;
      await hubRpc('hub_set_role',{account:a.id,new_role:'student',link_staff:null});hubLogQ('account-close','accounts',a.email)}
     del._ok=1;try{_d('staff',id);const p=(DB.staffpay||[]).find(x=>x.id==='pay_'+id&&!x.deleted);if(p)_d('staffpay',p.id)}finally{del._ok=0}refresh();toast(T('মুছে ফেলা হয়েছে'))}
    catch(e){alert(T('মোছা গেল না')+': '+e.message)}})();return}}
 return _d(c,id)}})();

/* ---- refunds and hand-written certificates: admin only ---- */
(()=>{const _r=refundDlg;refundDlg=function(p){if(hubOn()&&HS&&hubRole()!=='admin'){alert(T('রিফান্ড শুধু অ্যাডমিন দিতে পারেন। অ্যাডমিনকে জানান।'));return}return _r(p)};
 const _m=manualCertForm;manualCertForm=function(x){if(!x&&hubOn()&&HS&&hubRole()!=='admin'){alert(T('হাতে লেখা সার্টিফিকেট শুধু অ্যাডমিন দিতে পারেন।'));return}return _m(x)}})();

/* ---- duplicates and seats ---- */
const stuDupOk=new WeakSet(),enrCapOk=new WeakSet(),ordCapOk=new WeakSet();
function stuDup(v,selfId){const d=ordFindStudent({phone:v.mobile||v.whatsapp||'',email:v.email||''});return d&&d.id!==selfId?d:null}
function batchFull(bid){const b=get('batches',bid);const cap=num(b&&b.seats);return cap>0&&enrollsOfBatch(bid).filter(x=>x.status!=='dropped').length>=cap?cap:0}

/* ---- certificates: one score, optional attendance and dues rules, numbers that cannot be guessed ---- */
(()=>{const _s=scorePct;scorePct=function(e,b){const p=_s(e,b);if(p!=null)return p;try{return resultOf(e).pct}catch(x){return null}}})();
function certElig(e,b){const p=scorePct(e,b);if(p==null||p<(num(b.passPct)||70))return false;
 if(num(b.certMinAtt)>0){const a=attSummary(e);if(a.pct==null||a.pct<num(b.certMinAtt))return false}
 if(b.certNoDues&&feeCalc(e).due>0)return false;return true}
function certRand(){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';const u=new Uint8Array(4);(window.crypto||{}).getRandomValues?crypto.getRandomValues(u):u.forEach((_,i)=>u[i]=Math.random()*256);return [...u].map(x=>A[x%A.length]).join('')}
function certBaseUsed(used,base){for(const x of used){if(x===base||String(x).startsWith(base+'-'))return true}return false}
nextManCert=function(){const pre=S().mcPrefix||'DOA-MC-';const u=new Set(all('enrollments').map(e=>e.certNo).concat(all('issued').map(x=>x.no)).filter(Boolean));let n=1;while(certBaseUsed(u,pre+pad(n,4)))n++;return pre+pad(n,4)+'-'+certRand()};

/* ---- website course editor: link a website course to an app course ---- */
(()=>{const _e=siteEditor;siteEditor=function(col,d){if(col!=='courses')return _e(col,d);const ac=(d&&d.ac)||'';const d2=Object.assign({},d);delete d2.ac;const ed=_e(col,d2);
 const sel=h('select');[['',T('— অ্যাপের কোনো কোর্সের সাথে যুক্ত নয় —')]].concat(all('courses').map(c=>[c.id,c.nameBn||c.nameEn])).forEach(([v,t])=>sel.append(h('option',{value:v,text:t})));sel.value=ac;
 ed.node.prepend(h('div',{class:'note blue'},edField(T('অ্যাপের কোর্স (ওয়েবসাইটের ভর্তি এই কোর্সের ব্যাচে যাবে)'),sel,true),h('p',{class:'muted small',style:'margin:6px 0 0',text:T('“আসল কোর্স” টিক দিলে তবেই ওয়েবসাইটে bKash/Nagad-এ টাকা নিয়ে ভর্তি চালু হয়। টিক না থাকলে শুধু ভর্তির অনুরোধ নেওয়া হয়।')})));
 return {node:ed.node,get:()=>{const o=ed.get();if(sel.value)o.ac=sel.value;else delete o.ac;return o}}};
 KEY_BN.real='আসল কোর্স বা বই (নমুনা লেবেল সরবে, bKash/Nagad-এ ভর্তি চালু হবে)';
 const _c=cbSiteData;cbSiteData=function(r){return Object.assign(_c(r),{real:true})}})();

/* ---- sync: a refused record no longer stops the rest; clashing numbers get this device's tag ---- */
function devTag(){return String(DB.deviceId||'X').replace(/[^a-z0-9]/gi,'').toUpperCase().slice(-3)||'X'}
const HUB_WHY={refund_admin_only:'রিফান্ড শুধু অ্যাডমিন দিতে পারেন',refund_invalid:'রিফান্ড কোনো চালু পেমেন্টের সাথে মেলে না',refund_too_big:'রিফান্ড মূল পেমেন্টের চেয়ে বেশি',amount_invalid:'টাকার অঙ্ক ঠিক নয়',cert_admin_only:'হাতে লেখা সার্টিফিকেট শুধু অ্যাডমিন দিতে পারেন','teachers cannot add enrolments':'শিক্ষক ভর্তি যোগ করতে পারেন না'};
function hubWhy(m){m=String(m||'');for(const k in HUB_WHY)if(m.includes(k))return T(HUB_WHY[k]);if(/row-level|permission|policy/i.test(m))return T('এই বদলের অনুমতি নেই');if(/dup_/.test(m))return T('একই নম্বর আগেই আছে');return m.slice(0,120)}
let hubRenamed=[],hubNewRejects=0;
function hubFixRow(r,e){const m=String(e&&e.message||'');const key=m.startsWith('dup_sid')?'sid':m.startsWith('dup_receipt')?(r.collection==='donations'?'no':'receiptNo'):m.startsWith('dup_cert')?(r.collection==='issued'?'no':'certNo'):'';
 if(!key)return null;const loc=(DB[r.collection]||[]).find(x=>x.id===r.id);if(!loc||!loc[key])return null;const old=loc[key];const t=devTag();
 let nv=String(old).endsWith('-'+t)?old+'-'+certRand().slice(0,2):old+'-'+t;loc[key]=nv;loc.updatedAt=nowIso();save();hubRenamed.push([old,nv]);return recToRow(r.collection,loc)}
async function hubReject(r,e){DB.meta.hubRejected=DB.meta.hubRejected||{};const loc=(DB[r.collection]||[]).find(x=>x.id===r.id)||{};
 DB.meta.hubRejected[r.collection+'\u0001'+r.id]={c:r.collection,id:r.id,title:loc.name||loc.nameEn||loc.title||loc.receiptNo||loc.no||loc.sid||r.id,why:hubWhy(e&&e.message),at:nowIso(),data:r.data};hubNewRejects++;
 try{const got=await hubReq('/rest/v1/hub_records?select=collection,id,data,deleted,updated_at,server_at&collection=eq.'+encodeURIComponent(r.collection)+'&id=eq.'+encodeURIComponent(r.id));const i=DB[r.collection].findIndex(x=>x.id===r.id);
  if(got&&got[0]){const g=got[0];const rec=Object.assign({},g.data||{},{id:g.id,updatedAt:g.updated_at,_srv:g.server_at});if(g.deleted)rec.deleted=true;if(i<0)DB[r.collection].push(rec);else DB[r.collection][i]=rec}
  else if(i>=0)DB[r.collection].splice(i,1)}catch(x){}}
async function hubPush(rows){let sent=0;const url='/rest/v1/hub_records?on_conflict=collection,id',H={Prefer:'resolution=merge-duplicates,return=minimal'};const hard=e=>e.message==='401'||!e.status||e.status>=500;
 const one=r=>hubReq(url,{method:'POST',headers:H,body:[r]});
 for(let i=0;i<rows.length;i+=200){const part=rows.slice(i,i+200);
  try{await hubReq(url,{method:'POST',headers:H,body:part});sent+=part.length;continue}catch(e){if(hard(e))throw e}
  for(const r of part){try{await one(r);sent++}catch(e){if(hard(e))throw e;let err=e;const fx=hubFixRow(r,e);
    if(fx){try{await one(fx);sent++;continue}catch(e2){if(hard(e2))throw e2;err=e2}}await hubReject(r,err)}}}
 if(hubRenamed.length){toast(T('অন্য ডিভাইসে একই নম্বর থাকায় বদলানো হয়েছে')+': '+hubRenamed.map(x=>x[0]+' → '+x[1]).join(', '));hubRenamed=[]}
 if(hubNewRejects){toast(bnd(hubNewRejects)+T('টি বদল সার্ভার নেয়নি। বিস্তারিত “ব্যাকআপ ও অনলাইন” পাতায়।'));hubNewRejects=0}
 return sent}
/* offline with the shared server on: new numbers carry this device's tag, so two devices never make the same one */
(()=>{const _n=nextSid;nextSid=function(){const r=_n();if(!(hubOn()&&HS&&!navigator.onLine))return r;const s=S();const used=new Set(all('students').map(x=>x.sid));const t=devTag();let n=r.n;const mk=k=>s.studentPrefix+pad(k,4)+'-'+t;
  while(used.has(mk(n))||used.has(s.studentPrefix+pad(n,4)))n++;return {sid:mk(n),n}};
 const _h=hubReserveRc;hubReserveRc=async function(no){if(hubOn()&&HS&&!navigator.onLine&&rcUni()&&no&&!String(no).endsWith('-'+devTag()))return no+'-'+devTag();return _h(no)}})();
/* records on this device that never reached the server (made before online sign-in) */
function hubUnsent(){const out=[];const d=DB.meta.hubDirty||{};COLS.forEach(c=>{if(!hubCanW(c)||!Array.isArray(DB[c]))return;DB[c].forEach(r=>{if(!r||r.deleted||r._srv||String(r.id).startsWith('seed_')||d[c+'\u0001'+r.id])return;out.push([c,r.id])})});return out}
(()=>{const _v=VIEWS.sync;VIEWS.sync=function(root){_v(root);if(!hubOn()||!HS)return;
 const un=hubUnsent();if(un.length){const by={};un.forEach(([c])=>by[c]=(by[c]||0)+1);
  root.prepend(h('div',{class:'panel',style:'border-color:var(--gold)'},h('h3',{style:'margin-top:0',text:T('এই ডিভাইসের তথ্য এখনো অনলাইনে যায়নি')}),
   h('p',{class:'muted',text:bnd(un.length)+T('টি রেকর্ড শুধু এই ডিভাইসে আছে')+' ('+Object.keys(by).map(c=>(COL_BN[c]||c)+' '+bnd(by[c])).join(', ')+'). '+T('অনলাইনে পাঠালে অন্য কর্মীরা দেখবেন আর রাতের ব্যাকআপে থাকবে।')}),
   h('div',{class:'btns'},btn(T('সব অনলাইনে পাঠান'),async()=>{un.forEach(([c,id])=>hubMark(c,id));await hubSync();refresh()},'gold'))))}
 const rj=Object.values(DB.meta.hubRejected||{});if(rj.length)root.prepend(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:T('যে বদলগুলো সার্ভার নেয়নি')}),
  table([{t:'ধরন',v:x=>COL_BN[x.c]||x.c},{t:'কী',v:x=>String(x.title||'')},{t:'কারণ',v:x=>x.why},{t:'কখন',v:x=>relTime(x.at)}],rj.slice(-50).reverse(),''),
  h('p',{class:'muted small',text:T('সার্ভারে যা ছিল, এই ডিভাইসে সেটাই ফিরিয়ে আনা হয়েছে। দরকার হলে ঠিক মানুষ দিয়ে আবার করুন।')}),
  h('div',{class:'btns'},btn(T('তালিকা মুছুন'),()=>{DB.meta.hubRejected={};save();refresh()},'ghost'))))}})();
(()=>{const _v=VIEWS.dash;VIEWS.dash=function(root){_v(root);try{if(hubOn()&&HS&&hubRole()==='admin'){const n=hubUnsent().length;if(n)root.prepend(h('div',{class:'note warn'},bnd(n)+T('টি রেকর্ড শুধু এই ডিভাইসে আছে, অনলাইনে যায়নি।')+' ',btn(T('দেখুন'),()=>go('sync'),'ghost')))}}catch(e){}}})();
(()=>{for(const v of ['staff','payroll']){const _v=VIEWS[v];VIEWS[v]=function(root){spayMigrate();return _v(root)}}})();

(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({
 'রিসিপ্ট':'Receipt','বেতনের তথ্য':'Pay details','ওয়েবসাইটের অর্ডারটা “ভর্তি হয়েছে” করা গেল না, পরে নিজে করে দিন।':'Could not mark the website order as enrolled; please do it yourself later.',
 'এই পেমেন্টের রিফান্ড আছে। আগে রিফান্ডটা মুছুন।':'This payment has a refund. Delete the refund first.',
 'এই কর্মী কোনো চালু ব্যাচের শিক্ষক বা বেতন শিটে আছেন। মুছে না ফেলে অবস্থা “আর্কাইভ” করে দিন।':'This person teaches a running batch or is on a salary sheet. Set their status to “Archived” instead of deleting.',
 'কর্মী মুছতে ইন্টারনেট লাগবে, যাতে তাঁর লগইনও বন্ধ করা যায়।':'Deleting a staff member needs the internet, so their login can be closed too.',
 'এই কর্মীর একটা লগইন অ্যাকাউন্ট আছে':'This staff member has a login account','অ্যাকাউন্টটা বন্ধ করে কর্মীকে মুছবেন?':'Close the account and delete the staff member?',
 'মুছে ফেলা হয়েছে':'Deleted','মোছা গেল না':'Could not delete',
 'রিফান্ড শুধু অ্যাডমিন দিতে পারেন। অ্যাডমিনকে জানান।':'Only an admin can give refunds. Please ask the admin.',
 'হাতে লেখা সার্টিফিকেট শুধু অ্যাডমিন দিতে পারেন।':'Only an admin can issue hand-written certificates.',
 '— অ্যাপের কোনো কোর্সের সাথে যুক্ত নয় —':'— Not linked to a course in the app —','অ্যাপের কোর্স (ওয়েবসাইটের ভর্তি এই কোর্সের ব্যাচে যাবে)':'App course (website admissions go to this course’s batches)',
 '“আসল কোর্স” টিক দিলে তবেই ওয়েবসাইটে bKash/Nagad-এ টাকা নিয়ে ভর্তি চালু হয়। টিক না থাকলে শুধু ভর্তির অনুরোধ নেওয়া হয়।':'Only when “Real course” is ticked does the website take bKash/Nagad payments for it. Otherwise it only takes admission requests.',
 'আসল কোর্স বা বই (নমুনা লেবেল সরবে, bKash/Nagad-এ ভর্তি চালু হবে)':'Real course or book (sample label goes, bKash/Nagad payment opens)',
 'রিফান্ড শুধু অ্যাডমিন দিতে পারেন':'Only an admin can give refunds','রিফান্ড কোনো চালু পেমেন্টের সাথে মেলে না':'The refund does not match a live payment','রিফান্ড মূল পেমেন্টের চেয়ে বেশি':'The refund is more than the payment',
 'টাকার অঙ্ক ঠিক নয়':'The amount is not valid','হাতে লেখা সার্টিফিকেট শুধু অ্যাডমিন দিতে পারেন':'Only an admin can issue hand-written certificates','শিক্ষক ভর্তি যোগ করতে পারেন না':'Teachers cannot add enrolments',
 'এই বদলের অনুমতি নেই':'You are not allowed to make this change','একই নম্বর আগেই আছে':'The same number already exists',
 'অন্য ডিভাইসে একই নম্বর থাকায় বদলানো হয়েছে':'Changed because another device used the same number','টি বদল সার্ভার নেয়নি। বিস্তারিত “ব্যাকআপ ও অনলাইন” পাতায়।':' changes were not accepted by the server. Details on the “Backup and online” page.',
 'এই ডিভাইসের তথ্য এখনো অনলাইনে যায়নি':'Some data on this device is not online yet','টি রেকর্ড শুধু এই ডিভাইসে আছে':' records exist only on this device',
 'অনলাইনে পাঠালে অন্য কর্মীরা দেখবেন আর রাতের ব্যাকআপে থাকবে।':'Send them online so other staff see them and the nightly backup keeps them.','সব অনলাইনে পাঠান':'Send all online',
 'যে বদলগুলো সার্ভার নেয়নি':'Changes the server did not accept','সার্ভারে যা ছিল, এই ডিভাইসে সেটাই ফিরিয়ে আনা হয়েছে। দরকার হলে ঠিক মানুষ দিয়ে আবার করুন।':'This device now shows what the server has. If needed, have the right person make the change again.',
 'তালিকা মুছুন':'Clear the list','টি রেকর্ড শুধু এই ডিভাইসে আছে, অনলাইনে যায়নি।':' records are only on this device and not online.','দেখুন':'View',
 'এই মোবাইল বা ইমেইলে আগে থেকে আছেন':'Already saved with this mobile or email','তবুও নতুন যোগ করতে আবার সেভ চাপুন।':'Press Save again to add a new one anyway.',
 'এই ব্যাচের আসন পূর্ণ':'This batch is full','তবুও ভর্তি করতে আবার সেভ চাপুন।':'Press Save again to enrol anyway.',
 'দাম মেলেনি':'Price differs','সার্টিফিকেটের জন্য সর্বনিম্ন হাজিরা % (খালি = দেখা হবে না)':'Minimum attendance % for a certificate (empty = not checked)',
 'বকেয়া থাকলে সার্টিফিকেট নম্বর দেওয়া হবে না':'No certificate number while fees are due','ভর্তি হয়েছে, রিসিপ্ট বানানো বাকি':'Enrolled, receipt still to make'});


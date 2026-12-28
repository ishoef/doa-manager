/* ================= online only (Dec 28): no work without the server; Google Drive keeps backups only ================= */
/* the app opens only after an online sign-in, and locks while the internet is gone */
function netLock(){let o=$('netLock');if(navigator.onLine){if(o)o.hidden=true;return}
 if(!o){o=h('div',{class:'lock',id:'netLock'});document.body.append(o)}clear(o);
 o.append(h('div',{class:'lockbox'},h('h2',{text:T('ইন্টারনেট সংযোগ নেই')}),
  h('p',{class:'muted',text:T('DOA Administration এখন শুধু অনলাইনে চলে, যাতে সবার তথ্য এক জায়গায় থাকে। ইন্টারনেট ফিরে এলে এই পাতা নিজে সরে যাবে।')}),
  h('div',{class:'btns',style:'justify-content:center'},btn(T('আবার দেখুন'),()=>netLock()))));o.hidden=false}
function onlineGate(){if(!hubOn()||!HS){hubLoginScreen()}netLock()}
(()=>{const _l=hubLoginScreen;hubLoginScreen=function(msg){try{_l(msg)}catch(e){const x=$('hubLogin');if(x&&!x.children.length)x.remove();throw e}const o=$('hubLogin');if(o)[...o.querySelectorAll('button')].filter(b=>b.textContent===T('এখন না')||b.textContent==='এখন না').forEach(b=>b.remove())}})();
window.addEventListener('offline',netLock);window.addEventListener('online',()=>{netLock();if(hubOn()&&HS)hubSync({quiet:true})});
(()=>{const _h=window.hubStart;window.hubStart=function(){let r;try{r=_h&&_h.apply(this,arguments)}finally{try{onlineGate()}catch(e){}}return r}})();
/* the admin's sign-in sends anything this device still holds only locally */
(()=>{const _s=hubSync;hubSync=async function(o){try{if(hubOn()&&HS&&hubRole()==='admin'&&!hubBusy){const un=hubUnsent();if(un.length)un.forEach(([c,id])=>hubMark(c,id))}}catch(e){}
 const r=await _s(o);try{driveDaily()}catch(e){}return r}})();
/* Google Drive: a daily backup copy, never a second place to work from */
async function driveBackup(opts){opts=opts||{};const s=S();
 if(hubOn()&&HS&&hubRole()!=='admin'){if(!opts.quiet)alert(T('Drive ব্যাকআপ শুধু অ্যাডমিন নিতে পারেন।'));return false}
 if(!s.syncUrl){if(!opts.quiet)go('sync');return false}
 if(!navigator.onLine){if(!opts.quiet)toast(T('ইন্টারনেট নেই।'));return false}
 if(syncing)return false;syncing=true;const st=$('bkSt');if(st)st.textContent=T('Drive-এ ব্যাকআপ হচ্ছে...');
 try{const r=await fetch(s.syncUrl.trim(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(syncPayload(false))});const j=await r.json();
  if(!j.ok)throw new Error(j.error==='key'?T('চাবি (KEY) মিলছে না'):T('Drive থেকে ভুল উত্তর এসেছে'));
  DB.meta.lastDrive=nowIso();DB.meta.lastBackup=DB.meta.lastDrive;DB.meta.changedSinceBackup=false;await persist();bkStatus();if(!opts.quiet)toast(T('Google Drive-এ আজকের ব্যাকআপ রাখা হয়েছে ✓'));return true}
 catch(e){if(!opts.quiet)alert(T('Drive-এ ব্যাকআপ হয়নি')+': '+(e.message||e)+'\n\n'+T('লিংক ঠিক আছে কি না, আর Deploy-এর সময় “Who has access: Anyone” দেওয়া হয়েছে কি না দেখুন।'));bkStatus();return false}
 finally{syncing=false}}
function driveDaily(){if(!S().syncUrl||!navigator.onLine||!(hubOn()&&HS&&hubRole()==='admin'))return;const l=DB.meta.lastDrive;if(l&&Date.now()-new Date(l)<20*3600e3)return;driveBackup({quiet:true})}
syncNow=driveBackup;window.syncAuto=function(){};
(()=>{const _b=bkStatus;bkStatus=function(){const e=$('bkSt');if(e&&DB.meta.lastDrive){e.textContent=T('Drive ব্যাকআপ')+': '+relTime(DB.meta.lastDrive);e.classList.toggle('warn',Date.now()-new Date(DB.meta.lastDrive)>3*864e5);return}return _b()}})();
/* the backup page: the Google Sheet two-way sync becomes a Drive backup */
(()=>{const _v=VIEWS.sync;VIEWS.sync=function(root){_v(root);
 const hs=[...root.querySelectorAll('h2')].find(x=>/ব্যাকআপ ও অনলাইন সিঙ্ক/.test(x.textContent));if(hs)hs.textContent=T('ব্যাকআপ ও অনলাইন');
 [...root.querySelectorAll('.note.blue')].forEach(n=>{if(/ইন্টারনেট ছাড়াই চলে/.test(n.textContent))n.textContent=T('সব তথ্য অনলাইনে (সার্ভারে) থাকে, তাই যেকোনো ডিভাইস থেকে লগইন করে একই তথ্য দেখা যায়। ইন্টারনেট ছাড়া অ্যাপে কাজ করা যায় না। সার্ভার প্রতি রাতে নিজে ব্যাকআপ রাখে, আর নিচের Google Drive ব্যাকআপ চালু করলে প্রতিদিন একটা কপি আপনার Drive-এও থাকবে।')});
 const panels=[...root.querySelectorAll('.panel')];const ttl=p=>((p.querySelector('h3')||{}).textContent||'');
 panels.forEach(p=>{const t=ttl(p);
  if(/ফোন বা নতুন কম্পিউটার যুক্ত করুন/.test(t))p.remove();
  if(/^ব্যাকআপ ফাইল \(অফলাইন\)/.test(t))p.querySelector('h3').textContent=T('ব্যাকআপ ফাইল');
  if(/Google Sheet \+ Drive সিঙ্ক/.test(t)){
   if(hubOn()&&HS&&hubRole()!=='admin'){p.remove();return}
   p.querySelector('h3').textContent=T('Google Drive ব্যাকআপ');
   const st=p.querySelector('p');if(st)st.textContent=S().syncUrl?(DB.meta.lastDrive?T('শেষ Drive ব্যাকআপ')+': '+relTime(DB.meta.lastDrive):T('সংযোগ বসানো আছে, এখনো ব্যাকআপ হয়নি।')):T('এখনো সংযোগ বসানো হয়নি। নিচের ধাপগুলো একবার করলেই হবে।');
   [...p.querySelectorAll('label')].forEach(l=>{if(/প্রতিটা পরিবর্তনের পর/.test(l.textContent))l.remove()});
   [...p.querySelectorAll('button')].forEach(b=>{if(/শিট থেকে সব নামান/.test(b.textContent))b.remove();if(/এখনই সিঙ্ক করুন/.test(b.textContent))b.textContent=T('এখনই Drive-এ ব্যাকআপ নিন')});
   p.append(h('p',{class:'muted small',text:T('অ্যাডমিন অ্যাপ খুললে দিনে একবার নিজে Drive-এ ব্যাকআপ যায়। Drive থেকে তথ্য অ্যাপে আসে না, ওটা শুধু বিপদের দিনের কপি।')}))}
  if(/একবারের সেটআপ/.test(t)){if(hubOn()&&HS&&hubRole()!=='admin'){p.remove();return}
   [...p.querySelectorAll('li')].forEach(li=>{if(/“এখনই সিঙ্ক করুন” চাপুন/.test(li.textContent))li.textContent=T('শেষে যে Web app লিংক (…/exec) দেখাবে, কপি করে উপরের ঘরে বসান, তারপর “এখনই Drive-এ ব্যাকআপ নিন” চাপুন।')});
   [...p.querySelectorAll('p')].forEach(x=>{if(/অন্য কম্পিউটারে/.test(x.textContent))x.remove();if(/সিঙ্ক করলে শিটে/.test(x.textContent))x.textContent=T('ব্যাকআপ নিলে Drive-এ “DOA Course Manager Backups” ফোল্ডারে দিনের একটা ব্যাকআপ ফাইল জমা হবে, আর শিটে “শিক্ষার্থী”, “পেমেন্ট”, “হিসাব” নামে দেখার পাতা থাকবে। কাজ সব অ্যাপেই করবেন।')})}});
}})();

(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({
 'ইন্টারনেট সংযোগ নেই':'No internet connection','DOA Administration এখন শুধু অনলাইনে চলে, যাতে সবার তথ্য এক জায়গায় থাকে। ইন্টারনেট ফিরে এলে এই পাতা নিজে সরে যাবে।':'DOA Administration now works online only, so everyone’s data stays in one place. This page goes away by itself when the internet is back.',
 'আবার দেখুন':'Check again','টি রেকর্ড এই ডিভাইস থেকে অনলাইনে পাঠানো হয়েছে':' records from this device were sent online','Drive ব্যাকআপ শুধু অ্যাডমিন নিতে পারেন।':'Only an admin can take a Drive backup.','ইন্টারনেট নেই।':'No internet.','Drive-এ ব্যাকআপ হচ্ছে...':'Backing up to Drive...',
 'চাবি (KEY) মিলছে না':'The KEY does not match','Drive থেকে ভুল উত্তর এসেছে':'Drive gave a wrong answer','Google Drive-এ আজকের ব্যাকআপ রাখা হয়েছে ✓':'Today’s backup is saved in Google Drive ✓',
 'Drive-এ ব্যাকআপ হয়নি':'Drive backup failed','লিংক ঠিক আছে কি না, আর Deploy-এর সময় “Who has access: Anyone” দেওয়া হয়েছে কি না দেখুন।':'Check the link, and that “Who has access: Anyone” was chosen when deploying.',
 'Drive ব্যাকআপ':'Drive backup','ব্যাকআপ ও অনলাইন':'Backup and online',
 'সব তথ্য অনলাইনে (সার্ভারে) থাকে, তাই যেকোনো ডিভাইস থেকে লগইন করে একই তথ্য দেখা যায়। ইন্টারনেট ছাড়া অ্যাপে কাজ করা যায় না। সার্ভার প্রতি রাতে নিজে ব্যাকআপ রাখে, আর নিচের Google Drive ব্যাকআপ চালু করলে প্রতিদিন একটা কপি আপনার Drive-এও থাকবে।':'All data lives online on the server, so you see the same data from any device after signing in. The app does not work without the internet. The server keeps a backup every night, and with the Google Drive backup below a daily copy also stays in your Drive.',
 'ব্যাকআপ ফাইল':'Backup file','Google Drive ব্যাকআপ':'Google Drive backup','শেষ Drive ব্যাকআপ':'Last Drive backup','সংযোগ বসানো আছে, এখনো ব্যাকআপ হয়নি।':'Connected, no backup yet.',
 'এখনো সংযোগ বসানো হয়নি। নিচের ধাপগুলো একবার করলেই হবে।':'Not connected yet. Do the steps below once.','এখনই Drive-এ ব্যাকআপ নিন':'Back up to Drive now',
 'অ্যাডমিন অ্যাপ খুললে দিনে একবার নিজে Drive-এ ব্যাকআপ যায়। Drive থেকে তথ্য অ্যাপে আসে না, ওটা শুধু বিপদের দিনের কপি।':'When the admin opens the app, a backup goes to Drive once a day. Nothing comes back from Drive into the app; it is only a safety copy.',
 'শেষে যে Web app লিংক (…/exec) দেখাবে, কপি করে উপরের ঘরে বসান, তারপর “এখনই Drive-এ ব্যাকআপ নিন” চাপুন।':'Copy the Web app link (…/exec) shown at the end into the box above, then press “Back up to Drive now”.',
 'ব্যাকআপ নিলে Drive-এ “DOA Course Manager Backups” ফোল্ডারে দিনের একটা ব্যাকআপ ফাইল জমা হবে, আর শিটে “শিক্ষার্থী”, “পেমেন্ট”, “হিসাব” নামে দেখার পাতা থাকবে। কাজ সব অ্যাপেই করবেন।':'Each backup saves the day’s file in the “DOA Course Manager Backups” folder in Drive, and the sheet gets read-only pages for students, payments and accounts. All work stays in the app.'});
/* course builder → Courses and batches: a builder course makes (and keeps in step) its app course's name and price */
(()=>{const _p=put;put=function(c,rec){if(c!=='cbuild'||!rec)return _p(c,rec);const r0=_p(c,rec);try{
 const name=String(r0.title||'').trim(),nameEn=String(r0.titleEn||'').trim();if(!name&&!nameEn)return r0;
 let co=r0.courseId?get('courses',r0.courseId):null;
 if(!co)co=all('courses').find(x=>x.fromCb===r0.id)||null;
 if(!co){co=_p('courses',{nameBn:name,nameEn:nameEn,price:num(r0.bdt)||'',duration:num(r0.m)?bnd(num(r0.m))+' মাস':'',status:'',cert:true,fromCb:r0.id});toast(T('“কোর্স ও ব্যাচ” পাতায় কোর্সটা যোগ হয়েছে'))}
 else if(co.fromCb===r0.id){const ch={};if(name&&co.nameBn!==name)ch.nameBn=name;if(nameEn&&co.nameEn!==nameEn)ch.nameEn=nameEn;if(num(r0.bdt)&&num(co.price)!==num(r0.bdt))ch.price=num(r0.bdt);if(Object.keys(ch).length)_p('courses',Object.assign({},co,ch))}
 if(r0.courseId!==co.id){r0.courseId=co.id;_p('cbuild',r0)}}catch(e){}return r0}})();
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({'“কোর্স ও ব্যাচ” পাতায় কোর্সটা যোগ হয়েছে':'The course was added to Courses and batches'});


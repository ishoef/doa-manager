/* ================= backup & Google Sheet / Drive sync ================= */
function studentRows(){const rows=[['Student ID','Name','Name (Bangla)','Name (Arabic)','Father','Father (Arabic)','Mobile','Email','Address','Age','Marital status','Occupation','Batch','Status','Scholarship','Payable','Paid','Due','Exam marks','Certificate no']];
 all('students').sort((a,b)=>(a.sid||'').localeCompare(b.sid||'')).forEach(s=>{const en=enrollsOfStudent(s.id);const base=[s.sid,s.nameEn,s.nameBn,s.nameAr,s.fatherEn,s.fatherAr,s.mobile,s.email,s.address,ageOf(s),s.marital?stLabel(MARITAL,s.marital):'',occText(s)];
  if(!en.length)rows.push(base);en.forEach(e=>{const c=feeCalc(e);rows.push(base.concat([batchLabel(get('batches',e.batchId)),EST_BN[e.status]||'',SC_BN[e.sc||'none'],c.payable,c.paid,c.due,e.marks==null?'':e.marks,e.certNo||'']))})});return rows}
function paymentRows(){const rows=[['Date','Receipt no','Student ID','Name','Batch','Amount','Method','Transaction ID','Received by','Note']];
 all('payments').sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(p=>{const e=get('enrollments',p.enrollmentId),s=p.progId?get('students',p.studentId):studentOf(e);rows.push([p.date,p.receiptNo,s?s.sid:'',s?s.nameEn:'',p.progId?'Tutoring: '+progName(get('tprogs',p.progId)):batchLabel(get('batches',p.batchId||(e&&e.batchId))),num(p.amount),methodText(p.method,'en'),p.trx,p.recv,p.note])});return rows}
function accRows(){const out=[['Date','Type','Category','Batch','Details','Method','Amount']];
 accEntries().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(r=>out.push([r.date,r.type==='income'?'Income':'Expense',r.cat,r.batchId?batchLabel(get('batches',r.batchId)):'',r.note,methodText(r.method,'en'),r.type==='income'?r.amount:-r.amount]));return out}
function batchRows(){const out=[['Batch','Status','Fee','Students','Payable','Collected','Due','Expenses','Balance']];
 all('batches').sort((a,b)=>(b.level-a.level)||(b.batch-a.batch)).forEach(b=>{const ex=all('ledger').filter(x=>x.type==='expense'&&x.batchId===b.id).reduce((a,x)=>a+num(x.amount),0);const inc=all('ledger').filter(x=>x.type==='income'&&x.batchId===b.id).reduce((a,x)=>a+num(x.amount),0);const paid=sumB(b,'paid');
  out.push([batchLabel(b),ST_BN[b.status]||'',num(b.fee),enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').length,sumB(b,'payable'),paid,sumB(b,'due'),ex,paid+inc-ex])});return out}
exportStudents=function(){saveFile(csvBlob(studentRows()),'DOA_Students_'+today()+'.csv').then(r=>{if(r!=='empty')toast(r==='saved'?'ফাইল সেভ হয়েছে':'বাতিল হয়েছে')})};
exportPayments=function(){dlTable(paymentRows(),'DOA_Payments_'+today()+'.csv')};

function stamp(){const d=new Date();return today()+'_'+pad(d.getHours(),2)+pad(d.getMinutes(),2)}
async function backupDownload(){const r=await saveFile(new Blob([JSON.stringify(DB)],{type:'application/json'}),'DOA_Backup_'+stamp()+'.json');
 if(r==='saved'){DB.meta.lastBackup=nowIso();DB.meta.changedSinceBackup=false;await persist();bkStatus();toast('ব্যাকআপ ফাইল সেভ হয়েছে');if(curView==='dash'||curView==='sync')refresh()}else toast('বাতিল হয়েছে')}
function bkStatus(){const e=$('bkSt');if(!e)return;const s=S();
 if(s.syncUrl&&DB.meta.lastSync){e.textContent='অনলাইনে সিঙ্ক: '+relTime(DB.meta.lastSync);e.classList.toggle('warn',false)}
 else if(DB.meta.lastBackup){e.textContent='শেষ ব্যাকআপ: '+relTime(DB.meta.lastBackup);e.classList.toggle('warn',DB.meta.changedSinceBackup&&Date.now()-new Date(DB.meta.lastBackup)>7*864e5)}
 else{e.textContent='এখনো ব্যাকআপ নেওয়া হয়নি';e.classList.toggle('warn',DB.meta.changedSinceBackup)}}
function relTime(iso){const m=Math.floor((Date.now()-new Date(iso).getTime())/6e4);if(m<1)return 'এইমাত্র';if(m<60)return bnd(m)+' মিনিট আগে';const hh=Math.floor(m/60);if(hh<24)return bnd(hh)+' ঘণ্টা আগে';return bnd(Math.floor(hh/24))+' দিন আগে'}
const IMG_KEYS=['logo','certLogo','sig'],LOCAL_KEYS=['syncUrl','syncKey','syncAutoOn','pinHash','lockMin'];
function mergeData(data){let ch=0;
 COLS.forEach(c=>(Array.isArray(data[c])?data[c]:[]).forEach(r=>{if(!r||typeof r!=='object'||!r.id)return;const i=DB[c].findIndex(x=>x.id===r.id);
  if(i<0){DB[c].push(r);ch++}else if(String(r.updatedAt||'')>String(DB[c][i].updatedAt||'')){DB[c][i]=r;ch++}}));
 let s=data.settings;if(Array.isArray(s))s=s[0];
 if(s&&typeof s==='object'&&String(s.updatedAt||'')>String(DB.settings.updatedAt||'')){const keep={};LOCAL_KEYS.forEach(k=>keep[k]=DB.settings[k]);IMG_KEYS.forEach(k=>{if(!(k in s))keep[k]=DB.settings[k]});
  const clean={};Object.keys(defaultSettings()).concat(['updatedAt']).forEach(k=>{if(k in s)clean[k]=s[k]});IMG_KEYS.forEach(k=>{if(clean[k]&&!/^data:image\//.test(clean[k]))delete clean[k]});
  Object.assign(DB.settings,clean,keep);ch++}
 return ch}
async function restoreFile(file,replace){let o;try{o=JSON.parse(await readFileText(file))}catch(e){alert('ফাইলটা পড়া গেল না। এটা কি এই অ্যাপের ব্যাকআপ (.json) ফাইল?');return}
 const data=o&&o.fromSheet?o.data:o;if(!data||typeof data!=='object'||!COLS.some(c=>Array.isArray(data[c]))){alert('এটা এই অ্যাপের ব্যাকআপ ফাইল মনে হচ্ছে না।');return}
 if(replace){if(!(await askBox('এই কম্পিউটারের সব ডেটা মুছে ব্যাকআপ ফাইলের ডেটা বসবে। নিশ্চিত?')))return;const keep={};LOCAL_KEYS.forEach(k=>keep[k]=DB.settings[k]);
  COLS.forEach(c=>DB[c]=Array.isArray(data[c])?data[c].filter(r=>r&&r.id):[]);let s=data.settings;if(Array.isArray(s))s=s[0];DB.settings=Object.assign(defaultSettings(),DB.settings&&{logo:DB.settings.logo,sig:DB.settings.sig,certLogo:DB.settings.certLogo},s||{},keep)}
 else mergeData(data);
 DB.meta.changedSinceBackup=true;await persist();bkStatus();refresh();toast(replace?'ব্যাকআপ থেকে সব ফেরত এসেছে':'ব্যাকআপের সাথে মিলিয়ে নেওয়া হয়েছে')}

/* --- Google Apps Script (runs inside his own Google Sheet) --- */
function scriptCode(key){return `// DOA Course Manager — Google Sheet + Drive sync
// এই কোডটা আপনার নিজের Google Sheet-এর Apps Script-এ পেস্ট করুন।
// KEY অ্যাপের সাথে মিলতে হবে। কাউকে দেবেন না।
const KEY = '${key}';
const BASE = ['settings','courses','batches','students','enrollments','payments','ledger','classes','exams','staff','leads'];
const VER = 2;
const BACKUP_FOLDER = 'DOA Course Manager Backups';

function doGet() { return out({ ok: true, ver: VER, app: 'DOA Course Manager sync' }); }

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: 'bad request' }); }
  if (body.key !== KEY) return out({ ok: false, error: 'key' });
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const res = {};
    const cols = BASE.slice();
    Object.keys(body.data || {}).forEach(function (k) { if (/^[a-z]+$/.test(k) && cols.indexOf(k) < 0) cols.push(k); });
    ss.getSheets().forEach(function (sh) { const n = sh.getName(); if (n.indexOf('data_') === 0 && cols.indexOf(n.slice(5)) < 0) cols.push(n.slice(5)); });
    cols.forEach(function (c) {
      const name = 'data_' + c;
      let sh = ss.getSheetByName(name);
      if (!sh) { sh = ss.insertSheet(name); sh.hideSheet(); }
      const last = sh.getLastRow();
      const vals = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
      const map = {};
      vals.forEach(function (r) { if (r[0]) map[String(r[0])] = { u: String(r[1]), j: String(r[2]) }; });
      ((body.data && body.data[c]) || []).forEach(function (rec) {
        if (!rec || !rec.id) return;
        const u = String(rec.updatedAt || '');
        const cur = map[rec.id];
        if (!cur || u > cur.u) map[rec.id] = { u: u, j: JSON.stringify(rec) };
      });
      const ids = Object.keys(map);
      sh.clear();
      sh.getRange(1, 1, 1, 3).setValues([['id', 'updatedAt', 'json']]);
      if (ids.length) sh.getRange(2, 1, ids.length, 3).setNumberFormat('@').setValues(ids.map(function (id) { return [id, map[id].u, map[id].j]; }));
      res[c] = ids.map(function (id) { return JSON.parse(map[id].j); });
    });
    (body.views || []).forEach(function (v) {
      const sh = ss.getSheetByName(v.name) || ss.insertSheet(v.name);
      sh.clear();
      if (!v.rows || !v.rows.length) return;
      const w = Math.max.apply(null, v.rows.map(function (r) { return r.length; }));
      const rows = v.rows.map(function (r) { const a = r.slice(); while (a.length < w) a.push(''); return a; });
      sh.getRange(1, 1, rows.length, w).setValues(rows);
      sh.getRange(1, 1, 1, w).setFontWeight('bold').setBackground('#153151').setFontColor('#ffffff');
      sh.setFrozenRows(1);
    });
    if (body.backup) saveBackup(res);
    return out({ ok: true, ver: VER, data: res, time: new Date().toISOString() });
  } finally {
    lock.releaseLock();
  }
}

function saveBackup(res) {
  const it = DriveApp.getFoldersByName(BACKUP_FOLDER);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(BACKUP_FOLDER);
  const name = 'DOA_Backup_' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') + '.json';
  const txt = JSON.stringify({ v: 1, fromSheet: true, data: res });
  const ex = folder.getFilesByName(name);
  if (ex.hasNext()) ex.next().setContent(txt); else folder.createFile(name, txt, MimeType.PLAIN_TEXT);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`}
function syncPayload(pullOnly){const data={};if(!pullOnly){COLS.forEach(c=>data[c]=DB[c]);const s={id:'settings'};Object.keys(DB.settings).forEach(k=>{if(!IMG_KEYS.includes(k)&&!LOCAL_KEYS.includes(k))s[k]=DB.settings[k]});data.settings=[s]}
 const views=pullOnly?[]:[{name:'শিক্ষার্থী',rows:studentRows()},{name:'পেমেন্ট',rows:paymentRows()},{name:'হিসাব',rows:accRows()},{name:'ব্যাচ সারাংশ',rows:batchRows()},{name:'হাজিরা ও ফলাফল',rows:attResRows()},{name:'ভর্তি জিজ্ঞাসা',rows:leadRows()},{name:'প্রাইভেট টিউটরিং',rows:tutRows()},{name:'অনুদান',rows:donRows()},{name:'বেতন',rows:payrollRows()}];
 return {key:S().syncKey,data,views,backup:!pullOnly,device:DB.deviceId}}
function attResRows(){const out=[['Batch','Student ID','Name','Present','Late','Absent','Attendance %','Exam total','Out of','Result %','Grade']];
 all('enrollments').filter(e=>e.status!=='dropped').forEach(e=>{const s=studentOf(e);if(!s)return;const a=attSummary(e),r=resultOf(e);out.push([batchLabel(get('batches',e.batchId)),s.sid,s.nameEn,a.P,a.L,a.A,a.pct==null?'':a.pct,r.got,r.tot,r.pct==null?'':r.pct,r.grade])});return out}
function tutRows(){const out=[['Code','Program','Student(s)','Tutor','Status','Total classes','Done','Remaining','Attendance %','Fee','Paid','Due','Next due']];
 all('tprogs').forEach(p=>{const st=progStats(p),f=progFee(p);out.push([p.code,progName(p),progStuNames(p),staffName(p.tutorId),stLabel(PROG_ST,p.status),num(p.totalClasses),st.done,st.remaining,st.attPct==null?'':st.attPct,f.payable,f.paid,f.due,p.nextDue||''])});return out}
function donRows(){const out=[['Date','Receipt','Donor','Fund','Type','Method','Amount','Note']];all('donations').sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(d=>out.push([d.date,d.no,d.anon?'Anonymous':d.donor,(get('campaigns',d.campaignId)||{}).name||'General',d.category,methodText(d.method,'en'),num(d.amount),d.note]));return out}
function payrollRows(){const out=[['Month','Staff','Basic','Allowance','Bonus','Deduction','Net','Paid','Status']];all('payroll').sort((a,b)=>(a.month||'').localeCompare(b.month||'')).forEach(r=>out.push([r.month,staffName(r.staffId),num(r.basic),num(r.allowance),num(r.bonus),num(r.deduct),num(r.net),num(r.paidAmt),r.status]));return out}
function leadRows(){const out=[['Date','Name','Mobile','Source','Interested in','Status','Next follow-up','Note']];all('leads').forEach(l=>out.push([(l.createdAt||'').slice(0,10),l.name,l.mobile,l.source,batchLabel(get('batches',l.batchId)),(LEAD_ST.find(x=>x[0]===l.status)||[])[1],l.nextFollow,l.note]));return out}
let syncing=false,autoT=0,oldWarned=false;
async function syncNow(opts){opts=opts||{};const s=S();if(!s.syncUrl){if(!opts.quiet)alert('আগে “ব্যাকআপ ও অনলাইন” পাতায় Google Sheet-এর লিংক বসান।');return false}
 if(!navigator.onLine){if(!opts.quiet)toast('ইন্টারনেট নেই। সংযোগ পেলে আবার চাপুন।');return false}
 if(syncing)return false;syncing=true;const st=$('bkSt');if(st)st.textContent='সিঙ্ক হচ্ছে...';
 try{const post=async pl=>{const r=await fetch(s.syncUrl.trim(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(pl)});const j=await r.json();if(!j.ok)throw new Error(j.error==='key'?'চাবি (KEY) মিলছে না':'শিট থেকে ভুল উত্তর এসেছে');return j};
  let replace=!!opts.replace,j=null;
  if(!replace&&!DB.meta.lastSync&&DB.meta.onlySeed){const j0=await post(syncPayload(true));if((j0.data.batches||[]).some(b=>b&&!b.deleted)){replace=true;j=j0}}
  if(!j)j=await post(syncPayload(replace));
  if(replace){const keep={};LOCAL_KEYS.concat(IMG_KEYS).forEach(k=>keep[k]=DB.settings[k]);COLS.forEach(c=>DB[c]=(j.data[c]||[]).filter(x=>x&&x.id));const ss=(j.data.settings||[])[0];DB.settings=Object.assign(defaultSettings(),ss||{},keep);delete DB.settings.id;DB.meta.onlySeed=false;opts.replace=true}
  else mergeData(j.data);
  if(j.ver!==2&&!oldWarned){oldWarned=true;alert('সিঙ্ক হয়েছে, তবে Google Sheet-এর কোডটা পুরনো। হাজিরা, পরীক্ষা, শিক্ষক ও জিজ্ঞাসার তথ্য অনলাইনে যাবে না।\n\n“ব্যাকআপ ও অনলাইন” পাতা থেকে নতুন কোড কপি করে Apps Script-এ বসান, Save চাপুন, তারপর Deploy → Manage deployments → ✏ → Version: New version → Deploy।')}
  DB.meta.lastSync=nowIso();await persist();bkStatus();if(!opts.quiet||opts.replace)refresh();if(!opts.quiet)toast('সিঙ্ক হয়েছে ✓ শিট ও Drive আপডেট হয়েছে');
  return true}
 catch(e){if(!opts.quiet)alert('সিঙ্ক হয়নি: '+(e.message||e)+'\n\nলিংক ঠিক আছে কি না, আর Deploy-এর সময় “Who has access: Anyone” দেওয়া হয়েছে কি না দেখুন।');bkStatus();return false}
 finally{syncing=false}}
window.syncAuto=function(){if(!S().syncUrl||!S().syncAutoOn)return;clearTimeout(autoT);autoT=setTimeout(()=>syncNow({quiet:true}),15000)};
window.addEventListener('online',()=>window.syncAuto());

VIEWS.sync=function(root){clear(root);const s=S();
 root.append(h('h2',{text:'ব্যাকআপ ও অনলাইন সিঙ্ক'}));
 root.append(h('div',{class:'note blue'},'অ্যাপের সব তথ্য এই কম্পিউটারের ব্রাউজারে জমা থাকে, তাই ইন্টারনেট ছাড়াই চলে। ব্রাউজারের ইতিহাস বা “site data” মুছলে তথ্যও মুছে যেতে পারে। তাই অনলাইন সিঙ্ক চালু রাখুন, আর মাঝে মাঝে ব্যাকআপ ফাইলও নিন।'));
 const g=h('div',{class:'grid2'});root.append(g);
 // backup panel
 const rf=h('input',{type:'file',accept:'.json,application/json',hidden:true});let rmode=false;rf.addEventListener('change',()=>{if(rf.files[0])restoreFile(rf.files[0],rmode);rf.value=''});
 g.append(h('div',{class:'panel'},h('h3',{text:'ব্যাকআপ ফাইল (অফলাইন)',style:'margin-top:0'}),
  h('p',{class:'muted',text:DB.meta.lastBackup?'শেষ ব্যাকআপ: '+relTime(DB.meta.lastBackup):'এখনো কোনো ব্যাকআপ ফাইল নেওয়া হয়নি।'}),
  h('div',{class:'btns'},h('button',{type:'button',class:'btn',text:'ব্যাকআপ ফাইল নামান',onclick:backupDownload}),
   h('button',{type:'button',class:'btn ghost',text:'ব্যাকআপ মিলিয়ে আনুন',onclick:()=>{rmode=false;rf.click()}}),
   h('button',{type:'button',class:'btn bad',text:'ব্যাকআপ দিয়ে সব বদলে দিন',onclick:()=>{rmode=true;rf.click()}}),rf),
  h('p',{class:'muted small',text:'“মিলিয়ে আনুন” দিলে কিছু মুছবে না: ব্যাকআপের নতুন তথ্য যোগ হবে, পুরনোটা বদলাবে। Drive-এর “DOA Course Manager Backups” ফোল্ডারের ফাইলও এভাবে আনা যায়।'}),
  h('h3',{text:'Excel বা PDF-এ নামান'}),h('div',{class:'btns'},btn('শিক্ষার্থী',stuDlChoice),btn('পেমেন্ট',exportPayments),btn('হিসাব',()=>dlTable(accRows(),'DOA_Accounts_'+today()+'.csv')),btn('ব্যাচ সারাংশ',()=>dlTable(batchRows(),'DOA_Batches_'+today()+'.csv')))));
 // online panel
 if(!s.syncKey){DB.settings.syncKey=(uid()+uid()).replace(/[^a-z0-9]/g,'').slice(0,24);persist()}
 const url=h('input',{type:'url',placeholder:'https://script.google.com/macros/s/.../exec',value:s.syncUrl||''});
 const key=h('input',{type:'text',value:S().syncKey});
 const auto=h('input',{type:'checkbox'});auto.checked=!!s.syncAutoOn;
 const saveConn=()=>{DB.settings.syncUrl=url.value.trim();DB.settings.syncKey=key.value.trim();DB.settings.syncAutoOn=auto.checked;persist();bkStatus();$('syncBtn').hidden=!DB.settings.syncUrl};
 [url,key].forEach(e=>e.addEventListener('change',saveConn));auto.addEventListener('change',saveConn);
 const on=h('div',{class:'panel'},h('h3',{text:'Google Sheet + Drive সিঙ্ক (অনলাইন)',style:'margin-top:0'}),
  h('p',{class:s.syncUrl?'':'muted',text:s.syncUrl?(DB.meta.lastSync?'শেষ সিঙ্ক: '+relTime(DB.meta.lastSync):'সংযোগ বসানো আছে, এখনো সিঙ্ক হয়নি।'):'এখনো সংযোগ বসানো হয়নি। নিচের ধাপগুলো একবার করলেই হবে।'}),
  h('div',{class:'fg'},h('div',{class:'full'},h('label',{class:'l',text:'Web app লিংক (ধাপ ৫ থেকে)'}),url),h('div',{class:'full'},h('label',{class:'l',text:'চাবি (KEY) — সব কম্পিউটারে একই হবে'}),key),
   h('label',{class:'l full',style:'display:flex;gap:8px;align-items:center;color:var(--ink)'},auto,'ইন্টারনেট থাকলে প্রতিটা পরিবর্তনের পর নিজে সিঙ্ক করুন')),
  h('div',{class:'btns'},h('button',{type:'button',class:'btn',text:'এখনই সিঙ্ক করুন',onclick:()=>{saveConn();syncNow()}}),
   h('button',{type:'button',class:'btn ghost',text:'নতুন কম্পিউটার: শিট থেকে সব নামান',onclick:()=>{saveConn();if(confirmBox('এই কম্পিউটারের সব তথ্য মুছে Google Sheet-এর তথ্য বসবে। শুধু নতুন কম্পিউটারে প্রথমবার এটা দিন। চালিয়ে যাবেন?'))syncNow({replace:true})}})));
 g.append(on);
 {const lk=connLink();const box=h('div',{class:'panel'},h('h3',{text:'ফোন বা নতুন কম্পিউটার যুক্ত করুন',style:'margin-top:0'}));
  if(lk){box.append(h('p',{class:'muted',text:'নিচের লিংকটা কপি করে নিজের হোয়াটসঅ্যাপ বা ইমেইলে পাঠান, তারপর ফোনে খুলুন। ফোনের অ্যাপ নিজে আপনার শিটের সাথে যুক্ত হয়ে সব তথ্য নামিয়ে নেবে। লিংকে আপনার চাবি আছে, তাই অন্য কাউকে দেবেন না।'}),
   h('div',{class:'btns'},h('button',{type:'button',class:'btn gold',text:'সংযোগের লিংক কপি করুন',onclick:async()=>{try{await navigator.clipboard.writeText(lk);toast('লিংক কপি হয়েছে')}catch(e){prompt('লিংকটা কপি করুন',lk)}}})))}
  else box.append(h('p',{class:'muted',text:s.syncUrl?'এই সুবিধা ইনস্টল করা অ্যাপে (ওয়েব ঠিকানা থেকে খোলা) কাজ করে। HTML ফাইল থেকে খুললে ফোনে লিংক আর চাবি নিজে বসাতে হবে।':'আগে উপরের Google Sheet সংযোগ বসান, তারপর এখান থেকে ফোনে যুক্ত করার লিংক পাবেন।'}));
  root.append(box)}
 const code=h('textarea',{readOnly:true,rows:10,style:'font:12px/1.4 Consolas,monospace;white-space:pre'});code.value=scriptCode(S().syncKey);
 key.addEventListener('change',()=>{code.value=scriptCode(key.value.trim())});
 const steps=[['১','Google Drive-এ একটা নতুন Google Sheet খুলুন (sheets.new), নাম দিন “DOA Course Manager”।'],
  ['২','উপরের মেনু থেকে Extensions → Apps Script খুলুন।'],
  ['৩','সেখানে যা লেখা আছে সব মুছে নিচের কোডটা পেস্ট করুন (“কোড কপি করুন” চাপলেই কপি হবে), তারপর উপরের Save (💾) চাপুন।'],
  ['৪','ডান দিকের উপরে Deploy → New deployment → ⚙ চিহ্নে Web app বেছে নিন। Execute as: Me, Who has access: Anyone দিয়ে Deploy চাপুন।'],
  ['৫','Google অনুমতি চাইবে: Authorize access → নিজের অ্যাকাউন্ট → “Google hasn’t verified this app” এলে Advanced → Go to … চাপুন → Allow। এটা আপনার নিজের বানানো স্ক্রিপ্ট, তাই এই সতর্কবার্তা আসে।'],
  ['৬','শেষে যে Web app লিংক (…/exec) দেখাবে, কপি করে উপরের ঘরে বসান, তারপর “এখনই সিঙ্ক করুন” চাপুন।'],['↻','আগে পুরনো কোড বসিয়ে থাকলে: নতুন কোড পেস্ট করে Save দিন, তারপর Deploy → Manage deployments → ✏ (Edit) → Version: New version → Deploy। লিংক একই থাকবে।']];
 root.append(h('div',{class:'panel'},h('h3',{text:'একবারের সেটআপ (১০ মিনিট)',style:'margin-top:0'}),
  h('ol',{style:'padding-left:20px;margin:0'},steps.map(([n,t])=>h('li',{text:t,style:'margin-bottom:6px'}))),
  h('div',{class:'btns'},h('button',{type:'button',class:'btn gold',text:'কোড কপি করুন',onclick:async()=>{try{await navigator.clipboard.writeText(code.value);toast('কোড কপি হয়েছে')}catch(e){code.select();document.execCommand('copy');toast('কোড কপি হয়েছে')}}})),code,
  h('p',{class:'muted small',text:'সিঙ্ক করলে শিটে “শিক্ষার্থী”, “পেমেন্ট”, “হিসাব”, “ব্যাচ সারাংশ” নামে পাতা তৈরি হবে, ফোন থেকেও দেখতে পারবেন। ওই পাতাগুলো শুধু দেখার জন্য, বদলাতে হলে অ্যাপে বদলান। আর Drive-এ “DOA Course Manager Backups” ফোল্ডারে প্রতিদিনের একটা ব্যাকআপ ফাইল জমা হবে।'}),
  h('p',{class:'muted small',text:'অন্য কম্পিউটারে: এই একই HTML ফাইল খুলুন, একই লিংক ও একই চাবি বসান, তারপর “নতুন কম্পিউটার: শিট থেকে সব নামান” চাপুন। এরপর দুই জায়গা থেকেই কাজ করে Sync চাপলে সব মিলে যাবে।'})));
};

/* ---- one-tap connection link for a new phone/computer ---- */
function connLink(){const base=location.protocol.startsWith('http')?location.origin+location.pathname:'';if(!base||!S().syncUrl)return '';return base+'#connect='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({u:S().syncUrl,k:S().syncKey})))))}
async function readConnectHash(){const m=/#connect=([^&]+)/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);
 let o;try{o=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))))}catch(e){alert('সংযোগের লিংকটা পড়া গেল না। পুরো লিংক কপি করে আবার খুলুন।');return}
 if(!o||!/^https:\/\/script\.google(usercontent)?\.com\//.test(o.u||'')||!o.k){alert('সংযোগের লিংকটা ঠিক নয়।');return}
 if(!confirmBox('এই ডিভাইসকে আপনার Google Sheet-এর সাথে যুক্ত করবেন? এরপর শিট থেকে সব তথ্য নামবে।'))return;
 DB.settings.syncUrl=o.u;DB.settings.syncKey=o.k;DB.settings.syncAutoOn=true;await persist();
 const ok=await syncNow({});if(ok){go('dash')}}
let instEvt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEvt=e;const b=$('instBtn');if(b)b.hidden=false});
window.addEventListener('appinstalled',()=>{const b=$('instBtn');if(b)b.hidden=true;toast('অ্যাপ ইনস্টল হয়েছে')});
function installApp(){if(instEvt){instEvt.prompt();instEvt.userChoice.finally(()=>{instEvt=null;$('instBtn').hidden=true})}}
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').then(reg=>{reg.addEventListener('updatefound',()=>{const w=reg.installing;if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)toast('নতুন আপডেট এসেছে। অ্যাপ বন্ধ করে আবার খুললে চালু হবে।')})})}).catch(()=>{})})}


/* ================= storage ================= */
const IDB_NAME='doa_course_manager',LS_KEY='doa_cms_db_v1';
const idb={db:null,
 open(){if(this.db)return Promise.resolve(this.db);return new Promise((res,rej)=>{let r;try{r=indexedDB.open(IDB_NAME,1)}catch(e){rej(e);return}
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{this.db=r.result;res(r.result)};r.onerror=()=>rej(r.error)})},
 async get(k){const d=await this.open();return new Promise((res,rej)=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
 async set(k,v){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res(true);t.onerror=()=>rej(t.error)})}};
const COLS=['courses','batches','students','enrollments','payments','ledger','classes','exams','staff','leads','tsubjects','treqs','tprogs','tsessions','tprogress','tfeedback','leaves','payroll','donations','campaigns','transfers','notices','tickets','issued','partners','pdist'];
let DB=null,saveTimer=0,dirty=false;
function emptyDB(){const o={v:1,created:nowIso(),deviceId:uid(),settings:defaultSettings(),meta:{lastBackup:'',lastSync:'',changedSinceBackup:false}};COLS.forEach(c=>o[c]=[]);return o}
async function loadDB(){let raw=null;
 try{raw=await idb.get('db')}catch(e){}
 if(!raw){try{const s=localStorage.getItem(LS_KEY);if(s)raw=JSON.parse(s)}catch(e){}}
 if(raw&&typeof raw==='object'&&raw.v){DB=raw;COLS.forEach(c=>{if(!Array.isArray(DB[c]))DB[c]=[]});DB.settings=Object.assign(defaultSettings(),DB.settings||{});DB.meta=Object.assign({lastBackup:'',lastSync:'',changedSinceBackup:false},DB.meta||{});return false}
 DB=emptyDB();seed();await persist();return true}
async function persist(){let ok=false;try{await idb.set('db',DB);ok=true}catch(e){}
 try{const s=JSON.stringify(DB);if(s.length<4.5e6){localStorage.setItem(LS_KEY,s);ok=true}}catch(e){}
 const st=$('saveSt');if(st){st.textContent=ok?'কম্পিউটারে সেভ হয়েছে ✓':'সেভ করা যায়নি! ব্যাকআপ নিন';st.classList.toggle('warn',!ok)}
 return ok}
function save(){dirty=true;DB.meta.changedSinceBackup=true;const st=$('saveSt');if(st)st.textContent='সেভ হচ্ছে...';clearTimeout(saveTimer);saveTimer=setTimeout(()=>{dirty=false;persist();bkStatus();if(window.syncAuto)window.syncAuto()},250)}
window.addEventListener('beforeunload',e=>{if(dirty){persist()}});
const all=c=>DB[c].filter(r=>!r.deleted);
const get=(c,id)=>id?DB[c].find(r=>r.id===id&&!r.deleted):null;
function put(c,rec){const _r=_put(c,rec);if(window.hubMark)hubMark(c,_r.id);if(window.hubLogQ)hubLogQ('save',c,_r.name||_r.title||_r.receiptNo||_r.no||'');return _r}
function _put(c,rec){DB.meta.onlySeed=false;rec.updatedAt=nowIso();logAct(rec.id?'edit':'add',c,rec);if(!rec.id){rec.id=uid();rec.createdAt=rec.updatedAt;DB[c].push(rec)}else{const i=DB[c].findIndex(r=>r.id===rec.id);if(i<0)DB[c].push(rec);else DB[c][i]=rec}save();return rec}
function del(c,id){_del(c,id);if(window.hubMark)hubMark(c,id);if(window.hubLogQ)hubLogQ('delete',c,id)}
function _del(c,id){const r=DB[c].find(r=>r.id===id);if(r){DB.meta.onlySeed=false;logAct('del',c,r);r.deleted=true;r.updatedAt=nowIso();save()}}
const COL_BN={courses:'কোর্স',batches:'ব্যাচ',students:'শিক্ষার্থী',enrollments:'ভর্তি',payments:'পেমেন্ট',ledger:'হিসাব',classes:'ক্লাস',exams:'পরীক্ষা',staff:'শিক্ষক/স্টাফ',leads:'ভর্তি জিজ্ঞাসা',tsubjects:'টিউটরিং বিষয়',treqs:'টিউটরিং রিকোয়েস্ট',tprogs:'টিউটরিং প্রোগ্রাম',tsessions:'টিউটরিং সেশন',tprogress:'অগ্রগতি রিপোর্ট',tfeedback:'ফিডব্যাক',leaves:'ছুটি',payroll:'বেতন',donations:'অনুদান',campaigns:'ক্যাম্পেইন',transfers:'ফান্ড ট্রান্সফার',notices:'নোটিশ',tickets:'সাপোর্ট টিকেট',issued:'হাতে লেখা সার্টিফিকেট / কার্ড'};
function recTitle(c,r){try{if(c==='students')return r.nameEn||r.nameBn;if(c==='payments')return (r.receiptNo||'')+' · '+bnd(num(r.amount))+' ৳';if(c==='enrollments'){const s=get('students',r.studentId);return (s?s.nameEn:'')+' → '+batchName(get('batches',r.batchId))}
 if(c==='batches')return batchName(r);if(c==='ledger')return (r.cat||'')+' · '+bnd(num(r.amount))+' ৳';if(c==='classes')return batchName(get('batches',r.batchId))+' · '+fmtDate(r.date);if(c==='exams')return r.name;if(c==='staff'||c==='leads')return r.name;return r.nameBn||r.nameEn||''}catch(e){return ''}}
function logAct(kind,c,r){if(!DB.log)DB.log=[];DB.log.unshift({t:nowIso(),k:kind,c,x:recTitle(c,r)});if(DB.log.length>400)DB.log.length=400}
function setSettings(patch){_setSettings(patch);if(window.hubMark)hubMark('settings','main')}
function _setSettings(patch){DB.meta.onlySeed=false;Object.assign(DB.settings,patch);DB.settings.updatedAt=nowIso();save()}
const S=()=>DB.settings;


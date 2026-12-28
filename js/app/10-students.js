/* ================= students ================= */
const stuFilter={q:'',batch:'',due:false,st:'_live'};
VIEWS.students=function(root){clear(root);
 const q=h('input',{type:'search',placeholder:'নাম, আইডি, মোবাইল বা ইমেইল দিয়ে খুঁজুন',value:stuFilter.q});
 const bs=h('select');batchOpts(true).forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=stuFilter.batch;
 const dc=h('input',{type:'checkbox'});dc.checked=stuFilter.due;const sts=h('select');[['_live','আর্কাইভ ছাড়া সবাই'],['_all','সবাই (আর্কাইভসহ)']].concat(STU_ST.map(([v,t])=>[v||'_active',t])).forEach(([v,t])=>sts.append(h('option',{value:v,text:t})));sts.value=stuFilter.st||'_live';
 const list=h('div');
 root.append(h('div',{class:'tbar'},h('h2',{class:'grow',text:'শিক্ষার্থী',style:'margin:0'}),
  h('button',{type:'button',class:'btn ghost',text:'তালিকা পেস্ট করে যোগ করুন',onclick:bulkAdd}),h('button',{type:'button',class:'btn ghost',text:'CSV (Excel) নামান',onclick:exportStudents}),h('button',{type:'button',class:'btn',text:'+ নতুন শিক্ষার্থী',onclick:()=>studentForm(null,stuFilter.batch)})));
 root.append(h('div',{class:'tbar panel',style:'padding:10px'},h('div',{class:'grow'},h('label',{text:'খুঁজুন'}),q),h('div',{style:'flex:0 1 300px'},h('label',{text:'ব্যাচ'}),bs),h('div',{style:'flex:0 1 200px'},h('label',{text:'অবস্থা'}),sts),h('label',{style:'display:flex;gap:6px;align-items:center;margin:0 0 10px;color:var(--ink)'},dc,'শুধু যাদের বাকি')));
 root.append(list);
 const draw=()=>{stuFilter.q=q.value.trim().toLowerCase();stuFilter.batch=bs.value;stuFilter.due=dc.checked;clear(list);
  let rows=all('students').map(s=>{const en=enrollsOfStudent(s.id);let due=0;en.forEach(e=>{if(e.status!=='dropped')due+=feeCalc(e).due});return {s,en,due}});
  stuFilter.st=sts.value;if(sts.value==='_live')rows=rows.filter(r=>r.s.status!=='archived');else if(sts.value==='_active')rows=rows.filter(r=>!r.s.status);else if(sts.value!=='_all')rows=rows.filter(r=>r.s.status===sts.value);
  if(stuFilter.batch)rows=rows.filter(r=>r.en.some(e=>e.batchId===stuFilter.batch));
  if(stuFilter.due)rows=rows.filter(r=>r.due>0);
  if(stuFilter.q)rows=rows.filter(r=>[r.s.sid,r.s.nameEn,r.s.nameBn,r.s.nameAr,r.s.mobile,r.s.email,r.s.fatherEn].join(' ').toLowerCase().includes(stuFilter.q));
  rows.sort((a,b)=>(a.s.sid||'').localeCompare(b.s.sid||''));
  list.append(h('p',{class:'muted small',text:bnd(rows.length)+' জন'}));
  list.append(table([{t:'আইডি',v:r=>r.s.sid},{t:'নাম',v:r=>h('span',null,h('b',{text:r.s.nameEn||r.s.nameBn||'—'}),r.s.nameAr?h('div',{class:'muted small',text:r.s.nameAr,dir:'rtl',style:'text-align:left'}):null)},
   {t:'মোবাইল',v:r=>r.s.mobile},{t:'ব্যাচ',v:r=>h('span',null,r.en.map(e=>h('span',{class:'tag'+(e.status==='dropped'?' bad':''),style:'margin:1px',text:batchName(get('batches',e.batchId))})))},
   {t:'বাকি',cls:'n',v:r=>r.due>0?h('span',{class:'tag bad',text:tk(r.due)}):h('span',{class:'tag ok',text:'নেই'})},{t:'অবস্থা',v:r=>r.s.status?h('span',{class:'tag'+(['suspended','withdrawn'].includes(r.s.status)?' bad':''),text:stLabel(STU_ST,r.s.status)}):''},
   {t:'',cls:'act',v:r=>h('span',null,btn('খুলুন',()=>studentProfile(r.s.id),''),btn('এডিট',()=>studentForm(r.s)))}],rows,'কোনো শিক্ষার্থী পাওয়া যায়নি।'))};
 q.addEventListener('input',draw);bs.addEventListener('change',draw);dc.addEventListener('change',draw);sts.addEventListener('change',draw);draw();
};
const STU_FIELDS=[{sec:'শিক্ষার্থীর তথ্য'},{k:'sid',l:'স্টুডেন্ট আইডি',help:'নতুন হলে নিজে বসবে'},{k:'gender',l:'ভাই / বোন',type:'select',opts:[['','—'],['m','ভাই'],['f','বোন']]},
 {k:'nameEn',l:'নাম (English, সার্টিফিকেট ও রিসিপ্টে যাবে)',full:true},{k:'nameBn',l:'নাম (বাংলা)'},{k:'nameAr',l:'নাম (আরবি)'},
 {k:'fatherEn',l:'পিতার নাম (English)'},{k:'fatherAr',l:'পিতার নাম (আরবি)'},
 {k:'mobile',l:'মোবাইল',type:'tel'},{k:'whatsapp',l:'হোয়াটসঅ্যাপ (আলাদা হলে)',type:'tel'},{k:'email',l:'ইমেইল',type:'email'},{k:'address',l:'ঠিকানা / জেলা'},{k:'guardian',l:'অভিভাবকের নাম ও নম্বর'},{k:'dob',l:'জন্ম তারিখ',type:'date'},{k:'age',l:'বয়স (বছর)',type:'number',help:'জন্ম তারিখ দিলে বয়স নিজে হিসাব হবে'},{k:'marital',l:'বৈবাহিক অবস্থা',type:'select',opts:()=>MARITAL},{k:'occCat',l:'পেশা',type:'select',opts:()=>OCC_CATS},{k:'occupation',l:'বাস্তব জীবনে কী করেন (বিস্তারিত)',ph:'যেমন: ঢাকা বিশ্ববিদ্যালয়ে অনার্স ২য় বর্ষ, বা সফটওয়্যার ইঞ্জিনিয়ার'},{k:'joined',l:'প্রথম ভর্তির তারিখ',type:'date'},{k:'photo',l:'ছবি (আইডি কার্ডের জন্য)',type:'image'},
 {sec:'অবস্থা ও অন্যান্য'},{k:'status',l:'শিক্ষার্থীর অবস্থা',type:'select',opts:()=>STU_ST},{k:'country',l:'দেশ'},{k:'tz',l:'টাইম জোন (বিদেশে থাকলে)',ph:'যেমন: Asia/Riyadh'},{k:'lang',l:'পছন্দের ভাষা',type:'select',opts:[['','—'],['bn','বাংলা'],['en','English'],['ar','العربية']]},
 {k:'source',l:'কোথা থেকে জেনেছেন',type:'select',opts:()=>[['','—']].concat(LEAD_SRC.map(x=>[x,x]))},{k:'tags',l:'ট্যাগ (কমা দিয়ে)',ph:'যেমন: হাফেজ, প্রবাসী'},{k:'note',l:'নোট',type:'textarea',full:true,rows:2}];
const MARITAL=[['','—'],['single','অবিবাহিত'],['married','বিবাহিত'],['other','অন্যান্য']];
const OCC_CATS=[['','—'],['student','শিক্ষার্থী (স্কুল / কলেজ / বিশ্ববিদ্যালয়)'],['madrasa','মাদরাসার শিক্ষার্থী'],['job','চাকরিজীবী'],['business','ব্যবসায়ী'],['teacher','শিক্ষক'],['imam','ইমাম / খতীব / আলেম'],['doctor','ডাক্তার / স্বাস্থ্যকর্মী'],['engineer','ইঞ্জিনিয়ার / আইটি'],['freelancer','ফ্রিল্যান্সার'],['homemaker','গৃহিণী'],['expat','প্রবাসী কর্মজীবী'],['unemployed','বর্তমানে কাজ খুঁজছেন'],['retired','অবসরপ্রাপ্ত'],['other','অন্যান্য']];
function ageOf(s){if(s&&s.dob){const b=new Date(s.dob+'T00:00:00'),n=new Date();if(!isNaN(b)){let a=n.getFullYear()-b.getFullYear();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;if(a>=0&&a<120)return a}}return s&&num(s.age)>0?num(s.age):''}
const occText=s=>[stLabel(OCC_CATS,s.occCat||''),s.occupation].filter(x=>x&&x!=='—').join(' · ');
const STU_ST=[['','চলছে (সক্রিয়)'],['applicant','আবেদনকারী'],['inactive','নিষ্ক্রিয়'],['suspended','স্থগিত'],['graduated','কোর্স শেষ করেছেন'],['withdrawn','চলে গেছেন'],['archived','আর্কাইভ']];
function nextSid(){const s=S();let n=num(s.nextStudent)||1;const used=new Set(all('students').map(x=>x.sid));while(used.has(s.studentPrefix+pad(n,4)))n++;return {sid:s.studentPrefix+pad(n,4),n}}
function studentForm(s,batchId,prefill,onDone){const isNew=!s;s=s?Object.assign({},s):Object.assign({sid:nextSid().sid,joined:today()},prefill||{});
 const fields=STU_FIELDS.slice();if(isNew)fields.push({sec:'ব্যাচে ভর্তি'},{k:'_batch',l:'কোন ব্যাচে ভর্তি হবে',type:'select',opts:()=>[['','এখন না']].concat(batchOpts()),full:true});
 formDialog({title:isNew?'নতুন শিক্ষার্থী':'শিক্ষার্থী এডিট',values:Object.assign({_batch:batchId||''},s),fields,
  onSave:v=>{if(!v.nameEn&&!v.nameBn)return 'নাম লিখুন।';if(v.sid&&all('students').some(x=>x.sid===v.sid&&x.id!==s.id))return 'এই আইডি আগেই আছে। অন্য আইডি দিন।';if(isNew&&!stuDupOk.has(s)){const dd=stuDup(v,s.id);if(dd){stuDupOk.add(s);return T('এই মোবাইল বা ইমেইলে আগে থেকে আছেন')+': '+(dd.nameEn||dd.nameBn)+' ('+dd.sid+'). '+T('তবুও নতুন যোগ করতে আবার সেভ চাপুন।')}}
   const b=v._batch;delete v._batch;if(isNew){if(!v.sid)v.sid=nextSid().sid;const m=new RegExp('^'+S().studentPrefix.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(\\d+)$').exec(v.sid);if(m)DB.settings.nextStudent=Math.max(num(S().nextStudent),Number(m[1])+1)}
   const rec=put('students',Object.assign(s,v));toast('শিক্ষার্থী সেভ হয়েছে');if(onDone)onDone(rec);if(isNew&&b){setTimeout(()=>enrollForm(null,rec.id,b),50);return false}refresh()}})}
function enrollForm(e,studentId,batchId){const isNew=!e;e=e?Object.assign({},e):{studentId,batchId:batchId||'',sc:'none',disc:[],status:'active',date:today()};
 const st=get('students',e.studentId);let curB=e.batchId;
 const discBox=h('div');
 const sumBox=h('div',{class:'sum'});
 const fields=[{k:'batchId',l:'ব্যাচ',type:'select',opts:batchOpts,full:true},{k:'date',l:'ভর্তির তারিখ',type:'date'},{k:'status',l:'অবস্থা',type:'select',opts:[['active','চলছে'],['completed','শেষ করেছে'],['dropped','বাদ দিয়েছে']]},
  {k:'sc',l:'স্কলারশিপ',type:'radio',opts:[['none','নেই'],['half','অর্ধেক'],['full','সম্পূর্ণ (SCLP)']],full:true},
  {node:h('div',null,h('label',{class:'l',text:'ছাড় (ব্যাচের সেটিংস থেকে)'}),discBox)},
  {k:'noCharge',l:'ক্যাশআউট চার্জ যোগ হবে না (ব্যাংকে বা হাতে নগদ দিলে)',type:'check',full:true},{k:'extraAmt',l:'বিশেষ ছাড় (টাকা, ঐচ্ছিক)',type:'number'},{k:'extraBn',l:'বিশেষ ছাড়ের কারণ',ph:'যেমন: ভাই-বোন একসাথে'},
  {node:sumBox},
  {k:'nextDue',l:'পরের কিস্তির তারিখ (বাকি থাকলে)',type:'date'},{k:'plan',l:'কিস্তির নোট',ph:'যেমন: ২ বারে, ভর্তির সময় ২০৪০, এক মাস পর ২০৪০'},
  {k:'marks',l:'ফাইনাল পরীক্ষার নম্বর (পরে দিলেও হবে)',type:'number',step:'0.01'},{k:'certNo',l:'সার্টিফিকেট নং (নিজে বসবে)'}];
 const drawDisc=(api)=>{const bid=api.refs.batchId.value;const b=get('batches',bid);const keep=curB===bid?[...discBox.querySelectorAll('input:checked')].map(c=>c.value):[];
  if(curB!==bid||!discBox.childNodes.length){clear(discBox);const box=h('div',{class:'opts'});(b&&b.discounts||[]).forEach(d=>{const c=h('input',{type:'checkbox',value:d.id});c.checked=(discBox.dataset.init?keep:(e.disc||[])).includes(d.id);box.append(h('label',null,c,(d.bn||d.en)+' ('+tk(d.amt)+')'))});
   if(!box.childNodes.length)box.append(h('span',{class:'muted small',text:'এই ব্যাচে কোনো ছাড় সেট করা নেই'}));discBox.append(box);discBox.dataset.init='1';curB=bid}
  const v=api.read();const tmp={id:e.id||'_tmp',batchId:bid,sc:v.sc,noCharge:v.noCharge,disc:[...discBox.querySelectorAll('input:checked')].map(c=>c.value),extraAmt:v.extraAmt,extraBn:v.extraBn};const c=feeCalc(tmp);
  clear(sumBox).append(h('div',null,'কোর্স ফি',h('b',{text:tk(c.fee)})),h('div',null,'স্কলারশিপ + ছাড়',h('b',{text:tk(c.fee-c.payable)})),h('div',null,'মোট প্রদেয়',h('b',{text:tk(c.payable)})),h('div',null,'পরিশোধিত',h('b',{text:tk(c.paid)})))};
 formDialog({title:(isNew?'ব্যাচে ভর্তি — ':'ভর্তির তথ্য — ')+(st?st.nameEn||st.nameBn:''),values:e,fields,onInput:drawDisc,
  onSave:v=>{if(!v.batchId)return 'ব্যাচ বেছে নিন।';if(isNew&&all('enrollments').some(x=>x.studentId===e.studentId&&x.batchId===v.batchId))return 'এই শিক্ষার্থী এই ব্যাচে আগেই ভর্তি আছে।';if(isNew&&!enrCapOk.has(e)){const cap=batchFull(v.batchId);if(cap){enrCapOk.add(e);return T('এই ব্যাচের আসন পূর্ণ')+' ('+bnd(cap)+'). '+T('তবুও ভর্তি করতে আবার সেভ চাপুন।')}}
   v.disc=[...discBox.querySelectorAll('input:checked')].map(c=>c.value);v.extraEn=v.extraBn?'Special discount ('+v.extraBn+')':'';
   if(v.certNo&&all('enrollments').some(x=>x.certNo===v.certNo&&x.id!==e.id))return 'এই সার্টিফিকেট নম্বর আগেই আরেকজনকে দেওয়া আছে।';
   const rec=put('enrollments',Object.assign(e,v));toast('ভর্তির তথ্য সেভ হয়েছে');refresh();if(isNew)welcomeAfterEnroll(rec||e)}})}
function studentProfile(id){const s=get('students',id);if(!s)return;const box=h('div');
 box.append(h('div',{class:'kv2'},...[['আইডি',s.sid],['নাম',s.nameEn],['বাংলা নাম',s.nameBn],['আরবি নাম',s.nameAr],['পিতা',[s.fatherEn,s.fatherAr].filter(Boolean).join(' · ')],['মোবাইল',s.mobile],['ইমেইল',s.email],['ঠিকানা',s.address],['বয়স',ageOf(s)!==''?bnd(ageOf(s))+' বছর':''],['বৈবাহিক অবস্থা',s.marital?stLabel(MARITAL,s.marital):''],['পেশা',occText(s)],['নোট',s.note]].filter(x=>x[1]).flatMap(([a,b])=>[h('span',{text:a}),h('span',{text:b})])));
 const en=enrollsOfStudent(id);
 box.append(h('h3',{text:'ভর্তি ও ফি'}));
 box.append(table([{t:'ব্যাচ',v:e=>batchLabel(get('batches',e.batchId))},{t:'অবস্থা',v:e=>EST_BN[e.status]||''},{t:'স্কলারশিপ',v:e=>SC_BN[e.sc||'none']},
  {t:'প্রদেয়',cls:'n',v:e=>tk(feeCalc(e).payable)},{t:'পরিশোধিত',cls:'n',v:e=>tk(feeCalc(e).paid)},{t:'বাকি',cls:'n',v:e=>tk(feeCalc(e).due)},
  {t:'',cls:'act',v:e=>h('span',null,btn('পেমেন্ট',()=>{closeDlg();go('pay');payStart(e.batchId,e.id)},''),btn('অভিনন্দন',()=>welcomeDialog(e),''),btn('এডিট',()=>enrollForm(e)),btn('মুছুন',()=>{if(paymentsOf(e.id).length){alert('এই ভর্তির পেমেন্ট আছে। আগে পেমেন্টগুলো মুছুন, অথবা অবস্থা “বাদ দিয়েছে” করে দিন।');return}if(confirmBox('এই ভর্তিটি মুছবেন?')){del('enrollments',e.id);studentProfile(id)}},'bad'))}],en,'কোনো ব্যাচে ভর্তি নেই।'));
 const ps=en.flatMap(e=>paymentsOf(e.id));
 box.append(h('h3',{text:'পেমেন্ট'}));
 box.append(table([{t:'তারিখ',v:p=>fmtDate(p.date)},{t:'রিসিপ্ট নং',v:p=>p.receiptNo},{t:'মাধ্যম',v:p=>methodText(p.method)},{t:'টাকা',cls:'n',v:p=>tk(p.amount)},{t:'',cls:'act',v:p=>btn('রিসিপ্ট',()=>openReceipt(p.id))}],ps,'এখনো কোনো পেমেন্ট নেই।'));
 box.append(h('h3',{text:'হাজিরা ও ফলাফল'}),table([{t:'ব্যাচ',v:e=>batchName(get('batches',e.batchId))},{t:'হাজিরা',v:e=>{const a=attSummary(e);return a.pct==null?'—':bnd(a.pct)+'% ('+bnd(a.P+a.L)+'/'+bnd(a.held)+')'}},{t:'ফলাফল',v:e=>{const r=resultOf(e);return r.pct==null?'—':bnd(pctText(r.pct))+' · '+r.grade}},{t:'সার্টিফিকেট',v:e=>e.certNo||'—'}],en,'—'));
 if(s.photo)box.prepend(h('img',{src:s.photo,alt:'',style:'width:90px;height:110px;object-fit:cover;border-radius:10px;float:right;margin-left:12px'}));
 infoDialog(s.nameEn||s.nameBn,box,[{t:'WhatsApp',cls:'gold',fn:()=>openWa(s.whatsapp||s.mobile,'আসসালামু আলাইকুম '+(s.nameBn||s.nameEn||'')+'।\n')},{t:'ব্যাচে ভর্তি করুন',cls:'',fn:()=>enrollForm(null,id)},{t:'এডিট',fn:()=>studentForm(s)},{t:'শিক্ষার্থী মুছুন',cls:'bad',fn:()=>{if(en.length){alert('আগে এই শিক্ষার্থীর সব ভর্তি মুছুন।');return}if(confirmBox('শিক্ষার্থীকে মুছে ফেলবেন?')){del('students',id);closeDlg();refresh()}}}],true)}
function bulkAdd(){const fields=[{k:'batchId',l:'কোন ব্যাচে ভর্তি হবে',type:'select',opts:()=>[['','কোনো ব্যাচে না']].concat(batchOpts()),full:true},
 {info:'Excel থেকে কলাম কপি করে নিচে পেস্ট করুন। প্রতি লাইনে একজন। কলামের ক্রম: নাম (English) | নাম (আরবি) | পিতার নাম (English) | পিতার নাম (আরবি) | মোবাইল | ইমেইল। যেগুলো নেই, খালি রাখুন।'},
 {k:'txt',l:'তালিকা',type:'textarea',rows:10,full:true,ph:'Farhana Neela\tفرحانة نيلا\tMD. Mahabubul Alam\t\t017XXXXXXXX\tname@gmail.com'}];
 formDialog({title:'তালিকা থেকে শিক্ষার্থী যোগ',fields,values:{batchId:stuFilter.batch},wide:true,saveText:'যোগ করুন',onSave:v=>{
  const rows=String(v.txt||'').split(/\r?\n/).map(l=>l.split(l.includes('\t')?'\t':/\s*[,;]\s*/).map(x=>x.trim())).filter(r=>r[0]);
  if(!rows.length)return 'কোনো নাম পাওয়া যায়নি।';let add=0,skip=0;
  rows.forEach(r=>{if(/^(name|নাম)$/i.test(r[0])){return}
   let st=all('students').find(x=>(x.nameEn||'').toLowerCase()===r[0].toLowerCase()&&(!r[4]||!x.mobile||x.mobile===r[4]));
   if(!st){const ns=nextSid();DB.settings.nextStudent=ns.n+1;st=put('students',{sid:ns.sid,nameEn:r[0],nameAr:r[1]||'',fatherEn:r[2]||'',fatherAr:r[3]||'',mobile:r[4]||'',email:r[5]||'',nameBn:'',gender:'',address:'',note:'',joined:today()});add++}else skip++;
   if(v.batchId&&!all('enrollments').some(x=>x.studentId===st.id&&x.batchId===v.batchId))put('enrollments',{studentId:st.id,batchId:v.batchId,date:today(),sc:'none',disc:[],status:'active'})});
  toast(bnd(add)+' জন নতুন যোগ হয়েছে'+(skip?', '+bnd(skip)+' জন আগেই ছিল':''));refresh()}})}
function exportStudents(){const rows=[['Student ID','Name','Name (Bangla)','Name (Arabic)','Father','Father (Arabic)','Mobile','Email','Address','Age','Marital status','Occupation','Batch','Status','Scholarship','Payable','Paid','Due','Exam marks','Certificate no']];
 all('students').forEach(s=>{const en=enrollsOfStudent(s.id);const base=[s.sid,s.nameEn,s.nameBn,s.nameAr,s.fatherEn,s.fatherAr,s.mobile,s.email,s.address,ageOf(s),s.marital?stLabel(MARITAL,s.marital):'',occText(s)];
  if(!en.length)rows.push(base);en.forEach(e=>{const c=feeCalc(e);rows.push(base.concat([batchLabel(get('batches',e.batchId)),EST_BN[e.status]||'',SC_BN[e.sc||'none'],c.payable,c.paid,c.due,e.marks==null?'':e.marks,e.certNo||'']))})});
 saveFile(csvBlob(rows),'DOA_Students_'+today()+'.csv').then(r=>{if(r!=='empty')toast(r==='saved'?'ফাইল সেভ হয়েছে':'বাতিল হয়েছে')})}


/* ================= universal receipt numbers + manual receipt / certificate / ID card ================= */
function usedRcNos(){const u=new Set();all('payments').forEach(p=>p.receiptNo&&u.add(p.receiptNo.trim()));all('donations').forEach(d=>d.no&&u.add(d.no.trim()));return u}
const rcUni=()=>S().rcUniversal!==false;
function nextUniRc(){const pre=S().rcPrefix||'DOA-';const u=usedRcNos();let n=Math.max(1,num(S().rcNext)||1);while(u.has(pre+pad(n,5)))n++;return pre+pad(n,5)}
function rcTaken(no,exceptId){no=(no||'').trim();return all('payments').some(p=>(p.receiptNo||'').trim()===no&&p.id!==exceptId)||all('donations').some(d=>(d.no||'').trim()===no&&d.id!==exceptId)}
function rcUsed(no){const pre=S().rcPrefix||'DOA-';if(!no||!no.startsWith(pre))return;const m=/(\d+)$/.exec(no.slice(pre.length));if(m)DB.settings.rcNext=Math.max(num(S().rcNext)||1,Number(m[1])+1)}
function dupRcNos(){const c={};all('payments').forEach(p=>{const k=(p.receiptNo||'').trim();if(k)c[k]=(c[k]||0)+1});all('donations').forEach(d=>{const k=(d.no||'').trim();if(k)c[k]=(c[k]||0)+1});return Object.keys(c).filter(k=>c[k]>1)}
/* ---- manual receipt (anyone, not tied to a batch) ---- */
function manualReceiptForm(p){const isNew=!p;const m=Object.assign({name:'',sid:'',mobile:'',email:'',prog:'',lb:'',ins:'',start:'',time:'',desc:'',fee:'',disc:'',prev:''},(p&&p.m)||{});
 const v0=Object.assign({},m,isNew?{no:nextUniRc(),date:today(),amount:'',method:'',trx:'',recv:(recvOpts()[0]||[''])[0],note:'',acc:true}:{no:p.receiptNo,date:p.date,amount:p.amount,method:p.method,trx:p.trx,recv:p.recv,note:p.note,acc:!p.noAcc});
 formDialog({title:isNew?'হাতে লিখে রিসিপ্ট':'রিসিপ্ট '+p.receiptNo,values:v0,wide:true,fields:[{sec:'যাকে দেবেন'},{k:'name',l:'নাম',full:true},{k:'sid',l:'আইডি (থাকলে)'},{k:'mobile',l:'মোবাইল',type:'tel'},{k:'email',l:'ইমেইল',type:'email'},
  {sec:'কিসের জন্য'},{k:'prog',l:'কোর্স / প্রোগ্রামের নাম',full:true},{k:'lb',l:'লেভেল / ব্যাচ'},{k:'ins',l:'শিক্ষক'},{k:'start',l:'শুরু'},{k:'time',l:'সময়'},{k:'desc',l:'বিবরণের লাইন',ph:'যেমন: Course fee — Level 1',full:true},
  {sec:'টাকা'},{k:'fee',l:'মোট ফি',type:'number'},{k:'disc',l:'ছাড় / স্কলারশিপ',type:'number'},{k:'prev',l:'আগে দিয়েছে',type:'number'},{k:'amount',l:'এবার পেলাম',type:'number'},{k:'date',l:'তারিখ',type:'date'},{k:'method',l:'মাধ্যম',type:'select',opts:methodOpts},{k:'trx',l:'ট্রানজেকশন আইডি'},{k:'recv',l:'গ্রহণকারী',type:'select',opts:recvOpts},{k:'no',l:'রিসিপ্ট নং',help:'সব রিসিপ্টের নম্বর আলাদা থাকবে'},{k:'note',l:'নোট',full:true},
  {k:'acc',l:'এই টাকা হিসাবে আয় হিসেবে ধরুন',type:'check',full:true,help:'আগের কোনো রিসিপ্ট আবার বানালে টিক তুলে দিন, যাতে আয় দুবার না ধরা হয়'}],
  extraBtns:isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(confirmBox('এই রিসিপ্টটি মুছবেন?')){del('payments',p.id);closeDlg();refresh()}}}],
  onSave:v=>{if(!v.name)return 'নাম লিখুন।';if(!(num(v.amount)>0))return 'টাকার পরিমাণ লিখুন।';v.no=(v.no||'').trim();if(!v.no)return 'রিসিপ্ট নম্বর দিন।';if(rcTaken(v.no,p&&p.id))return 'এই রিসিপ্ট নম্বর আগেই ব্যবহার হয়েছে। অন্য নম্বর দিন।';
   const mm={};Object.keys(m).forEach(k=>mm[k]=v[k]);const fee=num(v.fee)||num(v.amount)+num(v.prev)+num(v.disc);
   const rec=Object.assign(p||{},{kind:'manual',m:mm,receiptNo:v.no,date:v.date,amount:num(v.amount),method:v.method,trx:v.trx,recv:v.recv,note:v.note,noAcc:!v.acc,snap:{fee,sc:'none',sch:0,ds:num(v.disc)?[{en:'Discount / scholarship',bn:'ছাড় / স্কলারশিপ',amt:num(v.disc)}]:[],payable:Math.max(0,fee-num(v.disc)),prev:num(v.prev),desc:v.desc}});
   const r=put('payments',rec);rcUsed(v.no);closeDlg();refresh();openReceipt(r.id);toast('রিসিপ্ট সেভ হয়েছে');return false}})}
function manualReceiptData(p){const m=p.m||{};return {p,e:null,s:{nameEn:m.name,nameBn:m.name,sid:m.sid,mobile:m.mobile,email:m.email},b:{titleEn:m.lb,titleBn:m.lb,insEn:m.ins,insBn:m.ins,startEn:m.start,startBn:m.start,timeEn:m.time,timeBn:m.time},c:{nameEn:m.prog,nameBn:m.prog,shortEn:'',shortBn:''},snap:p.snap||{fee:num(p.amount),sc:'none',sch:0,ds:[],payable:num(p.amount),prev:0}}}
/* ---- manual certificate & ID card (kept in the "issued" list) ---- */
const issState={};
function nextManCert(){const pre=S().mcPrefix||'DOA-MC-';const u=new Set(all('enrollments').map(e=>e.certNo).concat(all('issued').map(x=>x.no)).filter(Boolean));let n=1;while(u.has(pre+pad(n,4)))n++;return pre+pad(n,4)}
function manualCertData(x){return {no:x.no||'',nameEn:x.nameEn||'',nameAr:x.nameAr||'',fatherEn:x.fatherEn||'',fatherAr:x.fatherAr||'',score:x.score||'',date:fmtDate(x.date||'','en'),levelAr:x.levelAr||'',bodyEn:lines(x.bodyEn),bodyAr:lines(x.bodyAr),passPct:x.passPct,sig:!!S().sigOnCert}}
function manualCertForm(x){const isNew=!x;x=Object.assign({kind:'cert',no:nextManCert(),date:today(),tplBatch:''},x||{});
 const prev=h('canvas',{width:CW,height:CH,style:'width:100%;height:auto;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.1)'});let t=0;
 const redraw=api=>{clearTimeout(t);t=setTimeout(()=>{const v=api?api.read():x;drawCert(prev,manualCertData(Object.assign({},x,v))).catch(()=>{})},250)};
 formDialog({title:isNew?'হাতে লিখে সার্টিফিকেট':'সার্টিফিকেট '+x.no,values:x,wide:true,
  fields:[{k:'tplBatch',l:'কোন ব্যাচের লেখা নেবেন (ঐচ্ছিক)',type:'select',opts:()=>[['','নিজে লিখব']].concat(batchOpts()),full:true},{k:'nameEn',l:'নাম (English)'},{k:'nameAr',l:'নাম (আরবি)'},{k:'fatherEn',l:'পিতার নাম (English)'},{k:'fatherAr',l:'পিতার নাম (আরবি)'},
   {k:'score',l:'প্রাপ্ত নম্বর / শতাংশ',ph:'যেমন: 92%'},{k:'date',l:'ইস্যুর তারিখ',type:'date'},{k:'no',l:'সার্টিফিকেট নং'},{k:'levelAr',l:'লেভেলের নাম (আরবি)'},{k:'bodyEn',l:'মূল লেখা (English, প্রতি লাইনে একটি লাইন)',type:'textarea',rows:3,full:true},{k:'bodyAr',l:'মূল লেখা (আরবি)',type:'textarea',rows:3,full:true},{k:'note',l:'নোট (শুধু আপনার জন্য)',full:true},{node:prev}],
  onInput:api=>{const tb=api.refs.tplBatch;if(tb&&tb.value&&tb.dataset.last!==tb.value){tb.dataset.last=tb.value;const b=get('batches',tb.value);if(b){api.refs.levelAr.value=b.certLevelAr||'';api.refs.bodyEn.value=b.certBodyEn||'';api.refs.bodyAr.value=b.certBodyAr||''}}redraw(api)},
  extraBtns:[{t:'PDF',fn:async api=>{const v=Object.assign({},x,api.read());const cv=document.createElement('canvas');await drawCert(cv,manualCertData(v));const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'});pdf.addImage(cv.toDataURL('image/jpeg',0.93),'JPEG',0,0,297,210);saveFile(pdf.output('blob'),(v.no?safeName(v.no)+'_':'')+safeName(v.nameEn||'Certificate').replace(/ /g,'-')+'.pdf')}},
   {t:'PNG',fn:async api=>{const v=Object.assign({},x,api.read());const cv=document.createElement('canvas');await drawCert(cv,manualCertData(v));const bl=await new Promise(q=>cv.toBlob(q,'image/png'));shareOrSave(bl,(v.no?safeName(v.no)+'_':'')+safeName(v.nameEn||'Certificate').replace(/ /g,'-')+'.png')}}].concat(isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(confirmBox('মুছবেন?')){del('issued',x.id);closeDlg();refresh()}}}]),
  onSave:v=>{if(!v.nameEn&&!v.nameAr)return 'নাম লিখুন।';if(v.no&&(all('enrollments').some(e=>e.certNo===v.no)||all('issued').some(i=>i.no===v.no&&i.id!==x.id)))return 'এই সার্টিফিকেট নম্বর আগেই আছে।';put('issued',Object.assign(x,v,{kind:'cert'}));refresh();toast('সেভ হয়েছে')}});
 redraw()}
function manualIdForm(x){const isNew=!x;x=Object.assign({kind:'idcard',manual:true},x||{});
 const prev=h('canvas',{style:'width:100%;max-width:'+(ID_PORTRAIT.includes(String(S().idCard||'6'))?'240px':'420px')+';height:auto;border-radius:12px;box-shadow:0 2px 8px rgba(0,0,0,.1)'});let t=0;
 const redraw=api=>{clearTimeout(t);t=setTimeout(()=>{const v=api?api.read():x;drawIdCard(prev,Object.assign({},x,v,{manual:true})).catch(()=>{})},250)};
 formDialog({title:isNew?'হাতে লিখে আইডি কার্ড':'আইডি কার্ড — '+(x.nameEn||''),values:x,wide:true,
  fields:[{k:'nameEn',l:'নাম (English)'},{k:'nameAr',l:'নাম (আরবি)'},{k:'sid',l:'আইডি নম্বর'},{k:'mobile',l:'মোবাইল',type:'tel'},{k:'role',l:'পরিচয়',type:'select',opts:[['STUDENT ID','শিক্ষার্থী'],['STAFF ID','শিক্ষক / কর্মী'],['TUTOR ID','টিউটর'],['GUEST','অতিথি']]},{k:'course',l:'কোর্স / পদ'},{k:'valid',l:'মেয়াদ',type:'date'},{k:'photo',l:'ছবি',type:'image'},{node:prev}],
  onInput:api=>redraw(api),
  extraBtns:[{t:'PNG',fn:async api=>{const v=Object.assign({},x,api.read(),{manual:true});const cv=document.createElement('canvas');await drawIdCard(cv,v);const bl=await new Promise(q=>cv.toBlob(q,'image/png'));shareOrSave(bl,'ID_'+safeName(v.sid||'')+'_'+safeName(v.nameEn||'Card').replace(/ /g,'-')+'.png')}}].concat(isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(confirmBox('মুছবেন?')){del('issued',x.id);closeDlg();refresh()}}}]),
  onSave:v=>{if(!v.nameEn)return 'নাম (English) লিখুন।';put('issued',Object.assign(x,v,{kind:'idcard',manual:true}));refresh();toast('সেভ হয়েছে')}});
 redraw()}
function issuedPanel(kind){const rows=all('issued').filter(x=>x.kind===kind).sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''));
 return h('div',{class:'panel'},h('div',{class:'tbar',style:'margin:0 0 8px'},h('h3',{class:'grow',style:'margin:0',text:kind==='cert'?'হাতে লিখে দেওয়া সার্টিফিকেট':'হাতে লিখে দেওয়া আইডি কার্ড'}),btn(kind==='cert'?'+ নতুন সার্টিফিকেট':'+ নতুন আইডি কার্ড',()=>kind==='cert'?manualCertForm():manualIdForm(),'')),
  table([{t:kind==='cert'?'নং':'আইডি',v:x=>kind==='cert'?x.no:x.sid},{t:'নাম',v:x=>x.nameEn||x.nameAr},{t:kind==='cert'?'তারিখ':'কোর্স / পদ',v:x=>kind==='cert'?fmtDate(x.date):x.course},{t:'',cls:'act',v:x=>btn('খুলুন',()=>kind==='cert'?manualCertForm(x):manualIdForm(x),'')}],rows,'এখনো কিছু নেই। ব্যাচে ভর্তি নেই এমন কাউকে দিতে উপরের বোতাম চাপুন।'))}


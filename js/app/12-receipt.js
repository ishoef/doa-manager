/* ================= receipt ================= */
const RT={en:{a:'PAYMENT RECEIPT',b:'পেমেন্ট রিসিপ্ট',no:'Receipt no.',date:'Date of issue',status:'Payment status',full:'PAID IN FULL',part:'PARTIALLY PAID',sclp:'FULL SCHOLARSHIP',
  billed:'Billed to',name:'Student name',sid:'Student ID',mobile:'Mobile',email:'Email',prog:'Programme',lb:'Level / Batch',ins:'Instructor',start:'Classes begin',time:'Class time',
  desc:'DESCRIPTION',amt:'AMOUNT (BDT)',payable:'Total payable',prev:'Paid earlier',paid:'Amount received',bal:'Balance due',pd:'Payment details',method:'Payment method',trx:'Transaction ID',recv:'Received by',fee:'Course fee',scFull:'Full Scholarship (SCLP)',scHalf:'Half Scholarship'},
 bn:{a:'পেমেন্ট রিসিপ্ট',b:'PAYMENT RECEIPT',no:'রিসিপ্ট নং',date:'ইস্যুর তারিখ',status:'পেমেন্টের অবস্থা',full:'সম্পূর্ণ পরিশোধিত',part:'আংশিক পরিশোধিত',sclp:'সম্পূর্ণ স্কলারশিপ',
  billed:'শিক্ষার্থীর তথ্য',name:'নাম',sid:'স্টুডেন্ট আইডি',mobile:'মোবাইল',email:'ইমেইল',prog:'কোর্সের তথ্য',lb:'লেভেল / ব্যাচ',ins:'শিক্ষক',start:'ক্লাস শুরু',time:'ক্লাসের সময়',
  desc:'বিবরণ',amt:'পরিমাণ (টাকা)',payable:'মোট প্রদেয়',prev:'আগে পরিশোধিত',paid:'এবার পরিশোধিত',bal:'বাকি',pd:'পেমেন্টের বিবরণ',method:'পেমেন্ট মাধ্যম',trx:'ট্রানজেকশন আইডি',recv:'গ্রহণকারী',fee:'কোর্স ফি',scFull:'সম্পূর্ণ স্কলারশিপ (SCLP)',scHalf:'অর্ধেক স্কলারশিপ'}};
let rcCur=null,rcLang='en';
try{rcLang=localStorage.getItem('doa_cms_rclang')||'en'}catch(e){}
function openReceipt(pid){rcCur=pid;$('rcMsg').textContent='';const d=$('rcDlg');if(!d.open)d.showModal();renderReceipt();setTimeout(fitRc,30)}
$('rcX').addEventListener('click',()=>$('rcDlg').close());
$('rcLang').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;rcLang=b.dataset.l;try{localStorage.setItem('doa_cms_rclang',rcLang)}catch(x){}renderReceipt()});
function rcSet(id,v){$(id).textContent=v||'—'}
function receiptData(p){if(p.kind==='manual')return manualReceiptData(p);if(p.progId){const pr=get('tprogs',p.progId)||{};const s=get('students',p.studentId)||progStudents(pr)[0]||{};const tn=staffName(pr.tutorId);const sj=subjName(pr.subjectId);
  const b={titleEn:pr.code||progName(pr),titleBn:progName(pr),insEn:tn,insBn:tn,startEn:pr.startDate?fmtDate(pr.startDate,'en'):'',startBn:pr.startDate?fmtDate(pr.startDate):'',timeEn:pr.time||'',timeBn:pr.time?bnd(pr.time):''};
  const c={nameEn:'Private Tutoring — '+sj,nameBn:'প্রাইভেট টিউটরিং — '+sj,shortEn:'Private Tutoring',shortBn:'প্রাইভেট টিউটরিং'};
  const f=progFee(pr);const prev=all('payments').filter(q=>q.progId===pr.id&&q.id!==p.id&&((q.date||'')<(p.date||'')||((q.date||'')===(p.date||'')&&(q.createdAt||'')<(p.createdAt||'')))).reduce((a,q)=>a+num(q.amount),0);
  return {p,e:null,s,b,c,snap:p.snap||{fee:f.fee,sc:'none',sch:0,ds:f.disc?[{en:'Discount',bn:'ছাড়',amt:f.disc}]:[],payable:f.payable,prev}}}
 const e=get('enrollments',p.enrollmentId)||{};const s=studentOf(e)||{};const b=get('batches',p.batchId||e.batchId)||{};const c=courseOf(b)||{};
 const snap=p.snap||(()=>{const x=feeCalc(e);const prev=paymentsOf(e.id).filter(q=>q.id!==p.id&&((q.date||'')<(p.date||'')||((q.date||'')===(p.date||'')&&(q.createdAt||'')<(p.createdAt||'')))).reduce((a,q)=>a+num(q.amount),0);return {fee:x.fee,sc:x.sc,sch:x.sch,ds:x.ds,payable:x.payable,prev}})();
 return {p,e,s,b,c,snap}}
function renderReceipt(){const p=get('payments',rcCur);if(!p)return;const l=rcLang,t=RT[l],st=S();const {s,b,c,snap}=receiptData(p);const rc=$('rc');
 document.querySelectorAll('#rcLang button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.l===l));
 rc.className='lang-'+l;rc.style.setProperty('--p',st.p);rc.style.setProperty('--a',st.a);rc.style.setProperty('--a2',st.a+'2e');rc.style.setProperty('--a3',st.a);
 $('rc_logo').src=st.logo||ASSET.logo;$('t_a').textContent=t.a;$('t_b').textContent=t.b;
 document.querySelectorAll('#rc [data-t]').forEach(x=>{x.textContent=t[x.dataset.t]||''});
 const bnL=l==='bn';const money=n=>{const v=Math.round(n).toLocaleString('en-US');return bnL?bnd(v):v+'.00'};
 rcSet('o_no',p.receiptNo);rcSet('o_date',fmtDate(p.date,l));
 const paidNow=num(p.amount),bal=Math.max(0,snap.payable-snap.prev-paidNow);
 const pill=$('o_status');const full=bal===0;pill.textContent=snap.sc==='full'?t.sclp:(full?t.full:t.part);pill.className='pill'+(full?'':' part');
 rcSet('o_name',bnL?(s.nameBn||s.nameEn):s.nameEn||s.nameBn);rcSet('o_sid',s.sid);rcSet('o_mobile',bnL?bnd(s.mobile||''):s.mobile);rcSet('o_email',s.email);
 $('o_prog').textContent=bnL?(c.nameBn||c.nameEn||''):(c.nameEn||c.nameBn||'');
 rcSet('o_lb',bnL?b.titleBn:b.titleEn);rcSet('o_ins',bnL?b.insBn:b.insEn);rcSet('o_start',bnL?b.startBn:b.startEn);rcSet('o_time',bnL?b.timeBn:b.timeEn);
 const feeLine=snap.desc||(bnL?t.fee+' — '+(b.titleBn||''):t.fee+' — '+(b.titleEn||'')).replace(/ — $/,'');
 const rows=[[feeLine,money(snap.fee)]];if(snap.sch>0)rows.push([snap.sc==='full'?t.scFull:t.scHalf,'('+money(snap.sch)+')']);(snap.ds||[]).forEach(d=>rows.push([bnL?(d.bn||d.en):(d.en||d.bn),'('+money(d.amt)+')']));
 const tb=clear($('o_rows'));rows.forEach(r=>tb.append(h('tr',null,h('td',{text:r[0]}),h('td',{text:r[1]}))));
 const tot=clear($('o_tot'));const tl=[[t.payable,snap.payable,'']];if(snap.prev>0)tl.push([t.prev,snap.prev,'']);tl.push([t.paid,paidNow,'strong'],[t.bal,bal,'']);
 tl.forEach(([a,v,cls])=>tot.append(h('div',{class:cls},h('span',{text:a}),h('span',{text:money(v)}))));
 rcSet('o_method',methodText(p.method,l));rcSet('o_trx',p.trx);rcSet('o_recv',p.recv);
 const n=clear($('o_notes'));[bnL?st.n1Bn:st.n1En,bnL?st.n2Bn:st.n2En].filter(Boolean).forEach(x=>n.append(h('div',{text:x})));
 if(p.note)n.append(h('div',{text:p.note}));
 const cg=bnL?st.cgBn:st.cgEn;if(cg)n.append(h('div',{class:'cg',text:cg}));
 const si=$('o_sigimg'),sg=si.parentNode;if(st.sig&&st.sigOnReceipt){si.src=st.sig;sg.classList.add('has')}else{si.removeAttribute('src');sg.classList.remove('has')}
 $('o_signame').textContent=bnL?st.dirNameBn:st.dirNameEn;$('o_sigtitle').textContent=bnL?st.dirTitleBn:st.dirTitleEn;
 $('o_acad').textContent=st.rcFooter;$('o_footr').textContent=bnL?[c.shortBn,b.titleBn].filter(Boolean).join(' · '):[c.shortEn,b.titleEn].filter(Boolean).join(' · ');
 fitRc()}
function fitRc(){const box=$('rcBox'),sc=$('rcScaler');if(!box.clientWidth)return;const k=Math.min(1,box.clientWidth/794);sc.style.transform='scale('+k+')';box.style.height=(1123*k)+'px'}
window.addEventListener('resize',()=>{if($('rcDlg').open)fitRc()});
async function snapReceipt(){if(document.fonts&&document.fonts.ready)await document.fonts.ready;const sc=$('rcScaler');const old=sc.style.transform;sc.style.transform='none';
 try{return await html2canvas($('rc'),{scale:3,backgroundColor:'#ffffff'})}finally{sc.style.transform=old}}
async function saveReceipt(kind){const p=get('payments',rcCur);if(!p)return;const {s}=receiptData(p);$('rcMsg').textContent='তৈরি হচ্ছে...';
 try{const cv=await snapReceipt();let blob;
  if(kind==='pdf'){const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});pdf.addImage(cv.toDataURL('image/jpeg',0.95),'JPEG',0,0,210,297);blob=pdf.output('blob')}
  else blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const ext=kind==='share'?'png':kind;const fn=(safeName(s.nameEn||s.nameBn)||'Receipt')+' - '+safeName(p.receiptNo).replace(/ /g,'-')+'.'+ext;
  const r=kind==='share'?await shareFile(blob,fn):await saveFile(blob,fn);$('rcMsg').textContent=r==='shared'?'শেয়ার করা হয়েছে':r==='saved'?'সেভ হয়েছে: '+fn+(kind==='share'?' — এখন WhatsApp-এ ছবিটা পাঠাতে পারেন।':''):'বাতিল হয়েছে।';
  if(kind==='share'&&r==='saved'){const {e,b,c}=receiptData(p);if(s.mobile||s.whatsapp)openWa(s.whatsapp||s.mobile,e?fillTpl((msgTpls().find(t=>t.n==='পেমেন্ট পেয়েছি')||{t:''}).t,tplVars(e)):'আসসালামু আলাইকুম।\n'+(c.nameBn||b.titleBn||'')+' এর '+bnd(Math.round(num(p.amount)).toLocaleString('en-US'))+' টাকা পেয়েছি। রিসিপ্ট নং '+p.receiptNo+'।\nজাযাকাল্লাহু খাইরান।\n— '+(S().academyBn||''))}}
 catch(e){$('rcMsg').textContent='সেভ করা গেল না। আবার চেষ্টা করুন।'}}
$('rcPng').addEventListener('click',()=>saveReceipt('png'));$('rcShare').addEventListener('click',()=>saveReceipt('share'));$('rcPdf').addEventListener('click',()=>saveReceipt('pdf'));


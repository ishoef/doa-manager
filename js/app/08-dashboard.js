/* ================= dashboard ================= */
VIEWS.dash=function(root){clear(root);
 const td=today(),m=td.slice(0,7);const en=all('enrollments');
 let due=0;const dues=[];
 en.forEach(e=>{if(e.status==='dropped')return;const c=feeCalc(e);due+=c.due;if(c.due>0)dues.push({e,c})});
 const pm=all('payments').filter(p=>!p.noAcc&&(p.date||'').slice(0,7)===m).reduce((a,p)=>a+num(p.amount),0);
 const led=all('ledger');const exM=led.filter(x=>x.type==='expense'&&isPaidLed(x)&&(x.date||'').slice(0,7)===m).reduce((a,x)=>a+num(x.amount),0);
 const inAll=all('payments').reduce((a,p)=>a+num(p.amount),0)+led.filter(x=>x.type==='income').reduce((a,x)=>a+num(x.amount),0);
 const exAll=led.filter(x=>x.type==='expense').reduce((a,x)=>a+num(x.amount),0);
 const hr=new Date().getHours();
 root.append(LANG==='en'?h('h2',{text:'Assalamu alaikum'+(S().dirNameEn?', '+S().dirNameEn.replace(/^Ustaz\s*/i,''):'')+'!'}):h('h2',{text:'আসসালামু আলাইকুম'+(S().dirNameBn?', '+S().dirNameBn.replace(/^উস্তায\s*/,''):'')+'!'}),h('p',{class:'muted',style:'margin-top:-8px',text:fmtDate(td,LANG)+' · '+(LANG==='en'?S().academyEn:S().academyBn||'')}));
 const lb=DB.meta.lastBackup;const days=lb?Math.floor((Date.now()-new Date(lb).getTime())/864e5):null;
 if(!S().syncUrl&&DB.meta.changedSinceBackup&&(days==null||days>=7))root.append(h('div',{class:'note'},h('b',{text:'ব্যাকআপ নেওয়ার সময় হয়েছে। '}),(lb?'শেষ ব্যাকআপ '+bnd(days)+' দিন আগে। ':'এখনো কোনো ব্যাকআপ বা অনলাইন সিঙ্ক নেই। '),btn('ব্যাকআপ নিন',()=>backupDownload(),'gold'),' ',btn('অনলাইন সিঙ্ক চালু করুন',()=>go('sync'))));
 root.append(h('div',{class:'qa'},...[['➕','নতুন ভর্তি',()=>{go('students');studentForm(null,'')}],['💳','পেমেন্ট নিন',()=>go('pay')],['🗓','আজকের হাজিরা',()=>{go('classes');classToday()}],['🧾','পরীক্ষার নম্বর',()=>go('exams')],['➖','খরচ লিখুন',()=>{go('acc');ledgerForm({type:'expense'})}],['📝','নতুন জিজ্ঞাসা',()=>{go('leads');leadForm()}],['⏰','বকেয়া রিমাইন্ডার',()=>go('dues')],['☁','সিঙ্ক / ব্যাকআপ',()=>S().syncUrl?syncNow():go('sync')]].map(([ic,t,fn])=>h('button',{type:'button',onclick:fn},h('span',{class:'ic',text:ic}),t))));
 const act=all('enrollments').filter(e=>e.status==='active').length;
 root.append(h('div',{class:'statgrid'},
  stat('মোট শিক্ষার্থী',bnd(all('students').length),'navy'),stat('চলমান ভর্তি',bnd(act)),
  stat('এ মাসে আদায়',tk(pm),'ok'),stat('মোট বকেয়া',tk(due),due>0?'bad':''),
  stat('এ মাসে খরচ',tk(exM),'gold'),stat('সব অ্যাকাউন্টে মোট',tk(acctList().reduce((a,k)=>a+acctBal(k),0))),stat('চলমান প্রাইভেট প্রোগ্রাম',bnd(all('tprogs').filter(p=>p.status==='active').length))));
 const al=alertsList().filter(x=>x.lvl!=='info');if(al.length)root.append(h('div',{class:'panel',style:'padding:10px 14px'},h('div',{class:'btns',style:'margin:0;gap:6px'},...al.slice(0,6).map(x=>h('button',{type:'button',class:'btn sm ghost',onclick:()=>{if(x.fn)x.fn();go(x.view)}},(x.lvl==='bad'?'🔴 ':'🟠 ')+x.txt)))));
 const nts=all('notices').filter(n=>noticeLive(n)).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.from||'').localeCompare(a.from||''));if(nts.length)root.append(h('div',{class:'panel'},h('h3',{text:'নোটিশ বোর্ড',style:'margin-top:0'}),...nts.slice(0,4).map(n=>h('div',{class:'ntc'+(n.pri==='urgent'?' urgent':'')},h('b',{text:(n.pinned?'📌 ':'')+n.title}),h('div',{class:'small',style:'white-space:pre-wrap',text:(n.body||'').slice(0,220)})))));
 const g=h('div',{class:'grid2'});root.append(g);
 // today's classes
 const tc=all('classes').filter(c=>c.date===td).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 g.append(h('div',{class:'panel'},h('h3',{text:'আজকের ক্লাস',style:'margin-top:0'}),
  table([{t:'ব্যাচ',v:c=>batchName(get('batches',c.batchId))},{t:'সময়',v:c=>c.time?bnd(c.time):''},{t:'হাজিরা',v:c=>{const st=attStats(c);return st.total?bnd(st.P+st.L)+'/'+bnd(st.total):'নেওয়া হয়নি'}},{t:'',cls:'act',v:c=>btn('হাজিরা নিন',()=>{go('classes');attendanceDlg(c.id)},'')}],tc,'আজ কোনো ক্লাস নির্ধারিত নেই। ব্যাচে ক্লাসের দিন দিয়ে “ক্লাস ও হাজিরা” থেকে রুটিন বানাতে পারেন।')));
 // follow-ups
 const fu=all('leads').filter(l=>(l.status==='new'||l.status==='follow')&&(!l.nextFollow||l.nextFollow<=td));
 g.append(h('div',{class:'panel'},h('h3',{text:'আজ যোগাযোগ করার কথা ('+bnd(fu.length)+')',style:'margin-top:0'}),
  table([{t:'নাম',v:l=>l.name},{t:'মোবাইল',v:l=>l.mobile},{t:'',cls:'act',v:l=>h('span',null,btn('WhatsApp',()=>openWa(l.mobile,'আসসালামু আলাইকুম '+l.name+'।\n')),btn('খুলুন',()=>{go('leads');leadForm(l)},''))}],fu.slice(0,8),'আজ কারও সাথে যোগাযোগের কথা নেই।')));
 dues.sort((a,b)=>(a.e.nextDue||'9').localeCompare(b.e.nextDue||'9')||b.c.due-a.c.due);
 g.append(h('div',{class:'panel'},h('h3',{text:'যাদের টাকা বাকি ('+bnd(dues.length)+' জন)',style:'margin-top:0'}),
  table([{t:'নাম',v:r=>{const s=studentOf(r.e);return s?s.nameEn||s.nameBn:'—'}},{t:'বাকি',cls:'n',v:r=>tk(r.c.due)},{t:'কিস্তির তারিখ',v:r=>r.e.nextDue?h('span',{class:'tag '+(r.e.nextDue<td?'bad':'warn'),text:fmtDate(r.e.nextDue)}):'—'},
   {t:'',cls:'act',v:r=>btn('পেমেন্ট',()=>{go('pay');payStart(r.e.batchId,r.e.id)},'')}],dues.slice(0,8),'কারও টাকা বাকি নেই, আলহামদুলিল্লাহ।'),dues.length>8?h('div',{class:'btns'},btn('সব দেখুন',()=>go('dues'))):null));
 const rec=all('payments').sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,6);
 g.append(h('div',{class:'panel'},h('h3',{text:'সাম্প্রতিক পেমেন্ট',style:'margin-top:0'}),
  table([{t:'তারিখ',v:p=>fmtDate(p.date)},{t:'নাম',v:p=>{const s=studentOf(get('enrollments',p.enrollmentId));return s?s.nameEn:'—'}},{t:'টাকা',cls:'n',v:p=>tk(p.amount)},{t:'',cls:'act',v:p=>btn('রিসিপ্ট',()=>openReceipt(p.id))}],rec,'এখনো কোনো পেমেন্ট নেই।')));
 root.append(h('div',{class:'panel'},h('h3',{text:'গত ৬ মাসের আয় ও খরচ',style:'margin-top:0'}),monthChart(6)));
 const bl=all('batches').filter(b=>b.status!=='completed');
 if(bl.length){root.append(h('h3',{text:'চলমান ও আসন্ন ব্যাচ'}));root.append(batchSummaryTable(bl))}
};
function batchSummaryTable(bl){return table([{t:'ব্যাচ',v:b=>batchLabel(b)},{t:'অবস্থা',v:b=>h('span',{class:'tag '+(b.status==='running'?'ok':b.status==='completed'?'':'gold'),text:ST_BN[b.status]||''})},
 {t:'শিক্ষার্থী',cls:'n',v:b=>bnd(enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').length)+(num(b.seats)?' / '+bnd(b.seats):'')},
 {t:'মোট প্রদেয়',cls:'n',v:b=>tk(sumB(b,'payable'))},{t:'আদায়',cls:'n',v:b=>tk(sumB(b,'paid'))},{t:'বাকি',cls:'n',v:b=>tk(sumB(b,'due'))},
 {t:'খরচ',cls:'n',v:b=>tk(all('ledger').filter(x=>x.type==='expense'&&x.batchId===b.id).reduce((a,x)=>a+num(x.amount),0))}],bl)}
function sumB(b,k){return enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').reduce((a,e)=>a+feeCalc(e)[k],0)}


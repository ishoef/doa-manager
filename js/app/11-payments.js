/* ================= payments ================= */
const payState={batch:'',enr:'',q:'',listBatch:''};
function payStart(batchId,enrId){payState.batch=batchId||'';payState.enr=enrId||'';refresh()}
VIEWS.pay=function(root){clear(root);
 root.append(h('div',{class:'tbar'},h('h2',{class:'grow',style:'margin:0',text:'পেমেন্ট নিন ও রিসিপ্ট বানান'}),btn('+ হাতে লিখে রিসিপ্ট (যে কাউকে)',()=>manualReceiptForm(),'gold')));
 const p=h('div',{class:'panel'});root.append(p);
 if(!payState.batch){const act=all('batches').filter(b=>b.status!=='completed');if(act.length)payState.batch=act[0].id}
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));if(payState.batch)bs.value=payState.batch;
 const ss=h('select');
 const sum=h('div',{class:'sum'});
 const discBox=h('div',{class:'discbox'});
 const f={amount:h('input',{type:'number',min:'0',step:'1',inputMode:'numeric'}),date:h('input',{type:'date',value:today()}),method:h('select'),trx:h('input',{type:'text',placeholder:'যেমন: 8N7A6B5C4D'}),recv:h('select'),no:h('input',{type:'text'}),note:h('input',{type:'text',placeholder:'ঐচ্ছিক'})};
 methodOpts().forEach(([v,t])=>f.method.append(h('option',{value:v,text:t})));recvOpts().forEach(([v,t])=>f.recv.append(h('option',{value:v,text:t})));
 try{const lr=localStorage.getItem('doa_cms_lastrecv');if(lr&&[...f.recv.options].some(o=>o.value===lr))f.recv.value=lr}catch(e){}
 const err=h('div',{class:'err',role:'alert'});
 const fillStudents=()=>{clear(ss);const en=enrollsOfBatch(bs.value).map(e=>({e,s:studentOf(e),c:feeCalc(e)})).filter(x=>x.s).sort((a,b)=>(a.s.nameEn||'').localeCompare(b.s.nameEn||''));
  ss.append(h('option',{value:'',text:en.length?'— শিক্ষার্থী বেছে নিন ('+bnd(en.length)+' জন) —':'— এই ব্যাচে কেউ ভর্তি নেই —'}));
  en.forEach(x=>ss.append(h('option',{value:x.e.id,text:(x.s.nameEn||x.s.nameBn)+' · '+x.s.sid+(x.c.due>0?' · বাকি '+bnd(x.c.due):x.c.payable>0?' · পরিশোধিত':x.e.sc==='full'?' · SCLP':'')})));
  if(payState.enr&&[...ss.options].some(o=>o.value===payState.enr))ss.value=payState.enr;
  const b=get('batches',bs.value);f.no.value=rcUni()?nextUniRc():b?(b.receiptPrefix||'')+pad(nextReceiptNo(b)):''};
 const drawSum=()=>{clear(sum);const e=get('enrollments',ss.value);if(!e){sum.append(h('div',null,'শিক্ষার্থী বেছে নিলে ফি ও বাকি এখানে দেখাবে'));return}
  const c=feeCalc(e);sum.append(h('div',null,'কোর্স ফি',h('b',{text:tk(c.fee)})),h('div',null,'ছাড় ও স্কলারশিপ',h('b',{text:tk(c.fee-c.payable)})),h('div',null,'মোট প্রদেয়',h('b',{text:tk(c.payable)})),h('div',null,'আগে পরিশোধিত',h('b',{text:tk(c.paid)})),h('div',null,'বাকি',h('b',{text:tk(c.due),style:c.due>0?'color:var(--bad)':'color:var(--ok)'})));
  sum.append(h('div',null,btn('ভর্তির সব তথ্য',()=>enrollForm(e))));
  drawDisc(e);
  if(!f.amount.dataset.touched)f.amount.value=c.due>0?c.due:''};
 const drawDisc=e=>{clear(discBox);if(!e)return;const b=get('batches',e.batchId)||{};
  const upd=()=>{put('enrollments',e);drawSum();fillLabel()};
  const sc=h('select');[['none','স্কলারশিপ নেই'],['half','অর্ধেক স্কলারশিপ'],['full','সম্পূর্ণ স্কলারশিপ (SCLP)']].forEach(([v,t])=>sc.append(h('option',{value:v,text:t})));sc.value=e.sc||'none';sc.addEventListener('change',()=>{e.sc=sc.value;upd()});
  const ds=(b.discounts||[]).filter(d=>num(d.amt)>0).map(d=>{const c=h('input',{type:'checkbox'});c.checked=(e.disc||[]).includes(d.id);c.addEventListener('change',()=>{const set=new Set(e.disc||[]);c.checked?set.add(d.id):set.delete(d.id);e.disc=[...set];upd()});return h('label',{class:'chk'},c,' '+(d.bn||d.en)+' ('+tk(d.amt)+')')});
  const xa=h('input',{type:'number',min:'0',step:'1',value:num(e.extraAmt)||'',placeholder:'০'}),xr=h('input',{type:'text',value:e.extraBn||'',placeholder:'যেমন: ভাই-বোন একসাথে'});
  xa.addEventListener('change',()=>{e.extraAmt=xa.value===''?'':num(xa.value);upd()});xr.addEventListener('change',()=>{e.extraBn=xr.value.trim();e.extraEn=e.extraEn||'';upd()});
  const nc=h('input',{type:'checkbox'});nc.checked=!!e.noCharge;nc.addEventListener('change',()=>{e.noCharge=nc.checked;upd()});
  discBox.append(h('div',{class:'dh2',text:'ছাড় ও স্কলারশিপ (এখান থেকেই বদলানো যায়)'}),h('div',{class:'fg'},
   h('div',null,h('label',{class:'l',text:'স্কলারশিপ'}),sc),
   h('div',{class:'full'},h('label',{class:'l',text:'ব্যাচের ছাড়'}),ds.length?h('div',{class:'opts'},...ds):h('span',{class:'muted small',text:'এই ব্যাচে কোনো ছাড় সেট করা নেই'})),
   h('div',null,h('label',{class:'l',text:'বিশেষ ছাড় (টাকা)'}),xa),h('div',null,h('label',{class:'l',text:'বিশেষ ছাড়ের কারণ'}),xr),
   num(b.cashout)>0?h('label',{class:'chk full'},nc,' ক্যাশআউট চার্জ যোগ হবে না (ব্যাংকে বা হাতে নগদ দিলে)'):null),
   h('div',{class:'muted small',text:'এখানে যা বদলাবেন, এই শিক্ষার্থীর ভর্তিতে সাথে সাথে সেভ হয়ে যাবে, আর রিসিপ্টেও সেভাবে দেখাবে।'}))};
 const fillLabel=()=>{const o=[...ss.options].find(x=>x.value===ss.value);const e=get('enrollments',ss.value);if(!o||!e)return;const st=studentOf(e)||{},c=feeCalc(e);o.textContent=(st.nameEn||st.nameBn)+' · '+st.sid+(c.due>0?' · বাকি '+bnd(c.due):c.payable>0?' · পরিশোধিত':e.sc==='full'?' · SCLP':'')};
 bs.addEventListener('change',()=>{payState.batch=bs.value;payState.enr='';fillStudents();drawSum()});
 ss.addEventListener('change',()=>{payState.enr=ss.value;f.amount.dataset.touched='';drawSum()});
 f.amount.addEventListener('input',()=>{f.amount.dataset.touched='1'});
 const L=(t,el,cls)=>h('div',{class:cls||''},h('label',{class:'l',text:t}),el);
 p.append(h('div',{class:'fg'},L('ব্যাচ',bs),L('শিক্ষার্থী',ss),h('div',{class:'full'},sum),h('div',{class:'full'},discBox),
  L('টাকার পরিমাণ (এবার যত দিল)',f.amount),L('তারিখ',f.date),L('পেমেন্ট মাধ্যম',f.method),L('ট্রানজেকশন আইডি',f.trx),L('গ্রহণকারী',f.recv),L('রিসিপ্ট নং',f.no),L('নোট',f.note,'full')),err,
  h('div',{class:'btns'},h('button',{type:'button',class:'btn',text:'সেভ করে রিসিপ্ট দেখুন',onclick:()=>{
   err.textContent='';const e=get('enrollments',ss.value);if(!e){err.textContent='শিক্ষার্থী বেছে নিন।';return}
   const amt=num(f.amount.value);const c=feeCalc(e);
   if(!(amt>0)&&!(e.sc==='full'&&c.payable===0)){err.textContent='টাকার পরিমাণ লিখুন।';return}
   if(!f.no.value.trim()){err.textContent='রিসিপ্ট নম্বর দিন।';return}
   if(rcTaken(f.no.value)){err.textContent='এই রিসিপ্ট নম্বর আগেই ব্যবহার হয়েছে। অন্য নম্বর দিন।';return}
   if(amt>c.due&&c.due>=0&&!confirmBox('বাকি '+bnd(c.due)+' টাকা, কিন্তু '+bnd(amt)+' টাকা লিখেছেন। তবুও সেভ করবেন?'))return;
   const b=get('batches',e.batchId);
   const snap={fee:c.fee,sc:c.sc,sch:c.sch,ds:c.ds,payable:c.payable,prev:c.paid};
   const pay=put('payments',{enrollmentId:e.id,batchId:e.batchId,receiptNo:f.no.value.trim(),date:f.date.value||today(),amount:amt,method:f.method.value,trx:f.trx.value.trim(),recv:f.recv.value,note:f.note.value.trim(),snap});
   rcUsed(pay.receiptNo);const m=/(\d+)\s*$/.exec(pay.receiptNo);if(!rcUni()&&b&&m&&pay.receiptNo.startsWith(b.receiptPrefix||'')){b.nextReceipt=Math.max(num(b.nextReceipt)||1,Number(m[1])+1);put('batches',b)}
   try{localStorage.setItem('doa_cms_lastrecv',f.recv.value)}catch(x){}
   payState.enr='';f.amount.dataset.touched='';refresh();openReceipt(pay.id);toast('পেমেন্ট সেভ হয়েছে')}}),
  h('span',{class:'muted small',style:'align-self:center',text:'সেভ করলে রিসিপ্ট নিজে তৈরি হবে, সেখান থেকে PNG বা PDF নামাতে পারবেন।'})));
 fillStudents();drawSum();
 // list
 root.append(h('h3',{text:'সব পেমেন্ট'}));
 const q=h('input',{type:'search',placeholder:'নাম, রিসিপ্ট নং বা ট্রানজেকশন আইডি',value:payState.q});
 const lb=h('select');batchOpts(true).forEach(([v,t])=>lb.append(h('option',{value:v,text:t})));lb.value=payState.listBatch;
 const list=h('div');
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('label',{text:'খুঁজুন'}),q),h('div',{style:'flex:0 1 300px'},h('label',{text:'ব্যাচ'}),lb),h('button',{type:'button',class:'btn ghost',text:'ডাউনলোড (Excel / PDF)',onclick:exportPayments})),list);
 const draw=()=>{payState.q=q.value.trim().toLowerCase();payState.listBatch=lb.value;clear(list);
  let rows=all('payments').map(p=>{const e=get('enrollments',p.enrollmentId);return {p,e,s:p.kind==='manual'?{nameEn:(p.m||{}).name,sid:(p.m||{}).sid}:p.progId?get('students',p.studentId):studentOf(e),pr:p.progId?get('tprogs',p.progId):null}});
  if(payState.listBatch)rows=rows.filter(r=>(r.p.batchId||(r.e&&r.e.batchId))===payState.listBatch);
  if(payState.q)rows=rows.filter(r=>[r.p.receiptNo,r.p.trx,r.s&&r.s.nameEn,r.s&&r.s.nameBn,r.s&&r.s.sid].join(' ').toLowerCase().includes(payState.q));
  rows.sort((a,b)=>(b.p.date||'').localeCompare(a.p.date||'')||(b.p.createdAt||'').localeCompare(a.p.createdAt||''));
  const tot=rows.reduce((a,r)=>a+num(r.p.amount),0);
  list.append(h('p',{class:'muted small',text:bnd(rows.length)+'টি পেমেন্ট · মোট '+tk(tot)}));
  list.append(table([{t:'তারিখ',v:r=>fmtDate(r.p.date)},{t:'রিসিপ্ট নং',v:r=>r.p.receiptNo},{t:'নাম',v:r=>r.s?r.s.nameEn||r.s.nameBn:'(মুছে ফেলা)'},{t:'ব্যাচ / প্রোগ্রাম',v:r=>r.p.kind==='manual'?h('span',null,h('span',{class:'tag gold',text:'হাতে লেখা'}),' '+((r.p.m||{}).prog||'')):r.pr?h('span',null,h('span',{class:'tag',text:'টিউটরিং'}),' '+progName(r.pr)):batchName(get('batches',r.p.batchId||(r.e&&r.e.batchId)))},
   {t:'মাধ্যম',v:r=>methodText(r.p.method)},{t:'টাকা',cls:'n',v:r=>h('span',{style:num(r.p.amount)<0?'color:var(--bad)':'',text:tk(r.p.amount)})},
   {t:'',cls:'act',v:r=>h('span',null,num(r.p.amount)>0?btn('রিসিপ্ট',()=>openReceipt(r.p.id),''):h('span',{class:'tag bad',text:'রিফান্ড'}),num(r.p.amount)>0?btn('রিফান্ড',()=>refundDlg(r.p)):null,btn('এডিট',()=>r.p.kind==='manual'?manualReceiptForm(r.p):payEdit(r.p)),hubOn()&&HS&&hubRole()==='admin'?btn('ইতিহাস',()=>recHistory('payments',r.p.id,r.p.receiptNo),'ghost'):null,!hubOn()||hubRole()==='admin'?btn('মুছুন',()=>{if(confirmBox('রিসিপ্ট '+r.p.receiptNo+' এর পেমেন্ট মুছে ফেলবেন? হিসাব থেকেও বাদ যাবে।')){del('payments',r.p.id);refresh()}},'bad'):null)}],rows,'এখনো কোনো পেমেন্ট নেই।'))};
 q.addEventListener('input',draw);lb.addEventListener('change',draw);draw();
};
function nextReceiptNo(b){let n=Math.max(1,num(b.nextReceipt)||1);const used=new Set(all('payments').map(p=>p.receiptNo));while(used.has((b.receiptPrefix||'')+pad(n)))n++;return n}
function payEdit(p){formDialog({title:'পেমেন্ট এডিট — '+p.receiptNo,values:p,fields:[{k:'receiptNo',l:'রিসিপ্ট নং'},{k:'date',l:'তারিখ',type:'date'},{k:'amount',l:'টাকা',type:'number'},{k:'method',l:'মাধ্যম',type:'select',opts:()=>{const o=methodOpts();if(p.method&&!o.some(x=>x[0]===p.method))o.push([p.method,methodText(p.method)]);return o}},
 {k:'trx',l:'ট্রানজেকশন আইডি'},{k:'recv',l:'গ্রহণকারী',type:'select',opts:()=>{const o=recvOpts();if(p.recv&&!o.some(x=>x[0]===p.recv))o.push([p.recv,p.recv]);return o}},{k:'note',l:'নোট',full:true}],
 onSave:v=>{if(!v.receiptNo)return 'রিসিপ্ট নম্বর দিন।';if(rcTaken(v.receiptNo,p.id))return 'এই রিসিপ্ট নম্বর আগেই আছে।';put('payments',Object.assign(p,v));refresh();toast('পেমেন্ট আপডেট হয়েছে')}})}
function exportPayments(){const rows=[['Date','Receipt no','Student ID','Name','Batch','Amount','Method','Transaction ID','Received by','Note']];
 all('payments').sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(p=>{const e=get('enrollments',p.enrollmentId),s=p.progId?get('students',p.studentId):studentOf(e);rows.push([p.date,p.receiptNo,s?s.sid:'',s?s.nameEn:'',p.progId?'Tutoring: '+progName(get('tprogs',p.progId)):batchLabel(get('batches',p.batchId||(e&&e.batchId))),p.amount,methodText(p.method,'en'),p.trx,p.recv,p.note])});
 dlTable(rows,'DOA_Payments_'+today()+'.csv')}


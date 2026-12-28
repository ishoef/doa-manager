/* ================= notices, email, support tickets, notifications ================= */
const AUD=[['all','সবাই'],['students','শিক্ষার্থী'],['batch','একটি ব্যাচ'],['tutoring','প্রাইভেট টিউটরিংয়ের শিক্ষার্থী'],['staff','শিক্ষক ও কর্মী'],['internal','শুধু অফিসের জন্য']];
const NPRI=[['normal','সাধারণ'],['important','গুরুত্বপূর্ণ'],['urgent','জরুরি']];
const noticeLive=n=>n.status==='published'&&(!n.from||n.from<=today())&&(!n.until||n.until>=today());
const ntState={tab:'notice'};
VIEWS.notice=function(root){clear(root);subTabs(root,[['notice','নোটিশ ও ঘোষণা'],['email','ইমেইল'],['ticket','সাপোর্ট টিকেট']],ntState.tab,k=>{ntState.tab=k;refresh()});({notice:ntNotice,email:ntEmail,ticket:ntTicket}[ntState.tab])(root)};
function ntNotice(root){const ns=all('notices').sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||(b.from||b.createdAt||'').localeCompare(a.from||a.createdAt||''));
 root.append(h('div',{class:'tbar'},h('p',{class:'grow muted small',style:'margin:0',text:'প্রকাশিত নোটিশ ড্যাশবোর্ডে দেখাবে। শিক্ষার্থীদের জানাতে “WhatsApp-এ পাঠান” বা “ছবি বানান” চাপুন।'}),btn('+ নতুন নোটিশ',()=>noticeForm(),'')));
 root.append(table([{t:'নোটিশ',v:n=>h('span',null,n.pinned?'📌 ':'',h('b',{text:n.title}),h('div',{class:'muted small',text:(n.body||'').slice(0,90)}))},{t:'কাদের জন্য',v:n=>stLabel(AUD,n.aud)+(n.aud==='batch'&&n.batchId?' — '+batchName(get('batches',n.batchId)):'')},{t:'গুরুত্ব',v:n=>stTag(NPRI,n.pri,[],['urgent','important'])},
  {t:'সময়',v:n=>(n.from?fmtDate(n.from):'')+(n.until?' → '+fmtDate(n.until):'')},{t:'অবস্থা',v:n=>h('span',{class:'tag '+(noticeLive(n)?'ok':''),text:n.status==='draft'?'খসড়া':noticeLive(n)?'চালু':n.until&&n.until<today()?'মেয়াদ শেষ':n.status==='archived'?'আর্কাইভ':'নির্ধারিত'})},
  {t:'',cls:'act',v:n=>h('span',null,btn('WhatsApp-এ পাঠান',()=>noticeSend(n),'gold'),btn('ছবি',()=>noticeImg(n)),btn('এডিট',()=>noticeForm(n)))}],ns,'এখনো কোনো নোটিশ নেই।'))}
function noticeText(n){return '📢 '+n.title+'\n\n'+(n.body||'')+(n.link?'\n'+n.link:'')+'\n\n— '+(S().academyBn||'')}
function noticeForm(n){const isNew=!n;n=Object.assign({aud:'all',pri:'normal',status:'published',from:today(),pinned:false},n||{});
 formDialog({title:isNew?'নতুন নোটিশ':n.title,values:n,wide:true,fields:[{k:'title',l:'শিরোনাম',full:true},{k:'body',l:'বিস্তারিত',type:'textarea',rows:6,full:true},{k:'aud',l:'কাদের জন্য',type:'select',opts:AUD},{k:'batchId',l:'ব্যাচ (“একটি ব্যাচ” হলে)',type:'select',opts:()=>[['','—']].concat(batchOpts())},
  {k:'pri',l:'গুরুত্ব',type:'select',opts:NPRI},{k:'status',l:'অবস্থা',type:'select',opts:[['draft','খসড়া'],['published','প্রকাশিত'],['archived','আর্কাইভ']]},{k:'from',l:'কবে থেকে দেখাবে',type:'date'},{k:'until',l:'কবে পর্যন্ত (খালি = সবসময়)',type:'date'},{k:'link',l:'লিংক (থাকলে)',type:'url',full:true},{k:'pinned',l:'উপরে পিন করে রাখুন',type:'check'}],
  extraBtns:isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(confirmBox('নোটিশটি মুছবেন?')){del('notices',n.id);closeDlg();refresh()}}}],
  onSave:v=>{if(!v.title)return 'শিরোনাম দিন।';if(v.aud==='batch'&&!v.batchId)return 'ব্যাচ বেছে নিন।';put('notices',Object.assign(n,v));refresh();toast('নোটিশ সেভ হয়েছে')}})}
function noticeAudience(n){let ss=[];if(n.aud==='batch')ss=enrollsOfBatch(n.batchId).filter(e=>e.status!=='dropped').map(studentOf);else if(n.aud==='tutoring')ss=[].concat(...all('tprogs').filter(p=>['active','ready','paused'].includes(p.status)).map(progStudents));
 else if(n.aud==='staff')return all('staff').filter(m=>(m.status||'active')==='active').map(m=>({name:m.name,ph:m.whatsapp||m.mobile,email:m.email}));
 else if(n.aud==='students'||n.aud==='all')ss=all('students').filter(s=>!['archived','withdrawn','inactive'].includes(s.status||''));
 const seen=new Set();return ss.filter(s=>s&&!seen.has(s.id)&&seen.add(s.id)).map(s=>({name:s.nameEn||s.nameBn,ph:s.whatsapp||s.mobile,email:s.email}))}
function noticeSend(n){const r=noticeAudience(n);const txt=noticeText(n);
 infoDialog('নোটিশ পাঠান — '+n.title,h('div',null,h('pre',{style:'white-space:pre-wrap;background:var(--surf2);padding:10px;border-radius:10px;font:inherit',text:txt}),h('div',{class:'btns'},btn('বার্তা কপি (গ্রুপে দেওয়ার জন্য)',()=>copyText(txt),'gold'),btn('সবার ইমেইলে (BCC)',()=>mailTo(r.map(x=>x.email).filter(Boolean),n.title,txt.replace(/^📢 /,'')))),
  h('h4',{text:'একেকজনকে ('+bnd(r.length)+' জন)'}),table([{t:'নাম',v:x=>x.name},{t:'নম্বর',v:x=>x.ph||'—'},{t:'',cls:'act',v:x=>x.ph?btn('WhatsApp',()=>openWa(x.ph,txt),''):''}],r,n.aud==='internal'?'এটা শুধু অফিসের জন্য, কাউকে পাঠানোর দরকার নেই।':'এই তালিকায় কেউ নেই।')),[],true)}
async function noticeImg(n){const P=S().p||'#153151',A=S().a||'#94815f';const box=h('div',{class:'lightdoc',style:'position:fixed;left:-9999px;top:0;width:1080px;min-height:1080px;background:#fbf8f1;color:'+P+';font:30px/1.6 "Hind Siliguri",sans-serif;display:flex;flex-direction:column'});
 box.append(h('div',{style:'background:'+P+';color:#fff;padding:40px 60px;display:flex;gap:24px;align-items:center'},h('img',{src:S().certLogo||ASSET.certLogo,style:'height:90px;background:#fff;border-radius:16px;padding:6px'}),h('div',null,h('div',{style:'font:800 40px "Anek Bangla"',text:S().academyBn||''}),h('div',{style:'color:#e2d6bd;font-size:26px',text:'নোটিশ · '+fmtDate(n.from||today())}))),h('div',{style:'height:8px;background:'+A}),
  h('div',{style:'padding:60px;flex:1'},h('div',{style:'font:800 52px/1.3 "Anek Bangla";margin-bottom:30px',text:n.title}),h('div',{style:'white-space:pre-wrap',text:n.body||''}),n.link?h('div',{style:'margin-top:24px;color:'+A+';font-weight:700;word-break:break-all',text:n.link}):null));
 document.body.append(box);try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;const cv=await html2canvas(box,{scale:1,backgroundColor:'#fbf8f1'});const bl=await new Promise(q=>cv.toBlob(q,'image/png'));await shareOrSave(bl,'Notice_'+safeName(n.title).slice(0,40)+'.png')}catch(e){toast('ছবি তৈরি করা গেল না')}finally{box.remove()}}
/* ---- email (opens the mail app; nothing is sent by the app itself) ---- */
function mailTo(list,subj,body){list=[...new Set(list)];if(!list.length){alert('এই তালিকায় কারো ইমেইল নেই।');return}
 const u='mailto:?bcc='+encodeURIComponent(list.join(','))+'&subject='+encodeURIComponent(subj||'')+'&body='+encodeURIComponent(body||'');
 if(u.length>1900){copyText(list.join(', '));alert('ঠিকানা অনেক বেশি, তাই ইমেইলগুলো কপি করা হয়েছে। মেইল অ্যাপে BCC ঘরে পেস্ট করুন।');location.href='mailto:?subject='+encodeURIComponent(subj||'')+'&body='+encodeURIComponent(body||'');return}
 location.href=u}
const emState={who:'all',batch:''};
function ntEmail(root){const who=h('select');[['all','সব শিক্ষার্থী'],['batch','একটি ব্যাচ'],['due','যাদের টাকা বাকি'],['tutoring','প্রাইভেট টিউটরিং'],['staff','শিক্ষক ও কর্মী'],['leads','ভর্তি জিজ্ঞাসা (যোগাযোগ চলছে)']].forEach(([v,t])=>who.append(h('option',{value:v,text:t})));who.value=emState.who;
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));if(emState.batch)bs.value=emState.batch;
 const subj=h('input',{type:'text',placeholder:'বিষয়'}),body=h('textarea',{rows:8,placeholder:'ইমেইলের লেখা'});const cnt=h('p',{class:'muted small'});
 const list=()=>{emState.who=who.value;emState.batch=bs.value;let r=[];const W=who.value;
  if(W==='batch')r=enrollsOfBatch(bs.value).filter(e=>e.status!=='dropped').map(e=>(studentOf(e)||{}).email);
  else if(W==='due')r=all('enrollments').filter(e=>e.status!=='dropped'&&feeCalc(e).due>0).map(e=>(studentOf(e)||{}).email).concat(all('tprogs').filter(p=>progFee(p).due>0&&!['draft','cancelled','archived'].includes(p.status)).map(p=>(progStudents(p)[0]||{}).email));
  else if(W==='tutoring')r=[].concat(...all('tprogs').filter(p=>['active','ready','paused'].includes(p.status)).map(p=>progStudents(p).map(s=>s.email)));
  else if(W==='staff')r=all('staff').filter(m=>(m.status||'active')==='active').map(m=>m.email);
  else if(W==='leads')r=all('leads').filter(l=>l.status==='new'||l.status==='follow').map(l=>l.email);
  else r=all('students').filter(s=>!['archived','withdrawn'].includes(s.status||'')).map(s=>s.email);
  r=[...new Set(r.filter(x=>x&&/@/.test(x)))];cnt.textContent=bnd(r.length)+'টি ইমেইল ঠিকানা পাওয়া গেছে।';return r};
 [who,bs].forEach(x=>x.addEventListener('change',()=>{bs.parentNode.hidden=who.value!=='batch';list()}));
 root.append(h('div',{class:'panel'},h('div',{class:'fg'},h('div',null,h('label',{class:'l',text:'কাদের'}),who),h('div',{hidden:who.value!=='batch'},h('label',{class:'l',text:'ব্যাচ'}),bs),h('div',{class:'full'},h('label',{class:'l',text:'বিষয়'}),subj),h('div',{class:'full'},h('label',{class:'l',text:'লেখা'}),body)),cnt,
  h('div',{class:'btns'},btn('মেইল অ্যাপে খুলুন (BCC)',()=>mailTo(list(),subj.value,body.value),'gold'),btn('ঠিকানাগুলো কপি',()=>copyText(list().join(', ')))),
  h('p',{class:'muted small',text:'অ্যাপ নিজে ইমেইল পাঠায় না। বোতাম চাপলে আপনার মেইল অ্যাপ (Gmail ইত্যাদি) খুলবে, সবাই BCC-তে থাকবে যাতে কেউ অন্যের ঠিকানা না দেখে। পাঠানোর আগে একবার দেখে নিন।'})));list()}
/* ---- support tickets ---- */
const TK_ST=[['open','খোলা'],['progress','কাজ চলছে'],['waiting','উত্তরের অপেক্ষা'],['resolved','সমাধান হয়েছে'],['closed','বন্ধ']];
const TK_CAT=[['class','ক্লাস'],['payment','পেমেন্ট'],['tech','টেকনিক্যাল'],['cert','সার্টিফিকেট'],['tutor','টিউটর'],['complaint','অভিযোগ'],['other','অন্যান্য']];
const tkState={st:'active'};
function ntTicket(root){const ts=all('tickets');const act=t=>!['resolved','closed'].includes(t.status);
 root.append(h('div',{class:'statgrid'},stat('খোলা টিকেট',bnd(ts.filter(act).length),'gold'),stat('জরুরি',bnd(ts.filter(t=>act(t)&&t.pri==='urgent').length),'bad'),stat('এ মাসে সমাধান',bnd(ts.filter(t=>t.status==='resolved'&&(t.resolvedOn||'').slice(0,7)===today().slice(0,7)).length),'ok')));
 const sel=h('select');[['active','খোলা টিকেট'],['all','সব']].forEach(([v,t])=>sel.append(h('option',{value:v,text:t})));sel.value=tkState.st;sel.addEventListener('change',()=>{tkState.st=sel.value;refresh()});
 root.append(h('div',{class:'tbar'},h('div',null,sel),h('div',{class:'grow'}),btn('+ নতুন টিকেট',()=>ticketForm(),'')));
 const rows=ts.filter(t=>tkState.st==='all'||act(t)).sort((a,b)=>(b.pri==='urgent')-(a.pri==='urgent')||(b.createdAt||'').localeCompare(a.createdAt||''));
 root.append(table([{t:'নং',v:t=>t.no},{t:'বিষয়',v:t=>h('span',null,h('b',{text:t.subject}),h('div',{class:'muted small',text:t.who||''}))},{t:'ধরন',v:t=>stLabel(TK_CAT,t.cat)},{t:'গুরুত্ব',v:t=>stTag(NPRI,t.pri,[],['urgent','important'])},{t:'অবস্থা',v:t=>stTag(TK_ST,t.status,['resolved','closed'],['open'])},{t:'দায়িত্বে',v:t=>staffName(t.assignee)||'—'},{t:'খোলা হয়েছে',v:t=>fmtDate((t.createdAt||'').slice(0,10))},
  {t:'',cls:'act',v:t=>btn('খুলুন',()=>ticketView(t),'')}],rows,'কোনো টিকেট নেই।'))}
function ticketForm(t){const isNew=!t;t=Object.assign({no:nextNo('DOA-T-','tickets','no'),status:'open',pri:'normal',cat:'other',msgs:[]},t||{});
 formDialog({title:isNew?'নতুন সাপোর্ট টিকেট':t.no,values:t,fields:[{k:'subject',l:'বিষয়',full:true},{k:'studentId',l:'শিক্ষার্থী (থাকলে)',type:'select',opts:()=>[['','—']].concat(all('students').map(s=>[s.id,(s.nameEn||s.nameBn)+' · '+(s.sid||'')]))},{k:'who',l:'অথবা নাম / নম্বর'},{k:'cat',l:'ধরন',type:'select',opts:TK_CAT},{k:'pri',l:'গুরুত্ব',type:'select',opts:NPRI},
  {k:'assignee',l:'দায়িত্বে',type:'select',opts:()=>[['','—']].concat(all('staff').map(m=>[m.id,m.name]))},{k:'status',l:'অবস্থা',type:'select',opts:TK_ST},isNew?{k:'first',l:'সমস্যার বিবরণ',type:'textarea',rows:4,full:true}:null].filter(Boolean),
  onSave:v=>{if(!v.subject)return 'বিষয় লিখুন।';if(!v.who&&v.studentId){const s=get('students',v.studentId);v.who=s?(s.nameEn||s.nameBn)+(s.mobile?' · '+s.mobile:''):''}if(isNew&&v.first){t.msgs=[{at:nowIso(),from:'student',text:v.first}]}delete v.first;if(['resolved','closed'].includes(v.status)&&!t.resolvedOn)v.resolvedOn=today();put('tickets',Object.assign(t,v));refresh();toast('টিকেট সেভ হয়েছে')}})}
function ticketView(t){const box=h('div');const draw=()=>{clear(box);const s=get('students',t.studentId);
  box.append(h('p',null,stTag(TK_ST,t.status,['resolved','closed'],['open']),' ',stLabel(TK_CAT,t.cat),' · ',t.who||''),
   h('div',{style:'display:flex;flex-direction:column;gap:8px;max-height:46vh;overflow:auto;margin:8px 0'},...(t.msgs||[]).map(m=>h('div',{style:'padding:8px 12px;border-radius:12px;max-width:85%;'+(m.from==='internal'?'background:var(--tw);border:1px dashed var(--tw2);align-self:center':m.from==='staff'?'background:var(--tb);align-self:flex-end':'background:var(--surf2);align-self:flex-start')},h('div',{class:'muted small',text:(m.from==='internal'?'অভ্যন্তরীণ নোট':m.from==='staff'?'আমাদের উত্তর':'শিক্ষার্থী')+' · '+fmtDate(m.at.slice(0,10))+' '+m.at.slice(11,16)}),h('div',{style:'white-space:pre-wrap',text:m.text})))));
  const ta=h('textarea',{rows:3,placeholder:'লিখুন…'});const kind=h('select');[['staff','আমাদের উত্তর'],['student','শিক্ষার্থী যা বললেন'],['internal','অভ্যন্তরীণ নোট (শিক্ষার্থী দেখবেন না)']].forEach(([v,x])=>kind.append(h('option',{value:v,text:x})));
  const add=()=>{if(!ta.value.trim())return;t.msgs=(t.msgs||[]).concat([{at:nowIso(),from:kind.value,text:ta.value.trim()}]);if(kind.value==='staff'&&t.status==='open')t.status='waiting';if(kind.value==='student'&&t.status==='waiting')t.status='progress';put('tickets',t);draw()};
  const ph=s?(s.whatsapp||s.mobile):((t.who||'').match(/[+\d][\d\s-]{7,}/)||[''])[0];
  box.append(kind,ta,h('div',{class:'btns'},btn('যোগ করুন',add,''),ph?btn('শেষ উত্তর WhatsApp-এ পাঠান',()=>{const m=(t.msgs||[]).filter(x=>x.from==='staff').pop();if(!m){alert('আগে “আমাদের উত্তর” লিখুন।');return}openWa(ph,'আসসালামু আলাইকুম।\n('+t.no+') '+t.subject+'\n\n'+m.text+'\n\n— '+(S().academyBn||''))}):null,
   !['resolved','closed'].includes(t.status)?btn('সমাধান হয়েছে',()=>{t.status='resolved';t.resolvedOn=today();put('tickets',t);draw();refresh()},'gold'):btn('আবার খুলুন',()=>{t.status='open';put('tickets',t);draw();refresh()})))};
 draw();infoDialog(t.no+' — '+t.subject,box,[{t:'এডিট',fn:()=>{closeDlg();ticketForm(t)}}],true)}
/* ---- notification centre: computed from the data on this device ---- */
function alertsList(){const td=today(),out=[];const add=(lvl,txt,view,fn)=>out.push({lvl,txt,view,fn});
 try{const od=all('enrollments').filter(e=>e.status!=='dropped'&&e.nextDue&&e.nextDue<td&&feeCalc(e).due>0);if(od.length)add('bad',bnd(od.length)+' জনের কিস্তির তারিখ পার হয়ে গেছে','dues');
  const tp=all('tprogs').filter(p=>!['draft','cancelled','archived','completed'].includes(p.status));const tod=tp.filter(p=>p.nextDue&&p.nextDue<td&&progFee(p).due>0);if(tod.length)add('bad',bnd(tod.length)+'টি টিউটরিং প্রোগ্রামের ফি বকেয়া','tutor',()=>{tState.tab='fin'});
  const ts=all('tsessions').filter(s=>['scheduled','confirmed'].includes(s.status));const tday=ts.filter(s=>s.date===td);if(tday.length)add('info','আজ '+bnd(tday.length)+'টি প্রাইভেট সেশন','tutor',()=>{tState.tab='sched'});
  const past=ts.filter(s=>s.date<td);if(past.length)add('warn',bnd(past.length)+'টি পুরোনো প্রাইভেট সেশনের হাজিরা দেওয়া বাকি','tutor',()=>{tState.tab='sched'});
  const cl=all('classes').filter(c=>c.date===td&&c.status!=='cancelled');if(cl.length)add('info','আজ '+bnd(cl.length)+'টি ব্যাচ ক্লাস','classes');
  const renew=tp.filter(p=>p.status==='active'&&num(p.totalClasses)&&progStats(p).remaining<=2);if(renew.length)add('warn',bnd(renew.length)+'টি প্রোগ্রামের ক্লাস প্রায় শেষ, নবায়নের কথা বলুন','tutor',()=>{tState.tab='prog'});
  const rq=all('treqs').filter(r=>r.status==='new');if(rq.length)add('warn',bnd(rq.length)+'টি নতুন টিউটরিং রিকোয়েস্ট','tutor',()=>{tState.tab='req'});
  const ld=all('leads').filter(l=>(l.status==='new'||l.status==='follow')&&(!l.nextFollow||l.nextFollow<=td));if(ld.length)add('warn',bnd(ld.length)+' জনের সাথে আজ যোগাযোগ করার কথা','leads');
  const ep=all('ledger').filter(x=>x.type==='expense'&&x.status==='pending');if(ep.length)add('warn',bnd(ep.length)+'টি খরচ অনুমোদনের অপেক্ষায়','finance',()=>{finState.tab='exp'});
  const bills=all('ledger').filter(x=>x.type==='expense'&&x.status==='approved'&&x.dueDate&&x.dueDate<=td);if(bills.length)add('bad',bnd(bills.length)+'টি বিল দেওয়ার তারিখ এসে গেছে','finance',()=>{finState.tab='exp'});
  const lv=all('leaves').filter(l=>l.status==='pending');if(lv.length)add('warn',bnd(lv.length)+'টি ছুটির আবেদন','staff');
  const pr=all('payroll').filter(r=>r.status==='pending');if(pr.length)add('warn',bnd(pr.length)+'টি বেতন অনুমোদনের অপেক্ষায়','payroll');
  const tk=all('tickets').filter(t=>['open','progress'].includes(t.status));if(tk.length)add(tk.some(t=>t.pri==='urgent')?'bad':'warn',bnd(tk.length)+'টি সাপোর্ট টিকেট খোলা','notice',()=>{ntState.tab='ticket'});
  const in30=new Date(Date.now()+30*864e5).toISOString().slice(0,10);const ce=all('staff').filter(m=>m.contractEnd&&m.contractEnd>=td&&m.contractEnd<=in30);if(ce.length)add('warn',bnd(ce.length)+' জনের চুক্তি ৩০ দিনের মধ্যে শেষ','staff');
  const bd=all('students').filter(s=>s.dob&&s.dob.slice(5)===td.slice(5)&&!['archived','withdrawn'].includes(s.status||''));if(bd.length)add('info','আজ '+bnd(bd.length)+' জন শিক্ষার্থীর জন্মদিন','students');
  const dup=dupRcNos();if(dup.length)add('bad',bnd(dup.length)+'টি রিসিপ্ট নম্বর দুবার আছে (দুই ডিভাইসে একসাথে লেখার কারণে হতে পারে)','pay',()=>{payState.q=dup[0]});
  if(!DB.meta.lastBackup||Date.now()-new Date(DB.meta.lastBackup)>7*864e5)if(DB.meta.changedSinceBackup)add('warn','৭ দিনের বেশি ব্যাকআপ নেওয়া হয়নি','sync');
 }catch(e){}return out}
function showAlerts(){const a=alertsList();const box=h('div');if(!a.length)box.append(h('p',{class:'muted',text:'এখন কিছু দেখার নেই।'}));
 a.forEach(x=>box.append(h('button',{type:'button',class:'nitem',style:'width:100%;border:1px solid var(--line);margin:0 0 6px;border-radius:12px;padding:10px 12px;text-align:left;background:var(--card);color:var(--ink)',onclick:()=>{closeDlg();if(x.fn)x.fn();go(x.view)}},h('span',{class:'ic',text:x.lvl==='bad'?'🔴':x.lvl==='warn'?'🟠':'🔵'}),h('span',{text:x.txt}))));
 infoDialog('নোটিফিকেশন',box,[])}
function bellUpdate(){const b=$('bellCnt');if(!b)return;const n=alertsList().filter(x=>x.lvl!=='info').length;b.textContent=n?bnd(n):'';b.hidden=!n}


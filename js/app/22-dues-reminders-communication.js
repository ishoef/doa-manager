/* ================= dues & reminders, communication ================= */
function tplVars(e){const s=studentOf(e)||{},b=get('batches',e.batchId)||{},c=feeCalc(e),r=resultOf(e);
 return {name:s.nameBn||s.nameEn||'',sid:s.sid||'',batch:batchName(b),due:bnd(Math.round(c.due).toLocaleString('en-US')),paid:bnd(Math.round(c.paid).toLocaleString('en-US')),payable:bnd(Math.round(c.payable).toLocaleString('en-US')),duedate:e.nextDue?fmtDate(e.nextDue)+'-এর মধ্যে':'যত দ্রুত সম্ভব',
  time:b.timeBn||(b.clock?bnd(b.clock):''),link:b.link||'',academy:S().academyBn||'',date:fmtDate(today()),result:r.pct==null?'':bnd(pctText(r.pct))+(r.grade?' ('+r.grade+')':'')}}
const dueState={batch:'',over:false};
VIEWS.dues=function(root){clear(root);const td=today();
 const bs=h('select');batchOpts(true).forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=dueState.batch;
 const ov=h('input',{type:'checkbox'});ov.checked=dueState.over;
 const tpls=msgTpls();const ts=h('select');tpls.forEach((t,i)=>ts.append(h('option',{value:i,text:t.n})));const di=tpls.findIndex(t=>/বকেয়া/.test(t.n));ts.value=String(di<0?0:di);
 root.append(h('div',{class:'tbar panel',style:'padding:10px'},h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),h('div',{style:'flex:0 1 260px'},h('label',{text:'বার্তার টেমপ্লেট'}),ts),h('label',{style:'display:flex;gap:6px;align-items:center;margin:0 0 10px;color:var(--ink)'},ov,'শুধু যাদের তারিখ পার হয়েছে')));
 const list=h('div');root.append(list);
 const draw=()=>{dueState.batch=bs.value;dueState.over=ov.checked;clear(list);const tpl=(tpls[Number(ts.value)]||{t:''}).t;
  let rows=all('enrollments').filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e),c:feeCalc(e)})).filter(r=>r.s&&r.c.due>0);
  if(dueState.batch)rows=rows.filter(r=>r.e.batchId===dueState.batch);if(dueState.over)rows=rows.filter(r=>r.e.nextDue&&r.e.nextDue<=td);
  rows.sort((a,b)=>(a.e.nextDue||'9').localeCompare(b.e.nextDue||'9')||b.c.due-a.c.due);
  const tot=rows.reduce((a,r)=>a+r.c.due,0),over=rows.filter(r=>r.e.nextDue&&r.e.nextDue<td).reduce((a,r)=>a+r.c.due,0);
  list.append(h('div',{class:'statgrid'},stat('যাদের বাকি',bnd(rows.length)+' জন','navy'),stat('মোট বকেয়া',tk(tot),'bad'),stat('তারিখ পার হয়েছে',tk(over),'gold')));
  list.append(h('div',{class:'btns',style:'margin:0 0 10px'},btn('সবার বার্তা একসাথে কপি',()=>copyText(rows.map(r=>(r.s.nameEn||'')+' ('+(r.s.whatsapp||r.s.mobile||'নম্বর নেই')+')\n'+fillTpl(tpl,tplVars(r.e))).join('\n\n------\n\n'))),btn('তালিকা ডাউনলোড',()=>{const out=[['Student ID','Name','Mobile','Batch','Payable','Paid','Due','Next due date','Plan']];rows.forEach(r=>out.push([r.s.sid,r.s.nameEn,r.s.mobile,batchLabel(get('batches',r.e.batchId)),r.c.payable,r.c.paid,r.c.due,r.e.nextDue||'',r.e.plan||'']));dlTable(out,'DOA_Dues_'+td+'.csv')})));
  list.append(table([{t:'নাম',v:r=>h('span',null,h('b',{text:r.s.nameEn||r.s.nameBn}),h('div',{class:'muted small',text:[r.s.mobile,batchName(get('batches',r.e.batchId))].filter(Boolean).join(' · ')}))},
   {t:'প্রদেয়',cls:'n',v:r=>tk(r.c.payable)},{t:'পরিশোধিত',cls:'n',v:r=>tk(r.c.paid)},{t:'বাকি',cls:'n',v:r=>h('b',{style:'color:var(--bad)',text:tk(r.c.due)})},
   {t:'কিস্তির তারিখ',v:r=>{const d=h('input',{type:'date',value:r.e.nextDue||'',style:'min-height:32px;padding:3px 8px;width:150px;'+(r.e.nextDue&&r.e.nextDue<td?'border-color:var(--bad)':'')});d.addEventListener('change',()=>{r.e.nextDue=d.value;put('enrollments',r.e)});return d}},
   {t:'',cls:'act',v:r=>h('span',null,btn('WhatsApp',()=>{openWa(r.s.whatsapp||r.s.mobile,fillTpl(tpl,tplVars(r.e)));r.e.lastReminder=today();put('enrollments',r.e)},'gold'),btn('পেমেন্ট',()=>{go('pay');payStart(r.e.batchId,r.e.id)},''))}],rows,'কারও টাকা বাকি নেই, আলহামদুলিল্লাহ।'));
  list.append(h('p',{class:'muted small',text:'WhatsApp চাপলে বার্তা লেখা অবস্থায় WhatsApp খুলবে, আপনি দেখে নিজে Send চাপবেন। টেমপ্লেট বদলাতে “যোগাযোগ ও নোটিশ” পাতায় যান।'}))};
 [bs,ov,ts].forEach(x=>x.addEventListener('change',draw));draw();
};
const commState={batch:'',who:'all',tpl:0};
VIEWS.comm=function(root){clear(root);
 const tpls=msgTpls();
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));if(!commState.batch){const b=all('batches').find(b=>b.status!=='completed');if(b)commState.batch=b.id}bs.value=commState.batch;
 const who=h('select');[['all','সবাই'],['due','যাদের টাকা বাকি'],['absent','শেষ ক্লাসে অনুপস্থিত'],['low','হাজিরা ৭০%-এর কম']].forEach(([v,t])=>who.append(h('option',{value:v,text:t})));who.value=commState.who;
 const ts=h('select');tpls.forEach((t,i)=>ts.append(h('option',{value:i,text:t.n})));ts.append(h('option',{value:'_new',text:'+ নতুন টেমপ্লেট'}));ts.value=String(Math.min(commState.tpl,Math.max(0,tpls.length-1)));
 const tname=h('input',{type:'text'}),ttext=h('textarea',{rows:6});
 const fillT=()=>{if(ts.value==='_new'){tname.value='';ttext.value=''}else{const t=tpls[Number(ts.value)]||{n:'',t:''};tname.value=t.n;ttext.value=t.t}};fillT();
 const saveT=()=>{const arr=msgTpls();const t={n:tname.value.trim()||'টেমপ্লেট',t:ttext.value};if(ts.value==='_new'){arr.push(t);commState.tpl=arr.length-1}else arr[Number(ts.value)]=t;setSettings({msgTpls:JSON.stringify(arr)});toast('টেমপ্লেট সেভ হয়েছে');refresh()};
 const delT=()=>{if(ts.value==='_new')return;if(!confirmBox('এই টেমপ্লেটটি মুছবেন?'))return;const arr=msgTpls();arr.splice(Number(ts.value),1);commState.tpl=0;setSettings({msgTpls:JSON.stringify(arr)});refresh()};
 root.append(h('div',{class:'grid2'},
  h('div',{class:'panel'},h('h3',{text:'বার্তার টেমপ্লেট',style:'margin-top:0'}),ts,h('label',{class:'l',style:'display:block;font-size:13px;color:var(--sub);margin:8px 0 3px',text:'নাম'}),tname,h('label',{style:'display:block;font-size:13px;color:var(--sub);margin:8px 0 3px',text:'বার্তা'}),ttext,
   h('div',{class:'muted small',text:'যেগুলো নিজে বসবে: {name} নাম, {batch} ব্যাচ, {due} বাকি, {duedate} কিস্তির তারিখ (যেমন “১০ জানুয়ারি-এর মধ্যে”), {paid} পরিশোধিত, {time} ক্লাসের সময়, {link} ক্লাসের লিংক, {result} ফলাফল, {sid} আইডি, {date} আজকের তারিখ, {academy} একাডেমি'}),
   h('div',{class:'btns'},btn('টেমপ্লেট সেভ করুন',saveT,''),btn('মুছুন',delT,'bad'))),
  h('div',{class:'panel'},h('h3',{text:'কাদের পাঠাবেন',style:'margin-top:0'}),h('div',{class:'fg'},h('div',{class:'full'},h('label',{class:'l',text:'ব্যাচ'}),bs),h('div',{class:'full'},h('label',{class:'l',text:'কারা'}),who)),
   h('div',{class:'btns'},btn('গ্রুপের জন্য একটা বার্তা কপি',()=>{const b=get('batches',bs.value)||{};copyText(fillTpl(ttext.value,{name:'সবাই',batch:batchName(b),time:b.timeBn||'',link:b.link||'',academy:S().academyBn||'',date:fmtDate(today()),due:'',duedate:'',result:''}))}),btn('সবার নম্বর কপি',()=>copyText(recips().map(r=>r.s.whatsapp||r.s.mobile).filter(Boolean).join('\n'))),btn('সবার ইমেইল কপি',()=>copyText(recips().map(r=>r.s.email).filter(Boolean).join(', ')))),
   h('p',{class:'muted small',text:'হোয়াটসঅ্যাপ বা টেলিগ্রাম গ্রুপে পাঠাতে “গ্রুপের জন্য একটা বার্তা কপি” চাপুন। একেকজনকে আলাদা পাঠাতে নিচের তালিকা থেকে WhatsApp চাপুন।'}))));
 const list=h('div');root.append(list);
 function recips(){const td=today();let rs=enrollsOfBatch(bs.value).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e)})).filter(r=>r.s);
  if(who.value==='due')rs=rs.filter(r=>feeCalc(r.e).due>0);
  if(who.value==='absent'){const last=classesOf(bs.value).filter(c=>c.date<=td&&Object.keys(c.att||{}).length).pop();rs=last?rs.filter(r=>last.att[r.e.id]==='A'):[]}
  if(who.value==='low')rs=rs.filter(r=>{const a=attSummary(r.e);return a.pct!=null&&a.pct<70});return rs}
 const draw=()=>{commState.batch=bs.value;commState.who=who.value;if(ts.value!=='_new')commState.tpl=Number(ts.value);clear(list);const rs=recips();
  list.append(h('h3',{text:'পাঠানোর তালিকা ('+bnd(rs.length)+' জন)'}),table([{t:'নাম',v:r=>r.s.nameEn||r.s.nameBn},{t:'নম্বর',v:r=>r.s.whatsapp||r.s.mobile||'—'},{t:'বার্তা',v:r=>h('div',{class:'small',style:'white-space:pre-wrap;max-width:420px',text:fillTpl(ttext.value,tplVars(r.e)).slice(0,160)})},
   {t:'',cls:'act',v:r=>h('span',null,btn('WhatsApp',()=>openWa(r.s.whatsapp||r.s.mobile,fillTpl(ttext.value,tplVars(r.e))),'gold'),btn('কপি',()=>copyText(fillTpl(ttext.value,tplVars(r.e)))))}],rs,'এই তালিকায় কেউ নেই।'))};
 ts.addEventListener('change',()=>{fillT();draw()});[bs,who].forEach(x=>x.addEventListener('change',draw));ttext.addEventListener('input',()=>{clearTimeout(ttext._t);ttext._t=setTimeout(draw,300)});draw();
};


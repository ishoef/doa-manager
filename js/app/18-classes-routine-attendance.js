/* ================= classes, routine & attendance ================= */
const ATT_BN={P:'উপস্থিত',A:'অনুপস্থিত',L:'দেরিতে',E:'ছুটি'};
const DAY_BN=['রবি','সোম','মঙ্গল','বুধ','বৃহস্পতি','শুক্র','শনি'];
function attStats(c){const o={P:0,A:0,L:0,E:0,total:0};Object.values(c.att||{}).forEach(v=>{if(o[v]!=null){o[v]++;o.total++}});return o}
const classesOf=bid=>all('classes').filter(c=>c.batchId===bid).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||''));
function attSummary(e){const cl=classesOf(e.batchId).filter(c=>c.att&&Object.keys(c.att).length);let P=0,A=0,L=0,E=0;cl.forEach(c=>{const v=(c.att||{})[e.id];if(v==='P')P++;else if(v==='A')A++;else if(v==='L')L++;else if(v==='E')E++});
 const held=P+A+L;return {P,A,L,E,held,pct:held?Math.round((P+L)*100/held):null}}
const clsState={batch:''};
VIEWS.classes=function(root){clear(root);
 if(!clsState.batch){const b=all('batches').find(b=>b.status==='running')||all('batches').find(b=>b.status==='upcoming')||all('batches')[0];if(b)clsState.batch=b.id}
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=clsState.batch;bs.addEventListener('change',()=>{clsState.batch=bs.value;refresh()});
 const b=get('batches',clsState.batch);
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),
  h('button',{type:'button',class:'btn',text:'আজকের হাজিরা',onclick:classToday}),
  h('button',{type:'button',class:'btn ghost',text:'+ নতুন ক্লাস',onclick:()=>classForm({batchId:clsState.batch})}),
  h('button',{type:'button',class:'btn ghost',text:'রুটিন থেকে ক্লাস বানান',onclick:()=>routineForm(b)})));
 if(!b){root.append(h('div',{class:'panel empty',text:'আগে একটি ব্যাচ তৈরি করুন।'}));return}
 const days=(b.days||[]).map(d=>DAY_BN[Number(d)]).join(', ');
 root.append(h('div',{class:'note blue'},h('b',{text:'রুটিন: '}),days?days+(b.clock?' · '+bnd(b.clock):''):'ক্লাসের দিন ঠিক করা নেই',' · ',b.link?h('a',{href:b.link,target:'_blank',rel:'noopener',text:'ক্লাসের লিংক'}):'লিংক নেই',' · ',btn('ব্যাচের রুটিন বদলান',()=>batchForm(b))));
 const cl=classesOf(b.id);const td=today();
 const done=cl.filter(c=>Object.keys(c.att||{}).length).length;
 root.append(h('div',{class:'statgrid'},stat('মোট ক্লাস',bnd(cl.length),'navy'),stat('হয়ে গেছে',bnd(cl.filter(c=>c.date<=td).length)),stat('হাজিরা নেওয়া',bnd(done),'ok'),stat('সামনে বাকি',bnd(cl.filter(c=>c.date>td).length),'gold')));
 const g=h('div',{class:'grid2'});root.append(g);
 const up=cl.filter(c=>c.date>=td).slice(0,30),past=cl.filter(c=>c.date<td).reverse();
 const ccols=[{t:'তারিখ',v:c=>h('span',null,fmtDate(c.date),h('div',{class:'muted small',text:DAY_BN[new Date(c.date+'T12:00').getDay()]+(c.time?' · '+bnd(c.time):'')}))},{t:'বিষয়',v:c=>c.topic||'—'},
  {t:'হাজিরা',v:c=>{const st=attStats(c);return st.total?h('span',{class:'tag ok',text:bnd(st.P+st.L)+'/'+bnd(st.total)}):h('span',{class:'tag',text:'নেওয়া হয়নি'})}},
  {t:'',cls:'act',v:c=>h('span',null,c.rec?h('a',{class:'btn sm ghost',href:c.rec,target:'_blank',rel:'noopener',text:'রেকর্ড'}):null,btn('হাজিরা',()=>attendanceDlg(c.id),''),btn('এডিট',()=>classForm(c)),btn('মুছুন',()=>{if(confirmBox('এই ক্লাসটি মুছবেন?')){del('classes',c.id);refresh()}},'bad'))}];
 g.append(h('div',null,h('h3',{text:'আজ ও সামনের ক্লাস',style:'margin-top:0'}),table(ccols,up,'সামনে কোনো ক্লাস নেই। “রুটিন থেকে ক্লাস বানান” চাপুন।'),h('h3',{text:'আগের ক্লাস'}),table(ccols,past.slice(0,40),'এখনো কোনো ক্লাস হয়নি।')));
 // per student attendance
 const en=enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e),a:attSummary(e)})).filter(r=>r.s).sort((x,y)=>(x.a.pct==null?101:x.a.pct)-(y.a.pct==null?101:y.a.pct));
 const lastHeld=past.find(c=>Object.keys(c.att||{}).length);
 g.append(h('div',null,h('div',{class:'tbar',style:'margin:0 0 8px'},h('h3',{class:'grow',text:'শিক্ষার্থীর হাজিরা',style:'margin:0'}),btn('ডাউনলোড',()=>{const rows=[['Student ID','Name','Present','Late','Absent','Leave','Held','%']];en.forEach(r=>rows.push([r.s.sid,r.s.nameEn,r.a.P,r.a.L,r.a.A,r.a.E,r.a.held,r.a.pct==null?'':r.a.pct]));dlTable(rows,'Attendance_'+safeName(b.titleEn||'').replace(/[ ·]+/g,'-')+'.csv')})),
  table([{t:'নাম',v:r=>r.s.nameEn||r.s.nameBn},{t:'উপস্থিতি',v:r=>r.a.pct==null?'—':h('div',{style:'display:flex;gap:8px;align-items:center'},h('div',{class:'progress',style:'width:70px'},h('i',{style:'width:'+r.a.pct+'%;background:'+(r.a.pct<60?'var(--bad)':r.a.pct<80?'#c58a00':'var(--ok)')})),bnd(r.a.pct)+'%')},
   {t:'অনুপস্থিত',cls:'n',v:r=>bnd(r.a.A)},{t:'',cls:'act',v:r=>(lastHeld&&lastHeld.att[r.e.id]==='A')?btn('খোঁজ নিন',()=>openWa(r.s.whatsapp||r.s.mobile,fillTpl((msgTpls().find(t=>t.n==='অনুপস্থিতি')||{}).t||'আসসালামু আলাইকুম {name}।',tplVars(r.e)))):''}],en,'এই ব্যাচে কেউ ভর্তি নেই।')));
};
function classForm(c){const isNew=!c.id;c=Object.assign({date:today(),time:'',topic:'',rec:'',note:''},c);const b=get('batches',c.batchId);if(isNew&&b&&!c.time)c.time=b.clock||'';
 formDialog({title:isNew?'নতুন ক্লাস':'ক্লাস এডিট',values:c,fields:[{k:'batchId',l:'ব্যাচ',type:'select',opts:batchOpts,full:true},{k:'date',l:'তারিখ',type:'date'},{k:'time',l:'সময়',type:'time'},
  {k:'topic',l:'আজকের বিষয় / দারস',full:true},{k:'rec',l:'রেকর্ডিং লিংক',type:'url',full:true},{k:'teacherId',l:'শিক্ষক',type:'select',opts:()=>[['','—']].concat(all('staff').map(m=>[m.id,m.name]))},{k:'note',l:'নোট',full:true}],
  onSave:v=>{if(!v.batchId||!v.date)return 'ব্যাচ ও তারিখ দিন।';if(isNew&&!v.teacherId&&b&&b.teacherId)v.teacherId=b.teacherId;put('classes',Object.assign(c,v));refresh();toast('ক্লাস সেভ হয়েছে')}})}
function routineForm(b){if(!b){alert('আগে ব্যাচ বেছে নিন।');return}
 const d0=b.startDate||today();const d1=b.endDate||(()=>{const d=new Date(d0+'T12:00');d.setMonth(d.getMonth()+3);return d.toISOString().slice(0,10)})();
 formDialog({title:'রুটিন থেকে ক্লাস বানান — '+batchName(b),values:{days:b.days||[],from:d0,to:d1,time:b.clock||''},saveText:'ক্লাস বানান',fields:[
  {info:'যে দিনগুলোতে দারস হয় টিক দিন। এই সময়ের মধ্যে প্রতিটি দিনের জন্য একটি করে ক্লাস তৈরি হবে। আগে থেকে থাকা তারিখ বাদ যাবে।'},
  {k:'days',l:'ক্লাসের দিন',type:'checks',opts:DAY_OPTS,full:true},{k:'from',l:'শুরু',type:'date'},{k:'to',l:'শেষ',type:'date'},{k:'time',l:'সময়',type:'time'}],
  onSave:v=>{if(!v.days.length)return 'অন্তত একটি দিন বেছে নিন।';if(!v.from||!v.to||v.to<v.from)return 'শুরু ও শেষের তারিখ ঠিক করে দিন।';
   const have=new Set(classesOf(b.id).map(c=>c.date));let n=0;const d=new Date(v.from+'T12:00'),end=new Date(v.to+'T12:00');let guard=0;
   while(d<=end&&guard++<800){const iso=d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2);if(v.days.includes(String(d.getDay()))&&!have.has(iso)){put('classes',{batchId:b.id,date:iso,time:v.time,topic:'',rec:'',note:'',teacherId:b.teacherId||'',att:{}});n++}d.setDate(d.getDate()+1)}
   b.days=v.days;b.clock=v.time;if(!b.startDate)b.startDate=v.from;put('batches',b);refresh();toast(bnd(n)+'টি ক্লাস তৈরি হয়েছে')}})}
function classToday(){const td=today();const tc=all('classes').filter(c=>c.date===td);
 if(tc.length===1){attendanceDlg(tc[0].id);return}
 const opts=tc.length?tc.map(c=>[c.id,batchName(get('batches',c.batchId))+(c.time?' · '+bnd(c.time):'')]):batchOpts().map(([v,t])=>['new:'+v,t+' (আজকের নতুন ক্লাস)']);
 if(!opts.length){alert('আগে একটি ব্যাচ তৈরি করুন।');return}
 formDialog({title:'আজকের হাজিরা',values:{c:opts[0][0]},saveText:'হাজিরা খুলুন',fields:[{k:'c',l:tc.length?'কোন ক্লাস':'কোন ব্যাচ',type:'select',opts,full:true}],onSave:v=>{
  let id=v.c;if(id.startsWith('new:')){const b=get('batches',id.slice(4));id=put('classes',{batchId:b.id,date:td,time:b.clock||'',topic:'',rec:'',note:'',teacherId:b.teacherId||'',att:{}}).id}
  setTimeout(()=>attendanceDlg(id),30);return true}})}
function attendanceDlg(cid){const c=get('classes',cid);if(!c)return;const b=get('batches',c.batchId);const att=Object.assign({},c.att||{});
 const en=enrollsOfBatch(c.batchId).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e)})).filter(r=>r.s).sort((x,y)=>(x.s.nameEn||'').localeCompare(y.s.nameEn||''));
 const topic=h('input',{type:'text',value:c.topic||'',placeholder:'আজকের বিষয় / দারস'}),rec=h('input',{type:'url',value:c.rec||'',placeholder:'রেকর্ডিং লিংক (ঐচ্ছিক)'});
 const cnt=h('div',{class:'muted small'});const upd=()=>{const o={P:0,A:0,L:0,E:0};Object.values(att).forEach(v=>o[v]!=null&&o[v]++);cnt.textContent='উপস্থিত '+bnd(o.P)+' · দেরিতে '+bnd(o.L)+' · অনুপস্থিত '+bnd(o.A)+' · ছুটি '+bnd(o.E)+' · মোট '+bnd(en.length)};
 const rows=en.map(r=>{const box=h('div',{class:'att'});['P','L','A','E'].forEach(k=>{const bt=h('button',{type:'button',class:k+(att[r.e.id]===k?' on':''),text:{P:'উ',L:'দে',A:'অ',E:'ছু'}[k],title:ATT_BN[k],onclick:()=>{att[r.e.id]=att[r.e.id]===k?undefined:k;if(!att[r.e.id])delete att[r.e.id];box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.classList.contains(att[r.e.id]||'_')));upd()}});box.append(bt)});return {r,box}});
 const node=h('div',null,h('div',{class:'fg'},h('div',{class:'full'},topic),h('div',{class:'full'},rec)),
  h('div',{class:'btns',style:'margin:10px 0'},btn('সবাই উপস্থিত',()=>{en.forEach(r=>att[r.e.id]='P');rows.forEach(x=>x.box.querySelectorAll('button').forEach(bt=>bt.classList.toggle('on',bt.classList.contains('P'))));upd()},''),btn('সব মুছুন',()=>{Object.keys(att).forEach(k=>delete att[k]);rows.forEach(x=>x.box.querySelectorAll('button').forEach(bt=>bt.classList.remove('on')));upd()})),cnt,
  table([{t:'নাম',v:x=>x.r.s.nameEn||x.r.s.nameBn},{t:'উ = উপস্থিত, দে = দেরিতে, অ = অনুপস্থিত, ছু = ছুটি',v:x=>x.box}],rows,'এই ব্যাচে কেউ ভর্তি নেই।'));
 upd();
 infoDialog('হাজিরা — '+batchName(b)+' · '+fmtDate(c.date),node,[{t:'সেভ করুন',cls:'',fn:()=>{c.att=att;c.topic=topic.value.trim();c.rec=rec.value.trim();put('classes',c);closeDlg();refresh();toast('হাজিরা সেভ হয়েছে')}}],true)}


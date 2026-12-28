/* ================= exams & results ================= */
const exState={batch:''};
const examsOf=bid=>all('exams').filter(x=>x.batchId===bid).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.createdAt||'').localeCompare(b.createdAt||''));
function resultOf(e){const ex=examsOf(e.batchId);let got=0,tot=0,n=0;const per={};
 ex.forEach(x=>{const m=(x.marks||{})[e.id];if(m!==''&&m!=null){got+=num(m);tot+=num(x.total)||0;n++;per[x.id]=num(m)}});
 const pct=tot?Math.round(got*10000/tot)/100:null;return {got,tot,n,pct,grade:gradeOf(pct),per}}
function resultTable(b){const ex=examsOf(b.id);const en=enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e),r:resultOf(e)})).filter(x=>x.s);
 const ranked=en.filter(x=>x.r.pct!=null).sort((a,c)=>c.r.pct-a.r.pct);ranked.forEach((x,i)=>{x.rank=(i&&ranked[i-1].r.pct===x.r.pct)?ranked[i-1].rank:i+1});
 en.sort((a,c)=>(a.rank||999)-(c.rank||999)||(a.s.nameEn||'').localeCompare(c.s.nameEn||''));return {ex,en}}
VIEWS.exams=function(root){clear(root);
 if(!exState.batch){const b=all('batches').find(b=>b.status==='running')||all('batches')[0];if(b)exState.batch=b.id}
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=exState.batch;bs.addEventListener('change',()=>{exState.batch=bs.value;refresh()});
 const b=get('batches',exState.batch);
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),h('button',{type:'button',class:'btn',text:'+ নতুন পরীক্ষা',onclick:()=>examForm({batchId:exState.batch})})));
 if(!b){root.append(h('div',{class:'panel empty',text:'আগে একটি ব্যাচ তৈরি করুন।'}));return}
 const {ex,en}=resultTable(b);
 root.append(h('div',{class:'panel'},h('h3',{text:'পরীক্ষা',style:'margin-top:0'}),
  table([{t:'পরীক্ষা',v:x=>h('span',null,h('b',{text:x.name}),x.isFinal?h('span',{class:'tag gold',style:'margin-left:6px',text:'ফাইনাল · সার্টিফিকেট'}):null)},{t:'তারিখ',v:x=>fmtDate(x.date)},{t:'পূর্ণ নম্বর',cls:'n',v:x=>bnd(num(x.total))},
   {t:'নম্বর দেওয়া',cls:'n',v:x=>bnd(Object.keys(x.marks||{}).length)+'/'+bnd(en.length)},{t:'গড়',cls:'n',v:x=>{const v=Object.values(x.marks||{}).map(num);return v.length?bnd((v.reduce((a,c)=>a+c,0)/v.length).toFixed(1)):'—'}},
   {t:'',cls:'act',v:x=>h('span',null,btn('নম্বর দিন',()=>marksDlg(x.id),''),btn('এডিট',()=>examForm(x)),btn('মুছুন',()=>{if(confirmBox('“'+x.name+'” পরীক্ষা ও এর সব নম্বর মুছবেন?')){del('exams',x.id);refresh()}},'bad'))}],ex,'এখনো কোনো পরীক্ষা নেই। “+ নতুন পরীক্ষা” চাপুন।')));
 const cols=[{t:'মেধা',cls:'n',v:x=>x.rank?bnd(x.rank):'—'},{t:'নাম',v:x=>x.s.nameEn||x.s.nameBn}].concat(ex.map(xm=>({t:xm.name+' ('+bnd(num(xm.total))+')',cls:'n',v:x=>x.r.per[xm.id]!=null?bnd(x.r.per[xm.id]):'—'})))
  .concat([{t:'মোট',cls:'n',v:x=>x.r.tot?bnd(x.r.got)+'/'+bnd(x.r.tot):'—'},{t:'%',cls:'n',v:x=>x.r.pct==null?'—':bnd(pctText(x.r.pct))},{t:'গ্রেড',v:x=>x.r.grade?h('span',{class:'tag '+(x.r.grade==='F'?'bad':'ok'),text:x.r.grade}):'—'},
   {t:'',cls:'act',v:x=>x.r.pct==null?'':btn('WhatsApp',()=>openWa(x.s.whatsapp||x.s.mobile,fillTpl((msgTpls().find(t=>t.n==='ফলাফল')||{t:'আসসালামু আলাইকুম {name}। আপনার ফলাফল: {result}'}).t,tplVars(x.e))))}]);
 root.append(h('div',{class:'panel'},h('div',{class:'tbar',style:'margin:0 0 8px'},h('h3',{class:'grow',text:'ফলাফল শিট',style:'margin:0'}),
  btn('CSV (Excel)',()=>{const rows=[['Rank','Student ID','Name'].concat(ex.map(x=>x.name+' ('+x.total+')'),['Total','Out of','%','Grade'])];en.forEach(x=>rows.push([x.rank||'',x.s.sid,x.s.nameEn].concat(ex.map(xm=>x.r.per[xm.id]!=null?x.r.per[xm.id]:''),[x.r.got,x.r.tot,x.r.pct==null?'':x.r.pct,x.r.grade])));dlTable(rows,'Result_'+safeName(b.titleEn||'').replace(/[ ·]+/g,'-')+'.csv')}),
  btn('প্রিন্ট',()=>window.print())),table(cols,en,'এই ব্যাচে কেউ ভর্তি নেই।'),
  h('p',{class:'muted small',text:'গ্রেডের সীমা সেটিংস থেকে বদলানো যায়। “ফাইনাল” চিহ্ন দেওয়া পরীক্ষার নম্বর সার্টিফিকেটে যায়।'})));
};
function examForm(x){const isNew=!x.id;x=Object.assign({name:'',date:today(),total:100,isFinal:false,marks:{}},x);
 formDialog({title:isNew?'নতুন পরীক্ষা':'পরীক্ষা এডিট',values:x,fields:[{k:'batchId',l:'ব্যাচ',type:'select',opts:batchOpts,full:true},{k:'name',l:'পরীক্ষার নাম',ph:'যেমন: মাসিক পরীক্ষা ১, ফাইনাল'},{k:'date',l:'তারিখ',type:'date'},
  {k:'total',l:'পূর্ণ নম্বর',type:'number'},{k:'isFinal',l:'এটা ফাইনাল পরীক্ষা (নম্বর সার্টিফিকেটে যাবে)',type:'check',full:true}],
  onSave:v=>{if(!v.name)return 'পরীক্ষার নাম দিন।';if(!(num(v.total)>0))return 'পূর্ণ নম্বর দিন।';if(v.isFinal&&all('exams').some(o=>o.batchId===v.batchId&&o.isFinal&&o.id!==x.id))return 'এই ব্যাচে আরেকটি পরীক্ষা আগেই ফাইনাল হিসেবে আছে।';
   put('exams',Object.assign(x,v));if(x.isFinal)syncFinal(x);refresh();toast('পরীক্ষা সেভ হয়েছে');if(isNew)setTimeout(()=>marksDlg(x.id),50);return isNew?false:true}})}
function syncFinal(x){const b=get('batches',x.batchId);if(!b)return;if(num(b.examTotal)!==num(x.total)){b.examTotal=num(x.total);put('batches',b)}
 Object.entries(x.marks||{}).forEach(([eid,m])=>{const e=get('enrollments',eid);if(e&&e.marks!==m){e.marks=m;put('enrollments',e)}})}
function marksDlg(xid){const x=get('exams',xid);if(!x)return;const marks=Object.assign({},x.marks||{});
 const en=enrollsOfBatch(x.batchId).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e)})).filter(r=>r.s).sort((a,c)=>(a.s.nameEn||'').localeCompare(c.s.nameEn||''));
 const err=h('div',{class:'err'});
 const rows=en.map(r=>{const inp=h('input',{type:'number',min:'0',max:String(x.total),step:'0.25',value:marks[r.e.id]==null?'':marks[r.e.id],style:'width:110px'});const pc=h('span',{class:'muted'});
  const up=()=>{const v=inp.value;pc.textContent=v===''?'':bnd(pctText(Math.round(num(v)*10000/num(x.total))/100))+' · '+gradeOf(num(v)*100/num(x.total))};inp.addEventListener('input',up);up();
  inp.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();const i=rows.findIndex(q=>q.inp===inp);if(rows[i+1])rows[i+1].inp.focus()}});return {r,inp,pc}});
 infoDialog('নম্বর — '+x.name+' (পূর্ণ নম্বর '+bnd(num(x.total))+')',h('div',null,h('p',{class:'muted small',text:'নম্বর লিখে Enter চাপলে পরের জনের ঘরে যাবে। খালি রাখলে অনুপস্থিত ধরা হবে।'}),
  table([{t:'নাম',v:q=>q.r.s.nameEn||q.r.s.nameBn},{t:'নম্বর',v:q=>q.inp},{t:'',v:q=>q.pc}],rows,'এই ব্যাচে কেউ ভর্তি নেই।'),err),
  [{t:'সেভ করুন',cls:'',fn:()=>{err.textContent='';const nm={};for(const q of rows){const v=q.inp.value;if(v==='')continue;const n=num(v);if(n<0||n>num(x.total)){err.textContent=(q.r.s.nameEn||'')+' এর নম্বর পূর্ণ নম্বরের বেশি।';return}nm[q.r.e.id]=n}
   x.marks=nm;put('exams',x);if(x.isFinal)syncFinal(x);closeDlg();refresh();toast('নম্বর সেভ হয়েছে')}}],true);setTimeout(()=>rows[0]&&rows[0].inp.focus(),50)}


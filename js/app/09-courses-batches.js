/* ================= courses & batches ================= */
VIEWS.batches=function(root){clear(root);
 root.append(h('div',{class:'tbar'},h('h2',{class:'grow',text:'কোর্স ও ব্যাচ',style:'margin:0'}),h('button',{type:'button',class:'btn ghost',text:'+ নতুন কোর্স',onclick:()=>courseForm()}),h('button',{type:'button',class:'btn',text:'+ নতুন ব্যাচ',onclick:()=>batchForm()})));
 all('courses').forEach(c=>{const p=h('div',{class:'panel'});
  p.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('h3',{text:c.nameBn||c.nameEn,style:'margin:0'}),h('div',{class:'muted small',text:[c.nameEn,c.nameAr].filter(Boolean).join(' · ')})),btn('কোর্স এডিট',()=>courseForm(c))));
  const bl=all('batches').filter(b=>b.courseId===c.id).sort((a,b)=>(b.level-a.level)||(b.batch-a.batch));
  p.append(table([{t:'ব্যাচ',v:b=>batchName(b)},{t:'অবস্থা',v:b=>h('span',{class:'tag '+(b.status==='running'?'ok':b.status==='completed'?'':'gold'),text:ST_BN[b.status]||''})},
   {t:'ফি',cls:'n',v:b=>tk(b.fee)},{t:'শিক্ষার্থী',cls:'n',v:b=>bnd(enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').length)},
   {t:'আদায়',cls:'n',v:b=>tk(sumB(b,'paid'))},{t:'বাকি',cls:'n',v:b=>tk(sumB(b,'due'))},
   {t:'',cls:'act',v:b=>h('span',null,btn('শিক্ষার্থী',()=>{stuFilter.batch=b.id;go('students')}),btn('এডিট',()=>batchForm(b)),btn('মুছুন',()=>{const n=enrollsOfBatch(b.id).length;if(n){alert('এই ব্যাচে '+bnd(n)+' জন শিক্ষার্থী ভর্তি আছে। আগে তাদের ভর্তি মুছুন বা অন্য ব্যাচে নিন।');return}if(confirmBox('ব্যাচটি মুছে ফেলবেন?')){del('batches',b.id);refresh()}},'bad'))}],bl,'এই কোর্সে এখনো ব্যাচ নেই।'));
  if(!bl.length)p.append(h('div',{class:'btns'},btn('কোর্সটি মুছুন',()=>{if(confirmBox('কোর্সটি মুছে ফেলবেন?')){del('courses',c.id);refresh()}},'bad')));
  root.append(p)});
 if(!all('courses').length)root.append(h('div',{class:'panel empty',text:'প্রথমে একটি কোর্স যোগ করুন।'}));
};
function courseForm(c){c=c||{};formDialog({title:c.id?'কোর্স এডিট':'নতুন কোর্স',values:c,fields:[
 {k:'nameBn',l:'কোর্সের নাম (বাংলা)',full:true,ph:'যেমন: বেসিক টু এডভ্যান্স আরবি ভাষা শিক্ষা কোর্স'},{k:'nameEn',l:'কোর্সের নাম (English)',full:true,ph:'e.g. Basic to Advanced Arabic Language Course'},{k:'nameAr',l:'কোর্সের নাম (আরবি, সার্টিফিকেটের জন্য)',full:true,ph:'مثال: دورة اللغة العربية من الأساس إلى الإتقان'},
 {k:'shortBn',l:'ছোট নাম (বাংলা)',help:'তালিকা ও রিসিপ্টের নিচে দেখাবে'},{k:'shortEn',l:'ছোট নাম (English)',ph:'e.g. Arabic'},
 {k:'code',l:'কোর্স কোড'},{k:'cat',l:'বিভাগ',ph:'যেমন: আরবি ভাষা, কুরআন'},{k:'level',l:'লেভেল',type:'select',opts:[['','—'],['beginner','প্রাথমিক'],['intermediate','মধ্যম'],['advanced','উচ্চ']]},{k:'lang',l:'পড়ানোর ভাষা',ph:'বাংলা'},
 {k:'duration',l:'মেয়াদ',ph:'যেমন: ৩ মাস, ২৪টি ক্লাস'},{k:'price',l:'সাধারণ ফি (টাকা)',type:'number'},{k:'status',l:'অবস্থা',type:'select',opts:[['','চালু'],['draft','খসড়া'],['inactive','বন্ধ'],['archived','আর্কাইভ']]},{k:'cert',l:'সার্টিফিকেট দেওয়া হয়',type:'check'},
 {k:'objectives',l:'কোর্সের উদ্দেশ্য',type:'textarea',rows:2,full:true},{k:'outcomes',l:'শেষে শিক্ষার্থী যা পারবে',type:'textarea',rows:2,full:true},{k:'prereq',l:'আগে যা জানা দরকার',full:true}],
 onSave:v=>{if(!v.nameBn&&!v.nameEn)return 'কোর্সের নাম লিখুন।';put('courses',Object.assign(c,v));refresh();toast('কোর্স সেভ হয়েছে')}})}
function batchForm(b){const isNew=!b;b=b?JSON.parse(JSON.stringify(b)):{status:'upcoming',fee:0,halfPct:50,cashout:num(S().cashoutPer1000),discounts:[],nextReceipt:1,nextCert:1,examTotal:150,passPct:70,insEn:S().dirNameEn,insBn:S().dirNameBn,courseId:(all('courses')[0]||{}).id,level:'',batch:''};
 if(!all('courses').length){alert('আগে একটি কোর্স যোগ করুন।');return}
 const dv={};const ds=(b.discounts||[]).concat([{},{},{}]).slice(0,Math.max(3,(b.discounts||[]).length+1));
 ds.forEach((d,i)=>{dv['d'+i+'en']=d.en||'';dv['d'+i+'bn']=d.bn||'';dv['d'+i+'amt']=d.amt==null?'':d.amt});
 const vals=Object.assign({},b,dv);
 const dFields=[];ds.forEach((d,i)=>{dFields.push({k:'d'+i+'bn',l:'ছাড় '+bnd(i+1)+' — বাংলা লেখা'},{k:'d'+i+'amt',l:'টাকা',type:'number'},{k:'d'+i+'en',l:'English লেখা (রিসিপ্টের জন্য)',full:true})});
 const fields=[{sec:'মূল তথ্য'},
  {k:'courseId',l:'কোর্স',type:'select',opts:()=>all('courses').map(c=>[c.id,c.nameBn||c.nameEn]),full:true},
  {k:'level',l:'লেভেল নম্বর',type:'number',min:1},{k:'batch',l:'ব্যাচ নম্বর',type:'number',min:1},
  {k:'status',l:'অবস্থা',type:'select',opts:[['upcoming','শুরু হয়নি'],['open','ভর্তি চলছে'],['running','চলছে'],['completed','শেষ'],['cancelled','বাতিল']]},{k:'fee',l:'কোর্স ফি (টাকা)',type:'number'},
  {k:'titleBn',l:'ব্যাচের নাম (বাংলা)',ph:'লেভেল-২ · ব্যাচ-১',help:'খালি রাখলে নম্বর দেখে নিজে বসবে'},{k:'titleEn',l:'ব্যাচের নাম (English)',ph:'Level 2 · Batch 1'},
  {k:'startBn',l:'ক্লাস শুরু (বাংলা)'},{k:'startEn',l:'ক্লাস শুরু (English)'},{k:'timeBn',l:'ক্লাসের সময় (বাংলা)'},{k:'timeEn',l:'ক্লাসের সময় (English)'},
  {k:'insBn',l:'শিক্ষক (বাংলা)'},{k:'insEn',l:'শিক্ষক (English)'},
  {k:'days',l:'ক্লাসের দিন (রুটিনের জন্য)',type:'checks',opts:DAY_OPTS,full:true},{k:'clock',l:'ক্লাস শুরুর সময় (রুটিনে)',type:'time'},{k:'seats',l:'আসন সংখ্যা (ঐচ্ছিক)',type:'number'},
  {k:'link',l:'ক্লাসের লিংক (Zoom / Meet)',type:'url',full:true},{k:'teacherId',l:'শিক্ষক (স্টাফ তালিকা থেকে)',type:'select',opts:()=>[['','—']].concat(all('staff').map(m=>[m.id,m.name])),full:true},
  {k:'endDate',l:'কোর্স শেষের সম্ভাব্য তারিখ',type:'date'},{k:'startDate',l:'ক্লাস শুরুর তারিখ (রুটিনের জন্য)',type:'date'},
  {sec:'ছাড় ও স্কলারশিপ'},{info:'ভর্তির সময় কোন ছাড় পাবে, টিক দিয়ে বেছে নিতে পারবেন। টাকা খালি রাখলে ছাড়টা বাদ যাবে।'},...dFields,
  {k:'halfPct',l:'অর্ধেক স্কলারশিপে কত % ছাড়',type:'number',help:'সম্পূর্ণ স্কলারশিপে (SCLP) পুরো ফি মাফ'},{k:'cashout',l:'ক্যাশআউট চার্জ (প্রতি ১০০০ টাকায়)',type:'number',help:'ফি আর ছাড় চার্জ ছাড়া লিখুন। শিক্ষার্থীর প্রদেয় টাকার ওপর এই হারে চার্জ যোগ হবে, ৫ টাকায় রাউন্ড করে। রিসিপ্টে চার্জ আলাদা লেখা থাকে না। ০ দিলে চার্জ নেই।'},
  {sec:'লাভ ভাগাভাগি (শিক্ষকের সাথে)'},{info:'এই ব্যাচের লাভের একটা অংশ শিক্ষক পেলে এখানে দিন। লাভ = আদায় − ব্যাচের নামে লেখা খরচ। হিসাব দেখবেন “অংশীদার ও লাভ ভাগ” পাতায়।'},{k:'shareStaffId',l:'যে শিক্ষক লাভের ভাগ পাবেন',type:'select',opts:()=>[['','— কেউ না —']].concat(all('staff').map(m=>[m.id,m.name]))},{k:'sharePct',l:'লাভের কত %',type:'number',step:'0.01'},
  {sec:'রিসিপ্ট ও সার্টিফিকেট নম্বর'},
  {k:'receiptPrefix',l:'রিসিপ্ট নম্বরের শুরু',ph:'DOA-L2B1-'},{k:'nextReceipt',l:'পরের রিসিপ্টের ক্রমিক নম্বর',type:'number',min:1,help:'আগে হাতে কিছু রিসিপ্ট দিয়ে থাকলে এখানে পরের নম্বর দিন'},
  {k:'certPrefix',l:'সার্টিফিকেট নম্বরের শুরু',ph:'DOA-L2-B1-'},{k:'nextCert',l:'পরের সার্টিফিকেটের ক্রমিক নম্বর',type:'number',min:1},
  {k:'examTotal',l:'ফাইনাল পরীক্ষার পূর্ণ নম্বর',type:'number'},{k:'passPct',l:'সার্টিফিকেটের জন্য সর্বনিম্ন %',type:'number'},{k:'certMinAtt',l:'সার্টিফিকেটের জন্য সর্বনিম্ন হাজিরা % (খালি = দেখা হবে না)',type:'number'},{k:'certNoDues',l:'বকেয়া থাকলে সার্টিফিকেট নম্বর দেওয়া হবে না',type:'check',full:true},
  {sec:'সার্টিফিকেটের লেখা'},{info:'খালি রাখলে লেভেল ও ব্যাচ নম্বর দেখে নিজে তৈরি হবে। প্রতি লাইনে যা লিখবেন, সার্টিফিকেটেও সেভাবে লাইন ভাঙবে।'},
  {k:'certLevelAr',l:'আরবি শিরোনামের নিচের লাইন',ph:'المستوى الثاني',full:true},
  {k:'certBodyEn',l:'English বর্ণনা (৪ লাইন)',type:'textarea',rows:4},{k:'certBodyAr',l:'আরবি বর্ণনা (৪ লাইন)',type:'textarea',rows:4},
  {k:'note',l:'নোট (নিজের জন্য)',type:'textarea',full:true,rows:2}];
 formDialog({title:isNew?'নতুন ব্যাচ':'ব্যাচ এডিট — '+batchName(b),values:vals,fields,wide:true,
  extraBtns:[{t:'সার্টিফিকেট ও নামের লেখা নতুন করে বানান',fn:api=>{const v=api.read();const c=get('courses',v.courseId);const d=batchDefaults(c,v.level,v.batch);['titleBn','titleEn','certLevelAr','certBodyEn','certBodyAr','receiptPrefix','certPrefix'].forEach(k=>{api.refs[k].value=d[k]});toast('লেভেল ও ব্যাচ নম্বর দেখে লেখা বসানো হয়েছে')}}],
  onSave:v=>{if(!v.level||!v.batch)return 'লেভেল ও ব্যাচ নম্বর দিন।';const c=get('courses',v.courseId);const d=batchDefaults(c,v.level,v.batch);
   ['titleBn','titleEn','certLevelAr','certBodyEn','certBodyAr','receiptPrefix','certPrefix'].forEach(k=>{if(!v[k])v[k]=d[k]});
   const disc=[];ds.forEach((old,i)=>{const amt=v['d'+i+'amt'];const bn=v['d'+i+'bn'],en=v['d'+i+'en'];delete v['d'+i+'amt'];delete v['d'+i+'bn'];delete v['d'+i+'en'];if(num(amt)>0||bn||en)disc.push({id:old.id||uid(),bn:bn||en,en:en||bn,amt:num(amt)})});
   v.discounts=disc;v.level=Number(v.level);v.batch=Number(v.batch);v.nextReceipt=Math.max(1,num(v.nextReceipt)||1);v.nextCert=Math.max(1,num(v.nextCert)||1);
   put('batches',Object.assign(b,v));refresh();toast('ব্যাচ সেভ হয়েছে')}})}

const DAY_OPTS=[['6','শনি'],['0','রবি'],['1','সোম'],['2','মঙ্গল'],['3','বুধ'],['4','বৃহস্পতি'],['5','শুক্র']];

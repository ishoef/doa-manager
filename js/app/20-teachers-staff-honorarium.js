/* ================= teachers & staff, honorarium ================= */
const PAYTYPE_BN={monthly:'মাসিক',per_class:'প্রতি ক্লাস',per_batch:'প্রতি ব্যাচ',none:'স্বেচ্ছাসেবী'};
const staffPaid=id=>all('ledger').filter(x=>x.type==='expense'&&x.staffId===id).reduce((a,x)=>a+num(x.amount),0);
function staffEarned(m){const r=num(m.rate);if(m.payType==='per_class'){const n=all('classes').filter(c=>c.teacherId===m.id&&Object.keys(c.att||{}).length).length;return {n,amt:n*r,unit:'ক্লাস'}}
 if(m.payType==='monthly'&&m.joined){const a=new Date(m.joined+'T12:00'),b=new Date();let n=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth())+1;if(m.active===false&&m.left){const l=new Date(m.left+'T12:00');n=(l.getFullYear()-a.getFullYear())*12+(l.getMonth()-a.getMonth())+1}n=Math.max(0,n);return {n,amt:n*r,unit:'মাস'}}
 if(m.payType==='per_batch'){const n=all('batches').filter(b=>b.teacherId===m.id).length;return {n,amt:n*r,unit:'ব্যাচ'}}return {n:0,amt:0,unit:''}}
const staffState={kind:''};
VIEWS.staff=function(root){clear(root);
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'}),btn('ডাউনলোড',()=>{const r=[['ID','Name','Type','Designation','Department','Mobile','Email','Status','Joined','Basic','Subjects']];all('staff').map(spay).forEach(m=>r.push([m.eid,m.name,m.kind,m.role,m.dept,m.mobile,m.email,m.status,m.joined,canPay()?m.basic:'',m.subjects]));dlTable(r,'DOA_Staff_'+today()+'.csv')}),h('button',{type:'button',class:'btn',text:'+ নতুন শিক্ষক / কর্মী',onclick:()=>staffForm()})));
 subTabs(root,[['','সবাই'],['instructor','শিক্ষক ও টিউটর'],['employee','কর্মী']],staffState.kind,k=>{staffState.kind=k;refresh()});
 const st=all('staff').filter(m=>!staffState.kind||(m.kind||'instructor')===staffState.kind).sort((a,b)=>(a.active===false)-(b.active===false)||(a.name||'').localeCompare(b.name||''));
 let owe=0;st.forEach(m=>{owe+=Math.max(0,staffEarned(m).amt-staffPaid(m.id))});
 const y=today().slice(0,4);const paidY=all('ledger').filter(x=>x.type==='expense'&&x.staffId&&(x.date||'').startsWith(y)).reduce((a,x)=>a+num(x.amount),0);
 root.append(h('div',{class:'statgrid'},stat('শিক্ষক / স্টাফ',bnd(st.filter(m=>m.active!==false).length),'navy'),stat('এ বছর সম্মানী দেওয়া',tk(paidY),'gold'),stat('হিসাবমতে বাকি সম্মানী',tk(owe),owe>0?'bad':'')));
 root.append(table([{t:'নাম',v:m=>h('span',null,h('b',{text:m.name}),h('div',{class:'muted small',text:[m.eid,m.role,m.dept,m.mobile].filter(Boolean).join(' · ')}))},
  {t:'ধরন',v:m=>(PAYTYPE_BN[m.payType]||'')+(num(m.rate)?' · '+tk(m.rate):'')},{t:'হিসাবমতে',cls:'n',v:m=>{const e=staffEarned(m);return e.amt?tk(e.amt)+' ('+bnd(e.n)+' '+e.unit+')':'—'}},
  {t:'দেওয়া হয়েছে',cls:'n',v:m=>tk(staffPaid(m.id))},{t:'বাকি',cls:'n',v:m=>{const d=staffEarned(m).amt-staffPaid(m.id);return d>0?h('span',{class:'tag bad',text:tk(d)}):h('span',{class:'tag ok',text:'নেই'})}},
  {t:'অবস্থা',v:m=>h('span',{class:'tag '+((m.status||'active')==='active'?'ok':''),text:stLabel(EMP_ST,m.status||'active')})},
  {t:'',cls:'act',v:m=>h('span',null,btn('সম্মানী দিন',()=>honorForm(m),''),btn('ছুটি',()=>leaveForm(m)),btn('বিবরণ',()=>staffDetail(m)),btn('এডিট',()=>staffForm(m)))}],st,'এখনো কোনো শিক্ষক বা স্টাফ যোগ করা হয়নি।'));
 root.append(h('p',{class:'muted small',text:'“প্রতি ক্লাস” হলে যে ক্লাসগুলোর হাজিরা নেওয়া হয়েছে সেগুলো গুনে হিসাব হয়। সম্মানী দিলে সেটা হিসাব-নিকাশে খরচ হিসেবেও যোগ হয়।'}));
};
const EMP_ST=[['active','কর্মরত'],['leave','ছুটিতে'],['suspended','সাময়িক বরখাস্ত'],['resigned','পদত্যাগ করেছেন'],['terminated','অব্যাহতি'],['archived','আর্কাইভ']];
function staffForm(m){const isNew=!m||!m.id;m=Object.assign({name:'',kind:'instructor',role:'শিক্ষক',mobile:'',email:'',payType:'per_class',rate:'',joined:today(),active:true,status:'active',note:'',availDays:[],eid:nextNo('DOA-E-','staff','eid')},m?spay(m):{});
 formDialog({title:isNew?'নতুন শিক্ষক / কর্মী':'এডিট — '+m.name,values:m,wide:true,fields:[{sec:'পরিচয়'},{k:'name',l:'নাম'},{k:'eid',l:'আইডি'},{k:'kind',l:'ধরন',type:'select',opts:[['instructor','শিক্ষক / টিউটর'],['employee','কর্মী (শিক্ষক নন)']]},{k:'gender',l:'পুরুষ / নারী',type:'select',opts:[['','—'],['m','পুরুষ'],['f','নারী']]},
  {k:'role',l:'পদবি',ph:'শিক্ষক, মডারেটর, হিসাবরক্ষক…'},{k:'dept',l:'বিভাগ',ph:'একাডেমিক, অ্যাডমিন, ফিন্যান্স, কনটেন্ট…'},{k:'mobile',l:'মোবাইল',type:'tel'},{k:'email',l:'ইমেইল',type:'email'},{k:'address',l:'ঠিকানা / দেশ'},{k:'tz',l:'টাইম জোন',ph:'Asia/Dhaka'},{k:'emergency',l:'জরুরি যোগাযোগ'},{k:'photo',l:'ছবি',type:'image'},
  {sec:'চাকরি'},{k:'status',l:'অবস্থা',type:'select',opts:EMP_ST},{k:'empType',l:'চাকরির ধরন',type:'select',opts:[['','—'],['full','পূর্ণকালীন'],['part','খণ্ডকালীন'],['contract','চুক্তিভিত্তিক'],['volunteer','স্বেচ্ছাসেবী']]},{k:'joined',l:'যোগদান',type:'date'},{k:'left',l:'চাকরি ছাড়ার তারিখ',type:'date'},{k:'contractEnd',l:'চুক্তি শেষ',type:'date'},{k:'manager',l:'যার অধীনে কাজ করেন'},
  {sec:'যোগ্যতা ও বিষয় (শিক্ষকের জন্য)'},{k:'qualifications',l:'শিক্ষাগত যোগ্যতা',type:'textarea',rows:2},{k:'experience',l:'অভিজ্ঞতা',type:'textarea',rows:2},{k:'specialization',l:'বিশেষজ্ঞতা'},{k:'languages',l:'ভাষা',ph:'বাংলা, আরবি, ইংরেজি'},{k:'subjects',l:'যে বিষয়গুলো পড়ান',full:true},
  {k:'availDays',l:'যেদিন পড়াতে পারেন',type:'checks',opts:DAY_OPTS,full:true},{k:'availFrom',l:'সময় শুরু',type:'time'},{k:'availTo',l:'সময় শেষ',type:'time'},{k:'unavail',l:'ছুটির তারিখ (প্রতি লাইনে YYYY-MM-DD)',type:'textarea',rows:2,full:true},
  {sec:'বেতন ও সম্মানী'},{k:'payType',l:'ব্যাচ ক্লাসের সম্মানী',type:'select',opts:Object.entries(PAYTYPE_BN)},{k:'rate',l:'সম্মানীর হার (টাকা)',type:'number'},...(canPay()?[{k:'basic',l:'মাসিক মূল বেতন (বেতন শিটের জন্য)',type:'number'},{k:'allowance',l:'মাসিক ভাতা',type:'number'},{k:'bank',l:'বেতন পাঠানোর মাধ্যম / নম্বর',full:true}]:[]),
  {k:'note',l:'নোট (শুধু আপনার জন্য)',type:'textarea',full:true,rows:2}],
  extraBtns:isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(all('ledger').some(x=>x.staffId===m.id)||all('tprogs').some(p=>p.tutorId===m.id)){alert('এর নামে হিসাব বা প্রোগ্রাম আছে। মুছে না ফেলে অবস্থা “আর্কাইভ” করে দিন।');return}if(confirmBox('মুছে ফেলবেন?')){del('staff',m.id);closeDlg();refresh()}}}],
  onSave:v=>{if(!v.name)return 'নাম লিখুন।';v.active=!['resigned','terminated','archived'].includes(v.status);put('staff',Object.assign(m,v));refresh();toast('সেভ হয়েছে')}})}
function honorForm(m){const e=staffEarned(m),due=Math.max(0,e.amt-staffPaid(m.id));
 formDialog({title:'সম্মানী দিন — '+m.name,values:{date:today(),amount:due||m.rate||'',method:'',note:(PAYTYPE_BN[m.payType]||'')+' সম্মানী — '+MONTHS.bn[new Date().getMonth()]},
  fields:[{info:'হিসাবমতে বাকি: '+tk(due)},{k:'date',l:'তারিখ',type:'date'},{k:'amount',l:'টাকা',type:'number'},{k:'method',l:'মাধ্যম',type:'select',opts:methodOpts},{k:'batchId',l:'কোন ব্যাচের জন্য (ঐচ্ছিক)',type:'select',opts:()=>[['','সাধারণ']].concat(batchOpts())},{k:'note',l:'বিবরণ',full:true}],
  onSave:v=>{if(!(num(v.amount)>0))return 'টাকার পরিমাণ লিখুন।';put('ledger',{type:'expense',date:v.date,amount:num(v.amount),cat:lines(S().expCats)[0]||'শিক্ষক সম্মানী',batchId:v.batchId,method:v.method,note:m.name+' — '+v.note,staffId:m.id});refresh();toast('সম্মানী লেখা হয়েছে')}})}
function staffDetail(m){const pays=all('ledger').filter(x=>x.staffId===m.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));const cls=all('classes').filter(c=>c.teacherId===m.id).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 infoDialog(m.name,h('div',null,h('div',{class:'kv2'},...[['পদ',m.role],['মোবাইল',m.mobile],['ইমেইল',m.email],['সম্মানী',(PAYTYPE_BN[m.payType]||'')+(num(m.rate)?' · '+tk(m.rate):'')],['মাধ্যম',spay(m).bank],['নোট',m.note]].filter(x=>x[1]).flatMap(([a,b])=>[h('span',{text:a}),h('span',{text:b})])),
  h('h3',{text:'সম্মানী দেওয়া হয়েছে'}),table([{t:'তারিখ',v:x=>fmtDate(x.date)},{t:'বিবরণ',v:x=>x.note},{t:'টাকা',cls:'n',v:x=>tk(x.amount)},{t:'',cls:'act',v:x=>btn('মুছুন',()=>{if(confirmBox('মুছবেন?')){del('ledger',x.id);staffDetail(m)}},'bad')}],pays,'এখনো কিছু দেওয়া হয়নি।'),
  h('h3',{text:'নেওয়া ক্লাস ('+bnd(cls.length)+')'}),table([{t:'তারিখ',v:c=>fmtDate(c.date)},{t:'ব্যাচ',v:c=>batchName(get('batches',c.batchId))},{t:'বিষয়',v:c=>c.topic||'—'}],cls.slice(0,30),'কোনো ক্লাসে এই শিক্ষকের নাম নেই।')),
  [{t:'সম্মানী দিন',cls:'',fn:()=>honorForm(m)},{t:'এডিট',fn:()=>staffForm(m)}],true)}


/* ================= accounts (income & expenses) ================= */
const accState={from:'',to:'',batch:'',type:''};
function monthRange(off){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+(off||0));const y=d.getFullYear(),m=d.getMonth();const last=new Date(y,m+1,0).getDate();return [y+'-'+pad(m+1,2)+'-01',y+'-'+pad(m+1,2)+'-'+pad(last,2)]}
function accEntries(){const out=[];
 all('payments').filter(p=>!p.noAcc).forEach(p=>{const e=get('enrollments',p.enrollmentId),s=studentOf(e);const pr=p.progId?get('tprogs',p.progId):null;out.push({kind:'fee',type:'income',date:p.date,amount:num(p.amount),batchId:p.batchId||(e&&e.batchId)||'',cat:num(p.amount)<0?'রিফান্ড':pr?'প্রাইভেট টিউটরিং':p.kind==='manual'?'অন্যান্য ফি (হাতে লেখা রিসিপ্ট)':'কোর্স ফি',method:p.method,note:(pr?progStuNames(pr):p.kind==='manual'?(p.m||{}).name||'':(s?s.nameEn||s.nameBn:''))+' · '+p.receiptNo,ref:p})});
 all('ledger').filter(x=>isPaidLed(x)).forEach(x=>out.push({kind:'led',type:x.type,date:x.date,amount:num(x.amount),batchId:x.batchId||'',cat:x.cat||'',method:x.method,note:x.note||'',ref:x}));
 return out}
VIEWS.acc=function(root){clear(root);
 if(!accState.from&&!accState.to){const r=monthRange(0);accState.from=r[0];accState.to=r[1]}
 root.append(h('div',{class:'tbar'},h('h2',{class:'grow',text:'হিসাব-নিকাশ',style:'margin:0'}),
  h('button',{type:'button',class:'btn gold',text:'+ খরচ লিখুন',onclick:()=>ledgerForm({type:'expense'})}),h('button',{type:'button',class:'btn ghost',text:'+ অন্য আয় লিখুন',onclick:()=>ledgerForm({type:'income'})})));
 const pend=all('ledger').filter(x=>x.type==='expense'&&(x.status==='pending'||x.status==='approved'));if(pend.length)root.append(h('div',{class:'note warn',style:'margin-bottom:10px'},bnd(pend.length)+'টি খরচ অনুমোদন বা পরিশোধের অপেক্ষায় আছে ('+tk(pend.reduce((a,x)=>a+num(x.amount),0))+')। এগুলো এখানে ধরা হয়নি। ',btn('দেখুন',()=>{finState.tab='exp';go('finance')},'')));
 const from=h('input',{type:'date',value:accState.from}),to=h('input',{type:'date',value:accState.to});
 const bs=h('select');batchOpts(true).concat([['_none','কোনো ব্যাচের নয় (সাধারণ)']]).forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=accState.batch;
 const ty=h('select');[['','আয় ও খরচ'],['income','শুধু আয়'],['expense','শুধু খরচ']].forEach(([v,t])=>ty.append(h('option',{value:v,text:t})));ty.value=accState.type;
 const quick=(t,a,b)=>btn(t,()=>{accState.from=a;accState.to=b;refresh()});
 const mr=monthRange(0),pr=monthRange(-1);const y=today().slice(0,4);
 root.append(h('div',{class:'panel',style:'padding:10px'},h('div',{class:'tbar',style:'margin:0'},h('div',null,h('label',{text:'শুরু'}),from),h('div',null,h('label',{text:'শেষ'}),to),h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),h('div',null,h('label',{text:'ধরন'}),ty)),
  h('div',{class:'btns',style:'margin-top:4px'},quick('এই মাস',mr[0],mr[1]),quick('গত মাস',pr[0],pr[1]),quick('এই বছর',y+'-01-01',y+'-12-31'),quick('সব সময়','',''))));
 const apply=()=>{accState.from=from.value;accState.to=to.value;accState.batch=bs.value;accState.type=ty.value;refresh()};
 [from,to,bs,ty].forEach(e=>e.addEventListener('change',apply));
 let rows=accEntries().filter(r=>(!accState.from||(r.date||'')>=accState.from)&&(!accState.to||(r.date||'')<=accState.to));
 if(accState.batch==='_none')rows=rows.filter(r=>!r.batchId);else if(accState.batch)rows=rows.filter(r=>r.batchId===accState.batch);
 const fee=rows.filter(r=>r.kind==='fee').reduce((a,r)=>a+r.amount,0),oin=rows.filter(r=>r.kind==='led'&&r.type==='income').reduce((a,r)=>a+r.amount,0),ex=rows.filter(r=>r.type==='expense').reduce((a,r)=>a+r.amount,0);
 root.append(h('div',{class:'statgrid'},stat('ফি আদায় (রিফান্ড বাদে)',tk(fee),'ok'),stat('অন্যান্য আয়',tk(oin)),stat('মোট খরচ',tk(ex),'gold'),stat('লাভ / ব্যালান্স',tk(fee+oin-ex),'navy')));
 const shown=accState.type?rows.filter(r=>r.type===accState.type):rows;
 shown.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const g=h('div',{class:'grid2 g2a'});root.append(g);
 const l=h('div');g.append(l);
 l.append(h('div',{class:'tbar'},h('h3',{class:'grow',text:'লেনদেন ('+bnd(shown.length)+'টি)',style:'margin:0'}),btn('CSV (Excel) নামান',()=>exportAcc(shown))));
 l.append(table([{t:'তারিখ',v:r=>fmtDate(r.date)},{t:'ধরন',v:r=>h('span',{class:'tag '+(r.type==='income'?'ok':'gold'),text:r.type==='income'?'আয়':'খরচ'})},{t:'খাত',v:r=>r.cat},{t:'ব্যাচ',v:r=>r.batchId?batchName(get('batches',r.batchId)):'—'},
  {t:'বিবরণ',v:r=>r.note},{t:'মাধ্যম',v:r=>methodText(r.method)},{t:'টাকা',cls:'n',v:r=>h('span',{style:r.type==='expense'?'color:var(--bad)':'',text:(r.type==='expense'?'− ':'')+tk(r.amount)})},
  {t:'',cls:'act',v:r=>r.kind==='fee'?btn('রিসিপ্ট',()=>openReceipt(r.ref.id)):h('span',null,btn('এডিট',()=>ledgerForm(r.ref)),btn('মুছুন',()=>{if(confirmBox('এই এন্ট্রি মুছবেন?')){del('ledger',r.ref.id);refresh()}},'bad'))}],shown,'এই সময়ে কোনো লেনদেন নেই।'));
 const rt=h('div');g.append(rt);
 const byM={};rows.forEach(r=>{const k=methodGroup(r.method);byM[k]=(byM[k]||0)+(r.type==='income'?r.amount:-r.amount)});
 rt.append(h('h3',{text:'কোন মাধ্যমে কত (আয় − খরচ)',style:'margin-top:0'}),table([{t:'মাধ্যম',v:r=>r[0]},{t:'টাকা',cls:'n',v:r=>tk(r[1])}],Object.entries(byM).sort((a,b)=>b[1]-a[1]),'—'));
 const byC={};rows.filter(r=>r.type==='expense').forEach(r=>{byC[r.cat||'অন্যান্য']=(byC[r.cat||'অন্যান্য']||0)+r.amount});
 rt.append(h('h3',{text:'খরচ কোন খাতে'}),table([{t:'খাত',v:r=>r[0]},{t:'টাকা',cls:'n',v:r=>tk(r[1])}],Object.entries(byC).sort((a,b)=>b[1]-a[1]),'এই সময়ে কোনো খরচ নেই।'));
 root.append(h('h3',{text:'ব্যাচভিত্তিক হিসাব (শুরু থেকে এখন পর্যন্ত)'}));
 root.append(batchSummaryTable(all('batches').sort((a,b)=>(b.level-a.level)||(b.batch-a.batch))));
 root.append(h('p',{class:'muted small',text:'“মোট প্রদেয়” মানে ছাড় ও স্কলারশিপ বাদ দিয়ে যত টাকা পাওয়ার কথা। “বাদ দিয়েছে” অবস্থার শিক্ষার্থী এখানে ধরা হয়নি।'}));
};
function ledgerForm(x){const isNew=!x.id;x=Object.assign({date:today(),amount:'',cat:'',batchId:'',method:'',note:'',status:'paid'},x);
 const cats=lines(x.type==='expense'?S().expCats:S().incCats);
 formDialog({title:(isNew?'নতুন ':'')+(x.type==='expense'?'খরচ':'আয়'),values:x,fields:[
  {k:'type',l:'ধরন',type:'select',opts:[['expense','খরচ'],['income','আয়']]},{k:'date',l:'তারিখ',type:'date'},
  {k:'amount',l:'টাকা',type:'number'},{k:'cat',l:'খাত',list:'catList',help:'তালিকা থেকে বাছুন বা নতুন লিখুন'},
  {k:'batchId',l:'কোন ব্যাচের জন্য',type:'select',opts:()=>[['','কোনো ব্যাচের নয় (সাধারণ)']].concat(batchOpts()),full:true},
  {k:'method',l:'মাধ্যম',type:'select',opts:()=>{const o=methodOpts();if(x.method&&!o.some(z=>z[0]===x.method))o.push([x.method,methodText(x.method)]);return o}},{k:'note',l:'বিবরণ',ph:'যেমন: ডিসেম্বরের শিক্ষক সম্মানী'},
  {k:'status',l:'অবস্থা (খরচের জন্য)',type:'select',opts:EXP_ST},{k:'vendor',l:'বিক্রেতা / যাকে দেওয়া হবে'},{k:'dueDate',l:'দেওয়ার শেষ তারিখ (বিল হলে)',type:'date'},{k:'recurring',l:'প্রতি মাসে হয়',type:'select',opts:[['','না'],['monthly','হ্যাঁ, মাসিক']]},
  {k:'campaignId',l:'অনুদান ফান্ড থেকে খরচ?',type:'select',opts:()=>[['','না']].concat(all('campaigns').map(c=>[c.id,c.name])),full:true}],
  before:h('datalist',{id:'catList'},cats.map(c=>h('option',{value:c}))),
  onSave:v=>{if(!(num(v.amount)>0))return 'টাকার পরিমাণ লিখুন।';v.amount=num(v.amount);if(v.type==='income'){v.status='paid';v.campaignId=''}if(v.status==='approved'&&!x.approvedOn)v.approvedOn=nowIso();put('ledger',Object.assign(x,v));refresh();toast('সেভ হয়েছে')}})}
function exportAcc(rows){const out=[['Date','Type','Category','Batch','Details','Method','Amount']];
 rows.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).forEach(r=>out.push([r.date,r.type==='income'?'Income':'Expense',r.cat,r.batchId?batchLabel(get('batches',r.batchId)):'',r.note,methodText(r.method,'en'),r.type==='income'?r.amount:-r.amount]));
 dlTable(out,'DOA_Accounts_'+today()+'.csv')}


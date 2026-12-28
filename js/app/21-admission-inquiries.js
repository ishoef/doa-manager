/* ================= admission inquiries (leads) ================= */
const LEAD_ST=[['new','নতুন'],['follow','যোগাযোগ চলছে'],['admitted','ভর্তি হয়েছে'],['lost','আগ্রহ নেই']];
const LEAD_SRC=['Facebook','WhatsApp','YouTube','Telegram','ওয়েবসাইট','পরিচিতজন / রেফারেন্স','পুরনো শিক্ষার্থী','অন্যান্য'];
const leadState={q:''};
VIEWS.leads=function(root){clear(root);
 const q=h('input',{type:'search',placeholder:'নাম বা মোবাইল দিয়ে খুঁজুন',value:leadState.q});
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},q),h('button',{type:'button',class:'btn ghost',text:'ডাউনলোড',onclick:()=>{const rows=[['Date','Name','Mobile','Email','Source','Interested in','Status','Next follow-up','Note']];all('leads').forEach(l=>rows.push([(l.createdAt||'').slice(0,10),l.name,l.mobile,l.email,l.source,batchLabel(get('batches',l.batchId)),(LEAD_ST.find(x=>x[0]===l.status)||[])[1],l.nextFollow,l.note]));dlTable(rows,'DOA_Inquiries_'+today()+'.csv')}}),h('button',{type:'button',class:'btn',text:'+ নতুন জিজ্ঞাসা',onclick:()=>leadForm()})));
 const ls=all('leads');const td=today();const m=td.slice(0,7);
 const conv=ls.filter(l=>l.status==='admitted').length,closed=ls.filter(l=>l.status==='admitted'||l.status==='lost').length;
 root.append(h('div',{class:'statgrid'},stat('মোট জিজ্ঞাসা',bnd(ls.length),'navy'),stat('এ মাসে নতুন',bnd(ls.filter(l=>(l.createdAt||'').slice(0,7)===m).length)),stat('আজ যোগাযোগ করার কথা',bnd(ls.filter(l=>(l.status==='new'||l.status==='follow')&&(!l.nextFollow||l.nextFollow<=td)).length),'gold'),stat('ভর্তির হার',closed?bnd(Math.round(conv*100/closed))+'%':'—','ok')));
 const board=h('div',{class:'kanban'});root.append(board);
 const draw=()=>{leadState.q=q.value.trim().toLowerCase();clear(board);
  LEAD_ST.forEach(([k,t])=>{let items=ls.filter(l=>(l.status||'new')===k);if(leadState.q)items=items.filter(l=>[l.name,l.mobile].join(' ').toLowerCase().includes(leadState.q));
   items.sort((a,b)=>(a.nextFollow||'9').localeCompare(b.nextFollow||'9')||(b.updatedAt||'').localeCompare(a.updatedAt||''));
   const col=h('div',{class:'kcol'},h('h4',null,h('span',{text:t}),h('span',{class:'tag',text:bnd(items.length)})));
   (k==='admitted'||k==='lost'?items.slice(0,15):items).forEach(l=>{const late=l.nextFollow&&l.nextFollow<=td&&(k==='new'||k==='follow');
    col.append(h('div',{class:'kcard',style:late?'border-color:var(--gold)':''},h('b',{text:l.name}),h('div',{class:'muted small',text:[l.mobile,l.source,batchName(get('batches',l.batchId))!=='—'?batchName(get('batches',l.batchId)):''].filter(Boolean).join(' · ')}),
     l.nextFollow&&(k==='new'||k==='follow')?h('div',{class:'small',style:late?'color:var(--warn);font-weight:600':'',text:'যোগাযোগ: '+fmtDate(l.nextFollow)}):null,l.note?h('div',{class:'small muted',text:l.note.slice(0,90)}):null,
     h('div',{class:'btns'},l.mobile?btn('WhatsApp',()=>openWa(l.mobile,'আসসালামু আলাইকুম '+l.name+'।\n')):null,btn('খুলুন',()=>leadForm(l),''),k!=='admitted'?btn('ভর্তি করুন',()=>admitLead(l)):null)))});
   if(!items.length)col.append(h('div',{class:'muted small',style:'padding:6px',text:'কেউ নেই'}));board.append(col)})};
 q.addEventListener('input',draw);draw();
};
function leadForm(l){const isNew=!l||!l.id;l=Object.assign({name:'',mobile:'',email:'',source:'Facebook',batchId:'',status:'new',nextFollow:today(),note:'',log:[]},l||{});
 const logBox=h('div');const drawLog=()=>{clear(logBox);(l.log||[]).slice().reverse().forEach(x=>logBox.append(h('div',{class:'small',style:'padding:4px 0;border-bottom:1px dashed var(--line)'},h('b',{text:fmtDate(x.t.slice(0,10))+': '}),x.txt)))};drawLog();
 const add=h('input',{type:'text',placeholder:'কথা হলো কী? যেমন: ফি জানতে চেয়েছেন, শুক্রবার জানাবেন'});
 formDialog({title:isNew?'নতুন ভর্তি জিজ্ঞাসা':l.name,values:l,fields:[{k:'name',l:'নাম'},{k:'mobile',l:'মোবাইল / হোয়াটসঅ্যাপ',type:'tel'},{k:'email',l:'ইমেইল',type:'email'},{k:'source',l:'কোথা থেকে জেনেছেন',type:'select',opts:LEAD_SRC.map(x=>[x,x])},
  {k:'batchId',l:'কোন ব্যাচে আগ্রহী',type:'select',opts:()=>[['','—']].concat(batchOpts())},{k:'status',l:'অবস্থা',type:'select',opts:LEAD_ST},{k:'nextFollow',l:'আবার যোগাযোগের তারিখ',type:'date'},{k:'note',l:'নোট',type:'textarea',full:true,rows:2},
  {sec:'যোগাযোগের ইতিহাস'},{node:h('div',null,add,logBox)}],
  extraBtns:isNew?[]:[{t:'মুছুন',cls:'bad',fn:()=>{if(confirmBox('মুছবেন?')){del('leads',l.id);closeDlg();refresh()}}},{t:'ভর্তি করুন',fn:()=>admitLead(l)}],
  onSave:v=>{if(!v.name)return 'নাম লিখুন।';if(add.value.trim()){l.log=(l.log||[]).concat([{t:nowIso(),txt:add.value.trim()}]);if(v.status==='new')v.status='follow'}put('leads',Object.assign(l,v));refresh();toast('সেভ হয়েছে')}})}
function admitLead(l){studentForm(null,l.batchId||'',{nameEn:l.name,mobile:l.mobile,email:l.email,note:l.note||''},rec=>{l.status='admitted';l.studentId=rec.id;put('leads',l)})}


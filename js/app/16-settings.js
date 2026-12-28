/* ================= settings ================= */
const setState={sec:'',q:''};
VIEWS.set=function(root){clear(root);const s=S();
 root.append(h('h2',{text:'সেটিংস'}));
 const groups=[
  ['একাডেমি',[{k:'academyBn',l:'একাডেমির নাম (বাংলা)'},{k:'academyEn',l:'একাডেমির নাম (English, সার্টিফিকেটে)'},{k:'academyAr',l:'একাডেমির নাম (আরবি, সার্টিফিকেটে)'},{k:'rcFooter',l:'রিসিপ্টের নিচের বাম পাশের লেখা'},
   {k:'p',l:'মূল রঙ (রিসিপ্ট ও আইডি কার্ড)',type:'color'},{k:'a',l:'দ্বিতীয় রঙ',type:'color'},{k:'studentPrefix',l:'স্টুডেন্ট আইডির শুরু',ph:'DOA-'},{k:'cardFoot',l:'আইডি কার্ডের নিচের লেখা',ph:'Ad-Dirasah Online Academy (DOA)'},{k:'welcomeOff',l:'ভর্তির পর অভিনন্দন কার্ড নিজে থেকে দেখাবেন না',type:'check',help:'অভিনন্দন কার্ড: নতুন ভর্তির পর অভিনন্দনের ছবি নিজে থেকে খোলে। টিক দিলে আর খুলবে না, শিক্ষার্থীর প্রোফাইল থেকে তখনও বানানো যাবে।'},{k:'waCode',l:'হোয়াটসঅ্যাপের দেশের কোড',ph:'88',help:'বাংলাদেশ 88। 0 দিয়ে শুরু নম্বরের আগে এটা বসবে।'}]],
  ['ফলাফল ও গ্রেড',[{k:'gradeScale',l:'গ্রেডের সীমা (প্রতি লাইনে: সর্বনিম্ন % আর গ্রেড)',type:'textarea',rows:7}]],
  ['পরিচালক ও সই',[{k:'dirNameBn',l:'নাম (বাংলা)'},{k:'dirNameEn',l:'নাম (English)'},{k:'dirNameAr',l:'নাম (আরবি)'},{k:'dirTitleBn',l:'পদবি (বাংলা, রিসিপ্টে)'},{k:'dirTitleEn',l:'পদবি (English, রিসিপ্টে)'},{k:'dirTitleAr',l:'পদবি (আরবি, সার্টিফিকেটে)'},
   {k:'certDirLine',l:'সার্টিফিকেটে সইয়ের নিচের English লাইন',full:true},{k:'sigOnCert',l:'সার্টিফিকেটে সইয়ের ছবি দেখান',type:'check'},{k:'sigOnReceipt',l:'রিসিপ্টে সইয়ের ছবি দেখান',type:'check'}]],
  ['রিসিপ্টের নোট',[{k:'n1Bn',l:'নোট ১ (বাংলা)'},{k:'n1En',l:'নোট ১ (English)'},{k:'n2Bn',l:'নোট ২ (বাংলা)'},{k:'n2En',l:'নোট ২ (English)'},{k:'cgBn',l:'“সই ছাড়া বৈধ” লেখা (বাংলা)',help:'খালি রাখলে দেখাবে না'},{k:'cgEn',l:'“সই ছাড়া বৈধ” লেখা (English)'}]],
  ['পেমেন্ট মাধ্যম ও গ্রহণকারী',[{info:'প্রতি লাইনে একটি করে লিখুন। এগুলোই পেমেন্টের ফর্মে বাছাই করার তালিকায় আসবে।'},{k:'bkash',l:'বিকাশ নম্বর',type:'textarea',ph:'01XXXXXXXXX'},{k:'nagad',l:'নগদ নম্বর',type:'textarea',ph:'01XXXXXXXXX'},
   {k:'banks',l:'ব্যাংকের নাম',type:'textarea'},{k:'others',l:'অন্যান্য মাধ্যম',type:'textarea',ph:'Cash'},{k:'recvList',l:'গ্রহণকারীর নাম',type:'textarea'}]],
  ['রিসিপ্ট নম্বর',[{k:'rcUniversal',l:'সব রিসিপ্টে (ব্যাচ, টিউটরিং, অনুদান, হাতে লেখা) একটাই নম্বরের সিরিজ',type:'check',full:true},{k:'rcPrefix',l:'রিসিপ্ট নম্বরের শুরু',ph:'DOA-'},{k:'rcNext',l:'পরের নম্বর',type:'number'},{k:'mcPrefix',l:'হাতে লেখা সার্টিফিকেট নম্বরের শুরু',ph:'DOA-MC-'},{k:'cashoutPer1000',l:'নতুন ব্যাচে ক্যাশআউট চার্জ (প্রতি ১০০০ টাকায়)',type:'number'},{info:'যে সিরিজই চালু থাকুক, অ্যাপ কখনো একই রিসিপ্ট নম্বর দুবার নিতে দেবে না।'}]],
  ['প্রাইভেট টিউটরিং',[{k:'tRcPrefix',l:'টিউটরিং রিসিপ্ট নম্বরের শুরু',ph:'DOA-PT-'},{k:'tMinAtt',l:'সমাপনী সনদের জন্য ন্যূনতম হাজিরা (%)',type:'number'},{k:'tGatewayFee',l:'পেমেন্ট গেটওয়ে চার্জ (%), টিউটরিং লাভ হিসাবে',type:'number'},{k:'tDeductAbsent',l:'শিক্ষার্থী না জানিয়ে অনুপস্থিত থাকলে ক্লাসটি গণনা হবে',type:'check',full:true},{k:'tPolicy',l:'সাধারণ নিয়ম (বাতিল, মেকআপ, রিফান্ড)',type:'textarea',rows:3,full:true}]],
  ['কর্মী ও বেতন',[{k:'leavePerYear',l:'বছরে বেতনসহ ছুটি (দিন)',type:'number'}]],
  ['হিসাবের খাত',[{k:'expCats',l:'খরচের খাত',type:'textarea',rows:6},{k:'incCats',l:'অন্য আয়ের খাত',type:'textarea',rows:6}]]];
 const extra={'পরিচালক ও সই':p=>p.append(imgPicker('সইয়ের ছবি','sig',600,200,'সাদা কাগজে সই করে ছবি তুলুন, বা স্বচ্ছ PNG দিন। খালি থাকলে আগের সার্টিফিকেটের সইটা বসবে।',ASSET.sig)),
  'একাডেমি':p=>p.append(imgPicker('রিসিপ্টের লোগো','logo',1200,400,'',ASSET.logo),imgPicker('সার্টিফিকেটের লোগো','certLogo',800,800,'',ASSET.certLogo))};
 const ICON={'একাডেমি':'🏫','ফলাফল ও গ্রেড':'🧾','পরিচালক ও সই':'✍','রিসিপ্টের নোট':'🗒','পেমেন্ট মাধ্যম ও গ্রহণকারী':'💳','রিসিপ্ট নম্বর':'#','প্রাইভেট টিউটরিং':'👤','কর্মী ও বেতন':'💼','হিসাবের খাত':'🧮','অ্যাপ লক (পিন)':'🔒','সব নতুন করে শুরু':'⚠'};
 const panels=groups.map(([t,fields])=>{const p=h('div',{class:'panel setpanel'});p.append(h('h3',{text:t,style:'margin-top:0'}));
  const {node,refs}=buildFields(fields,s);p.append(node);
  const onCh=()=>{const v=readFields(fields,refs);setSettings(v);bkStatus()};node.addEventListener('change',onCh);
  node.addEventListener('input',e=>{if(e.target.tagName==='TEXTAREA'||e.target.type==='text'){clearTimeout(node._t);node._t=setTimeout(onCh,500)}});
  if(extra[t])extra[t](p);return [t,p]});
 panels.push(['অ্যাপ লক (পিন)',pinPanel()]);
 panels.push(['সব নতুন করে শুরু',(()=>{return (h('div',{class:'panel'},h('h3',{text:'সব নতুন করে শুরু',style:'margin-top:0'}),h('p',{class:'muted',text:'এই কম্পিউটারের সব শিক্ষার্থী, পেমেন্ট ও হিসাব মুছে যাবে। আগে ব্যাকআপ নিন। অনলাইন শিটের তথ্য মুছবে না।'}),
  h('button',{type:'button',class:'btn bad',text:'সব ডেটা মুছে ফেলুন',onclick:async()=>{if(!confirmBox('সত্যিই সব মুছে ফেলবেন? এটা ফেরানো যাবে না (ব্যাকআপ না থাকলে)।'))return;if(prompt('নিশ্চিত করতে মুছুন লিখুন')!=='মুছুন')return;
   const keep={};LOCAL_KEYS.forEach(k=>keep[k]=DB.settings[k]);DB=emptyDB();Object.assign(DB.settings,keep);DB.settings.updatedAt=nowIso();await persist();refresh();toast('সব মুছে ফেলা হয়েছে')}})));})()]);
 if(!setState.sec||!panels.some(x=>x[0]===setState.sec))setState.sec=panels[0][0];
 const q=h('input',{type:'search',placeholder:'সেটিং খুঁজুন…',value:setState.q||''});
 const nav=h('div',{class:'setnav'}),body=h('div',{class:'setbody'});
 const draw=()=>{const t=(q.value||'').trim().toLowerCase();setState.q=q.value;clear(nav);clear(body);
  const hit=([n,p])=>!t||n.toLowerCase().includes(t)||p.textContent.toLowerCase().includes(t);
  panels.forEach(([n,p])=>{if(!hit([n,p]))return;nav.append(h('button',{type:'button','aria-current':!t&&n===setState.sec?'page':null,onclick:()=>{setState.sec=n;q.value='';draw();window.scrollTo(0,0)}},h('span',{class:'ic',text:ICON[n]||'•'}),h('span',{text:n})))});
  const show=t?panels.filter(hit):panels.filter(x=>x[0]===setState.sec);
  if(!show.length)body.append(h('div',{class:'panel empty',text:'কিছু পাওয়া যায়নি'}));show.forEach(([n,p])=>body.append(p))};
 q.addEventListener('input',draw);
 root.append(h('div',{class:'setwrap'},h('div',{class:'setside'},q,nav),body));draw();
 root.append(h('p',{class:'muted small',text:'যা বদলাবেন সাথে সাথে সেভ হয়ে যায়। কাজের তালিকা (লগ) এখন আলাদা পাতায়: বাঁ পাশের মেনুতে “লগ”।'}));
};
function imgPicker(label,key,mw,mh,help,def){const prev=h('img',{alt:'',style:'max-height:70px;max-width:260px;display:block;margin:6px 0;background:var(--surf2);border-radius:8px;padding:4px'});prev.src=S()[key]||def;
 const inp=h('input',{type:'file',accept:'image/png,image/jpeg,image/webp'});
 inp.addEventListener('change',async()=>{const f=inp.files[0];if(!f)return;const d=await shrinkImage(await readFileURL(f),mw,mh);if(d){setSettings({[key]:d});prev.src=d;toast('ছবি বসানো হয়েছে')}inp.value=''});
 return h('div',{style:'margin-top:12px;padding-top:10px;border-top:1px dashed var(--line)'},h('label',{class:'l',text:label}),prev,inp,
  btn('আগেরটায় ফেরত যান',()=>{setSettings({[key]:''});prev.src=def;toast('আগের ছবি ফিরেছে')}),help?h('div',{class:'muted small',text:help}):null)}



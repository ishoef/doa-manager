/* ================= websites and projects managed from DOA Administration ================= */
const SITE_COLS=[['courses','কোর্স'],['programs','প্রোগ্রাম'],['kids','Kidsland কোর্স (ওয়েবসাইটের)'],['teachers','শিক্ষক'],['books','বই'],['book_cats','বইয়ের বিভাগ'],['projects','অনুদান প্রকল্প'],['settings','যোগাযোগ ও সাধারণ তথ্য'],['avail','শিক্ষকের সময়সূচি']];
const KEY_BN={t:'শিরোনাম',s:'ছোট বর্ণনা',name:'নাম',short:'ছোট নাম',tag:'ট্যাগ',blurb:'বর্ণনা',role:'পদ',bio:'পরিচিতি',langs:'ভাষা',sub:'উপশিরোনাম',d:'বর্ণনা',starts:'কবে শুরু',value:'মান',
 p:'প্রোগ্রাম আইডি',f:'ধরন (live / rec)',m:'মাস',lv:'লেভেল',w:'ছবির আরবি শব্দ',tch:'শিক্ষক আইডি',bdt:'ফি (টাকা)',usd:'ফি (USD)',les:'ক্লাস সংখ্যা',real:'আসল তথ্য (নমুনা লেবেল সরবে)',feat:'হোম পেজে দেখাবে',order:'ক্রম',hidden:'ওয়েবসাইটে লুকানো',
 rate:'ঘণ্টাপ্রতি ফি (USD)',teach:'কী পড়ান (courses / tutor / both)',pc:'রং',ini:'আদ্যক্ষর',cat:'বিভাগ আইডি',fmt:'ধরন (print / ebook / both)',ebdt:'ই-বুক (টাকা)',eusd:'ই-বুক (USD)',pages:'পৃষ্ঠা',goal:'লক্ষ্য (টাকা)',raised:'উঠেছে (টাকা)',donors:'দাতা',ends:'শেষ তারিখ',age:'বয়স [থেকে, পর্যন্ত]',u:'ইউনিট',sched:'ক্লাসের সময়',plans:'পেমেন্ট প্ল্যান',unit:'একক দান',core:'মূল কোর্স',bonus:'বোনাস কোর্স',subjects:'বিষয়',icon:'আইকন',word:'আরবি শব্দ',kc:'রং',ic:'আইকন',bc:'প্রচ্ছদের রং',bk:'দ্বিতীয় রং',ar:'আরবি লেখা',tz:'টাইমজোন',week:'সপ্তাহের সময়'};
const siteState={site:'',col:'courses',rows:null,err:'',q:'',prev:true,dev:'pc',v:0};
const SITE_URL='https://ishoef.github.io/doa-website/';
function sitePreview(){const wrap=h('div',{class:'panel',style:'padding:10px'});const W=siteState.dev==='phone'?390:'100%';
 wrap.append(h('div',{class:'tbar',style:'margin-bottom:8px'},h('b',{text:'ওয়েবসাইটের প্রিভিউ'}),h('div',{class:'grow'}),btn(siteState.dev==='pc'?'কম্পিউটার ✓':'কম্পিউটার',()=>{siteState.dev='pc';refresh()}),btn(siteState.dev==='phone'?'ফোন ✓':'ফোন',()=>{siteState.dev='phone';refresh()}),btn('↻ রিফ্রেশ',()=>{siteState.v=Date.now();refresh()}),btn('প্রিভিউ লুকান',()=>{siteState.prev=false;refresh()})));
 if(!navigator.onLine){wrap.append(h('div',{class:'empty',text:'ইন্টারনেট নেই, তাই প্রিভিউ দেখানো যাচ্ছে না।'}));return wrap}
 const fr=h('iframe',{src:SITE_URL+(siteState.v?'?v='+siteState.v:''),title:'DOA Website',loading:'lazy',style:'display:block;margin:0 auto;border:1px solid var(--line);border-radius:12px;background:#fff;width:'+(W==='100%'?'100%':W+'px')+';max-width:100%;height:'+(siteState.dev==='phone'?720:640)+'px'});
 wrap.append(fr,h('p',{class:'muted small',style:'margin:6px 0 0',text:'এটা আসল ওয়েবসাইট, যেমন সবাই দেখে। এখানে কোনো কিছু সেভ করলে প্রিভিউ নিজে থেকে রিফ্রেশ হবে।'}));return wrap}
const isTri=v=>Array.isArray(v)&&v.length===3&&v.every(x=>typeof x==='string');
function siteStart(col){const s=SITE_START[col];if(!s)return [];if(Array.isArray(s))return s.map(x=>JSON.parse(JSON.stringify(x)));return Object.entries(s).map(([k,v])=>col==='settings'?{id:k,value:v}:Object.assign({id:k},JSON.parse(JSON.stringify(v))))}
async function siteLoad(){siteState.err='';try{const r=await fetch(HUB.url+'/rest/v1/site_items?select=collection,id,data,sort,published,updated_at',{headers:{apikey:HUB.key,Authorization:'Bearer '+(HS&&HS.access_token||HUB.key)}});if(!r.ok)throw new Error('HTTP '+r.status);siteState.rows=await r.json();DB.meta.siteCache=siteState.rows;persist()}
 catch(e){siteState.err=navigator.onLine?'ওয়েবসাইটের তথ্য আনা গেল না: '+e.message:'ইন্টারনেট নেই, শেষবার আনা তথ্য দেখানো হচ্ছে।';siteState.rows=DB.meta.siteCache||[]}}
function siteItems(col){const srv=(siteState.rows||[]).filter(r=>r.collection===col);const out=siteStart(col).map(x=>({id:x.id,data:x,start:true,online:false}));
 srv.forEach(r=>{const data=Object.assign({id:r.id},col==='settings'?r.data:r.data);const i=out.findIndex(x=>x.id===r.id);const it={id:r.id,data,start:i>=0,online:true,at:r.updated_at};if(i<0)out.push(it);else out[i]=it});
 return out.sort((a,b)=>(num(a.data.order)||999)-(num(b.data.order)||999))}
const siteTitle=d=>{const v=d.t||d.name||d.value;return isTri(v)?(v[0]||v[2]):typeof v==='string'||typeof v==='number'?String(v):d.id};
async function siteWrite(col,id,data){const d=Object.assign({},data);delete d.id;await hubReq('/rest/v1/site_items?on_conflict=collection,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:[{collection:col,id,data:d,sort:num(d.order)||0,published:true}]});hubLogQ('site',col,id);await siteLoad();siteState.v=Date.now()}
async function siteRevert(col,id){await hubReq('/rest/v1/site_items?collection=eq.'+encodeURIComponent(col)+'&id=eq.'+encodeURIComponent(id),{method:'DELETE'});hubLogQ('site-revert',col,id);await siteLoad();siteState.v=Date.now()}
const siteCanEdit=()=>hubOn()&&HS&&hubRole()==='admin';
VIEWS.sites=function(root){clear(root);
 if(!siteState.site){const card=(icon,t,s,st,cls,fn)=>h('div',{class:'panel',style:'cursor:'+(fn?'pointer':'default')+';display:flex;gap:14px;align-items:flex-start',onclick:fn||null},h('div',{style:'font-size:30px',text:icon}),h('div',{style:'flex:1'},h('h3',{style:'margin:0 0 4px',text:t}),h('p',{class:'muted',style:'margin:0',text:s}),h('span',{class:'tag '+cls,style:'margin-top:8px;display:inline-block',text:st})));
  root.append(h('p',{class:'muted',text:'আপনার ওয়েবসাইট আর প্রকল্পগুলো এখান থেকে চালাবেন। একাডেমির কাজ (শিক্ষার্থী, পেমেন্ট, বেতন) আগের মতো বাঁ দিকের মেনুতেই।'}),
   card('🌐','DOA Website','কোর্স, প্রোগ্রাম, শিক্ষক, বই, অনুদান প্রকল্প আর যোগাযোগের তথ্য তিন ভাষায় বদলান। সেভ করলেই ওয়েবসাইটে দেখা যাবে।','যুক্ত আছে','ok',()=>{siteState.site='doa';refresh()}),
   card('🧸','Kidsland','বাচ্চাদের আলাদা ওয়েবসাইট। এটাকে এখান থেকে চালাতে হলে Kidsland সাইটটাকে এই অনলাইন তথ্যভান্ডারের সাথে যুক্ত করতে হবে। সেটা করা হলে এখানে তার কোর্স আর তথ্য বদলাতে পারবেন।','এখনো যুক্ত হয়নি','gold',null),
   card('➕','নতুন ওয়েবসাইট বা প্রকল্প','নতুন কোনো সাইট বা প্রকল্প শুরু করলে বলবেন, সেটাও এখানে যুক্ত করে দেব। কর্মীরা তাদের ভূমিকা অনুযায়ী এখান থেকেই কাজ করবেন।','পরে যোগ হবে','',null));return}
 root.append(h('div',{class:'tbar'},btn('← সব সাইট',()=>{siteState.site='';refresh()}),h('b',{text:'DOA Website'}),h('div',{class:'grow'}),siteState.prev?null:btn('প্রিভিউ দেখান',()=>{siteState.prev=true;refresh()}),btn('নতুন ট্যাবে খুলুন',()=>window.open(SITE_URL,'_blank'))));
 if(siteState.prev)root.append(sitePreview());
 if(!siteCanEdit())root.append(h('div',{class:'note warn',text:hubOn()&&HS?'ওয়েবসাইট বদলানোর অনুমতি শুধু অ্যাডমিনের। আপনি দেখতে পারবেন, বদলাতে পারবেন না।':'ওয়েবসাইট বদলাতে আগে “অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা থেকে অ্যাডমিন অ্যাকাউন্টে লগইন করুন।'}));
 subTabs(root,SITE_COLS,siteState.col,k=>{siteState.col=k;siteState.q='';refresh()});
 if(siteState.rows==null){root.append(h('p',{class:'muted',text:'লোড হচ্ছে...'}));siteLoad().then(refresh);return}
 if(siteState.err)root.append(h('div',{class:'note warn',text:siteState.err}));
 const col=siteState.col,items=siteItems(col);
 const q=h('input',{type:'search',placeholder:'খুঁজুন',value:siteState.q});q.addEventListener('input',()=>{siteState.q=q.value;const t=q.value.toLowerCase();root.querySelectorAll('.tbl tbody tr').forEach(tr=>{tr.hidden=!!t&&!tr.textContent.toLowerCase().includes(t)})});
 root.append(h('div',{class:'tbar'},q,h('div',{class:'grow'}),siteCanEdit()&&col!=='settings'&&col!=='avail'?btn('+ নতুন',()=>siteNew(col),''):null,btn('আবার আনুন',async()=>{siteState.rows=null;refresh()})));
 root.append(table([{t:'নাম',v:it=>h('span',null,h('b',{text:siteTitle(it.data)}),h('div',{class:'muted small',text:it.id}))},
  {t:'অবস্থা',v:it=>h('span',null,it.data.hidden?h('span',{class:'tag bad',text:'লুকানো'}):null,' ',h('span',{class:'tag '+(it.online?'ok':''),text:it.online?'অনলাইনে বদলানো':'নমুনা'}),it.data.real===false||(!it.data.real&&!['settings','avail','book_cats'].includes(col))?h('span',{class:'tag gold',text:'নমুনা লেবেল'}):null)},
  {t:'',cls:'act',v:it=>h('span',null,btn(siteCanEdit()?'এডিট':'দেখুন',()=>siteEdit(col,it)),siteCanEdit()&&col!=='settings'?btn(it.data.hidden?'দেখান':'লুকান',async()=>{try{await siteWrite(col,it.id,Object.assign({},it.data,{hidden:!it.data.hidden}));refresh();toast(T('সেভ হয়েছে'))}catch(e){alert(T('সেভ হয়নি: ')+e.message)}}):null)}],items,'কিছু নেই।'),
  h('p',{class:'muted small',text:'“নমুনা” মানে ওয়েবসাইটে এখনকার শুরুর তথ্য দেখাচ্ছে। এডিট করে সেভ করলে সেটা “অনলাইনে বদলানো” হবে আর ওয়েবসাইটে সাথে সাথে বদলে যাবে। “আসল তথ্য” টিক দিলে নমুনা লেবেল সরে যায়।'}))};
/* friendly editor: every value gets a plain input, the app builds the data behind it */
const LANGS3=['বাংলা','العربية','English'];
const DAYS7=['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
const PLAN_BN={once:'এককালীন পুরো টাকা',first20:'প্রথম ২০ জনের জন্য',two:'দুই কিস্তিতে (প্রতি কিস্তি)'};
const SEL_OPTS={f:[['live','লাইভ ক্লাস'],['rec','রেকর্ড করা']],fmt:[['print','ছাপা বই'],['ebook','ই-বুক'],['both','দুটোই']],teach:[['course','কোর্স পড়ান'],['private','প্রাইভেট পড়ান'],['both','দুটোই']],
 icon:[['quill','কলম'],['mushaf','মুসহাফ'],['lamp','বাতি'],['compass','কম্পাস']],ic:[['letters','বর্ণ'],['book','বই'],['mat','জায়নামাজ'],['chat','কথা'],['ship','জাহাজ'],['moon','চাঁদ'],['heart','হৃদয়']]};
const TZS=['Asia/Dhaka','Africa/Cairo','Asia/Riyadh','Asia/Dubai','Asia/Kolkata','Asia/Kuala_Lumpur','Europe/London','Europe/Istanbul','America/New_York','America/Toronto','Australia/Sydney'];
const KEY_BN2={credential:'সার্টিফিকেট',length:'মেয়াদ',path:'ধাপসমূহ',sisters:'বোনদের ক্লাস নেন',subjects:'বিষয়',updates:'সর্বশেষ খবর (তারিখ ও লেখা)',impact:'আপনার দানে কী হয় (টাকা ও লেখা)',who:'কারা পাবে',about:'প্রকল্পের বিস্তারিত',budget:'খরচের ভাগ (খাত ও %)',faq:'প্রশ্নোত্তর',zakat:'যাকাত নেওয়া হয়'};
const keyLab=k=>KEY_BN2[k]||KEY_BN[k]||k;
function siteRefOpts(col,first){return [['','— বেছে নিন —']].concat(siteItems(col).map(x=>[x.id,siteTitle(x.data)+' ('+x.id+')']))}
function edField(lab,ctrl,full){return h('div',{class:'fld'+(full?' full':''),style:full?'grid-column:1/-1':''},h('label',{class:'l',text:lab}),ctrl)}
function edBox(lab,inner){return h('fieldset',{style:'grid-column:1/-1;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0'},h('legend',{style:'font-weight:700;padding:0 6px',text:lab}),inner)}
function edGrid(){return h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px'})}
function isPairList(v){return Array.isArray(v)&&v.length&&v.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&typeof x[1]==='number')}
/* returns {node,get} */
function edValue(k,v,ctx){
 if(isTri(v)||(ctx==='tri')){const ins=[0,1,2].map(i=>{const long=(v&&v[i]||'').length>70;const e=h(long?'textarea':'input',long?{rows:3}:{type:'text'});e.value=(v&&v[i])||'';e.placeholder=['বাংলায় লিখুন','اكتب بالعربية','Write in English'][i];if(i===1)e.dir='rtl';return e});
  const g=edGrid();ins.forEach((e,i)=>g.append(edField(LANGS3[i],e,(v&&v[i]||'').length>70)));return {node:g,get:()=>ins.map(e=>e.value.trim())}}
 if(k==='sched'&&v&&typeof v==='object'&&!Array.isArray(v)){const boxes=DAYS7.map((d,i)=>{const c=h('input',{type:'checkbox'});c.checked=(v.d||[]).includes(i);return [c,h('label',{style:'display:inline-flex;gap:4px;align-items:center;margin-right:10px'},c,d)]});
  const t=h('input',{type:'time'});t.value=pad(num(v.h),2)+':'+pad(num(v.mi),2);
  return {node:h('div',null,h('div',{style:'margin-bottom:8px'},...boxes.map(b=>b[1])),edField('ক্লাস শুরুর সময় (বাংলাদেশ সময়)',t)),get:()=>{const [hh,mm]=(t.value||'0:0').split(':');const on=boxes.map((b,i)=>b[0].checked?i:-1).filter(i=>i>=0);const d=(v.d||[]).filter(i=>on.includes(i));on.forEach(i=>{if(!d.includes(i))d.push(i)});return {d,h:num(hh),mi:num(mm)}}}}
 if(k==='plans'&&(isPairList(v)||(Array.isArray(v)&&!v.length))){const keys=Object.keys(PLAN_BN);const cur={};(v||[]).forEach(([a,b])=>cur[a]=b);const ins={};const g=edGrid();
  keys.concat(Object.keys(cur).filter(x=>!keys.includes(x))).forEach(pk=>{const e=h('input',{type:'number',min:'0',placeholder:'খালি রাখলে দেখাবে না'});e.value=cur[pk]!=null?cur[pk]:'';ins[pk]=e;g.append(edField((PLAN_BN[pk]||pk)+' (টাকা)',e))});
  return {node:g,get:()=>Object.keys(ins).filter(pk=>ins[pk].value!=='').map(pk=>[pk,num(ins[pk].value)])}}
 if(k==='age'&&Array.isArray(v)){const a=h('input',{type:'number',min:'0',placeholder:'যেমন: 4'}),b=h('input',{type:'number',min:'0',placeholder:'যেমন: 6'});a.value=v[0]!=null?v[0]:'';b.value=v[1]!=null?v[1]:'';const g=edGrid();g.append(edField('বয়স থেকে',a),edField('বয়স পর্যন্ত',b));return {node:g,get:()=>[num(a.value),num(b.value)]}}
 if(k==='unit'&&Array.isArray(v)){const a=h('input',{type:'number',min:'0',placeholder:'যেমন: 3000'});a.value=v[0]!=null?v[0]:'';const t=edValue('',v[1]||['','',''],'tri');return {node:h('div',null,edField('একক দানের পরিমাণ (টাকা)',a),h('div',{style:'margin-top:8px'},t.node)),get:()=>[num(a.value),t.get()]}}
 if((k==='core'||k==='bonus')&&Array.isArray(v)){const all2=siteItems('courses');const sel=new Set(v);const boxes=all2.map(x=>{const c=h('input',{type:'checkbox'});c.checked=sel.has(x.id);c.value=x.id;return [c,h('label',{style:'display:flex;gap:6px;align-items:center;padding:3px 0'},c,siteTitle(x.data))]});
  return {node:h('div',{style:'max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px'},...boxes.map(b=>b[1])),get:()=>{const order=v.filter(id=>boxes.some(b=>b[0].value===id&&b[0].checked));boxes.forEach(b=>{if(b[0].checked&&!order.includes(b[0].value))order.push(b[0].value)});return order}}}
 if(k==='week'&&v&&typeof v==='object'){const rows=DAYS7.map((d,i)=>{const list=h('div',{style:'display:flex;flex-wrap:wrap;gap:6px;align-items:center'});const items=[];
   const add=(r)=>{const a=h('input',{type:'number',min:'0',max:'24',style:'width:70px',placeholder:'18'}),b=h('input',{type:'number',min:'0',max:'24',style:'width:70px',placeholder:'22'});a.value=r?r[0]:'';b.value=r?r[1]:'';const w=h('span',{style:'display:inline-flex;gap:4px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:3px 6px'},a,'টা থেকে',b,'টা',btn('×',()=>{w.remove();items.splice(items.indexOf(it),1)}));const it={a,b};items.push(it);list.insertBefore(w,addB)};
   const addB=btn('+ সময়',()=>add(null));list.append(addB);(v[i]||v[String(i)]||[]).forEach(r=>add(r));return {i,node:h('div',{style:'display:flex;gap:10px;align-items:center;padding:4px 0;border-bottom:1px solid var(--line)'},h('b',{style:'width:56px',text:d}),list),items}});
  return {node:h('div',null,...rows.map(r=>r.node),h('p',{class:'muted small',text:'ঘণ্টা ২৪ ঘণ্টার হিসাবে লিখুন, যেমন সন্ধ্যা ৬টা হলে ১৮।'})),get:()=>{const o={};rows.forEach(r=>{const rs=r.items.filter(x=>x.a.value!==''&&x.b.value!=='').map(x=>[num(x.a.value),num(x.b.value)]);if(rs.length)o[String(r.i)]=rs});return o}}}
 if(k==='tz'&&typeof v==='string'){const s2=h('select');TZS.concat(TZS.includes(v)?[]:[v]).forEach(z=>s2.append(h('option',{value:z,text:z})));s2.value=v;return {node:s2,get:()=>s2.value}}
 if(typeof v==='boolean'){const c=h('input',{type:'checkbox'});c.checked=v;return {node:h('label',{style:'display:flex;gap:8px;align-items:center'},c,h('span',{text:keyLab(k)})),get:()=>c.checked,inline:true}}
 if(typeof v==='number'){const e=h('input',{type:'number',placeholder:phFor(k,'number',keyLab(k))});e.value=v;return {node:e,get:()=>e.value===''?0:num(e.value)}}
 if(typeof v==='string'||v==null){v=v||'';
  const ref={p:'programs',tch:'teachers',cat:'book_cats'}[k];
  if(ref){const s2=h('select');siteRefOpts(ref).concat(v&&!siteItems(ref).some(x=>x.id===v)?[[v,v]]:[]).forEach(([a,b])=>s2.append(h('option',{value:a,text:b})));s2.value=v;return {node:s2,get:()=>s2.value}}
  if(SEL_OPTS[k]){const s2=h('select');SEL_OPTS[k].concat(SEL_OPTS[k].some(o=>o[0]===v)?[]:[[v,v||'—']]).forEach(([a,b])=>s2.append(h('option',{value:a,text:b})));s2.value=v;return {node:s2,get:()=>s2.value}}
  if(/^#[0-9a-f]{6}$/i.test(v)){const c=h('input',{type:'color',style:'width:64px;height:40px;padding:2px'});c.value=v;return {node:c,get:()=>c.value}}
  if(/^\d{4}-\d{2}-\d{2}$/.test(v)||k==='ends'){const e=h('input',{type:'date'});e.value=v;return {node:e,get:()=>e.value}}
  const e=h(v.length>80?'textarea':'input',v.length>80?{rows:3}:{type:'text'});e.value=v;e.placeholder=phFor(k,'text',keyLab(k));if(k==='w'||k==='ar'||k==='word'||k==='ini')e.dir='rtl';return {node:e,get:()=>e.value}}
 if(Array.isArray(v)){/* a list: each item edited like the first one */
  const tpl=v.length?v[0]:(['u','subjects'].includes(k)?['','','']:'');const blank=JSON.parse(JSON.stringify(tpl,(kk,x)=>typeof x==='string'?'':typeof x==='number'?0:x));
  const wrap=h('div');const items=[];
  const addItem=(val,at)=>{const ed=edValue('',val,isTri(tpl)&&typeof val!=='number'&&typeof val!=='boolean'?'tri':null);const row=h('div',{style:'display:flex;gap:8px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:8px;margin-bottom:6px'},h('div',{style:'flex:1'},ed.node),
    h('div',{style:'display:flex;flex-direction:column;gap:4px'},btn('↑',()=>{const i=items.indexOf(it);if(i>0){items.splice(i,1);items.splice(i-1,0,it);wrap.insertBefore(row,items[i].row)}}),btn('↓',()=>{const i=items.indexOf(it);if(i<items.length-1){items.splice(i,1);items.splice(i+1,0,it);wrap.insertBefore(items[i].row,row)}}),btn('×',()=>{row.remove();items.splice(items.indexOf(it),1)},'bad')));
   const it={row,ed};items.push(it);wrap.insertBefore(row,addB)};
  const addB=btn('+ আরেকটা যোগ করুন',()=>addItem(JSON.parse(JSON.stringify(blank))));wrap.append(addB);v.forEach(x=>addItem(x));
  return {node:wrap,get:()=>items.map(x=>x.ed.get())}}
 if(typeof v==='object'){const g=edGrid();const parts=Object.keys(v).map(kk=>{const ed=edValue(kk,v[kk]);g.append(ed.inline?h('div',{style:'grid-column:1/-1'},ed.node):(ed.node.tagName==='DIV'||ed.node.tagName==='FIELDSET')?edBox(keyLab(kk),ed.node):edField(keyLab(kk),ed.node));return [kk,ed]});
  return {node:g,get:()=>{const o={};parts.forEach(([kk,ed])=>o[kk]=ed.get());return o}}}
 const e=h('input',{type:'text'});e.value=String(v);return {node:e,get:()=>e.value}}
function siteEditor(col,d){const data=Object.assign({},d);delete data.id;
 if(!['settings','avail','book_cats'].includes(col)){if(!('real' in data))data.real=false;if(!('hidden' in data))data.hidden=false;if(!('order' in data))data.order=0}
 if(col==='settings'){const v=data.value;const ed=Array.isArray(v)||typeof v!=='string'?edValue('value',v):edValue('value',v);return {node:edBox(keyLab('value'),ed.node),get:()=>({value:ed.get()})}}
 const top=edGrid();const parts=[];
 const simple=[],complex=[];Object.keys(data).forEach(k=>{const v=data[k];(isTri(v)||Array.isArray(v)||(v&&typeof v==='object')?complex:simple).push(k)});
 simple.forEach(k=>{const ed=edValue(k,data[k]);top.append(ed.inline?h('div',{style:'grid-column:1/-1'},ed.node):edField(keyLab(k)+(k==='order'?' (ছোট সংখ্যা আগে দেখাবে, ০ হলে নিজের ক্রমে)':''),ed.node));parts.push([k,ed])});
 const node=h('div',{style:'display:grid;gap:12px'},top);
 complex.forEach(k=>{const ed=edValue(k,data[k]);node.append(edBox(keyLab(k),ed.node));parts.push([k,ed])});
 return {node,get:()=>{const o={};parts.forEach(([k,ed])=>o[k]=ed.get());if(o.order===0)delete o.order;return o}}}
function siteEdit(col,it){const can=siteCanEdit();const ed=siteEditor(col,it.data);
 formDialog({title:siteTitle(it.data)+' · '+it.id,wide:true,before:h('div',null,h('div',{class:'note',style:'margin-bottom:10px',text:it.online?'অনলাইনে বদলানো: '+(it.at?relTime(it.at):''):'এখন ওয়েবসাইটে নমুনা তথ্য দেখাচ্ছে।'}),ed.node),fields:[],values:{},saveText:can?'সেভ করে ওয়েবসাইটে দিন':'বন্ধ',
  extraBtns:can&&it.online&&it.start?[{t:'নমুনায় ফিরুন',cls:'bad',fn:async()=>{if(!confirmBox(T('এই অংশে করা বদল মুছে ওয়েবসাইটে আগের নমুনা তথ্য ফিরবে। ফেরাবেন?')))return;try{await siteRevert(col,it.id);closeDlg();refresh();toast(T('নমুনায় ফিরেছে'))}catch(e){alert(e.message)}}}]:can&&it.online&&!it.start?[{t:'মুছুন',cls:'bad',fn:async()=>{if(!confirmBox(T('ওয়েবসাইট থেকে এটা পুরোপুরি মুছে যাবে। মুছবেন?')))return;try{await siteRevert(col,it.id);closeDlg();refresh()}catch(e){alert(e.message)}}}]:[],
  onSave:()=>{if(!can){closeDlg();return}const data=ed.get();siteWrite(col,it.id,data).then(()=>{refresh();toast(T('ওয়েবসাইটে সেভ হয়েছে'))}).catch(e=>alert(T('সেভ হয়নি: ')+e.message))}})}
function siteNew(col){const base=siteItems(col)[0];if(!base){alert(T('এই অংশে নমুনা নেই।'));return}
 const tpl=JSON.parse(JSON.stringify(base.data,(k,v)=>isTri(v)?['','','']:v));tpl.real=true;tpl.hidden=false;
 formDialog({title:'নতুন — '+stLabel(SITE_COLS,col),fields:[{k:'id',l:'আইডি (ইংরেজি ছোট হাতের অক্ষর, যেমন arabic-level-5)',full:true},{info:'পরের ধাপে বাকি তথ্য দেবেন। একটা নমুনা থেকে ঘরগুলো নেওয়া হবে।'}],values:{id:''},
  onSave:v=>{const id=(v.id||'').trim().toLowerCase();if(!/^[a-z0-9][a-z0-9-_]*$/.test(id))return 'আইডিতে শুধু a-z, 0-9 আর - দিন।';if(siteItems(col).some(x=>x.id===id))return 'এই আইডি আগে থেকে আছে।';tpl.id=id;closeDlg();setTimeout(()=>siteEdit(col,{id,data:tpl,start:false,online:false}),50)}})}

/* ================= course builder (step by step: basics, structure, classes/quizzes/homework, review) =================
   Self-contained: registers its own menu item, collection and words. Records live in collection 'cbuild'
   and sync online like every other collection (hub_records). Shape matches the website's builder draft. */
(()=>{
COLS.push('cbuild');
NAV.forEach(g=>{if(g[0]==='একাডেমিক ব্যবস্থাপনা'){const i=g[1].findIndex(x=>x[0]==='batches');g[1].splice(i+1,0,['cbuild','','কোর্স বিল্ডার'])}});NAV_T.cbuild='কোর্স বিল্ডার';
})();
const CB_TYPES={video:'রেকর্ড করা ক্লাস',live:'লাইভ ক্লাস',quiz:'কুইজ',assign:'হোমওয়ার্ক',pdf:'নোট / PDF',link:'লিংক বা গ্রুপ'};
const CB_CLASSY=x=>x.type==='video'||x.type==='live';
const CB_LINKK=[['wa','হোয়াটসঅ্যাপ গ্রুপ'],['tg','টেলিগ্রাম গ্রুপ'],['fb','ফেসবুক গ্রুপ'],['web','ওয়েবসাইট']];
const CB_STEPS=['মূল তথ্য','কাঠামো','ক্লাস, কুইজ ও হোমওয়ার্ক','দেখুন ও শেষ করুন'];
const cbState={id:null,step:0,open:{}};
function cbPrograms(){try{return (SITE_START.programs||[]).map(p=>{const d=p.data||p;return [p.id||d.id,(d.name||[])[LANG==='en'?2:0]||(d.name||[])[0]||p.id]})}catch(e){return []}}
function cbNew(){return {title:'',titleEn:'',p:(cbPrograms()[0]||[''])[0],f:'live',m:4,courseId:'',teacher:'',about:'',mode:'ms',autoQuiz:true,status:'draft',groups:[{id:uid(),title:'',items:[]}]}}
function cbCounts(r){const a=(r.groups||[]).flatMap(g=>g.items||[]);return {ms:r.mode==='ms'?(r.groups||[]).length:0,cls:a.filter(CB_CLASSY).length,qz:a.filter(x=>x.type==='quiz').length,as:a.filter(x=>x.type==='assign').length,res:a.filter(x=>x.type==='pdf'||x.type==='link').length,qs:a.filter(x=>x.type==='quiz').reduce((s,x)=>s+(x.qs||[]).length,0)}}
function cbItemLabel(r,x,k){if(x.type==='quiz')return x.title||('কুইজ '+bnd(k||1));if(CB_CLASSY(x))return 'ক্লাস '+bnd(k)+(x.title?': '+x.title:'');return x.title||CB_TYPES[x.type]}
function cbItemMeta(x){if(x.type==='quiz')return bnd((x.qs||[]).filter(q=>q.q).length)+'টি প্রশ্ন · পাস '+bnd(x.pass||60)+'%';if(x.type==='assign')return 'নম্বর '+bnd(x.marks||0)+' · জমা '+bnd(x.due||0)+' দিনে';
 if(x.type==='live')return 'লাইভ'+(x.dur?' · '+bnd(x.dur)+' মিনিট':'')+(x.when?' · '+x.when.replace('T',' '):'');if(x.type==='video')return 'ভিডিও'+(x.dur?' · '+bnd(x.dur)+' মিনিট':'')+(x.free?' · ফ্রি দেখা যাবে':'');
 if(x.type==='link')return (CB_LINKK.find(z=>z[0]===x.kind)||['',''])[1];return x.url?'লিংক দেওয়া আছে':'ফাইল এখনো নেই'}
function cbSave(r,msg){put('cbuild',r);if(msg)toast(msg)}
function cbNewItem(type){const x={id:uid(),type,title:''};if(type==='live')x.dur=60;if(type==='video')x.dur=20;if(type==='link')x.kind='wa';
 if(type==='quiz'){x.pass=60;x.qs=[{q:'',o:['','','',''],a:0}]}if(type==='assign'){x.title='হোমওয়ার্ক';x.inst='';x.att=[];x.due=3;x.marks=10}return x}

VIEWS.cbuild=function(root){clear(root);
 if(cbState.id){const r=get('cbuild',cbState.id);if(r&&!r.deleted)return cbEditor(root,r);cbState.id=null}
 const rows=all('cbuild').sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
 root.append(h('div',{class:'tbar'},h('p',{class:'muted grow',style:'margin:0',text:'এখানে ধাপে ধাপে অনলাইন কোর্স সাজান: ক্লাস, প্রতি ক্লাসের পর কুইজ, আর হোমওয়ার্ক। যা সাজাবেন, অনলাইনে সেভ থাকে, পরে ওয়েবসাইটের শিক্ষার্থীদের কোর্স পাতায় এটাই দেখানো যাবে।'}),
  h('button',{type:'button',class:'btn',text:'+ নতুন কোর্স সাজান',onclick:()=>{const r=put('cbuild',cbNew());cbState.id=r.id;cbState.step=0;refresh()}})));
 if(!rows.length){root.append(h('div',{class:'panel empty',text:'এখনো কোনো কোর্স সাজানো হয়নি। “নতুন কোর্স সাজান” চাপুন।'}));return}
 const grid=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px'});
 rows.forEach(r=>{const n=cbCounts(r);const ready=r.status==='ready';
  grid.append(h('div',{class:'panel',style:'margin:0;display:flex;flex-direction:column;gap:8px'},
   h('div',{style:'display:flex;gap:8px;align-items:flex-start'},h('b',{style:'flex:1;font-size:17px',text:r.title||'নাম নেই'}),h('span',{class:'tag '+(ready?'gold':''),text:ready?'প্রস্তুত':'খসড়া'})),
   h('div',{class:'muted small',text:[(cbPrograms().find(p=>p[0]===r.p)||['',''])[1],r.f==='rec'?'রেকর্ড করা':'লাইভ',bnd(r.m||0)+' মাস'].filter(Boolean).join(' · ')}),
   h('div',{class:'small',text:(r.mode==='ms'?bnd(n.ms)+'টি ধাপ · ':'')+bnd(n.cls)+'টি ক্লাস · '+bnd(n.qz)+'টি কুইজ · '+bnd(n.as)+'টি হোমওয়ার্ক'}),
   h('div',{class:'btns',style:'margin-top:auto'},btn('খুলুন',()=>{cbState.id=r.id;cbState.step=0;refresh()},'gold'),
    btn('কপি করুন',()=>{const c=JSON.parse(JSON.stringify(r));['id','createdAt','updatedAt','server_at'].forEach(k=>delete c[k]);c.title=(c.title||'')+' (কপি)';c.status='draft';delete c.pub;c.groups.forEach(g=>{g.id=uid();g.items.forEach(x=>x.id=uid())});put('cbuild',c);toast('কপি তৈরি হয়েছে');refresh()}),
    btn('মুছুন',()=>{if(confirmBox('“'+(r.title||'এই কোর্স')+'” মুছবেন?')){del('cbuild',r.id);refresh()}},'bad'))))});
 root.append(grid)};

function cbEditor(root,r){
 const top=h('div',{class:'tbar'},btn('← সব কোর্স',()=>{cbState.id=null;refresh()}),h('b',{class:'grow',style:'font-size:18px',text:r.title||'নতুন কোর্স'}),h('span',{class:'tag '+(r.status==='ready'?'gold':''),text:r.status==='ready'?'প্রস্তুত':'খসড়া'}));
 const steps=h('div',{class:'seg',role:'tablist','aria-label':'ধাপ',style:'display:flex;flex-wrap:wrap;margin-bottom:14px'},...CB_STEPS.map((t,i)=>h('button',{type:'button',role:'tab','aria-pressed':cbState.step===i?'true':'false',text:bnd(i+1)+'. '+t,onclick:()=>{cbState.step=i;refresh()}})));
 root.append(top,steps);const body=h('div');root.append(body);
 const nav=()=>h('div',{class:'btns',style:'margin-top:14px'},cbState.step>0?btn('← আগের ধাপ',()=>{cbState.step--;refresh()}):null,cbState.step<3?h('button',{type:'button',class:'btn',text:'পরের ধাপ →',onclick:()=>{cbState.step++;refresh()}}):null);
 [cbStep1,cbStep2,cbStep3,cbStep4][cbState.step](body,r);body.append(nav())}

function cbStep1(body,r){
 const fields=[{k:'title',l:'কোর্সের নাম (বাংলা)',full:true,ph:'যেমন: আরবি লেভেল ৩: পাঠ ও ই\'রাব'},{k:'titleEn',l:'কোর্সের নাম (English)',full:true,ph:'e.g. Arabic Level 3: reading and i\'rab'},
  {k:'p',l:'প্রোগ্রাম',type:'select',opts:()=>cbPrograms().length?cbPrograms():[['','—']]},{k:'f',l:'ধরন',type:'select',opts:[['live','লাইভ ক্লাস'],['rec','রেকর্ড করা ক্লাস']]},
  {k:'m',l:'মেয়াদ (মাস)',type:'number',min:1,ph:'যেমন: 4'},{k:'teacher',l:'শিক্ষক',ph:'যেমন: উস্তায ইসমাইল নায়েফ'},
  {k:'courseId',l:'অ্যাপের কোন কোর্সের সাথে মিলবে (ঐচ্ছিক)',type:'select',opts:()=>[['','কোনোটার সাথে না']].concat(all('courses').map(c=>[c.id,c.nameBn||c.nameEn])),full:true,help:'মেলালে নাম খালি থাকলে সেখান থেকে নাম বসে যাবে।'},
  {k:'about',l:'কোর্সের সংক্ষিপ্ত বিবরণ',type:'textarea',rows:3,full:true,ph:'যেমন: এই কোর্সে বাক্যের গঠন আর ই\'রাব হাতে-কলমে শেখানো হবে।'}];
 const {node,refs}=buildFields(fields,r);body.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'১. মূল তথ্য'}),node));
 const sync=()=>{const v=readFields(fields,refs);if(v.courseId&&!v.title){const c=get('courses',v.courseId);if(c){v.title=c.nameBn||c.nameEn||'';v.titleEn=v.titleEn||c.nameEn||'';refs.title.value=v.title;refs.titleEn.value=v.titleEn}}Object.assign(r,v);cbSave(r)};
 node.addEventListener('change',sync)}

function cbStep2(body,r){
 const card=(v,t,d)=>h('button',{type:'button',class:'panel','aria-pressed':r.mode===v?'true':'false',style:'margin:0;text-align:start;cursor:pointer;border-width:2px;'+(r.mode===v?'border-color:var(--gold)':''),onclick:()=>{r.mode=v;if(v==='flat'&&r.groups.length>1)r.groups=[{id:uid(),title:'',items:r.groups.flatMap(g=>g.items)}];cbSave(r);refresh()}},h('b',{style:'display:block;font-size:16px',text:(r.mode===v?'✓ ':'')+t}),h('span',{class:'muted small',text:d}));
 const aq=h('input',{type:'checkbox',id:'cbAq'});aq.checked=!!r.autoQuiz;aq.onchange=()=>{r.autoQuiz=aq.checked;cbSave(r)};
 body.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'২. কোর্সটা কীভাবে সাজাবেন'}),
  h('div',{class:'grid2'},card('ms','ধাপে ধাপে (মাইলস্টোন)','কয়েকটা ধাপে ভাগ করা কোর্স। প্রতি ধাপে কয়েকটা ক্লাস, কুইজ আর শেষে হোমওয়ার্ক। লম্বা কোর্সের জন্য ভালো।'),card('flat','একটানা ক্লাসের তালিকা','ধাপ ছাড়া, ক্লাসগুলো পরপর। ছোট কোর্স বা হালাকার জন্য ভালো।')),
  h('label',{style:'display:flex;gap:8px;align-items:center;margin-top:14px;cursor:pointer'},aq,h('span',{text:'প্রতিটা ক্লাস যোগ করলে তার পরে নিজে থেকে একটা কুইজ বসবে'}))))}

function cbStep3(body,r){
 if(!r.groups.length)r.groups=[{id:uid(),title:'',items:[]}];
 const n=cbCounts(r);body.append(h('div',{class:'statgrid',style:'margin-bottom:14px'},...(r.mode==='ms'?[['ধাপ',n.ms]]:[]).concat([['ক্লাস',n.cls],['কুইজ',n.qz],['হোমওয়ার্ক',n.as],['নোট ও লিংক',n.res]]).map(([k,v])=>h('div',{class:'stat'},h('div',{class:'k',text:k}),h('div',{class:'v',text:bnd(v)})))));
 let k=0;
 r.groups.forEach((g,gi)=>{const p=h('div',{class:'panel'});
  if(r.mode==='ms'){const ti=h('input',{type:'text',value:g.title||'',placeholder:LANG==='en'?'Name of milestone '+(gi+1)+', e.g. Marfu\'at':'ধাপ '+bnd(gi+1)+'-এর নাম, যেমন: মারফূ\'আত','aria-label':'ধাপের নাম',style:'font-weight:700'});ti.onchange=()=>{g.title=ti.value.trim();cbSave(r)};
   p.append(h('div',{style:'display:flex;gap:8px;align-items:center;margin-bottom:10px'},h('b',{style:'white-space:nowrap',text:'ধাপ '+bnd(gi+1)}),ti,
    btn('↑',()=>{if(gi>0){[r.groups[gi-1],r.groups[gi]]=[r.groups[gi],r.groups[gi-1]];cbSave(r);refresh()}}),btn('↓',()=>{if(gi<r.groups.length-1){[r.groups[gi+1],r.groups[gi]]=[r.groups[gi],r.groups[gi+1]];cbSave(r);refresh()}}),
    h('span',{style:'white-space:nowrap'},btn('ধাপ মুছুন',()=>{if(!g.items.length||confirmBox('এই ধাপ আর এর ভেতরের সব মুছবেন?')){r.groups.splice(gi,1);cbSave(r);refresh()}},'bad'))))}
  if(!g.items.length)p.append(h('p',{class:'muted small',text:'এখনো কিছু নেই। নিচের বোতাম দিয়ে ক্লাস, কুইজ বা হোমওয়ার্ক যোগ করুন।'}));
  g.items.forEach((x,i)=>{if(CB_CLASSY(x))k++;const kk=k;const sub=!CB_CLASSY(x);
   p.append(h('div',{style:'display:flex;gap:10px;align-items:center;padding:9px 12px;border:1px solid var(--line);border-radius:12px;margin:6px 0;background:'+(sub?'var(--surf2)':'var(--card)')+';margin-inline-start:'+(sub?'26px':'0')},
    h('span',{class:'tag'+(x.type==='quiz'?' gold':''),style:'white-space:nowrap',text:CB_TYPES[x.type]}),
    h('div',{style:'flex:1;min-width:0'},h('div',{style:'font-weight:600',text:cbItemLabel(r,x,kk)}),h('div',{class:'muted small',text:cbItemMeta(x)})),
    h('span',{class:'btns',style:'flex-wrap:nowrap'},btn('এডিট',()=>cbEditItem(r,gi,x.id)),btn('↑',()=>{if(i>0){[g.items[i-1],g.items[i]]=[g.items[i],g.items[i-1]];cbSave(r);refresh()}}),btn('↓',()=>{if(i<g.items.length-1){[g.items[i+1],g.items[i]]=[g.items[i],g.items[i+1]];cbSave(r);refresh()}}),btn('×',()=>{g.items.splice(i,1);cbSave(r);refresh()},'bad'))))});
  const types=r.mode==='ms'?['video','live','quiz','assign','pdf','link']:['video','live','quiz','assign','pdf','link'];
  p.append(h('div',{class:'btns',style:'margin-top:10px'},...types.map(ty=>btn('+ '+CB_TYPES[ty],()=>{const x=cbNewItem(ty);g.items.push(x);if(CB_CLASSY(x)&&r.autoQuiz)g.items.push(cbNewItem('quiz'));cbSave(r);refresh();cbEditItem(r,gi,x.id)}))));
  body.append(p)});
 if(r.mode==='ms')body.append(h('button',{type:'button',class:'btn ghost',text:'+ নতুন ধাপ যোগ করুন',onclick:()=>{r.groups.push({id:uid(),title:'',items:[]});cbSave(r);refresh()}}))}

function cbEditItem(r,gi,id){const g=r.groups[gi];const x=g&&g.items.find(z=>z.id===id);if(!x)return;
 const F=[{k:'title',l:x.type==='quiz'?'কুইজের নাম (খালি রাখলে নম্বর বসবে)':CB_CLASSY(x)?'ক্লাসের বিষয়':'নাম',full:true,ph:x.type==='quiz'?'যেমন: মুবতাদা ও খবর কুইজ':CB_CLASSY(x)?'যেমন: মুবতাদা ও খবর':x.type==='pdf'?'যেমন: ক্লাস নোট':x.type==='link'?'যেমন: কোর্সের হোয়াটসঅ্যাপ গ্রুপ':'যেমন: প্রথম ধাপের হোমওয়ার্ক'}];
 if(x.type==='video')F.push({k:'url',l:'ভিডিওর লিংক (ইউটিউব বা অন্য)',type:'url',full:true,ph:'যেমন: https://youtu.be/...'},{k:'dur',l:'দৈর্ঘ্য (মিনিট)',type:'number',min:1,ph:'যেমন: 20'},{k:'free',l:'ভর্তি না হয়েও দেখা যাবে (ফ্রি নমুনা)',type:'check'});
 if(x.type==='live')F.push({k:'when',l:'তারিখ ও সময়',type:'datetime-local'},{k:'dur',l:'দৈর্ঘ্য (মিনিট)',type:'number',min:1,ph:'যেমন: 60'},{k:'url',l:'মিটিং লিংক (জুম / গুগল মিট)',type:'url',full:true,ph:'যেমন: https://meet.google.com/...'});
 if(x.type==='pdf')F.push({k:'url',l:'ফাইলের লিংক (গুগল ড্রাইভ বা অন্য)',type:'url',full:true,ph:'যেমন: https://drive.google.com/...'});
 if(x.type==='link')F.push({k:'kind',l:'কী ধরনের লিংক',type:'select',opts:CB_LINKK},{k:'url',l:'লিংক',type:'url',full:true,ph:'যেমন: https://chat.whatsapp.com/...'});
 if(x.type==='quiz')F.push({k:'pass',l:'পাস করতে কত % লাগবে',type:'number',min:0,ph:'যেমন: 60'});
 if(x.type==='assign')F.push({k:'inst',l:'কী করতে হবে',type:'textarea',rows:3,full:true,ph:'যেমন: নোটের ১০টা বাক্যের ই\'রাব লিখে ছবি তুলে জমা দিন।'},{k:'due',l:'কত দিনের মধ্যে জমা',type:'number',min:0,ph:'যেমন: 3'},{k:'marks',l:'মোট নম্বর',type:'number',min:0,ph:'যেমন: 10'});
 let qs=x.qs?JSON.parse(JSON.stringify(x.qs)):[],att=x.att?JSON.parse(JSON.stringify(x.att)):[];let extra=null;
 if(x.type==='quiz'){extra=h('div');const draw=()=>{clear(extra);extra.append(h('div',{class:'sec',text:'প্রশ্ন'}));
   qs.forEach((q,i)=>{const box=h('fieldset',{style:'border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 10px'},h('legend',{class:'small',text:'প্রশ্ন '+bnd(i+1)}));
    const qi=h('input',{type:'text',value:q.q,placeholder:'যেমন: "شُكْرًا" শব্দের অর্থ কী?','aria-label':'প্রশ্ন '+bnd(i+1)});qi.oninput=()=>{q.q=qi.value};box.append(qi);
    q.o.forEach((o,j)=>{const ra=h('input',{type:'radio',name:'cbq'+i,'aria-label':'সঠিক উত্তর '+bnd(j+1)});ra.checked=q.a===j;ra.onchange=()=>{q.a=j};const oi=h('input',{type:'text',value:o,placeholder:'উত্তর '+bnd(j+1)+(j===0?', যেমন: ধন্যবাদ':''),style:'flex:1'});oi.oninput=()=>{q.o[j]=oi.value};
     box.append(h('label',{style:'display:flex;gap:8px;align-items:center;margin-top:6px'},ra,oi))});
    box.append(h('div',{class:'muted small',style:'margin-top:4px',text:'সঠিক উত্তরের পাশের গোল ঘরে টিক দিন।'}));
    if(qs.length>1)box.append(btn('প্রশ্ন মুছুন',()=>{qs.splice(i,1);draw()},'bad'));extra.append(box)});
   extra.append(btn('+ প্রশ্ন যোগ করুন',()=>{qs.push({q:'',o:['','','',''],a:0});draw()}))};draw()}
 if(x.type==='assign'){extra=h('div');const draw=()=>{clear(extra);extra.append(h('div',{class:'sec',text:'সাথে যা দেবেন (ঐচ্ছিক)'}));
   att.forEach((a,i)=>{const ai=h('input',{type:'text',value:a.v,placeholder:a.k==='link'?'যেমন: https://...':'যেমন: অনুশীলনীর PDF',style:'flex:1'});ai.oninput=()=>{a.v=ai.value};extra.append(h('div',{style:'display:flex;gap:8px;align-items:center;margin-bottom:6px'},h('span',{class:'tag',text:a.k==='pdf'?'PDF':a.k==='link'?'লিংক':'লেখা'}),ai,btn('×',()=>{att.splice(i,1);draw()},'bad')))});
   extra.append(h('div',{class:'btns'},btn('+ PDF',()=>{att.push({k:'pdf',v:''});draw()}),btn('+ লিংক',()=>{att.push({k:'link',v:''});draw()}),btn('+ লেখা',()=>{att.push({k:'text',v:''});draw()})))};draw()}
 const fields=extra?F.concat([{node:extra}]):F;
 formDialog({title:CB_TYPES[x.type]+' সাজান',fields,values:x,wide:x.type==='quiz',onSave:v=>{
  if(x.type==='quiz'){const ok=qs.filter(q=>q.q.trim()&&q.o.filter(o=>o.trim()).length>=2);if(!ok.length)return 'অন্তত একটা প্রশ্ন আর তার দুটো উত্তর লিখুন।';v.qs=ok.map(q=>({q:q.q.trim(),o:q.o.map(o=>o.trim()).filter(Boolean),a:Math.min(q.a,q.o.map(o=>o.trim()).filter(Boolean).length-1)}));v.pass=Math.min(100,Math.max(0,num(v.pass)||60))}
  if(x.type==='assign')v.att=att.filter(a=>a.v.trim());
  if(v.url&&!/^https?:\/\//i.test(v.url))return 'লিংক https:// দিয়ে শুরু হওয়া দরকার।';
  Object.keys(v).forEach(k=>{if(v[k]===''&&k!=='title')delete v[k]});Object.assign(x,v);cbSave(r,'সেভ হয়েছে');refresh()}})}

function cbStep4(body,r){const n=cbCounts(r);const prob=[];
 if(!r.title)prob.push('কোর্সের নাম দেওয়া হয়নি (ধাপ ১)।');if(!n.cls)prob.push('কোনো ক্লাস যোগ করা হয়নি (ধাপ ৩)।');
 const all_=r.groups.flatMap(g=>g.items);all_.filter(x=>x.type==='quiz'&&!(x.qs||[]).filter(q=>q.q).length).forEach(()=>prob.push('একটা কুইজে এখনো প্রশ্ন নেই।'));
 all_.filter(x=>x.type==='video'&&!x.url).length&&prob.push(bnd(all_.filter(x=>x.type==='video'&&!x.url).length)+'টি রেকর্ড করা ক্লাসের ভিডিও লিংক এখনো দেওয়া হয়নি।');
 const uniq=[...new Set(prob)];
 body.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'৪. সব ঠিক আছে কি না দেখুন'}),
  h('div',{class:'statgrid',style:'margin-bottom:12px'},...(r.mode==='ms'?[['ধাপ',n.ms]]:[]).concat([['ক্লাস',n.cls],['কুইজ',n.qz],['মোট প্রশ্ন',n.qs],['হোমওয়ার্ক',n.as]]).map(([k,v])=>h('div',{class:'stat'},h('div',{class:'k',text:k}),h('div',{class:'v',text:bnd(v)})))),
  uniq.length?h('div',null,h('b',{text:'বাকি আছে:'}),h('ul',null,...uniq.map(t=>h('li',{text:t})))):h('p',{style:'color:var(--ok);font-weight:600',text:'সব ঘর পূরণ হয়েছে।'})));
 // student-eye outline
 const out=h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'শিক্ষার্থী যেভাবে দেখবে'}));let k=0;
 r.groups.forEach((g,gi)=>{if(r.mode==='ms')out.append(h('div',{style:'font-weight:700;margin:10px 0 4px',text:'ধাপ '+bnd(gi+1)+(g.title?': '+g.title:'')}));
  const ol=h('ol',{style:'margin:0;padding-inline-start:22px'});g.items.forEach(x=>{if(CB_CLASSY(x))k++;ol.append(h('li',{style:'margin:3px 0'},h('span',{text:cbItemLabel(r,x,k)}),h('span',{class:'muted small',text:'  ·  '+CB_TYPES[x.type]})))});out.append(ol)});
 body.append(out);
 const ready=r.status==='ready';
 body.append(h('div',{class:'panel'},h('p',{style:'margin-top:0',text:ready?'এই কোর্স “প্রস্তুত” হিসেবে চিহ্নিত আছে। অনলাইনে সেভ আছে, ওয়েবসাইটে দেখানোর ব্যবস্থা চালু হলে সেখানে যাবে।':'শেষ হলে “প্রস্তুত” চিহ্ন দিন। এখনো ওয়েবসাইটে নিজে থেকে কিছু যায় না।'}),
  h('div',{class:'btns'},ready?btn('আবার খসড়া করুন',()=>{r.status='draft';cbSave(r,'খসড়া করা হয়েছে');refresh()}):h('button',{type:'button',class:'btn gold',text:'প্রস্তুত হিসেবে চিহ্ন দিন',disabled:uniq.length?true:null,onclick:()=>{r.status='ready';cbSave(r,'প্রস্তুত হিসেবে সেভ হয়েছে');refresh()}}),
   btn('JSON নামান',async()=>{const c=Object.assign({},r);['deleted','server_at'].forEach(z=>delete c[z]);await saveFile(new Blob([JSON.stringify(c,null,1)],{type:'application/json'}),'Course_'+safeName(r.titleEn||r.title||'draft').replace(/ /g,'-')+'.json')})),
  uniq.length?h('p',{class:'muted small',text:'ওপরের বাকি কাজগুলো শেষ হলে “প্রস্তুত” বোতাম চালু হবে।'}):null))}
Object.assign(I18N,{"সর্বশেষ খবর (তারিখ ও লেখা)":"Latest news (date and text)","আপনার দানে কী হয় (টাকা ও লেখা)":"What your gift does (amount and text)","কারা পাবে":"Who it is for","প্রকল্পের বিস্তারিত":"Project details","খরচের ভাগ (খাত ও %)":"How the money is spent (item and %)","প্রশ্নোত্তর":"Questions and answers","যাকাত নেওয়া হয়":"Takes zakat"});Object.assign(I18N,{"কোর্স বিল্ডার":"Course builder","রেকর্ড করা ক্লাস":"Recorded class","লাইভ ক্লাস":"Live class","কুইজ":"Quiz","হোমওয়ার্ক":"Homework","নোট / PDF":"Notes / PDF","লিংক বা গ্রুপ":"Link or group",
"হোয়াটসঅ্যাপ গ্রুপ":"WhatsApp group","টেলিগ্রাম গ্রুপ":"Telegram group","ফেসবুক গ্রুপ":"Facebook group","ওয়েবসাইট":"Website","মূল তথ্য":"Basics","কাঠামো":"Structure","ক্লাস, কুইজ ও হোমওয়ার্ক":"Classes, quizzes and homework","দেখুন ও শেষ করুন":"Review and finish",
"এখানে ধাপে ধাপে অনলাইন কোর্স সাজান: ক্লাস, প্রতি ক্লাসের পর কুইজ, আর হোমওয়ার্ক। যা সাজাবেন, অনলাইনে সেভ থাকে, পরে ওয়েবসাইটের শিক্ষার্থীদের কোর্স পাতায় এটাই দেখানো যাবে।":"Set up an online course step by step: classes, a quiz after each class, and homework. It is saved online and can later be shown on the website's student course page.",
"+ নতুন কোর্স সাজান":"+ Set up a new course","এখনো কোনো কোর্স সাজানো হয়নি। “নতুন কোর্স সাজান” চাপুন।":"No course set up yet. Press “Set up a new course”.","প্রস্তুত":"Ready","খসড়া":"Draft","নাম নেই":"No name","রেকর্ড করা":"Recorded","লাইভ":"Live",
"খুলুন":"Open","কপি করুন":"Copy","কপি তৈরি হয়েছে":"Copy made","← সব কোর্স":"← All courses","নতুন কোর্স":"New course","← আগের ধাপ":"← Previous step","পরের ধাপ →":"Next step →",
"১. মূল তথ্য":"1. Basics","কোর্সের নাম (বাংলা)":"Course name (Bangla)","কোর্সের নাম (English)":"Course name (English)","প্রোগ্রাম":"Program","ধরন":"Format","মেয়াদ (মাস)":"Length (months)","শিক্ষক":"Teacher",
"অ্যাপের কোন কোর্সের সাথে মিলবে (ঐচ্ছিক)":"Matching course in the app (optional)","কোনোটার সাথে না":"None","মেলালে নাম খালি থাকলে সেখান থেকে নাম বসে যাবে।":"If matched and the name is empty, the name is taken from it.","কোর্সের সংক্ষিপ্ত বিবরণ":"Short description",
"২. কোর্সটা কীভাবে সাজাবেন":"2. How the course is arranged","ধাপে ধাপে (মাইলস্টোন)":"In milestones","একটানা ক্লাসের তালিকা":"A plain list of classes",
"কয়েকটা ধাপে ভাগ করা কোর্স। প্রতি ধাপে কয়েকটা ক্লাস, কুইজ আর শেষে হোমওয়ার্ক। লম্বা কোর্সের জন্য ভালো।":"Split into milestones, each with classes, quizzes and homework at the end. Good for long courses.",
"ধাপ ছাড়া, ক্লাসগুলো পরপর। ছোট কোর্স বা হালাকার জন্য ভালো।":"Classes one after another, no milestones. Good for short courses or circles.","প্রতিটা ক্লাস যোগ করলে তার পরে নিজে থেকে একটা কুইজ বসবে":"Add a quiz automatically after each class",
"ধাপ":"Milestones","ক্লাস":"Classes","নোট ও লিংক":"Notes and links","মোট প্রশ্ন":"Total questions","ধাপ মুছুন":"Delete milestone","এডিট":"Edit","+ নতুন ধাপ যোগ করুন":"+ Add a milestone",
"এখনো কিছু নেই। নিচের বোতাম দিয়ে ক্লাস, কুইজ বা হোমওয়ার্ক যোগ করুন।":"Nothing yet. Add classes, quizzes or homework with the buttons below.","প্রশ্ন":"Questions","প্রশ্ন মুছুন":"Delete question","+ প্রশ্ন যোগ করুন":"+ Add question",
"সঠিক উত্তরের পাশের গোল ঘরে টিক দিন।":"Tick the circle next to the right answer.","সাথে যা দেবেন (ঐচ্ছিক)":"Attachments (optional)","ক্লাসের বিষয়":"Class topic","নাম":"Name","ভিডিওর লিংক (ইউটিউব বা অন্য)":"Video link (YouTube or other)",
"দৈর্ঘ্য (মিনিট)":"Length (minutes)","ভর্তি না হয়েও দেখা যাবে (ফ্রি নমুনা)":"Free to watch without enrolling (sample)","তারিখ ও সময়":"Date and time","মিটিং লিংক (জুম / গুগল মিট)":"Meeting link (Zoom / Google Meet)",
"ফাইলের লিংক (গুগল ড্রাইভ বা অন্য)":"File link (Google Drive or other)","কী ধরনের লিংক":"Link type","লিংক":"Link","পাস করতে কত % লাগবে":"Pass mark (%)","কী করতে হবে":"What to do","কত দিনের মধ্যে জমা":"Due in (days)","মোট নম্বর":"Total marks",
"অন্তত একটা প্রশ্ন আর তার দুটো উত্তর লিখুন।":"Write at least one question with two answers.","লিংক https:// দিয়ে শুরু হওয়া দরকার।":"The link needs to start with https://","সেভ হয়েছে":"Saved",
"৪. সব ঠিক আছে কি না দেখুন":"4. Check everything","বাকি আছে:":"Still to do:","সব ঘর পূরণ হয়েছে।":"Everything is filled in.","শিক্ষার্থী যেভাবে দেখবে":"What the student will see","কোর্সের নাম দেওয়া হয়নি (ধাপ ১)।":"No course name yet (step 1).",
"কোনো ক্লাস যোগ করা হয়নি (ধাপ ৩)।":"No class added yet (step 3).","একটা কুইজে এখনো প্রশ্ন নেই।":"A quiz has no questions yet.","আবার খসড়া করুন":"Make it a draft again","প্রস্তুত হিসেবে চিহ্ন দিন":"Mark as ready","JSON নামান":"Download JSON",
"শেষ হলে “প্রস্তুত” চিহ্ন দিন। এখনো ওয়েবসাইটে নিজে থেকে কিছু যায় না।":"Mark it ready when done. Nothing goes to the website by itself yet.","এই কোর্স “প্রস্তুত” হিসেবে চিহ্নিত আছে। অনলাইনে সেভ আছে, ওয়েবসাইটে দেখানোর ব্যবস্থা চালু হলে সেখানে যাবে।":"This course is marked ready and saved online. It will go to the website once that is switched on.",
"ওপরের বাকি কাজগুলো শেষ হলে “প্রস্তুত” বোতাম চালু হবে।":"The Ready button turns on once the items above are done.","খসড়া করা হয়েছে":"Made a draft","প্রস্তুত হিসেবে সেভ হয়েছে":"Saved as ready"});

try{setTheme(THEME)}catch(e){}
try{$('langBtn').textContent=LANG==='en'?'বাংলা':'English'}catch(e){}


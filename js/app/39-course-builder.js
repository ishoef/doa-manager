/* ===== course builder: publish to website ===== */
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({
"ওয়েবসাইটে পাবলিশ করুন":"Publish on the website","ওয়েবসাইটে আছে":"On the website","ওয়েবসাইট থেকে সরান":"Remove from the website","পরিবর্তনগুলো ওয়েবসাইটে পাঠান":"Send the changes to the website",
"ওয়েবসাইটে খুলে দেখুন":"Open on the website","ওয়েবসাইটে দেখানোর তথ্য":"Website details","কোর্সের নাম (আরবি, ঐচ্ছিক)":"Course name (Arabic, optional)",
"শিক্ষক (ওয়েবসাইটে যাঁর নাম দেখাবে)":"Teacher (shown on the website)","স্তর":"Level","শুরু":"Beginner","মাঝারি":"Intermediate","উচ্চ":"Advanced",
"ফি (টাকা)":"Fee (taka)","ফি (USD, বিদেশিদের জন্য)":"Fee (USD, for students abroad)","সংক্ষিপ্ত বিবরণ (English, ঐচ্ছিক)":"Short description (English, optional)",
"পাবলিশ করার আগে যা লাগবে:":"Needed before publishing:","সব পূরণ হয়েছে, এখন পাবলিশ করা যাবে।":"Everything needed is filled in; you can publish now.",
"এই কোর্স ওয়েবসাইটে সবার জন্য খোলা আছে।":"This course is open to everyone on the website.","শেষ পাবলিশের পর কিছু বদলেছে, সেটা এখনো ওয়েবসাইটে যায়নি।":"Something changed since the last publish and is not on the website yet.",
"ওয়েবসাইটে পাবলিশ হয়েছে":"Published on the website","ওয়েবসাইট থেকে সরানো হয়েছে":"Removed from the website","ওপরের ঘরগুলো পূরণ হলে “ওয়েবসাইটে পাবলিশ করুন” বোতাম চালু হবে।":"The “Publish on the website” button turns on once the items above are filled in.",
"ওয়েবসাইটে পাবলিশ করতে অ্যাডমিন হিসেবে অনলাইনে সাইন ইন করুন (“অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা)।":"To publish, sign in online as admin (the “Online and staff accounts” page).",
"আগে বাকি ঘরগুলো পূরণ করুন।":"Fill in the remaining items first.","ওয়েবসাইটে পাঠানো গেল না:":"Could not send to the website:","ওয়েবসাইট থেকে সরানো গেল না:":"Could not remove from the website:","পাবলিশ করার আগে বাকি:":"Left before publishing:","টি ঘর":" items","পরিবর্তনগুলো ওয়েবসাইটে গেছে":"The changes are on the website","ওয়েবসাইটে কোর্সের পাতায় এই তথ্যগুলোই দেখাবে। শুধু “ঐচ্ছিক” লেখা ঘর ছাড়া বাকি সব পাবলিশ করার আগে পূরণ করতে হবে।":"These details show on the course page of the website. Everything except the fields marked optional must be filled in before publishing.","— শিক্ষক বেছে নিন —":"— choose a teacher —",
"ওয়েবসাইটে শুধু কোর্সের পরিচিতি আর ক্লাসের তালিকা যায়। ভিডিও লিংক আর কুইজের উত্তর অ্যাপেই থাকে।":"Only the course introduction and class list go to the website. Video links and quiz answers stay in the app."});

const CB_LV=[[0,'শুরু'],[1,'মাঝারি'],[2,'উচ্চ']];
function cbTeachers(){const m=new Map();siteStart('teachers').forEach(t=>m.set(t.id,t));
 (DB.meta.siteCache||[]).filter(x=>x.collection==='teachers').forEach(x=>{const d=Object.assign({id:x.id},x.data||{});if(d.hidden)m.delete(x.id);else m.set(x.id,Object.assign(m.get(x.id)||{},d))});
 return [...m.values()].map(t=>[t.id,(Array.isArray(t.name)?(LANG==='en'?(t.name[2]||t.name[0]):(t.name[0]||t.name[2])):t.name)||t.id])}
const cbIsPub=r=>!!(r.pub&&r.pub.on);
function cbPubCheck(r){const p=[];const a=(r.groups||[]).flatMap(g=>g.items||[]);const n=cbCounts(r);
 if(!r.title)p.push(['কোর্সের নাম (বাংলা) দেওয়া হয়নি',0]);if(!r.titleEn)p.push(['কোর্সের নাম (English) দেওয়া হয়নি',0]);
 if(!r.p)p.push(['প্রোগ্রাম বাছা হয়নি',0]);if(!(num(r.m)>0))p.push(['কোর্সের মেয়াদ (মাস) দেওয়া হয়নি',0]);
 if(!r.tch)p.push(['ওয়েবসাইটের শিক্ষক বাছা হয়নি',0]);if(!r.about)p.push(['কোর্সের সংক্ষিপ্ত বিবরণ লেখা হয়নি',0]);
 if(r.bdt===''||r.bdt==null)p.push(['কোর্স ফি (টাকা) দেওয়া হয়নি। ফ্রি কোর্স হলে ০ লিখুন',0]);
 if(!n.cls)p.push(['কোনো ক্লাস যোগ করা হয়নি',2]);
 if(r.mode==='ms'&&(r.groups||[]).some(g=>!g.title))p.push(['একটা ধাপের নাম দেওয়া হয়নি',2]);
 if(r.mode==='ms'&&(r.groups||[]).some(g=>!(g.items||[]).length))p.push(['একটা ধাপ এখনো খালি',2]);
 const eq=a.filter(x=>x.type==='quiz'&&!(x.qs||[]).filter(q=>q.q).length).length;if(eq)p.push([bnd(eq)+'টি কুইজে এখনো প্রশ্ন নেই',2]);
 const ev=a.filter(x=>x.type==='video'&&!x.url).length;if(ev)p.push([bnd(ev)+'টি রেকর্ড করা ক্লাসের ভিডিও লিংক দেওয়া হয়নি',2]);
 return p}
function cbSlug(r){return String(r.titleEn||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48)||('course-'+String(r.id).slice(-6))}
function cbSiteId(r){if(r.pub&&r.pub.id)return r.pub.id;let id=cbSlug(r);const taken=new Set(siteStart('courses').map(x=>x.id).concat((DB.meta.siteCache||[]).filter(x=>x.collection==='courses').map(x=>x.id)));
 all('cbuild').forEach(o=>{if(o.id!==r.id&&o.pub&&o.pub.id)taken.add(o.pub.id)});if(taken.has(id))id=id+'-'+String(r.id).slice(-4).toLowerCase();return id}
function cbSiteData(r){let k=0;const prog=siteStart('programs').find(p=>p.id===r.p)||{};
 const groups=(r.groups||[]).map((g,gi)=>({title:g.title||'',items:(g.items||[]).map(x=>{if(CB_CLASSY(x))k++;const o={id:x.id,type:x.type,title:cbItemLabel(r,x,k)};
  if(x.dur)o.dur=num(x.dur);if(x.type==='video'&&x.free)o.free=true;if(x.type==='link')o.kind=x.kind||'wa';
  if(x.type==='quiz'){o.n=(x.qs||[]).filter(q=>q.q).length;o.pass=num(x.pass)||60}if(x.type==='assign'){o.inst=x.inst||'';o.due=num(x.due)||0;o.marks=num(x.marks)||0}return o})}));
 const n=cbCounts(r);const u=r.mode==='ms'?groups.map(g=>[g.title,null,null]):groups[0]?groups[0].items.filter(CB_CLASSY).slice(0,8).map(x=>[x.title,null,null]):[];
 return {ac:r.courseId||null,p:r.p,f:r.f==='rec'?'rec':'live',m:num(r.m)||1,lv:num(r.lv)||0,w:prog.word||'علم',tch:r.tch,bdt:num(r.bdt)||0,usd:num(r.usd)||0,les:n.cls,
  t:[r.title,r.titleAr||null,r.titleEn],s:[r.about,null,r.aboutEn||null],u,cb:{mode:r.mode==='flat'?'flat':'ms',groups},from:'builder'}}
const cbSig=r=>JSON.stringify(cbSiteData(r));
async function cbPublish(r){
 if(cbPubCheck(r).length)return alert(T('আগে বাকি ঘরগুলো পূরণ করুন।'));
 if(!siteCanEdit())return alert(T('ওয়েবসাইটে পাবলিশ করতে অ্যাডমিন হিসেবে অনলাইনে সাইন ইন করুন (“অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা)।'));
 const again=cbIsPub(r);
 if(!await askBox(again?'“'+r.title+'” কোর্সের নতুন পরিবর্তনগুলো ওয়েবসাইটে পাঠাবেন?':'“'+r.title+'” কোর্সটা ওয়েবসাইটে সবার জন্য খুলে দেবেন? ওয়েবসাইটে কোর্সের তালিকায় দেখাবে আর শিক্ষার্থীরা ভর্তি হতে পারবে।'))return;
 const id=cbSiteId(r);const data=cbSiteData(r);
 try{await siteWrite('courses',id,data)}catch(e){return alert(T('ওয়েবসাইটে পাঠানো গেল না:')+' '+e.message)}
 r.pub={on:true,id,at:new Date().toISOString(),sig:JSON.stringify(data)};r.status='pub';cbSave(r,again?'পরিবর্তনগুলো ওয়েবসাইটে গেছে':'ওয়েবসাইটে পাবলিশ হয়েছে');refresh()}
async function cbUnpublish(r){
 if(!siteCanEdit())return alert(T('ওয়েবসাইটে পাবলিশ করতে অ্যাডমিন হিসেবে অনলাইনে সাইন ইন করুন (“অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা)।'));
 if(!await askBox('“'+r.title+'” কোর্সটা ওয়েবসাইট থেকে সরাবেন? অ্যাপে কোর্সটা যেমন আছে তেমনই থাকবে, পরে আবার পাবলিশ করা যাবে।'))return;
 try{await hubReq('/rest/v1/site_items?collection=eq.courses&id=eq.'+encodeURIComponent(r.pub.id),{method:'PATCH',headers:{Prefer:'return=minimal'},body:{published:false}});hubLogQ('site-unpublish','courses',r.pub.id);await siteLoad()}
 catch(e){return alert(T('ওয়েবসাইট থেকে সরানো গেল না:')+' '+e.message)}
 r.pub=Object.assign({},r.pub,{on:false,off:new Date().toISOString()});r.status='draft';cbSave(r,'ওয়েবসাইট থেকে সরানো হয়েছে');refresh()}
function cbTag(r){if(cbIsPub(r))return h('span',{class:'tag ok',text:'ওয়েবসাইটে আছে'});return h('span',{class:'tag',text:'খসড়া'})}

function cbStep1(body,r){
 const fields=[{k:'title',l:'কোর্সের নাম (বাংলা)',full:true,ph:'যেমন: আরবি লেভেল ৩: পাঠ ও ই\'রাব'},{k:'titleEn',l:'কোর্সের নাম (English)',full:true,ph:'e.g. Arabic Level 3: reading and i\'rab'},
  {k:'titleAr',l:'কোর্সের নাম (আরবি, ঐচ্ছিক)',full:true,ph:'مثلًا: العربية المستوى ٣'},
  {k:'p',l:'প্রোগ্রাম',type:'select',opts:()=>cbPrograms().length?cbPrograms():[['','—']]},{k:'f',l:'ধরন',type:'select',opts:[['live','লাইভ ক্লাস'],['rec','রেকর্ড করা ক্লাস']]},
  {k:'m',l:'মেয়াদ (মাস)',type:'number',min:1,ph:'যেমন: 4'},{k:'lv',l:'স্তর',type:'select',opts:CB_LV},
  {k:'tch',l:'শিক্ষক (ওয়েবসাইটে যাঁর নাম দেখাবে)',type:'select',opts:()=>[['','— শিক্ষক বেছে নিন —']].concat(cbTeachers())},
  {k:'courseId',l:'অ্যাপের কোন কোর্সের সাথে মিলবে (ঐচ্ছিক)',type:'select',opts:()=>[['','কোনোটার সাথে না']].concat(all('courses').map(c=>[c.id,c.nameBn||c.nameEn])),help:'মেলালে নাম খালি থাকলে সেখান থেকে নাম বসে যাবে।'},
  {k:'bdt',l:'ফি (টাকা)',type:'number',min:0,ph:'যেমন: 3000'},{k:'usd',l:'ফি (USD, বিদেশিদের জন্য)',type:'number',min:0,ph:'যেমন: 30'},
  {k:'about',l:'কোর্সের সংক্ষিপ্ত বিবরণ',type:'textarea',rows:3,full:true,ph:'যেমন: এই কোর্সে বাক্যের গঠন আর ই\'রাব হাতে-কলমে শেখানো হবে।'},
  {k:'aboutEn',l:'সংক্ষিপ্ত বিবরণ (English, ঐচ্ছিক)',type:'textarea',rows:2,full:true,ph:'e.g. Sentence structure and i\'rab, step by step.'}];
 if(r.lv==null)r.lv=0;
 const {node,refs}=buildFields(fields,r);body.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'১. মূল তথ্য'}),
  h('p',{class:'muted small',style:'margin-top:0',text:'ওয়েবসাইটে কোর্সের পাতায় এই তথ্যগুলোই দেখাবে। শুধু “ঐচ্ছিক” লেখা ঘর ছাড়া বাকি সব পাবলিশ করার আগে পূরণ করতে হবে।'}),node));
 const sync=()=>{const v=readFields(fields,refs);if(v.lv!==undefined)v.lv=num(v.lv)||0;if(v.courseId&&!v.title){const c=get('courses',v.courseId);if(c){v.title=c.nameBn||c.nameEn||'';v.titleEn=v.titleEn||c.nameEn||'';refs.title.value=v.title;refs.titleEn.value=v.titleEn}}Object.assign(r,v);cbSave(r)};
 node.addEventListener('change',sync)}

function cbPubPanel(r,compact){const miss=cbPubCheck(r);const pub=cbIsPub(r);const stale=pub&&r.pub.sig!==cbSig(r);
 const goStep=s=>{cbState.id=r.id;cbState.step=s;refresh()};
 const pb=h('button',{type:'button',class:'btn gold',text:pub?'পরিবর্তনগুলো ওয়েবসাইটে পাঠান':'ওয়েবসাইটে পাবলিশ করুন',disabled:(miss.length||(pub&&!stale))?true:null,
  title:miss.length?T('ওপরের ঘরগুলো পূরণ হলে “ওয়েবসাইটে পাবলিশ করুন” বোতাম চালু হবে।'):'',onclick:()=>cbPublish(r)});
 const site=SITE_URL;
 const box=h('div',{class:'panel',style:compact?'margin:0;padding:12px':''});
 if(pub)box.append(h('p',{style:'margin-top:0;color:var(--ok);font-weight:600',text:'এই কোর্স ওয়েবসাইটে সবার জন্য খোলা আছে।'}),stale?h('p',{class:'note',text:'শেষ পাবলিশের পর কিছু বদলেছে, সেটা এখনো ওয়েবসাইটে যায়নি।'}):null);
 if(miss.length)box.append(h('b',{text:'পাবলিশ করার আগে যা লাগবে:'}),h('ul',{style:'margin:6px 0 10px'},...miss.map(([t0,s])=>h('li',null,h('span',{text:t0+' '}),h('a',{href:'#',class:'small',text:'(ধাপ '+bnd(s+1)+')',onclick:e=>{e.preventDefault();goStep(s)}})))));
 else if(!pub)box.append(h('p',{style:'margin-top:0;color:var(--ok);font-weight:600',text:'সব পূরণ হয়েছে, এখন পাবলিশ করা যাবে।'}));
 box.append(h('div',{class:'btns'},(pub&&!stale)?null:pb,pub?h('a',{class:'btn ghost',href:site+'#course-'+r.pub.id,target:'_blank',rel:'noopener',text:'ওয়েবসাইটে খুলে দেখুন'}):null,pub?btn('ওয়েবসাইট থেকে সরান',()=>cbUnpublish(r),'bad'):null,compact?null:btn('JSON নামান',async()=>{const c=Object.assign({},r);['deleted','server_at'].forEach(z=>delete c[z]);await saveFile(new Blob([JSON.stringify(c,null,1)],{type:'application/json'}),'Course_'+safeName(r.titleEn||r.title||'draft').replace(/ /g,'-')+'.json')})));
 if(!compact)box.append(h('p',{class:'muted small',style:'margin-bottom:0',text:'ওয়েবসাইটে শুধু কোর্সের পরিচিতি আর ক্লাসের তালিকা যায়। ভিডিও লিংক আর কুইজের উত্তর অ্যাপেই থাকে।'}));
 return box}

const _cbStep4=cbStep4;
cbStep4=function(body,r){_cbStep4(body,r);const last=body.lastElementChild;if(last)last.remove();const f=body.firstElementChild;if(f){const ul=f.querySelector('ul');if(ul&&ul.parentElement!==f)ul.parentElement.remove();else{const ok=[...f.querySelectorAll('p')].pop();if(ok&&/সব ঘর পূরণ/.test(ok.textContent))ok.remove()}}body.append(cbPubPanel(r))};

const _cbEditor=cbEditor;
cbEditor=function(root,r){_cbEditor(root,r);const tag=root.querySelector('.tbar .tag');if(tag)tag.replaceWith(cbTag(r))};

const _cbView=VIEWS.cbuild;
VIEWS.cbuild=function(root){_cbView(root);if(cbState.id)return;
 const rows=all('cbuild').sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)));
 if(!rows.length)return;const grid=root.lastElementChild;const cards=grid?[...grid.children]:[];
 cards.forEach((c,i)=>{const r=rows[i];if(!r)return;const tag=c.querySelector('.tag');if(tag)tag.replaceWith(cbTag(r));
  const miss=cbPubCheck(r);const pub=cbIsPub(r);
  c.querySelector('.btns')?.before(h('div',{class:'small',style:'color:'+(pub?'var(--ok)':miss.length?'var(--muted)':'var(--ok)'),text:pub?(r.pub.sig!==cbSig(r)?T('শেষ পাবলিশের পর কিছু বদলেছে, সেটা এখনো ওয়েবসাইটে যায়নি।'):T('এই কোর্স ওয়েবসাইটে সবার জন্য খোলা আছে।')):miss.length?T('পাবলিশ করার আগে বাকি:')+' '+bnd(miss.length)+T('টি ঘর'):T('সব পূরণ হয়েছে, এখন পাবলিশ করা যাবে।')}))})};


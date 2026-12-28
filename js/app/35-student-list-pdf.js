/* ================= student list PDF (batch, course or everyone; pick the columns) ================= */
const SPDF_COLS=[
 ['sl','ক্রম',1],['sid','আইডি',1],['nameBn','নাম (বাংলা)',1],['nameEn','নাম (English)',1],['nameAr','নাম (আরবি)',0],['gender','ভাই / বোন',0],
 ['father','পিতার নাম',0],['mobile','মোবাইল',1],['whatsapp','হোয়াটসঅ্যাপ',0],['email','ইমেইল',0],['address','ঠিকানা / জেলা',0],['country','দেশ',0],
 ['age','বয়স',0],['occ','পেশা',0],['batch','ব্যাচ',1],['course','কোর্স',0],['enrDate','ভর্তির তারিখ',0],['est','ভর্তির অবস্থা',0],['sc','স্কলারশিপ',0],
 ['payable','মোট প্রদেয়',0],['paid','দিয়েছে',0],['due','বাকি',1],['marks','পরীক্ষার নম্বর',0],['cert','সার্টিফিকেট নং',0],['sign','সই / মন্তব্য',0]];
const SPDF_RIGHT=['payable','paid','due','marks','age','sl'];
const spdfState={scope:'batch',course:'',batch:'',st:'_live',due:false,sort:'sid',cols:null,title:''};
function spdfCols(){if(!spdfState.cols)spdfState.cols=SPDF_COLS.filter(c=>c[2]).map(c=>c[0]);return spdfState.cols}
function spdfRows(){const st=spdfState;const okS=s=>st.st==='_all'?true:st.st==='_live'?s.status!=='archived':(st.st==='_active'?!s.status:s.status===st.st);
 let rows=[];
 if(st.scope==='all'){all('students').filter(okS).forEach(s=>{const en=enrollsOfStudent(s.id);const f=en.map(feeCalc);rows.push({s,en,fee:{payable:f.reduce((a,x)=>a+x.payable,0),paid:f.reduce((a,x)=>a+x.paid,0),due:f.reduce((a,x)=>a+x.due,0)}})})}
 else{const en=all('enrollments').filter(e=>{const b=get('batches',e.batchId);if(!b)return false;return st.scope==='batch'?b.id===st.batch:b.courseId===st.course});
  en.forEach(e=>{const s=get('students',e.studentId);if(s&&okS(s))rows.push({s,en:[e],fee:feeCalc(e)})})}
 if(st.due)rows=rows.filter(r=>r.fee.due>0);
 const key=r=>st.sort==='name'?(r.s.nameBn||r.s.nameEn||''):st.sort==='batch'?batchLabel(get('batches',(r.en[0]||{}).batchId))+(r.s.sid||''):(r.s.sid||'');
 rows.sort((a,b)=>key(a).localeCompare(key(b),'bn',{numeric:true}));return rows}
function spdfVal(k,r,i){const s=r.s,e=r.en[0]||{},bs=r.en.map(x=>get('batches',x.batchId)).filter(Boolean);
 switch(k){case 'sl':return bnd(i+1);case 'sid':return s.sid||'';case 'nameBn':return s.nameBn||'';case 'nameEn':return s.nameEn||'';case 'nameAr':return s.nameAr||'';
  case 'gender':return s.gender==='m'?'ভাই':s.gender==='f'?'বোন':'';case 'father':return s.fatherEn||s.fatherAr||'';case 'mobile':return s.mobile||'';case 'whatsapp':return s.whatsapp||'';
  case 'email':return s.email||'';case 'address':return s.address||'';case 'country':return s.country||'';case 'age':{const a=ageOf(s);return a?bnd(a):''}case 'occ':return occText(s);
  case 'batch':return bs.map(batchName).join(', ');case 'course':return [...new Set(bs.map(b=>{const c=courseOf(b);return c?(c.shortBn||c.nameBn||''):''}))].filter(Boolean).join(', ');
  case 'enrDate':return r.en.length===1&&e.date?fmtDate(e.date):'';case 'est':return r.en.map(x=>EST_BN[x.status]||'').filter(Boolean).join(', ');case 'sc':return r.en.map(x=>SC_BN[x.sc||'none']).join(', ');
  case 'payable':return r.en.length?tk(r.fee.payable):'';case 'paid':return r.en.length?tk(r.fee.paid):'';case 'due':return r.en.length?tk(r.fee.due):'';
  case 'marks':return r.en.map(x=>x.marks==null||x.marks===''?'':bnd(x.marks)).filter(Boolean).join(', ');case 'cert':return r.en.map(x=>x.certNo||'').filter(Boolean).join(', ');case 'sign':return ''}return ''}
function spdfScopeText(){const st=spdfState;if(st.scope==='all')return 'সব শিক্ষার্থী';if(st.scope==='batch'){const b=get('batches',st.batch);return b?batchLabel(b):'—'}const c=get('courses',st.course);return c?(c.nameBn||c.nameEn):'—'}
function spdfPage(land,pageNo,total,title,sub){const P=S().p||'#153151',A=S().a||'#94815f';const W=land?1123:794;
 const box=h('div',{class:'lightdoc',style:'position:fixed;left:-99999px;top:0;width:'+W+'px;height:'+(land?794:1123)+'px;box-sizing:border-box;padding:34px 38px 30px;background:#fff;color:#1d2630;font:13px/1.45 "Hind Siliguri",sans-serif;display:flex;flex-direction:column'});
 const head=h('div',{style:'display:flex;gap:14px;align-items:center;border-bottom:2px solid '+P+';padding-bottom:10px;margin-bottom:12px'},
  S().logo?h('img',{src:S().logo,style:'width:54px;height:54px;object-fit:contain'}):null,
  h('div',{style:'flex:1'},h('div',{style:'font-size:19px;font-weight:700;color:'+P,text:S().academyBn||S().academyEn||''}),h('div',{style:'font-size:12px;color:#6e7680',text:S().academyEn&&S().academyBn?S().academyEn:''})),
  h('div',{style:'text-align:right'},h('div',{style:'font-size:16px;font-weight:700;color:'+A,text:title}),h('div',{style:'font-size:12px;color:#6e7680',text:sub})));
 const t=h('table',{style:'width:100%;border-collapse:collapse;font-size:'+(land?12:12)+'px'});const body=h('div',{style:'flex:1;overflow:hidden'},t);
 const foot=h('div',{style:'display:flex;justify-content:space-between;color:#8a929b;font-size:11px;border-top:1px solid #e5e2da;padding-top:6px;margin-top:8px'},h('span',{text:'DOA Administration · '+fmtDate(today())}),h('span',{text:'পাতা '+bnd(pageNo)+(total?' / '+bnd(total):'')}));
 box.append(head,body,foot);return {box,t,body}}
let spdfCur=null;
function spdfClear(){if(spdfCur){spdfCur.pages.forEach(p=>p.box.remove());spdfCur=null}}
function spdfBuild(){const cols=SPDF_COLS.filter(c=>spdfCols().includes(c[0]));if(!cols.length){alert('অন্তত একটা তথ্য টিক দিন।');return null}
 const rows=spdfRows();if(!rows.length){alert('এই বাছাইয়ে কোনো শিক্ষার্থী নেই।');return null}
 spdfClear();const land=cols.length>7;const P=S().p||'#153151';const title=(spdfState.title||'').trim()||'শিক্ষার্থী তালিকা';const sub=spdfScopeText()+' · মোট '+bnd(rows.length)+' জন';
 const thead=()=>h('thead',null,h('tr',null,cols.map(c=>h('th',{style:'background:'+P+';color:#fff;padding:6px 7px;text-align:'+(SPDF_RIGHT.includes(c[0])?'right':'left')+';font-weight:600;border:1px solid '+P,text:c[1]}))));
 const mkTr=(r,i)=>h('tr',{style:i%2?'background:#f6f4ef':''},cols.map(c=>{const v=spdfVal(c[0],r,i);return h('td',{style:'padding:5px 7px;border:1px solid #e1ddd3;vertical-align:top;text-align:'+(SPDF_RIGHT.includes(c[0])?'right':'left')+(c[0]==='nameAr'?';direction:rtl;font-family:Amiri,serif':'')+(c[0]==='sign'?';min-width:90px':''),text:v})}));
 const pages=[];let pg=null,tb=null;const newPage=()=>{pg=spdfPage(land,pages.length+1,0,title,sub);pg.t.append(thead());tb=h('tbody');pg.t.append(tb);document.body.append(pg.box);pages.push(pg)};
 newPage();rows.forEach((r,i)=>{const tr=mkTr(r,i);tb.append(tr);if(pg.t.offsetHeight>pg.body.clientHeight&&tb.children.length>1){tr.remove();newPage();tb.append(tr)}});
 pages.forEach((p,i)=>{p.box.lastChild.lastChild.textContent='পাতা '+bnd(i+1)+' / '+bnd(pages.length)});
 spdfCur={pages,land,rows,title};return spdfCur}
async function spdfSave(){const cur=spdfCur;if(!cur)return;toast(T('PDF তৈরি হচ্ছে...'));
 try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;const land=cur.land;const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:land?'landscape':'portrait'});const pw=land?297:210,ph=land?210:297;
  for(let i=0;i<cur.pages.length;i++){const cv=await html2canvas(cur.pages[i].box,{scale:2,backgroundColor:'#ffffff'});if(i)pdf.addPage('a4',land?'landscape':'portrait');pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,pw,ph)}
  const r=await shareOrSave(pdf.output('blob'),safeName('DOA_Students_'+spdfScopeText()+'_'+today()).replace(/ /g,'_')+'.pdf');if(window.hubLogQ)hubLogQ('pdf','students',cur.title+' · '+spdfScopeText()+' · '+cur.rows.length);
  if(r!=='declined')toast(T('PDF সেভ হয়েছে'));return r}
 catch(e){alert(T('PDF বানানো গেল না: ')+e.message)}}
async function spdfMake(){if(!spdfBuild())return;try{return await spdfSave()}finally{spdfClear()}}
function spdfPreview(){const cur=spdfBuild();if(!cur)return;const W=cur.land?1123:794,H=cur.land?794:1123;
 const avail=Math.min(window.innerWidth||1000,1100)-90;const sc=Math.max(0.3,Math.min(1,avail/W));
 const wrap=h('div',{style:'display:flex;flex-direction:column;align-items:center;gap:16px;background:var(--surf2,#ece9e1);padding:16px;border-radius:12px;max-height:70vh;overflow:auto'});
 cur.pages.forEach(p=>{const c=p.box.cloneNode(true);c.style.position='static';c.style.left='auto';c.style.transform='scale('+sc+')';c.style.transformOrigin='top left';
  wrap.append(h('div',{style:'flex:none;width:'+Math.round(W*sc)+'px;height:'+Math.round(H*sc)+'px;overflow:hidden;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)'},c))});
 const node=h('div',null,h('p',{class:'muted',style:'margin:0 0 10px',text:'মোট '+bnd(cur.rows.length)+' জন · '+bnd(cur.pages.length)+' পাতা · '+(cur.land?'আড়াআড়ি':'লম্বালম্বি')+' পাতা। ঠিক থাকলে “PDF নামান” চাপুন, বদলাতে চাইলে ফিরে যান।'}),wrap);
 infoDialog('প্রিভিউ · '+cur.title,node,[{t:'← বদলাতে ফিরে যান',fn:()=>{spdfClear();studentPdfDialog()}},{t:'PDF নামান',cls:'',fn:async()=>{await spdfSave()}}],true);
 const d=$('dlg');const off=()=>{spdfClear();d.removeEventListener('close',off)};d.addEventListener('close',off)}
function studentPdfDialog(){const st=spdfState;
 const courses=all('courses'),batches=all('batches');if(!st.batch&&batches.length){const a=batches.find(b=>b.status!=='completed')||batches[0];st.batch=a.id}if(!st.course&&courses.length)st.course=courses[0].id;
 const sel=(opts,val,on)=>{const s=h('select');opts.forEach(([v,t])=>s.append(h('option',{value:v,text:t})));s.value=val;s.addEventListener('change',()=>on(s.value));return s};
 const scope=sel([['batch','একটা ব্যাচ'],['course','একটা কোর্সের সব ব্যাচ'],['all','সব শিক্ষার্থী একসাথে']],st.scope,v=>{st.scope=v;draw()});
 const bSel=sel(batchOpts(),st.batch,v=>{st.batch=v;count()});const cSel=sel(courses.map(c=>[c.id,c.nameBn||c.nameEn]),st.course,v=>{st.course=v;count()});
 const sSel=sel([['_live','আর্কাইভ ছাড়া সবাই'],['_all','সবাই (আর্কাইভসহ)']].concat(STU_ST.map(([v,t])=>[v||'_active',t])),st.st,v=>{st.st=v;count()});
 const sort=sel([['sid','আইডি অনুযায়ী'],['name','নাম অনুযায়ী'],['batch','ব্যাচ অনুযায়ী']],st.sort,v=>{st.sort=v});
 const due=h('input',{type:'checkbox'});due.checked=st.due;due.addEventListener('change',()=>{st.due=due.checked;count()});
 const ttl=h('input',{type:'text',placeholder:'যেমন: শিক্ষার্থী তালিকা',value:st.title});ttl.addEventListener('input',()=>st.title=ttl.value);
 const bW=h('div',{class:'fld'},h('label',{class:'l',text:'ব্যাচ'}),bSel),cW=h('div',{class:'fld'},h('label',{class:'l',text:'কোর্স'}),cSel);
 const info=h('div',{class:'note',style:'margin:8px 0'});const count=()=>{const n=spdfRows().length;const k=spdfCols().length;info.textContent=LANG==='en'?(n+' student'+(n===1?'':'s')+' · '+k+' field'+(k===1?'':'s')+(k>7?' · landscape page':' · portrait page')):(bnd(n)+' জন শিক্ষার্থী আসবে · '+bnd(k)+'টি তথ্য'+(k>7?' · পাতা আড়াআড়ি হবে':' · পাতা লম্বালম্বি হবে'))};
 const draw=()=>{bW.hidden=st.scope!=='batch';cW.hidden=st.scope!=='course';count()};
 const boxes=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:4px 12px'});
 const setAll=on=>{st.cols=on?SPDF_COLS.map(c=>c[0]):[];boxes.querySelectorAll('input').forEach(c=>c.checked=on);count()};
 SPDF_COLS.forEach(([k,l])=>{const c=h('input',{type:'checkbox',value:k});c.checked=spdfCols().includes(k);c.addEventListener('change',()=>{const cur=spdfCols().filter(x=>x!==k);if(c.checked)cur.push(k);st.cols=SPDF_COLS.map(x=>x[0]).filter(x=>cur.includes(x));count()});boxes.append(h('label',{style:'display:flex;gap:6px;align-items:center'},c,l))});
 const node=h('div',null,
  h('div',{style:'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px'},h('div',{class:'fld'},h('label',{class:'l',text:'কাদের তালিকা'}),scope),bW,cW,h('div',{class:'fld'},h('label',{class:'l',text:'শিক্ষার্থীর অবস্থা'}),sSel),h('div',{class:'fld'},h('label',{class:'l',text:'সাজানো'}),sort),h('div',{class:'fld'},h('label',{class:'l',text:'শিরোনাম (ঐচ্ছিক)'}),ttl)),
  h('label',{style:'display:flex;gap:6px;align-items:center;margin:8px 0'},due,'শুধু যাদের টাকা বাকি'),
  h('fieldset',{style:'border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:6px 0'},h('legend',{style:'font-weight:700;padding:0 6px',text:'কোন কোন তথ্য থাকবে'}),boxes,
   h('div',{class:'btns',style:'margin-top:8px'},btn('সব টিক',()=>setAll(true),'ghost'),btn('সব খালি',()=>setAll(false),'ghost'))),info);
 formDialog({title:'শিক্ষার্থী তালিকা PDF',wide:true,before:node,fields:[],values:{},saveText:'প্রিভিউ দেখুন',onSave:()=>{spdfPreview();return false}});draw()}
(()=>{const o=VIEWS.students;VIEWS.students=function(root){o(root);const b=[...root.querySelectorAll('button')].find(x=>x.textContent==='CSV (Excel) নামান');if(b)b.after(h('button',{type:'button',class:'btn ghost',text:'PDF নামান',onclick:studentPdfDialog}))}})();


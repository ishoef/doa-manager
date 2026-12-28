/* ================= downloads: Excel or PDF everywhere, save to the device, share separately ================= */
const _saveFile0=saveFile;
async function shareFile(blob,filename){try{const f=new File([blob],filename,{type:blob.type||'application/octet-stream'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:filename});return 'shared'}}catch(e){if(e&&e.name==='AbortError')return 'declined'}return _saveFile0(blob,filename)}
function canShareBlob(blob,fn){try{return !!(navigator.canShare&&navigator.canShare({files:[new File([blob],fn,{type:blob.type||'application/octet-stream'})]}))}catch(e){return false}}
function offerShare(blob,fn){const old=document.getElementById('shareBar');if(old)old.remove();clearTimeout(offerShare.t);
 const host=document.querySelector('dialog[open]')||document.body;const can=canShareBlob(blob,fn);
 const bar=h('div',{id:'shareBar',role:'status',style:'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;width:max-content;max-width:min(92vw,620px);display:flex;gap:10px;align-items:center;background:#153151;color:#fff;padding:9px 10px 9px 16px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.28);font-size:14px'},
  h('span',{style:'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap',title:fn,text:T('ডিভাইসে সেভ হয়েছে')+' ✓ '+fn}),
  can?h('button',{type:'button',class:'btn gold',style:'flex:none;padding:6px 14px',text:T('শেয়ার করুন'),onclick:async()=>{const r=await shareFile(blob,fn);if(r==='shared')bar.remove()}}):null,
  h('button',{type:'button',class:'btn ghost',style:'flex:none;padding:6px 10px;color:#fff;border-color:rgba(255,255,255,.35);background:transparent',title:T('বন্ধ করুন'),text:'×',onclick:()=>bar.remove()}));
 host.append(bar);offerShare.t=setTimeout(()=>bar.remove(),15000);const dlg=host.tagName==='DIALOG'?host:null;if(dlg){const ttl=document.getElementById('dlgTitle');const done=()=>{bar.remove();mo.disconnect();dlg.removeEventListener('close',done)};const mo=new MutationObserver(done);if(ttl)mo.observe(ttl,{childList:true,characterData:true,subtree:true});dlg.addEventListener('close',done)}}
saveFile=async function(blob,fn){if(blob&&blob._rows!=null&&blob._rows<=1){alert(T('নামানোর মতো কোনো তথ্য নেই।')+' '+T('তালিকায় কিছু যোগ হলে তখন নামাতে পারবেন।'));return 'empty'}const r=await _saveFile0(blob,fn);if(r==='saved')offerShare(blob,fn);return r};
shareOrSave=saveFile;

const TPDF_TITLES={Payments:'পেমেন্ট তালিকা',Accounts:'আয় ও খরচ',Batches:'ব্যাচ সারাংশ',Activity_Log:'কাজের তালিকা (লগ)',Attendance:'হাজিরা',Result:'ফলাফল',Staff_activity:'কর্মীদের কার্যকলাপ',Staff:'শিক্ষক ও কর্মী',Inquiries:'ভর্তি জিজ্ঞাসা',Dues:'বকেয়া তালিকা',Report:'মাসিক রিপোর্ট',Tutor_Statement:'টিউটরের বিবরণী',Tutoring_Programs:'টিউটরিং প্রোগ্রাম',Tutoring_Sessions:'টিউটরিং সেশন',Payroll:'বেতন শিট',Ledger:'অ্যাকাউন্টের লেজার',Students:'শিক্ষার্থী তালিকা'};
function tpdfMeta(fn){const base=String(fn).replace(/\.csv$/i,'');const b=base.replace(/^DOA_/,'');
 const key=Object.keys(TPDF_TITLES).sort((x,y)=>y.length-x.length).find(k=>b===k||b.startsWith(k+'_'));
 const rest=key?b.slice(key.length).replace(/^_/,''):'';
 const sub=rest.split('_').filter(Boolean).map(p=>/^\d{4}-\d{2}-\d{2}$/.test(p)?fmtDate(p):p.replace(/-+/g,' ')).join(' – ');
 return {title:key?TPDF_TITLES[key]:b.replace(/[_-]+/g,' '),sub,base}}
let tpdfCur=null;
function tpdfClear(){if(tpdfCur){tpdfCur.pages.forEach(p=>p.box.remove());tpdfCur=null}}
function tpdfBuild(rows,fn){const head=(rows[0]||[]).map(x=>x==null?'':String(x));const data=rows.slice(1);
 if(!data.length){alert(T('নামানোর মতো কোনো তথ্য নেই।'));return null}
 tpdfClear();const meta=tpdfMeta(fn);const n=head.length;const land=n>6;const small=n>10;
 const isNum=head.map((t,c)=>{if(/mobile|phone|whatsapp|\bid\b|no\.?$|receipt|trx|year|month|date|time/i.test(t))return false;let any=false;for(const r of data){const v=r[c];if(v==null||v==='')continue;any=true;if(!/^-?(0|[1-9]\d{0,8})(\.\d+)?$/.test(String(v).trim()))return false}return any});
 const fmt=(v,c)=>{if(v==null)return '';const s=String(v);return isNum[c]&&Math.abs(Number(s))>=1000?Number(s).toLocaleString('en-IN'):s};
 const P=S().p||'#153151';const pad=small?'4px 5px':'5px 7px';const fs=small?'10.5px':'12px';
 const sub=[meta.sub,T('মোট')+' '+bnd(data.length)+' '+T('সারি')].filter(Boolean).join(' · ');
 const thead=()=>h('thead',null,h('tr',null,head.map((t,c)=>h('th',{style:'background:'+P+';color:#fff;padding:'+pad+';font-size:'+fs+';text-align:'+(isNum[c]?'right':'left')+';font-weight:600;border:1px solid '+P,text:t}))));
 const mkTr=(r,i)=>h('tr',{style:i%2?'background:#f6f4ef':''},head.map((_,c)=>{const v=fmt(r[c],c);return h('td',{style:'padding:'+pad+';font-size:'+fs+';border:1px solid #e1ddd3;vertical-align:top;word-break:break-word;text-align:'+(isNum[c]?'right':'left')+(/[\u0600-\u06FF]/.test(v)?';direction:rtl;font-family:Amiri,serif':''),text:v})}));
 const pages=[];let pg=null,tb=null;const newPage=()=>{pg=spdfPage(land,pages.length+1,0,meta.title,sub);pg.t.append(thead());tb=h('tbody');pg.t.append(tb);document.body.append(pg.box);pages.push(pg)};
 newPage();data.forEach((r,i)=>{const tr=mkTr(r,i);tb.append(tr);if(pg.t.offsetHeight>pg.body.clientHeight&&tb.children.length>1){tr.remove();newPage();tb.append(tr)}});
 pages.forEach((p,i)=>{p.box.lastChild.lastChild.textContent='পাতা '+bnd(i+1)+' / '+bnd(pages.length)});
 tpdfCur={pages,land,n:data.length,title:meta.title,base:meta.base};return tpdfCur}
async function tpdfSave(){const cur=tpdfCur;if(!cur)return;toast(T('PDF তৈরি হচ্ছে...'));
 try{if(document.fonts&&document.fonts.ready)await document.fonts.ready;const land=cur.land;const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:land?'landscape':'portrait'});const pw=land?297:210,ph=land?210:297;
  for(let i=0;i<cur.pages.length;i++){const cv=await html2canvas(cur.pages[i].box,{scale:2,backgroundColor:'#ffffff'});if(i)pdf.addPage('a4',land?'landscape':'portrait');pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',0,0,pw,ph)}
  const r=await saveFile(pdf.output('blob'),safeName(cur.base).replace(/ /g,'_')+'.pdf');if(window.hubLogQ)hubLogQ('pdf','',cur.title+' · '+cur.n);return r}
 catch(e){alert(T('PDF বানানো গেল না: ')+e.message)}}
function tpdfPreview(rows,fn){const cur=tpdfBuild(rows,fn);if(!cur)return;const W=cur.land?1123:794,H=cur.land?794:1123;
 const avail=Math.min(window.innerWidth||1000,1100)-90;const sc=Math.max(0.3,Math.min(1,avail/W));
 const wrap=h('div',{style:'display:flex;flex-direction:column;align-items:center;gap:16px;background:var(--surf2,#ece9e1);padding:16px;border-radius:12px;max-height:70vh;overflow:auto'});
 cur.pages.forEach(p=>{const c=p.box.cloneNode(true);c.style.position='static';c.style.left='auto';c.style.transform='scale('+sc+')';c.style.transformOrigin='top left';
  wrap.append(h('div',{style:'flex:none;width:'+Math.round(W*sc)+'px;height:'+Math.round(H*sc)+'px;overflow:hidden;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.18)'},c))});
 const node=h('div',null,h('p',{class:'muted',style:'margin:0 0 10px',text:'মোট '+bnd(cur.n)+' সারি · '+bnd(cur.pages.length)+' পাতা · '+(cur.land?'আড়াআড়ি':'লম্বালম্বি')+' পাতা। ঠিক থাকলে “PDF নামান” চাপুন।'}),wrap);
 infoDialog('প্রিভিউ · '+cur.title,node,[{t:'← ফিরে যান',fn:()=>{tpdfClear();dlTable(rows,fn)}},{t:'PDF নামান',cls:'',fn:async()=>{await tpdfSave()}}],true);
 const d=$('dlg');const off=()=>{tpdfClear();d.removeEventListener('close',off)};d.addEventListener('close',off)}
function dlTable(rows,fn){const meta=tpdfMeta(fn);const n=Math.max(0,rows.filter(r=>Array.isArray(r)&&r.some(v=>v!=null&&String(v).trim()!=='')).length-1);if(n<1){alert(T('নামানোর মতো কোনো তথ্য নেই।')+' '+T('তালিকায় কিছু যোগ হলে তখন নামাতে পারবেন।'));return Promise.resolve('empty')}
 const node=h('div',null,h('p',{style:'margin:0 0 6px',text:'কোন ধরনে নামাবেন?'}),
  h('p',{class:'muted small',style:'margin:0',text:'মোট '+bnd(n)+' সারি। Excel (CSV) ফাইল Excel বা Google Sheet-এ খোলে; PDF আগে অ্যাপেই দেখে নিতে পারবেন। ফাইল সরাসরি ডিভাইসের Downloads ফোল্ডারে যাবে, পরে চাইলে শেয়ার করতে পারবেন।'}));
 infoDialog(T('ফাইল নামান')+' · '+meta.title,node,[{t:'Excel (CSV)',fn:async()=>{closeDlg();await saveFile(csvBlob(rows),fn)}},{t:'PDF (প্রিভিউ দেখে)',cls:'',fn:()=>tpdfPreview(rows,fn)}]);
 return Promise.resolve('dialog')}
function stuDlChoice(){infoDialog(T('ফাইল নামান')+' · শিক্ষার্থী তালিকা',h('p',{class:'muted',style:'margin:0',text:'Excel-এ সব তথ্য একসাথে আসবে। PDF-এ ব্যাচ, কোর্স আর কোন কোন তথ্য থাকবে বেছে নিয়ে আগে দেখে নিতে পারবেন।'}),
 [{t:'Excel (CSV)',fn:()=>{closeDlg();exportStudents()}},{t:'PDF বানান',cls:'',fn:()=>studentPdfDialog()}])}
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"ডাউনলোড":"Download","ডাউনলোড (Excel / PDF)":"Download (Excel / PDF)","Excel বা PDF-এ নামান":"Download as Excel or PDF","ফাইল নামান":"Download file","কোন ধরনে নামাবেন?":"Which format?","Excel (CSV)":"Excel (CSV)","PDF (প্রিভিউ দেখে)":"PDF (with preview)","PDF বানান":"Make PDF","ডিভাইসে সেভ হয়েছে":"Saved on this device","শেয়ার করুন":"Share","← ফিরে যান":"← Back","নামানোর মতো কোনো তথ্য নেই।":"There is nothing to download.","সারি":"rows","পেমেন্ট তালিকা":"Payment list","ব্যাচ সারাংশ":"Batch summary","কাজের তালিকা (লগ)":"Activity log","বকেয়া তালিকা":"Dues list","মাসিক রিপোর্ট":"Monthly report","টিউটরের বিবরণী":"Tutor statement","টিউটরিং প্রোগ্রাম":"Tutoring programs","টিউটরিং সেশন":"Tutoring sessions","বেতন শিট":"Salary sheet","অ্যাকাউন্টের লেজার":"Account ledger","পুরো রিপোর্ট ডাউনলোড":"Download full report","সেশন ডাউনলোড":"Download sessions","প্রোগ্রাম ডাউনলোড":"Download programs","তালিকা ডাউনলোড":"Download list"});


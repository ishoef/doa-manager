/* ================= certificate (Option 10 design) ================= */
const CW=3508,CH=2480,C_INK='#153151',C_SOFT='rgb(88,104,125)',C_GOLD='#94815f';
const CF={CZ:'700 {s}px Cinzel',CZS:'600 {s}px Cinzel',CG:'600 {s}px "DOA Digits","Cormorant Garamond"',CGB:'700 {s}px "DOA Digits","Cormorant Garamond"',PF:'700 {s}px "Playfair Display"',A:'700 {s}px Amiri',AR:'400 {s}px Amiri'};
const cf=(k,s)=>CF[k].replace('{s}',s);
const imgCache={};
function loadImg(src){if(!src)return Promise.resolve(null);if(imgCache[src])return imgCache[src];imgCache[src]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});return imgCache[src]}
async function certFontsReady(){if(!document.fonts)return;const specs=[cf('CZ',40),cf('CZS',40),'600 40px "Cormorant Garamond"','700 40px "Cormorant Garamond"','700 40px "DOA Digits"','400 40px "DOA Digits"',cf('PF',40),cf('A',40),cf('AR',40)];
 await Promise.all(specs.map(s=>document.fonts.load(s,/Amiri/.test(s)?'شهادة DOA 1':'Aa 1')));await document.fonts.ready}
function tw(x,s,font,rtl){x.font=font;x.direction=rtl?'rtl':'ltr';return x.measureText(s).width}
function tx(x,s,X,Y,font,fill,align,rtl){x.font=font;x.fillStyle=fill;x.direction=rtl?'rtl':'ltr';x.textAlign=align||'left';x.textBaseline='alphabetic';x.fillText(s,X,Y)}
function hl(x,x0,x1,y,c,w){x.fillStyle=c;x.fillRect(x0,y-w/2,x1-x0,w)}
function vl(x,X,y0,y1,c,w){x.fillStyle=c;x.fillRect(X-w/2,y0,w,y1-y0)}
function fitFont(x,s,key,size,maxw,rtl){while(size>24&&tw(x,s,cf(key,size),rtl)>maxw)size-=4;return cf(key,size)}
function pairLine(x,cx,y,en,ar,enf,arf,fill,gap,dot){const we=tw(x,en,enf),wa=tw(x,ar,arf,true);const x0=cx-(we+wa+gap*2)/2;
 tx(x,en,x0,y,enf,fill,'left');x.fillStyle=dot;x.beginPath();x.arc(x0+we+gap,y-18,8,0,Math.PI*2);x.fill();tx(x,ar,x0+we+gap*2,y,arf,fill,'left',true)}
function bfield(x,cx,y,w,en,ar){hl(x,cx-w/2,cx+w/2,y,C_INK,4);tx(x,en,cx-w/2,y+56,cf('CG',46),C_SOFT,'left');tx(x,ar,cx+w/2,y+58,cf('AR',44),C_SOFT,'right',true)}
/* d: {no,nameEn,nameAr,fatherEn,fatherAr,score,date,levelAr,bodyEn[],bodyAr[],passPct,sig} */
async function drawCert(cv,d){await certFontsReady();const st=S();cv.width=CW;cv.height=CH;const x=cv.getContext('2d');
 const [paper,logo,sig]=await Promise.all([loadImg(ASSET.paper),loadImg(st.certLogo||ASSET.certLogo),loadImg(st.sig||ASSET.sig)]);
 x.fillStyle='#f3f0e9';x.fillRect(0,0,CW,CH);if(paper){x.fillStyle=x.createPattern(paper,'repeat');x.fillRect(0,0,CW,CH)}
 x.strokeStyle=C_INK;x.lineWidth=10;x.strokeRect(85,85,CW-170,CH-170);
 const cx=CW/2;
 if(logo){const hh=300,ww=logo.width*hh/logo.height;x.drawImage(logo,cx-ww/2,330-hh/2,ww,hh)}
 // certificate no, top right
 {const X=CW-200,Y=230;const fe=cf('CG',44),fa=cf('AR',44);const we=tw(x,'Certificate No.',fe),wa=tw(x,'رقم الشهادة',fa,true);const tot=we+30+wa;
  tx(x,'Certificate No.',X-tot,Y,fe,C_SOFT,'left');tx(x,'رقم الشهادة',X-tot+we+30,Y,fa,C_SOFT,'left',true);
  if(d.no)tx(x,d.no,X,Y+82,cf('CGB',64),C_INK,'right');}
 const lx=cx-820,rx=cx+820;
 tx(x,'CERTIFICATE',lx,720,cf('CZ',140),C_INK,'center');tx(x,'OF COMPLETION',lx,810,cf('CZS',60),C_GOLD,'center');
 tx(x,'شهادة إتمام',rx,740,cf('A',140),C_INK,'center',true);if(d.levelAr)tx(x,d.levelAr,rx,860,fitFont(x,d.levelAr,'A',64,1300,true),C_GOLD,'center',true);
 vl(x,cx,560,860,C_GOLD,4);
 pairLine(x,cx,1000,'This certificate is awarded to','تُمنَح هذه الشهادة إلى',cf('CG',60),cf('AR',56),C_SOFT,46,C_GOLD);
 if(d.nameEn)tx(x,d.nameEn,cx,1165,fitFont(x,d.nameEn,'PF',150,1850),C_INK,'center');
 if(d.nameAr)tx(x,d.nameAr,cx,1268,fitFont(x,d.nameAr,'A',84,1800,true),C_INK,'center',true);
 hl(x,cx-950,cx+950,1305,C_GOLD,5);
 {const y=1420;tx(x,"Father's Name",cx-580,y,cf('CGB',56),C_SOFT,'right');hl(x,cx-540,cx+540,y+4,C_SOFT,3);tx(x,'اسم الأب',cx+580,y,cf('A',56),C_SOFT,'left',true);
  if(d.fatherEn||d.fatherAr){let fe=cf('CGB',64),fa=cf('A',62);let we=d.fatherEn?tw(x,d.fatherEn,fe):0,wa=d.fatherAr?tw(x,d.fatherAr,fa,true):0;const gap=(d.fatherEn&&d.fatherAr)?70:0;
   let k=1;if(we+gap+wa>1060){k=1060/(we+gap+wa);fe=cf('CGB',Math.floor(64*k));fa=cf('A',Math.floor(62*k));we*=k;wa*=k}
   const x0=cx-(we+gap+wa)/2;if(d.fatherEn)tx(x,d.fatherEn,x0,y-16,fe,C_INK,'left');if(d.fatherEn&&d.fatherAr)vl(x,x0+we+gap/2,y-66,y-14,C_GOLD,3);if(d.fatherAr)tx(x,d.fatherAr,x0+we+gap,y-16,fa,C_INK,'left',true)}}
 vl(x,cx,1480,1810,C_GOLD,4);
 const be=(d.bodyEn||[]).slice(0,5),ba=(d.bodyAr||[]).slice(0,5);const nl=Math.max(be.length,ba.length,1);const step=nl>4?68:84,y0=nl>4?1530:1545;
 let se=54;be.forEach(s=>{while(se>34&&tw(x,s,cf('CG',se))>1520)se-=2});let sa=54;ba.forEach(s=>{while(sa>34&&tw(x,s,cf('AR',sa),true)>1520)sa-=2});
 be.forEach((s,i)=>tx(x,s,lx,y0+i*step,cf('CG',se),C_SOFT,'center'));ba.forEach((s,i)=>tx(x,s,rx,y0+i*step,cf('AR',sa),C_SOFT,'center',true));
 const pp=num(d.passPct)||70;
 pairLine(x,cx,1925,'Awarded only to students who scored '+pp+'% or above in the final examination','تُمنح للحاصلين على '+ard(pp)+'٪ فأكثر في الاختبار النهائي',cf('CGB',46),cf('AR',44),C_GOLD,34,C_GOLD);
 if(d.date)tx(x,d.date,700,2078,cf('CGB',60),C_INK,'center');bfield(x,700,2100,780,'Date of Issue','تاريخ الإصدار');
 if(d.score)tx(x,d.score,cx,2078,cf('CGB',60),C_INK,'center');bfield(x,cx,2100,780,'Final Exam Score (%)','الدرجة في الاختبار النهائي');
 const sx=CW-700;
 if(d.sig&&sig){const hh=150,ww=sig.width*hh/sig.height;x.drawImage(sig,sx+110-ww/2,2100-140,ww,hh)}
 hl(x,sx-400,sx+400,2100,C_INK,4);
 tx(x,st.dirNameEn||'',sx,2168,cf('CGB',58),C_INK,'center');
 tx(x,[st.dirNameAr,st.dirTitleAr].filter(Boolean).join(' · '),sx,2232,cf('AR',46),C_SOFT,'center',true);
 tx(x,st.certDirLine||'',sx,2290,fitFont(x,st.certDirLine||'','CG',42,860),C_SOFT,'center');
 return cv}
function certDataFor(e){const b=get('batches',e.batchId)||{};const s=studentOf(e)||{};const pc=scorePct(e,b);
 return {no:e.certNo||'',nameEn:s.nameEn||'',nameAr:s.nameAr||'',fatherEn:s.fatherEn||'',fatherAr:s.fatherAr||'',score:pctText(pc),date:fmtDate(e.certDate||b.certDate||'','en'),
  levelAr:b.certLevelAr||'',bodyEn:lines(b.certBodyEn),bodyAr:lines(b.certBodyAr),passPct:b.passPct,sig:!!S().sigOnCert}}
const certFile=(e,ext)=>{const s=studentOf(e)||{};return (e.certNo?safeName(e.certNo)+'_':'')+safeName(s.nameEn||'Student').replace(/ /g,'-')+'.'+ext};
async function certBlob(e,kind){const cv=document.createElement('canvas');await drawCert(cv,certDataFor(e));
 if(kind==='pdf'){const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'});pdf.addImage(cv.toDataURL('image/jpeg',0.93),'JPEG',0,0,297,210);return pdf.output('blob')}
 return await new Promise(r=>cv.toBlob(r,'image/png'))}

const certState={batch:'',sel:''};
VIEWS.cert=function(root){clear(root);
 root.append(h('h2',{text:'সার্টিফিকেট'}));
 if(!certState.batch){const b=all('batches').find(b=>b.status==='running')||all('batches')[0];if(b)certState.batch=b.id}
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=certState.batch;
 bs.addEventListener('change',()=>{certState.batch=bs.value;certState.sel='';refresh()});
 const b=get('batches',certState.batch);
 const date=h('input',{type:'date',value:b&&b.certDate||''});
 date.addEventListener('change',()=>{if(!b)return;b.certDate=date.value;put('batches',b);drawPrev()});
 root.append(h('div',{class:'tbar panel',style:'padding:10px'},h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),h('div',null,h('label',{text:'ইস্যুর তারিখ (সবার জন্য)'}),date),
  b?h('div',null,h('label',{text:' '}),btn('ব্যাচের সার্টিফিকেট লেখা বদলান',()=>batchForm(b))):null));
 root.append(issuedPanel('cert'));
 if(!b){root.append(h('div',{class:'panel empty',text:'আগে একটি ব্যাচ তৈরি করুন।'}));return}
 root.append(h('div',{class:'note blue'},'পূর্ণ নম্বর ',h('b',{text:bnd(num(b.examTotal)||100)}),' · সার্টিফিকেট পাবে ',h('b',{text:bnd(num(b.passPct)||70)+'%'}),' বা তার বেশি পেলে। নম্বর লিখলে শতাংশ নিজে বের হবে। শুধু যোগ্যদেরই সার্টিফিকেট নম্বর দেওয়া যাবে।'));
 const g=h('div',{class:'grid2 g2c'});root.append(g);
 const left=h('div'),right=h('div',{class:'panel'});g.append(left,right);
 const cv=h('canvas',{id:'certCv',width:CW,height:CH});const pmsg=h('p',{class:'muted small',role:'status'});
 const pBtns=h('div',{class:'btns'});
 right.append(h('h3',{text:'প্রিভিউ',style:'margin-top:0'}),cv,pBtns,pmsg);
 const en=enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e)})).filter(r=>r.s).sort((a,b2)=>(a.e.certNo||'~').localeCompare(b2.e.certNo||'~')||(a.s.nameEn||'').localeCompare(b2.s.nameEn||''));
 if(!certState.sel&&en.length)certState.sel=en[0].e.id;
 const elig=r=>certElig(r.e,b);
 left.append(h('div',{class:'btns',style:'margin-top:0;margin-bottom:10px'},
  h('button',{type:'button',class:'btn',text:'যোগ্যদের নম্বর দিন',onclick:()=>{let n=Math.max(1,num(b.nextCert)||1);const used=new Set(all('enrollments').map(x=>x.certNo).concat(all('issued').map(x=>x.no)).filter(Boolean));let c=0;
   en.filter(r=>elig(r)&&!r.e.certNo).forEach(r=>{while(certBaseUsed(used,(b.certPrefix||'')+pad(n)))n++;r.e.certNo=(b.certPrefix||'')+pad(n)+'-'+certRand();used.add(r.e.certNo);n++;c++;put('enrollments',r.e)});
   b.nextCert=n;put('batches',b);toast(c?bnd(c)+' জনকে সার্টিফিকেট নম্বর দেওয়া হয়েছে':'নতুন কাউকে নম্বর দেওয়ার নেই');refresh()}}),
  h('button',{type:'button',class:'btn gold',text:'সবার PDF এক ফাইলে',onclick:async ev=>{const list=en.filter(r=>elig(r)&&r.e.certNo);if(!list.length){alert('নম্বর পাওয়া কোনো যোগ্য শিক্ষার্থী নেই। আগে “যোগ্যদের নম্বর দিন” চাপুন।');return}
   const bt=ev.currentTarget;bt.disabled=true;try{const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'});const tmp=document.createElement('canvas');
    for(let i=0;i<list.length;i++){pmsg.textContent='তৈরি হচ্ছে: '+bnd(i+1)+' / '+bnd(list.length);await drawCert(tmp,certDataFor(list[i].e));if(i)pdf.addPage('a4','landscape');pdf.addImage(tmp.toDataURL('image/jpeg',0.9),'JPEG',0,0,297,210)}
    const r=await saveFile(pdf.output('blob'),'All_Certificates_'+safeName(b.titleEn||'Batch').replace(/[ ·]+/g,'-')+'.pdf');pmsg.textContent=r==='saved'?'সেভ হয়েছে ('+bnd(list.length)+'টি সার্টিফিকেট)':'বাতিল হয়েছে'}catch(x){pmsg.textContent='তৈরি করা গেল না: '+x.message}finally{bt.disabled=false}}}),
  h('button',{type:'button',class:'btn ghost',text:'খালি প্রিন্ট টেমপ্লেট (PDF)',onclick:async()=>{const cv2=document.createElement('canvas');await drawCert(cv2,{levelAr:b.certLevelAr,bodyEn:lines(b.certBodyEn),bodyAr:lines(b.certBodyAr),passPct:b.passPct,sig:!!S().sigOnCert});
   const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'landscape'});pdf.addImage(cv2.toDataURL('image/jpeg',0.93),'JPEG',0,0,297,210);const r=await saveFile(pdf.output('blob'),'Blank_Certificate_'+safeName(b.titleEn||'').replace(/[ ·]+/g,'-')+'.pdf');pmsg.textContent=r==='saved'?'খালি টেমপ্লেট সেভ হয়েছে':''}})));
 const rows=en.map(r=>{const mk=h('input',{type:'number',min:'0',step:'0.01',value:r.e.marks==null?'':r.e.marks,style:'width:90px;min-height:32px;padding:3px 8px'});
  const pc=h('span');const tag=h('span');const upd=()=>{const p=scorePct(r.e,b);pc.textContent=pctText(p);clear(tag).append(p==null?h('span',{class:'tag',text:'নম্বর নেই'}):elig(r)?h('span',{class:'tag ok',text:'যোগ্য'}):h('span',{class:'tag bad',text:'যোগ্য নয়'}))};upd();
  mk.addEventListener('change',()=>{r.e.marks=mk.value===''?'':num(mk.value);put('enrollments',r.e);upd();if(certState.sel===r.e.id)drawPrev()});
  return Object.assign(r,{mk,pc,tag})});
 left.append(table([{t:'নাম',v:r=>h('a',{href:'#',text:r.s.nameEn||r.s.nameBn,style:'color:var(--ink);font-weight:600'+(certState.sel===r.e.id?';text-decoration:underline':''),onclick:ev=>{ev.preventDefault();certState.sel=r.e.id;refresh()}})},
  {t:'নম্বর',v:r=>r.mk},{t:'%',cls:'n',v:r=>r.pc},{t:'',v:r=>r.tag},{t:'সার্টিফিকেট নং',v:r=>r.e.certNo||'—'},
  {t:'',cls:'act',v:r=>h('span',null,btn('দেখুন',()=>{certState.sel=r.e.id;refresh()}),btn('PDF',()=>dlCert(r,'pdf',elig),''),btn('PNG',()=>dlCert(r,'png',elig)))}],rows,'এই ব্যাচে কেউ ভর্তি নেই।'));
 left.append(h('p',{class:'muted small',text:'নাম বা বাবার নাম ভুল থাকলে “শিক্ষার্থী” পাতায় গিয়ে ঠিক করুন, সার্টিফিকেটে সাথে সাথে বদলে যাবে। কারও নম্বর নিজে দিতে চাইলে শিক্ষার্থীর “ভর্তির তথ্য” থেকে দিতে পারবেন।'}));
 async function drawPrev(){const r=rows.find(x=>x.e.id===certState.sel);pmsg.textContent='প্রিভিউ তৈরি হচ্ছে...';
  if(!r){await drawCert(cv,{levelAr:b.certLevelAr,bodyEn:lines(b.certBodyEn),bodyAr:lines(b.certBodyAr),passPct:b.passPct,sig:!!S().sigOnCert});pmsg.textContent='খালি টেমপ্লেট';clear(pBtns);return}
  await drawCert(cv,certDataFor(r.e));pmsg.textContent=(r.s.nameEn||'')+(r.e.certNo?' · '+r.e.certNo:' · এখনো নম্বর দেওয়া হয়নি');
  clear(pBtns).append(btn('PDF সেভ করুন',()=>dlCert(r,'pdf',elig),''),btn('PNG সেভ করুন',()=>dlCert(r,'png',elig)))}
 drawPrev();
};
async function dlCert(r,kind,elig){if(!elig(r)){alert('এই শিক্ষার্থী এখনো সার্টিফিকেটের যোগ্য নয় (নম্বর নেই বা পাস মার্কের কম)।');return}
 if(!r.e.certNo&&!confirmBox('এর সার্টিফিকেট নম্বর এখনো দেওয়া হয়নি। নম্বর ছাড়াই সেভ করবেন?'))return;
 toast('তৈরি হচ্ছে...');try{const blob=await certBlob(r.e,kind);const res=await saveFile(blob,certFile(r.e,kind));toast(res==='saved'?'সেভ হয়েছে':'বাতিল হয়েছে')}catch(x){toast('তৈরি করা গেল না')}}


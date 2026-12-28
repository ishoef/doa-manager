/* ================= navigation ================= */
const NAV=[['',[['dash','🏠','ড্যাশবোর্ড']]],
 ['একাডেমিক ব্যবস্থাপনা',[['batches','📚','কোর্স ও ব্যাচ'],['students','👥','শিক্ষার্থী'],['leads','📝','ভর্তি জিজ্ঞাসা'],['classes','🗓','ক্লাস ও হাজিরা'],['exams','🧾','পরীক্ষা ও ফলাফল'],['tutor','👤','প্রাইভেট টিউটরিং'],['cert','🎓','সার্টিফিকেট'],['idcard','🪪','আইডি কার্ড']]],
 ['মানবসম্পদ',[['staff','🧑‍🏫','শিক্ষক ও কর্মী'],['payroll','💼','বেতন ও ছুটি']]],
 ['আর্থিক ব্যবস্থাপনা',[['pay','💳','পেমেন্ট ও রিসিপ্ট'],['dues','⏰','বকেয়া ও রিমাইন্ডার'],['acc','🧮','আয় ও খরচ'],['finance','🏦','অ্যাকাউন্ট ও বিবরণী'],['donate','🤲','অনুদান ও ফান্ড'],['profit','📊','লাভ-ক্ষতি (কোর্সভিত্তিক)'],['partners','🤝','অংশীদার ও লাভ ভাগ']]],
 ['যোগাযোগ',[['notice','📢','নোটিশ, ইমেইল ও সাপোর্ট'],['comm','💬','WhatsApp বার্তা']]],
 ['ওয়েবসাইট ও প্রকল্প',[['sites','🌐','ওয়েবসাইট ও প্রকল্প']]],
 ['বিশ্লেষণ ও সিস্টেম',[['hub','🔐','অনলাইন ও কর্মী অ্যাকাউন্ট'],['reports','📈','রিপোর্ট'],['sync','☁','ব্যাকআপ ও অনলাইন'],['log','📜','লগ (কাজের তালিকা)'],['set','⚙','সেটিংস']]]];
const NAV_T={};NAV.forEach(g=>g[1].forEach(([k,ic,t])=>NAV_T[k]=t));
const BN_SVG={dash:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',students:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',pay:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',classes:'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M8 14l2.5 2.5L16 12"/>',_menu:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
function bnIcon(k){const s=h('span',{class:'ic'});s.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(BN_SVG[k]||'')+'</svg>';return s}
const BNAV=[['dash','🏠','হোম'],['students','👥','শিক্ষার্থী'],['pay','💳','পেমেন্ট'],['classes','🗓','হাজিরা'],['_menu','☰','আরও']];
let curView='dash';
const VIEWS={};
function navCount(k){try{if(k==='dues'){return all('enrollments').filter(e=>e.status!=='dropped'&&feeCalc(e).due>0).length}
 if(k==='leads'){return all('leads').filter(l=>l.status==='new'||l.status==='follow').length}
 if(k==='tutor'){const td=today();return all('treqs').filter(r=>r.status==='new').length+all('tsessions').filter(s=>['scheduled','confirmed'].includes(s.status)&&s.date<td).length}
 if(k==='notice'){return all('tickets').filter(t=>['open','progress'].includes(t.status)).length}
 if(k==='finance'){return all('ledger').filter(x=>x.type==='expense'&&x.status==='pending').length}
 if(k==='payroll'){return all('leaves').filter(l=>l.status==='pending').length+all('payroll').filter(r=>r.status==='pending').length}}catch(e){}return 0}
function buildNav(){const sd=$('sideNav').closest('.side'),sy=sd?sd.scrollTop:0;requestAnimationFrame(()=>{if(sd)sd.scrollTop=sy});const sn=clear($('sideNav'));NAV.forEach(([g,items])=>{if(g)sn.append(h('div',{class:'ngrp',text:g}));items.forEach(([k,ic,t])=>{const c=navCount(k);
  sn.append(h('button',{type:'button',class:'nitem','data-v':k,'aria-current':k===curView?'page':null,onclick:()=>go(k)},h('span',{text:t}),c?h('span',{class:'cnt',text:bnd(c)}):null))})});
 if(sd)sd.scrollTop=sy; bellUpdate();const bn=clear($('bnav'));BNAV.forEach(([k,ic,t])=>bn.append(h('button',{type:'button','aria-current':k===curView?'page':null,onclick:()=>{if(k==='_menu')document.body.classList.add('navopen');else go(k)}},bnIcon(k),h('span',{text:t}))))}
function go(v){if(!VIEWS[v])v='dash';curView=v;document.body.classList.remove('navopen');
 let sec=$('v_'+v);if(!sec){sec=h('section',{class:'view',id:'v_'+v});$('main').append(sec)}
 document.querySelectorAll('#main .view').forEach(s=>s.hidden=s!==sec);$('pageTitle').textContent=NAV_T[v]||'';document.title=(NAV_T[v]||'')+' · DOA Administration';
 VIEWS[v](sec);buildNav();try{localStorage.setItem('doa_cms_view',v)}catch(e){}window.scrollTo(0,0)}
const refresh=()=>{const y=window.scrollY;go(curView);window.scrollTo(0,y)};
$('hamb').addEventListener('click',()=>document.body.classList.add('navopen'));
$('scrim').addEventListener('click',()=>document.body.classList.remove('navopen'));
/* global search */
(function(){const q=$('gq'),r=$('gres');const run=()=>{const t=q.value.trim().toLowerCase();clear(r);if(t.length<2){r.hidden=true;return}
 const out=[];all('students').forEach(s=>{if([s.sid,s.nameEn,s.nameBn,s.nameAr,s.mobile,s.email,s.fatherEn].join(' ').toLowerCase().includes(t))out.push(['👤 '+(s.nameEn||s.nameBn),s.sid+(s.mobile?' · '+s.mobile:''),()=>studentProfile(s.id)])});
 all('payments').forEach(p=>{if([p.receiptNo,p.trx].join(' ').toLowerCase().includes(t)){const st=studentOf(get('enrollments',p.enrollmentId));out.push(['🧾 '+p.receiptNo,(st?st.nameEn:'')+' · '+tk(p.amount),()=>openReceipt(p.id)])}});
 all('leads').forEach(l=>{if([l.name,l.mobile].join(' ').toLowerCase().includes(t))out.push(['📝 '+l.name,'ভর্তি জিজ্ঞাসা · '+(l.mobile||''),()=>{go('leads');leadForm(l)}])});
 all('staff').forEach(m=>{if([m.name,m.mobile].join(' ').toLowerCase().includes(t))out.push(['🧑‍🏫 '+m.name,m.role||'',()=>{go('staff');staffForm(m)}])});
 if(!out.length)r.append(h('div',{class:'empty',text:'কিছু পাওয়া যায়নি'}));
 out.slice(0,12).forEach(([a,b,fn])=>r.append(h('button',{type:'button',onclick:()=>{r.hidden=true;q.value='';fn()}},a,h('small',{text:b}))));r.hidden=false};
 q.addEventListener('input',run);q.addEventListener('focus',run);document.addEventListener('click',e=>{if(!e.target.closest('.gsearch'))r.hidden=true})})();


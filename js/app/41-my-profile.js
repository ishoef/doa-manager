/* ===== My profile: each person's own work; admin can open anyone's ===== */
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"আমার প্রোফাইল":"My profile","কর্মীর প্রোফাইল":"Staff profile","অন্য কর্মীর প্রোফাইল দেখুন":"See another staff member's profile",
"নিজের প্রোফাইল":"My own profile","শেষ লগইন":"Last sign-in","এখনকার অবস্থা":"Status now","যুক্ত কর্মী-প্রোফাইল":"Linked staff record","কোনোটার সাথে যুক্ত নয়":"Not linked to one",
"যেদিন অ্যাপ খুলেছে":"Days the app was opened","মোট কাজের ঘণ্টা":"Total work hours","লগইন":"Sign-ins","কাজের বিবরণ":"Work details",
"প্রোফাইল দেখতে আগে “অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা থেকে লগইন করুন।":"Sign in on the “Online and staff accounts” page first to see your profile.",
"এখানে শুধু আপনার নিজের কাজ দেখায়। অন্য কারও কাজ দেখা যায় না।":"Only your own work shows here. Nobody else's work is shown.",
"প্রোফাইল":"Profile","পদবি":"Designation","যোগদান":"Joined"});
const meState={uid:null,from:'',to:'',data:null,key:'',acc:null};
NAV.forEach(g=>{if(g[0]===''){const i=g[1].findIndex(x=>x[0]==='dash');g[1].splice(i+1,0,['me','','আমার প্রোফাইল'])}});NAV_T.me='আমার প্রোফাইল';
Object.keys(ROLE_VIEWS).forEach(r=>{if(!ROLE_VIEWS[r].includes('me'))ROLE_VIEWS[r].push('me')});
VIEWS.me=function(root){clear(root);
 if(!hubOn()||!HS){root.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'আমার প্রোফাইল'}),h('p',{text:'প্রোফাইল দেখতে আগে “অনলাইন ও কর্মী অ্যাকাউন্ট” পাতা থেকে লগইন করুন।'}),h('div',{class:'btns'},btn('লগইন করুন',()=>hubLoginScreen(),''))));return}
 const admin=hubRole()==='admin';if(!admin)meState.uid=null;const myId=(HS&&HS.user&&HS.user.id)||hubLS('user');const self=!meState.uid||meState.uid===myId;const uid=self?myId:meState.uid;
 const st=meState;if(!st.to)st.to=today();if(!st.from){const d=new Date();d.setDate(d.getDate()-6);st.from=actDay(d.toISOString())}
 const q=n=>{const d=new Date();d.setDate(d.getDate()-n);return actDay(d.toISOString())};
 const mStart=o=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-o);return actDay(d.toISOString())};const mEnd=o=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-o+1);d.setDate(0);return actDay(d.toISOString())};
 const setR=(f,t)=>{st.from=f;st.to=t;st.data=null;refresh()};
 const head=h('div',{class:'panel meHead'});const out=h('div');
 if(!admin)root.append(workBar());
 root.append(head);
 if(admin){const sel=h('select');sel.append(h('option',{value:'',text:T('নিজের প্রোফাইল')}));(st.acc||[]).filter(a=>a.id!==myId&&a.role&&a.role!=='student').forEach(a=>sel.append(h('option',{value:a.id,text:(a.full_name||a.email)+' · '+(ROLE_BN[a.role]||a.role)})));sel.value=self?'':uid;
  sel.onchange=()=>{st.uid=sel.value||null;st.data=null;refresh()};head.append(h('div',{class:'mePick'},h('label',{class:'l',text:'অন্য কর্মীর প্রোফাইল দেখুন'}),sel))}
 const fi=h('input',{type:'date',value:st.from}),ti=h('input',{type:'date',value:st.to});fi.addEventListener('change',()=>setR(fi.value||st.from,st.to));ti.addEventListener('change',()=>setR(st.from,ti.value||st.to));
 root.append(h('div',{class:'tbar panel',style:'padding:10px;flex-wrap:wrap'},h('div',null,h('label',{text:'শুরু'}),fi),h('div',null,h('label',{text:'শেষ'}),ti),
  h('div',{class:'btns',style:'align-self:flex-end'},btn('আজ',()=>setR(today(),today()),'ghost'),btn('৭ দিন',()=>setR(q(6),today()),'ghost'),btn('এই মাস',()=>setR(mStart(0),today()),'ghost'),btn('গত মাস',()=>setR(mStart(1),mEnd(1)),'ghost'),btn('↻',()=>{st.data=null;st.acc=null;refresh()},'ghost'))),out);
 const drawHead=pres=>{const fromAcc=(st.acc||[]).find(x=>x.id===uid);const a=fromAcc||(self?{email:HS.user&&HS.user.email,full_name:(HME&&HME.full_name)||'',role:hubRole(),staff_id:HME&&HME.staff_id,last_sign_in:HS.user&&HS.user.last_sign_in_at}:{});
  const sf=a.staff_id?get('staff',a.staff_id):null;const ps=self?(Date.now()-actLastInput>PRES_IDLE?'idle':'on'):presState(pres);
  [...head.childNodes].forEach(c=>{if(!(c.nodeType===1&&c.querySelector('select')))c.remove()});
  head.append(h('h3',{style:'margin-top:0',text:self?'আমার প্রোফাইল':'কর্মীর প্রোফাইল'}),
   h('div',{class:'meId'},h('div',{class:'meAv',text:String(a.full_name||a.email||'?').trim().charAt(0).toUpperCase()}),
    h('div',{class:'meNm'},h('div',{class:'meName',text:a.full_name||a.email||''}),h('div',{class:'muted meSub'},h('span',{text:ROLE_BN[a.role]||a.role||''}),a.email?h('span',{text:a.email}):''))),
   h('div',{class:'meKv'},...[['এখনকার অবস্থা',T(PRES_DOT[ps][1])],['শেষ লগইন',a.last_sign_in?relTime(a.last_sign_in):'—'],['যুক্ত কর্মী-প্রোফাইল',sf?sf.name:T('কোনোটার সাথে যুক্ত নয়')]].concat(sf&&sf.role?[['পদবি',sf.role]]:[]).concat(sf&&sf.joined?[['যোগদান',fmtDate(sf.joined)]]:[]).map(([k,v])=>h('div',{class:'meKvI'},h('span',{class:'muted small',text:k}),h('b',{text:v})))),
   ...(!admin?[h('p',{class:'muted small',style:'margin-bottom:0',text:'এখানে শুধু আপনার নিজের কাজ দেখায়। অন্য কারও কাজ দেখা যায় না।'})]:[]))};
 const render=()=>{clear(out);const logs=(st.data||[]).filter(l=>l.user_id===uid);const c=actCompute(logs)[uid]||{days:[],logs:[]};
  const work=c.days.reduce((s,d)=>s+d.work,0),wd=c.days.filter(d=>d.work>0).length,ch=c.days.reduce((s,d)=>s+d.changes,0),lg=logs.filter(l=>l.kind==='login').length,open=c.days.some(d=>d.open);
  out.append(h('div',{class:'statgrid',style:'margin-bottom:14px'},...[['যেদিন অ্যাপ খুলেছে',bnd(c.days.length)+' দিন'],['মোট কাজের ঘণ্টা',work?actDur(work)+(open?' (চলছে)':''):'—'],['কাজের দিন',bnd(wd)],['গড় প্রতি কাজের দিন',wd?actDur(work/wd):'—'],['যোগ / বদল / মোছা',bnd(ch)],['লগইন',bnd(lg)]].map(([k,v])=>h('div',{class:'stat'},h('div',{class:'k',text:k}),h('div',{class:'v',text:v})))));
  const days=c.days.slice().sort((a,b)=>b.date.localeCompare(a.date));
  out.append(h('div',{class:'panel'},h('h3',{style:'margin-top:0',text:'দিনভিত্তিক হিসাব'}),table([{t:'তারিখ',v:r=>fmtDate(r.date)},{t:'প্রথম কাজ',v:r=>r.first?actTime(r.first):''},{t:'শেষ কাজ',v:r=>r.last?actTime(r.last):''},
   {t:'কাজের ঘণ্টা',cls:'num',v:r=>(r.work?actDur(r.work):'—')+(r.open?' (চলছে)':'')+(r.flags.length?' · '+r.flags.join(', '):'')},{t:'যোগ / বদল / মোছা',cls:'num',v:r=>bnd(r.changes)}],days,'এই সময়ে কোনো কাজ নেই।')));
  const ls=logs.filter(l=>l.kind!=='seen').sort((a,b)=>b.at.localeCompare(a.at));const shown=ls.slice(0,300);
  out.append(h('div',{class:'panel'},h('div',{class:'tbar'},h('h3',{class:'grow',style:'margin:0',text:T('কাজের বিবরণ')+' ('+bnd(ls.length)+')'}),
    btn('ডাউনলোড (Excel / PDF)',()=>{const r=[['Time','Action','Section','Details']];ls.slice().reverse().forEach(l=>r.push([new Date(l.at).toLocaleString('en-GB'),ACT_KIND[l.kind]||l.kind,actColName(l.collection),l.title||'']));dlTable(r,'DOA_Profile_'+safeName(((st.acc||[]).find(x=>x.id===uid)||{}).email||(self&&HS.user&&HS.user.email)||'me')+'_'+st.from+'_'+st.to+'.csv')},'ghost')),
   table([{t:'সময়',v:l=>fmtDate(actDay(l.at))+' · '+actTime(l.at)},{t:'কী',v:l=>ACT_KIND[l.kind]||l.kind},{t:'কোথায়',v:l=>actColName(l.collection)},{t:'বিস্তারিত',v:l=>l.title||''}],shown,'এই সময়ে কিছু নেই।'),
   ls.length>shown.length?h('p',{class:'muted small',text:'সবচেয়ে নতুন '+bnd(shown.length)+'টি দেখানো হচ্ছে। সব দেখতে ডাউনলোড করুন।'}):null))};
 drawHead(null);
 const key=st.from+'|'+st.to+'|'+uid;
 if(st.data&&st.key===key){render()}else{out.append(h('p',{class:'muted',text:'তথ্য আনা হচ্ছে...'}));
  (async()=>{try{const [acc,logs]=await Promise.all([admin?(st.acc?Promise.resolve(st.acc):hubRpc('hub_accounts')):Promise.resolve([]),actLoad(st.from,st.to)]);st.acc=acc||[];st.data=logs||[];st.key=key;if(curView==='me')refresh()}
   catch(e){clear(out).append(h('p',{class:'err',text:'তথ্য আনা গেল না: '+e.message}))}})()}
 hubReq('/rest/v1/hub_presence?select=user_id,at,online,idle,view&user_id=eq.'+uid).then(r=>{if(curView==='me'&&document.body.contains(head))drawHead((r||[])[0])}).catch(()=>{})};


/* ================= in-app confirm / message / question box (replaces the browser's own popups) ================= */
const _nConfirm=window.confirm.bind(window),_nPrompt=window.prompt.bind(window);
const ASK={answers:new Map(),replaying:false,opened:false};
function askEl(){let d=document.getElementById('askDlg');if(!d){d=h('dialog',{id:'askDlg',style:'max-width:min(470px,94vw)'});document.body.append(d)}return d}
function askIsBad(msg){return /মুছ|মুছে|বাতিল|লগআউট|লক খুল|ফেরানো যাবে না|delete|remove|sign out/i.test(msg)}
function askShow({kind,msg,def,onDone}){const d=askEl();clear(d);msg=String(msg==null?'':msg);let tmsg=msg;try{tmsg=T(msg)}catch(e){}
 const bad=kind==='confirm'&&askIsBad(msg);let done=false;
 const finish=(ok,val)=>{if(done)return;done=true;if(d.open)d.close();if(onDone)onDone(ok,val)};
 const inp=kind==='prompt'?h('input',{type:'text',class:'',style:'width:100%;margin-top:8px;box-sizing:border-box',value:def==null?'':String(def),onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();finish(true,inp.value)}}}):null;
 const title=kind==='alert'?'জেনে রাখুন':kind==='prompt'?'তথ্য দিন':'নিশ্চিত করুন';
 const icon=h('div',{style:'flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:21px;font-weight:700;background:'+(bad?'var(--badl,#f6dcd8)':'var(--line,#e6e1d6)')+';color:'+(bad?'var(--bad,#b3261e)':'var(--navy,#153151)'),text:kind==='alert'?'i':bad?'!':'?'});
 const text=h('div',{style:'flex:1;min-width:0'},tmsg.split('\n').map(l=>l.trim()?h('p',{style:'margin:0 0 6px;line-height:1.6;word-break:break-word',text:l}):h('div',{style:'height:4px'})),inp);
 const no=h('button',{type:'button',class:'btn ghost',text:T(kind==='prompt'?'বাতিল':'না'),onclick:()=>finish(false)});
 const yes=h('button',{type:'button',class:'btn'+(bad?' bad':''),style:bad?'background:var(--bad,#b3261e);color:#fff;border-color:var(--bad,#b3261e)':'',text:T(kind==='alert'?'ঠিক আছে':kind==='prompt'?'ঠিক আছে':'হ্যাঁ'),onclick:()=>finish(true,inp?inp.value:undefined)});
 d.append(h('div',{class:'dh'},h('h3',{text:T(title)}),h('button',{type:'button','aria-label':T('বন্ধ করুন'),text:'×',onclick:()=>finish(false)})),
  h('div',{class:'db',style:'display:flex;gap:14px;align-items:flex-start'},icon,text),
  h('div',{class:'df',style:'display:flex;gap:8px;justify-content:flex-end'},kind==='alert'?null:no,yes));
 d.oncancel=e=>{e.preventDefault();finish(false)};
 if(!d.open)d.showModal();setTimeout(()=>{(inp||(bad?no:yes)).focus();if(inp)inp.select()},30)}
function askFrom(kind,msg,def){msg=String(msg==null?'':msg);const key=kind+'\u0001'+msg;
 if(kind!=='alert'&&ASK.answers.has(key))return ASK.answers.get(key);
 if(kind==='alert'){askShow({kind,msg});return}
 const e=window.event;const tgt=e&&(e.type==='click'||e.type==='change')&&e.target&&e.target.nodeType===1?e.target:null;
 if(!tgt){if(kind==='prompt'&&def!=null){askShow({kind,msg,def});return null}return kind==='confirm'?_nConfirm(msg):_nPrompt(msg,def==null?'':def)}
 const type=e.type;ASK.opened=true;
 askShow({kind,msg,def,onDone:(ok,val)=>{if(!ok){ASK.answers.clear();return}
  ASK.answers.set(key,kind==='prompt'?val:true);
  if(!tgt.isConnected){ASK.answers.clear();toast(T('আবার চাপুন'));return}
  ASK.opened=false;ASK.replaying=true;
  try{tgt.dispatchEvent(type==='click'?new MouseEvent('click',{bubbles:true,cancelable:true,view:window}):new Event(type,{bubbles:true}))}finally{ASK.replaying=false}
  if(!ASK.opened)setTimeout(()=>{if(!ASK.opened)ASK.answers.clear()},0)}});
 return kind==='confirm'?false:null}
function askBox(msg){return new Promise(res=>askShow({kind:'confirm',msg,onDone:ok=>res(!!ok)}))}
window.confirm=m=>askFrom('confirm',m);window.alert=m=>{askFrom('alert',m)};window.prompt=(m,d)=>askFrom('prompt',m,d);
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"নিশ্চিত করুন":"Please confirm","জেনে রাখুন":"Note","তথ্য দিন":"Enter details","হ্যাঁ":"Yes","না":"No","ঠিক আছে":"OK","আবার চাপুন":"Please press it again"});

(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"নাম নেই":"No name","— কর্মী বেছে নিন —":"— Choose staff —","কাকে (জরুরি)":"To whom (required)","কর্মী (জরুরি)":"Staff (required)","কার নামে অগ্রিম, সেটা বেছে নিন।":"Choose who the advance is for.","কোন কর্মীর বেতন, সেটা বেছে নিন।":"Choose whose salary this is.","অগ্রিম বেতন — এডিট":"Advance salary — edit","অগ্রিম ঠিক করা হয়েছে":"Advance updated"});
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({"তালিকায় কিছু যোগ হলে তখন নামাতে পারবেন।":"You can download it once the list has something in it."});

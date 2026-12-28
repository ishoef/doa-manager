/* ===== Add staff from the app (server function hub-add-staff, admin only) ===== */
(d=>{for(const k in d)if(!(k in I18N))I18N[k]=d[k]})({
"+ কর্মী যোগ করুন":"+ Add staff","কর্মী যোগ করুন":"Add staff","কর্মীর নাম":"Staff member's name","কর্মীর ইমেইল":"Staff member's email",
"পাসওয়ার্ড আমি নিজে বসাব (ইমেইলে লিংক যাবে না)":"I'll set the password myself (no email link)","পাসওয়ার্ড":"Password","পাসওয়ার্ড দেখান":"Show password",
"কমপক্ষে ৮ অক্ষর, তার মধ্যে অন্তত একটা সংখ্যা আর একটা অক্ষর।":"At least 8 characters, with at least one number and one letter.",
"টিক না দিলে কর্মীর ইমেইলে একটা লিংক যাবে। লিংকে চেপে তিনি ওয়েবসাইটে নিজের পাসওয়ার্ড বসাবেন, তারপর অ্যাপে সাইন ইন করবেন।":"Without the tick, an email link goes to the staff member. They open it, set their own password on the website, then sign in to the app.",
"টিক দিলে অ্যাকাউন্ট সাথে সাথে চালু হবে, কোনো ইমেইল যাবে না। পাসওয়ার্ডটা আপনি কর্মীকে নিজে জানিয়ে দেবেন।":"With the tick, the account works at once and no email goes out. You tell the staff member the password yourself.",
"কর্মীর নাম লিখুন।":"Enter the staff member's name.","সঠিক ইমেইল লিখুন।":"Enter a valid email.","পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে, অন্তত একটা সংখ্যা আর একটা অক্ষরসহ।":"The password needs at least 8 characters, with a number and a letter.",
"এই ইমেইলে আগে থেকেই একটা অ্যাকাউন্ট আছে। নিচের তালিকায় খুঁজে তার ভূমিকা বদলে দিন।":"This email already has an account. Find it in the list below and change its role.",
"শুধু অ্যাডমিন কর্মী যোগ করতে পারেন।":"Only admin can add staff.","আবার লগইন করে চেষ্টা করুন।":"Sign in again and try once more.","ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।":"No internet. Try again when you're connected.",
"অ্যাকাউন্ট তৈরি হচ্ছে...":"Creating the account...","যোগ করুন":"Add","কর্মী যোগ হয়েছে":"Staff member added","আমন্ত্রণ পাঠানো হয়েছে":"Invite sent",
"অ্যাপের লিংক":"App link","ইমেইলে লিংক না গেলে বা মেয়াদ চলে গেলে, ওয়েবসাইটের “পাসওয়ার্ড ভুলে গেছেন?” দিয়ে কর্মী নিজেই নতুন লিংক নিতে পারবেন।":"If the email doesn't arrive or the link runs out, the staff member can get a new one with “Forgot password?” on the website.",
"একসাথে অনেকজনকে আমন্ত্রণ পাঠালে কিছু ইমেইল দেরিতে যেতে পারে। তখন পাসওয়ার্ড নিজে বসানোর উপায়টা নিন।":"If you invite many people at once, some emails may be late. Then use the option to set the password yourself.",
"নতুন কর্মী সরাসরি এখান থেকে যোগ করুন। তার ভূমিকা আর প্রোফাইল এখনই ঠিক হয়ে যাবে।":"Add a new staff member right here. Their role and profile are set at once.",
"অথবা অন্য উপায়ে":"Or another way","কর্মী নিজে ওয়েবসাইটে অ্যাকাউন্ট খুলবেন, তারপর নিচের তালিকায় তার ভূমিকা বেছে দেবেন।":"The staff member opens an account on the website, then you pick their role in the list below.",
"শিক্ষক / কর্মী প্রোফাইল (ঐচ্ছিক)":"Teacher / staff profile (optional)"});
const STAFF_ROLES=[['office','অফিস কর্মী'],['accountant','হিসাবরক্ষক'],['teacher','শিক্ষক'],['admin','অ্যাডমিন']];
const ADD_ERR={exists:'এই ইমেইলে আগে থেকেই একটা অ্যাকাউন্ট আছে। নিচের তালিকায় খুঁজে তার ভূমিকা বদলে দিন।',not_admin:'শুধু অ্যাডমিন কর্মী যোগ করতে পারেন।',not_signed_in:'আবার লগইন করে চেষ্টা করুন।',
 weak_password:'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে, অন্তত একটা সংখ্যা আর একটা অক্ষরসহ।',bad_email:'সঠিক ইমেইল লিখুন।',no_name:'কর্মীর নাম লিখুন।'};
async function addStaffCall(body){const tok=await hubToken();const r=await fetch(HUB.url+'/functions/v1/hub-add-staff',{method:'POST',headers:{apikey:HUB.key,Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let j=null;try{j=await r.json()}catch(e){}if(!r.ok||!j||!j.ok){const e=new Error((j&&j.error)||('HTTP '+r.status));e.code=j&&j.error;throw e}return j}
function addStaffForm(){
 const pw=h('input',{type:'password',id:'f_newpw',autocomplete:'new-password',placeholder:'••••••••'});
 const show=h('input',{type:'checkbox'});show.onchange=()=>{pw.type=show.checked?'text':'password'};
 const pwBox=h('div',{class:'fld',hidden:true},h('label',{class:'l',for:'f_newpw',text:'পাসওয়ার্ড'}),pw,h('label',{class:'small',style:'display:flex;gap:6px;align-items:center;margin-top:6px;cursor:pointer'},show,h('span',{text:'পাসওয়ার্ড দেখান'})),h('div',{class:'help',text:'কমপক্ষে ৮ অক্ষর, তার মধ্যে অন্তত একটা সংখ্যা আর একটা অক্ষর।'}));
 const note=h('p',{class:'muted small',style:'margin:4px 0 0'});
 const fields=[{k:'name',l:'কর্মীর নাম',full:true,ph:'যেমন: আব্দুল্লাহ আল মামুন'},{k:'email',l:'কর্মীর ইমেইল',full:true,ph:'যেমন: name@gmail.com'},
  {k:'role',l:'ভূমিকা',type:'select',opts:STAFF_ROLES},{k:'staff_id',l:'শিক্ষক / কর্মী প্রোফাইল (ঐচ্ছিক)',type:'select',opts:()=>[['','—']].concat(all('staff').filter(m=>!m.deleted).map(m=>[m.id,m.name]))},
  {k:'self',l:'পাসওয়ার্ড আমি নিজে বসাব (ইমেইলে লিংক যাবে না)',type:'check',full:true},{node:pwBox},{node:note}];
 const upd=api=>{const v=api.read();pwBox.hidden=!v.self;note.textContent=T(v.self?'টিক দিলে অ্যাকাউন্ট সাথে সাথে চালু হবে, কোনো ইমেইল যাবে না। পাসওয়ার্ডটা আপনি কর্মীকে নিজে জানিয়ে দেবেন।':'টিক না দিলে কর্মীর ইমেইলে একটা লিংক যাবে। লিংকে চেপে তিনি ওয়েবসাইটে নিজের পাসওয়ার্ড বসাবেন, তারপর অ্যাপে সাইন ইন করবেন।')};
 formDialog({title:T('কর্মী যোগ করুন'),fields,values:{role:'office',self:false},saveText:'যোগ করুন',onInput:upd,onSave:async(v,api)=>{
  const email=String(v.email||'').trim().toLowerCase();
  if(!v.name)return T('কর্মীর নাম লিখুন।');if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return T('সঠিক ইমেইল লিখুন।');
  if(v.self&&(pw.value.length<8||!/[0-9]/.test(pw.value)||!/[A-Za-z]/.test(pw.value)))return T(ADD_ERR.weak_password);
  if(!navigator.onLine)return T('ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।');
  api.err(T('অ্যাকাউন্ট তৈরি হচ্ছে...'));const sb=$('dlgFoot').querySelector('.btn:not(.ghost)');if(sb)sb.disabled=true;
  try{const r=await addStaffCall({name:v.name,email,role:v.role,staff_id:v.staff_id||null,mode:v.self?'password':'invite',password:v.self?pw.value:undefined});pw.value='';
   const app='https://ishoef.github.io/doa-manager/';const role=(STAFF_ROLES.find(x=>x[0]===v.role)||['',v.role])[1];
   const box=h('div',null,h('p',{style:'margin-top:0'},h('b',{text:v.name}),h('span',{text:' · '+email+' · '+T(role)})),
    v.self?h('p',{text:LANG==='en'?'The account is ready. Tell '+v.name+' the app link, the email and the password yourself, privately. Ask them to change the password after the first sign-in, with “Forgot password?” on the website.':'অ্যাকাউন্ট তৈরি হয়ে গেছে। '+v.name+'-কে অ্যাপের লিংক, ইমেইল আর পাসওয়ার্ড আপনি নিজে আলাদাভাবে জানিয়ে দিন। প্রথম সাইন ইনের পর ওয়েবসাইটের “পাসওয়ার্ড ভুলে গেছেন?” দিয়ে পাসওয়ার্ড বদলে নিতে বলুন।'})
     :h('p',{text:LANG==='en'?'An invite went to '+email+'. They open the link, set their own password on the website, then sign in to the app with that email and password.':email+' ঠিকানায় আমন্ত্রণ গেছে। লিংকে চেপে '+v.name+' ওয়েবসাইটে নিজের পাসওয়ার্ড বসাবেন, তারপর সেই ইমেইল আর পাসওয়ার্ড দিয়ে অ্যাপে সাইন ইন করবেন।'}),
    h('p',null,h('span',{class:'muted',text:T('অ্যাপের লিংক')+': '}),h('b',{text:app})),
    !v.self?h('p',{class:'muted small',text:'ইমেইলে লিংক না গেলে বা মেয়াদ চলে গেলে, ওয়েবসাইটের “পাসওয়ার্ড ভুলে গেছেন?” দিয়ে কর্মী নিজেই নতুন লিংক নিতে পারবেন।'}):'',
    !v.self?h('p',{class:'muted small',text:'একসাথে অনেকজনকে আমন্ত্রণ পাঠালে কিছু ইমেইল দেরিতে যেতে পারে। তখন পাসওয়ার্ড নিজে বসানোর উপায়টা নিন।'}):'');
   setTimeout(()=>{infoDialog(T(v.self?'কর্মী যোগ হয়েছে':'আমন্ত্রণ পাঠানো হয়েছে'),box);if(curView==='hub')refresh()},0);return true}
  catch(e){if(sb)sb.disabled=false;return T(ADD_ERR[e.code]||(navigator.onLine?('যোগ করা গেল না: '+e.message):'ইন্টারনেট নেই। সংযোগ পেলে আবার চেষ্টা করুন।'))}}});
 setTimeout(()=>{const n=$('dlgBody').querySelector('#f_self');if(n){n.addEventListener('change',()=>{pwBox.hidden=!n.checked})}},0)}
const _hubView=VIEWS.hub;
VIEWS.hub=function(root){_hubView(root);if(!hubOn()||!HS||hubRole()!=='admin')return;
 const panels=[...root.querySelectorAll(':scope > .panel')];const how=panels.find(p=>/নতুন কর্মী যোগ করবেন যেভাবে|How to add a new staff member/.test(p.textContent));
 const add=h('div',{class:'panel'},h('div',{class:'tbar'},h('h3',{class:'grow',style:'margin:0',text:T('কর্মী যোগ করুন')}),h('button',{type:'button',class:'btn',text:'+ কর্মী যোগ করুন',onclick:addStaffForm})),
  h('p',{class:'muted',style:'margin-bottom:0',text:'নতুন কর্মী সরাসরি এখান থেকে যোগ করুন। তার ভূমিকা আর প্রোফাইল এখনই ঠিক হয়ে যাবে।'}));
 const ac=panels.find(p=>/কর্মীদের অ্যাকাউন্ট ও ভূমিকা|Staff accounts and roles/.test(p.textContent));
 if(ac)ac.before(add);else root.append(add);
 if(how){const h3=how.querySelector('h3');if(h3)h3.textContent=T('অথবা অন্য উপায়ে');const ol=how.querySelector('ol');if(ol)ol.prepend(h('li',{text:T('কর্মী নিজে ওয়েবসাইটে অ্যাকাউন্ট খুলবেন, তারপর নিচের তালিকায় তার ভূমিকা বেছে দেবেন।')}))}};


/* ================= PIN lock ================= */
async function pinHash(p){const t='doa-pin:'+p;try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return [...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')}catch(e){let h1=5381;for(const ch of t)h1=((h1*33)^ch.charCodeAt(0))>>>0;return 'x'+h1.toString(16)}}
let lastAct=Date.now();['click','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{lastAct=Date.now()},{passive:true}));
function lockNow(){if(!S().pinHash)return;$('lock').hidden=false;$('lockPin').value='';$('lockErr').textContent='';setTimeout(()=>$('lockPin').focus(),50)}
async function tryUnlock(){const p=$('lockPin').value;if(await pinHash(p)===S().pinHash){$('lock').hidden=true;lastAct=Date.now()}else{$('lockErr').textContent='পিন মেলেনি';$('lockPin').value=''}}
$('lockGo').addEventListener('click',tryUnlock);$('lockPin').addEventListener('keydown',e=>{if(e.key==='Enter')tryUnlock()});
setInterval(()=>{const m=num(S().lockMin);if(S().pinHash&&m>0&&$('lock').hidden&&Date.now()-lastAct>m*60000)lockNow()},20000);
document.addEventListener('visibilitychange',()=>{const m=num(S().lockMin);if(document.visibilityState==='visible'&&S().pinHash&&m>0&&Date.now()-lastAct>m*60000)lockNow()});
function pinPanel(){const st=S();const box=h('div',{class:'panel'},h('h3',{text:'অ্যাপ লক (পিন)',style:'margin-top:0'}),
 h('p',{class:'muted',text:st.pinHash?'পিন চালু আছে। অ্যাপ খুললে পিন চাইবে।':'ফোন বা কম্পিউটার অন্য কেউ ব্যবহার করলে আপনার হিসাব যেন না দেখে, তাই একটা পিন দিতে পারেন। পিন শুধু এই ডিভাইসে থাকে।'}));
 const p1=h('input',{type:'password',inputMode:'numeric',placeholder:'নতুন পিন (৪-১২ সংখ্যা)',maxLength:12}),p2=h('input',{type:'password',inputMode:'numeric',placeholder:'আবার লিখুন',maxLength:12});
 const lm=h('select');[['0','শুধু অ্যাপ খোলার সময়'],['5','৫ মিনিট কিছু না করলে'],['15','১৫ মিনিট কিছু না করলে'],['60','১ ঘণ্টা কিছু না করলে']].forEach(([v,t])=>lm.append(h('option',{value:v,text:t})));lm.value=String(num(st.lockMin));
 lm.addEventListener('change',()=>{DB.settings.lockMin=num(lm.value);persist();toast('সেভ হয়েছে')});
 box.append(h('div',{class:'fg'},h('div',null,p1),h('div',null,p2),h('div',{class:'full'},h('label',{class:'l',text:'আবার কখন লক হবে'}),lm)),
  h('div',{class:'btns'},btn(st.pinHash?'পিন বদলান':'পিন চালু করুন',async()=>{if(!/^\d{4,12}$/.test(p1.value)){alert('৪ থেকে ১২ সংখ্যার পিন দিন।');return}if(p1.value!==p2.value){alert('দুইবার একই পিন লিখুন।');return}DB.settings.pinHash=await pinHash(p1.value);await persist();toast('পিন চালু হয়েছে। পিনটা মনে রাখবেন।');refresh()},''),
   st.pinHash?btn('পিন বন্ধ করুন',async()=>{const p=prompt('বর্তমান পিন লিখুন');if(p==null)return;if(await pinHash(p)!==S().pinHash){alert('পিন মেলেনি।');return}DB.settings.pinHash='';await persist();toast('পিন বন্ধ হয়েছে');refresh()},'bad'):null,st.pinHash?btn('এখনই লক করুন',lockNow):null),
  h('p',{class:'muted small',text:'পিন ভুলে গেলে: ব্রাউজারের এই সাইটের ডেটা মুছে অ্যাপ আবার খুলুন, তারপর Google Sheet বা ব্যাকআপ ফাইল থেকে তথ্য ফেরত আনুন।'}));return box}


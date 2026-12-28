/* ================= helpers ================= */
const $=id=>document.getElementById(id);
const BN_D='০১২৩৪৫৬৭৮৯';
const bnd=s=>String(s).replace(/[0-9]/g,d=>BN_D[d]);
const AR_D='٠١٢٣٤٥٦٧٨٩';
const ard=s=>String(s).replace(/[0-9]/g,d=>AR_D[d]);
const num=v=>{if(v===''||v==null)return 0;const n=Number(String(v).replace(/[০-৯]/g,d=>BN_D.indexOf(d)).replace(/,/g,''));return isFinite(n)?n:0};
const tk=n=>bnd(Math.round(n).toLocaleString('en-US'))+' ৳';
const pad=(n,w)=>String(n).padStart(w||3,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const nowIso=()=>new Date().toISOString();
function today(){const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1,2)+'-'+pad(d.getDate(),2)}
const MONTHS={en:['January','February','March','April','May','June','July','August','September','October','November','December'],
 bn:['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর']};
function fmtDate(v,l){if(!v)return '';const p=String(v).split('-').map(Number);if(p.length<3||!p[0])return String(v);const s=p[2]+' '+MONTHS[l||'bn'][p[1]-1]+' '+p[0];return (l||'bn')==='bn'?bnd(s):s}
const lines=s=>String(s||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const safeName=s=>String(s||'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,90);
function h(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
  if(k==='class')e.className=v;else if(k==='text')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(k==='style')e.style.cssText=v;else if(k in e&&k!=='list')e[k]=v;else e.setAttribute(k,v===true?'':v)}
 for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c instanceof Node?c:String(c))}return e}
function clear(e){while(e.firstChild)e.removeChild(e.firstChild);return e}
let toastT=0;function toast(s){const t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200)}
function confirmBox(msg){return window.confirm(msg)}


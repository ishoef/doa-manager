/* ================= dialog form builder ================= */
let dlgSubmit=null;
function closeDlg(){const d=$('dlg');if(d.open)d.close()}
$('dlgX').addEventListener('click',closeDlg);
$('dlgForm').addEventListener('submit',e=>{e.preventDefault()});
/* fields: {k,l,type,opts,full,help,ph,sec,min,step,rows} ; returns object of values */
function buildFields(fields,vals){const g=h('div',{class:'fg'});const refs={};
 fields.forEach(f=>{
  if(f.sec){g.append(h('div',{class:'sec',text:f.sec}));return}
  if(f.info){g.append(h('div',{class:'help',text:f.info}));return}
  if(f.node){g.append(h('div',{class:'full'},f.node));return}
  const id='f_'+f.k;let inp;const v=vals[f.k];
  if(f.type==='select'){inp=h('select',{id});(typeof f.opts==='function'?f.opts():f.opts).forEach(([ov,ot])=>inp.append(h('option',{value:ov,text:ot})));inp.value=v==null?'':v;if(inp.value!==String(v==null?'':v)&&inp.options.length)inp.selectedIndex=0}
  else if(f.type==='image'){const pv=h('img',{alt:'',style:'width:90px;height:110px;object-fit:cover;border-radius:10px;background:var(--surf2);display:block;margin-bottom:6px'});if(v)pv.src=v;
   const fi=h('input',{type:'file',accept:'image/*'});inp=h('div',{id});inp._val=v||'';
   fi.addEventListener('change',async()=>{const f0=fi.files[0];if(!f0)return;const d=await shrinkPhoto(await readFileURL(f0));if(d){inp._val=d;pv.src=d}fi.value=''});
   inp.append(pv,fi,h('button',{type:'button',class:'btn sm ghost',text:'ছবি সরান',onclick:()=>{inp._val='';pv.removeAttribute('src')}}))}
  else if(f.type==='textarea'){inp=h('textarea',{id,rows:f.rows||3,placeholder:f.ph||(window.phFor?phFor(f.k,'textarea',f.l):'')});inp.value=v==null?'':v}
  else if(f.type==='check'){inp=h('input',{type:'checkbox',id});inp.checked=!!v;const wrap=h('div',{class:f.full?'full':''},h('label',{class:'l',style:'display:flex;gap:8px;align-items:center;cursor:pointer;color:var(--ink)'},inp,f.l));g.append(wrap);refs[f.k]=inp;return}
  else if(f.type==='radio'){const box=h('div',{class:'opts',id});(f.opts).forEach(([ov,ot])=>{const r=h('input',{type:'radio',name:id,value:ov});r.checked=String(v==null?f.opts[0][0]:v)===String(ov);box.append(h('label',null,r,ot))});inp=box}
  else if(f.type==='checks'){const box=h('div',{class:'opts',id});const sel=Array.isArray(v)?v:[];(typeof f.opts==='function'?f.opts():f.opts).forEach(([ov,ot])=>{const c=h('input',{type:'checkbox',value:ov});c.checked=sel.includes(ov);box.append(h('label',null,c,ot))});if(!box.childNodes.length)box.append(h('span',{class:'muted small',text:f.none||'কিছু নেই'}));inp=box}
  else{inp=h('input',{type:f.type||'text',id,placeholder:f.ph||(window.phFor&&f.type!=='date'&&f.type!=='time'&&f.type!=='month'?phFor(f.k,f.type,f.l):'')});if(f.type==='number'){inp.min=f.min==null?'0':f.min;inp.step=f.step||'1';inp.inputMode='decimal'}if(f.list)inp.setAttribute('list',f.list);inp.value=v==null?'':v}
  refs[f.k]=inp;
  const cell=h('div',{class:f.full?'full':''},h('label',{class:'l',for:id,text:f.l}),inp,f.help?h('div',{class:'muted small',text:f.help}):null);
  g.append(cell)});
 return {node:g,refs}}
function readFields(fields,refs){const o={};fields.forEach(f=>{if(!f.k||!refs[f.k])return;const e=refs[f.k];
 if(f.type==='check')o[f.k]=e.checked;
 else if(f.type==='radio'){const r=e.querySelector('input:checked');o[f.k]=r?r.value:''}
 else if(f.type==='checks')o[f.k]=[...e.querySelectorAll('input:checked')].map(c=>c.value);
 else if(f.type==='number')o[f.k]=e.value===''?'':num(e.value);
 else if(f.type==='image')o[f.k]=e._val||'';
 else o[f.k]=e.value.trim()});return o}
function formDialog({title,fields,values,onSave,saveText,extraBtns,wide,onInput,before}){
 const d=$('dlg');d.classList.toggle('wide',!!wide);$('dlgTitle').textContent=title;const body=clear($('dlgBody')),foot=clear($('dlgFoot'));
 const {node,refs}=buildFields(fields,values||{});if(before)body.append(before);body.append(node);const err=h('div',{class:'err',role:'alert'});body.append(err);
 const api={refs,read:()=>readFields(fields,refs),err:s=>{err.textContent=s||''}};
 if(onInput){node.addEventListener('input',()=>onInput(api));node.addEventListener('change',()=>onInput(api));setTimeout(()=>onInput(api),0)}
 (extraBtns||[]).forEach(b=>foot.append(h('button',{type:'button',class:'btn '+(b.cls||'ghost'),text:b.t,onclick:()=>b.fn(api)})));
 foot.append(h('button',{type:'button',class:'btn ghost',text:'বাতিল',onclick:closeDlg}));
 if(onSave)foot.append(h('button',{type:'button',class:'btn',text:saveText||'সেভ করুন',onclick:async()=>{const r=await onSave(api.read(),api);if(r===true||r===undefined){closeDlg()}else if(typeof r==='string')api.err(r)}}));
 if(!d.open)d.showModal();const first=body.querySelector('input,select,textarea');if(first&&first.type!=='checkbox'&&first.type!=='radio')setTimeout(()=>first.focus(),30);return api}
function infoDialog(title,node,btns,wide){const d=$('dlg');d.classList.toggle('wide',!!wide);$('dlgTitle').textContent=title;const body=clear($('dlgBody')),foot=clear($('dlgFoot'));body.append(node);
 (btns||[]).forEach(b=>foot.append(h('button',{type:'button',class:'btn '+(b.cls||'ghost'),text:b.t,onclick:b.fn})));foot.append(h('button',{type:'button',class:'btn ghost',text:'বন্ধ করুন',onclick:closeDlg}));if(!d.open)d.showModal()}

/* table helper: cols [{t,v:(r)=>str|node,cls}] */
function table(cols,rows,emptyText){if(!rows.length)return h('div',{class:'tbl'},h('div',{class:'empty',text:emptyText||'এখনো কিছু নেই'}));
 const t=h('table');t.append(h('thead',null,h('tr',null,cols.map(c=>h('th',{class:c.cls||'',text:c.t})))));const tb=h('tbody');
 rows.forEach(r=>{const tr=h('tr');cols.forEach(c=>{const v=c.v(r);tr.append(h('td',{class:c.cls||''},v instanceof Node?v:(v==null?'':String(v))))});tb.append(tr)});t.append(tb);return h('div',{class:'tbl'},t)}
const btn=(t,fn,cls)=>h('button',{type:'button',class:'btn sm '+(cls||'ghost'),text:t,onclick:fn});
function stat(k,v,cls){return h('div',{class:'stat '+(cls||'')},h('div',{class:'k',text:k}),h('div',{class:'v',text:v}))}

/* file save */
let dl=null;if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>{dl=d}).catch(()=>{});
async function saveFile(blob,filename){
 if(dl){try{await dl.save({filename,data:blob});return 'saved'}catch(e){if(e&&e.code==='declined')return 'declined'}}
 const url=URL.createObjectURL(blob);const a=h('a',{href:url,download:filename});document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),8000);return 'saved'}
function csvBlob(rows){const _b=csvBlob0(rows);_b._rows=Array.isArray(rows)?rows.filter(r=>Array.isArray(r)&&r.some(v=>v!=null&&String(v).trim()!=='')).length:null;return _b}
function csvBlob0(rows){const esc=v=>{const s=v==null?'':String(v);return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};return new Blob(['\ufeff'+rows.map(r=>r.map(esc).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})}
function readFileText(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsText(f)})}
function readFileURL(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)})}
function shrinkImage(dataUrl,maxW,maxH){return new Promise(res=>{const im=new Image();im.onload=()=>{const k=Math.min(1,maxW/im.width,maxH/im.height);const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*k));cv.height=Math.max(1,Math.round(im.height*k));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/png'))};im.onerror=()=>res('');im.src=dataUrl})}

/* select option sources */
const batchOpts=(withAll)=>{const o=all('batches').sort((a,b)=>(b.level-a.level)||(b.batch-a.batch)).map(b=>[b.id,batchLabel(b)+(b.status?' ('+ST_BN[b.status]+')':'')]);return withAll?[['','সব ব্যাচ']].concat(o):o};
const PAYN={bkash:{en:'bKash',bn:'বিকাশ'},nagad:{en:'Nagad',bn:'নগদ'}};
function methodOpts(){const s=S();const mob=k=>{const ns=lines(s[k]);return ns.length?ns.map(n=>[k+':'+n,PAYN[k].bn+' — '+n]):[[k+':',PAYN[k].bn]]};
 return [['','— বেছে নিন —']].concat(mob('bkash'),mob('nagad'),lines(s.banks).map(b=>['bank:'+b,'ব্যাংক — '+b]),lines(s.others).map(b=>['other:'+b,b]))}
function methodText(v,l){if(!v)return '';const i=v.indexOf(':');if(i<0)return v;const k=v.slice(0,i),x=v.slice(i+1);
 if(k==='bkash'||k==='nagad')return PAYN[k][l||'bn']+(x?' ('+((l||'bn')==='bn'?bnd(x):x)+')':'');return x}
function methodGroup(v){if(!v)return 'অজানা';const k=v.split(':')[0];return k==='bkash'?'বিকাশ':k==='nagad'?'নগদ':k==='bank'?'ব্যাংক':methodText(v)}
const recvOpts=()=>{const r=lines(S().recvList);return (r.length?r:['']).map(n=>[n,n||'—'])};

function shrinkPhoto(dataUrl){return new Promise(res=>{const im=new Image();im.onload=()=>{const W=180,H=220;const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
 const k=Math.max(W/im.width,H/im.height);const w=im.width*k,hh=im.height*k;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,(W-w)/2,(H-hh)/2,w,hh);res(cv.toDataURL('image/jpeg',0.72))};im.onerror=()=>res('');im.src=dataUrl})}
function waNumber(m){let d=String(m||'').replace(/[০-৯]/g,x=>BN_D.indexOf(x)).replace(/\D/g,'');if(!d)return '';const cc=String(S().waCode||'88').replace(/\D/g,'');
 if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d=cc+d;return d}
function waLink(m,text){const n=waNumber(m);return n?'https://wa.me/'+n+'?text='+encodeURIComponent(text||''):''}
function openWa(m,text){const u=waLink(m,text);if(!u){alert('এই শিক্ষার্থীর মোবাইল নম্বর নেই।');return}window.open(u,'_blank','noopener')}
async function copyText(t){try{await navigator.clipboard.writeText(t);toast('কপি হয়েছে')}catch(e){const a=h('textarea',{style:'position:fixed;opacity:0'});a.value=t;document.body.append(a);a.select();try{document.execCommand('copy');toast('কপি হয়েছে')}catch(x){prompt('কপি করুন',t)}a.remove()}}
function msgTpls(){try{const a=JSON.parse(S().msgTpls||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function fillTpl(t,vars){return String(t||'').replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null&&vars[k]!==''?String(vars[k]):'')}
function gradeOf(p){if(p==null)return '';const sc=lines(S().gradeScale).map(l=>{const m=/^(\d+(?:\.\d+)?)\s+(.+)$/.exec(l);return m?[Number(m[1]),m[2]]:null}).filter(Boolean).sort((a,b)=>b[0]-a[0]);for(const [mn,g] of sc)if(p>=mn)return g;return ''}
async function shareOrSave(blob,filename){try{const f=new File([blob],filename,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:filename});return 'shared'}}catch(e){if(e&&e.name==='AbortError')return 'declined'}return saveFile(blob,filename)}
const canShareFiles=()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'x.png',{type:'image/png'})]}))}catch(e){return false}};


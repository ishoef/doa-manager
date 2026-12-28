/* ================= activity log (own page) ================= */
const logState={c:'',k:''};
VIEWS.log=function(root){clear(root);const KB={add:'যোগ',edit:'বদল',del:'মুছে ফেলা'};const all0=DB.log||[];
 const cs=h('select');[['','সব ধরনের তথ্য']].concat([...new Set(all0.map(x=>x.c))].map(c=>[c,COL_BN[c]||c])).forEach(([v,t])=>cs.append(h('option',{value:v,text:t})));cs.value=logState.c;
 const ks=h('select');[['','সব কাজ'],['add','যোগ'],['edit','বদল'],['del','মুছে ফেলা']].forEach(([v,t])=>ks.append(h('option',{value:v,text:t})));ks.value=logState.k;
 [cs,ks].forEach(x=>x.addEventListener('change',()=>{logState.c=cs.value;logState.k=ks.value;refresh()}));
 const rows=all0.filter(x=>(!logState.c||x.c===logState.c)&&(!logState.k||x.k===logState.k));
 root.append(h('div',{class:'tbar'},h('div',null,h('label',{text:'কোন তথ্য'}),cs),h('div',null,h('label',{text:'কী কাজ'}),ks),h('div',{class:'grow'}),
  btn('ডাউনলোড',()=>{const r=[['Time','Data','Action','Details']];rows.forEach(x=>r.push([x.t,COL_BN[x.c]||x.c,x.k,x.x]));dlTable(r,'DOA_Activity_Log_'+today()+'.csv')})));
 root.append(table([{t:'কখন',v:x=>h('span',{title:(x.t||'').replace('T',' ').slice(0,16),text:relTime(x.t)})},{t:'কী',v:x=>(COL_BN[x.c]||x.c)+' '+(KB[x.k]||'')},{t:'বিবরণ',v:x=>x.x}],rows,'এখনো কিছু নেই।'),
  h('p',{class:'muted small',text:'এই ডিভাইসে করা শেষ ৪০০টি কাজ এখানে থাকে। অন্য ডিভাইসের কাজ এখানে দেখায় না।'}))};


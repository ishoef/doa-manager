/* ================= reports & charts ================= */
function monthKeys(n,endYm){const out=[];const d=endYm?new Date(endYm+'-15T12:00'):new Date();d.setDate(15);for(let i=n-1;i>=0;i--){const x=new Date(d);x.setMonth(d.getMonth()-i);out.push(x.getFullYear()+'-'+pad(x.getMonth()+1,2))}return out}
function monthTotals(keys){const o={};keys.forEach(k=>o[k]={fee:0,oin:0,ex:0});
 all('payments').filter(p=>!p.noAcc).forEach(p=>{const k=(p.date||'').slice(0,7);if(o[k])o[k].fee+=num(p.amount)});
 all('ledger').forEach(x=>{const k=(x.date||'').slice(0,7);if(!o[k])return;if(x.type==='income')o[k].oin+=num(x.amount);else o[k].ex+=num(x.amount)});return o}
const NS='http://www.w3.org/2000/svg';
function sv(tag,attrs,...kids){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);kids.forEach(c=>e.append(c instanceof Node?c:String(c)));return e}
function barChart(labels,series,opts){opts=opts||{};const W=Math.max(560,labels.length*70),H=240,pl=56,pb=34,pt=14;const mx=Math.max(1,...series.flatMap(s=>s.v));const step=Math.pow(10,Math.floor(Math.log10(mx)));const top=Math.ceil(mx/step)*step;
 const g=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'chart',role:'img','aria-label':opts.label||'chart'});
 for(let i=0;i<=4;i++){const y=pt+(H-pt-pb)*(1-i/4);g.append(sv('line',{x1:pl,x2:W-8,y1:y,y2:y,stroke:'#e6dfd0','stroke-width':1}),sv('text',{x:pl-8,y:y+4,'text-anchor':'end','font-size':11,fill:'#6e7680'},bnd(Math.round(top*i/4).toLocaleString('en-US'))))}
 const gw=(W-pl-8)/labels.length,bw=Math.min(22,(gw-14)/series.length);
 labels.forEach((l,i)=>{const x0=pl+gw*i+(gw-bw*series.length)/2;series.forEach((s,j)=>{const v=s.v[i]||0;const hh=(H-pt-pb)*v/top;const r=sv('rect',{x:x0+j*bw,y:H-pb-hh,width:bw-3,height:Math.max(0,hh),rx:3,fill:s.c});r.append(sv('title',{},s.n+': '+bnd(Math.round(v).toLocaleString('en-US'))+' ৳'));g.append(r)});
  g.append(sv('text',{x:pl+gw*i+gw/2,y:H-12,'text-anchor':'middle','font-size':12,fill:'#5b6775'},l))});
 const lg=h('div',{style:'display:flex;gap:14px;flex-wrap:wrap;font-size:13px;margin-top:6px'},series.map(s=>h('span',{style:'display:flex;gap:6px;align-items:center'},h('i',{style:'width:12px;height:12px;border-radius:3px;display:inline-block;background:'+s.c}),s.n)));
 return h('div',null,h('div',{style:'overflow-x:auto'},g),lg)}
function monthChart(n){const ks=monthKeys(n);const o=monthTotals(ks);const lab=ks.map(k=>MONTHS.bn[Number(k.slice(5))-1].slice(0,3)+' '+bnd(k.slice(2,4)));
 return barChart(lab,[{n:'আয় (ফি + অন্যান্য)',c:'#1d7a46',v:ks.map(k=>o[k].fee+o[k].oin)},{n:'খরচ',c:'#94815f',v:ks.map(k=>o[k].ex)}],{label:'আয় ও খরচ'})}
const repState={year:''};
VIEWS.reports=function(root){clear(root);
 const years=[...new Set(all('payments').map(p=>(p.date||'').slice(0,4)).concat(all('ledger').map(x=>(x.date||'').slice(0,4)),[today().slice(0,4)]))].filter(Boolean).sort().reverse();
 if(!repState.year)repState.year=years[0];const ys=h('select');years.forEach(y=>ys.append(h('option',{value:y,text:bnd(y)})));ys.value=repState.year;ys.addEventListener('change',()=>{repState.year=ys.value;refresh()});
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('label',{text:'বছর'}),ys),btn('প্রিন্ট / PDF',()=>window.print(),''),btn('পুরো রিপোর্ট ডাউনলোড',()=>{const ks=monthKeys(12,repState.year+'-12');const o=monthTotals(ks);const rows=[['Month','Course fees','Other income','Expenses','Net']];ks.forEach(k=>rows.push([k,o[k].fee,o[k].oin,o[k].ex,o[k].fee+o[k].oin-o[k].ex]));dlTable(rows,'DOA_Report_'+repState.year+'.csv')})));
 const ks=monthKeys(12,repState.year+'-12');const o=monthTotals(ks);const T=ks.reduce((a,k)=>({fee:a.fee+o[k].fee,oin:a.oin+o[k].oin,ex:a.ex+o[k].ex}),{fee:0,oin:0,ex:0});
 root.append(h('div',{class:'statgrid'},stat('কোর্স ফি',tk(T.fee),'ok'),stat('অন্যান্য আয়',tk(T.oin)),stat('খরচ',tk(T.ex),'gold'),stat('নিট লাভ',tk(T.fee+T.oin-T.ex),'navy'),
  stat('নতুন শিক্ষার্থী',bnd(all('students').filter(s=>((s.joined||s.createdAt||'')+'').startsWith(repState.year)).length)),stat('নতুন জিজ্ঞাসা',bnd(all('leads').filter(l=>(l.createdAt||'').startsWith(repState.year)).length))));
 root.append(h('div',{class:'panel'},h('h3',{text:'মাসভিত্তিক আয় ও খরচ — '+bnd(repState.year),style:'margin-top:0'}),barChart(ks.map(k=>MONTHS.bn[Number(k.slice(5))-1].slice(0,3)),[{n:'কোর্স ফি',c:'#153151',v:ks.map(k=>o[k].fee)},{n:'অন্যান্য আয়',c:'#1d7a46',v:ks.map(k=>o[k].oin)},{n:'খরচ',c:'#94815f',v:ks.map(k=>o[k].ex)}]),
  table([{t:'মাস',v:k=>MONTHS.bn[Number(k.slice(5))-1]},{t:'কোর্স ফি',cls:'n',v:k=>tk(o[k].fee)},{t:'অন্যান্য আয়',cls:'n',v:k=>tk(o[k].oin)},{t:'খরচ',cls:'n',v:k=>tk(o[k].ex)},{t:'নিট',cls:'n',v:k=>h('b',{style:o[k].fee+o[k].oin-o[k].ex<0?'color:var(--bad)':'',text:tk(o[k].fee+o[k].oin-o[k].ex)})}],ks)));
 const g=h('div',{class:'grid2'});root.append(g);
 g.append(h('div',{class:'panel'},h('h3',{text:'ব্যাচভিত্তিক অবস্থা',style:'margin-top:0'}),table([{t:'ব্যাচ',v:b=>batchName(b)},{t:'শিক্ষার্থী',cls:'n',v:b=>bnd(enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').length)},
  {t:'গড় হাজিরা',cls:'n',v:b=>{const v=enrollsOfBatch(b.id).filter(e=>e.status!=='dropped').map(e=>attSummary(e).pct).filter(p=>p!=null);return v.length?bnd(Math.round(v.reduce((a,c)=>a+c,0)/v.length))+'%':'—'}},
  {t:'গড় ফলাফল',cls:'n',v:b=>{const v=enrollsOfBatch(b.id).map(e=>resultOf(e).pct).filter(p=>p!=null);return v.length?bnd(Math.round(v.reduce((a,c)=>a+c,0)/v.length))+'%':'—'}},
  {t:'আদায়',cls:'n',v:b=>tk(sumB(b,'paid'))},{t:'বাকি',cls:'n',v:b=>tk(sumB(b,'due'))}],all('batches').sort((a,b)=>(b.level-a.level)||(b.batch-a.batch)))));
 const src={};all('leads').forEach(l=>{const k=l.source||'অন্যান্য';src[k]=src[k]||{n:0,a:0};src[k].n++;if(l.status==='admitted')src[k].a++});
 const meth={};all('payments').filter(p=>!p.noAcc&&(p.date||'').startsWith(repState.year)).forEach(p=>{const k=methodGroup(p.method);meth[k]=(meth[k]||0)+num(p.amount)});
 const cat={};all('ledger').filter(x=>x.type==='expense'&&(x.date||'').startsWith(repState.year)).forEach(x=>{const k=x.cat||'অন্যান্য';cat[k]=(cat[k]||0)+num(x.amount)});
 g.append(h('div',null,h('div',{class:'panel'},h('h3',{text:'ভর্তি জিজ্ঞাসা কোথা থেকে আসে',style:'margin-top:0'}),table([{t:'উৎস',v:r=>r[0]},{t:'জিজ্ঞাসা',cls:'n',v:r=>bnd(r[1].n)},{t:'ভর্তি',cls:'n',v:r=>bnd(r[1].a)}],Object.entries(src).sort((a,b)=>b[1].n-a[1].n),'এখনো কোনো জিজ্ঞাসা নেই।')),
  h('div',{class:'panel'},h('h3',{text:'ফি কোন মাধ্যমে এসেছে',style:'margin-top:0'}),table([{t:'মাধ্যম',v:r=>r[0]},{t:'টাকা',cls:'n',v:r=>tk(r[1])}],Object.entries(meth).sort((a,b)=>b[1]-a[1]),'—')),
  h('div',{class:'panel'},h('h3',{text:'খরচ কোন খাতে',style:'margin-top:0'}),table([{t:'খাত',v:r=>r[0]},{t:'টাকা',cls:'n',v:r=>tk(r[1])}],Object.entries(cat).sort((a,b)=>b[1]-a[1]),'—'))));
};


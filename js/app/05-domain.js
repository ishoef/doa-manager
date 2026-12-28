/* ================= domain ================= */
const courseOf=b=>b?get('courses',b.courseId):null;
const batchName=b=>b?((b.titleBn||b.titleEn||'ব্যাচ')):'—';
function batchLabel(b){if(!b)return '—';const c=courseOf(b);return batchName(b)+(c&&c.shortBn?' — '+c.shortBn:'')}
const studentOf=e=>e?get('students',e.studentId):null;
const enrollsOfBatch=bid=>all('enrollments').filter(e=>e.batchId===bid);
const enrollsOfStudent=sid=>all('enrollments').filter(e=>e.studentId===sid);
const paymentsOf=eid=>all('payments').filter(p=>p.enrollmentId===eid).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.createdAt||'').localeCompare(b.createdAt||''));
function feeCalc(e){const b=get('batches',e.batchId)||{};const fee=num(b.fee);const pct=Math.min(100,Math.max(0,num(b.halfPct==null?50:b.halfPct)));
 const sch0=e.sc==='full'?fee:e.sc==='half'?Math.round(fee*pct/100):0;
 const ds0=(b.discounts||[]).filter(d=>(e.disc||[]).includes(d.id)&&num(d.amt)>0).map(d=>({en:d.en,bn:d.bn,amt:num(d.amt)}));
 if(num(e.extraAmt)>0)ds0.push({en:e.extraEn||'Special discount',bn:e.extraBn||'বিশেষ ছাড়',amt:num(e.extraAmt)});
 // cash-out charge: per 1000 Taka of what is actually payable, rounded up to the next 5 Taka; never named on the receipt
 const rate=num(b.cashout),ch=rate>0&&!e.noCharge;const R=x=>ch?Math.max(0,Math.ceil(Math.max(0,x)*(1000+rate)/1000/5-1e-9)*5):Math.max(0,x);
 let base=fee;const feeC=R(fee);let prev=feeC;base-=sch0;const sch=ch?prev-R(base):sch0;prev=R(base);
 const ds=ds0.map(x=>{base-=x.amt;const now=R(base);const amt=ch?prev-now:x.amt;prev=now;return Object.assign({},x,{amt})});
 const payable=R(base);
 const paid=paymentsOf(e.id).reduce((a,p)=>a+num(p.amount),0);
 return {fee:feeC,sch,sc:e.sc||'none',ds,payable,paid,due:Math.max(0,payable-paid),extra:Math.max(0,paid-payable),charge:ch?payable-Math.max(0,fee-sch0-ds0.reduce((a,x)=>a+x.amt,0)):0}}
const SC_BN={none:'নেই',half:'অর্ধেক',full:'সম্পূর্ণ (SCLP)'};
const ST_BN={upcoming:'শুরু হয়নি',open:'ভর্তি চলছে',running:'চলছে',completed:'শেষ',cancelled:'বাতিল'};
const EST_BN={active:'চলছে',completed:'শেষ করেছে',dropped:'বাদ দিয়েছে'};
function scorePct(e,b){if(e.marks===''||e.marks==null)return null;const t=num(b&&b.examTotal)||100;const p=num(e.marks)*100/t;return Math.round(p*100)/100}
const pctText=p=>p==null?'':(Number.isInteger(p)?String(p):p.toFixed(2))+'%';


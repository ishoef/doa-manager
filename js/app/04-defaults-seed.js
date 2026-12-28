/* ================= defaults & seed ================= */
function defaultSettings(){return {
 academyEn:'Ad-Dirasah Online Academy (DOA)',academyBn:'আদ-দিরাসাহ অনলাইন একাডেমি',academyAr:'أكاديمية الدراسة أونلاين',
 rcFooter:'Ad-Dirasah Online Academy  |  DOA',p:'#153151',a:'#94815f',logo:'',certLogo:'',
 dirNameEn:'Ustaz Ismail Nayef',dirNameBn:'উস্তায ইসমাঈল নায়েফ',dirNameAr:'الأستاذ إسماعيل نائف',
 dirTitleEn:'Director, Ad-Dirasah Online Academy',dirTitleBn:'পরিচালক, আদ-দিরাসাহ অনলাইন একাডেমি',dirTitleAr:'مدير الأكاديمية',
 certDirLine:'Director, Ad-Dirasah Online Academy (DOA)',
 sig:'',sigOnCert:true,sigOnReceipt:false,
 n1En:'Please keep this receipt for your records.',n1Bn:'অনুগ্রহ করে রিসিপ্টটি সংরক্ষণ করুন।',
 n2En:'JazakAllahu khairan for joining the course.',n2Bn:'কোর্সে যুক্ত হওয়ার জন্য জাযাকাল্লাহু খাইরান।',
 cgEn:'This receipt is computer-generated and is valid without a signature.',cgBn:'এটি কম্পিউটারে তৈরি রিসিপ্ট, স্বাক্ষর ছাড়াই বৈধ।',
 bkash:'',nagad:'',banks:'City Bank PLC\nIslami Bank PLC\nBRAC Bank PLC',others:'Cash',recvList:'Ustaz Ismail Nayef',
 studentPrefix:'DOA-',nextStudent:1,
 expCats:'শিক্ষক সম্মানী\nটিউটর সম্মানী (প্রাইভেট)\nবেতন\nঅগ্রিম বেতন\nবিজ্ঞাপন / বুস্ট\nব্যাংক / গেটওয়ে চার্জ\nসফটওয়্যার ও সাবস্ক্রিপশন\nইন্টারনেট\nডিজাইন\nবই ও উপকরণ\nঅন্যান্য',
 incCats:'বই বিক্রি\nস্পন্সরশিপ\nঅন্যান্য',
 tDeductAbsent:true,tMinAtt:75,tRcPrefix:'DOA-PT-',tGatewayFee:0,tPolicy:'অন্তত ১২ ঘণ্টা আগে জানালে ক্লাস পিছানো যাবে। না জানিয়ে অনুপস্থিত থাকলে ক্লাসটি গণনা হবে। টিউটর অনুপস্থিত থাকলে মেকআপ ক্লাস দেওয়া হবে।',leavePerYear:14,payLocked:'',openBal:'',rcUniversal:true,cashoutPer1000:20,rcPrefix:'DOA-',rcNext:1,mcPrefix:'DOA-MC-',
 syncUrl:'',syncKey:'',syncAutoOn:false,pinHash:'',lockMin:0,
 waCode:'88',cardFoot:'Ad-Dirasah Online Academy (DOA)',gradeScale:'80 A+\n70 A\n60 A-\n50 B\n40 C\n33 D\n0 F',
 msgTpls:JSON.stringify([
  {n:'বকেয়া ফি রিমাইন্ডার',t:'আসসালামু আলাইকুম {name}।\n{batch} কোর্সে আপনার বকেয়া {due} টাকা। {duedate} পরিশোধ করার অনুরোধ রইল। জাযাকাল্লাহু খাইরান।\n— {academy}'},
  {n:'ক্লাস রিমাইন্ডার',t:'আসসালামু আলাইকুম {name}।\nআজ {time}-এ {batch} এর দারস হবে ইনশাআল্লাহ। সময়মতো যুক্ত হওয়ার অনুরোধ রইল।\n— {academy}'},
  {n:'অনুপস্থিতি',t:'আসসালামু আলাইকুম {name}।\nগত দারসে আপনাকে পাইনি। সব ঠিক আছে তো? রেকর্ড দেখে পড়াটা পুষিয়ে নেওয়ার অনুরোধ রইল।\n— {academy}'},
  {n:'পেমেন্ট পেয়েছি',t:'আসসালামু আলাইকুম {name}।\n{batch} কোর্সের ফি পেয়েছি, জাযাকাল্লাহু খাইরান। আপনার বাকি এখন {due} টাকা।\n— {academy}'},
  {n:'ফলাফল',t:'আসসালামু আলাইকুম {name}।\n{batch} এর পরীক্ষায় আপনার ফলাফল: {result}। মাশাআল্লাহ, এগিয়ে চলুন।\n— {academy}'}]),
 updatedAt:''}}
const AR_LEVEL=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر'];
const AR_BATCH=['','الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة'];
function batchDefaults(course,l,b){l=Number(l)||1;b=Number(b)||1;const st=S();
 const lvAr='المستوى '+(AR_LEVEL[l]||ard(l)),btAr='الدفعة '+(AR_BATCH[b]||ard(b));
 return {titleEn:'Level '+l+' · Batch '+b,titleBn:'লেভেল-'+bnd(l)+' · ব্যাচ-'+bnd(b),
  receiptPrefix:'DOA-L'+l+'B'+b+'-',certPrefix:'DOA-L'+l+'-B'+b+'-',
  certLevelAr:lvAr,
  certBodyEn:['for successfully completing Level '+l+' (Batch '+b+')','of the '+((course&&course.nameEn)||'course'),'at '+st.academyEn+' and','passing its final examination.'].join('\n'),
  certBodyAr:['وذلك لإتمام '+lvAr+' ('+btAr+')','من '+((course&&course.nameAr)||'الدورة'),'في '+st.academyAr+' (DOA)،','والنجاح في الاختبار النهائي.'].join('\n')}}
const SEED_TS='2026-01-01T00:00:00.000Z';
function seed(){const T=SEED_TS;
 const c={id:'seed_course_bta',nameEn:'Basic to Advanced Arabic Language Course',nameBn:'বেসিক টু এডভ্যান্স আরবি ভাষা শিক্ষা কোর্স',nameAr:'دورة اللغة العربية من الأساسي إلى المتقدم',shortEn:'Basic to Advanced Arabic',shortBn:'বেসিক টু এডভ্যান্স আরবি',createdAt:T,updatedAt:T};
 DB.courses.push(c);
 const b2=Object.assign({id:'seed_b_l2b1',courseId:c.id,level:2,batch:1,status:'upcoming',fee:4000,halfPct:50,
  cashout:20,discounts:[{id:'seed_d_l2b1_once',en:'Discount — full payment at once',bn:'ছাড় — এককালীন পরিশোধ',amt:300},{id:'seed_d_l2b1_first20',en:'Discount — first 20 students',bn:'ছাড় — প্রথম ২০ জন',amt:200}],
  startEn:'1 January 2027',startBn:'১ জানুয়ারি ২০২৭',timeEn:'9:00 – 10:00 PM',timeBn:'রাত ৯:০০ – ১০:০০',insEn:S().dirNameEn,insBn:S().dirNameBn,
  nextReceipt:1,nextCert:1,examTotal:150,passPct:70,certDate:'',createdAt:T,updatedAt:T},batchDefaults(c,2,1));
 const b1=Object.assign({id:'seed_b_l1b3',courseId:c.id,level:1,batch:3,status:'completed',fee:0,halfPct:50,discounts:[],
  startEn:'',startBn:'',timeEn:'',timeBn:'',insEn:S().dirNameEn,insBn:S().dirNameBn,
  nextReceipt:1,nextCert:22,examTotal:150,passPct:70,certDate:'2026-12-19',note:'ফি ও পেমেন্টের তথ্য এখানে লেখা হয়নি। সার্টিফিকেট নম্বর ০০৮ থেকে ০২১ দেওয়া হয়েছে।',createdAt:T,updatedAt:T},batchDefaults(c,1,3));
 DB.batches.push(b1,b2);
 (SEED_L1B3||[]).forEach((r,i)=>{const st={id:'seed_st_l1b3_'+(i+1),sid:S().studentPrefix+pad(S().nextStudent++,4),nameEn:r.n,nameAr:r.na,fatherEn:r.f,fatherAr:r.fa,nameBn:'',mobile:'',email:'',gender:'',address:'',note:'',joined:'',createdAt:T,updatedAt:T};
  DB.students.push(st);
  DB.enrollments.push({id:'seed_en_l1b3_'+(i+1),studentId:st.id,batchId:b1.id,date:'',sc:'none',disc:[],extraAmt:0,extraEn:'',extraBn:'',status:'completed',marks:r.m,certNo:b1.certPrefix+pad(8+i),certDate:'2026-12-19',createdAt:T,updatedAt:T})});
 DB.settings.updatedAt=T;DB.meta.onlySeed=true;
}

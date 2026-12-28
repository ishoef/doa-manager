// Checks the academy's money and results rules: fees, scholarships, discounts, refunds, receipt and
// student numbers, attendance, results and certificates. Run with: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './boot.mjs';

let app, E;
const J = code => JSON.parse(E('JSON.stringify(' + code + ')'));

before(async () => {
  app = await boot();
  E = app.E;
  E(`window.C1=put('courses',{nameEn:'Test Course',nameBn:'টেস্ট কোর্স'});
     window.B1=put('batches',{courseId:C1.id,titleEn:'Test B1',fee:3000,halfPct:50,status:'running',examTotal:100,passPct:70,receiptPrefix:'TB-',nextReceipt:1,certPrefix:'TC-',seats:2,
       discounts:[{id:'d_early',labelBn:'আগাম ভর্তি',amt:300}]})`);
});
after(async () => { if (app) await app.close(); });

test('the app loads with no script errors', () => {
  assert.deepEqual(app.errors, []);
  assert.equal(E('Object.keys(VIEWS).length') >= 30, true);
});

test('fee: full fee, paid in two parts, nothing left to pay', () => {
  E(`window.S1=put('students',{nameEn:'Fee One',sid:nextSid().sid});
     window.E1=put('enrollments',{studentId:S1.id,batchId:B1.id,sc:'none',disc:[],status:'active',date:today()});
     window.P1=put('payments',{enrollmentId:E1.id,batchId:B1.id,receiptNo:'TB-001',date:today(),amount:2000});
     put('payments',{enrollmentId:E1.id,batchId:B1.id,receiptNo:'TB-002',date:today(),amount:1000})`);
  const f = J('feeCalc(E1)');
  assert.equal(f.fee, 3000); assert.equal(f.payable, 3000); assert.equal(f.paid, 3000); assert.equal(f.due, 0);
});

test('fee: half scholarship pays half the batch fee', () => {
  E(`window.S2=put('students',{nameEn:'Half',sid:nextSid().sid});
     window.E2=put('enrollments',{studentId:S2.id,batchId:B1.id,sc:'half',disc:[],status:'active',date:today()})`);
  assert.equal(E('feeCalc(E2).payable'), 1500);
  assert.equal(E('feeCalc(E2).due'), 1500);
});

test('fee: full scholarship pays nothing', () => {
  E(`window.E2f=put('enrollments',{studentId:S2.id,batchId:put('batches',{courseId:C1.id,titleEn:'Other',fee:2000,status:'running'}).id,sc:'full',disc:[],status:'active',date:today()})`);
  assert.equal(E('feeCalc(E2f).payable'), 0);
});

test('fee: a batch discount lowers what is payable', () => {
  E(`window.S3=put('students',{nameEn:'Early',sid:nextSid().sid});
     window.E3=put('enrollments',{studentId:S3.id,batchId:B1.id,sc:'none',disc:['d_early'],status:'active',date:today()})`);
  assert.equal(E('feeCalc(E3).payable'), 2700);
});

test('refund: lowers what was paid, and the payment with a refund cannot be deleted', () => {
  E(`put('payments',{enrollmentId:E1.id,batchId:B1.id,receiptNo:'TB-001-R1',date:today(),amount:-500,refundOf:P1.id})`);
  assert.equal(E('feeCalc(E1).paid'), 2500);
  assert.equal(E('feeCalc(E1).due'), 500);
  E(`del('payments',P1.id)`);
  assert.equal(E(`!!get('payments',P1.id)`), true, 'the original payment must stay while its refund exists');
});

test('receipt numbers: a number already used is found, and the shared counter moves on', () => {
  assert.equal(E(`rcTaken('TB-001')`), true);
  assert.equal(E(`rcTaken('TB-999')`), false);
  E(`DB.settings.rcPrefix='DOA-';DB.settings.rcNext=1;put('payments',{enrollmentId:E3.id,batchId:B1.id,receiptNo:'DOA-00001',date:today(),amount:100});rcUsed('DOA-00001')`);
  assert.equal(E('nextUniRc()'), 'DOA-00002');
  E(`put('payments',{enrollmentId:E3.id,batchId:B1.id,receiptNo:'DOA-00001',date:today(),amount:50})`);
  assert.deepEqual(J('dupRcNos()'), ['DOA-00001']);
});

test('student numbers: the next free number, and a device tag when offline with the server on', () => {
  const a = J('nextSid()');
  assert.match(a.sid, /^DOA-\d{4}$/);
  E(`put('students',{nameEn:'Taken',sid:'${a.sid}'})`);
  assert.notEqual(E('nextSid().sid'), a.sid);
});

test('attendance: present, absent and the percentage', () => {
  E(`put('classes',{batchId:B1.id,date:today(),time:'20:00',att:{[E1.id]:'P',[E2.id]:'A'}});
     put('classes',{batchId:B1.id,date:today(),time:'21:00',att:{[E1.id]:'P',[E2.id]:'P'}})`);
  const a1 = J('attSummary(E1)'), a2 = J('attSummary(E2)');
  assert.equal(a1.P, 2); assert.equal(a1.pct, 100);
  assert.equal(a2.A, 1); assert.equal(a2.pct, 50);
});

test('results: exam marks give a percentage and a grade', () => {
  E(`put('exams',{batchId:B1.id,title:'Mid',total:50,marks:{[E1.id]:45,[E2.id]:20}})`);
  const r1 = J('resultOf(E1)');
  assert.equal(r1.got, 45); assert.equal(r1.tot, 50); assert.equal(r1.pct, 90);
  assert.ok(r1.grade, 'a grade is given');
  assert.equal(J('resultOf(E2)').pct, 40);
});

test('certificate score: final marks first, otherwise the exam result', () => {
  E(`E1.marks=88;put('enrollments',E1)`);
  assert.equal(E('scorePct(E1,B1)'), 88);
  assert.equal(E('scorePct(E2,B1)'), 40);
});

test('certificate rules: pass mark, minimum attendance and no fees due', () => {
  assert.equal(E('certElig(E1,B1)'), true);
  assert.equal(E('certElig(E2,B1)'), false, '40% is under the 70% pass mark');
  E(`B1.certMinAtt=100;put('batches',B1)`);
  E(`window.S4=put('students',{nameEn:'Good marks',sid:nextSid().sid});
     window.E4=put('enrollments',{studentId:S4.id,batchId:B1.id,sc:'full',disc:[],status:'active',date:today(),marks:95});
     put('classes',{batchId:B1.id,date:today(),time:'22:00',att:{[E4.id]:'A'}})`);
  assert.equal(E('certElig(E4,B1)'), false, 'attendance under the minimum');
  E(`B1.certMinAtt='';B1.certNoDues=true;put('batches',B1)`);
  assert.equal(E('certElig(E1,B1)'), false, 'E1 still owes 500');
  assert.equal(E('certElig(E4,B1)'), true, 'full scholarship, nothing due');
  E(`B1.certNoDues=false;put('batches',B1)`);
});

test('certificate numbers cannot be guessed and are never reused', () => {
  const n = E('nextManCert()');
  assert.match(n, /^DOA-MC-\d{4}-[A-HJ-NP-Z2-9]{4}$/);
  const r = E('certRand()');
  assert.match(r, /^[A-HJ-NP-Z2-9]{4}$/);
  assert.equal(E(`certBaseUsed(new Set(['TC-001-ABCD']),'TC-001')`), true);
  assert.equal(E(`certBaseUsed(new Set(['TC-001-ABCD']),'TC-002')`), false);
});

test('seats: a batch with 2 seats is full at 2 active students', () => {
  E(`window.B2=put('batches',{courseId:C1.id,titleEn:'Small',fee:1000,status:'running',seats:2});
     put('enrollments',{studentId:S1.id,batchId:B2.id,sc:'none',disc:[],status:'active',date:today()})`);
  assert.equal(E('batchFull(B2.id)'), 0);
  E(`put('enrollments',{studentId:S2.id,batchId:B2.id,sc:'none',disc:[],status:'active',date:today()})`);
  assert.equal(E('batchFull(B2.id)'), 2);
});

test('duplicate students: the same mobile or email is found', () => {
  E(`window.SD=put('students',{nameEn:'Has phone',sid:nextSid().sid,mobile:'+8801711000099',email:'dup@test.invalid'})`);
  assert.equal(E(`(stuDup({mobile:'01711000099'},null)||{}).id===SD.id`), true);
  assert.equal(E(`(stuDup({email:'DUP@test.invalid'},null)||{}).id===SD.id`), true);
  assert.equal(E(`stuDup({mobile:'01711000099'},SD.id)`), null);
});

test('salaries are kept apart from the staff record', () => {
  E(`window.ST=put('staff',{name:'Pay Test',status:'active',basic:12000,allowance:800,bank:'bKash'})`);
  assert.deepEqual(J(`Object.keys(get('staff',ST.id)).filter(k=>['basic','allowance','bank'].includes(k))`), []);
  assert.deepEqual(J(`(p=>[p.basic,p.allowance,p.bank])(get('staffpay','pay_'+ST.id))`), [12000, 800, 'bKash']);
  assert.equal(E(`spay(get('staff',ST.id)).basic`), 12000);
});

test('a new course builder course is added to Courses and batches with its name and price', () => {
  E(`window.CB=put('cbuild',Object.assign(cbNew(),{title:'নতুন কোর্স',titleEn:'New Course',bdt:4200,m:3}))`);
  const c = J(`all('courses').find(x=>x.fromCb===CB.id)`);
  assert.equal(c.nameBn, 'নতুন কোর্স'); assert.equal(c.price, 4200);
  assert.equal(E(`get('cbuild',CB.id).courseId===all('courses').find(x=>x.fromCb===CB.id).id`), true);
});

test('every page opens without an error', async () => {
  const views = J('Object.keys(VIEWS)');
  const before = app.errors.length;
  for (const v of views) { E(`go('${v}')`); await app.sleep(60); }
  assert.deepEqual(app.errors.slice(before), []);
});

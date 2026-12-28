/* ================= welcome / congratulations card on enrollment ================= */
const WW=1080,WH=1080;
async function welcomeData(e){const s=studentOf(e)||{},b=get('batches',e.batchId)||{},c=courseOf(b)||{},st=S();
 if(document.fonts){await Promise.all(['800 40px "Anek Bangla"','600 30px Inter','800 30px Inter','600 30px "Hind Siliguri"','700 30px "Hind Siliguri"','400 30px Amiri','700 30px Amiri'].map(f=>document.fonts.load(f,'Aa অ ع')));}
 const logo=await loadImg(st.certLogo||ASSET.certLogo),photo=s.photo?await loadImg(s.photo):null;
 return {s,b,c,st,logo,photo,P:st.p||'#153151',A:st.a||'#94815f',G:'#c9b27c',name:s.nameEn||s.nameBn||'',
  acEn:(st.academyEn||'').replace(/\s*\(DOA\)\s*/,''),acBn:st.academyBn||'',
  courseBn:c.nameBn||c.nameEn||'',courseEn:c.nameEn||'',batchBn:b.titleBn||batchName(b)||'',batchEn:b.titleEn||'',
  start:b.startBn||(b.startDate?fmtDate(b.startDate):''),time:b.timeBn||'',sid:s.sid||''}}
function wcFit(x,t,max,min,W,weight,fam){let fs=max;x.font=weight+' '+fs+'px '+fam;while(fs>min&&x.measureText(t).width>W){fs-=2;x.font=weight+' '+fs+'px '+fam}return fs}
function wcC(x,t,cx,y,font,col){x.font=font;x.fillStyle=col;x.textAlign='center';x.fillText(t,cx,y);x.textAlign='left'}
async function drawWelcome(cv,e){const d=await welcomeData(e);cv.width=WW;cv.height=WH;const x=cv.getContext('2d');const cx=WW/2;
 x.fillStyle='#fbf7ee';x.fillRect(0,0,WW,WH);idPattern(x,0,430,WW,WH-430,'rgba(148,129,95,.07)',80);
 // header with arch
 const g=x.createLinearGradient(0,0,0,480);g.addColorStop(0,'#0c1f35');g.addColorStop(1,d.P);x.fillStyle=g;
 x.beginPath();x.moveTo(0,0);x.lineTo(WW,0);x.lineTo(WW,390);x.quadraticCurveTo(cx,530,0,390);x.closePath();x.fill();
 idPattern(x,0,0,WW,480,'rgba(255,255,255,.045)',72);
 x.strokeStyle=d.G;x.lineWidth=6;x.beginPath();x.moveTo(WW,408);x.quadraticCurveTo(cx,548,0,408);x.stroke();
 // gold stars like confetti
 [[120,110,14],[200,240,9],[90,320,7],[960,100,14],[880,230,9],[990,330,7],[300,70,6],[780,70,6]].forEach(([sx,sy,r])=>{x.fillStyle='rgba(201,178,124,.85)';idStar(x,sx,sy,r);x.fill()});
 idLogo(x,d,cx-42,26,84,'#fff');
 wcC(x,d.acEn,cx,148,'800 29px Inter','#fff');wcC(x,d.acBn,cx,184,'600 24px "Hind Siliguri"','#e2d6bd');
 x.direction='rtl';wcC(x,'مبارك',cx,262,'700 68px Amiri',d.G);x.direction='ltr';
 x.save();x.font='800 46px Inter';if('letterSpacing' in x)x.letterSpacing='6px';x.fillStyle='#fff';x.textAlign='center';x.fillText('CONGRATULATIONS',cx,326);x.restore();
 // photo
 const R=108,py=470;x.beginPath();x.arc(cx,py,R+14,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(cx,py,R+7,0,Math.PI*2);x.fillStyle=d.G;x.fill();
 idPhoto(x,d,()=>{x.beginPath();x.arc(cx,py,R,0,Math.PI*2)},cx-R,py-R,2*R,2*R,d.P,76);
 // name
 let fs=wcFit(x,d.name,54,30,WW-120,'800','Inter');wcC(x,d.name,cx,648,'800 '+fs+'px Inter',d.P);
 let y=648;if(d.s.nameAr){x.direction='rtl';wcC(x,d.s.nameAr,cx,692,'400 36px Amiri',d.A);x.direction='ltr';y=692}
 wcC(x,'অভিনন্দন! আপনি ভর্তি হয়েছেন',cx,y+46,'600 27px "Hind Siliguri"','#5c6470');
 // course box
 const bw=WW-180,bx=90,by=y+68,bh=120;x.fillStyle=d.P;rr(x,bx,by,bw,bh,22);x.fill();x.strokeStyle=d.G;x.lineWidth=3;rr(x,bx+8,by+8,bw-16,bh-16,16);x.stroke();
 fs=wcFit(x,d.courseBn,40,24,bw-60,'800','"Anek Bangla"');wcC(x,d.courseBn,cx,by+56,'800 '+fs+'px "Anek Bangla"','#fff');
 const sub=[d.batchBn,d.courseEn&&d.courseEn!==d.courseBn?d.courseEn:''].filter(Boolean).join('  ·  ');
 if(sub){fs=wcFit(x,sub,24,16,bw-60,'600','"Hind Siliguri"');wcC(x,sub,cx,by+94,'600 '+fs+'px "Hind Siliguri"',d.G)}
 // chips
 const chips=[['ক্লাস শুরু',d.start],['ক্লাসের সময়',d.time],['স্টুডেন্ট আইডি',d.sid]].filter(r=>r[1]);
 if(chips.length){const gap=18,cw=(bw-gap*(chips.length-1))/chips.length,cy=by+bh+18;chips.forEach((r,i)=>{const X=bx+i*(cw+gap);x.fillStyle='#fff';rr(x,X,cy,cw,72,14);x.fill();x.strokeStyle='rgba(148,129,95,.35)';x.lineWidth=1.5;rr(x,X,cy,cw,72,14);x.stroke();
  wcC(x,r[0],X+cw/2,cy+27,'600 18px "Hind Siliguri"',d.A);const f2=wcFit(x,String(r[1]),24,15,cw-20,'700','"Hind Siliguri"');wcC(x,String(r[1]),X+cw/2,cy+57,'700 '+f2+'px "Hind Siliguri"',d.P)})}
 // footer
 x.fillStyle=d.P;x.fillRect(0,WH-64,WW,64);x.fillStyle=d.G;x.fillRect(0,WH-69,WW,5);
 wcC(x,'DOA পরিবারে আপনাকে স্বাগতম  ·  Welcome to the DOA family',cx,WH-23,'600 24px "Hind Siliguri"','#fff');return cv}
function welcomeText(e){const s=studentOf(e)||{},b=get('batches',e.batchId)||{},c=courseOf(b)||{};
 return 'আসসালামু আলাইকুম '+(s.nameBn||s.nameEn||'')+'।\nঅভিনন্দন! আপনি '+(S().academyBn||'আমাদের একাডেমি')+'র '+(()=>{const n=c.nameBn||c.nameEn||'';return /কোর্স$/.test(n)?n+'ে':n+' কোর্সে'})()+(b.titleBn||batchName(b)?' ('+(b.titleBn||batchName(b))+')':'')+' ভর্তি হয়েছেন।'+(b.startBn?'\nক্লাস শুরু: '+b.startBn:'')+(b.timeBn?'\nক্লাসের সময়: '+b.timeBn:'')+(s.sid?'\nআপনার স্টুডেন্ট আইডি: '+s.sid:'')+'\nDOA পরিবারে আপনাকে স্বাগতম।'}
function welcomeFile(e){const s=studentOf(e)||{};return 'Welcome_'+safeName(s.sid||'')+'_'+safeName(s.nameEn||'Student').replace(/ /g,'-')+'.png'}
async function welcomeBlob(e){const c2=document.createElement('canvas');await drawWelcome(c2,e);return await new Promise(q=>c2.toBlob(q,'image/png'))}
function welcomeDialog(e,auto){const s=studentOf(e)||{};const cv=h('canvas',{style:'width:100%;max-width:460px;height:auto;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.1);display:block;margin:0 auto'});drawWelcome(cv,e).catch(()=>{});
 const box=h('div',null,cv,h('p',{class:'muted small',style:'margin:10px 0 0',text:'ছবিটা নামিয়ে বা শেয়ার করে শিক্ষার্থীকে হোয়াটসঅ্যাপে পাঠাতে পারেন। হোয়াটসঅ্যাপ বোতাম শুভেচ্ছার লেখাটা খুলবে, ছবিটা সেখানে নিজে যোগ করতে হবে।'}));
 if(auto){const ck=h('input',{type:'checkbox',id:'wcAuto'});ck.checked=!!S().welcomeOff;ck.onchange=()=>setSettings({welcomeOff:ck.checked});box.append(h('label',{class:'small',style:'display:flex;gap:8px;align-items:center;margin-top:8px'},ck,h('span',{text:'ভর্তির পর এটা আর নিজে থেকে দেখাবেন না'})))}
 infoDialog(T('অভিনন্দন কার্ড')+': '+(s.nameEn||s.nameBn||''),box,[
  {t:'ছবি শেয়ার / সেভ',cls:'gold',fn:async()=>{shareOrSave(await welcomeBlob(e),welcomeFile(e))}},
  {t:'WhatsApp',fn:()=>openWa(s.whatsapp||s.mobile,welcomeText(e))}])}
function welcomeAfterEnroll(e){if(S().welcomeOff||!e||!studentOf(e))return;setTimeout(()=>welcomeDialog(e,true),80)}


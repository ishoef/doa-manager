/* ================= student ID cards ================= */
const IW=1012,IH=638;
function initials(n){return String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()}
function rr(x,X,Y,w,hh,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+hh,r);x.arcTo(X+w,Y+hh,X,Y+hh,r);x.arcTo(X,Y+hh,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function idStar(x,cx,cy,r){x.beginPath();for(let i=0;i<16;i++){const a=Math.PI/8*i,rad=i%2?r*0.62:r;x.lineTo(cx+rad*Math.cos(a),cy+rad*Math.sin(a))}x.closePath()}
function idPattern(x,X,Y,W,H,col,step){x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.strokeStyle=col;x.lineWidth=1.4;for(let yy=Y-step;yy<Y+H+step;yy+=step)for(let xx=X-step;xx<X+W+step;xx+=step){const o=(Math.round((yy-Y)/step)%2)?step/2:0;idStar(x,xx+o,yy,step*0.36);x.stroke()}x.restore()}
async function idDesign1(cv,e){const md=e&&e.manual;const s=md?e:(studentOf(e)||{}),b=md?{titleEn:e.course||'',endDate:e.valid||''}:(get('batches',e.batchId)||{}),c=md?{}:(courseOf(b)||{}),st=S();
 if(document.fonts){await Promise.all(['800 40px "Anek Bangla"','600 30px Inter','700 30px Inter','800 30px Inter','500 30px "Hind Siliguri"','700 30px "Hind Siliguri"','400 30px Amiri'].map(f=>document.fonts.load(f,'Aa অ ع')));}
 cv.width=IW;cv.height=IH;const x=cv.getContext('2d');const P=st.p||'#153151',A=st.a||'#94815f',G='#c9b27c';
 const role=md&&e.role||'STUDENT ID';const roleBn={'STAFF ID':'কর্মী পরিচয়পত্র','TUTOR ID':'টিউটর পরিচয়পত্র','GUEST':'অতিথি কার্ড'}[role]||'শিক্ষার্থী পরিচয়পত্র';
 const roleShort={'STAFF ID':'STAFF','TUTOR ID':'TUTOR','GUEST':'GUEST'}[role]||'STUDENT';
 // card base
 x.fillStyle='#fbf9f4';x.fillRect(0,0,IW,IH);
 idPattern(x,330,0,IW-330,IH,'rgba(148,129,95,.07)',74);
 // left panel
 const LW=330;const g=x.createLinearGradient(0,0,0,IH);g.addColorStop(0,P);g.addColorStop(1,'#0c1f35');x.fillStyle=g;x.fillRect(0,0,LW,IH);
 idPattern(x,0,0,LW,IH,'rgba(255,255,255,.06)',66);
 x.fillStyle=A;x.fillRect(LW,0,5,IH);
 // logo
 const logo=await loadImg(st.certLogo||ASSET.certLogo);
 x.fillStyle='#fff';rr(x,LW/2-46,30,92,92,20);x.fill();if(logo){const k=Math.min(78/logo.width,78/logo.height);x.drawImage(logo,LW/2-logo.width*k/2,76-logo.height*k/2,logo.width*k,logo.height*k)}
 // photo with gold ring
 const cx=LW/2,cy=300,R=112;x.beginPath();x.arc(cx,cy,R+10,0,Math.PI*2);x.fillStyle=G;x.fill();x.beginPath();x.arc(cx,cy,R+4,0,Math.PI*2);x.fillStyle=P;x.fill();
 x.save();x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.clip();x.fillStyle='#efe9dc';x.fillRect(cx-R,cy-R,R*2,R*2);
 const ph0=s.photo?await loadImg(s.photo):null;
 if(ph0){const k=Math.max(2*R/ph0.width,2*R/ph0.height);x.drawImage(ph0,cx-ph0.width*k/2,cy-ph0.height*k/2,ph0.width*k,ph0.height*k)}
 else{x.fillStyle=P;x.font='800 78px Inter';x.textAlign='center';x.textBaseline='middle';x.fillText(initials(s.nameEn||s.nameBn),cx,cy+4)}
 x.restore();x.textBaseline='alphabetic';
 // role pill
 x.font='800 24px Inter';const rw=x.measureText(roleShort).width+56;x.fillStyle=G;rr(x,cx-rw/2,cy+R+30,rw,44,22);x.fill();x.fillStyle=P;x.textAlign='center';x.fillText(roleShort,cx,cy+R+60);
 x.fillStyle='rgba(255,255,255,.85)';x.font='600 24px "Hind Siliguri"';x.fillText(roleBn,cx,cy+R+112);
 // right side: academy
 const tx0=LW+48,RW=IW-tx0-40;x.textAlign='left';
 x.fillStyle=P;x.font='800 30px Inter';x.fillText((st.academyEn||'').replace(/\s*\(DOA\)\s*/,''),tx0,72);
 x.fillStyle=A;x.font='600 25px "Hind Siliguri"';x.fillText(st.academyBn||'',tx0,108);
 x.strokeStyle='rgba(148,129,95,.45)';x.lineWidth=2;x.beginPath();x.moveTo(tx0,132);x.lineTo(IW-40,132);x.stroke();
 // name
 let y=196;let fs=48;const nm=s.nameEn||s.nameBn||'';x.font='800 '+fs+'px Inter';while(fs>26&&x.measureText(nm).width>RW){fs-=2;x.font='800 '+fs+'px Inter'}x.fillStyle=P;x.fillText(nm,tx0,y);
 if(s.nameAr){x.font='400 34px Amiri';x.fillStyle=A;x.direction='rtl';x.textAlign='right';let an=s.nameAr;x.fillText(an,tx0+Math.min(RW,x.measureText(an).width),y+46);x.direction='ltr';x.textAlign='left'}
 y+=s.nameAr?84:42;
 // info grid
 const items=[[md&&e.role&&e.role!=='STUDENT ID'?'ID NO.':'STUDENT ID',s.sid],[md&&['STAFF ID','TUTOR ID'].includes(e.role)?'POSITION':'COURSE',b.titleEn?(c.shortEn?c.shortEn+' · ':'')+b.titleEn:''],['MOBILE',s.mobile],['VALID TILL',b.endDate?fmtDate(b.endDate,'en'):'']].filter(r=>r[1]);
 const fit=(t,w,font)=>{x.font=font;t=String(t);if(x.measureText(t).width<=w)return t;while(t.length>3&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'};
 const colW=(RW-24)/2;items.forEach((r,i)=>{const wide=r[0]==='COURSE'||r[0]==='POSITION';});
 let gy=y+2;let col=0;items.forEach(r=>{const wide=r[0]==='COURSE'||r[0]==='POSITION';if(wide&&col===1){col=0;gy+=78}
  const X=tx0+(wide?0:col*(colW+24)),W=wide?RW:colW;
  x.fillStyle='#fff';rr(x,X,gy,W,66,12);x.fill();x.strokeStyle='rgba(148,129,95,.28)';x.lineWidth=1.5;rr(x,X,gy,W,66,12);x.stroke();
  x.fillStyle=A;x.font='700 15px Inter';x.fillText(r[0],X+16,gy+24);
  x.fillStyle=P;const t=fit(r[1],W-32,'700 24px "Hind Siliguri"');x.fillText(t,X+16,gy+54);
  if(wide){gy+=78;col=0}else if(col===1){col=0;gy+=78}else col=1});
 // signature
 const sg=await loadImg(st.sig||ASSET.sig);const sx=IW-40;x.textAlign='right';
 if(sg){const hh=46,ww=Math.min(190,sg.width*hh/sg.height);x.drawImage(sg,sx-ww,IH-100,ww,hh)}
 x.strokeStyle=P;x.lineWidth=1.5;x.beginPath();x.moveTo(sx-200,IH-52);x.lineTo(sx,IH-52);x.stroke();x.fillStyle='#6e7680';x.font='600 17px Inter';x.fillText('Director',sx,IH-28);
 x.textAlign='left';x.fillStyle='#6e7680';x.font='500 17px Inter';x.fillText(st.cardFoot||'Ad-Dirasah Online Academy (DOA)',tx0,IH-28);
 // bottom gold bar
 x.fillStyle=A;x.fillRect(LW+5,IH-8,IW-LW-5,8);
 return cv}

async function idData(e){const md=e&&e.manual;const s=md?e:(studentOf(e)||{}),b=md?{titleEn:e.course||'',endDate:e.valid||''}:(get('batches',e.batchId)||{}),c=md?{}:(courseOf(b)||{}),st=S();
 if(document.fonts){await Promise.all(['800 40px "Anek Bangla"','600 30px Inter','700 30px Inter','800 30px Inter','500 30px "Hind Siliguri"','700 30px "Hind Siliguri"','400 30px Amiri'].map(f=>document.fonts.load(f,'Aa অ ع')));}
 const role=md&&e.role||'STUDENT ID';const roleBn={'STAFF ID':'কর্মী পরিচয়পত্র','TUTOR ID':'টিউটর পরিচয়পত্র','GUEST':'অতিথি কার্ড'}[role]||'শিক্ষার্থী পরিচয়পত্র';const roleShort={'STAFF ID':'STAFF','TUTOR ID':'TUTOR','GUEST':'GUEST'}[role]||'STUDENT';
 const items=[[md&&e.role&&e.role!=='STUDENT ID'?'ID NO.':'STUDENT ID',s.sid],[md&&['STAFF ID','TUTOR ID'].includes(e.role)?'POSITION':'COURSE',b.titleEn?(c.shortEn?c.shortEn+' · ':'')+b.titleEn:''],['MOBILE',s.mobile],['VALID TILL',b.endDate?fmtDate(b.endDate,'en'):'']].filter(r=>r[1]);
 const logo=await loadImg(st.certLogo||ASSET.certLogo),sig=await loadImg(st.sig||ASSET.sig),photo=s.photo?await loadImg(s.photo):null;
 return {s,st,role,roleBn,roleShort,items,logo,sig,photo,P:st.p||'#153151',A:st.a||'#94815f',G:'#c9b27c',name:s.nameEn||s.nameBn||'',acEn:(st.academyEn||'').replace(/\s*\(DOA\)\s*/,''),acBn:st.academyBn||'',foot:st.cardFoot||'Ad-Dirasah Online Academy (DOA)'}}
function idFit(x,t,w,font){x.font=font;t=String(t);if(x.measureText(t).width<=w)return t;while(t.length>3&&x.measureText(t+'…').width>w)t=t.slice(0,-1);return t+'…'}
function idName(x,d,X,Y,W,max,col){let fs=max;x.font='800 '+fs+'px Inter';while(fs>24&&x.measureText(d.name).width>W){fs-=2;x.font='800 '+fs+'px Inter'}x.fillStyle=col;x.fillText(d.name,X,Y);return fs}
function idAr(x,d,X,Y,col,size,right){if(!d.s.nameAr)return;x.font='400 '+(size||32)+'px Amiri';x.fillStyle=col;x.direction='rtl';x.textAlign='right';x.fillText(d.s.nameAr,right?X:X+x.measureText(d.s.nameAr).width,Y);x.direction='ltr';x.textAlign='left'}
function idLogo(x,d,X,Y,S2,bg){if(bg){x.fillStyle=bg;rr(x,X,Y,S2,S2,S2*.22);x.fill()}if(d.logo){const k=Math.min(S2*.84/d.logo.width,S2*.84/d.logo.height);x.drawImage(d.logo,X+S2/2-d.logo.width*k/2,Y+S2/2-d.logo.height*k/2,d.logo.width*k,d.logo.height*k)}}
function idPhoto(x,d,clipFn,X,Y,W,H,initCol,fontPx){x.save();clipFn();x.clip();x.fillStyle='#efe9dc';x.fillRect(X,Y,W,H);if(d.photo){const k=Math.max(W/d.photo.width,H/d.photo.height);x.drawImage(d.photo,X+W/2-d.photo.width*k/2,Y+H/2-d.photo.height*k/2,d.photo.width*k,d.photo.height*k)}else{x.fillStyle=initCol;x.font='800 '+(fontPx||76)+'px Inter';x.textAlign='center';x.textBaseline='middle';x.fillText(initials(d.name),X+W/2,Y+H/2+3);x.textAlign='left';x.textBaseline='alphabetic'}x.restore()}
function idSig(x,d,R,B,col,lineCol){x.textAlign='right';if(d.sig){const hh=46,ww=Math.min(190,d.sig.width*hh/d.sig.height);x.drawImage(d.sig,R-ww,B-72,ww,hh)}x.strokeStyle=lineCol||col;x.lineWidth=1.5;x.beginPath();x.moveTo(R-190,B-24);x.lineTo(R,B-24);x.stroke();x.fillStyle=col;x.font='600 16px Inter';x.fillText('Director',R,B);x.textAlign='left'}
function idRows(x,d,X,Y,labW,valW,lc,vc,gap){d.items.forEach(r=>{x.font='700 15px Inter';x.fillStyle=lc;x.fillText(r[0],X,Y);x.fillStyle=vc;x.fillText('',0,0);let fs=25;x.font='700 25px "Hind Siliguri"';while(fs>19&&x.measureText(String(r[1])).width>valW){fs--;x.font='700 '+fs+'px "Hind Siliguri"'}const t=idFit(x,r[1],valW,'700 '+fs+'px "Hind Siliguri"');x.fillText(t,X+labW,Y+1);Y+=gap||44});return Y}
/* 2: header band with curved edge, square photo overlapping */
async function idDesign2(cv,e){const d=await idData(e);cv.width=IW;cv.height=IH;const x=cv.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,IW,IH);
 x.fillStyle=d.P;x.beginPath();x.moveTo(0,0);x.lineTo(IW,0);x.lineTo(IW,150);x.bezierCurveTo(IW*.7,215,IW*.3,120,0,190);x.closePath();x.fill();
 x.strokeStyle=d.G;x.lineWidth=5;x.beginPath();x.moveTo(IW,166);x.bezierCurveTo(IW*.7,231,IW*.3,136,0,206);x.stroke();
 idPattern(x,0,0,IW,150,'rgba(255,255,255,.05)',70);
 idLogo(x,d,36,26,84,'#fff');x.fillStyle='#fff';x.font='800 30px Inter';x.fillText(d.acEn,138,62);x.fillStyle='#e2d6bd';x.font='600 24px "Hind Siliguri"';x.fillText(d.acBn,138,98);
 x.textAlign='right';x.fillStyle=d.G;x.font='800 22px Inter';x.fillText(d.role,IW-36,60);x.fillStyle='#fff';x.font='700 22px "Hind Siliguri"';x.fillText(d.roleBn,IW-36,96);x.textAlign='left';
 const px=50,py=200,pw=220,ph=270;x.fillStyle='#fff';rr(x,px-8,py-8,pw+16,ph+16,24);x.fill();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=18;x.fillStyle='#fff';rr(x,px-8,py-8,pw+16,ph+16,24);x.fill();x.shadowBlur=0;x.shadowColor='transparent';
 idPhoto(x,d,()=>rr(x,px,py,pw,ph,18),px,py,pw,ph,d.P);x.strokeStyle=d.G;x.lineWidth=3;rr(x,px,py,pw,ph,18);x.stroke();
 const tx=320;idName(x,d,tx,268,IW-tx-40,46,d.P);idAr(x,d,tx,312,d.A,32);
 x.fillStyle=d.G;x.fillRect(tx,334,70,4);idRows(x,d,tx,382,150,IW-tx-190,'#8a8f96',d.P,42);
 x.fillStyle=d.P;x.fillRect(0,IH-14,IW,14);idSig(x,d,IW-40,IH-30,'#6e7680',d.P);x.fillStyle='#6e7680';x.font='500 16px Inter';x.fillText(d.foot,50,IH-30);return cv}
/* 3: minimal white with gold frame */
async function idDesign3(cv,e){const d=await idData(e);cv.width=IW;cv.height=IH;const x=cv.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,IW,IH);x.strokeStyle=d.G;x.lineWidth=2;rr(x,18,18,IW-36,IH-36,22);x.stroke();x.lineWidth=1;rr(x,26,26,IW-52,IH-52,18);x.stroke();
 idLogo(x,d,56,50,70,null);x.fillStyle=d.P;x.font='800 27px Inter';x.fillText(d.acEn,140,82);x.fillStyle=d.A;x.font='600 22px "Hind Siliguri"';x.fillText(d.acBn,140,114);
 x.textAlign='right';x.fillStyle=d.A;x.font='700 17px Inter';x.fillText(d.role,IW-56,80);x.fillStyle=d.P;x.font='700 19px "Hind Siliguri"';x.fillText(d.roleBn,IW-56,110);x.textAlign='left';
 x.strokeStyle='#e8e1d1';x.lineWidth=1.5;x.beginPath();x.moveTo(56,146);x.lineTo(IW-56,146);x.stroke();
 const pw=200,ph=244,px=IW-56-pw,py=176;idPhoto(x,d,()=>rr(x,px,py,pw,ph,100),px,py,pw,ph,d.P,70);x.strokeStyle=d.G;x.lineWidth=3;rr(x,px,py,pw,ph,100);x.stroke();
 idName(x,d,56,220,px-90,44,d.P);idAr(x,d,56,262,d.A,30);idRows(x,d,56,322,160,px-56-200,'#9aa0a6',d.P,44);
 x.fillStyle=d.P;x.fillRect(26,IH-70,IW-52,44);x.fillStyle='#fff';x.font='600 17px Inter';x.fillText(d.foot,56,IH-42);
 if(d.sig){const hh=40,ww=Math.min(170,d.sig.width*hh/d.sig.height);x.drawImage(d.sig,IW-56-ww,IH-118,ww,hh)}x.textAlign='right';x.fillStyle='#e2d6bd';x.font='600 16px Inter';x.fillText('Director',IW-56,IH-42);x.textAlign='left';return cv}
/* 4: dark premium with gold */
async function idDesign4(cv,e){const d=await idData(e);cv.width=IW;cv.height=IH;const x=cv.getContext('2d');
 const g=x.createLinearGradient(0,0,IW,IH);g.addColorStop(0,'#0c1f35');g.addColorStop(1,d.P);x.fillStyle=g;x.fillRect(0,0,IW,IH);idPattern(x,0,0,IW,IH,'rgba(201,178,124,.08)',70);
 x.strokeStyle=d.G;x.lineWidth=2;rr(x,20,20,IW-40,IH-40,20);x.stroke();
 const corner=(cx,cy,sx,sy)=>{x.beginPath();x.moveTo(cx,cy+sy*60);x.lineTo(cx,cy);x.lineTo(cx+sx*60,cy);x.lineWidth=5;x.stroke()};corner(34,34,1,1);corner(IW-34,34,-1,1);corner(34,IH-34,1,-1);corner(IW-34,IH-34,-1,-1);
 idLogo(x,d,IW/2-40,40,80,'#fff');x.textAlign='center';x.fillStyle='#fff';x.font='800 28px Inter';x.fillText(d.acEn,IW/2,160);x.fillStyle=d.G;x.font='600 22px "Hind Siliguri"';x.fillText(d.acBn+'  ·  '+d.roleBn,IW/2,194);x.textAlign='left';
 const cx=190,cy=380,R=104;x.beginPath();x.arc(cx,cy,R+8,0,Math.PI*2);x.fillStyle=d.G;x.fill();idPhoto(x,d,()=>{x.beginPath();x.arc(cx,cy,R,0,Math.PI*2)},cx-R,cy-R,2*R,2*R,d.P,70);
 x.font='800 20px Inter';const rw=x.measureText(d.roleShort).width+40;x.fillStyle=d.G;rr(x,cx-rw/2,cy+R+18,rw,36,18);x.fill();x.fillStyle='#0c1f35';x.textAlign='center';x.fillText(d.roleShort,cx,cy+R+43);x.textAlign='left';
 const tx=345;idName(x,d,tx,280,IW-tx-60,42,'#fff');idAr(x,d,tx,322,d.G,30);idRows(x,d,tx,378,150,IW-tx-60-150,d.G,'#fff',44);
 if(d.sig){const hh=40,ww=Math.min(170,d.sig.width*hh/d.sig.height);x.fillStyle='rgba(255,255,255,.92)';rr(x,IW-60-ww-12,IH-118,ww+24,hh+12,10);x.fill();x.drawImage(d.sig,IW-60-ww,IH-112,ww,hh)}
 x.strokeStyle=d.G;x.lineWidth=1.5;x.beginPath();x.moveTo(IW-240,IH-66);x.lineTo(IW-60,IH-66);x.stroke();x.textAlign='right';x.fillStyle=d.G;x.font='600 15px Inter';x.fillText('Director',IW-60,IH-46);x.textAlign='left';return cv}
/* 5: mihrab arch photo frame on cream */
async function idDesign5(cv,e){const d=await idData(e);cv.width=IW;cv.height=IH;const x=cv.getContext('2d');
 x.fillStyle='#f6f1e6';x.fillRect(0,0,IW,IH);idPattern(x,0,0,IW,IH,'rgba(148,129,95,.08)',80);
 x.fillStyle=d.P;x.fillRect(0,0,IW,96);x.fillStyle=d.G;x.fillRect(0,96,IW,4);idLogo(x,d,30,14,68,'#fff');x.fillStyle='#fff';x.font='800 26px Inter';x.fillText(d.acEn,116,48);x.fillStyle='#e2d6bd';x.font='600 20px "Hind Siliguri"';x.fillText(d.acBn,116,80);
 x.textAlign='right';x.fillStyle=d.G;x.font='800 20px Inter';x.fillText(d.role,IW-30,46);x.fillStyle='#fff';x.font='700 20px "Hind Siliguri"';x.fillText(d.roleBn,IW-30,80);x.textAlign='left';
 const ax=60,ay=140,aw=230,ah=330;const arch=(X,Y,W,H)=>{x.beginPath();x.moveTo(X,Y+H);x.lineTo(X,Y+W*0.55);x.quadraticCurveTo(X,Y+W*0.1,X+W/2,Y);x.quadraticCurveTo(X+W,Y+W*0.1,X+W,Y+W*0.55);x.lineTo(X+W,Y+H);x.closePath()};
 arch(ax-10,ay-12,aw+20,ah+22);x.fillStyle=d.P;x.fill();arch(ax-4,ay-5,aw+8,ah+9);x.fillStyle=d.G;x.fill();idPhoto(x,d,()=>arch(ax,ay,aw,ah),ax,ay,aw,ah,d.P,72);
 const tx=340;idName(x,d,tx,190,IW-tx-40,44,d.P);idAr(x,d,tx,232,d.A,30);x.strokeStyle=d.G;x.lineWidth=2;x.beginPath();x.moveTo(tx,256);x.lineTo(IW-40,256);x.stroke();
 let y=298,col=0;const CW=(IW-tx-40)/2;const narrow=d.items.filter(r=>!/COURSE|POSITION/.test(r[0])),wides=d.items.filter(r=>/COURSE|POSITION/.test(r[0]));const order=[narrow[0],narrow[1],...wides,...narrow.slice(2)].filter(Boolean);
 order.forEach(r=>{const wide=/COURSE|POSITION/.test(r[0]);if(wide&&col){col=0;y+=76}const X=tx+(wide?0:col*CW),W=wide?IW-tx-40:CW-16;x.font='700 14px Inter';x.fillStyle=d.A;x.fillText(r[0],X,y);x.fillStyle=d.P;x.fillText(idFit(x,r[1],W,'700 23px "Hind Siliguri"'),X,y+32);if(wide||col){col=0;y+=76}else col=1});
 x.fillStyle=d.P;x.fillRect(0,IH-56,IW,56);x.fillStyle='#fff';x.font='600 16px Inter';x.fillText(d.foot,30,IH-22);
 if(d.sig){const hh=40,ww=Math.min(170,d.sig.width*hh/d.sig.height);x.drawImage(d.sig,IW-40-ww,IH-104,ww,hh)}x.textAlign='right';x.fillStyle='#e2d6bd';x.font='600 15px Inter';x.fillText('Director',IW-30,IH-22);x.textAlign='left';return cv}

const IPW=638,IPH=1012;
function idCenter(x,t,cx,y,font,col){x.font=font;x.fillStyle=col;x.textAlign='center';x.fillText(t,cx,y);x.textAlign='left'}
function idCenterFit(x,t,cx,y,max,min,W,weight,fam,col){let fs=max;x.font=weight+' '+fs+'px '+fam;while(fs>min&&x.measureText(t).width>W){fs-=2;x.font=weight+' '+fs+'px '+fam}x.fillStyle=col;x.textAlign='center';x.fillText(t,cx,y);x.textAlign='left';return fs}
function idArC(x,d,cx,y,col,size){if(!d.s.nameAr)return;x.font='400 '+size+'px Amiri';x.fillStyle=col;x.direction='rtl';x.textAlign='center';x.fillText(d.s.nameAr,cx,y);x.direction='ltr';x.textAlign='left'}
/* 6: portrait, navy top with arch, round photo */
async function idDesign6(cv,e){const d=await idData(e);cv.width=IPW;cv.height=IPH;const x=cv.getContext('2d');const cx=IPW/2;
 x.fillStyle='#fff';x.fillRect(0,0,IPW,IPH);
 x.fillStyle=d.P;x.beginPath();x.moveTo(0,0);x.lineTo(IPW,0);x.lineTo(IPW,330);x.quadraticCurveTo(cx,440,0,330);x.closePath();x.fill();idPattern(x,0,0,IPW,330,'rgba(255,255,255,.05)',64);
 x.strokeStyle=d.G;x.lineWidth=5;x.beginPath();x.moveTo(IPW,346);x.quadraticCurveTo(cx,456,0,346);x.stroke();
 idLogo(x,d,cx-44,34,88,'#fff');idCenter(x,d.acEn,cx,166,'800 30px Inter','#fff');idCenter(x,d.acBn,cx,204,'600 24px "Hind Siliguri"','#e2d6bd');
 const R=118,py=390;x.beginPath();x.arc(cx,py,R+12,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(cx,py,R+6,0,Math.PI*2);x.fillStyle=d.G;x.fill();idPhoto(x,d,()=>{x.beginPath();x.arc(cx,py,R,0,Math.PI*2)},cx-R,py-R,2*R,2*R,d.P,80);
 idCenterFit(x,d.name,cx,572,44,26,IPW-70,'800','Inter',d.P);idArC(x,d,cx,614,d.A,32);
 x.font='800 20px Inter';const rw=x.measureText(d.roleShort).width+48;x.fillStyle=d.P;rr(x,cx-rw/2,634,rw,40,20);x.fill();idCenter(x,d.roleShort,cx,661,'800 20px Inter','#fff');
 let y=718;d.items.forEach(r=>{x.font='700 15px Inter';x.fillStyle=d.A;x.fillText(r[0],60,y);x.textAlign='right';let fs=23;x.font='700 23px "Hind Siliguri"';while(fs>16&&x.measureText(String(r[1])).width>IPW-60-220){fs--;x.font='700 '+fs+'px "Hind Siliguri"'}x.fillStyle=d.P;x.fillText(idFit(x,r[1],IPW-60-220,x.font),IPW-60,y+1);x.textAlign='left';x.strokeStyle='#ece5d5';x.lineWidth=1;x.beginPath();x.moveTo(60,y+16);x.lineTo(IPW-60,y+16);x.stroke();y+=44});
 if(d.sig){const hh=38,ww=Math.min(160,d.sig.width*hh/d.sig.height);x.drawImage(d.sig,cx-ww/2,IPH-136,ww,hh)}idCenter(x,'Director',cx,IPH-74,'600 16px Inter','#6e7680');
 x.fillStyle=d.P;x.fillRect(0,IPH-52,IPW,52);x.fillStyle=d.G;x.fillRect(0,IPH-56,IPW,4);idCenter(x,d.foot,cx,IPH-19,'600 17px Inter','#fff');return cv}
/* 7: portrait, diagonal navy and gold blocks, rounded square photo */
async function idDesign7(cv,e){const d=await idData(e);cv.width=IPW;cv.height=IPH;const x=cv.getContext('2d');const cx=IPW/2;
 x.fillStyle='#fdfbf6';x.fillRect(0,0,IPW,IPH);
 x.fillStyle=d.G;x.beginPath();x.moveTo(0,0);x.lineTo(IPW,0);x.lineTo(IPW,250);x.lineTo(0,370);x.closePath();x.fill();
 x.fillStyle=d.P;x.beginPath();x.moveTo(0,0);x.lineTo(IPW,0);x.lineTo(IPW,220);x.lineTo(0,340);x.closePath();x.fill();idPattern(x,0,0,IPW,300,'rgba(255,255,255,.05)',60);
 x.fillStyle=d.P;x.beginPath();x.moveTo(0,IPH);x.lineTo(IPW,IPH);x.lineTo(IPW,IPH-96);x.closePath();x.fill();x.fillStyle=d.G;x.beginPath();x.moveTo(0,IPH);x.lineTo(IPW*0.5,IPH);x.lineTo(0,IPH-50);x.closePath();x.fill();
 idLogo(x,d,40,34,76,'#fff');x.fillStyle='#fff';x.font='800 25px Inter';x.fillText(d.acEn,132,70);x.fillStyle='#e2d6bd';x.font='600 21px "Hind Siliguri"';x.fillText(d.acBn,132,102);
 x.fillStyle=d.G;x.font='800 19px Inter';x.fillText(d.role,40,170);x.fillStyle='#fff';x.font='700 20px "Hind Siliguri"';x.fillText(d.roleBn,40,200);
 const pw=220,ph=256,px=cx-pw/2,py=262;x.shadowColor='rgba(0,0,0,.22)';x.shadowBlur=24;x.fillStyle='#fff';rr(x,px-10,py-10,pw+20,ph+20,30);x.fill();x.shadowBlur=0;x.shadowColor='transparent';idPhoto(x,d,()=>rr(x,px,py,pw,ph,24),px,py,pw,ph,d.P,80);
 idCenterFit(x,d.name,cx,584,42,24,IPW-70,'800','Inter',d.P);idArC(x,d,cx,624,d.A,30);
 let y=648;const bw=IPW-100;d.items.forEach(r=>{x.fillStyle='#fff';rr(x,50,y,bw,52,12);x.fill();x.strokeStyle='rgba(148,129,95,.3)';x.lineWidth=1.5;rr(x,50,y,bw,52,12);x.stroke();x.fillStyle=d.A;x.font='700 13px Inter';x.fillText(r[0],66,y+20);x.fillStyle=d.P;let fs=21;x.font='700 21px "Hind Siliguri"';while(fs>15&&x.measureText(String(r[1])).width>bw-32){fs--;x.font='700 '+fs+'px "Hind Siliguri"'}x.fillText(idFit(x,r[1],bw-32,x.font),66,y+43);y+=58});
 if(d.sig){const hh=32,ww=Math.min(130,d.sig.width*hh/d.sig.height);x.drawImage(d.sig,cx-ww/2,y+4,ww,hh)}idCenter(x,'Director',cx,y+56,'600 14px Inter','#6e7680');return cv}
/* 8: portrait, photo fills the top, name over it */
async function idDesign8(cv,e){const d=await idData(e);cv.width=IPW;cv.height=IPH;const x=cv.getContext('2d');const cx=IPW/2;
 x.fillStyle=d.P;x.fillRect(0,0,IPW,IPH);idPattern(x,0,560,IPW,IPH-560,'rgba(201,178,124,.08)',64);
 const ph=560;idPhoto(x,d,()=>{x.beginPath();x.rect(0,0,IPW,ph)},0,0,IPW,ph,d.P,150);
 const gr=x.createLinearGradient(0,ph-260,0,ph);gr.addColorStop(0,'rgba(21,49,81,0)');gr.addColorStop(1,d.P);x.fillStyle=gr;x.fillRect(0,ph-260,IPW,260);
 const gt=x.createLinearGradient(0,0,0,150);gt.addColorStop(0,'rgba(12,31,53,.75)');gt.addColorStop(1,'rgba(12,31,53,0)');x.fillStyle=gt;x.fillRect(0,0,IPW,150);
 idLogo(x,d,30,26,70,'#fff');x.fillStyle='#fff';x.font='800 22px Inter';x.fillText(d.acEn,114,58);x.fillStyle='#e2d6bd';x.font='600 19px "Hind Siliguri"';x.fillText(d.acBn,114,86);
 x.font='800 18px Inter';const rw=x.measureText(d.roleShort).width+40;x.fillStyle=d.G;rr(x,30,ph-150,rw,36,18);x.fill();x.fillStyle=d.P;x.fillText(d.roleShort,50,ph-125);
 let fs=46;x.font='800 '+fs+'px Inter';while(fs>24&&x.measureText(d.name).width>IPW-60){fs-=2;x.font='800 '+fs+'px Inter'}x.fillStyle='#fff';x.fillText(d.name,30,ph-62);
 if(d.s.nameAr){x.font='400 30px Amiri';x.fillStyle=d.G;x.direction='rtl';x.textAlign='left';x.fillText(d.s.nameAr,30+x.measureText(d.s.nameAr).width,ph-18);x.direction='ltr'}
 let y=ph+66;d.items.forEach(r=>{x.font='700 14px Inter';x.fillStyle=d.G;x.fillText(r[0],30,y);x.fillStyle='#fff';let f2=24;x.font='700 24px "Hind Siliguri"';while(f2>16&&x.measureText(String(r[1])).width>IPW-60){f2--;x.font='700 '+f2+'px "Hind Siliguri"'}x.fillText(idFit(x,r[1],IPW-60,x.font),30,y+32);y+=74});
 if(d.sig){const hh=36,ww=Math.min(150,d.sig.width*hh/d.sig.height);x.fillStyle='rgba(255,255,255,.92)';rr(x,IPW-30-ww-12,IPH-96,ww+24,hh+12,8);x.fill();x.drawImage(d.sig,IPW-30-ww,IPH-90,ww,hh)}x.textAlign='right';x.fillStyle=d.G;x.font='600 15px Inter';x.fillText('Director',IPW-30,IPH-26);x.textAlign='left';x.fillStyle='rgba(255,255,255,.7)';x.font='500 14px Inter';x.fillText(d.foot,30,IPH-26);return cv}
/* 9: landscape, modern with gold diagonal stripes */
async function idDesign9(cv,e){const d=await idData(e);cv.width=IW;cv.height=IH;const x=cv.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,IW,IH);
 x.fillStyle=d.P;x.beginPath();x.moveTo(IW,0);x.lineTo(IW,IH);x.lineTo(IW-360,IH);x.lineTo(IW-230,0);x.closePath();x.fill();idPattern(x,IW-360,0,360,IH,'rgba(255,255,255,.05)',64);
 x.fillStyle=d.G;x.beginPath();x.moveTo(IW-250,0);x.lineTo(IW-230,0);x.lineTo(IW-360,IH);x.lineTo(IW-380,IH);x.closePath();x.fill();
 x.fillStyle=d.G;x.beginPath();x.moveTo(IW-290,0);x.lineTo(IW-280,0);x.lineTo(IW-410,IH);x.lineTo(IW-420,IH);x.closePath();x.fill();
 idLogo(x,d,44,40,72,null);x.fillStyle=d.P;x.font='800 27px Inter';x.fillText(d.acEn,128,72);x.fillStyle=d.A;x.font='600 21px "Hind Siliguri"';x.fillText(d.acBn,128,104);
 x.fillStyle=d.A;x.font='800 17px Inter';x.fillText(d.role+'  ·  ',44,168);const w0=x.measureText(d.role+'  ·  ').width;x.fillStyle=d.P;x.font='700 18px "Hind Siliguri"';x.fillText(d.roleBn,44+w0,168);
 idName(x,d,44,236,IW-500,44,d.P);idAr(x,d,44,280,d.A,30);x.fillStyle=d.G;x.fillRect(44,302,60,4);
 idRows(x,d,44,350,150,IW-44-150-420,'#9aa0a6',d.P,44);
 const cx=IW-170,cy=250,R=110;x.beginPath();x.arc(cx,cy,R+8,0,Math.PI*2);x.fillStyle='#fff';x.fill();idPhoto(x,d,()=>{x.beginPath();x.arc(cx,cy,R,0,Math.PI*2)},cx-R,cy-R,2*R,2*R,d.P,72);
 if(d.sig){const hh=40,ww=Math.min(160,d.sig.width*hh/d.sig.height);x.fillStyle='rgba(255,255,255,.95)';rr(x,cx-ww/2-12,IH-150,ww+24,hh+12,8);x.fill();x.drawImage(d.sig,cx-ww/2,IH-144,ww,hh)}x.fillStyle=d.G;x.font='600 15px Inter';x.textAlign='center';x.fillText('Director',cx,IH-80);x.textAlign='left';
 x.fillStyle='#9aa0a6';x.font='500 15px Inter';x.fillText(d.foot,44,IH-36);return cv}
const ID_DESIGNS=[['1','নীল পাশের প্যানেল',idDesign1],['2','বাঁকা হেডার',idDesign2],['3','সাদা ও সোনালি ফ্রেম',idDesign3],['4','গাঢ় নীল ও সোনালি',idDesign4],['5','মিহরাব আকৃতির ছবি',idDesign5],['6','লম্বা: গোল ছবি',idDesign6],['7','লম্বা: কোনাকুনি নকশা',idDesign7],['8','লম্বা: বড় ছবি',idDesign8],['9','আধুনিক সোনালি দাগ',idDesign9]];
const ID_PORTRAIT=['6','7','8'];
async function drawIdCard(cv,e,dz){const k=dz||S().idCard||'6';const f=(ID_DESIGNS.find(z=>z[0]===String(k))||ID_DESIGNS[0])[2];return f(cv,e)}
const idState={batch:''};
VIEWS.idcard=function(root){clear(root);
 if(!idState.batch){const b=all('batches').find(b=>b.status!=='completed')||all('batches')[0];if(b)idState.batch=b.id}
 const bs=h('select');batchOpts().forEach(([v,t])=>bs.append(h('option',{value:v,text:t})));bs.value=idState.batch;bs.addEventListener('change',()=>{idState.batch=bs.value;refresh()});
 const msg=h('p',{class:'muted small',role:'status'});
 root.append(h('div',{class:'tbar'},h('div',{class:'grow'},h('label',{text:'ব্যাচ'}),bs),h('button',{type:'button',class:'btn gold',text:'সবার কার্ড প্রিন্টের PDF',onclick:async ev=>{
   const en=list();if(!en.length)return;const bt=ev.currentTarget;bt.disabled=true;try{const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});const cv=document.createElement('canvas');const port=ID_PORTRAIT.includes(String(S().idCard||'6'));const W=port?54:85.6,H=port?85.6:54,cols=port?3:2,per=port?9:10,gx=port?8:10,gy=port?6:4,mx=(210-cols*W-(cols-1)*gx)/2,my=12;
    for(let i=0;i<en.length;i++){const k=i%per;if(i&&!k)pdf.addPage();msg.textContent='তৈরি হচ্ছে: '+bnd(i+1)+' / '+bnd(en.length);await drawIdCard(cv,en[i].e);const px=mx+(k%cols)*(W+gx),py=my+Math.floor(k/cols)*(H+gy);pdf.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',px,py,W,H);pdf.setDrawColor(200);pdf.rect(px,py,W,H)}
    const r=await saveFile(pdf.output('blob'),'ID_Cards_'+safeName(get('batches',idState.batch).titleEn||'').replace(/[ ·]+/g,'-')+'.pdf');msg.textContent=r==='saved'?'সেভ হয়েছে। A4 কাগজে প্রিন্ট করে দাগ বরাবর কাটুন।':''}catch(x){msg.textContent='তৈরি করা গেল না: '+x.message}finally{bt.disabled=false}}})),msg);
 const cur=String(S().idCard||'6');root.append(h('div',{class:'panel',style:'padding:12px'},h('b',{text:'কার্ডের ডিজাইন'}),h('div',{class:'seg',style:'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px'},...ID_DESIGNS.map(([k,t])=>h('button',{type:'button',class:k===cur?'on':'','aria-pressed':k===cur?'true':'false',text:bnd(k)+'. '+t,onclick:()=>{setSettings({idCard:k});refresh();toast(T('ডিজাইন বদলানো হয়েছে'))}}))),h('p',{class:'muted small',style:'margin:6px 0 0',text:'যেটা বাছবেন, সব কার্ড আর প্রিন্টের PDF সেই ডিজাইনে হবে। হাতে বানানো আইডি কার্ডেও এটাই।'})));
 root.append(issuedPanel('idcard'));
 const b=get('batches',idState.batch);if(!b){root.append(h('div',{class:'panel empty',text:'আগে একটি ব্যাচ তৈরি করুন।'}));return}
 function list(){return enrollsOfBatch(idState.batch).filter(e=>e.status!=='dropped').map(e=>({e,s:studentOf(e)})).filter(r=>r.s).sort((a,c)=>(a.s.sid||'').localeCompare(c.s.sid||''))}
 const en=list();const grid=h('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax('+(ID_PORTRAIT.includes(String(S().idCard||'6'))?'210px':'300px')+',1fr));gap:14px'});root.append(grid);
 if(!en.length)grid.append(h('div',{class:'panel empty',text:'এই ব্যাচে কেউ ভর্তি নেই।'}));
 en.forEach(r=>{const cv=h('canvas',{style:'width:100%;height:auto;border-radius:12px;box-shadow:0 2px 10px rgba(0,0,0,.08);display:block'});drawIdCard(cv,r.e);
  grid.append(h('div',null,cv,h('div',{class:'btns',style:'margin-top:6px'},btn('PNG',async()=>{const c2=document.createElement('canvas');await drawIdCard(c2,r.e);const bl=await new Promise(q=>c2.toBlob(q,'image/png'));shareOrSave(bl,'ID_'+safeName(r.s.sid)+'_'+safeName(r.s.nameEn||'').replace(/ /g,'-')+'.png')},''),
   btn(r.s.photo?'ছবি বদলান':'ছবি দিন',()=>studentForm(r.s)))))});
 root.append(h('p',{class:'muted small',text:'ছবি না থাকলে নামের আদ্যক্ষর বসবে। “Valid till” আসে ব্যাচের “কোর্স শেষের সম্ভাব্য তারিখ” থেকে। কার্ডের নিচের লেখা সেটিংস থেকে বদলানো যায়।'}));
};


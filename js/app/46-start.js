/* ================= start ================= */
(async function init(){
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
 const fresh=await loadDB();
 try{if(!DB.meta.feeMig2612){const b=get('batches','seed_b_l2b1');if(b){if(b.cashout==null)b.cashout=20;if(num(b.fee)===4000)(b.discounts||[]).forEach(x=>{if(x.id==='seed_d_l2b1_once'&&num(x.amt)===500)x.amt=300;if(x.id==='seed_d_l2b1_first20'&&num(x.amt)===100)x.amt=200});put('batches',b)}DB.meta.feeMig2612=true;persist()}}catch(e){}
 if(S().pinHash)lockNow();
 $('hdrLogo').src=S().certLogo||ASSET.certLogo;$('lockLogo').src=S().certLogo||ASSET.certLogo;
 await readConnectHash();
 bkStatus();setInterval(bkStatus,60000);
 const sb=$('syncBtn');sb.hidden=!S().syncUrl;sb.addEventListener('click',()=>syncNow());
 let v='dash';try{v=localStorage.getItem('doa_cms_view')||'dash'}catch(e){}
 if(!VIEWS[v])v='dash';go(fresh?'dash':v);
 if(window.hubStart)hubStart();
 if(fresh&&!S().syncUrl)toast('স্বাগতম! লেভেল-২ ব্যাচ-১ এর তথ্য আগে থেকে বসানো আছে।');
 if(S().syncUrl&&S().syncAutoOn&&navigator.onLine)setTimeout(()=>syncNow({quiet:true}),3000);
})();

'use strict';
(() => {
 if(!$('#wallet-cabinet'))return;
 const tokenPrograms=new Set(['TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA','TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb']);
 const settings=window.ARCHIVE_WALLETS || {};
 const projectMint=settings.mint ?? (mintReady ? config.mint : '');
 const excluded=new Set(settings.excluded);
 const fixture=[12800000,7400000,4250000,1600000,925000].slice(0,settings.limit ?? 20).map((n,i)=>({owner:'SPECIMEN-'+pad(i+1),raw:BigInt(n)}));
 let register={rows:fixture,total:1000000000n,decimals:0,mint:'',mode:'demo',token:'$SCAM'};
 let playing=!reduceMotion.matches,index=0,timer=0,visible=false,request=0,loading=false;
 let activeMint=projectMint,loadedAt=0;
 let walletOpener='';
 const deck=$('#wallet-cabinet'),card=$('#wallet-slide');
 const short=s=>s.length<18?s:s.slice(0,7)+'…'+s.slice(-6);
 function fullNumber(n,d){const power=10n**BigInt(d),fraction=d?(n%power).toString().padStart(d,'0').replace(/0+$/,''):'';return (n/power).toLocaleString('en-US')+(fraction?'.'+fraction:'')}
 function numberShort(n,d){const p=10n**BigInt(d);for(const [k,label] of [[1000000000n,'B'],[1000000n,'M'],[1000n,'K']]){
  if(n>=k*p){const hundredths=n*100n/(k*p);return (hundredths/100n).toString()+((hundredths%100n)?'.'+(hundredths%100n).toString().padStart(2,'0').replace(/0$/,''):'')+label}
 }return fullNumber(n,d)}
 function percent(n,total){if(!total)return '—';const v=n*1000000n/total;if(!v&&n)return '<0.0001%';return (v/10000n)+((v%10000n)?'.'+(v%10000n).toString().padStart(4,'0').replace(/0+$/,''):'')+'%'}
 function walletPrint(seed){
  // A deterministic identicon lets visitors recognize the same public owner between refreshes.
  let h=2166136261;for(const ch of seed)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  let cells='';for(let y=0;y<9;y++){for(let x=0;x<5;x++){h=(Math.imul(h,1664525)+1013904223)>>>0;if(!(h>>>31))continue;cells+='<rect x="'+x+'" y="'+y+'" width=".89" height=".89"/>';if(x!==4)cells+='<rect x="'+(8-x)+'" y="'+y+'" width=".89" height=".89"/>'}}
  return '<svg viewBox="-1 -1 11 11" aria-hidden="true" fill="currentColor">'+cells+'</svg>';
 }
 function current(){return register.rows[index]}
 function walletPass(w){
  const {mode,decimals}=register;
  const role=mode==='reference'?'Reference holder':tier(w.raw,decimals);
  const label=mode==='demo'?'SPECIMEN CARD':mode==='reference'?'REFERENCE MINT':'ON-CHAIN RECORD';
  return '<span class="wallet-pass-head"><span>'+icon('fingerprint')+' ARCHIVE REGISTRY</span><small>'+label+'</small></span><span class="wallet-plastic"><span class="wallet-chip"></span><span>RANK <b>№ '+pad(index+1)+'</b></span></span><span class="wallet-id">'+escapeHTML(short(w.owner))+'</span><span class="wallet-pass-foot"><span>'+escapeHTML(role)+'</span><i class="wallet-network">◎</i></span>';
 }
 function status(){const r=register;if(r.mode==='demo')return 'Preview register · fictional token balances';if(r.mode==='empty')return 'No positive balances at finalized slot '+r.slot;return (r.mode==='reference'?'Reference mint':'Project mint')+' '+short(r.mint)+' · finalized slot '+r.slot+' · '+new Date(loadedAt).toLocaleTimeString('en-GB',{timeZone:'UTC'})+' UTC'}
 function paint(animate=false){
  const r=register,w=current(),demo=r.mode==='demo';
  $('#wallet-prev').disabled=$('#wallet-next').disabled=$('#wallet-pause').disabled=r.rows.length<2;
  $('#wallet-page').textContent=(w?pad(index+1):'00')+' / '+pad(r.rows.length);
  $('#wallet-refresh').hidden=!activeMint;
  $('#wallet-source').innerHTML=icon('link')+(activeMint?'Change mint':'Load a mint');
  $('#wallet-feed').textContent=status();
  if(!w){card.innerHTML='<div class="wallet-empty"><h3>No wallet records.</h3><p>There are no eligible owners with a positive token balance in this snapshot.</p></div>';return}
  const whole=fullNumber(w.raw,r.decimals),isMillions=w.raw>=1000000n*10n**BigInt(r.decimals);
  card.innerHTML='<button type="button" id="wallet-card-trigger" class="wallet-pass wallet-card-trigger" aria-haspopup="dialog" aria-label="Open wallet '+(index+1)+' of '+r.rows.length+'">'+walletPass(w)+'</button><div class="wallet-facts"><div class="kicker">'+(demo?'SAMPLE BALANCE':r.mode==='reference'?'REFERENCE TOKEN BALANCE':'VERIFIED TOKEN BALANCE')+'</div><h3>'+escapeHTML(numberShort(w.raw,r.decimals))+' <em>'+escapeHTML(r.token)+'</em></h3><p title="'+escapeHTML(whole)+'">'+escapeHTML(whole)+' tokens'+(isMillions?' · million-token holder':'')+'</p><div class="wallet-metrics"><div><small>Share of supply</small><strong>'+escapeHTML(percent(w.raw,r.total))+'</strong></div><div><small>Wallet identicon</small><span class="wallet-ident">'+walletPrint(w.owner)+'</span></div></div><div class="wallet-links"><button class="small-btn" id="wallet-inspect" aria-haspopup="dialog">'+icon('file')+' Wallet dossier</button>'+(demo?'':'<a class="small-btn" href="https://solscan.io/account/'+w.owner+'" target="_blank" rel="noopener noreferrer">'+icon('open')+' View on Solscan</a>')+'</div></div>';
  for(const selector of ['#wallet-card-trigger','#wallet-inspect']){
   $(selector).onclick=()=>{walletOpener=selector;inspect()};
  }
  if(animate)reflowAnimation(card);
 }
 function inspect(){
  const r=register,w=current();if(!w)return;const demo=r.mode==='demo';
  const controls='<div class="wallet-nav wallet-dialog-nav"><button type="button" id="wallet-dialog-prev" class="icon-button" aria-label="Previous wallet"'+(r.rows.length<2?' disabled':'')+'>'+icon('left')+'</button><span class="label" aria-live="polite">'+pad(index+1)+' / '+pad(r.rows.length)+'</span><button type="button" id="wallet-dialog-next" class="icon-button" aria-label="Next wallet"'+(r.rows.length<2?' disabled':'')+'>'+icon('right')+'</button></div>';
  const identity='<div class="fact-box"><small>'+(demo?'Demonstration identifier':'Owner address')+'</small><p class="mono-value">'+escapeHTML(w.owner)+'</p></div>';
  const figures='<div class="token-grid"><div class="fact-box"><small>Token balance</small><p>'+escapeHTML(fullNumber(w.raw,r.decimals))+' '+escapeHTML(r.token)+'</p></div><div class="fact-box"><small>Share of supply</small><p>'+escapeHTML(percent(w.raw,r.total))+'</p></div></div>';
  const note=demo?'This practice card uses a fictional balance. Load a public mint to see real top owners and open their addresses on Solscan.':'Balances are aggregated by owner. An owner address can belong to a person, an exchange, a pool or another program.';
  const links=demo?'<button id="wallet-open-source" class="btn primary">'+icon('link')+' Load a public mint</button>':'<a class="btn primary" href="https://solscan.io/account/'+w.owner+'" target="_blank" rel="noopener noreferrer">'+icon('open')+' View wallet on Solscan</a><a class="btn secondary" href="https://solscan.io/token/'+r.mint+'" target="_blank" rel="noopener noreferrer">View mint</a>';
  showDialog('wallet','WALLET FILE / '+(demo?'SPECIMEN':'PUBLIC RECORD'),'<div class="wallet-dialog-head"><h2 class="dialog-title" id="dialog-title">Wallet № '+pad(index+1)+'.</h2>'+controls+'</div><div class="wallet-dialog-slide"><div class="wallet-pass" aria-hidden="true">'+walletPass(w)+'</div><div>'+identity+figures+'</div></div><p class="dialog-intro">'+note+'</p><div class="dialog-tools">'+links+'</div>');
  for(const [selector,direction] of [['#wallet-dialog-prev',-1],['#wallet-dialog-next',1]]){
   $(selector).onclick=()=>turnWallet(direction,selector);
  }
  if(demo)$('#wallet-open-source').onclick=sourceForm;
 }
 function turnWallet(direction,focus=''){
  if(register.rows.length<2)return;
  advance(direction);
  inspect();
  if(focus)$(focus).focus({preventScroll:true});
 }
 function advance(direction){if(!register.rows.length)return;index=(index+direction+register.rows.length)%register.rows.length;paint(true);schedule()}
 function schedule(){clearTimeout(timer);if(playing&&visible&&!document.hidden&&register.rows.length>1)timer=setTimeout(()=>{if(!modal.open&&!deck.matches(':hover')&&!deck.contains(document.activeElement))advance(1);else schedule()},6200)}
 function toggle(){playing=!playing;setPlay();schedule()}
 function setPlay(){const btn=$('#wallet-pause');btn.innerHTML=icon(playing?'pause':'play');btn.setAttribute('aria-label',(playing?'Pause':'Play')+' wallet slideshow');btn.title=btn.ariaLabel}
 $('#wallet-prev').onclick=()=>advance(-1);$('#wallet-next').onclick=()=>advance(1);$('#wallet-pause').onclick=toggle;
 function bindWalletSwipe(el,move){
  let touchStart=null;
  el.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{touchStart=null});
  el.addEventListener('touchend',e=>{
   if(!touchStart)return;
   const dx=e.changedTouches[0].clientX-touchStart[0],dy=e.changedTouches[0].clientY-touchStart[1];
   touchStart=null;
   if(Math.abs(dx)>60&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1);
  },{passive:true});
 }
 bindWalletSwipe(deck,advance);
 bindWalletSwipe(content,direction=>{if(view==='wallet')turnWallet(direction)});
 modal.addEventListener('keydown',e=>{
  if(view!=='wallet'||!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const focus=e.target.id==='wallet-dialog-prev'||e.target.id==='wallet-dialog-next'?'#'+e.target.id:'';
  turnWallet(e.key==='ArrowLeft'?-1:1,focus);
 });
 modal.addEventListener('close',()=>{
  if(!walletOpener)return;
  $(walletOpener)?.focus({preventScroll:true});
  walletOpener='';
 });
 function sourceForm(){
  showDialog('wallet-source','ON-CHAIN REGISTRY / DATA SOURCE','<h2 class="dialog-title" id="dialog-title">Load a public mint.</h2><p class="dialog-intro">Read the current top owners of a Solana token. A mint entered here opens a reference board for this visit.</p><form id="mint-form" class="form-panel"><label for="registry-mint">Solana mint address</label><input class="dialog-input" id="registry-mint" autocomplete="off" required spellcheck="false" placeholder="Paste a token mint"><p class="feedback" id="mint-feedback" role="status"></p><div class="dialog-tools"><button class="btn primary">'+icon('search')+' Load wallets</button>'+(activeMint?'<button type="button" class="btn secondary" id="restore-register">Restore '+(projectMint?'project mint':'specimen board')+'</button>':'')+'</div></form>');
  $('#registry-mint').value=activeMint;
  $('#mint-form').onsubmit=async e=>{e.preventDefault();const input=$('#registry-mint'),el=$('#mint-feedback'),btn=e.target.querySelector('button');const mint=input.value.trim();if(!addressOK(mint)){el.textContent='Enter a valid 32-byte Solana mint address.';return}btn.disabled=true;el.textContent='Reading the mint and finalized token accounts…';try{await load(mint);if(modal.open&&view==='wallet-source')closeModal()}catch(error){el.textContent=error.message}finally{btn.disabled=false}};
  const restore=$('#restore-register');if(restore)restore.onclick=async()=>{request++;activeMint=projectMint;if(projectMint){try{await load(activeMint);closeModal()}catch(e){$('#mint-feedback').textContent=e.message}}else{loading=false;register={rows:fixture,total:1000000000n,decimals:0,mint:'',mode:'demo',token:'$SCAM'};index=0;paint();schedule();closeModal()}};
 }
 async function load(mint){
  const seq=++request;loading=true;
  try{
   const mintAccount=await rpc('getAccountInfo',[mint,{encoding:'jsonParsed',commitment:'finalized'}]);
   const a=mintAccount.value;if(!a||!tokenPrograms.has(a.owner)||a.data?.parsed?.type!=='mint')throw new Error('This address is not an SPL token mint.');
   const snapshot=await rpc('getProgramAccounts',[a.owner,{encoding:'jsonParsed',commitment:'finalized',minContextSlot:mintAccount.context.slot,withContext:true,filters:[{memcmp:{offset:0,bytes:mint}}]}]);
   if(!Array.isArray(snapshot.value)||!Number.isSafeInteger(snapshot.context?.slot))throw new Error('The endpoint returned an incomplete snapshot.');
   const balances=new Map();
   for(const {account} of snapshot.value){const data=account.data?.parsed;if(!data)throw new Error('The endpoint returned an unparsed token account.');if(data.type!=='account'||data.info.mint!==mint)continue;
    const i=data.info,owner=i.owner;if(!addressOK(owner)||!/^\d+$/.test(i.tokenAmount?.amount))throw new Error('The endpoint returned an invalid token account.');
    const n=BigInt(i.tokenAmount.amount);if(n>0n)balances.set(owner,(balances.get(owner)||0n)+n);
   }
   const supply=await rpc('getTokenSupply',[mint,{commitment:'finalized'}]);
   if(supply.context.slot<snapshot.context.slot)throw new Error('The supply reading is behind the holder snapshot. Refresh to retry.');
   const isProject=mint===projectMint;
   const rows=[...balances].filter(([owner])=>!isProject||!excluded.has(owner)).map(([owner,raw])=>({owner,raw})).sort((a,b)=>a.raw===b.raw?(a.owner<b.owner?-1:1):a.raw>b.raw?-1:1).slice(0,isProject ? settings.limit ?? 20 : 20);
   if(seq!==request)return;
   activeMint=mint;index=0;loadedAt=Date.now();register={rows,total:BigInt(supply.value.amount),decimals:supply.value.decimals,mint,slot:snapshot.context.slot,mode:!rows.length?'empty':isProject?'live':'reference',token:isProject?config.ticker:'TOKENS'};paint(true);schedule();
   if(view==='wallet'){if(rows.length)inspect();else closeModal()}
  }catch(e){if(seq!==request)return;const message=e.message.startsWith('This address')?e.message:'Could not retrieve the full owner register. The RPC may limit token scans. Retry or use an indexed RPC in the site configuration.';throw new Error(message)}finally{if(seq===request)loading=false}
 }
 async function refresh(){if(!activeMint||loading)return;$('#wallet-feed').textContent='Reading finalized holder accounts…';try{await load(activeMint)}catch(e){$('#wallet-feed').textContent=status()+' · Update unavailable. '+e.message}}
 $('#wallet-source').onclick=sourceForm;$('#wallet-refresh').onclick=refresh;
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&activeMint&&!loadedAt)refresh();schedule()}).observe(deck);
 document.addEventListener('visibilitychange',schedule);setInterval(()=>{if(visible&&!document.hidden&&!modal.open&&activeMint&&Date.now()-loadedAt>=120000)refresh()},120000);
 setPlay();paint();
})();

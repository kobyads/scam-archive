'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const cases = window.ARCHIVE_CASES;
const config = window.ARCHIVE_CONFIG;
const assets = window.ARCHIVE_ASSETS || {};
const asset = name => assets[name] || 'assets/' + name;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const artFiles = ['ftx','onecoin','bybit','stake','binance','bitconnect','terra','celsius','bitfinex','ronin','quadriga','safemoon','hyperfund','btcst','mtgox'];
const portraits = {'Sam Bankman-Fried':'sam-bankman-fried','Ruja Ignatova':'ruja-ignatova','Changpeng Zhao':'changpeng-zhao','Alex Mashinsky':'alex-mashinsky'};
const coverFile = c => artFiles[Number(c.id)-1] || 'hero';
const archiveArt = c => asset(coverFile(c)+'.webp');
// Coordinates are percentages of each source image at the midpoint of the eyes.
const stampEyes = {
 ftx: [49, 43],
 onecoin: [48, 33],
 binance: [51, 36],
 'sam-bankman-fried': [35, 40],
 'ruja-ignatova': [52, 45],
 'changpeng-zhao': [54, 24],
 'alex-mashinsky': [51, 23]
};
function stampPosition(image){
 const eyes=stampEyes[image];
 return eyes?' style="--stamp-x:'+eyes[0]+'%;--stamp-y:'+eyes[1]+'%"':'';
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pad = num => String(num).padStart(2,'0');
const byId = id => cases.find(c=>c.id===id);
function navigate(href) {
 window.recordArchiveNavigation?.(href);
 location.assign(href);
}
const caseURL = c => 'case-' + (c.slug || c.title.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')) + '.html';
const pageLinks = {token:'token.html',index:'case-files.html',draw:'daily-draw.html',badges:'holder-badges.html',future:'future-file.html',about:'about.html','make-stamp':'stamp-lab.html'};
const reflowAnimation = (el,cls='fade-content') => {if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls)};
const button = (act,label,ico,variant='secondary') => {
 const text=(ico?icon(ico):'')+label, cls='class="btn '+variant+'"';
 return pageLinks[act]?'<a '+cls+' href="'+pageLinks[act]+'">'+text+'</a>':'<button '+cls+' data-act="'+act+'">'+text+'</button>';
};
const external = (href,label) => '<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+escapeHTML(href)+'">'+escapeHTML(label)+'</a>';
const addressOK = str => {
  if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(str||'')) return false;
  const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let n=0n;
  for(const ch of str)n=n*58n+BigInt(alphabet.indexOf(ch));
  const byteCount=n===0n?0:Math.ceil(n.toString(16).length/2);
  return ((str.match(/^1*/)||[''])[0].length+byteCount)===32;
};
const mintReady = addressOK(config.mint);
const xHandle = '@'+config.xHandle;
const xProfile = 'https://x.com/'+encodeURIComponent(config.xHandle);
const pumpURL = mintReady?'https://pump.fun/coin/'+config.mint:'';
const purchase = () => mintReady?'<a class="btn primary" href="'+pumpURL+'" target="_blank" rel="noopener noreferrer">'+icon('coin')+' Buy on pump.fun</a>':'<button class="btn secondary" disabled>'+icon('lock')+' Buy · awaiting launch</button>';
function announce(text){const el=$('#toast');el.textContent=text;clearTimeout(announce.timer);announce.timer=setTimeout(()=>el.textContent='',3400)}
paintIcons();
function initTicker(wire){
 const viewport=wire.parentElement, strip=wire.firstElementChild;
 function fitTicker(){
  const width=strip.getBoundingClientRect().width;
  if(!width)return;
  // Add enough copies to cover the viewport even just before the loop wraps.
  const strips=Math.ceil(viewport.clientWidth/width)+1;
  while(wire.childElementCount<strips){
   const duplicate=strip.cloneNode(true);
   duplicate.setAttribute('aria-hidden','true');
   wire.append(duplicate);
  }
  while(wire.childElementCount>strips)wire.lastElementChild.remove();
  wire.style.setProperty('--wire-distance',-width+'px');
  wire.style.setProperty('--wire-duration',width/76+'s');
  wire.classList.add('wire-ready');
 }
 fitTicker();
 const resize=new ResizeObserver(fitTicker);
 resize.observe(viewport);
 resize.observe(strip);
}
const wire=$('#wire');
if(wire)initTicker(wire);
$$('[data-ticker]').forEach(el=>el.textContent=config.ticker);
$('#menu').onclick=()=>{const open=$('#navigation').classList.toggle('open');$('#menu').setAttribute('aria-expanded',open);$('#menu').setAttribute('aria-label',(open?'Close':'Open')+' navigation')};
$$('#navigation a').forEach(a=>a.addEventListener('click',()=>{$('#navigation').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}));
const featuredCases = cases.filter(item => item.featured !== false);
let startCard=0;
function visibleCases(){return matchMedia('(max-width:560px)').matches?1:matchMedia('(max-width:760px)').matches?2:3}
function renderCards(animate=false){
  const n=visibleCases(), track=$('#card-track');
  if (!featuredCases.length) {
    track.textContent='No featured cases.';
    $('#range').textContent='0 files';
    $('#count').textContent=0;
    $('#case-prev').disabled=$('#case-next').disabled=true;
    return;
  }
  track.innerHTML=Array.from({length:n},(_,i)=>featuredCases[(startCard+i)%featuredCases.length]).map(c=>{
    const stamp=({'Fraud':'SCAM','Enforcement':'GUILTY','Hack':'HACKED'})[c.category] || 'ON FILE';
    return '<a class="case-card" href="'+caseURL(c)+'"  aria-label="Open '+escapeHTML(c.title)+' case file"><span class="card-photo"'+stampPosition(coverFile(c))+'><img loading="lazy" alt="Editorial case illustration for '+escapeHTML(c.title)+'" src="'+archiveArt(c)+'"><span class="filetag">FILE <b>№ '+c.id+'</b></span><span class="stampprint">'+(c.id==='002'?'CHARGED':c.id==='005'?'CASE FILE':stamp)+'</span></span><span class="cardbody"><span class="card-meta"><span class="type">'+escapeHTML(c.category)+'</span><span>'+escapeHTML(c.date)+'</span></span><b class="card-title">'+escapeHTML(c.title)+'</b><span class="card-amount"><b>'+escapeHTML(c.amount)+'</b> '+escapeHTML(c.metric)+'</span></span></a>';
  }).join('');
  $('#range').textContent='FILE '+pad(startCard+1)+' / '+pad(featuredCases.length);
  $('.rail-mark').style.setProperty('--progress',((startCard+1)/featuredCases.length*100)+'%');
  $('#count').textContent=featuredCases.length;
  if(animate)reflowAnimation(track);
}
function moveCards(n){startCard=(startCard+n+featuredCases.length)%featuredCases.length;renderCards(true)}
if($('#card-track')){
 $('#case-prev').onclick=()=>moveCards(-visibleCases());$('#case-next').onclick=()=>moveCards(visibleCases());
 for(const bp of [560,760])matchMedia('(max-width:'+bp+'px)').addEventListener('change',()=>renderCards());
 renderCards();
}
function daily(){return featuredCases[Math.floor(Date.now()/86400000)%featuredCases.length]}
function updateDaily(){
 const c=daily(), teaser=$('#daily-title'), feature=$('#daily-page');
 if(!c){if(teaser)teaser.textContent='Browse the case archive';return}
 if(teaser)teaser.textContent=c.title+' / '+c.subtitle;
 if(feature){
  const date=new Date().toISOString().slice(0,10);
  feature.innerHTML='<article class="daily-feature"><figure><img src="'+archiveArt(c)+'" alt="Editorial illustration for '+escapeHTML(c.title)+'"><figcaption>CASE ILLUSTRATION / FILE № '+c.id+'</figcaption></figure><div class="daily-feature-copy"><div class="kicker">'+date+' UTC / '+escapeHTML(c.category)+'</div><h2>'+escapeHTML(c.title)+'<span class="red">.</span></h2><div class="daily-amount"><strong>'+escapeHTML(c.amount)+'</strong><span>'+escapeHTML(c.metric)+'</span></div><p>'+escapeHTML(c.summary)+'</p><div class="actions"><a class="btn primary" href="'+caseURL(c)+'">'+icon('folder')+' Read the case</a>'+button('index','All case files','grid')+'</div></div></article>';
 }
}
updateDaily();
let heroIndex=0,cycleOn=!reduceMotion.matches,cycleTimer,heroInView=true,mammothClicks=0,mammothIdle;
const board=$('#board'), heroImages=['hero.webp',null,'diploma.webp'];
function heroSlide(n,manual=false){
 heroIndex=(n+3)%3;
 if(heroIndex===1 && !featuredCases.length)heroIndex=2;
 const d=daily() || {title:"",subtitle:"",amount:"",metric:"",id:""};
 const slides=[
  {title:['THE SCAM','ARCHIVE.'],label:'ON-CHAIN INVESTIGATIONS',deck:'Crypto’s most notorious cases, pinned to one wall.<br>Follow the money. Stamp the evidence.',caption:'EXHIBIT A &nbsp;/&nbsp; THE MAMMOTH',primary:['folder','Explore case files'],secondary:['stamp','Stamp a face'],alt:'Mammoth polaroid with a SCAM stamp, red yarn and a redacted bank card.'},
  {title:['DAILY','DOSSIER.'],label:'TODAY’S FEATURED FILE',deck:escapeHTML(d.title)+' / '+escapeHTML(d.subtitle)+'.<br>'+escapeHTML(d.amount)+' · '+escapeHTML(d.metric)+'.',caption:'EXHIBIT B &nbsp;/&nbsp; FILE '+d.id,primary:['folder','Read today’s file'],secondary:['grid','Full index'],alt:'Editorial illustration for '+d.title},
  {title:['BLACK','DIPLOMA.'],label:'FROM THE ARTIFACT VAULT',deck:'An obsidian book for the archive’s top holders.<br>Turn the relic. Open the field guide.',caption:'EXHIBIT C &nbsp;/&nbsp; THE BLACK DIPLOMA',primary:['book','Inspect the relic'],secondary:['info','Draw info'],alt:'Blackened steel diploma cover with a sculpted mammoth crest.'}
 ];
 const s=slides[heroIndex];
 $('#hero-title').innerHTML='<span>'+s.title[0]+'</span><strong>'+s.title[1]+'</strong>';
 $('#hero-kicker').textContent=s.label;$('#hero-deck').innerHTML=s.deck;$('#hero-caption').innerHTML='<span class="crosshair"></span>'+s.caption;
 $('#hero-art').src=heroIndex===1?archiveArt(d):asset(heroImages[heroIndex]);$('#hero-art').alt=s.alt;
 $('#art-panel').className='hero-art mode-'+heroIndex;$('#art-target').setAttribute('aria-label',['Inspect the mammoth exhibit','Open today’s case','Inspect the Black Diploma'][heroIndex]);
 $('#hero-primary').innerHTML=icon(s.primary[0])+s.primary[1];$('#hero-secondary').innerHTML=icon(s.secondary[0])+s.secondary[1];
 $('#hero-primary').href=['case-files.html','daily-dossier.html','black-diploma.html'][heroIndex];
 $('#hero-secondary').href=['stamp-lab.html','case-files.html','daily-draw.html'][heroIndex];
 $('#slide-index').textContent=pad(heroIndex+1);
 $('#slide-bars').innerHTML=slides.map((x,i)=>'<button aria-current="'+(i===heroIndex)+'" aria-label="Show '+x.label.toLowerCase()+'" data-slide="'+i+'"></button>').join('');
 $('#mammoth-line').textContent='';
 if(manual){reflowAnimation($('#hero-title'));reflowAnimation($('#hero-art'));resetCycle()}
}
function resetCycle(){clearTimeout(cycleTimer);if(board&&cycleOn&&heroInView&&!document.hidden&&!$('#modal').open)cycleTimer=setTimeout(()=>{if(!board.matches(':hover')&&!board.contains(document.activeElement))heroSlide(heroIndex+1);resetCycle()},13500)}
function cycleButton(){$('#cycle').innerHTML=icon(cycleOn?'pause':'play');$('#cycle').title=($('#cycle').ariaLabel=cycleOn?'Pause rotation':'Resume rotation')}
if(board){
board.addEventListener('dragstart',event=>event.preventDefault());
$('#cycle').onclick=()=>{cycleOn=!cycleOn;cycleButton();resetCycle()};
$('#art-target').onclick=()=>{
 if(heroIndex===1)return navigate(caseURL(daily()));
 if(heroIndex===2)return navigate('black-diploma.html');
 mammothClicks++;resetCycle();clearTimeout(mammothIdle);
 if(mammothClicks>=10){mammothClicks=0;$('#mammoth-line').textContent='';openBank();return}
 $('#mammoth-line').textContent=mammothClicks+' / 10'+(mammothClicks>=7?' · Getting the card…':' · Exhibit disturbed');
 mammothIdle=setTimeout(()=>$('#mammoth-line').textContent='',2500)
};
heroSlide(0);cycleButton();resetCycle();
new IntersectionObserver(items=>{heroInView=items[0].isIntersecting;resetCycle()}).observe(board);
document.addEventListener('visibilitychange',resetCycle);
}
let lastDay=new Date().toISOString().slice(0,10);
if(board||$('#daily-page'))setInterval(()=>{const day=new Date().toISOString().slice(0,10);if(day!==lastDay){lastDay=day;updateDaily();if(heroIndex===1)heroSlide(1)}},30000);
const modal=$('#modal'), content=$('#dialog-content');let view='',fileIndex=0,subjectIndex=0,pageIndex=0,openingFocus=null;
function showDialog(type,label,html,animate=true){
 const panel=$('[data-view="'+type+'"]');
 if(panel){
  panel.innerHTML=html.replace('id="dialog-title"','id="page-content-title"');
  if(animate)reflowAnimation(panel);
  return;
 }
 const wasOpen=modal.open;view=type;modal.className='dialog-'+type;$('#dialog-label').textContent=label;content.innerHTML=html;
 if(!wasOpen){openingFocus=document.activeElement;modal.showModal();$('#dialog-close').focus({preventScroll:true});resetCycle()}
 modal.scrollTop=0;if(animate)reflowAnimation(content);
}
function closeModal(){
 if(!modal.open)return;
 if(view==='book'&&!reduceMotion.matches){modal.classList.add('leaving');setTimeout(()=>{if(modal.open&&modal.classList.contains('leaving'))modal.close()},235)}else modal.close();
}
modal.addEventListener('close',()=>{view='';modal.classList.remove('leaving');if(openingFocus?.isConnected)openingFocus.focus({preventScroll:true});resetCycle()});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
modal.addEventListener('click',e=>{if(e.target===modal){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal()}});
$('#dialog-close').onclick=closeModal;
function arrows(label,pos,len){return '<div class="mini-nav"><button class="icon-button" data-act="'+label+'-prev" aria-label="Previous '+label+'"'+(len<2?' disabled':'')+'>'+icon('left')+'</button><span>'+pad(pos+1)+' / '+pad(len)+'</span><button class="icon-button" data-act="'+label+'-next" aria-label="Next '+label+'"'+(len<2?' disabled':'')+'>'+icon('right')+'</button></div>'}
function openFile(id,person=0){
 fileIndex=cases.findIndex(c=>c.id===id);if(fileIndex<0)return;
 const c=cases[fileIndex];subjectIndex=(person+c.people.length)%c.people.length;
 const p=c.people[subjectIndex],photo=Object.hasOwn(portraits,p.name)?portraits[p.name]:undefined;
 const img=photo?asset('people/'+photo+'.webp'):asset('bybit.webp');
 const alt=photo?'Photograph of '+p.name:'Editorial illustration of an anonymous figure seen from behind';
 const visual='<img src="'+img+'" alt="'+escapeHTML(alt)+'">';
 const credit=photo?'Archive photograph':'Editorial illustration';
 const card='<div class="subject"><div class="subject-picture"'+stampPosition(photo)+'>'+visual+'<span class="stampprint">'+escapeHTML(p.stamp)+'</span><span class="picture-credit">'+credit+'</span></div><div class="subject-info"><small>'+escapeHTML(p.stamp)+'</small><h3>'+escapeHTML(p.name)+'</h3><span class="role">'+escapeHTML(p.role)+'</span><p>'+escapeHTML(p.note)+'</p><blockquote>“'+escapeHTML(p.quote)+'”<cite>'+escapeHTML(p.quoteBy)+'</cite></blockquote></div></div>';
 const list=c.people.map((person,i)=>'<button type="button" class="subject-tab" data-subject="'+i+'" aria-pressed="'+(i===subjectIndex)+'"><span>'+pad(i+1)+'</span><b>'+escapeHTML(person.name)+'</b></button>').join('');
 const sources='<div class="token-rule dossier-sources"><b>PRIMARY SOURCES</b><p>'+external(c.source,c.sourceName)+(p.source?' &nbsp; '+external(p.source,'Subject source'):'')+(c.amountSource?' &nbsp; '+external(c.amountSource,'Amount source'):'')+(photo?' &nbsp; <button class="source-link" data-act="credits">Photo credit</button>':'')+'</p></div>';
 const before=cases[(fileIndex+cases.length-1)%cases.length],after=cases[(fileIndex+1)%cases.length];
 const fileNav='<div class="next-case-links"><a class="small-btn" href="'+caseURL(before)+'">'+icon('left')+'<span>Previous case <b>'+escapeHTML(before.title)+'</b></span></a><a class="small-btn" href="'+caseURL(after)+'"><span>Next case <b>'+escapeHTML(after.title)+'</b></span>'+icon('right')+'</a></div>';
 const share='<div class="case-share-tools">'+external(xProfile,xHandle)+draftLink(caseCaption(c),'text-btn','Share case')+'</div>';
 showDialog('file','CASE FILE № '+c.id+' / '+c.category,'<div class="file-person-head"><h2 id="dialog-title">People &amp; parties</h2>'+arrows('subject',subjectIndex,c.people.length)+'</div><div class="subject-switcher" aria-label="Case subjects">'+list+'</div>'+card+sources+'<div class="dialog-foot"><a class="text-btn" href="case-files.html">'+icon('grid')+' Full index</a>'+share+'</div>'+fileNav);
}
function selectSubject(index, selector){
 const c=cases[fileIndex], slot=(index+c.people.length)%c.people.length;
 openFile(c.id,slot);
 if($('[data-file-id]'))history.replaceState(null,'','#subject-'+(slot+1));
 if(selector)$(selector)?.focus({preventScroll:true});
}
function nextSubject(delta){
 selectSubject(subjectIndex+delta,'[data-act="subject-'+(delta>0?'next':'prev')+'"]');
}
let filters={query:'',category:'All types',order:window.ARCHIVE_MANAGED?'Editorial order':'Timeline'};
function openIndex(){
 showDialog('index','ARCHIVE DIRECTORY / '+cases.length+' FILES','<div class="index-tools"><input class="dialog-input" id="index-query" placeholder="Search case or person…" aria-label="Search case or person"><select class="dialog-select" id="index-type" aria-label="Case category"><option>All types</option><option>Fraud</option><option>Hack</option><option>Enforcement</option></select><select class="dialog-select" id="index-order" aria-label="Sort order">'+(window.ARCHIVE_MANAGED ? '<option>Editorial order</option>' : '')+'<option>Timeline</option><option>Newest first</option><option>File number</option></select></div><div class="index-list" id="index-list"></div><div class="index-count" id="index-count" aria-live="polite"></div>');
 $('#index-query').value=filters.query;$('#index-type').value=filters.category;$('#index-order').value=filters.order;
 function list(){
 filters={query:$('#index-query').value,category:$('#index-type').value,order:$('#index-order').value};
 const q=filters.query.trim().toLowerCase();
 const matches=cases.filter(c=>(filters.category==='All types'||c.category===filters.category)&&[c.title,c.subtitle,c.year,c.category,...c.people.map(p=>p.name)].join(' ').toLowerCase().includes(q));
 if(filters.order==='Timeline'||filters.order==='Newest first')matches.sort((a,b)=>a.sortDate.localeCompare(b.sortDate)*(filters.order==='Timeline'?1:-1));
 $('#index-list').innerHTML=matches.length?matches.map(c=>'<a class="index-row" href="'+caseURL(c)+'"><span class="yr">'+c.year+'</span><img class="index-thumb" loading="lazy" src="'+archiveArt(c)+'" alt=""><span class="index-record"><b>'+escapeHTML(c.title)+'</b><span>'+escapeHTML(c.subtitle)+'</span><small>'+escapeHTML(c.date)+' · '+escapeHTML(c.category)+'</small></span><span class="amount">'+escapeHTML(c.amount)+'<small>'+escapeHTML(c.metric)+'</small></span></a>').join(''):'<p class="no-result">No matching file. Try a shorter name or another case type.</p>';
 $('#index-count').textContent=matches.length+' of '+cases.length+' selected cases';
 }
 $('#index-query').oninput=list;$('#index-type').onchange=list;$('#index-order').onchange=list;list();
}
function tweetURL(text){return 'https://x.com/intent/tweet?'+new URLSearchParams({text})}
function draftLink(caption,style,label){
 return '<a class="'+style+'" href="'+escapeHTML(tweetURL(caption))+'" target="_blank" rel="noopener noreferrer">'+icon('x')+' '+label+'</a>';
}
function xCaption(hook,link,tags){
 const token=config.tokenName+' ('+config.ticker+')';
 const contract=mintReady?config.mint:'TBA';
 return hook+'\n'+new URL(link,config.siteUrl).href+'\n\n'+xHandle+' · '+token+'\nContract: '+contract+'\n#ScamArchive '+tags;
}
function caseCaption(c){
 const tag={Fraud:'#CryptoFraud',Hack:'#CryptoHack',Enforcement:'#CryptoNews'}[c.category];
 return xCaption(c.title+': '+c.subtitle+'. '+c.amount+' — '+c.metric+'. Read the file:',caseURL(c),tag);
}
function openFuture(){
 showDialog('future','UNASSIGNED / NEXT CASE','<h2 class="dialog-title" id="dialog-title">Your space on the wall.</h2><p class="dialog-intro">There’s an empty pin for the next case and a blank polaroid for you. Claim the second one.</p><div class="token-rule"><b>Future case intake</b><p>A dated primary source, a figure above $500,000 and a clear account of who did what. New files enter the board after editorial review.</p></div><div class="dialog-tools">'+button('make-stamp','Make my polaroid','stamp','primary')+'<a class="btn secondary" target="_blank" rel="noopener noreferrer" href="'+tweetURL(xCaption('Case lead\nCase: \nDate: \nAmount and what it measures: \nPrimary source: ','future-file.html','#Crypto'))+'">'+icon('x')+' Draft a case lead</a></div>');
}
function openToken(){
 const mint=mintReady?escapeHTML(config.mint):'Awaiting verified mint';
 showDialog('token','SOLANA / TOKEN DOSSIER','<h2 class="dialog-title" id="dialog-title">'+escapeHTML(config.ticker)+' on file.</h2><p class="dialog-intro">“Free the scam on the internet and in crypto.” The mammoth’s campaign slogan, printed on every imaginary membership card.</p><div class="token-grid"><div class="fact-box"><small>Solana mint</small><p class="mono-value">'+mint+'</p></div><div class="fact-box"><small>Declared developer wallet</small><p class="mono-value">'+(addressOK(config.developerWallet)?escapeHTML(config.developerWallet):'Disclosure pending')+'</p></div></div><div class="dialog-tools">'+purchase()+(mintReady?button('copy-mint','Copy mint','copy'):'')+'</div><div class="token-rule"><b>The dev’s lunch tab</b><p>The proposed launch policy allows the developer to sell from the disclosed wallet. Sale dates, amounts and transaction links belong in this file. The community runs the archive.</p></div><div class="token-rule"><b>Follow the wallets</b><p>Disclosed wallets and transaction histories can be inspected individually. Independent ownership and undisclosed allocations have yet to be verified.</p></div><div class="token-rule"><b>Burn ledger</b><p>'+(config.burnTransactions.length?config.burnTransactions.map(tx=>external('https://solscan.io/tx/'+encodeURIComponent(tx),'Burn receipt')).join(' · '):'No verified burns filed. Voluntary burns of lawfully held tokens appear here with a public transaction receipt.')+'</p></div><div class="token-rule"><b>Archive dispatches</b><p>'+external(xProfile,xHandle)+'</p></div><div class="dialog-tools">'+button('badges','Holder badges','fingerprint')+button('draw','Daily diploma','book')+'</div>');
}
function openBank(){
 showDialog('bank','HIDDEN EXHIBIT / TEN TAPS','<h2 class="dialog-title" id="dialog-title">The mammoth delivers.</h2><div class="delivery-line"><img class="bank-actor" alt="The mammoth" src="'+asset('mammoth.webp')+'"><span>“I agreed to this myself.”</span></div><div class="bank-scene"><div class="bank-card"><div class="bank-front">MAMMOTH BANK</div><div class="bank-back"><div class="bank-stripe"></div><small>MAMMOTH BANK · EXHIBIT A</small><b>$SCAM CONTRACT</b><code>'+(mintReady?escapeHTML(config.mint):'UNISSUED / verified Solana mint pending')+'</code>'+purchase()+'</div></div></div><div class="dialog-foot"><p class="dialog-intro">Ten taps. One very voluntary mammoth.</p>'+button('token','Token dossier','coin')+'</div>');
}
function openCredits(){
 showDialog('credits','ARCHIVE / IMAGE SOURCES','<h2 class="dialog-title" id="dialog-title">Photo credits.</h2><p class="dialog-intro">Dossier photographs are cropped and displayed in monochrome. Covers, evidence stills and the mammoth are editorial illustrations. The hooded figure is a generic illustration used when a verified portrait is unavailable.</p>'+[
 ['Sam Bankman-Fried','Cointelegraph, Bitcoin 2021','https://commons.wikimedia.org/wiki/File:Sam_Bankman-Fried.png','CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],
 ['Ruja Ignatova','FBI wanted poster, June 2022','https://commons.wikimedia.org/wiki/File:Ruja_Ignatova_FBI_(rightpic).jpg','Public domain (US)',''],
 ['Changpeng Zhao','Piaras Ó Mídheach / Web Summit via Sportsfile, 2022','https://commons.wikimedia.org/wiki/File:PO1_3369_(52470342437).jpg','CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],
 ['Alex Mashinsky','Piaras Ó Mídheach / Web Summit via Sportsfile, 2021','https://commons.wikimedia.org/wiki/File:2021_-_Centre_Stage_PO1_0057_(51654289843).jpg','CC BY 2.0','https://creativecommons.org/licenses/by/2.0/']
 ].map(([name,author,url,lic,terms])=>'<div class="token-rule"><b>'+name+'</b><p>'+author+' · '+external(url,'Original image')+' · '+(terms?external(terms,lic):lic)+'</p></div>').join(''));
}
function openAbout(){showDialog('about','ARCHIVE / EDITORIAL NOTE','<h2 class="dialog-title" id="dialog-title">Behind the board.</h2><p class="dialog-intro">The mammoth is our willing fall guy. He signed up for the stamp, the bank card and the joke. Real victims never signed up to be deceived.</p><div class="token-rule"><b>“Don’t buy a lot. Only too much.”</b><p>A line from the archive’s fictional trading desk. Holder titles are community characters. The real people in the archive have no stated affiliation with the token.</p></div><div class="token-rule"><b>What gets a file</b><p>This selection covers major crypto frauds, thefts and enforcement actions above $500,000. Each date identifies a specific event. Quotes are attributed source excerpts.</p></div><div class="dialog-tools">'+button('index','Explore the index','grid')+button('credits','Photo credits','file')+'</div>')}
const pages=[
 {label:'FIELD GUIDE',title:'The Black Diploma',text:['One black cover. One curator’s seal per UTC day. The holder edition carries its date, a numbered archive seal and the wallet selected in the published draw.','The field guide stays open to every visitor. The daily curator gets the right to nominate one sourced case for the next editorial review.'],foot:'Vault edition / Curator’s manual'},
 {label:'SCHEME FILE / 01',title:'When new money paid old promises',text:['BitConnect promoted an automated lending return. Prosecutors described the payouts as a Ponzi scheme. Fresh deposits kept the appearance of earnings alive.','Evidence question: where did the returns actually come from? A dashboard balance cannot answer that on its own.'],caseId:'006'},
 {label:'SCHEME FILE / 02',title:'The invisible balance sheet',text:['Customers saw balances on FTX while their deposits funded Alameda Research. Public promises about custody told a very different story from the accounting.','Evidence question: who controlled the assets, and who could borrow them?'],caseId:'001'},
 {label:'SCHEME FILE / 03',title:'The lock that wasn’t',text:['SafeMoon promoted its liquidity as locked. The case record describes insiders keeping access and diverting assets for personal benefit.','Evidence question: what do the contract permissions and transaction history show?'],caseId:'012'},
 {label:'HOLDER EDITION',title:'How a seal is awarded',text:['Proposed daily cutoff: 00:00 UTC. An archived snapshot ranks the twenty largest eligible owners by total token balance. Declared developer, treasury, pool and burn addresses are excluded. Each qualifying owner gets one entry.','The published list is fixed before a later block supplies the draw seed. The receipt contains the date, snapshot slot, seed block and winning wallet so anyone can replay it.'],draw:true},
 {label:'CONTRACT RECORD',title:'The launch page',text:['The mint printed here is the same one shown on the mammoth’s card. Match it against the token dossier before opening the market.'],token:true}
];
function openBook(n=0){
 pageIndex=Math.max(0,Math.min(n,pages.length-1));const p=pages[pageIndex];
 showDialog('book','OBSIDIAN FIELD GUIDE / PAGE '+pad(pageIndex+1),' <h2 class="dialog-title" id="dialog-title">The Black Diploma.</h2><article class="paper-reading book-flip"><small>'+p.label+'</small><h3>'+p.title+'</h3>'+p.text.map(t=>'<p>'+t+'</p>').join('')+(p.caseId?'<p class="page-ref">Evidence: '+external(byId(p.caseId).source,byId(p.caseId).sourceName+', file '+p.caseId)+'</p>':'')+(p.foot?'<p class="page-ref">'+p.foot+'</p>':'')+(p.token?'<p class="page-ref mono-value">'+(mintReady?escapeHTML(config.mint):'Contract status / awaiting verified mint')+'</p>':'')+'</article>'+(p.draw?button('draw','Inspect the daily draw','info'):'')+(p.token?'<div class="dialog-tools">'+purchase()+button('token','Token dossier','coin')+'</div>':'')+'<div class="dialog-foot bookpage-nav"><button class="small-btn" data-act="page-prev" '+(pageIndex===0?'disabled':'')+'>'+icon('left')+' Previous page</button><span class="label">'+pad(pageIndex+1)+' / '+pad(pages.length)+'</span><button class="small-btn" data-act="page-next" '+(pageIndex===pages.length-1?'disabled':'')+'>Next page '+icon('right')+'</button></div>',false);
}
const book=$('#book');
if(book)initializeDiploma(book);

function initializeDiploma(book){
 let angle=-16, tilt=-5, drag=null, visible=false, holdSpinUntil=0, lastFrame=0;
 function pose(){
  book.style.transform='rotateX('+tilt+'deg) rotateY('+angle+'deg)';
 }
 function rotate(step){
  angle+=step;
  holdSpinUntil=performance.now()+2000;
  pose();
 }
 function spin(now){
  if(visible&&!document.hidden&&!drag&&!modal.open&&now>holdSpinUntil){
   angle+=Math.min(now-lastFrame,40)*0.008;
   pose();
  }
  lastFrame=now;
  requestAnimationFrame(spin);
 }
 function bindDrag(control,activate){
  let suppressClick=false;
  control.addEventListener('pointerdown',event=>{
   if(event.button!==0||drag)return;
   suppressClick=false;
   drag={pointer:event.pointerId,x:event.clientX,y:event.clientY,angle,tilt,moved:false};
   control.setPointerCapture(event.pointerId);
  });
  control.addEventListener('pointermove',event=>{
   if(drag?.pointer!==event.pointerId)return;
   const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
   if(!drag.moved&&Math.abs(dx)+Math.abs(dy)<=4)return;
   drag.moved=true;
   angle=drag.angle+dx*.85;
   tilt=Math.max(-40,Math.min(40,drag.tilt-dy*.35));
   pose();
  });
  function stopDrag(event){
   if(drag?.pointer!==event.pointerId)return;
   suppressClick=drag.moved;
   drag=null;
   holdSpinUntil=performance.now()+1700;
  }
  control.addEventListener('pointerup',stopDrag);
  control.addEventListener('pointercancel',stopDrag);
  control.addEventListener('lostpointercapture',stopDrag);
  control.onclick=event=>{
   if(!suppressClick||event.detail===0)activate();
   suppressClick=false;
  };
 }
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe(book.closest('.relic-bay'));
 requestAnimationFrame(spin);
 bindDrag(book,()=>openBook());
 bindDrag($('#rotate-diploma'),()=>rotate(45));
 $('#inspect-diploma').onclick=()=>openBook();
 book.onkeydown=event=>{
  if(event.key==='Enter'||event.key===' '){
   event.preventDefault();
   openBook();
  }else if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();
   rotate(event.key==='ArrowLeft'?-22:22);
  }
 };
}
function tier(balance,decimals=0){return balance<=0n?'Unfiled visitor':balance<100000n*10n**BigInt(decimals)?'Voluntary Mammoth':'Scammer-Verified'}
function openBadges(){
 showDialog('badges','COMMUNITY REGISTRY / BALANCE TIERS','<h2 class="dialog-title" id="dialog-title">Check a holder badge.</h2><p class="dialog-intro">The wallet’s total $SCAM balance sets its community title. Lookups read public token accounts and require no signature.</p><div class="form-panel"><label for="sample-balance">Try a sample balance ($SCAM)</label><input class="dialog-input" id="sample-balance" type="number" min="0" step="1" max="1000000000000" value="50000"><div class="tier-result" id="sample-role" aria-live="polite"></div></div><form id="lookup-form" class="form-panel"><label for="lookup-owner">Solana wallet address</label><input id="lookup-owner" class="dialog-input" placeholder="Public wallet address" autocomplete="off" spellcheck="false" '+(!mintReady?'disabled':'required')+'><div class="dialog-tools"><button class="btn secondary" id="lookup-btn" '+(!mintReady?'disabled':'')+'>'+icon('wallet')+' Look up balance</button></div><p class="feedback" id="lookup-result" aria-live="polite">'+(mintReady?'':'Live lookups open when the verified mint is published.')+'</p></form>');
 function sample(){const s=$('#sample-balance').value;$('#sample-role').innerHTML=/^\d{1,13}$/.test(s)&&Number(s)<=1e12?'<small>PREVIEW TITLE</small><b>'+tier(BigInt(s))+'</b>':'Enter a whole number from 0 to 1 trillion.'}
 $('#sample-balance').oninput=sample;sample();
 $('#lookup-form').onsubmit=async e=>{
  e.preventDefault();if(!mintReady)return;
  const result=$('#lookup-result'),btn=$('#lookup-btn'),owner=$('#lookup-owner').value.trim();
  if(!addressOK(owner)){result.textContent='Enter a valid Solana public address.';return}
  btn.disabled=true;result.textContent='Reading finalized token accounts…';
  try{const r=await rpc('getTokenAccountsByOwner',[owner,{mint:config.mint},{encoding:'jsonParsed',commitment:'finalized'}]);
   const amounts=r.value.map(a=>a.account.data.parsed.info.tokenAmount),dec=amounts[0]?.decimals||0;
   const balance=amounts.reduce((sum,a)=>sum+BigInt(a.amount),0n);
   const pow=10n**BigInt(dec),frac=dec?(balance%pow).toString().padStart(dec,'0').replace(/0+$/,''):'';
   result.textContent=tier(balance,dec)+' · '+(balance/pow).toLocaleString('en-US')+(frac?'.'+frac:'')+' $SCAM · finalized slot '+r.context.slot;
  }catch{result.textContent='The Solana endpoint could not complete this lookup. Retry in a moment.'}finally{btn.disabled=false}
 };
}
async function rpc(method,params){
 const res=await fetch(config.rpc,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw new Error('RPC unavailable');
 const data=await res.json();if(data.error||data.result==null)throw new Error('Public record unavailable');return data.result;
}
const dayStamp=()=>new Date().toISOString().slice(0,10);
function fixtureDraw(date){return {date,slot:100000,seedSlot:100150,blockhash:'SPECIMEN-SEED-'+date,owners:Array.from({length:20},(_,i)=>({wallet:'SPECIMEN-'+pad(i+1),balance:String((20-i)*125000)})),demo:true}}
async function calculateDraw(record){
 if(!record.owners?.length||record.owners.length>20||record.seedSlot!==record.slot+150)throw new Error('Incomplete draw record.');
 const seen=new Set();
 for(const owner of record.owners){if(seen.has(owner.wallet)||!/^\d+$/.test(owner.balance)||BigInt(owner.balance)<=0n||(!record.demo&&!addressOK(owner.wallet)))throw new Error('Invalid snapshot roster.');seen.add(owner.wallet)}
 const sorted=[...record.owners].sort((a,b)=>BigInt(a.balance)===BigInt(b.balance)?(a.wallet<b.wallet?-1:1):BigInt(a.balance)>BigInt(b.balance)?-1:1);
 const lines=[record.date,record.slot,record.seedSlot,record.blockhash,...sorted.map(x=>x.wallet+' '+x.balance)].join('\n');
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(lines));
 const hex=[...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('');
 const winner=sorted[Number(BigInt('0x'+hex)%BigInt(sorted.length))];
 return {winner:winner.wallet,hash:hex,serial:record.date.replaceAll('-','')+'-'+hex.slice(0,6).toUpperCase(),inputs:lines};
}
let lastDraw=null;
function openDraw(){
 const date=dayStamp();const live=mintReady?config.draws.find(x=>x.date===date):null;
 showDialog('draw','DAILY AWARD / '+date+' UTC','<h2 class="dialog-title" id="dialog-title">The daily seal.</h2><p class="dialog-intro">One Black Diploma among the top 20 eligible holders. The winning wallet may nominate a sourced case for the board.</p><ol class="rule-list"><li>At the daily cutoff, combine balances by owner. Omit declared developer, treasury, pool and burn addresses.</li><li>Publish the dated top-20 roster and snapshot slot before the seed slot. Equal balances are ordered by wallet address.</li><li>Use the finalized blockhash at snapshot slot + 150. Hash the public inputs and select one entry with equal weight. A skipped seed slot voids that day’s award.</li></ol><div class="draw-box"><small>'+ (live?'PUBLISHED SNAPSHOT':'PRELAUNCH / PRACTICE DRAW')+'</small><p>'+(live?'Replay today’s published snapshot against the Solana seed block.':'No live award is filed today. The practice draw uses twenty labeled sample entries and issues a specimen diploma.')+'</p><div class="dialog-tools"><button class="btn primary" id="run-draw">'+icon('fingerprint')+(live?'Verify and replay draw':'Run practice draw')+'</button>'+button('book-rules','Read holder rules','book')+'</div><output id="draw-output" aria-live="polite"></output><div id="draw-extra"></div></div>');
 $('#run-draw').onclick=async()=>{const btn=$('#run-draw'),out=$('#draw-output'),extra=$('#draw-extra');btn.disabled=true;out.textContent='Opening the register…';
  try{const record=live?{...live,demo:false}:fixtureDraw(date);
   if(live){const block=await rpc('getBlock',[record.seedSlot,{commitment:'finalized',transactionDetails:'none',rewards:false,maxSupportedTransactionVersion:0}]);if(block.blockhash!==record.blockhash)throw new Error('Seed block does not match the published receipt.')}
   const proof=await calculateDraw(record);lastDraw={record,proof};out.textContent=(record.demo?'Specimen recipient: ':'Daily curator: ')+proof.winner+' · seal '+proof.serial;
   extra.innerHTML='<div class="dialog-tools">'+button('download-award',record.demo?'Save specimen diploma':'Save daily diploma','download')+'</div><details><summary>Inspect the draw receipt</summary><p class="result-code">SHA-256 · '+proof.hash+'</p><pre class="proof-input">'+escapeHTML(proof.inputs)+'</pre></details>';
  }catch(err){out.textContent=live?'Verification failed. The published data or seed block is unavailable.':'This browser cannot compute the specimen seal. Open the hosted site in a current browser.'}finally{btn.disabled=false}
 };
}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
const loadImage = url => new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url});
const pngBlob = canvas => new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG creation failed')),'image/png'));
async function saveAward(){
 if(!lastDraw)return;const {record,proof}=lastDraw,c=document.createElement('canvas');c.width=1020;c.height=680;const ctx=c.getContext('2d');
 ctx.fillStyle='#101112';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='#656568';ctx.strokeRect(17,17,986,646);ctx.strokeRect(24,24,972,632);
 try{ctx.drawImage(await loadImage(asset('diploma.webp')),46,68,340,510)}catch{}
 ctx.fillStyle='#e5dcd0';ctx.font='bold 50px "Archive Head", sans-serif';ctx.fillText('THE BLACK DIPLOMA',415,190);ctx.fillStyle='#ef6757';ctx.font='18px "Archive Mono",monospace';ctx.fillText(record.demo?'SPECIMEN / PRACTICE DRAW':'HOLDER EDITION / DAILY CURATOR',415,120);
 ctx.fillStyle='#c9c6bf';ctx.fillText('Archive seal '+proof.serial,415,245);ctx.fillText('Issued '+record.date+' UTC',415,280);ctx.font='15px "Archive Mono",monospace';ctx.fillText('RECIPIENT',415,353);ctx.fillText(proof.winner.slice(0,27),415,388);ctx.fillText(proof.winner.slice(27),415,418);ctx.fillStyle='#a9a79f';ctx.fillText(record.demo?'Demonstration edition.':'Case nomination privilege.',415,526);
 downloadBlob(await pngBlob(c),'black-diploma-'+proof.serial+'.png');
}
const stampCanvas=$('#polaroid'),ctx=stampCanvas?.getContext('2d');
let stampImage=null,stampBlob=null,revision=0,rawUrl=null,uploadSequence=0,stampPending=false;
function cropImage(ctx,img,x,y,w,h){const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=w/scale,sh=h/scale;ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h)}
async function imprint(formFeedback=false){
 const seq=++revision,alias=$('#alias').value.trim()||'Anonymous mammoth',amount=Number($('#amount').value);if(!Number.isSafeInteger(amount)||amount<0||amount>999999999999)return;
 if(!stampImage)return;stampPending=true;
 ctx.fillStyle='#e7ddc4';ctx.fillRect(0,0,660,805);
 ctx.save();ctx.filter='grayscale(100%) contrast(1.12) sepia(12%)';cropImage(ctx,stampImage,29,30,602,568);ctx.restore();
 ctx.save();ctx.translate(325,331);ctx.rotate(-.12);ctx.strokeStyle='#b91f17';ctx.fillStyle='#b91f17';ctx.lineWidth=8;ctx.strokeRect(-169,-53,338,100);ctx.lineWidth=2;ctx.strokeRect(-177,-61,354,116);ctx.textAlign='center';ctx.font='bold 93px "Archive Head",Impact,sans-serif';ctx.fillText('SCAM',0,26);ctx.restore();
 ctx.fillStyle='#2b241b';ctx.font='bold 42px "Archive Head",sans-serif';ctx.fillText(alias,34,659,590);ctx.fillStyle='#9e231b';ctx.font='bold 30px "Archive Mono",monospace';ctx.fillText('$'+amount.toLocaleString('en-US'),36,707,580);
 ctx.fillStyle='#5c5347';ctx.font='17px "Archive Mono",monospace';ctx.fillText('PARODY EXHIBIT  /  FICTIONAL AMOUNT',36,750);ctx.fillText('THE SCAM ARCHIVE  ·  #SCAMARCHIVE',36,777);
 try{const blob=await pngBlob(stampCanvas);if(seq!==revision)return;stampBlob=blob;stampPending=false;if(formFeedback){$('#lab-message').textContent='Polaroid stamped. Your PNG and X caption are ready.';reflowAnimation(stampCanvas)}}catch{stampPending=false;$('#lab-message').textContent='The image could not be exported. Try a smaller photo.'}
}
if(stampCanvas){
$('#stamp-form').onsubmit=e=>{e.preventDefault();if(stampImage)imprint(true)};
$('#upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;const seq=++uploadSequence;
 if(file.size>12*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){$('#lab-message').textContent='Choose a JPG, PNG or WebP under 12 MB.';e.target.value='';return}
 const url=URL.createObjectURL(file);
 try{const img=await loadImage(url);if(seq!==uploadSequence){URL.revokeObjectURL(url);return}if(rawUrl)URL.revokeObjectURL(rawUrl);rawUrl=url;stampImage=img;$('#upload-label').textContent=file.name.length>18?file.name.slice(0,15)+'…':file.name;$('#lab-message').textContent='Photo loaded. Set the alias and amount, then stamp the polaroid.';await imprint()}catch{URL.revokeObjectURL(url);$('#lab-message').textContent='This image could not be opened. Choose another photo.'}
};
Promise.all([loadImage(asset('mammoth.webp')),document.fonts.ready]).then(([img])=>{if(!stampImage){stampImage=img;imprint()}}).catch(()=>$('#lab-message').textContent='Choose a photo to start your polaroid.');
$('#save-stamp').onclick=()=>{if(stampBlob&&!stampPending){downloadBlob(stampBlob,'scam-archive-polaroid.png');$('#lab-message').textContent='PNG saved.'}else $('#lab-message').textContent='Stamp a photo first.'};
$('#share-stamp').onclick=()=>{
 if(!stampBlob||stampPending){$('#lab-message').textContent='Stamp a photo first.';return}
 const caption=xCaption('A face. A price tag. A red stamp. I filed a parody exhibit at The Scam Archive. Make yours in the Stamp Lab:','/','#StampLab #Crypto');
 showDialog('share','STAMP LAB / X DISPATCH','<h2 class="dialog-title" id="dialog-title">Post your exhibit.</h2><p class="dialog-intro">Save the PNG, open the prefilled X draft, then attach the image before posting.</p><p class="form-panel share-caption">'+escapeHTML(caption)+'</p><div class="dialog-tools">'+button('share-file','Save PNG','download')+draftLink(caption,'btn primary','Open X draft')+'</div>');
};
}
document.addEventListener('click',e=>{
 const subject=e.target.closest('[data-subject]');
 if(subject)return selectSubject(Number(subject.dataset.subject),'[data-subject="'+subject.dataset.subject+'"]');
 const slide=e.target.closest('[data-slide]');if(slide)return heroSlide(Number(slide.dataset.slide),true);
 const control=e.target.closest('[data-act]');if(!control)return;
 const actions={
  token:openToken,index:openIndex,book:()=>openBook(),draw:openDraw,badges:openBadges,future:openFuture,about:openAbout,credits:openCredits,
  'subject-prev':()=>nextSubject(-1),'subject-next':()=>nextSubject(1),
  'page-prev':()=>openBook(pageIndex-1),'page-next':()=>openBook(pageIndex+1),'book-rules':()=>navigate('black-diploma.html#page-5'),
  'copy-mint':async()=>{try{await navigator.clipboard.writeText(config.mint);control.textContent='Copied'}catch{control.textContent='Select the mint above to copy'}},
  'share-file':()=>downloadBlob(stampBlob,'scam-archive-polaroid.png'),'download-award':()=>saveAward().catch(()=>announce('The diploma could not be saved. Try again.'))
 };actions[control.dataset.act]?.();
});
document.addEventListener('keydown',e=>{
 if(!modal.open||!['ArrowLeft','ArrowRight'].includes(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 const d=e.key==='ArrowLeft'?-1:1;
 if(view==='book'){e.preventDefault();openBook(pageIndex+d)}
});
const inlinePages={index:openIndex,draw:openDraw,badges:openBadges,token:openToken,future:openFuture,about:openAbout};
for(const [type,render] of Object.entries(inlinePages)){
 if($('[data-view="'+type+'"]'))render();
}
const dossier=$('[data-file-id]');
if(dossier){
 const c=byId(dossier.dataset.fileId);
 const renderSubject=()=>{
  const match=location.hash.match(/^#subject-(\d+)$/);
  const target=match?Number(match[1])-1:0;
  openFile(c.id,target>=0&&target<c.people.length?target:0);
 };
 renderSubject();
 window.addEventListener('hashchange',renderSubject);
}
if(book&&$('#diploma h1')&&/^#page-[1-6]$/.test(location.hash)){
 openBook(Number(location.hash.slice(6))-1);
}

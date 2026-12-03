import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';

export const output = new URL('./dist/', import.meta.url);
const script = name => readFileSync(new URL(name, output), 'utf8');
const data = {window: {}};
runInNewContext(script('cases.js'), data);
runInNewContext(script('config.js'), data);
export const initialCases = data.window.ARCHIVE_CASES;
const config = data.window.ARCHIVE_CONFIG;
const home = readFileSync(new URL('./templates/home.html', import.meta.url), 'utf8');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const slug = title => title.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const destination = item => 'case-' + (item.slug || slug(item.title)) + '.html';
const nav = [
  ['case-files.html','Case files','cases'],['stamp-lab.html','Stamp lab','lab'],
  ['black-diploma.html','Black diploma','diploma'],['top-wallets.html','Top wallets','wallets'],
  ['holder-badges.html','Holder badges','holders']
];
const links = [['daily-dossier.html','Daily dossier'],['future-file.html','Submit a lead'],['token.html','Token dossier'],['about.html','About']];
const profile = (style, label) => `<a class="${style}" href="https://x.com/${encodeURIComponent(config.xHandle)}" target="_blank" rel="noopener noreferrer" aria-label="Follow @${esc(config.xHandle)} on X"><i data-icon="x"></i>${label}</a>`;
const details = item => `<div class="index-row"><span class="yr">${item.year}</span><span><a href="${destination(item)}"><b>${esc(item.title)}</b></a><small>${esc(item.date)} · ${esc(item.category)}</small></span><span class="amount">${esc(item.amount)}<small>${esc(item.metric)}</small></span></div>`;
export function renderPages(cases, managedScript = '') {
const pages = new Map();
function layout({url,title,description,group='',kind='',body,homePage=false,cover=''}){
  const active = item => group===item[2] || url===item[0];
  const href = (item, attributes='') => `<a href="${item[0]}"${active(item)?' class="nav-active" aria-current="'+(url===item[0]?'page':'location')+'"':''}${attributes}>${item[1]}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#121211">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${cover?`<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(new URL('assets/'+cover+'.webp',config.siteUrl))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@${esc(config.xHandle)}">`:''}
<link rel="icon" href="assets/mark.svg">
<link rel="stylesheet" href="style.css">
<link rel="preload" href="assets/head.woff" as="font" type="font/woff" crossorigin>
${homePage?'<link rel="preload" as="image" href="assets/hero.webp">':''}
</head>
<body data-page="${kind||group||'home'}">
<a class="skip" href="#main">Skip to content</a>
<header class="mast" id="top"><div class="wrap navrow">
<a class="brand" href="index.html" aria-label="The Scam Archive home"><span class="brand-mark" data-icon="fingerprint"></span><span>SCAM<span class="brand-light"> ARCHIVE</span></span></a>
<nav aria-label="Main navigation" id="navigation">${nav.map(item=>href(item)).join('')}</nav>
<div class="nav-actions"><a class="token-toggle" href="token.html"${url==='token.html'?' aria-current="page"':''}><i data-icon="coin"></i> <b data-ticker>$SCAM</b> TOKEN</a>${profile('icon-button social-link','')}<button class="menu icon-button" id="menu" aria-label="Open navigation" aria-expanded="false" aria-controls="navigation"><i data-icon="menu"></i></button></div>
</div></header>
<main id="main">${homePage?'':`<nav aria-label="Breadcrumb" class="crumb wrap"><a href="index.html">Archive</a>${kind==='file'||kind==='daily'?'<span aria-hidden="true">/</span><a href="case-files.html">Case files</a>':''}${kind==='draw'?'<span aria-hidden="true">/</span><a href="black-diploma.html">Black diploma</a>':''}<span aria-hidden="true">/</span><span aria-current="page">${esc(title.split(' — ')[0])}</span></nav>`}
${body}
</main>
<footer class="wrap footer"><a class="brand" href="index.html"><span class="brand-mark" data-icon="fingerprint"></span> SCAM ARCHIVE</a><p>Crypto case files &amp; on-chain satire.</p><div>${links.map(item=>`<a class="text-btn" href="${item[0]}">${item[1]}</a>`).join('')}${profile('text-btn social-link','@'+esc(config.xHandle))}</div></footer>
<dialog id="modal" aria-labelledby="dialog-title"><div class="dialog-shell"><div class="dialog-top"><span class="kicker" id="dialog-label"></span><button class="icon-button" id="dialog-close" aria-label="Close dialog"><i data-icon="close"></i></button></div><div id="dialog-content"></div></div></dialog>
<div role="status" aria-live="polite" id="toast"></div>
<script src="config.js"></script>${managedScript ? `<script>${managedScript}</script>` : '<script src="cases.js"></script>'}<script src="icons.js"></script><script src="app.js"></script><script src="wallets.js"></script>${managedScript ? '<script src="analytics.js"></script>' : ''}
</body></html>
`;
}
function write(url,title,description,body,options={}){
  pages.set(url, layout({url,title:title+' — The Scam Archive',description,body,...options}));
}
function section(id){
  const match = home.match(new RegExp('<section id="'+id+'"[^]*?</section>'));
  if (!match) throw new Error('Missing section: '+id);
  return match[0].replace(/<h2>(.*?)<\/h2>/s,'<h1>$1</h1>');
}
const action = (style,url,label,icon) => `<a class="btn ${style}" href="${url}"><i data-icon="${icon}"></i> ${label}</a>`;
const header = (label,title,summary='') => `<div class="page-heading"><div class="kicker"><span class="red-rule"></span> ${label}</div><h1>${title}<span class="red">.</span></h1>${summary?`<p>${summary}</p>`:''}</div>`;
const panel = (type,body='') => `<div class="page-panel" data-view="${type}">${body}</div>`;
const wrap = body => `<div class="wrap page-section">${body}</div>`;
const noscript = '<noscript><p class="page-notice">Enable JavaScript for this interactive exhibit.</p></noscript>';
const homeLinks = home
  .replace('<button class="text-btn" data-act="index"><i data-icon="grid"></i> Full index <span class="count" id="count"></span></button>','<a class="text-btn" href="case-files.html"><i data-icon="grid"></i> Full index <span class="count" id="count"></span></a>')
  .replace('<button id="daily-link" class="daily-note">','<a href="daily-dossier.html" id="daily-link" class="daily-note">')
  .replace('<i data-icon="open"></i></button><button class="future-note" data-act="future">','<i data-icon="open"></i></a><a href="future-file.html" class="future-note">')
  .replace('<i data-icon="plus"></i></button></div>','<i data-icon="plus"></i></a></div>')
  .replace('<button class="btn primary" data-act="book"><i data-icon="book"></i> Open diploma</button>',action('primary','black-diploma.html','Black Diploma','book'))
  .replace('<button class="btn secondary" data-act="draw"><i data-icon="info"></i> Draw info</button>',action('secondary','daily-draw.html','Draw info','info'))
  .replace('<button class="btn secondary" data-act="badges"><i data-icon="wallet"></i> Check a badge</button>',action('secondary','holder-badges.html','Check a badge','wallet'))
  .replace('<button class="btn primary" id="hero-primary">','<a href="case-files.html" class="btn primary" id="hero-primary">')
  .replace('Explore case files</button>','Explore case files</a>')
  .replace('<button class="btn secondary" id="hero-secondary">','<a href="stamp-lab.html" class="btn secondary" id="hero-secondary">')
  .replace('Stamp a face</button>','Stamp a face</a>');
write('index.html','Crypto Case Files','Follow the red thread through crypto’s most notorious cases.',homeLinks,{homePage:true});
write('case-files.html','Case Files','Search the chronological archive of crypto fraud, theft and enforcement.',wrap(
  header('THE INVESTIGATION BOARD','CASE FILES','Search by case or person, filter by incident type or follow the timeline.')+
  `<div class="page-shortcuts">${action('secondary','daily-dossier.html','Dossier of the day','calendar')}${action('secondary','future-file.html','Unassigned file','plus')}</div>`+
  panel('index',`<div class="index-list">${(managedScript ? cases : [...cases].sort((a,b)=>a.sortDate.localeCompare(b.sortDate))).map(details).join('')}</div>`)
),{group:'cases'});
write('daily-dossier.html','Daily Dossier','A different case from the archive every UTC day.',wrap(
  header('FEATURED FILE','DAILY DOSSIER','A different case from the archive each UTC day.')+
  '<div id="daily-page"><a class="btn secondary" href="case-files.html">Browse the case archive</a></div>'+noscript
),{group:'cases',kind:'daily'});
const covers = ["ftx","onecoin","bybit","stake","binance","bitconnect","terra","celsius","bitfinex","ronin","quadriga","safemoon","hyperfund","btcst","mtgox"];
for(const item of cases){
  const hero = `<header class="file-head" style="--case-cover: url(assets/${covers[item.id-1] || 'hero'}.webp)"><div>${header('CASE FILE № '+item.id+' / '+esc(item.category),esc(item.title),esc(item.subtitle))}</div><div class="file-total"><small>${esc(item.metric)}</small><strong>${esc(item.amount)}</strong><span>${esc(item.date)} · ${esc(item.dateLabel)}</span></div></header>`;
  const fallback = `<h2>People &amp; parties</h2><ul class="rule-list">${item.people.map(person=>`<li><strong>${esc(person.name)}</strong> · ${esc(person.role)}<p>${esc(person.note)}</p></li>`).join('')}</ul><a class="source-link" href="${esc(item.source)}">${esc(item.sourceName)}</a>`;
  write(destination(item),item.title, item.summary,wrap(hero+
    `<p class="file-summary">${esc(item.summary)}</p>${(item.body || '').split(/\n\s*\n/).filter(Boolean).map(text => `<p class="file-summary">${esc(text)}</p>`).join('')}<div data-file-id="${item.id}">${panel('file',fallback)}</div>`
  ),{group:'cases',kind:'file',cover:covers[item.id-1] || 'hero'});
}
write('stamp-lab.html','Stamp Lab','Create a parody polaroid and export it as a PNG.',section('lab')+noscript,{group:'lab'});
write('black-diploma.html','Black Diploma','Rotate the obsidian relic and inspect its six-page field guide.',section('diploma')+wrap(
  `<aside class="page-callout"><div><div class="kicker">DAILY HOLDER EDITION</div><h2>The keeper’s seal.</h2><p>Review the draw rules, run a specimen draw and inspect the receipt.</p></div>${action('secondary','daily-draw.html','Daily draw','calendar')}</aside>`
),{group:'diploma'});
write('daily-draw.html','Daily Draw','Review the draw rules or generate a specimen diploma.',wrap(header('THE BLACK DIPLOMA','DAILY DRAW')+panel('draw',noscript)),{group:'diploma',kind:'draw'});
write('top-wallets.html','Top Wallets','Read-only previews of Solana token holder balances and supply shares.',section('wallets')+wrap(
  `<aside class="page-callout"><div><div class="kicker">HOLDER REGISTRY</div><h2>From balance to badge.</h2><p>Check a holder tier or read the rules for the daily diploma draw.</p></div>${action('secondary','holder-badges.html','Holder badges','fingerprint')}</aside>`
),{group:'wallets'});
write('holder-badges.html','Holder Badges','Explore badge tiers and look up public Solana balances when the project mint is configured.',section('holders').replace(
  '<button class="btn secondary" data-act="badges"><i data-icon="wallet"></i> Check a badge</button>',
  action('secondary','#badge-check','Check a badge','wallet')
).replace(/<button data-act="badges" class="holder-card">/g,'<a href="#badge-check" class="holder-card">').replace(/<\/span><\/button>/g,'</span></a>')+
  wrap(`<div id="badge-check">${panel('badges',noscript)}</div>`),{group:'holders'});
const tokenFallback = config.mint
  ? `<div class="fact-box"><small>Solana mint</small><p class="mono-value">${esc(config.mint)}</p></div><div class="dialog-tools">${action('primary','https://pump.fun/coin/'+encodeURIComponent(config.mint),'Buy on pump.fun','coin')}</div>`
  : '<p>Awaiting verified mint.</p>';
write('token.html','Token Dossier','Launch details, disclosed wallets, burn receipts and archive dispatches.',wrap(header('SOLANA / PROJECT REGISTER','TOKEN DOSSIER')+panel('token',tokenFallback)),{kind:'token'});
write('future-file.html','Unassigned File','Suggest a future case or make your own parody exhibit.',wrap(header('CASE INTAKE','UNASSIGNED FILE')+panel('future',noscript)),{group:'cases',kind:'future'});
write('about.html','About the Archive','The project’s editorial notes and photo credits.',wrap(header('EDITORIAL NOTE','BEHIND THE BOARD')+panel('about',noscript)),{kind:'about'});

return pages;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pages = renderPages(initialCases);
  for (const [name, html] of pages) writeFileSync(new URL(name, output), html);
  console.log(`Built ${pages.size} HTML pages (${initialCases.length} case files).`);
}

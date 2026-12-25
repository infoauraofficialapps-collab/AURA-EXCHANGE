const COINS={bitcoin:['BTC','Bitcoin',90000],ethereum:['ETH','Ethereum',3000],solana:['SOL','Solana',150],binancecoin:['BNB','BNB',700],tether:['USDT','Tether',1],ripple:['XRP','XRP',2],cardano:['ADA','Cardano',0.6],dogecoin:['DOGE','Dogecoin',0.15],tron:['TRX','TRON',0.25],polkadot:['DOT','Polkadot',4],litecoin:['LTC','Litecoin',90]};
const T={
bn:{demo:'ডেমো ট্রেডিং · এখানে আসল টাকা নেই, সব ব্যালেন্স নকল',home:'হোম',markets:'মার্কেট',trade:'ট্রেড',wallet:'ওয়ালেট',history:'ইতিহাস',total:'মোট ডেমো ব্যালেন্স',pl:'লাভ/লোকসান',cash:'নগদ',top:'আজ সবচেয়ে বেশি বেড়েছে',search:'কয়েন খুঁজুন',all:'সব',fav:'★ পছন্দ',coin:'কয়েন',price:'দাম',chg:'২৪ ঘণ্টা',none:'কিছু পাওয়া যায়নি।',d1:'১ দিন',d7:'৭ দিন',d30:'৩০ দিন',load:'চার্ট আসছে…',nochart:'চার্ট এখন পাওয়া যায়নি',low:'সর্বনিম্ন',high:'সর্বোচ্চ',buy:'কিনুন',sell:'বিক্রি করুন',have:'আছে',amount:'কত ডলারের?',bad:'সঠিক পরিমাণ দিন',poor:'যথেষ্ট ব্যালেন্স নেই',done:'✓ হয়ে গেছে',empty:'আপনার কোনো কয়েন নেই।',notrade:'এখনো কোনো ট্রেড নেই।',reset:'নতুন করে শুরু',sure:'নিশ্চিত? আবার চাপুন',bought:'কেনা',sold:'বিক্রি',live:'লাইভ দাম: CoinGecko',sample:'নমুনা দাম (লাইভ দাম পাওয়া যায়নি)'},
en:{demo:'Demo trading · No real money, all balances are virtual',home:'Home',markets:'Markets',trade:'Trade',wallet:'Wallet',history:'History',total:'Total demo balance',pl:'Profit/Loss',cash:'Cash',top:'Top gainers today',search:'Search coin',all:'All',fav:'★ Favorites',coin:'Coin',price:'Price',chg:'24h',none:'Nothing found.',d1:'1D',d7:'7D',d30:'30D',load:'Loading chart…',nochart:'Chart not available right now',low:'Low',high:'High',buy:'Buy',sell:'Sell',have:'Available',amount:'Amount in USD',bad:'Enter a valid amount',poor:'Not enough balance',done:'✓ Done',empty:'You have no coins yet.',notrade:'No trades yet.',reset:'Start over',sure:'Sure? Tap again',bought:'Buy',sold:'Sell',live:'Live prices: CoinGecko',sample:'Sample prices (live prices unavailable)'}};
const fresh=()=>({usd:10000,hold:{},log:[],cost:{},fav:[]});
let S;try{S=JSON.parse(localStorage.getItem('ax'))||fresh()}catch(e){S=fresh()}
S.cost=S.cost||{};S.fav=S.fav||[];
let lang='bn';try{lang=localStorage.getItem('ax-lang')==='en'?'en':'bn'}catch(e){}
const save=()=>{try{localStorage.setItem('ax',JSON.stringify(S))}catch(e){}};
let P={},ch={},live=false,tab='home',sel='bitcoin',side='buy',query='',only=false,days=1;const C={};
for(const k in COINS)P[k]=COINS[k][2];
const $=q=>document.querySelector(q),all=(q,fn)=>document.querySelectorAll(q).forEach(fn),t=k=>T[lang][k];
const f=(n,d=Math.abs(n)<10?4:2)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
const cls=v=>v==null?'':v<0?'dn':'up';
const total=()=>S.usd+Object.entries(S.hold).reduce((a,[k,q])=>a+q*P[k],0);
const note=()=>`<small style="text-align:center;padding:12px">${t(live?'live':'sample')}</small>`;
const row=k=>`<div class="coin"><button class="star" data-s="${k}" aria-label="favorite">${S.fav.includes(k)?'★':'☆'}</button><button data-c="${k}"><b>${COINS[k][0]}</b>/USDT<small>${COINS[k][1]}</small></button><button class="r" data-c="${k}">$${f(P[k])}</button><button class="pill ${cls(ch[k])}" data-c="${k}">${ch[k]!=null?(ch[k]>0?'+':'')+f(ch[k],2)+'%':'—'}</button></div>`;
const cols=()=>`<div class="cols"><span></span><span>${t('coin')}</span><span>${t('price')}</span><span style="text-align:center">${t('chg')}</span></div>`;
const balance=()=>`<div class="card"><small>${t('total')}</small><span class="big">$${f(total(),2)}</span><small class="${cls(total()-10000)}">${t('pl')}: $${f(total()-10000,2)}</small><small>${t('cash')}: $${f(S.usd,2)}</small></div>`;

function bindRows(){
  all('#m [data-c]',b=>b.onclick=()=>{sel=b.dataset.c;go('trade')});
  all('#m [data-s]',b=>b.onclick=()=>{const k=b.dataset.s;S.fav=S.fav.includes(k)?S.fav.filter(x=>x!==k):[...S.fav,k];save();draw()});
}
function list(){
  const q=query.trim().toLowerCase();
  const keys=Object.keys(COINS).filter(k=>(!only||S.fav.includes(k))&&(COINS[k][0]+' '+COINS[k][1]).toLowerCase().includes(q));
  $('#list').innerHTML=keys.map(row).join('')||`<div class="card">${t('none')}</div>`;bindRows();
}
function chart(){
  const box=$('#chart');if(!box)return;const p=C[sel+days];
  if(!p||p.length<2){box.innerHTML=`<small style="text-align:center;padding:30px">${t(p?'nochart':'load')}</small>`;return}
  const lo=Math.min(...p),hi=Math.max(...p),col=p[p.length-1]>=p[0]?'#22c58b':'#f6566a';
  const pts=p.map((v,i)=>`${(i/(p.length-1)*300).toFixed(1)},${(170-(v-lo)/(hi-lo||1)*160).toFixed(1)}`).join(' ');
  box.innerHTML=`<svg viewBox="0 0 300 180" preserveAspectRatio="none"><polygon points="0,180 ${pts} 300,180" fill="${col}" opacity=".12"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><small>${t('low')} $${f(lo)} · ${t('high')} $${f(hi)}</small>`;
}
async function history_(){
  const k=sel,d=days,key=k+d;if(C[key])return;
  try{const r=await fetch(`https://api.coingecko.com/api/v3/coins/${k}/market_chart?vs_currency=usd&days=${d}`);
    if(!r.ok)throw 0;C[key]=(await r.json()).prices.map(x=>x[1])}
  catch(e){C[key]=[];setTimeout(()=>delete C[key],30000)}
  if(tab==='trade'&&sel===k&&days===d)chart();
}
function draw(){
  document.documentElement.lang=lang;$('#lang').textContent=lang==='bn'?'English':'বাংলা';$('#demo').textContent=t('demo');
  $('#n').innerHTML=[['home','⌂'],['markets','▤'],['trade','⇄'],['wallet','▣'],['history','◷']].map(([k,i])=>`<button data-t="${k}" class="${k===tab?'on':''}"><i>${i}</i>${t(k)}</button>`).join('');
  all('#n button',b=>b.onclick=()=>go(b.dataset.t));
  const m=$('#m');
  if(tab==='home'){
    const top=Object.keys(COINS).sort((a,b)=>(ch[b]??-1e9)-(ch[a]??-1e9)).slice(0,5);
    m.innerHTML=balance()+`<div class="quick">${[['trade','⇄'],['markets','▤'],['wallet','▣'],['history','◷']].map(([k,i])=>`<button data-go="${k}"><i>${i}</i>${t(k)}</button>`).join('')}</div><h3>${t('top')}</h3>`+cols()+top.map(row).join('')+note();
    all('[data-go]',b=>b.onclick=()=>go(b.dataset.go));bindRows();
  }else if(tab==='markets'){
    m.innerHTML=`<div style="padding:10px 14px 0"><input id="q" type="search" placeholder="${t('search')}"><div class="tabs"><button id="all" class="${only?'':'on'}">${t('all')}</button><button id="fav" class="${only?'on':''}">${t('fav')}</button></div></div>`+cols()+'<div id="list"></div>'+note();
    $('#q').value=query;$('#q').oninput=e=>{query=e.target.value;list()};$('#all').onclick=()=>{only=false;draw()};$('#fav').onclick=()=>{only=true;draw()};list();
  }else if(tab==='trade'){
    const s=COINS[sel][0],amt=$('#a')?$('#a').value:'';
    m.innerHTML=`<div class="card"><select id="pick">${Object.entries(COINS).map(([k,v])=>`<option value="${k}" ${k===sel?'selected':''}>${v[0]}/USDT · ${v[1]}</option>`).join('')}</select><span class="big ${cls(ch[sel])}">$${f(P[sel])}</span><small class="${cls(ch[sel])}">${ch[sel]!=null?t('chg')+': '+f(ch[sel],2)+'%':''}</small><div class="tabs">${[1,7,30].map(d=>`<button data-d="${d}" class="${d===days?'on':''}">${t('d'+d)}</button>`).join('')}</div><div id="chart"></div></div>
    <div class="card"><div class="tabs">${['buy','sell'].map(x=>`<button data-side="${x}" class="${x===side?'on '+x:''}">${t(x)}</button>`).join('')}</div><small>${t('have')}: ${side==='buy'?'$'+f(S.usd,2):f(S.hold[sel]||0,6)+' '+s}</small><input id="a" type="number" inputmode="decimal" placeholder="${t('amount')}" style="margin-top:8px"><div class="tabs">${[25,50,75,100].map(x=>`<button data-p="${x}">${x}%</button>`).join('')}</div><button class="go ${side}" id="go">${t(side)} ${s}</button><small id="msg" style="margin-top:8px"></small></div>`+note();
    $('#a').value=amt;
    $('#pick').onchange=e=>{sel=e.target.value;$('#a').value='';draw()};
    all('[data-d]',b=>b.onclick=()=>{days=+b.dataset.d;draw()});
    all('[data-side]',b=>b.onclick=()=>{side=b.dataset.side;$('#a').value='';draw()});
    all('[data-p]',b=>b.onclick=()=>{const max=side==='buy'?S.usd:(S.hold[sel]||0)*P[sel],p=+b.dataset.p;$('#a').value=p===100?max:max*p/100});
    $('#go').onclick=trade;chart();history_();
  }else if(tab==='wallet'){
    const held=Object.entries(S.hold).filter(x=>x[1]*P[x[0]]>0.005);
    m.innerHTML=balance()+(held.map(([k,q])=>`<div class="card"><b>${COINS[k][0]}</b> · ${f(q,6)}<small>$${f(q*P[k],2)}</small>${S.cost[k]?`<small class="${cls(q*P[k]-S.cost[k]+0.005)}">${t('pl')}: $${f(q*P[k]-S.cost[k],2)}</small>`:''}</div>`).join('')||`<div class="card">${t('empty')}</div>`)+`<div class="card"><button class="go plain" id="reset">${t('reset')}</button></div>`;
    const r=$('#reset');r.onclick=()=>{if(r.dataset.ok){S=fresh();save();draw()}else{r.dataset.ok=1;r.textContent=t('sure')}};
  }else m.innerHTML=S.log.map(l=>`<div class="card"><b class="${l.buy?'up':'dn'}">${t(l.buy?'bought':'sold')} ${l.s}</b> · $${f(l.usd,2)}<small>${l.t}</small></div>`).join('')||`<div class="card">${t('notrade')}</div>`;
}
function go(x){tab=x;draw();scrollTo(0,0)}
function trade(){
  const buy=side==='buy',usd=+$('#a').value,have=S.hold[sel]||0,q=usd/P[sel];
  if(!(usd>0))return $('#msg').textContent=t('bad');
  if(buy?usd>S.usd+1e-9:q>have*(1+1e-9))return $('#msg').textContent=t('poor');
  S.cost[sel]=buy?(S.cost[sel]||0)+usd:(S.cost[sel]||0)*Math.max(0,1-q/have);
  S.usd=Math.max(0,S.usd+(buy?-usd:usd));S.hold[sel]=Math.max(0,have+(buy?q:-q));
  S.log.unshift({buy,s:COINS[sel][0],usd,t:new Date().toLocaleString('en-GB')});save();$('#a').value='';draw();$('#msg').textContent=t('done');
}
async function prices(){
  try{const r=await fetch('https://api.coingecko.com/api/v3/simple/price?ids='+Object.keys(COINS)+'&vs_currencies=usd&include_24hr_change=true');
    if(!r.ok)throw 0;const j=await r.json();for(const k in COINS)if(j[k]){P[k]=j[k].usd;ch[k]=j[k].usd_24h_change||0}live=true}
  catch(e){live=false}
  if(document.activeElement&&['INPUT','SELECT'].includes(document.activeElement.tagName))return;
  draw();
}
$('#lang').onclick=()=>{lang=lang==='bn'?'en':'bn';try{localStorage.setItem('ax-lang',lang)}catch(e){}draw()};
draw();prices();setInterval(prices,60000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

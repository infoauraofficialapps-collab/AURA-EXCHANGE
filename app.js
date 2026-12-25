const COINS={bitcoin:['BTC',90000],ethereum:['ETH',3000],solana:['SOL',150],binancecoin:['BNB',700],tether:['USDT',1],ripple:['XRP',2],cardano:['ADA',0.6],dogecoin:['DOGE',0.15],tron:['TRX',0.25],polkadot:['DOT',4],litecoin:['LTC',90]};
const NAMES={bitcoin:'Bitcoin',ethereum:'Ethereum',solana:'Solana',binancecoin:'BNB',tether:'Tether',ripple:'XRP',cardano:'Cardano',dogecoin:'Dogecoin',tron:'TRON',polkadot:'Polkadot',litecoin:'Litecoin'};
const fresh=()=>({usd:10000,hold:{},log:[],cost:{},fav:[]});
let S;try{S=JSON.parse(localStorage.getItem('ax'))||fresh()}catch(e){S=fresh()}
S.cost=S.cost||{};S.fav=S.fav||[];
const save=()=>{try{localStorage.setItem('ax',JSON.stringify(S))}catch(e){}};
let P={},ch={},live=false,tab='market',sel=null,query='',only=false,days=1;
const C={};
for(const k in COINS)P[k]=COINS[k][1];
const $=q=>document.querySelector(q),f=(n,d=n<10?4:2)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
async function prices(){
  try{const r=await fetch('https://api.coingecko.com/api/v3/simple/price?ids='+Object.keys(COINS)+'&vs_currencies=usd&include_24hr_change=true');
    if(!r.ok)throw 0;const j=await r.json();for(const k in COINS){P[k]=j[k].usd;ch[k]=j[k].usd_24h_change||0}live=true}
  catch(e){live=false}
  if(!sel)draw();
}
async function history(){
  const k=sel,d=days,key=k+d;if(!k||C[key])return;
  try{const r=await fetch('https://api.coingecko.com/api/v3/coins/'+k+'/market_chart?vs_currency=usd&days='+d);
    if(!r.ok)throw 0;C[key]=(await r.json()).prices.map(x=>x[1])}
  catch(e){C[key]=[];setTimeout(()=>delete C[key],30000)}
  if(sel===k&&days===d)chart();
}
function chart(){
  const box=$('#chart');if(!box)return;const p=C[sel+days];
  if(!p||p.length<2){box.innerHTML=`<small class="center">${p?'চার্ট এখন পাওয়া যায়নি':'চার্ট আসছে…'}</small>`;return}
  const lo=Math.min(...p),hi=Math.max(...p),col=p[p.length-1]>=p[0]?'#3ddc84':'#ff6b7a';
  const pts=p.map((v,i)=>`${(i/(p.length-1)*300).toFixed(1)},${(160-(v-lo)/(hi-lo||1)*150).toFixed(1)}`).join(' ');
  box.innerHTML=`<svg viewBox="0 0 300 170" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><small>সর্বনিম্ন $${f(lo)} · সর্বোচ্চ $${f(hi)}</small>`;
}
function list(){
  const q=query.trim().toLowerCase();
  const rows=Object.entries(COINS).filter(([k,[s]])=>(!only||S.fav.includes(k))&&(s+' '+NAMES[k]).toLowerCase().includes(q));
  $('#list').innerHTML=rows.map(([k,[s]])=>`<div class="coin"><button class="star" data-s="${k}" aria-label="পছন্দ">${S.fav.includes(k)?'★':'☆'}</button><button class="sym" data-c="${k}" style="background:none;border:0;color:inherit;text-align:left;flex:1"><span class="dot">${s[0]}</span><span><b>${s}</b><small>${NAMES[k]}</small></span></button><button data-c="${k}" style="background:none;border:0;color:inherit;text-align:right;font-size:16px">$${f(P[k])}<small class="${ch[k]<0?'dn':'up'}">${ch[k]!=null?f(ch[k],2)+'%':''}</small></button></div>`).join('')||'<div class="card">কিছু পাওয়া যায়নি।</div>';
  document.querySelectorAll('#list [data-c]').forEach(b=>b.onclick=()=>{sel=b.dataset.c;draw()});
  document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const k=b.dataset.s;S.fav=S.fav.includes(k)?S.fav.filter(x=>x!==k):[...S.fav,k];save();list()});
}
const total=()=>S.usd+Object.entries(S.hold).reduce((a,[k,q])=>a+q*P[k],0);
const note=()=>`<small style="text-align:center">${live?'লাইভ দাম: CoinGecko':'নমুনা দাম (লাইভ দাম পাওয়া যায়নি)'}</small>`;
function draw(){
  document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.t===tab?'on':'');
  let h='';
  if(sel){const s=COINS[sel][0];
    h=`<div class="card"><small>${s} দাম</small><b class="big">$${f(P[sel])}</b><div class="tabs">${[[1,'১ দিন'],[7,'৭ দিন'],[30,'৩০ দিন']].map(([d,l])=>`<button data-d="${d}" class="${d===days?'on':''}">${l}</button>`).join('')}</div><div id="chart"></div></div><div class="card"><small>ডলার আছে: $${f(S.usd)} · ${s} আছে: ${f(S.hold[sel]||0,6)}</small>
    <input id="a" type="number" inputmode="decimal" placeholder="কত ডলারের?"><div class="tabs">${[25,50,75,100].map(x=>`<button data-b="${x}">কিনতে ${x}%</button>`).join('')}</div><div class="tabs">${[25,50,75,100].map(x=>`<button data-q="${x}">বেচতে ${x}%</button>`).join('')}</div><div class="row"><button class="btn buy" id="buy">কিনুন</button><button class="btn sell" id="sell">বিক্রি</button></div><small id="msg"></small></div><div class="card row"><button class="btn" id="back">ফিরে যান</button></div>`+note();
  }else if(tab==='market')h=`<div class="top"><input id="q" type="search" placeholder="কয়েন খুঁজুন"><div class="tabs"><button id="all" class="${only?'':'on'}">সব</button><button id="fav" class="${only?'on':''}">★ পছন্দ</button></div></div><div id="list"></div>`+note();
  else if(tab==='wallet')h=`<div class="card"><small>মোট ডেমো ব্যালেন্স</small><b class="big">$${f(total())}</b><small class="${total()<10000?'dn':'up'}">লাভ/লোকসান: $${f(total()-10000,2)}</small><small>নগদ: $${f(S.usd)}</small></div>`+Object.entries(S.hold).filter(x=>x[1]>0).map(([k,q])=>`<div class="coin"><b>${COINS[k][0]}</b><span style="text-align:right">${f(q,6)}<small>$${f(q*P[k])}</small>${S.cost[k]?`<small class="${q*P[k]<S.cost[k]-0.005?'dn':'up'}">লাভ/লোকসান $${f(q*P[k]-S.cost[k],2)}</small>`:''}</span></div>`).join('')+`<div class="card row"><button class="btn" id="reset">নতুন করে শুরু</button></div>`;
  else h=S.log.length?S.log.map(l=>`<div class="coin"><span class="${l.buy?'up':'dn'}">${l.buy?'কেনা':'বিক্রি'} ${l.s}<small>${l.t}</small></span><span>$${f(l.usd)}</span></div>`).join(''):'<div class="card">এখনো কোনো ট্রেড নেই।</div>';
  $('#m').innerHTML=h;
  if(!sel&&tab==='market'){$('#q').value=query;$('#q').oninput=e=>{query=e.target.value;list()};$('#all').onclick=()=>{only=false;draw()};$('#fav').onclick=()=>{only=true;draw()};list()}
  if(sel){$('#back').onclick=()=>{sel=null;draw()};$('#buy').onclick=()=>trade(true);$('#sell').onclick=()=>trade(false);
    document.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{days=+b.dataset.d;draw()});
    document.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{$('#a').value=Math.floor(S.usd*b.dataset.b)/100});
    document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{$('#a').value=(S.hold[sel]||0)*P[sel]*b.dataset.q/100});
    chart();history()}
  const r=$('#reset');if(r)r.onclick=()=>{if(r.dataset.ok){S=fresh();save();draw()}else{r.dataset.ok=1;r.textContent='নিশ্চিত? আবার চাপুন'}};
}
function trade(buy){
  const usd=+$('#a').value,have=S.hold[sel]||0,q=usd/P[sel];
  if(!(usd>0))return $('#msg').textContent='সঠিক পরিমাণ দিন';
  if(buy?usd>S.usd+1e-9:q>have*(1+1e-9))return $('#msg').textContent='যথেষ্ট ব্যালেন্স নেই';
  if(buy)S.cost[sel]=(S.cost[sel]||0)+usd;else S.cost[sel]=(S.cost[sel]||0)*Math.max(0,1-q/have);
  S.usd+=buy?-usd:usd;S.hold[sel]=Math.max(0,have+(buy?q:-q));
  S.log.unshift({buy,s:COINS[sel][0],usd,t:new Date().toLocaleString('bn-BD')});save();draw();$('#msg').textContent='✓ হয়ে গেছে';
}
document.querySelectorAll('#n button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
draw();prices();setInterval(prices,60000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

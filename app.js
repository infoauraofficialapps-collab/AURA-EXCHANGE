const COINS={bitcoin:['BTC',90000],ethereum:['ETH',3000],solana:['SOL',150],binancecoin:['BNB',700],tether:['USDT',1]};
const fresh=()=>({usd:10000,hold:{},log:[]});
let S;try{S=JSON.parse(localStorage.getItem('ax'))||fresh()}catch(e){S=fresh()}
const save=()=>{try{localStorage.setItem('ax',JSON.stringify(S))}catch(e){}};
let P={},ch={},live=false,tab='market',sel=null;
for(const k in COINS)P[k]=COINS[k][1];
const $=q=>document.querySelector(q),f=(n,d=2)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
async function prices(){
  try{const r=await fetch('https://api.coingecko.com/api/v3/simple/price?ids='+Object.keys(COINS)+'&vs_currencies=usd&include_24hr_change=true');
    if(!r.ok)throw 0;const j=await r.json();for(const k in COINS){P[k]=j[k].usd;ch[k]=j[k].usd_24h_change||0}live=true}
  catch(e){live=false}
  if(tab!=='market'||!sel)draw();
}
const total=()=>S.usd+Object.entries(S.hold).reduce((a,[k,q])=>a+q*P[k],0);
const note=()=>`<small style="text-align:center">${live?'লাইভ দাম: CoinGecko':'নমুনা দাম (লাইভ দাম পাওয়া যায়নি)'}</small>`;
function draw(){
  document.querySelectorAll('nav button').forEach(b=>b.className=b.dataset.t===tab?'on':'');
  let h='';
  if(sel){const s=COINS[sel][0];
    h=`<div class="card"><small>${s} দাম</small><b class="big">$${f(P[sel])}</b><small>ডলার আছে: $${f(S.usd)} · ${s} আছে: ${f(S.hold[sel]||0,6)}</small>
    <input id="a" type="number" inputmode="decimal" placeholder="কত ডলারের?"><div class="row"><button class="btn buy" id="buy">কিনুন</button><button class="btn sell" id="sell">বিক্রি</button></div><small id="msg"></small></div><div class="card row"><button class="btn" id="back">ফিরে যান</button></div>`+note();
  }else if(tab==='market')h=Object.entries(COINS).map(([k,[s]])=>`<button class="coin" data-c="${k}"><b>${s}</b><span style="text-align:right">$${f(P[k])}<small class="${ch[k]<0?'dn':'up'}">${ch[k]!=null?f(ch[k])+'%':''}</small></span></button>`).join('')+note();
  else if(tab==='wallet')h=`<div class="card"><small>মোট ডেমো ব্যালেন্স</small><b class="big">$${f(total())}</b><small>নগদ: $${f(S.usd)}</small></div>`+Object.entries(S.hold).filter(x=>x[1]>0).map(([k,q])=>`<div class="coin"><b>${COINS[k][0]}</b><span>${f(q,6)}<small>$${f(q*P[k])}</small></span></div>`).join('')+`<div class="card row"><button class="btn" id="reset">নতুন করে শুরু</button></div>`;
  else h=S.log.length?S.log.map(l=>`<div class="coin"><span class="${l.buy?'up':'dn'}">${l.buy?'কেনা':'বিক্রি'} ${l.s}<small>${l.t}</small></span><span>$${f(l.usd)}</span></div>`).join(''):'<div class="card">এখনো কোনো ট্রেড নেই।</div>';
  $('#m').innerHTML=h;
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sel=b.dataset.c;draw()});
  if(sel){$('#back').onclick=()=>{sel=null;draw()};$('#buy').onclick=()=>trade(true);$('#sell').onclick=()=>trade(false)}
  const r=$('#reset');if(r)r.onclick=()=>{if(r.dataset.ok){S=fresh();save();draw()}else{r.dataset.ok=1;r.textContent='নিশ্চিত? আবার চাপুন'}};
}
function trade(buy){
  const usd=+$('#a').value,have=S.hold[sel]||0,q=usd/P[sel];
  if(!(usd>0))return $('#msg').textContent='সঠিক পরিমাণ দিন';
  if(buy?usd>S.usd:q>have+1e-9)return $('#msg').textContent='যথেষ্ট ব্যালেন্স নেই';
  S.usd+=buy?-usd:usd;S.hold[sel]=Math.max(0,have+(buy?q:-q));
  S.log.unshift({buy,s:COINS[sel][0],usd,t:new Date().toLocaleString('bn-BD')});save();draw();$('#msg').textContent='✓ হয়ে গেছে';
}
document.querySelectorAll('#n button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
draw();prices();setInterval(prices,60000);
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

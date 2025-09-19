/* app.js — static client-only StockSense */

/* ---------- Default companies (50) with mock current price ---------- */
const COMPANIES = [
  {symbol:"RELIANCE", name:"Reliance Industries", sector:"Energy", price:2450},
  {symbol:"TCS", name:"Tata Consultancy Services", sector:"IT", price:3200},
  {symbol:"INFY", name:"Infosys", sector:"IT", price:1320},
  {symbol:"HDFCBANK", name:"HDFC Bank", sector:"Banking", price:1480},
  {symbol:"ICICIBANK", name:"ICICI Bank", sector:"Banking", price:980},
  {symbol:"SBIN", name:"State Bank of India", sector:"Banking", price:690},
  {symbol:"AXISBANK", name:"Axis Bank", sector:"Banking", price:760},
  {symbol:"BAJFINANCE", name:"Bajaj Finance", sector:"Finance", price:7200},
  {symbol:"ITC", name:"ITC Limited", sector:"FMCG", price:410},
  {symbol:"HINDUNILVR", name:"Hindustan Unilever", sector:"FMCG", price:2600},
  {symbol:"NESTLEIND", name:"Nestle India", sector:"FMCG", price:2100},
  {symbol:"ASIANPAINT", name:"Asian Paints", sector:"FMCG", price:3800},
  {symbol:"MARUTI", name:"Maruti Suzuki", sector:"Automobile", price:1100},
  {symbol:"M&M", name:"Mahindra & Mahindra", sector:"Automobile", price:1600},
  {symbol:"TATAMOTORS", name:"Tata Motors", sector:"Automobile", price:650},
  {symbol:"ULTRACEMCO", name:"UltraTech Cement", sector:"Cement", price:8200},
  {symbol:"GRASIM", name:"Grasim Industries", sector:"Cement", price:2150},
  {symbol:"ADANIGREEN", name:"Adani Green Energy", sector:"Energy", price:1800},
  {symbol:"ADANIPORTS", name:"Adani Ports", sector:"Infrastructure", price:900},
  {symbol:"ADANIENT", name:"Adani Enterprises", sector:"Diversified", price:1700},
  {symbol:"POWERGRID", name:"Power Grid Corp", sector:"Energy", price:220},
  {symbol:"NTPC", name:"NTPC Ltd", sector:"Energy", price:240},
  {symbol:"COALINDIA", name:"Coal India", sector:"Energy", price:230},
  {symbol:"ONGC", name:"Oil & Natural Gas Corp", sector:"Energy", price:150},
  {symbol:"BPCL", name:"Bharat Petroleum", sector:"Energy", price:375},
  {symbol:"IOC", name:"Indian Oil Corp", sector:"Energy", price:120},
  {symbol:"BHARTIARTL", name:"Bharti Airtel", sector:"Telecom", price:770},
  {symbol:"HCLTECH", name:"HCL Technologies", sector:"IT", price:1040},
  {symbol:"WIPRO", name:"Wipro", sector:"IT", price:300},
  {symbol:"TECHM", name:"Tech Mahindra", sector:"IT", price:1200},
  {symbol:"SUNPHARMA", name:"Sun Pharma", sector:"Pharma", price:980},
  {symbol:"CIPLA", name:"Cipla", sector:"Pharma", price:1100},
  {symbol:"DRREDDY", name:"Dr. Reddy's Labs", sector:"Pharma", price:4300},
  {symbol:"DIVISLAB", name:"Divi's Labs", sector:"Pharma", price:4200},
  {symbol:"HEROMOTOCO", name:"Hero MotoCorp", sector:"Automobile", price:3200},
  {symbol:"BAJAJ-AUTO", name:"Bajaj Auto", sector:"Automobile", price:4700},
  {symbol:"TITAN", name:"Titan Company", sector:"Consumer Goods", price:2500},
  {symbol:"BRITANNIA", name:"Britannia Industries", sector:"FMCG", price:4700},
  {symbol:"HAVELLS", name:"Havells India", sector:"Electrical", price:1300},
  {symbol:"VOLTAS", name:"Voltas", sector:"Electrical", price:1200},
  {symbol:"APOLLOHOSP", name:"Apollo Hospitals", sector:"Healthcare", price:4700},
  {symbol:"INDIGO", name:"InterGlobe Aviation", sector:"Aviation", price:2600},
  {symbol:"EICHERMOT", name:"Eicher Motors", sector:"Automobile", price:3500},
  {symbol:"SHREECEM", name:"Shree Cement", sector:"Cement", price:36000}
];

/* ---------- state ---------- */
let holdings = []; // {symbol, quantity, avg}
let pieChart = null;
let lineChart = null;
let currentFilter = null; // symbol or null

/* ---------- DOM refs ---------- */
const symbolEl = document.getElementById('symbol');
const qtyEl = document.getElementById('qty');
const avgEl = document.getElementById('avg');
const addBtn = document.getElementById('addBtn');
const holdingsTbody = document.querySelector('#holdingsTable tbody');
const analyzeBtn = document.getElementById('analyzeBtn');
const advicesDiv = document.getElementById('advices');
const billingBlock = document.getElementById('billingBlock');
const usagePortfoliosEl = document.getElementById('usage-portfolios');
const usageAdvicesEl = document.getElementById('usage-advices');
const usageAmountEl = document.getElementById('usage-amount');
const filterInfo = document.getElementById('filterInfo');
const filterSymbolEl = document.getElementById('filterSymbol');
const showAllBtn = document.getElementById('showAllBtn');
const resetUsageBtn = document.getElementById('resetUsageBtn');

/* ---------- init dropdown + usage ---------- */
function init() {
  // fill dropdown
  symbolEl.innerHTML = '<option value="">-- Select Stock --</option>';
  COMPANIES.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.symbol;
    opt.textContent = `${c.name} (${c.symbol})`;
    symbolEl.appendChild(opt);
  });

  loadUsage();
  renderHoldings();
  attachListeners();
}
function attachListeners(){
  addBtn.addEventListener('click', onAdd);
  analyzeBtn.addEventListener('click', onAnalyze);
  showAllBtn.addEventListener('click', () => { currentFilter = null; filterInfo.classList.add('hidden'); renderHoldings(); updateCharts([]); });
  resetUsageBtn.addEventListener('click', resetUsage);
}

/* ---------- holdings UI ---------- */
function onAdd(){
  const sym = symbolEl.value;
  const qty = Number(qtyEl.value);
  const avg = Number(avgEl.value);

  if(!sym || !qty || !avg){ alert('Please select symbol and fill quantity & avg price'); return; }

  holdings.push({symbol:sym, quantity: qty, avg: avg});
  qtyEl.value=''; avgEl.value='';
  renderHoldings();
}
function renderHoldings(){
  holdingsTbody.innerHTML = '';
  const display = currentFilter ? holdings.filter(h=>h.symbol===currentFilter) : holdings;
  display.forEach((h, idx)=>{
    const row = document.createElement('tr');
    const currentPrice = getCurrentPrice(h.symbol);
    const value = (currentPrice * h.quantity).toFixed(2);
    row.innerHTML = `
      <td class="clickable" data-symbol="${h.symbol}">${h.symbol}</td>
      <td>${h.quantity}</td>
      <td>₹${h.avg}</td>
      <td>₹${value}</td>
      <td><button class="action-btn" data-idx="${idx}">Remove</button></td>
    `;
    holdingsTbody.appendChild(row);
  });

  // attach events: symbol click to filter & remove
  document.querySelectorAll('#holdingsTable td.clickable').forEach(td=>{
    td.onclick = (e)=>{ const s = td.dataset.symbol; currentFilter=s; filterSymbolEl.textContent=s; filterInfo.classList.remove('hidden'); renderHoldings(); showHistoryFor(s); };
  });
  document.querySelectorAll('#holdingsTable .action-btn').forEach(btn=>{
    btn.onclick = ()=>{ holdings.splice(Number(btn.dataset.idx),1); renderHoldings(); };
  });
}

/* ---------- pricing helpers ---------- */
function getCompany(symbol){ return COMPANIES.find(c=>c.symbol===symbol) || null; }
function getCurrentPrice(symbol){
  const c = getCompany(symbol);
  return c ? c.price : (100 + Math.random()*200); // safe fallback
}

/* ---------- mock history (7 days) ---------- */
function getPriceHistory(symbol, days=7){
  const base = getCurrentPrice(symbol);
  const hist = [];
  for(let i=days-1;i>=0;i--){
    const noise = (Math.sin(i*1.3 + symbol.length) * 0.02 + (Math.random()-0.5)*0.03);
    const price = +(base * (1 + noise)).toFixed(2);
    const d = new Date(); d.setDate(d.getDate()-i);
    const label = d.toLocaleDateString(undefined, {day:'2-digit', month:'short'});
    hist.push({date:label, price});
  }
  return hist;
}

/* ---------- analysis rules & billing ---------- */
function analyzePortfolioCompute(){
  if(holdings.length===0){ alert('Add holdings first'); return null; }
  // compute values
  const enriched = holdings.map(h=>{
    const current = getCurrentPrice(h.symbol);
    const value = current * h.quantity;
    const pnl_pct = ((current - h.avg) / h.avg) * 100;
    return {...h, current: +current.toFixed(2), value: +value.toFixed(2), pnl_pct: +pnl_pct.toFixed(2)};
  });

  // per-stock advice
  const advices = [];
  enriched.forEach(e=>{
    let msg='';
    if(e.pnl_pct >= 15) msg = `Consider reducing ${e.symbol} — up ${e.pnl_pct}% vs your avg.`;
    else if(e.pnl_pct <= -10) msg = `Consider buying more ${e.symbol} — down ${e.pnl_pct}% vs your avg.`;
    else msg = `Hold ${e.symbol} — change ${e.pnl_pct}% vs your avg.`;
    advices.push({symbol:e.symbol, message:msg});
  });

  // portfolio-level: concentration
  const totalValue = enriched.reduce((s,x)=>s+x.value,0);
  const heavy = enriched.find(e => (e.value/totalValue) > 0.5);
  if(heavy){
    advices.unshift({symbol:heavy.symbol, message:`Diversification alert: ${heavy.symbol} is ${(heavy.value/totalValue*100).toFixed(1)}% of portfolio. Consider reducing and adding other sectors.`});
  }

  return {enriched, advices, totalValue};
}

/* ---------- usage storage (localStorage per day) ---------- */
const USAGE_KEY = 'stockconsult_usage_v1';
function loadUsage(){
  const raw = localStorage.getItem(USAGE_KEY);
  const today = (new Date()).toISOString().slice(0,10);
  let usage = {date: today, portfolios:0, advices:0, amount:0};
  if(raw){
    try{
      const obj = JSON.parse(raw);
      if(obj.date === today) usage = obj;
      else localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
    }catch(e){ localStorage.setItem(USAGE_KEY, JSON.stringify(usage)); }
  } else localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  updateUsageDisplay(usage);
}
function addUsage({portfolios=0, advices=0, amount=0}){
  const raw = localStorage.getItem(USAGE_KEY);
  const today = (new Date()).toISOString().slice(0,10);
  let usage = {date: today, portfolios:0, advices:0, amount:0};
  if(raw){ try{ usage = JSON.parse(raw); if(usage.date !== today) usage = {date:today,portfolios:0,advices:0,amount:0}; }catch(e){} }
  usage.portfolios += portfolios; usage.advices += advices; usage.amount += amount;
  localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  updateUsageDisplay(usage);
}
function updateUsageDisplay(usage){
  usagePortfoliosEl.textContent = usage.portfolios;
  usageAdvicesEl.textContent = usage.advices;
  usageAmountEl.textContent = `₹${usage.amount}`;
}
function resetUsage(){
  const today = (new Date()).toISOString().slice(0,10);
  const usage = {date:today,portfolios:0,advices:0,amount:0};
  localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
  updateUsageDisplay(usage);
}

/* ---------- charts ---------- */
function updateCharts(chartData){
  // chartData: {labels:[], values:[]}
  const pieCtx = document.getElementById('pieChart').getContext('2d');
  if(pieChart){ pieChart.destroy(); }
  pieChart = new Chart(pieCtx, {
    type:'pie',
    data:{ labels: chartData.labels, datasets:[{ data: chartData.values, backgroundColor: generateColors(chartData.values.length) }]},
    options:{ responsive:true, plugins:{legend:{position:'bottom'}}}
  });
}
function showHistoryFor(symbol){
  const history = getPriceHistory(symbol, 7);
  const ctx = document.getElementById('lineChart').getContext('2d');
  if(lineChart) lineChart.destroy();
  lineChart = new Chart(ctx, {
    type:'line',
    data:{ labels: history.map(h=>h.date), datasets:[{ label: symbol + ' price', data: history.map(h=>h.price), borderColor:'#007bff', tension:0.3, fill:false }]},
    options:{ responsive:true, plugins:{legend:{display:false}}, scales:{y:{beginAtZero:false}}}
  });
  document.getElementById('historyTitle').textContent = `Price history — ${symbol} (7 days)`;
}
function generateColors(n){
  const base = ['#4CAF50','#FFC107','#2196F3','#FF5722','#9C27B0','#00ACC1','#8BC34A','#FF7043','#7E57C2','#78909C'];
  const out=[];
  for(let i=0;i<n;i++) out.push(base[i%base.length]);
  return out;
}

/* ---------- UI display of advices & billing ---------- */
function displayAnalysis(result){
  advicesDiv.innerHTML = '';
  result.advices.forEach(a=>{
    const card = document.createElement('div');
    card.className = 'advice-card';
    card.innerHTML = `<h4>${a.symbol}</h4><p>${a.message}</p>`;
    advicesDiv.appendChild(card);
  });

  // billing
  const ANALYSIS_FEE = 20;
  const ADVICE_FEE = 5;
  const advCount = result.advices.length;
  const amount = ANALYSIS_FEE + advCount * ADVICE_FEE;
  billingBlock.innerHTML = `<strong>Billing</strong><br>Analysis fee: ₹${ANALYSIS_FEE}<br>Advice fee: ₹${ADVICE_FEE} × ${advCount} = ₹${advCount*ADVICE_FEE}<br><strong>Total: ₹${amount}</strong>`;

  // update usage
  addUsage({portfolios:1, advices: advCount, amount});

  // show pie chart
  const labels = result.enriched.map(e=>e.symbol);
  const values = result.enriched.map(e=>e.value);
  updateCharts({labels, values});

  // show detailed stock history for first stock when no filter or for filter
  if(currentFilter){
    showHistoryFor(currentFilter);
  } else if(result.enriched.length>0){
    showHistoryFor(result.enriched[0].symbol);
  }
}

/* ---------- analyze handler ---------- */
function onAnalyze(){
  const res = analyzePortfolioCompute();
  if(!res) return;
  displayAnalysis(res);
}

/* ---------- helper: show single symbol on entire page (filter already implemented) ---------- */
function showOnlySymbol(symbol){
  currentFilter = symbol;
  filterSymbolEl.textContent = symbol;
  filterInfo.classList.remove('hidden');
  renderHoldings();
  showHistoryFor(symbol);
}

/* ---------- boot ---------- */
init();

'use strict';
// Inputs: principal in TWD, annual nominal rate in %, integer years.
function calculateMortgage(principal, annualRate, years) {
  if (!Number.isFinite(principal) || principal < 0 || !Number.isFinite(annualRate) || annualRate < 0 || annualRate > 15 || !Number.isInteger(years) || years < 1 || years > 50) throw new RangeError('Invalid loan terms');
  const n = years * 12, r = annualRate / 1200;
  // log1p/expm1 avoid cancellation when interest is close to zero.
  const denominator = r === 0 ? 0 : -Math.expm1(-n * Math.log1p(r));
  const monthly = r === 0 || denominator === 0 ? principal / n : principal * (r / denominator);
  let balance = principal, totalPrincipal = 0, totalInterest = 0, totalPayment = 0;
  const annual = [];
  for (let year = 1; year <= years; year++) {
    const row = {year, principal:0, interest:0, payment:0, balance:0, months:[]};
    for (let month = 1; month <= 12; month++) {
      const period = (year - 1) * 12 + month;
      const opening = balance, interest = opening * r;
      const paidPrincipal = period === n ? opening : Math.min(opening, Math.max(0, monthly - interest));
      const payment = paidPrincipal + interest;
      balance = Math.max(0, opening - paidPrincipal);
      row.months.push({month, period, opening, principal:paidPrincipal, interest, payment, balance});
      row.principal += paidPrincipal; row.interest += interest; row.payment += payment;
    }
    row.balance = balance; totalPrincipal += row.principal; totalInterest += row.interest; totalPayment += row.payment; annual.push(row);
  }
  return {monthly, totalPrincipal, totalInterest, totalPayment, annual};
}
if (typeof module !== 'undefined' && module.exports) module.exports = {calculateMortgage};
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const fmt = v => v.toLocaleString('zh-TW',{minimumFractionDigits:2,maximumFractionDigits:2});
  const pct = (a,b) => b > 0 ? a/b*100 : 0;
  const percent = v => v.toFixed(2)+'%';
  const ratio = (p,i) => {const sum=p+i; return [pct(p,sum),pct(i,sum)];};
  const expanded = new Set();
  let data;
  const setText = (id,text) => {$(id).textContent=text;};
  function mini(p,i) {const [a,b]=ratio(p,i);return `<div class="mini-bar" aria-hidden="true"><div class="pbar" style="width:${a}%"></div><div class="ibar" style="width:${b}%"></div></div><div class="ratio-label">${percent(a)} / ${percent(b)}</div>`;}
  function monthTable(row) {return `<div class="month-wrap"><table class="month-table"><caption>第 ${row.year} 年 · 逐月還款明細</caption><thead><tr><th scope="col">月份（期數）</th><th scope="col">期初本金</th><th scope="col">月還款</th><th scope="col">月本金</th><th scope="col">月利息</th><th scope="col">本金／利息比例</th><th scope="col">期末剩餘本金</th></tr></thead><tbody>${row.months.map(m=>`<tr><td>第 ${m.month} 月（${m.period}）</td><td>${fmt(m.opening)}</td><td>${fmt(m.payment)}</td><td class="principal">${fmt(m.principal)}</td><td class="interest">${fmt(m.interest)}</td><td>${mini(m.principal,m.interest)}</td><td>${fmt(m.balance)}</td></tr>`).join('')}</tbody></table></div>`;}
  function toggle(year,open) {
    const row=data.annual[year-1], button=$('year-'+year), detail=$('detail-'+year);
    if(!row||!button||!detail)return;
    if(open){expanded.add(year); if(!detail.firstElementChild.firstElementChild)detail.firstElementChild.innerHTML=monthTable(row);}else{expanded.delete(year);}
    button.setAttribute('aria-expanded',String(open)); button.textContent=(open?'▾':'▸')+' 第 '+year+' 年'; detail.hidden=!open;
  }
  function renderTable(){
    $('annualBody').innerHTML=data.annual.map(a=>`<tr class="annual" id="row-${a.year}"><td><button type="button" class="year-btn" id="year-${a.year}" data-year="${a.year}" aria-expanded="false" aria-controls="detail-${a.year}">▸ 第 ${a.year} 年</button></td><td>${fmt(a.payment/12)}</td><td class="principal">${fmt(a.principal/12)}</td><td class="interest">${fmt(a.interest/12)}</td><td>${mini(a.principal,a.interest)}</td><td>${fmt(a.principal)}</td><td>${fmt(a.interest)}</td><td>${fmt(a.balance)}</td></tr><tr id="detail-${a.year}" hidden><td class="detail-cell" colspan="8"></td></tr>`).join('');
    for(const y of [...expanded]){if(y<=data.annual.length)toggle(y,true);else expanded.delete(y);}
    $('annualFoot').innerHTML=`<tr><td>全期合計</td><td>${fmt(data.totalPayment/(data.annual.length*12))}</td><td>${fmt(data.totalPrincipal/(data.annual.length*12))}</td><td>${fmt(data.totalInterest/(data.annual.length*12))}</td><td>${mini(data.totalPrincipal,data.totalInterest)}</td><td>${fmt(data.totalPrincipal)}</td><td>${fmt(data.totalInterest)}</td><td>${fmt(data.annual.at(-1).balance)}</td></tr>`;
  }
  function render(){
    const inputs=[$('principal'),$('rate'),$('years')];
    if(inputs.some(el=>el.value.trim()===''||!el.validity.valid)){$('error').hidden=false;setText('error','請輸入有效的貸款金額（0～100,000,000 萬元）、年利率（0～15%）及整數年限（1～50 年）。');$('results').hidden=true;return;}
    $('error').hidden=true;$('results').hidden=false;
    const [principal,rate,years]=inputs.map(el=>Number(el.value));
    $('rateRange').value=rate;$('yearsRange').value=years;
    data=calculateMortgage(principal*10000,rate,years);
    setText('monthly',fmt(data.monthly));setText('principalTotal',fmt(principal)+' 萬');setText('interestTotal',fmt(data.totalInterest/10000)+' 萬');setText('paymentTotal',fmt(data.totalPayment/10000)+' 萬');
    const [a,b]=ratio(data.totalPrincipal,data.totalInterest);setText('interestRatio',percent(b));setText('principalPercent',percent(a));setText('interestPercent',percent(b));$('principalBar').style.width=a+'%';$('interestBar').style.width=b+'%';$('totalBar').setAttribute('aria-label',`本金 ${percent(a)}，利息 ${percent(b)}`);
    setText('annualTitle',years+' 年完整還款明細');
    $('chart').style.setProperty('--chart-min',Math.max(0,years*18)+'px');
    $('chart').innerHTML=data.annual.map(row=>{const [p,i]=ratio(row.principal,row.interest);const label=`第 ${row.year} 年：本金 ${percent(p)}，利息 ${percent(i)}`;return `<button type="button" data-chart-year="${row.year}" title="${label}" aria-label="${label}，展開明細"><span class="stack"><span class="pbar" style="height:${p}%"></span><span class="ibar" style="height:${i}%"></span></span><span class="year-label">${years<=15||row.year===1||row.year%5===0||row.year===years?row.year:'&nbsp;'}</span></button>`;}).join('');
    renderTable();
  }
  for(const id of ['principal','rate','years'])$(id).addEventListener('input',render);
  $('rateRange').addEventListener('input',e=>{$('rate').value=e.target.value;render();});
  $('yearsRange').addEventListener('input',e=>{$('years').value=e.target.value;render();});
  $('annualBody').addEventListener('click',e=>{const b=e.target.closest('[data-year]');if(b)toggle(Number(b.dataset.year),b.getAttribute('aria-expanded')!=='true');});
  $('chart').addEventListener('click',e=>{const b=e.target.closest('[data-chart-year]');if(b){const y=Number(b.dataset.chartYear);toggle(y,true);$('row-'+y).scrollIntoView({block:'center'});$('year-'+y).focus({preventScroll:true});}});
  $('expandAll').addEventListener('click',()=>data.annual.forEach(a=>toggle(a.year,true)));
  $('collapseAll').addEventListener('click',()=>data.annual.forEach(a=>toggle(a.year,false)));
  render();
}

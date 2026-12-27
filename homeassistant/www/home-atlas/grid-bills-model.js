// Only the settled-bill history is authoritative; live cumulative sensors are excluded.
export const gridEntities={
  home:'sensor.example_state_grid_settled_bill',
  account104:'sensor.example_state_grid_settled_bill',
  garage:'sensor.example_state_grid_settled_bill'
};
const monthNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit'}).format(new Date());
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
export function settledBills(hass,key,current=monthNow()){
  const entity=hass?.states?.[gridEntities[key]],result={};
  if(!entity||['unavailable','unknown'].includes(entity.state))return result;
  const rows=entity.attributes?.monthly_bill_history;
  if(!Array.isArray(rows))return result;
  for(const row of rows){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month)||row.month>=current||!valid(row.usage)||!valid(row.charge))continue;
    if(row.end_date&&(!/^\d{4}-\d{2}-\d{2}$/.test(row.end_date)||row.end_date.slice(0,7)!==row.month))continue;
    result[row.month]={kwh:row.usage,cost:row.charge,source:'国网已结算账单',settled:true};
  }
  return result;
}
export function calibratedLedger(ledger,hass,current=monthNow()){
  const result={...ledger,accounts:{...ledger.accounts}};
  for(const key of Object.keys(gridEntities)){
    const base=ledger.accounts?.[key]||(key==='home'?ledger:{}),bills={...base.bills};
    for(const [month,bill] of Object.entries(settledBills(hass,key,current))){
      const old=bills[month];
      // Existing measured tariff splits remain valid only for an unchanged bill.
      bills[month]=old&&old.kwh===bill.kwh&&old.cost===bill.cost?{...old,...bill}:{...bill};
    }
    result.accounts[key]={...base,bills};
  }
  return result;
}
export function gridSummary(hass,key,current=monthNow()){
  const keys=key==='combined'?['home','account104']:[key],sets=keys.map(k=>settledBills(hass,k,current));
  const months=Object.keys(sets[0]||{}).filter(m=>sets.every(s=>s[m])).sort();
  const latest=months.at(-1);
  if(!latest)return null;
  const sum=(list,field)=>list.reduce((total,m)=>total+sets.reduce((n,s)=>n+s[m][field],0),0);
  const yearMonths=months.filter(m=>m.slice(0,4)===latest.slice(0,4));
  return {month:latest,kwh:sum([latest],'kwh'),cost:sum([latest],'cost'),year:latest.slice(0,4),months:yearMonths.length,yearKwh:sum(yearMonths,'kwh'),yearCost:sum(yearMonths,'cost')};
}
export const gridFingerprint=hass=>JSON.stringify(Object.values(gridEntities).map(id=>[hass?.states?.[id]?.state,hass?.states?.[id]?.attributes?.monthly_bill_history]));
export function gridBlock(hass,key){
  const s=gridSummary(hass,key),f=n=>n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
  return `<section class="grid-bills"><style>.grid-bills{padding:20px 18px;background:#67aec109;border-bottom:1px solid #67aec144;border-left:3px solid #67aec1}.grid-bills h2{font-size:16px;margin-bottom:14px;color:#aedce7}.grid-bills .grid-values{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}.grid-bills b{display:block;font-size:22px;margin-top:6px;overflow-wrap:anywhere}.grid-bills p{margin-top:14px;color:var(--muted);font-size:11px;line-height:1.7}@media(max-width:760px){.grid-bills .grid-values{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-bills b{font-size:20px}}</style><h2>国网返回数据 · 已结算账单${s?' · '+s.month:''}</h2>${s?`<div class="grid-values"><div><small>最近结算月电量</small><b>${f(s.kwh)} 度</b></div><div><small>最近结算月电费</small><b>¥ ${f(s.cost)}</b></div><div><small>${s.year} 已结算电量 · ${s.months}个月</small><b>${f(s.yearKwh)} 度</b></div><div><small>${s.year} 已结算电费</small><b>¥ ${f(s.yearCost)}</b></div></div>`:'<p>暂无完整已结算账单，保留原有记录。</p>'}<p>仅校准过去月份的正式账单；本月与年度实时监测不被国网延迟累计值覆盖。${key==='combined'?'两户按相同账期汇总。':key==='garage'?'总表包含电瓶车与特斯拉家充，账单不重复叠加。':''}</p></section>`;
}

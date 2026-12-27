import {chargingSummary} from './charging-model.js?v=20260913.garage2';
export const residentialTariffs = ['peak', 'offpeak', 'winter_offpeak'];
export const residentialRates = {peak: .5769, offpeak: .3769, winter_offpeak: .3469};
export const evTariffs = ['flat', 'peak', 'critical', 'valley', 'deep'];
export const evRates = {flat: .555, peak: .585, critical: .888, valley: .385, deep: .222};
export const number = value => value != null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
export const localDay = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
export function surcharge(kwh) {return .05 * Math.min(Math.max(kwh - 2520, 0), 2280) + .3 * Math.max(kwh - 4800, 0);}
export function periodCost(parts, annualEnd) {
  const amount = residentialTariffs.reduce((sum, tariff) => sum + (parts[tariff] || 0), 0);
  return residentialTariffs.reduce((sum, tariff) => sum + (parts[tariff] || 0) * residentialRates[tariff], 0)
    + surcharge(annualEnd) - surcharge(Math.max(0, annualEnd - amount));
}
export const accounts = {
  combined:{label:'住宅合计',type:'combined',icon:'mdi:home-lightning-bolt',power:'sensor.atlas_residential_total_power',energy:'atlas_residential_total'},
  home:{label:'住宅电表',type:'residential',icon:'mdi:home-outline',power:'sensor.example_home_meter',energy:'atlas_home',meter:'atlas',tariffs:residentialTariffs,rates:residentialRates},
  account104:{label:'701漏保-插座',type:'residential',icon:'mdi:electric-switch',power:'sensor.example_branch_power',energy:'atlas_104',meter:'atlas_104',tariffs:residentialTariffs,rates:residentialRates},
  garage:{label:'车库合计',type:'ev',icon:'mdi:garage',power:'sensor.example_branch_power',energy:'atlas_garage',meter:'atlas_garage',tariffs:evTariffs,rates:evRates}
};
export function accountLedger(ledger, key) {return ledger.accounts?.[key] || (key === 'home' ? ledger : {bills:{}});}
export function annualBillSummary(ledger, key, year) {
  const keys = key === 'combined' ? ['home','account104'] : [key];
  const months = new Set();
  let cost = 0, kwh = 0;
  for (const id of keys) for (const [month,bill] of Object.entries(accountLedger(ledger,id).bills || {})) {
    if (!month.startsWith(`${year}-`)) continue;
    months.add(month);
    cost += number(bill.cost) || 0;
    kwh += number(bill.kwh) || 0;
  }
  const partial = [...months].some(month => keys.some(id => !accountLedger(ledger,id).bills?.[month]));
  return {cost,kwh,months:months.size,partial};
}
function statisticValue(stats, id, key) {
  return number(stats[id]?.find(row => localDay(new Date(row.start)).slice(0, 7) === key)?.state);
}
export function inferResidentialTariffs(bill, month, annualEnd) {
  if (annualEnd === null || number(bill.kwh) === null || number(bill.cost) === null) return null;
  const valley = [11,12,1,2,3].includes(Number(month.slice(5))) ? 'winter_offpeak' : 'offpeak';
  const extra = surcharge(annualEnd) - surcharge(annualEnd - bill.kwh);
  const peak = (bill.cost - extra - bill.kwh * residentialRates[valley]) / (residentialRates.peak - residentialRates[valley]);
  if (peak < -.06 || peak > bill.kwh + .06) return null;
  const cents = value => Math.round((value + Number.EPSILON) * 100);
  const integerPeak = Math.round(peak);
  // Prefer an integer split only when separately rounded charge lines reproduce the bill.
  const integerMatch = cents(integerPeak * residentialRates.peak) + cents((bill.kwh - integerPeak) * residentialRates[valley]) + cents(extra) === cents(bill.cost);
  const inferredPeak = Math.max(0,Math.min(bill.kwh,integerMatch ? integerPeak : Math.round(peak * 100) / 100));
  return {peak:inferredPeak,offpeak:0,winter_offpeak:0,[valley]:bill.kwh-inferredPeak,tariffInferred:true,integerMatch};
}
export function monthRecord(key, hass, ledger, stats = {}, accountKey = 'home') {
  if (accountKey === 'combined') {
    const rows = ['home','account104'].map(id => monthRecord(key,hass,ledger,stats,id));
    if (rows.every(row => !row)) return null;
    const valid = rows.filter(Boolean), total = field => valid.reduce((sum,row) => sum + (number(row[field]) || 0), 0);
    return {kwh:total('kwh'),peak:total('peak'),offpeak:total('offpeak'),winter_offpeak:total('winter_offpeak'),unknown:total('unknown'),
      tariffInferred:valid.some(row=>row.tariffInferred),tariffUnavailable:valid.some(row=>row.tariffUnavailable),feeLow:valid.some(row=>number(row.feeLow)===null)?null:total('feeLow'),feeHigh:valid.some(row=>number(row.feeHigh)===null)?null:total('feeHigh'),exact:rows.every(Boolean)&&valid.every(row=>row.exact),partial:rows.some(row=>!row)||valid.some(row=>row.partial),source:rows.some(row=>!row)?'部分户号账单待补':'两个独立户号分别计费后合计'};
  }
  const spec = accounts[accountKey], source = accountLedger(ledger,accountKey), bill = source.bills?.[key];
  if (bill) {
    const previous = Array.from({length:Number(key.slice(5))},(_,i)=>source.bills?.[`${key.slice(0,4)}-${String(i+1).padStart(2,'0')}`]);
    const annualEnd = previous.every(row=>number(row?.kwh)!==null) ? previous.reduce((sum,row)=>sum+row.kwh,0) : null;
    const absent = spec.tariffs.every(t=>number(bill[t])===null);
    const inferred = absent && spec.type==='residential' ? inferResidentialTariffs(bill,key,annualEnd) : null;
    const parts = {...bill,...inferred};
    const known = spec.tariffs.reduce((sum,t) => sum + (number(parts[t]) || 0), 0);
    return {...parts,peak:number(parts.peak)||0,offpeak:number(parts.offpeak)||0,winter_offpeak:number(parts.winter_offpeak)||0,tariffUnavailable:absent&&!inferred,
      unknown:Math.max(0,bill.kwh-known),exact:true,partial:false,feeLow:bill.cost,feeHigh:bill.cost};
  }
  const current = localDay().slice(0,7), imported = key === source.baseline_date?.slice(0,7);
  const read = id => key === current ? number(hass.states[id]?.state) : statisticValue(stats,id,key);
  const values = spec.tariffs.map(t => read(`sensor.${spec.meter}_monthly_energy_${t}`));
  const charging = spec.type === 'ev' ? chargingSummary(hass,key) : null;
  if (values.every(value => value === null) && !imported && !charging) return null;
  const parts = Object.fromEntries(spec.tariffs.map((tariff,index) => [tariff,values[index] || 0]));
  const monitored = spec.tariffs.reduce((sum,tariff) => sum + parts[tariff],0), baseline = imported ? (number(source.month_kwh) || 0) : 0;
  let known = 0;
  if (imported) for (const [day, detail] of Object.entries(source.daily_tariffs || {})) {
    if (day.startsWith(key)) for (const tariff of spec.tariffs) {const value=number(detail[tariff])||0;parts[tariff]+=value;known+=value;}
  }
  const unknown = Math.max(0,baseline-known), kwh=monitored+baseline;
  if (spec.type === 'ev') {
    const fee = spec.tariffs.reduce((sum,tariff)=>sum+parts[tariff]*spec.rates[tariff],0);
    const totalFee = charging?.fee == null ? null : fee+charging.fee;
    return {...parts,kwh:kwh+(charging?.kwh||0),unknown:0,feeLow:totalFee,feeHigh:totalFee,exact:false,partial:true,costEstimated:true,
      source:charging?'电瓶车监测 + 特斯拉云端；跨时段按会话均功率估算，电瓶车上线前未补齐':'仅电瓶车监测，特斯拉云端待同步'};
  }
  const annualEnd = key === current ? number(hass.states[`sensor.${spec.energy}_energy_year`]?.state) : null;
  if (annualEnd === null) return {...parts,kwh,unknown,feeLow:null,feeHigh:null,exact:false,partial:imported,source:'年度累计待核验'};
  const lowParts={...parts,offpeak:(parts.offpeak||0)+unknown}, highParts={...parts,peak:(parts.peak||0)+unknown};
  return {...parts,kwh,unknown,feeLow:periodCost(lowParts,annualEnd),feeHigh:periodCost(highParts,annualEnd),exact:false,partial:imported,
    source:imported?'国网基准 + HA分时统计':'HA分时统计'};
}

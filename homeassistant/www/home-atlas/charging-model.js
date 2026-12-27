export const cloudEntity = 'sensor.atlas_wall_connector_cloud';
export const ebikePowerEntity = 'sensor.example_branch_power';
export const evRates = {flat: 0.5483, peak: 0.5783, critical: 0.5783, valley: 0.3783, deep: 0.3783};
const numeric = value => value != null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
export function evPeriod(month, hour) {
  // 江苏省发改委（苏发改价格发〔2023〕969号）居民电动汽车充换电设施分时电价（全年统一）
  // 低谷：11:00-13:00、22:00-次日07:00（合表基准下浮0.17元 -> 0.3783）
  // 高峰：07:00-11:00、13:00-22:00（合表基准上浮0.03元 -> 0.5783）
  if (hour >= 22 || hour < 7 || (hour >= 11 && hour < 13)) return 'valley';
  return 'peak';
}
export function cloudStatus(hass, now = Date.now()) {
  const entity = hass.states[cloudEntity], attrs = entity?.attributes || {};
  if (entity) {
    const age = now - Date.parse(attrs.updated_at);
    const cloudAge = now - Date.parse(attrs.cloud_timestamp);
    const available = Array.isArray(attrs.sessions) && Number.isFinite(age);
    const fresh = available && age >= -60000 && age < 900000;
    const power = fresh && cloudAge >= -60000 && cloudAge < 900000 ? numeric(entity.state) : null;
    return {available, fresh, power, updatedAt:attrs.updated_at, year:Number(attrs.coverage_year), sessions:attrs.sessions || []};
  }
  const carPower = numeric(hass.states['sensor.model3_charger_power']?.state);
  const updated = hass.states['sensor.model3_data_last_update_time']?.state;
  const age = now - Date.parse(updated);
  const fresh = Number.isFinite(age) && age >= -60000 && age < 900000;
  return {available: carPower !== null, fresh, power: carPower !== null ? carPower * 1000 : null, updatedAt: updated, year: 2026, sessions: []};
}
export function sessionBreakdown(row) {
  if (!row || !Number.isFinite(row.start) || !Number.isFinite(row.seconds) || row.seconds <= 0 || row.seconds > 31*86400 || !Number.isFinite(row.kwh) || row.kwh < 0) return null;
  const start=row.start*1000, end=start+row.seconds*1000;
  if (!Number.isFinite(new Date(start).getTime()) || !Number.isFinite(new Date(end).getTime())) return null;
  const averageKw=row.kwh/(row.seconds/3600), segments=[];
  let supported=true;
  for(let t=start;t<end;) {
    const next=Math.min(end,(Math.floor(t/3600000)+1)*3600000), date=new Date(t+28800000);
    const tariff=evPeriod(date.getUTCMonth()+1,date.getUTCHours());
    supported &&= date.getUTCFullYear()===2026;
    const kwh=averageKw*(next-t)/3600000;
    const previous=segments.at(-1);
    if(previous?.tariff===tariff){previous.end=next;previous.kwh+=kwh;}
    else segments.push({start:t,end:next,tariff,price:evRates[tariff],kwh});
    t=next;
  }
  for(const segment of segments)segment.fee=supported?segment.kwh*segment.price:null;
  return {start,end,seconds:row.seconds,kwh:row.kwh,averageKw,segments,fee:supported?segments.reduce((sum,s)=>sum+s.fee,0):null};
}
export function chargingSessions(hass, now=Date.now()) {
  const seen=new Set();
  return cloudStatus(hass,now).sessions.map(sessionBreakdown).filter(row=>{
    if(!row || row.start>now || seen.has(row.start))return false;
    seen.add(row.start);return true;
  }).sort((a,b)=>b.start-a.start);
}
export function chargingSummary(hass, key, now = Date.now()) {
  const status = cloudStatus(hass, now);
  if (!status.available || Number(key.slice(0,4)) !== status.year) return null;
  const from = Date.parse(key.length === 4 ? `${key}-01-01T00:00:00+08:00` : key.length === 7 ? `${key}-01T00:00:00+08:00` : `${key}T00:00:00+08:00`);
  const local = new Date(from + 28800000);
  const until = key.length === 4 ? Date.UTC(local.getUTCFullYear()+1,0,1)-28800000 : key.length === 7 ? Date.UTC(local.getUTCFullYear(),local.getUTCMonth()+1,1)-28800000 : from+86400000;
  const parts = Object.fromEntries(Object.keys(evRates).map(key=>[key,0]));
  let kwh=0, count=0, periodEstimated=false;
  const seen=new Set();
  for (const row of status.sessions) {
    if (!Number.isFinite(row.start) || !Number.isFinite(row.seconds) || !(row.seconds>0) || row.seconds>31*86400 || !(row.kwh>=0) || !Number.isFinite(row.kwh) || seen.has(row.start)) continue;
    seen.add(row.start);
    const start=row.start*1000, end=start+row.seconds*1000;
    const a=Math.max(from,start), b=Math.min(until,end,now);
    if (!(b>a)) continue;
    count++;
    periodEstimated ||= a!==start || b!==end;
    kwh += row.kwh * (b-a)/(end-start);
    // Session totals have no power curve: allocate across each hourly boundary as an estimate.
    for(let t=a;t<b;) {
      const next=Math.min(b,(Math.floor(t/3600000)+1)*3600000);
      const date=new Date(t+28800000);
      parts[evPeriod(date.getUTCMonth()+1,date.getUTCHours())] += row.kwh*(next-t)/(end-start);
      t=next;
    }
  }
  const fee = status.year===2026 ? Object.entries(parts).reduce((sum,[t,kwh])=>sum+kwh*evRates[t],0) : null;
  return {kwh,count,fee,parts,periodEstimated,fresh:status.fresh,updatedAt:status.updatedAt};
}
export function garagePower(hass) {
  const ebike=numeric(hass.states[ebikePowerEntity]?.state), tesla=cloudStatus(hass).power;
  return ebike===null||tesla===null?null:ebike+tesla;
}

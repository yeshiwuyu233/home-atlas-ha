export const maintenanceSource='https://www.tesla.com/ownersmanual/2020_2024_modely/zh_cn/GUID-E95DAAD9-646E-4249-9930-B109ED7B1D91.html';
export const serviceItems=[
 {id:'cabin',name:'座舱空调滤清器',years:1,note:'中国版手册：每年更换'},
 {id:'hepa',name:'HEPA 与炭滤清器',years:1,note:'如配备，两个 HEPA 与两个炭滤清器每年更换'},
 {id:'wipers',name:'雨刮器片',years:1,note:'每年更换；刮水效果下降时提前处理'},
 {id:'brake_fluid',name:'制动液状况检查',years:4,note:'每 4 年检查，必要时更换；高负荷制动可能需提前'},
 {id:'tires',name:'轮胎换位',km:10000,note:'每 10,000 公里，或胎纹深度差达到 1.5 毫米，以先到者为准'},
 {id:'calipers',name:'制动钳清洁与润滑',years:1,km:20000,conditional:true,note:'仅冬季使用路盐地区：每年或 20,000 公里，以先到者为准'}
];
export const serviceEntity=item=>'input_text.atlas_vehicle_service_'+item.id;
export function parseRecord(raw){try{const r=JSON.parse(raw);return r&&typeof r==='object'?r:{};}catch(_){return {};}}
export function dueDate(date,years){const d=new Date(date+'T12:00:00Z');if(!Number.isFinite(+d))return null;const month=d.getUTCMonth();d.setUTCFullYear(d.getUTCFullYear()+years);if(d.getUTCMonth()!==month)d.setUTCDate(0);return d.toISOString().slice(0,10);}
export function makeRecord(item,date,km,enabled=true){
 if(!enabled)return {enabled:false};
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date+'T12:00:00Z').toISOString().slice(0,10)!==date)throw new Error('请输入有效的保养日期');
 if(item.km&&(!Number.isFinite(km)||km<0))throw new Error('请填写完成保养时的真实里程');
 return {date,km:Number.isFinite(km)?km:null,enabled,due_date:item.years?dueDate(date,item.years):null,due_km:item.km?km+item.km:null};
}
export function serviceStatus(item,r,today,odometer){
 if(r.enabled===false)return {kind:'disabled',label:'不适用'};
 if(!r.date)return {kind:'unknown',label:item.conditional?'适用条件待确认':'上次保养待录入'};
 const days=r.due_date?Math.ceil((new Date(r.due_date+'T00:00:00Z')-new Date(today+'T00:00:00Z'))/86400000):null;
 const validMileage=odometer!=null&&(typeof r.km!=='number'||odometer>=r.km-1);
 const distance=r.due_km!=null&&validMileage?r.due_km-Math.max(r.km??0,odometer):null;
 const overdue=(days!==null&&days<=0)||(distance!==null&&distance<=0);
 const near=(days!==null&&days<=30)||(distance!==null&&distance<=1000);
 if(days===null&&distance===null)return {kind:'unknown',label:'当前里程待更新',days,distance};
 return {kind:overdue?'due':near?'soon':'ok',label:overdue?'已到保养周期':near?'即将到期':'周期内',days,distance};
}

export function serviceProgress(item,r,today,odometer){
 const day=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?Date.parse(d+'T00:00:00Z')/86400000:NaN;
 const rows=[];
 const add=(key,label,start,end,current,unit,near)=>{
  const disabled=r.enabled===false;
  // The form stores whole kilometres while the vehicle reports fractional kilometres.
  const known=!disabled&&Number.isFinite(start)&&Number.isFinite(end)&&Number.isFinite(current)&&end>start&&current>=start-(key==='distance'?1:0);
  if(!known){rows.push({key,label,kind:disabled?'disabled':'unknown',percent:null,detail:disabled?'不适用':!r.date?'上次保养待录入':key==='distance'?'里程待核对':'日期待核对',target:null});return;}
  const elapsed=Math.max(0,current-start),remaining=Math.ceil(end-start-elapsed),percent=Math.min(100,elapsed/(end-start)*100);
  const amount=Math.abs(remaining).toLocaleString('zh-CN');
  rows.push({key,label,percent,kind:remaining<=0?'due':remaining<=near?'soon':'ok',detail:remaining<0?`已超出 ${amount} ${unit}`:remaining===0?'已到保养周期':`剩余 ${amount} ${unit}`,target:key==='time'?r.due_date:`${end.toLocaleString('zh-CN')} km`});
 };
 if(item.years)add('time','时间周期',day(r.date),day(r.due_date),day(today),'天',30);
 if(item.km)add('distance','里程周期',typeof r.km==='number'?r.km:NaN,typeof r.due_km==='number'?r.due_km:NaN,typeof odometer==='number'?odometer:NaN,'km',1000);
 return rows;
}

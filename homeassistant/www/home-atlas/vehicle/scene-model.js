import {cloudStatus} from '../charging-model.js?v=20261125.3';

const open=value=>/^(on|open|opening)$/i.test(String(value));
const known=value=>/^(on|off|open|closed|opening|closing)$/i.test(String(value));
export function vehicleSceneState(hass,now=Date.now()) {
  const s=hass?.states||{}, cloud=cloudStatus({states:s},now);
  const updated=Date.parse(s['sensor.model3_data_last_update_time']?.state), age=now-updated;
  const fresh=Number.isFinite(age)&&age>=-60000&&age<900000;
  const doorState=s['binary_sensor.model3_doors']?.state;
  const doors=s['binary_sensor.model3_doors']?.attributes||{};
  const doorKeys=['Driver Front','Passenger Front','Driver Rear','Passenger Rear'];
  const hasDoorAttrs=doorKeys.every(k=>known(doors[k]));
  const doorOpen=hasDoorAttrs?doorKeys.map(k=>open(doors[k])):[open(doorState),false,false,false];
  const doorKnown=hasDoorAttrs||known(doorState);
  const trunk=s['binary_sensor.model3_trunk']?.state, frunk=s['binary_sensor.model3_frunk']?.state;
  const plug=s['binary_sensor.model3_charger']?.state, charging=s['binary_sensor.model3_charging']?.state;
  const plugged=plug==='on';
  const layers=[];
  if(open(trunk))layers.push('trunk_base');
  else if(open(frunk))layers.push('frunk_base');
  else layers.push('base');
  if(open(frunk)&&open(trunk))layers.push('frunk');
  const carPower=Number(s['sensor.model3_charger_power']?.state);
  const effPower=cloud.power!==null?cloud.power:(Number.isFinite(carPower)?carPower*1000:null);
  const flowing=fresh&&plugged&&charging==='on'&&effPower!==null&&effPower>50;
  return {layers,updated,fresh,plugged,flowing,cloud:{...cloud,power:effPower},doorKnown,doorOpen,
    postureKnown:doorKnown&&known(trunk)&&known(frunk)&&known(plug),
    trunk:known(trunk)?open(trunk):null,frunk:known(frunk)?open(frunk):null,
    charging:charging==='on',
    status:flowing?'正在为车辆充电':plugged?(charging==='on'?'正在充电':'已插枪 · 未充电'):(fresh?'未连接充电枪':'车辆为最近上报状态')};
}

export const legacyDevices = {
  tv: 'media_player.bravia_kd_65x7500f',
  vacuum: 'vacuum.ke_ting_p10s_pro',
  camera: 'camera.ke_ting_tp_ipc_mainstream',
  map: 'image.ke_ting_p10s_pro_map_0',
};

const profiles = {
  tv: {domain: 'media_player', platform: 'braviatv', name: /bravia|65x7500f|客厅电视/i},
  vacuum: {domain: 'vacuum', platform: 'roborock', name: /(?:p10s|a116|扫地僧)/i},
  camera: {domain: 'camera', platform: 'onvif', name: /tp[ _-]?ipc|电梯口/i},
};

function entities(hass, domain, platform) {
  return Object.values(hass?.entities ?? {}).filter(entry =>
    entry.platform === platform && entry.entity_id.startsWith(`${domain}.`) && hass.states?.[entry.entity_id]
  );
}

function names(hass, entry) {
  const device = hass.devices?.[entry.device_id];
  return [entry.entity_id, hass.states[entry.entity_id]?.attributes?.friendly_name,
    device?.name_by_user, device?.name, device?.model].filter(Boolean).join(' ');
}

export function resolveHomeDevice(hass, type, preferred = legacyDevices[type]) {
  if (preferred && hass?.states?.[preferred]) return preferred;
  const {domain, platform, name} = profiles[type];
  const candidates = entities(hass, domain, platform);
  const named = candidates.filter(entry => name.test(names(hass, entry)));
  if (type === 'camera') {
    const main = named.filter(entry => /main[ _-]*stream|主码流/i.test(names(hass, entry)));
    if (main.length === 1) return main[0].entity_id;
    return named.length === 1 ? named[0].entity_id : preferred;
  }
  if (named.length === 1) return named[0].entity_id;
  return candidates.length === 1 ? candidates[0].entity_id : preferred;
}

export function resolveRoborockEntity(hass, vacuumId, domain, key, preferred) {
  if (preferred && hass?.states?.[preferred]) return preferred;
  const deviceId = hass?.entities?.[vacuumId]?.device_id;
  if (!deviceId) return preferred;
  const related = entities(hass, domain, 'roborock').filter(entry => entry.device_id === deviceId);
  const matching = key ? related.filter(entry => entry.translation_key === key) : related;
  return matching.length === 1 ? matching[0].entity_id : preferred;
}

export function resolverForMeter(hass, accountSuffix) {
  const readings = Object.entries(hass?.states ?? {}).filter(([id, state]) =>
    id.startsWith('sensor.') && (state.attributes?.account_suffix === accountSuffix || id.includes(`_${accountSuffix}_`))
  );
  const transitions = {
    previous_daily_usage: 'latest_daily_usage',
    previous_settled_month_usage: 'latest_month_usage',
    previous_settled_month_charge: 'latest_month_charge',
  };
  return key => {
    const supported = [key, transitions[key]].filter(Boolean);
    const matched = readings.find(([id]) => supported.includes(hass?.entities?.[id]?.translation_key)
      || supported.some(name => id.endsWith(`_${accountSuffix}_${name}`)));
    return matched?.[0];
  };
}

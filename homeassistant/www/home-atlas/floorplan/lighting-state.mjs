export const unavailable = state => !state || ['unknown', 'unavailable'].includes(state.state);

export function lightingState(zone, states) {
  const bindings = zone.lights || [];
  const live = bindings.filter(binding => !unavailable(states[binding.entity]));
  const on = live.filter(binding => states[binding.entity].state === 'on');
  const missing = bindings.length - live.length;
  const levels = on.map(binding => {
    const value = states[binding.entity].attributes?.brightness;
    return value == null ? 1 : Math.max(0, Math.min(1, Number(value) / 255));
  });
  return {
    on, live, missing,
    level: levels.length ? Math.max(...levels) : 0,
    status: !bindings.length ? 'unmapped' : on.length ? 'on' : missing ? 'unavailable' : 'off',
    label: !bindings.length ? '未绑定灯光' : on.length ? `${on.length} 盏已亮${missing ? ' · 部分离线' : ''}` : missing ? '状态不完整' : '灯光已关',
  };
}

export function lightingFingerprint(zones, states) {
  return zones.flatMap(zone => (zone.lights || []).map(({entity}) => {
    const s = states[entity];
    return `${entity}:${s?.state}:${s?.attributes?.brightness}:${s?.attributes?.rgb_color}:${s?.attributes?.color_temp_kelvin}`;
  })).join('|');
}

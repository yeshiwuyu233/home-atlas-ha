const svgNS = 'http://www.w3.org/2000/svg';

function node(name, attributes = {}) {
  const el = document.createElementNS(svgNS, name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
}

export function fieldGeometry(points, settings = {}) {
  const vertices = points.split(' ').map(pair => pair.split(',').map(Number));
  const xs = vertices.map(p => p[0]), ys = vertices.map(p => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  return {
    softness: settings.softness ?? 18,
    sources: settings.sources ?? [[(left + right) / 2, (top + bottom) / 2,
      (right - left) * .7, (bottom - top) * .7, 1]],
  };
}

// Geometry constrains spill; the separate source field controls the light falloff.
export function addLightField(defs, id, points, settings, bounds = {x: 0, y: 0, width: 1365, height: 1024}) {
  const {softness, sources} = fieldGeometry(points, settings);
  const blur = node('filter', {id: `${id}-soft`, ...bounds, filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB'});
  blur.append(node('feGaussianBlur', {stdDeviation: softness}));
  const boundary = node('mask', {id: `${id}-walls`, ...bounds, maskUnits: 'userSpaceOnUse', style: 'mask-type:alpha'});
  boundary.append(node('polygon', {points, fill: 'white', filter: `url(#${id}-soft)`}));
  const mask = node('mask', {id, ...bounds, maskUnits: 'userSpaceOnUse', style: 'mask-type:alpha'});
  const field = node('g', {mask: `url(#${id}-walls)`});
  sources.forEach(([cx, cy, rx, ry, gain = 1], i) => {
    const gradient = node('radialGradient', {id: `${id}-source-${i}`});
    for (const [offset, opacity] of [[0,1], [.25,.94], [.52,.68], [.76,.28], [1,0]]) {
      gradient.append(node('stop', {offset, 'stop-color': 'white', 'stop-opacity': opacity}));
    }
    defs.append(gradient);
    field.append(node('ellipse', {cx, cy, rx, ry, opacity: gain, fill: `url(#${id}-source-${i})`}));
  });
  mask.append(field);
  defs.append(blur, boundary, mask);
}

export function installLightFields(root, zones, width = 1365, height = 1024) {
  const bounds = {x: 0, y: 0, width, height};
  const defs = root.querySelector('defs');
  // WebKit ignores CSS brightness() on this SVG image; native SVG filters work in both engines.
  const night = node('filter', {id: 'house-night', ...bounds,
    filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB'});
  night.append(node('feColorMatrix', {type: 'saturate', values: .78}));
  const exposure = node('feComponentTransfer');
  for (const channel of ['R', 'G', 'B']) exposure.append(node(`feFunc${channel}`, {type: 'linear', slope: .48}));
  night.append(exposure);
  defs.append(night);
  for (const zone of zones) {
    const id = `illumination-${zone.id}`;
    addLightField(defs, id, zone.points, zone.illumination, bounds);
    const light = root.querySelector(`[data-light-zone="${zone.id}"]`);
    light.removeAttribute('clip-path');
    light.setAttribute('mask', `url(#${id})`);
    root.querySelector(`[data-tint-zone="${zone.id}"]`).replaceWith(tintRect('data-tint-zone', zone.id, id, bounds));
    (zone.accents || []).forEach((accent, i) => {
      const accentId = `${id}-accent-${i}`;
      addLightField(defs, accentId, accent.points, accent.illumination ?? {softness: 12}, bounds);
      const source = root.querySelector(`[data-accent="${zone.id}-${i}"]`);
      source.removeAttribute('clip-path');
      source.setAttribute('mask', `url(#${accentId})`);
      root.querySelector(`[data-tint-accent="${zone.id}-${i}"]`).replaceWith(tintRect('data-tint-accent', `${zone.id}-${i}`, accentId, bounds));
    });
  }
  // The house silhouette only protects the exterior, never a room's interior edge.
  const scene = root.querySelector('.scene svg');
  if (root.querySelector('#house-silhouette')) {
    const house = node('g', {'clip-path': 'url(#house-silhouette)'});
    for (const child of [...scene.children]) if (child.tagName.toLowerCase() !== 'defs') house.append(child);
    scene.append(house);
  }
}

function tintRect(attribute, value, field, bounds) {
  return node('rect', {class: 'light-tint', [attribute]: value, ...bounds, mask: `url(#${field})`});
}

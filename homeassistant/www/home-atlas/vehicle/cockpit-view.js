const css = `
:host{display:block;min-width:0;color:#eef2f1;font-family:inherit}
*{box-sizing:border-box}
.wrap{margin-top:24px;border-top:1px solid #ffffff20;padding-top:20px}
.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px}
.head h2{margin:0;font-size:18px;font-weight:500}
.head p{margin:4px 0 0;color:#aab8b6;font-size:12px}
.controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
select,button.btn{font:inherit;color:#eef2f1;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.14);border-radius:10px;padding:7px 12px;min-height:36px;cursor:pointer;font-size:12px}
button.btn:hover,select:hover{background:rgba(255,255,255,0.1)}
.dot-swatch{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:middle}
.focus-btn{background:none;border:0;color:#8fa39d;cursor:pointer;padding:2px 4px;font-size:12px;border-radius:4px}
.focus-btn:hover{color:#eef2f1;background:rgba(255,255,255,0.1)}
.trip-place{display:block;font-size:11px;color:#b9d2cb;white-space:normal;line-height:1.35;margin-top:2px;max-width:190px}
.trip-sub{font-size:10.5px;color:#8fa39d}
.card{background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.09);border-radius:16px;padding:16px;min-width:0}
.card h3{margin:0 0 10px;font-size:14px;font-weight:500;color:#dce7e4;display:flex;justify-content:space-between;align-items:center}
.card h3 small{font-size:11px;color:#8ea39d;font-weight:400}
.map-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;margin-bottom:16px}
.map-box{position:relative;width:100%;height:400px;border-radius:10px;overflow:hidden;background:#e5e7eb;touch-action:none;user-select:none}
.map-box canvas{width:100%;height:100%;display:block;cursor:grab}
.map-box canvas:active{cursor:grabbing}
.map-tools{position:absolute;top:10px;left:10px;display:flex;flex-direction:column;gap:4px;z-index:2}
.map-tools button{width:32px;height:32px;border-radius:8px;border:1px solid #00000025;background:#121719d9;color:#eef2f1;font-size:15px;cursor:pointer;display:grid;place-items:center}
.map-tools button:hover{background:#253032}
.map-tip{position:absolute;top:0;left:0;pointer-events:none;background:#181b1ff0;backdrop-filter:blur(10px);border:1px solid #ffffff26;border-radius:8px;padding:7px 10px;font-size:11px;line-height:1.5;color:#eef2f1;white-space:nowrap;box-shadow:0 8px 20px #0008;display:none;z-index:4}
.map-tip b{color:#9dd9be;font-weight:500;display:block;margin-bottom:2px}
.trip-table-wrap{max-height:400px;overflow-y:auto}
table{width:100%;border-collapse:collapse;font-size:12px}
th,td{padding:8px 6px;border-bottom:1px solid #ffffff12;text-align:right;white-space:nowrap}
th:first-child,td:first-child,th:nth-child(2),td:nth-child(2){text-align:left}
th{color:#8fa39d;font-weight:400;font-size:11px;position:sticky;top:0;background:#121719;z-index:1}
tr.trip-row{cursor:pointer}
tr.trip-row:hover{background:#ffffff08}
input[type="checkbox"]{accent-color:#3b82f6;width:15px;height:15px;cursor:pointer;vertical-align:middle}
.two-col{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:16px}
.kpi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.kpi{background:#ffffff06;border:1px solid #ffffff12;border-radius:10px;padding:12px}
.kpi span{display:block;font-size:11px;color:#93a8a2;margin-bottom:4px}
.kpi strong{font-size:20px;font-weight:500;color:#b9dec1}
.kpi small{display:block;font-size:10.5px;color:#829791;margin-top:4px}
.chart-wrap{position:relative;width:100%}
.chart-svg{width:100%;height:210px;display:block;cursor:crosshair;touch-action:pan-y}
.chart-tip{position:absolute;top:0;left:0;pointer-events:none;background:#181b1ff0;backdrop-filter:blur(10px);border:1px solid #ffffff26;border-radius:8px;padding:8px 11px;font-size:11px;line-height:1.55;color:#eef2f1;white-space:nowrap;box-shadow:0 8px 24px #0009;display:none;z-index:5}
.chart-tip b{color:#dce7e4;font-weight:500;display:block;padding-bottom:4px;margin-bottom:4px;border-bottom:1px solid #ffffff1a;font-size:11px}
.legend{display:flex;gap:14px;font-size:11px;color:#aab8b6;margin-top:6px;flex-wrap:wrap}
.legend i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:middle}
.empty{color:#8fa39d;font-size:12px;padding:24px 0;text-align:center}
@media(max-width:960px){.map-grid,.two-col{grid-template-columns:1fr}.map-box{height:320px}.trip-table-wrap{max-height:280px}}
`;

const TILE_URL = (x, y, z) => `https://wprd01.is.autonavi.com/appmaptile?x=${x}&y=${y}&z=${z}&lang=zh_cn&size=1&scl=1&style=7`;
const TRIP_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16'];
const tripColor = idx => TRIP_COLORS[idx % TRIP_COLORS.length];
const lon2x = (lon, z) => ((lon + 180) / 360) * Math.pow(2, z);
const lat2y = (lat, z) => ((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2) * Math.pow(2, z);
const x2lon = (x, z) => (x / Math.pow(2, z)) * 360 - 180;
const y2lat = (y, z) => { const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z); return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n))); };

class AtlasVehicleCockpit extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.data = null;
    this.selectedDate = '';
    this.checkedDrives = new Set();
    this.highlightDriveId = null;
    this.zoom = 13;
    this.targetZoom = 13;
    this.center = [31.1277, 120.6480];
    this.targetCenter = [31.1277, 120.6480];
    this.tiles = new Map();
    this.drag = null;
    this.pointers = new Map();
    this.pinch = null;
    this.animRaf = null;
    this.hoverPt = null;
    this.chartStore = new Map();
    this.loading = false;
  }

  connectedCallback() {
    this.renderShell();
    this.loadData();
    this.timer = setInterval(() => this.loadData(false), 60000);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    if (this.animRaf) {
      cancelAnimationFrame(this.animRaf);
      this.animRaf = null;
    }
  }

  set hass(h) {
    const needsInitialLoad=!this._hass && this.isConnected;
    this._hass=h;
    if(needsInitialLoad)this.loadData();
  }

  dataFingerprint(d) {
    if (!d) return '';
    const {dates, latest, drives, states, charges, series, battery_health} = d;
    return JSON.stringify([dates, latest, drives, states, charges, series, battery_health]);
  }

  async loadData(forceExport = false) {
    if (this.loading || !this._hass?.fetchWithAuth) return;
    this.loading = true;
    try {
      if (forceExport && this._hass) {
        const result = await this._hass.callWS({type:'call_service', domain:'shell_command', service:'export_teslamate', return_response:true});
        if (result?.response?.returncode !== 0) throw new Error('TeslaMate 同步失败，请稍后重试');
      }
      const res = await this._hass.fetchWithAuth('/api/atlas_vehicle_archive/history',{cache:'no-store'});
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const next = await res.json();
      const firstLoad = !this.data;
      if (!firstLoad && !forceExport && this.dataFingerprint(next) === this.dataFingerprint(this.data)) {
        const msg = this.shadowRoot.querySelector('[data-sync]');
        if (msg) msg.textContent = `数据同步于 ${next.updated_at}（北京时间）· 最新车辆数据 ${next.latest?.time_str || '—'}`;
        return;
      }
      this.data = next;
      if (firstLoad || !this.selectedDate || (this.selectedDate !== 'ALL' && !next.dates?.includes(this.selectedDate))) {
        this.selectedDate = 'ALL';
        this.selectAllForDate();
      }
      this.renderBody();
      if (firstLoad) this.fitBounds();
      else this.drawMap();
    } catch (e) {
      const msg = this.shadowRoot.querySelector('[data-sync]');
      if (msg) msg.textContent = `数据加载失败：${e.message}`;
    } finally {
      this.loading = false;
    }
  }

  selectAllForDate() {
    this.checkedDrives.clear();
    for (const d of this.filteredDrives()) {
      this.checkedDrives.add(d.id);
    }
  }

  filteredDrives() {
    if (!this.data?.drives) return [];
    if (!this.selectedDate || this.selectedDate === 'ALL') return this.data.drives;
    return this.data.drives.filter(d => d.date_str === this.selectedDate);
  }

  filteredList(list) {
    if (!Array.isArray(list)) return [];
    if (!this.selectedDate || this.selectedDate === 'ALL') return list;
    return list.filter(x => x.date_str === this.selectedDate);
  }

  fitBounds() {
    if (this.animRaf) {
      cancelAnimationFrame(this.animRaf);
      this.animRaf = null;
    }
    this.zoomAnchor = null;
    const pts = [];
    for (const d of this.filteredDrives()) {
      if (this.checkedDrives.has(d.id) && Array.isArray(d.points)) {
        for (const p of d.points) pts.push(p);
      }
    }
    if (!pts.length && this.data?.latest?.gcj_lat) {
      this.center = [this.data.latest.gcj_lat, this.data.latest.gcj_lon];
      this.targetCenter = [...this.center];
      this.zoom = 15;
      this.targetZoom = 15;
      this.drawMap();
      return;
    }
    if (!pts.length) return;
    let minLat = 90, maxLat = -90, minLon = 180, maxLon = -180;
    for (const [la, lo] of pts) {
      if (la < minLat) minLat = la;
      if (la > maxLat) maxLat = la;
      if (lo < minLon) minLon = lo;
      if (lo > maxLon) maxLon = lo;
    }
    this.center = [(minLat + maxLat) / 2, (minLon + maxLon) / 2];
    this.targetCenter = [...this.center];
    const canvas = this.shadowRoot.querySelector('canvas');
    const w = canvas?.clientWidth || 600, h = canvas?.clientHeight || 380;
    let bestZ = 15;
    for (let z = 16; z >= 5; z -= 0.25) {
      const dx = Math.abs(lon2x(maxLon, z) - lon2x(minLon, z)) * 256;
      const dy = Math.abs(lat2y(minLat, z) - lat2y(maxLat, z)) * 256;
      if (dx < w * 0.78 && dy < h * 0.78) {
        bestZ = z;
        break;
      }
    }
    this.zoom = bestZ;
    this.targetZoom = bestZ;
    this.drawMap();
  }

  renderShell() {
    this.shadowRoot.innerHTML = `<style>${css}</style>
    <section class="wrap">
      <div class="head">
        <div>
          <h2>出行轨迹、状态与电池健康</h2>
          <p data-sync>正在同步 TeslaMate 数据...</p>
        </div>
        <div class="controls">
          <select data-date-select aria-label="选择日期"></select>
          <button class="btn" type="button" data-all-day>全选当日</button>
          <button class="btn" type="button" data-latest-only>仅看最新</button>
          <button class="btn" type="button" data-reload>刷新数据</button>
        </div>
      </div>
      <div data-body></div>
    </section>`;

    this.shadowRoot.addEventListener('change', e => {
      if (e.target.matches('[data-date-select]')) {
        this.selectedDate = e.target.value;
        this.selectAllForDate();
        this.renderBody();
        this.fitBounds();
      } else if (e.target.matches('[data-drive-cb]')) {
        const id = Number(e.target.dataset.driveCb);
        if (e.target.checked) this.checkedDrives.add(id);
        else this.checkedDrives.delete(id);
        this.fitBounds();
      }
    });

    this.shadowRoot.addEventListener('click', e => {
      const focusBtn = e.target.closest('[data-focus-drive]');
      if (focusBtn) {
        const id = Number(focusBtn.dataset.focusDrive);
        this.checkedDrives.clear();
        this.checkedDrives.add(id);
        this.renderBody();
        this.fitBounds();
        return;
      }
      if (e.target.closest('[data-all-day]')) {
        this.selectAllForDate();
        this.renderBody();
        this.fitBounds();
      } else if (e.target.closest('[data-latest-only]')) {
        const list = this.filteredDrives();
        this.checkedDrives.clear();
        if (list[0]) this.checkedDrives.add(list[0].id);
        this.renderBody();
        this.fitBounds();
      } else if (e.target.closest('[data-reload]')) {
        this.loadData(true);
      } else if (e.target.closest('[data-z]')) {
        const dz = Number(e.target.closest('[data-z]').dataset.z);
        if (dz === 0) {
          this.fitBounds();
        } else {
          this.targetZoom = Math.min(18, Math.max(4, this.targetZoom + dz * 0.8));
          this.animateMap();
        }
      } else if (e.target.closest('tr.trip-row') && !e.target.matches('input')) {
        const cb = e.target.closest('tr.trip-row').querySelector('[data-drive-cb]');
        if (cb) {
          cb.checked = !cb.checked;
          cb.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
  }

  bindMapEvents() {
    const canvas = this.shadowRoot.querySelector('canvas');
    if (!canvas || canvas._bound) return;
    canvas._bound = true;

    const getPinch = () => {
      const pts = [...this.pointers.values()];
      const dx = pts[0].x - pts[1].x, dy = pts[0].y - pts[1].y;
      return { dist: Math.hypot(dx, dy), mx: (pts[0].x + pts[1].x) / 2, my: (pts[0].y + pts[1].y) / 2 };
    };

    const pickRoutePoint = (clientX, clientY, radius = 24) => {
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left, my = clientY - rect.top;
      const z = this.zoom;
      const ox = lon2x(this.center[1], z) * 256 - canvas.clientWidth / 2;
      const oy = lat2y(this.center[0], z) * 256 - canvas.clientHeight / 2;
      let best = null, bestD2 = radius * radius;
      for (const d of this.filteredDrives()) {
        if (!this.checkedDrives.has(d.id) || !d.points?.length) continue;
        for (const p of d.points) {
          const px = lon2x(p[1], z) * 256 - ox;
          const py = lat2y(p[0], z) * 256 - oy;
          const d2 = (px - mx) ** 2 + (py - my) ** 2;
          if (d2 < bestD2) { bestD2 = d2; best = { driveId: d.id, px, py, pt: p }; }
        }
      }
      const tip = this.shadowRoot.querySelector('[data-map-tip]');
      if (best) {
        this.hoverPt = best;
        if (tip) {
          const [, , tStr, spd, soc] = best.pt;
          tip.innerHTML = `<b>行程 #${best.driveId} · ${tStr || '--'}</b><div>车速: <strong>${spd ?? 0} km/h</strong></div><div>电量: <strong>${soc ?? '--'}%</strong></div>`;
          tip.style.display = 'block';
          const tw = tip.offsetWidth || 140, th = tip.offsetHeight || 58;
          tip.style.left = `${(mx + 14 + tw > rect.width) ? Math.max(4, mx - tw - 14) : mx + 14}px`;
          tip.style.top = `${(my + 12 + th > rect.height) ? Math.max(4, my - th - 12) : my + 12}px`;
        }
        this.drawMap();
      } else if (this.hoverPt) {
        this.hoverPt = null;
        if (tip) tip.style.display = 'none';
        this.drawMap();
      }
    };

    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 1) {
        this.pinch = null;
        this.drag = { x: e.clientX, y: e.clientY, moved: 0, cx: lon2x(this.center[1], this.zoom), cy: lat2y(this.center[0], this.zoom) };
      } else if (this.pointers.size === 2) {
        this.drag = null;
        this.pinch = { ...getPinch(), zoom: this.zoom };
      }
    });

    canvas.addEventListener('pointermove', e => {
      if (this.pointers.has(e.pointerId)) {
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (this.pointers.size === 2 && this.pinch) {
        const cur = getPinch();
        if (this.pinch.dist > 5 && cur.dist > 5) {
          const dz = Math.log2(cur.dist / this.pinch.dist);
          this.zoom = Math.min(18, Math.max(4, this.pinch.zoom + dz));
          this.targetZoom = this.zoom;
          const dx = (cur.mx - this.pinch.mx) / 256;
          const dy = (cur.my - this.pinch.my) / 256;
          if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
            const cx = lon2x(this.center[1], this.zoom) - dx;
            const cy = lat2y(this.center[0], this.zoom) - dy;
            this.center = [y2lat(cy, this.zoom), x2lon(cx, this.zoom)];
          }
          this.pinch.mx = cur.mx;
          this.pinch.my = cur.my;
          this.drawMap();
        }
        return;
      }
      if (this.drag) {
        const dist = Math.hypot(e.clientX - this.drag.x, e.clientY - this.drag.y);
        this.drag.moved = Math.max(this.drag.moved, dist);
        if (this.drag.moved < 5) return;
        const dx = (e.clientX - this.drag.x) / 256;
        const dy = (e.clientY - this.drag.y) / 256;
        this.center = [y2lat(this.drag.cy - dy, this.zoom), x2lon(this.drag.cx - dx, this.zoom)];
        this.drawMap();
        return;
      }
      pickRoutePoint(e.clientX, e.clientY, 18);
    });
    const end = e => {
      const wasTap = this.drag && this.drag.moved < 8 && this.pointers.size <= 1;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 1) {
        this.pinch = null;
        const p = [...this.pointers.values()][0];
        this.drag = { x: p.x, y: p.y, moved: 99, cx: lon2x(this.center[1], this.zoom), cy: lat2y(this.center[0], this.zoom) };
      } else {
        this.pinch = null;
        this.drag = null;
      }
      if (wasTap) pickRoutePoint(e.clientX, e.clientY, 30);
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size === 0) {
        this.drag = null;
        this.pinch = null;
      }
      if (this.hoverPt) {
        this.hoverPt = null;
        const tip = this.shadowRoot.querySelector('[data-map-tip]');
        if (tip) tip.style.display = 'none';
        this.drawMap();
      }
    });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const delta = Math.max(-0.55, Math.min(0.55, -e.deltaY * 0.0022));
      if (Math.abs(delta) < 0.001) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const ox = lon2x(this.center[1], this.zoom) * 256 - canvas.clientWidth / 2;
      const oy = lat2y(this.center[0], this.zoom) * 256 - canvas.clientHeight / 2;
      this.zoomAnchor = {
        mx, my,
        lat: y2lat((oy + my) / 256, this.zoom),
        lon: x2lon((ox + mx) / 256, this.zoom),
      };
      this.targetZoom = Math.min(18, Math.max(4, this.targetZoom + delta));
      this.animateMap();
    }, { passive: false });
  }

  animateMap() {
    if (this.animRaf) return;
    const step = () => {
      const diff = this.targetZoom - this.zoom;
      const done = Math.abs(diff) < 0.004;
      this.zoom = done ? this.targetZoom : this.zoom + diff * 0.24;
      const canvas = this.shadowRoot.querySelector('canvas');
      if (this.zoomAnchor && canvas) {
        const { mx, my, lat, lon } = this.zoomAnchor;
        const cx = lon2x(lon, this.zoom) * 256 - (mx - canvas.clientWidth / 2);
        const cy = lat2y(lat, this.zoom) * 256 - (my - canvas.clientHeight / 2);
        this.center = [y2lat(cy / 256, this.zoom), x2lon(cx / 256, this.zoom)];
      }
      this.drawMap();
      if (done) {
        this.animRaf = null;
        this.zoomAnchor = null;
        return;
      }
      this.animRaf = requestAnimationFrame(step);
    };
    this.animRaf = requestAnimationFrame(step);
  }

  drawMap() {
    const canvas = this.shadowRoot.querySelector('canvas');
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(0, 0, w, h);

    const z = this.zoom;
    const tz = Math.max(4, Math.min(18, Math.round(z)));
    const tileScale = Math.pow(2, z - tz);
    const tileSize = 256 * tileScale;
    const cx = lon2x(this.center[1], z) * 256;
    const cy = lat2y(this.center[0], z) * 256;
    const ox = cx - w / 2, oy = cy - h / 2;
    const maxTile = Math.pow(2, tz);
    const tx0 = Math.floor(ox / tileSize), ty0 = Math.floor(oy / tileSize);
    const tx1 = Math.floor((ox + w) / tileSize), ty1 = Math.floor((oy + h) / tileSize);

    for (let tx = tx0; tx <= tx1; tx++) {
      for (let ty = ty0; ty <= ty1; ty++) {
        if (ty < 0 || ty >= maxTile) continue;
        const wx = ((tx % maxTile) + maxTile) % maxTile;
        const key = `${tz}/${wx}/${ty}`;
        let img = this.tiles.get(key);
        if (!img) {
          if (this.tiles.size > 240) {
            const oldestKey = this.tiles.keys().next().value;
            this.tiles.delete(oldestKey);
          }
          img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => this.drawMap();
          img.src = TILE_URL(wx, ty, tz);
          this.tiles.set(key, img);
        }
        if (img.complete && img.naturalWidth) {
          ctx.drawImage(img, tx * tileSize - ox, ty * tileSize - oy, tileSize + 0.6, tileSize + 0.6);
        }
      }
    }

    // Draw selected drives polylines with distinct colors, direction arrows, and 起/终 badges
    const drives = this.filteredDrives();
    const badges = [];
    const drawBadge = (px, py, text, bg) => {
      ctx.save();
      ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
      const tw = Math.max(18, ctx.measureText(text).width + 8);
      const th = 18, r = 9;
      const x = px - tw / 2, y = py - th / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, tw, th, r);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, px, py + 0.5);
      ctx.restore();
    };

    drives.forEach((d, dIdx) => {
      if (!this.checkedDrives.has(d.id) || !d.points?.length) return;
      const color = tripColor(dIdx);
      const isHi = this.highlightDriveId === d.id;
      const dim = this.highlightDriveId !== null && !isHi;
      const screenPts = d.points.map(([la, lo]) => [lon2x(lo, z) * 256 - ox, lat2y(la, z) * 256 - oy]);

      ctx.save();
      ctx.globalAlpha = dim ? 0.25 : 0.92;
      // White casing for contrast against Amap roads
      ctx.beginPath();
      screenPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.strokeStyle = '#ffffffcc';
      ctx.lineWidth = isHi ? 7.5 : 5.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Colored route line
      ctx.beginPath();
      screenPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.strokeStyle = color;
      ctx.lineWidth = isHi ? 4.8 : 3.2;
      ctx.stroke();

      // Directional chevron arrows along route every ~75px
      let accDist = 35;
      for (let i = 1; i < screenPts.length; i++) {
        const [x0, y0] = screenPts[i - 1], [x1, y1] = screenPts[i];
        const seg = Math.hypot(x1 - x0, y1 - y0);
        accDist += seg;
        if (accDist >= 75 && seg > 4) {
          accDist = 0;
          const ang = Math.atan2(y1 - y0, x1 - x0);
          const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(4, 0);
          ctx.lineTo(-3, -3.2);
          ctx.lineTo(-3, 3.2);
          ctx.closePath();
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.restore();
        }
      }
      ctx.restore();

      const first = screenPts[0], last = screenPts[screenPts.length - 1];
      if (!dim) {
        const single = this.checkedDrives.size === 1 || isHi;
        const startLbl = single && d.start_place ? `起 · ${d.start_place}` : '起';
        const endLbl = single && d.end_place ? `终 · ${d.end_place}` : (d.end_place ? `#${d.id} ${d.end_place.slice(0, 6)}` : `#${d.id}`);
        badges.push({ px: first[0], py: first[1], text: startLbl, bg: '#10b981', prio: 1 });
        badges.push({ px: last[0], py: last[1], text: endLbl, bg: color, prio: 2 });
      }
    });

    badges.sort((a, b) => a.prio - b.prio).forEach(b => drawBadge(b.px, b.py, b.text, b.bg));

    // Hovered route point highlight
    if (this.hoverPt) {
      const { pt } = this.hoverPt;
      const hx = lon2x(pt[1], z) * 256 - ox;
      const hy = lat2y(pt[0], z) * 256 - oy;
      ctx.beginPath();
      ctx.arc(hx, hy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#60a5fa';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Current car position: red navigation triangle
    const lat = this.data?.latest?.gcj_lat, lon = this.data?.latest?.gcj_lon;
    if (lat && lon) {
      const px = lon2x(lon, z) * 256 - ox;
      const py = lat2y(lat, z) * 256 - oy;
      ctx.save();
      ctx.translate(px, py);
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(9, 8);
      ctx.lineTo(0, 4);
      ctx.lineTo(-9, 8);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  svgChart(id, rows, lines, opts = {}) {
    const isNum = v => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v));
    const valid = rows.filter(r => lines.some(l => isNum(r[l.key])));
    if (valid.length < 2) return '<div class="empty">暂无足够曲线数据</div>';
    const W = 600, H = 205, padL = 46, padR = opts.independentY ? 38 : 14, padT = 14, padB = 24;
    const indep = Boolean(opts.independentY);
    let gMin = Infinity, gMax = -Infinity;
    const scales = lines.map(l => {
      let mn = Infinity, mx = -Infinity;
      for (const r of valid) {
        if (isNum(r[l.key])) {
          const v = Number(r[l.key]);
          mn = Math.min(mn, v); mx = Math.max(mx, v);
          gMin = Math.min(gMin, v); gMax = Math.max(gMax, v);
        }
      }
      if (!Number.isFinite(mn)) { mn = 0; mx = 100; }
      if (mn === mx) { mn -= 5; mx += 5; }
      const p = (mx - mn) * 0.12;
      return { mn: mn - p, mx: mx + p };
    });
    if (gMin === gMax) { gMin -= 5; gMax += 5; }
    const gp = (gMax - gMin) * 0.12;
    gMin -= gp; gMax += gp;

    const t0 = valid[0].ts, t1 = valid[valid.length - 1].ts || t0 + 1;
    const sx = ts => padL + ((ts - t0) / Math.max(1, t1 - t0)) * (W - padL - padR);
    const sy = (v, idx) => {
      const mn = indep ? scales[idx].mn : gMin;
      const mx = indep ? scales[idx].mx : gMax;
      return padT + (1 - (v - mn) / Math.max(1e-6, mx - mn)) * (H - padT - padB);
    };
    const fmtT = (ts, full = false) => new Intl.DateTimeFormat('zh-CN', {
      timeZone: 'Asia/Shanghai',
      ...(full ? { year: 'numeric', month: '2-digit', day: '2-digit', second: '2-digit' } : {}),
      hour: '2-digit', minute: '2-digit', hour12: false
    }).format(ts);

    const defs = lines.map((l, idx) => `<linearGradient id="g-${id}-${idx}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${l.color}" stop-opacity="0.22"/><stop offset="100%" stop-color="${l.color}" stop-opacity="0.02"/></linearGradient>`).join('');

    const areasAndPaths = lines.map((l, idx) => {
      const pts = valid.filter(r => isNum(r[l.key])).map(r => [sx(r.ts), sy(Number(r[l.key]), idx)]);
      if (pts.length < 2) return '';
      const linePts = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      const areaPts = `${pts[0][0].toFixed(1)},${H - padB} ${linePts} ${pts[pts.length - 1][0].toFixed(1)},${H - padB}`;
      return `<polygon fill="url(#g-${id}-${idx})" points="${areaPts}"/><polyline fill="none" stroke="${l.color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="${linePts}"/>`;
    }).join('');

    const yMin = indep ? scales[0].mn : gMin, yMax = indep ? scales[0].mx : gMax;
    const yUnit0 = lines[0]?.unit || '';
    const yTicks = [0, 0.33, 0.66, 1].map(f => {
      const v = yMin + (yMax - yMin) * (1 - f);
      const y = padT + f * (H - padT - padB);
      let rightLbl = '';
      if (indep && lines[1]) {
        const v2 = scales[1].mn + (scales[1].mx - scales[1].mn) * (1 - f);
        rightLbl = `<text x="${W - padR + 5}" y="${y + 3}" text-anchor="start" fill="${lines[1].color}" font-size="9.5" opacity="0.85">${Math.round(v2)}${lines[1].unit || ''}</text>`;
      }
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#ffffff12"/><text x="${padL - 5}" y="${y + 3}" text-anchor="end" fill="#8fa39d" font-size="9.5">${Math.round(v)}${yUnit0}</text>${rightLbl}`;
    }).join('');

    const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f, i) => {
      const ts = t0 + (t1 - t0) * f;
      const x = padL + f * (W - padL - padR);
      const anchor = i === 0 ? 'start' : i === 4 ? 'end' : 'middle';
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${H - padB}" stroke="#ffffff0a"/><text x="${x}" y="${H - 5}" text-anchor="${anchor}" fill="#8fa39d" font-size="9.5">${fmtT(ts)}</text>`;
    }).join('');

    this.chartStore.set(id, { valid, lines, sx, sy, W, H, padL, padR, padT, padB, t0, t1, fmtT, isNum });

    return `<div class="chart-wrap" data-chart-id="${id}">
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
        <defs>${defs}</defs>
        ${yTicks}${xTicks}${areasAndPaths}
        <line data-xhair x1="0" y1="${padT}" x2="0" y2="${H - padB}" stroke="#ffffff66" stroke-dasharray="3 3" style="display:none"/>
        <line data-yhair x1="${padL}" y1="0" x2="${W - padR}" y2="0" stroke="#ffffff44" stroke-dasharray="3 3" style="display:none"/>
        ${lines.map((l, idx) => `<circle data-xdot="${idx}" r="4.5" fill="${l.color}" stroke="#161c1e" stroke-width="2" style="display:none"/>`).join('')}
      </svg>
      <div class="chart-tip" data-xtip></div>
    </div>`;
  }

  bindChartEvents() {
    this.shadowRoot.querySelectorAll('.chart-wrap').forEach(wrap => {
      if (wrap._bound) return;
      wrap._bound = true;
      const svg = wrap.querySelector('svg');
      const tip = wrap.querySelector('[data-xtip]');
      const xhair = wrap.querySelector('[data-xhair]');
      const yhair = wrap.querySelector('[data-yhair]');
      const dots = wrap.querySelectorAll('[data-xdot]');
      const id = wrap.dataset.chartId;

      const onMove = (clientX, clientY) => {
        const meta = this.chartStore.get(id);
        if (!meta) return;
        const rect = svg.getBoundingClientRect();
        const relX = ((clientX - rect.left) / rect.width) * meta.W;
        const clampedX = Math.max(meta.padL, Math.min(meta.W - meta.padR, relX));
        const targetTs = meta.t0 + ((clampedX - meta.padL) / Math.max(1, meta.W - meta.padL - meta.padR)) * (meta.t1 - meta.t0);

        let lo = 0, hi = meta.valid.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (meta.valid[mid].ts < targetTs) lo = mid + 1;
          else hi = mid;
        }
        let best = meta.valid[lo];
        if (lo > 0 && Math.abs(meta.valid[lo - 1].ts - targetTs) < Math.abs(best.ts - targetTs)) {
          best = meta.valid[lo - 1];
        }
        const px = meta.sx(best.ts);
        xhair.setAttribute('x1', px);
        xhair.setAttribute('x2', px);
        xhair.style.display = 'block';

        let firstY = null;
        const rowsHtml = [];
        meta.lines.forEach((l, idx) => {
          if (meta.isNum(best[l.key])) {
            const v = Number(best[l.key]);
            const py = meta.sy(v, idx);
            if (firstY === null) firstY = py;
            dots[idx].setAttribute('cx', px);
            dots[idx].setAttribute('cy', py);
            dots[idx].style.display = 'block';
            rowsHtml.push(`<div><span style="color:${l.color}">●</span> ${l.label}: <strong>${v}${l.unit || ''}</strong></div>`);
          } else {
            dots[idx].style.display = 'none';
          }
        });

        if (firstY !== null) {
          yhair.setAttribute('y1', firstY);
          yhair.setAttribute('y2', firstY);
          yhair.style.display = 'block';
        } else {
          yhair.style.display = 'none';
        }

        tip.innerHTML = `<b>${meta.fmtT(best.ts, true)}</b>${rowsHtml.join('')}`;
        tip.style.display = 'block';
        const mx = clientX - rect.left;
        const my = clientY - rect.top;
        const tw = tip.offsetWidth || 150;
        const th = tip.offsetHeight || 64;
        const left = (mx + 14 + tw > rect.width) ? Math.max(4, mx - tw - 14) : mx + 14;
        const top = (my + 12 + th > rect.height) ? Math.max(4, my - th - 12) : my + 12;
        tip.style.left = `${left}px`;
        tip.style.top = `${top}px`;
      };

      const onLeave = e => {
        if (e?.pointerType === 'touch') return;
        xhair.style.display = 'none';
        yhair.style.display = 'none';
        dots.forEach(d => d.style.display = 'none');
        tip.style.display = 'none';
      };

      svg.addEventListener('pointermove', e => onMove(e.clientX, e.clientY));
      svg.addEventListener('pointerdown', e => onMove(e.clientX, e.clientY));
      svg.addEventListener('pointerleave', onLeave);
    });
  }

  renderBody() {
    if (!this.data) return;
    this.chartStore.clear();
    const d = this.data;
    this.shadowRoot.querySelector('[data-sync]').textContent = `${d.latest?.place ? `最近位置：${d.latest.place} · ` : ''}数据同步于 ${d.updated_at}（北京时间） · 最新样本 ${d.latest?.time_str || '—'}`;
    const sel = this.shadowRoot.querySelector('[data-date-select]');
    sel.innerHTML = (d.dates || []).map(dt => `<option value="${dt}" ${dt === this.selectedDate ? 'selected' : ''}>${dt}</option>`).join('') + `<option value="ALL" ${this.selectedDate === 'ALL' ? 'selected' : ''}>全部日期</option>`;

    const drives = this.filteredDrives();
    const series = this.filteredList(d.series);
    const states = this.filteredList(d.states);
    const charges = this.filteredList(d.charges);
    const bh = d.battery_health || {};
    const dayDist = drives.reduce((a, x) => a + (Number(x.distance_km) || 0), 0);
    const dayCharged = charges.reduce((a, x) => a + (Number(x.energy_added) || 0), 0);
    const dayFullVals = series.map(x => x.full_km).filter(v => v !== null && v !== undefined && Number.isFinite(Number(v)));
    const dayProjected = dayFullVals.length ? (Math.round(Number(dayFullVals[dayFullVals.length - 1]) * 10) / 10) : bh.projected_100_km;
    const dateLabel = this.selectedDate === 'ALL' ? '全部记录' : this.selectedDate;
    const body = this.shadowRoot.querySelector('[data-body]');
    body.innerHTML = `
      <div class="map-grid">
        <div class="card">
          <h3>高德地图轨迹与位置 <small>每段独立配色 · 绿标「起」· 色标「终/#行程」· 箭头示方向</small></h3>
          <div class="map-box">
            <canvas></canvas>
            <div class="map-tip" data-map-tip></div>
            <div class="map-tools">
              <button type="button" data-z="1" title="放大">+</button>
              <button type="button" data-z="-1" title="缩小">−</button>
              <button type="button" data-z="0" title="自适应缩放">⌖</button>
            </div>
          </div>
        </div>
        <div class="card">
          <h3>分段出行统计 <small>${dateLabel} · ${drives.length} 段 / ${dayDist.toFixed(1)} km</small></h3>
          <div class="trip-table-wrap">
            ${drives.length ? `<table>
              <thead><tr><th></th><th>行程与起终点</th><th>里程</th><th>耗时</th><th>续航</th><th></th></tr></thead>
              <tbody>${drives.map((r, i) => `<tr class="trip-row" data-hover-drive="${r.id}">
                <td><input type="checkbox" data-drive-cb="${r.id}" ${this.checkedDrives.has(r.id) ? 'checked' : ''}></td>
                <td>
                  <div><i class="dot-swatch" style="background:${tripColor(i)}"></i><b>#${r.id}</b> <span class="trip-sub">${r.start_str}${r.end_str ? '–' + r.end_str : ''}${r.in_progress ? ' · 进行中' : ''}</span></div>
                  ${(r.start_place || r.end_place) ? `<span class="trip-place">${r.start_place || '起点'} → ${r.end_place || '终点'}</span>` : ''}
                </td>
                <td>${r.distance_km != null ? `${Number(r.distance_km).toFixed(1)}km` : '—'}</td><td>${r.duration_min != null ? `${r.duration_min}分` : '—'}</td><td>${(r.start_range != null || r.end_range != null) ? `${r.start_range ?? '—'}→${r.end_range ?? '—'}` : ((r.start_pct != null || r.end_pct != null) ? `${r.start_pct ?? '—'}%→${r.end_pct ?? '—'}%` : '—')}</td>
                <td><button type="button" class="focus-btn" data-focus-drive="${r.id}" title="只看并定位这段行程">⌖</button></td>
              </tr>`).join('')}</tbody>
            </table>` : '<div class="empty">该日期暂无行程记录</div>'}
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <h3>电池健康评估 <small>2022 Model 3 后驱 · 标称 ${bh.original_100_km ?? 435} km</small></h3>
          <div class="kpi-grid">
            <div class="kpi">
              <span>估算电池健康度 (SOH)</span>
              <strong>${bh.soh_pct != null ? bh.soh_pct + ' %' : '—'}</strong>
              <small>${bh.degradation_pct != null ? `表显衰减 ${bh.degradation_pct}%` : '等待满充数据'}</small>
            </div>
            <div class="kpi">
              <span>实测可用容量</span>
              <strong>${bh.usable_kwh != null ? bh.usable_kwh + ' kWh' : '—'}</strong>
              <small>由大跨度充电实测反推</small>
            </div>
            <div class="kpi">
              <span>实测 100% 满电续航</span>
              <strong>${bh.measured_100_km != null ? bh.measured_100_km + ' km' : '—'}</strong>
              <small>当前折算满电 ${bh.projected_100_km ?? dayProjected ?? '—'} km</small>
            </div>
            <div class="kpi">
              <span>BMS 标定电耗 / 锁电</span>
              <strong>${bh.rated_wh_per_km != null ? bh.rated_wh_per_km + ' Wh/km' : '—'}</strong>
              <small>低温冻结电量 ${bh.bms_locked_pct ?? 0}%</small>
            </div>
          </div>
        </div>
        <div class="card">
          <h3>充电记录 <small>${dateLabel}</small></h3>
          <div class="trip-table-wrap" style="max-height:220px">
            ${charges.length ? `<table>
              <thead><tr><th>开始时间</th><th>充入</th><th>起始</th><th>结束</th><th>时长</th></tr></thead>
              <tbody>${charges.map(c => `<tr><td>${c.start_str}</td><td>${c.energy_added}kWh</td><td>${c.start_pct}%</td><td>${c.end_pct}%</td><td>${c.duration_min}分</td></tr>`).join('')}</tbody>
            </table>` : '<div class="empty">该日期暂无充电记录</div>'}
          </div>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <h3>电量与续航变化曲线 <small>${dateLabel}</small></h3>
          ${this.svgChart('soc', series, [{ key: 'battery_level', label: '电量', unit: '%', color: '#4ade80' }, { key: 'range_km', label: '续航', unit: ' km', color: '#60a5fa' }], { independentY: true })}
          <div class="legend"><span><i style="background:#4ade80"></i>电量 (%)</span><span><i style="background:#60a5fa"></i>续航 (km)</span></div>
        </div>
        <div class="card">
          <h3>车内 / 车外温度变化曲线 <small>${dateLabel}</small></h3>
          ${this.svgChart('temp', series, [{ key: 'inside_temp', label: '车内', unit: ' °C', color: '#fbbf24' }, { key: 'outside_temp', label: '车外', unit: ' °C', color: '#38bdf8' }])}
          <div class="legend"><span><i style="background:#fbbf24"></i>车内 (°C)</span><span><i style="background:#38bdf8"></i>车外 (°C)</span></div>
        </div>
      </div>
    `;
    this.shadowRoot.querySelectorAll('[data-hover-drive]').forEach(tr => {
      tr.addEventListener('mouseenter', () => { this.highlightDriveId = Number(tr.dataset.hoverDrive); this.drawMap(); });
      tr.addEventListener('mouseleave', () => { this.highlightDriveId = null; this.drawMap(); });
    });
    this.bindMapEvents();
    this.bindChartEvents();
  }
}

customElements.define('atlas-vehicle-cockpit', AtlasVehicleCockpit);

import {resolveHomeDevice, resolveRoborockEntity, resolverForMeter, legacyDevices} from './device-bindings.mjs';
function haNav(href){const u=new URL(href,window.location.origin);history.pushState(null,'',u.pathname+u.search+u.hash);window.dispatchEvent(new CustomEvent('location-changed',{detail:{replace:false}}));}
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = n => `<ha-icon icon="mdi:${esc(n)}"></ha-icon>`;
const off = s => !s || ['unavailable', 'unknown'].includes(s.state);

const css = `
:host{display:block;color:#ecf0ed;background:#121719;font:14px var(--primary-font-family,-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif);letter-spacing:0;color-scheme:dark;--muted:#8f9b96;--line:#ffffff1a;--green:#7ad3a1;--blue:#5ec4e8;--amber:#edce91;--red:#f07b7b}
*{box-sizing:border-box}
button:disabled,select:disabled{cursor:default;opacity:.45}button,a{font:inherit;color:inherit;text-decoration:none;cursor:pointer;background:none;border:0}
ha-icon{width:20px;height:20px;--mdc-icon-size:20px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
.page{padding:26px 34px 48px;max-width:1500px;margin:auto;min-height:calc(100dvh - 56px);background:linear-gradient(180deg,#172022 0%,#111718 62%,#101414 100%)}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px}
.top h1{font-size:28px;font-weight:650;margin:0}
.top p{color:var(--muted);font-size:12px;margin:5px 0 0}
.back{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 16px;border:1px solid #ffffff2b;border-radius:999px;background:rgba(255,255,255,0.06);font-size:13px;transition:background .2s}
.back:hover{background:rgba(255,255,255,0.12)}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.span-2{grid-column:span 2}
.span-3{grid-column:span 3}
.card{padding:18px 20px;border:1px solid rgba(255,255,255,0.13);border-top-color:rgba(255,255,255,0.22);border-radius:16px;background:linear-gradient(145deg,rgba(255,255,255,0.07),rgba(255,255,255,0.02)),rgba(24,36,38,0.65);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 14px 36px rgba(0,0,0,0.24);transition:transform .2s,border-color .2s}
.card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.card-head h2{font-size:16px;font-weight:600;margin:0;display:flex;align-items:center;gap:8px}
.card-head h2 ha-icon{color:var(--green)}
.badge{font-size:11px;color:#aebbb4;background:rgba(255,255,255,0.09);padding:3px 9px;border-radius:999px}
.big{font-size:32px;font-weight:600;font-variant-numeric:tabular-nums;margin:4px 0}
.sub{font-size:12px;color:var(--muted)}
.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
.m-item span{display:block;font-size:11px;color:var(--muted)}
.m-item strong{display:block;font-size:17px;font-weight:550;margin-top:4px;font-variant-numeric:tabular-nums}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--line);width:100%;text-align:left}
.row:last-child{border-bottom:0;padding-bottom:0}
.row-l{display:flex;align-items:center;gap:10px;min-width:0}
.row-l ha-icon{color:#9cc4b4}
.row-l span{font-size:13.5px}
.row-r{font-size:12.5px;color:#cbd6d0;font-variant-numeric:tabular-nums}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.btn{display:inline-flex;align-items:center;gap:7px;padding:9px 15px;border-radius:10px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);font-size:13px;transition:background .18s,transform .15s}
.btn:hover{background:rgba(122,211,161,0.18);border-color:rgba(122,211,161,0.45)}
.btn:active{transform:scale(0.97)}
.btn.primary{background:rgba(122,211,161,0.2);border-color:rgba(122,211,161,0.45);color:#dff7e8}
.btn.danger{background:rgba(240,123,123,0.16);border-color:rgba(240,123,123,0.4);color:#ffdada}
.cam-controls{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:6px}.cam-controls .btn{padding:5px 9px}.switch{position:relative;width:42px;height:24px;border-radius:12px;background:#3a4647;transition:background .2s;flex-shrink:0}
.switch::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#eef2ef;transition:transform .2s}
.switch[aria-checked="true"]{background:#4d8e6c}
.switch[aria-checked="true"]::after{transform:translateX(18px)}
.forecast-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:10px;margin-top:8px}
.f-day{padding:12px 8px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.07);text-align:center}
.f-day small{display:block;font-size:11px;color:var(--muted)}
.f-day ha-icon{margin:8px 0;--mdc-icon-size:24px;width:24px;height:24px;color:var(--amber)}
.f-day b{display:block;font-size:14px}

.chart-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px}
.chart-tabs{display:flex;gap:6px}
.chart-tab{padding:5px 12px;border-radius:999px;font-size:12px;color:var(--muted);border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.03);transition:all .18s}
.chart-tab:hover{color:#eef2ef;background:rgba(255,255,255,0.08)}
.chart-tab[aria-pressed="true"]{color:#10231b;background:#7ad3a1;border-color:#7ad3a1;font-weight:600}
.chart-legends{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:12px}
.legend-pill{display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);font-size:12px}
.legend-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.legend-stats{color:var(--muted);font-size:11.5px;font-variant-numeric:tabular-nums}
.legend-stats b{color:#eef2ef;font-weight:600}
.chart-wrap{position:relative;width:100%;user-select:none}
.chart-wrap svg{width:100%;height:auto;display:block;overflow:visible}
.chart-tip{position:absolute;top:6px;left:0;pointer-events:none;padding:8px 11px;border-radius:8px;background:#181b1ff0;backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.16);font-size:11.5px;line-height:1.55;color:#eef2ef;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,0.55);opacity:0;transition:opacity .12s;z-index:5;font-variant-numeric:tabular-nums}

.cam-slot{border-radius:12px;overflow:hidden;background:#0a0e0f;min-height:260px}
.graph-slot{width:100%}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.card{animation:fadeUp .28s cubic-bezier(.22,1,.36,1) both}
@media(max-width:960px){.grid,.grid-2{grid-template-columns:1fr}.span-2,.span-3{grid-column:span 1}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.page{padding:18px 16px 36px}}

.p-bars{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
.p-bar-box{padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.08)}
.p-bar-top{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;color:var(--muted);margin-bottom:8px}
.p-bar-top b{font-size:15px;color:#eef2ef;font-variant-numeric:tabular-nums}
.p-bar-track{height:7px;border-radius:999px;background:rgba(255,255,255,0.09);overflow:hidden}
.p-bar-fill{height:100%;border-radius:999px;transition:width .35s ease,background .25s ease}
.p-ports{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.p-port{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-size:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.09)}
.p-dot{width:7px;height:7px;border-radius:50%;background:var(--muted)}
.p-dot.ok{background:var(--green);box-shadow:0 0 8px rgba(122,211,161,0.6)}
.p-dot.err{background:var(--red);box-shadow:0 0 8px rgba(240,123,123,0.6)}
.p-alert{margin-top:12px;padding:10px 13px;border-radius:10px;font-size:12.5px;line-height:1.5;display:flex;align-items:center;gap:8px;border:1px solid rgba(122,211,161,0.28);background:rgba(122,211,161,0.08);color:#d7f2e3}
.p-alert.warn{border-color:rgba(237,206,145,0.38);background:rgba(237,206,145,0.1);color:#f7e2b5}
.p-alert.err{border-color:rgba(240,123,123,0.42);background:rgba(240,123,123,0.12);color:#ffd4d4}
.p-studio{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(220px,0.65fr);gap:20px;align-items:start}
.p-tabs{display:flex;gap:8px;flex-wrap:wrap}
.p-tab{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:999px;font-size:12.5px;color:var(--muted);border:1px solid rgba(255,255,255,0.13);background:rgba(255,255,255,0.04);transition:all .18s}
.p-tab:hover{color:#eef2ef;background:rgba(255,255,255,0.09)}
.p-tab[aria-pressed="true"]{color:#10231b;background:#7ad3a1;border-color:#7ad3a1;font-weight:600}
.p-field{margin-bottom:12px}
.p-label{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}
.p-input,.p-textarea,.p-select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:rgba(10,16,18,0.62);color:#eef2ef;font:inherit;outline:none;transition:border-color .18s}
.p-input:focus,.p-textarea:focus,.p-select:focus{border-color:rgba(122,211,161,0.65)}
.p-textarea{min-height:142px;resize:vertical;line-height:1.6}
.p-opts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:10px 0 14px}
.p-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:9px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.11);font-size:12px;color:#d6e0db}
.p-chip select{background:transparent;border:0;color:#eef2ef;font:inherit;outline:none;cursor:pointer}
.p-chip select option{background:#182426;color:#eef2ef}
.p-chip input[type="checkbox"]{accent-color:#7ad3a1;width:15px;height:15px;cursor:pointer}
.p-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:156px;padding:18px;border-radius:12px;border:1.5px dashed rgba(255,255,255,0.22);background:rgba(255,255,255,0.03);text-align:center;cursor:pointer;transition:all .18s}
.p-drop:hover,.p-drop.drag{border-color:rgba(122,211,161,0.7);background:rgba(122,211,161,0.08)}
.p-drop ha-icon{width:32px;height:32px;--mdc-icon-size:32px;color:var(--green)}
.p-preview-wrap{display:flex;flex-direction:column;align-items:center;gap:8px}
.p-paper{width:100%;max-width:260px;aspect-ratio:210/297;background:#fff;border-radius:6px;box-shadow:0 12px 30px rgba(0,0,0,0.45),0 0 0 1px rgba(255,255,255,0.16);overflow:hidden}
.p-paper canvas{width:100%;height:100%;display:block}
.p-toast{margin-top:10px;font-size:12.5px;min-height:18px;color:var(--green)}
.p-toast.err{color:var(--red)}
.p-job{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);margin-bottom:8px}
.p-job-name{font-size:13px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p-job-sub{font-size:11.5px;color:var(--muted);margin-top:2px}
@media(max-width:960px){.p-bars,.p-studio{grid-template-columns:1fr}.p-paper{max-width:210px}}
`;

const wIcons = {sunny:'weather-sunny','clear-night':'weather-night',partlycloudy:'weather-partly-cloudy',cloudy:'weather-cloudy',rainy:'weather-rainy',pouring:'weather-pouring',fog:'weather-fog',snowy:'weather-snowy'};
const wNames = {sunny:'晴','clear-night':'晴夜',partlycloudy:'多云',cloudy:'阴',rainy:'有雨',pouring:'大雨',fog:'有雾',snowy:'有雪'};

class AtlasSubpageCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this._forecasts = {};
    this._chartHours = 6;
    this._energyRange = '7d';
    this._chartKeys = new Map();
    this._printerTab = 'memo';
    this._printerLive = null;
    this._printerLastFetch = 0;
    this._printerBusy = false;
    this._printerImg = null;
    this._printerImgName = '';
    this._printerMemo = {title:'家庭便签', body:'', checklist:false, fontSize:'md', copies:1};
    this._printerPhoto = {orient:'auto', mode:'doc', copies:1};
    this.shadowRoot.addEventListener('click', e => this._onClick(e));
    this.shadowRoot.addEventListener('change', e => { const s = e.target.closest('select[data-select]'); if (s && !off(this.s(s.dataset.select))) this._hass.callService('select', 'select_option', {entity_id: s.dataset.select, option: s.value}); });
  }
  setConfig(c) { this.config = c; this._render(); }
  set hass(h) {
    this._hass = h;
    if (this.config?.mode === 'weather' && typeof h.callWS === 'function') {
      const now = Date.now();
      if (!this._lastForecastAt || now - this._lastForecastAt > 1800000) {
        this._lastForecastAt = now;
        this._loadForecasts();
      }
      const w = h.states?.['weather.example_city'];
      const wfp = `${w?.state}|${w?.last_updated}|${this._forecasts.hourly?.length || 0}|${this._forecasts.daily?.length || 0}`;
      if (wfp === this._weatherFp && this.shadowRoot.querySelector('.page')) return;
      this._weatherFp = wfp;
    }
    this._render();
  }
  getCardSize() { return 10; }
  s(id) { return this._hass?.states[id]; }
  v(id, suffix='') { const x = this.s(id); return off(x) ? '--' : `${x.state}${suffix}`; }
  _vacuumBinary(key, legacy) {
    return resolveRoborockEntity(this._hass,this._vacuumId,'binary_sensor',key,legacy);
  }


  async _loadForecasts() {
    try {
      const [daily, hourly] = await Promise.all([
        this._hass.callWS({type:'call_service', domain:'weather', service:'get_forecasts', target:{entity_id:'weather.example_city'}, service_data:{type:'daily'}, return_response:true}),
        this._hass.callWS({type:'call_service', domain:'weather', service:'get_forecasts', target:{entity_id:'weather.example_city'}, service_data:{type:'hourly'}, return_response:true})
      ]);
      this._forecasts.daily = daily?.response?.['weather.example_city']?.forecast || [];
      this._forecasts.hourly = hourly?.response?.['weather.example_city']?.forecast || [];
      this._render();
    } catch(_) {}
  }

  async _onClick(e) {
    const el = e.target.closest('[data-action],[data-info],[data-toggle],[data-nav],[data-hours],[data-erange],[data-emeter],a[href^="/my-home"]');
    if (!el || el.disabled) return;
    if (el.dataset.emeter) {
      this._energyMeter = el.dataset.emeter;
      this._render();
      return;
    }
    if (el.dataset.erange) {
      this._energyRange = el.dataset.erange;
      this._render();
      return;
    }
    if (el.dataset.hours) {
      this._chartHours = Number(el.dataset.hours);
      this._chartKeys.clear();
      this._render();
      return;
    }
    if (el.tagName === 'A' && el.getAttribute('href')?.startsWith('/my-home')) { e.preventDefault(); haNav(el.getAttribute('href')); return; }
    if (el.dataset.nav) { e.preventDefault(); haNav(el.dataset.nav); return; }
    if (el.dataset.info) {
      this.dispatchEvent(new CustomEvent('hass-more-info', {detail:{entityId:el.dataset.info}, bubbles:true, composed:true}));
      return;
    }
    if (el.dataset.toggle) {
      const id = el.dataset.toggle;
      if (off(this.s(id))) return;
      const d = id.split('.')[0];
      this._hass.callService(d, 'toggle', {entity_id: id});
      return;
    }
    if (el.dataset.action) {
      const [domain, service, entity_id] = el.dataset.action.split('|');
      if (entity_id && !this._canUse(entity_id,service)) return;
      const feedback=this.shadowRoot.getElementById('sec-action-status');
      if(feedback) feedback.textContent='';
      try {
        await this._hass.callService(domain,service,entity_id?{entity_id}:{});
      } catch (_) {
        if(feedback) feedback.textContent='摄像头未接受操作，请检查设备支持的功能。';
      }
    }
  }

  _render() {
    if (!this.config || !this._hass) return;
    const mode = this.config.mode;
    const vacuumId=mode==='vacuum' ? resolveHomeDevice(this._hass,'vacuum',this.config.vacuum_entity) : undefined;
    const sameVacuum=this._vacuumId===vacuumId;
    this._vacuumId=vacuumId;
    if (mode === 'vacuum' && sameVacuum && this.shadowRoot.getElementById('vac-map-slot')) {
      this._updateVacuumPanel();
      this._mountVacMap();
      this._syncDeviceControls();
      return;
    }
    if (mode === 'security' && this.shadowRoot.getElementById('cam-slot')) {
      this._updateSecurityPanel();
      this._mountCamera();
      this._syncDeviceControls();
      return;
    }
    if (mode === 'mining' && this.shadowRoot.getElementById('mining-graph-slot')) {
      this._updateMiningValues();
      this._ensureChart('mining-graph-slot', {
        title: 'RTX 5060 实时功耗与温度', icon: 'chart-areaspline', dualAxis: true,
        series: [
          {entity:'sensor.pearl_5060_gpu_gong_hao', name:'功耗', unit:'W', color:'#5bd78b', decimals:1},
          {entity:'sensor.pearl_5060_gpu_wen_du', name:'温度', unit:'°C', color:'#f5b041', decimals:1}
        ]
      });
      return;
    }
    if (mode === 'energy') {
      const previous=this._energyFingerprint;
      this._energyFingerprint=['0001','0002'].map(account=>{
        const resolve=resolverForMeter(this._hass,account);
        return ['current_month_usage','previous_daily_usage','previous_settled_month_usage',
          'previous_settled_month_charge','current_year_usage','current_year_charge','account_balance']
          .map(key=>this.s(resolve(key))?.last_updated || '').join('|');
      }).join(':');
      if(previous===this._energyFingerprint && this.shadowRoot.getElementById('energy-graph-slot')){
        this._drawEnergyChart();
        return;
      }
    }
    if (mode === 'network' && this.shadowRoot.getElementById('net-graph-slot')) {
      this._updateNetworkValues();
      this._ensureNetworkCharts();
      return;
    }
    if (mode === 'printer' && this.shadowRoot.getElementById('printer-graph-slot')) {
      this._updatePrinterValues();
      this._ensurePrinterChart();
      return;
    }
    const titles = {weather:'示例城市天气', vacuum:'全屋清洁', security:'安防监控', energy:'家庭能耗', mining:'Pearl 矿场', network:'家庭网络', printer:'客厅打印机'};
    const dateStr = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
    let body = '';
    if (mode === 'weather') body = this._weather();
    else if (mode === 'vacuum') body = this._vacuum();
    else if (mode === 'security') body = this._security();
    else if (mode === 'energy') body = this._energy();
    else if (mode === 'mining') body = this._mining();
    else if (mode === 'network') body = this._network();
    else if (mode === 'printer') body = this._printer();

    this.shadowRoot.innerHTML = `<style>${css}</style><main class="page"><header class="top"><div><h1>${titles[mode] || '详情'}</h1><p>${dateStr}</p></div><a class="back" href="/my-home/home">${icon('home-outline')}返回我的家</a></header>${body}</main>`;
    if (mode === 'vacuum') this._mountVacMap();
    if (mode === 'security') this._mountCamera();
    if (mode === 'vacuum' || mode === 'security') this._syncDeviceControls();
    if (mode === 'energy') this._drawEnergyChart();
    if (mode === 'mining') this._ensureChart('mining-graph-slot', {
      title: 'RTX 5060 实时功耗与温度', icon: 'chart-areaspline', dualAxis: true,
      series: [
        {entity:'sensor.pearl_5060_gpu_gong_hao', name:'功耗', unit:'W', color:'#5bd78b', decimals:1},
        {entity:'sensor.pearl_5060_gpu_wen_du', name:'温度', unit:'°C', color:'#f5b041', decimals:1}
      ]
    });
    if (mode === 'network') this._ensureNetworkCharts();
    if (mode === 'printer') {
      this._bindPrinterStudio();
      this._updatePrinterValues();
      this._ensurePrinterChart();
      this._renderPrinterPreview();
      if (!this._printerLive || Date.now() - this._printerLastFetch > 15000) this._fetchPrinterLive();
    }
  }

  _canUse(id,service) {
    const current=this.s(id);
    const explicitSwitch=id.startsWith('switch.') && ['turn_on','turn_off'].includes(service);
    return Boolean(current && current.state !== 'unavailable' &&
      (current.state !== 'unknown' || id.startsWith('button.') || explicitSwitch));
  }

  _syncDeviceControls() {
    for (const control of this.shadowRoot.querySelectorAll('[data-action],[data-toggle],[data-select]')) {
      const [,service,target]=control.dataset.action?.split('|') || [];
      const entityId=target || control.dataset.toggle || control.dataset.select;
      if (entityId) control.disabled=!this._canUse(entityId,service);
    }
  }

  _sensorText(id, on, offLabel) {
    const sensor=this.s(id);
    if (off(sensor)) return '—';
    return sensor.state === 'on' ? on : offLabel;
  }

  _vacuumStatus(state, labels) {
    return off(state) ? (state ? '连接不可用' : '待接入') : (labels[state.state] || state.state);
  }

  _cameraStatus(id) {
    const current=this.s(id);
    if (!current || current.state === 'unavailable') return '暂不可用';
    if (current.state === 'on') return '最近命令：开';
    if (current.state === 'off') return '最近命令：关';
    return '设备未上报';
  }

  _cameraCommandRow(id,label,symbol) {
    return `<div class="row"><div class="row-l">${icon(symbol)}<span>${label}</span></div>
      <div class="cam-controls"><span class="sub" data-camera-state="${id}">${this._cameraStatus(id)}</span>
        <button class="btn" aria-label="开启${label}" data-action="switch|turn_on|${id}">开</button>
        <button class="btn" aria-label="关闭${label}" data-action="switch|turn_off|${id}">关</button>
      </div></div>`;
  }

  _updateSecurityPanel() {
    const detId='binary_sensor.ke_ting_tp_ipc_person_detection';
    const det=this.s(detId);
    const detEl=this.shadowRoot.getElementById('sec-det');
    if(detEl){
      detEl.textContent=off(det)?'设备未上报':this._sensorText(detId,'检测到活动','暂无活动');
      detEl.style.color=off(det)?'var(--muted)':(det.state==='on'?'var(--amber)':'var(--green)');
    }
    for(const label of this.shadowRoot.querySelectorAll('[data-camera-state]')) label.textContent=this._cameraStatus(label.dataset.cameraState);
  }

  _weather() {
    const w = this.s('weather.example_city'), a = w?.attributes || {};
    const rise = this.s('sensor.sun_next_rising')?.state, set = this.s('sensor.sun_next_setting')?.state;
    const fmtT = t => t ? new Date(t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false}) : '--';
    const daily = (this._forecasts.daily || []).slice(0, 6);
    const hourly = (this._forecasts.hourly || []).slice(0, 8);
    return `<div class="grid">
      <section class="card span-2">
        <div class="card-head"><h2>${icon(wIcons[w?.state]||'weather-partly-cloudy')}当前实况</h2><span class="badge">Met.no · 示例城市</span></div>
        <div style="display:flex;align-items:baseline;gap:14px">
          <div class="big">${a.temperature ?? '--'}°C</div>
          <span style="font-size:18px;color:var(--amber)">${wNames[w?.state] || w?.state || '--'}</span>
        </div>
        <div class="metrics">
          <div class="m-item"><span>体感温度</span><strong>${a.apparent_temperature ?? '--'}°C</strong></div>
          <div class="m-item"><span>相对湿度</span><strong>${a.humidity ?? '--'}%</strong></div>
          <div class="m-item"><span>风速</span><strong>${a.wind_speed ?? '--'} ${a.wind_speed_unit||'km/h'}</strong></div>
          <div class="m-item"><span>紫外线 / 气压</span><strong>UV ${a.uv_index ?? '--'} · ${a.pressure ?? '--'}</strong></div>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('weather-sunset')}日出与日落</h2><span class="badge">太阳轨迹</span></div>
        <div class="row"><div class="row-l">${icon('weather-sunset-up')}<span>下次日出</span></div><strong class="row-r">${fmtT(rise)}</strong></div>
        <div class="row"><div class="row-l">${icon('weather-sunset-down')}<span>下次日落</span></div><strong class="row-r">${fmtT(set)}</strong></div>
        <div class="row"><div class="row-l">${icon('compass-outline')}<span>风向角</span></div><strong class="row-r">${a.wind_bearing ?? '--'}°</strong></div>
      </section>
      <section class="card span-3">
        <div class="card-head"><h2>${icon('calendar-week')}每日预报</h2><span class="badge">未来趋势</span></div>
        <div class="forecast-strip">${daily.length ? daily.map(d => {
          const dt = new Date(d.datetime).toLocaleDateString('zh-CN',{weekday:'short'});
          return `<div class="f-day"><small>${dt}</small>${icon(wIcons[d.condition]||'weather-partly-cloudy')}<b>${Math.round(d.temperature)}° / ${Math.round(d.templow)}°</b></div>`;
        }).join('') : '<div class="sub">正在加载每日预报...</div>'}</div>
      </section>
      <section class="card span-3">
        <div class="card-head"><h2>${icon('clock-outline')}逐小时预报</h2><span class="badge">近 8 小时</span></div>
        <div class="forecast-strip">${hourly.length ? hourly.map(h => {
          const dt = new Date(h.datetime).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
          return `<div class="f-day"><small>${dt}</small>${icon(wIcons[h.condition]||'weather-partly-cloudy')}<b>${Math.round(h.temperature)}°C</b></div>`;
        }).join('') : '<div class="sub">正在加载逐小时预报...</div>'}</div>
      </section>
    </div>`;
  }

  _vacuum() {
    const vac = this.s(this._vacuumId);
    const vMap = {docked:'充电座待命', cleaning:'清扫中', returning:'回充中', paused:'已暂停', idle:'待机', error:'异常'};
    const cleanW = this._sensorText(this._vacuumBinary('clean_box_empty','binary_sensor.ke_ting_p10s_pro_dock_clean_water_box'),'需加水','正常');
    const dirtyW = this._sensorText(this._vacuumBinary('dirty_box_full','binary_sensor.ke_ting_p10s_pro_dock_dirty_water_box'),'需倒水','正常');
    const fluid = this._sensorText(this._vacuumBinary('clean_fluid_empty','binary_sensor.ke_ting_p10s_pro_dock_cleaning_fluid'),'需补充','充足');
    const isOn = id => this.s(id)?.state === 'on';
    const selHtml = (id) => {
      const ent = this.s(id), opts = ent?.attributes?.options || [];
      return `<select data-select="${id}" style="background:#1c292b;color:#eef2ef;border:1px solid rgba(255,255,255,0.16);border-radius:8px;padding:5px 10px;font-size:12.5px;outline:none">${opts.map(o=>`<option value="${esc(o)}" ${o===ent?.state?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
    };
    return `<div class="grid">
      <div class="span-2" style="display:flex;flex-direction:column;gap:18px">
        <section class="card">
          <div class="card-head"><h2>${icon('map-outline')}石头 P10S Pro 实时地图</h2><span id="v-st" class="badge" style="color:${vac?.state==='cleaning'?'var(--blue)':'var(--green)'}">${this._vacuumStatus(vac,vMap)}</span></div>
          <div class="cam-slot" id="vac-map-slot" style="min-height:280px"></div>
        </section>
        <section class="card">
          <div class="card-head"><h2>${icon('robot-vacuum')}快捷控制与清扫方案</h2><span class="badge">石头 P10S Pro</span></div>
          <div class="btns" style="margin-top:0">
            <button class="btn primary" data-action="vacuum|start|${esc(this._vacuumId)}">${icon('play')}开始清扫</button>
            <button class="btn" data-action="vacuum|pause|${esc(this._vacuumId)}">${icon('pause')}暂停</button>
            <button class="btn" data-action="vacuum|return_to_base|${esc(this._vacuumId)}">${icon('home-import-outline')}回充</button>
            <button class="btn" data-action="vacuum|locate|${esc(this._vacuumId)}">${icon('map-marker-radius')}定位</button>
          </div>
          <div class="sub" style="margin-top:16px">快捷清扫方案</div>
          <div class="btns">
            <button class="btn" data-action="button|press|button.ke_ting_p10s_pro_quan_wu_qing_ji">全屋清洁</button>
            <button class="btn" data-action="button|press|button.ke_ting_p10s_pro_xian_sao_hou_tuo">先扫后拖</button>
            <button class="btn" data-action="button|press|button.ke_ting_p10s_pro_shen_du_qing_ji">深度清洁</button>
            <button class="btn" data-action="button|press|button.ke_ting_p10s_pro_qiang_li_sao_di">强力扫地</button>
            <button class="btn" data-action="button|press|button.ke_ting_p10s_pro_jing_xi_man_tuo">精细慢拖</button>
          </div>
        </section>
      </div>
      <div style="display:flex;flex-direction:column;gap:18px">
        <section class="card">
          <div class="card-head"><h2>${icon('cog-outline')}基站与模式控制</h2><span class="badge">快捷开关</span></div>
          <div class="row"><div class="row-l">${icon('waves')}<span>清洗拖布</span></div><button class="switch" role="switch" aria-checked="${isOn('switch.ke_ting_p10s_pro_dock_mop_washing')}" data-toggle="switch.ke_ting_p10s_pro_dock_mop_washing"></button></div>
          <div class="row"><div class="row-l">${icon('hair-dryer-outline')}<span>热风烘干</span></div><button class="switch" role="switch" aria-checked="${isOn('switch.ke_ting_p10s_pro_dock_mop_drying')}" data-toggle="switch.ke_ting_p10s_pro_dock_mop_drying"></button></div>
          <div class="row"><div class="row-l">${icon('delete-empty-outline')}<span>自动集尘</span></div><button class="switch" role="switch" aria-checked="${isOn('switch.ke_ting_p10s_pro_dock_dust_emptying')}" data-toggle="switch.ke_ting_p10s_pro_dock_dust_emptying"></button></div>
          <div class="row"><div class="row-l">${icon('bell-off-outline')}<span>勿扰模式</span></div><button class="switch" role="switch" aria-checked="${isOn('switch.ke_ting_p10s_pro_do_not_disturb')}" data-toggle="switch.ke_ting_p10s_pro_do_not_disturb"></button></div>
          <div class="row"><div class="row-l">${icon('clock-check-outline')}<span>定时自动清扫</span></div><button class="switch" role="switch" aria-checked="${isOn('input_boolean.sao_di_ji_ding_shi_qing_sao')}" data-toggle="input_boolean.sao_di_ji_ding_shi_qing_sao"></button></div>
          <div class="row"><div class="row-l">${icon('home-export-outline')}<span>离家自动清扫</span></div><button class="switch" role="switch" aria-checked="${isOn('input_boolean.chi_jia_zi_dong_qing_sao')}" data-toggle="input_boolean.chi_jia_zi_dong_qing_sao"></button></div>
        </section>
        <section class="card">
          <div class="card-head"><h2>${icon('tune-variant')}清扫参数与统计</h2><span class="badge">实时状态</span></div>
          <div class="row"><div class="row-l"><span>清扫模式</span></div>${selHtml('select.ke_ting_p10s_pro_cleaning_mode')}</div>
          <div class="row"><div class="row-l"><span>拖地强度</span></div>${selHtml('select.ke_ting_p10s_pro_mop_intensity')}</div>
          <div class="row"><div class="row-l"><span>拖地路线</span></div>${selHtml('select.ke_ting_p10s_pro_mop_mode')}</div>
          <div class="row"><div class="row-l"><span>清水 / 污水 / 清洁液</span></div><strong id="v-water" class="row-r">${cleanW} / ${dirtyW} / ${fluid}</strong></div>
          <div class="row"><div class="row-l"><span>累计清扫次数</span></div><strong id="v-cnt" class="row-r">${this.v('sensor.ke_ting_p10s_pro_total_cleaning_count',' 次')}</strong></div>
          <div class="row"><div class="row-l"><span>累计清洁面积</span></div><strong id="v-area" class="row-r">${this.v('sensor.ke_ting_p10s_pro_total_cleaning_area',' m²')}</strong></div>
        </section>
      </div>
    </div>`;
  }

  _updateVacuumPanel() {
    const vac = this.s(this._vacuumId);
    const vMap = {docked:'充电座待命', cleaning:'清扫中', returning:'回充中', paused:'已暂停', idle:'待机', error:'异常'};
    const stEl = this.shadowRoot.getElementById('v-st');
    if (stEl) { stEl.textContent = this._vacuumStatus(vac,vMap); stEl.style.color = vac?.state==='cleaning'?'var(--blue)':'var(--green)'; }
    ['switch.ke_ting_p10s_pro_dock_mop_washing','switch.ke_ting_p10s_pro_dock_mop_drying','switch.ke_ting_p10s_pro_dock_dust_emptying','switch.ke_ting_p10s_pro_do_not_disturb','input_boolean.sao_di_ji_ding_shi_qing_sao','input_boolean.chi_jia_zi_dong_qing_sao'].forEach(id => {
      const el = this.shadowRoot.querySelector(`[data-toggle="${id}"]`);
      if (el) el.setAttribute('aria-checked', String(this.s(id)?.state === 'on'));
    });
    ['select.ke_ting_p10s_pro_cleaning_mode','select.ke_ting_p10s_pro_mop_intensity','select.ke_ting_p10s_pro_mop_mode'].forEach(id => {
      const el = this.shadowRoot.querySelector(`select[data-select="${id}"]`);
      const val = this.s(id)?.state;
      if (el && val && el.value !== val) el.value = val;
    });
    const cleanW = this._sensorText(this._vacuumBinary('clean_box_empty','binary_sensor.ke_ting_p10s_pro_dock_clean_water_box'),'需加水','正常');
    const dirtyW = this._sensorText(this._vacuumBinary('dirty_box_full','binary_sensor.ke_ting_p10s_pro_dock_dirty_water_box'),'需倒水','正常');
    const fluid = this._sensorText(this._vacuumBinary('clean_fluid_empty','binary_sensor.ke_ting_p10s_pro_dock_cleaning_fluid'),'需补充','充足');
    const wEl = this.shadowRoot.getElementById('v-water'); if (wEl) wEl.textContent = `${cleanW} / ${dirtyW} / ${fluid}`;
    const cEl = this.shadowRoot.getElementById('v-cnt'); if (cEl) cEl.textContent = this.v('sensor.ke_ting_p10s_pro_total_cleaning_count',' 次');
    const aEl = this.shadowRoot.getElementById('v-area'); if (aEl) aEl.textContent = this.v('sensor.ke_ting_p10s_pro_total_cleaning_area',' m²');
  }

  _security() {
    const detId='binary_sensor.ke_ting_tp_ipc_person_detection';
    const det = this.s(detId)?.state === 'on';
    return `<div class="grid">
      <section class="card span-2">
        <div class="card-head"><h2>${icon('cctv')}电梯口实时画面</h2><span class="badge">TP-IPC MainStream</span></div>
        <div class="cam-slot" id="cam-slot"></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('shield-check')}安防控制</h2><span class="badge">ONVIF</span></div>
        <div class="row"><div class="row-l">${icon('motion-sensor')}<span>人形侦测</span></div><strong id="sec-det" class="row-r" style="color:${det?'var(--amber)':'var(--green)'}">${off(this.s(detId))?'设备未上报':this._sensorText(detId,'检测到活动','暂无活动')}</strong></div>
        ${this._cameraCommandRow('switch.tp_ipc_autofocus','自动对焦','image-filter-center-focus')}
        ${this._cameraCommandRow('switch.tp_ipc_ir_lamp','红外夜视灯','lightbulb-night-outline')}
        ${this._cameraCommandRow('switch.tp_ipc_wiper','镜头雨刮','wiper')}
        <div id="sec-action-status" class="sub" role="status"></div>
        <div class="btns" style="margin-top:16px"><button class="btn" data-action="button|press|button.tp_ipc_reboot">${icon('restart')}重启摄像头</button></div>
      </section>
    </div>`;
  }


  _mountVacMap() {
    const map=resolveRoborockEntity(this._hass,this._vacuumId,'image',undefined,this.config.map_entity ?? legacyDevices.map);
    return this._mountDevicePicture('vac-map-slot',map,'扫地机接入后显示地图');
  }

  _mountCamera() {
    const camera=resolveHomeDevice(this._hass,'camera',this.config.camera_entity);
    return this._mountDevicePicture('cam-slot',camera,'摄像头接入后显示实时画面','live');
  }

  async _mountDevicePicture(slotId, entity, missing, cameraView) {
    const slot=this.shadowRoot.getElementById(slotId);
    if (!slot) return;
    const state=this.s(entity);
    if (off(state)) {
      const message=state ? '设备连接不可用' : missing;
      if (slot.textContent !== message) {
        const status=document.createElement('div');
        status.className='empty';
        status.textContent=message;
        slot.replaceChildren(status);
      }
      return;
    }
    if (slot.firstElementChild?.localName === 'hui-picture-entity-card' && slot.firstElementChild.dataset.atlasEntity === entity) {
      slot.firstElementChild.hass=this._hass;
      return;
    }
    if (this._picturePending === slot) return;
    this._picturePending=slot;
    try {
      const helpers=await window.loadCardHelpers();
      if (!slot.isConnected || off(this.s(entity))) return;
      const card=helpers.createCardElement({type:'picture-entity',entity,show_state:false,show_name:false,...(cameraView && {camera_view:cameraView})});
      card.dataset.atlasEntity=entity;
      card.hass=this._hass;
      slot.replaceChildren(card);
    } catch (_) {
      if (slot.isConnected) slot.textContent='画面加载失败';
    } finally {
      if (this._picturePending === slot) this._picturePending=null;
    }
  }

  async _ensureChart(slotId, cfg) {
    const slot = this.shadowRoot.getElementById(slotId);
    if (!slot || !this._hass) return;
    const key = `${slotId}:${this._chartHours}:${Math.floor(Date.now()/60000)}`;
    if (this._chartKeys.get(slotId) === key) return;
    this._chartKeys.set(slotId,key);
    const existingTabs = slot.querySelectorAll('.chart-tab');
    if (existingTabs.length) {
      existingTabs.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.hours) === this._chartHours)));
      const wrap = slot.querySelector('.chart-wrap');
      if (wrap) wrap.style.opacity = '0.5';
    } else {
      slot.innerHTML = `<div class="chart-head"><h2 style="font-size:16px;font-weight:600;margin:0;display:flex;align-items:center;gap:8px">${icon(cfg.icon)}${esc(cfg.title)}</h2><div class="chart-tabs">${[1,6,24].map(h=>`<button type="button" class="chart-tab" data-hours="${h}" aria-pressed="${h===this._chartHours}">${h}小时</button>`).join('')}</div></div><div class="sub" style="height:260px;display:flex;align-items:center;justify-content:center">正在加载历史曲线...</div>`;
    }
    try {
      const end = new Date(), start = new Date(end.getTime() - this._chartHours * 3600000);
      const ids = cfg.series.map(s => s.entity);
      const raw = await this._hass.callWS({
        type: 'history/history_during_period',
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true
      });
      if (this._chartKeys.get(slotId) !== key) return;
      const t0=start.getTime(), t1=end.getTime(), N=Math.min(241,this._chartHours*60+1);
      const times=Array.from({length:N},(_,i)=>t0+i*(t1-t0)/(N-1));
      const numeric=value=>typeof value==='string' && value.trim() && Number.isFinite(Number(value)) ? Number(value) : null;
      const seriesData=cfg.series.map(s=>{
        const rows=(raw?.[s.entity] || []).map(row=>({t:Number(row.lu)*1000,v:numeric(row.s)}))
          .filter(row=>Number.isFinite(row.t)&&row.t<=t1).sort((a,b)=>a.t-b.t);
        const current=this.s(s.entity), cur=numeric(current?.state);
        const reported=Date.parse(current?.last_updated);
        if(!rows.length && cur!==null && reported>=t0 && reported<=t1) rows.push({t:reported,v:cur});
        let index=0, last=null;
        const pts=times.map(t=>{
          while(index<rows.length && rows[index].t<=t) last=rows[index++].v;
          return last;
        });
        let total=0, observed=0;
        const measured=[];
        rows.forEach((row,i)=>{
          if(row.v===null)return;
          const duration=Math.max(0,(rows[i+1]?.t ?? t1)-Math.max(t0,row.t));
          if(row.t>=t0||duration>0) measured.push(row.v);
          total+=row.v*duration;
          observed+=duration;
        });
        return {...s,pts,cur,max:measured.length?Math.max(...measured):null,avg:observed?total/observed:null};
      });
      const targetSlot = this.shadowRoot.getElementById(slotId);
      if (targetSlot) this._drawChart(targetSlot, cfg, {times, seriesData});
    } catch (err) {
      const targetSlot = this.shadowRoot.getElementById(slotId);
      if (targetSlot) targetSlot.innerHTML = `<div class="sub" style="padding:20px">历史数据暂不可用</div>`;
    }
  }

  _attachChartHover(slot, count, xAt, yAt, ranges, seriesData, getHeader, fmtN) {
    const wrap = slot.querySelector('.chart-wrap'), hit = slot.querySelector('.ch-hit'), tip = slot.querySelector('.chart-tip'), chLine = slot.querySelector('.ch-line'), chYLine = slot.querySelector('.ch-yline');
    const onMove = e => {
      const rect = hit.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const idx = Math.round(ratio * (count - 1));
      const cx = xAt(idx);
      chLine.setAttribute('x1', cx); chLine.setAttribute('x2', cx); chLine.style.opacity = '1';
      let firstCy = null;
      seriesData.forEach((s, i) => {
        const dot = slot.querySelector(`.ch-dot-${i}`);
        const v = s.pts[idx];
        if (v !== null && Number.isFinite(v)) {
          const cy = yAt(v, ranges[i]);
          if (firstCy === null) firstCy = cy;
          dot.setAttribute('cx', cx); dot.setAttribute('cy', cy); dot.style.opacity = '1';
        } else {
          dot.style.opacity = '0';
        }
      });
      if (firstCy !== null) { chYLine.setAttribute('y1', firstCy); chYLine.setAttribute('y2', firstCy); chYLine.style.opacity = '1'; }
      else chYLine.style.opacity = '0';
      tip.innerHTML = `<div style="color:#dce7e4;font-weight:500;padding-bottom:4px;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.1)">${getHeader(idx)}</div>` + seriesData.map(s => `<div><span style="color:${s.color}">●</span> ${esc(s.name)}：<b>${fmtN(s.pts[idx], s.decimals)} ${s.unit}</b></div>`).join('');
      tip.style.opacity = '1';
      const wrapRect = wrap.getBoundingClientRect();
      const mx = e.clientX - wrapRect.left, my = e.clientY - wrapRect.top;
      const tw = tip.offsetWidth || 150, th = tip.offsetHeight || 64;
      tip.style.left = `${(mx + 14 + tw > wrapRect.width) ? Math.max(6, mx - tw - 14) : mx + 14}px`;
      tip.style.top = `${(my + 12 + th > wrapRect.height) ? Math.max(6, my - th - 12) : my + 12}px`;
    };
    hit.addEventListener('pointermove', onMove);
    hit.addEventListener('pointerdown', onMove);
    hit.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      chLine.style.opacity = '0'; chYLine.style.opacity = '0'; tip.style.opacity = '0';
      seriesData.forEach((_, i) => { slot.querySelector(`.ch-dot-${i}`).style.opacity = '0'; });
    });
  }

  _drawChart(slot, cfg, {times, seriesData}) {
    const W = 880, H = 230, pL = 46, pR = cfg.dualAxis ? 46 : 16, pT = 16, pB = 28;
    const plotW = W - pL - pR, plotH = H - pT - pB;
    const fmtN = (n, d=1) => n === null || !Number.isFinite(n) ? '--' : n.toFixed(d);
    const fmtT = ts => new Date(ts).toLocaleTimeString('zh-CN', {hour:'2-digit', minute:'2-digit', hour12:false});

    // Compute Y ranges
    const getRange = (arr) => {
      const vals = arr.filter(v => v !== null);
      if (!vals.length) return [0, 10];
      let mn = Math.min(...vals), mx = Math.max(...vals);
      if (mn === mx) { mn = Math.max(0, mn - 1); mx = mx + 1; }
      const pad = (mx - mn) * 0.14;
      return [Math.max(0, mn - pad), mx + pad];
    };
    const ranges = cfg.dualAxis
      ? seriesData.map(s => getRange(s.pts))
      : (() => { const r = getRange(seriesData.flatMap(s => s.pts)); return seriesData.map(() => r); })();

    const xAt = i => pL + (i / (times.length - 1)) * plotW;
    const yAt = (v, r) => pT + plotH - ((v - r[0]) / (r[1] - r[0])) * plotH;

    // Smooth SVG path (Catmull-Rom to cubic bezier)
    const smoothPath = coords => {
      let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[Math.max(0, i - 1)], p1 = coords[i], p2 = coords[i + 1], p3 = coords[Math.min(coords.length - 1, i + 2)];
        const cp1x = p1[0] + (p2[0] - p0[0]) / 6, cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6, cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      const last = coords[coords.length - 1], first = coords[0];
      const area = `${d} L ${last[0].toFixed(1)} ${pT + plotH} L ${first[0].toFixed(1)} ${pT + plotH} Z`;
      return {line: d, area};
    };

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const y = pT + (plotH * i / 4);
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="${i===4?'':'3,4'}"/>`;
      const valL = ranges[0][1] - (ranges[0][1] - ranges[0][0]) * (i / 4);
      grid += `<text x="${pL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="${cfg.dualAxis ? seriesData[0].color : '#8f9b96'}">${valL.toFixed(valL >= 100 ? 0 : 1)}</text>`;
      if (cfg.dualAxis && seriesData[1]) {
        const valR = ranges[1][1] - (ranges[1][1] - ranges[1][0]) * (i / 4);
        grid += `<text x="${W - pR + 8}" y="${y + 4}" text-anchor="start" font-size="10.5" fill="${seriesData[1].color}">${valR.toFixed(valR >= 100 ? 0 : 1)}</text>`;
      }
    }
    const xTicks = [0, 0.25, 0.5, 0.75, 1];
    xTicks.forEach(t => {
      const idx = Math.round(t * (times.length - 1));
      grid += `<text x="${xAt(idx)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#8f9b96">${fmtT(times[idx])}</text>`;
    });

    const grads = seriesData.map((s, i) => `<linearGradient id="cg-${slot.id}-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity="0.32"/><stop offset="100%" stop-color="${s.color}" stop-opacity="0.0"/></linearGradient>`).join('');
    const paths=seriesData.map((s,i)=>{
      const fragments=[];
      let segment=[];
      for(const [index,value] of s.pts.entries()){
        if(value!==null){segment.push([xAt(index),yAt(value,ranges[i])]);continue;}
        if(segment.length)fragments.push(segment);
        segment=[];
      }
      if(segment.length)fragments.push(segment);
      return fragments.map(coords=>{
        if(coords.length===1){
          const [[cx,cy]]=coords;
          return `<circle cx="${cx}" cy="${cy}" r="3" fill="${s.color}"/>`;
        }
        const {line,area}=smoothPath(coords);
        return `<path d="${area}" fill="url(#cg-${slot.id}-${i})"/><path d="${line}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round"/>`;
      }).join('');
    }).join('');

    const legends = seriesData.map(s => `<div class="legend-pill">
      <span class="legend-dot" style="background:${s.color}"></span>
      <strong style="color:#eef2ef">${esc(s.name)}</strong>
      <span class="legend-stats">当前 <b>${fmtN(s.cur, s.decimals)} ${s.unit}</b> · 均值 ${fmtN(s.avg, s.decimals)} · 峰值 ${fmtN(s.max, s.decimals)}</span>
    </div>`).join('');

    slot.innerHTML = `<div class="chart-head">
        <h2 style="font-size:16px;font-weight:600;margin:0;display:flex;align-items:center;gap:8px">${icon(cfg.icon)}${esc(cfg.title)}</h2>
        <div class="chart-tabs">${[1,6,24].map(h=>`<button type="button" class="chart-tab" data-hours="${h}" aria-pressed="${h===this._chartHours}">${h}小时</button>`).join('')}</div>
      </div>
      <div class="chart-legends">${legends}</div>
      <div class="chart-wrap">
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <defs>${grads}</defs>
          ${grid}
          ${paths}
          <line class="ch-line" x1="0" y1="${pT}" x2="0" y2="${pT + plotH}" stroke="rgba(255,255,255,0.45)" stroke-dasharray="3,3" style="opacity:0"/>
          <line class="ch-yline" x1="${pL}" y1="0" x2="${W - pR}" y2="0" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3,3" style="opacity:0"/>
          ${seriesData.map((s,i)=>`<circle class="ch-dot-${i}" r="4.5" fill="${s.color}" stroke="#121719" stroke-width="2" style="opacity:0"/>`).join('')}
          <rect class="ch-hit" x="${pL}" y="${pT}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>
        </svg>
        <div class="chart-tip"></div>
      </div>`;

    this._attachChartHover(slot, times.length, xAt, yAt, ranges, seriesData, idx => fmtT(times[idx]), fmtN);
  }
  _energy() {
    const p = resolverForMeter(this._hass,'0001');
    const ev = resolverForMeter(this._hass,'0002');
    return `<div class="grid">
      <section class="card span-2">
        <div class="graph-slot" id="energy-graph-slot"></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('lightning-bolt-outline')}国家电网 · 0001（家庭）</h2><span class="badge">${p('current_month_usage')?(off(this.s(p('current_month_usage')))?'数据暂不可用':'账单已接入'):'电表待接入'}</span></div>
        <div class="row"><div class="row-l"><span>本月用电量</span></div><strong class="row-r">${this.v(p('current_month_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上一日用电</span></div><strong class="row-r">${this.v(p('previous_daily_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上结算月电量</span></div><strong class="row-r">${this.v(p('previous_settled_month_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上结算月电费</span></div><strong class="row-r" style="color:var(--amber)">¥ ${this.v(p('previous_settled_month_charge'))}</strong></div>
        <div class="row"><div class="row-l"><span>本年累计电量</span></div><strong class="row-r">${this.v(p('current_year_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>本年累计电费</span></div><strong class="row-r" style="color:var(--green)">¥ ${this.v(p('current_year_charge'))}</strong></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('ev-station')}国网充电桩 · 0002</h2><span class="badge">${ev('current_month_usage')?(off(this.s(ev('account_balance')))?'暂无余额':`余额 ¥${this.v(ev('account_balance'))}`):'电表待接入'}</span></div>
        <div class="row"><div class="row-l"><span>本月用电量</span></div><strong class="row-r">${this.v(ev('current_month_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上一日用电</span></div><strong class="row-r">${this.v(ev('previous_daily_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上结算月电量</span></div><strong class="row-r">${this.v(ev('previous_settled_month_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>上结算月电费</span></div><strong class="row-r" style="color:var(--amber)">¥ ${this.v(ev('previous_settled_month_charge'))}</strong></div>
        <div class="row"><div class="row-l"><span>本年累计电量</span></div><strong class="row-r">${this.v(ev('current_year_usage'),' kWh')}</strong></div>
        <div class="row"><div class="row-l"><span>本年累计电费</span></div><strong class="row-r" style="color:var(--green)">¥ ${this.v(ev('current_year_charge'))}</strong></div>
      </section>
    </div>`;
  }

  _drawEnergyChart() {
    const slot = this.shadowRoot.getElementById('energy-graph-slot');
    if (!slot || !this._hass) return;
    const meter = this._energyMeter || 'home';
    const p = resolverForMeter(this._hass,meter === 'ev' ? '0002' : '0001');
    const r = this._energyRange || '7d';
    const tabs = [['7d','7天'],['30d','30天'],['6m','6个月'],['1y','1年']];
    const isMonthly = r === '6m' || r === '1y';

    let labels = [], seriesData = [];
    if (!isMonthly) {
      const nDays = r === '7d' ? 7 : 30;
      const hist = (this.s(p('previous_daily_usage'))?.attributes?.daily_history || []).filter(x => x.usage != null).slice(-nDays);
      labels = hist.map(x => String(x.day || x.date || '').slice(5));
      const totalPts = hist.map(x => Number(x.usage));
      const peakPts = hist.map(x => Number(x.peak ?? 0) + Number(x.tip ?? 0));
      const valleyPts = hist.map(x => Number(x.valley ?? 0));
      const stats = (arr) => ({
        cur: arr.at(-1) ?? null,
        avg: arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : null,
        max: arr.length ? Math.max(...arr) : null
      });
      seriesData = [
        {name:'总用电', unit:'kWh', color:'#5ec4e8', decimals:2, pts:totalPts, ...stats(totalPts)},
        {name:'峰电', unit:'kWh', color:'#f5b041', decimals:2, pts:peakPts, ...stats(peakPts)},
        {name:'谷电', unit:'kWh', color:'#5bd78b', decimals:2, pts:valleyPts, ...stats(valleyPts)}
      ];
    } else {
      const nMonths = r === '6m' ? 6 : 12;
      const hist = (this.s(p('previous_settled_month_usage'))?.attributes?.monthly_bill_history || []).filter(x => x.usage != null).slice(-nMonths);
      labels = hist.map(x => String(x.month || '').slice(2));
      const uPts = hist.map(x => Number(x.usage));
      const cPts = hist.map(x => Number(x.charge ?? 0));
      const stats = (arr) => ({
        cur: arr.at(-1) ?? null,
        avg: arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : null,
        max: arr.length ? Math.max(...arr) : null
      });
      seriesData = [
        {name:'月电量', unit:'kWh', color:'#5ec4e8', decimals:0, pts:uPts, ...stats(uPts)},
        {name:'月电费', unit:'元', color:'#f5b041', decimals:0, pts:cPts, ...stats(cPts)}
      ];
    }

    const headHtml = `<div class="chart-head">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h2 style="font-size:16px;font-weight:600;margin:0;display:flex;align-items:center;gap:8px">${icon('chart-line')}${meter==='ev'?'充电桩用电趋势 (0002)':'家庭用电趋势 (0001)'}</h2>
        <div class="chart-tabs">
          <button type="button" class="chart-tab" data-emeter="home" aria-pressed="${meter==='home'}">家庭 0001</button>
          <button type="button" class="chart-tab" data-emeter="ev" aria-pressed="${meter==='ev'}">充电桩 0002</button>
        </div>
      </div>
      <div class="chart-tabs">${tabs.map(([k,lbl])=>`<button type="button" class="chart-tab" data-erange="${k}" aria-pressed="${k===r}">${lbl}</button>`).join('')}</div>
    </div>`;

    const ekey=JSON.stringify([meter,r,labels,seriesData.map(series=>series.pts)]);
    if(slot.dataset.ekey===ekey)return;
    slot.dataset.ekey=ekey;
    if (!labels.length) {
      slot.innerHTML = headHtml + `<div class="sub" style="height:240px;display:flex;align-items:center;justify-content:center">暂无历史用电明细</div>`;
      return;
    }

    const W = 880, H = 240, pL = 46, pR = isMonthly ? 46 : 16, pT = 16, pB = 28;
    const plotW = W - pL - pR, plotH = H - pT - pB;
    const fmtN = (n, d=1) => n === null || !Number.isFinite(n) ? '--' : n.toFixed(d);
    const getRange = (arr) => {
      const vals = arr.filter(v => Number.isFinite(v));
      if (!vals.length) return [0, 10];
      let mn = Math.min(...vals), mx = Math.max(...vals);
      if (mn === mx) { mn = Math.max(0, mn - 1); mx = mx + 1; }
      const pad = (mx - mn) * 0.14;
      return [Math.max(0, mn - pad), mx + pad];
    };
    const ranges = isMonthly
      ? seriesData.map(s => getRange(s.pts))
      : (() => { const rg = getRange(seriesData.flatMap(s => s.pts)); return seriesData.map(() => rg); })();

    const xAt = i => labels.length === 1 ? pL + plotW / 2 : pL + (i / (labels.length - 1)) * plotW;
    const yAt = (v, rg) => pT + plotH - ((v - rg[0]) / (rg[1] - rg[0])) * plotH;

    const smoothPath = (pts, rg) => {
      const coords = pts.map((v, i) => [xAt(i), yAt(v, rg)]);
      if (coords.length < 2) return {line:'', area:''};
      let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[Math.max(0, i - 1)], p1 = coords[i], p2 = coords[i + 1], p3 = coords[Math.min(coords.length - 1, i + 2)];
        const cp1x = p1[0] + (p2[0] - p0[0]) / 6, cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        const cp2x = p2[0] - (p3[0] - p1[0]) / 6, cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      const last = coords[coords.length - 1], first = coords[0];
      const area = `${d} L ${last[0].toFixed(1)} ${pT + plotH} L ${first[0].toFixed(1)} ${pT + plotH} Z`;
      return {line: d, area};
    };

    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const y = pT + (plotH * i / 4);
      grid += `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="${i===4?'':'3,4'}"/>`;
      const valL = ranges[0][1] - (ranges[0][1] - ranges[0][0]) * (i / 4);
      grid += `<text x="${pL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="${isMonthly ? seriesData[0].color : '#8f9b96'}">${valL.toFixed(valL >= 100 ? 0 : 1)}</text>`;
      if (isMonthly && seriesData[1]) {
        const valR = ranges[1][1] - (ranges[1][1] - ranges[1][0]) * (i / 4);
        grid += `<text x="${W - pR + 8}" y="${y + 4}" text-anchor="start" font-size="10.5" fill="${seriesData[1].color}">${valR.toFixed(0)}</text>`;
      }
    }
    const step = Math.max(1, Math.ceil(labels.length / 7));
    labels.forEach((lbl, i) => {
      if (i % step === 0 || i === labels.length - 1) {
        grid += `<text x="${xAt(i)}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#8f9b96">${esc(lbl)}</text>`;
      }
    });

    const grads = seriesData.map((s, i) => `<linearGradient id="eg-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${s.color}" stop-opacity="0.28"/><stop offset="100%" stop-color="${s.color}" stop-opacity="0.0"/></linearGradient>`).join('');
    const paths = seriesData.map((s, i) => {
      const {line, area} = smoothPath(s.pts, ranges[i]);
      const dots = labels.length <= 12 ? s.pts.map((v, idx) => `<circle cx="${xAt(idx)}" cy="${yAt(v, ranges[i])}" r="3" fill="${s.color}" stroke="#121719" stroke-width="1.5"/>`).join('') : '';
      return `<path d="${area}" fill="url(#eg-${i})"/><path d="${line}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round"/>${dots}`;
    }).join('');

    const legends = seriesData.map(s => `<div class="legend-pill">
      <span class="legend-dot" style="background:${s.color}"></span>
      <strong style="color:#eef2ef">${esc(s.name)}</strong>
      <span class="legend-stats">最近 <b>${fmtN(s.cur, s.decimals)} ${s.unit}</b> · 均值 ${fmtN(s.avg, s.decimals)} · 峰值 ${fmtN(s.max, s.decimals)}</span>
    </div>`).join('');

    slot.innerHTML = `${headHtml}
      <div class="chart-legends">${legends}</div>
      <div class="chart-wrap">
        <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
          <defs>${grads}</defs>
          ${grid}
          ${paths}
          <line class="ch-line" x1="0" y1="${pT}" x2="0" y2="${pT + plotH}" stroke="rgba(255,255,255,0.45)" stroke-dasharray="3,3" style="opacity:0"/>
          <line class="ch-yline" x1="${pL}" y1="0" x2="${W - pR}" y2="0" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3,3" style="opacity:0"/>
          ${seriesData.map((s,i)=>`<circle class="ch-dot-${i}" r="4.5" fill="${s.color}" stroke="#121719" stroke-width="2" style="opacity:0"/>`).join('')}
          <rect class="ch-hit" x="${pL}" y="${pT}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>
        </svg>
        <div class="chart-tip"></div>
      </div>`;

    this._attachChartHover(slot, labels.length, xAt, yAt, ranges, seriesData, idx => esc(labels[idx]), fmtN);
  }

  _mining() {
    const s5060 = this.s('sensor.pearl_5060_ben_lun_suan_li'), sowner = this.s('sensor.pearl_worker2_ben_lun_suan_li');
    const on5060 = s5060?.attributes?.status === 'online', onWorker2 = sowner?.attributes?.status === 'online';
    const h1 = ((Number(s5060?.attributes?.hashrate1h||0) + Number(sowner?.attributes?.hashrate1h||0))/1e12).toFixed(2);
    return `<div class="grid">
      <section class="card span-3">
        <div class="card-head"><h2>${icon('pickaxe')}Pearl 矿场总览</h2><span class="badge">RTX 5060 + WORKER2</span></div>
        <div class="metrics" style="border-top:0;padding-top:0;margin-top:0">
          <div class="m-item"><span>近 1h 合计算力</span><strong id="m-h1" style="color:var(--green)">${h1} TH/s</strong></div>
          <div class="m-item"><span>本轮累计产币</span><strong id="m-round" style="color:var(--green)">${this.v('sensor.pearl_ben_lun_lei_ji_chan_bi',' PRL')}</strong></div>
          <div class="m-item"><span>今日产币</span><strong id="m-day">${this.v('sensor.pearl_jin_ri_chan_bi',' PRL')}</strong></div>
          <div class="m-item"><span>钱包已付</span><strong id="m-paid">${this.v('sensor.pearl_qian_bao_yi_fu',' PRL')}</strong></div>
        </div>
        <div class="btns" style="margin-top:16px">
          <button class="btn" data-action="rest_command|pearl_round_split">${icon('call-split')}立即分轮</button>
          <button class="btn danger" data-action="rest_command|pearl_all_stop">${icon('stop-circle-outline')}全部停止</button>
        </div>
      </section>
      <div class="span-3 grid-2">
        <section class="card">
          <div class="card-head"><h2>${icon('chip')}RTX 5060 主机</h2><span id="m-5060-st" class="badge" style="color:${on5060?'var(--green)':'var(--muted)'}">${on5060?'在线出块中':this.v('sensor.pearl_5060_jin_cheng_zhuang_tai')}</span></div>
          <div class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))">
            <div class="m-item"><span>本轮算力</span><strong id="m-5060-h">${this.v('sensor.pearl_5060_ben_lun_suan_li',' TH/s')}</strong></div>
            <div class="m-item"><span>温度 / 风扇</span><strong id="m-5060-tf" style="color:var(--amber)">${this.v('sensor.pearl_5060_gpu_wen_du','°C')} / ${this.v('sensor.pearl_5060_feng_shan_zhuan_su','%')}</strong></div>
            <div class="m-item"><span>GPU 功耗</span><strong id="m-5060-w">${this.v('sensor.pearl_5060_gpu_gong_hao',' W')}</strong></div>
          </div>
          <div class="btns" style="margin-top:16px">
            <button class="btn primary" data-action="script|turn_on|script.pearl_5060_toggle">${icon('power')}5060 一键启停</button>
          </div>
        </section>
        <section class="card">
          <div class="card-head"><h2>${icon('laptop')}WORKER2 节点</h2><span id="m-owner-st" class="badge" style="color:${onWorker2?'var(--green)':'var(--muted)'}">${onWorker2?'在线':'离线'}</span></div>
          <div class="metrics" style="grid-template-columns:repeat(3,minmax(0,1fr))">
            <div class="m-item"><span>本轮算力</span><strong id="m-owner-h">${this.v('sensor.pearl_worker2_ben_lun_suan_li',' TH/s')}</strong></div>
            <div class="m-item"><span>有效 / 失效</span><strong id="m-owner-vs">${sowner?.attributes?.valid??'--'} / ${sowner?.attributes?.stale??0}</strong></div>
            <div class="m-item"><span>本轮预估</span><strong id="m-owner-prl" style="color:var(--green)">${sowner?.attributes?.roundEstimate?.prl!=null?Number(sowner.attributes.roundEstimate.prl).toFixed(4)+' PRL':'--'}</strong></div>
          </div>
          <div class="btns" style="margin-top:16px">
            <button class="btn primary" data-action="script|turn_on|script.pearl_worker2_toggle">${icon('power')}WORKER2 一键启停</button>
          </div>
        </section>
      </div>
      <section class="card span-3">
        <div class="graph-slot" id="mining-graph-slot"></div>
      </section>
    </div>`;
  }

  _updateMiningValues() {
    const s5060 = this.s('sensor.pearl_5060_ben_lun_suan_li'), sowner = this.s('sensor.pearl_worker2_ben_lun_suan_li');
    const on5060 = s5060?.attributes?.status === 'online', onWorker2 = sowner?.attributes?.status === 'online';
    const h1 = ((Number(s5060?.attributes?.hashrate1h||0) + Number(sowner?.attributes?.hashrate1h||0))/1e12).toFixed(2);
    const set = (id, txt) => { const el = this.shadowRoot.getElementById(id); if (el) el.textContent = txt; };
    set('m-h1', `${h1} TH/s`);
    set('m-round', this.v('sensor.pearl_ben_lun_lei_ji_chan_bi',' PRL'));
    set('m-day', this.v('sensor.pearl_jin_ri_chan_bi',' PRL'));
    set('m-paid', this.v('sensor.pearl_qian_bao_yi_fu',' PRL'));
    set('m-5060-st', on5060 ? '在线出块中' : this.v('sensor.pearl_5060_jin_cheng_zhuang_tai'));
    set('m-5060-h', this.v('sensor.pearl_5060_ben_lun_suan_li',' TH/s'));
    set('m-5060-tf', `${this.v('sensor.pearl_5060_gpu_wen_du','°C')} / ${this.v('sensor.pearl_5060_feng_shan_zhuan_su','%')}`);
    set('m-5060-w', this.v('sensor.pearl_5060_gpu_gong_hao',' W'));
    set('m-owner-st', onWorker2 ? '在线' : '离线');
    set('m-owner-h', this.v('sensor.pearl_worker2_ben_lun_suan_li',' TH/s'));
    set('m-owner-vs', `${sowner?.attributes?.valid??'--'} / ${sowner?.attributes?.stale??0}`);
    set('m-owner-prl', sowner?.attributes?.roundEstimate?.prl!=null?Number(sowner.attributes.roundEstimate.prl).toFixed(4)+' PRL':'--');
  }

  _ensureNetworkCharts() {
    this._ensureChart('net-graph-slot', {
      title:'局域网网关延迟',icon:'router-network',dualAxis:false,
      series:[{entity:'sensor.192_168_0_1_round_trip_time_average',name:'平均延迟',unit:'ms',color:'#5ec4e8',decimals:2}]
    });
    this._ensureChart('wan-graph-slot', {
      title:'WAN 实时流量',icon:'chart-line',dualAxis:false,
      series:[
        {entity:'sensor.atlas_router_wan_download',name:'下载',unit:'kB/s',color:'#5ec4e8',decimals:1},
        {entity:'sensor.atlas_router_wan_upload',name:'上传',unit:'kB/s',color:'#5bd78b',decimals:1}
      ]
    });
  }

  _wanLabel() {
    const wan=this.s('binary_sensor.atlas_router_wan_connected');
    return off(wan) ? '暂无路由器数据' : wan.state === 'on' ? '已连接' : '未连接';
  }

  _gatewayStatus() {
    const gateway=this.s('binary_sensor.192_168_0_1');
    if (off(gateway)) return {label:'状态不可用',color:'var(--muted)'};
    return gateway.state === 'on'
      ? {label:'网关可达',color:'var(--green)'}
      : {label:'网关不可达',color:'var(--red)'};
  }

  _network() {
    const status=this._gatewayStatus();
    return `<div class="grid-2">
      <section class="card span-2">
        <div class="graph-slot" id="net-graph-slot"></div>
      </section>
      <section class="card span-2">
        <div class="graph-slot" id="wan-graph-slot"></div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('router-wireless')}TP-Link TL-R5009PE-AC</h2><span id="n-wan" class="badge" style="color:${status.color}">${status.label}</span></div>
        <div class="metrics" style="grid-template-columns:1fr 1fr">
          <div class="m-item"><span>平均往返延迟</span><strong id="n-delay" style="color:var(--blue)">${this.v('sensor.192_168_0_1_round_trip_time_average',' ms')}</strong></div>
          <div class="m-item"><span>丢包率</span><strong id="n-loss" style="color:var(--green)">${this.v('sensor.192_168_0_1_packet_loss','%')}</strong></div>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${icon('ip-network-outline')}连接详情</h2><span class="badge">ICMP · 局域网</span></div>
        <div class="row"><div class="row-l"><span>设备角色</span></div><strong class="row-r">PoE 主路由 + AC 管理器</strong></div>
        <div class="row"><div class="row-l"><span>局域网网关</span></div><strong class="row-r">192.168.1.1</strong></div>
        <div class="row"><div class="row-l"><span>WAN 状态</span></div><strong id="n-wan-link" class="row-r">${this._wanLabel()}</strong></div>
        <div class="row"><div class="row-l"><span>WAN 下载</span></div><strong id="n-download" class="row-r">${this.v('sensor.atlas_router_wan_download',' kB/s')}</strong></div>
        <div class="row"><div class="row-l"><span>WAN 上传</span></div><strong id="n-upload" class="row-r">${this.v('sensor.atlas_router_wan_upload',' kB/s')}</strong></div>
      </section>
    </div>`;
  }

  _updateNetworkValues() {
    const status=this._gatewayStatus();
    const badge=this.shadowRoot.getElementById('n-wan');
    badge.textContent=status.label;
    badge.style.color=status.color;
    this.shadowRoot.getElementById('n-delay').textContent=this.v('sensor.192_168_0_1_round_trip_time_average',' ms');
    this.shadowRoot.getElementById('n-loss').textContent=this.v('sensor.192_168_0_1_packet_loss','%');
    this.shadowRoot.getElementById('n-wan-link').textContent=this._wanLabel();
    this.shadowRoot.getElementById('n-download').textContent=this.v('sensor.atlas_router_wan_download',' kB/s');
    this.shadowRoot.getElementById('n-upload').textContent=this.v('sensor.atlas_router_wan_upload',' kB/s');
  }
  _ensurePrinterChart() {
    this._ensureChart('printer-graph-slot', {
      title: '碳粉剩余与 TCP 连接池趋势',
      icon: 'chart-areaspline',
      dualAxis: true,
      series: [
        {entity:'sensor.aurora_printer_toner', name:'碳粉剩余', unit:'%', color:'#7ad3a1', decimals:0},
        {entity:'sensor.aurora_printer_tcp_connections', name:'TCP连接数', unit:'个', color:'#edce91', decimals:0}
      ]
    });
  }

  _fmtUptime(hoursVal, secsLive) {
    let totalSec = Number.isFinite(Number(secsLive)) ? Number(secsLive) : null;
    if (totalSec === null && Number.isFinite(Number(hoursVal))) totalSec = Math.round(Number(hoursVal) * 3600);
    if (totalSec === null || totalSec < 0) return '—';
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    if (d > 0) return `${d}天 ${h}小时`;
    if (h > 0) return `${h}小时 ${m}分`;
    return `${m} 分钟`;
  }

  _printer() {
    const tab = this._printerTab;
    return `<div class="grid">
      <section class="card span-2">
        <div class="card-head">
          <h2>${icon('printer')}震旦 Aurora AD 220MNW</h2>
          <span id="p-health-badge" class="badge">检测中...</span>
        </div>
        <div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div style="display:flex;align-items:baseline;gap:12px">
            <div id="p-state-big" class="big">--</div>
            <span id="p-dev-sub" class="sub">客厅 · 电视旁</span>
          </div>
          <span id="p-checked-at" class="sub"></span>
        </div>
        <div class="p-bars">
          <div class="p-bar-box">
            <div class="p-bar-top"><span>黑色碳粉剩余</span><b id="p-toner-val">--%</b></div>
            <div class="p-bar-track"><div id="p-toner-bar" class="p-bar-fill" style="width:0%;background:var(--green)"></div></div>
          </div>
          <div class="p-bar-box">
            <div class="p-bar-top"><span>TCP 连接池（防死锁上限 40）</span><b id="p-tcp-val">-- / 40</b></div>
            <div class="p-bar-track"><div id="p-tcp-bar" class="p-bar-fill" style="width:0%;background:var(--blue)"></div></div>
          </div>
        </div>
        <div class="metrics">
          <div class="m-item"><span>当前队列</span><strong id="p-queue-cnt">—</strong></div>
          <div class="m-item"><span>纸盒就绪</span><strong id="p-media-ready">A4</strong></div>
          <div class="m-item"><span>Wi-Fi 信号</span><strong id="p-rssi">—</strong></div>
          <div class="m-item"><span>连续开机</span><strong id="p-uptime">—</strong></div>
        </div>
        <div id="p-alert" class="p-alert">${icon('check-circle-outline')}<span id="p-alert-text">正在获取打印服务实时状态...</span></div>
        <div class="btns">
          <button type="button" class="btn primary" id="p-btn-refresh">${icon('stethoscope')}一键体检刷新</button>
          <button type="button" class="btn" id="p-btn-quick-test">${icon('file-check-outline')}打印测试页</button>
          <a class="btn" href="http://192.168.1.120/index.html" target="_blank" rel="noopener">${icon('open-in-new')}打开 Web 后台</a>
          <button type="button" class="btn" id="p-btn-copy-ipp">${icon('content-copy')}复制 IPP 地址</button>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>${icon('tray-full')}打印队列与端口</h2>
          <span id="p-queue-badge" class="badge">0 项</span>
        </div>
        <div id="p-jobs-list" style="min-height:112px"><div class="sub" style="padding:26px 0;text-align:center">正在读取打印队列...</div></div>
        <div id="p-cancel-all-wrap" style="display:none;margin-top:8px">
          <button type="button" class="btn danger" id="p-btn-cancel-all" style="width:100%;justify-content:center">${icon('cancel')}清空全部打印任务</button>
        </div>
        <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)">
          <div class="sub" style="margin-bottom:8px">服务端口实时连通性</div>
          <div class="p-ports">
            <span class="p-port"><i id="p-dot-ipp" class="p-dot"></i>IPP 631</span>
            <span class="p-port"><i id="p-dot-raw" class="p-dot"></i>RAW 9100</span>
            <span class="p-port"><i id="p-dot-web" class="p-dot"></i>Web 80</span>
          </div>
        </div>
      </section>

      <section class="card span-3">
        <div class="card-head" style="flex-wrap:wrap">
          <h2>${icon('printer-pos')}快捷打印工作台</h2>
          <div class="p-tabs">
            <button type="button" class="p-tab" data-ptab="memo" aria-pressed="${tab==='memo'}">${icon('note-text-outline')}便签 / 清单</button>
            <button type="button" class="p-tab" data-ptab="image" aria-pressed="${tab==='image'}">${icon('image-outline')}图片 / 照片直打</button>
            <button type="button" class="p-tab" data-ptab="test" aria-pressed="${tab==='test'}">${icon('file-document-check-outline')}自检测试页</button>
          </div>
        </div>

        <div class="p-studio">
          <div>
            <div id="p-pane-memo" style="display:${tab==='memo'?'block':'none'}">
              <div class="p-field">
                <label class="p-label" for="p-memo-title">便签标题</label>
                <input id="p-memo-title" class="p-input" type="text" maxlength="60" value="${esc(this._printerMemo.title)}" placeholder="例如：今日待办 / 购物清单 / 快递备注">
              </div>
              <div class="p-field">
                <label class="p-label" for="p-memo-body">打印内容（每行一项，支持中文与自动换行）</label>
                <textarea id="p-memo-body" class="p-textarea" placeholder="输入想打印的便签、提醒、收件信息或清单，每行一条...">${esc(this._printerMemo.body)}</textarea>
              </div>
              <div class="p-opts">
                <label class="p-chip"><input id="p-memo-check" type="checkbox" ${this._printerMemo.checklist?'checked':''}>自动加勾选框 ☐</label>
                <label class="p-chip">字号
                  <select id="p-memo-size">
                    <option value="sm" ${this._printerMemo.fontSize==='sm'?'selected':''}>紧凑</option>
                    <option value="md" ${this._printerMemo.fontSize==='md'?'selected':''}>标准</option>
                    <option value="lg" ${this._printerMemo.fontSize==='lg'?'selected':''}>大号</option>
                  </select>
                </label>
                <label class="p-chip">份数
                  <select id="p-memo-copies">${[1,2,3,4,5].map(n=>`<option value="${n}" ${this._printerMemo.copies===n?'selected':''}>${n} 份</option>`).join('')}</select>
                </label>
                <button type="button" class="btn" id="p-btn-import-todo" style="padding:6px 12px;font-size:12px">${icon('cart-outline')}导入 HA 购物清单</button>
                <button type="button" class="btn" id="p-btn-clear-memo" style="padding:6px 12px;font-size:12px">${icon('eraser')}清空</button>
              </div>
              <div class="btns">
                <button type="button" class="btn primary" id="p-btn-print-memo">${icon('printer')}立即打印便签</button>
              </div>
            </div>

            <div id="p-pane-image" style="display:${tab==='image'?'block':'none'}">
              <input id="p-file-input" type="file" accept="image/*" style="display:none">
              <div id="p-dropzone" class="p-drop">
                ${icon('cloud-upload-outline')}
                <div id="p-drop-label" style="font-size:13.5px;font-weight:500">${this._printerImgName ? esc('已选择：' + this._printerImgName) : '点击选择图片或拖拽到此处'}</div>
                <div class="sub">支持手机相册、截图、文档照片（JPG / PNG / WebP / HEIC），自动转为高清 A4 黑白打印</div>
              </div>
              <div class="p-opts">
                <label class="p-chip">方向
                  <select id="p-img-orient">
                    <option value="auto" ${this._printerPhoto.orient==='auto'?'selected':''}>自动适配</option>
                    <option value="portrait" ${this._printerPhoto.orient==='portrait'?'selected':''}>纵向 A4</option>
                    <option value="landscape" ${this._printerPhoto.orient==='landscape'?'selected':''}>横向旋转</option>
                  </select>
                </label>
                <label class="p-chip">模式
                  <select id="p-img-mode">
                    <option value="doc" ${this._printerPhoto.mode==='doc'?'selected':''}>黑白文档（清晰锐利）</option>
                    <option value="photo" ${this._printerPhoto.mode==='photo'?'selected':''}>照片灰阶（细腻抖动）</option>
                  </select>
                </label>
                <label class="p-chip">份数
                  <select id="p-img-copies">${[1,2,3,4,5].map(n=>`<option value="${n}" ${this._printerPhoto.copies===n?'selected':''}>${n} 份</option>`).join('')}</select>
                </label>
              </div>
              <div class="btns">
                <button type="button" class="btn primary" id="p-btn-print-img" ${this._printerImg?'':'disabled'}>${icon('printer')}立即打印图片</button>
              </div>
            </div>

            <div id="p-pane-test" style="display:${tab==='test'?'block':'none'}">
              <div class="sub" style="line-height:1.7;margin-bottom:14px">
                打印一张紧凑的 <b>A4 自检测试页</b>，包含当前设备状态（固定 IP、MAC、碳粉、TCP 连接数）、10 级灰阶条、细线清晰度标尺和中英文字体样例，适合排查打印质量、换硒鼓或确认网络畅通时使用。
              </div>
              <div class="btns">
                <button type="button" class="btn primary" id="p-btn-print-test">${icon('file-check-outline')}立即打印自检测试页</button>
              </div>
            </div>

            <div id="p-toast" class="p-toast"></div>
          </div>

          <div class="p-preview-wrap">
            <div class="p-paper"><canvas id="p-preview" width="595" height="842"></canvas></div>
            <div class="sub">A4 实时打印预览（600 DPI 黑白激光）</div>
          </div>
        </div>
      </section>

      <section class="card span-2">
        <div class="graph-slot" id="printer-graph-slot"></div>
      </section>

      <section class="card">
        <div class="card-head">
          <h2>${icon('information-outline')}设备与网络档案</h2>
          <span class="badge" style="color:var(--green)">静态 IP 已固定</span>
        </div>
        <div class="row"><div class="row-l"><span>安装位置</span></div><strong class="row-r">客厅（电视旁）</strong></div>
        <div class="row"><div class="row-l"><span>型号 / 固件</span></div><strong class="row-r">AD 220MNW · C.2.0.8</strong></div>
        <div class="row"><div class="row-l"><span>序列号</span></div><strong class="row-r">CH3Y035154</strong></div>
        <div class="row"><div class="row-l"><span>固定 IP</span></div><strong class="row-r">192.168.1.120</strong></div>
        <div class="row"><div class="row-l"><span>MAC 地址</span></div><strong class="row-r">AA-BB-CC-DD-EE-01</strong></div>
        <div class="row"><div class="row-l"><span>无线网络</span></div><strong id="p-wifi-ssid" class="row-r">home123 · 2.4GHz</strong></div>
        <div class="row"><div class="row-l"><span>监控方式</span></div><strong class="row-r">SNMP v2c (UDP 零连接)</strong></div>
        <div class="row"><div class="row-l"><span>自动休眠</span></div><strong class="row-r">60 分钟</strong></div>
      </section>
    </div>`;
  }

  _setPrinterToast(msg, isErr=false) {
    const el = this.shadowRoot.getElementById('p-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = isErr ? 'p-toast err' : 'p-toast';
  }

  _updatePrinterValues() {
    const root = this.shadowRoot;
    if (!root.getElementById('p-state-big')) return;
    const stEnt = this.s('sensor.aurora_printer_status');
    const tonerEnt = this.s('sensor.aurora_printer_toner');
    const devEnt = this.s('sensor.aurora_printer_device_status');
    const tcpEnt = this.s('sensor.aurora_printer_tcp_connections');
    const upEnt = this.s('sensor.aurora_printer_uptime');
    const wanEnt = this.s('sensor.atlas_router_wan');
    const live = this._printerLive;

    const statusText = off(stEnt) ? (live?.ok ? live.state : '离线 / 不可达') : stEnt.state;
    const stateEl = root.getElementById('p-state-big');
    stateEl.textContent = statusText;
    stateEl.style.color = statusText.includes('打印') ? 'var(--blue)' : (statusText.includes('离') || statusText.includes('故') ? 'var(--red)' : '#ecf0ed');

    const toner = off(tonerEnt) ? (live?.toner ?? null) : Number(tonerEnt.state);
    const tonerNum = Number.isFinite(toner) ? Math.max(0, Math.min(100, toner)) : null;
    root.getElementById('p-toner-val').textContent = tonerNum !== null ? `${tonerNum}%` : '--%';
    const tonerBar = root.getElementById('p-toner-bar');
    tonerBar.style.width = `${tonerNum ?? 0}%`;
    tonerBar.style.background = tonerNum === null ? 'var(--muted)' : (tonerNum <= 15 ? 'var(--red)' : (tonerNum <= 30 ? 'var(--amber)' : 'var(--green)'));

    const tcp = off(tcpEnt) ? null : Number(tcpEnt.state);
    const tcpNum = Number.isFinite(tcp) ? Math.max(0, tcp) : null;
    root.getElementById('p-tcp-val').textContent = tcpNum !== null ? `${tcpNum} / 40` : '-- / 40';
    const tcpBar = root.getElementById('p-tcp-bar');
    tcpBar.style.width = `${tcpNum !== null ? Math.min(100, Math.round(tcpNum / 40 * 100)) : 0}%`;
    tcpBar.style.background = tcpNum === null ? 'var(--muted)' : (tcpNum >= 30 ? 'var(--red)' : (tcpNum >= 18 ? 'var(--amber)' : 'var(--blue)'));

    const rssi = wanEnt?.attributes?.printer_rssi;
    const rssiEl = root.getElementById('p-rssi');
    if (Number.isFinite(Number(rssi))) {
      const rv = Number(rssi);
      const q = rv >= -60 ? '优' : (rv >= -72 ? '良' : '弱');
      rssiEl.textContent = `${rv} dBm (${q})`;
      rssiEl.style.color = rv >= -65 ? 'var(--green)' : (rv >= -75 ? 'var(--amber)' : 'var(--red)');
    } else {
      rssiEl.textContent = wanEnt?.attributes?.printer_online === false ? '未连 Wi-Fi' : '—';
      rssiEl.style.color = 'var(--muted)';
    }

    const ssid = wanEnt?.attributes?.printer_ssid;
    const ssidEl = root.getElementById('p-wifi-ssid');
    if (ssidEl && ssid) ssidEl.textContent = `${ssid} · 2.4GHz`;

    root.getElementById('p-uptime').textContent = this._fmtUptime(off(upEnt) ? null : upEnt.state, live?.uptime_seconds);
    root.getElementById('p-dev-sub').textContent = `客厅电视旁 · 硬件：${off(devEnt) ? '—' : devEnt.state}`;

    // Health badge & diagnosis banner
    const badge = root.getElementById('p-health-badge');
    const alertBox = root.getElementById('p-alert');
    const alertText = root.getElementById('p-alert-text');
    let level = live?.health_level || (off(stEnt) ? 'error' : 'ok');
    let msg = live?.health_message || (off(stEnt) ? 'SNMP 无响应，请检查电源或网络' : 'SNMP 在线，点击「一键体检刷新」查看实时端口与队列');
    if (tcpNum !== null && tcpNum >= 30) {
      level = 'error';
      msg = `警告：TCP 连接数已达 ${tcpNum}/40，即将触发打印机连接池死锁，建议稍后断电重启！`;
    } else if (tcpNum !== null && tcpNum >= 18 && level === 'ok') {
      level = 'warn';
      msg = `注意：当前 TCP 连接数 ${tcpNum}/40 偏高，请留意是否存在设备持续占用 631/9100 端口`;
    } else if (tonerNum !== null && tonerNum <= 15 && level === 'ok') {
      level = 'warn';
      msg = `碳粉剩余仅 ${tonerNum}%，建议提前准备震旦 AD 220MNW 备用硒鼓`;
    }
    badge.textContent = level === 'ok' ? '健康就绪' : (level === 'warn' ? '需留意' : '异常告警');
    badge.style.color = level === 'ok' ? 'var(--green)' : (level === 'warn' ? 'var(--amber)' : 'var(--red)');
    alertBox.className = level === 'ok' ? 'p-alert' : (level === 'warn' ? 'p-alert warn' : 'p-alert err');
    alertText.textContent = msg;

    if (live) {
      root.getElementById('p-checked-at').textContent = `体检时间 ${live.checked_at || ''}`;
      root.getElementById('p-queue-cnt').textContent = `${live.queued_jobs ?? 0} 项`;
      root.getElementById('p-media-ready').textContent = live.media_ready || 'A4';
      root.getElementById('p-queue-badge').textContent = `${(live.jobs || []).length} 项`;
      for (const [k, id] of [['ipp','p-dot-ipp'],['raw','p-dot-raw'],['web','p-dot-web']]) {
        const d = root.getElementById(id);
        if (d) d.className = live.ports?.[k] ? 'p-dot ok' : 'p-dot err';
      }
      const listEl = root.getElementById('p-jobs-list');
      const jobs = live.jobs || [];
      if (!jobs.length) {
        listEl.innerHTML = `<div class="sub" style="padding:26px 0;text-align:center">当前无排队任务，随时可打印</div>`;
        root.getElementById('p-cancel-all-wrap').style.display = 'none';
      } else {
        listEl.innerHTML = jobs.map(j => `<div class="p-job">
          <div style="min-width:0"><div class="p-job-name">${esc(j.name)}</div><div class="p-job-sub">#${esc(j.id)} · ${esc(j.state)}${j.user ? ' · ' + esc(j.user) : ''}</div></div>
          <button type="button" class="btn danger" data-pcancel="${esc(j.id)}" style="padding:5px 10px;font-size:12px">取消</button>
        </div>`).join('');
        root.getElementById('p-cancel-all-wrap').style.display = 'block';
      }
    }
  }

  async _fetchPrinterLive(manual=false) {
    if (!this._hass) return;
    this._printerLastFetch = Date.now();
    if (manual) this._setPrinterToast('正在执行实时体检（IPP / RAW / Web / 队列）...');
    try {
      const data = await this._hass.callApi('GET', 'aurora_printer/status');
      this._printerLive = data;
      this._updatePrinterValues();
      if (manual) {
        this._hass.callService('homeassistant', 'update_entity', {
          entity_id: ['sensor.aurora_printer_status','sensor.aurora_printer_toner','sensor.aurora_printer_tcp_connections','sensor.aurora_printer_device_status']
        }).catch(()=>{});
        this._setPrinterToast(`体检完成（${data.checked_at}）：${data.health_message}`, data.health_level === 'error');
      }
    } catch (err) {
      if (manual) this._setPrinterToast(`体检请求失败：${err?.message || err}`, true);
    }
  }

  _bindPrinterStudio() {
    const root = this.shadowRoot;
    const setTab = (tab) => {
      this._printerTab = tab;
      root.querySelectorAll('[data-ptab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ptab === tab)));
      for (const k of ['memo','image','test']) {
        const p = root.getElementById(`p-pane-${k}`);
        if (p) p.style.display = k === tab ? 'block' : 'none';
      }
      this._renderPrinterPreview();
    };
    root.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => setTab(b.dataset.ptab)));

    const titleEl = root.getElementById('p-memo-title');
    const bodyEl = root.getElementById('p-memo-body');
    const checkEl = root.getElementById('p-memo-check');
    const sizeEl = root.getElementById('p-memo-size');
    const mCopiesEl = root.getElementById('p-memo-copies');
    const syncMemo = () => {
      this._printerMemo = {
        title: titleEl.value,
        body: bodyEl.value,
        checklist: checkEl.checked,
        fontSize: sizeEl.value,
        copies: Number(mCopiesEl.value) || 1,
      };
      this._renderPrinterPreview();
    };
    titleEl?.addEventListener('input', syncMemo);
    bodyEl?.addEventListener('input', syncMemo);
    checkEl?.addEventListener('change', syncMemo);
    sizeEl?.addEventListener('change', syncMemo);
    mCopiesEl?.addEventListener('change', syncMemo);

    root.getElementById('p-btn-clear-memo')?.addEventListener('click', () => {
      bodyEl.value = '';
      syncMemo();
    });

    root.getElementById('p-btn-import-todo')?.addEventListener('click', async () => {
      try {
        const res = await this._hass.callWS({
          type: 'call_service',
          domain: 'todo',
          service: 'get_items',
          target: {entity_id: 'todo.shopping_list'},
          service_data: {status: ['needs_action']},
          return_response: true
        });
        const items = res?.response?.['todo.shopping_list']?.items || [];
        if (!items.length) {
          this._setPrinterToast('HA 购物清单目前为空，你可以直接在下方输入内容打印。', false);
          return;
        }
        titleEl.value = '购物清单';
        bodyEl.value = items.map(i => i.summary || '').filter(Boolean).join('\n');
        checkEl.checked = true;
        syncMemo();
        this._setPrinterToast(`已导入 ${items.length} 条购物清单待办，点击「立即打印便签」即可出纸。`);
      } catch (err) {
        this._setPrinterToast(`读取购物清单失败：${err?.message || err}`, true);
      }
    });

    // Image picker & dropzone
    const fileInput = root.getElementById('p-file-input');
    const drop = root.getElementById('p-dropzone');
    const loadFile = (file) => {
      if (!file || !file.type.startsWith('image/')) {
        this._setPrinterToast('请选择有效的图片文件（JPG / PNG / WebP / HEIC）', true);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          this._printerImg = img;
          this._printerImgName = file.name;
          const lbl = root.getElementById('p-drop-label');
          if (lbl) lbl.textContent = `已选择：${file.name} (${img.naturalWidth}×${img.naturalHeight})`;
          const btn = root.getElementById('p-btn-print-img');
          if (btn) btn.disabled = false;
          this._renderPrinterPreview();
          this._setPrinterToast('图片已载入并生成 A4 预览，点击「立即打印图片」即可打印。');
        };
        img.onerror = () => this._setPrinterToast('图片解析失败，请更换其他图片重试。', true);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    drop?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', () => { if (fileInput.files?.[0]) loadFile(fileInput.files[0]); });
    drop?.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('drag'); });
    drop?.addEventListener('dragleave', () => drop.classList.remove('drag'));
    drop?.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('drag'); if (e.dataTransfer?.files?.[0]) loadFile(e.dataTransfer.files[0]); });

    const orientEl = root.getElementById('p-img-orient');
    const modeEl = root.getElementById('p-img-mode');
    const iCopiesEl = root.getElementById('p-img-copies');
    const syncPhoto = () => {
      this._printerPhoto = {orient: orientEl.value, mode: modeEl.value, copies: Number(iCopiesEl.value) || 1};
      this._renderPrinterPreview();
    };
    orientEl?.addEventListener('change', syncPhoto);
    modeEl?.addEventListener('change', syncPhoto);
    iCopiesEl?.addEventListener('change', syncPhoto);

    // Action buttons
    root.getElementById('p-btn-refresh')?.addEventListener('click', () => this._fetchPrinterLive(true));
    root.getElementById('p-btn-copy-ipp')?.addEventListener('click', async () => {
      const uri = 'ipp://192.168.1.120:631/ipp/print';
      try {
        await navigator.clipboard.writeText(uri);
        this._setPrinterToast(`已复制 IPP 地址：${uri}`);
      } catch (_) {
        this._setPrinterToast(`IPP 地址：${uri}`);
      }
    });
    root.getElementById('p-btn-quick-test')?.addEventListener('click', () => {
      setTab('test');
      this._submitPrinterCanvas('test');
    });
    root.getElementById('p-btn-print-memo')?.addEventListener('click', () => this._submitPrinterCanvas('memo'));
    root.getElementById('p-btn-print-img')?.addEventListener('click', () => this._submitPrinterCanvas('image'));
    root.getElementById('p-btn-print-test')?.addEventListener('click', () => this._submitPrinterCanvas('test'));

    // Queue cancel delegation
    root.getElementById('p-jobs-list')?.addEventListener('click', async e => {
      const btn = e.target.closest('[data-pcancel]');
      if (!btn) return;
      const jid = Number(btn.dataset.pcancel);
      this._setPrinterToast(`正在取消任务 #${jid}...`);
      try {
        await this._hass.callApi('POST', 'aurora_printer/cancel', {job_id: jid});
        this._setPrinterToast(`已发送取消任务 #${jid} 指令`);
        setTimeout(() => this._fetchPrinterLive(false), 1200);
      } catch (err) {
        this._setPrinterToast(`取消任务失败：${err?.message || err}`, true);
      }
    });
    root.getElementById('p-btn-cancel-all')?.addEventListener('click', async () => {
      this._setPrinterToast('正在清空全部排队任务...');
      try {
        const res = await this._hass.callApi('POST', 'aurora_printer/cancel', {all: true});
        this._setPrinterToast(`已取消 ${(res.cancelled || []).length} 个任务`);
        setTimeout(() => this._fetchPrinterLive(false), 1200);
      } catch (err) {
        this._setPrinterToast(`清空失败：${err?.message || err}`, true);
      }
    });
  }

  _drawA4Page(canvas, kind) {
    const W = canvas.width, H = canvas.height;
    const S = W / 595; // scale factor relative to 595x842 preview
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#111111';
    ctx.strokeStyle = '#111111';

    const nowStr = new Intl.DateTimeFormat('zh-CN', {year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hour12:false}).format(new Date());
    const fontFamily = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei",-apple-system,sans-serif';

    const wrapText = (text, maxW) => {
      const lines = [];
      for (const para of String(text || '').split('\n')) {
        if (!para) { lines.push(''); continue; }
        let line = '';
        for (const ch of para) {
          const test = line + ch;
          if (ctx.measureText(test).width > maxW && line) {
            lines.push(line);
            line = ch;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
      }
      return lines;
    };

    if (kind === 'memo') {
      const padX = 48 * S, padTop = 52 * S;
      const title = (this._printerMemo.title || '家庭便签').trim();
      const body = this._printerMemo.body || '';
      ctx.font = `700 ${26 * S}px ${fontFamily}`;
      ctx.fillText(title, padX, padTop + 22 * S);
      ctx.font = `400 ${11 * S}px ${fontFamily}`;
      ctx.fillStyle = '#555555';
      ctx.fillText(nowStr, W - padX - ctx.measureText(nowStr).width, padTop + 20 * S);
      ctx.fillStyle = '#111111';
      ctx.fillRect(padX, padTop + 36 * S, W - padX * 2, 2.2 * S);

      const fsMap = {sm: 13.5, md: 16.5, lg: 21};
      const fs = (fsMap[this._printerMemo.fontSize] || 16.5) * S;
      const lh = fs * 1.68;
      ctx.font = `400 ${fs}px ${fontFamily}`;
      let y = padTop + 72 * S;
      const maxY = H - 56 * S;

      if (!body.trim()) {
        ctx.fillStyle = '#999999';
        ctx.fillText('（在左侧输入内容即可实时预览 A4 排版）', padX, y);
      } else if (this._printerMemo.checklist) {
        const boxSz = fs * 0.88;
        const items = body.split('\n').map(l => l.replace(/^\s*(?:[-*•]|\[[\sxX]?\]|☐|☑)\s*/, '').trim()).filter(Boolean);
        for (const item of items) {
          if (y > maxY) break;
          ctx.strokeStyle = '#222222';
          ctx.lineWidth = 1.6 * S;
          ctx.strokeRect(padX, y - boxSz + 2 * S, boxSz, boxSz);
          const wrapped = wrapText(item, W - padX * 2 - boxSz - 14 * S);
          for (const wl of wrapped) {
            if (y > maxY) break;
            ctx.fillStyle = '#111111';
            ctx.fillText(wl, padX + boxSz + 12 * S, y);
            y += lh;
          }
          ctx.strokeStyle = '#e2e2e2';
          ctx.lineWidth = 0.8 * S;
          ctx.beginPath();
          ctx.moveTo(padX, y - lh * 0.32);
          ctx.lineTo(W - padX, y - lh * 0.32);
          ctx.stroke();
          y += 4 * S;
        }
      } else {
        const wrapped = wrapText(body, W - padX * 2);
        for (const wl of wrapped) {
          if (y > maxY) break;
          ctx.fillText(wl, padX, y);
          y += lh;
        }
      }
      ctx.fillStyle = '#777777';
      ctx.font = `400 ${9.5 * S}px ${fontFamily}`;
      ctx.fillText('Aurora AD 220MNW · Home Atlas 快捷便签', padX, H - 28 * S);
      return;
    }

    if (kind === 'image') {
      const img = this._printerImg;
      if (!img) {
        ctx.fillStyle = '#888888';
        ctx.font = `500 ${15 * S}px ${fontFamily}`;
        const t = '请先在左侧选择图片';
        ctx.fillText(t, (W - ctx.measureText(t).width) / 2, H / 2);
        return;
      }
      const margin = 24 * S;
      const bw = W - margin * 2, bh = H - margin * 2;
      const orient = this._printerPhoto.orient;
      const rotate = orient === 'landscape' || (orient === 'auto' && img.naturalWidth > img.naturalHeight * 1.15);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      if (rotate) ctx.rotate(Math.PI / 2);
      const availW = rotate ? bh : bw;
      const availH = rotate ? bw : bh;
      const scale = Math.min(availW / img.naturalWidth, availH / img.naturalHeight);
      const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
      ctx.filter = this._printerPhoto.mode === 'doc' ? 'grayscale(100%) contrast(130%) brightness(106%)' : 'grayscale(100%) contrast(108%)';
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
      return;
    }

    // kind === 'test': compact diagnostic test page
    const padX = 46 * S, padTop = 48 * S;
    ctx.font = `700 ${24 * S}px ${fontFamily}`;
    ctx.fillText('震旦 AD 220MNW 自检测试页', padX, padTop + 20 * S);
    ctx.font = `400 ${11 * S}px ${fontFamily}`;
    ctx.fillStyle = '#444444';
    ctx.fillText(`打印时间：${nowStr}  ·  来源：Home Assistant`, padX, padTop + 42 * S);
    ctx.fillStyle = '#111111';
    ctx.fillRect(padX, padTop + 54 * S, W - padX * 2, 2.5 * S);

    const toner = this.s('sensor.aurora_printer_toner')?.state ?? '—';
    const tcp = this.s('sensor.aurora_printer_tcp_connections')?.state ?? '—';
    const rssi = this.s('sensor.atlas_router_wan')?.attributes?.printer_rssi;
    const rows = [
      ['设备型号', '震旦 Aurora AD 220MNW (固件 C.2.0.8 · SN CH3Y035154)'],
      ['网络地址', '192.168.1.120（路由器 DHCP 永久固定） · MAC AA-BB-CC-DD-EE-01'],
      ['实时状态', `碳粉剩余 ${toner}% · TCP 连接数 ${tcp}/40 · Wi-Fi ${rssi ?? '—'} dBm`],
      ['打印协议', 'IPP 2.0 / Apple AirPrint URF (600 DPI 黑白激光 · A4)'],
    ];
    let y = padTop + 88 * S;
    ctx.font = `400 ${12.5 * S}px ${fontFamily}`;
    for (const [k, v] of rows) {
      ctx.fillStyle = '#555555';
      ctx.fillText(k, padX, y);
      ctx.fillStyle = '#111111';
      ctx.fillText(v, padX + 82 * S, y);
      y += 26 * S;
    }

    // 10-step grayscale ramp
    y += 16 * S;
    ctx.font = `600 ${13 * S}px ${fontFamily}`;
    ctx.fillText('灰阶与碳粉均匀度测试（0% → 100%）', padX, y);
    y += 14 * S;
    const barW = (W - padX * 2) / 10;
    for (let i = 0; i < 10; i++) {
      const g = Math.round(255 - (i / 9) * 255);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(padX + i * barW, y, barW, 44 * S);
      ctx.strokeStyle = '#333333';
      ctx.lineWidth = 0.7 * S;
      ctx.strokeRect(padX + i * barW, y, barW, 44 * S);
    }
    y += 74 * S;

    // Sharpness & line test
    ctx.fillStyle = '#111111';
    ctx.font = `600 ${13 * S}px ${fontFamily}`;
    ctx.fillText('字体清晰度与细线测试', padX, y);
    y += 24 * S;
    for (const sz of [9, 11, 14, 18]) {
      ctx.font = `400 ${sz * S}px ${fontFamily}`;
      ctx.fillText(`${sz}pt 中文清晰度测试：客厅打印机工作正常 ABCDEFG 0123456789`, padX, y);
      y += (sz + 12) * S;
    }
    y += 10 * S;
    for (let i = 0; i < 5; i++) {
      ctx.lineWidth = (0.5 + i * 0.6) * S;
      ctx.beginPath();
      ctx.moveTo(padX, y + i * 12 * S);
      ctx.lineTo(W - padX, y + i * 12 * S);
      ctx.stroke();
    }
    // Corner alignment marks
    ctx.lineWidth = 1 * S;
    const mk = 16 * S, m = 20 * S;
    for (const [cx, cy, dx, dy] of [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * mk); ctx.lineTo(cx, cy); ctx.lineTo(cx + dx * mk, cy);
      ctx.stroke();
    }
  }

  _renderPrinterPreview() {
    const cv = this.shadowRoot.getElementById('p-preview');
    if (!cv) return;
    this._drawA4Page(cv, this._printerTab);
  }

  async _submitPrinterCanvas(kind) {
    if (this._printerBusy) return;
    if (kind === 'memo' && !this._printerMemo.body.trim()) {
      this._setPrinterToast('请先输入要打印的便签内容', true);
      return;
    }
    if (kind === 'image' && !this._printerImg) {
      this._setPrinterToast('请先选择一张图片', true);
      return;
    }
    this._printerBusy = true;
    this._setPrinterToast('正在渲染高清 300DPI A4 页面并发送到打印机...');
    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = 2480;
      offscreen.height = 3508;
      this._drawA4Page(offscreen, kind);
      const dataUrl = offscreen.toDataURL('image/png');
      const jobName = kind === 'memo'
        ? (this._printerMemo.title || 'HA 便签')
        : (kind === 'image' ? (this._printerImgName || 'HA 图片打印') : 'HA 自检测试页');
      const copies = kind === 'memo' ? this._printerMemo.copies : (kind === 'image' ? this._printerPhoto.copies : 1);
      const mode = kind === 'image' ? this._printerPhoto.mode : 'doc';
      const res = await this._hass.callApi('POST', 'aurora_printer/print', {
        image_base64: dataUrl,
        job_name: jobName,
        copies,
        mode,
      });
      if (res?.ok) {
        this._setPrinterToast(`已发送打印任务${res.job_id ? ' #' + res.job_id : ''}（${copies} 份，${Math.round((res.urf_bytes || 0)/1024)} KB）！`);
        setTimeout(() => this._fetchPrinterLive(false), 1500);
      } else {
        this._setPrinterToast(`打印提交失败：${res?.error || 'IPP 状态码 ' + res?.status_code}`, true);
      }
    } catch (err) {
      this._setPrinterToast(`发送失败：${err?.message || err}`, true);
    } finally {
      this._printerBusy = false;
    }
  }

}

if (!customElements.get('atlas-subpage-card')) customElements.define('atlas-subpage-card', AtlasSubpageCard);

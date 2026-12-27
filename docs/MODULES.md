# Module Reuse & Customization Guide

**English** | [简体中文](MODULES.zh-CN.md) | [← Back to README](../README.md) | [← Deployment Guide](DEPLOYMENT.md)

Every module in **Home Atlas** is designed so you can lift it out and adapt it to your own Home Assistant setup without adopting the entire repository. Below is the technical anatomy and customization recipe for each of the 8 modules.

---

## 1. Home Atlas 3D Floorplan & Light Field

<p align="center">
  <img src="images/floorplan-home.png" alt="Home Atlas 3D Floorplan Dashboard" width="780" />
</p>

**Files**:
- `homeassistant/www/floorplan/home-1507x1044.png`
- `homeassistant/www/home-atlas/floorplan/home-floorplan.js`
- `homeassistant/www/home-atlas/floorplan/light-field.mjs`
- `homeassistant/www/home-atlas/floorplan/lighting-state.mjs`
- `homeassistant/www/home-atlas/device-bindings.mjs`

**How It Works**:
- Renders a responsive dark-glass layout (desktop 3-column / tablet fit / mobile stack) around an SVG-wrapped floorplan image.
- `light-field.mjs` dynamically overlays warm/RGB room glows on top of the base floorplan based on each room's live `brightness` and `rgb_color` attributes.
- `device-bindings.mjs` resolves devices gracefully: if an explicit entity ID doesn't exist, it falls back to matching by Home Assistant `platform` + regex (e.g., `braviatv`, `roborock`, `onvif`) and dynamically discovers State Grid meter sensors by `account_suffix`.
- Clicking a room or pin opens a contextual right-hand control rail with toggle switches, brightness/color-temp sliders, preset scenes, countdown timers, and daily schedules.

**How to Reuse for Your Own Home**:
1. Replace `/config/www/floorplan/home-1507x1044.png` with your own top-down render (update `.scene { aspect-ratio: ... }` in `home-floorplan.js` to match your image dimensions).
2. Update `DEFAULT_CURTAINS` (around line 90 of `home-floorplan.js`) and the room/light definitions with your own entity IDs and `[x%, y%]` pin coordinates.
3. Update `legacyDevices` and regex `profiles` in `device-bindings.mjs` if you have a different TV, robot vacuum, or IP camera.

---

## 2. Unified Subpage Engine & Energy Ledger

<p align="center">
  <img src="images/energy-dashboard.png" alt="Energy Subpage Dashboard" width="780" />
</p>

**Files**:
- `homeassistant/www/home-atlas/subpage-card.js`
- `homeassistant/www/home-atlas/energy-view.js` & `energy-model.js`
- `homeassistant/www/home-atlas/grid-bills-model.js`
- `homeassistant/www/home-atlas/charging-model.js`
- `homeassistant/www/home-atlas/environment-history.js`
- `homeassistant/www/home-atlas/energy/ledger.example.json`

**How It Works**:
- A single Lovelace card (`custom:atlas-subpage-card`) takes a `page` config key (`weather`, `vacuum`, `security`, `energy`, `mining`, `network`, `printer`) so all subpages share one consistent visual design language and back-navigation chrome.
- `energy-model.js` and `grid-bills-model.js` combine live utility meter sensors with an optional local JSON ledger (`/local/home-atlas/energy/ledger.json`) to visualize daily usage, monthly bills, and tiered residential electricity thresholds.
- `charging-model.js` calculates EV charging costs using peak/valley Time-of-Use (TOU) tariff windows.

**How to Reuse**:
- To adapt TOU electricity rates for your region, edit the rate constants and peak/valley hour ranges at the top of `charging-model.js` and `grid-bills-model.js`.
- Copy `energy/ledger.example.json` to `energy/ledger.json` and populate your own historical bills if you want long-term monthly charts beyond HA's short-term recorder retention.

---

## 3. Tesla Cockpit & Zero-Dependency PostgreSQL Exporter

<p align="center">
  <img src="images/tesla-cockpit.png" alt="Tesla Vehicle Cockpit" width="780" />
</p>

**Files**:
- `homeassistant/teslamate_mqtt.yaml`
- `homeassistant/export_teslamate.py`
- `homeassistant/custom_components/atlas_vehicle_archive/`
- `homeassistant/www/home-atlas/vehicle-card.js` & `homeassistant/www/home-atlas/vehicle/*`
- `homeassistant/scripts/create_grafana_cockpit.py`

**Architectural Highlights**:
- **Live + Historical Split**: Real-time state (battery %, rated range, charging kW/A, TPMS tire pressures, door/frunk/trunk lock states) comes from `teslamate_mqtt.yaml`, while historical drives, charges, and battery degradation stats are exported every 5 minutes by `export_teslamate.py`.
- **Pure-Stdlib PostgreSQL Client (`_MiniPG`)**: Because Home Assistant OS does not bundle `psycopg2`, `export_teslamate.py` implements the PostgreSQL v3 wire protocol (including `SCRAM-SHA-256` and `MD5` auth) using only Python's standard library (`socket`, `struct`, `hashlib`, `hmac`). Zero pip installs required!
- **Private Authenticated Delivery**: The exported JSON is saved outside `/config/www/` (at `/config/.cache/home_atlas/teslamate_data.json`) so unauthenticated users can never download your GPS history. `custom_components/atlas_vehicle_archive` serves it strictly to logged-in HA users at `/api/atlas_vehicle_archive/history` with `Cache-Control: private, no-store`.
- **China Map Offset (`WGS-84 → GCJ-02`)**: Both `export_teslamate.py` and `create_grafana_cockpit.py` convert raw GPS coordinates from WGS-84 to GCJ-02 so routes align accurately on Amap (高德地图), with local JSON caching (`teslamate_geo_cache.json`) to minimize reverse-geocoding API calls.

**How to Reuse**:
1. Point `teslamate_mqtt.yaml` at your car ID (default `teslamate/cars/1/...`).
2. Configure `TESLAMATE_PG_HOST`, `TESLAMATE_PG_PASS`, `AMAP_WEB_KEY`, and optionally `AMAP_STRIP_PREFIXES` for `export_teslamate.py`.
3. Add `atlas_vehicle_archive:` to `configuration.yaml` and register `/local/home-atlas/vehicle-card.js`.

---

## 4. Smart Lighting Reliability Stack

<p align="center">
  <img src="images/lighting-control-panel.png" alt="Home Atlas Dual-Bulb Lighting Control Panel" width="760" />
</p>

**Files**:
- `patches/localtuya-5.2.3-fixes.patch`
- `homeassistant/automations.yaml` (`cw_lamp_power_restore_read_mode`, `cw_night_phone_idle_auto_off`, `cw_lamp_{1,2}_timer_and_schedule`)
- `homeassistant/scripts.yaml` (`cw_lamp_fade_sleep`, `cw_lamp_sleep_auto_fade`)
- `homeassistant/helpers.yaml.example`

### A. What `localtuya-5.2.3-fixes.patch` Fixes (4 Root Causes)

On Tuya protocol `3.1` RGBCW bulbs (`DP < 20`, 14-char `RRGGBBHHHHSSVV` encoding), stock LocalTuya `5.2.3` suffers from severe instability when controlled via Home Assistant Groups or Apple HomeKit sliders:

| # | Target File | Root Cause in Stock 5.2.3 | Fix Applied |
| :---: | --- | --- | --- |
| 1 | `light.py` | Switching between white and color modes sent conflicting DPS in the same payload, lacked native `color_temp_kelvin` properties, and crashed on `None` brightness/color_temp before first status sync. | Rewrote `async_turn_on` mode routing cleanly (white vs. HS color vs. effect), added `color_temp_kelvin` / `min_color_temp_kelvin` / `max_color_temp_kelvin`, added `None` guards and Tuya 3.1 `DP < 20` fallback encoding. |
| 2 | `pytuya/__init__.py` | Rapid slider drags from Apple Home sent concurrent `exchange()` calls over one TCP socket, causing `seqno` collisions and `TimeoutError`. | Added an `asyncio.Lock` serializing `TuyaProtocol.exchange()`. |
| 3 | `pytuya/__init__.py` | Periodic heartbeats collided with active commands and tore down the TCP connection on a single missed heartbeat, triggering `No Response` in Apple Home. | Skips heartbeat when an exchange is in flight and tolerates transient hiccups (disconnects only after 3 consecutive missed heartbeats). |
| 4 | `common.py` & `pytuya/__init__.py` | When a socket dropped, pending `wait_for` calls hung until full timeout and commands were silently lost, causing dual-bulb desync. | `connection_lost` immediately cancels pending futures; `set_dp` / `set_dps` automatically reconnects and retries once on transient disconnects. |

### B. Power-Restore Default Reading Mode (`cw_lamp_power_restore_read_mode`)

- **Trigger**: `unavailable → on` on each smart bulb (`mode: parallel`, `max: 4`).
- **Why this trigger matters**:
  - Cutting power at a traditional wall switch and turning it back on transitions the bulb `unavailable → on` → after a `500ms` settle delay, HA verifies it is still `on` and sets `color_temp_kelvin: 4500` + `brightness_pct: 85` (focused reading light).
  - If a bulb was turned off in software and briefly loses Wi-Fi then reconnects, its transition is `unavailable → off` — so it **never falsely turns on in the middle of the night**.

### C. Night Phone-Idle Auto Fade-Off (`cw_night_phone_idle_auto_off` + `cw_lamp_sleep_auto_fade`)

- Between `22:30` and `06:00`, if you are home, your phone is connected to Wi-Fi, and phone traffic has stayed idle for `15 minutes`, the script smoothly dims active bedroom bulbs to off in 12 steps over 1 minute.
- **Safety UX**: At every 5-second step, if you pick up your phone and Wi-Fi traffic resumes (`binary_sensor.owner_phone_wi_fi_huo_yue == 'on'`), the script immediately restores the original brightness and aborts turning off!

---

## 5. ESPHome Dooya Curtain UART Controller

**Files**:
- `esphome/dooya-curtains/dooya-01.yaml` (static IP example)
- `esphome/dooya-curtains/dooya-02.yaml` & `dooya-03.yaml` (DHCP examples)
- `esphome/dooya-curtains/secrets.yaml.example`

**Protocol Details** (`9600 8N1`, TX on `GPIO5`):

| Action | Hex Frame | Notes |
| --- | --- | --- |
| Open (`100%`) | `55 00 00 03 02 04 64 B2 E1` | Position command (`0x64` = 100) |
| Close (`0%`) | `55 00 00 03 02 04 00 59 E0` | Position command (`0x00` = 0) |
| Stop | `55 00 00 03 01 03 12 9C` | Immediate motor stop |
| Set Position (`0–100%`) | `55 00 00 03 02 04 <pct> <crc_hi> <crc_lo>` | Computed dynamically in ESPHome lambda |

**CRC-16 Algorithm**:
- Initial value: `0x1804`
- Reflected polynomial: `0xA001` (bit-by-bit LSB-first XOR over the 7-byte payload)
- Appended big-endian (`crc >> 8`, `crc & 0xFF`)

**Adding More Curtains**: Copy `dooya-02.yaml`, change `esphome.name`, `friendly_name`, and `cover.name`, and flash onto another ESP32-C3 board.

---

## 6. TP-Link Router WAN & Phone Idle Presence Detector

<p align="center">
  <img src="images/network-monitor.png" alt="Network & WAN Monitor" width="780" />
</p>

**Files**:
- `homeassistant/atlas_wan.py`
- `homeassistant/atlas_wan.yaml`
- `homeassistant/atlas_wan_templates.yaml`
- `homeassistant/atlas_wan_credentials.json.example`

**How It Works**:
- Uses TP-Link's local JSON API (`get_encrypt_info` → MD5 challenge login → `stok` session cached at `/config/.cache/atlas_wan_session.json` with `fcntl` file lock to avoid concurrent login storms).
- Queries `wan_status` (real-time download/upload kB/s) and `hosts_info` (per-MAC live traffic + printer Wi-Fi RSSI/SSID).
- Marks the target phone as **active** whenever `up_speed + down_speed >= 2560 B/s` (`2.5 KB/s`), and tracks exact `phone_idle_minutes` in `/config/.cache/atlas_phone_idle.json`.

**Customization via Environment Variables** (no code edits required):
- `ATLAS_ROUTER_URL` (default `http://192.168.1.1/`)
- `ATLAS_ROUTER_CREDENTIALS` (default `/config/.storage/atlas_wan_credentials.json`)
- `ATLAS_PHONE_MAC` (uppercase hex without colons/hyphens, e.g., `AABBCCDDEEFF`)
- `ATLAS_PRINTER_MAC` (uppercase hex without colons/hyphens, e.g., `AABBCCDDEE01`)
- `ATLAS_PHONE_ACTIVE_BPS` (default `2560`)

---

## 7. Aurora AD 220MNW IPP/SNMP Printer Bridge

<p align="center">
  <img src="images/printer-workbench.png" alt="Aurora IPP/SNMP Printer Workbench" width="780" />
</p>

**Files**:
- `homeassistant/custom_components/aurora_printer/`
- `homeassistant/configuration.yaml` (SNMP sensor block)

**Capabilities**:
- **Authenticated HTTP API** (`requires_auth = True`):
  - `GET /api/aurora_printer/status` — Queries IPP (`631`) for printer state, human-readable alerts (`media-empty`, `media-jam`, `toner-low`, etc.), and active job list.
  - `POST /api/aurora_printer/print` — Accepts an uploaded image (up to 15 MB), converts/scales it via Pillow into **600 DPI A4 Apple URF (`4960x7015`)** with PackBits RLE compression, and submits it directly to `ipp://<PRINTER_HOST>:631/ipp/print` (no CUPS server needed!).
  - `POST /api/aurora_printer/cancel` — Cancels a queued/active IPP job.
- **SNMP v2c Sensors** (`configuration.yaml`): Monitors toner remaining (`1.3.6.1.2.1.43.11.1.1.9.1.1`), printer state, hardware alert status, TCP connections, and uptime.

**How to Reuse**: Update `PRINTER_HOST` in `custom_components/aurora_printer/__init__.py` and `host:` in the SNMP sensors block. Works with Aurora AD 220MNW and many AirPrint/URF-capable IPP laser printers.

---

## 8. FRP over WSS Watchdog

**Files**:
- `frp/ensure_frpc.sh`
- `frp/frpc.toml.example`
- `homeassistant/automations.yaml` (`ha_frpc_example_watchdog`)

**How It Works**:
- Computes `sha256sum` of `/config/frp/frpc.toml` and compares it against `/config/frp/.frpc.toml.sha256`.
- If `frpc` is already running and the config hash is unchanged, exits immediately (`0` overhead).
- If `frpc` crashed **or** you edited `frpc.toml`, kills the stale process, updates the saved hash, and launches `frpc` detached via `nohup`.
- Triggered automatically on Home Assistant startup and every 5 minutes via `time_pattern`.

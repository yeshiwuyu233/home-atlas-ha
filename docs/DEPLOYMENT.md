# Deployment & Adaptation Guide

**English** | [简体中文](DEPLOYMENT.zh-CN.md) | [← Back to README](../README.md) | [Module Reuse Guide →](MODULES.md)

This guide walks you through deploying **Home Atlas** on a Home Assistant OS (or Container/Supervised) instance, whether you want the full stack or only selected modules.

---

## 1. Prerequisites

| Component | Required For | Notes |
| --- | --- | --- |
| **Home Assistant** (2025.x / 2026.x+) | Core | Tested on Home Assistant OS |
| **HACS** (`button-card`, `lovelace-mushroom`) | Full 12-view dashboard (`my-home.lovelace.json`) | Not required if you only use `custom:home-floorplan` or `custom:atlas-vehicle-card` |
| **LocalTuya `5.2.3`** | LocalTuya patch (`patches/localtuya-5.2.3-fixes.patch`) | Optional — only if you use LocalTuya for Tuya 3.1 RGBCW bulbs |
| **ESPHome** (2025.x+) | Dooya curtain nodes (`esphome/dooya-curtains/`) | Optional — uses ESP32-C3 + ESP-IDF |
| **TeslaMate** (MQTT + PostgreSQL) | Vehicle cockpit (`vehicle-card.js`, `export_teslamate.py`) | Optional |
| **Grafana + Postgres DS** | Grafana cockpit script (`create_grafana_cockpit.py`) | Optional |
| **VPS running `frps`** | Remote access via FRP over WSS (`frp/`) | Optional |

---

## 2. Step-by-Step File Installation

### Step 2.1 — Copy Core Files to `/config`

Choose either the full copy or only the directories for the modules you want:

```bash
# Core YAML (review before overwriting your own configuration.yaml!)
cp homeassistant/automations.yaml /config/automations.yaml
cp homeassistant/scripts.yaml /config/scripts.yaml
cp homeassistant/themes/home_atlas.yaml /config/themes/home_atlas.yaml

# Optional YAML includes
cp homeassistant/atlas_wan.py /config/atlas_wan.py
cp homeassistant/atlas_wan.yaml /config/atlas_wan.yaml
cp homeassistant/atlas_wan_templates.yaml /config/atlas_wan_templates.yaml
cp homeassistant/teslamate_mqtt.yaml /config/teslamate_mqtt.yaml
cp homeassistant/export_teslamate.py /config/export_teslamate.py

# Custom integrations
cp -r homeassistant/custom_components/atlas_vehicle_archive /config/custom_components/
cp -r homeassistant/custom_components/aurora_printer /config/custom_components/

# Frontend cards & base floorplan image
cp -r homeassistant/www/floorplan /config/www/
cp -r homeassistant/www/home-atlas /config/www/
```

Merge the relevant sections of `homeassistant/configuration.yaml` into your existing `/config/configuration.yaml` (remove the `rest:` mining block or `sensor: - platform: snmp` printer block if you don't own those devices).

### Step 2.2 — Create Secrets, Credentials & Helpers

1. **HA Secrets**:
   ```bash
   cp homeassistant/secrets.yaml.example /config/secrets.yaml
   ```
2. **Router Credentials** (if using `atlas_wan.py`):
   ```bash
   cp homeassistant/atlas_wan_credentials.json.example /config/.storage/atlas_wan_credentials.json
   ```
   Edit `/config/.storage/atlas_wan_credentials.json` with your TP-Link router admin username/password.
3. **Helpers** (required for lighting countdown timers, schedules, and night phone-idle auto-off):
   - Either copy `homeassistant/helpers.yaml.example` into `/config/packages/home_atlas_helpers.yaml` (and enable `homeassistant: { packages: !include_dir_named packages }` in `configuration.yaml`),
   - Or create the same entities via **Settings → Devices & Services → Helpers**.
4. **Electricity Ledger** (if using the Energy subpage):
   ```bash
   cp homeassistant/www/home-atlas/energy/ledger.example.json /config/www/home-atlas/energy/ledger.json
   ```
5. **TeslaMate Exporter Environment Variables** (if using `export_teslamate.py`):
   Set `TESLAMATE_PG_HOST`, `TESLAMATE_PG_PASS`, `AMAP_WEB_KEY`, and optionally `AMAP_STRIP_PREFIXES` (comma-separated province/city prefixes to shorten address labels) inside your `shell_command.export_teslamate` wrapper or environment.

---

## 3. Placeholder Replacement Table

Before restarting Home Assistant, search the copied files for these sanitized placeholders and replace them with your real local values:

| Placeholder | Meaning | Files Where It Appears |
| --- | --- | --- |
| `192.168.1.1` | Router gateway IP | `atlas_wan.py`, `esphome/dooya-curtains/dooya-01.yaml` |
| `192.168.1.14` | Local GPU/mining rig REST API IP | `homeassistant/configuration.yaml` |
| `192.168.1.25` | Home Assistant / Grafana MCP host IP | `homeassistant/scripts/create_grafana_cockpit.py` |
| `192.168.1.120` | Aurora printer LAN IP | `homeassistant/configuration.yaml`, `custom_components/aurora_printer/__init__.py` |
| `192.168.1.220` | Static IP for Dooya Curtain 01 | `esphome/dooya-curtains/dooya-01.yaml` |
| `AABBCCDDEEFF` / `AA-BB-CC-DD-EE-FF` | Target phone Wi-Fi MAC address | `atlas_wan.py`, `automations.yaml` |
| `AABBCCDDEE01` | Printer Wi-Fi MAC address | `atlas_wan.py` |
| `person.owner` | Primary household person entity | `automations.yaml`, `my-home.lovelace.json` |
| `light.zhi_neng_cai_deng_2`, `light.zhi_neng_cai_deng_3` | Secondary bedroom dual smart bulbs | `automations.yaml`, `scripts.yaml`, `www/home-atlas/floorplan/home-floorplan.js` |
| `cover.dooya_curtain_0{1,2,3}_*` | Dooya curtain cover entities | `www/home-atlas/floorplan/home-floorplan.js`, `my-home.lovelace.json` |
| `0001` / `0002` | State Grid residential & EV charger meter suffixes | `www/home-atlas/subpage-card.js`, `vehicle/charging-view.js`, `device-bindings.mjs` |
| `ha.example.com` | Public domain for FRP reverse proxy | `automations.yaml` |
| `YOUR_POSTGRES_PASSWORD` / `YOUR_AMAP_WEB_KEY` | TeslaMate DB password & Amap Web Service key | `export_teslamate.py` (or pass via env vars) |

> **Tip**: Run a quick grep across your copied `/config` directory to make sure no `YOUR_*` or `AABBCCDDEE` placeholders remain:
> ```bash
> grep -rnE "YOUR_|AABBCCDDEE|192\.168\.1\.|ha\.example\.com" /config/configuration.yaml /config/automations.yaml /config/atlas_wan.py /config/export_teslamate.py
> ```

---

## 4. Register Frontend Resources & Import the Dashboard

### Step 4.1 — Add JavaScript Modules

In Home Assistant, open **Settings → Dashboards → (⋮ top-right) → Resources → Add Resource** and add:

1. `/local/home-atlas/floorplan/home-floorplan.js` — **JavaScript Module**
2. `/local/home-atlas/subpage-card.js` — **JavaScript Module**
3. `/local/home-atlas/vehicle-card.js` — **JavaScript Module**

*(When editing JS files later, append a cache-busting query string like `?v=2` or hard-reload your browser.)*

### Step 4.2 — Enable the `home_atlas` Theme

1. Verify `frontend: { themes: !include_dir_merge_named themes }` is in `configuration.yaml`.
2. Restart Home Assistant (or reload themes via **Developer Tools → YAML → Themes**).
3. Select **Home Atlas** under your user profile → **Theme** (or per dashboard view).

### Step 4.3 — Import `my-home.lovelace.json`

1. Go to **Settings → Dashboards → Add Dashboard** (e.g., title `My Home`, URL `my-home`).
2. Open the new dashboard → **Edit Dashboard → (⋮) → Raw configuration editor**.
3. Paste the contents of [`homeassistant/dashboards/my-home.lovelace.json`](../homeassistant/dashboards/my-home.lovelace.json) (JSON is valid YAML 1.2) and click **Save**.

The dashboard includes **12 pre-wired views**:

| # | Path | View Title | Primary Card / Module |
| :---: | --- | --- | --- |
| 1 | `home` | My Home (我的家) | `custom:home-floorplan` |
| 2 | `weather` | Weather (天气) | `custom:atlas-subpage-card` |
| 3 | `vacuum` | Cleaning (清洁) | `custom:atlas-subpage-card` (Roborock) |
| 4 | `security` | Security (安防) | `custom:atlas-subpage-card` (ONVIF IPC) |
| 5 | `energy` | Energy (能耗) | `custom:atlas-subpage-card` (`atlas-energy-panel`) |
| 6 | `tesla` | Tesla | `custom:atlas-vehicle-card` |
| 7 | `mining` | Mining (矿场) | `custom:atlas-subpage-card` |
| 8 | `network` | Network (网络) | `custom:atlas-subpage-card` |
| 9 | `media` | Living Room TV (客厅电视) | Sections + Mushroom Media Player |
| 10 | `printer` | Printer (客厅打印机) | `custom:atlas-subpage-card` (Aurora IPP/SNMP) |
| 11 | `homepod` | Study Speaker (书房音箱) | Sections + Mushroom Media Player |
| 12 | `system` | System & Devices (系统与设备) | Sections + Entities / Mushroom |

---

## 5. Flash ESPHome Dooya Curtain Nodes

1. Prepare `esphome/dooya-curtains/secrets.yaml` from `secrets.yaml.example`.
2. Wire your **ESP32-C3** `GPIO5` (TX) + `GND` to the Dooya motor's UART/RS485 interface (through an RS485 transceiver if your motor requires differential A/B lines, or direct 3.3V TTL UART if using a Dooya TTL serial port — verify your motor model's voltage levels first!).
3. Adjust `static_ip` in `dooya-01.yaml` (or remove `manual_ip` to use DHCP like `dooya-02.yaml` and `dooya-03.yaml`).
4. Compile and flash:
   ```bash
   cd esphome/dooya-curtains
   esphome run dooya-01.yaml
   ```
5. Add the discovered ESPHome device in **Settings → Devices & Services → ESPHome** using your `api_key`.

---

## 6. Apply the LocalTuya 5.2.3 Stability Patch

> [!WARNING]
> This patch targets **LocalTuya `5.2.3`**. Always back up the 3 target files before patching, and re-apply if you later update LocalTuya via HACS (unless upstream merges equivalent fixes).

```bash
cd /config/custom_components/localtuya

# 1. Backup originals
cp light.py light.py.bak
cp common.py common.py.bak
cp pytuya/__init__.py pytuya/__init__.py.bak

# 2. Dry-run check
patch --dry-run -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch

# 3. Apply patch & restart Home Assistant
patch -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
```

**Rollback if needed**:
```bash
cd /config/custom_components/localtuya
mv light.py.bak light.py
mv common.py.bak common.py
mv pytuya/__init__.py.bak pytuya/__init__.py
```

---

## 7. Apple HomeKit & iPhone Widgets Setup

For crisp iPhone Home Screen / Lock Screen widgets and reliable Siri control:

1. **Create Group Helpers in HA** (**Settings → Devices & Services → Helpers → Group**):
   - **Light Group** (e.g., `light.ci_wo_zhu_deng`) combining your dual bulbs (`light.zhi_neng_cai_deng_2` + `light.zhi_neng_cai_deng_3`).
   - **Cover Group** (e.g., `cover.quan_wu_chuang_lian`) combining all curtain covers.
2. **Add HomeKit Bridge (Main Bridge)** (**Settings → Devices & Services → Add Integration → HomeKit Bridge**):
   - Mode: `bridge`
   - Include only `light` and `cover` entities you actually control from Apple Home (prefer exposing the Light Group instead of individual bulbs to avoid clutter).
3. **Add Separate Accessory-Mode Bridges** for Media & Cameras:
   - Create one HomeKit entry in `accessory` mode for your TV (`media_player.*`).
   - Create one HomeKit entry in `accessory` mode for each IP camera (`camera.*`).
4. **Pair in Apple Home** by scanning the QR codes in HA Notifications, organize rooms, and add **Home → Controls** widgets on your iPhone Home Screen or Lock Screen.

---

## 8. Optional Modules (FRP & Grafana)

### FRP over WSS Remote Access
1. Download the `frpc` binary matching your HAOS CPU architecture (`amd64` / `arm64`) to `/config/frp/frpc` and `chmod +x /config/frp/frpc`.
2. Copy `frp/ensure_frpc.sh` to `/config/frp/ensure_frpc.sh` and `chmod +x /config/frp/ensure_frpc.sh`.
3. Copy `frp/frpc.toml.example` to `/config/frp/frpc.toml` and fill in your VPS address and auth token.
4. Keep `shell_command.ensure_ha_frpc` and automation `ha_frpc_example_watchdog` enabled.

### Grafana TeslaMate Cockpit
```bash
export GRAFANA_MCP_URL="http://YOUR_HA_OR_GRAFANA_IP:9584/YOUR_MCP_PATH"
python3 homeassistant/scripts/create_grafana_cockpit.py
```

---

## 9. Verification & Troubleshooting Checklist

- **YAML Syntax Check**: Run **Developer Tools → YAML → Check Configuration** before restarting.
- **Custom Card Not Rendering**: Check browser DevTools Console (`F12`) for 404s on `/local/home-atlas/...`; confirm resource type is **JavaScript Module** (not Script).
- **Vehicle Card Shows No History**: Run `shell_command.export_teslamate` manually in **Developer Tools → Actions** and verify `/config/.cache/home_atlas/teslamate_data.json` is created and `/api/atlas_vehicle_archive/history` returns `200 OK` when logged in.
- **Night Auto-Off Doesn't Trigger**: Verify `input_boolean.cw_night_phone_idle_auto_off` is `on`, `person.owner` is `home`, and `sensor.atlas_router_wan` attributes show `phone_online: true` with `phone_idle_minutes` increasing while your phone screen is locked.
- **LocalTuya Bulbs Flicker or Show `No Response`**: Confirm `patches/localtuya-5.2.3-fixes.patch` was applied and HA was restarted; check HA logs for `pytuya` timeout messages.

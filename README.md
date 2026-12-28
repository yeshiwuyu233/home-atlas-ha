<div align="center">

# Home Atlas · Home Assistant Smart Home System

**A Modular Home Assistant OS Architecture with a Zero-Build 3D Interactive Floorplan, TeslaMate Cockpit, ESPHome Curtains & LocalTuya Stability Patches**

**English** · [简体中文](README.zh-CN.md)

[![Platform](https://img.shields.io/badge/Platform-Home_Assistant_OS-1B365D?style=flat-square)](#system-architecture)
[![Frontend](https://img.shields.io/badge/UI-Zero--Build_ES_Modules-2A7B88?style=flat-square)](#reusable-modules-matrix)
[![Hardware](https://img.shields.io/badge/Hardware-ESPHome_%7C_LocalTuya_%7C_HomeKit-C8962E?style=flat-square)](#reusable-modules-matrix)
[![Stack](https://img.shields.io/badge/Stack-JavaScript_%2B_Python_%2B_YAML-3776AB?style=flat-square)](#repository-structure)
[![License](https://img.shields.io/badge/License-MIT_%2F_GPL--3.0_%28Path--Scoped%29-64748B?style=flat-square)](#attribution--license)

[Screenshots](#screenshots--renders-showcase) · [Architecture](#system-architecture) · [Reusable Modules](#reusable-modules-matrix) · [Quick Start](#quick-start) · [FAQ](#frequently-asked-questions)

[Deployment Guide](docs/DEPLOYMENT.md) · [Module Reuse Guide](docs/MODULES.md) · [中文部署与模块文档](README.zh-CN.md)

</div>

---

<p align="center">
  <img src="docs/images/hero-concept.jpg" alt="Home Atlas Smart Home Architectural Concept Render" width="900" />
  <br />
  <sub><em>Concept showcase — flush wall-mounted Home Atlas 3D floorplan tablet, iPhone Apple Home controls, and automated curtains with warm ambient lighting.</em></sub>
</p>

<p align="center">
  <img src="docs/images/multi-device-showcase.png" alt="Home Atlas Multi-Screen Authentic UI Showcase" width="900" />
  <br />
  <sub><strong>Actual Home Atlas UI Multi-View Composite</strong> — 3D Floorplan Home (center), Tesla Vehicle Cockpit (bottom-left), and Energy &amp; Electricity Ledger (bottom-right).</sub>
</p>

## Screenshots & Renders Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/floorplan-home.png" alt="Home Atlas Interactive 3D Floorplan Dashboard" />
      <br />
      <sub><strong>3D Interactive Floorplan</strong> — Live device pins, 3-curtain status cards, room rail, weather, and bottom whole-home summary bar.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/lighting-control-panel.png" alt="Dual-Bulb Lighting Fine-Control Modal" />
      <br />
      <sub><strong>Dual-Bulb Lighting Modal</strong> — Synced or per-bulb control, 2700K–6500K Kelvin slider (4500K reading mode), RGB wheel, scenes, and countdown timers.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/tesla-cockpit.png" alt="Tesla Vehicle Cockpit" />
      <br />
      <sub><strong>Tesla Vehicle Cockpit</strong> — Layered vehicle controls, live battery/range/TPMS telemetry, Wall Connector power, and valley/peak TOU charging tariff.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/energy-dashboard.png" alt="Home Energy & Electricity Ledger" />
      <br />
      <sub><strong>Energy &amp; Electricity Ledger</strong> — Residential &amp; EV meter breakdown with peak/valley trends, monthly bill tracking, and multi-range charts.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/vacuum-map.png" alt="Roborock P10S Pro Cleaning Map" />
      <br />
      <sub><strong>Roborock Cleaning Subpage</strong> — Live room-segmented map, dock wash/dry/empty toggles, cleaning parameters, and lifetime stats.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/printer-workbench.png" alt="Aurora AD 220MNW Printer Workbench" />
      <br />
      <sub><strong>Aurora IPP/SNMP Printer Workbench</strong> — Toner level, TCP connection pool monitor, port health probes, and direct A4 note/image printing with live preview.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/weather-dashboard.png" alt="Weather & Solar Forecast Subpage" />
      <br />
      <sub><strong>Weather &amp; Solar Subpage</strong> — Real-time conditions, sunrise/sunset trajectory, 6-day daily forecast, and 8-hour hourly cards.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/network-monitor.png" alt="Home Network Latency & WAN Monitor" />
      <br />
      <sub><strong>Network &amp; Router Monitor</strong> — LAN gateway latency curve and real-time TP-Link WAN throughput powered by <code>atlas_wan.py</code>.</sub>
    </td>
  </tr>
</table>

## Why This Repo?

Most Home Assistant repositories are monolithic config dumps that are hard to understand or reuse. **Home Atlas** is organized into **independent, cherry-pickable modules** with clean templates, zero-build native ES Module frontend cards, and battle-tested fixes for real-world hardware quirks:

- **Reuse the whole stack** as a blueprint for a modern dark-glass HAOS dashboard, or
- **Cherry-pick a single module** (for example: only the `localtuya-5.2.3-fixes.patch`, only the ESPHome Dooya UART curtain firmware, only the zero-dependency TeslaMate PostgreSQL exporter, or only the power-restore reading mode / night phone-idle fade-off automations).

> [!IMPORTANT]
> **Sanitization & Privacy Notice**
> All secrets, tokens, API keys, `.storage` state, databases, personal electricity ledgers, domains, MAC addresses, meter account IDs, city names, and real LAN subnets have been removed or replaced with example placeholders (`192.168.1.x`, `AA-BB-CC-DD-EE-FF`, `ha.example.com`). Follow the `*.example` templates and [Deployment Guide](docs/DEPLOYMENT.md) before deploying to your own instance.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Devices["Local Devices & Hardware"]
    TUYA["Tuya 3.1 RGBCW Bulbs<br/>(LocalTuya 5.2.3 + Patch)"]
    DOOYA["3x Dooya Curtains<br/>(ESP32-C3 + UART CRC16)"]
    ROUTER["TP-Link Router<br/>(WAN & Host Traffic API)"]
    PRINTER["Aurora AD 220MNW<br/>(IPP 631 + SNMP v2c)"]
    MEDIA["Roborock · Bravia TV<br/>ONVIF IPC · HomePod"]
  end

  subgraph HA["Home Assistant OS"]
    CORE["HA Core · YAML<br/>Automations · Scripts · Helpers"]
    COMP["Custom Components<br/>atlas_vehicle_archive<br/>aurora_printer"]
    UI["Home Atlas Frontend<br/>Zero-Build ES Modules<br/>12 Lovelace Views"]
    HK["HomeKit Bridge +<br/>Accessory Mode"]
    FRPC["frpc over WSS<br/>(Watchdog Shell Script)"]
  end

  subgraph External["Data & Remote Access"]
    TM["TeslaMate<br/>(MQTT + PostgreSQL)"]
    GRAF["Grafana Cockpit<br/>(GCJ-02 SQL Map)"]
    APPLE["Apple Home App<br/>iPhone Widgets & Siri"]
    VPS["VPS / Remote Access<br/>(FRP Server)"]
  end

  TUYA --> CORE
  DOOYA --> CORE
  ROUTER -->|atlas_wan.py| CORE
  PRINTER --> COMP
  PRINTER -->|SNMP| CORE
  MEDIA --> CORE
  TM -->|MQTT + export_teslamate.py| COMP
  TM --> GRAF
  CORE --> UI
  COMP --> UI
  CORE --> HK --> APPLE
  CORE --> FRPC --> VPS
```

---

## Reusable Modules Matrix

Every module below can be adopted independently. Click any module to jump to its dedicated guide in [docs/MODULES.md](docs/MODULES.md).

| Module | Key Files | Standalone Reuse? | What Problem It Solves |
| --- | --- | :---: | --- |
| **[1. 3D Floorplan & Light Field](docs/MODULES.md#1-home-atlas-3d-floorplan--light-field)** | `homeassistant/www/home-atlas/floorplan/*`, `device-bindings.mjs` | Yes | Renders live room light glow, interactive device pins, room rail, scenes, and countdown timers with zero npm build step. |
| **[2. Multi-View Subpage & Energy Engine](docs/MODULES.md#2-unified-subpage-engine--energy-ledger)** | `subpage-card.js`, `energy-*.js`, `grid-bills-model.js`, `charging-model.js` | Yes | Hosts Weather, Vacuum, Security, TOU Electricity & EV Charging bills, Mining, Network, and Printer views in one cohesive UI. |
| **[3. Tesla Cockpit & PG Exporter](docs/MODULES.md#3-tesla-cockpit--zero-dependency-postgresql-exporter)** | `teslamate_mqtt.yaml`, `export_teslamate.py`, `custom_components/atlas_vehicle_archive/`, `vehicle-card.js` | Yes | Combines live MQTT telemetry with a pure-stdlib PostgreSQL exporter (`_MiniPG`, no `psycopg2` needed in HAOS) + WGS-84 to GCJ-02 map conversion. |
| **[4. LocalTuya 5.2.3 Patch & Lighting UX](docs/MODULES.md#4-smart-lighting-reliability-stack)** | `patches/localtuya-5.2.3-fixes.patch`, `automations.yaml`, `scripts.yaml` | Yes | Fixes 4 protocol/concurrency bugs on Tuya 3.1 bulbs, restores `4500K / 85%` reading mode on wall-switch power cycle, and fades lights gently when phone goes idle at night. |
| **[5. ESPHome Dooya Curtain Firmware](docs/MODULES.md#5-esphome-dooya-curtain-uart-controller)** | `esphome/dooya-curtains/dooya-0{1,2,3}.yaml` | Yes | ESP32-C3 (ESP-IDF) UART controller with custom CRC16 (`0x1804` / `0xA001`) for open, close, stop, and `0–100%` exact positioning. |
| **[6. Router WAN & Phone Idle Sensor](docs/MODULES.md#6-tp-link-router-wan--phone-idle-presence-detector)** | `atlas_wan.py`, `atlas_wan.yaml`, `atlas_wan_templates.yaml` | Yes | Polls TP-Link router traffic to detect real phone activity vs. sleep/idle without draining phone battery or relying on flaky ping checks. |
| **[7. Aurora IPP/SNMP Printer Bridge](docs/MODULES.md#7-aurora-ad-220mnw-ippsnmp-printer-bridge)** | `custom_components/aurora_printer/`, `configuration.yaml` (SNMP) | Yes | Authenticated HA API to check status, rasterize images to 600 DPI Apple URF, print over IPP (`631`), and monitor toner/status via SNMP. |
| **[8. FRP over WSS Watchdog](docs/MODULES.md#8-frp-over-wss-watchdog)** | `frp/ensure_frpc.sh`, `frp/frpc.toml.example`, `automations.yaml` | Yes | Auto-starts `frpc` inside HAOS and hot-restarts whenever `frpc.toml` SHA-256 hash changes. |

---

## Repository Structure

```text
home-atlas-ha/
├── README.md                                # Project overview (English)
├── README.zh-CN.md                          # Project overview (Simplified Chinese)
├── LICENSE                                  # MIT License
├── docs/
│   ├── DEPLOYMENT.md                        # Step-by-step setup & entity adaptation guide (EN)
│   ├── DEPLOYMENT.zh-CN.md                  # 完整部署与实体替换手册 (中文)
│   ├── MODULES.md                           # Deep-dive module reuse & customization guide (EN)
│   ├── MODULES.zh-CN.md                     # 模块拆解与二次开发指南 (中文)
│   └── images/                              # Sanitized UI showcase screenshots
├── homeassistant/
│   ├── configuration.yaml                   # Core HA config (REST, Shell, MQTT, SNMP, Includes)
│   ├── automations.yaml                     # Lighting timers, power-restore reading mode, night idle fade, watchdogs
│   ├── scripts.yaml                         # Smooth fade-to-sleep & wake-recovery scripts
│   ├── scenes.yaml                          # Custom scenes placeholder
│   ├── helpers.yaml.example                 # Ready-to-use Helpers package (timers, schedules, toggles)
│   ├── secrets.yaml.example                 # Secrets template
│   ├── atlas_wan.py                         # TP-Link router WAN & iPhone/printer host traffic poller
│   ├── atlas_wan.yaml                       # command_line sensor config for atlas_wan.py
│   ├── atlas_wan_templates.yaml             # Derived WAN & phone-idle binary/template sensors
│   ├── atlas_wan_credentials.json.example   # Router credentials JSON template
│   ├── teslamate_mqtt.yaml                  # TeslaMate MQTT sensor & binary_sensor mappings
│   ├── export_teslamate.py                  # Zero-dependency PostgreSQL exporter + Amap reverse geocode
│   ├── themes/
│   │   └── home_atlas.yaml                  # Dark frosted-glass theme
│   ├── dashboards/
│   │   └── my-home.lovelace.json            # Full 12-view Lovelace dashboard export
│   ├── custom_components/
│   │   ├── atlas_vehicle_archive/           # Authenticated `/api/atlas_vehicle_archive/history` endpoint
│   │   └── aurora_printer/                  # Authenticated IPP/URF printer bridge (`/api/aurora_printer/*`)
│   ├── scripts/
│   │   └── create_grafana_cockpit.py        # Grafana dashboard generator with SQL WGS-84 -> GCJ-02 projection
│   └── www/
│       ├── floorplan/home-1507x1044.png     # 3D rendered floorplan base image
│       └── home-atlas/                      # Native ES Module Web Components (floorplan, subpages, vehicle, energy)
│           └── energy/ledger.example.json   # Residential electricity ledger template
├── esphome/
│   └── dooya-curtains/                      # 3x ESP32-C3 Dooya UART curtain configs + secrets template
├── frp/
│   ├── ensure_frpc.sh                       # Hash-aware frpc watchdog script
│   └── frpc.toml.example                    # FRP over WSS client config template
└── patches/
    └── localtuya-5.2.3-fixes.patch          # 4-part LocalTuya 5.2.3 stability patch for Tuya 3.1 bulbs
```

---

## Quick Start

> For detailed instructions, entity mapping tables, and troubleshooting, read [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

### 1. Clone the Repository

```bash
git clone https://github.com/yeshiwuyu233/home-atlas-ha.git
cd home-atlas-ha
```

### 2. Install Frontend Prerequisites (HACS)

If you plan to import the full 12-view dashboard (`my-home.lovelace.json`), install these two HACS frontend plugins in Home Assistant:
- `button-card`
- `lovelace-mushroom`

### 3. Prepare Local Secrets & Templates

Copy the `*.example` templates you need and fill in your real values (all real files are already excluded by `.gitignore`):

```bash
cp homeassistant/secrets.yaml.example /config/secrets.yaml
cp homeassistant/atlas_wan_credentials.json.example /config/.storage/atlas_wan_credentials.json
cp homeassistant/www/home-atlas/energy/ledger.example.json /config/www/home-atlas/energy/ledger.json
cp esphome/dooya-curtains/secrets.yaml.example esphome/dooya-curtains/secrets.yaml
cp frp/frpc.toml.example /config/frp/frpc.toml
```

### 4. Register Home Atlas Frontend Resources

Copy `homeassistant/www/` to `/config/www/`, then go to **Settings → Dashboards → Resources** in Home Assistant and register these 3 JavaScript Modules:

| URL | Resource Type |
| --- | --- |
| `/local/home-atlas/floorplan/home-floorplan.js` | JavaScript Module |
| `/local/home-atlas/subpage-card.js` | JavaScript Module |
| `/local/home-atlas/vehicle-card.js` | JavaScript Module |

### 5. Adapt Entities & Apply Optional Patches

1. Search and replace placeholder IPs (`192.168.1.x`), MACs (`AABBCCDDEEFF` / `AABBCCDDEE01`), and entity IDs using the mapping table in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md#3-placeholder-replacement-table).
2. Add the required helpers from [homeassistant/helpers.yaml.example](homeassistant/helpers.yaml.example) if using the lighting timers or night idle fade-off automation.
3. *(Optional)* Apply the LocalTuya 5.2.3 fix patch:

```bash
cd /config/custom_components/localtuya
patch --dry-run -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
patch -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
```

---

## Highlight: Apple HomeKit & iPhone Widgets

This setup is tuned for reliable **Apple Home / iPhone Home Screen & Lock Screen Widgets**:

- **Bridge Mode** (`HASS Bridge`) exposes grouped room lights (e.g., a dual-bulb HA Light Group `light.ci_wo_zhu_deng`) and curtains (including an all-curtains Cover Group `cover.quan_wu_chuang_lian`) so iPhone widgets stay clean and responsive.
- **Accessory Mode** is used separately for `media_player` (Sony Bravia TV) and `camera` (ONVIF IPC stream), following Apple HomeKit best practices so heavy video/media accessories never block light/curtain bridges.
- Paired with [`localtuya-5.2.3-fixes.patch`](patches/localtuya-5.2.3-fixes.patch), rapid brightness/color-temperature slider drags from Apple Home no longer trigger `seqno` collisions, `No Response` dropouts, or dual-bulb desync.

---

## Frequently Asked Questions

<details>
<summary><strong>Can I use just the LocalTuya 5.2.3 patch without the rest of Home Atlas?</strong></summary>

Yes! `patches/localtuya-5.2.3-fixes.patch` is completely self-contained. It targets `light.py`, `common.py`, and `pytuya/__init__.py` of LocalTuya `5.2.3`. Always back up those three files and test with `patch --dry-run -p0` first. See [docs/MODULES.md#4-smart-lighting-reliability-stack](docs/MODULES.md#4-smart-lighting-reliability-stack).
</details>

<details>
<summary><strong>Does the frontend require Node.js, Vite, or Webpack?</strong></summary>

No. Every file under `homeassistant/www/home-atlas/` is a standard browser ES Module (`.js` / `.mjs`) using native Web Components. You can edit any file directly and hard-refresh the browser (or bump the `?v=...` query parameter on Dashboard Resources).
</details>

<details>
<summary><strong>How do I replace the 3D floorplan with my own apartment layout?</strong></summary>

Export a top-down 3D render (e.g., from Sweet Home 3D, Coohom, or Blender) to `/config/www/floorplan/your-home.png`, then update the image URL, room polygon coordinates, and device pin `[x%, y%]` coordinates in `homeassistant/www/home-atlas/floorplan/home-floorplan.js`. See [docs/MODULES.md#1-home-atlas-3d-floorplan--light-field](docs/MODULES.md#1-home-atlas-3d-floorplan--light-field).
</details>

<details>
<summary><strong>Why does <code>export_teslamate.py</code> implement its own PostgreSQL wire client (<code>_MiniPG</code>)?</strong></summary>

Home Assistant OS containers do not ship `psycopg2` by default, and `pip install` inside HAOS is wiped on core upgrades. `_MiniPG` speaks PostgreSQL v3 wire protocol (including SCRAM-SHA-256 / MD5 auth) using only Python's standard library, so it survives every HAOS update with zero extra dependencies.
</details>

---

## Attribution & License

Licensing in this repository is **path-scoped** to respect upstream copyleft terms:

| Scope / Path | License | Notes |
| :--- | :--- | :--- |
| Original YAML configs, Python scripts, custom components (`atlas_vehicle_archive`, `aurora_printer`), ESPHome configs, FRP watchdog, and original frontend ES modules | **[MIT License](LICENSE)** | Original work by Chenhao Xi; root `LICENSE` applies to these original files only. |
| [`homeassistant/www/home-atlas/vehicle/tesla-layers/`](homeassistant/www/home-atlas/vehicle/tesla-layers/) | **[GNU GPL v3](homeassistant/www/home-atlas/vehicle/tesla-layers/LICENSE)** | Third-party Tesla vehicle layer graphics loaded as standalone PNG assets; retains its upstream GPL-3.0 license. |
| [`patches/localtuya-5.2.3-fixes.patch`](patches/localtuya-5.2.3-fixes.patch) | **GNU GPL v3** *(upstream)* | Unified diff against upstream [LocalTuya](https://github.com/rospogrigio/localtuya) `5.2.3` (`light.py`, `common.py`, `pytuya/__init__.py`); contains upstream source context and is distributed under LocalTuya's GPL-3.0 terms. |

- **Ecosystem:** Built on top of [Home Assistant](https://www.home-assistant.io/), [ESPHome](https://esphome.io/), [TeslaMate](https://github.com/teslamate-org/teslamate), [LocalTuya](https://github.com/rospogrigio/localtuya), and [frp](https://github.com/fatedier/frp).

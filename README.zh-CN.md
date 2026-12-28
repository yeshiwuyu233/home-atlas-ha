<div align="center">

# Home Atlas · Home Assistant 全屋智能系统

**基于 Home Assistant OS 的模块化全屋智能架构：零构建 3D 交互户型图、TeslaMate 驾驶舱、ESPHome 杜亚窗帘与 LocalTuya 稳定性补丁**

[English](README.md) · **简体中文**

[![Platform](https://img.shields.io/badge/平台-Home_Assistant_OS-1B365D?style=flat-square)](#系统整体架构)
[![Frontend](https://img.shields.io/badge/前端-零构建_ES_Modules-2A7B88?style=flat-square)](#可独立复用的-8-大模块)
[![Hardware](https://img.shields.io/badge/硬件-ESPHome_%7C_LocalTuya_%7C_HomeKit-C8962E?style=flat-square)](#可独立复用的-8-大模块)
[![Stack](https://img.shields.io/badge/技术栈-JavaScript_%2B_Python_%2B_YAML-3776AB?style=flat-square)](#目录结构)
[![License](https://img.shields.io/badge/许可-MIT_%2F_GPL--3.0_%28按路径区分%29-64748B?style=flat-square)](#致谢与开源协议)

[界面一览](#界面实拍与效果图一览) · [系统架构](#系统整体架构) · [8 大模块](#可独立复用的-8-大模块) · [快速开始](#快速开始) · [常见问题](#常见问题faq)

[详细部署手册](docs/DEPLOYMENT.zh-CN.md) · [模块拆解与复用指南](docs/MODULES.zh-CN.md) · [English Docs](README.md)

</div>

---

<p align="center">
  <img src="docs/images/hero-concept.jpg" alt="Home Atlas 全屋智能场景概念效果图" width="900" />
  <br />
  <sub><em>全屋智能落地概念效果图 — 嵌入式墙面 3D 户型中控平板、桌面 iPhone Apple Home 控制卡片与联动电动窗帘氛围光。</em></sub>
</p>

<p align="center">
  <img src="docs/images/multi-device-showcase.png" alt="Home Atlas 多视图真实界面组合效果图" width="900" />
  <br />
  <sub><strong>Home Atlas 真实界面多视图组合展示</strong> — 中央 3D 交互户型图主看板、左下 Tesla 车辆驾驶舱、右下家庭能耗与分时电费账本。</sub>
</p>

## 界面实拍与效果图一览

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/floorplan-home.png" alt="Home Atlas 3D 交互户型图主看板" />
      <br />
      <sub><strong>3D 交互户型图主看板</strong> — 实时设备状态气泡、三路杜亚窗帘、次卧灯光调光与场景预设、天气与底部全屋摘要栏。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/lighting-control-panel.png" alt="次卧双灯精细调控面板" />
      <br />
      <sub><strong>双灯联动精细调控面板</strong> — 支持双灯同步/单灯独立控制、2700K–6500K 色温滑块（4500K 阅读模式）、彩光色盘、情景预设与定时倒计时。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/tesla-cockpit.png" alt="Tesla 车辆驾驶舱" />
      <br />
      <sub><strong>Tesla 车辆驾驶舱</strong> — 车辆图层交互控制、实时电量/续航/四轮胎压、家充功率与峰谷分时电价显示。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/energy-dashboard.png" alt="家庭能耗与国网电费账本" />
      <br />
      <sub><strong>家庭能耗与电费账本</strong> — 家庭/充电桩双电表统计、总/峰/谷多曲线趋势与多时间维度切换。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/vacuum-map.png" alt="石头 P10S Pro 清洁地图" />
      <br />
      <sub><strong>全屋清洁子页面</strong> — 石头 P10S Pro 实时分区地图、基站洗烘集尘快捷开关与清扫参数控制。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/printer-workbench.png" alt="震旦打印机快捷工作台" />
      <br />
      <sub><strong>震旦打印机 IPP/SNMP 工作台</strong> — 碳粉余量、TCP 连接池监测、端口体检及带实时 A4 排版的便签/图片直打。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/images/weather-dashboard.png" alt="天气与日出日落子页面" />
      <br />
      <sub><strong>天气与太阳轨迹子页面</strong> — 实时体感/湿度/风速/气压、日出日落时间、未来 6 日预报与近 8 小时逐小时趋势。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/images/network-monitor.png" alt="家庭网络与网关延迟监控" />
      <br />
      <sub><strong>家庭网络监控</strong> — 局域网网关延迟曲线与由 <code>atlas_wan.py</code> 驱动的 TP-Link WAN 实时流量监控。</sub>
    </td>
  </tr>
</table>

## 为什么整理这个仓库？

很多 Home Assistant 配置仓库只是把整个 `/config` 一锅端上传，既难读懂也难复用。**Home Atlas** 按职责拆分为**可独立抄作业的功能模块**，附带完整模板、零构建原生前端卡片，以及真实硬件踩坑后的工程级修复方案：

- **整套复用**：直接作为现代深色磨砂风格 HAOS 看板的参考蓝本；
- **按需单拆**：只取其中某一个模块也完全独立可用（例如只打 `localtuya-5.2.3-fixes.patch` 补丁、只刷 ESPHome 杜亚窗帘固件、只用零依赖的 TeslaMate 导出脚本，或只抄断电重连阅读模式 / 夜间手机静默渐暗关灯自动化）。

> [!IMPORTANT]
> **隐私与脱敏说明**
> 本公开仓库已彻底清除全部密码、Token、API Key、`.storage` 运行状态、数据库与个人电费账单明细，并将个人域名、MAC 地址、电表户号、城市名和真实局域网段统一替换为占位符（`192.168.1.x`、`AA-BB-CC-DD-EE-FF`、`ha.example.com`）。部署前请按各目录 `*.example` 模板和 [详细部署手册](docs/DEPLOYMENT.zh-CN.md) 替换为自己的配置。

---

## 系统整体架构

```mermaid
flowchart LR
  subgraph Devices["本地设备与硬件层"]
    TUYA["涂鸦 3.1 彩灯<br/>(LocalTuya 5.2.3 + 补丁)"]
    DOOYA["3 路杜亚窗帘<br/>(ESP32-C3 + UART CRC16)"]
    ROUTER["TP-Link 路由器<br/>(WAN 与终端流量接口)"]
    PRINTER["震旦 AD 220MNW<br/>(IPP 631 + SNMP v2c)"]
    MEDIA["石头扫地机 · 索尼电视<br/>ONVIF 摄像头 · HomePod"]
  end

  subgraph HA["Home Assistant OS 核心"]
    CORE["HA Core · YAML<br/>自动化 · 脚本 · 辅助实体"]
    COMP["自研后端集成<br/>atlas_vehicle_archive<br/>aurora_printer"]
    UI["Home Atlas 前端<br/>零构建 ES Modules<br/>12 个 Lovelace 视图"]
    HK["HomeKit Bridge +<br/>Accessory 独立模式"]
    FRPC["frpc over WSS<br/>(哈希巡检保活脚本)"]
  end

  subgraph External["数据与远程生态"]
    TM["TeslaMate<br/>(MQTT + PostgreSQL)"]
    GRAF["Grafana 驾驶舱<br/>(SQL GCJ-02 轨迹地图)"]
    APPLE["Apple 家庭 App<br/>iPhone 桌面小组件 & Siri"]
    VPS["VPS 公网穿透<br/>(FRP 服务端)"]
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

## 可独立复用的 8 大模块

下表每个模块均可按需单独复用，点击模块名可直达 [docs/MODULES.zh-CN.md](docs/MODULES.zh-CN.md) 查看实现原理与二次修改指南。

| 模块 | 核心文件 | 能否单独复用 | 解决的实际问题 |
| --- | --- | :---: | --- |
| **[1. 3D 户型图与实时光场](docs/MODULES.zh-CN.md#1-home-atlas-3d-户型图与实时光场)** | `homeassistant/www/home-atlas/floorplan/*`, `device-bindings.mjs` | 可以 | 零 npm 构建，实时渲染房间光晕、交互式设备 Pin、右侧房间控制栏、场景预设与倒计时定时。 |
| **[2. 多合一子页面与分时能耗引擎](docs/MODULES.zh-CN.md#2-多合一子页面与分时能耗账本引擎)** | `subpage-card.js`, `energy-*.js`, `grid-bills-model.js`, `charging-model.js` | 可以 | 统一承载天气、石头清洁地图、摄像头安防、国网家庭/充电桩分时电费、矿场、网络与打印机视图。 |
| **[3. Tesla 驾驶舱与零依赖 PG 导出](docs/MODULES.zh-CN.md#3-tesla-驾驶舱与零依赖-postgresql-导出器)** | `teslamate_mqtt.yaml`, `export_teslamate.py`, `custom_components/atlas_vehicle_archive/`, `vehicle-card.js` | 可以 | 结合实时 MQTT 与纯标准库 PostgreSQL 协议导出（`_MiniPG`，HAOS 无需装 `psycopg2`），内置 WGS-84 → GCJ-02 纠偏。 |
| **[4. LocalTuya 5.2.3 补丁与灯光体验](docs/MODULES.zh-CN.md#4-智能灯光稳定性与体验闭环)** | `patches/localtuya-5.2.3-fixes.patch`, `automations.yaml`, `scripts.yaml` | 可以 | 修复涂鸦 3.1 彩灯 4 个协议/并发 Bug；墙面开关断电重开默认切 `4500K / 85%` 阅读模式；夜间手机静默自动渐暗关灯。 |
| **[5. ESPHome 杜亚窗帘 UART 固件](docs/MODULES.zh-CN.md#5-esphome-杜亚窗帘-uart-控制固件)** | `esphome/dooya-curtains/dooya-0{1,2,3}.yaml` | 可以 | ESP32-C3（ESP-IDF）直发杜亚私有串口协议帧，内置自定义 CRC16（`0x1804` / `0xA001`），支持开/关/停及 `0–100%` 精确定位。 |
| **[6. 路由器 WAN 与手机静默感知](docs/MODULES.zh-CN.md#6-tp-link-路由器-wan-与手机静默感知)** | `atlas_wan.py`, `atlas_wan.yaml`, `atlas_wan_templates.yaml` | 可以 | 轮询 TP-Link 路由器真实终端网速，判断睡前是否还在玩手机，比 Ping/App 定位更准且不耗手机电量。 |
| **[7. 震旦打印机 IPP/SNMP 桥接](docs/MODULES.zh-CN.md#7-震旦-ad-220mnw-ippsnmp-打印机桥接)** | `custom_components/aurora_printer/`, `configuration.yaml` (SNMP) | 可以 | 带鉴权的 HA 后端 API，支持把图片栅格化为 600 DPI Apple URF 直接通过 IPP (`631`) 打印，并用 SNMP 监控碳粉与状态。 |
| **[8. FRP over WSS 隧道保活](docs/MODULES.zh-CN.md#8-frp-over-wss-隧道守护与热重启)** | `frp/ensure_frpc.sh`, `frp/frpc.toml.example`, `automations.yaml` | 可以 | 在 HAOS 内自动拉起 `frpc`，按配置 SHA-256 哈希自动热重启，配合 5 分钟定时巡检断线自愈。 |

---

## 目录结构

```text
home-atlas-ha/
├── README.md                                # 项目总览（英文）
├── README.zh-CN.md                          # 项目总览（简体中文）
├── LICENSE                                  # MIT 开源协议
├── docs/
│   ├── DEPLOYMENT.md                        # Step-by-step deployment guide (EN)
│   ├── DEPLOYMENT.zh-CN.md                  # 完整部署步骤、实体替换表与排错手册（中文）
│   ├── MODULES.md                           # Module reuse & customization guide (EN)
│   ├── MODULES.zh-CN.md                     # 8 大模块实现原理与单拆复用指南（中文）
│   └── images/                              # 脱敏后的看板界面实拍截图
├── homeassistant/
│   ├── configuration.yaml                   # 主配置（REST/Shell/MQTT/SNMP/Include）
│   ├── automations.yaml                     # 自动化（灯光定时、断电阅读模式、夜间静默渐暗、保活等）
│   ├── scripts.yaml                         # 脚本（渐暗入睡、夜间静默渐暗与手机唤醒恢复）
│   ├── scenes.yaml                          # 场景占位文件
│   ├── helpers.yaml.example                 # 辅助实体（Helpers）一键模板（倒计时/定时/开关）
│   ├── secrets.yaml.example                 # 密钥配置模板
│   ├── atlas_wan.py                         # TP-Link 路由器 WAN 速率 & 手机/打印机流量采集脚本
│   ├── atlas_wan.yaml                       # command_line 传感器定义
│   ├── atlas_wan_templates.yaml             # WAN 速率与手机静默衍生模板传感器
│   ├── atlas_wan_credentials.json.example   # 路由器登录凭据 JSON 模板
│   ├── teslamate_mqtt.yaml                  # TeslaMate MQTT 车辆实体映射
│   ├── export_teslamate.py                  # 纯标准库 PostgreSQL 导出器 + 高德逆地理编码
│   ├── themes/
│   │   └── home_atlas.yaml                  # Home Atlas 深色磨砂玻璃主题
│   ├── dashboards/
│   │   └── my-home.lovelace.json            # 完整 12 视图 Lovelace 仪表盘导出
│   ├── custom_components/
│   │   ├── atlas_vehicle_archive/           # 鉴权只读 API：`/api/atlas_vehicle_archive/history`
│   │   └── aurora_printer/                  # 鉴权 IPP/URF 打印桥接：`/api/aurora_printer/*`
│   ├── scripts/
│   │   └── create_grafana_cockpit.py        # Grafana 驾驶舱生成脚本（SQL 内置 WGS-84 → GCJ-02）
│   └── www/
│       ├── floorplan/home-1507x1044.png     # 3D 渲染户型底图
│       └── home-atlas/                      # 零构建 ES Module 前端卡片（户型图/子页面/车辆/能耗）
│           └── energy/ledger.example.json   # 家庭电费账本示例模板
├── esphome/
│   └── dooya-curtains/                      # 3 路 ESP32-C3 杜亚串口窗帘配置 + 密钥模板
├── frp/
│   ├── ensure_frpc.sh                       # 带配置哈希检测的 frpc 保活脚本
│   └── frpc.toml.example                    # FRP over WSS 客户端配置模板
└── patches/
    └── localtuya-5.2.3-fixes.patch          # LocalTuya 5.2.3 针对涂鸦 3.1 彩灯的 4 项修复补丁
```

---

## 快速开始

> 完整的逐步骤操作、全量占位符替换表和排错清单请查看 [docs/DEPLOYMENT.zh-CN.md](docs/DEPLOYMENT.zh-CN.md)。

### 1. 克隆仓库

```bash
git clone https://github.com/yeshiwuyu233/home-atlas-ha.git
cd home-atlas-ha
```

### 2. 安装前端依赖（HACS）

如果你准备完整导入 `my-home.lovelace.json` 的 12 个视图，请先在 Home Assistant 的 HACS 中安装以下两个前端卡片：
- `button-card`
- `lovelace-mushroom`

### 3. 复制本地配置模板

按实际需要的模块复制对应 `*.example` 模板并填入自己的信息（真实密钥文件均已在 `.gitignore` 中排除）：

```bash
cp homeassistant/secrets.yaml.example /config/secrets.yaml
cp homeassistant/atlas_wan_credentials.json.example /config/.storage/atlas_wan_credentials.json
cp homeassistant/www/home-atlas/energy/ledger.example.json /config/www/home-atlas/energy/ledger.json
cp esphome/dooya-curtains/secrets.yaml.example esphome/dooya-curtains/secrets.yaml
cp frp/frpc.toml.example /config/frp/frpc.toml
```

### 4. 注册 Home Atlas 前端资源

将 `homeassistant/www/` 复制到 HA 的 `/config/www/` 后，进入 **设置 → 仪表盘 → 资源**，添加以下 3 个 JavaScript 模块：

| 资源 URL | 资源类型 |
| --- | --- |
| `/local/home-atlas/floorplan/home-floorplan.js` | JavaScript 模块 |
| `/local/home-atlas/subpage-card.js` | JavaScript 模块 |
| `/local/home-atlas/vehicle-card.js` | JavaScript 模块 |

### 5. 替换实体并应用可选补丁

1. 对照 [docs/DEPLOYMENT.zh-CN.md#3-占位符与实体替换清单](docs/DEPLOYMENT.zh-CN.md#3-占位符与实体替换清单) 替换内网 IP（`192.168.1.x`）、MAC（`AABBCCDDEEFF` / `AABBCCDDEE01`）与实体 ID。
2. 如启用灯光倒计时、定时开关或夜间静默渐暗关灯，导入 [homeassistant/helpers.yaml.example](homeassistant/helpers.yaml.example) 中的辅助实体。
3. *（可选）* 应用 LocalTuya 5.2.3 彩灯稳定性补丁：

```bash
cd /config/custom_components/localtuya
patch --dry-run -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
patch -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
```

---

## 亮点实践：Apple HomeKit 与 iPhone 小组件

本套方案针对 **Apple 家庭 App / iPhone 桌面与锁屏小组件**做了专门调优：

- **Bridge 桥接模式**（`HASS Bridge`）：只暴露灯光与窗帘，并通过 HA 组实体（如次卧双灯合并组 `light.ci_wo_zhu_deng`、全屋窗帘组 `cover.quan_wu_chuang_lian`）聚合控制，让 iPhone 小组件一键操作整组灯具或窗帘，响应干净利落。
- **Accessory 独立配件模式**：将索尼 Bravia 电视（`media_player`）与 ONVIF 监控摄像头（`camera`）按官方推荐拆为独立配件桥接，避免音视频流阻塞灯光与窗帘桥接器。
- 配合 [`localtuya-5.2.3-fixes.patch`](patches/localtuya-5.2.3-fixes.patch)，在 Apple 家庭里高频拖动色温/亮度滑块时不再发生 `seqno` 碰撞、假离线（`No Response`）或双灯不同步。

---

## 常见问题（FAQ）

<details>
<summary><strong>我可以只打 LocalTuya 5.2.3 补丁，不装其他模块吗？</strong></summary>

完全可以。`patches/localtuya-5.2.3-fixes.patch` 与其余配置零耦合，仅修改 LocalTuya `5.2.3` 的 `light.py`、`common.py` 和 `pytuya/__init__.py`。应用前建议先备份这 3 个文件并用 `patch --dry-run -p0` 预检。详见 [docs/MODULES.zh-CN.md#4-智能灯光稳定性与体验闭环](docs/MODULES.zh-CN.md#4-智能灯光稳定性与体验闭环)。
</details>

<details>
<summary><strong>Home Atlas 前端需要安装 Node.js 或 Webpack 打包吗？</strong></summary>

不需要。`homeassistant/www/home-atlas/` 下全部是浏览器原生 ES Module（`.js` / `.mjs`）与 Web Components，修改后直接强刷浏览器（或修改资源 URL 后的 `?v=...` 版本号）即可生效。
</details>

<details>
<summary><strong>怎么把 3D 户型图换成我自己家的户型？</strong></summary>

使用酷家乐、Sweet Home 3D 或 Blender 渲染一张俯视 3D 户型图放到 `/config/www/floorplan/your-home.png`，然后在 `homeassistant/www/home-atlas/floorplan/home-floorplan.js` 中修改底图路径、房间光场多边形及设备 Pin 的 `[x%, y%]` 百分比坐标即可。详见 [docs/MODULES.zh-CN.md#1-home-atlas-3d-户型图与实时光场](docs/MODULES.zh-CN.md#1-home-atlas-3d-户型图与实时光场)。
</details>

<details>
<summary><strong>为什么 <code>export_teslamate.py</code> 里要手写一个 PostgreSQL 客户端（<code>_MiniPG</code>）？</strong></summary>

Home Assistant OS 默认容器不含 `psycopg2`，且手动 `pip install` 在每次 HAOS 升级后都会丢失。`_MiniPG` 仅用 Python 标准库实现了 PostgreSQL v3 协议（支持 SCRAM-SHA-256 与 MD5 认证），升级 HAOS 后也无需重装依赖。
</details>

---

## 致谢与开源协议

为尊重上游强著佐权条款，本仓库采用**按路径区分的开源许可**：

| 适用范围 / 路径 | 许可证 | 说明 |
| :--- | :--- | :--- |
| 原创 YAML 配置模板、Python 脚本、自研组件（`atlas_vehicle_archive`、`aurora_printer`）、ESPHome 配置、FRP 保活脚本及原创前端 ES 模块 | **[MIT License](LICENSE)** | 根目录 `LICENSE` 仅适用于本仓库上述原创文件。 |
| [`homeassistant/www/home-atlas/vehicle/tesla-layers/`](homeassistant/www/home-atlas/vehicle/tesla-layers/) | **[GNU GPL v3](homeassistant/www/home-atlas/vehicle/tesla-layers/LICENSE)** | 第三方 Tesla 车辆图层素材（由前端作为独立 PNG 加载），保留原上游 GPL-3.0 许可。 |
| [`patches/localtuya-5.2.3-fixes.patch`](patches/localtuya-5.2.3-fixes.patch) | **GNU GPL v3** *（沿用上游）* | 针对上游 [LocalTuya](https://github.com/rospogrigio/localtuya) `5.2.3`（`light.py`、`common.py`、`pytuya/__init__.py`）的补丁，包含上游源码上下文，按 LocalTuya 上游 GPL-3.0 条款分发。 |

- **开源生态：** 本项目构建于 [Home Assistant](https://www.home-assistant.io/)、[ESPHome](https://esphome.io/)、[TeslaMate](https://github.com/teslamate-org/teslamate)、[LocalTuya](https://github.com/rospogrigio/localtuya) 与 [frp](https://github.com/fatedier/frp) 生态之上。

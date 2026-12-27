# 详细部署与复用手册

[English](DEPLOYMENT.md) | **简体中文** | [← 返回首页](../README.zh-CN.md) | [模块拆解与复用指南 →](MODULES.zh-CN.md)

本手册提供从零部署 **Home Atlas** 的完整操作步骤、占位符替换清单和排错方法。你可以整套部署，也可以只挑选其中需要的模块复制使用。

---

## 1. 环境与前置依赖

| 组件 | 适用范围 | 说明 |
| --- | --- | --- |
| **Home Assistant**（2025.x / 2026.x+） | 核心必选 | 在 Home Assistant OS 实测通过 |
| **HACS**（`button-card`、`lovelace-mushroom`） | 完整 12 视图仪表盘（`my-home.lovelace.json`） | 若仅复用 `custom:home-floorplan` 或 `custom:atlas-vehicle-card` 则无需安装 |
| **LocalTuya `5.2.3`** | 涂鸦彩灯补丁（`patches/localtuya-5.2.3-fixes.patch`） | 可选，仅使用 LocalTuya 控制涂鸦 3.1 彩灯时需要 |
| **ESPHome**（2025.x+） | 杜亚窗帘节点（`esphome/dooya-curtains/`） | 可选，基于 ESP32-C3 + ESP-IDF |
| **TeslaMate**（MQTT + PostgreSQL） | 车辆驾驶舱（`vehicle-card.js`、`export_teslamate.py`） | 可选 |
| **Grafana + Postgres 数据源** | Grafana 驾驶舱生成脚本（`create_grafana_cockpit.py`） | 可选 |
| **部署了 `frps` 的公网 VPS** | FRP over WSS 公网穿透（`frp/`） | 可选 |

---

## 2. 逐步骤部署文件

### 2.1 复制核心文件到 `/config`

按需复制全部或部分模块到你的 Home Assistant 配置目录（**注意：合并 `configuration.yaml` 前请先备份你原有的配置**）：

```bash
# 核心配置与主题
cp homeassistant/automations.yaml /config/automations.yaml
cp homeassistant/scripts.yaml /config/scripts.yaml
cp homeassistant/themes/home_atlas.yaml /config/themes/home_atlas.yaml

# 可选扩展模块
cp homeassistant/atlas_wan.py /config/atlas_wan.py
cp homeassistant/atlas_wan.yaml /config/atlas_wan.yaml
cp homeassistant/atlas_wan_templates.yaml /config/atlas_wan_templates.yaml
cp homeassistant/teslamate_mqtt.yaml /config/teslamate_mqtt.yaml
cp homeassistant/export_teslamate.py /config/export_teslamate.py

# 自研后端集成
cp -r homeassistant/custom_components/atlas_vehicle_archive /config/custom_components/
cp -r homeassistant/custom_components/aurora_printer /config/custom_components/

# 前端卡片与户型底图
cp -r homeassistant/www/floorplan /config/www/
cp -r homeassistant/www/home-atlas /config/www/
```

将 `homeassistant/configuration.yaml` 中你需要的区块合并进 `/config/configuration.yaml`（如果不需要矿场 REST 传感器或震旦打印机 SNMP 传感器，直接删掉对应区块即可）。

### 2.2 准备密钥、凭据与辅助实体

1. **HA 密钥文件**：
   ```bash
   cp homeassistant/secrets.yaml.example /config/secrets.yaml
   ```
2. **路由器登录凭据**（使用 `atlas_wan.py` 时）：
   ```bash
   cp homeassistant/atlas_wan_credentials.json.example /config/.storage/atlas_wan_credentials.json
   ```
   将 TP-Link 路由器管理账号密码写入 `/config/.storage/atlas_wan_credentials.json`。
3. **辅助实体 Helpers**（灯光倒计时、定时开关、夜间手机静默自动关灯依赖）：
   - **方式 A（推荐，一键导入）**：把 `homeassistant/helpers.yaml.example` 复制为 `/config/packages/home_atlas_helpers.yaml`，并在 `configuration.yaml` 中启用 `homeassistant: { packages: !include_dir_named packages }`；
   - **方式 B**：在 HA 界面 **设置 → 设备与服务 → 辅助元素** 手动创建同名实体。
4. **家庭电费账本**（使用能耗子页面时）：
   ```bash
   cp homeassistant/www/home-atlas/energy/ledger.example.json /config/www/home-atlas/energy/ledger.json
   ```
5. **TeslaMate 导出环境变量**（使用 `export_teslamate.py` 时）：
   通过环境变量或包装脚本传入 `TESLAMATE_PG_HOST`、`TESLAMATE_PG_PASS`、`AMAP_WEB_KEY`，以及可选的 `AMAP_STRIP_PREFIXES`（用英文逗号分隔要自动精简的省市前缀，例如 `"XX省XX市,XX省"`）。

---

## 3. 占位符与实体替换清单

重启 HA 之前，对照下表把所有脱敏占位符替换为你自己家里的真实设备与地址：

| 占位符 | 含义 | 涉及文件 |
| --- | --- | --- |
| `192.168.1.1` | 路由器网关地址 | `atlas_wan.py`、`esphome/dooya-curtains/dooya-01.yaml` |
| `192.168.1.14` | 局域网矿机 REST API 地址 | `homeassistant/configuration.yaml` |
| `192.168.1.25` | HA / Grafana MCP 宿主机地址 | `homeassistant/scripts/create_grafana_cockpit.py` |
| `192.168.1.120` | 震旦打印机局域网 IP | `homeassistant/configuration.yaml`、`custom_components/aurora_printer/__init__.py` |
| `192.168.1.220` | 杜亚窗帘 01 静态 IP | `esphome/dooya-curtains/dooya-01.yaml` |
| `AABBCCDDEEFF` / `AA-BB-CC-DD-EE-FF` | 要监测静默状态的手机 Wi-Fi MAC | `atlas_wan.py`、`automations.yaml` |
| `AABBCCDDEE01` | 打印机 Wi-Fi MAC | `atlas_wan.py` |
| `person.owner` | 住户人员实体（判断人在家） | `automations.yaml`、`my-home.lovelace.json` |
| `light.zhi_neng_cai_deng_2`、`light.zhi_neng_cai_deng_3` | 次卧双灯泡实体 ID | `automations.yaml`、`scripts.yaml`、`www/home-atlas/floorplan/home-floorplan.js` |
| `cover.dooya_curtain_0{1,2,3}_*` | 杜亚窗帘实体 ID | `www/home-atlas/floorplan/home-floorplan.js`、`my-home.lovelace.json` |
| `0001` / `0002` | 国网家庭电表与充电桩电表户号后四位 | `www/home-atlas/subpage-card.js`、`vehicle/charging-view.js`、`device-bindings.mjs` |
| `ha.example.com` | 公网反代域名 | `automations.yaml` |
| `YOUR_POSTGRES_PASSWORD` / `YOUR_AMAP_WEB_KEY` | TeslaMate 数据库密码与高德 Web 服务 Key | `export_teslamate.py`（建议通过环境变量注入） |

> **小技巧**：替换完成后，可以在 `/config` 下跑一遍检查，确认没有漏改的占位符：
> ```bash
> grep -rnE "YOUR_|AABBCCDDEE|192\.168\.1\.|ha\.example\.com" /config/configuration.yaml /config/automations.yaml /config/atlas_wan.py /config/export_teslamate.py
> ```

---

## 4. 注册前端资源与导入仪表盘

### 4.1 注册 3 个 JavaScript 模块资源

进入 Home Assistant：**设置 → 仪表盘 → 右上角（⋮）→ 资源 → 添加资源**，依次添加：

1. `/local/home-atlas/floorplan/home-floorplan.js` — 类型选 **JavaScript 模块**
2. `/local/home-atlas/subpage-card.js` — 类型选 **JavaScript 模块**
3. `/local/home-atlas/vehicle-card.js` — 类型选 **JavaScript 模块**

*（后续修改 JS 代码后，可在 URL 后加 `?v=2` 破缓存，或浏览器强刷。）*

### 4.2 启用 `home_atlas` 深色磨砂主题

1. 确认 `configuration.yaml` 中包含 `frontend: { themes: !include_dir_merge_named themes }`。
2. 重启 HA（或在 **开发者工具 → YAML → 主题** 中重载）。
3. 点击左下角个人头像 → 主题，选择 **Home Atlas**。

### 4.3 导入 `my-home.lovelace.json`

1. 进入 **设置 → 仪表盘 → 添加仪表盘**（例如标题 `我的家`，URL 填 `my-home`）。
2. 打开新仪表盘 → 右上角 **编辑仪表盘 →（⋮）→ 原始配置编辑器**。
3. 粘贴 [`homeassistant/dashboards/my-home.lovelace.json`](../homeassistant/dashboards/my-home.lovelace.json) 的全部内容（JSON 与 YAML 1.2 兼容）并保存。

内置 **12 个完整视图**：

| 序号 | 路径 | 视图名称 | 核心卡片 / 模块 |
| :---: | --- | --- | --- |
| 1 | `home` | 我的家 | `custom:home-floorplan`（3D 户型图与光场） |
| 2 | `weather` | 天气 | `custom:atlas-subpage-card` |
| 3 | `vacuum` | 清洁 | `custom:atlas-subpage-card`（石头扫地机） |
| 4 | `security` | 安防 | `custom:atlas-subpage-card`（ONVIF 摄像头） |
| 5 | `energy` | 能耗 | `custom:atlas-subpage-card`（`atlas-energy-panel`） |
| 6 | `tesla` | Tesla | `custom:atlas-vehicle-card`（驾驶舱/行程/账单/保养） |
| 7 | `mining` | 矿场 | `custom:atlas-subpage-card` |
| 8 | `network` | 网络 | `custom:atlas-subpage-card` |
| 9 | `media` | 客厅电视 | Sections + Mushroom 媒体播放器 |
| 10 | `printer` | 客厅打印机 | `custom:atlas-subpage-card`（震旦 IPP/SNMP） |
| 11 | `homepod` | 书房音箱 | Sections + Mushroom 媒体播放器 |
| 12 | `system` | 系统与设备 | Sections + 实体与设备总览 |

---

## 5. 烧录 ESPHome 杜亚窗帘节点

1. 根据 `esphome/dooya-curtains/secrets.yaml.example` 创建 `secrets.yaml` 并填入 Wi-Fi、API Key（可用 `openssl rand -base64 32` 生成）和 OTA 密码。
2. 将 **ESP32-C3** 的 `GPIO5`（TX）与 `GND` 接入杜亚电机串口（若电机为标准 RS485 差分口，需接 TTL-RS485 模块；若为杜亚 3.3V TTL 串口则直连，接线前务必核对电机接口电平）。
3. 按自己网段修改 `dooya-01.yaml` 中的 `static_ip`（或像 `dooya-02`/`03` 一样删除 `manual_ip` 改用 DHCP）。
4. 编译并烧录：
   ```bash
   cd esphome/dooya-curtains
   esphome run dooya-01.yaml
   ```
5. 在 HA **设置 → 设备与服务 → ESPHome** 中输入 `api_key` 添加设备。

---

## 6. 应用 LocalTuya 5.2.3 稳定性补丁

> [!WARNING]
> 该补丁基于 **LocalTuya `5.2.3`** 制作。打补丁前请先备份原始文件；如果以后通过 HACS 升级了 LocalTuya，请先确认上游是否已修复，再决定是否重新打补丁。

```bash
cd /config/custom_components/localtuya

# 1. 备份原始文件
cp light.py light.py.bak
cp common.py common.py.bak
cp pytuya/__init__.py pytuya/__init__.py.bak

# 2. 预检（不修改文件）
patch --dry-run -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch

# 3. 正式应用并重启 HA
patch -p0 < /path/to/home-atlas-ha/patches/localtuya-5.2.3-fixes.patch
```

**如需回滚**：
```bash
cd /config/custom_components/localtuya
mv light.py.bak light.py
mv common.py.bak common.py
mv pytuya/__init__.py.bak pytuya/__init__.py
```

---

## 7. 配置 Apple HomeKit 与 iPhone 桌面小组件

为了让 iPhone 锁屏/桌面小组件操控顺滑、不掉线：

1. **先在 HA 建立组辅助实体**（**设置 → 设备与服务 → 辅助元素 → 组**）：
   - **灯光组**（如 `light.ci_wo_zhu_deng`）：把次卧两颗灯泡合为一盏主灯，Apple 家庭里一个开关同步调光；
   - **窗帘组**（如 `cover.quan_wu_chuang_lian`）：聚合所有窗帘，支持一键全开/全关。
2. **主桥接器（Bridge 模式）**（**设置 → 设备与服务 → 添加集成 → HomeKit Bridge**）：
   - 模式选择 `bridge`，仅勾选需要控制的 `light` 和 `cover` 实体（优先暴露灯光组而非零散单灯）。
3. **独立配件桥接（Accessory 模式）**：
   - 电视（`media_player.*`）单独建一个 `accessory` 模式的 HomeKit 实例；
   - 摄像头（`camera.*`）单独建一个 `accessory` 模式的 HomeKit 实例，避免视频流拖慢灯光控制。
4. **配对并添加小组件**：用 iPhone「家庭」App 扫 HA 通知里的二维码配对，整理好房间名称后，在 iPhone 桌面/锁屏添加「家庭 → 控制」小组件即可。

---

## 8. 可选模块（FRP 穿透与 Grafana 看板）

### FRP over WSS 公网穿透
1. 下载对应 CPU 架构（`amd64` / `arm64`）的 `frpc` 二进制放到 `/config/frp/frpc`，执行 `chmod +x /config/frp/frpc`。
2. 复制 `frp/ensure_frpc.sh` 到 `/config/frp/ensure_frpc.sh`，执行 `chmod +x /config/frp/ensure_frpc.sh`。
3. 复制 `frp/frpc.toml.example` 到 `/config/frp/frpc.toml`，填入 VPS 地址和鉴权 Token。
4. 保留 `configuration.yaml` 中的 `shell_command.ensure_ha_frpc` 与 `automations.yaml` 中的 `ha_frpc_example_watchdog`。

### Grafana TeslaMate 驾驶舱
```bash
export GRAFANA_MCP_URL="http://你的宿主IP:9584/你的MCP路径"
python3 homeassistant/scripts/create_grafana_cockpit.py
```

---

## 9. 验收与排错清单

- **YAML 语法检查**：重启前先到 **开发者工具 → YAML → 检查配置**，确保无报错。
- **自定义卡片空白或报错**：打开浏览器控制台（`F12`）查看 `/local/home-atlas/...` 是否 404，确认资源类型选择的是 **JavaScript 模块**。
- **Tesla 驾驶舱没有历史行程**：到 **开发者工具 → 动作** 手动执行一次 `shell_command.export_teslamate`，确认 `/config/.cache/home_atlas/teslamate_data.json` 已生成，且登录后访问 `/api/atlas_vehicle_archive/history` 返回 `200 OK`。
- **夜间手机静默不触发关灯**：检查 `input_boolean.cw_night_phone_idle_auto_off` 为 `on`、`person.owner` 为 `home`，且 `sensor.atlas_router_wan` 属性中 `phone_online: true`、`phone_idle_minutes` 在锁屏后正常递增。
- **LocalTuya 灯泡调光卡顿或假离线**：确认 `localtuya-5.2.3-fixes.patch` 已成功打入并重启 HA，必要时检查 HA 日志中是否还有 `pytuya` 超时报错。

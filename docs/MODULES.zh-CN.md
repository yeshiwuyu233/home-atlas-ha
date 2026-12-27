# 模块拆解与单拆复用指南

[English](MODULES.md) | **简体中文** | [← 返回首页](../README.zh-CN.md) | [← 详细部署手册](DEPLOYMENT.zh-CN.md)

**Home Atlas** 的设计理念是「高内聚、可单拆」——你不需要照搬整个仓库，完全可以只挑自己最需要的一两个模块拿走复用。下面逐一拆解全部 8 个模块的实现原理与改造点。

---

## 1. Home Atlas 3D 户型图与实时光场

<p align="center">
  <img src="images/floorplan-home.png" alt="Home Atlas 3D 户型图看板" width="780" />
</p>

**核心文件**：
- `homeassistant/www/floorplan/home-1507x1044.png`
- `homeassistant/www/home-atlas/floorplan/home-floorplan.js`
- `homeassistant/www/home-atlas/floorplan/light-field.mjs`
- `homeassistant/www/home-atlas/floorplan/lighting-state.mjs`
- `homeassistant/www/home-atlas/device-bindings.mjs`

**实现原理**：
- 基于原生 Web Components 构建响应式深色磨砂界面（桌面三栏 / 平板适配 / 手机单栏），无需任何前端构建工具。
- `light-field.mjs` 实时读取各房间灯光实体的 `brightness` 与 `rgb_color`，在 3D 户型底图上叠加动态暖光/彩光光晕。
- `device-bindings.mjs` 采用弹性绑定策略：如果指定实体 ID 不存在，会自动按 HA 的 `platform` + 正则规则匹配（如 `braviatv`、`roborock`、`onvif`），并能根据电表户号后四位自动发现国网传感器。
- 点击任意房间或设备气泡，右侧控制栏立即展开该设备的开关、亮度/色温滑块、场景按钮、倒计时和定时开关。

**如何改造成你自己的家**：
1. 用酷家乐、Sweet Home 3D 或 Blender 渲染一张俯视户型图放到 `/config/www/floorplan/`，并按图片宽高比调整 `home-floorplan.js` 中的 `.scene { aspect-ratio: ... }`。
2. 修改 `home-floorplan.js` 第 90 行附近的 `DEFAULT_CURTAINS` 以及各房间灯光配置，替换为自己的实体 ID 和 `[x%, y%]` 百分比坐标。
3. 如使用不同品牌的电视、扫地机或摄像头，更新 `device-bindings.mjs` 中的 `legacyDevices` 与 `profiles` 匹配规则。

---

## 2. 多合一子页面与分时能耗账本引擎

<p align="center">
  <img src="images/energy-dashboard.png" alt="家庭能耗与电费账本" width="780" />
</p>

**核心文件**：
- `homeassistant/www/home-atlas/subpage-card.js`
- `homeassistant/www/home-atlas/energy-view.js`、`energy-model.js`
- `homeassistant/www/home-atlas/grid-bills-model.js`
- `homeassistant/www/home-atlas/charging-model.js`
- `homeassistant/www/home-atlas/environment-history.js`
- `homeassistant/www/home-atlas/energy/ledger.example.json`

**实现原理**：
- 单个自定义卡片 `custom:atlas-subpage-card` 通过配置项 `page`（`weather`、`vacuum`、`security`、`energy`、`mining`、`network`、`printer`）分发渲染不同子页面，保持全站视觉风格与顶部返回导航完全统一。
- `energy-model.js` 与 `grid-bills-model.js` 把实时国网电表实体与本地 JSON 账本（`/local/home-atlas/energy/ledger.json`）结合，呈现每日用电趋势、月度账单和居民阶梯电价进度。
- `charging-model.js` 内置峰谷分时电价模型（默认参考江苏省居民电动汽车充换电分时电价），用于核算每次家充的实际电费。

**如何复用与调整**：
- 若你所在地区的峰谷时段或电价不同，直接修改 `charging-model.js` 和 `grid-bills-model.js` 顶部的费率常量与时段区间。
- 复制 `energy/ledger.example.json` 为 `energy/ledger.json` 并填入历史月度账单，即可突破 HA Recorder 的短期历史保留限制。

---

## 3. Tesla 驾驶舱与零依赖 PostgreSQL 导出器

<p align="center">
  <img src="images/tesla-cockpit.png" alt="Tesla 车辆驾驶舱" width="780" />
</p>

**核心文件**：
- `homeassistant/teslamate_mqtt.yaml`
- `homeassistant/export_teslamate.py`
- `homeassistant/custom_components/atlas_vehicle_archive/`
- `homeassistant/www/home-atlas/vehicle-card.js` 与 `homeassistant/www/home-atlas/vehicle/*`
- `homeassistant/scripts/create_grafana_cockpit.py`

**架构亮点**：
- **实时与历史分离**：电量、续航、充电功率/电流、四轮胎压、车门/前后备箱状态由 `teslamate_mqtt.yaml` 实时推送；历史行程轨迹、充电记录与电池健康度则由 `export_teslamate.py` 每 5 分钟从 TeslaMate PostgreSQL 导出。
- **纯 Python 标准库 PG 客户端（`_MiniPG`）**：Home Assistant OS 默认不预装 `psycopg2`，且手动 `pip install` 会在系统升级后被清空。`_MiniPG` 仅靠标准库（`socket`/`struct`/`hashlib`/`hmac`）实现了 PostgreSQL v3 通信协议与 `SCRAM-SHA-256`/`MD5` 认证，彻底免维护。
- **鉴权只读交付，保护隐私**：导出的历史 JSON 存放在非公开目录 `/config/.cache/home_atlas/teslamate_data.json`，通过自研集成 `atlas_vehicle_archive` 在 `/api/atlas_vehicle_archive/history` 下以 `requires_auth = True` + `Cache-Control: private, no-store` 提供给前端，未登录用户无法访问任何定位轨迹。
- **内置高德纠偏（WGS-84 → GCJ-02）**：`export_teslamate.py` 与 `create_grafana_cockpit.py` 均内置坐标偏移转换，并配合 `teslamate_geo_cache.json` 本地缓存，大幅减少高德逆地理编码配额消耗。

**如何单拆复用**：
1. 按你的车辆编号调整 `teslamate_mqtt.yaml` 中的主题前缀（默认 `teslamate/cars/1/...`）。
2. 为 `export_teslamate.py` 配置环境变量 `TESLAMATE_PG_HOST`、`TESLAMATE_PG_PASS`、`AMAP_WEB_KEY`（可选 `AMAP_STRIP_PREFIXES` 用于缩短地址前缀）。
3. 在 `configuration.yaml` 启用 `atlas_vehicle_archive:` 并注册 `/local/home-atlas/vehicle-card.js`。

---

## 4. 智能灯光稳定性与体验闭环

<p align="center">
  <img src="images/lighting-control-panel.png" alt="Home Atlas 次卧双灯联动调控面板" width="760" />
</p>

**核心文件**：
- `patches/localtuya-5.2.3-fixes.patch`
- `homeassistant/automations.yaml`（`cw_lamp_power_restore_read_mode`、`cw_night_phone_idle_auto_off`、`cw_lamp_{1,2}_timer_and_schedule`）
- `homeassistant/scripts.yaml`（`cw_lamp_fade_sleep`、`cw_lamp_sleep_auto_fade`）
- `homeassistant/helpers.yaml.example`

### A. `localtuya-5.2.3-fixes.patch` 修复的 4 个根因

针对涂鸦 3.1 协议彩灯（`DP < 20`，14 位 `RRGGBBHHHHSSVV` 编码），原版 LocalTuya `5.2.3` 在 HA 灯光组与 Apple HomeKit 高频调光时非常容易抽风，本补丁一次根治 4 个问题：

| 编号 | 修改文件 | 原版 5.2.3 的 Bug 根因 | 补丁修复方案 |
| :---: | --- | --- | --- |
| 1 | `light.py` | 白光与彩灯切换时会在同一包里下发互相冲突的 DPS，缺少原生 `color_temp_kelvin` 属性，且首次同步前遇到 `None` 会抛异常。 | 重写 `async_turn_on` 模式分流（白光 / HS 彩光 / 场景互不冲突），补齐 Kelvin 色温属性与 `None` 防护，补充 `DP < 20` 编码兜底。 |
| 2 | `pytuya/__init__.py` | Apple 家庭快速拖动亮度/色温滑块会并发触发多次 `exchange()`，导致单 TCP 连接上 `seqno` 碰撞与 `TimeoutError`。 | 在 `TuyaProtocol.exchange()` 加入 `asyncio.Lock` 串行化请求。 |
| 3 | `pytuya/__init__.py` | 定时心跳会和正常控制包撞车，且单次心跳超时就直接断连，导致 Apple 家庭频繁报「无响应」。 | 控制指令执行期间跳过心跳，且容忍偶发抖动（连续 3 次心跳超时才断开重连）。 |
| 4 | `common.py`、`pytuya/__init__.py` | TCP 瞬断时挂起的 `wait_for` 要白等满整个超时时间，且指令直接丢弃，造成双灯亮度/开关不同步。 | `connection_lost` 立即中止挂起 Future；`set_dp` / `set_dps` 遇到瞬断自动重连并补发一次指令。 |

### B. 断电重连默认切换阅读模式（`cw_lamp_power_restore_read_mode`）

- **触发条件**：单颗灯泡状态从 `unavailable` 变为 `on`（`mode: parallel`，`max: 4`）。
- **设计巧思**：
  - 物理墙面开关断电再开电时，灯泡重新上电上线必然经历 `unavailable → on`：延迟 `500ms` 确认仍为 `on` 后，自动统一切到 `4500K · 85%` 专注阅读模式；
  - 平时软件关灯状态下如果路由器重启或 Wi-Fi 抖动，灯泡重连是 `unavailable → off`，**绝对不会半夜误亮**。

### C. 夜间手机静默自动渐暗关灯（`cw_night_phone_idle_auto_off` + `cw_lamp_sleep_auto_fade`）

- 每天 `22:30–06:00`，人在家且手机在线，当 Wi-Fi 流量静默满 `15 分钟`，触发 1 分钟（12 步）平滑渐暗直至熄灭。
- **防误关保护**：每 5 秒检查一次手机流量——如果渐暗过程中你重新拿起手机刷了一下（`binary_sensor.owner_phone_wi_fi_huo_yue == 'on'`），脚本立刻恢复原本亮度并中止关灯。

---

## 5. ESPHome 杜亚窗帘 UART 控制固件

**核心文件**：
- `esphome/dooya-curtains/dooya-01.yaml`（静态 IP 示例）
- `esphome/dooya-curtains/dooya-02.yaml`、`dooya-03.yaml`（DHCP 示例）
- `esphome/dooya-curtains/secrets.yaml.example`

**串口协议明细**（`9600 8N1`，TX 引脚 `GPIO5`）：

| 动作 | 十六进制数据帧 | 说明 |
| --- | --- | --- |
| 全开（`100%`） | `55 00 00 03 02 04 64 B2 E1` | 定位指令（`0x64` = 100） |
| 全关（`0%`） | `55 00 00 03 02 04 00 59 E0` | 定位指令（`0x00` = 0） |
| 停止 | `55 00 00 03 01 03 12 9C` | 电机立即停止 |
| 任意百分比（`0–100%`） | `55 00 00 03 02 04 <pct> <crc_hi> <crc_lo>` | 由 ESPHome lambda 动态拼帧并计算校验 |

**CRC-16 校验参数**：
- 初始值：`0x1804`
- 反转多项式：`0xA001`（对前 7 字节逐位右移异或）
- 字节序：大端追加（高字节 `crc >> 8` 在前，低字节 `crc & 0xFF` 在后）

**扩展更多窗帘**：复制 `dooya-02.yaml`，修改 `esphome.name`、`friendly_name` 与 `cover.name`，直接刷到新的 ESP32-C3 即可。

---

## 6. TP-Link 路由器 WAN 与手机静默感知

<p align="center">
  <img src="images/network-monitor.png" alt="家庭网络与 WAN 监控" width="780" />
</p>

**核心文件**：
- `homeassistant/atlas_wan.py`
- `homeassistant/atlas_wan.yaml`
- `homeassistant/atlas_wan_templates.yaml`
- `homeassistant/atlas_wan_credentials.json.example`

**工作原理**：
- 调用 TP-Link 本地 JSON 接口（先拉取 `get_encrypt_info` 随机数，再 MD5 摘要登录换取 `stok`，并用 `fcntl` 文件锁缓存会话到 `/config/.cache/atlas_wan_session.json`，防止并发登录冲突）。
- 一次轮询同时采集 `wan_status`（宽带实时上下行速率）和 `hosts_info`（指定手机实时流量 + 打印机 Wi-Fi 信号强度 RSSI 与 SSID）。
- 当手机上下行总速率 `>= 2560 B/s`（`2.5 KB/s`）时判定为「活跃」，并将最近活跃时间戳持久化到 `/config/.cache/atlas_phone_idle.json`，精准计算 `phone_idle_minutes`。

**免改代码环境变量**：
- `ATLAS_ROUTER_URL`（默认 `http://192.168.1.1/`）
- `ATLAS_ROUTER_CREDENTIALS`（默认 `/config/.storage/atlas_wan_credentials.json`）
- `ATLAS_PHONE_MAC`（大写无分隔符 MAC，如 `AABBCCDDEEFF`）
- `ATLAS_PRINTER_MAC`（大写无分隔符 MAC，如 `AABBCCDDEE01`）
- `ATLAS_PHONE_ACTIVE_BPS`（活跃阈值，默认 `2560` 字节/秒）

---

## 7. 震旦 AD 220MNW IPP/SNMP 打印机桥接

<p align="center">
  <img src="images/printer-workbench.png" alt="震旦打印机 IPP/SNMP 工作台" width="780" />
</p>

**核心文件**：
- `homeassistant/custom_components/aurora_printer/`
- `homeassistant/configuration.yaml`（SNMP 传感器部分）

**能力清单**：
- **带鉴权的后端 HTTP API**（`requires_auth = True`）：
  - `GET /api/aurora_printer/status`：直连 IPP (`631`) 获取打印机状态、中文故障提示（缺纸/卡纸/盖板未关/碳粉偏低等）及任务队列；
  - `POST /api/aurora_printer/print`：接收图片上传（最大 15 MB），通过 Pillow 缩放并编码为 **600 DPI A4 Apple URF（`4960x7015`）**（PackBits RLE 压缩），直接推送到 `ipp://<PRINTER_HOST>:631/ipp/print` 打印，无需额外部署 CUPS；
  - `POST /api/aurora_printer/cancel`：取消排队中或正在打印的任务。
- **SNMP v2c 监控**（`configuration.yaml`）：采集碳粉剩余百分比（`1.3.6.1.2.1.43.11.1.1.9.1.1`）、运行状态、硬件告警、TCP 连接数与开机时长。

**如何复用**：只需修改 `custom_components/aurora_printer/__init__.py` 中的 `PRINTER_HOST` 以及 `configuration.yaml` 中 SNMP 的 `host:`。除震旦 AD 220MNW 外，大多数支持 AirPrint / Apple URF 的 IPP 网络激光打印机也可直接复用。

---

## 8. FRP over WSS 隧道守护与热重启

**核心文件**：
- `frp/ensure_frpc.sh`
- `frp/frpc.toml.example`
- `homeassistant/automations.yaml`（`ha_frpc_example_watchdog`）

**工作原理**：
- 每次运行时计算 `/config/frp/frpc.toml` 的 `sha256sum`，并与 `/config/frp/.frpc.toml.sha256` 比对。
- 若 `frpc` 正在运行且配置哈希未变，直接 `exit 0`，几乎零开销。
- 若 `frpc` 意外退出，**或者你修改了 `frpc.toml`**，脚本自动杀掉旧进程、刷新哈希文件，并以 `nohup` 后台拉起新隧道。
- 由 HA 启动事件与每 5 分钟一次的 `time_pattern` 自动保活。

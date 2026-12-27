import os, urllib.request, json

url = os.environ.get('GRAFANA_MCP_URL', 'http://192.168.1.25:9584/YOUR_PRIVATE_PATH')
def mcp_call(tool, args):
    req_data = {'jsonrpc': '2.0', 'id': 1, 'method': 'tools/call', 'params': {'name': tool, 'arguments': args}}
    req = urllib.request.Request(url, data=json.dumps(req_data).encode('utf-8'), headers={'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream'})
    with urllib.request.urlopen(req) as resp:
        raw = resp.read().decode('utf-8')
        for line in raw.splitlines():
            if line.startswith('data: '):
                return json.loads(json.loads(line[6:])['result']['content'][0]['text'])

ds = {"type": "grafana-postgresql-datasource", "uid": "TeslaMate"}

def q(sql, fmt="table"):
    return [{
        "datasource": ds,
        "editorMode": "code",
        "format": fmt,
        "rawQuery": True,
        "rawSql": sql,
        "refId": "A",
        "sql": {
            "columns": [{"parameters": [], "type": "function"}],
            "groupBy": [{"property": {"type": "string"}, "type": "groupBy"}],
            "limit": 50
        }
    }]

# WGS-84 to GCJ-02 helper CTE for accurate Amap (高德地图) placement
GCJ02_PROJECTION = """
delta AS (
    SELECT
        *,
        (wlon - 105.0) AS x,
        (wlat - 35.0) AS y
    FROM pts
),
calc AS (
    SELECT
        *,
        (-100.0 + 2.0*x + 3.0*y + 0.2*y*y + 0.1*x*y + 0.2*sqrt(abs(x))
         + (20.0*sin(6.0*x*pi()) + 20.0*sin(2.0*x*pi())) * 2.0 / 3.0
         + (20.0*sin(y*pi()) + 40.0*sin(y/3.0*pi())) * 2.0 / 3.0
         + (160.0*sin(y/12.0*pi()) + 320.0*sin(y*pi()/30.0)) * 2.0 / 3.0) AS dlat,
        (300.0 + x + 2.0*y + 0.1*x*x + 0.1*x*y + 0.1*sqrt(abs(x))
         + (20.0*sin(6.0*x*pi()) + 20.0*sin(2.0*x*pi())) * 2.0 / 3.0
         + (20.0*sin(x*pi()) + 40.0*sin(x/3.0*pi())) * 2.0 / 3.0
         + (150.0*sin(x/12.0*pi()) + 300.0*sin(x/30.0*pi())) * 2.0 / 3.0) AS dlon,
        (wlat / 180.0 * pi()) AS radlat,
        0.00669342162296594323::float8 AS ee,
        6378245.0::float8 AS a
    FROM delta
)
SELECT
    to_char((date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI:SS') AS "时间",
    round((wlat + (dlat * 180.0) / ((a * (1.0 - ee)) / (power(1.0 - ee * sin(radlat) * sin(radlat), 1.5)) * pi()))::numeric, 6) AS latitude,
    round((wlon + (dlon * 180.0) / (a / sqrt(1.0 - ee * sin(radlat) * sin(radlat)) * cos(radlat) * pi()))::numeric, 6) AS longitude,
    battery_level AS "电量%",
    COALESCE(speed, 0) AS "车速(km/h)",
    COALESCE(power, 0) AS "功率(kW)"
FROM calc
"""

route_sql = """
WITH numbered AS (
    SELECT
        drive_id,
        date,
        latitude AS wlat,
        longitude AS wlon,
        battery_level,
        speed,
        power,
        ROW_NUMBER() OVER (PARTITION BY drive_id ORDER BY date ASC) AS rn,
        COUNT(*) OVER (PARTITION BY drive_id) AS total_cnt
    FROM positions
    WHERE car_id = 1
      AND drive_id IS NOT NULL
      AND drive_id IN ($drive_id)
      AND latitude IS NOT NULL
      AND longitude IS NOT NULL
),
pts AS (
    SELECT drive_id, date, wlat, wlon, battery_level, speed, power
    FROM numbered
    WHERE rn = 1 OR rn = total_cnt OR (rn % GREATEST(1, (total_cnt / 400)::int)) = 0
    ORDER BY date ASC
),
""" + GCJ02_PROJECTION + " ORDER BY \"时间\" ASC;"

current_pos_sql = """
WITH pts AS (
    SELECT
        date,
        latitude AS wlat,
        longitude AS wlon,
        battery_level,
        speed,
        power
    FROM positions
    WHERE car_id = 1 AND latitude IS NOT NULL AND longitude IS NOT NULL
    ORDER BY date DESC
    LIMIT 1
),
""" + GCJ02_PROJECTION + ";"

stat_text_opts = {
    "orientation": "auto",
    "graphMode": "none",
    "textMode": "value_and_name",
    "colorMode": "value",
    "justifyMode": "center",
    "reduceOptions": {"calcs": ["lastNotNull"], "fields": "/.*/", "values": False}
}

dashboard = {
    "uid": "model3_cockpit",
    "title": "外星人 · Model 3 综合驾驶舱",
    "tags": ["tesla", "model3"],
    "timezone": "browser",
    "refresh": "1m",
    "time": {"from": "now-24h", "to": "now"},
    "templating": {
        "list": [
            {
                "name": "trip_date",
                "label": "选择日期",
                "type": "query",
                "datasource": ds,
                "query": "SELECT DISTINCT to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS __value, to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS __text FROM drives WHERE car_id = 1 ORDER BY __value DESC;",
                "refresh": 2,
                "multi": True,
                "includeAll": True,
                "sort": 0,
                "hide": 0
            },
            {
                "name": "drive_id",
                "label": "选择行程",
                "type": "query",
                "datasource": ds,
                "query": "SELECT id AS __value, '#' || id || ' · ' || to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') || ' (' || round(distance::numeric, 1) || 'km · ' || duration_min || '分)' AS __text FROM drives WHERE car_id = 1 AND to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') IN ($trip_date) ORDER BY start_date DESC;",
                "refresh": 2,
                "multi": True,
                "includeAll": True,
                "sort": 0,
                "hide": 0
            }
        ]
    },
    "panels": [
        # Row 1: 4 Core KPI stats (y=0, h=4)
        {
            "id": 1, "type": "stat", "title": "当前电量", "gridPos": {"x": 0, "y": 0, "w": 6, "h": 4},
            "datasource": ds,
            "targets": q("SELECT battery_level AS \"当前电量\", usable_battery_level AS \"可用电量\" FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1;"),
            "options": {"reduceOptions": {"calcs": ["lastNotNull"], "fields": "", "values": False}, "textMode": "value_and_name"},
            "fieldConfig": {"defaults": {"unit": "percent", "color": {"mode": "thresholds"}, "thresholds": {"steps": [{"color": "red", "value": 0}, {"color": "orange", "value": 20}, {"color": "green", "value": 50}]}}}
        },
        {
            "id": 2, "type": "stat", "title": "表显续航", "gridPos": {"x": 6, "y": 0, "w": 6, "h": 4},
            "datasource": ds,
            "targets": q("SELECT round(rated_battery_range_km::numeric, 1) AS \"表显续航\" FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1;"),
            "fieldConfig": {"defaults": {"unit": " km", "decimals": 1, "color": {"fixedColor": "light-blue", "mode": "fixed"}}}
        },
        {
            "id": 3, "type": "stat", "title": "总里程", "gridPos": {"x": 12, "y": 0, "w": 6, "h": 4},
            "datasource": ds,
            "targets": q("SELECT round(odometer::numeric, 1) AS \"总里程\" FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1;"),
            "fieldConfig": {"defaults": {"unit": " km", "decimals": 1, "color": {"fixedColor": "text", "mode": "fixed"}}}
        },
        {
            "id": 5, "type": "stat", "title": "车内 / 车外温度", "gridPos": {"x": 18, "y": 0, "w": 6, "h": 4},
            "datasource": ds,
            "targets": q("SELECT round(inside_temp::numeric, 1) AS \"车内\", round(outside_temp::numeric, 1) AS \"车外\" FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1;"),
            "fieldConfig": {"defaults": {"unit": "celsius", "decimals": 1}}
        },
        # Row 2: Amap Geomap (w=14, h=10) + Per-trip Table side-by-side (w=10, h=10)
        {
            "id": 7, "type": "geomap", "title": "车辆位置与轨迹点（高德地图）", "gridPos": {"x": 0, "y": 4, "w": 14, "h": 10},
            "datasource": ds,
            "targets": [
                {
                    "datasource": ds, "editorMode": "code", "format": "table",
                    "rawQuery": True, "rawSql": route_sql, "refId": "A",
                    "sql": {"columns": [{"parameters": [], "type": "function"}], "groupBy": [{"property": {"type": "string"}, "type": "groupBy"}], "limit": 50}
                },
                {
                    "datasource": ds, "editorMode": "code", "format": "table",
                    "rawQuery": True, "rawSql": current_pos_sql, "refId": "B",
                    "sql": {"columns": [{"parameters": [], "type": "function"}], "groupBy": [{"property": {"type": "string"}, "type": "groupBy"}], "limit": 50}
                }
            ],
            "options": {
                "view": {"id": "fit", "allLayers": False, "layer": "行驶轨迹", "padding": 25, "lat": 31.1297, "lon": 120.6436, "zoom": 13},
                "basemap": {
                    "type": "xyz",
                    "name": "高德地图",
                    "config": {
                        "url": "https://wprd01.is.autonavi.com/appmaptile?x={x}&y={y}&z={z}&lang=zh_cn&size=1&scl=1&style=7",
                        "attribution": "高德地图"
                    }
                },
                "controls": {"showZoom": True, "mouseWheelZoom": True, "showAttribution": False, "showScale": True},
                "layers": [
                    {
                        "type": "markers",
                        "name": "行驶轨迹",
                        "filterData": {"id": "byRefId", "options": "A"},
                        "tooltip": True,
                        "config": {
                            "showLegend": False,
                            "style": {
                                "symbol": {"fixed": "img/icons/marker/circle.svg", "mode": "fixed"},
                                "color": {"fixed": "#2563eb", "mode": "fixed"},
                                "opacity": 0.85,
                                "size": {"fixed": 5, "mode": "fixed"}
                            }
                        }
                    },
                    {
                        "type": "markers",
                        "name": "当前位置",
                        "filterData": {"id": "byRefId", "options": "B"},
                        "tooltip": True,
                        "config": {
                            "showLegend": False,
                            "style": {
                                "symbol": {"fixed": "img/icons/marker/triangle.svg", "mode": "fixed"},
                                "size": {"fixed": 18, "mode": "fixed"},
                                "color": {"fixed": "#ef4444", "mode": "fixed"},
                                "opacity": 1
                            }
                        }
                    }
                ]
            }
        },
        {
            "id": 11, "type": "table", "title": "分段出行统计（按所选日期联动）", "gridPos": {"x": 14, "y": 4, "w": 10, "h": 10},
            "datasource": ds,
            "targets": q("SELECT '#' || id AS \"行程\", to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS \"出发\", round(distance::numeric, 1) AS \"里程km\", duration_min AS \"耗时分\", speed_max AS \"极速\", start_ideal_range_km::int AS \"起续航\", end_ideal_range_km::int AS \"终续航\" FROM drives WHERE car_id = 1 AND to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') IN ($trip_date) ORDER BY start_date DESC LIMIT 30;")
        },
        # Row 3: TPMS + Climate (y=14, h=5)
        {
            "id": 8, "type": "stat", "title": "四轮胎压 (TPMS)", "gridPos": {"x": 0, "y": 14, "w": 12, "h": 5},
            "datasource": ds,
            "targets": q("SELECT tpms_pressure_fl AS \"左前\", tpms_pressure_fr AS \"右前\", tpms_pressure_rl AS \"左后\", tpms_pressure_rr AS \"右后\" FROM positions WHERE car_id = 1 AND tpms_pressure_fl IS NOT NULL ORDER BY date DESC LIMIT 1;"),
            "options": {"orientation": "horizontal", "graphMode": "none", "textMode": "value_and_name"},
            "fieldConfig": {"defaults": {"unit": "pressurebar", "decimals": 2, "thresholds": {"steps": [{"color": "red", "value": 0}, {"color": "orange", "value": 2.3}, {"color": "green", "value": 2.5}, {"color": "orange", "value": 3.2}]}}}
        },
        {
            "id": 14, "type": "stat", "title": "空调与座舱设置", "gridPos": {"x": 12, "y": 14, "w": 12, "h": 5},
            "datasource": ds,
            "targets": q("SELECT CASE WHEN is_climate_on THEN '开启' ELSE '关闭' END AS \"空调状态\", round(driver_temp_setting::numeric, 1)::text || ' °C' AS \"主驾设定\", round(passenger_temp_setting::numeric, 1)::text || ' °C' AS \"副驾设定\", COALESCE(fan_status, 0)::text || ' 档' AS \"风速\", CASE WHEN is_front_defroster_on THEN '开启' ELSE '关闭' END AS \"前除霜\", CASE WHEN is_rear_defroster_on THEN '开启' ELSE '关闭' END AS \"后除霜\" FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1;"),
            "options": stat_text_opts,
            "fieldConfig": {"defaults": {"color": {"fixedColor": "light-blue", "mode": "fixed"}}}
        },
        # Row 4: Battery & Range trend + States log (y=19, h=7)
        {
            "id": 9, "type": "timeseries", "title": "电量与续航变化曲线", "gridPos": {"x": 0, "y": 19, "w": 14, "h": 7},
            "datasource": ds,
            "targets": q("SELECT date AS time, battery_level AS \"电量 (%)\", round(rated_battery_range_km::numeric, 1) AS \"续航 (km)\" FROM positions WHERE car_id = 1 AND $__timeFilter(date) ORDER BY date ASC;", "time_series"),
            "fieldConfig": {"defaults": {"custom": {"drawStyle": "line", "lineInterpolation": "smooth", "fillOpacity": 15, "pointSize": 4}}}
        },
        {
            "id": 10, "type": "table", "title": "车辆状态记录（休眠 / 在线 / 离线）", "gridPos": {"x": 14, "y": 19, "w": 10, "h": 7},
            "datasource": ds,
            "targets": q("SELECT to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS \"开始\", CASE state::text WHEN 'asleep' THEN '休眠' WHEN 'online' THEN '在线' WHEN 'offline' THEN '离线' WHEN 'charging' THEN '充电中' WHEN 'driving' THEN '行驶中' ELSE state::text END AS \"状态\", round((EXTRACT(EPOCH FROM (COALESCE(end_date AT TIME ZONE 'UTC', NOW()) - (start_date AT TIME ZONE 'UTC'))) / 60.0)::numeric, 1) AS \"时长(分)\", COALESCE(to_char((end_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI'), '进行中') AS \"结束\" FROM states WHERE car_id = 1 ORDER BY start_date DESC LIMIT 20;")
        },
        # Row 5: Temperature trend + Recent Charges (y=26, h=7)
        {
            "id": 16, "type": "timeseries", "title": "车内 / 车外温度变化曲线", "gridPos": {"x": 0, "y": 26, "w": 12, "h": 7},
            "datasource": ds,
            "targets": q("SELECT date AS time, round(inside_temp::numeric, 1) AS \"车内温度 (°C)\", round(outside_temp::numeric, 1) AS \"车外温度 (°C)\" FROM positions WHERE car_id = 1 AND $__timeFilter(date) ORDER BY date ASC;", "time_series"),
            "fieldConfig": {"defaults": {"unit": "celsius", "custom": {"drawStyle": "line", "lineInterpolation": "smooth", "fillOpacity": 12, "pointSize": 4}}}
        },
        {
            "id": 12, "type": "table", "title": "最近充电记录", "gridPos": {"x": 12, "y": 26, "w": 12, "h": 7},
            "datasource": ds,
            "targets": q("SELECT to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS \"开始\", round(charge_energy_added::numeric, 2) AS \"充入kWh\", start_battery_level AS \"起始%\", end_battery_level AS \"结束%\", duration_min AS \"时长分\" FROM charging_processes WHERE car_id = 1 ORDER BY start_date DESC LIMIT 15;")
        },
        # Row 6: Battery Health Section (y=33, h=6)
        {
            "id": 18, "type": "stat", "title": "电池健康与容量评估", "gridPos": {"x": 0, "y": 33, "w": 10, "h": 6},
            "datasource": ds,
            "targets": q("""
                SELECT
                    COALESCE((SELECT round(rated_battery_range_km::numeric, 1)::text || ' km' FROM positions WHERE car_id = 1 AND battery_level = 100 ORDER BY date DESC LIMIT 1), '待满充') AS "实测100%续航",
                    (SELECT round((rated_battery_range_km * 100.0 / NULLIF(battery_level, 0))::numeric, 1)::text || ' km' FROM positions WHERE car_id = 1 AND battery_level >= 15 ORDER BY date DESC LIMIT 1) AS "当前折算满电",
                    (SELECT (battery_level - COALESCE(usable_battery_level, battery_level))::text || ' %' FROM positions WHERE car_id = 1 ORDER BY date DESC LIMIT 1) AS "BMS低温锁电",
                    COALESCE((SELECT round(SUM(charge_energy_added)::numeric, 1)::text || ' kWh' FROM charging_processes WHERE car_id = 1), '0 kWh') AS "累计记录充电";
            """),
            "options": stat_text_opts,
            "fieldConfig": {"defaults": {"color": {"fixedColor": "super-light-green", "mode": "fixed"}}}
        },
        {
            "id": 19, "type": "timeseries", "title": "电池健康趋势（100% 满电折算续航曲线）", "gridPos": {"x": 10, "y": 33, "w": 14, "h": 6},
            "datasource": ds,
            "targets": q("""
                WITH pts AS (
                    SELECT
                        date,
                        rated_battery_range_km * 100.0 / NULLIF(battery_level, 0) AS full_km,
                        ROW_NUMBER() OVER (ORDER BY date ASC) AS rn,
                        COUNT(*) OVER () AS total_cnt
                    FROM positions
                    WHERE car_id = 1 AND battery_level >= 20 AND rated_battery_range_km > 0 AND $__timeFilter(date)
                )
                SELECT date AS time, round(full_km::numeric, 1) AS "折算满电续航 (km)"
                FROM pts
                WHERE rn = 1 OR rn = total_cnt OR (rn % GREATEST(1, (total_cnt / 300)::int)) = 0
                ORDER BY date ASC;
            """, "time_series"),
            "fieldConfig": {"defaults": {"unit": " km", "decimals": 1, "custom": {"drawStyle": "line", "lineInterpolation": "smooth", "fillOpacity": 15, "pointSize": 4}}}
        }
    ]
}

r1 = mcp_call('ha_manage_app', {
    'slug': 'a0d7b954_grafana',
    'method': 'POST',
    'path': '/api/dashboards/db',
    'body': {'dashboard': dashboard, 'folderUid': 'ag5cak7v8t1c0c', 'overwrite': True}
})
print('Update cockpit dashboard:', r1.get('status_code'), r1.get('response'))

dash_id = r1.get('response', {}).get('id')
if dash_id:
    r2 = mcp_call('ha_manage_app', {
        'slug': 'a0d7b954_grafana',
        'method': 'PUT',
        'path': '/api/org/preferences',
        'body': {'homeDashboardId': dash_id}
    })
    print('Set home dashboard:', r2.get('status_code'), r2.get('response'))

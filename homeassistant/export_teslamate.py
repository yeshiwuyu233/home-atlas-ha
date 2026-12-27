import base64
import datetime
import fcntl
import hashlib
import hmac
import json
import math
import os
import socket
import struct
import urllib.request

PG_HOST = os.environ.get("TESLAMATE_PG_HOST", "db21ed7f-postgres-latest")
PG_PORT = int(os.environ.get("TESLAMATE_PG_PORT", "5432"))
PG_USER = os.environ.get("TESLAMATE_PG_USER", "postgres")
PG_PASS = os.environ.get("TESLAMATE_PG_PASS", "YOUR_POSTGRES_PASSWORD")
PG_DB = os.environ.get("TESLAMATE_PG_DB", "postgres")
AMAP_KEY = os.environ.get("AMAP_WEB_KEY", "YOUR_AMAP_WEB_KEY")
AMAP_STRIP_PREFIXES = [p.strip() for p in os.environ.get("AMAP_STRIP_PREFIXES", "").split(",") if p.strip()]
OUT_PATH = os.environ.get("TESLAMATE_OUT", "/config/.cache/home_atlas/teslamate_data.json")
CACHE_PATH = os.environ.get("TESLAMATE_CACHE", "/config/.cache/home_atlas/teslamate_points_cache.json")
GEO_CACHE_PATH = os.environ.get("TESLAMATE_GEO_CACHE", "/config/.cache/home_atlas/teslamate_geo_cache.json")


def load_json_file(path):
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {}


def save_json_file(path, obj):
    try:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path + ".tmp", "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
        os.replace(path + ".tmp", path)
    except Exception:
        pass


def amap_regeo(lat, lon, geo_cache):
    if lat is None or lon is None or not AMAP_KEY:
        return ""
    key = f"{lat:.4f},{lon:.4f}"
    if key in geo_cache:
        return geo_cache[key]
    try:
        u = f"https://restapi.amap.com/v3/geocode/regeo?key={AMAP_KEY}&location={lon:.6f},{lat:.6f}&extensions=all&radius=200"
        with urllib.request.urlopen(u, timeout=6) as resp:
            d = json.loads(resp.read().decode("utf-8"))
        if d.get("status") != "1":
            return ""
        rg = d.get("regeocode") or {}
        aois = rg.get("aois") or []
        pois = rg.get("pois") or []
        ac = rg.get("addressComponent") or {}
        name = ""
        if aois and isinstance(aois[0], dict) and aois[0].get("name"):
            name = aois[0]["name"]
        elif pois and isinstance(pois[0], dict) and pois[0].get("name"):
            name = pois[0]["name"]
        else:
            sn = ac.get("streetNumber") or {}
            st = sn.get("street") if isinstance(sn, dict) else ""
            if isinstance(st, str) and st:
                name = st
            elif isinstance(ac.get("township"), str) and ac.get("township"):
                name = ac["township"]
            else:
                fa = rg.get("formatted_address") or ""
                if isinstance(fa, str):
                    for prefix in AMAP_STRIP_PREFIXES:
                        fa = fa.replace(prefix, "")
                    name = fa[:14]
        if name:
            geo_cache[key] = name
        return name
    except Exception:
        return ""


def wgs84_to_gcj02(lat, lon):
    if lat is None or lon is None:
        return None, None
    a = 6378245.0
    ee = 0.00669342162296594323
    x = lon - 105.0
    y = lat - 35.0
    dlat = (
        -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * math.sqrt(abs(x))
        + (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
        + (20.0 * math.sin(y * math.pi) + 40.0 * math.sin(y / 3.0 * math.pi)) * 2.0 / 3.0
        + (160.0 * math.sin(y / 12.0 * math.pi) + 320.0 * math.sin(y * math.pi / 30.0)) * 2.0 / 3.0
    )
    dlon = (
        300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * math.sqrt(abs(x))
        + (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
        + (20.0 * math.sin(x * math.pi) + 40.0 * math.sin(x / 3.0 * math.pi)) * 2.0 / 3.0
        + (150.0 * math.sin(x / 12.0 * math.pi) + 300.0 * math.sin(x / 30.0 * math.pi)) * 2.0 / 3.0
    )
    radlat = lat / 180.0 * math.pi
    magic = math.sin(radlat)
    magic = 1.0 - ee * magic * magic
    sqrtmagic = math.sqrt(magic)
    dlat = (dlat * 180.0) / ((a * (1.0 - ee)) / (magic * sqrtmagic) * math.pi)
    dlon = (dlon * 180.0) / (a / sqrtmagic * math.cos(radlat) * math.pi)
    return round(lat + dlat, 6), round(lon + dlon, 6)


class _MiniPG:
    def __init__(self, host, port, user, password, database):
        self.s = socket.create_connection((host, port), timeout=15)
        params = f"user\x00{user}\x00database\x00{database}\x00\x00".encode("utf-8")
        self.s.sendall(struct.pack("!II", len(params) + 8, 196608) + params)
        self._auth(user, password)

    def _recv_exact(self, n):
        buf = bytearray()
        while len(buf) < n:
            chunk = self.s.recv(n - len(buf))
            if not chunk:
                raise EOFError("PG connection closed")
            buf += chunk
        return bytes(buf)

    def _read_msg(self):
        t = self._recv_exact(1)
        ln = struct.unpack("!I", self._recv_exact(4))[0]
        return t, self._recv_exact(ln - 4)

    def _send_msg(self, t, payload):
        self.s.sendall(t + struct.pack("!I", len(payload) + 4) + payload)

    def _auth(self, user, password):
        scram_state = {}
        while True:
            t, body = self._read_msg()
            if t == b"R":
                code = struct.unpack("!I", body[:4])[0]
                if code == 0:
                    continue
                elif code == 3:
                    self._send_msg(b"p", password.encode("utf-8") + b"\x00")
                elif code == 5:
                    salt = body[4:8]
                    h1 = hashlib.md5((password + user).encode("utf-8")).hexdigest().encode("ascii")
                    h2 = "md5" + hashlib.md5(h1 + salt).hexdigest()
                    self._send_msg(b"p", h2.encode("ascii") + b"\x00")
                elif code == 10:
                    nonce = base64.b64encode(os.urandom(18)).decode("ascii")
                    c_bare = f"n=,r={nonce}"
                    scram_state = {"nonce": nonce, "c_bare": c_bare}
                    msg = ("n,," + c_bare).encode("utf-8")
                    mech = b"SCRAM-SHA-256\x00"
                    self._send_msg(b"p", mech + struct.pack("!I", len(msg)) + msg)
                elif code == 11:
                    s_first = body[4:].decode("utf-8")
                    kv = dict(p.split("=", 1) for p in s_first.split(","))
                    salt = base64.b64decode(kv["s"])
                    iters = int(kv["i"])
                    s_nonce = kv["r"]
                    salted = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iters)
                    ckey = hmac.new(salted, b"Client Key", hashlib.sha256).digest()
                    skey = hashlib.sha256(ckey).digest()
                    c_no_proof = f"c=biws,r={s_nonce}"
                    auth_msg = f"{scram_state['c_bare']},{s_first},{c_no_proof}".encode("utf-8")
                    csig = hmac.new(skey, auth_msg, hashlib.sha256).digest()
                    proof = base64.b64encode(bytes(a ^ b for a, b in zip(ckey, csig))).decode("ascii")
                    self._send_msg(b"p", f"{c_no_proof},p={proof}".encode("utf-8"))
                elif code == 12:
                    continue
                else:
                    raise RuntimeError(f"Unsupported PG auth code: {code}")
            elif t == b"Z":
                return
            elif t == b"E":
                raise RuntimeError(f"PG auth error: {body.decode('utf-8', errors='replace')}")

    def query(self, sql):
        self._send_msg(b"Q", sql.encode("utf-8") + b"\x00")
        cols = []
        rows = []
        err = None
        while True:
            t, body = self._read_msg()
            if t == b"T":
                n = struct.unpack("!H", body[:2])[0]
                pos = 2
                cols = []
                for _ in range(n):
                    end = body.index(b"\x00", pos)
                    name = body[pos:end].decode("utf-8")
                    pos = end + 1
                    _, _, oid, _, _, _ = struct.unpack("!IhIhih", body[pos:pos + 18])
                    pos += 18
                    cols.append((name, oid))
            elif t == b"D":
                n = struct.unpack("!H", body[:2])[0]
                pos = 2
                row = {}
                for i in range(n):
                    ln = struct.unpack("!i", body[pos:pos + 4])[0]
                    pos += 4
                    name, oid = cols[i]
                    if ln == -1:
                        row[name] = None
                    else:
                        raw = body[pos:pos + ln].decode("utf-8")
                        pos += ln
                        if oid in (20, 21, 23):
                            row[name] = int(raw)
                        elif oid in (700, 701, 1700):
                            row[name] = float(raw)
                        elif oid == 16:
                            row[name] = raw == "t"
                        else:
                            row[name] = raw
                rows.append(row)
            elif t == b"E":
                err = body.decode("utf-8", errors="replace")
            elif t == b"Z":
                if err:
                    raise RuntimeError(f"PG query error: {err}")
                return rows

    def close(self):
        try:
            self._send_msg(b"X", b"")
        except Exception:
            pass
        self.s.close()


_PG_CONN = None


def query_grafana(sql):
    global _PG_CONN
    if _PG_CONN is None:
        _PG_CONN = _MiniPG(PG_HOST, PG_PORT, PG_USER, PG_PASS, PG_DB)
    return _PG_CONN.query(sql)


def build_payload(runner=query_grafana):
    drives = runner("""
        WITH pos_agg AS (
            SELECT
                drive_id,
                MAX(date) AS max_date,
                MIN(date) AS min_date,
                round(GREATEST(0, MAX(odometer) - MIN(odometer))::numeric, 1)::float8 AS calc_dist,
                GREATEST(1, ROUND(EXTRACT(EPOCH FROM (MAX(date) - MIN(date))) / 60.0))::int AS calc_dur,
                COALESCE(MAX(speed), 0)::int AS calc_speed_max,
                (ARRAY_AGG(COALESCE(ideal_battery_range_km, rated_battery_range_km) ORDER BY date ASC) FILTER (WHERE COALESCE(ideal_battery_range_km, rated_battery_range_km) IS NOT NULL))[1]::int AS calc_start_range,
                (ARRAY_AGG(COALESCE(ideal_battery_range_km, rated_battery_range_km) ORDER BY date DESC) FILTER (WHERE COALESCE(ideal_battery_range_km, rated_battery_range_km) IS NOT NULL))[1]::int AS calc_end_range,
                (ARRAY_AGG(battery_level ORDER BY date ASC) FILTER (WHERE battery_level IS NOT NULL))[1]::int AS start_pct,
                (ARRAY_AGG(battery_level ORDER BY date DESC) FILTER (WHERE battery_level IS NOT NULL))[1]::int AS end_pct
            FROM positions
            WHERE car_id = 1 AND drive_id IS NOT NULL
            GROUP BY drive_id
        )
        SELECT
            d.id,
            to_char((d.start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS date_str,
            to_char((d.start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS start_str,
            to_char((COALESCE(d.end_date, p.max_date) AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'HH24:MI') AS end_str,
            (d.end_date IS NULL AND p.max_date >= (NOW() AT TIME ZONE 'UTC') - INTERVAL '15 minutes') AS in_progress,
            COALESCE(round(d.distance::numeric, 1)::float8, p.calc_dist, 0.0) AS distance_km,
            COALESCE(d.duration_min, p.calc_dur, 0) AS duration_min,
            GREATEST(COALESCE(d.speed_max, 0), COALESCE(p.calc_speed_max, 0)) AS speed_max,
            COALESCE(d.start_ideal_range_km, d.start_rated_range_km, p.calc_start_range)::int AS start_range,
            COALESCE(d.end_ideal_range_km, d.end_rated_range_km, p.calc_end_range)::int AS end_range,
            p.start_pct,
            p.end_pct
        FROM drives d
        LEFT JOIN pos_agg p ON p.drive_id = d.id
        WHERE d.car_id = 1
        ORDER BY d.start_date DESC
        LIMIT 40;
    """)

    # Load finished-drive points cache to avoid re-querying historical GPS every minute
    points_cache = {}
    if os.path.exists(CACHE_PATH):
        try:
            with open(CACHE_PATH, "r", encoding="utf-8") as cf:
                points_cache = json.load(cf)
        except Exception:
            points_cache = {}

    drive_ids = [str(d["id"]) for d in drives]
    points_by_drive = {}
    missing_ids = []
    for d in drives:
        did = str(d["id"])
        # Re-fetch only if not cached or drive is still in-progress
        if did in points_cache and not d.get("in_progress") and d.get("end_str") and points_cache[did]:
            points_by_drive[did] = points_cache[did]
        else:
            points_by_drive[did] = []
            missing_ids.append(did)

    for i in range(0, len(missing_ids), 6):
        chunk = missing_ids[i:i + 6]
        pts = runner(f"""
            WITH numbered AS (
                SELECT
                    drive_id,
                    date,
                    latitude,
                    longitude,
                    COALESCE(speed, 0) AS speed,
                    COALESCE(battery_level, 0) AS battery_level,
                    ROW_NUMBER() OVER (PARTITION BY drive_id ORDER BY date ASC) AS rn,
                    COUNT(*) OVER (PARTITION BY drive_id) AS total_cnt
                FROM positions
                WHERE car_id = 1
                  AND drive_id IN ({','.join(chunk)})
                  AND latitude IS NOT NULL
                  AND longitude IS NOT NULL
            )
            SELECT
                drive_id,
                latitude,
                longitude,
                to_char((date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'HH24:MI:SS') AS t_str,
                speed,
                battery_level
            FROM numbered
            WHERE rn = 1 OR rn = total_cnt OR (rn % GREATEST(1, (total_cnt / 85)::int)) = 0
            ORDER BY drive_id, rn;
        """)
        for p in pts:
            glat, glon = wgs84_to_gcj02(p["latitude"], p["longitude"])
            if glat is not None:
                points_by_drive[str(p["drive_id"])].append([glat, glon, p["t_str"], p["speed"], p["battery_level"]])

    geo_cache = load_json_file(GEO_CACHE_PATH)
    geo_dirty = False
    for d in drives:
        did = str(d["id"])
        d["points"] = points_by_drive.get(did, [])
        if not d.get("in_progress") and d.get("end_str") and d["points"]:
            points_cache[did] = d["points"]
        if d["points"]:
            prev_len = len(geo_cache)
            d["start_place"] = amap_regeo(d["points"][0][0], d["points"][0][1], geo_cache)
            d["end_place"] = amap_regeo(d["points"][-1][0], d["points"][-1][1], geo_cache)
            if len(geo_cache) != prev_len:
                geo_dirty = True
        else:
            d["start_place"] = ""
            d["end_place"] = ""

    # Keep cache bounded to recent 60 drives
    if len(points_cache) > 60:
        keep = set(drive_ids)
        points_cache = {k: v for k, v in points_cache.items() if k in keep}
    save_json_file(CACHE_PATH, points_cache)

    latest_rows = runner("""
        SELECT
            to_char((date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS time_str,
            latitude,
            longitude,
            battery_level,
            usable_battery_level,
            round(rated_battery_range_km::numeric, 1)::float8 AS rated_range,
            round(odometer::numeric, 1)::float8 AS odometer,
            round(inside_temp::numeric, 1)::float8 AS inside_temp,
            round(outside_temp::numeric, 1)::float8 AS outside_temp,
            is_climate_on,
            round(driver_temp_setting::numeric, 1)::float8 AS driver_temp,
            round(passenger_temp_setting::numeric, 1)::float8 AS passenger_temp,
            COALESCE(fan_status, 0) AS fan_status,
            is_front_defroster_on,
            is_rear_defroster_on
        FROM positions
        WHERE car_id = 1
        ORDER BY date DESC
        LIMIT 1;
    """)
    latest = latest_rows[0] if latest_rows else {}
    if latest:
        glat, glon = wgs84_to_gcj02(latest.get("latitude"), latest.get("longitude"))
        latest["gcj_lat"] = glat
        latest["gcj_lon"] = glon
        prev_len = len(geo_cache)
        latest["place"] = amap_regeo(glat, glon, geo_cache)
        if len(geo_cache) != prev_len:
            geo_dirty = True
    if geo_dirty:
        save_json_file(GEO_CACHE_PATH, geo_cache)

    states = runner("""
        SELECT
            to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS date_str,
            to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS start_str,
            CASE state::text
                WHEN 'asleep' THEN '休眠'
                WHEN 'online' THEN '在线'
                WHEN 'offline' THEN '离线'
                WHEN 'charging' THEN '充电中'
                WHEN 'driving' THEN '行驶中'
                ELSE state::text
            END AS state_zh,
            round((EXTRACT(EPOCH FROM (COALESCE(end_date AT TIME ZONE 'UTC', NOW()) - (start_date AT TIME ZONE 'UTC'))) / 60.0)::numeric, 1)::float8 AS duration_min,
            COALESCE(to_char((end_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI'), '进行中') AS end_str
        FROM states
        WHERE car_id = 1
        ORDER BY start_date DESC
        LIMIT 60;
    """)

    charges = runner("""
        SELECT
            to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS date_str,
            to_char((start_date AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'MM-DD HH24:MI') AS start_str,
            round(COALESCE(charge_energy_added, 0)::numeric, 2)::float8 AS energy_added,
            COALESCE(start_battery_level, 0) AS start_pct,
            COALESCE(end_battery_level, 0) AS end_pct,
            COALESCE(duration_min, 0) AS duration_min
        FROM charging_processes
        WHERE car_id = 1
        ORDER BY start_date DESC
        LIMIT 30;
    """)

    series = runner("""
        WITH bucketed AS (
            SELECT
                (floor(EXTRACT(EPOCH FROM (date AT TIME ZONE 'UTC')) / 180) * 180 * 1000)::bigint AS ts,
                to_char((MIN(date) AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD') AS date_str,
                AVG(battery_level) FILTER (WHERE battery_level IS NOT NULL) AS battery_level,
                AVG(rated_battery_range_km) FILTER (WHERE rated_battery_range_km > 0) AS range_km,
                AVG(inside_temp) FILTER (WHERE inside_temp IS NOT NULL) AS inside_temp,
                AVG(outside_temp) FILTER (WHERE outside_temp IS NOT NULL) AS outside_temp,
                AVG(rated_battery_range_km * 100.0 / battery_level) FILTER (WHERE battery_level >= 15 AND rated_battery_range_km > 0) AS full_km
            FROM positions
            WHERE car_id = 1
              AND date >= (NOW() AT TIME ZONE 'UTC') - INTERVAL '7 days'
            GROUP BY 1
            ORDER BY 1 ASC
        )
        SELECT
            ts,
            date_str,
            round(battery_level::numeric, 1)::float8 AS battery_level,
            round(range_km::numeric, 1)::float8 AS range_km,
            round(inside_temp::numeric, 1)::float8 AS inside_temp,
            round(outside_temp::numeric, 1)::float8 AS outside_temp,
            round(full_km::numeric, 1)::float8 AS full_km
        FROM bucketed
        ORDER BY ts ASC;
    """)

    bh_rows = runner("""
        WITH base AS (
            SELECT
                COALESCE(
                    (SELECT round(end_rated_range_km::numeric, 1)::float8 FROM charging_processes WHERE car_id = 1 AND end_battery_level = 100 AND end_rated_range_km > 0 ORDER BY end_date DESC LIMIT 1),
                    (SELECT round(rated_battery_range_km::numeric, 1)::float8 FROM positions WHERE car_id = 1 AND battery_level = 100 AND rated_battery_range_km > 0 ORDER BY date DESC LIMIT 1)
                ) AS measured_100_km,
                (SELECT round((rated_battery_range_km * 100.0 / NULLIF(battery_level, 0))::numeric, 1)::float8 FROM positions WHERE car_id = 1 AND battery_level >= 15 AND rated_battery_range_km > 0 ORDER BY date DESC LIMIT 1) AS projected_100_km,
                (SELECT round(AVG(charge_energy_added / NULLIF((end_battery_level - start_battery_level) / 100.0, 0))::numeric, 1)::float8 FROM charging_processes WHERE car_id = 1 AND (end_battery_level - start_battery_level) >= 20 AND charge_energy_added > 0) AS usable_kwh,
                (SELECT round(AVG(charge_energy_added * 1000.0 / NULLIF(end_rated_range_km - start_rated_range_km, 0))::numeric, 1)::float8 FROM charging_processes WHERE car_id = 1 AND (end_rated_range_km - start_rated_range_km) >= 50 AND charge_energy_added > 0) AS rated_wh_per_km,
                (SELECT (battery_level - COALESCE(usable_battery_level, battery_level)) FROM positions WHERE car_id = 1 AND battery_level IS NOT NULL ORDER BY date DESC LIMIT 1) AS bms_locked_pct,
                COALESCE((SELECT round(SUM(charge_energy_added)::numeric, 1)::float8 FROM charging_processes WHERE car_id = 1), 0.0) AS total_charged_kwh
        )
        SELECT
            measured_100_km,
            projected_100_km,
            435.0::float8 AS original_100_km,
            round((COALESCE(measured_100_km, projected_100_km) / 435.0 * 100.0)::numeric, 1)::float8 AS soh_pct,
            round((100.0 - COALESCE(measured_100_km, projected_100_km) / 435.0 * 100.0)::numeric, 1)::float8 AS degradation_pct,
            usable_kwh,
            rated_wh_per_km,
            bms_locked_pct,
            total_charged_kwh
        FROM base;
    """)
    bh = bh_rows[0] if bh_rows else {}

    dates = sorted({row["date_str"] for row in (*drives, *states, *charges, *series)
                    if row.get("date_str")}, reverse=True)

    now_bj = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
    return {
        "updated_at": now_bj,
        "dates": dates,
        "latest": latest,
        "drives": drives,
        "states": states,
        "charges": charges,
        "series": series,
        "battery_health": bh,
    }


def export_latest():
    data = build_payload()
    if not data["drives"] and not data["charges"] and not data["series"] and os.path.exists(OUT_PATH):
        print("No new TeslaMate records yet; preserving existing", OUT_PATH)
    else:
        os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
        tmp = OUT_PATH + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        os.replace(tmp, OUT_PATH)
        print("Exported", OUT_PATH, "drives:", len(data["drives"]), "series:", len(data["series"]))
    if _PG_CONN is not None:
        _PG_CONN.close()


if __name__ == "__main__":
    lock_directory = "/config/.cache"
    os.makedirs(lock_directory, exist_ok=True)
    with open(os.path.join(lock_directory, "home_atlas_teslamate_export.lock"), "a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        export_latest()

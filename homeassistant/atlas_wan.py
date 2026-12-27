import fcntl
from hashlib import md5
import json
import os
from pathlib import Path
import re
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

# Router gateway URL and credential/cache paths (override via environment variables if needed)
BASE_URL = os.environ.get('ATLAS_ROUTER_URL', 'http://192.168.1.1/')
CREDENTIALS = Path(os.environ.get('ATLAS_ROUTER_CREDENTIALS', '/config/.storage/atlas_wan_credentials.json'))
CACHE = Path('/config/.cache/atlas_wan_session.json')
PHONE_CACHE = Path('/config/.cache/atlas_phone_idle.json')

# Normalized uppercase MAC addresses without separators (replace with your own devices)
PHONE_MAC = os.environ.get('ATLAS_PHONE_MAC', 'AABBCCDDEEFF')      # Example: AA-BB-CC-DD-EE-FF
PRINTER_MAC = os.environ.get('ATLAS_PRINTER_MAC', 'AABBCCDDEE01')  # Example: AA-BB-CC-DD-EE-01
PHONE_ACTIVE_THRESHOLD_BPS = int(os.environ.get('ATLAS_PHONE_ACTIVE_BPS', '2560'))  # 2.5 KB/s


def post(path, payload):
    request = Request(BASE_URL + path, data=json.dumps(payload).encode(),
                      headers={'Content-Type': 'application/json'})
    with urlopen(request, timeout=5) as response:
        return json.load(response)


def read_json(path):
    try:
        return json.loads(path.read_text())
    except (OSError, ValueError):
        return {}


def save_json(path, data):
    temp = path.with_suffix('.tmp')
    with temp.open('w') as stream:
        json.dump(data, stream)
    temp.replace(path)


def authorize():
    settings = json.loads(CREDENTIALS.read_text())
    challenge = post('', {'method': 'do', 'user_management': {'get_encrypt_info': None}})
    nonce = challenge.get('nonce')
    if challenge.get('error_code') != 0 or not nonce or '3' not in challenge.get('encrypt_type', []):
        return None
    digest = md5(f"{settings['password']}:{nonce}".encode()).hexdigest()
    payload = {'method': 'do', 'login': {'username': settings['username'], 'password': digest, 'encrypt_type': '3'}}
    response = post('', payload)
    session = response.get('stok') if response.get('error_code') == 0 else None
    return session if isinstance(session, str) and re.fullmatch(r'[A-Za-z0-9]+', session) else None


def query_wan(session):
    try:
        result = post(f'stok={session}/ds', {'method': 'get', 'network': {'name': 'wan_status'}})
        if result.get('error_code') == 0:
            return result
    except HTTPError:
        return None
    return None


def query_phone(session):
    now = time.time()
    pstate = read_json(PHONE_CACHE)
    try:
        result = post(f'stok={session}/ds', {'method': 'get', 'hosts_info': {'table': 'host_info'}})
        if result.get('error_code') != 0:
            return {}
        hosts = result.get('hosts_info', {}).get('host_info', [])
        if not isinstance(hosts, list):
            return {}
        matched = None
        printer = None
        for entry in hosts:
            if not isinstance(entry, dict):
                continue
            for v in entry.values():
                if not isinstance(v, dict):
                    continue
                norm = re.sub(r'[^0-9A-F]', '', str(v.get('mac', '')).upper())
                if norm == PHONE_MAC:
                    matched = v
                elif norm == PRINTER_MAC:
                    printer = v
        printer_info = {
            'printer_online': False,
            'printer_rssi': None,
            'printer_ssid': '',
        }
        if printer is not None:
            rssi_val = None
            rf = printer.get('rf_entry')
            if isinstance(rf, list) and rf and isinstance(rf[0], dict):
                try:
                    rssi_val = int(rf[0].get('rssi'))
                except (TypeError, ValueError):
                    rssi_val = None
            printer_info = {
                'printer_online': True,
                'printer_rssi': rssi_val,
                'printer_ssid': str(printer.get('ssid', '')),
            }
        if matched is None:
            return {
                'phone_online': False,
                'phone_active': False,
                'phone_speed_kbps': 0.0,
                'phone_idle_minutes': None,
                'phone_ip': '',
                **printer_info,
            }
        up_bps = max(int(matched.get('up_speed', 0) or 0), 0)
        down_bps = max(int(matched.get('down_speed', 0) or 0), 0)
        total_bps = up_bps + down_bps
        active = total_bps >= PHONE_ACTIVE_THRESHOLD_BPS
        last_active = pstate.get('last_active_ts')
        if active or not isinstance(last_active, (int, float)) or last_active > now:
            last_active = now
            save_json(PHONE_CACHE, {'last_active_ts': last_active})
        idle_min = round(max(0.0, now - last_active) / 60.0, 1)
        return {
            'phone_online': True,
            'phone_active': active,
            'phone_speed_kbps': round(total_bps / 1024.0, 2),
            'phone_idle_minutes': idle_min,
            'phone_ip': str(matched.get('ip', '')),
            **printer_info,
        }
    except Exception:
        return {}


def read_wan():
    cache = read_json(CACHE)
    session = cache.get('session')
    result = query_wan(session) if session else None
    if result is None:
        if time.time() < cache.get('retry_at', 0):
            return {'status': 'unavailable'}
        session = authorize()
        if not session:
            save_json(CACHE, {'retry_at': time.time() + 60})
            return {'status': 'unavailable'}
        save_json(CACHE, {'session': session})
        result = query_wan(session)
        if result is None:
            save_json(CACHE, {'retry_at': time.time() + 60})
            return {'status': 'unavailable'}
    wan = result.get('network', {}).get('wan_status', {})
    if any(not isinstance(wan.get(key), int) for key in ('link_status', 'up_speed', 'down_speed')):
        return {'status': 'unavailable'}
    out = {
        'status': 'connected' if wan['link_status'] == 1 and wan.get('error_code') == 0 else 'disconnected',
        'download': max(wan['down_speed'], 0),
        'upload': max(wan['up_speed'], 0),
    }
    out.update(query_phone(session))
    return out


if __name__ == '__main__':
    os.umask(0o077)
    data = {'status': 'unavailable'}
    try:
        CACHE.parent.mkdir(exist_ok=True)
        with CACHE.with_suffix('.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            data = read_wan()
    except (OSError, ValueError, TypeError, KeyError):
        pass
    print(json.dumps(data))

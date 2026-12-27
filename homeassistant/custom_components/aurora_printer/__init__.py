"""Authenticated Home Assistant bridge for Aurora AD 220MNW printer."""

from __future__ import annotations

import base64
from datetime import datetime
import http.client
import io
import logging
import re
import socket
import struct
from typing import Any

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.helpers.typing import ConfigType
from PIL import Image, ImageOps

_LOGGER = logging.getLogger(__name__)

PRINTER_HOST = "192.168.1.120"
PRINTER_IPP_PORT = 631
PRINTER_URI = f"ipp://{PRINTER_HOST}:{PRINTER_IPP_PORT}/ipp/print"

URF_W = 4960
URF_H = 7015
URF_DPI = 600
MAX_IMAGE_BYTES = 15 * 1024 * 1024

_RUN_RE = re.compile(rb"(.)\1{2,127}", re.S)

_STATE_MAP = {
    3: "空闲",
    4: "打印中",
    5: "已停止",
}

_JOB_STATE_MAP = {
    3: "排队中",
    4: "已暂停",
    5: "正在打印",
    6: "已停止",
    7: "已取消",
    8: "已中止",
    9: "已完成",
}

_REASON_MAP = {
    "none": "设备正常",
    "media-empty": "纸盒缺纸，请补充 A4 纸张",
    "media-needed": "需要装纸",
    "media-low": "纸张偏少",
    "media-jam": "发生卡纸，请打开前盖清理",
    "cover-open": "打印机盖板未关紧",
    "door-open": "打印机前门未关紧",
    "toner-low": "碳粉偏低，建议准备备用硒鼓",
    "toner-empty": "碳粉耗尽，请更换硒鼓",
    "marker-supply-low": "耗材偏低",
    "marker-supply-empty": "耗材耗尽",
    "paused": "打印机已暂停",
    "offline": "打印机离线",
    "shutdown": "打印机已关机",
    "spool-area-full": "打印缓存已满",
}


def _ipp_attr(tag: int, name: str, value: Any) -> bytes:
    nb = name.encode("utf-8")
    if tag in (0x21, 0x23):
        vb = struct.pack("!i", int(value))
    elif tag == 0x22:
        vb = b"\x01" if value else b"\x00"
    elif isinstance(value, bytes):
        vb = value
    else:
        vb = str(value).encode("utf-8")
    return struct.pack("!BH", tag, len(nb)) + nb + struct.pack("!H", len(vb)) + vb


def _ipp_parse(data: bytes) -> dict[str, Any]:
    if len(data) < 8:
        return {"status_code": -1, "groups": []}
    ver_maj, ver_min, status_code, req_id = struct.unpack("!BBHI", data[:8])
    pos = 8
    n = len(data)
    groups: list[tuple[int, dict[str, Any]]] = []
    cur_group: dict[str, Any] | None = None
    last_name: str | None = None

    while pos < n:
        tag = data[pos]
        pos += 1
        if tag == 0x03:
            break
        if tag <= 0x0F:
            cur_group = {}
            groups.append((tag, cur_group))
            last_name = None
            continue
        if pos + 2 > n:
            break
        name_len = struct.unpack("!H", data[pos : pos + 2])[0]
        pos += 2
        name = data[pos : pos + name_len].decode("utf-8", errors="replace")
        pos += name_len
        if pos + 2 > n:
            break
        val_len = struct.unpack("!H", data[pos : pos + 2])[0]
        pos += 2
        raw_val = data[pos : pos + val_len]
        pos += val_len

        if tag in (0x21, 0x23) and val_len == 4:
            val: Any = struct.unpack("!i", raw_val)[0]
        elif tag == 0x22 and val_len == 1:
            val = raw_val[0] != 0
        elif tag in (0x41, 0x42, 0x44, 0x45, 0x47, 0x48, 0x49):
            val = raw_val.decode("utf-8", errors="replace")
        else:
            val = raw_val.decode("utf-8", errors="replace")

        if cur_group is None:
            continue
        if name:
            cur_group[name] = val
            last_name = name
        elif last_name:
            prev = cur_group.get(last_name)
            if isinstance(prev, list):
                prev.append(val)
            else:
                cur_group[last_name] = [prev, val]

    return {
        "version": f"{ver_maj}.{ver_min}",
        "status_code": status_code,
        "request_id": req_id,
        "groups": groups,
    }


def _ipp_request(
    op_id: int,
    op_attrs: list[tuple[int, str, Any]],
    job_attrs: list[tuple[int, str, Any]] | None = None,
    doc: bytes = b"",
    timeout: float = 15.0,
) -> dict[str, Any]:
    body = bytearray(struct.pack("!BBHI", 2, 0, op_id, 1))
    body.append(0x01)
    for tag, name, val in op_attrs:
        body.extend(_ipp_attr(tag, name, val))
    if job_attrs:
        body.append(0x02)
        for tag, name, val in job_attrs:
            body.extend(_ipp_attr(tag, name, val))
    body.append(0x03)
    if doc:
        body.extend(doc)

    conn = http.client.HTTPConnection(PRINTER_HOST, PRINTER_IPP_PORT, timeout=timeout)
    try:
        conn.request(
            "POST",
            "/ipp/print",
            body=bytes(body),
            headers={
                "Content-Type": "application/ipp",
                "Connection": "close",
            },
        )
        resp = conn.getresponse()
        raw = resp.read()
    finally:
        conn.close()

    parsed = _ipp_parse(raw)
    parsed["http_status"] = resp.status
    return parsed


def _check_port(port: int, timeout: float = 1.5) -> bool:
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(timeout)
    try:
        return s.connect_ex((PRINTER_HOST, port)) == 0
    except OSError:
        return False
    finally:
        s.close()


def _encode_urf_row(row: bytes) -> bytes:
    trimmed = row.rstrip(b"\xff")
    if not trimmed:
        return b"\x80"
    out = bytearray()
    pos = 0
    n = len(trimmed)
    for m in _RUN_RE.finditer(trimmed):
        s, e = m.start(), m.end()
        if s > pos:
            lit = trimmed[pos:s]
            for i in range(0, len(lit), 128):
                chunk = lit[i : i + 128]
                out.append(257 - len(chunk))
                out.extend(chunk)
        out.append((e - s) - 1)
        out.append(trimmed[s])
        pos = e
    if pos < n:
        lit = trimmed[pos:n]
        for i in range(0, len(lit), 128):
            chunk = lit[i : i + 128]
            out.append(257 - len(chunk))
            out.extend(chunk)
    if n < len(row):
        out.append(0x80)
    return bytes(out)


def _image_to_urf(img_bytes: bytes, mode: str = "doc") -> bytes:
    with Image.open(io.BytesIO(img_bytes)) as src:
        src = ImageOps.exif_transpose(src)
        if src.mode in ("RGBA", "LA") or (src.mode == "P" and "transparency" in src.info):
            rgba = src.convert("RGBA")
            bg = Image.new("RGB", rgba.size, (255, 255, 255))
            bg.paste(rgba, mask=rgba.split()[3])
            gray = bg.convert("L")
        else:
            gray = src.convert("L")

    # Render at 300dpi (2480x3508) then 2x upscale to 600dpi (4960x7015) for razor-sharp fast URF
    half_w, half_h = URF_W // 2, (URF_H + 1) // 2
    canvas = Image.new("L", (half_w, half_h), 255)
    sw, sh = gray.size
    ratio = sw / sh
    target_ratio = half_w / half_h

    # If image is already close to A4 portrait (e.g. from our HA canvas), fill edge-to-edge
    if abs(ratio - target_ratio) < 0.04:
        resized = gray.resize((half_w, half_h), Image.Resampling.LANCZOS)
        canvas.paste(resized, (0, 0))
    else:
        margin = 90  # ~7.5mm clean margin
        box_w, box_h = half_w - margin * 2, half_h - margin * 2
        scale = min(box_w / sw, box_h / sh)
        nw, nh = max(1, int(round(sw * scale))), max(1, int(round(sh * scale)))
        resized = gray.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas.paste(resized, ((half_w - nw) // 2, (half_h - nh) // 2))

    if mode == "photo":
        canvas = ImageOps.autocontrast(canvas, cutoff=1)
        canvas = canvas.convert("1").convert("L")
    else:
        # Clean near-white background to pure white (255) for crisp prints & tiny URF size
        lut = [255 if i >= 244 else (0 if i <= 20 else i) for i in range(256)]
        canvas = canvas.point(lut)

    # Upscale 2x horizontally, and emit each row 2x via URF line-repeat (except last row -> 7015)
    full_w_img = canvas.resize((URF_W, half_h), Image.Resampling.NEAREST)
    raw = full_w_img.tobytes()

    out = bytearray(b"UNIRAST\x00")
    out.extend(struct.pack("!I", 1))
    out.extend(struct.pack("!BBBBBBBBIIIIII", 8, 0, 1, 0, 0, 0, 0, 0, 0, URF_W, URF_H, URF_DPI, 0, 0))

    row_cache: dict[bytes, bytes] = {}
    y_src = 0
    y_out = 0
    while y_src < half_h and y_out < URF_H:
        row = raw[y_src * URF_W : (y_src + 1) * URF_W]
        # Count consecutive identical source rows
        same = 1
        while (
            y_src + same < half_h
            and raw[(y_src + same) * URF_W : (y_src + same + 1) * URF_W] == row
        ):
            same += 1
        total_out = min(same * 2, URF_H - y_out)
        enc = row_cache.get(row)
        if enc is None:
            enc = _encode_urf_row(row)
            if len(row_cache) < 512:
                row_cache[row] = enc
        rem = total_out
        while rem > 0:
            chunk = min(rem, 256)
            out.append(chunk - 1)
            out.extend(enc)
            rem -= chunk
        y_src += same
        y_out += total_out

    return bytes(out)


def _fetch_live_status() -> dict[str, Any]:
    ports = {
        "ipp": _check_port(631),
        "raw": _check_port(9100),
        "web": _check_port(80),
    }
    base_attrs = [
        (0x47, "attributes-charset", "utf-8"),
        (0x48, "attributes-natural-language", "en"),
        (0x45, "printer-uri", PRINTER_URI),
    ]
    ipp_info: dict[str, Any] = {}
    jobs: list[dict[str, Any]] = []
    ipp_ok = False

    if ports["ipp"]:
        try:
            attr_resp = _ipp_request(
                0x000B,
                base_attrs
                + [
                    (0x44, "requested-attributes", "all"),
                ],
                timeout=5.0,
            )
            if attr_resp.get("status_code", -1) in (0, 1, 2):
                ipp_ok = True
                for tag, grp in attr_resp.get("groups", []):
                    if tag == 0x04:
                        ipp_info = grp
                        break
        except Exception as err:
            _LOGGER.debug("IPP Get-Printer-Attributes failed: %s", err)

        try:
            jobs_resp = _ipp_request(
                0x000A,
                base_attrs
                + [
                    (0x42, "requesting-user-name", "homeassistant"),
                    (0x44, "which-jobs", "not-completed"),
                    (0x44, "requested-attributes", "job-id"),
                    (0x44, "", "job-name"),
                    (0x44, "", "job-state"),
                    (0x44, "", "job-originating-user-name"),
                ],
                timeout=5.0,
            )
            if jobs_resp.get("status_code", -1) in (0, 1, 2):
                for tag, grp in jobs_resp.get("groups", []):
                    if tag == 0x02 and "job-id" in grp:
                        st = grp.get("job-state", 0)
                        jobs.append(
                            {
                                "id": grp.get("job-id"),
                                "name": grp.get("job-name") or f"任务 #{grp.get('job-id')}",
                                "state_code": st,
                                "state": _JOB_STATE_MAP.get(st, str(st)),
                                "user": grp.get("job-originating-user-name") or "",
                            }
                        )
        except Exception as err:
            _LOGGER.debug("IPP Get-Jobs failed: %s", err)

    reasons_raw = ipp_info.get("printer-state-reasons", "none")
    if isinstance(reasons_raw, str):
        reasons_list = [reasons_raw]
    elif isinstance(reasons_raw, list):
        reasons_list = [str(r) for r in reasons_raw]
    else:
        reasons_list = ["none"]

    # Translate reasons
    readable_reasons = []
    has_error = False
    has_warn = False
    for r in reasons_list:
        base_r = r.replace("-error", "").replace("-warning", "").replace("-report", "")
        if base_r == "none":
            continue
        if r.endswith("-error") or base_r in ("media-empty", "media-jam", "cover-open", "door-open", "toner-empty", "offline"):
            has_error = True
        else:
            has_warn = True
        readable_reasons.append(_REASON_MAP.get(base_r, r))

    if not ports["ipp"] or not ipp_ok:
        health_level = "error"
        health_message = "IPP 打印端口无响应，可能关机或 TCP 连接池已满（可断电重启 10 秒恢复）"
    elif has_error:
        health_level = "error"
        health_message = "；".join(readable_reasons)
    elif has_warn:
        health_level = "warn"
        health_message = "；".join(readable_reasons)
    else:
        health_level = "ok"
        health_message = "打印服务畅通，纸盒与耗材就绪"

    media_ready = str(ipp_info.get("media-ready") or "")
    media_label = "A4" if "a4" in media_ready.lower() else (media_ready or "—")

    return {
        "ok": ipp_ok,
        "ports": ports,
        "state_code": ipp_info.get("printer-state"),
        "state": _STATE_MAP.get(ipp_info.get("printer-state"), "离线" if not ipp_ok else "正常"),
        "reasons": readable_reasons,
        "toner": ipp_info.get("marker-levels"),
        "queued_jobs": ipp_info.get("queued-job-count", len(jobs)),
        "media_ready": media_label,
        "uptime_seconds": ipp_info.get("printer-up-time"),
        "accepting_jobs": ipp_info.get("printer-is-accepting-jobs", ipp_ok),
        "firmware": ipp_info.get("printer-firmware-string-version", "C.2.0.8"),
        "jobs": jobs,
        "health_level": health_level,
        "health_message": health_message,
        "checked_at": datetime.now().strftime("%H:%M:%S"),
    }


def _submit_print_job(
    img_bytes: bytes,
    job_name: str,
    copies: int,
    mode: str,
    validate_only: bool = False,
) -> dict[str, Any]:
    urf = _image_to_urf(img_bytes, mode=mode)
    op_attrs = [
        (0x47, "attributes-charset", "utf-8"),
        (0x48, "attributes-natural-language", "en"),
        (0x45, "printer-uri", PRINTER_URI),
        (0x42, "requesting-user-name", "HomeAssistant"),
        (0x42, "job-name", job_name[:80]),
        (0x49, "document-format", "image/urf"),
    ]
    job_attrs = [
        (0x21, "copies", copies),
        (0x44, "media", "iso_a4_210x297mm"),
        (0x44, "print-color-mode", "monochrome"),
    ]
    if validate_only:
        resp = _ipp_request(0x0004, op_attrs, job_attrs, doc=b"", timeout=10.0)
        ok = resp.get("status_code") in (0, 1, 2)
        return {
            "ok": ok,
            "validated": True,
            "status_code": resp.get("status_code"),
            "urf_bytes": len(urf),
        }

    resp = _ipp_request(0x0002, op_attrs, job_attrs, doc=urf, timeout=30.0)
    ok = resp.get("status_code") in (0, 1, 2)
    job_id = None
    job_state = None
    for tag, grp in resp.get("groups", []):
        if tag == 0x02:
            job_id = grp.get("job-id")
            job_state = _JOB_STATE_MAP.get(grp.get("job-state"), grp.get("job-state"))
            break
    return {
        "ok": ok,
        "status_code": resp.get("status_code"),
        "job_id": job_id,
        "job_state": job_state,
        "urf_bytes": len(urf),
    }


def _cancel_jobs(job_id: int | None = None, cancel_all: bool = False) -> dict[str, Any]:
    ids: list[int] = []
    if cancel_all:
        st = _fetch_live_status()
        ids = [int(j["id"]) for j in st.get("jobs", []) if j.get("id") is not None]
    elif job_id is not None:
        ids = [int(job_id)]

    cancelled: list[int] = []
    failed: list[int] = []
    for jid in ids:
        try:
            resp = _ipp_request(
                0x0008,
                [
                    (0x47, "attributes-charset", "utf-8"),
                    (0x48, "attributes-natural-language", "en"),
                    (0x45, "printer-uri", PRINTER_URI),
                    (0x21, "job-id", jid),
                    (0x42, "requesting-user-name", "HomeAssistant"),
                ],
                timeout=6.0,
            )
            if resp.get("status_code") in (0, 1, 2):
                cancelled.append(jid)
            else:
                failed.append(jid)
        except Exception:
            failed.append(jid)
    return {"ok": len(failed) == 0, "cancelled": cancelled, "failed": failed}


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register authenticated Aurora printer API views."""
    hass.http.register_view(AuroraPrinterStatusView(hass))
    hass.http.register_view(AuroraPrinterPrintView(hass))
    hass.http.register_view(AuroraPrinterCancelView(hass))
    return True


class AuroraPrinterStatusView(HomeAssistantView):
    url = "/api/aurora_printer/status"
    name = "api:aurora_printer:status"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def get(self, request: web.Request) -> web.Response:
        data = await self._hass.async_add_executor_job(_fetch_live_status)
        return web.json_response(data, headers={"Cache-Control": "private, no-store"})


class AuroraPrinterPrintView(HomeAssistantView):
    url = "/api/aurora_printer/print"
    name = "api:aurora_printer:print"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def post(self, request: web.Request) -> web.Response:
        try:
            payload = await request.json()
        except Exception:
            return web.json_response({"ok": False, "error": "无效的请求数据"}, status=400)

        b64 = str(payload.get("image_base64") or "")
        if "," in b64 and b64.startswith("data:"):
            b64 = b64.split(",", 1)[1]
        if not b64:
            return web.json_response({"ok": False, "error": "缺少打印图像数据"}, status=400)

        try:
            img_bytes = base64.b64decode(b64, validate=False)
        except Exception:
            return web.json_response({"ok": False, "error": "图像编码解析失败"}, status=400)

        if len(img_bytes) > MAX_IMAGE_BYTES:
            return web.json_response({"ok": False, "error": "图像过大（最大 15MB）"}, status=413)

        job_name = str(payload.get("job_name") or "HA 快捷打印").strip() or "HA 快捷打印"
        try:
            copies = max(1, min(10, int(payload.get("copies", 1))))
        except (TypeError, ValueError):
            copies = 1
        mode = "photo" if payload.get("mode") == "photo" else "doc"
        validate_only = bool(payload.get("validate_only", False))

        try:
            result = await self._hass.async_add_executor_job(
                _submit_print_job, img_bytes, job_name, copies, mode, validate_only
            )
            return web.json_response(result, status=200 if result.get("ok") else 502)
        except Exception as err:
            _LOGGER.warning("Aurora printer submit failed: %s", err)
            return web.json_response({"ok": False, "error": f"发送打印失败: {err}"}, status=502)


class AuroraPrinterCancelView(HomeAssistantView):
    url = "/api/aurora_printer/cancel"
    name = "api:aurora_printer:cancel"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def post(self, request: web.Request) -> web.Response:
        try:
            payload = await request.json()
        except Exception:
            payload = {}
        cancel_all = bool(payload.get("all", False))
        job_id = payload.get("job_id")
        try:
            result = await self._hass.async_add_executor_job(_cancel_jobs, job_id, cancel_all)
            return web.json_response(result)
        except Exception as err:
            return web.json_response({"ok": False, "error": str(err)}, status=502)

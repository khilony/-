"""小红书 Web 端 mns0301 (x-s) 纯 Python 实现。

算法链：source -> MD5/自定义 16 字节摘要 -> 144 字节包 -> 固定 S 盒
PRGA -> 自定义 Base64。默认参数来自用户提供的样本；生产调用时应覆盖
pathname/body、a1、now_ms、load_ts 和 random_uint32。
"""

from __future__ import annotations

import base64
import hashlib
import json
import secrets
import struct
import time
from typing import Any, Iterable, Mapping


PATHNAME = "/api/sns/web/v1/homefeed"
APP_ID = "xhs-pc-web"
A1 = "1a094a53562a590w19e4qkvzngk9j3mffofacugsf30000323633"
LOAD_TS = 1789200506974
WINDOW_PROPERTY_COUNT = 1399
ENV_SAMPLE_203 = 15

BODY = {
    "cursor_score": "1.7892126288600101E9",
    "num": 35,
    "refresh_type": 3,
    "note_index": 158,
    "unread_begin_note_id": "",
    "unread_end_note_id": "",
    "unread_note_count": 0,
    "category": "homefeed_recommend",
    "search_key": "",
    "need_num": 10,
    "image_formats": ["jpg", "webp", "avif"],
    "need_filter_image": False,
}

RC4_SBOX = bytes([
    108, 71, 200, 252, 102, 41, 228, 110, 198, 188, 243, 68, 179, 10, 96,
    53, 237, 46, 115, 61, 74, 185, 19, 217, 133, 212, 167, 205, 55, 111,
    146, 116, 201, 67, 151, 202, 229, 25, 178, 135, 235, 69, 112, 52, 195,
    144, 78, 203, 0, 83, 33, 231, 181, 140, 43, 175, 142, 248, 148, 145,
    162, 187, 76, 88, 2, 22, 77, 105, 16, 164, 139, 147, 124, 246, 121,
    120, 176, 224, 44, 251, 194, 31, 169, 218, 189, 95, 253, 155, 45,
    223, 24, 150, 106, 249, 186, 126, 23, 209, 191, 250, 92, 4, 90, 51,
    21, 193, 196, 226, 183, 3, 210, 34, 114, 129, 168, 99, 79, 15, 127,
    40, 208, 32, 30, 27, 190, 1, 29, 220, 14, 156, 119, 100, 60, 138,
    214, 58, 234, 173, 87, 131, 104, 93, 221, 233, 57, 9, 240, 75, 117,
    177, 215, 152, 98, 232, 89, 174, 122, 38, 85, 8, 206, 94, 70, 6,
    109, 128, 5, 80, 18, 160, 182, 26, 101, 149, 28, 171, 72, 227, 64,
    137, 222, 199, 244, 219, 13, 225, 97, 184, 103, 241, 180, 165, 132,
    161, 7, 107, 39, 73, 170, 17, 130, 192, 236, 66, 118, 134, 211, 81,
    153, 207, 20, 197, 82, 48, 154, 254, 247, 56, 113, 143, 62, 172,
    125, 49, 245, 230, 242, 12, 65, 11, 36, 37, 63, 84, 238, 50, 86,
    35, 141, 159, 47, 239, 204, 216, 91, 59, 123, 54, 157, 158, 166,
    255, 42, 163, 213, 136,
])

B64 = "MfgqrsbcyzPQRStuvC7mn501HIJBo2DEFTKdeNOwxWXYZap89+/A4UVLhijkl63G"
ENV_TABLE = bytes([115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21])
ENV_CHECKS = bytes([0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0])


def _u32(value: int) -> int:
    return value & 0xFFFFFFFF


def _rotl32(value: int, count: int) -> int:
    value = _u32(value)
    return _u32((value << count) | (value >> (32 - count)))


def _md5(value: bytes | str) -> bytes:
    return hashlib.md5(value.encode("utf-8") if isinstance(value, str) else value).digest()


def js_json_dumps(value: Any) -> str:
    """JSON.stringify-compatible formatting for normal request bodies."""
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


def build_source(pathname: str, body: Any) -> str:
    return pathname + js_json_dumps(body)


def make_n24(now_ms: int, pathname: str) -> bytes:
    return struct.pack("<Q", now_ms) + _md5(pathname)


def make_n16(value: bytes) -> bytes:
    if len(value) % 8:
        raise ValueError("n16 input must be a multiple of 8 bytes")
    length = len(value)
    s0 = _u32(1831565813 ^ length)
    s1 = _u32(461845907 ^ (length << 8))
    s2 = _u32(2246822507 ^ (length << 16))
    s3 = _u32(3266489909 ^ (length << 24))
    for offset in range(0, length, 8):
        v0, v1 = struct.unpack_from("<II", value, offset)
        s0 = _rotl32(_u32((s0 + v0) ^ s2), 7)
        s1 = _rotl32(_u32((v0 ^ s1) + s3), 11)
        s2 = _rotl32(_u32((s2 + v1) ^ s0), 13)
        s3 = _rotl32(_u32((s3 ^ v1) + s1), 17)
    t0 = _u32(s0 ^ length)
    t1 = _u32(s1 ^ t0)
    t2 = _u32(s2 + t1)
    t3 = _u32(s3 ^ t2)
    r0, r1 = _rotl32(t0, 9), _rotl32(t1, 13)
    r2, r3 = _rotl32(t2, 17), _rotl32(t3, 19)
    f0, f1 = _u32(r0 + r2), _u32(r1 ^ r3)
    f2, f3 = _u32(r2 + f0), _u32(r3 ^ f1)
    return struct.pack("<IIII", f0, f1, f2, f3)


def build_helper16(mask: int, checks: bytes = ENV_CHECKS) -> bytes:
    if len(checks) != 15:
        raise ValueError("checks must contain 15 bytes")
    body = bytes(ENV_TABLE[i] ^ checks[i] for i in range(1, 15))
    return bytes([1, ENV_TABLE[0] ^ (mask & 0xFF)]) + body


def build_packet(*, pathname: str, source: str, now_ms: int, load_ts: int,
                 random_uint32: int, vm_state_count: int,
                 window_property_count: int, a1: str, app_id: str = APP_ID,
                 checks: bytes = ENV_CHECKS) -> bytes:
    mask = random_uint32 & 0xFF
    src = source.encode("utf-8")
    digest8 = bytes(b ^ mask for b in _md5(src)[:8])
    tag16 = bytes(b ^ mask for b in make_n16(make_n24(now_ms, pathname)))

    def lp(value: bytes) -> bytes:
        if len(value) > 255:
            raise ValueError("length-prefixed field exceeds 255 bytes")
        return bytes([len(value)]) + value

    packet = b"".join([
        bytes([0x79, 0x68, 0x60, 0x29]),
        struct.pack("<IQQIII", random_uint32 & 0xFFFFFFFF, now_ms, load_ts,
                    vm_state_count, window_property_count, len(src)),
        digest8, lp(a1.encode("utf-8")), lp(app_id.encode("utf-8")),
        build_helper16(mask, checks), lp(b"a3"), lp(tag16),
    ])
    if len(packet) != 144:
        raise ValueError(f"packet length error: {len(packet)} (expected 144)")
    return packet


def rc4(packet: bytes, sbox: bytes = RC4_SBOX) -> bytes:
    state = list(sbox)
    out = bytearray(len(packet))
    i = j = 0
    for k, value in enumerate(packet):
        i = (i + 1) & 0xFF
        j = (j + state[i]) & 0xFF
        state[i], state[j] = state[j], state[i]
        out[k] = value ^ state[(state[i] + state[j]) & 0xFF]
    return bytes(out)


def custom_base64(value: bytes, alphabet: str = B64) -> str:
    if len(alphabet) != 64 or len(set(alphabet)) != 64:
        raise ValueError("alphabet must contain 64 unique characters")
    out = []
    for offset in range(0, len(value), 3):
        chunk = value[offset:offset + 3]
        number = int.from_bytes(chunk, "big") << (8 * (3 - len(chunk)))
        out.extend((alphabet[(number >> 18) & 63], alphabet[(number >> 12) & 63]))
        out.append(alphabet[(number >> 6) & 63] if len(chunk) > 1 else "=")
        out.append(alphabet[number & 63] if len(chunk) > 2 else "=")
    return "".join(out)


def solve(*, pathname: str = PATHNAME, body: Any = BODY, source: str | None = None,
          now_ms: int | None = None, load_ts: int = LOAD_TS,
          random_uint32: int | None = None, vm_state_count: int | None = None,
          environment_sample203: int = ENV_SAMPLE_203,
          window_property_count: int = WINDOW_PROPERTY_COUNT, a1: str = A1,
          app_id: str = APP_ID, checks: bytes = ENV_CHECKS) -> dict[str, Any]:
    if source is None:
        source = build_source(pathname, body)
    if now_ms is None:
        now_ms = int(time.time() * 1000)
    if random_uint32 is None:
        random_uint32 = secrets.randbits(32)
    if vm_state_count is None:
        vm_state_count = environment_sample203 + 1
    packet = build_packet(pathname=pathname, source=source, now_ms=now_ms,
                          load_ts=load_ts, random_uint32=random_uint32,
                          vm_state_count=vm_state_count,
                          window_property_count=window_property_count, a1=a1,
                          app_id=app_id, checks=checks)
    encrypted = rc4(packet)
    return {
        "xs": "mns0301_" + custom_base64(encrypted),
        "source": source,
        "source_length": len(source.encode("utf-8")),
        "now_ms": now_ms,
        "load_ts": load_ts,
        "random_uint32": random_uint32 & 0xFFFFFFFF,
        "mask": random_uint32 & 0xFF,
        "vm_state_count": vm_state_count,
        "window_property_count": window_property_count,
        "packet": packet,
        "encrypted": encrypted,
    }


if __name__ == "__main__":
    result = solve(now_ms=1789134402111, load_ts=1789134385586,
                   random_uint32=1106224779, vm_state_count=16,
                   window_property_count=1399)
    print(result["xs"])

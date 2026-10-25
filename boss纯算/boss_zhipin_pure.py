# -*- coding: utf-8 -*-
"""
boss_zhipin_pure.py — BOSS直聘 __zp_stoken__ 纯算法复现（已剥离指纹）

单文件、零依赖、只用 Python 标准库。

═══════════════════════════════════════════════════════════════
设计原则
═══════════════════════════════════════════════════════════════

本文件只保留 **算法本体**（纯粹的数学变换），不含任何真实设备指纹、
抓包样本或会话凭证。

  ✓ 算法：head59 构造、msg 变换、head3、收尾变换、LCG、base64 编码
  ✓ 参数：三套版本参数（prefix / head_tag / head_tail / 长度 / 收尾模式）
  ✓ 指纹：由调用方通过 env 参数或 fingerprint 字典自行提供
           blank_env() 可生成全零模板作为起点

  ✗ 不包含：真实指纹基线数组、抓包得到的 env / plain、真实 token 样本、
           真实 UA / 屏幕分辨率 / 显卡型号等设备信息

═══════════════════════════════════════════════════════════════
用法
═══════════════════════════════════════════════════════════════

    from boss_zhipin_pure import token, blank_env, VERSIONS

    # 1) 自行采集 env（长度必须与版本一致）
    env = blank_env("2023")          # 182 项全 0
    env[28] = 171                    # screen_width  // 10
    env[29] = 111                    # screen_height // 10
    # ... 按需填入真实指纹

    tok = token(seed_str, ts, env=env, version="2023")

    # 2) 使用部分指纹（服务端可能拒绝，仅用于算法验证）
    tok = token(seed_str, ts, version="2023")

    # 3) 自检
    python3 boss_zhipin_pure.py

═══════════════════════════════════════════════════════════════
算法结构
═══════════════════════════════════════════════════════════════

    seed      两次采样之和：[0,50000) 各一次
    buf       [4] + ascii("<tag>") + ascii(seedStr) + tail6
    tail6     [0xF0] + u48_be((ts//1000)*256 + tail_last)
    head[i]   buf[i-1] + ((i-1) if 偶 else 2*(i-1))          i = 1..56
    head59    [56] + head[1..56] + head_tail
    plain     head59 + env
    msg[i]    (plain[i] + 3) ^ ord(str(seed)[i % len])       i = 0..msg_len-1
    head3     [0xC0 | (seed>>16), (seed>>8)&0xFF, seed&0xFF]
    body      head3 + msg
    final     按版本模式做收尾变换
    token     "<prefix>" + base64(utf8(final))

═══════════════════════════════════════════════════════════════
免责声明
═══════════════════════════════════════════════════════════════

本代码仅用于安全研究与算法学习，不包含任何真实用户指纹或会话凭证。
使用者需自行确保其行为符合目标站点的服务条款及当地法律法规。
"""

from __future__ import annotations

import base64
import random
import sys
from typing import List, Optional

__all__ = [
    "token",
    "uri_encode",
    "build_head59",
    "build_head3",
    "build_msg",
    "build_plain",
    "build_env",
    "blank_env",
    "create_lcg",
    "build_seed",
    "build_tail_last",
    "VERSIONS",
    "DEFAULT_FP_TEMPLATE",
]

# ═══════════════════════ 常量 ═══════════════════════

HEAD0 = 56
BUF_LEN_TAG = 4
TAIL_FIRST = 0xF0
MSG_OFFSET = 3
HEAD59_LEN = 59

# ═══════ 版本参数（成套切换，不要只改前缀！）═══════
#
# 站点会不定期整体更换一套参数（前缀 + buf 标签 + head59 尾 + 长度 + 收尾变换）。
# 只改 PREFIX 而不改其它参数，生成结果必然对不上，服务端会拒绝。
#
#   - 2021：prefix=bf79g, plain=242, 收尾 reverse+(x+2)^8
#   - 2022：prefix=8114g, plain=240, 收尾逐项 +4/+8（无 reverse）
#   - 2023：prefix=0149g, plain=241, 收尾逐项 +14/+16（按 x%4）
VERSIONS = {
    "2021": {
        "prefix":    "bf79g",
        "head_tag":  "bf79,",
        "head_tail": [128, 183],
        "env_len":   183,
        "msg_len":   242,
        "mode":      "rev_add_xor",     # final = (x+2)^8 after reverse
        "env_ts_idx": [],
    },
    "2022": {
        "prefix":    "8114g",
        "head_tag":  "8114,",
        "head_tail": [128, 181],
        "env_len":   181,
        "msg_len":   240,
        "mode":      "mod4_add",        # final[i] = x + (4 if x%4 in (1,2) else 8)
        "env_ts_idx": [106, 143],       # env 内两处时间戳段起始
    },
    "2023": {
        "prefix":    "0149g",
        "head_tag":  "0149,",
        "head_tail": [128, 182],
        "env_len":   182,
        "msg_len":   241,
        "mode":      "mod4_add_14_16",  # final[i] = x + (14 if x%4 in (0,2) else 16)
        "env_ts_idx": [107, 144],
    },
}

#: 当前版本（默认）
VERSION = "2023"

# LCG（与服务端 JS 一致）
LCG_A = 1664525
LCG_C = 1013904223
LCG_M = 4294967296


# ═══════════════════════ 指纹模板（空白）═══════════════════════
#
# 注意：此处**不含任何真实设备信息**。


def blank_env(version: str = VERSION) -> List[int]:
    """生成空白 env（全 0），长度与指定版本一致。

    使用者需自行填入各槽位。参考槽位含义（以 2023 版 182 项为例）：

        索引  含义
        ────  ──────────────────────────────
        28    screen_width  // 10
        29    screen_height // 10
        30    avail_width   // 10
        31    avail_height  // 10
        32    color_depth
        33    pixel_ratio * 10
        34    inner_width  // 10
        35    inner_height // 10
        36    outer_width  // 10
        37    outer_height // 10
        38    languages 数量
        39    hardware_concurrency
        40    device_memory
        41    (timezone_offset + 720) % 128
        42    max_touch_points
        43    Chrome 主版本号
        44    cookie_enabled (0/1)
        45    on_line (0/1)
        46    是否移动端 UA (0/1)
        47    webgl_vendor 长度 % 128
        48    webgl_renderer 长度 % 128
        49    UA 长度 % 128
        59..90  32 位十六进制哈希的 ASCII 码
        107     env 时间戳段 1 起始（2023 版）
        144     env 时间戳段 2 起始（2023 版）
    """
    if version not in VERSIONS:
        raise ValueError(f"未知版本: {version}，可选 {list(VERSIONS)}")
    return [0] * VERSIONS[version]["env_len"]


#: 指纹字段**模板**（全部为占位值，需自行替换）。
DEFAULT_FP_TEMPLATE = {
    # 基础
    "user_agent": "",              # 填你自己的 UA
    "platform": "",                # 填你自己的平台标识
    "vendor": "",
    "languages": [],               # 如 ["zh-CN", "zh"]
    "timezone_offset": 0,          # 分钟，东八区 = -480
    "hardware_concurrency": 0,
    "device_memory": 0,
    # 屏幕
    "screen_width": 0,
    "screen_height": 0,
    "avail_width": 0,
    "avail_height": 0,
    "color_depth": 0,
    "pixel_depth": 0,
    "pixel_ratio": 1.0,
    # 视口
    "inner_width": 0,
    "inner_height": 0,
    "outer_width": 0,
    "outer_height": 0,
    # 能力
    "webgl_vendor": "",
    "webgl_renderer": "",
    "max_touch_points": 0,
    "cookie_enabled": True,
    "on_line": True,
    # 直接给整份 env，跳过上面所有派生
    "env": None,
}


# ═══════════════════════ 指纹构造 ═══════════════════════


def build_env(user_fp: Optional[dict] = None,
              version: str = VERSION) -> List[int]:
    """由指纹参数构造 env。

    行为
    ----
    - 未传 user_fp 或为空      → 返回空白 env（全 0）
    - 传了 user_fp["env"]      → 整份替换（长度必须匹配）
    - 传了部分字段             → 从空白 env 起步，写入对应槽位

    与原始脚本不同：**不再加载任何真实指纹基线**。
    """
    user_fp = user_fp or {}

    if version not in VERSIONS:
        raise ValueError(f"未知版本: {version}，可选 {list(VERSIONS)}")

    env_len = VERSIONS[version]["env_len"]

    # 整份替换
    if user_fp.get("env") is not None:
        env = list(user_fp["env"])
        if len(env) != env_len:
            raise ValueError(f"env 需要 {env_len} 项，实际 {len(env)}")
        return env

    # 从空白模板起步
    env = [0] * env_len

    def put(pos: int, value: int, mod: int = 128) -> None:
        if 0 <= pos < len(env):
            env[pos] = ((int(value) % mod) + mod) % mod

    # 屏幕类
    if "screen_width" in user_fp:
        put(28, int(user_fp["screen_width"]) // 10)
    if "screen_height" in user_fp:
        put(29, int(user_fp["screen_height"]) // 10)
    if "avail_width" in user_fp:
        put(30, int(user_fp["avail_width"]) // 10)
    if "avail_height" in user_fp:
        put(31, int(user_fp["avail_height"]) // 10)
    if "color_depth" in user_fp:
        put(32, int(user_fp["color_depth"]))
    if "pixel_ratio" in user_fp:
        put(33, int(float(user_fp["pixel_ratio"]) * 10))
    if "inner_width" in user_fp:
        put(34, int(user_fp["inner_width"]) // 10)
    if "inner_height" in user_fp:
        put(35, int(user_fp["inner_height"]) // 10)
    if "outer_width" in user_fp:
        put(36, int(user_fp["outer_width"]) // 10)
    if "outer_height" in user_fp:
        put(37, int(user_fp["outer_height"]) // 10)

    # 环境类
    if "languages" in user_fp:
        put(38, len(user_fp.get("languages") or []))
    if "hardware_concurrency" in user_fp:
        put(39, int(user_fp["hardware_concurrency"]))
    if "device_memory" in user_fp:
        put(40, int(user_fp["device_memory"]))
    if "timezone_offset" in user_fp:
        put(41, (int(user_fp["timezone_offset"]) + 720) % 128)
    if "max_touch_points" in user_fp:
        put(42, int(user_fp["max_touch_points"]))
    if "cookie_enabled" in user_fp:
        put(44, 1 if user_fp["cookie_enabled"] else 0)
    if "on_line" in user_fp:
        put(45, 1 if user_fp["on_line"] else 0)

    # UA 派生
    if "user_agent" in user_fp:
        import re
        ua = str(user_fp["user_agent"]).lower()
        m = re.search(r"chrome/(\d+)", ua)
        put(43, int(m.group(1)) if m else 0)
        put(46, 1 if any(k in ua for k in ("mobile", "android", "iphone", "ipad")) else 0)
        put(49, len(str(user_fp["user_agent"])) % 128)

    if "webgl_vendor" in user_fp:
        put(47, len(str(user_fp["webgl_vendor"])) % 128)
    if "webgl_renderer" in user_fp:
        put(48, len(str(user_fp["webgl_renderer"])) % 128)

    return env


# ═══════════════════════ head59 ═══════════════════════


def build_head59(seed_str: str, ts: int, tail_last: int = 0,
                 head_tail=None, head_tag=None) -> List[int]:
    """由 seedStr 与 ts 构造 head59（59 项）。

    seed_str   服务端下发的 seed（44 字符）
    ts         13 位毫秒时间戳
    tail_last  尾部字节，默认 0
    head_tail  尾部两字节；不传则取当前版本的 head_tail
    head_tag   buf 标签；不传则取当前版本的 head_tag
    """
    v = VERSIONS[VERSION]
    q = int(ts) // 1000
    val = q * 256 + (int(tail_last) & 0xFF)

    tail = [TAIL_FIRST] + [(val >> s) & 0xFF for s in (32, 24, 16, 8, 0)]

    tag = head_tag if head_tag is not None else v["head_tag"]
    buf = [BUF_LEN_TAG] + [ord(c) for c in (tag + seed_str)] + tail

    head = []
    for i in range(1, 57):
        k = i - 1
        add = k if k % 2 == 0 else 2 * k
        head.append(buf[k] + add)

    ht = list(head_tail if head_tail is not None else v["head_tail"])
    return [HEAD0] + head + ht


def build_plain(seed_str: str, ts: int, env: List[int],
                tail_last: int = 0,
                head_tail=None, head_tag=None) -> List[int]:
    """plain = head59 + env（长度由传入 env 决定）。"""
    return build_head59(seed_str, ts, tail_last, head_tail, head_tag) + list(env)


# ═══════════════════════ 核心变换 ═══════════════════════


def build_head3(seed: int) -> List[int]:
    """head3 = [0xC0 | (seed>>16), (seed>>8)&0xFF, seed&0xFF]。"""
    return [0xC0 | ((int(seed) >> 16) & 0x3F),
            (int(seed) >> 8) & 0xFF,
            int(seed) & 0xFF]


def build_msg(plain: List[int], seed: int,
              msg_len: Optional[int] = None) -> List[int]:
    """msg[i] = (plain[i] + 3) ^ ord(str(seed)[i % len])。"""
    ml = msg_len if msg_len is not None else VERSIONS[VERSION]["msg_len"]
    if len(plain) < ml:
        raise ValueError(f"plain 需要 {ml} 项，实际 {len(plain)}")
    s = str(int(seed))
    n = len(s)
    return [((plain[i] + MSG_OFFSET) ^ ord(s[i % n])) for i in range(ml)]


def _encode(final_values: List[int], prefix: str) -> str:
    """utf8 展开 → base64，并加前缀。"""
    out = bytearray()
    for v in final_values:
        if v < 0x80:
            out.append(v)
        elif v < 0x800:
            out += bytes((0xC0 | (v >> 6), 0x80 | (v & 0x3F)))
        elif v < 0x10000:
            out += bytes((0xE0 | (v >> 12),
                          0x80 | ((v >> 6) & 0x3F),
                          0x80 | (v & 0x3F)))
        else:
            out += bytes((0xF0 | (v >> 18),
                          0x80 | ((v >> 12) & 0x3F),
                          0x80 | ((v >> 6) & 0x3F),
                          0x80 | (v & 0x3F)))
    return prefix + base64.b64encode(bytes(out)).decode("ascii")


# ═══════════════════════ LCG / seed ═══════════════════════


def create_lcg(state: int = 0):
    """创建 LCG 生成器（与服务端 JS 一致）。"""
    s = int(state) & 0xFFFFFFFF

    def next_value() -> float:
        nonlocal s
        s = (LCG_A * s + LCG_C) % LCG_M
        return (s & 0x7FFFFFFF) / 0x7FFFFFFF

    return next_value


def build_seed(next_value=None) -> dict:
    """seed = floor(rand()*50000) + floor(rand()*50000)。

    服务端实现：
        第一次采样走 LCG   —— [Function c] -> 1664525*state+1013904223
        第二次采样走原生随机 —— [Function random] -> Math.random()

    参数
    ----
    next_value  LCG 生成器（create_lcg 的返回值）。不传则用随机状态新建。

    返回
    ----
    {"a": 第一次, "b": 第二次, "seed": 两者之和}
    """
    if next_value is None:
        next_value = create_lcg(random.getrandbits(32))

    a = int(next_value() * 50000)
    b = int(random.random() * 50000)
    return {"a": a, "b": b, "seed": a + b}


def build_tail_last(next_value=None) -> int:
    """tail_last = floor(LCG_rand * 100) ∈ [0, 100)。"""
    if next_value is None:
        next_value = create_lcg(random.getrandbits(32))
    return int(next_value() * 100)


# ═══════════════════════ 收尾变换 ═══════════════════════


def _finalize(body: List[int], mode: str) -> List[int]:
    """按版本做收尾变换。"""
    if mode == "rev_add_xor":        # 2021: reverse 后 (x+2)^8
        return [((x + 2) ^ 8) for x in reversed(body)]
    if mode == "mod4_add":           # 2022: 逐项 +4/+8（按 x%4）
        return [x + (4 if x % 4 in (1, 2) else 8) for x in body]
    if mode == "mod4_add_14_16":     # 2023: 逐项 +14/+16（按 x%4）
        return [x + (14 if x % 4 in (0, 2) else 16) for x in body]
    raise ValueError(f"未知收尾模式: {mode}")


# ═══════════════════════ 主入口 ═══════════════════════


def token(seed_str: str, ts: int,
          fingerprint: Optional[dict] = None,
          env: Optional[List[int]] = None,
          seed: Optional[int] = None,
          lcg_state: Optional[int] = None,
          tail_last: Optional[int] = None,
          version: str = VERSION,
          prefix: Optional[str] = None,
          env_ts: Optional[int] = None) -> str:
    """生成 __zp_stoken__（未做 Cookie 转义）。

    参数
    ----
    seed_str     服务端下发的 seed（必填，44 字符）
    ts           13 位毫秒时间戳（必填）
    fingerprint  指纹配置 dict，键见 DEFAULT_FP_TEMPLATE
    env          直接给整份 env（优先于 fingerprint）
    seed         seed 整数；不传则用 LCG+Math.random 现场采样两次
    lcg_state    LCG 初始状态；不传则随机（每次结果不同）
    tail_last    head59 尾字节；不传则按 LCG 现场采样 [0,100)
    version      版本 "2021"/"2022"/"2023"
    prefix       token 前缀；不传则取该版本默认
    env_ts       env 内时间戳（秒）；不传则用 ts//1000

    返回
    ----
    token 字符串

    注意
    ----
    未提供真实指纹时，生成结果**不会被服务端接受**，
    仅用于算法层面的验证与学习。
    """
    if version not in VERSIONS:
        raise ValueError(f"未知版本: {version}，可选 {list(VERSIONS)}")
    v = VERSIONS[version]

    # 1) LCG 链（tail_last 与 seed 第一次采样共用）
    if lcg_state is None:
        lcg_state = random.getrandbits(32)
    next_value = create_lcg(lcg_state)

    # 2) seed
    if seed is None:
        seed = build_seed(next_value)["seed"]

    # 3) tail_last
    if tail_last is None:
        tail_last = build_tail_last(next_value)
    tail_last = int(tail_last) & 0xFF

    # 4) env
    if env is not None:
        env_list = list(env)
        if len(env_list) != v["env_len"]:
            raise ValueError(f"env 需要 {v['env_len']} 项，实际 {len(env_list)}")
    else:
        env_list = build_env(fingerprint, version)

    # 4.5) 刷新 env 内嵌时间戳段
    #      成功样本的 env 两处段为 [0xF0] + (ts//1000) 5字节，
    #      与 head59 tail6 的 ts 一致，服务端据此校验。
    ts_s = int(env_ts) if env_ts is not None else int(ts) // 1000
    for seg_start in v.get("env_ts_idx", []):
        if seg_start + 5 < len(env_list):
            u48 = ts_s * 256 + env_list[seg_start + 5]
            env_list[seg_start:seg_start + 6] = (
                [TAIL_FIRST] + [(u48 >> s) & 0xFF for s in (32, 24, 16, 8, 0)])

    # 5) head59 + env → plain
    plain = build_plain(seed_str, int(ts), env_list, tail_last,
                        v["head_tail"], v["head_tag"])

    # 6) head3 + msg → body
    body = build_head3(seed) + build_msg(plain, seed, v["msg_len"])

    # 7) 收尾变换
    final = _finalize(body, v["mode"])

    # 8) utf8 → base64
    return _encode(final, prefix or v["prefix"])


def uri_encode(s: str) -> str:
    """Cookie 值转义：只转义 / 和 =，+ 保持原样。"""
    return s.replace("/", "%2F").replace("=", "%3D")


# ═══════════════════════ 自检（不含真实样本）═══════════════════════


def _selftest() -> bool:
    """纯算法自检：只验证数学变换的一致性，不依赖任何真实指纹。"""
    ok = True

    def check(name: str, cond: bool, extra: str = "") -> None:
        nonlocal ok
        ok = ok and cond
        print(f"  {name:46s} {'OK' if cond else 'FAIL'} {extra}")

    print("== 1. LCG 常数 ==")
    state = 1081465905
    nxt = (LCG_A * state + LCG_C) % LCG_M
    check("LCG 递推公式", nxt == 4176455644, f"({nxt})")
    masked = nxt & 0x7FFFFFFF
    check("& 0x7FFFFFFF 掩码", masked == 2028971996)
    rand = masked / 0x7FFFFFFF
    check("归一化到 [0,1)", 0 <= rand < 1, f"({rand!r})")
    check("floor(*50000) 取值", int(rand * 50000) == 47240)

    print("\n== 2. head59 结构 ==")
    h59 = build_head59("A" * 44, 1792566627112, 10,
                       VERSIONS["2021"]["head_tail"],
                       VERSIONS["2021"]["head_tag"])
    check("head59 长度 = 59", len(h59) == 59, f"({len(h59)})")
    check("head59[0] = 56", h59[0] == 56)
    check("head59[-2:] = [128,183]",
          h59[-2:] == VERSIONS["2021"]["head_tail"], f"({h59[-2:]})")

    print("\n== 3. head3 构造 ==")
    for s in (0, 1, 65535, 85667, 1048575):
        h3 = build_head3(s)
        check(f"head3({s:7d}) 长度 = 3", len(h3) == 3,
              f"({[hex(x) for x in h3]})")
    check("head3 高位标记 0xC0",
          (build_head3(65535)[0] & 0xC0) == 0xC0)

    print("\n== 4. msg 变换（往返可逆性）==")
    plain = list(range(242))
    msg = build_msg(plain, 85667, 242)
    check("msg 长度 = 242", len(msg) == 242)
    s = str(85667)
    back = [((msg[i] ^ ord(s[i % len(s)])) - MSG_OFFSET) for i in range(242)]
    check("msg 逆运算可还原 plain", back == plain)

    print("\n== 5. 三套版本参数 ==")
    v21, v22, v23 = VERSIONS["2021"], VERSIONS["2022"], VERSIONS["2023"]
    check("2021: bf79g / 242 / [128,183]",
          (v21["prefix"], v21["msg_len"], v21["head_tail"]) ==
          ("bf79g", 242, [128, 183]))
    check("2022: 8114g / 240 / [128,181]",
          (v22["prefix"], v22["msg_len"], v22["head_tail"]) ==
          ("8114g", 240, [128, 181]))
    check("2023: 0149g / 241 / [128,182]",
          (v23["prefix"], v23["msg_len"], v23["head_tail"]) ==
          ("0149g", 241, [128, 182]))
    check("三套 env 长度互不相同",
          len({v21["env_len"], v22["env_len"], v23["env_len"]}) == 3)

    print("\n== 6. 收尾变换 ==")
    body = [0, 1, 2, 3, 4, 5]
    check("rev_add_xor 输出长度",
          len(_finalize(body, "rev_add_xor")) == 6)
    check("mod4_add 每项 +4 或 +8",
          all(_finalize([i], "mod4_add")[0] - i in (4, 8)
              for i in range(20)))
    check("mod4_add_14_16 每项 +14 或 +16",
          all(_finalize([i], "mod4_add_14_16")[0] - i in (14, 16)
              for i in range(20)))

    print("\n== 7. 空白 env 模板 ==")
    for ver in ("2021", "2022", "2023"):
        e = blank_env(ver)
        check(f"blank_env({ver}) 长度 = {VERSIONS[ver]['env_len']}",
              len(e) == VERSIONS[ver]["env_len"], f"({len(e)})")
        check(f"blank_env({ver}) 全为 0", all(x == 0 for x in e))
    check("默认模板不含真实 UA", DEFAULT_FP_TEMPLATE["user_agent"] == "")
    check("默认模板不含真实分辨率",
          DEFAULT_FP_TEMPLATE["screen_width"] == 0 and
          DEFAULT_FP_TEMPLATE["screen_height"] == 0)

    print("\n== 8. 端到端（空白指纹，仅验证不报错）==")
    seed_str = "A" * 44
    ts = 1792566627112
    for ver in ("2021", "2022", "2023"):
        tok = token(seed_str, ts, seed=85667, tail_last=10, version=ver)
        check(f"{ver} token 前缀 = {VERSIONS[ver]['prefix']}",
              tok.startswith(VERSIONS[ver]["prefix"]))
        check(f"{ver} token 可解码",
              len(base64.b64decode(tok[5:] + "===")) > 0,
              f"({len(tok)} 字符)")

    print("\n== 9. Cookie 转义 ==")
    check("只转义 / 和 =，+ 保留",
          uri_encode("bf79gAA+BB/CC==") == "bf79gAA+BB%2FCC%3D%3D")

    print()
    print("全部通过" if ok else "存在失败项")
    return ok


if __name__ == "__main__":
    if len(sys.argv) >= 3:
        # 命令行：
        #   python3 boss_zhipin_pure.py <seed_str> <ts> [seed] [tail_last] [version]
        _seed = int(sys.argv[3]) if len(sys.argv) > 3 else None
        _tail = int(sys.argv[4], 0) if len(sys.argv) > 4 else 0
        _ver = sys.argv[5] if len(sys.argv) > 5 else VERSION
        print(token(sys.argv[1], int(sys.argv[2]),
                    seed=_seed, tail_last=_tail, version=_ver))
    else:
        raise SystemExit(0 if _selftest() else 1)

# -*- coding: utf-8 -*-
"""
京东 h5st v5.3 纯算版本（指纹已脱敏）

================================================================================
⚠️ 脱敏声明
================================================================================
本文件已对【真实设备指纹 / token / 服务端盐】等敏感数据统一脱敏：

    · 设备指纹 fp、canvas、webglFp、sua、bu14、extend.random、random 等
      全部替换为占位符（0123456789abcdef / 0000... / XXXXXXXX / 你的UA…）；
    · 真实 tk、服务端下发的盐（rd）、以及原版里用于反向校验的真实 h5st 串
      全部移除；
    · 因此本文件只能演示“算法怎么算”，【不能】复现任何历史日志中的真实 h5st。

真正对接时，请把占位符换成你自己【实时采集 / 服务端获取】的真实值，
否则 seg8/seg5 会被风控判定为伪造环境或过期。

================================================================================
一、h5st 是什么
================================================================================
h5st 是京东 H5/PC 端接口的风控签名参数，共 10 段，用分号 `;` 连接：

    seg1  ts17    : format(ts2 + 3000, "yyyyMMddHHmmssSSS")
    seg2  fp      : 设备指纹（浏览器 env 采集后落库，作为 tk 缓存主键）
    seg3  appId   : _appId，如 "b5216"
    seg4  tk      : 服务端下发的 token（按 fp 缓存，非本地可算）
    seg5  sign    : swap6( HMAC-SHA256(signKey, signMsg) )
    seg6  version : 算法版本，如 "5.3"
    seg7  ts2     : 毫秒时间戳
    seg8          : rev4( base64_map1( rev3_groups( pkcs7_3( envJSON ) ) ) )
    seg9          : 对固定模板串的同款签名
    seg10         : rev4( base64_map1( rev3_groups( pkcs7_3( _stk   ) ) ) )

返回值还带：
    _stk : 参与签名的业务字段名（ASCII 升序，逗号连接）
    _ste : 1（编码开关）

================================================================================
二、快速用法（三步）
================================================================================
    from 京东h5st纯算 import generate   # 或 importlib 按文件名导入

    params = {                          # 参与签名的业务参数，键名务必与接口一致
        "appid": "www-jd-com",
        "body": "<请求体的 sha256>",
        "client": "pc",
        "clientVersion": "1.0.0",
        "functionId": "pc_home_feed",
        "t": 1700000000000,
    }

    out = generate(
        params      = params,
        tk          = "你的 tk（服务端下发，按 fp 缓存）",
        fp          = "你的设备指纹",
        app_id      = "b5216",
        salt_key    = "request_algo 返回的 rd",
    )

    print(out["h5st"])                  # 直接拼到请求里
    # 请求时把这些一起带上：h5st、_stk、_ste

================================================================================
三、参数说明（generate）
================================================================================
    params       : dict，业务参数字典（见上）。键名/数量必须与实际请求一致，
                   因为 _stk 与 paramsStr 都由它派生。
    tk           : str，服务端下发 token；不同 fp 对应不同 tk，需缓存复用。
    fp           : str，设备指纹；必须与获取 tk 时用的 fp 一致。
    app_id       : str，_appId，如 "b5216"。
    version      : str，算法版本，默认 "5.3"。
    ts2          : int，毫秒时间戳；默认当前时间。想对齐服务端时间可显式传入。
    ts19_suffix  : str，ts19 末尾 2 位；默认常量 "47"（脱敏保留的固定后缀）。
    salt_key     : str，key 计算用的盐，取 request_algo 返回 algo 里的 rd='…'，
                   每个 token 可能不同。不传则用占位常量（仅演示，不可用于真实请求）。
    env          : dict，env 采集字典；默认 ENV_TEMPLATE（占位值，真机务必实时采集）。
    env_t        : int，env 里的采集时刻 t；默认 None 表示自动取 ts2-1~10ms
                   （采集一定早于签名，方向不能反，否则 seg8 会被判过期）。

================================================================================
四、tk / fp / salt 从哪来（不是本地能凭空算出来的）
================================================================================
    · fp ：浏览器环境采集后得到（canvas/webgl/sua 等多因子哈希）。
    · tk ：带 fp 去服务端换取，返回体里给 token；之后同 fp 复用同一 tk。
    · salt(rd)：服务端 request_algo 接口在 algo 字符串里下发，随 token 变化。
    本文件只负责“已知 tk/fp/salt 时如何算出合法 h5st”，不负责采集与换 token。

================================================================================
五、返回值
================================================================================
    {
        "_stk"   : "按 ASCII 升序排列的字段名，逗号分隔",
        "_ste"   : 1,
        "h5st"   : "拼好的 10 段 h5st 字符串",
        "key"    : "中间派生 key（调试用）",
        "signStr": "seg5 签名（调试用）",
    }

提示：直接运行 `python3 京东h5st纯算.py` 会跑一段使用占位值的演示。
"""

import hmac
import hashlib
import json
import random
import time

# ============================================================================
# 一、常量（指纹/敏感值均已脱敏为占位符，使用前请替换）
# ============================================================================

# gen() 用的 64 字符表（算法常量，非敏感）
ALPHABET = "RQPONMLKJIHGFEDCBA-_9876543210zyxwvutsrqponmlkjihgfedcbaZYXWVUTS"

# base64 编码用的 64 字符表（注意：正好是 ALPHABET 的逆序，别混用）
MAP1 = "rqponmlkjihgfedcbaZYXWVUTSRQPONMLKJIHGFEDCBA-_9876543210zyxwvuts"

# key 计算用的盐 —— 【脱敏占位符】
# 真实值由服务端 request_algo 返回的 algo 里 rd='…' 取得，且会变化。
# 这里的占位值仅用于让演示能跑通，不能用于真实请求。
SALT_KEY = "AAAAAAAAAAAA"

# sign / seg9 计算用的固定盐（算法常量，非敏感）
SALT_SIGN = "0P*+&0"

# seg9 的固定模板串（算法常量）
TEMPLATE_9 = "appid:appid&functionId:fnuctionId"

# ts19 末尾固定 2 位（算法常量，脱敏后保留）
TS19_SUFFIX = "47"

# env 采集模板 —— 【整块均为脱敏占位符】
# 真机上必须每次实时采集；尤其 t 是采集时刻，不能沿用存档值，否则 seg8 会被判过期。
# 字段顺序必须与浏览器 JSON.stringify 一致，否则 seg8 整段不同。
ENV_TEMPLATE = {
    # sua：User-Agent 摘要 —— 【脱敏占位符】
    "sua": "你的UA字符串（需实时采集）",
    "pp": {},
    "extend": {
        "wd": 0, "l": 0, "ls": 5, "wk": 0,
        "bu1": "0.1.4", "bu3": 46, "bu4": 0, "bu5": 0, "bu6": 29,
        "bu7": 3, "bu8": 0,
        "random": "XXXXXXXXX",        # 【脱敏占位符】
        "bu12": -8, "bu10": 17, "bu11": 3, "bu13": "F4", "bu15": 1,
    },
    # pf：平台指纹 —— 【脱敏占位符】
    "pf": "YourPlatform",
    "random": "XXXXXXXXXXXX",         # 【脱敏占位符】
    "v": "h5_file_v5.3.6",
    "bu4": "-1",
    # canvas 指纹哈希 —— 【脱敏占位符】
    "canvas": "00000000000000000000000000000000",
    # webgl 指纹哈希 —— 【脱敏占位符】
    "webglFp": "00000000000000000000000000000000",
    "ccn": 8,
    "bu14": "XXXXXXXXXX",             # 【脱敏占位符】
    "t": int(time.time() * 1000),     # 采集时刻（真机应实时取）
    "fp": "0123456789abcdef",         # 设备指纹 —— 【脱敏占位符，需与传入 fp 一致】
}


# ============================================================================
# 二、基础变换（算法核心，未改动）
# ============================================================================

def gen(s, n=11):
    """确定性"随机串"生成器（h5st 里所有看似随机的串都由它算出）

    把 s 切成 n 段，每段 charCode 求和 ×9 %64，映射到 ALPHABET。
    最后一段一直取到串尾（长度不整除时该段更长）。
    """
    length = len(s)
    step = length // n
    out = []
    for p in range(n):
        start = p * step
        end = start + step if p < n - 1 else length
        total = sum(ord(c) for c in s[start:end])
        out.append(ALPHABET[(total * 9) % 64])
    return "".join(out)


def swap6(hex_digest):
    """把 32 字节摘要 hex 的前 6 字节逆序（h5st 的二次混淆）"""
    head = hex_digest[:12]
    return "".join(head[i:i + 2] for i in range(10, -1, -2)) + hex_digest[12:]


def _pkcs7_3(b):
    """块长 3 的 PKCS#7 补位：k = 3 - len%3，补 k 个值为 k 的字节
    （长度已是 3 的倍数时补满 3 个）"""
    k = 3 - len(b) % 3
    return b + bytes([k]) * k


def _rev3_groups(b):
    """按 3 字节分组，反转组的顺序（组内顺序不变）"""
    groups = [b[i:i + 3] for i in range(0, len(b), 3)]
    return b"".join(groups[::-1])


def _b64_map1(data):
    """自定义 base64（字母表 MAP1，无 '=' 补位：长度必为 3 的倍数）"""
    out = []
    for i in range(0, len(data), 3):
        n = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]
        out.append(MAP1[(n >> 18) & 63])
        out.append(MAP1[(n >> 12) & 63])
        out.append(MAP1[(n >> 6) & 63])
        out.append(MAP1[n & 63])
    return "".join(out)


def _rev4(s):
    """传输层：每 4 字符一组逆序"""
    return "".join(s[i:i + 4][::-1] for i in range(0, len(s), 4))


def encode_payload(text):
    """第 8 / 10 段编码：不是加密，纯变形 + 自定义 base64

        rev4( base64_map1( rev3_groups( pkcs7_3(text) ) ) )
    """
    return _rev4(_b64_map1(_rev3_groups(_pkcs7_3(text.encode()))))


# ============================================================================
# 三、核心：key / sign（算法核心，未改动）
# ============================================================================

def make_key(tk, fp, ts19, app_id, salt=SALT_KEY):
    """seg5 之前的前置 key

        S1  = tk + fp + ts19 + appId + salt
        msg = S1 + gen(S1) + "0P*+&0"
        key = swap6( SHA256(msg) )
    """
    base = tk + fp + ts19 + app_id + salt
    msg = base + gen(base) + SALT_SIGN
    return swap6(hashlib.sha256(msg.encode()).hexdigest())


def _shift_char(c):
    """前缀单字符变换：把字符映射到可打印 ASCII（33..127）"""
    return chr(((7 * ord(c) + 20) % 95) + 33)


def sign_key(key_hex):
    """构造 sign 用的 64 字节 HMAC 密钥

        hkey = shift15(reverse(key_hex[0:15])) + key_hex[15:]
    """
    return "".join(_shift_char(c) for c in key_hex[:15][::-1]) + key_hex[15:]


def make_sign(key, params_str):
    """签名（seg5 用它签参数串，seg9 用它签固定模板串）

        r      = gen(params_str)
        base   = params_str + r[:8]
        msg    = base + gen(base) + "0P*+&0"
        hkey   = sign_key(key)                     # 64 字节 = SHA256 分组长度
        sign   = swap6( HMAC-SHA256(hkey, msg) )
    """
    r = gen(params_str)
    base = params_str + r[:8]
    msg = base + gen(base) + SALT_SIGN
    hkey = sign_key(key).encode()
    return swap6(hmac.new(hkey, msg.encode(), hashlib.sha256).hexdigest())


# ============================================================================
# 四、对外接口
# ============================================================================

def format_ts(ts_ms, pattern="yyyyMMddHHmmssSSS"):
    """h5st 的时间格式化（注意：内部会先把时间 +3000ms）"""
    t = time.localtime((ts_ms + 3000) / 1000)
    ms = int(ts_ms + 3000) % 1000
    return (f"{t.tm_year:04d}{t.tm_mon:02d}{t.tm_mday:02d}"
            f"{t.tm_hour:02d}{t.tm_min:02d}{t.tm_sec:02d}{ms:03d}")


def build_env_json(env=None, **overrides):
    """把 env 采集字典序列化成参与 seg8 编码的 JSON 文本（indent=2）"""
    data = json.loads(json.dumps(env or ENV_TEMPLATE))
    data.update(overrides)
    return json.dumps(data, indent=2, ensure_ascii=False)


def generate(params, tk, fp, app_id, version="5.3", ts2=None,
             ts19_suffix=None, env=None, salt_key=None, env_t=None):
    """生成完整 h5st（详细参数说明见文件顶部“三、参数说明”）

    返回：{"_stk":..., "_ste":1, "h5st":..., "key":..., "signStr":...}
    """
    ts2 = int(ts2 if ts2 is not None else time.time() * 1000)
    if ts19_suffix is None:
        ts19_suffix = TS19_SUFFIX

    # _stk：字段名 ASCII 升序；paramsStr：k:v 用 & 连接
    stk_keys = sorted(params.keys())
    stk = ",".join(stk_keys)
    params_str = "&".join(f"{k}:{params[k]}" for k in stk_keys)

    ts17 = format_ts(ts2)
    ts19 = ts17 + str(ts19_suffix)

    # salt_key 由服务端 request_algo 下发（algo 字符串里的 rd='…'），每个 token 不同
    key = make_key(tk, fp, ts19, app_id, salt_key or SALT_KEY)
    sign = make_sign(key, params_str)
    seg9 = make_sign(key, TEMPLATE_9)

    # env.t 是"本次采集时刻"，应紧贴 ts2 且早于 ts2（差 4~7ms 量级）。
    # 方向要一致：环境采集一定发生在签名之前，故取 ts2 - 1~10ms（随机），
    # 既保持"早于签名"这个事实，又不至于每次都撞同一个差值。
    # 要精确复现某份历史日志时，显式传 env_t=那次的取值。
    env_data = json.loads(json.dumps(env or ENV_TEMPLATE))
    if env_t is None:
        env_data["t"] = int(ts2) - random.randint(1, 10)
    else:
        env_data["t"] = int(env_t)
    env_json = build_env_json(env_data, fp=fp)
    seg8 = encode_payload(env_json)
    seg10 = encode_payload(stk)

    h5st = ";".join([ts17, fp, app_id, tk, sign, version,
                     str(ts2), seg8, seg9, seg10])
    return {"_stk": stk, "_ste": 1, "h5st": h5st, "key": key, "signStr": sign}


# ============================================================================
# 五、演示（全部使用占位值 —— 仅演示算法结构，不能用于真实请求）
# ============================================================================

if __name__ == "__main__":
    # 占位 demo：fp / tk / salt 全为假值，输出只用于观察 10 段结构与长度。
    DEMO_FP = "0123456789abcdef"
    DEMO_TK = "DEMO_TOKEN_REPLACE_WITH_REAL_TK"
    DEMO_APP = "b5216"
    DEMO_SALT = "AAAAAAAAAAAA"          # 真实值请换成 request_algo 下发的 rd
    DEMO_TS2 = 1796637379822

    demo_params = {
        "appid": "www-jd-com",
        "body": "0000000000000000000000000000000000000000000000000000000000000000",
        "client": "pc",
        "clientVersion": "1.0.0",
        "functionId": "pc_home_feed",
        "t": DEMO_TS2 - 5000,
    }

    out = generate(demo_params, DEMO_TK, DEMO_FP, DEMO_APP,
                   ts2=DEMO_TS2, ts19_suffix=TS19_SUFFIX,
                   salt_key=DEMO_SALT)
    segs = out["h5st"].split(";")

    print("段数      =", len(segs))
    print("_stk      =", out["_stk"])
    print("_ste      =", out["_ste"])
    print("key       =", out["key"])
    print("signStr   =", out["signStr"])
    print("seg8 前24 =", segs[7][:24], "...")
    print("seg9      =", segs[8])
    print("seg10     =", segs[9])
    print("h5st 长度 =", len(out["h5st"]))
    print("\n提示：以上全部基于占位指纹/token/盐，仅为结构演示，")
    print("      真实使用请替换为你自己实时采集与获取的真实值。")

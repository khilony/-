# -*- coding: utf-8 -*-
"""
TikTok 评论列表接口 —— 补环境签名 + 请求测试
================================================

思路
----
参考 tiktok/tiktok_env.js（补环境脚本），用 Node 执行该脚本，
在模拟的浏览器环境中加载 webmssdk.js 并生成加密参数
（X-Bogus / X-Gnarly / X-Dynosaur / msToken），
把签名后的完整 URL 拿回来，再带会话 Cookie 发真实请求。

用法
----
    # 使用抓包 curl 里的会话（默认）
    python3 test.py

    # 指定一个新的 msToken（会话 Cookie 里的 msToken 必须有效）
    MS_TOKEN='xxx' python3 test.py

依赖
----
- node（已验证 Node v25）
- python3 + requests

说明
----
- 补环境生成的 X-Gnarly / X-Dynosaur / X-Bogus 已被验证有效（见 swap_test）。
- 请求是否成功取决于 Cookie 里的 msToken 是否有效：
  * msToken 由 TikTok 客户端生成，绑定会话/IP，会过期；
  * 补环境脚本无法凭空生成一个"服务端认可"的 msToken，
    需要在有效会话里取（比如浏览器打开 tiktok.com 后的 Cookie）。
"""

import json
import os
import re
import subprocess
import urllib.parse

import requests

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_JS = os.path.join(BASE_DIR, "tiktok_env.js")

API_URL = "https://www.tiktok.com/api/comment/list/"

# ---------- 公共请求参数（来自抓包 curl，剔除了 4 个由补环境生成的加密参数） ----------
QUERY_PARAMS = {
    "WebIdLastTime": "1786207027",
    "aid": "1988",
    "app_language": "zh-Hans",
    "app_name": "tiktok_web",
    "aweme_id": "7664152454983847175",
    "browser_language": "zh-CN",
    "browser_name": "Mozilla",
    "browser_online": "true",
    "browser_platform": "MacIntel",
    "browser_version": "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36",
    "channel": "tiktok_web",
    "cookie_enabled": "true",
    "count": "20",
    "cursor": "20",
    "data_collection_enabled": "true",
    "device_id": "7671700755330303506",
    "device_platform": "web_pc",
    "focus_state": "true",
    "from_page": "video",
    "history_len": "4",
    "is_fullscreen": "false",
    "is_page_visible": "true",
    "odinId": "7671700684904072200",
    "os": "mac",
    "priority_region": "",
    "referer": "https://www.google.com/",
    "region": "JP",
    "root_referer": "https://www.google.com/",
    "screen_height": "1107",
    "screen_width": "1710",
    "tz_name": "Asia/Shanghai",
    "user_is_login": "false",
    "webcast_language": "zh-Hans",
}

# ---------- 请求头（来自抓包 curl） ----------
HEADERS = {
    "accept": "*/*",
    "accept-language": "zh-CN,zh;q=0.9",
    "cache-control": "no-cache",
    "pragma": "no-cache",
    "priority": "u=1, i",
    "referer": "https://www.tiktok.com/@0z3rn/video/7664152454983847175",
    "sec-ch-ua": '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36",
}

# ---------- Cookie（来自抓包 curl，与补环境脚本里 document.cookie 保持一致） ----------
COOKIES = {
    "tt_chain_token": "<redacted>",
    "tiktok_webapp_theme_source": "auto",
    "delay_guest_mode_vid": "5",
    "tt_csrf_token": "<redacted>",
    "perf_feed_cache": "<redacted>",
    "tiktok_webapp_theme": "dark",
    "ttwid": "<redacted>",
    "g_state": "<redacted>",
    "odin_tt": "<redacted>",
    # 抓包时的 msToken（会过期），可用 MS_TOKEN 环境变量覆盖为最新值
    "msToken": "<redacted>",
}


def build_base_url() -> str:
    """用公共参数拼出待签名 URL（query 编码与浏览器一致：空格 %20、斜杠 %2F 等）。"""
    query = urllib.parse.urlencode(
        QUERY_PARAMS, quote_via=urllib.parse.quote, safe=""
    )
    return f"{API_URL}?{query}"


def sign_url(base_url: str, ms_token: str = "") -> str:
    """
    调用补环境脚本 tiktok_env.js，返回带 X-Bogus / X-Gnarly / X-Dynosaur 的
    完整签名 URL。

    - ms_token 非空时注入 localStorage.xmst，会进入 URL 的 msToken 参数；
    - ms_token 为空时 URL 里 msToken 为空字符串（服务端同样接受，前提是
      Cookie 里的 msToken 有效）。
    - DEBUG=1 环境变量可开启补环境脚本的吐环境日志（便于逆向调试）。
    """
    proc = subprocess.run(
        ["node", ENV_JS],
        capture_output=True,
        text=True,
        timeout=120,
        cwd=BASE_DIR,
        env={
            **os.environ,
            "SIGN_URL": base_url,
            "MS_TOKEN": ms_token,
            "DEBUG": "0",
        },
    )

    stdout = proc.stdout or ""
    matches = re.findall(r"__SIGNED__(.+)", stdout)
    if not matches:
        raise RuntimeError(
            f"补环境签名失败，node 退出码={proc.returncode}\n"
            f"--- stderr ---\n{(proc.stderr or '')[-2000:]}\n"
            f"--- stdout ---\n{stdout[-2000:]}"
        )

    signed_url = json.loads(matches[-1])["url"]

    # 自检：签名结果必须包含全部加密参数（msToken 可为空）
    for key in ("X-Dynosaur", "X-Bogus", "X-Gnarly"):
        if f"{key}=" not in signed_url:
            raise RuntimeError(f"签名结果缺少参数: {key}")
    return signed_url


def main() -> None:
    base_url = build_base_url()
    print(f"[*] 待签名 URL 长度: {len(base_url)}")

    # msToken 可通过环境变量覆盖（会话里的 msToken 会过期，需保持最新）
    ms_token = os.environ.get("MS_TOKEN", "")
    print("[*] 调用补环境脚本生成加密参数 ...")
    signed_url = sign_url(base_url, ms_token=ms_token)
    print(f"[*] 签名完成，签名 URL 长度: {len(signed_url)}")

    q = urllib.parse.parse_qs(urllib.parse.urlparse(signed_url).query)
    for key in ("X-Dynosaur", "msToken", "X-Bogus", "X-Gnarly"):
        value = q.get(key, [""])[0]
        print(f"    - {key} = {value[:45]}... (len={len(value)})")

    # 构造请求 Cookie：msToken 优先用环境变量覆盖
    cookies = dict(COOKIES)
    if ms_token:
        cookies["msToken"] = ms_token

    print("[*] 发起真实请求 ...")
    resp = requests.get(signed_url, headers=HEADERS, cookies=cookies, timeout=30)
    print(f"[*] HTTP 状态码: {resp.status_code}")

    try:
        data = resp.json()
        comments = data.get("comments", [])
        print(f"[*] 返回 JSON，comments 数量: {len(comments)}")
    except json.JSONDecodeError:
        data = None
        comments = []

    print("=" * 80)
    print(resp.text[:3000])
    print("=" * 80)

    if data is None:
        print(
            "[!] 响应为空或不是 JSON，通常原因：Cookie 里的 msToken 已失效。\n"
            "    解决：用浏览器打开 https://www.tiktok.com 后复制最新 Cookie 的\n"
            "    msToken，然后执行 MS_TOKEN='xxx' python3 test.py"
        )
    elif comments:
        first = comments[0]
        print(f"[+] 第一条评论: {first.get('text', '')[:100]}")
        print(f"[+] 评论总数: {data.get('total')}")
    else:
        print("[!] 返回了 JSON 但没有 comments，可能被风控拦截或视频无评论")


if __name__ == "__main__":
    main()

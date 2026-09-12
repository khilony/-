# -*- coding: utf-8 -*-
"""用 subprocess 启动 tiktok_env.js，再用同一 curl_cffi Session 请求评论接口。"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path

from curl_cffi import requests as curl_requests


CASE_DIR = Path(__file__).resolve().parent
ENV_JS = CASE_DIR / "result" / "src" / "tiktok_env.js"
API_URL = "https://www.tiktok.com/api/comment/list/"
PAGE_URL = "https://www.tiktok.com/@mfw_3qj/video/7643785420609817876"
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 "
    "Safari/537.36"
)

QUERY = {
    "WebIdLastTime": "1786207027",
    "aid": "1988",
    "app_language": "zh-Hans",
    "app_name": "tiktok_web",
    "aweme_id": "7643785420609817876",
    "browser_language": "zh-CN",
    "browser_name": "Mozilla",
    "browser_online": "true",
    "browser_platform": "MacIntel",
    "browser_version": USER_AGENT,
    "channel": "tiktok_web",
    "cookie_enabled": "true",
    "count": "20",
    "cursor": "20",
    "data_collection_enabled": "true",
    "device_id": "7671700755330303506",
    "device_platform": "web_pc",
    "focus_state": "false",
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

HEADERS = {
    "accept": "*/*",
    "accept-language": "zh-CN,zh;q=0.9",
    "cache-control": "no-cache",
    "pragma": "no-cache",
    "referer": PAGE_URL,
    "sec-ch-ua": '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "user-agent": USER_AGENT,
}


def resolve_proxy(cli_proxy: str | None) -> str:
    """解析显式代理，避免 IDE 启动时没有继承 shell 代理变量。"""
    value = (
        cli_proxy
        or os.environ.get("TIKTOK_PROXY")
        or os.environ.get("HTTPS_PROXY")
        or os.environ.get("HTTP_PROXY")
        or ""
    ).strip()
    if value and "://" not in value:
        return f"http://{value}"
    return value


def configure_proxy(session: curl_requests.Session, proxy: str) -> None:
    """把同一个代理显式绑定到 Session 的 HTTP/HTTPS 请求。"""
    if proxy:
        session.proxies.update({"http": proxy, "https": proxy})


def build_url() -> str:
    query = urllib.parse.urlencode(QUERY, quote_via=urllib.parse.quote, safe="")
    return f"{API_URL}?{query}"


def seed_cookies(session: curl_requests.Session) -> None:
    """把环境变量中的游客 Cookie 注入当前 Session，明文不写入文件。"""
    values: dict[str, str] = {}
    for item in os.environ.get("TIKTOK_COOKIE", "").split(";"):
        item = item.strip()
        if "=" not in item:
            continue
        key, value = item.split("=", 1)
        if key.strip():
            values[key.strip()] = value.strip()
    if os.environ.get("MS_TOKEN"):
        values["msToken"] = os.environ["MS_TOKEN"]
    for key, value in values.items():
        session.cookies.set(key, value, domain=".tiktok.com", path="/")


def cookie_dict(session: curl_requests.Session) -> dict[str, str]:
    return {str(key): str(value) for key, value in session.cookies.get_dict().items()}


def call_tiktok_env(session: curl_requests.Session) -> tuple[str, dict[str, list[str]]]:
    """用 subprocess 启动 Node signer，并解析四个 Query 参数。"""
    cookies = cookie_dict(session)
    signer_env = {
        **os.environ,
        "SIGN_URL": build_url(),
        "PAGE_URL": PAGE_URL,
        "COOKIE_JSON": json.dumps(cookies, ensure_ascii=False, separators=(",", ":")),
        "MS_TOKEN": os.environ.get("MS_TOKEN", "") or cookies.get("msToken", ""),
        "DEVICE_ID": QUERY["device_id"],
        "WEB_ID": QUERY["WebIdLastTime"],
        "ODIN_ID": QUERY["odinId"],
        "USER_AGENT": USER_AGENT,
        "DEBUG": "0",
        "SIGN_DELAY": os.environ.get("SIGN_DELAY", "5000"),
    }
    completed = subprocess.run(
        ["node", str(ENV_JS)],
        cwd=CASE_DIR,
        env=signer_env,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )
    matches = re.findall(r"__SIGNED__(.+)", completed.stdout or "")
    if completed.returncode != 0 or not matches:
        raise RuntimeError(
            "tiktok_env.js 失败："
            f"exit={completed.returncode}; stderr={(completed.stderr or '')[-1000:]}"
        )
    payload = json.loads(matches[-1])
    signed_url = str(payload.get("url", ""))
    parsed = urllib.parse.parse_qs(
        urllib.parse.urlparse(signed_url).query, keep_blank_values=True
    )
    required = ("X-Dynosaur", "X-Gnarly", "X-Bogus", "msToken")
    missing = [name for name in required if not parsed.get(name)]
    if missing:
        raise RuntimeError(f"签名 URL 缺少参数：{', '.join(missing)}")
    for key, value in (payload.get("cookies") or {}).items():
        session.cookies.set(str(key), str(value), domain=".tiktok.com", path="/")
    return signed_url, parsed


def main() -> int:
    parser = argparse.ArgumentParser(description="subprocess + tiktok_env.js + curl_cffi 测试")
    parser.add_argument("--offline", action="store_true", help="只生成参数，不请求 TikTok")
    parser.add_argument(
        "--proxy",
        default=None,
        help="HTTP/HTTPS 代理；也可使用 TIKTOK_PROXY、HTTPS_PROXY 或 HTTP_PROXY",
    )
    parser.add_argument(
        "--print-text",
        action="store_true",
        help="打印评论接口返回的完整 response.text",
    )
    parser.add_argument(
        "--cursor",
        default=None,
        help="评论分页游标；默认使用请求样本中的 cursor=20",
    )
    args = parser.parse_args()

    if args.cursor is not None:
        QUERY["cursor"] = str(args.cursor)
    proxy = resolve_proxy(args.proxy)
    session = curl_requests.Session(impersonate="chrome")
    session.headers.update(HEADERS)
    configure_proxy(session, proxy)
    try:
        seed_cookies(session)
        if args.offline:
            bootstrap_status = 0
        else:
            try:
                bootstrap_status = session.get(
                    PAGE_URL, headers=HEADERS, timeout=30, allow_redirects=True
                ).status_code
            except Exception as exc:
                print(f"[!] bootstrap 网络失败：{type(exc).__name__}: {exc}")
                if proxy:
                    print("    当前已使用显式代理，但代理连接失败或被重置；请检查代理端口和协议。")
                else:
                    print("    请设置 --proxy 或 TIKTOK_PROXY，或确认当前网络可以解析 www.tiktok.com")
                return 2
        print(f"[*] bootstrap HTTP={bootstrap_status}")

        signed_url, query = call_tiktok_env(session)
        for key in ("X-Dynosaur", "X-Gnarly", "X-Bogus", "msToken"):
            value = query[key][0]
            print(f"[*] {key}: len={len(value)} nonempty={bool(value)}")
        if args.offline:
            return 0

        if not query["msToken"][0]:
            print("[!] 当前 Session 没有 msToken，TikTok 会返回 403。")
            print("    请从当前 Chrome 游客会话导出 Cookie，并设置 TIKTOK_COOKIE 或 MS_TOKEN。")
            return 2

        try:
            response = session.get(
                signed_url, headers=HEADERS, timeout=30, allow_redirects=True
            )
        except Exception as exc:
            print(f"[!] 评论接口网络失败：{type(exc).__name__}: {exc}")
            return 2
        print(f"[*] comment API HTTP={response.status_code}")
        if args.print_text:
            print("[*] response.text:")
            print(response.text)
        if response.status_code >= 400:
            body = response.text.strip().replace("\n", " ")
            print(f"[!] 评论接口失败：HTTP {response.status_code}; body={body[:500]}")
            return 2
        try:
            data = response.json()
        except ValueError:
            print(f"[!] 评论接口返回非 JSON：{response.text[:500]}")
            return 2
        print(f"[*] comments={len(data.get('comments') or [])} total={data.get('total')}")
        return 0
    finally:
        session.cookies.clear()
        session.close()


if __name__ == "__main__":
    sys.exit(main())

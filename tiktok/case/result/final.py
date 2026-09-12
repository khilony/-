# -*- coding: utf-8 -*-
"""TikTok 游客评论请求：单 Session Cookie 刷新 + JS signer + curl_cffi。"""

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


BASE_DIR = Path(__file__).resolve().parent
ENV_JS = BASE_DIR / "src" / "tiktok_env.js"
API_URL = "https://www.tiktok.com/api/comment/list/"
PAGE_URL = "https://www.tiktok.com/@mfw_3qj/video/7643785420609817876"
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 "
    "Safari/537.36"
)

# 只保留用户给出的目标请求中稳定的公共参数；四个动态参数由 signer 写入。
QUERY_PARAMS = {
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
    "priority": "u=1, i",
    "referer": PAGE_URL,
    "sec-ch-ua": '"Not=A?Brand";v="99", "Google Chrome";v="151", "Chromium";v="151"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"macOS"',
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    "user-agent": USER_AGENT,
}


def build_base_url() -> str:
    query = urllib.parse.urlencode(QUERY_PARAMS, quote_via=urllib.parse.quote, safe="")
    return f"{API_URL}?{query}"


def _cookie_dict(session: curl_requests.Session) -> dict[str, str]:
    return {str(k): str(v) for k, v in session.cookies.get_dict().items()}


def _seed_session_cookies(session: curl_requests.Session) -> None:
    """可选地注入用户当前会话；同名 Cookie 按浏览器 Cookie 头的最后值覆盖。"""
    raw = os.environ.get("TIKTOK_COOKIE", "")
    seed: dict[str, str] = {}
    for item in raw.split(";"):
        item = item.strip()
        if "=" not in item:
            continue
        key, value = item.split("=", 1)
        if key.strip():
            seed[key.strip()] = value.strip()
    if os.environ.get("MS_TOKEN"):
        seed["msToken"] = os.environ["MS_TOKEN"]
    for key, value in seed.items():
        session.cookies.set(key, value, domain=".tiktok.com", path="/")


def _run_signer(session: curl_requests.Session, base_url: str) -> dict:
    cookies = _cookie_dict(session)
    ms_token = os.environ.get("MS_TOKEN", "") or cookies.get("msToken", "")
    env = {
        **os.environ,
        "SIGN_URL": base_url,
        "PAGE_URL": PAGE_URL,
        "COOKIE_JSON": json.dumps(cookies, ensure_ascii=False, separators=(",", ":")),
        "MS_TOKEN": ms_token,
        "DEVICE_ID": QUERY_PARAMS["device_id"],
        "WEB_ID": QUERY_PARAMS["WebIdLastTime"],
        "ODIN_ID": QUERY_PARAMS["odinId"],
        "USER_AGENT": USER_AGENT,
        "DEBUG": "0",
        "SIGN_DELAY": os.environ.get("SIGN_DELAY", "5000"),
    }
    proc = subprocess.run(
        ["node", str(ENV_JS)],
        capture_output=True,
        text=True,
        timeout=120,
        cwd=BASE_DIR,
        env=env,
    )
    matches = re.findall(r"__SIGNED__(.+)", proc.stdout or "")
    if proc.returncode or not matches:
        raise RuntimeError(
            f"signer 失败，退出码={proc.returncode}; "
            f"stderr={(proc.stderr or '')[-1000:]}; stdout={(proc.stdout or '')[-1000:]}"
        )
    payload = json.loads(matches[-1])
    signed_url = payload.get("url", "")
    query = urllib.parse.parse_qs(
        urllib.parse.urlparse(signed_url).query, keep_blank_values=True
    )
    required = ("X-Dynosaur", "X-Gnarly", "X-Bogus", "msToken")
    missing = [key for key in required if key not in query]
    if missing:
        raise RuntimeError(f"签名 URL 缺少参数: {', '.join(missing)}")
    if not query["X-Dynosaur"][0] or not query["X-Gnarly"][0]:
        raise RuntimeError("X-Dynosaur 或 X-Gnarly 为空")

    # signer 的 cookie 回放只允许更新当前 Session 已知的同名项。
    for key, value in (payload.get("cookies") or {}).items():
        if key and value is not None:
            session.cookies.set(key, str(value), domain=".tiktok.com", path="/")
    if payload.get("msToken"):
        session.cookies.set("msToken", str(payload["msToken"]), domain=".tiktok.com", path="/")
    return {"url": signed_url, "query": query, "ms_token": query["msToken"][0]}


def _refresh_guest_cookie(session: curl_requests.Session) -> tuple[int, list[str]]:
    response = session.get(PAGE_URL, headers=HEADERS, timeout=30, allow_redirects=True)
    return response.status_code, sorted(_cookie_dict(session))


def _request_comments(session: curl_requests.Session, signed_url: str):
    return session.get(signed_url, headers=HEADERS, timeout=30, allow_redirects=True)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--offline", action="store_true", help="只验证 signer，不访问 TikTok")
    args = parser.parse_args()

    session = curl_requests.Session(impersonate="chrome")
    session.headers.update(HEADERS)
    try:
        _seed_session_cookies(session)
        print(f"[*] Session impersonate=chrome; 目标视频={QUERY_PARAMS['aweme_id']}")
        if args.offline:
            refresh_status, cookie_names = 0, sorted(_cookie_dict(session))
        else:
            refresh_status, cookie_names = _refresh_guest_cookie(session)
        print(f"[*] 游客页 bootstrap HTTP={refresh_status}; Cookie keys={','.join(cookie_names) or '(none)'}")

        signed = _run_signer(session, build_base_url())
        print(f"[*] signer URL 长度={len(signed['url'])}")
        for key in ("X-Dynosaur", "X-Gnarly", "X-Bogus", "msToken"):
            value = signed["query"].get(key, [""])[0]
            print(f"    - {key}: len={len(value)} nonempty={bool(value)}")
        if args.offline:
            return 0

        response = _request_comments(session, signed["url"])
        print(f"[*] 评论接口 HTTP={response.status_code}")
        try:
            data = response.json()
        except ValueError:
            print(response.text[:1000])
            return 2
        comments = data.get("comments") or []
        print(f"[*] JSON comments={len(comments)} total={data.get('total')}")
        if response.status_code >= 400:
            print(json.dumps(data, ensure_ascii=False)[:2000])
            return 2
        return 0
    finally:
        # 当前 Session 的 Cookie 只用于本次请求，退出前清空并关闭连接池。
        session.cookies.clear()
        session.close()


if __name__ == "__main__":
    sys.exit(main())

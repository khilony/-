# -*- coding: utf-8 -*-
"""显式 subprocess signer + curl_cffi Session 的 TikTok 评论请求示例。"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import urllib.parse

from curl_cffi import requests as curl_requests

from case import test_subprocess as request_config


# 本地测试用固定游客 Cookie；公开副本不保存真实会话信息。
FIXED_COOKIE = ""

def build_url(query: dict[str, str]) -> str:
    """构造不含四个动态参数的基础评论 URL。"""
    encoded = urllib.parse.urlencode(query, quote_via=urllib.parse.quote, safe="")
    return f"{request_config.API_URL}?{encoded}"


def session_cookie_dict(session: curl_requests.Session) -> dict[str, str]:
    return {str(key): str(value) for key, value in session.cookies.get_dict().items()}


def generate_signed_url(
    session: curl_requests.Session, query: dict[str, str]
) -> tuple[str, dict[str, list[str]]]:
    """通过 subprocess 启动 tiktok_env.js，并解析 __SIGNED__ 结果。"""
    cookies = session_cookie_dict(session)
    signer_env = {
        **os.environ,
        "SIGN_URL": build_url(query),
        "PAGE_URL": request_config.PAGE_URL,
        "COOKIE_JSON": json.dumps(cookies, ensure_ascii=False, separators=(",", ":")),
        "MS_TOKEN": os.environ.get("MS_TOKEN", "") or cookies.get("msToken", ""),
        "DEVICE_ID": query["device_id"],
        "WEB_ID": query["WebIdLastTime"],
        "ODIN_ID": query["odinId"],
        "USER_AGENT": request_config.USER_AGENT,
        "DEBUG": "0",
        "SIGN_DELAY": os.environ.get("SIGN_DELAY", "5000"),
    }
    completed = subprocess.run(
        ["node", str(request_config.ENV_JS)],
        cwd=request_config.CASE_DIR,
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
    parser = argparse.ArgumentParser(
        description="subprocess 调用 tiktok_env.js 后请求 TikTok 评论接口"
    )
    parser.add_argument("--proxy", default=None, help="HTTP/HTTPS 代理")
    parser.add_argument("--cursor", default=None, help="评论分页游标，例如 0 或 20")
    parser.add_argument("--print-text", action="store_true", help="打印完整 response.text")
    args = parser.parse_args()

    # 环境变量仍可临时覆盖固定值，便于验证新 Cookie；默认使用上面的常量。
    cookie = (
        os.environ.get("FIXED_TIKTOK_COOKIE")
        or os.environ.get("TIKTOK_COOKIE")
        or FIXED_COOKIE
    ).strip()
    if not cookie:
        print("[!] 缺少 Cookie，请设置 FIXED_TIKTOK_COOKIE 或 TIKTOK_COOKIE。")
        return 2

    query = dict(request_config.QUERY)
    if args.cursor is not None:
        query["cursor"] = str(args.cursor)
    proxy = request_config.resolve_proxy(args.proxy) or "http://127.0.0.1:7892"
    session = curl_requests.Session(impersonate="chrome")
    session.headers.update(request_config.HEADERS)
    request_config.configure_proxy(session, proxy)
    os.environ["TIKTOK_COOKIE"] = cookie

    try:
        request_config.seed_cookies(session)
        try:
            bootstrap = session.get(
                request_config.PAGE_URL,
                headers=request_config.HEADERS,
                timeout=30,
                allow_redirects=True,
            )
        except Exception as exc:
            print(f"[!] bootstrap 网络失败：{type(exc).__name__}: {exc}")
            return 2
        print(f"[*] bootstrap HTTP={bootstrap.status_code}")

        try:
            signed_url, signed_query = generate_signed_url(session, query)
        except Exception as exc:
            print(f"[!] tiktok_env.js 参数生成失败：{type(exc).__name__}: {exc}")
            return 2
        for key in ("X-Dynosaur", "X-Gnarly", "X-Bogus", "msToken"):
            value = signed_query[key][0]
            print(f"[*] {key}: len={len(value)} nonempty={bool(value)}")
        if not signed_query["msToken"][0]:
            print("[!] 当前 Session 没有 msToken，评论接口通常会返回 403。")
            return 2

        try:
            response = session.get(
                signed_url,
                headers=request_config.HEADERS,
                timeout=30,
                allow_redirects=True,
            )
        except Exception as exc:
            print(f"[!] 评论接口网络失败：{type(exc).__name__}: {exc}")
            return 2
        print(f"[*] comment API HTTP={response.status_code}")
        if args.print_text:
            print("[*] response.text:")
            print(response.text)
        if response.status_code >= 400:
            return 2
        try:
            data = response.json()
            print(data)
        except ValueError:
            print("[!] response.text 不是 JSON。")
            return 2
        print(f"[*] comments={len(data.get('comments') or [])} total={data.get('total')}")
        return 0
    finally:
        os.environ.pop("TIKTOK_COOKIE", None)
        session.cookies.clear()
        session.close()


if __name__ == "__main__":
    sys.exit(main())

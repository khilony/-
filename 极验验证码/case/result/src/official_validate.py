"""极验四代官方二次校验客户端；默认只做本地 dry-run，显式 --send 才发送请求。"""

from __future__ import annotations

import argparse
import hashlib
import hmac
import json
import os
from dataclasses import dataclass
from typing import Any

from curl_cffi import requests


VALIDATE_URL = "https://gcaptcha4.geetest.com/validate"


@dataclass(frozen=True)
class ValidateInput:
    """保存官方客户端成功回调和服务端控制台中的必要参数。"""

    captcha_id: str
    captcha_key: str
    lot_number: str
    captcha_output: str
    pass_token: str
    gen_time: str

    def missing_fields(self) -> list[str]:
        values = {
            "captcha_id": self.captcha_id,
            "captcha_key": self.captcha_key,
            "lot_number": self.lot_number,
            "captcha_output": self.captcha_output,
            "pass_token": self.pass_token,
            "gen_time": self.gen_time,
        }
        return [name for name, value in values.items() if not value]


def build_sign_token(lot_number: str, captcha_key: str) -> str:
    """按官方规则使用 captcha_key 对本轮 lot_number 做 HMAC-SHA256。"""
    return hmac.new(
        captcha_key.encode("utf-8"),
        lot_number.encode("utf-8"),
        digestmod=hashlib.sha256,
    ).hexdigest()


def build_validate_form(values: ValidateInput) -> dict[str, str]:
    """构造 application/x-www-form-urlencoded 请求体，不包含私钥本身。"""
    return {
        "lot_number": values.lot_number,
        "captcha_output": values.captcha_output,
        "pass_token": values.pass_token,
        "gen_time": values.gen_time,
        "sign_token": build_sign_token(values.lot_number, values.captcha_key),
    }


def validate_once(values: ValidateInput, timeout: float = 5.0) -> dict[str, Any]:
    """复用单个 curl_cffi Session 发起一次官方二次校验，并在 finally 中销毁。"""
    missing = values.missing_fields()
    if missing:
        raise ValueError(f"missing fields: {', '.join(missing)}")

    session = requests.Session(impersonate="chrome")
    try:
        response = session.post(
            VALIDATE_URL,
            params={"captcha_id": values.captcha_id},
            data=build_validate_form(values),
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            timeout=timeout,
        )
        response.raise_for_status()
        result = response.json()
        if not isinstance(result, dict):
            raise ValueError("validate response is not an object")
        return result
    finally:
        session.cookies.clear()
        session.close()


def load_input_from_environment() -> ValidateInput:
    """只从本机环境变量读取私钥和本轮验证参数，避免写入源码或日志。"""
    return ValidateInput(
        captcha_id=os.getenv("GEETEST_CAPTCHA_ID", ""),
        captcha_key=os.getenv("GEETEST_CAPTCHA_KEY", ""),
        lot_number=os.getenv("GEETEST_LOT_NUMBER", ""),
        captcha_output=os.getenv("GEETEST_CAPTCHA_OUTPUT", ""),
        pass_token=os.getenv("GEETEST_PASS_TOKEN", ""),
        gen_time=os.getenv("GEETEST_GEN_TIME", ""),
    )


def build_dry_run(values: ValidateInput) -> dict[str, Any]:
    """输出字段完整性和签名摘要，不输出 captcha_key、完整 token 或完整签名。"""
    missing = values.missing_fields()
    result: dict[str, Any] = {
        "mode": "dry-run",
        "endpoint": VALIDATE_URL,
        "method": "POST",
        "content_type": "application/x-www-form-urlencoded",
        "missing_fields": missing,
        "ready_to_send": not missing,
    }
    if not missing:
        sign_token = build_sign_token(values.lot_number, values.captcha_key)
        result["form_order"] = list(build_validate_form(values))
        result["sign_token"] = {
            "length": len(sign_token),
            "sha256": hashlib.sha256(sign_token.encode()).hexdigest(),
        }
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="极验四代官方二次校验本地客户端")
    parser.add_argument("--send", action="store_true", help="显式发送一次官方 /validate 请求")
    parser.add_argument("--timeout", type=float, default=5.0)
    args = parser.parse_args()
    values = load_input_from_environment()

    if not args.send:
        print(json.dumps(build_dry_run(values), ensure_ascii=False, indent=2))
        return 0

    result = validate_once(values, timeout=args.timeout)
    safe_result = {
        "result": result.get("result"),
        "reason": result.get("reason"),
        "code": result.get("code"),
    }
    print(json.dumps(safe_result, ensure_ascii=False, indent=2))
    return 0 if result.get("result") == "success" else 2


if __name__ == "__main__":
    raise SystemExit(main())

# -*- coding: utf-8 -*-
"""使用一份固定的本地游客 Cookie，调用补环境 signer 并打印请求结果。"""

from __future__ import annotations

import os
import runpy
import sys
from pathlib import Path


PROJECT_DIR = Path(__file__).resolve().parent
SUBPROCESS_SCRIPT = PROJECT_DIR / "case" / "test_subprocess.py"


def main() -> int:
    # Cookie 只从当前进程读取，不把真实值写入源码、日志或报告。
    fixed_cookie = (
        os.environ.get("FIXED_TIKTOK_COOKIE", "")
        or os.environ.get("TIKTOK_COOKIE", "")
    ).strip()
    if not fixed_cookie:
        print("[!] 缺少固定游客 Cookie。请设置 FIXED_TIKTOK_COOKIE。")
        return 2

    os.environ["TIKTOK_COOKIE"] = fixed_cookie
    original_argv = sys.argv
    try:
        # 把命令行参数（例如 --proxy）原样转交给现有 subprocess 测试入口。
        sys.argv = [str(SUBPROCESS_SCRIPT), *original_argv[1:]]
        runpy.run_path(str(SUBPROCESS_SCRIPT), run_name="__main__")
    except SystemExit as exc:
        return int(exc.code or 0)
    finally:
        sys.argv = original_argv
        os.environ.pop("TIKTOK_COOKIE", None)
    return 0


if __name__ == "__main__":
    sys.exit(main())

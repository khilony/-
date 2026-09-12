#!/usr/bin/env python3
"""统一运行受控环境探针与本地合成参数验证；整个入口不访问网络。"""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path


RESULT_DIR = Path(__file__).resolve().parent
WORKSPACE = RESULT_DIR.parent.parent


def run_command(command: list[str]) -> subprocess.CompletedProcess[str]:
    """在工作区内执行已固定的本地检查命令，并保留退出状态和标准输出。"""
    return subprocess.run(
        command,
        cwd=WORKSPACE,
        text=True,
        capture_output=True,
        check=False,
    )


def main() -> int:
    """先执行网络阻断探针，再执行纯内存 challenge 校验。"""
    probe = run_command(["node", str(RESULT_DIR / "src" / "probe_env.js")])
    synthetic = run_command([sys.executable, str(RESULT_DIR / "src" / "synthetic_verify.py")])

    probe_summary = json.loads(probe.stdout.strip()) if probe.stdout.strip() else None
    synthetic_summary = json.loads(synthetic.stdout) if synthetic.stdout.strip() else None
    result = {
        "mode": "CONTROLLED_LAB",
        "network": "不发真实请求；只输出本地参数",
        "probe": {
            "exit_status": probe.returncode,
            "summary": probe_summary,
            "stderr": probe.stderr.strip(),
        },
        "synthetic_verify": {
            "exit_status": synthetic.returncode,
            "summary": synthetic_summary,
            "stderr": synthetic.stderr.strip(),
        },
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if probe.returncode == 0 and synthetic.returncode == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())

# -*- coding: utf-8 -*-
"""根目录启动器：转入 case/test_subprocess.py 执行 subprocess signer 测试。"""

from pathlib import Path
import runpy


if __name__ == "__main__":
    target = Path(__file__).resolve().parent / "case" / "test_subprocess.py"
    runpy.run_path(str(target), run_name="__main__")

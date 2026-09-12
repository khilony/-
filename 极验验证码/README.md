# 极验验证码研究（脱敏副本）

这是极验验证码请求分析、受控补环境和本地合成验证代码的公开脱敏副本。

为避免泄露账号或一次性验证数据，以下内容未纳入公开副本：

- 浏览器 Cookie、认证头和本机缓存文件
- `captcha_id` 以外的真实验证码动态参数，例如 `lot_number`、`payload`、`process_token`、`w`
- 原始 HAR 的请求正文、响应正文和遥测数据
- 本机绝对路径、缓存目录、依赖目录和 `case/tmp/` 运行产物

`test.py` 默认只做 dry-run。需要本地实验时，请从当前新鲜会话通过环境变量提供参数，并显式设置 `GEETEST_SEND=1`；不要把这些值写回文件或提交到 Git。

主要入口：

- `case/result/src/synthetic_verify.py`：无网络的本地合成验证
- `case/result/src/official_validate.py`：官方二次校验 dry-run / 本地联调入口
- `case/result/src/probe_env.js`：受控环境探针
- `source.js`：原始运行时 bundle（仅作为研究对象）

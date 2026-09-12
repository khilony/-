# 阶段报告：subprocess 测试脚本与请求回归

生成时间：2026-08-10
阶段状态：当前验证通过

## 当前阶段目标

提供一份 Python 代码，显式通过 subprocess 调用 `tiktok_env.js` 并用生成参数请求 TikTok 评论接口。

## 当前项目进展

新增脚本已完成离线和在线回归，并增加无代理/无 Cookie 的可读错误提示；正式入口仍保持 `case/result/final.py`。

## 本阶段修改文件

- `case/test_subprocess.py`
- `fixed_cookie_request.py`
- `text.py`
- `TikTok请求与补环境说明.md`
- `case/result/VERIFICATION.txt`
- `case/result/最终项目总结.md`

## 本阶段新增 / 修改的 WebAPI

未修改 WebAPI；复用 `case/result/src/tiktok_env.js` 的 Cookie/Storage、fetch writer 和四字段生成逻辑。

## 本阶段新增功能

Python subprocess signer 测试链：启动 Node、解析 `__SIGNED__`、回写 Session Cookie、发送评论 API 请求；新增 `--proxy` / `TIKTOK_PROXY` 显式代理配置、`--cursor` 分页参数、`fixed_cookie_request.py` 固定进程 Cookie 入口、`text.py` 独立 subprocess 示例和面向阅读的请求/补环境说明文档。

## 本阶段修复的 Bug

修复无 Cookie 时对 `403` 空响应调用 JSON 解析导致的二次异常；新增 bootstrap 和评论请求网络异常捕获，避免代理重置时出现未处理 traceback；新增按需打印 `response.text`。

## 本阶段新增 / 修改的指纹能力

未新增指纹 fixture；动态参数仍由 SDK 运行时生成。

## 真实性保护变化

复用既有 NativeProtect、属性描述符、原型链和 toString fallback。

## 本阶段测试内容与结果

- 离线：四字段均非空。
- 在线：bootstrap `200`，四字段长度 `396/332/1/172`，评论 API `200`，`comments=20,total=1848`。
- 本轮 Chrome CDP 读取当前 `www.tiktok.com` 游客 Cookie 后在线回归：四字段由
  `case/result/src/tiktok_env.js` 在 subprocess 中实时生成，长度为
  `X-Dynosaur=396`、`X-Gnarly=332`、`X-Bogus=1`、`msToken=172`；同一
  `curl_cffi.Session` 的 bootstrap 为 `200`，评论 API 为 `200`，业务 JSON
  为 `comments=19,total=1848`，退出状态 `0`。
- 代理修复回归：显式 `--proxy http://127.0.0.1:7892` 下 bootstrap `200`，四字段
  非空，评论 API `200`，`comments=20,total=1848`，退出状态 `0`；无效代理仅输出
  可读网络错误并退出 `2`。
- 固定 Cookie 入口回归：`fixed_cookie_request.py` 从 `FIXED_TIKTOK_COOKIE` 读取当前值，
  仍由 `tiktok_env.js` 生成四字段；在线 bootstrap `200`、评论 API `200`、
  `comments=20,total=1848`，退出状态 `0`。
- `--print-text` 回归：使用用户提供的固定游客 Cookie，请求返回 `HTTP 200`，完整
  `response.text` 在终端打印，JSON 统计为 `comments=20,total=1848`；正文未落盘。
- `--cursor 0` 回归：改变 Query 游标后重新生成四个动态参数，请求返回 `HTTP 200`，
  JSON 统计为 `comments=20,total=1848`，退出状态 `0`。
- `text.py` 回归：文件内显式 `subprocess.run(["node", ...])` 调用补环境，使用同一
  `curl_cffi.Session` 请求；`cursor=0` 下 bootstrap `200`、评论 API `200`，
  `comments=20,total=1848`，退出状态 `0`。
- `text.py` 固定 Cookie 回归：按用户要求将一份 Cookie 写入 `FIXED_COOKIE` 常量；
  修正重复 token 截短问题后，token 长度 `172`，评论 API `200`，
  `comments=19,total=1848`；该 Cookie 仅保留在本地测试文件，不进入报告。
- `text.py` 当前回归：默认使用 `http://127.0.0.1:7892`，并在 `--cursor 0` 下完成
  视频页 bootstrap `200`、四字段生成 `392/332/1/172`、评论 API `200`，
  返回 `comments=20,total=1848`，退出状态 `0`；`--print-text` 可打印正文。
- `text.py` 稳定性修复：实际读取 `FIXED_TIKTOK_COOKIE` / `TIKTOK_COOKIE` 覆盖值，
  signer 失败改为可读错误并退出 `2`，避免未处理 traceback。
- 无 Cookie 对照：提示缺少 `msToken` 并退出 2，不再输出 JSONDecodeError 堆栈。

## 清理情况

Session 在 `finally` 清空 Cookie 并关闭；明文 Cookie、签名和响应正文未写入报告；
`text.py` 按用户要求保留本地固定 Cookie 常量。

## 风险与遗留问题

需要有效游客 Cookie 和网络代理；未传 `--proxy` 时默认使用
`http://127.0.0.1:7892`，Cookie 过期时服务端可能返回 `403`。

## 下一步计划

运行时继续使用当前脚本做低频单请求回归，站点 SDK 更新后重新验证字段和业务响应。

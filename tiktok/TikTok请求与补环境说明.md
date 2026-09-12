# TikTok 请求与 Node 补环境说明

本文说明这个项目如何请求 TikTok 评论接口，以及为什么需要 `tiktok_env.js` 补浏览器环境。本文档本身不保存真实 Cookie、动态签名或评论响应正文；公开副本中的 Cookie 仅为占位符，真实值通过环境变量提供。

## 1. 先看整体流程

```mermaid
flowchart LR
    A[固定游客 Cookie + 查询参数] --> B[Python 创建 curl_cffi Session]
    B --> C[bootstrap 访问视频页]
    C --> D[Session Cookie jar 更新]
    D --> E[启动 Node subprocess]
    E --> F[tiktok_env.js 安装浏览器环境]
    F --> G[webmssdk 生成四个动态参数]
    G --> H[输出 __SIGNED__ URL]
    H --> I[同一个 Session 请求评论 API]
    I --> J[打印 HTTP 状态与 response.text]
```

最重要的一点是：**参数生成和目标请求使用同一套 Session 状态**。不能先用一个 Cookie 生成签名，再换另一个 Session 请求。

## 2. 项目文件分别负责什么

| 文件 | 作用 |
| --- | --- |
| [`fixed_cookie_request.py`](fixed_cookie_request.py) | 读取当前进程的固定 Cookie，把命令行参数转给测试入口。 |
| [`text.py`](text.py) | 独立示例；文件内使用环境变量提供 Cookie，并显式调用 Node subprocess signer。 |
| [`case/test_subprocess.py`](case/test_subprocess.py) | 核心测试代码：创建 Session、请求 bootstrap、启动 Node、解析签名、请求评论接口。 |
| [`case/result/src/tiktok_env.js`](case/result/src/tiktok_env.js) | Node 补环境和 SDK signer。它接收 Python 传入的 URL、Cookie、UA 和设备参数。 |
| `case/result/src/webmssdk.js` | TikTok 页面 SDK 快照，由补环境后的 Node 上下文执行。 |
| `case/result/final.py` | 正式 Python Session 入口，流程与测试入口相同，但不负责演示 subprocess 细节。 |
| `case/阶段报告/10-subprocess测试脚本与请求回归.md` | 本阶段的验证记录。 |

## 3. 为什么要补环境

TikTok 的签名 SDK 是网页 JavaScript。它运行时会读取浏览器对象，例如：

- `window`、`document`、`location`
- `navigator`、`screen`、`userAgent`
- `localStorage`、`sessionStorage`、Cookie
- `performance.now()`、`crypto`
- `fetch`、`XMLHttpRequest`
- Canvas、plugins、mimeTypes 等对象

直接在 Node.js 中运行网页 SDK 时，这些对象不存在，或者 Node 会泄露出 `process`、Node 版 `performance`、宿主网络 API 等信息。项目因此在 [`tiktok_env.js`](case/result/src/tiktok_env.js) 中建立目标 SDK 需要的最小浏览器环境，并收紧 Node 宿主暴露面。

补环境的目标不是重新手写 TikTok 算法，而是让页面 SDK 原代码在一个可控的浏览器样环境中运行。

当前实现包括：

1. 安装 `window`、`document`、`navigator`、`location`、Storage、网络和性能对象。
2. 把当前请求的 UA、页面地址、设备 ID、Cookie 和 `msToken` 注入环境。
3. 提供 SDK 访问的 Canvas、Plugin、MimeType 等兼容对象。
4. 为函数、getter、原型和实例增加 native-like / descriptor 保护。
5. 删除 `process`、`setImmediate`、`clearImmediate` 等 Node 专属全局。

`Buffer` 仍保留为 Node 25 的 undici 初始化兼容项，这是已记录的宿主兼容豁免。

## 4. 四个参数分别从哪里来

目标接口 Query 中关注四个字段：

| 参数 | 来源 | 是否固定 |
| --- | --- | --- |
| `X-Dynosaur` | SDK 根据完整 URL、浏览器环境、时间和 Session 状态运行生成 | 否 |
| `X-Gnarly` | SDK 运行生成 | 否 |
| `X-Bogus` | SDK writer 写入；当前样本输出为非空字符串 `1` | 不应硬编码 |
| `msToken` | 当前 Session 的 Cookie / Storage 状态；bootstrap 也可能通过 `Set-Cookie` 更新 | 否 |

Python 不复制 cURL 里的旧签名。它先构造不含这四项的基础 URL，再把基础 URL传给 Node signer。每次改变 `cursor`，基础 URL 变了，Node signer 也会重新生成一组参数。

## 5. Cookie 和 Session 是怎样流动的

### 5.1 Cookie 进入 Python Session

`fixed_cookie_request.py` 从当前进程读取：

```text
FIXED_TIKTOK_COOKIE
```

`case/test_subprocess.py` 按分号拆分 Cookie，并写入 `curl_cffi.Session` 的 Cookie jar。同名 Cookie 按最后一个值覆盖；你提供的两个 `msToken` 值相同，因此结果一致。

`text.py` 默认不携带 Cookie；运行时请通过 `FIXED_TIKTOK_COOKIE` 或 `TIKTOK_COOKIE` 环境变量提供当前 Cookie。

### 5.2 bootstrap 更新 Cookie

在线模式先请求视频页：

```text
https://www.tiktok.com/@mfw_3qj/video/7643785420609817876
```

这一步使用目标 Session，服务端返回的 `Set-Cookie` 会自动写回同一个 Cookie jar。没有有效游客 Cookie 时，bootstrap 可能仍然是 `200`，但后面的 signer 没有 `msToken`，评论接口会返回 `403`。

### 5.3 Cookie 传给 Node signer

Python 将当前 Cookie jar 序列化到 Node 子进程环境变量：

```text
COOKIE_JSON={...}
MS_TOKEN=...
```

Node 环境把 `msToken` 同步到 Cookie / `localStorage` / `sessionStorage` 的兼容状态，供 SDK 读取。

### 5.4 请求结束后清理

无论成功还是异常，Python 都在 `finally` 中清空 Cookie jar 并关闭 Session。正式报告、HAR 和响应文件不保存真实 Cookie。

## 6. Python 如何调用 Node 补环境

核心调用是：

```python
subprocess.run(["node", str(ENV_JS)], ...)
```

传入的关键环境变量如下：

| 环境变量 | 含义 |
| --- | --- |
| `SIGN_URL` | 不含四个动态字段的基础评论 URL |
| `PAGE_URL` | 当前视频页地址 |
| `COOKIE_JSON` | 同一 Session 的 Cookie 快照 |
| `MS_TOKEN` | 显式 token，或从 Session Cookie 读取的 `msToken` |
| `DEVICE_ID` | 请求 Query 中的设备 ID |
| `WEB_ID` | `WebIdLastTime` |
| `ODIN_ID` | 请求 Query 中的 odin ID |
| `USER_AGENT` | 与请求 Header 一致的 Chrome UA |

Node 执行后输出一行带有 `__SIGNED__` 标记的 JSON。Python 找到这行，解析其中的 URL，再读取四个 Query 参数，并把 signer 回写的 Cookie 更新回 Session。

## 7. 目标请求怎样发送

请求客户端是：

```python
curl_requests.Session(impersonate="chrome")
```

同一个 Session 依次完成：

1. 视频页 bootstrap。
2. Cookie / `msToken` 状态准备。
3. Node signer 参数生成。
4. 评论 API 请求。

代理建议显式写出：

```text
--proxy http://127.0.0.1:7892
```

如果代理是 SOCKS5，要使用代理软件实际提供的 `socks5://` 地址；不要把 HTTP 代理端口写成 `https://`。

## 8. `cursor` 是怎样改变的

默认请求参数中有：

```text
cursor=20
```

命令行传入新值后，Python 只修改业务分页字段，然后重新走完整 signer 流程：

```bash
--cursor 0
```

不能只替换旧 URL 的 `cursor` 而保留旧签名，因为签名输入包含完整 URL。当前已验证 `cursor=0`：

```text
bootstrap HTTP=200
comment API HTTP=200
comments=20 total=1848
```

## 9. 如何运行

### 9.1 正常请求并打印摘要

推荐的安全方式是把真实 Cookie 放在命令行当前进程中：

```bash
FIXED_TIKTOK_COOKIE='你的游客Cookie' \
case/tools/venv/bin/python \
fixed_cookie_request.py \
--proxy http://127.0.0.1:7892 \
--cursor 0
```

运行 `text.py` 时需要通过环境变量提供 Cookie：

```bash
FIXED_TIKTOK_COOKIE='你的游客Cookie' \
case/tools/venv/bin/python \
text.py \
--proxy http://127.0.0.1:7892 \
--cursor 0
```

公开副本不保存 Cookie；不要把真实 Cookie 写回源码或提交到仓库。

`text.py` 未传 `--proxy` 时默认使用 `http://127.0.0.1:7892`；也可以用
`--proxy`、`TIKTOK_PROXY` 或 `TIKTOK_COOKIE` 覆盖本地测试值。代理未启动时，脚本会在
bootstrap 阶段打印网络错误并退出 `2`，不会把它误报成签名失败。

### 9.2 打印完整 `response.text`

增加 `--print-text`：

```bash
FIXED_TIKTOK_COOKIE='你的游客Cookie' \
case/tools/venv/bin/python \
fixed_cookie_request.py \
--proxy http://127.0.0.1:7892 \
--cursor 0 \
--print-text
```

正文只打印到终端，不会自动保存。评论响应可能很长，终端或 IDE 可能截断显示。

### 9.3 只生成参数，不发网络请求

```bash
FIXED_TIKTOK_COOKIE='msToken=test-session-token' \
case/tools/venv/bin/python \
fixed_cookie_request.py \
--offline
```

离线模式只验证 Node signer 是否生成四个字段，不代表 TikTok 服务端会接受请求。

## 10. 常见错误

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `zsh: no such file or directory: case/tools/venv/bin/python` | 当前目录不是项目根目录 | 先进入项目根目录再运行命令。 |
| `curl (35) Connection reset by peer` | 代理未继承、代理端口错误或协议写错 | 显式传 `--proxy http://127.0.0.1:7892`，检查代理软件端口。 |
| `当前 Session 没有 msToken` | Cookie 缺少或已过期 | 更新游客 Cookie；不要伪造 `msToken`。 |
| 评论接口 `403` | Session Cookie / `msToken` 无效，或触发站点风控 | 重新获取授权范围内的游客 Cookie，降低频率。 |
| IDE 停在 `session.get` 行 | 调试器启用了“所有异常暂停”，即使代码后续会捕获异常也会先停住 | 点击继续执行，再看脚本输出。 |
| 改了 `cursor` 后仍使用旧签名 | 签名没有重新生成 | 必须通过 `--cursor` 让脚本重新走 Node signer。 |

## 11. 当前验证结论和边界

当前已验证：

- Python `curl_cffi.Session(impersonate="chrome")` 请求链成功。
- Node subprocess 能执行补环境后的 TikTok SDK。
- `X-Dynosaur`、`X-Gnarly`、`X-Bogus`、`msToken` 都由当前 Session / signer 流程得到。
- 默认 `cursor=20` 和修改后的 `cursor=0` 都得到 `HTTP 200`。
- 评论接口返回 `comments=20,total=1848`。

当前边界：

- 这是游客态、低频、单个公开视频评论列表请求。
- 游客 Cookie 会过期，SDK 快照也可能随 TikTok 更新而失效。
- 不包含登录、评论发布、批量采集、验证码绕过或访问控制绕过。
- Canvas、WebGL、Audio、字体和 DOM 几何等高强度指纹尚未建立完整真实浏览器 baseline；当前验证只覆盖本目标 signer 路径。

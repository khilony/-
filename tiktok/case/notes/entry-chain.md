# 加密入口链路

## 当前证据等级

- 静态代码命中记为 CANDIDATE 或 VERIFIED-STATIC；本地实际执行命中记为 VERIFIED-LOCAL。
- ruyiPage 定制 Firefox 在当前 `darwin/arm64` 不可用，因此没有建立该工具的 fingerprint baseline；但 Chrome Computer Use 已取得浏览器 `200 OK` 业务响应，且终端 `curl_cffi.Session` 已完成在线回放，服务端有效性标记为 VERIFIED-BROWSER / VERIFIED-ONLINE。

## source

- VERIFIED-STATIC：`SIGN_URL` 由进程环境变量注入，作为待签名完整 API URL。
- VERIFIED-LOCAL：`MS_TOKEN` / Session Cookie 可注入 localStorage 的 `xmst` 与完整 `document.cookie` 状态；重复同名 Cookie 按输入 Cookie 头最后值覆盖。
- VERIFIED-STATIC：页面 URL、UA、语言、时区、屏幕、device_id、odinId、Cookie 均影响 SDK 可见状态。
- UNRESOLVED：成功样本中 Query/Cookie 的 `msToken` 不同且 Cookie 重复，最终覆盖规则需 writer 证据。

## entry

- VERIFIED-STATIC：`window.byted_acrawler.init({... intercept: true ...})` 初始化 SDK，并把 `/api/comment/list/` 列入拦截路径。
- VERIFIED-STATIC：延时任务调用 `setTTWebid`、`setTTWid`、`setUserMode(0)` 后执行 `window.fetch(SIGN_URL)`。
- VERIFIED-LOCAL：SDK 对 fetch 的拦截器是四参数生成入口；本地执行已观察到目标 URL 被重写并输出四个字段。

## builder

- VERIFIED-LOCAL：`webmssdk.js` 根据 URL、SDK 状态、环境指纹和会话状态构造签名后的 URL；同一目标输入多次运行会产生新的高熵值。
- VERIFIED-LOCAL：本样本 `X-Bogus` 固定写为字符串 `1`；`X-Dynosaur` 与 `X-Gnarly` 是高熵输出；`msToken` 来自同一 Session Cookie / 显式注入状态。
- UNRESOLVED：`X-Dynosaur` 与 `X-Gnarly` 的内部函数边界和字段依赖尚未由浏览器调用栈确认。

## writer

- VERIFIED-LOCAL：SDK 最终重写 fetch URL；本地 wrapper 在命中 `/api/comment/list/` 时输出 `__SIGNED__` 后退出。
- VERIFIED-LOCAL：`curl_cffi.Session` 的当前 Cookie jar 先注入 signer，signer 输出再回写同一 jar，评论请求复用同一 Session。
- UNRESOLVED：四个参数写入 URLSearchParams/fetch 参数的准确浏览器栈与服务端对重复 Cookie 的历史覆盖规则。

## 当前验证边界

1. ruyiPage 1.2.61 已安装，但定制 Firefox 官方安装器不支持 `darwin/arm64`，因此没有浏览器 fingerprint baseline。
2. 用户确认 addon 不可用，当前实现已加载 addon-aware helper 后进入 NativeProtect / JS fallback。
3. 离线 signer 已验证；早期真实请求曾被本机联网审批网关 404 拦截，后续受控网络复测已取得服务端 `200` 和评论 JSON。
4. Canvas 仍是原文件遗留的未绑定值，只能视为当前样本兼容项，不能视为真实浏览器 fixture。

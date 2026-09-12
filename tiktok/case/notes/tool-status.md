# 工具与运行时状态

## 取证工具

- 取证模式：仅 ruyiPage
- ruyiPage Python 包：已安装，版本 1.2.61，解释器为 `case/tools/venv/bin/python`
- ruyiPage 定制 Firefox runtime：安装失败；官方安装器明确不支持 `darwin / arm64`，只支持 `win64, linux-x86_64`
- RuyiTrace：未检测到
- RuyiTrace macOS 构建核验：技能下载器只匹配通用 `RuyiTrace.zip`，没有 macOS 资产映射；官方资产 dry-run 因联网审批网关 404 未完成
- 降级决定：按用户确认停止 RuyiTrace 安装路线，后续不把 RuyiTrace 作为取证前置条件
- 应用内浏览器：目标页可打开，但旋转滑块在原生拖动前已超时；没有验证码成功样本
- Computer Use：已在 Chrome 现有 profile 打开目标视频；DevTools Network 捕获 `/api/comment/list/`，状态 200，响应为评论 JSON；真实四字段长度为 Dynosaur=396、Gnarly=332、Bogus=1、msToken=172（完整值不落盘）
- Google Chrome：151.0.7922.77 正在运行；用户已在 `chrome://inspect/#remote-debugging` 开启 `127.0.0.1:9222`
- ChatGPT Chrome 扩展：未安装；原生消息宿主清单正确
- Chrome CDP：沙箱内回环端口不可达；特权连接审批服务连续返回 404，命令未到达 Chrome
- 当前状态：主世界请求链已由 Computer Use 取证；未创建完整 fingerprint baseline；不把 Computer Use 或系统 Firefox 冒充 ruyiPage

## 请求客户端

- Python：3.13.9
- curl_cffi：case venv 中为 0.16.0
- Session smoke：已通过
- 真实 TikTok 请求：浏览器请求已获得 HTTP 200；终端 `curl_cffi.Session` 后续复测已完成 bootstrap `200`、评论接口 `200`，返回 `comments=20,total=1848`。此前无法连接本机代理的记录仅属于早期联网阻断，已被本次成功复测覆盖
- 在线复现条件：需要把当前游客 Cookie 通过 `TIKTOK_COOKIE` 注入进程，并经本机 `127.0.0.1:7892` 代理；无会话 Cookie 时 bootstrap 仍为 `200`，但评论 API 返回 `403` 且 signer 无 `msToken`，这是会话缺失而非 signer 异常

## native addon

- 当前 Node：v25.3.0
- 当前 ABI：141
- addon 编译 ABI：127
- 结果：ABI 不兼容
- nvm：未检测到
- 恢复版本冲突：skill 参考资料为 v25.8.2，辅助脚本为 v25.8.1
- 当前状态：不切换 Node；按用户确认采用 `NativeProtect` 与 JS descriptor/prototype/accessor 保护、真实值回放兜底
- tiktok_env.js 本轮收紧：目标 eval 前删除 `process`、`setImmediate`、`clearImmediate`；Node 25 undici 所需 `Buffer` 保留为已记录兼容豁免

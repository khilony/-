# 阶段报告：Node 宿主泄露收紧与回归验证

生成时间：2026-08-10
阶段状态：当前验证通过

## 当前阶段目标

在不改变 TikTok signer 输出链路的前提下，收紧目标 SDK 可见的 Node 宿主全局，并完成在线回归。

## 当前项目进展

`tiktok_env.js` 已在 SDK eval 前删除 `process`、`setImmediate`、`clearImmediate`；Buffer 因 Node 25 undici 初始化依赖保留为明确豁免。在线请求仍返回业务 JSON。

## 本阶段修改文件

- `case/result/src/tiktok_env.js`
- `case/notes/代码变更记忆.md`
- `case/notes/tool-status.md`
- `case/result/VERIFICATION.txt`
- `case/result/最终项目总结.md`

## 本阶段新增 / 修改的 WebAPI

- 修改 globalThis 宿主全局清理策略。
- 保持 navigator、Storage、Cookie、Canvas、location、history、performance 和 fetch writer 行为不变。

## 本阶段新增功能

新增 `removeHostGlobal`，用删除属性的方式表达浏览器中不存在的 Node 专属全局。

## 本阶段修复的 Bug

修复 `process` 仍以 undefined 属性存在、以及 `setImmediate/clearImmediate` 可被 SDK 探测的问题。

## 本阶段新增 / 修改的指纹能力

未新增真实指纹 fixture；仅减少 Node 宿主泄露，不伪造 Canvas/WebGL baseline。

## 真实性保护变化

继续使用 NativeProtect、属性描述符、原型链和 toString fallback；Buffer 豁免已明确记录。

## 本阶段测试内容与结果

- `node --check case/result/src/tiktok_env.js`：通过。
- `case/test.py --offline`：通过，四字段非空。
- 代理 + 游客 Cookie 在线请求：bootstrap `200`，评论接口 `200`，`comments=20,total=1848`，退出状态 0。

## 清理情况

Session 在 `finally` 中清空 Cookie 并关闭连接池；未保存 Cookie、签名明文、HAR 或响应正文。

## 风险与遗留问题

Buffer 仍是 Node 25 undici 兼容豁免；macOS arm64 仍未建立 ruyiPage fingerprint baseline；第三方压缩 SDK 静态质量告警仍存在。

## 下一步计划

如需进一步收紧 Buffer 或补齐 WebGL/Canvas 真实性，应先取得兼容 native runtime 或同一浏览器 baseline，再做隔离改造。

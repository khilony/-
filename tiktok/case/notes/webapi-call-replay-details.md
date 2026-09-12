# 环境与指纹 API 调用回放明细

证据来源：静态代码、本地 Node signer 执行、`curl_cffi.Session` 离线测试与代理下在线业务响应。没有 ruyiPage 浏览器 baseline，因此所有浏览器真实性字段仍按未采样或未验证标记。

| 分类 | API | 类型 | 实现 / 回放 | 验证状态 |
|---|---|---|---|---|
| window / global | `window`、`self`、`top` | 属性读取 | 指向同一 global；Window 原型和 tag fallback | 本地 signer 通过 |
| navigator | `userAgent`、`platform`、`language(s)`、`webdriver` | getter | UA 外部注入；其余保持目标样本配置 | 本地通过，浏览器值未采样 |
| navigator | `plugins`、`mimeTypes` | getter / 集合 | PluginArray、MimeTypeArray 最小一致 JS fallback | 本地通过，真实性未采样 |
| document / DOM | `createElement("canvas")` | 方法 | 返回 Canvas fallback 对象 | 本地通过 |
| document / DOM | `document.cookie` | getter / setter | 完整 Session jar 字符串；处理覆盖和过期 | 本地通过 |
| location / history | `location.*`、`history.length` | getter | 目标 PAGE_URL 动态解析；history=4 | 本地通过 |
| storage / cookie | `localStorage.getItem/setItem/removeItem` | 方法 | 字符串 Map；`xmst` 同步 msToken | 本地通过 |
| storage / cookie | `sessionStorage.*` | 方法 | 与 signer 状态共享最小存储 | 本地通过 |
| crypto / random | `window.crypto` | 属性 | 仅暴露 Node Web Crypto 兼容面 | 本地通过，浏览器差异未对比 |
| performance / timing | `performance.now()` | 方法 | `perf_hooks.performance.now()` 单调值 | 本地通过 |
| network | `fetch` | 方法 | 目标 API 交给 SDK 拦截；初始化资源返回本地空响应 | 本地通过 |
| network | `XMLHttpRequest.open/setRequestHeader` | 方法 | 最小 no-op fallback | 未发现目标 writer 依赖 |
| canvas | `getContext("2d")`、`fillText`、`arc`、`stroke`、`toDataURL` | 方法 | 保留原样本 fallback | signer 通过；Canvas 值未绑定 baseline |
| Error / stack | `Error.prepareStackTrace` | 访问器 | 默认不改写；仅 `STACKTRACE=1` 可启用旧兼容栈 | 默认路径本地通过 |

未涉及或未补齐：WebGL、WebGPU、AudioContext、字体、DOM 几何、Worker、WebRTC、可信输入。禁止把这些空缺写成已模拟或已验证。

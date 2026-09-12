# Akamai 高强度环境行为对比

## 基线

- baselineId：`fp-radisson-chrome150-20260719-024958`
- 浏览器：Google Chrome `150.0.7871.128`
- 采样方式：当前用户 Chrome，本机 CDP 只读公开指纹采样
- 敏感数据：未读取 Cookie、Storage、账号数据或完整 sensor

## 已对比

| 类别 | Chrome 基线 | Node 环境 | 状态 |
|---|---|---|---|
| Navigator/UA-CH | 公开硬件基线来自 Chrome 150；curl_cffi 内置网络 profile 为 Chrome 146 | 运行时 UA 与低熵 CH 对齐 chrome146；硬件值沿用同机基线 | 当前离线一致，在线待验收 |
| Screen/viewport | 1710x1107、DPR 2、视口 1710x806 | fixture 精确回放 | 当前离线一致 |
| WebGL | WebGL1/2、Apple M2、扩展列表 | WebGL1/2 独立 context 与 fixture 回放 | 当前离线一致 |
| Audio | 48000 Hz、无效数据 EncodingError | 同名错误与采样率回放 | 当前离线一致 |
| SpeechSynthesis | voices 199；完整五字段列表；SpeechSynthesisVoice 原型 getter | 同基线 199 个实例与构造/非法 receiver 行为回放 | 等待动态脚本回归 |
| XHR withCredentials | prototype getter/setter；false 写为 true；非法 receiver 报错 | WeakMap 状态 accessor 与 native-like getter/setter | 等待动态脚本回归 |
| XHR 事件原型链 | XMLHttpRequest → XMLHttpRequestEventTarget → EventTarget | 同名中间原型与 WeakMap 事件监听器 | 等待动态脚本回归 |
| 动态 sensor 协议 | classic: `sensor_data`/JSON success；versioned: JSON `body`/空 200 | 两个脚本均 GET-only 生成且无 runtime error | 协议分工已确认 |
| Node 泄露 | 不存在 CommonJS 全局 | 临时 runner.cjs 后均为 undefined | 当前离线一致 |
| HTTP/2 | Akamai hash `52d84b...` | curl_cffi chrome146 相同 | 一致 |
| TLS/JA4 | 当前 Chrome 150 含 ML-DSA 44/65/87 | 最终请求明确采用 curl_cffi chrome146，JS major 同步为 146 | 已按用户允许的 146 profile 收敛 |

## 未采样或未完成

- 目标脚本实际 Canvas 终端返回值，仅有独立公开 probe 摘要。
- 字体与 DOM 几何目标调用值。
- 动态脚本多版本回归。
- addon native 多通道 toString/DataCloneError：当前 Node ABI 不兼容，未解决。
- Chrome 150 TLS 客户端：等待隔离验证 `curl_cffi 0.16.0b1`。

## 当前结论

Node 环境已消费真实 Chrome 150 公开基线，但现有请求客户端无法表达 Chrome 150
新增的 ML-DSA signature algorithms。修补网络层前重复提交 sensor 没有验证价值。

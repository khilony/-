# 使用文档:x-s / x-t / x-s-common 生成

三个文件构成完整链路:

| 文件 | 作用 |
|---|---|
| `xhs-mns.js` | 底层算法(P144 封包 + RC4 + Base64),已验证 |
| `fingerprint.js` | **指纹配置层**(三处指纹可配) |
| `xhs-signer.js` | 签名客户端(出 x-s / x-t / x-s-common) |
| `DEMO_usage.js` | 8 个可运行示例 |

---

## 一、最小用法

```js
const { XhsSigner } = require("./xhs-signer.js");

const signer = new XhsSigner({
  a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750", // 你的 a1 cookie
});

const r = signer.sign({
  pathname: "/api/sns/web/v1/homefeed",
  body: {
    cursor_score: "",
    num: 35,
    refresh_type: 1,
    note_index: 34,
    unread_begin_note_id: "",
    unread_end_note_id: "",
    unread_note_count: 0,
    category: "homefeed_recommend",
    search_key: "",
    need_num: 10,
    image_formats: ["jpg", "webp", "avif"],
    need_filter_image: false,
  },
});

console.log(r.xs); // x-s 请求头
console.log(r.xt); // x-t 请求头
```

一次拿全部请求头:

```js
const headers = signer.headers({ pathname, body });
// { "x-s", "x-t", "x-s-common", "x-b3-traceid", "x-xray-traceid" }
```

---

## 二、指纹配置(三种方式)

指纹在封包里有三处:

| 位置 | 字段 | 含义 | 实测范围 |
|---|---|---|---|
| P144[24..28] | `vmStateCount` | 环境采样计数 | 16 ~ 23 |
| P144[28..32] | `windowPropertyCount` | `Object.getOwnPropertyNames(window).length` | 1392 ~ 1399 |
| P144[108..124] | `envChecks` | 15 项环境检测结果 | 见下 |

### 方式 A:内置档位

```js
const { Fingerprint, PROFILES } = require("./fingerprint.js");

const signer = new XhsSigner({
  a1: "...",
  fingerprint: Fingerprint.fromProfile("browser-default"),
});
```

可用档位:

| 档位 | vmStateCount | windowPropertyCount | 来源 |
|---|---|---|---|
| `browser-default` | 18 | 1397 | 三会话共有特征(推荐) |
| `log61459` | 18 | 1397 | log.txt 实测 |
| `log190881` | 23 | 1392 | log(3).txt 实测 |
| `log90764` | 16 | 1399 | log0911.txt 实测 |

### 方式 B:完全自定义

```js
const fp = new Fingerprint({
  vmStateCount: 21,
  windowPropertyCount: 1402,
  envChecks: {
    dsfPresent: 1,          // "_dsf" in window
    packedAB: [1, 2],       // 位域打包 → (1<<4)|2 = 18
    vmExecPresent: 1,       // 嵌套 VM 执行器 in window
    envSample: 3,           // 环境采样数组值
    // check4..check14 默认 0
  },
});

const signer = new XhsSigner({ a1: "...", fingerprint: fp });
console.log(fp.explain());   // 打印逐项语义
```

`envChecks` 也支持直接给 15 个数字或 Buffer:

```js
envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]
```

### 方式 C:单请求级覆盖(不改全局)

```js
signer.sign({
  pathname, body,
  vmStateCount: 30,        // 只影响本次
  windowPropertyCount: 1500,
  mask: 0x42,              // 也可固定 mask
  envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0],
});
```

---

## 三、15 项检测结果(envChecks)逐项说明

> ⚠ **下标 0 不是检测项**。它与 `ENV_TABLE[0]=115` 配对,装配时写入的是 `115 ^ mask`,
> 也就是说这一格被 **mask** 占用。真正参与异或检测的是 `envChecks[1..14]` 共 **14 项**。

以 `[0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]` 为例:

| 下标 | 值 | 含义 | 证据(行号) |
|---|---|---|---|
| **[0]** | `0` | **占位符,不是检测项**。该格实际承载 `mask = randomUint32 & 0xFF`,装配写 `115 ^ mask`;写 0 只是让数组对齐 | — |
| **[1]** | `1` | `"_dsf" in window` → 签名函数已注册 | 7466 |
| **[2]** | `18` | 位域打包 `(1<<4)\|2` = 0x12,内含两个 4-bit 布尔检测 | 6782–6805 |
| **[3]** | `1` | 嵌套 VM 执行器 `in window` → VM 已注入 | 6736 |
| **[4]** | `0` | 环境一致性检测(正常 = 无异常) | 6919 |
| **[5]** | `0` | 环境一致性检测 | 6960 |
| **[6]** | `0` | 环境一致性检测 | 7001 |
| **[7]** | `0` | 环境一致性检测 | 7042 |
| **[8]** | `0` | 环境一致性检测 | 7083 |
| **[9]** | `0` | 环境一致性检测 | 7124 |
| **[10]** | `3` | 环境采样数组 `Array(5743)` 的采样值 | 7150–7165 |
| **[11]** | `0` | 环境一致性检测 | 7198 |
| **[12]** | `0` | 环境一致性检测 | 7239 |
| **[13]** | `0` | 环境一致性检测 | 7274 |
| **[14]** | `0` | 环境一致性检测 | 7284 |

### 数据布局(逐字节)

```
helper16 = 01 | f8 | f9  41  67  67  c9  b5  83  63  5e | 07 | 44  fa  84  15
            ↑    ↑    └──────── 14 项检测区 ─────────┘   ↑
          标记  mask位                                  4^3=7
                115^0x8b=0xf8                          (envChecks[10]=3)
```

### 装配公式

```js
helper16[0]   = 0x01
helper16[1]   = ENV_TABLE[0] ^ mask            // mask = randomUint32 & 0xFF
helper16[k+1] = ENV_TABLE[k] ^ envChecks[k]    // k = 1..14
```

三个会话验证 `helper16[1] = 115 ^ mask` 全对:
`mask=0x08 → 0x7b` ✓ / `mask=0x11 → 0x62` ✓ / `mask=0x8b → 0xf8` ✓

### 4 个非零项的由来

| 项 | 值 | 由来 |
|---|---|---|
| [1] | 1 | `"_dsf" in window` → `true` → 记 1 |
| [2] | 18 | `1 & 15 = 1` → `1 << 4 = 16` → `2 & 15 = 2` → `16 \| 2 = 18`(高4位=1,低4位=2) |
| [3] | 1 | 嵌套 VM 执行器 `in window` → `true` → 记 1 |
| [10] | 3 | 从 `Array(5743)` 采样表取出 3 → `3 ^ 4 = 7` |

其余 10 项为 0 表示"环境正常无异常"。

### 反推校验(调试用)

```js
mns.parseHelper16(packet.subarray(108, 124));   // → 15 项检测值
```

### 配置方式

推荐用语义化写法,不必记下标:

```js
envChecks: {
  dsfPresent: 1,        // → [1]
  packedAB: [1, 2],     // → [2] = (1<<4)|2 = 18
  vmExecPresent: 1,     // → [3]
  envSample: 3,         // → [10]
  // check4..check14 默认 0
}
```

也可直接给 15 个数字,但要记住 **下标 0 是占位**,改它不影响实际值(真正的 mask 由 `randomUint32` 决定)。

---

## 四、参数完整表

### `new XhsSigner(cfg)`

| 参数 | 必填 | 说明 |
|---|---|---|
| `a1` | ✅ | 浏览器 a1 cookie 值(52 字符) |
| `fingerprint` | | `Fingerprint` 实例或配置对象 |
| `appId` | | 默认 `"xhs-pc-web"` |
| `platform` | | 默认 `"mac"`,用于 x-s-common 的 x13 |
| `loadTsOffsetMs` | | `loadTs = nowMs - 该值`;不传则随机 10~50 秒 |
| `defaults` | | 透传给 `buildPacket` 的默认字段 |

### `signer.sign(req)`

| 参数 | 说明 |
|---|---|
| `pathname` | 请求路径,如 `/api/sns/web/v1/homefeed` |
| `body` | POST body(对象,内部 `JSON.stringify`) |
| `source` | 直接给 source 字符串(优先于 pathname+body) |
| `nowMs` | 指定时间戳(默认 `Date.now()`) |
| `randomUint32` | 指定随机数(默认 `Math.floor(4294967295*Math.random())`) |
| `loadTs` | 页面加载时间(不传则按规则生成) |
| `vmStateCount` / `windowPropertyCount` / `envChecks` / `mask` | 单请求指纹覆盖 |
| `a1` / `appId` | 单请求覆盖 |

返回:

```js
{
  xs,          // x-s 请求头 (mns0301_xxx)
  xt,          // x-t 请求头 (13 位毫秒时间戳, 与 xs 同一 nowMs)
  mask,        // 本次 mask (调试)
  packet,      // P144 明文 hex (调试)
  nowMs,
  randomUint32,
}
```

### `signer.signXsCommon(env)`

`env` 可覆盖:`webId`、`webSessionId`、`s`、`sVersion`、`x9`、`x10`、`x11`、`x12`、`x13`、`x14`。

---

## 五、可复现签名(调试/对拍)

固定 `nowMs` + `randomUint32` + `loadTs` 即得确定结果:

```js
const req = {
  pathname: "/api/sns/web/v1/homefeed",
  body: {...},
  nowMs: 1789134402111,
  randomUint32: 1106224779,
  loadTs: 1789134385586,
};
signer.sign(req).xs === signer.sign(req).xs   // true
```

与真实日志对拍(`DEMO_usage.js` 示例⑦):

```js
const signer = new XhsSigner({
  a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750",
  fingerprint: Fingerprint.fromProfile("log90764"),
});
const r = signer.sign({ pathname, body, nowMs: 1789134402111,
                        randomUint32: 1106224779, loadTs: 1789134385586 });
// r.xs === 日志里的 x-s  (逐字节一致)
```

---

## 六、发请求示例

```js
const res = await fetch("https://edith.xiaohongshu.com/api/sns/web/v1/homefeed", {
  method: "POST",
  headers: {
    ...headers,                        // x-s / x-t / x-s-common / traceid
    "content-type": "application/json;charset=UTF-8",
    "cookie": `a1=${A1}; web_session=${WEB_SESSION}`,
    "origin": "https://www.xiaohongshu.com",
    "referer": "https://www.xiaohongshu.com/",
  },
  body: JSON.stringify(body),
});
```

要点:
- `x-s` 的 `source` 必须与**实际发送的 body 完全一致**(字段顺序、空格都不能变),否则服务端校验失败
- `x-t` 用 `sign()` 返回的 `xt`,不要另取时间(会与签名内的时间戳不一致)
- **同一请求的所有 body 字段顺序**要和签名时一致

---

## 七、指纹取值建议

| 场景 | 建议 |
|---|---|
| 只要算法自洽 | `browser-default` 即可 |
| 要贴近真机过风控 | 在真实浏览器里取 `Object.getOwnPropertyNames(window).length`,填进 `windowPropertyCount`;`vmStateCount` 用 16~23 的合理值 |
| 补环境(Node 跑浏览器代码) | 确保 `window` 上有 `_dsf` 和嵌套 VM 执行器,这样 `dsfPresent` / `vmExecPresent` 才是 1 |

`Fingerprint.mimicBrowser()` 在浏览器里执行时会自动取真值:

```js
const fp = Fingerprint.mimicBrowser();   // 浏览器里 → 真实 windowPropertyCount
```

---

## 八、运行示例

```bash
node DEMO_usage.js     # 8 个示例全跑一遍
node xhs-mns.js        # 底层算法自检 (15 项全过)
```

# 小红书 X-s (mns0301) 签名算法 —— 完整逆向交付包

> 全部算法已逐字节验证,覆盖 **3 个独立浏览器会话**,包括 dsf 内部算法的**逐位确认**。

---

## 目录结构

```
result/
├── README.md                    ← 本文件 (学习入口)
├── lib/                         ← 核心代码 (3 个文件, 直接可用)
│   ├── xhs-mns.js               底层算法: P144 封包 + RC4 + Base64
│   ├── fingerprint.js           指纹配置层
│   └── xhs-signer.js            签名客户端: 出 x-s / x-t / x-s-common
├── docs/                        ← 详细文档
│   ├── README_usage.md          使用文档 (怎么传参、怎么配指纹)
│   ├── REPORT_dsf.md            dsf 算法逆向报告
│   └── REPORT_fingerprint.md    指纹体系说明
├── scripts/                     ← 验证脚本 (全部可独立运行)
│   ├── DEMO_usage.js            8 个使用示例 ★ 建议先跑
│   ├── verify_*.js              与真实日志对拍
│   ├── explain_envchecks.js     指纹逐字节还原
│   └── ...
└── logs/                        ← 真实浏览器抓包日志 (验证依据)
    ├── log.txt                  会话 VM61459 (9.2 MB)
    └── log0911.txt              会话 VM90764 (2.7 MB, 含 2387 行嵌套 VM 轨迹)
```

---

## 快速开始

```bash
cd result

# 1) 底层算法自检 (15 项全部逐字节比对)
node lib/xhs-mns.js

# 2) 跑一遍使用示例
node scripts/DEMO_usage.js

# 3) 看指纹逐字节还原
node scripts/explain_envchecks.js
```

生成一个签名:

```js
const { XhsSigner } = require("./lib/xhs-signer.js");

const signer = new XhsSigner({
  a1: "你的a1 cookie值",      // 从浏览器 cookie 取, 52 字符
});

const r = signer.sign({
  pathname: "/api/sns/web/v1/homefeed",
  body: {
    cursor_score: "", num: 35, refresh_type: 1, note_index: 34,
    unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
    category: "homefeed_recommend", search_key: "", need_num: 10,
    image_formats: ["jpg", "webp", "avif"], need_filter_image: false,
  },
});

console.log(r.xs);   // x-s 请求头
console.log(r.xt);   // x-t 请求头
```

---

## 算法全貌 (一张图)

```
输入: pathname + JSON(body) + nowMs + randomUint32 + a1 + 指纹
   │
   ├─ source = pathname + JSON.stringify(body)
   ├─ md5(source) ─┬─ [0:8] ^ mask  ──────────────┐
   │               └─ 完整值参与 dsf seed           │
   ├─ md5(pathname) ── 16 字节 ──┐                 │
   │                             ↓                 │
   ├─ seed24 = uint64LE(nowMs) ‖ md5(pathname)     │
   │        ↓                                      │
   │   ┌─────────────────────────────────────┐     │
   │   │  _dsf = customHashV2 (MD5 变体)     │     │
   │   │  IV = [1831565813, 461845907,       │     │
   │   │        2246822507, 3266489909]      │     │
   │   │  3 轮块运算 + 最终化 → 16 字节       │     │
   │   └─────────────────────────────────────┘     │
   │        ↓ dsf16                                │
   │   tag16 = dsf16 ^ mask                        │
   │                                               ↓
   └─ P144(144字节) = MAGIC(79686029)
                    ‖ randomUint32 ‖ nowMs ‖ loadTs
                    ‖ vmStateCount ‖ windowPropertyCount
                    ‖ len(source) ‖ digest8 ←────────┘
                    ‖ [len|a1] ‖ [len|"xhs-pc-web"]
                    ‖ helper16 (含 14 项环境指纹)
                    ‖ [len|"a3"] ‖ [len|tag16]
                          ↓
        Y144 = RC4(P144)   固定 256B S-box, 无 KSA, i=j=0
                          ↓
        T = customBase64(Y144)  字母表 MfgqrsbcyzPQRStuvC7mn501HIJBo2DE
                                + FTKdeNOwxWXYZap89+/A4UVLhijkl63G
                          ↓
        x-s = "mns0301_" + T     (总长 200 字符)
```

**mask = randomUint32 & 0xFF**,同一个 mask 用于三处:
`digest8`、`helper16[1]`、`tag16`

---

## 三处指纹(可配置)

| 位置 | 字段 | 含义 | 实测范围 |
|---|---|---|---|
| P144[24..28] | `vmStateCount` | 环境采样计数 | 16 ~ 23 |
| P144[28..32] | `windowPropertyCount` | `Object.getOwnPropertyNames(window).length` | 1392 ~ 1399 |
| P144[108..124] | `envChecks` | 14 项环境检测结果 | 见 docs |

`envChecks` 默认值 `[0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]`:

| 下标 | 值 | 含义 |
|---|---|---|
| [0] | — | **占位符**(该格实际承载 `mask`,非检测项) |
| [1] | 1 | `"_dsf" in window` |
| [2] | 18 | 位域打包 `(1<<4)\|2` |
| [3] | 1 | 嵌套 VM 执行器 `in window` |
| [4]~[9] | 0 | 环境一致性检测 |
| [10] | 3 | 环境采样数组取值 |
| [11]~[14] | 0 | 环境一致性检测 |

---

## 学习路线建议

| 顺序 | 内容 | 对应文件 |
|---|---|---|
| 1 | 跑通示例,看输入输出 | `scripts/DEMO_usage.js` |
| 2 | 看使用文档,学传参 | `docs/README_usage.md` |
| 3 | 读算法主体(有注释) | `lib/xhs-mns.js` |
| 4 | 学指纹配置 | `lib/fingerprint.js` + `docs/REPORT_fingerprint.md` |
| 5 | 看 dsf 算法怎么解出来的 | `docs/REPORT_dsf.md` |
| 6 | 对着真实日志验证 | `scripts/verify_*.js` + `logs/` |

---

## 验证状态

| 验证项 | 结果 |
|---|---|
| dsf 算法 (4 个独立样本) | ✅ 全部命中 |
| dsf 内部 34 个中间值 | ✅ 全部在日志中逐字命中 |
| dsf 输出逐字节构造过程 | ✅ 与日志同序同值 |
| P144 重建 (3 个会话) | ✅ 144/144 字节一致 |
| x-s 全链 (3 个会话) | ✅ 与日志逐字节一致 |
| 指纹 helper16 (3 个会话) | ✅ 全部命中 |
| 底层自检 | ✅ 15/15 通过 |

---

## 重要提示

1. **source 必须与实际发送的 body 完全一致** —— 字段顺序、空格都不能变,否则服务端校验失败
2. **x-t 用 `sign()` 返回的 `xt`** —— 它必须等于签名内部的时间戳(日志已证实)
3. **指纹建议**:`windowPropertyCount` 最好在真实浏览器里取真值;`vmStateCount` 用 16~23 之间
4. **补环境时**:确保 `window` 上有 `_dsf` 和嵌套 VM 执行器,这样 `dsfPresent`/`vmExecPresent` 才是 1
5. 日志文件较大(共 12 MB),是为了让你能随时对照验证;如不需要可直接删除 `logs/`

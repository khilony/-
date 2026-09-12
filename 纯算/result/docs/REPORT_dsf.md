# X-s (mns0301) dsf 算法逆向 — 最终报告:已解决 ✅

## ★ 最新 (log0911.txt):dsf 内部算法逐位确认

第三份日志(`log0911.txt`,会话 VM90764)是**决定性证据**,含 **2387 行嵌套 VM 执行轨迹**
(来源标记 `ds?appId=xhs-pc-web:10`,行 10019–14293),即 `_dsf` 所在虚拟机的内部日志。

### 一、日志直接给出嵌套 VM 的输入输出对象 (行 13436)
```
{0: Array(24)   ← seed24 = nowMs||md5(path)
 9: Uint8Array(24), 10: 24,
 11: 2423248041, 12: -1675616525, 13: 1593774796, 14: 985005813,   ← 输出 4×int32
 16: Uint8Array(16),                                              ← 输出 16 字节
 17: 1871777090, 18: 1015035074}                                  ← 输入第 5、6 字 (build_block)
```
`11~14` 与 `16` 与 `customHashV2` 输出完全一致。

### 二、IV 常量与初始化,日志逐条对应 (行 10276 / 10303 / 10345 / 10387)
| 日志行 | 日志运算 | 我们的算法 |
|---|---|---|
| 10276 | `1831565813 ^ 24 = 1831565805` | `s0 = IV[0] ^ len` ✓ |
| 10303 | `461845907 ^ 6144 = 461843859` (24<<8) | `s1 = IV[1] ^ (len<<8)` ✓ |
| 10345 | `2246822507 ^ 1572864 = -2047620501` (24<<16) | `s2 = IV[2] ^ (len<<16)` ✓ |
| 10387 | `3266489909 ^ 402653184 = -625824203` (24<<24) | `s3 = IV[3] ^ (len<<24)` ✓ |

四个 IV 常量在日志中以十进制明文出现:1831565813 / 461845907 / 2246822507 / 3266489909。

### 三、34 个中间值全部命中 (verify_dsf_steps.js)
IV 初始化 → 3 轮块的 12 个状态字 → t0..t3 → rotl(9/13/17/19) → 输出 4 字,
**34/34 全部在嵌套 VM 日志中逐字命中**(含无符号/有符号两种打印形式)。

### 四、输出字节的逐字节构造过程
```
前1字节  [169]                          x107
前2字节  [169, 212]                     x105
前3字节  [169, 212, 111]                x103
  ...
前16字节 [169,212,111,144,243,30,32,156,204,18,255,94,245,254,181,58]  x71
```
与 `customHashV2(seed24)` 输出逐字节相同。

### 五、第三个独立会话全链贯通
- source md5 = `d63dfc9d0872527af0e90963c5bb784b`(日志对象键 1)✓
- 从日志字段重建 P144 = 日志 P144,144/144 字节一致 ✓
- P144→RC4→Base64 = 日志 T(192 字符)✓

### 六、新发现的 blob 版本
```
主 blob        : 56544b424251464d00182a0eb782aa89a2ca8832
嵌套 blob (旧) : 56544b424251464d00102a3643e71d0856a1df9c
嵌套 blob (新) : 56544b424251464d001b2a1d311e833d0a49e730   ← log0911.txt
```

## 〇、两个关键修正 (前一轮)

### 修正 1: digest8 的 XOR 掩码 = randomU32 & 0xFF (不是 0x11)
- P144 的 digest8 字段 = md5(source)[0:8] ^ mask,其中 **mask = randomU32 & 0xFF**
- 同一个 mask 用于三处: digest8、helper16[1] (0x73^mask)、tag16 (dsf^mask)
- 证据:
  - log.txt 会话: randomU32=0x08cd6c85 → mask=0x08, md5(source)[0:8]^0x08 = 028517f91222bbc1 = 日志 digest8 ✅
  - log(3).txt 会话: randomU32=0x11c1f23e → mask=0x11, md5(source)[0:8]^0x11 = e7a5b5cbe10760d0 = 日志 digest8 ✅
  - log0911.txt 会话: randomU32=0x41efa68b → mask=0x8b ✅
- 旧假设 0x11 只是第二个会话碰巧 mask=0x11; 0x11 常量本身错误

### 修正 2: RC4_SBOX 是静态的 (三个独立会话交叉验证)
- 测试员观察到的「动态」是运行时字符串表解码的视觉印象:
  嵌套 blob 的字符串以 ^0x31 混淆存储, 运行时用 fromCharCode(左^31) 逐字符拼接, 但解码结果是恒定值
- 证据: 三个会话 (mask=0x08 / 0x11 / 0x8b) 用同一 S-box 全部解出自洽 P144
- blob 字符串表里确有第二张 32 字节字母表 B2="YZajkl63Gp89+/A4UVFTKdeNOwxWXLhi",
  但用 B2 组合解码 T 得到垃圾 (check_alphabet2.js), homefeed mns0301 用的是 B1="FTKdeNOwxWXYZap89+/A4UVLhijkl63G"

## 一、`_dsf` 已解决:customHashV2(MD5 风格变体)

`_dsf(seed24 → 16B)` 的真实算法已还原并逐字节验证。结构如下:

### 输入
```
seed24 = uint64LE(nowMs) || md5(pathname)   (8B + 16B)
```

### 算法(MD5 变体,与 RockyYu《某书x-s 4.3.1 mns0301 分析》描述一致)
```
IV (4×u32) = [1831565813, 461845907, 2246822507, 3266489909]
s0 ^= len; s1 ^= len<<8; s2 ^= len<<16; s3 ^= len<<24

对每个 8 字节块 (v0 = LE32(chunk[0..4]), v1 = LE32(chunk[4..8])):
  s0 = rotl((s0 + v0) ^ s2, 7)    ← 文章公式 a = rotl(((a+M[0])^c), 7)
  s1 = rotl((v0 ^ s1) + s3, 11)   ← 文章公式 b = rotl(((b^M[0])+d), 11)
  s2 = rotl((s2 + v1) ^ s0, 13)   ← 文章公式 c
  s3 = rotl((s3 ^ v1) + s1, 17)   ← 文章公式 d

最终化 (3 轮块后的「额外步骤」):
  t0 = s0^len; t1 = s1^t0; t2 = s2+t1; t3 = s3^t2
  r0 = rotl(t0,9); r1 = rotl(t1,13); r2 = rotl(t2,17); r3 = rotl(t3,19)
  out = LE(r0+r2) || LE(r1^r3) || LE(r2+r0+r2) || LE(r3^r1)   (16B)
```

### 验证(4/4 独立真实样本全部逐字节命中)
| 样本 | seed24 (hex) | dsf 输出 (hex) | 来源 |
|---|---|---|---|
| s1 | `05ab5467a00100006cb167ba87e1a756420d916fc234803c` | `5ae597910213aa13011665b3ea6ec769` | log.txt 11984-11986 浏览器 VM 直出 dsfOutput Uint8Array(16) [90,229,151,145,...] |
| s3 | `3f483b52a00100006cb167ba87e1a756420d916fc234803c` | `01d02a6064cf9ad8fc4a1806e9a503dd` | 测试者 wasm 样本 (probe_wasm12.js) |
| s4 | `7b05e661a00100006cb167ba87e1a756420d916fc234803c` | `f3594fa7a26dcf3822b867d605a6f5a8` | 纯算(1).js li_16_ (nowMs=1788348859771, 与 li_144[8..16] 一致) |
| s5 | `e8bac151a00100006cb167ba87e1a756420d916fc234803c` | `7e89a6ac8adcc7c84dc779fc0e51b5e7` | 纯算.js li_144 尾部 tag16 ^ mask |

### 关于旧样本 s2(已证明无效,非算法问题)
- `dsf_samples.js` 中的 s2 是 dsf_fn5_compare.js 手工拼装的"用户提供"样本。
- 其 seed `7bf73667...` 在 纯算.js / 纯算(1).js 原始数据中**不存在**(十进制 [123,247,54,103] 搜索为 0)。
- 其 dsf `f3494f1a...` 实为旧时"注释时间戳 1788348859771"与 s4 的 li_16_ 错误拼接的产物;
  纯算(1).js 文件内 li_144[8..16] 的 nowMs 实际是 `7b05e661`(s4)。
- customHashV2 对 s2 seed 输出 `291d9ad6a31e89df03403a5ea1c99492` —— 无独立参照,不能作为反驳证据。

### 佐证
1. **RockyYu 文章**(CSDN 157733975):插桩日志显示 24 字节数组 → `_0xfca8c3` 方法 → 16 位数组;
   IV 可见;build_block(24B)→8×int32;公式 a/b 及 rotl 7/11 与本文一致。
2. **amagi-rs**(docs.rs amagi 0.1.6, x3.rs `custom_hash_v2`):与本实现逐行同构;
   其 `ENV_TABLE = [115,248,83,102,103,201,181,131,99,94,4,68,250,132,21]`
   = 我们日志泄漏的 helper16 常量 `73 f8 53 66 67 c9 b5 83 63 5e 04 44 fa 84 15`(helper16 第 2 字节 0x73^mask)。
3. 端到端:X-s = "mns0301_" + customBase64(RC4(P144)) 与浏览器日志 192 字符 T 逐字节一致,
   其中 tag16 = dsfCore(nowMs||md5(path)) ^ mask 在 s1 上与日志 P144 尾部 16 字节逐字节一致。

## 二、完整算法链(全部字节级验证通过)

| 组件 | 状态 |
|---|---|
| P(144B) 封包 | ✅ digest8 = md5(source)[0:8] ^ mask (mask=randomU32&0xFF) |
| **`_dsf` / dsfCore(customHashV2)** | ✅ 4/4 独立样本命中 |
| helper16 | ✅ [0x01, 0x73^mask, 常量14B] |
| RC4 变换 (固定 S-box, 无 KSA) | ✅ 两个会话交叉验证静态 |
| 自定义 Base64 | ✅ 字母表 A1+B1, 会话2独立 T 解码自洽 |
| f3 / fn4 / fn5 (wasm) | ✅ (保留于 xhs-mns.js, 供参考) |
| X-s 组装 | ✅ 两个会话 T 全等 |

## 三、交付物
- `xhs-mns.js` — 完整算法链, 自检 10/10 全过 (含两会话交叉验证)
- `dsf_samples.js` — 样本集 + 验证框架 (4/4 有效样本命中; s2 已标注无效及原因)
- `dsf_md5variant_test.js` — customHashV2 独立验证脚本
- `verify_rc4_dynamic.js` — RC4 静态性验证 (会话1 Y144 与日志一致)
- `decode_log3_T.js` — 会话2 T 解码
- `verify_log3_source.js` / `verify_log3_digest.js` — 会话2 source/digest8 验证
- `verify_s1_source.js` — 会话1 source 验证
- `check_alphabet2.js` — 第二字母表 B2 的排除实验
- `imgs_rockyyu/`、`imgs_52pojie/` — 参考文章截图存档

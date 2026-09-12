"use strict";
/**
 * ============================================================
 * 小红书 Web 端 X-s 签名 (mns0301) —— 完整纯 JS 实现
 * ============================================================
 * 算法链 (已逐字节验证, 与浏览器日志完全一致):
 *
 *   1) source = pathname + JSON.stringify(body)
 *   2) c = md5(source)  (hex 字符串, 32 chars)
 *   3) d = md5(pathname) (hex 字符串)
 *   4) dsfInput(24B) = uint64LE(nowMs) || md5hex2bin(pathname)
 *   5) dsfCore16 = customHashV2(dsfInput)   <-- 嵌套 VM 内 _dsf 的还原
 *        MD5 风格变体, 状态 s0..s3, 每 8 字节块 (v0=LE32, v1=LE32):
 *           s0 = rotl((s0+v0)^s2, 7);  s1 = rotl((v0^s1)+s3, 11)
 *           s2 = rotl((s2+v1)^s0, 13); s3 = rotl((s3^v1)+s1, 17)
 *        最终化: t0=s0^len; t1=s1^t0; t2=s2+t1; t3=s3^t2
 *           r* = rotl(t*, [9,13,17,19]); out = (r0+r2)||(r1^r3)||(r2+r0+r2)||(r3^r1)
 *        与浏览器日志 dsf 输出逐字节一致 (dsf_samples.js, 4/4 独立样本)
 *   6) mask = randomU32 & 0xFF —— 同一个 mask 用于三处:
 *        digest8 = md5(source)[0:8] ^ mask
 *        helper16 = [0x01, 0x73 ^ mask, 常量14字节] (静态)
 *        tag16 = dsfCore16 ^ mask
 *   7) P(144B) = MAGIC(4) | randomU32(4) | nowMs(8) | loadTs(8)
 *              | vmStateCount(4) | windowPropCount(4) | len(source)(4)
 *              | digest8(8)
 *              | [len|a1] | [len|"xhs-pc-web"] | helper16(16)
 *              | [len|"a3"] | [len|tag16]
 *   8) Y(144B) = RC4(P)   固定 256 字节 S-box, 无 KSA, i=j=0 初始, 标准 PRGA
 *   9) T = customBase64(Y)  字母表 "MfgqrsbcyzPQRStuvC7mn501HIJBo2DE"+"FTKdeNOwxWXYZap89+/A4UVLhijkl63G"
 *  10) X-s = "mns0301_" + T
 *
 * 验证状态 (两个独立浏览器会话, 全部逐字节一致):
 *   - log.txt (VM61459): 从日志原始参数重建 P144 = 日志 P144 (144/144), T 全等
 *   - log(3).txt (VM190881): 同一静态 RC4_SBOX 反向解出 P144 完全自洽 (MAGIC/digest8/tag16 全中)
 *
 * 关键常数 (来自 wasm 反汇编):
 *   - f3 的 LCG 乘数 = 6364136223846793005 (0x5851F42D4C957F2D) = PCG32 乘数
 *   - fnv1a32 = 标准 FNV-1a 32 位哈希 (offset 0x811c9dc5, prime 16777619)
 */
const crypto = require("node:crypto");

/* ================= 常量 ================= */
const MAGIC = Buffer.from([0x79, 0x68, 0x60, 0x29]);
const XOR_MASK = 0x11;
const XS_PREFIX = "mns0301_";
const BASE64_ALPHABET = "MfgqrsbcyzPQRStuvC7mn501HIJBo2DE" + "FTKdeNOwxWXYZap89+/A4UVLhijkl63G";
const RC4_SBOX = [
  108, 71, 200, 252, 102, 41, 228, 110, 198, 188, 243, 68, 179, 10, 96, 53,
  237, 46, 115, 61, 74, 185, 19, 217, 133, 212, 167, 205, 55, 111, 146, 116,
  201, 67, 151, 202, 229, 25, 178, 135, 235, 69, 112, 52, 195, 144, 78, 203,
  0, 83, 33, 231, 181, 140, 43, 175, 142, 248, 148, 145, 162, 187, 76, 88, 2,
  22, 77, 105, 16, 164, 139, 147, 124, 246, 121, 120, 176, 224, 44, 251, 194,
  31, 169, 218, 189, 95, 253, 155, 45, 223, 24, 150, 106, 249, 186, 126, 23,
  209, 191, 250, 92, 4, 90, 51, 21, 193, 196, 226, 183, 3, 210, 34, 114, 129,
  168, 99, 79, 15, 127, 40, 208, 32, 30, 27, 190, 1, 29, 220, 14, 156, 119,
  100, 60, 138, 214, 58, 234, 173, 87, 131, 104, 93, 221, 233, 57, 9, 240, 75,
  117, 177, 215, 152, 98, 232, 89, 174, 122, 38, 85, 8, 206, 94, 70, 6, 109,
  128, 5, 80, 18, 160, 182, 26, 101, 149, 28, 171, 72, 227, 64, 137, 222, 199,
  244, 219, 13, 225, 97, 184, 103, 241, 180, 165, 132, 161, 7, 107, 39, 73,
  170, 17, 130, 192, 236, 66, 118, 134, 211, 81, 153, 207, 20, 197, 82, 48,
  154, 254, 247, 56, 113, 143, 62, 172, 125, 49, 245, 230, 242, 12, 65, 11,
  36, 37, 63, 84, 238, 50, 86, 35, 141, 159, 47, 239, 204, 216, 91, 59, 123,
  54, 157, 158, 166, 255, 42, 163, 213, 136,
];

/* ================= 基础工具 ================= */
function md5hex(value) {
  return crypto.createHash("md5").update(value, "utf8").digest("hex");
}
function md5bytes(value) {
  return crypto.createHash("md5").update(value, "utf8").digest();
}
function uint32LE(value) {
  const out = Buffer.alloc(4);
  out.writeUInt32LE(value >>> 0, 0);
  return out;
}
function uint64LE(value) {
  const out = Buffer.alloc(8);
  out.writeBigUInt64LE(BigInt(value), 0);
  return out;
}
function lengthPrefixed(bytes) {
  if (bytes.length > 0xff) throw new RangeError("field too long for uint8 prefix");
  return Buffer.concat([Buffer.from([bytes.length]), bytes]);
}

/* ================= fnv1a32 ================= */
function fnv1a32(bytes) {
  let h = 0x811c9dc5;
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/* ================= f3: dsf 核心 (wasm func[3] 复现) ================= */
/**
 * PCG32-LCG: s = s * 6364136223846793005 + 1 (mod 2^64)
 * 输出字节 = (s >> 33) & 0xFF
 * 17 步 + B 字节嵌入 + 0x33 校验和
 */
function f3(A, B) {
  A |= 0; B |= 0;
  const MCG_MUL = 6364136223846793005n;
  const M64 = (1n << 64n) - 1n;
  const seed = BigInt((A + B - 1) >>> 0);
  let s = seed;
  const st = [0];
  for (let k = 1; k <= 17; k++) {
    s = (s * MCG_MUL + 1n) & M64;
    st.push(Number((s >> 33n) & 0xffn));
  }
  const out = [];
  for (let k = 0; k < 14; k++) out.push(st[k + 1]); // out[0..13] = step1..14
  out.push(st[15]); // out[14] = step15
  out.push(st[16]); // out[15] = step16 (校验和前)
  const t = st[17];
  const o = (t & 1) ? 2 : 1; // = (0-(~t|-2))&0xff
  out[0] = o;
  out[o] = B & 0xff;
  out[o + 4] = (B >>> 8) & 0xff;
  out[o + 8] = (B >>> 16) & 0xff;
  out[o + 12] = (B >>> 24) & 0xff;
  // 0x33 校验和 (wasm 反汇编 @21394-21627)
  let r = (o & 0x33) >>> 0;
  r = (r + (out[1] & 0x33)) >>> 0;
  r = (r + (out[2] & 0x33)) >>> 0;
  r = (r + ((out[3] + (~out[3] | 0x33)) & 0xffffffff)) >>> 0;
  r = (r + (out[4] & 0x33)) >>> 0;
  r = (r + (out[5] & 0x33)) >>> 0;
  r = (r + (out[6] & 0x33)) >>> 0;
  r = (r + (out[7] & 0x33)) >>> 0;
  r = (r + (((out[8] | 0x33) & (out[8] ^ 0xFFFFFFCC)) & 0xffffffff)) >>> 0;
  r = (r + (out[9] & 0x33)) >>> 0;
  r = (r + 1) >>> 0;
  let r4 = r;
  let six = ((out[10] ^ 0xFFFFFFCC) & out[10]) & 0xffffffff;
  r = ((r4 & six) + (r4 | six)) >>> 0;
  r = (r + (out[11] & 0x33)) >>> 0;
  r4 = r;
  six = ((out[12] | 0x33) & (out[12] ^ 0xFFFFFFCC)) & 0xffffffff;
  r = ((r4 & six) + (r4 | six)) >>> 0;
  r = (r + (out[13] & 0x33)) >>> 0;
  r = (r + (out[14] & 0x33)) >>> 0;
  out[15] = r & 0xff;
  return Buffer.from(out);
}

/* ================= dsf 核心: customHashV2 (MD5 风格变体) ================= */
/**
 * _dsf(seed24 → 16B) 的真实算法。
 * 结构与 RockyYu《某书x-s 4.3.1 mns0301 分析》中描述的 "MD5 变体" 完全一致:
 *   build_block(24字节) → 8×int32, IV=[1831565813,461845907,2246822507,3266489909]
 *   a=rotl((a+M0)^c,7), b=rotl((b^M0)+d,11), c=rotl((c+M1)^a,13), d=rotl((d^M1)+b,17)
 * 参考: amagi-rs (docs.rs) x3.rs custom_hash_v2 —— ENV_TABLE 亦与 helper16 常量吻合。
 */
const DSF_IV = [1831565813, 461845907, 2246822507, 3266489909];

function rotl32(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
}

function customHashV2(input) {
  const len = input.length;
  let s0 = (DSF_IV[0] ^ len) >>> 0;
  let s1 = (DSF_IV[1] ^ ((len << 8) >>> 0)) >>> 0;
  let s2 = (DSF_IV[2] ^ ((len << 16) >>> 0)) >>> 0;
  let s3 = (DSF_IV[3] ^ ((len << 24) >>> 0)) >>> 0;

  for (let off = 0; off + 8 <= len; off += 8) {
    const v0 = input[off] | (input[off + 1] << 8) | (input[off + 2] << 16) | (input[off + 3] << 24);
    const v1 = input[off + 4] | (input[off + 5] << 8) | (input[off + 6] << 16) | (input[off + 7] << 24);
    s0 = rotl32(((s0 + v0) ^ s2) >>> 0, 7);
    s1 = rotl32(((v0 ^ s1) + s3) >>> 0, 11);
    s2 = rotl32(((s2 + v1) ^ s0) >>> 0, 13);
    s3 = rotl32(((s3 ^ v1) + s1) >>> 0, 17);
  }

  const t0 = (s0 ^ len) >>> 0;
  const t1 = (s1 ^ t0) >>> 0;
  const t2 = (s2 + t1) >>> 0;
  const t3 = (s3 ^ t2) >>> 0;
  const r0 = rotl32(t0, 9), r1 = rotl32(t1, 13), r2 = rotl32(t2, 17), r3 = rotl32(t3, 19);
  const f0 = (r0 + r2) >>> 0;
  const f1 = (r1 ^ r3) >>> 0;
  const f2 = (r2 + f0) >>> 0;
  const f3 = (r3 ^ f1) >>> 0;

  const out = Buffer.alloc(16);
  out.writeUInt32LE(f0, 0);
  out.writeUInt32LE(f1, 4);
  out.writeUInt32LE(f2, 8);
  out.writeUInt32LE(f3, 12);
  return out;
}

/**
 * dsf 核心: 输入 24 字节 = uint64LE(nowMs) || md5(pathname)
 * 输出 16 字节 (customHashV2, 已逐字节验证)
 */
function dsfCore(dsfInput24) {
  return customHashV2(dsfInput24);
}

/* ================= 指纹 (fingerprint) ================= */
/**
 * 封包里有三处"指纹", 全部来自真实环境采样 (证据: log0911.txt 嵌套/主 VM 轨迹):
 *
 *  1) P144[24..28] vmStateCount
 *       来源: 环境采样数组 (log0911 行 2492 稀疏数组) 中的一项 + 1
 *       三个会话实测: 18 / 23 / 16
 *  2) P144[28..32] windowPropertyCount
 *       来源: Object.getOwnPropertyNames(window).length
 *       证据: log0911 行 2889 → (1399) ['0','1','Object','Function',...]
 *       三个会话实测: 1397 / 1392 / 1399
 *  3) P144[108..124] helper16 后 14 字节
 *       = ENV_TABLE[1..15] ^ ENV_CHECKS[1..15]
 *       ENV_TABLE  = 服务端约定的 15 项期望值 (静态常量)
 *       ENV_CHECKS = 本地 15 项环境检测结果 (实测)
 *       证据: log0911 行 6859-7012 逐字节 push, 行 6878 "1^102=103" 等
 *
 * 服务端拿到封包后用 ENV_TABLE 反推 ENV_CHECKS, 据此判断客户端环境是否正常。
 */
/** 15 项期望值表 (服务端约定, 静态) */
const ENV_TABLE = Buffer.from([115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21]);
/**
 * 环境检测结果 (纯浏览器环境的稳定值, 三个会话完全一致)。
 *
 * ⚠ 下标 0 不是检测项: 它与 ENV_TABLE[0]=115 配对, 装配时写入 `115 ^ mask`,
 *   即该格被 mask 占用。真正参与异或检测的是 [1..14] 共 14 项。
 *
 * 逐项语义 (log0911.txt 实证):
 *   [0]  占位符 —— 该格实际承载 mask (helper16[1] = 115 ^ mask)
 *   [1]  "_dsf" in window                              → 1   (行7466)
 *   [2]  位域打包 (A<<4)|B = (1<<4)|2                  → 18  (行6782-6805)
 *   [3]  嵌套 VM 执行器 in window                       → 1   (行6736)
 *   [4]  环境一致性检测 (正常 0)                              (行6919)
 *   [5]  环境一致性检测 (正常 0)                              (行6960)
 *   [6]  环境一致性检测 (正常 0)                              (行7001)
 *   [7]  环境一致性检测 (正常 0)                              (行7042)
 *   [8]  环境一致性检测 (正常 0)                              (行7083)
 *   [9]  环境一致性检测 (正常 0)                              (行7124)
 *   [10] 环境采样数组 Array(5743) 采样值                → 3   (行7150-7165)
 *   [11] 环境一致性检测 (正常 0)                              (行7198)
 *   [12] 环境一致性检测 (正常 0)                              (行7239)
 *   [13] 环境一致性检测 (正常 0)                              (行7274)
 *   [14] 环境一致性检测 (正常 0)                              (行7284)
 *
 * 装配公式:
 *   helper16[0]   = 0x01
 *   helper16[1]   = ENV_TABLE[0] ^ mask            ← mask 位
 *   helper16[k+1] = ENV_TABLE[k] ^ ENV_CHECKS[k]   k = 1..14
 * 服务端反推后逐项校验客户端环境。
 */
const ENV_CHECKS_DEFAULT = Buffer.from([0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]);
/** helper16 常量部分 = ENV_TABLE[1..14] ^ ENV_CHECKS[1..14] */
const HELPER16_CONST = Buffer.from(
  [...ENV_TABLE.subarray(1)].map((v, i) => v ^ ENV_CHECKS_DEFAULT[i + 1])
);

/**
 * 构造 helper16 (16 字节).
 * @param {number} mask randomU32 & 0xFF
 * @param {Buffer} [envChecks] 15 字节环境检测结果, 默认用纯浏览器环境的稳定值
 */
function buildHelper16(mask = XOR_MASK, envChecks = ENV_CHECKS_DEFAULT) {
  if (envChecks.length !== 15) throw new RangeError("envChecks must be 15 bytes");
  const body = [...ENV_TABLE.subarray(1)].map((v, i) => v ^ envChecks[i + 1]);
  return Buffer.concat([
    Buffer.from([0x01, ENV_TABLE[0] ^ (mask & 0xff)]),
    Buffer.from(body),
  ]);
}
/** 从 helper16 反推环境检测结果 (服务端口径) */
function parseHelper16(helper16) {
  const checks = Buffer.alloc(15);
  checks[0] = helper16[1] ^ ENV_TABLE[0]; // 该位被 mask 污染, 无法直接还原
  for (let i = 1; i < 15; i++) checks[i] = helper16[i + 1] ^ ENV_TABLE[i];
  return checks;
}

/* ================= 摘要 ================= */
function buildSource(pathname, body) {
  return pathname + JSON.stringify(body);
}
function buildDigests(pathname, body) {
  const source = buildSource(pathname, body);
  return { source, c: md5hex(source), d: md5hex(pathname) };
}
function buildDsfInput(nowMs, pathname) {
  return Buffer.concat([uint64LE(nowMs), md5bytes(pathname)]);
}

/* ================= 144 字节封包 ================= */
/**
 * @param {object} options
 *   —— 请求内容 ——
 *   pathname, body | source   请求路径与 JSON body (source = pathname + JSON.stringify(body))
 *   a1                        浏览器 a1 cookie 值 (52 字符)
 *   —— 时间 ——
 *   nowMs                     Date.now()
 *   loadTs                    页面加载时间 (performance 基准, 毫秒)
 *   randomUint32              Math.floor(4294967295 * Math.random())
 *   —— 指纹 (fingerprint) ——
 *   vmStateCount              环境采样计数 (纯浏览器实测 16~23)
 *   windowPropertyCount       Object.getOwnPropertyNames(window).length (实测 1392~1399)
 *   envChecks                 15 字节环境检测结果, 默认纯浏览器稳定值
 */
function buildPacket(options) {
  const {
    pathname, body, randomUint32, nowMs, loadTs,
    vmStateCount, windowPropertyCount, a1,
    appId = "xhs-pc-web", trailer = "a3",
    mask: maskOpt, source, envChecks = ENV_CHECKS_DEFAULT,
  } = options;

  const src = source === undefined ? buildSource(pathname, body) : source;
  const srcBytes = Buffer.from(src, "utf8");
  // mask = randomUint32 & 0xFF —— 同一个 mask 用于 digest8、helper16[1]、tag16 三处
  const mask = (maskOpt !== undefined ? maskOpt : randomUint32) & 0xff;
  const digest8 = Buffer.from(md5bytes(src).subarray(0, 8).map((b) => b ^ mask));
  const dsfInput = buildDsfInput(nowMs, pathname);
  const dsfOutput = dsfCore(dsfInput);
  const tag = Buffer.from(dsfOutput.map((b) => b ^ mask));

  const parts = [
    MAGIC,
    uint32LE(randomUint32),
    uint64LE(nowMs),
    uint64LE(loadTs),
    uint32LE(vmStateCount),
    uint32LE(windowPropertyCount),
    uint32LE(srcBytes.length),
    digest8,
    lengthPrefixed(Buffer.from(a1, "utf8")),
    lengthPrefixed(Buffer.from(appId, "utf8")),
    buildHelper16(mask, envChecks),
    lengthPrefixed(Buffer.from(trailer, "utf8")),
    lengthPrefixed(tag),
  ];
  const packet = Buffer.concat(parts);
  if (packet.length !== 144) throw new RangeError("packet must be 144 bytes, got " + packet.length);
  return packet;
}

/* ================= RC4 变换 ================= */
function rc4Keystream(length, sbox = RC4_SBOX) {
  const s = sbox.slice();
  let i = 0, j = 0;
  const ks = Buffer.alloc(length);
  for (let k = 0; k < length; k++) {
    i = (i + 1) & 255;
    j = (j + s[i]) & 255;
    const t = s[i];
    s[i] = s[j];
    s[j] = t;
    ks[k] = s[(s[i] + s[j]) & 255];
  }
  return ks;
}
function packetTransform(packet, _key, options = {}) {
  const ks = rc4Keystream(packet.length, options.sbox || RC4_SBOX);
  return Buffer.from(packet.map((b, i) => b ^ ks[i]));
}

/* ================= 自定义 Base64 ================= */
function customBase64Encode(input, alphabet = BASE64_ALPHABET) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (alphabet.length !== 64 || new Set(alphabet).size !== 64) {
    throw new Error("alphabet must be 64 unique chars");
  }
  const out = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const rest = bytes.length - i;
    const b0 = bytes[i];
    const b1 = rest > 1 ? bytes[i + 1] : 0;
    const b2 = rest > 2 ? bytes[i + 2] : 0;
    const v = (b0 << 16) | (b1 << 8) | b2;
    out.push(alphabet[(v >>> 18) & 63]);
    out.push(alphabet[(v >>> 12) & 63]);
    out.push(rest > 1 ? alphabet[(v >>> 6) & 63] : "=");
    out.push(rest > 2 ? alphabet[v & 63] : "=");
  }
  return out.join("");
}
function customBase64Decode(text, alphabet = BASE64_ALPHABET) {
  const rev = {};
  for (let i = 0; i < alphabet.length; i++) rev[alphabet[i]] = i;
  let bits = "";
  for (const ch of text) {
    if (ch === "=") continue;
    const v = rev[ch];
    if (v === undefined) throw new Error("bad char: " + ch);
    bits += v.toString(2).padStart(6, "0");
  }
  const n = Math.floor(bits.length / 8) * 8;
  const out = Buffer.alloc(n / 8);
  for (let i = 0; i < n; i += 8) out[i / 8] = parseInt(bits.substr(i, 8), 2);
  return out;
}

/* ================= 组装 X-s ================= */
function generateXS(options) {
  const packet = options.packet !== undefined
    ? Buffer.from(options.packet)
    : buildPacket(options);
  const encrypted = packetTransform(packet, undefined, options);
  return XS_PREFIX + customBase64Encode(encrypted, options.alphabet || BASE64_ALPHABET);
}

module.exports = {
  MAGIC, XOR_MASK, XS_PREFIX, BASE64_ALPHABET, RC4_SBOX, DSF_IV,
  ENV_TABLE, ENV_CHECKS_DEFAULT, HELPER16_CONST,
  fnv1a32, f3, dsfCore, customHashV2, rotl32,
  buildHelper16, parseHelper16,
  buildSource, buildDigests, buildDsfInput, buildHelper16,
  buildPacket, packetTransform, rc4Keystream,
  customBase64Encode, customBase64Decode, generateXS,
};

/* ================= 自检 ================= */
if (require.main === module) {
  const ok = (label) => console.log("  [PASS] " + label);
  const fail = (label) => { console.log("  [FAIL] " + label); process.exitCode = 1; };
  console.log("== 自检: 与日志样本逐字节比对 ==");

  // dsfCore 对 4 个有效 (seed24→dsf16) 样本
  const dsfSamples = [
    { name: "s1 (浏览器日志直出)", seed: "05ab5467a00100006cb167ba87e1a756420d916fc234803c", dsf: "5ae597910213aa13011665b3ea6ec769" },
    { name: "s3", seed: "3f483b52a00100006cb167ba87e1a756420d916fc234803c", dsf: "01d02a6064cf9ad8fc4a1806e9a503dd" },
    { name: "s4", seed: "7b05e661a00100006cb167ba87e1a756420d916fc234803c", dsf: "f3594fa7a26dcf3822b867d605a6f5a8" },
    { name: "s5", seed: "e8bac151a00100006cb167ba87e1a756420d916fc234803c", dsf: "7e89a6ac8adcc7c84dc779fc0e51b5e7" },
  ];
  for (const s of dsfSamples) {
    const got = dsfCore(Buffer.from(s.seed, "hex")).toString("hex");
    if (got === s.dsf) ok(`dsfCore(${s.name}) = ${got}`);
    else fail(`dsfCore(${s.name}) = ${got} (期望 ${s.dsf})`);
  }

  // s1 端到端: 从日志原始参数重建 P144, 与日志 P144 逐字节比较
  const P144 = Buffer.from(
    "7968602908cd6c8505ab5467a0010000e1325467a001000012000000750500002f010000028517f91222bbc1343161303637343133633166326e7978366e686b776337646273676d777a6637387063396d663874736c33303030303339303331310a7868732d70632d776562017bf9416767c9b583635e0744fa84150261331052ed9f990a1ba21b091e6dbbe266cf61",
    "hex");
  const nowMs1 = Number(P144.readBigUInt64LE(8));
  const mask1 = P144[4]; // randomUint32 & 0xFF = 0x08

  // 从 log.txt @7377 行恢复的完整 source (md5 校验: 0a8d1ff11a2ab3c9363f8f1a0f31a255)
  const s1source = '/api/sns/web/v1/homefeed{"cursor_score":"1.7884399749650025E9","num":35,"refresh_type":3,"note_index":63,"unread_begin_note_id":"","unread_end_note_id":"","unread_note_count":0,"category":"homefeed_recommend","search_key":"","need_num":10,"image_formats":["jpg","webp","avif"],"need_filter_image":false}';
  if (md5hex(s1source) === "0a8d1ff11a2ab3c9363f8f1a0f31a255") {
    ok("log.txt @7377 source 的 md5 = 0a8d1ff1... (与日志对象键1一致)");
  } else fail("s1 source md5 与日志不一致");

  // 重建 P144: a1/appId 直接从日志 P144 解出 (len 前缀), 其余字段来自日志对象
  const a1FromLog = P144.subarray(45, 45 + P144[44]).toString("utf8");
  const appIdFromLog = P144.subarray(45 + P144[44] + 1, 45 + P144[44] + 1 + P144[45 + P144[44]]).toString("utf8");
  const s1Packet = buildPacket({
    pathname: "/api/sns/web/v1/homefeed",
    body: JSON.parse(s1source.slice("/api/sns/web/v1/homefeed".length)),
    randomUint32: P144.readUInt32LE(4),
    nowMs: nowMs1,
    loadTs: Number(P144.readBigUInt64LE(16)),
    vmStateCount: P144.readUInt32LE(24),
    windowPropertyCount: P144.readUInt32LE(28),
    a1: a1FromLog,
    appId: appIdFromLog,
  });
  if (s1Packet.equals(P144)) {
    ok("从日志原始参数重建 P144 = 日志 P144 (144/144 字节逐字节一致)");
  } else {
    fail("重建 P144 与日志 P144 不一致");
    for (let i = 0; i < 144; i++) if (s1Packet[i] !== P144[i]) {
      console.log("   首个差异 @", i, "got", s1Packet[i].toString(16), "want", P144[i].toString(16));
      break;
    }
  }

  if (buildHelper16(mask1).equals(P144.subarray(108, 124))) {
    ok("helper16 = [01, 0x73^mask, 14B常量]");
  } else fail("helper16 不一致");

  // 完整 X-s 与日志比对 (使用日志中恢复的 P144)
  const T = customBase64Encode(packetTransform(P144));
  const expectedT = "gRaKqc6D7idHdb3Wv30id1+QHHIjR85VmgjxYluI2jnU7z4daueLw+ycuoVQyY5etj56mOZQ1mslu8H3UGZQQhm/qaZaLr1tOHabFPxx2Vzgd0ww+7pU0JHKXS7KLEN51+MCnpsRzRJPUaT3lJnKSndVZlciE0JRIk0OHNRRTMr/VS9ttpcqlxZ4HLbIOBVi";
  if (T === expectedT) ok("完整 X-s 链: P144→RC4→Base64 = 日志 T (192字符)");
  else fail("T 不一致");

  // 第二会话 (log(3).txt, VM190881): 用同一静态 RC4_SBOX 反向验证
  const T2 = "gRaKqbI7U7uKB9gov30idm12skSjR85V77jxYlBI2jn47z4dn2O5YDrKia/QyY5etPSicb4QgOMZyp43T8ZRzZE9769xArd0wiSq4Jx/H/y1dKd/FKOU0JHKXSJ8LE+v1CMCnpsRzRJPUaT3lB9KSndVZlciE0JRIk0OHNRRTMs96cdOC7mXyb6+f6Vq7VMn";
  const P2 = packetTransform(customBase64Decode(T2));
  const s3source = '/api/sns/web/v1/homefeed{"cursor_score":"1.788085994930005E9","num":35,"refresh_type":3,"note_index":99,"unread_begin_note_id":"","unread_end_note_id":"","unread_note_count":0,"category":"homefeed_recommend","search_key":"","need_num":10,"image_formats":["jpg","webp","avif"],"need_filter_image":false}';
  if (md5hex(s3source) === "f6b4a4daf01671c12b582c0da1a2853b") {
    ok("log(3).txt source 的 md5 = f6b4a4da... (与日志对象键1一致)");
  } else fail("log(3).txt source md5 不一致");

  const mask2 = P2[4]; // 0x11
  const digest8_2 = Buffer.from(md5bytes(s3source).subarray(0, 8).map((b) => b ^ mask2));
  const tag2 = Buffer.from(dsfCore(buildDsfInput(Number(P2.readBigUInt64LE(8)), "/api/sns/web/v1/homefeed")).map((b) => b ^ mask2));
  const secondSessionOk =
    P2.subarray(0, 4).equals(MAGIC) &&
    digest8_2.equals(P2.subarray(36, 44)) &&
    tag2.equals(P2.subarray(128, 144));
  if (secondSessionOk) {
    ok("第二会话 (log(3).txt): 静态 RC4_SBOX 反向解出的 P144 完全自洽 (MAGIC/digest8/tag16 全中)");
  } else {
    fail("第二会话 P144 不自洽");
    console.log("   digest8 计算:", digest8_2.toString("hex"), "日志:", P2.subarray(36, 44).toString("hex"));
    console.log("   tag16 计算:", tag2.toString("hex"), "日志:", P2.subarray(128, 144).toString("hex"));
  }

  // 第三会话 (log0911.txt, VM90764 + 嵌套 VM 轨迹): 全新 mask/时间戳/a1/source
  const T3 = "gRaKqu9U/sAK5HSDv30id76yd1sjR85VmKjxYlcI2jnf7z4djlW1oyuo1GVQyY5eSPyY7bUJgby3zkFa43ryPxgF0SoFO5dRKlSR+GvlD7NIw7Dw+g3U0JHKXSJYUEUC1TMCnpsRzRJPUaT3l7HKSndVZlciE0JRIk0OHNRRTMsgJXDR7bGPGZ0ADTlsKe+W";
  const P3 = packetTransform(customBase64Decode(T3));
  const s4source = '/api/sns/web/v1/homefeed{"cursor_score":"","num":35,"refresh_type":1,"note_index":34,"unread_begin_note_id":"","unread_end_note_id":"","unread_note_count":0,"category":"homefeed_recommend","search_key":"","need_num":10,"image_formats":["jpg","webp","avif"],"need_filter_image":false}';
  if (md5hex(s4source) === "d63dfc9d0872527af0e90963c5bb784b") {
    ok("log0911.txt source 的 md5 = d63dfc9d... (与日志对象键1一致)");
  } else fail("log0911.txt source md5 不一致");

  const s3Packet = buildPacket({
    pathname: "/api/sns/web/v1/homefeed",
    body: JSON.parse(s4source.slice("/api/sns/web/v1/homefeed".length)),
    randomUint32: P3.readUInt32LE(4),
    nowMs: Number(P3.readBigUInt64LE(8)),
    loadTs: Number(P3.readBigUInt64LE(16)),
    vmStateCount: P3.readUInt32LE(24),
    windowPropertyCount: P3.readUInt32LE(28),
    a1: P3.subarray(45, 45 + P3[44]).toString("utf8"),
    appId: P3.subarray(45 + P3[44] + 1, 45 + P3[44] + 1 + P3[45 + P3[44]]).toString("utf8"),
  });
  if (s3Packet.equals(P3)) {
    ok("第三会话 (log0911.txt): 从日志字段重建 P144 = 日志 P144 (144/144 字节一致)");
  } else fail("第三会话 P144 重建不一致");

  if (customBase64Encode(packetTransform(P3)) === T3) {
    ok("第三会话: P144→RC4→Base64 = 日志 T (192字符)");
  } else fail("第三会话 T 不一致");

  // 指纹自检: helper16 = ENV_TABLE ^ ENV_CHECKS (三个会话 mask 各不同, 全部命中)
  const fpSessions = [
    { name: "log.txt (mask=0x08)", mask: 0x08, hex: "017bf9416767c9b583635e0744fa8415" },
    { name: "log(3).txt (mask=0x11)", mask: 0x11, hex: "0162f9416767c9b583635e0744fa8415" },
    { name: "log0911.txt (mask=0x8b)", mask: 0x8b, hex: "01f8f9416767c9b583635e0744fa8415" },
  ];
  let fpOk = true;
  for (const s of fpSessions) {
    if (buildHelper16(s.mask).toString("hex") !== s.hex) { fpOk = false; fail("指纹 " + s.name); }
  }
  if (fpOk) ok("指纹: helper16 = ENV_TABLE ^ ENV_CHECKS 三会话全部命中");
  const parsed = parseHelper16(Buffer.from(fpSessions[2].hex, "hex"));
  if (parsed.subarray(1).equals(ENV_CHECKS_DEFAULT.subarray(1))) {
    ok("指纹: 从 helper16 反推 ENV_CHECKS = [" + [...parsed].join(",") + "]");
  } else fail("ENV_CHECKS 反推不一致");

  console.log("\n最终 X-s:");
  console.log(XS_PREFIX + expectedT);
}

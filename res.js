"use strict";

/*
 * 小红书 mns0301 纯算还原。
 *
 * 数据链：
 *   pathname/body -> source -> md5
 *   Date.now()/pathname -> n24 -> n16
 *   n16 ^ randomUint32低字节 -> tag16
 *   P124 + [a3前缀, tag16] -> P144
 *   P144 -> 固定 S 盒 PRGA -> 自定义 Base64 -> x-s
 *
 * 默认输入来自纯算.js/log.txt 当前样本。vmStateCount 默认按日志：
 *   environmentSample[203] + 1 = 15 + 1 = 16
 * 若换环境，请传入真实的 environmentSample203 或直接覆盖 vmStateCount。
 */

const crypto = require("node:crypto");

// 代码分层：常量 -> 摘要/封包 -> mns0301 -> XYS 外层 -> 可选 SSK。

const PATHNAME = "/api/sns/web/v1/homefeed";
const APP_ID = "xhs-pc-web";
const A1 = "1a094a53562a590w19e4qkvzngk9j3mffofacugsf30000323633";
const NOW_MS = Date.now();
const LOAD_TS = 1789200506974;
const RANDOM_U32 = Math.floor(Math.random()*4294967295); // floor(0.7438623965961333 * 4294967295)
const WINDOW_PROPERTY_COUNT = 1399;
const ENV_SAMPLE_203 = 15;
const VM_STATE_COUNT = ENV_SAMPLE_203 + 1;

function randomUint32() {
  return crypto.randomBytes(4).readUInt32LE(0);
}

const BODY = {
  cursor_score: "",
  num: 35,
  refresh_type: 1,
  note_index: 35,
  unread_begin_note_id: "",
  unread_end_note_id: "",
  unread_note_count: 0,
  category: "homefeed_recommend",
  search_key: "",
  need_num: 10,
  image_formats: ["jpg", "webp", "avif"],
  need_filter_image: false,
};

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

const B64 = "MfgqrsbcyzPQRStuvC7mn501HIJBo2DE" + "FTKdeNOwxWXYZap89+/A4UVLhijkl63G";
const ENV_TABLE = [115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21];
const ENV_CHECKS = [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0];

function md5(value) {
  return crypto.createHash("md5").update(value, "utf8").digest();
}

function md5Hex(value) {
  return crypto.createHash("md5").update(value, "utf8").digest("hex");
}

function sha1Bytes(value) {
  return crypto.createHash("sha1").update(value).digest();
}

function hexBytes(value, expectedLength = 16) {
  if (typeof value !== "string" || !/^[0-9a-f]+$/i.test(value) || value.length !== expectedLength * 2) {
    throw new TypeError(`expected ${expectedLength * 2} hexadecimal characters`);
  }
  return Buffer.from(value, "hex");
}

function rotl32(x, n) {
  return ((x << n) | (x >>> (32 - n))) >>> 0;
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

function bytes(value) {
  return Array.from(value);
}

// n24 = uint64LE(Date.now()) || MD5(pathname)
function makeN24(nowMs, pathname) {
  return Buffer.concat([uint64LE(nowMs), md5(pathname)]);
}

function makeN24FromPathDigest(nowMs, pathDigestHex) {
  return Buffer.concat([uint64LE(nowMs), hexBytes(pathDigestHex, 16)]);
}

// n16 = 自定义 MD5 风格 ARX 混合（纯算.js 逐字节还原）
function makeN16(input) {
  const data = Buffer.from(input);
  const len = data.length;
  let s0 = (1831565813 ^ len) >>> 0;
  let s1 = (461845907 ^ ((len << 8) >>> 0)) >>> 0;
  let s2 = (2246822507 ^ ((len << 16) >>> 0)) >>> 0;
  let s3 = (3266489909 ^ ((len << 24) >>> 0)) >>> 0;

  for (let i = 0; i < len; i += 8) {
    const v0 = data.readUInt32LE(i);
    const v1 = data.readUInt32LE(i + 4);
    s0 = rotl32(((s0 + v0) ^ s2) >>> 0, 7);
    s1 = rotl32(((v0 ^ s1) + s3) >>> 0, 11);
    s2 = rotl32(((s2 + v1) ^ s0) >>> 0, 13);
    s3 = rotl32(((s3 ^ v1) + s1) >>> 0, 17);
  }

  const t0 = (s0 ^ len) >>> 0;
  const t1 = (s1 ^ t0) >>> 0;
  const t2 = (s2 + t1) >>> 0;
  const t3 = (s3 ^ t2) >>> 0;
  const r0 = rotl32(t0, 9);
  const r1 = rotl32(t1, 13);
  const r2 = rotl32(t2, 17);
  const r3 = rotl32(t3, 19);

  const out = Buffer.alloc(16);
  out.writeUInt32LE((r0 + r2) >>> 0, 0);
  out.writeUInt32LE((r1 ^ r3) >>> 0, 4);
  out.writeUInt32LE((r2 + ((r0 + r2) >>> 0)) >>> 0, 8);
  out.writeUInt32LE((r3 ^ ((r1 ^ r3) >>> 0)) >>> 0, 12);
  return out;
}

function uint32Bytes(value) {
  return bytes(uint32LE(value));
}

function lengthPrefixed(text) {
  const data = Buffer.from(text, "utf8");
  return Buffer.concat([Buffer.from([data.length]), data]);
}

function buildHelper16(mask, checks = ENV_CHECKS) {
  const body = ENV_TABLE.slice(1).map((value, i) => value ^ checks[i + 1]);
  return Buffer.from([1, ENV_TABLE[0] ^ (mask & 0xff), ...body]);
}

function buildPacket({ pathname, pathDigestHex, source, nowMs, loadTs, randomUint32, vmStateCount, windowPropertyCount, a1, envChecks = ENV_CHECKS, mask: maskOverride }) {
  const mask = (maskOverride === undefined ? randomUint32 : maskOverride) & 0xff;
  const digest8 = Buffer.from(md5(source).subarray(0, 8).map((value) => value ^ mask));
  const n24 = pathDigestHex === undefined
    ? makeN24(nowMs, pathname)
    : makeN24FromPathDigest(nowMs, pathDigestHex);
  const n16 = makeN16(n24);
  const tag16 = Buffer.from(n16.map((value) => value ^ mask));
  const p124 = Buffer.concat([
    Buffer.from([121, 104, 96, 41]),
    uint32LE(randomUint32),
    uint64LE(nowMs),
    uint64LE(loadTs),
    uint32LE(vmStateCount),
    uint32LE(windowPropertyCount),
    uint32LE(Buffer.byteLength(source)),
    digest8,
    lengthPrefixed(a1),
    lengthPrefixed(APP_ID),
    buildHelper16(mask, envChecks),
  ]);
  const p144 = Buffer.concat([p124, lengthPrefixed("a3"), lengthPrefixed(tag16)]);
  if (p124.length !== 124 || p144.length !== 144) {
    throw new Error(`packet length error: P124=${p124.length}, P144=${p144.length}`);
  }
  return { p124, p144, n24, n16, tag16, mask, digest8 };
}

function rc4(packet) {
  const s = RC4_SBOX.slice();
  const out = Buffer.alloc(packet.length);
  let i = 0;
  let j = 0;
  for (let k = 0; k < packet.length; k++) {
    i = (i + 1) & 255;
    j = (j + s[i]) & 255;
    [s[i], s[j]] = [s[j], s[i]];
    out[k] = packet[k] ^ s[(s[i] + s[j]) & 255];
  }
  return out;
}

function customBase64(input, alphabet = B64) {
  const out = [];
  for (let i = 0; i < input.length; i += 3) {
    const rest = input.length - i;
    const value = (input[i] << 16) | ((rest > 1 ? input[i + 1] : 0) << 8) | (rest > 2 ? input[i + 2] : 0);
    out.push(alphabet[(value >>> 18) & 63], alphabet[(value >>> 12) & 63]);
    out.push(rest > 1 ? alphabet[(value >>> 6) & 63] : "=");
    out.push(rest > 2 ? alphabet[value & 63] : "=");
  }
  return out.join("");
}

function hex(value) {
  return Buffer.from(value).toString("hex");
}

function solve(overrides = {}) {
  const pathname = overrides.pathname || PATHNAME;
  const body = overrides.body || BODY;
  const source = overrides.source || pathname + JSON.stringify(body);
  const live = overrides.live === true;
  const nowMs = overrides.nowMs === undefined ? (live ? Date.now() : NOW_MS) : overrides.nowMs;
  const loadTs = overrides.loadTs === undefined ? (live ? nowMs - 20000 : LOAD_TS) : overrides.loadTs;
  const randomU32 = overrides.randomUint32 === undefined
    ? (live ? randomUint32() : RANDOM_U32)
    : overrides.randomUint32;
  const vmStateCount = overrides.vmStateCount === undefined
    ? ((overrides.environmentSample203 === undefined ? ENV_SAMPLE_203 : overrides.environmentSample203) + 1)
    : overrides.vmStateCount;
  const windowPropertyCount = overrides.windowPropertyCount === undefined
    ? WINDOW_PROPERTY_COUNT : overrides.windowPropertyCount;
  const a1 = overrides.a1 || A1;
  const result = buildPacket({
    pathname, source, nowMs, loadTs, randomUint32: randomU32, vmStateCount, windowPropertyCount, a1,
    envChecks: overrides.envChecks === undefined ? ENV_CHECKS : overrides.envChecks,
    mask: overrides.mask,
  });
  const encrypted = rc4(result.p144);
  const xs = "mns0301_" + customBase64(encrypted);
  return {
    pathname,
    source,
    sourceLength: Buffer.byteLength(source),
    nowMs,
    loadTs,
    randomUint32: randomU32,
    mask: result.mask,
    environmentSample203: vmStateCount - 1,
    vmStateCount,
    windowPropertyCount,
    n24: bytes(result.n24),
    n16: bytes(result.n16),
    tag16: bytes(result.tag16),
    digest8: bytes(result.digest8),
    p124: bytes(result.p124),
    p144: bytes(result.p144),
    encrypted: bytes(encrypted),
    xs,
    x3: xs,
  };
}

/*
 * mnsv2 的真实调用边界：
 *   c = pathname + JSON.stringify(body)
 *   u = MD5(c)      (32 字符 hex)
 *   p = MD5(pathname)(32 字符 hex)
 *
 * 环境字段（时间、随机数、window 属性数量、VM 采样计数）由浏览器运行时
 * 产生。这里保留 overrides 以便用日志中的值逐字节复现；不传时使用本文件
 * 的样本默认值，而不是声称这些值是永久常量。
 */
function mnsv2(c, u, p, overrides = {}) {
  if (typeof c !== "string") throw new TypeError("mnsv2: c must be a string");
  const sourceDigest = md5Hex(c);
  if (u !== undefined && u !== sourceDigest) {
    throw new Error(`mnsv2: u != MD5(c): got ${u}, expected ${sourceDigest}`);
  }
  if (typeof p !== "string") throw new TypeError("mnsv2: p must be MD5(pathname) hex");
  const pathDigestHex = p.toLowerCase();
  hexBytes(pathDigestHex, 16);
  const live = overrides.live === true;
  const nowMs = overrides.nowMs === undefined ? (live ? Date.now() : NOW_MS) : overrides.nowMs;
  const loadTs = overrides.loadTs === undefined ? (live ? nowMs - 20000 : LOAD_TS) : overrides.loadTs;
  const randomU32 = overrides.randomUint32 === undefined
    ? (live ? randomUint32() : RANDOM_U32)
    : overrides.randomUint32;

  const result = buildPacket({
    pathname: overrides.pathname,
    pathDigestHex,
    source: c,
    nowMs,
    loadTs,
    randomUint32: randomU32,
    vmStateCount: overrides.vmStateCount === undefined
      ? ((overrides.environmentSample203 === undefined ? ENV_SAMPLE_203 : overrides.environmentSample203) + 1)
      : overrides.vmStateCount,
    windowPropertyCount: overrides.windowPropertyCount === undefined
      ? WINDOW_PROPERTY_COUNT : overrides.windowPropertyCount,
    a1: overrides.a1 || A1,
    envChecks: overrides.envChecks === undefined ? ENV_CHECKS : overrides.envChecks,
    mask: overrides.mask,
  });
  const encrypted = rc4(result.p144);
  return "mns0301_" + customBase64(encrypted);
}

const OUTER_B64 = "ZmserbBoHQtNP+wOcza/LpngG8yJq42KWYj0DSfdikx3VT16IlUAFM97hECvuRX5";

function encodeUtf8(value) {
  return Buffer.from(value, "utf8");
}

function outerBase64(input) {
  return customBase64(input, OUTER_B64);
}

const STANDARD_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const SSK_PUBLIC = Buffer.from("FBRt2hag0eA3U3UnFINMJWAWEWaAu9KMtsZXquvFR38=", "base64");

function standardBase64Encode(input) {
  return Buffer.from(input).toString("base64");
}

function standardBase64Decode(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9+/]*={0,2}$/.test(value) || value.length % 4 !== 0) {
    throw new TypeError("invalid standard Base64");
  }
  return Buffer.from(value, "base64");
}

function concatBytes(...values) {
  return Buffer.concat(values.map((value) => Buffer.from(value)));
}

/*
 * 可选的 encSskSign/encSsk 分支。
 * 浏览器版本只有在 localStorage 存在时才会挂到 x6/x7；主 mns0301
 * 计算不依赖此分支。传入固定 nonce 可复现结果，否则使用随机 4 字节。
 */
function buildEncSskSign(httpDataMd5, options = {}) {
  const digest = hexBytes(httpDataMd5, 16);
  const nonce = options.nonce === undefined
    ? crypto.randomBytes(4)
    : Buffer.from(options.nonce);
  if (nonce.length !== 4) throw new RangeError("SSK nonce must be 4 bytes");
  if (SSK_PUBLIC.length < 32) throw new Error("invalid SSK public value");

  const suffix = SSK_PUBLIC.subarray(32);
  const encoded = concatBytes(nonce, sha1Bytes(concatBytes(SSK_PUBLIC, nonce)), suffix);
  const sign = sha1Bytes(concatBytes(digest, encoded));
  return {
    encSskSign: { [APP_ID]: standardBase64Encode(sign) },
    encSsk: { [APP_ID]: standardBase64Encode(encoded) },
  };
}

function jsTypeOf(value) {
  if (value === undefined) return "undefined";
  if (value === null) return "object";
  if (Array.isArray(value)) return "object";
  return typeof value;
}

function shouldAppendArgument(value) {
  return value !== undefined && value !== null && (typeof value === "object" || typeof value === "string");
}

/* seccore_signv2 的外层 XYS_ 包装；x6/x7 通过 includeSsk 可选启用。 */
function seccoreSignV2(e, a, overrides = {}) {
  if (typeof e !== "string") throw new TypeError("seccoreSignV2: e must be a string");
  let c = e;
  if (shouldAppendArgument(a)) c += typeof a === "string" ? a : JSON.stringify(a);
  const u = md5Hex(c);
  const p = md5Hex(e);
  const x3 = mnsv2(c, u, p, overrides);
  const payload = {
    x0: overrides.x0 || "4.4.3",
    x1: overrides.x1 || APP_ID,
    x2: overrides.x2 || "Mac OS",
    x3:x3, // x3 === window.mnsv2(c, u, p) === x-s (mns0301_...)
    x4: a ? jsTypeOf(a) : "",
  };
  // 新版 seccore 会把 u 放入 x5；旧版环境.js 没有 x5，可显式关闭。
  if (overrides.includeX5 !== false) payload.x5 = u;
  if (overrides.includeSsk) {
    Object.assign(payload, buildEncSskSign(u, { nonce: overrides.sskNonce }));
  } else {
    if (overrides.x6 !== undefined) payload.x6 = overrides.x6;
    if (overrides.x7 !== undefined) payload.x7 = overrides.x7;
  }
  return "XYS_" + outerBase64(encodeUtf8(JSON.stringify(payload)));
}

// 与网页导出名保持一致。
const seccore_signv2 = seccoreSignV2;

if (require.main === module) {
  const result = solve();
  console.log("x-s =", result.xs);
  const c = result.source;
  const u = md5Hex(c);
  const p = md5Hex(result.pathname);
  console.log("mnsv2 =", mnsv2(c, u, p));
  console.log("XYS_ =", seccoreSignV2(result.pathname, BODY));
}

module.exports = {
  solve,
  makeN24,
  makeN24FromPathDigest,
  makeN16,
  buildPacket,
  rc4,
  customBase64,
  md5Hex,
  sha1Bytes,
  mnsv2,
  seccoreSignV2,
  seccore_signv2,
  buildEncSskSign,
  outerBase64,
};
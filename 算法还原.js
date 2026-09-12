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

window = globalThis;

const crypto = require("node:crypto");

const PATHNAME = "/api/sns/web/v1/homefeed";
const APP_ID = "xhs-pc-web";
const A1 = "1a094a53562a590w19e4qkvzngk9j3mffofacugsf30000323633";
const NOW_MS = Date.now();
const LOAD_TS = 1789200506974;
const RANDOM_U32 = Math.floor(Math.random() * 4294967295); // floor(0.7438623965961333 * 4294967295)
const WINDOW_PROPERTY_COUNT = 1399;
const ENV_SAMPLE_203 = 15;
const VM_STATE_COUNT = ENV_SAMPLE_203 + 1;

const BODY = {
  cursor_score: "1.7892126288600101E9",
  num: 35,
  refresh_type: 3,
  note_index: 158,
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
  108, 71, 200, 252, 102, 41, 228, 110, 198, 188, 243, 68, 179, 10, 96, 53, 237,
  46, 115, 61, 74, 185, 19, 217, 133, 212, 167, 205, 55, 111, 146, 116, 201, 67,
  151, 202, 229, 25, 178, 135, 235, 69, 112, 52, 195, 144, 78, 203, 0, 83, 33,
  231, 181, 140, 43, 175, 142, 248, 148, 145, 162, 187, 76, 88, 2, 22, 77, 105,
  16, 164, 139, 147, 124, 246, 121, 120, 176, 224, 44, 251, 194, 31, 169, 218,
  189, 95, 253, 155, 45, 223, 24, 150, 106, 249, 186, 126, 23, 209, 191, 250,
  92, 4, 90, 51, 21, 193, 196, 226, 183, 3, 210, 34, 114, 129, 168, 99, 79, 15,
  127, 40, 208, 32, 30, 27, 190, 1, 29, 220, 14, 156, 119, 100, 60, 138, 214,
  58, 234, 173, 87, 131, 104, 93, 221, 233, 57, 9, 240, 75, 117, 177, 215, 152,
  98, 232, 89, 174, 122, 38, 85, 8, 206, 94, 70, 6, 109, 128, 5, 80, 18, 160,
  182, 26, 101, 149, 28, 171, 72, 227, 64, 137, 222, 199, 244, 219, 13, 225, 97,
  184, 103, 241, 180, 165, 132, 161, 7, 107, 39, 73, 170, 17, 130, 192, 236, 66,
  118, 134, 211, 81, 153, 207, 20, 197, 82, 48, 154, 254, 247, 56, 113, 143, 62,
  172, 125, 49, 245, 230, 242, 12, 65, 11, 36, 37, 63, 84, 238, 50, 86, 35, 141,
  159, 47, 239, 204, 216, 91, 59, 123, 54, 157, 158, 166, 255, 42, 163, 213,
  136,
];

const B64 =
  "MfgqrsbcyzPQRStuvC7mn501HIJBo2DE" + "FTKdeNOwxWXYZap89+/A4UVLhijkl63G";
const ENV_TABLE = [
  115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21,
];
const ENV_CHECKS = [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0];

function md5(value) {
  return crypto.createHash("md5").update(value, "utf8").digest();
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

function buildPacket({
  pathname,
  source,
  nowMs,
  loadTs,
  randomUint32,
  vmStateCount,
  windowPropertyCount,
  a1,
}) {
  const mask = randomUint32 & 0xff;
  const digest8 = Buffer.from(
    md5(source)
      .subarray(0, 8)
      .map((value) => value ^ mask),
  );
  const n24 = makeN24(nowMs, pathname);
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
    buildHelper16(mask),
  ]);
  const p144 = Buffer.concat([
    p124,
    lengthPrefixed("a3"),
    lengthPrefixed(tag16),
  ]);
  if (p124.length !== 124 || p144.length !== 144) {
    throw new Error(
      `packet length error: P124=${p124.length}, P144=${p144.length}`,
    );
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

function customBase64(input) {
  const out = [];
  for (let i = 0; i < input.length; i += 3) {
    const rest = input.length - i;
    const value =
      (input[i] << 16) |
      ((rest > 1 ? input[i + 1] : 0) << 8) |
      (rest > 2 ? input[i + 2] : 0);
    out.push(B64[(value >>> 18) & 63], B64[(value >>> 12) & 63]);
    out.push(rest > 1 ? B64[(value >>> 6) & 63] : "=");
    out.push(rest > 2 ? B64[value & 63] : "=");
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
  const nowMs = overrides.nowMs === undefined ? NOW_MS : overrides.nowMs;
  const loadTs = overrides.loadTs === undefined ? LOAD_TS : overrides.loadTs;
  const randomUint32 =
    overrides.randomUint32 === undefined ? RANDOM_U32 : overrides.randomUint32;
  const vmStateCount =
    overrides.vmStateCount === undefined
      ? (overrides.environmentSample203 === undefined
          ? ENV_SAMPLE_203
          : overrides.environmentSample203) + 1
      : overrides.vmStateCount;
  const windowPropertyCount =
    overrides.windowPropertyCount === undefined
      ? WINDOW_PROPERTY_COUNT
      : overrides.windowPropertyCount;
  const a1 = overrides.a1 || A1;
  const result = buildPacket({
    pathname,
    source,
    nowMs,
    loadTs,
    randomUint32,
    vmStateCount,
    windowPropertyCount,
    a1,
  });
  const encrypted = rc4(result.p144);
  return {
    pathname,
    source,
    sourceLength: Buffer.byteLength(source),
    nowMs,
    loadTs,
    randomUint32,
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
    xs: "mns0301_" + customBase64(encrypted),
  };
}

if (require.main === module) {
  const result = solve();
  function md5(text) {
    return crypto.createHash("md5").update(text, "utf8").digest("hex");
  }

  function hexDecode(e) {
    if ("string" != typeof e || e.length % 2 != 0 || !/^[0-9a-f]+$/i.test(e))
      throw Error("httpDataMd5 must be a hex string");
    for (var a = new Uint8Array(e.length / 2), r = 0; r < a.length; r++)
      a[r] = parseInt(e.slice(2 * r, 2 * r + 2), 16);
    return a;
  }

  K = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

  function standardBase64Decode(e) {
    if (
      "string" != typeof e ||
      e.length % 4 != 0 ||
      !/^[A-Za-z0-9+/]*={0,2}$/.test(e)
    )
      throw Error("Invalid Base64 value");
    for (
      var a = e.endsWith("==") ? 2 : +!!e.endsWith("="),
        r = new Uint8Array((e.length / 4) * 3 - a),
        c = 0,
        u = 0;
      u < e.length;
      u += 4
    ) {
      var p = K.indexOf(e[u]),
        v = K.indexOf(e[u + 1]),
        w = "=" === e[u + 2] ? 0 : K.indexOf(e[u + 2]),
        S = "=" === e[u + 3] ? 0 : K.indexOf(e[u + 3]);
      if (p < 0 || v < 0 || w < 0 || S < 0) throw Error("Invalid Base64 value");
      var R = (p << 18) | (v << 12) | (w << 6) | S;
      (c < r.length && (r[c++] = (R >>> 16) & 255),
        c < r.length && (r[c++] = (R >>> 8) & 255),
        c < r.length && (r[c++] = 255 & R));
    }
    return r;
  }

  function cleanup(B) {
    for (var N = 0; N < B.length; N++) B[N] = 0;
  }

  var j = 65536;
  function randombytes(B, U) {
    var H,
      V = new Uint8Array(U);
    for (H = 0; H < U; H += j)
      crypto.getRandomValues(V.subarray(H, H + Math.min(U - H, j)));
    for (H = 0; H < U; H++) B[H] = V[H];
    cleanup(V);
  }

  function randomBytes(B) {
    var N = new Uint8Array(B);
    return (randombytes(N, B), N);
  }

  function createEncSskNonce() {
    var e = randomBytes(4),
      a = new DataView(e.buffer, e.byteOffset, e.byteLength).getUint32(0, !0),
      r = ((Date.now() >>> 0) + a) >>> 0,
      c = new Uint8Array(4);
    return (new DataView(c.buffer).setUint32(0, r, !0), c);
  }

  function concatBytes() {
    for (var e = [], a = 0; a < arguments.length; a++) e[a] = arguments[a];
    for (var r = 0, c = 0; c < e.length; c++) r += e[c].length;
    for (var u = new Uint8Array(r), p = 0, c = 0; c < e.length; c++)
      (u.set(Array.prototype.slice.call(e[c]), p), (p += e[c].length));
    return u;
  }

  function standardBase64Encode(e) {
    for (var a = "", r = 0; r < e.length; r += 3) {
      var c =
        (e[r] << 16) |
        ((r + 1 < e.length ? e[r + 1] : 0) << 8) |
        (r + 2 < e.length ? e[r + 2] : 0);
      ((a += K[(c >>> 18) & 63]),
        (a += K[(c >>> 12) & 63]),
        (a += r + 1 < e.length ? K[(c >>> 6) & 63] : "="),
        (a += r + 2 < e.length ? K[63 & c] : "="));
    }
    return a;
  }

  function sha1(text) {
    return crypto.createHash("sha1").update(text, "utf8").digest("hex");
  }

  function buildEncSskSign(e) {
    var a = hexDecode(e);
    if (16 !== a.length)
      throw Error("httpDataMd5 must be a 16-byte MD5 hex string");
    if ("undefined" != typeof localStorage) {
      var r = Object.create(null),
        c = Object.create(null),
        u = {
          "xhs-pc-web": "FBRt2hag0eA3U3UnFINMJWAWEWaAu9KMtsZXquvFR38=",
        };
      return (
        Object.keys(u).forEach(function (e) {
          try {
            var p = standardBase64Decode(u[e]);
            if (!e || p.length < 32) return;
            var v = createEncSskNonce(),
              w = p.slice(32),
              S = concatBytes(v, sha1(concatBytes(p, v)), w);
            ((r[e] = standardBase64Encode(sha1(concatBytes(a, S)))),
              (c[e] = standardBase64Encode(S)));
          } catch (e) {}
        }),
        Object.keys(r).length > 0
          ? {
              encSskSign: r,
              encSsk: c,
            }
          : void 0
      );
    }
  }

  c = [
    "Z",
    "m",
    "s",
    "e",
    "r",
    "b",
    "B",
    "o",
    "H",
    "Q",
    "t",
    "N",
    "P",
    "+",
    "w",
    "O",
    "c",
    "z",
    "a",
    "/",
    "L",
    "p",
    "n",
    "g",
    "G",
    "8",
    "y",
    "J",
    "q",
    "4",
    "2",
    "K",
    "W",
    "Y",
    "j",
    "0",
    "D",
    "S",
    "f",
    "d",
    "i",
    "k",
    "x",
    "3",
    "V",
    "T",
    "1",
    "6",
    "I",
    "l",
    "U",
    "A",
    "F",
    "M",
    "9",
    "7",
    "h",
    "E",
    "C",
    "v",
    "u",
    "R",
    "X",
    "5",
  ];

  function tripletToBase64(e) {
    return c[(e >> 18) & 63] + c[(e >> 12) & 63] + c[(e >> 6) & 63] + c[63 & e];
  }
  function encodeChunk(e, a, r) {
    for (var c, u = [], p = a; p < r; p += 3)
      ((c =
        ((e[p] << 16) & 0xff0000) +
        ((e[p + 1] << 8) & 65280) +
        (255 & e[p + 2])),
        u.push(tripletToBase64(c)));
    return u.join("");
  }

  function b64Encode(e) {
    for (
      var a, r = e.length, u = r % 3, p = [], v = 16383, w = 0, S = r - u;
      w < S;
      w += v
    )
      p.push(encodeChunk(e, w, w + v > S ? S : w + v));
    return (
      1 === u
        ? ((a = e[r - 1]), p.push(c[a >> 2] + c[(a << 4) & 63] + "=="))
        : 2 === u &&
          ((a = (e[r - 2] << 8) + e[r - 1]),
          p.push(c[a >> 10] + c[(a >> 4) & 63] + c[(a << 2) & 63] + "=")),
      p.join("")
    );
  }
  function encodeUtf8(e) {
    for (var a = encodeURIComponent(e), r = [], c = 0; c < a.length; c++) {
      var u = a.charAt(c);
      if ("%" === u) {
        var p = parseInt(a.charAt(c + 1) + a.charAt(c + 2), 16);
        (r.push(p), (c += 2));
      } else r.push(u.charCodeAt(0));
    }
    return r;
  }

  function seccore_signv2(e, a) {
    var r = window.toString,
      c = e;
    "[object Object]" === r.call(a) ||
    "[object Array]" === r.call(a) ||
    ((void 0 === a ? "undefined" : (0, B._)(a)) === "object" && null !== a)
      ? (c += JSON.stringify(a))
      : "string" == typeof a && (c += a);
    var u = (0, md5)([c].join("")),
      p = (0, md5)(e),
      // v = window.mnsv2(c, u, p),
      S = {
        x0: "4.4.3",
        x1: "xhs-pc-web",
        x2: "Mac OS" || "PC",
        x3: result.xs,
        x4: "object",
        x5: u,
      },
      R = buildEncSskSign(u);
    return (
      R && ((S.x6 = R.encSskSign), (S.x7 = R.encSsk)),
      "XYS_" + (0, b64Encode)((0, encodeUtf8)(JSON.stringify(S)))
    );
  }

  e = "/api/sns/web/v1/homefeed";
  a = {
    cursor_score: "1.7892126288600101E9",
    num: 35,
    refresh_type: 3,
    note_index: 158,
    unread_begin_note_id: "",
    unread_end_note_id: "",
    unread_note_count: 0,
    category: "homefeed_recommend",
    search_key: "",
    need_num: 10,
    image_formats: ["jpg", "webp", "avif"],
    need_filter_image: false,
  };
  res = seccore_signv2(e, a);

  console.log(res);
}

本代码/项目仅供学术交流、安全研究或合规授权测试使用，严禁用于非法未授权的攻击、入侵或商业盈利

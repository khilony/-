"use strict";
/**
 * ============================================================
 * 使用示例: 如何配置指纹并拿到 x-s / x-t / x-s-common
 * ============================================================
 * 运行: node DEMO_usage.js
 */
const { XhsSigner } = require("../lib/xhs-signer.js");
const { Fingerprint, PROFILES, CHECK_ITEMS } = require("../lib/fingerprint.js");
const mns = require("../lib/xhs-mns.js");

const line = (t) => console.log("\n" + "=".repeat(70) + "\n" + t + "\n" + "=".repeat(70));

/* ---------------------------------------------------------------- */
line("① 最简用法: 只给 a1, 其余用默认指纹");
/* ---------------------------------------------------------------- */
const signer = new XhsSigner({
  a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750",
});

const r1 = signer.sign({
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

console.log("x-s =", r1.xs);
console.log("x-t =", r1.xt);
console.log("mask =", "0x" + r1.mask.toString(16));
console.log("P144 =", r1.packet);

/* ---------------------------------------------------------------- */
line("② 一组完整请求头");
/* ---------------------------------------------------------------- */
const headers = signer.headers(
  {
    pathname: "/api/sns/web/v1/homefeed",
    body: { cursor_score: "1.7884399749650025E9", num: 35, refresh_type: 3, note_index: 63,
            unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
            category: "homefeed_recommend", search_key: "", need_num: 10,
            image_formats: ["jpg", "webp", "avif"], need_filter_image: false },
  },
  { webId: "abc123", webSessionId: "sess-001" }
);
for (const [k, v] of Object.entries(headers)) {
  if (k === "_debug") continue;
  console.log(k.padEnd(18) + "= " + v);
}
console.log("\n(解码 x-s-common):");
console.log(JSON.stringify(JSON.parse(mns.customBase64Decode(headers["x-s-common"]).toString("utf8")), null, 2));

/* ---------------------------------------------------------------- */
line("③ 用内置指纹档位 (三个真实会话实测值)");
/* ---------------------------------------------------------------- */
for (const name of Object.keys(PROFILES)) {
  const s = new XhsSigner({ a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750",
                            fingerprint: Fingerprint.fromProfile(name) });
  const r = s.sign({
    pathname: "/api/sns/web/v1/homefeed",
    body: { cursor_score: "", num: 35, refresh_type: 1, note_index: 34,
            unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
            category: "homefeed_recommend", search_key: "", need_num: 10,
            image_formats: ["jpg", "webp", "avif"], need_filter_image: false },
    nowMs: 1789134402111,          // 固定时间 → 便于对比
  });
  const P = Buffer.from(r.packet, "hex");
  console.log(name.padEnd(18) +
    "vmState=" + String(P.readUInt32LE(24)).padEnd(4) +
    "winProps=" + String(P.readUInt32LE(28)).padEnd(6) +
    "helper16=" + P.subarray(108, 124).toString("hex"));
}

/* ---------------------------------------------------------------- */
line("④ 完全自定义指纹");
/* ---------------------------------------------------------------- */
const custom = new Fingerprint({
  vmStateCount: 21,                 // 环境采样计数
  windowPropertyCount: 1402,        // Object.getOwnPropertyNames(window).length
  envChecks: {
    dsfPresent: 1,                  // "_dsf" in window
    packedAB: [1, 2],               // 位域打包 (1<<4)|2 = 18
    vmExecPresent: 1,               // 嵌套 VM 执行器 in window
    envSample: 3,                   // 环境采样数组值
    // check4..check14 默认 0
  },
});
console.log(custom.explain());

const signerCustom = new XhsSigner({
  a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750",
  fingerprint: custom,
});
const r4 = signerCustom.sign({
  pathname: "/api/sns/web/v1/homefeed",
  body: { cursor_score: "", num: 35, refresh_type: 1, note_index: 34,
          unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
          category: "homefeed_recommend", search_key: "", need_num: 10,
          image_formats: ["jpg", "webp", "avif"], need_filter_image: false },
});
const P4 = Buffer.from(r4.packet, "hex");
console.log("\n生成结果:");
console.log("  x-s =", r4.xs);
console.log("  x-t =", r4.xt);
console.log("  P144[24..28] vmStateCount =", P4.readUInt32LE(24), "(自定义 21)");
console.log("  P144[28..32] winProps     =", P4.readUInt32LE(28), "(自定义 1402)");
console.log("  helper16 =", P4.subarray(108, 124).toString("hex"));
console.log("  反推检测值 =", [...mns.parseHelper16(P4.subarray(108, 124))].join(","));

/* ---------------------------------------------------------------- */
line("⑤ 单请求级覆盖 (不改全局指纹)");
/* ---------------------------------------------------------------- */
const r5 = signer.sign({
  pathname: "/api/sns/web/v1/homefeed",
  body: { cursor_score: "", num: 35, refresh_type: 1, note_index: 34,
          unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
          category: "homefeed_recommend", search_key: "", need_num: 10,
          image_formats: ["jpg", "webp", "avif"], need_filter_image: false },
  vmStateCount: 30,               // 只影响本次
  windowPropertyCount: 1500,
  mask: 0x42,                     // 也可固定 mask
});
const P5 = Buffer.from(r5.packet, "hex");
console.log("本次 vmStateCount =", P5.readUInt32LE(24));
console.log("本次 winProps     =", P5.readUInt32LE(28));
console.log("本次 mask         = 0x" + P5[4].toString(16));

/* ---------------------------------------------------------------- */
line("⑥ 可复现签名 (固定随机数/时间/loadTs)");
/* ---------------------------------------------------------------- */
const fixedReq = { pathname: "/api/sns/web/v1/homefeed",
  body: { cursor_score: "", num: 35 }, nowMs: 1789134402111,
  randomUint32: 1106224779, loadTs: 1789134385586 };
const a = signer.sign(fixedReq);
const b = signer.sign(fixedReq);
console.log("两次签名一致:", a.xs === b.xs ? "是 (确定性)" : "否");
console.log("x-s =", a.xs);

/* ---------------------------------------------------------------- */
line("⑦ 与日志真值对拍 (验证算法正确性)");
/* ---------------------------------------------------------------- */
const verify = new XhsSigner({
  a1: "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750",
  fingerprint: Fingerprint.fromProfile("log90764"),
});
const rv = verify.sign({
  pathname: "/api/sns/web/v1/homefeed",
  body: { cursor_score: "", num: 35, refresh_type: 1, note_index: 34,
          unread_begin_note_id: "", unread_end_note_id: "", unread_note_count: 0,
          category: "homefeed_recommend", search_key: "", need_num: 10,
          image_formats: ["jpg", "webp", "avif"], need_filter_image: false },
  nowMs: 1789134402111,
  randomUint32: 1106224779,
  loadTs: 1789134385586,          // ← 日志里的 loadTs
});
const LOG_T = "gRaKqu9U/sAK5HSDv30id76yd1sjR85VmKjxYlcI2jnf7z4djlW1oyuo1GVQyY5eSPyY7bUJgby3zkFa43ryPxgF0SoFO5dRKlSR+GvlD7NIw7Dw+g3U0JHKXSJYUEUC1TMCnpsRzRJPUaT3l7HKSndVZlciE0JRIk0OHNRRTMsgJXDR7bGPGZ0ADTlsKe+W";
console.log("本次 x-s =", rv.xs);
console.log("日志 x-s = mns0301_" + LOG_T);
console.log("匹配:", rv.xs === "mns0301_" + LOG_T ? "★ 与真实日志逐字节一致 ★" : "不一致");

/* ---------------------------------------------------------------- */
line("⑧ 检测项语义速查");
/* ---------------------------------------------------------------- */
for (const it of CHECK_ITEMS) {
  console.log("  [" + String(it.i).padStart(2) + "] " + it.key.padEnd(15) + it.desc);
}

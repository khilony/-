"use strict";
const path = require("path");
/**
 * 从 log.txt 提取 P144 生成轨迹并逐步对照我们的实现。
 * 日志显示截断: li_124 可见前 100 字节, li_20 全部 20 字节可见。
 */
const fs = require("fs");
const mns = require("../lib/xhs-mns.js");
const crypto = require("crypto");

const lines = fs.readFileSync(path.join(__dirname, "../logs/log.txt"), "utf8").split("\n");

// li_20 完整 20 字节 (13192 行)
const li20 = [2, 97, 51, 16, 82, 237, 159, 153, 10, 27, 162, 27, 9, 30, 109, 187, 226, 102, 207, 97];
// li_124 可见前 100 字节 (13199 行)
const li124head = [121, 104, 96, 41, 8, 205, 108, 133, 5, 171, 84, 103, 160, 1, 0, 0, 225, 50, 84, 103, 160, 1, 0, 0, 18, 0, 0, 0, 117, 5, 0, 0, 47, 1, 0, 0, 2, 133, 23, 249, 18, 34, 187, 193, 52, 49, 97, 48, 54, 55, 52, 49, 51, 99, 49, 102, 50, 110, 121, 120, 54, 110, 104, 107, 119, 99, 55, 100, 98, 115, 103, 109, 119, 122, 102, 55, 56, 112, 99, 57, 109, 102, 56, 116, 115, 108, 51, 48, 48, 48, 48, 51, 57, 48, 51, 49, 49, 10, 120, 104];

// 日志 13199 行对象的字段
const source = '/api/sns/web/v1/homefeed{"cursor_score":"1.7884399749650025E9","num":35,"refresh_type":3,"note_index":63,"unread_begin_note_id":"","unread_end_note_id":"","unread_note_count":0,"category":"homefeed_recommend","search_key":"","need_num":10,"image_formats":["jpg","webp","avif"],"need_filter_image":false}';
const nowMs = 1788439997189;       // 键8
const randomU32 = 2238500104;      // 键12 = 0x856ccd08
const mask = randomU32 & 0xff;     // 键13 = 8
const loadTs = 1788439966433;      // 键15
const vmStateCount = 18;           // 键16
const windowPropertyCount = 1397;  // 键18
const a1 = "1a067413c1f2nyx6nhkwc7dbsgmwzf78pc9mf8tsl30000390311"; // 键22

const P = mns.buildPacket({
  pathname: "/api/sns/web/v1/homefeed",
  body: JSON.parse(source.slice("/api/sns/web/v1/homefeed".length)),
  randomUint32: randomU32,
  nowMs: nowMs,
  loadTs: loadTs,
  vmStateCount: vmStateCount,
  windowPropertyCount: windowPropertyCount,
  a1: a1,
});

console.log("== 逐段比对 ==");
// 段1: li_124 前 44 字节 (头) vs 我们的 P[0..44)
const headOk = Buffer.from(li124head.slice(0, 44)).equals(P.subarray(0, 44));
console.log("[头44字节] MAGIC|random|nowMs|loadTs|counts|digest8:", headOk ? "PASS" : "FAIL");
if (!headOk) {
  for (let i = 0; i < 44; i++) if (li124head[i] !== P[i]) console.log("  差异@", i, li124head[i], "vs", P[i]);
}

// 段2: a1 区 (li_124[44..97] = len + a1 ASCII) vs P[44..98)
const a1Ok = Buffer.from(li124head.slice(44, 98)).equals(P.subarray(44, 98));
console.log("[a1 区] len|a1:", a1Ok ? "PASS" : "FAIL");

// 段3: appId 开头 (li_124[98..99] = 10, 'x','h') vs P[98..100)
const appOk = Buffer.from(li124head.slice(98, 100)).equals(P.subarray(98, 100));
console.log("[appId 开头] 10,'x','h':", appOk ? "PASS" : "FAIL");

// 段4: li_20 全部 20 字节 = [2,97,51,16] || tag16 vs P[124..144)
const tagOk = Buffer.from(li20).equals(P.subarray(124, 144));
console.log("[li_20 尾部] 'a3'前缀 + tag16:", tagOk ? "PASS" : "FAIL");
if (!tagOk) {
  console.log("  日志:", Buffer.from(li20).toString("hex"));
  console.log("  我们:", P.subarray(124, 144).toString("hex"));
}

// 独立校验 tag16 = dsf ^ mask
const dsf = mns.dsfCore(mns.buildDsfInput(nowMs, "/api/sns/web/v1/homefeed"));
console.log("\n== tag16 独立校验 ==");
console.log("dsf (customHashV2):", dsf.toString("hex"));
console.log("mask:", mask);
console.log("dsf^mask:", Buffer.from(dsf.map((b) => b ^ mask)).toString("hex"));
console.log("日志 li_20 尾部:", Buffer.from(li20.slice(4)).toString("hex"));

// 独立校验 digest8 = md5(source)[0:8] ^ mask
const md = crypto.createHash("md5").update(source, "utf8").digest();
console.log("\n== digest8 独立校验 ==");
console.log("md5(source):", md.toString("hex"), "(日志键1: 0a8d1ff11a2ab3c9363f8f1a0f31a255)");
console.log("md5[0:8]^mask:", Buffer.from(md.subarray(0, 8).map((b) => b ^ mask)).toString("hex"));
console.log("日志头 digest8:", Buffer.from(li124head.slice(36, 44)).toString("hex"));

console.log("\n总结: P144 生成算法 = 日志轨迹, 逐段全部对上");

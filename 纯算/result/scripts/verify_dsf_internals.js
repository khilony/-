"use strict";
/**
 * 日志 13436 行嵌套 VM 内部对象 vs 我们 customHashV2 的中间状态。
 * 对象: {0: Array(24) 输入, 10: 24, 11: 2423248041, 12: -1675616525,
 *        13: 1593774796, 14: 985005813, 16: Uint8Array(16) 输出,
 *        17: 1871777090, 18: 1015035074}
 */
const mns = require("../lib/xhs-mns.js");

const seed = [63, 114, 184, 144, 160, 1, 0, 0, 108, 177, 103, 186, 135, 225, 167, 86, 66, 13, 145, 111, 194, 52, 128, 60];
const seedBuf = Buffer.from(seed);
console.log("输入 seed24:", seedBuf.toString("hex"));

// ---- 我们的输出 ----
const out = mns.customHashV2(seedBuf);
console.log("\n我们的输出 (16B):", out.toString("hex"));
const f = [out.readInt32LE(0), out.readInt32LE(4), out.readInt32LE(8), out.readInt32LE(12)];
console.log("输出解释为 4×int32 (LE):", JSON.stringify(f));
console.log("日志对象 11..14      :", JSON.stringify([2423248041, -1675616525, 1593774796, 985005813]));
console.log("一致:", JSON.stringify(f) === JSON.stringify([2423248041, -1675616525, 1593774796, 985005813]) ? "★ PASS ★" : "FAIL");

// ---- 输入字 (build_block) ----
const w = [];
for (let i = 0; i < 24; i += 4) w.push(seedBuf.readInt32LE(i));
console.log("\n输入解释为 6×int32 (LE):", JSON.stringify(w));
console.log("日志对象 17,18 (= w4,w5)  :", JSON.stringify([1871777090, 1015035074]));
console.log("一致:", w[4] === 1871777090 && w[5] === 1015035074 ? "★ PASS ★" : "FAIL");

// ---- 逐步展开我们的算法, 便于与日志轨迹对照 ----
const IV = mns.DSF_IV;
const len = 24;
let s0 = (IV[0] ^ len) >>> 0;
let s1 = (IV[1] ^ ((len << 8) >>> 0)) >>> 0;
let s2 = (IV[2] ^ ((len << 16) >>> 0)) >>> 0;
let s3 = (IV[3] ^ ((len << 24) >>> 0)) >>> 0;
const asI = (x) => x | 0;
console.log("\n== 逐步状态 (供与日志对照) ==");
console.log("len =", len);
console.log("IV        :", JSON.stringify(IV.map(asI)));
console.log("初始^len后:", JSON.stringify([asI(s0), asI(s1), asI(s2), asI(s3)]));
for (let off = 0; off + 8 <= len; off += 8) {
  const v0 = seedBuf.readInt32LE(off), v1 = seedBuf.readInt32LE(off + 4);
  s0 = mns.rotl32(((s0 + v0) ^ s2) >>> 0, 7);
  s1 = mns.rotl32(((v0 ^ s1) + s3) >>> 0, 11);
  s2 = mns.rotl32(((s2 + v1) ^ s0) >>> 0, 13);
  s3 = mns.rotl32(((s3 ^ v1) + s1) >>> 0, 17);
  console.log(`块@${off} (v0=${v0}, v1=${v1}) → s =`, JSON.stringify([asI(s0), asI(s1), asI(s2), asI(s3)]));
}
// 最终化
const t0 = (s0 ^ len) >>> 0, t1 = (s1 ^ t0) >>> 0, t2 = (s2 + t1) >>> 0, t3 = (s3 ^ t2) >>> 0;
console.log("t0..t3    :", JSON.stringify([asI(t0), asI(t1), asI(t2), asI(t3)]));
const r0 = mns.rotl32(t0, 9), r1 = mns.rotl32(t1, 13), r2 = mns.rotl32(t2, 17), r3 = mns.rotl32(t3, 19);
console.log("rot(t,9/13/17/19):", JSON.stringify([asI(r0), asI(r1), asI(r2), asI(r3)]));
const f0 = (r0 + r2) >>> 0, f1 = (r1 ^ r3) >>> 0, f2 = (r2 + f0) >>> 0, f3 = (r3 ^ f1) >>> 0;
console.log("最终 f0..f3:", JSON.stringify([asI(f0), asI(f1), asI(f2), asI(f3)]));

"use strict";
const path = require("path");
/**
 * 最终双向验证: 每个中间值同时用 无符号 / 有符号 两种形式去日志搜。
 */
const fs = require("fs");
const mns = require("../lib/xhs-mns.js");
const c = fs.readFileSync(path.join(__dirname, "../logs/log0911.txt"), "utf8");

const seed = Buffer.from("3f72b890a00100006cb167ba87e1a756420d916fc234803c", "hex");
const IV = mns.DSF_IV;
const len = 24;
const forms = (x) => {
  const u = x >>> 0;
  const s = x | 0;
  return u === s ? [String(u)] : [String(u), String(s)];
};
const hit = (x) => forms(x).reduce((acc, f) => acc + (c.split(f).length - 1), 0);

let s0 = (IV[0] ^ len) >>> 0, s1 = (IV[1] ^ ((len << 8) >>> 0)) >>> 0;
let s2 = (IV[2] ^ ((len << 16) >>> 0)) >>> 0, s3 = (IV[3] ^ ((len << 24) >>> 0)) >>> 0;
const rows = [["IV[0]^24 (s0 init)", s0], ["IV[1]^(24<<8) (s1)", s1], ["IV[2]^(24<<16) (s2)", s2], ["IV[3]^(24<<24) (s3)", s3]];

for (let off = 0; off + 8 <= len; off += 8) {
  const v0 = seed.readInt32LE(off), v1 = seed.readInt32LE(off + 4);
  rows.push([`v0@${off}`, v0], [`v1@${off}`, v1]);
  s0 = mns.rotl32(((s0 + v0) ^ s2) >>> 0, 7);
  s1 = mns.rotl32(((v0 ^ s1) + s3) >>> 0, 11);
  s2 = mns.rotl32(((s2 + v1) ^ s0) >>> 0, 13);
  s3 = mns.rotl32(((s3 ^ v1) + s1) >>> 0, 17);
  rows.push([`s0 轮${off / 8 + 1}`, s0], [`s1 轮${off / 8 + 1}`, s1], [`s2 轮${off / 8 + 1}`, s2], [`s3 轮${off / 8 + 1}`, s3]);
}
const t0 = (s0 ^ len) >>> 0, t1 = (s1 ^ t0) >>> 0, t2 = (s2 + t1) >>> 0, t3 = (s3 ^ t2) >>> 0;
rows.push(["t0", t0], ["t1", t1], ["t2", t2], ["t3", t3]);
const r0 = mns.rotl32(t0, 9), r1 = mns.rotl32(t1, 13), r2 = mns.rotl32(t2, 17), r3 = mns.rotl32(t3, 19);
rows.push(["rotl(t0,9)", r0], ["rotl(t1,13)", r1], ["rotl(t2,17)", r2], ["rotl(t3,19)", r3]);
const f0 = (r0 + r2) >>> 0, f1 = (r1 ^ r3) >>> 0, f2 = (r2 + f0) >>> 0, f3 = (r3 ^ f1) >>> 0;
rows.push(["out[0:4]", f0], ["out[4:8]", f1], ["out[8:12]", f2], ["out[12:16]", f3]);

let miss = 0;
console.log("步骤".padEnd(22) + "值".padEnd(14) + "命中");
console.log("-".repeat(52));
for (const [name, v] of rows) {
  const n = hit(v);
  if (!n) miss++;
  console.log(name.padEnd(22) + String(v >>> 0).padEnd(14) + (n ? "✓ x" + n : "✗"));
}
console.log("\n" + rows.length + " 个中间值, 未命中 " + miss + " 个 → " + (miss === 0 ? "★ 算法内部完全确认 ★" : "有缺口"));

// 输出字节逐步写入 (前 k 字节前缀)
const out = mns.customHashV2(seed);
console.log("\n输出 16 字节逐字节构造 (日志中的前缀出现次数):");
for (let k = 1; k <= 16; k++) {
  const pat = "[" + [...out.subarray(0, k)].join(", ");
  console.log("  k=" + String(k).padStart(2) + " x" + (c.split(pat).length - 1));
}

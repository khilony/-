"use strict";
const path = require("path");
const fs = require("fs");
const mns = require("../lib/xhs-mns.js");

// s1 的 P144 (已用日志原始参数重建并逐字节验证)
const P144 = Buffer.from(
  "7968602908cd6c8505ab5467a0010000e1325467a001000012000000750500002f010000028517f91222bbc1343161303637343133633166326e7978366e686b776337646273676d777a6637387063396d663874736c33303030303339303331310a7868732d70632d776562017bf9416767c9b583635e0744fa84150261331052ed9f990a1ba21b091e6dbbe266cf61",
  "hex");
const Y = mns.packetTransform(P144);
console.log("我们的 Y144:", Y.toString("hex"));
console.log("日志 Y144 : 08cb620c 7f5e4b98 d88c6fa9 43e5b98d ...");

// 日志行15: (144) [8, 203, 98, 12, 127, 94, 75, 152, 216, 140, 111, 169, 67, 229, 185, 141, 124, 75, 97, 134, 122, 50, 245, 118, 76, 46, 168, 175, 195, 217, 119, 165, ...]
const logY = [
  8, 203, 98, 12, 127, 94, 75, 152, 216, 140, 111, 169, 67, 229, 185, 141,
  124, 75, 97, 134, 122, 50, 245, 118, 76, 46, 168, 175, 195, 217, 119, 165,
];
let match = true;
for (let i = 0; i < logY.length; i++) if (Y[i] !== logY[i]) { match = false; console.log("差异@", i, Y[i], "vs", logY[i]); }
console.log("前32字节比对:", match ? "完全一致" : "不一致");

// 提取日志中的字母表字符串
const c = fs.readFileSync(path.join(__dirname, "../logs/log.txt"), "utf8");
const pat = "MfgqrsbcyzPQRStuvC7mn501HIJBo2DE";
let idx = 0;
const seen = new Set();
while ((idx = c.indexOf(pat, idx)) >= 0) {
  const tail = c.slice(idx, idx + 90);
  const m = tail.match(/^[A-Za-z0-9+/]+/);
  if (m) seen.add(m[0]);
  idx += pat.length;
}
console.log("\n日志中出现的所有字母表变体:");
for (const s of seen) console.log("  [" + s.length + "] " + s);

"use strict";
/**
 * 用两个真实会话的 P144 逐字节对比, 给每个字段分类:
 *   [每请求动态] 每次签名都变 (randomU32 / nowMs / digest8 / tag16)
 *   [每会话动态] 同一页面会话内稳定, 不同会话不同 (loadTs / 计数 / a1)
 *   [固定]       永远不变 (MAGIC / appId / helper16 常量)
 */
const fs = require("fs");
const mns = require("../lib/xhs-mns.js");

// 会话1 (log.txt, VM61459): 日志轨迹 13199 行对象 + 13192 行 li_20 重建
const P1 = Buffer.from(
  "7968602908cd6c8505ab5467a0010000e1325467a001000012000000750500002f010000028517f91222bbc1343161303637343133633166326e7978366e686b776337646273676d777a6637387063396d663874736c33303030303339303331310a7868732d70632d776562017bf9416767c9b583635e0744fa84150261331052ed9f990a1ba21b091e6dbbe266cf61",
  "hex");

// 会话2 (log(3).txt, VM190881): T 解码回来
const T2 = "gRaKqbI7U7uKB9gov30idm12skSjR85V77jxYlBI2jn47z4dn2O5YDrKia/QyY5etPSicb4QgOMZyp43T8ZRzZE9769xArd0wiSq4Jx/H/y1dKd/FKOU0JHKXSJ8LE+v1CMCnpsRzRJPUaT3lB9KSndVZlciE0JRIk0OHNRRTMs96cdOC7mXyb6+f6Vq7VMn";
const P2 = mns.packetTransform(mns.customBase64Decode(T2));

// 逐字节分类
const fields = [
  { name: "MAGIC",            off: 0,  len: 4,  kind: "固定" },
  { name: "randomU32",        off: 4,  len: 4,  kind: "每请求动态" },
  { name: "nowMs",            off: 8,  len: 8,  kind: "每请求动态" },
  { name: "loadTs",           off: 16, len: 8,  kind: "每会话动态" },
  { name: "vmStateCount",     off: 24, len: 4,  kind: "每会话动态" },
  { name: "windowPropCount",  off: 28, len: 4,  kind: "每会话动态" },
  { name: "len(source)",      off: 32, len: 4,  kind: "每请求动态*" },
  { name: "digest8",          off: 36, len: 8,  kind: "每请求动态" },
  { name: "[len|a1]",         off: 44, len: 53, kind: "每会话动态" },
  { name: "[len|appId]",      off: 97, len: 11, kind: "固定" },
  { name: "helper16",         off: 108,len: 16, kind: "混合(1字节动态)" },
  { name: "[len|'a3']",       off: 124,len: 4,  kind: "固定" },
  { name: "tag16",            off: 128,len: 16, kind: "每请求动态" },
];

console.log("字段                     会话1(log.txt)                          会话2(log(3).txt)                   分类");
console.log("─".repeat(150));
for (const f of fields) {
  const b1 = P1.subarray(f.off, f.off + f.len);
  const b2 = P2.subarray(f.off, f.off + f.len);
  const same = b1.equals(b2);
  const display = (b) => {
    if (f.name === "[len|a1]") return "len=52, " + b.subarray(1).toString("utf8");
    if (f.name === "[len|appId]") return "len=10, " + b.subarray(1).toString("utf8");
    if (f.name === "[len|'a3']") return "len=2, " + b.subarray(1).toString("utf8");
    if (f.name === "randomU32") return b.toString("hex") + " (mask=0x" + b[0].toString(16).padStart(2, "0") + ")";
    if (f.name === "helper16") return b.toString("hex");
    return b.toString("hex");
  };
  console.log(
    f.name.padEnd(24) + display(b1).padEnd(48) + display(b2).padEnd(44) +
    (same ? "✅ 两会话相同" : "🔁 不同") + (same ? "" : "  ← " + f.kind)
  );
}

console.log("\n* len(source) 本身随 body 变化 (cursor_score/note_index 等), 这里两个会话都恰好是 303/302");
console.log("\n== 结论 ==");
console.log("1. li_20 (P144 尾 20 字节) = [固定4B 'a3'前缀] + [动态16B tag16]");
console.log("   tag16 = customHashV2(nowMs||md5(path)) ^ mask → nowMs 和 mask 每次请求都变 → tag16 每次都变");
console.log("2. li_124 头部 44 字节 = randomU32/nowMs/digest8 (每请求变) + loadTs/计数 (每会话变)");
console.log("3. a1 = 浏览器 cookie 值, 算法里直接抄进封包, 不参与计算;");
console.log("   同一浏览器会话内稳定, 不同用户/浏览器不同 (两个日志会话的 a1 就不一样, cookie 刷新过)");

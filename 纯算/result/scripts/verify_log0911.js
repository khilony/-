"use strict";
const path = require("path");
/**
 * 第三份日志 (log0911.txt, VM90764) 全链验证。
 * 这是完全独立的会话: 新的 randomU32/mask/nowMs/a1/source, 且日志里直接给出了
 * P144 明文数组 + 最终 T, 可以做双向验证:
 *   A) 正向: 用日志字段 buildPacket → 应等于日志 P144 明文
 *   B) 反向: 日志 T → base64 解码 → RC4 逆 → 应得到同一 P144
 *   C) 交叉: 我们的 RC4+B64(P144) 应等于日志 T
 */
const fs = require("fs");
const crypto = require("crypto");
const mns = require("../lib/xhs-mns.js");

const c = fs.readFileSync(path.join(__dirname, "../logs/log0911.txt"), "utf8");

// ---- 日志字段 ----
const randomU32 = 1106224779;        // 0x41efa68b
const mask = 139;                    // 0x8b
const nowMs = 1789134402111;
const loadTs = 1789134385586;
const vmStateCount = 16;
const windowPropertyCount = 1399;
const lenSource = 283;
const md5Source = "d63dfc9d0872527af0e90963c5bb784b";
const md5Path = "6cb167ba87e1a756420d916fc234803c";
const a1 = "1a090b752d5pw7k2tkns1aho6zoe2lpfdmrvvv4rh30000108750";
const T = "gRaKqu9U/sAK5HSDv30id76yd1sjR85VmKjxYlcI2jnf7z4djlW1oyuo1GVQyY5eSPyY7bUJgby3zkFa43ryPxgF0SoFO5dRKlSR+GvlD7NIw7Dw+g3U0JHKXSJYUEUC1TMCnpsRzRJPUaT3l7HKSndVZlciE0JRIk0OHNRRTMsgJXDR7bGPGZ0ADTlsKe+W";

console.log("== 日志字段 ==");
console.log("randomU32 =", randomU32, "(0x" + randomU32.toString(16) + ")");
console.log("mask      =", mask, "(低字节", (randomU32 & 0xff) + ")");
console.log("md5(path) =", md5Path, "→ 与我们的 md5('/api/sns/web/v1/homefeed') 对照");

// ---- 找出完整 source (len=283) ----
// 日志里 source = pathname + body; 用 md5 匹配来找
const pathname = "/api/sns/web/v1/homefeed";
let foundSource = null;
const re = new RegExp(pathname.replace(/\//g, "\\/") + "(\\{[^']{50,400}?\\})", "g");
let m;
while ((m = re.exec(c))) {
  const cand = pathname + m[1];
  if (Buffer.byteLength(cand) === lenSource &&
      crypto.createHash("md5").update(cand, "utf8").digest("hex") === md5Source) {
    foundSource = cand;
    break;
  }
}
if (foundSource) {
  console.log("\n== 找到完整 source (len=" + Buffer.byteLength(foundSource) + ") ==");
  console.log(foundSource);
  console.log("md5 校验:", crypto.createHash("md5").update(foundSource, "utf8").digest("hex"), "== 日志", md5Source);
} else {
  console.log("\n[!] 未定位到完整 source (日志里被截断), 稍后单独处理");
}

// ---- 反向验证: T → P144 ----
const Y = mns.customBase64Decode(T);
const PfromT = mns.packetTransform(Y);
console.log("\n== 反向 (日志 T → base64解码 → RC4逆) ==");
console.log("P144 =", PfromT.toString("hex"));

console.log("\n字段自洽检查:");
console.log("  MAGIC:", PfromT.subarray(0, 4).toString("hex"), PfromT.subarray(0, 4).equals(mns.MAGIC) ? "OK" : "BAD");
console.log("  randomU32:", PfromT.readUInt32LE(4), "期望", randomU32, PfromT.readUInt32LE(4) === randomU32 ? "OK" : "BAD");
console.log("  nowMs:", Number(PfromT.readBigUInt64LE(8)), "期望", nowMs, Number(PfromT.readBigUInt64LE(8)) === nowMs ? "OK" : "BAD");
console.log("  loadTs:", Number(PfromT.readBigUInt64LE(16)), "期望", loadTs, Number(PfromT.readBigUInt64LE(16)) === loadTs ? "OK" : "BAD");
console.log("  vmStateCount:", PfromT.readUInt32LE(24), "期望", vmStateCount, PfromT.readUInt32LE(24) === vmStateCount ? "OK" : "BAD");
console.log("  winProps:", PfromT.readUInt32LE(28), "期望", windowPropertyCount, PfromT.readUInt32LE(28) === windowPropertyCount ? "OK" : "BAD");
console.log("  len(source):", PfromT.readUInt32LE(32), "期望", lenSource, PfromT.readUInt32LE(32) === lenSource ? "OK" : "BAD");
console.log("  a1:", JSON.stringify(PfromT.subarray(45, 45 + PfromT[44]).toString("utf8")));
console.log("      期望:", JSON.stringify(a1));

// ---- tag16 独立校验 (customHashV2) ----
const seed = mns.buildDsfInput(nowMs, pathname);
const dsf = mns.dsfCore(seed);
const tagCalc = Buffer.from(dsf.map((b) => b ^ mask));
console.log("\n== tag16 独立校验 ==");
console.log("seed24:", seed.toString("hex"));
console.log("dsf   :", dsf.toString("hex"));
console.log("dsf^mask:", tagCalc.toString("hex"));
console.log("日志 tag16:", PfromT.subarray(128, 144).toString("hex"));
console.log("匹配:", tagCalc.equals(PfromT.subarray(128, 144)) ? "PASS" : "FAIL");

// ---- helper16 ----
console.log("\n== helper16 ==");
console.log("日志:", PfromT.subarray(108, 124).toString("hex"));
console.log("计算:", mns.buildHelper16(mask).toString("hex"));
console.log("匹配:", mns.buildHelper16(mask).equals(PfromT.subarray(108, 124)) ? "PASS" : "FAIL");

// ---- 正向验证: 若 source 找到, 重建 P144 并比对 ----
if (foundSource) {
  const body = JSON.parse(foundSource.slice(pathname.length));
  const P = mns.buildPacket({
    pathname, body,
    randomUint32: randomU32, nowMs, loadTs, vmStateCount,
    windowPropertyCount, a1,
  });
  console.log("\n== 正向 (buildPacket 重建) ==");
  console.log("重建 P144:", P.toString("hex"));
  console.log("日志 P144:", PfromT.toString("hex"));
  console.log("144/144 一致:", P.equals(PfromT) ? "PASS" : "FAIL");
  if (!P.equals(PfromT)) {
    for (let i = 0; i < 144; i++) if (P[i] !== PfromT[i]) { console.log("  首个差异 @", i, P[i], "vs", PfromT[i]); break; }
  }
}

// ---- 正向 T ----
const Tcalc = mns.customBase64Encode(mns.packetTransform(PfromT));
console.log("\n== 正向 T ==");
console.log("计算 T:", Tcalc);
console.log("日志 T:", T);
console.log("匹配:", Tcalc === T ? "PASS" : "FAIL");

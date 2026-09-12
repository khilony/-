"use strict";
/**
 * helper16 常量部分 = 环境表(ENV_TABLE) 与 环境检查结果(ENV_CHECKS) 的异或
 * 这很可能就是用户问的"指纹数组"
 */
const mns = require("../lib/xhs-mns.js");

// amagi-rs 里出现的两张 15 字节表
const ENV_TABLE = [115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21];
const ENV_CHECKS = [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0];

console.log("ENV_TABLE (15B):", ENV_TABLE.join(", "));
console.log("ENV_CHECKS(15B):", ENV_CHECKS.join(", "));
console.log("ENV_TABLE hex  :", Buffer.from(ENV_TABLE).toString("hex"));
console.log();

// 逐字节异或
const xored = ENV_TABLE.map((v, i) => v ^ ENV_CHECKS[i]);
console.log("ENV_TABLE ^ ENV_CHECKS:", xored.join(", "));
console.log("                     hex:", Buffer.from(xored).toString("hex"));
console.log();

// 我们的 helper16 常量部分
console.log("我们 HELPER16_CONST   :", [...mns.__HELPER16_CONST || []].join(", "));
console.log("我们 HELPER16_CONST hex:", (mns.HELPER16_CONST || Buffer.alloc(0)).toString("hex") || "(未导出)");
console.log();

// helper16 全长 = [1, 0x73^mask, ENV_TABLE[1..14]^CHECKS[1..14]]
const mask = 0x8b;
const helper = Buffer.concat([
  Buffer.from([0x01, ENV_TABLE[0] ^ mask]),
  Buffer.from(xored.slice(1)),
]);
console.log("用 ENV_TABLE 构造 helper16 (mask=0x8b):", helper.toString("hex"));
console.log("log0911.txt 日志中的 helper16         : 01f8f9416767c9b583635e0744fa8415");
console.log("匹配:", helper.toString("hex") === "01f8f9416767c9b583635e0744fa8415" ? "★ PASS ★" : "FAIL");
console.log();

// 三个会话对照
for (const [name, m, logHex] of [
  ["log.txt      (mask=0x08)", 0x08, "017bf9416767c9b583635e0744fa8415"],
  ["log(3).txt   (mask=0x11)", 0x11, "0162f9416767c9b583635e0744fa8415"],
  ["log0911.txt  (mask=0x8b)", 0x8b, "01f8f9416767c9b583635e0744fa8415"],
]) {
  const h = Buffer.concat([Buffer.from([0x01, ENV_TABLE[0] ^ m]), Buffer.from(xored.slice(1))]).toString("hex");
  console.log(name.padEnd(28) + "构造=" + h + "  日志=" + logHex + "  " + (h === logHex ? "✓" : "✗"));
}

"use strict";
const path = require("path");
/**
 * 逐位核实 envChecks: 从日志提取 helper16 每一个字节的确切来源
 * 装配公式 (二进制层面):
 *   helper[0]  = 0x01                       常量标记
 *   helper[1]  = ENV_TABLE[0] ^ mask        这一格被 mask 占用, 不是检测项!
 *   helper[2]  = ENV_TABLE[1] ^ check[1]
 *   ...
 *   helper[15] = ENV_TABLE[14] ^ check[14]
 * 即: 真正参与异或的只有 ENV_TABLE[1..14], 掩码位 helper[1] 承载 mask。
 */
const fs = require("fs");
const lines = fs.readFileSync(path.join(__dirname, "../logs/log0911.txt"), "utf8").split("\n");

const ENV_TABLE = [115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21];
const HELPER_LOG = [1, 248, 249, 65, 103, 103, 201, 181, 131, 99, 94, 7, 68, 250, 132, 21];
const MASK = 139;

console.log("=== 逐字节还原 (日志 helper16 = 01f8f9416767c9b583635e0744fa8415) ===");
console.log("字节  helper  ENV_TABLE  异或还原  说明");
console.log("-".repeat(78));
console.log(" [0]  " + String(HELPER_LOG[0]).padStart(4) + "       -          -     常量 0x01 (格式标记)");
for (let k = 1; k <= 15; k++) {
  const h = HELPER_LOG[k];
  const et = ENV_TABLE[k - 1];
  const x = h ^ et;
  let note = "";
  if (k === 1) note = "← 被 mask 占用 (139), 不是检测项";
  else note = "check[" + k + "] = " + x;
  console.log(" [" + String(k).padStart(2) + "]  " + String(h).padStart(4) + "    " + String(et).padStart(4) + "      " + String(x).padStart(4) + "   " + note);
}

console.log("\n=== 14 个真实检测项 (check[1..14]) ===");
const checks = [];
for (let k = 2; k <= 15; k++) checks.push(HELPER_LOG[k] ^ ENV_TABLE[k - 1]);
checks.forEach((v, i) => console.log("  check[" + (i + 1) + "] = " + v));

// 验证 mask 位
console.log("\n=== 验证: helper[1] 与 mask 的关系 ===");
console.log("  ENV_TABLE[0] = " + ENV_TABLE[0] + " (0x" + ENV_TABLE[0].toString(16) + ")");
console.log("  mask         = " + MASK + " (0x" + MASK.toString(16) + ")");
console.log("  XOR          = " + (ENV_TABLE[0] ^ MASK) + " (0x" + (ENV_TABLE[0] ^ MASK).toString(16) + ")  ← 日志 helper[1] = " + HELPER_LOG[1]);
console.log("  三会话验证:");
for (const [m, h] of [[0x08, 0x7b], [0x11, 0x62], [0x8b, 0xf8]]) {
  console.log("    mask=0x" + m.toString(16).padStart(2, "0") + " → 115 ^ 0x" + m.toString(16).padStart(2, "0") + " = 0x" + (115 ^ m).toString(16).padStart(2, "0") + "  日志 helper[1]=0x" + h.toString(16).padStart(2, "0") + "  " + ((115 ^ m) === h ? "✓" : "✗"));
}

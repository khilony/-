"use strict";
/**
 * ENV_CHECKS 15 项逐项语义 (最终版)
 * 依据 log0911.txt 行 6680-7300 的装配轨迹
 */
const ENV_TABLE = [115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21];
const ENV_CHECKS = [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0];

// 日志实证: 每项的注入点与来源
const evidence = [
  { i: 0, val: 0, src: "(被 mask 混淆, 服务端按同法还原)", line: "-" },
  { i: 1, val: 1, src: '"_dsf" in window → true', line: 7466 },
  { i: 2, val: 18, src: '(A << 4) | B —— 位域打包: (1<<4)|2', line: 6782-6805 },
  { i: 3, val: 1, src: '"_904b8011e322a5646dc408b4b2628575" in window → true', line: 6736 },
  { i: 4, val: 0, src: "检测通过/无异常", line: 6919 },
  { i: 5, val: 0, src: "同上", line: 6960 },
  { i: 6, val: 0, src: "同上", line: 7001 },
  { i: 7, val: 0, src: "同上", line: 7042 },
  { i: 8, val: 0, src: "同上", line: 7083 },
  { i: 9, val: 0, src: "同上", line: 7124 },
  { i: 10, val: 3, src: "环境采样数组 Array(5743) 中的采样值", line: 7150-7165 },
  { i: 11, val: 0, src: "检测通过/无异常", line: 7198 },
  { i: 12, val: 0, src: "同上", line: 7239 },
  { i: 13, val: 0, src: "同上", line: 7274 },
  { i: 14, val: 0, src: "同上", line: 7284 },
];

console.log("项  实测  期望  helper结果  来源");
console.log("─".repeat(96));
for (const e of evidence) {
  console.log(
    String(e.i).padStart(2) + "  " +
    String(e.val).padStart(3) + "  " +
    String(ENV_TABLE[e.i]).padStart(4) + "  " +
    String(ENV_TABLE[e.i] ^ e.val).padStart(9) + "  " +
    e.src.padEnd(50) + " @行" + e.line
  );
}

console.log("\n=== 位域打包细节 (项[2] = 18) ===");
console.log("  行6778: 对象[键 _904b8011...] = 1        ← 字段A = 1");
console.log("  行6782: 1 & 15 = 1                        ← 取低 4 位");
console.log("  行6786: 1 << 4 = 16                       ← 左移 4 位");
console.log("  行6803: 2 & 15 = 2                        ← 字段B = 2");
console.log("  行6805: 16 | 2 = 18                       ← 合并 = 0x12");
console.log("  行6808: 检测项[2] = 18");
console.log();
console.log("  → 18 = 0x12, 高4位=1, 低4位=2, 两个 4-bit 环境检测字段");

console.log("\n=== 验证: helper16 常量部分 ===");
const helper = [0x01, ENV_TABLE[0] ^ 0x8b];
for (let i = 1; i < 15; i++) helper.push(ENV_TABLE[i] ^ ENV_CHECKS[i]);
console.log("  mask=0x8b → " + Buffer.from(helper).toString("hex"));
console.log("  日志实际   → 01f8f9416767c9b583635e0744fa8415");
console.log("  匹配: " + (Buffer.from(helper).toString("hex") === "01f8f9416767c9b583635e0744fa8415" ? "PASS" : "FAIL"));

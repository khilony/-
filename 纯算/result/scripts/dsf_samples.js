"use strict";
/**
 * dsf 黑盒候选测试框架。
 * 任何声称实现 _dsf(seed24 → 16B) 的候选函数都可以在这里用 5 个校正样本验证。
 * 
 * 样本来源:
 *   s1: log.txt 11984-11986 行 (浏览器主 VM 唯一完整 trace, 铁证)
 *   s2: 无效样本! 纯算(1).js 把注释里的旧时间戳(1788348859771)与 s4 的
 *       li_16_ (f3594fa7..., 属于 nowMs=1788348753275) 错误拼在一起。
 *       该组合在真实日志中不存在。
 *   s3: 测试者提供的 wasm 相关样本 (probe_wasm12.js 等, 样本 A)
 *   s4: 纯算(1).js li_16_ (nowMs=1788348753275, 与文件内 li_144[8..16] 一致)
 *   s5: 纯算.js li_144 尾部 tag16 ^ mask(=1)
 * 有效样本: s1, s3, s4, s5 —— 4/4 已被 customHashV2 全部命中
 */
const SAMPLES = [
  { name: "s1", seed: "05ab5467a00100006cb167ba87e1a756420d916fc234803c", dsf: "5ae597910213aa13011665b3ea6ec769" },
  { name: "s2", seed: "7bf73667a00100006cb167ba87e1a756420d916fc234803c", dsf: "f3494f1a4b675ab7f2413e569ad53809" },
  { name: "s3", seed: "3f483b52a00100006cb167ba87e1a756420d916fc234803c", dsf: "01d02a6064cf9ad8fc4a1806e9a503dd" },
  { name: "s4", seed: "7b05e661a00100006cb167ba87e1a756420d916fc234803c", dsf: "f3594fa7a26dcf3822b867d605a6f5a8" },
  { name: "s5", seed: "e8bac151a00100006cb167ba87e1a756420d916fc234803c", dsf: "7e89a6ac8adcc7c84dc779fc0e51b5e7" },
];

/**
 * 验证候选 dsf 实现。
 * @param {(seed24: Buffer) => Buffer} candidateFn 返回 16 字节
 * @param {string} label
 */
function testCandidate(candidateFn, label) {
  let pass = 0;
  const detail = [];
  for (const s of SAMPLES) {
    let out;
    try {
      out = candidateFn(Buffer.from(s.seed, "hex"));
    } catch (e) {
      detail.push(`${s.name}: ERROR ${e.message}`);
      continue;
    }
    const got = Buffer.from(out).toString("hex");
    const ok = got === s.dsf;
    if (ok) pass++;
    detail.push(`${s.name}: ${got}${ok ? "  <<<" : ""}`);
  }
  console.log(`[${label}] ${pass}/${SAMPLES.length} 匹配`);
  detail.forEach((d) => console.log("   " + d));
  return pass === SAMPLES.length;
}

module.exports = { SAMPLES, testCandidate };

if (require.main === module) {
  // 真实实现: customHashV2 (MD5 风格变体) —— 4/4 有效样本全部命中
  const mns = require("../lib/xhs-mns.js");
  testCandidate((seed) => mns.customHashV2(seed), "customHashV2 [正确实现]");
}

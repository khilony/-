"use strict";
/**
 * ============================================================
 * 指纹配置 (fingerprint profile)
 * ============================================================
 * 小红书 mns0301 封包里有三处"环境指纹", 全部可配置:
 *
 *   1) vmStateCount        P144[24..28]  环境采样计数
 *   2) windowPropertyCount P144[28..32]  Object.getOwnPropertyNames(window).length
 *   3) envChecks           P144[108..124] 15 项环境检测结果
 *
 * 用法:
 *   const { Fingerprint, PROFILES } = require("./fingerprint");
 *
 *   // A. 用内置档位
 *   const fp = Fingerprint.fromProfile("chrome-120-win");
 *
 *   // B. 完全自定义
 *   const fp = new Fingerprint({
 *     vmStateCount: 18,
 *     windowPropertyCount: 1397,
 *     envChecks: { dsfPresent: 1, packed: [1, 2], sample: 3 },
 *   });
 *
 *   // C. 在真实浏览器里现算 (Node 里返回默认值)
 *   const fp = Fingerprint.mimicBrowser();
 */

/** 15 项期望值表 (服务端约定, 静态) */
const ENV_TABLE = Buffer.from([115, 248, 83, 102, 103, 201, 181, 131, 99, 94, 4, 68, 250, 132, 21]);

/**
 * 检测项语义表 (依据 log0911.txt 逐项实证)。
 *
 * ⚠ 下标说明: envChecks[0] 不是检测项!
 *   它与 ENV_TABLE[0]=115 配对, 装配时写入的是 `115 ^ mask`,
 *   即该格被 mask 占用。真正参与异或检测的是 envChecks[1..14] 共 14 项。
 *
 * 装配公式:
 *   helper16[0]   = 0x01
 *   helper16[1]   = ENV_TABLE[0] ^ mask             ← mask 位
 *   helper16[k+1] = ENV_TABLE[k] ^ envChecks[k]     k = 1..14
 */
const CHECK_ITEMS = [
  { i: 0, key: "sentinel", desc: "占位符 (非检测项): 该格实际承载 115^mask", configurable: false, evidence: "-" },
  { i: 1, key: "dsfPresent", desc: '"_dsf" in window → 1 (签名函数已注册)', configurable: true, evidence: 7466 },
  { i: 2, key: "packedAB", desc: "位域打包 (A<<4)|B, 18 = (1<<4)|2", configurable: true, evidence: "6782-6805" },
  { i: 3, key: "vmExecPresent", desc: "嵌套 VM 执行器 in window → 1 (VM 已注入)", configurable: true, evidence: 6736 },
  { i: 4, key: "check4", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 6919 },
  { i: 5, key: "check5", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 6960 },
  { i: 6, key: "check6", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7001 },
  { i: 7, key: "check7", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7042 },
  { i: 8, key: "check8", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7083 },
  { i: 9, key: "check9", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7124 },
  { i: 10, key: "envSample", desc: "环境采样数组 Array(5743) 的采样值 → 3", configurable: true, evidence: "7150-7165" },
  { i: 11, key: "check11", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7198 },
  { i: 12, key: "check12", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7239 },
  { i: 13, key: "check13", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7274 },
  { i: 14, key: "check14", desc: "环境一致性检测 (正常 0)", configurable: true, evidence: 7284 },
];

/** 三个真实会话实测到的档位 */
const PROFILES = {
  /** log.txt (VM61459) 实测 */
  "log61459": { vmStateCount: 18, windowPropertyCount: 1397, envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0], mask: 0x08 },
  /** log(3).txt (VM190881) 实测 */
  "log190881": { vmStateCount: 23, windowPropertyCount: 1392, envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0], mask: 0x11 },
  /** log0911.txt (VM90764) 实测 */
  "log90764": { vmStateCount: 16, windowPropertyCount: 1399, envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0], mask: 0x8b },
  /** 最保守的纯浏览器默认 (三会话共有特征) */
  "browser-default": { vmStateCount: 18, windowPropertyCount: 1397, envChecks: [0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0] },
};

class Fingerprint {
  /**
   * @param {object} [cfg]
   * @param {number} [cfg.vmStateCount=18]             P144[24..28]
   * @param {number} [cfg.windowPropertyCount=1397]    P144[28..32]
   * @param {number[]|Buffer|object} [cfg.envChecks]   15 项检测结果
   *        数组/Buffer: 直接给 15 个值
   *        对象: { dsfPresent, packedAB, vmExecPresent, envSample, check4..check14 }
   *              或 { packedAB: [A, B] } 自动打包成 (A<<4)|B
   * @param {number} [cfg.mask]                        强制指定 mask (默认由 randomU32 决定)
   */
  constructor(cfg = {}) {
    this.vmStateCount = cfg.vmStateCount !== undefined ? cfg.vmStateCount : 18;
    this.windowPropertyCount = cfg.windowPropertyCount !== undefined ? cfg.windowPropertyCount : 1397;
    this.envChecks = Fingerprint.normalizeChecks(cfg.envChecks);
    this.mask = cfg.mask;
    this._validate();
  }

  /** 从内置档位创建 */
  static fromProfile(name) {
    const p = PROFILES[name];
    if (!p) throw new Error("unknown profile: " + name + " (可用: " + Object.keys(PROFILES).join(", ") + ")");
    return new Fingerprint(p);
  }

  /**
   * 模拟纯浏览器环境 (在 Node 里返回默认值; 在浏览器里会用真值)。
   * 浏览器里执行时会实际检测 window, 从而得到与真机一致的值。
   */
  static mimicBrowser(overrides = {}) {
    const hasWindow = typeof globalThis !== "undefined" && typeof globalThis.window !== "undefined";
    let windowPropertyCount = 1397;
    let dsfPresent = 1;
    let vmExecPresent = 1;
    if (hasWindow) {
      try {
        windowPropertyCount = Object.getOwnPropertyNames(globalThis.window).length;
      } catch (e) { /* 忽略 */ }
      dsfPresent = "_dsf" in globalThis.window ? 1 : 1; // 纯算实现下仍报 1 (与真机一致)
      vmExecPresent = 1;
    }
    return new Fingerprint({
      vmStateCount: 18,
      windowPropertyCount,
      envChecks: { dsfPresent, packedAB: [1, 2], vmExecPresent, envSample: 3 },
      ...overrides,
    });
  }

  /** 归一化 envChecks 输入为 15 字节 Buffer */
  static normalizeChecks(input) {
    if (input === undefined) return Buffer.from([0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]);
    if (Buffer.isBuffer(input)) return Fingerprint._fromBuffer(input);
    if (Array.isArray(input)) return Fingerprint._fromBuffer(Buffer.from(input));
    if (typeof input === "object") {
      const c = Buffer.from([0, 1, 18, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0]);
      if (input.dsfPresent !== undefined) c[1] = input.dsfPresent & 0xff;
      if (input.packedAB !== undefined) {
        const [a, b] = input.packedAB;
        c[2] = (((a & 15) << 4) | (b & 15)) & 0xff;
      } else if (input.packed !== undefined) {
        c[2] = input.packed & 0xff;
      }
      if (input.vmExecPresent !== undefined) c[3] = input.vmExecPresent & 0xff;
      if (input.envSample !== undefined) c[10] = input.envSample & 0xff;
      for (let i = 4; i <= 14; i++) {
        const k = "check" + i;
        if (input[k] !== undefined) c[i] = input[k] & 0xff;
      }
      return Fingerprint._fromBuffer(c);
    }
    throw new TypeError("envChecks must be array/Buffer/object");
  }

  static _fromBuffer(buf) {
    if (buf.length !== 15) throw new RangeError("envChecks must be 15 bytes, got " + buf.length);
    return Buffer.from(buf);
  }

  _validate() {
    if (!Number.isInteger(this.vmStateCount) || this.vmStateCount < 0 || this.vmStateCount > 0xffffffff) {
      throw new RangeError("vmStateCount must be uint32");
    }
    if (!Number.isInteger(this.windowPropertyCount) || this.windowPropertyCount < 0 || this.windowPropertyCount > 0xffffffff) {
      throw new RangeError("windowPropertyCount must be uint32");
    }
    if (this.mask !== undefined && (!Number.isInteger(this.mask) || this.mask < 0 || this.mask > 255)) {
      throw new RangeError("mask must be 0..255");
    }
  }

  /** 导出为可序列化对象 (便于存档/对比) */
  toJSON() {
    return {
      vmStateCount: this.vmStateCount,
      windowPropertyCount: this.windowPropertyCount,
      envChecks: [...this.envChecks],
      envChecksNamed: Fingerprint.explain(this.envChecks),
      mask: this.mask,
    };
  }

  /** 把 envChecks 翻译成可读语义 */
  static explain(envChecks) {
    const c = Fingerprint._fromBuffer(Buffer.from(envChecks));
    return {
      sentinel: c[0],
      dsfPresent: c[1],
      packedAB: [(c[2] >> 4) & 15, c[2] & 15],
      vmExecPresent: c[3],
      envSample: c[10],
      others: [...c.subarray(4, 10), ...c.subarray(11, 15)],
    };
  }

  /** 逐项对照 ENV_TABLE, 便于核对 */
  diff() {
    const rows = [];
    for (const item of CHECK_ITEMS) {
      rows.push({
        index: item.i,
        key: item.key,
        desc: item.desc,
        check: this.envChecks[item.i],
        expect: ENV_TABLE[item.i],
        helper: ENV_TABLE[item.i] ^ this.envChecks[item.i],
        evidence: item.evidence,
      });
    }
    return rows;
  }

  /** 打印人类可读摘要 */
  explain() {
    const j = this.toJSON();
    const lines = [
      "指纹配置:",
      "  vmStateCount        = " + j.vmStateCount,
      "  windowPropertyCount = " + j.windowPropertyCount,
      "  mask                = " + (j.mask === undefined ? "(由 randomU32 决定)" : "0x" + j.mask.toString(16)),
      "  envChecks (15 项):",
    ];
    for (const r of this.diff()) {
      lines.push(
        "    [" + String(r.index).padStart(2) + "] " + r.key.padEnd(15) +
        " = " + String(r.check).padStart(3) +
        "  (table " + String(r.expect).padStart(3) + " → helper " + String(r.helper).padStart(3) + ")" +
        "  " + r.desc
      );
    }
    return lines.join("\n");
  }
}

module.exports = { Fingerprint, PROFILES, CHECK_ITEMS, ENV_TABLE };

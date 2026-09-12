"use strict";
/**
 * ============================================================
 * 小红书 Web 签名客户端 (mns0301)
 * ============================================================
 * 产出:
 *   x-s         mns0301_<192字符>        请求签名
 *   x-t         <13位毫秒时间戳>          与 x-s 同批生成
 *   x-s-common  <自定义base64 JSON>      设备/环境信息
 *   x-b3-traceid / x-xray-traceid        链路追踪
 *
 * 用法见同目录 DEMO_usage.js
 */
const crypto = require("node:crypto");
const mns = require("./xhs-mns.js");
const { Fingerprint, PROFILES } = require("./fingerprint.js");

/* ================= 工具 ================= */
const md5hex = (s) => crypto.createHash("md5").update(s, "utf8").digest("hex");
const rand32 = () => Math.floor(4294967295 * Math.random()) >>> 0;
const hex = (n) => crypto.randomBytes(n).toString("hex");

/* ================= x-s-common 载荷 ================= */
/**
 * x-s-common 的结构 (与 x-s 相互印证的环境信息块)。
 * 字段取值来自浏览器环境; 可按需覆盖。
 */
function buildXsCommonPayload(opts = {}) {
  const {
    s = 0, sVersion = "2.0.0",
    a1 = "", webId = "", webSessionId = "",
    x9 = 0, x10 = 0,
    platform = "mac", appId = "xhs-pc-web",
  } = opts;
  return {
    s, sVersion,
    x0: opts.x0 !== undefined ? opts.x0 : "1",
    x1: opts.x1 !== undefined ? opts.x1 : "4.3.1",
    x2: opts.x2 !== undefined ? opts.x2 : "Windows",
    x3: opts.x3 !== undefined ? opts.x3 : "xhs-pc-web",
    x4: opts.x4 !== undefined ? opts.x4 : "4.3.1",
    x5: a1,
    x6: opts.x6 !== undefined ? opts.x6 : "",
    x7: webId,
    x8: webSessionId,
    x9, x10,
    x11: opts.x11 !== undefined ? opts.x11 : "normal",
    x12: opts.x12 !== undefined ? opts.x12 : "",
    x13: platform,
    x14: appId,
  };
}

/* ================= 主客户端 ================= */
class XhsSigner {
  /**
   * @param {object} cfg
   * @param {string} cfg.a1                  浏览器 a1 cookie (52 字符)
   * @param {Fingerprint|object} [cfg.fingerprint] 指纹配置 (默认 browser-default)
   * @param {object} [cfg.defaults]          请求默认值 (pathname/body 之外的封包字段)
   * @param {string} [cfg.appId="xhs-pc-web"]
   * @param {string} [cfg.platform="mac"]
   * @param {number} [cfg.loadTsOffsetMs]     loadTs = nowMs - 该偏移 (默认随机 10~50s)
   */
  constructor(cfg) {
    if (!cfg || !cfg.a1) throw new Error("a1 is required (浏览器 a1 cookie 值)");
    this.a1 = cfg.a1;
    this.appId = cfg.appId || "xhs-pc-web";
    this.platform = cfg.platform || "mac";
    this.fp = cfg.fingerprint instanceof Fingerprint
      ? cfg.fingerprint
      : new Fingerprint(cfg.fingerprint || PROFILES["browser-default"]);
    this.defaults = cfg.defaults || {};
    this.loadTsOffsetMs = cfg.loadTsOffsetMs;
    this.counter = 0;
  }

  /**
   * 生成一次请求的运行时字段
   * 若显式给了 nowMs 但没给 loadTs, 则用确定性偏移 (保证可复现)
   */
  _runtimeFields(overrides = {}) {
    const explicitNow = overrides.nowMs !== undefined;
    const nowMs = explicitNow ? overrides.nowMs : Date.now();
    const randomUint32 = overrides.randomUint32 !== undefined ? overrides.randomUint32 : rand32();
    let loadTs;
    if (overrides.loadTs !== undefined) {
      loadTs = overrides.loadTs;
    } else if (explicitNow && overrides.randomUint32 !== undefined) {
      // 完全确定性模式: 固定偏移
      loadTs = nowMs - (this.loadTsOffsetMs !== undefined ? this.loadTsOffsetMs : 20000);
    } else if (this.loadTsOffsetMs !== undefined) {
      loadTs = nowMs - this.loadTsOffsetMs;
    } else {
      loadTs = nowMs - (10000 + Math.floor(40000 * Math.random()));
    }
    const vmStateCount = overrides.vmStateCount !== undefined
      ? overrides.vmStateCount : this.fp.vmStateCount;
    const windowPropertyCount = overrides.windowPropertyCount !== undefined
      ? overrides.windowPropertyCount : this.fp.windowPropertyCount;
    const envChecks = overrides.envChecks !== undefined
      ? Fingerprint.normalizeChecks(overrides.envChecks) : this.fp.envChecks;
    const mask = overrides.mask !== undefined
      ? overrides.mask : this.fp.mask;
    return { nowMs, randomUint32, loadTs, vmStateCount, windowPropertyCount, envChecks, mask };
  }

  /**
   * 签名一个请求。
   * @param {object} req
   * @param {string} req.pathname       例如 "/api/sns/web/v1/homefeed"
   * @param {object} [req.body]         POST body (对象; 会 JSON.stringify)
   * @param {string} [req.source]       直接给 source 字符串 (优先于 pathname+body)
   * @param {number} [req.nowMs]        指定时间戳
   * @param {number} [req.randomUint32] 指定随机数 (固定签名可复现)
   * @param {object} [req.overrides]    覆盖指纹字段
   * @returns {{xs:string, xt:string, mask:number, packet:string, nowMs:number, ...}}
   */
  sign(req) {
    const { pathname, body, source } = req;
    const rt = this._runtimeFields(req);
    const packet = mns.buildPacket({
      pathname,
      body,
      source,
      a1: req.a1 || this.a1,
      appId: req.appId || this.appId,
      randomUint32: rt.randomUint32,
      nowMs: rt.nowMs,
      loadTs: rt.loadTs,
      vmStateCount: rt.vmStateCount,
      windowPropertyCount: rt.windowPropertyCount,
      envChecks: rt.envChecks,
      mask: rt.mask,
      ...this.defaults,
      ...(req.packetOptions || {}),
    });
    const xs = mns.generateXS({ packet });
    this.counter++;
    return {
      xs,                                  // x-s 请求头
      xt: String(rt.nowMs),                // x-t 请求头
      mask: packet[4],                     // 本次 mask (调试用)
      packet: packet.toString("hex"),      // P144 明文 (调试用)
      nowMs: rt.nowMs,
      randomUint32: rt.randomUint32 & 0xffffffff,
    };
  }

  /** 只要 x-s 字符串 */
  signXS(req) { return this.sign(req).xs; }

  /** 只要 x-t 字符串 */
  signXT(nowMs) { return String(nowMs !== undefined ? nowMs : Date.now()); }

  /**
   * x-s-common 请求头。
   * @param {object} [env] 环境字段覆盖 (webId/webSessionId/a1/...)
   */
  signXsCommon(env = {}) {
    const payload = buildXsCommonPayload({
      a1: env.a1 || this.a1,
      appId: this.appId,
      platform: this.platform,
      s: env.s !== undefined ? env.s : 0,
      sVersion: env.sVersion || "2.0.0",
      webId: env.webId || "",
      webSessionId: env.webSessionId || "",
      x9: env.x9 !== undefined ? env.x9 : this.fp.windowPropertyCount,
      x10: env.x10 !== undefined ? env.x10 : 0,
      ...env,
    });
    return mns.customBase64Encode(Buffer.from(JSON.stringify(payload), "utf8"));
  }

  /** 生成一组完整的请求头 */
  headers(req, env = {}) {
    const s = this.sign(req);
    return {
      "x-s": s.xs,
      "x-t": s.xt,
      "x-s-common": this.signXsCommon(env),
      "x-b3-traceid": hex(16),
      "x-xray-traceid": hex(20),
      _debug: { mask: s.mask, packet: s.packet },
    };
  }
}

module.exports = { XhsSigner, buildXsCommonPayload };

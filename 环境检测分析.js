/**
 * decode.js 环境检测点分析
 * 
 * 分析 VM 字节码中的各种浏览器环境检测点
 * 用于完善 text.js 中的 mock 环境
 */
const fs = require("fs");
const path = require("path");

// 读取已提取的全部字符串
const strContent = fs.readFileSync(path.join(__dirname, "vm_strings.txt"), "utf-8");
const strings = [];
strContent.split("\n").forEach(line => {
  // 格式: [0]: "content"
  // line格式示例: [0]: ""  或 [1]: "@\u2558AA..."
  // JSON.parse 可以处理带引号的字符串
  const m = line.match(/^\[\d+\]:\s*/);
  if (m) {
    const valStr = line.substring(m[0].length);
    try {
      const val = JSON.parse(valStr);
      strings.push(val);
    } catch(e) {
      // 如果解析失败，直接存原始字符串
      if (valStr.startsWith('"') && valStr.endsWith('"')) {
        strings.push(valStr.slice(1, -1));
      } else {
        strings.push(valStr);
      }
    }
  }
});
console.log(`读取 ${strings.length} 个字符串`);

const out = [];
out.push("// ===== 小红书 VM 环境检测点分析 =====\n");
out.push(`// 总字符串数: ${strings.length}\n`);

// ===== 检测类别 =====
const categories = {
  "平台/浏览器检测": [
    "platform", "MacIntel", "Win32", "Win64", "Linux x86_64",
    "userAgent", "appVersion", "appName", "product", "vendor",
    "opera", "chrome", "safari", "firefox", "edge", "trident",
    "iPhone", "iPad", "Android", "linux", "macOS"
  ],
  "硬件指纹": [
    "hardwareConcurrency", "deviceMemory", "width", "height",
    "pixelDepth", "colorDepth", "availWidth", "availHeight",
    "outerWidth", "innerWidth", "outerHeight", "innerHeight"
  ],
  "网络/连接": [
    "effectiveType", "downlink", "rtt", "onLine", "saveData",
    "performance", "timeOrigin", "navigation", "timing",
    "connection", "downlinkMax"
  ],
  "Cookie/存储": [
    "cookie", "localStorage", "sessionStorage", "Storage",
    "getItem", "setItem", "removeItem", "IndexedDB"
  ],
  "自动化工具检测": [
    "webdriver", "selenium", "cdc_", "phantom", "headless",
    "__webdriver", "__selenium", "__fxdriver", "__driver_evaluate",
    "callSelenium", "__lastWatir", "webdriver-active",
    "Chrome", "window.chrome"
  ],
  "DOM环境": [
    "document", "window", "globalThis", "self", "top", "parent",
    "location", "hostname", "host", "href", "origin", "protocol",
    "addEventListener", "removeEventListener",
    "documentElement", "body", "referrer", "domain",
    "createElement", "getElementById", "querySelector", "querySelectorAll"
  ],
  "Canvas/WebGL": [
    "canvas", "getContext", "toDataURL", "CanvasRenderingContext2D",
    "webgl", "WebGLRenderingContext", "getParameter", "getExtension",
    "WEBGL_debug_renderer_info", "UNMASKED_VENDOR_WEBGL", "UNMASKED_RENDERER_WEBGL"
  ],
  "鼠标/键盘事件": [
    "mousemove", "mouseenter", "mousedown", "mouseup", "click", "dblclick",
    "keydown", "keyup", "keypress", "scroll", "touchstart", "touchend",
    "clientX", "clientY", "pageX", "pageY", "screenX", "screenY",
    "mouse", "key", "touch", "wheel", "deltaY", "buttons"
  ],
  "JavaScript环境": [
    "eval", "Function", "constructor", "__proto__", "prototype",
    "Proxy", "Reflect", "Symbol", "Promise", "MessageChannel",
    "TextEncoder", "Uint8Array", "ArrayBuffer", "DataView",
    "fromCharCode", "charCodeAt", "fromCodePoint"
  ],
  "加密/签名": [
    "mnsv", "XYS", "sign", "token", "secret", "nonce",
    "encrypt", "decrypt", "cipher", "hash", "digest", "HMAC",
    "md5", "MD5", "sha1", "sha256", "SHA", "RSA", "AES",
    "x0", "x1", "x2", "x3", "x4", "x-s", "x-t",
    "mns0101", "mns0201", "_bd", "getData", "getMini"
  ],
  "WebDriver特有": [
    "__webdriver_script", "_Selenium_IDE_Recorder",
    "getOwnPropertyDescriptor", "getOwnPropertyNames",
    "defineProperty", "__webdriverFunc", "mc_",
    "plasmo", "extension", "isInstalled"
  ],
  "事件/行为采集": [
    "unloads_record", "kbconf", "visibilitychange", "pagehide",
    "beforeunload", "focus", "blur", "resize",
    "timeStamp", "performance", "now()",
    "unload", "pageshow", "hidden", "hasFocus",
    "keys", "values", "entries", "reduce",
    "filter", "map", "forEach", "slice", "length"
  ],
};

// 搜索所有检测点
for (const [category, terms] of Object.entries(categories)) {
  let catResults = [];
  const seen = new Set();
  
  for (let i = 0; i < strings.length; i++) {
    for (const term of terms) {
      if (strings[i] && strings[i].toLowerCase && 
          strings[i].toLowerCase().includes(term.toLowerCase())) {
        const key = `${i}_${term}`;
        if (!seen.has(key)) {
          seen.add(key);
          catResults.push({ idx: i, term, value: strings[i] });
        }
        break;
      }
    }
  }
  
  if (catResults.length > 0) {
    out.push(`\n// === ${category} (${catResults.length}项) ===`);
    catResults.slice(0, 15).forEach(r => {
      const s = r.value.length > 100 ? r.value.substring(0, 100) + "..." : r.value;
      out.push(`// [${r.idx}] "${r.term}": ${JSON.stringify(s)}`);
    });
  }
}

// 签名相关详细搜索
out.push("\n\n// === 签名核心字符串 ===\n");
["mnsv","x0","x1","x2","x3","x4","XYS","_bd","mns0101","mns0201","getData","getMini","_dsf","_dsn","set","nop","fpv3"].forEach(kw => {
  strings.forEach((s, i) => {
    if (s && s.toLowerCase && s.toLowerCase().includes(kw.toLowerCase())) {
      const display = s.length > 100 ? s.substring(0, 100) + "..." : s;
      out.push(`// [${i}] "${kw}": ${JSON.stringify(display)}`);
    }
  });
});

// 环境 mock 建议
out.push("\n\n// ===== 环境 Mock 建议 =====\n");
out.push("// 根据检测点分析，text.js 需要补充以下 mock：\n");
out.push("// 1. WebGL: WebGLRenderingContext.prototype.getParameter / getExtension");
out.push("// 2. Canvas: CanvasRenderingContext2D.prototype.measureText / fillText");
out.push("// 3. chrome.runtime / chrome.app 相关属性");
out.push("// 4. navigator.plugins (真实数组)");
out.push("// 5. navigator.userAgentData (brands/mobile/platform)");
out.push("// 6. screen.orientation (angle/type)");
out.push("// 7. performance.timeOrigin (固定时间戳)");
out.push("// 8. localStorage.getItem('kbconf') = JSON array of CSS selectors");
out.push("// 9. document.evaluate (XPathResult)");
out.push("// 10. MouseEvent.prototype.movementX/movementY");
out.push("// 11. HTMLBodyElement.prototype.appendChild");
out.push("// 12. navigator.connection (NetworkInformation)");

fs.writeFileSync(path.join(__dirname, "环境检测分析.txt"), out.join("\n"), "utf-8");
console.log(`\n分析完成！输出: 环境检测分析.txt (${out.length} 行)`);
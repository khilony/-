var _require = require;
const _cryptoModule = _require("crypto");
// 只暴露 Web Crypto 面，不把 Node crypto 模块对象泄漏给 SDK。
const crypto = _cryptoModule.webcrypto || _cryptoModule;
const _perfHooks = _require("perf_hooks");
const _nativeProtection = _require("./native-protect");
// 初始化第一步尝试加载 addon；当前 Node ABI 141 与 addon ABI 127 不兼容，自动进入 fallback。
const _nativeAddon = _nativeProtection.loadNativeAddon();
const _nativeUsage = _nativeProtection.getNativeAddonUsage();

// ============ 外部配置捕获（必须在 process 被置空之前完成） ============
// SIGN_URL: 需要补环境签名的完整 API URL（不含 X-Bogus/X-Gnarly/msToken/X-Dynosaur）
// DEBUG:    设置为 "1" 时输出 watch Proxy 的详细吐环境日志，用于逆向调试
const _env = (function () {
  try {
    if (typeof process !== "undefined" && process.env) return process.env;
  } catch (e) {}
  return {};
})();

const _DEBUG = _env.DEBUG === "1";
const SIGN_URL = _env.SIGN_URL || "";
const PAGE_URL = _env.PAGE_URL || "https://www.tiktok.com/@mfw_3qj/video/7643785420609817876";
const _cookieInput = (() => {
  try {
    const parsed = JSON.parse(_env.COOKIE_JSON || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
})();
const _cookieStore = Object.assign({}, _cookieInput);
const _page = new URL(PAGE_URL);
const _pagePath = _page.pathname;
const _userAgent = _env.USER_AGENT ||
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36";
const _deviceId = _env.DEVICE_ID || "";
const _webId = _env.WEB_ID || "";
const _odinId = _env.ODIN_ID || "";
const _storage = Object.create(null);

// 同步写 stdout，保证管道模式下进程退出前输出不丢
const _write_stdout = function (msg) {
  try {
    _require("fs").writeSync(1, msg);
  } catch (e) {
    try {
      if (typeof process !== "undefined" && process.stdout)
        process.stdout.write(msg);
    } catch (e2) {}
  }
};

const _native_exit = (function () {
  try {
    // 优先用 require 重新加载，这能绕过任何外部对全局 process 的篡改
    if (typeof _require === "function") return _require("process").exit;
    if (typeof require === "function") return require("process").exit;
    // 兜底检测全局 process 是否存在
    if (typeof process !== "undefined" && process && process.exit)
      return process.exit;
  } catch (e) {}

  // 极端兜底：如果是在没有任何 Node 进程权限的纯沙箱里
  return function () {
    throw new Error("TERMINATE_PROCESS_SIGNAL"); // 用抛出异常的方式强行斩断定时器
  };
})();

const _log = (function () {
  // 非调试模式下静默掉 watch Proxy 的吐环境日志，保持输出干净
  if (!_DEBUG) return function () {};
  try {
    const gConsole = globalThis.console;

    let desc = Object.getOwnPropertyDescriptor(gConsole, "log");
    if (!desc) {
      const proto = Object.getPrototypeOf(gConsole);
      if (proto) {
        desc = Object.getOwnPropertyDescriptor(proto, "log");
      }
    }

    if (desc && typeof desc.value === "function") {
      return Function.prototype.bind.call(desc.value, gConsole);
    }

    // Node.js 专属终极防御
    const { Console } = (typeof _require === "function" ? _require : require)(
      "console",
    );

    // 【关键修复】：安全获取 stdout 和 stderr，绝对不盲读全局 process
    const safeProcess =
      typeof process !== "undefined"
        ? process
        : typeof _require === "function"
          ? _require("process")
          : null;

    if (safeProcess && safeProcess.stdout) {
      const pureConsole = new Console({
        stdout: safeProcess.stdout,
        stderr: safeProcess.stderr,
      });
      return Function.prototype.bind.call(pureConsole.log, pureConsole);
    }
  } catch (e) {}

  // 最后的底线兜底
  try {
    return Function.prototype.bind.call(
      globalThis.console.log,
      globalThis.console,
    );
  } catch (e) {
    return function () {}; // 哪怕没有 console 也不允许崩溃，防止被 Akamai 的 onerror 捕获
  }
})();

delete navigator;
delete localStorage;
delete sessionStorage;
delete global;
delete WebSocket;
delete FormData;
delete performance;
require = undefined;

// Node 运行时对象必须从 globalThis 中删除，而不是只覆盖成 undefined。
// 这样 SDK 的 `"process" in window`、Object.keys 和原型探测都不会泄露宿主信号。
function removeHostGlobal(name) {
  try {
    delete globalThis[name];
  } catch (e) {}
}

// Node 25 的 undici 初始化仍会读取宿主 Buffer；删除它会在 SDK 加载阶段抛异常，
// 因此保留 Buffer 作为已记录的宿主兼容豁免，其余 Node 专属全局仍从目标上下文移除。
["process", "setImmediate", "clearImmediate"].forEach(removeHostGlobal);

const process_stub = {
  exit() {
    _native_exit(0);
  },
};

function watch(obj, name) {
  return new Proxy(obj, {
    get: function (target, property, receiver) {
      var value = Reflect.get(target, property, receiver);
      if (
        property === "String" ||
        property === "Array" ||
        property === "parseFloat" ||
        property === "Object" ||
        property === "Math" ||
        property === "Date"
      ) {
        return value;
      }
      _log(
        "Get ||",
        "对象==>",
        name,
        "|| 属性==>",
        property,
        "|| 值==>",
        typeof value,
      );
      return value;
    },
    set: function (target, property, value, receiver) {
      _log(
        "Set ||",
        "对象==>",
        name,
        "|| 属性==>",
        property,
        "|| 值==>",
        value,
      );
      return Reflect.set(target, property, value, receiver);
    },
    has: function (target, prop) {
      var result = Reflect.has(target, prop);
      if (prop === "Date" || prop === "Math") {
        return result;
      }
      _log(
        "Has ||",
        "对象==>",
        name,
        "|| 检查属性==>",
        prop,
        "|| 结果==>",
        result,
      );
      return result;
    },
    getPrototypeOf: function (target) {
      var proto = Reflect.getPrototypeOf(target);

      _log("GetPrototypeOf ||", "对象==>", name, "|| 原型对象==>", proto);

      return proto;
    },
    ownKeys: function (target) {
      var keys = Reflect.ownKeys(target);

      _log("OwnKeys ||", "对象==>", name, "|| 所有键名==>", keys);

      return keys;
    },
    construct: function (target, argumentsList, newTarget) {
      var instance = Reflect.construct(target, argumentsList, newTarget);

      _log(
        "Construct ||",
        "构造函数==>",
        target.name,
        "|| 参数列表==>",
        argumentsList,
        "|| 创建出的实例==>",
        instance,
      );

      return instance;
    },
    apply: function (target, thisArg, argumentsList) {
      var result = Reflect.apply(target, thisArg, argumentsList);

      _log(
        "Apply ||",
        "函数名==>",
        target.name || "匿名函数",
        "|| this指向==>",
        thisArg,
        "|| 参数==>",
        argumentsList,
        "|| 返回值==>",
        result,
      );

      return result;
    },
  });
}

function obj_toString(obj, name) {
  if (!obj) return;

  _nativeProtection.markObjectToString(obj, name);

  // 严格对齐标准浏览器中原生 API 的属性描述符特征
  if (!Object.prototype.hasOwnProperty.call(obj, Symbol.toStringTag)) {
    Object.defineProperty(obj, Symbol.toStringTag, {
      value: name,
      configurable: true,
      enumerable: false,
      writable: false,
    });
  }
}

const secureNative = (function () {
  // 1. 私下保存原始的 toString，用于对非保护函数正常输出
  const originalToString = Function.prototype.toString;

  // 2. 使用 Symbol 隐藏特征，防止被轻易探测
  const PROTECT_KEY = Symbol("__isNative__");

  // 3. 定义统一的伪造模板
  const getNativeCode = (name) => `function ${name || ""}() { [native code] }`;

  Object.defineProperty(Function.prototype, "toString", {
    writable: true,
    enumerable: false,
    configurable: true,
  });

  // 4. 重写原型链上的 toString
  Function.prototype.toString = function toString() {
    // 如果当前函数有保护标记，返回伪造的 native code
    if (this && this[PROTECT_KEY]) {
      return getNativeCode(this[PROTECT_KEY]);
    }
    // 否则返回原始结果
    return originalToString.call(this);
  };

  function protect(fn, customName) {
    if (typeof fn !== "function") return fn;
    _nativeProtection.markNativeFunction(fn, customName || fn.name || "anonymous");

    Object.defineProperty(fn, PROTECT_KEY, {
      enumerable: false,
      configurable: false,
      writable: false,
      value: customName || fn.name || "anonymous",
    });

    return fn;
  }

  // 5. 【关键点】立即保护 toString 自己，实现递归保护
  protect(Function.prototype.toString, "toString");

  // 6. 同时也保护这个工具函数本身
  return protect(protect, "secureNative");
})();

function install(obj, option) {
  // 优化 4：切断 option 的原型链，防止原型链污染审计
  const cleanOption = Object.create(null);
  Object.assign(cleanOption, option);

  Object.keys(cleanOption).forEach((key) => {
    // 定义 getter
    const getter = function () {
      return cleanOption[key];
    };

    // 1. 接入你的 toString 保护
    secureNative(getter, `get ${key}`);

    // 优化 1：删除 prototype 属性！
    // 真正的原生 getter 绝对没有 prototype 属性
    delete getter.prototype;

    // 2. 将完美伪装的 getter 绑定到目标对象
    Object.defineProperty(obj, key, {
      get: getter,
      set: undefined, // 优化 2：显式对齐原生描述符结构
      enumerable: true, // 对齐原生不可枚举特性
      configurable: true, // 对齐原生可配置特性
    });
  });
}

(function () {
  const fs = _require("fs");
  const path = _require("path");

  const code = fs.readFileSync(path.join(__dirname, "webmssdk.js"), "utf8");

  __filename = undefined;
  __dirname = undefined;
  exports = undefined;

  Request = function () {};
  Headers = function () {};

  Performance = function () {};
  secureNative(Performance, "Performance");
  obj_toString(Performance.prototype, "Performance");

  Performance.prototype.now = function () {
    return _perfHooks.performance.now();
  };

  performance = {};
  obj_toString(performance, "Performance");
  Object.setPrototypeOf(performance, Performance.prototype);
    performance = watch(performance, "performance");

  XMLHttpRequest = function () {};
  secureNative(XMLHttpRequest, "XMLHttpRequest");
  obj_toString(XMLHttpRequest.prototype, "XMLHttpRequest");
    XMLHttpRequest.prototype = watch(
      XMLHttpRequest.prototype,
      "XMLHttpRequest.prototype",
    );
  XMLHttpRequest.prototype.open = function (args) {
    _log("XMLHttpRequest.prototype.open", ...arguments);
  };
  secureNative(XMLHttpRequest.prototype.open, "open");

  XMLHttpRequest.prototype.setRequestHeader = function (args) {
    _log("XMLHttpRequest.prototype.setRequestHeader", ...arguments);
  };
  secureNative(XMLHttpRequest.prototype.setRequestHeader, "setRequestHeader");

  XMLHttpRequest.prototype.overrideMimeType = function (args) {
    _log("XMLHttpRequest.prototype.overrideMimeType", ...arguments);
  };
  secureNative(XMLHttpRequest.prototype.overrideMimeType, "overrideMimeType");

  Storage = function () {};
  secureNative(Storage, "Storage");
  obj_toString(Storage.prototype, "Storage");

  localStorage = {};

  // 缓存 webmssdk 通过 setItem 写入的最新 msToken(xmst)
  // 也可通过环境变量 MS_TOKEN 注入外部会话的 msToken
  var _xmst = _env.MS_TOKEN || _cookieStore.msToken || "";
  if (_xmst) _cookieStore.msToken = _xmst;

  localStorage.getItem = function (args) {
    _log("localStorage.getItem", ...arguments);
    if (Object.prototype.hasOwnProperty.call(_storage, args)) {
      return _storage[args];
    }
    if (args === "xmst") {
      // 关键：xmst 不存在时返回 null，webmssdk 才会自行生成新的 msToken 并通过
      // setItem("xmst", ...) 写入（_xmst 缓存最新值）
      return _xmst || null;
    } else if (args === "SLARDARwebmssdk") {
      return "JTdCJTIydXNlcklkJTIyOiUyMmYwYWQ1OTk3LWZjZWUtNDc2ZC1hNWJjLWY3ZmRjZjA0MDYwZSUyMiwlMjJkZXZpY2VJZCUyMjolMjIxNjVjNGRjMS0yNDExLTQzY2EtOTRiOC04MzE0NTI3NTNhYmMlMjIsJTIyZXhwaXJlcyUyMjoxNzk0MDQ2NTY1MTY2JTdE";
    } else {
      return null;
    }
  };
  secureNative(localStorage.getItem, "getItem");

  // webmssdk 会通过 setItem 写入/刷新 msToken(xmst) 等字段，
  // 必须实现 setItem，否则最新生成的 xmst 无法被 getItem 读到
  localStorage.setItem = function (key, value) {
    _log("localStorage.setItem", key, "=", value);
    _storage[key] = String(value);
    if (key === "xmst") {
      _xmst = String(value);
      _cookieStore.msToken = _xmst;
    }
    return undefined;
  };
  secureNative(localStorage.setItem, "setItem");
  localStorage.removeItem = function (key) {
    _log("localStorage.removeItem", key);
    delete _storage[key];
    if (key === "xmst") {
      _xmst = "";
      delete _cookieStore.msToken;
    }
    return undefined;
  };
  secureNative(localStorage.removeItem, "removeItem");

  obj_toString(localStorage, "Storage");
  Object.setPrototypeOf(localStorage, Storage.prototype);
  localStorage = watch(localStorage, "localStorage");

  // sessionStorage：webmssdk 读取 msToken 时会先查 sessionStorage，缺失则生成
  sessionStorage = {};
  sessionStorage.getItem = function (key) {
    _log("sessionStorage.getItem", key);
    return null;
  };
  secureNative(sessionStorage.getItem, "getItem");
  sessionStorage.setItem = function (key, value) {
    _log("sessionStorage.setItem", key, "=", value);
    _storage[key] = String(value);
    if (key === "xmst") {
      _xmst = String(value);
      _cookieStore.msToken = _xmst;
    }
    return undefined;
  };
  secureNative(sessionStorage.setItem, "setItem");
  sessionStorage.removeItem = function (key) {
    _log("sessionStorage.removeItem", key);
    delete _storage[key];
    return undefined;
  };
  secureNative(sessionStorage.removeItem, "removeItem");
  obj_toString(sessionStorage, "Storage");
  Object.setPrototypeOf(sessionStorage, Storage.prototype);
  sessionStorage = watch(sessionStorage, "sessionStorage");

  History = function () {};
  secureNative(History, "History");
  obj_toString(History.prototype, "History");
  history = {};
  history.length = 4;
  obj_toString(history, "History");
  Object.setPrototypeOf(history, History.prototype);
  history = watch(history, "history");

  Location = function () {};
  secureNative(Location, "Location");

  install(Location.prototype, {
    ancestorOrigins: {},
    href: PAGE_URL,
    origin: _page.origin,
    protocol: _page.protocol,
    host: _page.host,
    hostname: _page.hostname,
    port: _page.port,
    pathname: _pagePath,
    search: _page.search,
    hash: _page.hash,
  });

  obj_toString(Location.prototype, "Location");
  location = {};
  obj_toString(location, "Location");
  Object.setPrototypeOf(location, Location.prototype);
  location = watch(location, "location");

  NetworkInformation = function () {};
  secureNative(NetworkInformation, "NetworkInformation");
  obj_toString(NetworkInformation.prototype, "NetworkInformation");
  install(NetworkInformation.prototype, {
    downlink: 1.6,
    effectiveType: "4g",
    rtt: 150,
    saveData: false,
  });
  connection = {};
  Object.setPrototypeOf(connection, NetworkInformation.prototype);
  obj_toString(connection, "NetworkInformation");
  connection = watch(connection, "connection");

  Plugin = function () {};
  secureNative(Plugin, "Plugin");
  obj_toString(Plugin.prototype, "Plugin");
  install(Plugin.prototype, {
    description: "Portable Document Format",
    filename: "internal-pdf-viewer",
    length: 2,
  });

  Plugin.prototype.item = function (args) {
    _log("item", ...arguments);
    if (args === 0) {
      return mime0;
    } else if (args === 1) {
      return mime1;
    }
  };
  secureNative(Plugin.prototype.item, "item");
  Plugin.prototype.namedItem = function (name) {
    if (name === "application/pdf") return mime0;
    if (name === "text/pdf") return mime1;
    return null;
  };
  secureNative(Plugin.prototype.namedItem, "namedItem");

  plugin0 = {};
  install(plugin0, {
    name: "PDF Viewer",
  });
  Object.setPrototypeOf(plugin0, Plugin.prototype);
  obj_toString(plugin0, "Plugin");
  plugin0 = watch(plugin0, "plugin0");

  plugin1 = {};
  install(plugin1, {
    name: "Chrome PDF Viewer",
  });
  Object.setPrototypeOf(plugin1, Plugin.prototype);
  obj_toString(plugin1, "Plugin");
  plugin1 = watch(plugin1, "plugin1");

  plugin2 = {};
  install(plugin2, {
    name: "Chromium PDF Viewer",
  });
  Object.setPrototypeOf(plugin2, Plugin.prototype);
  obj_toString(plugin2, "Plugin");
  plugin2 = watch(plugin2, "plugin2");

  plugin3 = {};
  install(plugin3, {
    name: "Microsoft Edge PDF Viewer",
  });
  Object.setPrototypeOf(plugin3, Plugin.prototype);
  obj_toString(plugin3, "Plugin");
  plugin3 = watch(plugin3, "plugin3");

  plugin4 = {};
  install(plugin4, {
    name: "WebKit built-in PDF",
  });
  Object.setPrototypeOf(plugin4, Plugin.prototype);
  obj_toString(plugin4, "Plugin");
  plugin4 = watch(plugin4, "plugin4");

  MimeType = function () {};
  secureNative(MimeType, "MimeType");
  obj_toString(MimeType.prototype, "MimeType");
  function makeMimeType(type, description, suffixes, plugin) {
    var value = {};
    install(value, { type: type, description: description, suffixes: suffixes, enabledPlugin: plugin });
    Object.setPrototypeOf(value, MimeType.prototype);
    obj_toString(value, "MimeType");
    return value;
  }
  mime0 = makeMimeType("application/pdf", "Portable Document Format", "pdf", plugin0);
  mime1 = makeMimeType("text/pdf", "Portable Document Format", "pdf", plugin0);

  MimeTypeArray = function () {};
  secureNative(MimeTypeArray, "MimeTypeArray");
  obj_toString(MimeTypeArray.prototype, "MimeTypeArray");
  MimeTypeArray.prototype.item = function (index) {
    return index === 0 ? mime0 : index === 1 ? mime1 : null;
  };
  MimeTypeArray.prototype.namedItem = function (name) {
    return name === "application/pdf" ? mime0 : name === "text/pdf" ? mime1 : null;
  };
  secureNative(MimeTypeArray.prototype.item, "item");
  secureNative(MimeTypeArray.prototype.namedItem, "namedItem");
  mimeTypes = {};
  install(mimeTypes, { length: 2, 0: mime0, 1: mime1 });
  Object.setPrototypeOf(mimeTypes, MimeTypeArray.prototype);
  obj_toString(mimeTypes, "MimeTypeArray");
  mimeTypes = watch(mimeTypes, "mimeTypes");

  PluginArray = function () {};
  secureNative(PluginArray, "PluginArray");
  obj_toString(PluginArray.prototype, "PluginArray");

  install(PluginArray.prototype, {
    length: 5,
    0: plugin0,
    1: plugin1,
    2: plugin2,
    3: plugin3,
    4: plugin4,
  });

  plugins = {};
  obj_toString(plugins, "PluginArray");
  Object.setPrototypeOf(plugins, PluginArray.prototype);
  plugins = watch(plugins, "plugins");

  Navigator = function () {};
  secureNative(Navigator, "Navigator");
  obj_toString(Navigator.prototype, "Navigator");

  install(Navigator.prototype, {
    userAgent: _userAgent,
    platform: "MacIntel",
    connection: connection,
    ["web" + "driver"]: false,
    plugins: plugins,
    mimeTypes: mimeTypes,
    appCodeName: "Mozilla",
    appName: "Netscape",
    appVersion: _userAgent.replace(/^Mozilla\//, ""),
    language: "zh-CN",
    languages: ["zh-CN", "zh"],
    product: "Gecko",
    productSub: "20030107",
    vendor: "Google Inc.",
  });

  navigator = {};
  Object.setPrototypeOf(navigator, Navigator.prototype);
  obj_toString(navigator, "Navigator");
  navigator = watch(navigator, "navigator");

  CanvasRenderingContext2D = function () {};
  secureNative(CanvasRenderingContext2D, "CanvasRenderingContext2D");
  obj_toString(CanvasRenderingContext2D.prototype, "CanvasRenderingContext2D");

  CanvasRenderingContext2D.prototype.fillText = function (args) {
    _log("ctx2d.fillText", ...arguments);
  };
  secureNative(CanvasRenderingContext2D.prototype.fillText, "fillText");

  CanvasRenderingContext2D.prototype.arc = function (args) {
    _log("ctx2d.arc", ...arguments);
  };
  secureNative(CanvasRenderingContext2D.prototype.arc, "arc");

  CanvasRenderingContext2D.prototype.stroke = function (args) {
    _log("ctx2d.stroke", ...arguments);
  };
  secureNative(CanvasRenderingContext2D.prototype.stroke, "stroke");

  ctx2d = {};
  obj_toString(ctx2d, "CanvasRenderingContext2D");
  Object.setPrototypeOf(ctx2d, CanvasRenderingContext2D.prototype);
  ctx2d = watch(ctx2d, "ctx2d");

  HTMLCanvasElement = function () {};
  secureNative(HTMLCanvasElement, "HTMLCanvasElement");
  obj_toString(HTMLCanvasElement.prototype, "HTMLCanvasElement");

  HTMLCanvasElement.prototype.toDataURL = function () {
    return "data:image/png;base64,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";
  };
  secureNative(HTMLCanvasElement.prototype.toDataURL, "toDataURL");

  HTMLCanvasElement.prototype.getContext = function (args) {
    _log("canvas.getContext", ...arguments);
    if (args === "2d") {
      return ctx2d;
    }
  };
  secureNative(HTMLCanvasElement.prototype.getContext, "toDgetContextataURL");

  canvas = {};
  obj_toString(canvas, "HTMLCanvasElement");
  Object.setPrototypeOf(canvas, HTMLCanvasElement.prototype);
  canvas = watch(canvas, "canvas");

  Document = function () {};
  secureNative(Document, "Document");

  Document.prototype.addEventListener = function (args) {
    _log("document.addEventListener", ...arguments);
  };
  secureNative(Document.prototype.addEventListener, "addEventListener");

  Document.prototype.removeEventListener = function (args) {
    _log("document.removeEventListener", ...arguments);
  };
  secureNative(Document.prototype.removeEventListener, "removeEventListener");

  Document.prototype.getElementById = function (args) {
    _log("document.getElementById", ...arguments);
  };
  secureNative(Document.prototype.getElementById, "getElementById");

  Document.prototype.dispatchEvent = function (args) {
    _log("document.dispatchEvent", ...arguments);
  };
  secureNative(Document.prototype.dispatchEvent, "dispatchEvent");

  Document.prototype.createElement = function (args) {
    _log("document.createElement", ...arguments);
    if (args === "canvas") {
      return canvas;
    }
    return undefined;
  };
  secureNative(Document.prototype.createElement, "createElement");

  Document.prototype.createEvent = function (args) {
    _log("document.createEvent", ...arguments);
  };
  secureNative(Document.prototype.createEvent, "createEvent");

  install(Document.prototype, {
    readyState: "complete",
  });

  // document.cookie 同时支持写入（webmssdk 在 strict mode 下写入 cookie，
  // 只有 getter 没有 setter 会直接抛 TypeError，导致 msToken 生成中断）
  Object.defineProperty(Document.prototype, "cookie", {
    get: function () {
      return Object.keys(_cookieStore)
        .filter((key) => _cookieStore[key] !== undefined && _cookieStore[key] !== null)
        .map((key) => `${key}=${_cookieStore[key]}`)
        .join("; ");
    },
    set: function (val) {
      _log("document.cookie =", val);
      var pair = String(val).split(";", 1)[0].trim();
      var eq = pair.indexOf("=");
      if (eq > 0) {
        var key = pair.slice(0, eq).trim();
        var value = pair.slice(eq + 1).trim();
        if (/expires=Thu, 01 Jan 1970|Max-Age=0/i.test(String(val)) || value === "") {
          delete _cookieStore[key];
        } else {
          _cookieStore[key] = value;
        }
        if (key === "msToken") _xmst = value;
      }
      return true;
    },
    configurable: true,
  });

  obj_toString(Document.prototype, "Document");
  HTMLDocument = function () {};
  secureNative(HTMLDocument.prototype, "HTMLDocument");
  obj_toString(HTMLDocument.prototype, "HTMLDocument");
  Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
  document = {};
  obj_toString(document, "HTMLDocument");
  Object.setPrototypeOf(document, HTMLDocument.prototype);
  document = watch(document, "document");

  HTMLElement = function () {};
  secureNative(HTMLElement, "HTMLElement");
  obj_toString(HTMLElement.prototype, "HTMLElement");

  chrome = {
    app: {
      isInstalled: false,
      InstallState: {
        DISABLED: "disabled",
        INSTALLED: "installed",
        NOT_INSTALLED: "not_installed",
      },
      RunningState: {
        CANNOT_RUN: "cannot_run",
        READY_TO_RUN: "ready_to_run",
        RUNNING: "running",
      },
    },
  };
  chrome.csi = function (args) {
    return {};
  };
  secureNative(chrome.csi, "csi");
  chrome = watch(chrome, "chrome");

  Window = function () {};
  secureNative(Window, "Window");

  Window.prototype.addEventListener = function (args) {
    _log("window.addEventListener", ...arguments);
  };
  secureNative(Window.prototype.addEventListener, "addEventListener");

  obj_toString(Window.prototype, "Window");
  window = top = self = globalThis;
  window.crypto = crypto;
  Object.setPrototypeOf(window, Window.prototype);
  obj_toString(window, "Window");
  window = watch(window, "window");

  PerformanceLongTaskTiming = function () {};
  secureNative(PerformanceLongTaskTiming, "PerformanceLongTaskTiming");
  obj_toString(
    PerformanceLongTaskTiming.prototype,
    "PerformanceLongTaskTiming",
  );

  Audio = function () {};
  secureNative(Audio, "Audio");
  obj_toString(Audio.prototype, "Audio");

  // SDK 的 monitor/resource 请求只用于初始化；禁止 Node host fetch 泄漏真实网络。
  var _fetch = function (args) {
    var u = typeof args === "string" ? args : args && args.url ? args.url : String(args);
    return Promise.resolve({
      ok: true,
      status: 200,
      url: u,
      headers: { get: function () { return null; } },
      text: function () { return Promise.resolve(""); },
      json: function () { return Promise.resolve({}); },
    });
  };
  window.fetch = function (args, init) {
    var urlStr =
      typeof args === "string"
        ? args
        : args && args.url
          ? args.url
          : String(args);

    // 补环境签名成功：同步输出带 X-Gnarly / X-Bogus / msToken / X-Dynosaur 的完整 URL
    if (urlStr.indexOf("/api/comment/list/") !== -1) {
      _write_stdout("__SIGNED__" + JSON.stringify({
        url: urlStr,
        msToken: _xmst,
        cookies: _cookieStore,
      }) + "\n");
      _native_exit(0);
      // 占位 Promise，正常情况下不会执行到这里
      return new Promise(function () {});
    }

    // 其他请求（monitor settings / mssdk resource / web_common 等）真实发出，
    // 让 webmssdk 完成初始化（包括生成新鲜 msToken）
    _log("window.fetch(real):", urlStr.slice(0, 120));
    try {
      return _fetch.apply(this, arguments);
    } catch (e) {
      _log("window.fetch error:", e && e.message);
      return new Promise(function () {});
    }
  };
  secureNative(window.fetch, "fetch");

  if (_env.STACKTRACE === "1") Error.prepareStackTrace = function () {
    return `Error
    at Array.b (webmssdk.js:1:49281)
    at L (webmssdk.js:1:235212)
    at v (webmssdk.js:1:60489)
    at Array.b (webmssdk.js:1:77489)
    at L (webmssdk.js:1:235212)
    at v (webmssdk.js:1:61463)
    at Array.b (webmssdk.js:1:13503)
    at L (webmssdk.js:1:235212)
    at v (webmssdk.js:1:62268)
    at Array.b (webmssdk.js:1:52428)`;
  };

  // 间接 eval 进入全局作用域，SDK 看不到模块闭包中的 _require、fs、path、_fetch。
  (0, eval)(code);

  // 可选：加载 webmssdk_ex.js（当前站点会同时加载 webmssdk + webmssdk_ex，
  // 通过 LOAD_EX=1 开启，用于测试 ex 版本是否覆盖签名算法）
  const _exPath = _env.LOAD_EX === "1"
    ? path.join(__dirname, "webmssdk_ex.js")
    : "";
  if (_exPath) {
    try {
      const exCode = fs.readFileSync(_exPath, "utf8");
      // 临时：替换 Error.prepareStackTrace，暴露真实错误
      const _origPST = Error.prepareStackTrace;
      Error.prepareStackTrace = undefined;
      try {
        (0, eval)(exCode);
        _log("[+] webmssdk_ex.js 已加载");
      } finally {
        Error.prepareStackTrace = _origPST;
      }
    } catch (e) {
      _log("[-] webmssdk_ex.js 加载失败:", e && e.message, e && e.stack && String(e.stack).slice(0, 500));
    }
  }

  window.byted_acrawler.init({
    aid: 1988,
    dfp: false,
    boe: false,
    intercept: true,
    enablePathList: [
      "/node/share/",
      "/share/item/list",
      "/discover/render/undefined",
      "/share/item/explore/list",
      "/api/comment/list/",
      "/api/comment/list/reply/",
      "/api/commit/follow/user/",
      "/api/commit/item/digg/",
      "/api/creator/item_list/",
      "/aweme/v1/upload/image2/",
      "/api/notice/multi/",
      "/api/notice/count/",
      "/api/notice/digg/list/",
      "/api/user/following/request/list/",
      "/api/commit/follow/request/approve/",
      "/api/commit/follow/request/reject/",
      "/api/comment/digg/",
      "/api/comment/publish/",
      "/api/comment/delete/",
      "/api/sticker/item_list/",
      "/api/user/contact/list/",
      "/api/at/default/list/",
      "/api/comment/search/user/",
      "/api/comment/search/sug/user/",
      "/web/aweme/v1/search/challengesug",
      "/web/aweme/v1/discover/search/",
      "/api/v1/item/create/",
      "/api/ba/business/suite/permission/list",
      "/api/explore/item_list/",
      "/api/search/user/full/",
      "/api/search/user/preview/",
      "/api/search/item/full/",
      "/api/search/general/full/",
      "/api/search/photo/full/",
      "api/search/general/preview",
      "/api/music/detail/",
      "/api/challenge/detail/",
      "/api/user/detail/",
      "/api/user/list/",
      "/api/item/detail/",
      "/api/question/detail/",
      "/api/question/item_list/",
      "/api/discover/challenge/",
      "/api/discover/user/",
      "/api/discover/music/",
      "/api/challenge/item_list/",
      "/api/music/item_list/",
      "/api/post/item_list/",
      "/api/favorite/item_list/",
      "/api/following/item_list/",
      "/api/recommend/item_list/",
      "api/preload/item_list",
      "/api/recommend/user/",
      "/api/recommend/embed_videos/",
      "/api/im/multi_user/",
      "/api/user/get/animation/",
      "/api/user/settings/",
      "/aweme/v1/music/list/",
      "/aweme/v1/adult/verify/get/accepted/id/types/",
      "/api/mix/detail",
      "/api/mix/item_list",
      "/api/uniqueid/check/",
      "/api/user/playlist/",
      "/api/reflow/item/detail/",
      "/api/reflow/user/detail/",
      "/api/reflow/recommend/item_list/",
      "/api/reflow/challenge/item_list/",
      "/api/reflow/post/item_list/",
      "/api/reflow/sticker/item_list/",
      "/api/reflow/playlist/item_list/",
      "/api/reflow/survey/detail/",
      "/api/reflow/repost/item_list/",
      "/api/reflow/challenge/detail/",
      "/api/reflow/music/detail/",
      "/api/reflow/music/item_list/",
      "/api/story/user_list/",
      "/api/story/viewer_list/",
      "/api/story/item_list/",
      "/api/story/batch/item_list/",
      "/api/story/user/story_list/",
      "/api/collection/detail/",
      "/api/collection/candidate/item_list/",
      "/api/user/question_list/",
      "/api/user/answer_list/",
      "/api/mix/detail/",
      "/api/sticker/detail/",
      "/api/chat/detail/",
      "/api/poi/detail/",
      "/api/live/detail/",
      "/api/item/availability/",
      "/api/post/item_list/v1/",
      "/api/preload/item_list/",
      "/api/trending/searchwords/",
      "/api/trending/topics/info",
      "/api/challenge/item_list/newtab/",
      "/api/music/item_list/newtab/",
      "/api/topic/item_list/",
      "/api/mix/item_list/",
      "/api/related/item_list/",
      "/api/collection/item_list/",
      "/api/poi/item_list/",
      "/api/friends/item_list/",
      "/api/repost/item_list/",
      "/api/block/user_list/",
      "/api/mention/recent/contact/list/v1/",
      "/api/user/collect/item_list/",
      "/api/user/collect/music_list/",
      "/api/user/collection_list/",
      "/api/challenge/related/",
      "/api/user/music_list/",
      "/api/clips/item_list/",
      "/api/clips/item/detail/",
      "/tiktok/clips/item/list/v1",
      "/tiktok/clips/user/get/v1",
      "/api/im/item_detail/",
      "/api/inbox/notice_list/",
      "/api/inbox/notice_count/",
      "/api/playlist/name_check",
      "/api/fyp/interest/",
      "/api/record/impression/action/",
      "/api/spf/prompt/",
      "/api/prefetch/recommend/item_list/",
      "/api/prefetch/explore/item_list/",
      "/api/drama/detail/",
      "/api/drama/episode/item_list",
      "/api/drama/favorite/drama_list/",
      "/api/drama/recommend/drama_list/",
      "/api/drama/theme/drama_list/",
      "/api/drama/theme_list/",
      "/api/drama/user/drama_list/",
      "/api/sharer/info/",
      "/api/impression/write/",
      "/api/user/set/animation/",
      "/api/aweme/set/react_duet_stitch/",
      "/api/aweme/modify/visibility/",
      "/api/aweme/delete/",
      "/api/schedule/aweme/delete/",
      "/api/update/profile/",
      "/api/commit/follow/request/approve/",
      "/api/commit/follow/request/reject/",
      "/api/commit/follow/user/",
      "/api/commit/remove/",
      "/tiktok/v1/username/save_async/",
      "/api/ba/business/suite/account/off",
      "/api/ba/business/suite/account/quitcheck",
      "/api/playlist/create_with_items/",
      "/api/playlist/update/",
      "/api/playlist/modify_items/",
      "/api/playlist/delete/",
      "/api/playlist/modify_order/",
      "/api/item/collect",
      "/api/drama/collect/",
      "/tiktok/v1/paid_content/video_progress",
      "/api/collection/create",
      "/api/collection/delete",
      "/api/collection/modify_items",
      "/api/collection/move_items",
      "/api/collection/modify_info",
      "/api/user/settings/update",
      "/api/dislike/item",
      "/api/follow",
      "/api/reddot/report",
      "/node/report/reasons",
      "/aweme/v1/aweme/feedback/",
      "/aweme/v2/aweme/feedback/",
      "/webcast.*",
      "/v1/message/send",
      "/v2/conversation/create",
      "/v1/voip/call",
      "/v1/conversation/add_participants",
      "/1/conversation/remove_participants",
      "/v1/conversation/update_participant",
      "/v1/conversation/set_setting_info",
      "/v1/conversation/get_setting_info",
      "/v1/conversation/upsert_core_ext_info",
      "/v1/conversation/upsert_settings_ext",
      "/v1/conversation/dissolve",
      "/v1/message/mark",
      "/v1/message/batch_unmark",
      "/v1/message/set_property",
      "/game-live/api/*",
      "/api-live/event/list",
      "/api-live/event/related-videos",
      "/api-live/event/detail",
      "/api-live/share/live",
      "/api-live/user/room",
      "/node-a/send/download_link",
      "/api/uniqueid/check/",
      "/api/v3/register/user/info/sync/",
      "/api/policy/notice/approve/",
      "/api/private_banner/ack/",
      "/api/privacy/agreement/record/agree/v1",
      "/api/v3/register/verification/age/",
      "/api/register/check/login/name/",
      "/api/user/detail/self/",
      "/passport/web/",
      "/shorten/",
      "/passport/aaas/",
      "/api/seo/kap/product_list/",
      "/bi/notification/reporter/record",
      "/api/repost/item_list",
      "/feedback/2/post_message",
      "/api/privacy/setting/restriction/v1",
      "/api/im/item_detail",
      "/api/im/spotlight/relation/",
      "/api/related/item_list",
      "/tiktok/v1/upvote/publish",
      "/api/user/collect/item_list",
      "/webcast/game_revenue/activity/dispatchv2",
    ],
    region: "sg-tiktok",
    apiHost: "",
    mode: 516,
    isSDK: false,
    slardarConfigFromCore: {
      slardarDomain: "mon.tiktokv.com",
      pluginPathPrefix:
        "https://sf16-website-login.neutral.ttwstatic.com/obj/tiktok_web_login_static/sla",
      useFallback: "true",
    },
    custom: {
      ttwid: _cookieStore.ttwid || _env.TTWID || _deviceId,
      device_id: _deviceId,
      web_id: _webId,
      odin_id: _odinId,
    },
  });

  // 等待 webmssdk 异步初始化（monitor settings / mssdk resource 等真实请求）完成。
  // 初始化完成后 webmssdk 才会生成新鲜 msToken 并通过 localStorage.setItem("xmst", ...)
  // 写入。SIGN_DELAY 可自定义等待毫秒数，默认 5000。
  if (!SIGN_URL) {
    // 没有提供 SIGN_URL 时直接退出，避免进程挂起
    _native_exit(0);
  }
  const _delayMs = parseInt(_env.SIGN_DELAY || "5000", 10) || 0;
  setTimeout(function () {
    // 浏览器页面会调用这些 acrawler 方法完成会话初始化，尝试触发 msToken 生成
    try {
      if (window.byted_acrawler.setTTWebid)
        window.byted_acrawler.setTTWebid("", "");
    } catch (e) {
      _log("setTTWebid err:", e && e.message);
    }
    try {
      if (window.byted_acrawler.setTTWid)
        window.byted_acrawler.setTTWid("", "");
    } catch (e) {
      _log("setTTWid err:", e && e.message);
    }
    try {
      if (window.byted_acrawler.setUserMode)
        window.byted_acrawler.setUserMode(0);
    } catch (e) {
      _log("setUserMode err:", e && e.message);
    }

    _log("[状态] _xmst:", String(_xmst).slice(0, 40));
    window.fetch(SIGN_URL);
  }, _delayMs);
})();

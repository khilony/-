var _require = require;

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
delete Buffer;
delete buffer;
delete global;
delete WebSocket;
delete Headers;
delete FormData;
delete Request;
globalThis.require = undefined;

Object.defineProperty(globalThis, "process", {
  value: undefined,
  configurable: true,
  enumerable: false,
});

const process_stub = {
  exit() {
    _native_exit(0);
  },
};

// function watch(obj, name) {
//   return new Proxy(obj, {
//     get: function (target, property, receiver) {
//       var value = Reflect.get(target, property, receiver);
//       if (
//         property === "String" ||
//         property === "Array" ||
//         property === "parseFloat" ||
//         property === "Object"
//       ) {
//         return value;
//       }
//       _log(
//         "Get ||",
//         "对象==>",
//         name,
//         "|| 属性==>",
//         property,
//         "|| 值==>",
//         typeof value,
//       );
//       return value;
//     },
//     set: function (target, property, value, receiver) {
//       _log(
//         "Set ||",
//         "对象==>",
//         name,
//         "|| 属性==>",
//         property,
//         "|| 值==>",
//         value,
//       );
//       return Reflect.set(target, property, value, receiver);
//     },
//     has: function (target, prop) {
//       var result = Reflect.has(target, prop);
//       _log(
//         "Has ||",
//         "对象==>",
//         name,
//         "|| 检查属性==>",
//         prop,
//         "|| 结果==>",
//         result,
//       );
//       return result;
//     },
//     getPrototypeOf: function (target) {
//       var proto = Reflect.getPrototypeOf(target);

//       _log("GetPrototypeOf ||", "对象==>", name, "|| 原型对象==>", proto);

//       return proto;
//     },
//     ownKeys: function (target) {
//       var keys = Reflect.ownKeys(target);

//       _log("OwnKeys ||", "对象==>", name, "|| 所有键名==>", keys);

//       return keys;
//     },
//     construct: function (target, argumentsList, newTarget) {
//       var instance = Reflect.construct(target, argumentsList, newTarget);

//       _log(
//         "Construct ||",
//         "构造函数==>",
//         target.name,
//         "|| 参数列表==>",
//         argumentsList,
//         "|| 创建出的实例==>",
//         instance,
//       );

//       return instance;
//     },
//     apply: function (target, thisArg, argumentsList) {
//       var result = Reflect.apply(target, thisArg, argumentsList);

//       _log(
//         "Apply ||",
//         "函数名==>",
//         target.name || "匿名函数",
//         "|| this指向==>",
//         thisArg,
//         "|| 参数==>",
//         argumentsList,
//         "|| 返回值==>",
//         result,
//       );

//       return result;
//     },
//   });
// }

function obj_toString(obj, name) {
  if (!obj) return;

  // 严格对齐标准浏览器中原生 API 的属性描述符特征
  Object.defineProperty(obj, Symbol.toStringTag, {
    value: name,
    configurable: true, // 必须为 true！原生属性是允许被配置/删除的
    enumerable: false, // 绝大多数原生 toStringTag 都是不可枚举的
    writable: false, // 原生通常是只读的
  });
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
  // const fs = _require("fs");
  // const path = _require("path");

  // const code = fs.readFileSync(path.join(__dirname, "source.js"), "utf8");

  __filename = undefined;
  __dirname = undefined;

  var _url = url;
  var cookie = cookiestr;
  // var _url = "/-XITpdAij/G/9kYtdMGQ/5mirGL0rpQScrb/JRo_AQI/EXhXAE/kzZxwB";
  // var cookie =
  // [REDACTED] captured Akamai cookie sample omitted.

  const originalCreateObjectURL = URL.createObjectURL;
  URL.createObjectURL = function (blob) {
    let url = originalCreateObjectURL.apply(this, arguments);

    // 如果发现是 nodedata，强制替换为合法源（这只是权宜之计）
    if (url.startsWith("blob:nodedata:")) {
      // 尝试将其转为一个看似合法的格式
      url = url.replace(
        "blob:nodedata:",
        "blob:https://www.radissonhotels.com/",
      );
    }
    return url;
  };

  XMLHttpRequest = function () {
    this.readyState = 0;
    this.status = 0;
    this.response = "";
    this.responseText = "";
    this.responseType = "";
    this.responseURL = "";
    this.timeout = 0;
    this.withCredentials = false;

    this.onreadystatechange = null;
    this.onload = null;
    this.onerror = null;
    this.onloadend = null;
    this.onloadstart = null;
    this.onprogress = null;
    this.ontimeout = null;
  };

  secureNative(XMLHttpRequest, "XMLHttpRequest");

  obj_toString(XMLHttpRequest.prototype, "XMLHttpRequest");

  // XMLHttpRequest.prototype = watch(
  //   XMLHttpRequest.prototype,
  //   "XMLHttpRequest.prototype",
  // );

  // -------------------------
  // 属性补充
  // -------------------------

  Object.defineProperty(XMLHttpRequest.prototype, "withCredentials", {
    configurable: true,
    enumerable: true,
    get() {
      // _log("XMLHttpRequest.prototype.withCredentials get");
      return false;
    },
    set(v) {
      // _log("XMLHttpRequest.prototype.withCredentials set", v);
    },
  });

  // -------------------------
  // open
  // -------------------------

  XMLHttpRequest.prototype.open = function (
    method,
    url,
    async,
    user,
    password,
  ) {
    // _log("XMLHttpRequest.open", method, url, async);

    this._method = method;
    this._url = url;

    this.readyState = 1;

    if (typeof this.onreadystatechange === "function") {
      this.onreadystatechange();
    }
  };

  secureNative(XMLHttpRequest.prototype.open, "open");

  var list = [];

  XMLHttpRequest.prototype.send = function (data) {
    // _log("XMLHttpRequest.send", data);

    this.readyState = 4;
    this.status = 200;

    if (typeof this.onreadystatechange === "function") {
      this.onreadystatechange();
    }

    if (typeof this.onload === "function") {
      this.onload();
    }
    list.push(data);
    if (list.length === 2) {
      _log(list[1]);
      process_stub.exit();
    }
  };

  secureNative(XMLHttpRequest.prototype.send, "send");

  XMLHttpRequest.prototype.setRequestHeader = function (key, value) {
    // _log("XMLHttpRequest.setRequestHeader", key, value);
  };

  secureNative(XMLHttpRequest.prototype.setRequestHeader, "setRequestHeader");

  XMLHttpRequest.prototype.getResponseHeader = function (key) {
    // _log("XMLHttpRequest.getResponseHeader", key);

    return null;
  };

  secureNative(XMLHttpRequest.prototype.getResponseHeader, "getResponseHeader");

  XMLHttpRequest.prototype.abort = function () {
    // _log("XMLHttpRequest.abort");
  };

  secureNative(XMLHttpRequest.prototype.abort, "abort");

  XMLHttpRequest.prototype.UNSENT = 0;
  XMLHttpRequest.prototype.OPENED = 1;
  XMLHttpRequest.prototype.HEADERS_RECEIVED = 2;
  XMLHttpRequest.prototype.LOADING = 3;
  XMLHttpRequest.prototype.DONE = 4;

  Storage = function () {
    debugger;
  };
  secureNative(Storage, "Storage");
  obj_toString(Storage.prototype, "Storage");

  Storage.prototype.setItem = function (args) {
    // _log("Storage.prototype.setItem", ...arguments);
  };
  secureNative(Storage.prototype.setItem, "setItem");

  Storage.prototype.removeItem = function (args) {
    // _log("Storage.prototype.removeItem", ...arguments);
  };
  secureNative(Storage.prototype.removeItem, "removeItem");

  Storage.prototype.getItem = function (args) {
    // _log("Storage.prototype.getItem", ...arguments);
    if (args === "TAB_ID") {
      return null;
    }
  };
  secureNative(Storage.prototype.getItem, "getItem");

  sessionStorage = {};
  Object.setPrototypeOf(sessionStorage, Storage.prototype);
  // sessionStorage = watch(sessionStorage, "sessionStorage");

  localStorage = {};
  Object.setPrototypeOf(localStorage, Storage.prototype);
  // localStorage = watch(localStorage, "localStorage");

  Screen = function () {
    debugger;
  };
  secureNative(Screen, "Screen");
  obj_toString(Screen.prototype, "Screen");
  install(Screen.prototype, {
    availHeight: 983,
    availLeft: 0,
    availTop: 34,
    availWidth: 1710,
    colorDepth: 30,
    height: 1107,
    isExtended: false,
    onchange: null,
    orientation: {
      angle: 0,
      type: "landscape-primary",
      onchange: null,
    },
    pixelDepth: 30,
    width: 1710,
  });
  screen = {};
  Object.setPrototypeOf(screen, Screen.prototype);
  // screen = watch(screen, "screen");

  Location = function () {
    debugger;
  };
  secureNative(Location, "Location");
  install(Location.prototype, {
    ancestorOrigins: {},
    href: "https://www.radissonhotels.com/zh-cn/",
    origin: "https://www.radissonhotels.com",
    protocol: "https:",
    host: "www.radissonhotels.com",
    hostname: "www.radissonhotels.com",
    port: "",
    pathname: "/zh-cn/",
    search: "",
    hash: "",
  });
  obj_toString(Location.prototype, "Location");
  location = {};
  Object.setPrototypeOf(location, Location.prototype);
  // location = watch(location, "location");

  History = function () {
    debugger;
  };
  secureNative(History, "History");
  obj_toString(History.prototype, "History");
  History.prototype.pushState = function () {};
  History.prototype.replaceState = function () {};
  history = {};
  Object.setPrototypeOf(history, History.prototype);
  // history = watch(history, "history");

  Bluetooth = function () {
    debugger;
  };
  secureNative(Bluetooth, "Bluetooth");
  obj_toString(Bluetooth.prototype, "Bluetooth");
  bluetooth = {};
  Object.setPrototypeOf(bluetooth, Bluetooth.prototype);
  // bluetooth = watch(bluetooth, "bluetooth");

  CredentialsContainer = function () {
    debugger;
  };
  secureNative(CredentialsContainer, "CredentialsContainer");
  obj_toString(CredentialsContainer.prototype, "CredentialsContainer");
  credentials = {};
  Object.setPrototypeOf(credentials, CredentialsContainer.prototype);
  // credentials = watch(credentials, "credentials");

  MediaDevices = function () {
    debugger;
  };
  secureNative(MediaDevices, "MediaDevices");
  obj_toString(MediaDevices.prototype, "MediaDevices");
  mediaDevices = {};
  Object.setPrototypeOf(mediaDevices, MediaDevices.prototype);
  // mediaDevices = watch(mediaDevices, "mediaDevices");

  MediaSession = function () {
    debugger;
  };
  secureNative(MediaSession, "MediaSession");
  obj_toString(MediaSession.prototype, "MediaSession");
  mediaSession = {};
  Object.setPrototypeOf(mediaSession, MediaSession.prototype);
  // mediaSession = watch(mediaSession, "mediaSession");

  speaker = {};
  // speaker = watch(speaker, "speaker");
  install(speaker, {
    state: "granted",
  });
  speaker_ = new Promise((resolve) => {
    resolve(speaker);
  });

  device_info = {};
  // device_info = watch(device_info, "device_info");
  install(device_info, {
    state: "granted",
  });
  device_info_ = new Promise((resolve) => {
    resolve(device_info);
  });

  bluetooth = {};
  // bluetooth = watch(bluetooth, "bluetooth");
  install(bluetooth, {
    state: "granted",
  });
  bluetooth_ = new Promise((resolve) => {
    resolve(bluetooth);
  });

  ambient_light_sensor = {};
  // ambient_light_sensor = watch(ambient_light_sensor, "ambient_light_sensor");
  install(ambient_light_sensor, {
    state: "granted",
  });
  ambient_light_sensor_ = new Promise((resolve) => {
    resolve(ambient_light_sensor);
  });

  accelerometer = {};
  // accelerometer = watch(accelerometer, "accelerometer");
  install(accelerometer, {
    state: "granted",
  });
  accelerometer_ = new Promise((resolve) => {
    resolve(accelerometer);
  });

  gyroscope = {};
  // gyroscope = watch(gyroscope, "gyroscope");
  install(gyroscope, {
    state: "granted",
  });
  gyroscope_ = new Promise((resolve) => {
    resolve(gyroscope);
  });

  magnetometer = {};
  // magnetometer = watch(magnetometer, "magnetometer");
  install(magnetometer, {
    state: "granted",
  });
  magnetometer_ = new Promise((resolve) => {
    resolve(magnetometer);
  });

  clipboard = {};
  // clipboard = watch(clipboard, "clipboard");
  install(clipboard, {
    state: "granted",
  });
  clipboard_ = new Promise((resolve) => {
    resolve(clipboard);
  });

  accessibility_events = {};
  // accessibility_events = watch(accessibility_events, "accessibility_events");
  install(accessibility_events, {
    state: "granted",
  });
  accessibility_events_ = new Promise((resolve) => {
    resolve(accessibility_events);
  });

  Permissions = function () {
    debugger;
  };
  secureNative(Permissions, "Permissions");
  obj_toString(Permissions.prototype, "Permissions");
  Permissions.prototype.query = function (args) {
    // _log("permissions.query", ...arguments);
    if (args && args.name === "speaker") {
      return speaker_;
    } else if (args && args.name === "device-info") {
      return device_info_;
    } else if (args && args.name === "bluetooth") {
      return bluetooth_;
    } else if (args && args.name === "ambient-light-sensor") {
      return ambient_light_sensor_;
    } else if (args && args.name === "accelerometer") {
      return accelerometer_;
    } else if (args && args.name === "gyroscope") {
      return gyroscope_;
    } else if (args && args.name === "magnetometer") {
      return magnetometer_;
    } else if (args && args.name === "clipboard") {
      return clipboard_;
    } else if (args && args.name === "accessibility-events") {
      return accessibility_events_;
    }
    debugger;
  };
  secureNative(Permissions.prototype.query, "query");
  permissions = {};
  Object.setPrototypeOf(permissions, Permissions.prototype);
  // permissions = watch(permissions, "permissions");

  ServiceWorkerContainer = function () {
    debugger;
  };
  secureNative(ServiceWorkerContainer, "ServiceWorkerContainer");
  obj_toString(ServiceWorkerContainer.prototype, "ServiceWorkerContainer");
  serviceWorker = {};
  Object.setPrototypeOf(serviceWorker, ServiceWorkerContainer.prototype);
  // serviceWorker = watch(serviceWorker, "serviceWorker");

  StorageManager = function () {
    debugger;
  };
  secureNative(StorageManager, "StorageManager");
  obj_toString(StorageManager.prototype, "StorageManager");
  storage = {};
  Object.setPrototypeOf(storage, StorageManager.prototype);
  // storage = watch(storage, "storage");

  DeprecatedStorageQuota = function () {
    debugger;
  };
  secureNative(DeprecatedStorageQuota, "DeprecatedStorageQuota");
  obj_toString(DeprecatedStorageQuota.prototype, "DeprecatedStorageQuota");
  webkitTemporaryStorage = {};
  Object.setPrototypeOf(
    webkitTemporaryStorage,
    DeprecatedStorageQuota.prototype,
  );
  // storage = watch(webkitTemporaryStorage, "webkitTemporaryStorage");

  NetworkInformation = function () {
    debugger;
  };
  secureNative(NetworkInformation, "NetworkInformation");
  obj_toString(NetworkInformation.prototype, "NetworkInformation");
  connection = {};
  install(NetworkInformation.prototype, {
    downlink: 1.55,
    effectiveType: "3g",
    onchange: null,
    rtt: 300,
    saveData: false,
  });
  Object.setPrototypeOf(connection, NetworkInformation.prototype);
  // connection = watch(connection, "connection");

  MimeType = function () {
    debugger;
  };
  secureNative(MimeType, "MimeType");
  obj_toString(MimeType.prototype, "MimeType");
  install(MimeType.prototype, {
    enabledPlugin: {},
  });
  mimeType = {};
  Object.setPrototypeOf(mimeType, MimeType.prototype);
  // mimeType = watch(mimeType, "mimeType");

  Plugin = function () {
    debugger;
  };
  secureNative(Plugin, "Plugin");
  obj_toString(Plugin.prototype, "Plugin");
  install(Plugin.prototype, {
    0: mimeType,
  });
  plugin_0 = {};
  Object.setPrototypeOf(plugin_0, Plugin.prototype);
  // plugin_0 = watch(plugin_0, "plugin_0");

  PluginArray = function () {
    debugger;
  };
  secureNative(PluginArray, "PluginArray");
  obj_toString(PluginArray.prototype, "PluginArray");

  PluginArray.prototype.refresh = function (args) {
    _log("plugins.refresh", ...arguments);
  };
  secureNative(PluginArray.prototype.refresh, "refresh");

  PluginArray.prototype.item = function (args) {
    // _log("plugins.item", ...arguments);
    return plugin_0;
  };
  secureNative(PluginArray.prototype.item, "item");

  install(PluginArray.prototype, {
    length: 5,
    0: plugin_0,
    "Chrome PDF Viewer": plugin_0,
  });

  plugins = {};
  Object.setPrototypeOf(plugins, PluginArray.prototype);
  // plugins = watch(plugins, "plugins");

  NavigatorUAData = function () {
    debugger;
  };
  secureNative(NavigatorUAData, "NavigatorUAData");
  obj_toString(NavigatorUAData.prototype, "NavigatorUAData");

  HighEntropyValues = {};
  // HighEntropyValues = watch(HighEntropyValues, "HighEntropyValues");
  install(HighEntropyValues, {
    mobile: false,
    architecture: "arm",
    bitness: 64,
    model: "",
    platform: "macOS",
    platformVersion: "26.5.1",
    uaFullVersion: "150.0.7871.187",
    wow64: false,
    fullVersionList: [
      {
        brand: "Not;A=Brand",
        version: "8.0.0.0",
      },
      {
        brand: "Chromium",
        version: "150.0.7871.187",
      },
      {
        brand: "Google Chrome",
        version: "150.0.7871.187",
      },
    ],
    brands: [
      {
        brand: "Not;A=Brand",
        version: "8",
      },
      {
        brand: "Chromium",
        version: "150",
      },
      {
        brand: "Google Chrome",
        version: "150",
      },
    ],
  });
  HighEntropyValues_ = new Promise((resolve) => {
    resolve(HighEntropyValues);
  });

  NavigatorUAData.prototype.getHighEntropyValues = function (args) {
    // _log("userAgentData.getHighEntropyValues", ...arguments);
    return HighEntropyValues_;
  };
  secureNative(
    NavigatorUAData.prototype.getHighEntropyValues,
    "getHighEntropyValues",
  );

  userAgentData = {};
  Object.setPrototypeOf(userAgentData, NavigatorUAData.prototype);
  // userAgentData = watch(userAgentData, "userAgentData");

  Navigator = function () {
    debugger;
  };
  secureNative(Navigator, "Navigator");

  Navigator.prototype.getBattery = function (args) {
    _log("navigator.getBattery", ...arguments);
    debugger;
  };
  secureNative(Navigator.prototype.getBattery, "getBattery");

  Navigator.prototype.getGamepads = function (args) {
    _log("navigator.getGamepads", ...arguments);
    debugger;
  };
  secureNative(Navigator.prototype.getGamepads, "getGamepads");

  Navigator.prototype.javaEnabled = function (args) {
    // _log("navigator.javaEnabled", ...arguments);
    return false;
  };
  secureNative(Navigator.prototype.javaEnabled, "javaEnabled");

  Navigator.prototype.registerProtocolHandler = function (args) {
    _log("navigator.registerProtocolHandler", ...arguments);
    debugger;
  };
  secureNative(
    Navigator.prototype.registerProtocolHandler,
    "registerProtocolHandler",
  );

  Navigator.prototype.sendBeacon = function (args) {
    _log("navigator.sendBeacon", ...arguments);
    debugger;
  };
  secureNative(Navigator.prototype.sendBeacon, "sendBeacon");

  Navigator.prototype.vibrate = function (args) {
    _log("navigator.vibrate", ...arguments);
    debugger;
  };
  secureNative(Navigator.prototype.vibrate, "vibrate");

  Navigator.prototype.requestMediaKeySystemAccess = function (args) {
    _log("navigator.requestMediaKeySystemAccess", ...arguments);
    debugger;
  };
  secureNative(
    Navigator.prototype.requestMediaKeySystemAccess,
    "requestMediaKeySystemAccess",
  );

  obj_toString(Navigator.prototype, "Navigator");
  install(Navigator.prototype, {
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
    webdriver: false,
    appVersion:
      "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
    cookieEnabled: true,
    deviceMemory: 16,
    doNotTrack: null,
    hardwareConcurrency: 8,
    language: "zh-CN",
    languages: ["zh-CN", "zh"],
    maxTouchPoints: 0,
    onLine: true,
    platform: "MacIntel",
    product: "Gecko",
    productSub: "20030107",
    bluetooth: bluetooth,
    connection: connection,
    credentials: credentials,
    mediaDevices: mediaDevices,
    mediaSession: mediaSession,
    permissions: permissions,
    serviceWorker: serviceWorker,
    storage: storage,
    webkitTemporaryStorage: webkitTemporaryStorage,
    userAgentData: userAgentData,
    mimeTypes: {
      0: {},
      1: {},
    },
    plugins: plugins,
  });
  navigator = {};
  Object.setPrototypeOf(navigator, Navigator.prototype);
  // navigator = watch(navigator, "navigator");

  CSSStyleDeclaration = function () {
    debugger;
  };
  secureNative(CSSStyleDeclaration, "CSSStyleDeclaration");
  obj_toString(CSSStyleDeclaration.prototype, "CSSStyleDeclaration");
  style = {};
  Object.setPrototypeOf(style, CSSStyleDeclaration.prototype);
  // style = watch(style, "style");

  HTMLSpanElement = function () {
    debugger;
  };
  secureNative(HTMLSpanElement, "HTMLSpanElement");
  install(HTMLSpanElement.prototype, {
    nodeName: "SPAN",
    style: style,
  });
  span = {};
  Object.setPrototypeOf(span, HTMLSpanElement.prototype);
  obj_toString(HTMLSpanElement.prototype, "HTMLSpanElement");
  // span = watch(span, "span");

  HTMLScriptElement = function () {
    debugger;
  };
  secureNative(HTMLScriptElement, "HTMLScriptElement");
  obj_toString(HTMLScriptElement.prototype, "HTMLScriptElement");
  currentScript = {};
  install(currentScript, {
    src: "https://www.radissonhotels.com" + _url,
  });
  Object.setPrototypeOf(currentScript, HTMLScriptElement.prototype);
  // currentScript = watch(currentScript, "currentScript");

  HTMLParagraphElement = function () {
    debugger;
  };
  secureNative(HTMLParagraphElement, "HTMLParagraphElement");
  obj_toString(HTMLParagraphElement.prototype, "HTMLParagraphElement");
  install(HTMLParagraphElement.prototype, {
    nodeType: 1,
  });
  p = {};
  Object.setPrototypeOf(p, HTMLParagraphElement.prototype);
  // p = watch(p, "p");

  // ===============================
  // input 数据
  // ===============================

  HTMLInputElement = function () {
    debugger;
  };

  secureNative(HTMLInputElement, "HTMLInputElement");

  obj_toString(HTMLInputElement.prototype, "HTMLInputElement");

  const input_map = {
    0: {
      defaultValue: "true",
      value: "true",
      name: "userAcceptsEnglishPages",
      id: "user-accepts-english-checkbox",
      required: true,
      type: "checkbox",
      autocomplete: "",
    },
    1: {
      defaultValue: "",
      value: "",
      name: "user",
      id: "modal-email-rewards-nlp",
      required: true,
      type: "text",
      autocomplete: "off",
    },
    2: {
      defaultValue: "",
      value: "",
      name: "password",
      id: "modal-password-rewards-nlp",
      required: true,
      type: "password",
      autocomplete: "off",
    },
    3: {
      defaultValue: "true",
      value: "true",
      name: "showPassword",
      id: "show-password",
      required: false,
      type: "checkbox",
      autocomplete: "",
    },
    4: {
      defaultValue: "",
      value: "",
      name: "user",
      id: "modal-email-rewards",
      required: true,
      type: "text",
      autocomplete: "off",
    },
    5: {
      defaultValue: "",
      value: "",
      name: "password",
      id: "modal-password-rewards",
      required: true,
      type: "password",
      autocomplete: "off",
    },
    6: {
      defaultValue: "",
      value: "",
      name: "user",
      id: "modal-email-rewards",
      required: true,
      type: "text",
      autocomplete: "off",
    },
    7: {
      defaultValue: "",
      value: "",
      name: "password",
      id: "modal-password-rewards-nlp",
      required: true,
      type: "password",
      autocomplete: "off",
    },
    8: {
      defaultValue: "true",
      value: "true",
      name: "showPassword",
      id: "show-password",
      required: false,
      type: "checkbox",
      autocomplete: "",
    },
    9: {
      defaultValue: "",
      value: "",
      name: "email",
      id: "forgot-password",
      required: true,
      type: "email",
      autocomplete: "off",
    },
    10: {
      defaultValue: "",
      value: "",
      name: "email",
      id: "account-activation-email",
      required: true,
      type: "email",
      autocomplete: "off",
    },
    11: {
      defaultValue: "",
      value: "",
      name: "",
      id: "",
      required: false,
      type: "text",
      autocomplete: "off",
    },
    12: {
      defaultValue: "",
      value: "",
      name: "",
      id: "",
      required: false,
      type: "text",
      autocomplete: "off",
    },
    13: {
      defaultValue: "",
      value: "",
      name: "code",
      id: "modal-promocode-input",
      required: true,
      type: "text",
      autocomplete: "off",
    },
    14: {
      defaultValue: "",
      value: "",
      name: "user",
      id: "modal-email-rewards",
      required: true,
      type: "text",
      autocomplete: "username",
    },
    15: {
      defaultValue: "",
      value: "",
      name: "password",
      id: "modal-password-rewards-nlp",
      required: true,
      type: "password",
      autocomplete: "current-password",
    },
    16: {
      defaultValue: "true",
      value: "true",
      name: "showPassword",
      id: "show-password",
      required: false,
      type: "checkbox",
      autocomplete: "",
    },
    17: {
      defaultValue: "",
      value: "",
      name: "user",
      id: "modal-email-rewards",
      required: true,
      type: "text",
      autocomplete: "off",
    },
    18: {
      defaultValue: "",
      value: "",
      name: "password",
      id: "password-rewards-mobile-nlp",
      required: true,
      type: "password",
      autocomplete: "off",
    },
    19: {
      defaultValue: "true",
      value: "true",
      name: "showPassword",
      id: "show-password",
      required: false,
      type: "checkbox",
      autocomplete: "",
    },
    20: {
      defaultValue: "",
      value: "",
      name: "email",
      id: "login-first-attempt",
      required: true,
      type: "email",
      autocomplete: "off",
    },
    21: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-1",
      required: false,
      type: "number",
      autocomplete: "",
    },
    22: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-2",
      required: false,
      type: "number",
      autocomplete: "",
    },
    23: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-3",
      required: false,
      type: "number",
      autocomplete: "",
    },
    24: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-4",
      required: false,
      type: "number",
      autocomplete: "",
    },
    25: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-5",
      required: false,
      type: "number",
      autocomplete: "",
    },
    26: {
      defaultValue: "",
      value: "",
      name: "",
      id: "verification-code-6",
      required: false,
      type: "number",
      autocomplete: "",
    },
  };

  function createInput(index) {
    const data = input_map[index] || {
      defaultValue: "",
      value: "",
      name: "",
      id: "",
      required: false,
      type: "text",
      autocomplete: "",
    };

    let input = {};

    // 属性

    Object.defineProperties(input, {
      defaultValue: {
        get: function () {
          return data.defaultValue;
        },
        configurable: true,
        enumerable: true,
      },

      value: {
        get: function () {
          return data.value;
        },

        set: function (v) {
          data.value = v;
        },

        configurable: true,
        enumerable: true,
      },

      name: {
        get: function () {
          return data.name;
        },
        configurable: true,
      },

      id: {
        get: function () {
          return data.id;
        },
        configurable: true,
      },

      required: {
        get: function () {
          return data.required;
        },
        configurable: true,
      },

      type: {
        get: function () {
          return data.type;
        },
        configurable: true,
      },

      autocomplete: {
        get: function () {
          return data.autocomplete;
        },
        configurable: true,
      },
    });

    // getAttribute

    Object.defineProperty(input, "getAttribute", {
      value: function (attr) {
        // _log("input_" + index + ".getAttribute", attr);

        return data[attr] ?? null;
      },

      configurable: true,
      enumerable: false,
      writable: true,
    });

    secureNative(input.getAttribute, "getAttribute");

    // hasAttribute

    input.hasAttribute = function (attr) {
      return data[attr] !== undefined;
    };

    secureNative(input.hasAttribute, "hasAttribute");

    // getAttributeNames

    input.getAttributeNames = function () {
      return ["name", "id", "required", "type", "autocomplete"];
    };

    secureNative(input.getAttributeNames, "getAttributeNames");

    Object.setPrototypeOf(input, HTMLInputElement.prototype);

    obj_toString(input, "HTMLInputElement");

    // return watch(input, "input_" + index);
    return input;
  }

  // ===============================
  // 创建 27 个 input
  // ===============================

  const input_list = [];

  for (let i = 0; i < 27; i++) {
    input_list.push(createInput(i));
  }

  // ===============================
  // HTMLCollection
  // ===============================

  HTMLCollection = function () {
    debugger;
  };

  secureNative(HTMLCollection, "HTMLCollection");

  obj_toString(HTMLCollection.prototype, "HTMLCollection");

  // length

  Object.defineProperty(HTMLCollection.prototype, "length", {
    get: function () {
      return input_list.length;
    },

    configurable: true,
  });

  // 数字索引

  for (let i = 0; i < 27; i++) {
    Object.defineProperty(HTMLCollection.prototype, i, {
      get: function () {
        return input_list[i];
      },

      enumerable: true,
      configurable: true,
    });
  }

  // item

  HTMLCollection.prototype.item = function (index) {
    return input_list[index] || null;
  };

  secureNative(HTMLCollection.prototype.item, "item");

  // namedItem

  HTMLCollection.prototype.namedItem = function (name) {
    for (let i = 0; i < input_list.length; i++) {
      let el = input_list[i];

      if (el.id === name || el.name === name) {
        return el;
      }
    }

    return null;
  };

  secureNative(HTMLCollection.prototype.namedItem, "namedItem");

  _input = {};

  Object.setPrototypeOf(_input, HTMLCollection.prototype);

  obj_toString(_input, "HTMLCollection");

  // _input = watch(_input, "_input");

  HTMLDivElement = function () {
    debugger;
  };
  secureNative(HTMLDivElement, "HTMLDivElement");
  obj_toString(HTMLDivElement.prototype, "HTMLDivElement");

  HTMLDivElement.prototype.getElementsByTagName = function (args) {
    _log("div.getElementsByTagName", ...arguments);
    debugger;
  };
  secureNative(
    HTMLDivElement.prototype.getElementsByTagName,
    "getElementsByTagName",
  );

  div = {};
  install(div, {
    ATTRIBUTE_NODE: 2,
    baseURI: location.href,
  });
  Object.setPrototypeOf(div, HTMLDivElement.prototype);
  // div = watch(div, "div");

  HTMLHtmlElement = function () {
    debugger;
  };
  secureNative(HTMLHtmlElement, "HTMLHtmlElement");
  obj_toString(HTMLHtmlElement.prototype, "HTMLHtmlElement");
  HTMLHtmlElement.prototype.getAttribute = function (args) {
    // _log("documentElement.getAttribute", ...arguments);
    return null;
  };
  secureNative(HTMLHtmlElement.prototype.getAttribute, "getAttribute");
  documentElement = {};
  Object.setPrototypeOf(documentElement, HTMLHtmlElement.prototype);
  // documentElement = watch(documentElement, "documentElement");

  HTMLHeadElement = function () {
    debugger;
  };
  secureNative(HTMLHeadElement, "HTMLHeadElement");
  obj_toString(HTMLHeadElement.prototype, "HTMLHeadElement");
  HTMLHeadElement.prototype.appendChild = function (args) {
    // _log("head.appendChild", ...arguments);
  };
  secureNative(HTMLHeadElement.prototype.appendChild, "appendChild");

  head = {};
  Object.setPrototypeOf(head, HTMLHeadElement.prototype);
  // head = watch(head, "head");

  WebGLDebugRendererInfo = function () {
    debugger;
  };
  secureNative(WebGLDebugRendererInfo, "WebGLDebugRendererInfo");
  obj_toString(WebGLDebugRendererInfo.prototype, "WebGLDebugRendererInfo");
  webinfo = {};
  install(webinfo, {
    UNMASKED_VENDOR_WEBGL: 37445,
    UNMASKED_RENDERER_WEBGL: 37446,
  });
  Object.setPrototypeOf(webinfo, WebGLDebugRendererInfo.prototype);
  // webinfo = watch(webinfo, "webinfo");

  WebGLRenderingContext = function () {
    debugger;
  };
  secureNative(WebGLRenderingContext, "WebGLRenderingContext");
  obj_toString(WebGLRenderingContext.prototype, "WebGLRenderingContext");

  WebGLRenderingContext.prototype.getExtension = function (args) {
    // _log("webgl.getExtension", ...arguments);
    if (args === "WEBGL_debug_renderer_info") {
      return webinfo;
    }
    debugger;
  };
  secureNative(WebGLRenderingContext.prototype.getExtension, "getExtension");

  WebGLRenderingContext.prototype.getParameter = function (args) {
    // _log("webgl.getParameter", ...arguments);
    if (args === 37445) {
      return "Google Inc. (Apple)";
    } else if (args === 37446) {
      return "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)";
    }
    debugger;
  };
  secureNative(WebGLRenderingContext.prototype.getParameter, "getParameter");

  webgl = {};
  Object.setPrototypeOf(webgl, WebGLRenderingContext.prototype);
  // webgl = watch(webgl, "webgl");

  HTMLCanvasElement = function () {
    debugger;
  };
  secureNative(HTMLCanvasElement, "HTMLCanvasElement");
  obj_toString(HTMLCanvasElement.prototype, "HTMLCanvasElement");

  HTMLCanvasElement.prototype.getContext = function (args) {
    // _log("canvas.getContext", ...arguments);
    if (args === "webgl") {
      return webgl;
    }
    debugger;
  };
  secureNative(HTMLCanvasElement.prototype.getContext, "getContext");

  canvas = {};
  Object.setPrototypeOf(canvas, HTMLCanvasElement.prototype);
  // canvas = watch(canvas, "canvas");

  _Navigator = function () {
    debugger;
  };
  secureNative(_Navigator, "Navigator");
  obj_toString(_Navigator.prototype, "Navigator");
  install(_Navigator.prototype, {
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
    webdriver: false,
    hardwareConcurrency: 8,
    plugins: plugins,
    deviceMemory: 16,
  });
  _navigator = {};
  Object.setPrototypeOf(_navigator, _Navigator.prototype);
  // _navigator = watch(_navigator, "_navigator");

  _Document = function () {
    debugger;
  };
  secureNative(_Document, "Document");

  _Document.prototype.createElement = function (args) {
    // _log('_document.createElement("' + args + '")');
    if (args === "canvas") {
      return canvas;
    }
    debugger;
  };
  secureNative(_Document.prototype.createElement, "createElement");

  obj_toString(_Document.prototype, "Document");
  _HTMLDocument = function () {
    debugger;
  };
  secureNative(_HTMLDocument, "HTMLDocument");
  obj_toString(_HTMLDocument.prototype, "HTMLDocument");
  Object.setPrototypeOf(_HTMLDocument.prototype, _Document.prototype);
  _document = {};
  Object.setPrototypeOf(_document, _HTMLDocument.prototype);
  // _document = watch(_document, "_document");

  _Window = function () {
    debugger;
  };
  secureNative(_Window, "Window");
  obj_toString(_Window.prototype, "Window");
  contentWindow = {};
  install(contentWindow, {
    navigator: _navigator,
    document: _document,
  });
  Object.setPrototypeOf(contentWindow, _Window.prototype);
  // contentWindow = watch(contentWindow, "contentWindow");

  HTMLIFrameElement = function () {
    debugger;
  };
  secureNative(HTMLIFrameElement, "HTMLIFrameElement");
  obj_toString(HTMLIFrameElement.prototype, "HTMLIFrameElement");
  HTMLIFrameElement.prototype.remove = function () {};
  install(HTMLIFrameElement.prototype, {
    style: style,
    contentWindow: contentWindow,
  });
  iframe = {};
  Object.setPrototypeOf(iframe, HTMLIFrameElement.prototype);
  // iframe = watch(iframe, "iframe");

  HTMLInputElement = function () {
    debugger;
  };
  secureNative(HTMLInputElement, "HTMLInputElement");
  obj_toString(HTMLInputElement.prototype, "HTMLInputElement");
  HTMLInputElement.prototype.setAttribute = function (args) {
    // _log("input.setAttribute", ...arguments);
  };
  secureNative(HTMLInputElement.prototype.setAttribute, "setAttribute");

  HTMLInputElement.prototype.getAttribute = function (args) {
    _log("input.getAttribute", ...arguments);
    debugger;
  };
  secureNative(HTMLInputElement.prototype.getAttribute, "getAttribute");
  input = {};
  Object.setPrototypeOf(input, HTMLInputElement.prototype);
  // input = watch(input, "input");

  HTMLVideoElement = function () {
    debugger;
  };
  secureNative(HTMLVideoElement, "HTMLVideoElement");

  HTMLVideoElement.prototype.canPlayType = function (args) {
    // _log("video.canPlayType", ...arguments);
    return "probably";
  };
  secureNative(HTMLVideoElement.prototype.canPlayType, "canPlayType");

  obj_toString(HTMLVideoElement.prototype, "HTMLVideoElement");
  video = {};
  Object.setPrototypeOf(video, HTMLVideoElement.prototype);
  // video = watch(video, "video");

  HTMLAudioElement = function () {
    debugger;
  };
  secureNative(HTMLAudioElement, "HTMLAudioElement");

  HTMLAudioElement.prototype.canPlayType = function (args) {
    // _log("audio.canPlayType", ...arguments);
    return "probably";
  };
  secureNative(HTMLAudioElement.prototype.canPlayType, "canPlayType");

  obj_toString(HTMLAudioElement.prototype, "HTMLAudioElement");
  audio = {};
  Object.setPrototypeOf(audio, HTMLAudioElement.prototype);
  // audio = watch(audio, "audio");

  Document = function () {
    debugger;
  };
  secureNative(Document, "Document");

  Document.prototype.createElement = function (args) {
    // _log('document.createElement("' + args + '")');
    if (args === "span") {
      return span;
    } else if (args === "p") {
      return p;
    } else if (args === "div") {
      return div;
    } else if (args === "iframe") {
      return iframe;
    } else if (args === "canvas") {
      return canvas;
    } else if (args === "input") {
      return input;
    } else if (args === "audio") {
      return audio;
    } else if (args === "video") {
      return video;
    }
    debugger;
  };
  secureNative(Document.prototype.createElement, "createElement");

  Document.prototype.appendChild = function (args) {
    _log('document.appendChild("' + args + '")');
    debugger;
  };
  secureNative(Document.prototype.appendChild, "appendChild");

  Document.prototype.getElementsByTagName = function (args) {
    // _log('document.getElementsByTagName("' + args + '")');
    if (args === "input") {
      return _input;
    }
    debugger;
  };
  secureNative(Document.prototype.getElementsByTagName, "getElementsByTagName");

  Document.prototype.getElementById = function (args) {
    _log('document.getElementById("' + args + '")');
    debugger;
  };
  secureNative(Document.prototype.getElementById, "getElementById");

  Document.prototype.addEventListener = function (args) {
    // _log("document.addEventListener", ...arguments);
  };
  secureNative(Document.prototype.getElementById, "getElementById");

  install(Document.prototype, {
    location: location,
    currentScript: currentScript,
    URL: location.href,
    documentElement: documentElement,
    head: head,
    hidden: false,
    webkitHidden: false,
    cookie: cookie,
  });

  obj_toString(Document.prototype, "Document");
  HTMLDocument = function () {
    debugger;
  };
  secureNative(HTMLDocument, "HTMLDocument");
  obj_toString(HTMLDocument.prototype, "HTMLDocument");
  Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
  document = {};
  Object.setPrototypeOf(document, HTMLDocument.prototype);
  // document = watch(document, "document");

  MediaQueryList = function () {
    debugger;
  };
  secureNative(MediaQueryList, "MediaQueryList");
  matchesf = {};
  install(matchesf, {
    matches: false,
  });
  obj_toString(MediaQueryList.prototype, "MediaQueryList");
  Object.setPrototypeOf(matchesf, MediaQueryList.prototype);
  // matchesf = watch(matchesf, "matchesf");

  matchMedia = function (args) {
    // _log('matchMedia("' + args + '")');
    if (
      args === "(pointer:coarse)" ||
      args === "(max-width: 767px)" ||
      args === "(orientation: portrait)"
    ) {
      return matchesf;
    }
    debugger;
  };
  secureNative(matchMedia, "matchMedia");
  obj_toString(matchMedia.prototype, "matchMedia");

  AudioParam = function () {
    debugger;
  };
  secureNative(AudioParam, "AudioParam");
  obj_toString(AudioParam.prototype, "AudioParam");

  frequency = {};
  Object.setPrototypeOf(frequency, AudioParam.prototype);
  // frequency = watch(frequency, "frequency");

  threshold = {};
  Object.setPrototypeOf(threshold, AudioParam.prototype);
  // threshold = watch(threshold, "threshold");

  knee = {};
  Object.setPrototypeOf(knee, AudioParam.prototype);
  // knee = watch(knee, "knee");

  ratio = {};
  Object.setPrototypeOf(ratio, AudioParam.prototype);
  // ratio = watch(ratio, "ratio");

  attack = {};
  Object.setPrototypeOf(attack, AudioParam.prototype);
  // attack = watch(attack, "attack");

  release = {};
  Object.setPrototypeOf(release, AudioParam.prototype);
  // release = watch(release, "release");

  AudioDestinationNode = function () {
    debugger;
  };
  secureNative(AudioDestinationNode, "AudioDestinationNode");
  obj_toString(AudioDestinationNode.prototype, "AudioDestinationNode");
  destination = {};
  Object.setPrototypeOf(destination, AudioDestinationNode.prototype);
  // destination = watch(destination, "destination");

  DynamicsCompressorNode = function () {
    debugger;
  };
  secureNative(DynamicsCompressorNode, "DynamicsCompressorNode");
  obj_toString(DynamicsCompressorNode.prototype, "DynamicsCompressorNode");

  DynamicsCompressorNode.prototype.connect = function (args) {
    // _log("DynamicsCompressor.connect", ...arguments);
    return destination;
  };
  secureNative(DynamicsCompressorNode.prototype.connect, "connect");

  DynamicsCompressor = {};
  install(DynamicsCompressorNode.prototype, {
    threshold: threshold,
    knee: knee,
    ratio: ratio,
    attack: attack,
    release: release,
    reduction: 0,
  });
  Object.setPrototypeOf(DynamicsCompressor, DynamicsCompressorNode.prototype);
  // DynamicsCompressor = watch(DynamicsCompressor, "DynamicsCompressor");

  OscillatorNode = function () {
    debugger;
  };
  secureNative(OscillatorNode, "OscillatorNode");
  obj_toString(OscillatorNode.prototype, "OscillatorNode");
  OscillatorNode.prototype.connect = function (args) {
    // _log("Oscillator.connect", ...arguments);
    return DynamicsCompressor;
  };
  secureNative(OscillatorNode.prototype.connect, "connect");

  OscillatorNode.prototype.start = function (args) {
    // _log("Oscillator.start", ...arguments);
  };
  secureNative(OscillatorNode.prototype.start, "start");

  install(OscillatorNode.prototype, {
    frequency: frequency,
  });
  Oscillator = {};
  Object.setPrototypeOf(Oscillator, OscillatorNode.prototype);
  // Oscillator = watch(Oscillator, "Oscillator");

  OfflineAudioContext = function (args) {
    // _log("OfflineAudioContext", ...arguments);
  };
  secureNative(OfflineAudioContext, "OfflineAudioContext");
  obj_toString(OfflineAudioContext.prototype, "OfflineAudioContext");
  // OfflineAudioContext.prototype = watch(
  //   OfflineAudioContext.prototype,
  //   "OfflineAudioContext.prototype",
  // );
  OfflineAudioContext.prototype.createOscillator = function (args) {
    // _log("OfflineAudioContext.prototype.createOscillator", ...arguments);
    return Oscillator;
  };
  secureNative(
    OfflineAudioContext.prototype.createOscillator,
    "createOscillator",
  );

  mockBuffer = {};

  Object.defineProperty(mockBuffer, "_data", {
    value: null,
    writable: true,
    enumerable: false, // 设为 false 以防遍历检测
  });

  mockBuffer.getChannelData = function (channel) {
    // 如果还没有数据，则生成随机噪声
    if (!this._data) {
      // console.log("[Mock] 正在生成随机音频数据...");
      const data = new Float32Array(44100);
      for (let i = 0; i < data.length; i++) {
        // 生成 -1.0 到 1.0 之间的随机数
        data[i] = Math.random() * 2 - 1;
      }
      this._data = data;
    }
    return this._data;
  };
  secureNative(mockBuffer.getChannelData, "getChannelData");

  install(mockBuffer, {
    byteLength: 176400,
    byteOffset: 0,
    length: 44100,
    sampleRate: 44100,
    numberOfChannels: 1,
    duration: 1,
  });
  // mockBuffer = watch(mockBuffer, "mockBuffer");
  Rendering = new Promise((resolve) => {
    resolve(mockBuffer);
  });

  OfflineAudioContext.prototype.startRendering = function (args) {
    // _log("OfflineAudioContext.prototype.startRendering", ...arguments);
    return Rendering;
  };
  secureNative(OfflineAudioContext.prototype.startRendering, "startRendering");

  AnalyserNode = function () {
    debugger;
  };
  secureNative(AnalyserNode, "AnalyserNode");
  obj_toString(AnalyserNode.prototype, "AnalyserNode");
  AnalyserNode.prototype.getFloatFrequencyData = function (args) {
    // _log("Analyser.getFloatFrequencyData", ...arguments);
  };
  secureNative(
    AnalyserNode.prototype.getFloatFrequencyData,
    "getFloatFrequencyData",
  );

  AnalyserNode.prototype.getFloatTimeDomainData = function (args) {
    // _log("Analyser.getFloatTimeDomainData", ...arguments);
  };
  secureNative(
    AnalyserNode.prototype.getFloatTimeDomainData,
    "getFloatTimeDomainData",
  );

  install(AnalyserNode.prototype, {
    frequencyBinCount: 1024,
  });
  Analyser = {};
  Object.setPrototypeOf(Analyser, AnalyserNode.prototype);
  // Analyser = watch(Analyser, "Analyser");

  OfflineAudioContext.prototype.createAnalyser = function (args) {
    // _log("OfflineAudioContext.prototype.createAnalyser", ...arguments);
    return Analyser;
  };
  secureNative(OfflineAudioContext.prototype.createAnalyser, "createAnalyser");

  AudioBufferSourceNode = function () {
    debugger;
  };
  secureNative(AudioBufferSourceNode, "AudioBufferSourceNode");

  AudioBufferSourceNode.prototype.connect = function (args) {
    // _log("AudioBufferSource.connect", ...arguments);
    return Analyser;
  };
  secureNative(AudioBufferSourceNode.prototype.connect, "connect");

  AudioBufferSourceNode.prototype.start = function (args) {
    // _log("AudioBufferSource.start", ...arguments);
  };
  secureNative(AudioBufferSourceNode.prototype.start, "start");

  obj_toString(AudioBufferSourceNode.prototype, "AudioBufferSourceNode");
  AudioBufferSource = {};
  // AudioBufferSource = watch(AudioBufferSource, "AudioBufferSource");
  Object.setPrototypeOf(AudioBufferSource, AudioBufferSourceNode.prototype);

  OfflineAudioContext.prototype.createBufferSource = function (args) {
    // _log("OfflineAudioContext.prototype.createBufferSource", ...arguments);
    return AudioBufferSource;
  };
  secureNative(
    OfflineAudioContext.prototype.createBufferSource,
    "createBufferSource",
  );

  OfflineAudioContext.prototype.createDynamicsCompressor = function (args) {
    // _log("OfflineAudioContext.prototype.createDynamicsCompressor", ...arguments);
    return DynamicsCompressor;
  };
  secureNative(
    OfflineAudioContext.prototype.createDynamicsCompressor,
    "createDynamicsCompressor",
  );
  install(OfflineAudioContext.prototype, {
    destination: destination,
  });

  AudioContext = function (args) {
    // _log("AudioContext", ...arguments);
  };
  secureNative(AudioContext, "AudioContext");
  obj_toString(AudioContext.prototype, "AudioContext");

  var audiobuffer = {};
  // audiobuffer = watch(audiobuffer, "audiobuffer");
  decodedata = new Promise((resolve) => {
    resolve(audiobuffer);
  });

  AudioContext.prototype.decodeAudioData = function (args) {
    // _log("AudioContext.prototype.decodeAudioData", ...arguments);
    return decodedata;
  };
  secureNative(AudioContext.prototype.decodeAudioData, "decodeAudioData");

  var closebuffer = {};
  // closebuffer = watch(closebuffer, "closebuffer");
  closeobj = new Promise((resolve) => {
    resolve(closebuffer);
  });

  AudioContext.prototype.close = function (args) {
    // _log("AudioContext.prototype.close", ...arguments);
    return closeobj;
  };
  secureNative(AudioContext.prototype.close, "close");

  // AudioContext.prototype = watch(
  //   AudioContext.prototype,
  //   "AudioContext.prototype",
  // );
  install(AudioContext.prototype, {
    state: "suspended",
  });

  OffscreenCanvas = function (args) {
    // _log("OffscreenCanvas", ...arguments);
  };
  secureNative(OffscreenCanvas, "OffscreenCanvas");
  obj_toString(OffscreenCanvas.prototype, "OffscreenCanvas");
  // OffscreenCanvas.prototype = watch(
  //   OffscreenCanvas.prototype,
  //   "OffscreenCanvas.prototype",
  // );
  OffscreenCanvas.prototype.getContext = function (args) {
    // _log("OffscreenCanvas.prototype.getContext", ...arguments);
    if (args === "webgl" || args === "webgl2") {
      return webgl;
    }
  };
  secureNative(OffscreenCanvas.prototype.getContext, "getContext");

  AuthenticatorAssertionResponse = function () {
    debugger;
  };
  secureNative(
    AuthenticatorAssertionResponse,
    "AuthenticatorAssertionResponse",
  );

  AuthenticatorAttestationResponse = function () {
    debugger;
  };
  secureNative(
    AuthenticatorAttestationResponse,
    "AuthenticatorAttestationResponse",
  );

  AuthenticatorResponse = function () {
    debugger;
  };
  secureNative(AuthenticatorResponse, "AuthenticatorResponse");

  DeviceMotionEvent = function () {
    debugger;
  };
  secureNative(DeviceMotionEvent, "DeviceMotionEvent");

  DeviceOrientationEvent = function () {
    debugger;
  };
  secureNative(DeviceOrientationEvent, "DeviceOrientationEvent");

  HTMLElement = function () {
    debugger;
  };
  secureNative(HTMLElement, "HTMLElement");

  MediaMetadata = function () {
    debugger;
  };
  secureNative(MediaMetadata, "MediaMetadata");

  Notification = function () {
    debugger;
  };
  secureNative(Notification, "Notification");

  PointerEvent = function () {
    debugger;
  };
  secureNative(PointerEvent, "PointerEvent");

  PublicKeyCredential = function () {
    debugger;
  };
  secureNative(PublicKeyCredential, "PublicKeyCredential");

  PushManager = function () {
    debugger;
  };
  secureNative(PushManager, "PushManager");

  RTCPeerConnection = function () {
    debugger;
  };
  secureNative(RTCPeerConnection, "RTCPeerConnection");

  ServiceWorker = function () {
    debugger;
  };
  secureNative(ServiceWorker, "ServiceWorker");

  MessagePort = function () {
    debugger;
  };
  secureNative(MessagePort, "MessagePort");
  obj_toString(MessagePort.prototype, "MessagePort");

  MessagePort.prototype.start = function (args) {
    // _log("port.start", ...arguments);
  };
  secureNative(MessagePort.prototype.start, "start");
  port = {};

  Object.setPrototypeOf(port, MessagePort.prototype);
  // port = watch(port, "port");

  SharedWorker = function (args) {
    // _log("SharedWorker", ...arguments);
  };
  secureNative(SharedWorker, "SharedWorker");
  // SharedWorker.prototype = watch(
  //   SharedWorker.prototype,
  //   "SharedWorker.prototype",
  // );
  install(SharedWorker.prototype, {
    port: port,
  });

  TouchEvent = function () {
    debugger;
  };
  secureNative(TouchEvent, "TouchEvent");

  XPathResult = function () {
    debugger;
  };
  secureNative(XPathResult, "XPathResult");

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

  // chrome = watch(chrome, "chrome");

  webkitRTCPeerConnection = function () {
    debugger;
  };
  secureNative(webkitRTCPeerConnection, "RTCPeerConnection");

  secureNative(URL, "URL");

  IDBFactory = function () {
    debugger;
  };
  secureNative(IDBFactory, "IDBFactory");
  obj_toString(IDBFactory.prototype, "IDBFactory");
  indexedDB = {};
  Object.setPrototypeOf(indexedDB, IDBFactory.prototype);
  // indexedDB = watch(indexedDB, "indexedDB");

  CookieStore = function () {
    debugger;
  };
  secureNative(CookieStore, "CookieStore");
  obj_toString(CookieStore.prototype, "CookieStore");
  CookieStore.prototype.addEventListener = function () {
    // _log("cookieStore.addEventListener", ...arguments);
  };
  cookieStore = {};
  Object.setPrototypeOf(cookieStore, CookieStore.prototype);
  // cookieStore = watch(cookieStore, "cookieStore");

  SpeechSynthesis = function () {
    debugger;
  };
  secureNative(SpeechSynthesis, "SpeechSynthesis");
  obj_toString(SpeechSynthesis.prototype, "SpeechSynthesis");

  var res = {
    0: {
      default: true,
      lang: "zh-CN",
      localService: true,
      name: "婷婷",
      voiceURI: "婷婷",
    },
    1: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Albert",
      voiceURI: "Albert",
    },
    2: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Alice",
      voiceURI: "Alice",
    },
    3: {
      default: false,
      lang: "sv-SE",
      localService: true,
      name: "Alva",
      voiceURI: "Alva",
    },
    4: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Amélie",
      voiceURI: "Amélie",
    },
    5: {
      default: false,
      lang: "ms-MY",
      localService: true,
      name: "Amira",
      voiceURI: "Amira",
    },
    6: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Anna",
      voiceURI: "Anna",
    },
    7: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Bad News",
      voiceURI: "Bad News",
    },
    8: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Bahh",
      voiceURI: "Bahh",
    },
    9: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Bells",
      voiceURI: "Bells",
    },
    10: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Boing",
      voiceURI: "Boing",
    },
    11: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Bubbles",
      voiceURI: "Bubbles",
    },
    12: {
      default: false,
      lang: "he-IL",
      localService: true,
      name: "Carmit",
      voiceURI: "Carmit",
    },
    13: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Cellos",
      voiceURI: "Cellos",
    },
    14: {
      default: false,
      lang: "id-ID",
      localService: true,
      name: "Damayanti",
      voiceURI: "Damayanti",
    },
    15: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Daniel",
      voiceURI: "Daniel",
    },
    16: {
      default: false,
      lang: "bg-BG",
      localService: true,
      name: "Daria",
      voiceURI: "Daria",
    },
    17: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Eddy (中文（中国大陆）)",
      voiceURI: "Eddy (中文（中国大陆）)",
    },
    18: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Eddy (中文（台湾）)",
      voiceURI: "Eddy (中文（台湾）)",
    },
    19: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Eddy (德语（德国）)",
      voiceURI: "Eddy (德语（德国）)",
    },
    20: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Eddy (英语（英国）)",
      voiceURI: "Eddy (英语（英国）)",
    },
    21: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Eddy (英语（美国）)",
      voiceURI: "Eddy (英语（美国）)",
    },
    22: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Eddy (西班牙语（西班牙）)",
      voiceURI: "Eddy (西班牙语（西班牙）)",
    },
    23: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Eddy (西班牙语（墨西哥）)",
      voiceURI: "Eddy (西班牙语（墨西哥）)",
    },
    24: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Eddy (芬兰语（芬兰）)",
      voiceURI: "Eddy (芬兰语（芬兰）)",
    },
    25: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Eddy (法语（加拿大）)",
      voiceURI: "Eddy (法语（加拿大）)",
    },
    26: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Eddy (法语（法国）)",
      voiceURI: "Eddy (法语（法国）)",
    },
    27: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Eddy (意大利语（意大利）)",
      voiceURI: "Eddy (意大利语（意大利）)",
    },
    28: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Eddy (日语（日本）)",
      voiceURI: "Eddy (日语（日本）)",
    },
    29: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Eddy (韩语（韩国）)",
      voiceURI: "Eddy (韩语（韩国）)",
    },
    30: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Eddy (葡萄牙语（巴西）)",
      voiceURI: "Eddy (葡萄牙语（巴西）)",
    },
    31: {
      default: false,
      lang: "nl-BE",
      localService: true,
      name: "Ellen",
      voiceURI: "Ellen",
    },
    32: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Flo (中文（中国大陆）)",
      voiceURI: "Flo (中文（中国大陆）)",
    },
    33: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Flo (中文（台湾）)",
      voiceURI: "Flo (中文（台湾）)",
    },
    34: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Flo (德语（德国）)",
      voiceURI: "Flo (德语（德国）)",
    },
    35: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Flo (英语（英国）)",
      voiceURI: "Flo (英语（英国）)",
    },
    36: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Flo (英语（美国）)",
      voiceURI: "Flo (英语（美国）)",
    },
    37: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Flo (西班牙语（西班牙）)",
      voiceURI: "Flo (西班牙语（西班牙）)",
    },
    38: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Flo (西班牙语（墨西哥）)",
      voiceURI: "Flo (西班牙语（墨西哥）)",
    },
    39: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Flo (芬兰语（芬兰）)",
      voiceURI: "Flo (芬兰语（芬兰）)",
    },
    40: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Flo (法语（加拿大）)",
      voiceURI: "Flo (法语（加拿大）)",
    },
    41: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Flo (法语（法国）)",
      voiceURI: "Flo (法语（法国）)",
    },
    42: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Flo (意大利语（意大利）)",
      voiceURI: "Flo (意大利语（意大利）)",
    },
    43: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Flo (日语（日本）)",
      voiceURI: "Flo (日语（日本）)",
    },
    44: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Flo (韩语（韩国）)",
      voiceURI: "Flo (韩语（韩国）)",
    },
    45: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Flo (葡萄牙语（巴西）)",
      voiceURI: "Flo (葡萄牙语（巴西）)",
    },
    46: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Fred",
      voiceURI: "Fred",
    },
    47: {
      default: false,
      lang: "te-IN",
      localService: true,
      name: "Geeta",
      voiceURI: "Geeta",
    },
    48: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Good News",
      voiceURI: "Good News",
    },
    49: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Grandma (中文（中国大陆）)",
      voiceURI: "Grandma (中文（中国大陆）)",
    },
    50: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Grandma (中文（台湾）)",
      voiceURI: "Grandma (中文（台湾）)",
    },
    51: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Grandma (德语（德国）)",
      voiceURI: "Grandma (德语（德国）)",
    },
    52: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Grandma (英语（英国）)",
      voiceURI: "Grandma (英语（英国）)",
    },
    53: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Grandma (英语（美国）)",
      voiceURI: "Grandma (英语（美国）)",
    },
    54: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Grandma (西班牙语（西班牙）)",
      voiceURI: "Grandma (西班牙语（西班牙）)",
    },
    55: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Grandma (西班牙语（墨西哥）)",
      voiceURI: "Grandma (西班牙语（墨西哥）)",
    },
    56: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Grandma (芬兰语（芬兰）)",
      voiceURI: "Grandma (芬兰语（芬兰）)",
    },
    57: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Grandma (法语（加拿大）)",
      voiceURI: "Grandma (法语（加拿大）)",
    },
    58: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Grandma (法语（法国）)",
      voiceURI: "Grandma (法语（法国）)",
    },
    59: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Grandma (意大利语（意大利）)",
      voiceURI: "Grandma (意大利语（意大利）)",
    },
    60: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Grandma (日语（日本）)",
      voiceURI: "Grandma (日语（日本）)",
    },
    61: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Grandma (韩语（韩国）)",
      voiceURI: "Grandma (韩语（韩国）)",
    },
    62: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Grandma (葡萄牙语（巴西）)",
      voiceURI: "Grandma (葡萄牙语（巴西）)",
    },
    63: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Grandpa (中文（中国大陆）)",
      voiceURI: "Grandpa (中文（中国大陆）)",
    },
    64: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Grandpa (中文（台湾）)",
      voiceURI: "Grandpa (中文（台湾）)",
    },
    65: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Grandpa (德语（德国）)",
      voiceURI: "Grandpa (德语（德国）)",
    },
    66: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Grandpa (英语（英国）)",
      voiceURI: "Grandpa (英语（英国）)",
    },
    67: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Grandpa (英语（美国）)",
      voiceURI: "Grandpa (英语（美国）)",
    },
    68: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Grandpa (西班牙语（西班牙）)",
      voiceURI: "Grandpa (西班牙语（西班牙）)",
    },
    69: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Grandpa (西班牙语（墨西哥）)",
      voiceURI: "Grandpa (西班牙语（墨西哥）)",
    },
    70: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Grandpa (芬兰语（芬兰）)",
      voiceURI: "Grandpa (芬兰语（芬兰）)",
    },
    71: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Grandpa (法语（加拿大）)",
      voiceURI: "Grandpa (法语（加拿大）)",
    },
    72: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Grandpa (法语（法国）)",
      voiceURI: "Grandpa (法语（法国）)",
    },
    73: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Grandpa (意大利语（意大利）)",
      voiceURI: "Grandpa (意大利语（意大利）)",
    },
    74: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Grandpa (日语（日本）)",
      voiceURI: "Grandpa (日语（日本）)",
    },
    75: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Grandpa (韩语（韩国）)",
      voiceURI: "Grandpa (韩语（韩国）)",
    },
    76: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Grandpa (葡萄牙语（巴西）)",
      voiceURI: "Grandpa (葡萄牙语（巴西）)",
    },
    77: {
      default: false,
      lang: "ro-RO",
      localService: true,
      name: "Ioana",
      voiceURI: "Ioana",
    },
    78: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Jacques",
      voiceURI: "Jacques",
    },
    79: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Jester",
      voiceURI: "Jester",
    },
    80: {
      default: false,
      lang: "pt-PT",
      localService: true,
      name: "Joana",
      voiceURI: "Joana",
    },
    81: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Junior",
      voiceURI: "Junior",
    },
    82: {
      default: false,
      lang: "th-TH",
      localService: true,
      name: "Kanya",
      voiceURI: "Kanya",
    },
    83: {
      default: false,
      lang: "en-AU",
      localService: true,
      name: "Karen",
      voiceURI: "Karen",
    },
    84: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Kathy",
      voiceURI: "Kathy",
    },
    85: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Kyoko",
      voiceURI: "Kyoko",
    },
    86: {
      default: false,
      lang: "hr-HR",
      localService: true,
      name: "Lana",
      voiceURI: "Lana",
    },
    87: {
      default: false,
      lang: "sk-SK",
      localService: true,
      name: "Laura",
      voiceURI: "Laura",
    },
    88: {
      default: false,
      lang: "hi-IN",
      localService: true,
      name: "Lekha",
      voiceURI: "Lekha",
    },
    89: {
      default: false,
      lang: "uk-UA",
      localService: true,
      name: "Lesya",
      voiceURI: "Lesya",
    },
    90: {
      default: false,
      lang: "vi-VN",
      localService: true,
      name: "Linh",
      voiceURI: "Linh",
    },
    91: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Luciana",
      voiceURI: "Luciana",
    },
    92: {
      default: false,
      lang: "ar-001",
      localService: true,
      name: "Majed",
      voiceURI: "Majed",
    },
    93: {
      default: false,
      lang: "el-GR",
      localService: true,
      name: "Melina",
      voiceURI: "Melina",
    },
    94: {
      default: false,
      lang: "ru-RU",
      localService: true,
      name: "Milena",
      voiceURI: "Milena",
    },
    95: {
      default: false,
      lang: "en-IE",
      localService: true,
      name: "Moira",
      voiceURI: "Moira",
    },
    96: {
      default: false,
      lang: "ca-ES",
      localService: true,
      name: "Montse",
      voiceURI: "Montse",
    },
    97: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Mónica",
      voiceURI: "Mónica",
    },
    98: {
      default: false,
      lang: "nb-NO",
      localService: true,
      name: "Nora",
      voiceURI: "Nora",
    },
    99: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Organ",
      voiceURI: "Organ",
    },
    100: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Paulina",
      voiceURI: "Paulina",
    },
    101: {
      default: false,
      lang: "bn-IN",
      localService: true,
      name: "Piya",
      voiceURI: "Piya",
    },
    102: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Ralph",
      voiceURI: "Ralph",
    },
    103: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Reed (中文（中国大陆）)",
      voiceURI: "Reed (中文（中国大陆）)",
    },
    104: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Reed (中文（台湾）)",
      voiceURI: "Reed (中文（台湾）)",
    },
    105: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Reed (德语（德国）)",
      voiceURI: "Reed (德语（德国）)",
    },
    106: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Reed (英语（英国）)",
      voiceURI: "Reed (英语（英国）)",
    },
    107: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Reed (英语（美国）)",
      voiceURI: "Reed (英语（美国）)",
    },
    108: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Reed (西班牙语（西班牙）)",
      voiceURI: "Reed (西班牙语（西班牙）)",
    },
    109: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Reed (西班牙语（墨西哥）)",
      voiceURI: "Reed (西班牙语（墨西哥）)",
    },
    110: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Reed (芬兰语（芬兰）)",
      voiceURI: "Reed (芬兰语（芬兰）)",
    },
    111: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Reed (法语（加拿大）)",
      voiceURI: "Reed (法语（加拿大）)",
    },
    112: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Reed (意大利语（意大利）)",
      voiceURI: "Reed (意大利语（意大利）)",
    },
    113: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Reed (日语（日本）)",
      voiceURI: "Reed (日语（日本）)",
    },
    114: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Reed (韩语（韩国）)",
      voiceURI: "Reed (韩语（韩国）)",
    },
    115: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Reed (葡萄牙语（巴西）)",
      voiceURI: "Reed (葡萄牙语（巴西）)",
    },
    116: {
      default: false,
      lang: "en-IN",
      localService: true,
      name: "Rishi",
      voiceURI: "Rishi",
    },
    117: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Rocko (中文（中国大陆）)",
      voiceURI: "Rocko (中文（中国大陆）)",
    },
    118: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Rocko (中文（台湾）)",
      voiceURI: "Rocko (中文（台湾）)",
    },
    119: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Rocko (德语（德国）)",
      voiceURI: "Rocko (德语（德国）)",
    },
    120: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Rocko (英语（英国）)",
      voiceURI: "Rocko (英语（英国）)",
    },
    121: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Rocko (英语（美国）)",
      voiceURI: "Rocko (英语（美国）)",
    },
    122: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Rocko (西班牙语（西班牙）)",
      voiceURI: "Rocko (西班牙语（西班牙）)",
    },
    123: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Rocko (西班牙语（墨西哥）)",
      voiceURI: "Rocko (西班牙语（墨西哥）)",
    },
    124: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Rocko (芬兰语（芬兰）)",
      voiceURI: "Rocko (芬兰语（芬兰）)",
    },
    125: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Rocko (法语（加拿大）)",
      voiceURI: "Rocko (法语（加拿大）)",
    },
    126: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Rocko (法语（法国）)",
      voiceURI: "Rocko (法语（法国）)",
    },
    127: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Rocko (意大利语（意大利）)",
      voiceURI: "Rocko (意大利语（意大利）)",
    },
    128: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Rocko (日语（日本）)",
      voiceURI: "Rocko (日语（日本）)",
    },
    129: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Rocko (韩语（韩国）)",
      voiceURI: "Rocko (韩语（韩国）)",
    },
    130: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Rocko (葡萄牙语（巴西）)",
      voiceURI: "Rocko (葡萄牙语（巴西）)",
    },
    131: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Samantha",
      voiceURI: "Samantha",
    },
    132: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Sandy (中文（中国大陆）)",
      voiceURI: "Sandy (中文（中国大陆）)",
    },
    133: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Sandy (中文（台湾）)",
      voiceURI: "Sandy (中文（台湾）)",
    },
    134: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Sandy (德语（德国）)",
      voiceURI: "Sandy (德语（德国）)",
    },
    135: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Sandy (英语（英国）)",
      voiceURI: "Sandy (英语（英国）)",
    },
    136: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Sandy (英语（美国）)",
      voiceURI: "Sandy (英语（美国）)",
    },
    137: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Sandy (西班牙语（西班牙）)",
      voiceURI: "Sandy (西班牙语（西班牙）)",
    },
    138: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Sandy (西班牙语（墨西哥）)",
      voiceURI: "Sandy (西班牙语（墨西哥）)",
    },
    139: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Sandy (芬兰语（芬兰）)",
      voiceURI: "Sandy (芬兰语（芬兰）)",
    },
    140: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Sandy (法语（加拿大）)",
      voiceURI: "Sandy (法语（加拿大）)",
    },
    141: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Sandy (法语（法国）)",
      voiceURI: "Sandy (法语（法国）)",
    },
    142: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Sandy (意大利语（意大利）)",
      voiceURI: "Sandy (意大利语（意大利）)",
    },
    143: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Sandy (日语（日本）)",
      voiceURI: "Sandy (日语（日本）)",
    },
    144: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Sandy (韩语（韩国）)",
      voiceURI: "Sandy (韩语（韩国）)",
    },
    145: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Sandy (葡萄牙语（巴西）)",
      voiceURI: "Sandy (葡萄牙语（巴西）)",
    },
    146: {
      default: false,
      lang: "da-DK",
      localService: true,
      name: "Sara",
      voiceURI: "Sara",
    },
    147: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Satu",
      voiceURI: "Satu",
    },
    148: {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Shelley (中文（中国大陆）)",
      voiceURI: "Shelley (中文（中国大陆）)",
    },
    149: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "Shelley (中文（台湾）)",
      voiceURI: "Shelley (中文（台湾）)",
    },
    150: {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Shelley (德语（德国）)",
      voiceURI: "Shelley (德语（德国）)",
    },
    151: {
      default: false,
      lang: "en-GB",
      localService: true,
      name: "Shelley (英语（英国）)",
      voiceURI: "Shelley (英语（英国）)",
    },
    152: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Shelley (英语（美国）)",
      voiceURI: "Shelley (英语（美国）)",
    },
    153: {
      default: false,
      lang: "es-ES",
      localService: true,
      name: "Shelley (西班牙语（西班牙）)",
      voiceURI: "Shelley (西班牙语（西班牙）)",
    },
    154: {
      default: false,
      lang: "es-MX",
      localService: true,
      name: "Shelley (西班牙语（墨西哥）)",
      voiceURI: "Shelley (西班牙语（墨西哥）)",
    },
    155: {
      default: false,
      lang: "fi-FI",
      localService: true,
      name: "Shelley (芬兰语（芬兰）)",
      voiceURI: "Shelley (芬兰语（芬兰）)",
    },
    156: {
      default: false,
      lang: "fr-CA",
      localService: true,
      name: "Shelley (法语（加拿大）)",
      voiceURI: "Shelley (法语（加拿大）)",
    },
    157: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Shelley (法语（法国）)",
      voiceURI: "Shelley (法语（法国）)",
    },
    158: {
      default: false,
      lang: "it-IT",
      localService: true,
      name: "Shelley (意大利语（意大利）)",
      voiceURI: "Shelley (意大利语（意大利）)",
    },
    159: {
      default: false,
      lang: "ja-JP",
      localService: true,
      name: "Shelley (日语（日本）)",
      voiceURI: "Shelley (日语（日本）)",
    },
    160: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Shelley (韩语（韩国）)",
      voiceURI: "Shelley (韩语（韩国）)",
    },
    161: {
      default: false,
      lang: "pt-BR",
      localService: true,
      name: "Shelley (葡萄牙语（巴西）)",
      voiceURI: "Shelley (葡萄牙语（巴西）)",
    },
    162: {
      default: false,
      lang: "kn-IN",
      localService: true,
      name: "Soumya",
      voiceURI: "Soumya",
    },
    163: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Superstar",
      voiceURI: "Superstar",
    },
    164: {
      default: false,
      lang: "en-ZA",
      localService: true,
      name: "Tessa",
      voiceURI: "Tessa",
    },
    165: {
      default: false,
      lang: "fr-FR",
      localService: true,
      name: "Thomas",
      voiceURI: "Thomas",
    },
    166: {
      default: false,
      lang: "sl-SI",
      localService: true,
      name: "Tina",
      voiceURI: "Tina",
    },
    167: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Trinoids",
      voiceURI: "Trinoids",
    },
    168: {
      default: false,
      lang: "hu-HU",
      localService: true,
      name: "Tünde",
      voiceURI: "Tünde",
    },
    169: {
      default: false,
      lang: "ta-IN",
      localService: true,
      name: "Vani",
      voiceURI: "Vani",
    },
    170: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Whisper",
      voiceURI: "Whisper",
    },
    171: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Wobble",
      voiceURI: "Wobble",
    },
    172: {
      default: false,
      lang: "nl-NL",
      localService: true,
      name: "Xander",
      voiceURI: "Xander",
    },
    173: {
      default: false,
      lang: "tr-TR",
      localService: true,
      name: "Yelda",
      voiceURI: "Yelda",
    },
    174: {
      default: false,
      lang: "ko-KR",
      localService: true,
      name: "Yuna",
      voiceURI: "Yuna",
    },
    175: {
      default: false,
      lang: "en-US",
      localService: true,
      name: "Zarvox",
      voiceURI: "Zarvox",
    },
    176: {
      default: false,
      lang: "pl-PL",
      localService: true,
      name: "Zosia",
      voiceURI: "Zosia",
    },
    177: {
      default: false,
      lang: "cs-CZ",
      localService: true,
      name: "Zuzana",
      voiceURI: "Zuzana",
    },
    178: {
      default: false,
      lang: "yue-HK",
      localService: true,
      name: "善怡",
      voiceURI: "善怡",
    },
    179: {
      default: false,
      lang: "zh-TW",
      localService: true,
      name: "美嘉",
      voiceURI: "美嘉",
    },
    180: {
      default: false,
      lang: "de-DE",
      localService: false,
      name: "Google Deutsch",
      voiceURI: "Google Deutsch",
    },
    181: {
      default: false,
      lang: "en-US",
      localService: false,
      name: "Google US English",
      voiceURI: "Google US English",
    },
    182: {
      default: false,
      lang: "en-GB",
      localService: false,
      name: "Google UK English Female",
      voiceURI: "Google UK English Female",
    },
    183: {
      default: false,
      lang: "en-GB",
      localService: false,
      name: "Google UK English Male",
      voiceURI: "Google UK English Male",
    },
    184: {
      default: false,
      lang: "es-ES",
      localService: false,
      name: "Google español",
      voiceURI: "Google español",
    },
    185: {
      default: false,
      lang: "es-US",
      localService: false,
      name: "Google español de Estados Unidos",
      voiceURI: "Google español de Estados Unidos",
    },
    186: {
      default: false,
      lang: "fr-FR",
      localService: false,
      name: "Google français",
      voiceURI: "Google français",
    },
    187: {
      default: false,
      lang: "hi-IN",
      localService: false,
      name: "Google हिन्दी",
      voiceURI: "Google हिन्दी",
    },
    188: {
      default: false,
      lang: "id-ID",
      localService: false,
      name: "Google Bahasa Indonesia",
      voiceURI: "Google Bahasa Indonesia",
    },
    189: {
      default: false,
      lang: "it-IT",
      localService: false,
      name: "Google italiano",
      voiceURI: "Google italiano",
    },
    190: {
      default: false,
      lang: "ja-JP",
      localService: false,
      name: "Google 日本語",
      voiceURI: "Google 日本語",
    },
    191: {
      default: false,
      lang: "ko-KR",
      localService: false,
      name: "Google 한국의",
      voiceURI: "Google 한국의",
    },
    192: {
      default: false,
      lang: "nl-NL",
      localService: false,
      name: "Google Nederlands",
      voiceURI: "Google Nederlands",
    },
    193: {
      default: false,
      lang: "pl-PL",
      localService: false,
      name: "Google polski",
      voiceURI: "Google polski",
    },
    194: {
      default: false,
      lang: "pt-BR",
      localService: false,
      name: "Google português do Brasil",
      voiceURI: "Google português do Brasil",
    },
    195: {
      default: false,
      lang: "ru-RU",
      localService: false,
      name: "Google русский",
      voiceURI: "Google русский",
    },
    196: {
      default: false,
      lang: "zh-CN",
      localService: false,
      name: "Google 普通话（中国大陆）",
      voiceURI: "Google 普通话（中国大陆）",
    },
    197: {
      default: false,
      lang: "zh-HK",
      localService: false,
      name: "Google 粤語（香港）",
      voiceURI: "Google 粤語（香港）",
    },
    198: {
      default: false,
      lang: "zh-TW",
      localService: false,
      name: "Google 國語（臺灣）",
      voiceURI: "Google 國語（臺灣）",
    },
    length: 199,
  };

  SpeechSynthesis.prototype.getVoices = function (args) {
    // _log("speechSynthesis.getVoices", ...arguments);
    return res;
  };
  secureNative(SpeechSynthesis.prototype.getVoices, "speechSynthesis");

  Object.assign(SpeechSynthesis.prototype, {
    onvoiceschanged: null,
  });

  speechSynthesis = {};
  Object.setPrototypeOf(speechSynthesis, SpeechSynthesis.prototype);
  // speechSynthesis = watch(speechSynthesis, "speechSynthesis");

  FileReader = function () {
    debugger;
  };
  secureNative(FileReader, "FileReader");

  Window = function () {
    debugger;
  };
  secureNative(Window, "Window");
  window = top = self = frames = globalThis;
  window.crossOriginIsolated = false;
  window.innerHeight = 376;
  window.innerWidth = 1710;
  window.outerWidth = 1710;
  window.devicePixelRatio = 2;
  window.addEventListener = function (args) {
    // _log("window.addEventListener", ...arguments);
  };
  secureNative(window.addEventListener, "addEventListener");
  Object.setPrototypeOf(window, Window.prototype);
  obj_toString(window, "Window");
  // window = watch(window, "window");

  var code = js_code;
  eval(code);
})();
仅供学习参考，严谨非法用途


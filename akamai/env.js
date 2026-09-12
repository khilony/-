const { resolve } = require("dns");

var _require = require;

// ==========================================
// 1. 先用绝对安全的方式把 exit 提取出来，防止后续被 delete
// ==========================================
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

// ==========================================
// 2. 纯净 _log 提炼（修复盲读 process.stdout 导致的崩溃）
// ==========================================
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

// ==========================================
// 3. 环境无情清洗（保持你原有的清洗逻辑）
// ==========================================
delete navigator;
delete process;
delete localStorage;
delete sessionStorage;
delete Buffer;
delete buffer;
delete global;
delete require;
delete WebSocket;
delete Headers;
delete FormData;
delete Request;
__filename = undefined;
__dirname = undefined;

// setTimeout = function(){}
// setInterval = function(){}

// ==========================================
// 4. 迎合 Akamai 的影子环境补全
// ==========================================
if (typeof process === "undefined") {
  var process = {
    stdout: {
      write: function (msg) {
        // execjs环境忽略输出
      },
    },
    // 顺手挂载一个 exit 虚招，防止 Akamai 盲测 process.exit 导致崩溃
    exit: function (code) {
      if (typeof _native_exit === "function") {
        _native_exit(code || 0);
      }
    },
  };
}
// li = [];
mi = [];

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

//       if (name === "plugins" && value === undefined) {
//         li.push(property);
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

//       console.log("OwnKeys ||", "对象==>", name, "|| 所有键名==>", keys);

//       return keys;
//     },
//     construct: function (target, argumentsList, newTarget) {
//       var instance = Reflect.construct(target, argumentsList, newTarget);

//       console.log(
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

//       console.log(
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

// var _url = "/n09WpdlCA/AkXkhBil/w/NOriQhXrNGGcQN3r/KyMEeFx7bw/BjlqY1/ZpJAQC";
var _url = "占位符";
var cookie = "cookie";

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

list = [
  {
    voiceURI: "婷婷",
    lang: "zh-CN",
  },
  {
    voiceURI: "Albert",
    lang: "en-US",
  },
  {
    voiceURI: "Alice",
    lang: "it-IT",
  },
  {
    voiceURI: "Alva",
    lang: "sv-SE",
  },
  {
    voiceURI: "Amélie",
    lang: "fr-CA",
  },
  {
    voiceURI: "Amira",
    lang: "ms-MY",
  },
  {
    voiceURI: "Anna",
    lang: "de-DE",
  },
  {
    voiceURI: "Bad News",
    lang: "en-US",
  },
  {
    voiceURI: "Bahh",
    lang: "en-US",
  },
  {
    voiceURI: "Bells",
    lang: "en-US",
  },
  {
    voiceURI: "Boing",
    lang: "en-US",
  },
  {
    voiceURI: "Bubbles",
    lang: "en-US",
  },
  {
    voiceURI: "Carmit",
    lang: "he-IL",
  },
  {
    voiceURI: "Cellos",
    lang: "en-US",
  },
  {
    voiceURI: "Damayanti",
    lang: "id-ID",
  },
  {
    voiceURI: "Daniel",
    lang: "en-GB",
  },
  {
    voiceURI: "Daria",
    lang: "bg-BG",
  },
  {
    voiceURI: "Eddy (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Eddy (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Eddy (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Eddy (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Eddy (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Eddy (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Eddy (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Eddy (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Eddy (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Eddy (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Eddy (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Eddy (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Eddy (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Eddy (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Ellen",
    lang: "nl-BE",
  },
  {
    voiceURI: "Flo (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Flo (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Flo (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Flo (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Flo (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Flo (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Flo (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Flo (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Flo (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Flo (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Flo (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Flo (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Flo (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Flo (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Fred",
    lang: "en-US",
  },
  {
    voiceURI: "Geeta",
    lang: "te-IN",
  },
  {
    voiceURI: "Good News",
    lang: "en-US",
  },
  {
    voiceURI: "Grandma (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Grandma (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Grandma (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Grandma (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Grandma (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Grandma (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Grandma (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Grandma (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Grandma (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Grandma (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Grandma (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Grandma (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Grandma (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Grandma (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Grandpa (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Grandpa (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Grandpa (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Grandpa (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Grandpa (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Grandpa (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Grandpa (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Grandpa (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Grandpa (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Grandpa (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Grandpa (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Grandpa (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Grandpa (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Grandpa (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Ioana",
    lang: "ro-RO",
  },
  {
    voiceURI: "Jacques",
    lang: "fr-FR",
  },
  {
    voiceURI: "Jester",
    lang: "en-US",
  },
  {
    voiceURI: "Joana",
    lang: "pt-PT",
  },
  {
    voiceURI: "Junior",
    lang: "en-US",
  },
  {
    voiceURI: "Kanya",
    lang: "th-TH",
  },
  {
    voiceURI: "Karen",
    lang: "en-AU",
  },
  {
    voiceURI: "Kathy",
    lang: "en-US",
  },
  {
    voiceURI: "Kyoko",
    lang: "ja-JP",
  },
  {
    voiceURI: "Lana",
    lang: "hr-HR",
  },
  {
    voiceURI: "Laura",
    lang: "sk-SK",
  },
  {
    voiceURI: "Lekha",
    lang: "hi-IN",
  },
  {
    voiceURI: "Lesya",
    lang: "uk-UA",
  },
  {
    voiceURI: "Linh",
    lang: "vi-VN",
  },
  {
    voiceURI: "Luciana",
    lang: "pt-BR",
  },
  {
    voiceURI: "Majed",
    lang: "ar-001",
  },
  {
    voiceURI: "Melina",
    lang: "el-GR",
  },
  {
    voiceURI: "Milena",
    lang: "ru-RU",
  },
  {
    voiceURI: "Moira",
    lang: "en-IE",
  },
  {
    voiceURI: "Montse",
    lang: "ca-ES",
  },
  {
    voiceURI: "Mónica",
    lang: "es-ES",
  },
  {
    voiceURI: "Nora",
    lang: "nb-NO",
  },
  {
    voiceURI: "Organ",
    lang: "en-US",
  },
  {
    voiceURI: "Paulina",
    lang: "es-MX",
  },
  {
    voiceURI: "Piya",
    lang: "bn-IN",
  },
  {
    voiceURI: "Ralph",
    lang: "en-US",
  },
  {
    voiceURI: "Reed (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Reed (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Reed (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Reed (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Reed (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Reed (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Reed (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Reed (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Reed (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Reed (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Reed (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Reed (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Reed (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Rishi",
    lang: "en-IN",
  },
  {
    voiceURI: "Rocko (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Rocko (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Rocko (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Rocko (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Rocko (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Rocko (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Rocko (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Rocko (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Rocko (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Rocko (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Rocko (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Rocko (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Rocko (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Rocko (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Samantha",
    lang: "en-US",
  },
  {
    voiceURI: "Sandy (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Sandy (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Sandy (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Sandy (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Sandy (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Sandy (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Sandy (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Sandy (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Sandy (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Sandy (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Sandy (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Sandy (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Sandy (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Sandy (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Sara",
    lang: "da-DK",
  },
  {
    voiceURI: "Satu",
    lang: "fi-FI",
  },
  {
    voiceURI: "Shelley (中文（中国大陆）)",
    lang: "zh-CN",
  },
  {
    voiceURI: "Shelley (中文（台湾）)",
    lang: "zh-TW",
  },
  {
    voiceURI: "Shelley (德语（德国）)",
    lang: "de-DE",
  },
  {
    voiceURI: "Shelley (英语（英国）)",
    lang: "en-GB",
  },
  {
    voiceURI: "Shelley (英语（美国）)",
    lang: "en-US",
  },
  {
    voiceURI: "Shelley (西班牙语（西班牙）)",
    lang: "es-ES",
  },
  {
    voiceURI: "Shelley (西班牙语（墨西哥）)",
    lang: "es-MX",
  },
  {
    voiceURI: "Shelley (芬兰语（芬兰）)",
    lang: "fi-FI",
  },
  {
    voiceURI: "Shelley (法语（加拿大）)",
    lang: "fr-CA",
  },
  {
    voiceURI: "Shelley (法语（法国）)",
    lang: "fr-FR",
  },
  {
    voiceURI: "Shelley (意大利语（意大利）)",
    lang: "it-IT",
  },
  {
    voiceURI: "Shelley (日语（日本）)",
    lang: "ja-JP",
  },
  {
    voiceURI: "Shelley (韩语（韩国）)",
    lang: "ko-KR",
  },
  {
    voiceURI: "Shelley (葡萄牙语（巴西）)",
    lang: "pt-BR",
  },
  {
    voiceURI: "Soumya",
    lang: "kn-IN",
  },
  {
    voiceURI: "Superstar",
    lang: "en-US",
  },
  {
    voiceURI: "Tessa",
    lang: "en-ZA",
  },
  {
    voiceURI: "Thomas",
    lang: "fr-FR",
  },
  {
    voiceURI: "Tina",
    lang: "sl-SI",
  },
  {
    voiceURI: "Trinoids",
    lang: "en-US",
  },
  {
    voiceURI: "Tünde",
    lang: "hu-HU",
  },
  {
    voiceURI: "Vani",
    lang: "ta-IN",
  },
  {
    voiceURI: "Whisper",
    lang: "en-US",
  },
  {
    voiceURI: "Wobble",
    lang: "en-US",
  },
  {
    voiceURI: "Xander",
    lang: "nl-NL",
  },
  {
    voiceURI: "Yelda",
    lang: "tr-TR",
  },
  {
    voiceURI: "Yuna",
    lang: "ko-KR",
  },
  {
    voiceURI: "Zarvox",
    lang: "en-US",
  },
  {
    voiceURI: "Zosia",
    lang: "pl-PL",
  },
  {
    voiceURI: "Zuzana",
    lang: "cs-CZ",
  },
  {
    voiceURI: "善怡",
    lang: "yue-HK",
  },
  {
    voiceURI: "美嘉",
    lang: "zh-TW",
  },
  {
    voiceURI: "Google Deutsch",
    lang: "de-DE",
  },
  {
    voiceURI: "Google US English",
    lang: "en-US",
  },
  {
    voiceURI: "Google UK English Female",
    lang: "en-GB",
  },
  {
    voiceURI: "Google UK English Male",
    lang: "en-GB",
  },
  {
    voiceURI: "Google español",
    lang: "es-ES",
  },
  {
    voiceURI: "Google español de Estados Unidos",
    lang: "es-US",
  },
  {
    voiceURI: "Google français",
    lang: "fr-FR",
  },
  {
    voiceURI: "Google हिन्दी",
    lang: "hi-IN",
  },
  {
    voiceURI: "Google Bahasa Indonesia",
    lang: "id-ID",
  },
  {
    voiceURI: "Google italiano",
    lang: "it-IT",
  },
  {
    voiceURI: "Google 日本語",
    lang: "ja-JP",
  },
  {
    voiceURI: "Google 한국의",
    lang: "ko-KR",
  },
  {
    voiceURI: "Google Nederlands",
    lang: "nl-NL",
  },
  {
    voiceURI: "Google polski",
    lang: "pl-PL",
  },
  {
    voiceURI: "Google português do Brasil",
    lang: "pt-BR",
  },
  {
    voiceURI: "Google русский",
    lang: "ru-RU",
  },
  {
    voiceURI: "Google 普通话（中国大陆）",
    lang: "zh-CN",
  },
  {
    voiceURI: "Google 粤語（香港）",
    lang: "zh-HK",
  },
  {
    voiceURI: "Google 國語（臺灣）",
    lang: "zh-TW",
  },
];

(function () {
  function XMLHttpRequest() {
    // _log("new XMLHttpRequest");

    this.readyState = 0; // UNSENT

    this.status = 0;
    this.statusText = "";

    this.response = null;
    this.responseText = "";

    this.responseType = "";

    this.timeout = 0;

    this.withCredentials = false;

    this.method = null;
    this.url = null;
    this.async = true;

    this.requestHeaders = {};

    this.responseHeaders = {
      "content-type": "application/json",
    };

    this.requestBody = null;

    this.onreadystatechange = null;

    this.onload = null;

    this.onerror = null;

    this.onabort = null;

    this.ontimeout = null;

    this.onloadstart = null;

    this.onloadend = null;

    this.upload = {
      addEventListener: function (type, callback) {
        // _log("xhr.upload.addEventListener", type);
      },

      removeEventListener: function () {},
    };
  }

  secureNative(XMLHttpRequest, "XMLHttpRequest");

  obj_toString(XMLHttpRequest.prototype, "XMLHttpRequest");

  /*
   * readyState:
   *
   * 0 UNSENT
   * 1 OPENED
   * 2 HEADERS_RECEIVED
   * 3 LOADING
   * 4 DONE
   *
   */

  XMLHttpRequest.prototype.open = function (method, url, async) {
    // _log("XHR.open", ...arguments);

    this.method = method;

    this.url = url;

    this.async = async !== false;

    this.readyState = 1;

    if (typeof this.onreadystatechange === "function") {
      this.onreadystatechange();
    }
  };

  secureNative(XMLHttpRequest.prototype.open, "open");

  XMLHttpRequest.prototype.setRequestHeader = function (key, value) {
    _log("XHR.setRequestHeader", key, value);

    if (!this.requestHeaders[key]) {
      this.requestHeaders[key] = value;
    } else {
      this.requestHeaders[key] += ", " + value;
    }
  };

  secureNative(XMLHttpRequest.prototype.setRequestHeader, "setRequestHeader");

  XMLHttpRequest.prototype.send = function (body) {
    // _log("XHR.send", body);

    this.requestBody = body;

    /*
     * 捕获 sensor_data
     */
    mi.push(body);
    if (mi.length === 4) {
      _log(mi[3]);
      _native_exit(0);
    }

    try {
      if (typeof body === "string" && body.includes("sensor_data")) {
        // _log("FOUND sensor_data", body);

        if (typeof xhr_send_outputs !== "undefined") {
          xhr_send_outputs.push(body);
        }
      }
    } catch (e) {}

    if (typeof this.onloadstart === "function") {
      this.onloadstart();
    }

    let self = this;

    setTimeout(function () {
      /*
       * HEADERS_RECEIVED
       */

      self.readyState = 2;

      self.status = 200;

      if (typeof self.onreadystatechange === "function") {
        self.onreadystatechange();
      }

      /*
       * LOADING
       */

      self.readyState = 3;

      if (typeof self.onreadystatechange === "function") {
        self.onreadystatechange();
      }

      /*
       * DONE
       */

      self.responseText = JSON.stringify({
        success: true,
      });

      self.response = self.responseText;

      self.readyState = 4;

      if (typeof self.onreadystatechange === "function") {
        self.onreadystatechange();
      }

      if (typeof self.onload === "function") {
        self.onload();
      }

      if (typeof self.onloadend === "function") {
        self.onloadend();
      }
    }, 20);
  };

  secureNative(XMLHttpRequest.prototype.send, "send");

  XMLHttpRequest.prototype.abort = function () {
    _log("XHR.abort");

    this.readyState = 0;

    if (typeof this.onabort === "function") {
      this.onabort();
    }
  };

  secureNative(XMLHttpRequest.prototype.abort, "abort");

  XMLHttpRequest.prototype.getResponseHeader = function (name) {
    _log("XHR.getResponseHeader", name);

    return this.responseHeaders[name] || null;
  };

  secureNative(XMLHttpRequest.prototype.getResponseHeader, "getResponseHeader");

  XMLHttpRequest.prototype.getAllResponseHeaders = function () {
    let result = "";

    for (let key in this.responseHeaders) {
      result += key + ": " + this.responseHeaders[key] + "\r\n";
    }

    return result;
  };

  secureNative(
    XMLHttpRequest.prototype.getAllResponseHeaders,
    "getAllResponseHeaders",
  );

  XMLHttpRequest.prototype.overrideMimeType = function (type) {
    this.mimeType = type;
  };

  secureNative(XMLHttpRequest.prototype.overrideMimeType, "overrideMimeType");

  Object.defineProperty(XMLHttpRequest.prototype, "constructor", {
    value: XMLHttpRequest,
    enumerable: false,
  });

  Object.defineProperty(XMLHttpRequest.prototype, Symbol.toStringTag, {
    value: "XMLHttpRequest",
    configurable: true,
  });

  globalThis.XMLHttpRequest = XMLHttpRequest;
})();

Storage = function () {};
secureNative(Storage, "Storage");
obj_toString(Storage.prototype, "Storage");

Storage.prototype.setItem = function (args) {
  // _log("setItem", ...arguments);
};
secureNative(Storage.prototype.setItem, "setItem");

Storage.prototype.removeItem = function (args) {
  // _log("removeItem", ...arguments);
};
secureNative(Storage.prototype.removeItem, "removeItem");

Storage.prototype.getItem = function (args) {
  // _log("getItem", ...arguments);
  if (args === "TAB_ID") {
    return null;
  }
};
secureNative(Storage.prototype.getItem, "getItem");

localStorage = {};
Object.setPrototypeOf(localStorage, Storage.prototype);
// localStorage = watch(localStorage, "localStorage");

sessionStorage = {};
Object.setPrototypeOf(sessionStorage, Storage.prototype);
// sessionStorage = watch(sessionStorage, "sessionStorage");

History = function () {};
secureNative(History, "History");
obj_toString(History.prototype, "History");

History.prototype.pushState = function () {};
secureNative(History.prototype.pushState, "pushState");

History.prototype.replaceState = function () {};
secureNative(History.prototype.replaceState, "replaceState");

history = {};
Object.setPrototypeOf(history, History.prototype);
// history = watch(history, "history");

Screen = function () {};
secureNative(Screen, "Screen");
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
obj_toString(Screen.prototype, "Screen");
// screen = watch(screen, "screen");

DeprecatedStorageQuota = function () {};
secureNative(DeprecatedStorageQuota, "DeprecatedStorageQuota");
obj_toString(DeprecatedStorageQuota.prototype, "DeprecatedStorageQuota");
webkitTemporaryStorage = {};
Object.setPrototypeOf(webkitTemporaryStorage, DeprecatedStorageQuota.prototype);
// webkitTemporaryStorage = watch(
//   webkitTemporaryStorage,
//   "webkitTemporaryStorage",
// );

ServiceWorkerContainer = function () {};
secureNative(ServiceWorkerContainer, "ServiceWorkerContainer");
obj_toString(ServiceWorkerContainer.prototype, "ServiceWorkerContainer");

serviceWorker = {};
Object.setPrototypeOf(serviceWorker, ServiceWorkerContainer.prototype);
// serviceWorker = watch(serviceWorker, "serviceWorker");

StorageManager = function () {};
secureNative(StorageManager, "StorageManager");

StorageManager.prototype.estimate = function () {
  // _log("StorageManager.estimate", ...arguments);

  return new Promise((resolve) => {
    resolve({
      quota: 10737418240, // 10GB

      usage: 123456,

      usageDetails: {
        indexedDB: 0,
        caches: 0,
        serviceWorker: 0,
      },
    });
  });
};

secureNative(StorageManager.prototype.estimate, "estimate");

_storage = {};
Object.setPrototypeOf(_storage, StorageManager.prototype);
obj_toString(StorageManager.prototype, "StorageManager");
// _storage = watch(_storage, "_storage");

Permissions = function () {};
secureNative(Permissions, "Permissions");
obj_toString(Permissions.prototype, "Permissions");

Permissions.prototype.query = function (permissionDesc) {
  //   _log("navigator.permissions.query", ...arguments);

  // 1. 【高频变动后缀配置】—— 你后面直接来这里改这个变量即可
  const dynamicSuffix = _url;

  // 拼接成完整的伪装目标 URL
  const currentFullUrl = `https://www.radissonhotels.com${dynamicSuffix}`;

  // 2. 【核心防御】：拦截反爬故意传入的非对象钓鱼参数 (例如字符串 "{name: 'speaker'}")
  if (permissionDesc === null || typeof permissionDesc !== "object") {
    return new Promise((resolve, reject) => {
      const errMsg =
        "Failed to execute 'query' on 'Permissions': parameter 1 is not of type 'object'.";
      const err = new TypeError(errMsg);

      // 3. 【完美缝合】：用上面配置好的 URL，组装出反爬虫钓鱼所需的特定残缺堆栈
      const fakeStack =
        `TypeError: parameter 1 is not of type 'object'.\n` +
        `    at eval (eval at <anonymous> (${currentFullUrl}:1:1), <anonymous>:2:23)\n` +
        `    at ${currentFullUrl}:1:1`;

      // 4. 将伪装堆栈锁进 Error 对象中
      Object.defineProperty(err, "stack", {
        value: fakeStack,
        writable: true,
        configurable: true,
        enumerable: false,
      });

      Object.defineProperty(err, "message", {
        value: errMsg,
        writable: true,
        configurable: true,
        enumerable: true,
      });

      // 异步抛出 Reject，行为与真机完全对齐
      reject(err);
    });
  }

  // 5. 正常参数的逻辑分支 (如传入正确的 {name: 'notifications'})
  return new Promise((resolve) => {
    const name = permissionDesc.name || "";

    // ─── 【指纹加固】：动态确保 PermissionStatus 桩环境极其纯正 ───
    if (typeof PermissionStatus === "undefined") {
      PermissionStatus = function PermissionStatus() {
        throw new TypeError(
          "Failed to construct 'PermissionStatus': Illegal constructor",
        );
      };
      if (typeof secureNative === "function")
        secureNative(PermissionStatus, "PermissionStatus");

      // 真实浏览器中继承自 EventTarget（若环境无则继承 Object）
      PermissionStatus.prototype = Object.create(
        typeof EventTarget !== "undefined"
          ? EventTarget.prototype
          : Object.prototype,
      );

      Object.defineProperty(PermissionStatus.prototype, "constructor", {
        value: PermissionStatus,
        writable: true,
        configurable: true,
        enumerable: false,
      });

      // 挂载 Symbol.toStringTag，让 Object.prototype.toString.call(status) 完美输出 "[object PermissionStatus]"
      if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
        Object.defineProperty(PermissionStatus.prototype, Symbol.toStringTag, {
          value: "PermissionStatus",
          writable: false,
          configurable: true,
          enumerable: false,
        });
      }

      window.PermissionStatus = PermissionStatus;
    }

    const permissionStatus = Object.create(PermissionStatus.prototype);

    let stateVal = "prompt";
    if (name === "notifications") stateVal = "default";

    // 真实浏览器中 state 是定义在原型链上的 getter，这里进行精准还原
    const stateGetter = function state() {
      if (this === PermissionStatus.prototype) return undefined;
      if (
        !(this instanceof PermissionStatus) &&
        Object.prototype.toString.call(this) !== "[object PermissionStatus]"
      ) {
        throw new TypeError(
          "Failed to read the 'state' property from 'PermissionStatus': Illegal invocation",
        );
      }
      return stateVal;
    };
    if (typeof secureNative === "function")
      secureNative(stateGetter, "get state");

    Object.defineProperty(PermissionStatus.prototype, "state", {
      get: stateGetter,
      set: undefined,
      configurable: true,
      enumerable: true,
    });

    Object.defineProperties(permissionStatus, {
      onchange: {
        value: null,
        writable: true,
        enumerable: true,
        configurable: true,
      },
      // ─── 【绝密防线】：显式为实例注入值为 undefined 的 then 属性 ───
      // 当反爬虫或者 V8 底层尝试去盲读 .then 时，会直接命中这个基础属性描述符，
      // 从而不再去向上查找或者触发 Proxy 复杂的 get 陷阱，防止抛出 incompatible receiver 错误！
      then: {
        value: undefined,
        writable: false,
        configurable: true,
        enumerable: false,
      },
    });

    // const wrappedStatus = watch(permissionStatus, `PermissionStatus_${name}`);
    const wrappedStatus = permissionStatus;
    resolve(wrappedStatus);
  });
};

secureNative(Permissions.prototype.query, "query");

permissions = {};
Object.setPrototypeOf(permissions, Permissions.prototype);
// permissions = watch(permissions, "permissions");

MediaSession = function () {};
secureNative(MediaSession, "MediaSession");
mediaSession = {};
Object.setPrototypeOf(mediaSession, MediaSession.prototype);
obj_toString(MediaSession.prototype, "MediaSession");
// mediaSession = watch(mediaSession, "mediaSession");

MediaDevices = function () {};
secureNative(MediaDevices, "MediaDevices");
mediaDevices = {};
Object.setPrototypeOf(mediaDevices, MediaDevices.prototype);
obj_toString(MediaDevices.prototype, "MediaDevices");
// mediaDevices = watch(mediaDevices, "mediaDevices");

CredentialsContainer = function () {};
secureNative(CredentialsContainer, "CredentialsContainer");
obj_toString(CredentialsContainer.prototype, "CredentialsContainer");
credentials = {};
Object.setPrototypeOf(credentials, CredentialsContainer.prototype);
// credentials = watch(credentials, "credentials");

NetworkInformation = function () {};
secureNative(NetworkInformation, "NetworkInformation");
install(NetworkInformation.prototype, {
  downlink: 10,
  effectiveType: "4g",
  onchange: null,
  rtt: 250,
  saveData: false,
});
connection = {};
Object.setPrototypeOf(connection, NetworkInformation.prototype);
obj_toString(NetworkInformation.prototype, "NetworkInformation");
// connection = watch(connection, "connection");

Bluetooth = function () {};
secureNative(Bluetooth, "Bluetooth");
obj_toString(Bluetooth.prototype, "Bluetooth");
bluetooth = {};
Object.setPrototypeOf(bluetooth, Bluetooth.prototype);
// bluetooth = watch(bluetooth, "bluetooth");

MimeType = function () {};
secureNative(MimeType, "MimeType");
obj_toString(MimeType.prototype, "MimeType");
install(MimeType.prototype, {
  enabledPlugin: {},
});
mimeType = {};
Object.setPrototypeOf(mimeType, MimeType.prototype);
// mimeType = watch(mimeType, "mimeType");

Plugin = function () {};
secureNative(Plugin, "Plugin");
install(Plugin.prototype, {
  0: mimeType,
});
plug_0 = {};
obj_toString(Plugin.prototype, "Plugin");
Object.setPrototypeOf(plug_0, Plugin.prototype);
// plug_0 = watch(plug_0, "plug_0");

PluginArray = function () {};
secureNative(PluginArray, "PluginArray");
obj_toString(PluginArray.prototype, "PluginArray");
install(PluginArray.prototype, {
  length: 5,
  0: plug_0,
  "Chrome PDF Viewer": {},
});
PluginArray.prototype.item = function (args) {
  // _log("plugins.item", ...arguments);
  return plug_0;
};
secureNative(PluginArray.prototype.item, "item");

PluginArray.prototype.refresh = function (args) {
  _log("plugins.refresh", ...arguments);
  return undefined;
};
secureNative(PluginArray.prototype.refresh, "refresh");

plugins = {};
Object.setPrototypeOf(plugins, PluginArray.prototype);
// plugins = watch(plugins, "plugins");

NavigatorUAData = function () {};
secureNative(NavigatorUAData, "NavigatorUAData");

// 1. 提取出你需要返回的高熵指纹数据（数据可根据你的真机环境自行修改）
const highEntropyPoolData = {
  architecture: "x86",
  bitness: "64",
  brands: [
    { brand: "Google Chrome", version: "130" },
    { brand: "Not?A_Brand", version: "99" },
    { brand: "Chromium", version: "130" },
  ],
  mobile: false,
  model: "",
  platform: "Windows",
  platformVersion: "15.0.0",
  uaFullVersion: "130.0.6723.70",
  wow64: false,
  fullVersionList: [
    { brand: "Google Chrome", version: "130.0.6723.70" },
    { brand: "Not?A_Brand", version: "99.0.0.0" },
    { brand: "Chromium", version: "130.0.6723.70" },
  ],
};

// 2. 在你原有的函数基础上进行扩展
NavigatorUAData.prototype.getHighEntropyValues = function (hints) {
  // 保持你原有的日志输出
  //   _log("userAgentData.getHighEntropyValues", ...arguments);

  // 防御性策略：如果反爬故意传了错的参数来钓鱼，主动抛出伪造堆栈的错误
  if (!Array.isArray(hints)) {
    const err = new TypeError(
      "Failed to execute 'getHighEntropyValues' on 'NavigatorUAData': The provided value is not a sequence.",
    );

    const dynamicSuffix = _url;

    const fakeUrl = `https://www.radissonhotels.com/${dynamicSuffix}:1:1`;
    Object.defineProperty(err, "stack", {
      get: () =>
        `TypeError: ${err.message}\n    at eval (eval at <anonymous> (${fakeUrl}), <anonymous>:1:3)\n    at ${fakeUrl}`,
      configurable: true,
      enumerable: true,
    });
    throw err;
  }

  // 根据传入的 hints 数组，动态组装返回的对象（防止一次性全返回被反爬察觉）
  const result = {
    brands: highEntropyPoolData.brands,
    mobile: highEntropyPoolData.mobile,
    platform: highEntropyPoolData.platform,
  };

  hints.forEach((hint) => {
    if (highEntropyPoolData.hasOwnProperty(hint)) {
      result[hint] = highEntropyPoolData[hint];
    }
  });

  // 3. 返回 Promise
  const p = new Promise((resolve) => {
    setTimeout(() => {
      // 内部的对象允许被 watch，因为它是普通纯 JS 对象
      // resolve(watch(result, "getHighEntropyValues_result_obj"));
      resolve(result);
    }, 2);
  });

  // 🔴 核心修改：直接返回原生 p，绝对不要在外层套 watch(p, ...) 了！
  // 这样就能彻底消灭 "Method Promise.prototype.then called on incompatible receiver" 的致命报错！
  return p;
};

// 保持你的原生特征混淆
secureNative(
  NavigatorUAData.prototype.getHighEntropyValues,
  "getHighEntropyValues",
);

userAgentData = {};
Object.setPrototypeOf(userAgentData, NavigatorUAData.prototype);
obj_toString(NavigatorUAData.prototype, "NavigatorUAData");
// userAgentData = watch(userAgentData, "userAgentData");

Navigator = function () {};
secureNative(Navigator, "Navigator");

Navigator.prototype.sendBeacon = function () {};
secureNative(Navigator.prototype.sendBeacon, "sendBeacon");

Navigator.prototype.javaEnabled = function () {
  return false;
};
secureNative(Navigator.prototype.javaEnabled, "javaEnabled");

Navigator.prototype.getGamepads = function () {};
secureNative(Navigator.prototype.getGamepads, "getGamepads");

Navigator.prototype.requestMediaKeySystemAccess = function () {};
secureNative(
  Navigator.prototype.requestMediaKeySystemAccess,
  "requestMediaKeySystemAccess",
);

Navigator.prototype.registerProtocolHandler = function () {};
secureNative(
  Navigator.prototype.registerProtocolHandler,
  "registerProtocolHandler",
);

Navigator.prototype.getBattery = function (args) {
  _log("navigator.getBattery", ...arguments);
};
secureNative(Navigator.prototype.getBattery, "getBattery");

Navigator.prototype.vibrate = function (args) {
  _log("navigator.vibrate", ...arguments);
};
secureNative(Navigator.prototype.vibrate, "vibrate");

install(Navigator.prototype, {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
  webdriver: false,
  onLine: true,
  product: "Gecko",
  language: "zh-CN",
  productSub: "20030107",
  maxTouchPoints: 0,
  webkitTemporaryStorage: webkitTemporaryStorage,
  appVersion:
    "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
  cookieEnabled: true,
  deviceMemory: 16,
  doNotTrack: null,
  hardwareConcurrency: 8,
  languages: ["zh-CN", "zh"],
  platform: "MacIntel",
  serviceWorker: serviceWorker,
  storage: _storage,
  permissions: permissions,
  mediaSession: mediaSession,
  mediaDevices: mediaDevices,
  credentials: credentials,
  connection: connection,
  bluetooth: bluetooth,
  plugins: plugins,
  userAgentData: userAgentData,
});
obj_toString(Navigator.prototype, "Navigator");
navigator = {};
Object.setPrototypeOf(navigator, Navigator.prototype);
// navigator = watch(navigator, "navigator");

Location = function () {};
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
location = {};
Object.setPrototypeOf(location, Location.prototype);
obj_toString(Location.prototype, "Location");
// location = watch(location, "location");

CSSStyleDeclaration = function () {};
secureNative(CSSStyleDeclaration, "CSSStyleDeclaration");
obj_toString(CSSStyleDeclaration.prototype, "CSSStyleDeclaration");
Object.assign(CSSStyleDeclaration.prototype, {
  accentColor: "",
  additiveSymbols: "",
  alignContent: "",
  alignItems: "",
  alignSelf: "",
  alignmentBaseline: "",
  all: "",
  anchorName: "",
  anchorScope: "",
  animation: "",
  animationComposition: "",
  animationDelay: "",
  animationDirection: "",
  animationDuration: "",
  animationFillMode: "",
  animationIterationCount: "",
  animationName: "",
  animationPlayState: "",
  animationRange: "",
  animationRangeEnd: "",
  animationRangeStart: "",
  animationTimeline: "",
  animationTimingFunction: "",
  animationTrigger: "",
  appRegion: "",
  appearance: "",
  ascentOverride: "",
  aspectRatio: "",
  backdropFilter: "",
  backfaceVisibility: "",
  background: "",
  backgroundAttachment: "",
  backgroundBlendMode: "",
  backgroundClip: "",
  backgroundColor: "",
  backgroundImage: "",
  backgroundOrigin: "",
  backgroundPosition: "",
  backgroundPositionX: "",
  backgroundPositionY: "",
  backgroundRepeat: "",
  backgroundSize: "",
  basePalette: "",
  baselineShift: "",
  baselineSource: "",
  blockSize: "",
  border: "",
  borderBlock: "",
  borderBlockColor: "",
  borderBlockEnd: "",
  borderBlockEndColor: "",
  borderBlockEndStyle: "",
  borderBlockEndWidth: "",
  borderBlockStart: "",
  borderBlockStartColor: "",
  borderBlockStartStyle: "",
  borderBlockStartWidth: "",
  borderBlockStyle: "",
  borderBlockWidth: "",
  borderBottom: "",
  borderBottomColor: "",
  borderBottomLeftRadius: "",
  borderBottomRightRadius: "",
  borderBottomStyle: "",
  borderBottomWidth: "",
  borderCollapse: "",
  borderColor: "",
  borderEndEndRadius: "",
  borderEndStartRadius: "",
  borderImage: "",
  borderImageOutset: "",
  borderImageRepeat: "",
  borderImageSlice: "",
  borderImageSource: "",
  borderImageWidth: "",
  borderInline: "",
  borderInlineColor: "",
  borderInlineEnd: "",
  borderInlineEndColor: "",
  borderInlineEndStyle: "",
  borderInlineEndWidth: "",
  borderInlineStart: "",
  borderInlineStartColor: "",
  borderInlineStartStyle: "",
  borderInlineStartWidth: "",
  borderInlineStyle: "",
  borderInlineWidth: "",
  borderLeft: "",
  borderLeftColor: "",
  borderLeftStyle: "",
  borderLeftWidth: "",
  borderRadius: "",
  borderRight: "",
  borderRightColor: "",
  borderRightStyle: "",
  borderRightWidth: "",
  borderShape: "",
  borderSpacing: "",
  borderStartEndRadius: "",
  borderStartStartRadius: "",
  borderStyle: "",
  borderTop: "",
  borderTopColor: "",
  borderTopLeftRadius: "",
  borderTopRightRadius: "",
  borderTopStyle: "",
  borderTopWidth: "",
  borderWidth: "",
  bottom: "",
  boxDecorationBreak: "",
  boxShadow: "",
  boxSizing: "",
  breakAfter: "",
  breakBefore: "",
  breakInside: "",
  bufferedRendering: "",
  captionSide: "",
  caretAnimation: "",
  caretColor: "",
  caretShape: "",
  clear: "",
  clip: "",
  clipPath: "",
  clipRule: "",
  color: "",
  colorInterpolation: "",
  colorInterpolationFilters: "",
  colorRendering: "",
  colorScheme: "",
  columnCount: "",
  columnFill: "",
  columnGap: "",
  columnHeight: "",
  columnRule: "",
  columnRuleBreak: "",
  columnRuleColor: "",
  columnRuleInset: "",
  columnRuleInsetCap: "",
  columnRuleInsetCapEnd: "",
  columnRuleInsetCapStart: "",
  columnRuleInsetEnd: "",
  columnRuleInsetJunction: "",
  columnRuleInsetJunctionEnd: "",
  columnRuleInsetJunctionStart: "",
  columnRuleInsetStart: "",
  columnRuleStyle: "",
  columnRuleVisibilityItems: "",
  columnRuleWidth: "",
  columnSpan: "",
  columnWidth: "",
  columnWrap: "",
  columns: "",
  contain: "",
  containIntrinsicBlockSize: "",
  containIntrinsicHeight: "",
  containIntrinsicInlineSize: "",
  containIntrinsicSize: "",
  containIntrinsicWidth: "",
  container: "",
  containerName: "",
  containerType: "",
  content: "",
  contentVisibility: "",
  cornerBlockEndShape: "",
  cornerBlockStartShape: "",
  cornerBottomLeftShape: "",
  cornerBottomRightShape: "",
  cornerBottomShape: "",
  cornerEndEndShape: "",
  cornerEndStartShape: "",
  cornerInlineEndShape: "",
  cornerInlineStartShape: "",
  cornerLeftShape: "",
  cornerRightShape: "",
  cornerShape: "",
  cornerStartEndShape: "",
  cornerStartStartShape: "",
  cornerTopLeftShape: "",
  cornerTopRightShape: "",
  cornerTopShape: "",
  counterIncrement: "",
  counterReset: "",
  counterSet: "",
  cursor: "",
  cx: "",
  cy: "",
  d: "",
  descentOverride: "",
  direction: "",
  display: "",
  dominantBaseline: "",
  dynamicRangeLimit: "",
  emptyCells: "",
  fallback: "",
  fieldSizing: "",
  fill: "",
  fillOpacity: "",
  fillRule: "",
  filter: "",
  flex: "",
  flexBasis: "",
  flexDirection: "",
  flexFlow: "",
  flexGrow: "",
  flexLineCount: "",
  flexShrink: "",
  flexWrap: "",
  float: "",
  floodColor: "",
  floodOpacity: "",
  font: "",
  fontDisplay: "",
  fontFamily: "",
  fontFeatureSettings: "",
  fontKerning: "",
  fontLanguageOverride: "",
  fontOpticalSizing: "",
  fontPalette: "",
  fontSize: "",
  fontSizeAdjust: "",
  fontStretch: "",
  fontStyle: "",
  fontSynthesis: "",
  fontSynthesisSmallCaps: "",
  fontSynthesisStyle: "",
  fontSynthesisWeight: "",
  fontVariant: "",
  fontVariantAlternates: "",
  fontVariantCaps: "",
  fontVariantEastAsian: "",
  fontVariantEmoji: "",
  fontVariantLigatures: "",
  fontVariantNumeric: "",
  fontVariantPosition: "",
  fontVariationSettings: "",
  fontWeight: "",
  forcedColorAdjust: "",
  gap: "",
  grid: "",
  gridArea: "",
  gridAutoColumns: "",
  gridAutoFlow: "",
  gridAutoRows: "",
  gridColumn: "",
  gridColumnEnd: "",
  gridColumnGap: "",
  gridColumnStart: "",
  gridGap: "",
  gridRow: "",
  gridRowEnd: "",
  gridRowGap: "",
  gridRowStart: "",
  gridTemplate: "",
  gridTemplateAreas: "",
  gridTemplateColumns: "",
  gridTemplateRows: "",
  height: "",
  hyphenateCharacter: "",
  hyphenateLimitChars: "",
  hyphens: "",
  imageOrientation: "",
  imageRendering: "",
  inherits: "",
  initialLetter: "",
  initialValue: "",
  inlineSize: "",
  inset: "",
  insetBlock: "",
  insetBlockEnd: "",
  insetBlockStart: "",
  insetInline: "",
  insetInlineEnd: "",
  insetInlineStart: "",
  interactivity: "",
  interestDelay: "",
  interestDelayEnd: "",
  interestDelayStart: "",
  interpolateSize: "",
  isolation: "",
  justifyContent: "",
  justifyItems: "",
  justifySelf: "",
  left: "",
  letterSpacing: "",
  lightingColor: "",
  lineBreak: "",
  lineGapOverride: "",
  lineHeight: "",
  listStyle: "",
  listStyleImage: "",
  listStylePosition: "",
  listStyleType: "",
  margin: "",
  marginBlock: "",
  marginBlockEnd: "",
  marginBlockStart: "",
  marginBottom: "",
  marginInline: "",
  marginInlineEnd: "",
  marginInlineStart: "",
  marginLeft: "",
  marginRight: "",
  marginTop: "",
  marker: "",
  markerEnd: "",
  markerMid: "",
  markerStart: "",
  mask: "",
  maskClip: "",
  maskComposite: "",
  maskImage: "",
  maskMode: "",
  maskOrigin: "",
  maskPosition: "",
  maskRepeat: "",
  maskSize: "",
  maskType: "",
  mathDepth: "",
  mathShift: "",
  mathStyle: "",
  maxBlockSize: "",
  maxHeight: "",
  maxInlineSize: "",
  maxWidth: "",
  minBlockSize: "",
  minHeight: "",
  minInlineSize: "",
  minWidth: "",
  mixBlendMode: "",
  navigation: "",
  negative: "",
  objectFit: "",
  objectPosition: "",
  objectViewBox: "",
  offset: "",
  offsetAnchor: "",
  offsetDistance: "",
  offsetPath: "",
  offsetPosition: "",
  offsetRotate: "",
  opacity: "",
  order: "",
  orphans: "",
  outline: "",
  outlineColor: "",
  outlineOffset: "",
  outlineStyle: "",
  outlineWidth: "",
  overflow: "",
  overflowAnchor: "",
  overflowBlock: "",
  overflowClipMargin: "",
  overflowInline: "",
  overflowWrap: "",
  overflowX: "",
  overflowY: "",
  overlay: "",
  overrideColors: "",
  overscrollBehavior: "",
  overscrollBehaviorBlock: "",
  overscrollBehaviorInline: "",
  overscrollBehaviorX: "",
  overscrollBehaviorY: "",
  pad: "",
  padding: "",
  paddingBlock: "",
  paddingBlockEnd: "",
  paddingBlockStart: "",
  paddingBottom: "",
  paddingInline: "",
  paddingInlineEnd: "",
  paddingInlineStart: "",
  paddingLeft: "",
  paddingRight: "",
  paddingTop: "",
  page: "",
  pageBreakAfter: "",
  pageBreakBefore: "",
  pageBreakInside: "",
  pageMarginSafety: "",
  pageOrientation: "",
  paintOrder: "",
  perspective: "",
  perspectiveOrigin: "",
  placeContent: "",
  placeItems: "",
  placeSelf: "",
  pointerEvents: "",
  position: "",
  positionAnchor: "",
  positionArea: "",
  positionTry: "",
  positionTryFallbacks: "",
  positionTryOrder: "",
  positionVisibility: "",
  prefix: "",
  printColorAdjust: "",
  quotes: "",
  r: "",
  range: "",
  readingFlow: "",
  readingOrder: "",
  resize: "",
  result: "",
  right: "",
  rotate: "",
  rowGap: "",
  rowRule: "",
  rowRuleBreak: "",
  rowRuleColor: "",
  rowRuleInset: "",
  rowRuleInsetCap: "",
  rowRuleInsetCapEnd: "",
  rowRuleInsetCapStart: "",
  rowRuleInsetEnd: "",
  rowRuleInsetJunction: "",
  rowRuleInsetJunctionEnd: "",
  rowRuleInsetJunctionStart: "",
  rowRuleInsetStart: "",
  rowRuleStyle: "",
  rowRuleVisibilityItems: "",
  rowRuleWidth: "",
  rubyAlign: "",
  rubyPosition: "",
  rule: "",
  ruleBreak: "",
  ruleColor: "",
  ruleInset: "",
  ruleInsetCap: "",
  ruleInsetEnd: "",
  ruleInsetJunction: "",
  ruleInsetStart: "",
  ruleOverlap: "",
  ruleStyle: "",
  ruleVisibilityItems: "",
  ruleWidth: "",
  rx: "",
  ry: "",
  scale: "",
  scrollBehavior: "",
  scrollInitialTarget: "",
  scrollMargin: "",
  scrollMarginBlock: "",
  scrollMarginBlockEnd: "",
  scrollMarginBlockStart: "",
  scrollMarginBottom: "",
  scrollMarginInline: "",
  scrollMarginInlineEnd: "",
  scrollMarginInlineStart: "",
  scrollMarginLeft: "",
  scrollMarginRight: "",
  scrollMarginTop: "",
  scrollMarkerGroup: "",
  scrollPadding: "",
  scrollPaddingBlock: "",
  scrollPaddingBlockEnd: "",
  scrollPaddingBlockStart: "",
  scrollPaddingBottom: "",
  scrollPaddingInline: "",
  scrollPaddingInlineEnd: "",
  scrollPaddingInlineStart: "",
  scrollPaddingLeft: "",
  scrollPaddingRight: "",
  scrollPaddingTop: "",
  scrollSnapAlign: "",
  scrollSnapStop: "",
  scrollSnapType: "",
  scrollTargetGroup: "",
  scrollTimeline: "",
  scrollTimelineAxis: "",
  scrollTimelineName: "",
  scrollbarColor: "",
  scrollbarGutter: "",
  scrollbarWidth: "",
  shapeImageThreshold: "",
  shapeMargin: "",
  shapeOutside: "",
  shapeRendering: "",
  size: "",
  sizeAdjust: "",
  speak: "",
  speakAs: "",
  src: "",
  stopColor: "",
  stopOpacity: "",
  stroke: "",
  strokeDasharray: "",
  strokeDashoffset: "",
  strokeLinecap: "",
  strokeLinejoin: "",
  strokeMiterlimit: "",
  strokeOpacity: "",
  strokeWidth: "",
  suffix: "",
  symbols: "",
  syntax: "",
  system: "",
  tabSize: "",
  tableLayout: "",
  textAlign: "",
  textAlignLast: "",
  textAnchor: "",
  textAutospace: "",
  textBox: "",
  textBoxEdge: "",
  textBoxTrim: "",
  textCombineUpright: "",
  textDecoration: "",
  textDecorationColor: "",
  textDecorationLine: "",
  textDecorationSkipInk: "",
  textDecorationStyle: "",
  textDecorationThickness: "",
  textEmphasis: "",
  textEmphasisColor: "",
  textEmphasisPosition: "",
  textEmphasisStyle: "",
  textFit: "",
  textIndent: "",
  textJustify: "",
  textOrientation: "",
  textOverflow: "",
  textRendering: "",
  textShadow: "",
  textSizeAdjust: "",
  textSpacingTrim: "",
  textTransform: "",
  textUnderlineOffset: "",
  textUnderlinePosition: "",
  textWrap: "",
  textWrapMode: "",
  textWrapStyle: "",
  timelineScope: "",
  timelineTrigger: "",
  timelineTriggerActivationRange: "",
  timelineTriggerActivationRangeEnd: "",
  timelineTriggerActivationRangeStart: "",
  timelineTriggerActiveRange: "",
  timelineTriggerActiveRangeEnd: "",
  timelineTriggerActiveRangeStart: "",
  timelineTriggerName: "",
  timelineTriggerSource: "",
  top: "",
  touchAction: "",
  transform: "",
  transformBox: "",
  transformOrigin: "",
  transformStyle: "",
  transition: "",
  transitionBehavior: "",
  transitionDelay: "",
  transitionDuration: "",
  transitionProperty: "",
  transitionTimingFunction: "",
  translate: "",
  triggerScope: "",
  types: "",
  unicodeBidi: "",
  unicodeRange: "",
  userSelect: "",
  vectorEffect: "",
  verticalAlign: "",
  viewTimeline: "",
  viewTimelineAxis: "",
  viewTimelineInset: "",
  viewTimelineName: "",
  viewTransitionClass: "",
  viewTransitionGroup: "",
  viewTransitionName: "",
  viewTransitionScope: "",
  visibility: "",
  webkitAlignContent: "",
  webkitAlignItems: "",
  webkitAlignSelf: "",
  webkitAnimation: "",
  webkitAnimationDelay: "",
  webkitAnimationDirection: "",
  webkitAnimationDuration: "",
  webkitAnimationFillMode: "",
  webkitAnimationIterationCount: "",
  webkitAnimationName: "",
  webkitAnimationPlayState: "",
  webkitAnimationTimingFunction: "",
  webkitAppRegion: "",
  webkitAppearance: "",
  webkitBackfaceVisibility: "",
  webkitBackgroundClip: "",
  webkitBackgroundOrigin: "",
  webkitBackgroundSize: "",
  webkitBorderAfter: "",
  webkitBorderAfterColor: "",
  webkitBorderAfterStyle: "",
  webkitBorderAfterWidth: "",
  webkitBorderBefore: "",
  webkitBorderBeforeColor: "",
  webkitBorderBeforeStyle: "",
  webkitBorderBeforeWidth: "",
  webkitBorderBottomLeftRadius: "",
  webkitBorderBottomRightRadius: "",
  webkitBorderEnd: "",
  webkitBorderEndColor: "",
  webkitBorderEndStyle: "",
  webkitBorderEndWidth: "",
  webkitBorderHorizontalSpacing: "",
  webkitBorderImage: "",
  webkitBorderRadius: "",
  webkitBorderStart: "",
  webkitBorderStartColor: "",
  webkitBorderStartStyle: "",
  webkitBorderStartWidth: "",
  webkitBorderTopLeftRadius: "",
  webkitBorderTopRightRadius: "",
  webkitBorderVerticalSpacing: "",
  webkitBoxAlign: "",
  webkitBoxDecorationBreak: "",
  webkitBoxDirection: "",
  webkitBoxFlex: "",
  webkitBoxOrdinalGroup: "",
  webkitBoxOrient: "",
  webkitBoxPack: "",
  webkitBoxReflect: "",
  webkitBoxShadow: "",
  webkitBoxSizing: "",
  webkitClipPath: "",
  webkitColumnBreakAfter: "",
  webkitColumnBreakBefore: "",
  webkitColumnBreakInside: "",
  webkitColumnCount: "",
  webkitColumnGap: "",
  webkitColumnRule: "",
  webkitColumnRuleColor: "",
  webkitColumnRuleStyle: "",
  webkitColumnRuleWidth: "",
  webkitColumnSpan: "",
  webkitColumnWidth: "",
  webkitColumns: "",
  webkitFilter: "",
  webkitFlex: "",
  webkitFlexBasis: "",
  webkitFlexDirection: "",
  webkitFlexFlow: "",
  webkitFlexGrow: "",
  webkitFlexShrink: "",
  webkitFlexWrap: "",
  webkitFontFeatureSettings: "",
  webkitFontSmoothing: "",
  webkitHyphenateCharacter: "",
  webkitJustifyContent: "",
  webkitLineBreak: "",
  webkitLineClamp: "",
  webkitLocale: "",
  webkitLogicalHeight: "",
  webkitLogicalWidth: "",
  webkitMarginAfter: "",
  webkitMarginBefore: "",
  webkitMarginEnd: "",
  webkitMarginStart: "",
  webkitMask: "",
  webkitMaskBoxImage: "",
  webkitMaskBoxImageOutset: "",
  webkitMaskBoxImageRepeat: "",
  webkitMaskBoxImageSlice: "",
  webkitMaskBoxImageSource: "",
  webkitMaskBoxImageWidth: "",
  webkitMaskClip: "",
  webkitMaskComposite: "",
  webkitMaskImage: "",
  webkitMaskOrigin: "",
  webkitMaskPosition: "",
  webkitMaskPositionX: "",
  webkitMaskPositionY: "",
  webkitMaskRepeat: "",
  webkitMaskSize: "",
  webkitMaxLogicalHeight: "",
  webkitMaxLogicalWidth: "",
  webkitMinLogicalHeight: "",
  webkitMinLogicalWidth: "",
  webkitOpacity: "",
  webkitOrder: "",
  webkitPaddingAfter: "",
  webkitPaddingBefore: "",
  webkitPaddingEnd: "",
  webkitPaddingStart: "",
  webkitPerspective: "",
  webkitPerspectiveOrigin: "",
  webkitPerspectiveOriginX: "",
  webkitPerspectiveOriginY: "",
  webkitPrintColorAdjust: "",
  webkitRtlOrdering: "",
  webkitRubyPosition: "",
  webkitShapeImageThreshold: "",
  webkitShapeMargin: "",
  webkitShapeOutside: "",
  webkitTapHighlightColor: "",
  webkitTextCombine: "",
  webkitTextDecorationsInEffect: "",
  webkitTextEmphasis: "",
  webkitTextEmphasisColor: "",
  webkitTextEmphasisPosition: "",
  webkitTextEmphasisStyle: "",
  webkitTextFillColor: "",
  webkitTextOrientation: "",
  webkitTextSecurity: "",
  webkitTextSizeAdjust: "",
  webkitTextStroke: "",
  webkitTextStrokeColor: "",
  webkitTextStrokeWidth: "",
  webkitTransform: "",
  webkitTransformOrigin: "",
  webkitTransformOriginX: "",
  webkitTransformOriginY: "",
  webkitTransformOriginZ: "",
  webkitTransformStyle: "",
  webkitTransition: "",
  webkitTransitionDelay: "",
  webkitTransitionDuration: "",
  webkitTransitionProperty: "",
  webkitTransitionTimingFunction: "",
  webkitUserDrag: "",
  webkitUserModify: "",
  webkitUserSelect: "",
  webkitWritingMode: "",
  whiteSpace: "",
  whiteSpaceCollapse: "",
  widows: "",
  width: "",
  willChange: "",
  wordBreak: "",
  wordSpacing: "",
  wordWrap: "",
  writingMode: "",
  x: "",
  y: "",
  zIndex: "",
  zoom: "",
});
style = {};
Object.setPrototypeOf(style, CSSStyleDeclaration.prototype);
// style = watch(style, style);

HTMLParagraphElement = function () {};
secureNative(HTMLParagraphElement, "HTMLParagraphElement");
install(HTMLParagraphElement.prototype, {
  nodeType: 1,
});
p = {};
obj_toString(HTMLParagraphElement.prototype, "HTMLParagraphElement");
Object.setPrototypeOf(p, HTMLParagraphElement.prototype);
// p = watch(p, "p");

HTMLSpanElement = function () {};
secureNative(HTMLSpanElement, "HTMLSpanElement");
obj_toString(HTMLSpanElement.prototype, "HTMLSpanElement");
install(HTMLSpanElement.prototype, {
  style: style,
  nodeName: "SPAN",
});
span = {};
Object.setPrototypeOf(span, HTMLSpanElement.prototype);
// span = watch(span, "span");

HTMLScriptElement = function () {};
secureNative(HTMLScriptElement, "HTMLScriptElement");
obj_toString(HTMLScriptElement.prototype, "HTMLScriptElement");
install(HTMLScriptElement.prototype, {
  src: "https://www.radissonhotels.com" + _url,
});
currentScript = {};
Object.setPrototypeOf(currentScript, HTMLScriptElement.prototype);
// currentScript = watch(currentScript, "currentScript");

HTMLInputElement = function () {};
secureNative(HTMLInputElement, "HTMLInputElement");
obj_toString(HTMLInputElement.prototype, "HTMLInputElement");

HTMLCollection = function () {};
secureNative(HTMLCollection, "HTMLCollection");
obj_toString(HTMLCollection.prototype, "HTMLCollection");
c_input = [];
Object.setPrototypeOf(c_input, HTMLCollection.prototype);
// c_input = watch(c_input, "c_input");

inputsData = {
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
for (let i = 0; i < 27; i++) {
  let data = inputsData[i.toString()]; // 获取当前索引的数据
  let el = {};

  Object.setPrototypeOf(el, HTMLInputElement.prototype);

  // 动态绑定 getAttribute
  el.getAttribute = function (attrName) {
    // _log(`input_${i}.getAttribute`, attrName);

    // 1. 特殊情况处理：required 属性
    // HTML 标准中，存在 required 属性时 getAttribute 返回 ""
    if (attrName === "required") {
      return data.required ? "" : null;
    }

    // 2. 通用逻辑：直接从数据对象中查找
    // 检查该属性是否存在于我们的数据中
    if (data.hasOwnProperty(attrName)) {
      let val = data[attrName];
      // 确保返回字符串（DOM getAttribute 总是返回字符串或 null）
      return val === null || val === undefined ? null : String(val);
    }
    // 3. 没找到的情况
    return null;
  };

  secureNative(el.getAttribute, "getAttribute");

  el.defaultValue = data["defaultValue"];
  el.value = data["value"];
  c_input[i] = el;
  // 将对象装配到 c_input 中
  // c_input[i] = watch(el, `input_${i}`);
}

HTMLDivElement = function () {};
secureNative(HTMLDivElement, "HTMLDivElement");
obj_toString(HTMLDivElement.prototype, "HTMLDivElement");
install(HTMLDivElement.prototype, {
  baseURI: location.href,
  ATTRIBUTE_NODE: 2,
});

HTMLDivElement.prototype.getElementsByTagName = function (args) {
  _log("div.getElementsByTagName", ...arguments);
};
secureNative(
  HTMLDivElement.prototype.getElementsByTagName,
  "getElementsByTagName",
);

div = {};
Object.setPrototypeOf(div, HTMLDivElement.prototype);
// div = watch(div, "div");

HTMLHtmlElement = function () {};
secureNative(HTMLHtmlElement, "HTMLHtmlElement");

HTMLHtmlElement.prototype.getAttribute = function (args) {
  // _log("documentElement.getAttribute", ...arguments);
  return null;
};

obj_toString(HTMLHtmlElement.prototype, "HTMLHtmlElement");
documentElement = {};
Object.setPrototypeOf(documentElement, HTMLHtmlElement.prototype);
// documentElement = watch(documentElement, "documentElement");

_Navigator = function () {};
secureNative(_Navigator, "Navigator");
install(_Navigator.prototype, {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
  webdriver: false,
  hardwareConcurrency: 8,
  plugins: plugins,
  deviceMemory: 16,
});
obj_toString(_Navigator.prototype, "Navigator");
_navigator = {};
Object.setPrototypeOf(_navigator, _Navigator.prototype);
// _navigator = watch(_navigator, "_navigator");

_Document = function () {};
secureNative(_Document, "Document");
obj_toString(_Document.prototype, "Document");

_Document.prototype.createElement = function (args) {
  // _log('_document.createElement("' + args + '")');
  if (args === "canvas") {
    return canvas;
  }
};
secureNative(_Document.prototype.createElement, "createElement");

_HTMLDocument = function () {};
secureNative(_HTMLDocument, "HTMLDocument");
obj_toString(_HTMLDocument.prototype, "HTMLDocument");
Object.setPrototypeOf(_HTMLDocument.prototype, _Document.prototype);
_document = {};
Object.setPrototypeOf(_document, _HTMLDocument.prototype);
// _document = watch(_document, "_document");

_Window = function () {};
secureNative(_Window, "Window");
obj_toString(_Window.prototype, "Window");
install(_Window.prototype, {
  navigator: _navigator,
  document: _document,
});
_window = {};
Object.setPrototypeOf(_window, _Window.prototype);
// _window = watch(_window, "_window");

HTMLIFrameElement = function () {};
secureNative(HTMLIFrameElement, "HTMLIFrameElement");
obj_toString(HTMLIFrameElement.prototype, "HTMLIFrameElement");
install(HTMLIFrameElement.prototype, {
  style: style,
  contentWindow: _window,
});
HTMLIFrameElement.prototype.remove = function () {};
secureNative(HTMLIFrameElement.prototype.remove, "remove");
iframe = {};
Object.setPrototypeOf(iframe, HTMLIFrameElement.prototype);
// iframe = watch(iframe, "iframe");

HTMLHeadElement = function () {};
secureNative(HTMLHeadElement, "HTMLHeadElement");
obj_toString(HTMLHeadElement.prototype, "HTMLHeadElement");
HTMLHeadElement.prototype.appendChild = function (args) {
  // _log("head.appendChild", ...arguments);
};
secureNative(HTMLHeadElement.prototype.appendChild, "appendChild");
head = {};
Object.setPrototypeOf(head, HTMLHeadElement.prototype);
// head = watch(head, "head");

WebGLDebugRendererInfo = function () {};
secureNative(WebGLDebugRendererInfo, "WebGLDebugRendererInfo");
WEBGL_debug_renderer_info = {};
install(WebGLDebugRendererInfo.prototype, {
  UNMASKED_VENDOR_WEBGL: 37445,
  UNMASKED_RENDERER_WEBGL: 37446,
});
Object.setPrototypeOf(
  WEBGL_debug_renderer_info,
  WebGLDebugRendererInfo.prototype,
);
obj_toString(WebGLDebugRendererInfo.prototype, "WebGLDebugRendererInfo");
// WEBGL_debug_renderer_info = watch(
//   WEBGL_debug_renderer_info,
//   "WEBGL_debug_renderer_info",
// );

WebGLRenderingContext = function () {};
secureNative(WebGLRenderingContext, "WebGLRenderingContext");

WebGLRenderingContext.prototype.getExtension = function (args) {
  // _log("webgl.getExtension", ...arguments);
  if (args === "WEBGL_debug_renderer_info") {
    return WEBGL_debug_renderer_info;
  }
};
secureNative(WebGLRenderingContext.prototype.getExtension, "getExtension");

WebGLRenderingContext.prototype.getParameter = function (args) {
  // _log("webgl.getParameter", ...arguments);
  if (args === 37445) {
    return "Google Inc. (Apple)";
  } else if (args === 37446) {
    return "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)";
  }
};
secureNative(WebGLRenderingContext.prototype.getParameter, "getParameter");

webgl = {};
Object.setPrototypeOf(webgl, WebGLRenderingContext.prototype);
obj_toString(WebGLRenderingContext.prototype, "WebGLRenderingContext");
// webgl = watch(webgl, "webgl");

HTMLCanvasElement = function () {};
secureNative(HTMLCanvasElement, "HTMLCanvasElement");
obj_toString(HTMLCanvasElement.prototype, "HTMLCanvasElement");

HTMLCanvasElement.prototype.getContext = function (args) {
  // _log("canvas.getContext('" + args + "')");
  if (args === "webgl") {
    return webgl;
  }
};
secureNative(HTMLCanvasElement.prototype.getContext, "getContext");

canvas = {};
Object.setPrototypeOf(canvas, HTMLCanvasElement.prototype);
// canvas = watch(canvas, "canvas");

HTMLInputElement = function () {};
secureNative(HTMLInputElement, "HTMLInputElement");
obj_toString(HTMLInputElement.prototype, "HTMLInputElement");
HTMLInputElement.prototype.setAttribute = function (args) {
  // _log("input.setAttribute", ...arguments);
};
secureNative(HTMLInputElement.prototype.setAttribute, "setAttribute");
input = {};
Object.setPrototypeOf(input, HTMLInputElement.prototype);
// input = watch(input, "input");

HTMLAudioElement = function () {};
secureNative(HTMLAudioElement, "HTMLAudioElement");
obj_toString(HTMLAudioElement.prototype, "HTMLAudioElement");

HTMLAudioElement.prototype.canPlayType = function (args) {
  // _log("audio.canPlayType('" + args + "')");
  return "probably";
};
secureNative(HTMLAudioElement.prototype.canPlayType, "canPlayType");

audio = {};
Object.setPrototypeOf(audio, HTMLAudioElement.prototype);
// audio = watch(audio, "audio");

HTMLVideoElement = function () {};
secureNative(HTMLVideoElement, "HTMLVideoElement");
obj_toString(HTMLVideoElement.prototype, "HTMLVideoElement");

HTMLVideoElement.prototype.canPlayType = function (args) {
  // _log("video.canPlayType('" + args + "')");
  return "probably";
};
secureNative(HTMLVideoElement.prototype.canPlayType, "canPlayType");

video = {};
Object.setPrototypeOf(video, HTMLVideoElement.prototype);
// video = watch(video, "video");

HTMLBodyElement = function () {};
secureNative(HTMLBodyElement, "HTMLBodyElement");
obj_toString(HTMLBodyElement.prototype, "HTMLBodyElement");

HTMLBodyElement.prototype.getAttribute = function (args) {
  // _log("body.getAttribute", ...arguments);
  if (args === "name" || args === "id") {
    return null;
  }
};
secureNative(HTMLBodyElement.prototype.getAttribute, "getAttribute");

body = {};
Object.setPrototypeOf(body, HTMLBodyElement.prototype);
// body = watch(body, "body");

Document = function () {};
secureNative(Document, "Document");
obj_toString(Document.prototype, "Document");

Document.prototype.createElement = function (args) {
  // _log('document.createElement("' + args + '")');
  if (args === "p") {
    return p;
  } else if (args === "span") {
    return span;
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
};
secureNative(Document.prototype.createElement, "createElement");

_listeners = {};

Document.prototype.addEventListener = function (type, callback, options) {
  // _log("document.addEventListener", type, callback, options);

  if (typeof callback !== "function") {
    return;
  }

  if (!_listeners[type]) {
    _listeners[type] = [];
  }

  _listeners[type].push({
    callback: callback,
    options: options,
  });
};

Document.prototype.removeEventListener = function (type, callback) {
  _log("document.removeEventListener", type, callback);

  if (!_listeners[type]) {
    return;
  }

  _listeners[type] = document._listeners[type].filter(
    (item) => item.callback !== callback,
  );
};

Document.prototype.dispatchEvent = function (event) {
  // _log("document.dispatchEvent", event.type);

  let list = _listeners[event.type];

  if (!list) {
    return true;
  }

  for (let item of list) {
    try {
      item.callback.call(document, event);
    } catch (e) {
      _log("event callback error", e);
    }
  }

  return true;
};

secureNative(Document.prototype.addEventListener, "addEventListener");

secureNative(Document.prototype.removeEventListener, "removeEventListener");

secureNative(Document.prototype.dispatchEvent, "dispatchEvent");

Document.prototype.getElementsByTagName = function (args) {
  // _log('document.getElementsByTagName("' + args + '")');
  if (args === "input") {
    return c_input;
  }
};
secureNative(Document.prototype.getElementsByTagName, "getElementsByTagName");

Document.prototype.getElementById = function (args) {
  _log('document.getElementById("' + args + '")');
};
secureNative(Document.prototype.getElementById, "getElementById");

install(Document.prototype, {
  location: location,
  currentScript: currentScript,
  URL: location.href,
  documentElement: documentElement,
  head: head,
  cookie:
    "__REDACTED_AKAMAI_COOKIE__",
  hidden: false,
  webkitHidden: false,
  body: body,
  activeElement: body,
});

HTMLDocument = function () {};
secureNative(HTMLDocument, "HTMLDocument");
obj_toString(HTMLDocument.prototype, "HTMLDocument");
Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
document = {};
Object.setPrototypeOf(document, HTMLDocument.prototype);
// document = watch(document, "document");

matchMedia = function (args) {
  // _log("matchMedia('" + args + "')");
  if (
    args === "(pointer:coarse)" ||
    args === "(max-width: 767px)" ||
    args === "(orientation: portrait)"
  ) {
    return { matches: false };
  }
};
secureNative(matchMedia, "matchMedia");
// matchMedia.prototype = watch(matchMedia.prototype, "matchMedia.prototype");

AudioParam = function () {};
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

AudioDestinationNode = function () {};
secureNative(AudioDestinationNode, "AudioDestinationNode");
obj_toString(AudioDestinationNode.prototype, "AudioDestinationNode");
destination = {};
Object.setPrototypeOf(destination, AudioDestinationNode.prototype);
// destination = watch(destination, "destination");

DynamicsCompressorNode = function () {};
secureNative(DynamicsCompressorNode, "DynamicsCompressorNode");
obj_toString(DynamicsCompressorNode.prototype, "DynamicsCompressorNode");
install(DynamicsCompressorNode.prototype, {
  threshold: threshold,
  knee: knee,
  ratio: ratio,
  attack: attack,
  release: release,
});

DynamicsCompressorNode.prototype.connect = function (args) {
  // _log("DynamicsCompressor.connect", ...arguments);
  return destination;
};
secureNative(DynamicsCompressorNode.prototype.connect, "connect");
install(DynamicsCompressorNode.prototype, {
  reduction: 0,
});
DynamicsCompressor = {};
Object.setPrototypeOf(DynamicsCompressor, DynamicsCompressorNode.prototype);
// DynamicsCompressor = watch(DynamicsCompressor, "DynamicsCompressor");

OscillatorNode = function () {};
secureNative(OscillatorNode, "OscillatorNode");
install(OscillatorNode.prototype, {
  frequency: frequency,
});
OscillatorNode.prototype.connect = function (args) {
  // _log("Oscillator.connect", ...arguments);
  return DynamicsCompressor;
};
secureNative(OscillatorNode.prototype.connect, "connect");

OscillatorNode.prototype.start = function (args) {
  // _log("Oscillator.start", ...arguments);
};
secureNative(OscillatorNode.prototype.start, "start");

Oscillator = {};
obj_toString(OscillatorNode.prototype, "OscillatorNode");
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
OfflineAudioContext.prototype.destination = destination;

OfflineAudioContext.prototype.createOscillator = function (args) {
  // _log("OfflineAudioContext.prototype.createOscillator", ...arguments);
  return Oscillator;
};
secureNative(
  OfflineAudioContext.prototype.createOscillator,
  "createOscillator",
);

OfflineAudioContext.prototype.startRendering = function () {
  // _log("OfflineAudioContext.prototype.startRendering", ...arguments);

  let startRender = {};

  // 模拟 AudioBuffer 属性
  startRender.sampleRate = 44100;
  startRender.length = 44100;
  startRender.duration = 1;
  startRender.numberOfChannels = 2;

  startRender.getChannelData = function (channel) {
    // _log("AudioBuffer.getChannelData", channel);

    let data = new Float32Array(this.length);

    // 模拟一点音频采样数据
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.sin(i / 10) * 0.000001;
    }

    return data;
  };

  startRender.copyFromChannel = function (
    destination,
    channelNumber,
    startInChannel,
  ) {
    _log("AudioBuffer.copyFromChannel", ...arguments);
    return undefined;
  };

  startRender.copyToChannel = function (source, channelNumber, startInChannel) {
    _log("AudioBuffer.copyToChannel", ...arguments);
  };

  // startRender = watch(startRender, "startRender");

  return new Promise((resolve) => {
    resolve(startRender);
  });
};

secureNative(OfflineAudioContext.prototype.startRendering, "startRendering");

// OfflineAudioContext.prototype.createOscillator.prototype = watch(
//   OfflineAudioContext.prototype.createOscillator.prototype,
//   "OfflineAudioContext.prototype.createOscillator.prototype",
// );

AnalyserNode = function () {};
secureNative(AnalyserNode, "AnalyserNode");
obj_toString(AnalyserNode.prototype, "AnalyserNode");
install(AnalyserNode.prototype, {
  frequencyBinCount: 1024,
});

AnalyserNode.prototype.getFloatFrequencyData = function (array) {
  // _log("Analyser.getFloatFrequencyData", array);

  if (array && array.length) {
    for (let i = 0; i < array.length; i++) {
      array[i] = -100;
    }
  }
};
secureNative(
  AnalyserNode.prototype.getFloatFrequencyData,
  "getFloatFrequencyData",
);

AnalyserNode.prototype.getFloatTimeDomainData = function (array) {
  // _log("Analyser.getFloatTimeDomainData", array);

  if (!(array instanceof Float32Array)) {
    return;
  }

  for (let i = 0; i < array.length; i++) {
    // 模拟波形
    array[i] = Math.sin(i / 10) * 0.001;
  }
};

secureNative(
  AnalyserNode.prototype.getFloatTimeDomainData,
  "getFloatTimeDomainData",
);

Analyser = {};
Object.setPrototypeOf(Analyser, AnalyserNode.prototype);
// Analyser = watch(Analyser, "Analyser");

OfflineAudioContext.prototype.createAnalyser = function (args) {
  // _log("OfflineAudioContext.prototype.createAnalyser", ...arguments);
  return Analyser;
};
secureNative(OfflineAudioContext.prototype.createAnalyser, "createAnalyser");

AudioBufferSourceNode = function () {};
secureNative(AudioBufferSourceNode, "AudioBufferSourceNode");
obj_toString(AudioBufferSourceNode.prototype, "AudioBufferSourceNode");

AudioBufferSourceNode.prototype.connect = function (args) {
  // _log("AudioBufferSourceNode.prototype.connect", ...arguments);
  return Analyser;
};
secureNative(AudioBufferSourceNode.prototype.connect, "connect");

AudioBufferSourceNode.prototype.start = function (args) {
  // _log("AudioBufferSourceNode.prototype.start", ...arguments);
};
secureNative(AudioBufferSourceNode.prototype.start, "start");

AudioBufferSource = {};
Object.setPrototypeOf(AudioBufferSource, AudioBufferSourceNode.prototype);
// AudioBufferSource = watch(AudioBufferSource, "AudioBufferSource");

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

// OfflineAudioContext.prototype.createDynamicsCompressor.prototype = watch(
//   OfflineAudioContext.prototype.createDynamicsCompressor.prototype,
//   "OfflineAudioContext.prototype.createDynamicsCompressor.prototype",
// );

AudioContext = function (args) {
  // _log("AudioContext", ...arguments);
};
secureNative(AudioContext, "AudioContext");
// AudioContext.prototype = watch(
//   AudioContext.prototype,
//   "AudioContext.prototype",
// );

AudioContext.prototype.state = "suspended";

AudioContext.prototype.close = function () {
  // _log("AudioContext.prototype.close", ...arguments);

  this.state = "closed";

  return Promise.resolve();
};

secureNative(AudioContext.prototype.close, "close");

AudioContext.prototype.decodeAudioData = function (arrayBuffer) {
  // _log("AudioContext.prototype.decodeAudioData", arrayBuffer);

  let audioBuffer = {};

  audioBuffer.sampleRate = 44100;
  audioBuffer.length = 44100;
  audioBuffer.duration = 1;
  audioBuffer.numberOfChannels = 1;

  audioBuffer.getChannelData = function (channel) {
    // _log("AudioBuffer.getChannelData", channel);

    let data = new Float32Array(this.length);

    for (let i = 0; i < data.length; i++) {
      data[i] = Math.sin(i / 10) * 0.00001;
    }

    return data;
  };

  audioBuffer.copyFromChannel = function (
    destination,
    channelNumber,
    startInChannel,
  ) {
    for (let i = 0; i < destination.length; i++) {
      destination[i] = Math.sin(i / 10) * 0.00001;
    }
  };

  Object.defineProperty(audioBuffer, Symbol.toStringTag, {
    value: "AudioBuffer",
    configurable: true,
  });

  return Promise.resolve(audioBuffer);
};

secureNative(AudioContext.prototype.decodeAudioData, "decodeAudioData");

OffscreenCanvas = function (args) {
  // _log("OffscreenCanvas", ...arguments);
};
secureNative(OffscreenCanvas, "OffscreenCanvas");
obj_toString(OffscreenCanvas.prototype, "OffscreenCanvas");
// OffscreenCanvas.prototype = watch(
//   OffscreenCanvas.prototype,
//   "OffscreenCanvas.prototype",
// );

WebGL2RenderingContext = function () {};
secureNative(WebGL2RenderingContext, "WebGL2RenderingContext");
obj_toString(WebGL2RenderingContext.prototype, "WebGL2RenderingContext");

WebGL2RenderingContext.prototype.getExtension = function (args) {
  // _log("webgl2.getExtension", ...arguments);
  if (args === "WEBGL_debug_renderer_info") {
    return WEBGL_debug_renderer_info;
  }
};
secureNative(WebGL2RenderingContext.prototype.getExtension, "getExtension");

WebGL2RenderingContext.prototype.getParameter = function (args) {
  // _log("webgl2.getParameter", ...arguments);
  if (args === 37445) {
    return "Google Inc. (Apple)";
  } else if (args === 37446) {
    return "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)";
  }
};
secureNative(WebGL2RenderingContext.prototype.getParameter, "getParameter");

webgl2 = {};
Object.setPrototypeOf(webgl2, WebGL2RenderingContext.prototype);
// webgl2 = watch(webgl2, "webgl2");

OffscreenCanvas.prototype.getContext = function (args) {
  // _log("OffscreenCanvas.prototype.getContext", ...arguments);
  if (args === "webgl") {
    return webgl;
  } else if (args === "webgl2") {
    return webgl2;
  }
};
secureNative(OffscreenCanvas.prototype.getContext, "getContext");

XPathResult = function (args) {};
secureNative(XPathResult, "XPathResult");

Window = function () {};
secureNative(Window, "Window");

Window.prototype.addEventListener = function (args) {
  // _log("window.addEventListener", ...arguments);
};
secureNative(Window.prototype.addEventListener, "addEventListener");

webkitRTCPeerConnection = function () {};
secureNative(webkitRTCPeerConnection, "webkitRTCPeerConnection");

RTCPeerConnection = function () {};
secureNative(RTCPeerConnection, "RTCPeerConnection");

PointerEvent = function () {};
secureNative(PointerEvent, "PointerEvent");

TouchEvent = function () {};
secureNative(TouchEvent, "TouchEvent");

DeviceMotionEvent = function () {};
secureNative(DeviceMotionEvent, "DeviceMotionEvent");

DeviceOrientationEvent = function () {};
secureNative(DeviceOrientationEvent, "DeviceOrientationEvent");

HTMLElement = function () {};
secureNative(HTMLElement, "HTMLElement");

AuthenticatorAssertionResponse = function () {};
secureNative(AuthenticatorAssertionResponse, "AuthenticatorAssertionResponse");
obj_toString(
  AuthenticatorAssertionResponse.prototype,
  "AuthenticatorAssertionResponse",
);

AuthenticatorAttestationResponse = function () {};
secureNative(
  AuthenticatorAttestationResponse,
  "AuthenticatorAttestationResponse",
);
obj_toString(
  AuthenticatorAttestationResponse.prototype,
  "AuthenticatorAttestationResponse",
);

AuthenticatorResponse = function () {};
secureNative(AuthenticatorResponse, "AuthenticatorResponse");
obj_toString(AuthenticatorResponse.prototype, "AuthenticatorResponse");

MediaMetadata = function () {};
secureNative(MediaMetadata, "MediaMetadata");
obj_toString(MediaMetadata.prototype, "MediaMetadata");

Notification = function () {};
secureNative(Notification, "Notification");
obj_toString(Notification.prototype, "Notification");

PublicKeyCredential = function () {};
secureNative(PublicKeyCredential, "PublicKeyCredential");
obj_toString(PublicKeyCredential.prototype, "PublicKeyCredential");

PushManager = function () {};
secureNative(PushManager, "PushManager");
obj_toString(PushManager.prototype, "PushManager");

ServiceWorker = function () {};
secureNative(ServiceWorker, "ServiceWorker");
obj_toString(ServiceWorker.prototype, "ServiceWorker");

(function () {
  if (typeof URL === "undefined") {
    globalThis.URL = {};
  }

  URL.createObjectURL = function (obj) {
    let uuid;

    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      uuid = crypto.randomUUID();
    } else {
      uuid = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          let r = (Math.random() * 16) | 0;
          let v = c === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        },
      );
    }

    // 模拟 Chrome blob URL
    return "blob:https://www.radissonhotels.com" + uuid;
  };

  URL.revokeObjectURL = function (url) {
    return undefined;
  };
})();

MessagePort = function () {
  _log("MessagePort");
  this._onmessage = null;
};

secureNative(MessagePort, "MessagePort");

obj_toString(MessagePort.prototype, "MessagePort");

// MessagePort.prototype = watch(MessagePort.prototype, "MessagePort.prototype");

Object.defineProperty(MessagePort.prototype, "onmessage", {
  get: function () {
    return this._onmessage;
  },

  set: function (fn) {
    // _log("port.onmessage =", fn);

    this._onmessage = fn;
  },

  configurable: true,
});

MessagePort.prototype.start = function () {
  // _log("port.start");
};

secureNative(MessagePort.prototype.start, "start");

MessagePort.prototype.postMessage = function (data) {
  _log("port.postMessage", data);

  // 模拟消息回调

  if (typeof this._onmessage === "function") {
    this._onmessage({
      data: data,
    });
  }
};

secureNative(MessagePort.prototype.postMessage, "postMessage");

MessagePort.prototype.close = function () {
  _log("port.close");
};

secureNative(MessagePort.prototype.close, "close");

port = {};
Object.setPrototypeOf(port, MessagePort.prototype);
// port = watch(port, "port");

SharedWorker = function () {
  // _log("SharedWorker", ...arguments);
};
secureNative(SharedWorker, "SharedWorker");
obj_toString(SharedWorker.prototype, "SharedWorker");

// SharedWorker.prototype = watch(
//   SharedWorker.prototype,
//   "SharedWorker.prototype",
// );

SharedWorker.prototype.port = port;

install(Window.prototype, {
  outerWidth: 1710,
  innerWidth: 1710,
  innerHeight: 376,
  crossOriginIsolated: false,
});

CookieStore = function () {};
secureNative(CookieStore, "CookieStore");

CookieStore.prototype.addEventListener = function (args) {
  // _log("cookieStore.addEventListener", ...arguments);
};
secureNative(CookieStore.prototype.addEventListener, "addEventListener");

cookieStore = {};
Object.setPrototypeOf(cookieStore, CookieStore.prototype);
obj_toString(CookieStore.prototype, "CookieStore");
// cookieStore = watch(cookieStore, "cookieStore");

SpeechSynthesis = function () {};
secureNative(SpeechSynthesis, "SpeechSynthesis");

SpeechSynthesis.prototype.getVoices = function () {
  return list;
};
secureNative(SpeechSynthesis.prototype.getVoices, "getVoices");

SpeechSynthesis.prototype.onvoiceschanged = function () {};
secureNative(SpeechSynthesis.prototype.onvoiceschanged, "onvoiceschanged");

speechSynthesis = {};
Object.setPrototypeOf(speechSynthesis, SpeechSynthesis.prototype);
obj_toString(SpeechSynthesis.prototype, "SpeechSynthesis");
// speechSynthesis = watch(speechSynthesis, "speechSynthesis");

IDBFactory = function () {};
secureNative(IDBFactory, "IDBFactory");
indexedDB = {};
Object.setPrototypeOf(indexedDB, IDBFactory.prototype);
obj_toString(IDBFactory.prototype, "IDBFactory");
// indexedDB = watch(indexedDB, "indexedDB");

FileReader = function () {};
secureNative(FileReader, "FileReader");

window = top = self = frames = globalThis;
Object.setPrototypeOf(window, Window.prototype);
obj_toString(Window.prototype, "Window");
// window = watch(window, "window");

// _require("./source.js");

source;

setTimeout(() => {
  document.dispatchEvent({
    type: "mousemove",

    clientX: 100,
    clientY: 200,

    screenX: 100,
    screenY: 200,

    pageX: 100,
    pageY: 200,

    movementX: 0,
    movementY: 0,

    timeStamp: Date.now(),
  });
}, 1000);

setTimeout(() => {
  document.dispatchEvent({
    type: "mousemove",
    clientX: 300,
    clientY: 400,
    timeStamp: Date.now(),
  });
}, 1000);

setTimeout(() => {
  document.dispatchEvent({
    type: "click",

    clientX: 300,
    clientY: 400,

    button: 0,

    detail: 1,

    timeStamp: Date.now(),
  });
}, 1500);

setTimeout(() => {
  document.dispatchEvent({
    type: "pointerdown",

    pointerId: 1,

    pointerType: "mouse",

    isPrimary: true,

    clientX: 100,

    clientY: 100,
  });
}, 2000);
仅供学习参考，严禁非法用途

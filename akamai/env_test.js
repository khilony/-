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
        property === "Object"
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

// (function () {
//   const fs = _require("fs");
//   const path = _require("path");

//   const code = fs.readFileSync(path.join(__dirname, "source.js"), "utf8");

//   __filename = undefined;
//   __dirname = undefined;

//   eval(code);
// })();

const fs = _require("fs");
const path = _require("path");

const code = fs.readFileSync(path.join(__dirname, "source.js"), "utf8");

__filename = undefined;
__dirname = undefined;

XMLHttpRequest = function () {
  _log("XMLHttpRequest", ...arguments);

  this.readyState = 0;

  this.status = 0;

  this.response = "";

  this.responseText = "";

  this.responseType = "";

  this.withCredentials = false;

  this.onreadystatechange = null;
  this.onload = null;
  this.onerror = null;
  this.onloadend = null;
};

secureNative(XMLHttpRequest, "XMLHttpRequest");

obj_toString(XMLHttpRequest.prototype, "XMLHttpRequest");

Object.defineProperty(XMLHttpRequest.prototype, "readyState", {
  get: function () {
    return this._readyState || 0;
  },
});

XMLHttpRequest.prototype.open = function (method, url, async = true) {
  _log("XMLHttpRequest.open", ...arguments);

  this._method = method;

  this._url = url;

  this._async = async;

  this._readyState = 1;

  if (this.onreadystatechange) {
    this.onreadystatechange();
  }
};

secureNative(XMLHttpRequest.prototype.open, "open");

XMLHttpRequest.prototype.setRequestHeader = function (key, value) {
  _log("setRequestHeader", key, value);

  if (!this._headers) {
    this._headers = {};
  }

  this._headers[key] = value;
};

secureNative(XMLHttpRequest.prototype.setRequestHeader, "setRequestHeader");

XMLHttpRequest.prototype.send = function (body) {
  _log("XMLHttpRequest.send", body);

  this._body = body;

  setTimeout(() => {
    this.status = 200;

    this.responseText = "";

    this.response = "";

    this._readyState = 4;

    if (this.onreadystatechange) {
      this.onreadystatechange();
    }

    if (this.onload) {
      this.onload();
    }

    if (this.onloadend) {
      this.onloadend();
    }
  }, 0);
};

secureNative(XMLHttpRequest.prototype.send, "send");

XMLHttpRequest.prototype.abort = function () {
  _log("XMLHttpRequest.abort");

  this._readyState = 0;
};

secureNative(XMLHttpRequest.prototype.abort, "abort");

XMLHttpRequest.prototype.getResponseHeader = function (name) {
  return null;
};

secureNative(XMLHttpRequest.prototype.getResponseHeader, "getResponseHeader");

XMLHttpRequest.prototype.getAllResponseHeaders = function () {
  return "";
};

secureNative(
  XMLHttpRequest.prototype.getAllResponseHeaders,
  "getAllResponseHeaders",
);

XMLHttpRequest.prototype = watch(
  XMLHttpRequest.prototype,
  "XMLHttpRequest.prototype",
);

History = function History() {};
secureNative(History, "History");
obj_toString(History.prototype, "History");
history = new History();
obj_toString(history, "History");
obj_toString(History.prototype, "History");
history = watch(history, "history");

Location = function Location() {};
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
location = new Location();
obj_toString(location, "Location");
obj_toString(Location.prototype, "Location");
location = watch(location, "location");

Screen = function () {
  debugger;
};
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
obj_toString(Screen.prototype, "Screen");
screen = {};
obj_toString(screen, "Screen");
Object.setPrototypeOf(screen, Screen.prototype);
screen = watch(screen, "screen");

Navigator = function () {
  debugger;
};
secureNative(Navigator, "Navigator");
obj_toString(Navigator.prototype, "Navigator");
install(Navigator.prototype, {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
});
navigator = {};
obj_toString(navigator, "Navigator");
Object.setPrototypeOf(navigator, Navigator.prototype);
navigator = watch(navigator, "navigator");

CSSStyleDeclaration = function () {
  debugger;
};
secureNative(CSSStyleDeclaration, "CSSStyleDeclaration");
obj_toString(CSSStyleDeclaration.prototype, "CSSStyleDeclaration");
style = {};
obj_toString(style, "CSSStyleDeclaration");
Object.setPrototypeOf(style, CSSStyleDeclaration.prototype);
style = watch(style, "style");

HTMLScriptElement = function () {
  debugger;
};
secureNative(HTMLScriptElement, "HTMLScriptElement");
obj_toString(HTMLScriptElement.prototype, "HTMLScriptElement");
install(HTMLScriptElement.prototype, {
  src: "https://www.radissonhotels.com/B_SEWCJBjxHMn--ZDFV2/EON1LhDprr4VkD/GTNPZSY/SU5Bd/RFHOiAB",
});
currentScript = {};
obj_toString(currentScript, HTMLScriptElement.prototype);
Object.setPrototypeOf(currentScript, HTMLScriptElement.prototype);
currentScript = watch(currentScript, "currentScript");

HTMLParagraphElement = function () {
  debugger;
};
secureNative(HTMLParagraphElement, "HTMLParagraphElement");
obj_toString(HTMLParagraphElement.prototype, "HTMLParagraphElement");
install(HTMLParagraphElement.prototype, {
  nodeType: 1,
});
p = {};
obj_toString(p, "HTMLParagraphElement");
Object.setPrototypeOf(p, HTMLParagraphElement.prototype);
p = watch(p, "p");

HTMLSpanElement = function () {
  debugger;
};
secureNative(HTMLSpanElement, "HTMLSpanElement");
obj_toString(HTMLSpanElement.prototype, "HTMLSpanElement");
span = {};
obj_toString(span, "HTMLSpanElement");
Object.setPrototypeOf(span, HTMLSpanElement.prototype);
span = watch(span, "span");

HTMLInputElement = function () {
  debugger;
};
secureNative(HTMLInputElement, "HTMLInputElement");
obj_toString(HTMLInputElement.prototype, "HTMLInputElement");

var map = {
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

function createinput(num) {
  input = {};
  install(input, {
    defaultValue: map[num]["defaultValue"],
    value: map[num]["value"],
  });
  input.getAttribute = function (args) {
    _log("input" + String(num) + "getAttribute", ...arguments);
    if (args === "name") {
      return map[num]["name"];
    } else if (args === "id") {
      return map[num]["id"];
    } else if (args === "required") {
      return map[num]["required"];
    } else if (args === "type") {
      return map[num]["type"];
    } else if (args === "autocomplete") {
      return map[num]["autocomplete"];
    }
  };
  obj_toString(input, "HTMLInputElement");
  Object.setPrototypeOf(input, HTMLInputElement.prototype);
  input = watch(input, "input" + String(num));
  return input;
}

HTMLCollection = function () {
  debugger;
};
secureNative(HTMLCollection, "HTMLCollection");
obj_toString(HTMLCollection.prototype, "HTMLCollection");
for (let i = 0; i < 27; i++) {
  install(HTMLCollection.prototype, {
    [i]: createinput(i),
  });
}
c_input = {};
install(c_input, {
  length: 27,
});
obj_toString(c_input, "HTMLCollection");
Object.setPrototypeOf(c_input, HTMLCollection.prototype);
c_input = watch(c_input, "c_input");

HTMLHtmlElement = function () {
  debugger;
};
secureNative(HTMLHtmlElement, "HTMLHtmlElement");
HTMLHtmlElement.prototype.getAttribute = function (args) {
  _log("documentElement.getAttribute", ...arguments);
  return null;
};
obj_toString(HTMLHtmlElement.prototype, "HTMLHtmlElement");
documentElement = {};
obj_toString(documentElement, "HTMLHtmlElement");
Object.setPrototypeOf(documentElement, HTMLHtmlElement.prototype);
documentElement = watch(documentElement, "documentElement");

HTMLDivElement = function () {
  debugger;
};
secureNative(HTMLDivElement, "HTMLDivElement");
obj_toString(HTMLDivElement.prototype, "HTMLDivElement");
div = {};
obj_toString(div, "HTMLDivElement");
Object.setPrototypeOf(div, HTMLDivElement.prototype);
div = watch(div, "div");

HTMLHeadElement = function () {
  debugger;
};
secureNative(HTMLHeadElement, "HTMLHeadElement");
obj_toString(HTMLHeadElement.prototype, "HTMLHeadElement");
HTMLHeadElement.prototype.appendChild = function (args) {
  _log("head.appendChild", ...arguments);
};
secureNative(HTMLHeadElement.prototype.appendChild, "appendChild");
head = {};
Object.setPrototypeOf(head, HTMLHeadElement.prototype);
obj_toString(head, "HTMLHeadElement");
head = watch(head, "head");

_Navigator = function () {
  debugger;
};
secureNative(_Navigator, "Navigator");
obj_toString(_Navigator.prototype, "Navigator");
install(_Navigator.prototype, {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36",
});
_navigator = {};
obj_toString(_navigator, "Navigator");
Object.setPrototypeOf(_navigator, _Navigator.prototype);
_navigator = watch(_navigator, "_navigator");

WebGLDebugRendererInfo = function () {
  debugger;
};
secureNative(WebGLDebugRendererInfo, "WebGLDebugRendererInfo");
obj_toString(WebGLDebugRendererInfo.prototype, "WebGLDebugRendererInfo");
install(WebGLDebugRendererInfo.prototype, {
  UNMASKED_VENDOR_WEBGL: 37445,
  UNMASKED_RENDERER_WEBGL: 37446,
});
webinfo = {};
obj_toString(webinfo, "WebGLDebugRendererInfo");
Object.setPrototypeOf(webinfo, WebGLDebugRendererInfo.prototype);
webinfo = watch(webinfo, "webinfo");

WebGLRenderingContext = function () {
  debugger;
};
secureNative(WebGLRenderingContext, "WebGLRenderingContext");
obj_toString(WebGLRenderingContext.prototype, "WebGLRenderingContext");
WebGLRenderingContext.prototype.getExtension = function (args) {
  _log("webgl.getExtension", ...arguments);
  if (args === "WEBGL_debug_renderer_info") {
    return webinfo;
  }
};
secureNative(WebGLRenderingContext.prototype.getExtension, "getExtension");

WebGLRenderingContext.prototype.getParameter = function (args) {
  _log("webgl.getParameter", ...arguments);
  if (args === 37445) {
    return "Google Inc. (Apple)";
  } else if (args === 37446) {
    return "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)";
  }
};
secureNative(WebGLRenderingContext.prototype.getParameter, "getParameter");

webgl = {};
obj_toString(webgl, WebGLRenderingContext.prototype);
Object.setPrototypeOf(webgl, WebGLRenderingContext.prototype);
webgl = watch(webgl, "webgl");

HTMLCanvasElement = function () {
  debugger;
};
secureNative(HTMLCanvasElement, "HTMLCanvasElement");
obj_toString(HTMLCanvasElement.prototype, "HTMLCanvasElement");

HTMLCanvasElement.prototype.getContext = function (args) {
  _log("canvas.getContext", ...arguments);
  if (args === "webgl") {
    return webgl;
  }
};
secureNative(HTMLCanvasElement.prototype.getContext, "getContext");

canvas = {};
Object.setPrototypeOf(canvas, HTMLCanvasElement.prototype);
obj_toString(canvas, HTMLCanvasElement.prototype);
canvas = watch(canvas, "canvas");

_Document = function Document() {};
secureNative(_Document, "Document");

_Document.prototype.createElement = function createElement(args) {
  _log('_document.createElement("' + args + '")');
  if (args === "canvas") {
    return canvas;
  }
};
secureNative(_Document.prototype.createElement, "createElement");

_HTMLDocument = function HTMLDocument() {};
secureNative(_HTMLDocument, "HTMLDocument");
obj_toString(_Document.prototype, "Document");
obj_toString(_HTMLDocument.prototype, "HTMLDocument");
Object.setPrototypeOf(_HTMLDocument.prototype, _Document.prototype);
_document = new _HTMLDocument();
obj_toString(_document, "HTMLDocument");
_document = watch(_document, "_document");

_Window = function () {
  debugger;
};
secureNative(_Window, "Window");
obj_toString(_Window.prototype, "Window");
install(_Window.prototype, {
  navigator: _navigator,
  document: _document,
});
contentWindow = {};
obj_toString(contentWindow, "Window");
Object.setPrototypeOf(contentWindow, _Window.prototype);
contentWindow = watch(contentWindow, "contentWindow");

HTMLIFrameElement = function () {
  debugger;
};
secureNative(HTMLIFrameElement, "HTMLIFrameElement");
obj_toString(HTMLIFrameElement.prototype, "HTMLIFrameElement");

HTMLIFrameElement.prototype.remove = function () {};
secureNative(HTMLIFrameElement.prototype.remove, "remove");

iframe = {};
install(iframe, {
  style: style,
  contentWindow: contentWindow,
});
Object.setPrototypeOf(iframe, HTMLIFrameElement.prototype);
obj_toString(iframe, "HTMLIFrameElement");
iframe = watch(iframe, "iframe");

HTMLInputElement = function () {
  debugger;
};
secureNative(HTMLInputElement, "HTMLInputElement");
obj_toString(HTMLInputElement.prototype, "HTMLInputElement");

HTMLInputElement.prototype.setAttribute = function (args) {
  _log("input.setAttribute", ...arguments);
};
secureNative(HTMLInputElement.prototype.setAttribute, "setAttribute");

input = {};
Object.setPrototypeOf(input, HTMLInputElement.prototype);
obj_toString(HTMLInputElement.prototype, "HTMLInputElement");
input = watch(input, "input");

HTMLAudioElement = function () {
  debugger;
};
secureNative(HTMLAudioElement, "HTMLAudioElement");
obj_toString(HTMLAudioElement.prototype, "HTMLAudioElement");
audio = {};
Object.setPrototypeOf(audio, HTMLAudioElement.prototype);
obj_toString(audio, "HTMLAudioElement");
audio = watch(audio, "audio");

HTMLVideoElement = function () {
  debugger;
};
secureNative(HTMLVideoElement, "HTMLVideoElement");
obj_toString(HTMLVideoElement.prototype, "HTMLVideoElement");
video = {};
obj_toString(video, "HTMLVideoElement");
Object.setPrototypeOf(video, HTMLVideoElement.prototype);
video = watch(video, "video");

Document = function Document() {};
secureNative(Document, "Document");

Document.prototype.createElement = function createElement(args) {
  _log('document.createElement("' + args + '")');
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
};
secureNative(Document.prototype.createElement, "createElement");

Document.prototype.getElementsByTagName = function getElementsByTagName(args) {
  _log('document.getElementsByTagName("' + args + '")');
  if (args === "input") {
    return c_input;
  }
};
secureNative(Document.prototype.getElementsByTagName, "getElementsByTagName");

Document.prototype.addEventListener = function () {};
secureNative(Document.prototype.addEventListener, "addEventListener");

install(Document.prototype, {
  location: location,
  currentScript: currentScript,
  URL: location.href,
  documentElement: documentElement,
  head: head,
});

HTMLDocument = function HTMLDocument() {};
secureNative(HTMLDocument, "HTMLDocument");
obj_toString(Document.prototype, "Document");
obj_toString(HTMLDocument.prototype, "HTMLDocument");
Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
document = new HTMLDocument();
obj_toString(document, "HTMLDocument");
document = watch(document, "document");

matchMedia = function (args) {
  _log('window.matchMedia("' + args + '")');
  if (
    args === "(pointer:coarse)" ||
    args === "(max-width: 767px)" ||
    args === "(orientation: portrait)"
  ) {
    return { matches: false };
  }
};
secureNative(matchMedia, "matchMedia");

AudioParam = function () {
  debugger;
};
secureNative(AudioParam, "AudioParam");
obj_toString(AudioParam.prototype, "AudioParam");

frequency = {};
obj_toString(frequency, "AudioParam");
Object.setPrototypeOf(frequency, AudioParam.prototype);
frequency = watch(frequency, "frequency");

threshold = {};
obj_toString(threshold, "AudioParam");
Object.setPrototypeOf(threshold, AudioParam.prototype);
threshold = watch(threshold, "threshold");

knee = {};
obj_toString(knee, "knee");
Object.setPrototypeOf(knee, AudioParam.prototype);
knee = watch(knee, "knee");

ratio = {};
obj_toString(ratio, "ratio");
Object.setPrototypeOf(ratio, AudioParam.prototype);
ratio = watch(ratio, "ratio");

attack = {};
obj_toString(attack, "attack");
Object.setPrototypeOf(attack, AudioParam.prototype);
attack = watch(attack, "attack");

release = {};
obj_toString(release, "release");
Object.setPrototypeOf(release, AudioParam.prototype);
release = watch(release, "release");

AudioDestinationNode = function () {
  debugger;
};
secureNative(AudioDestinationNode, "AudioDestinationNode");
obj_toString(AudioDestinationNode.prototype, "AudioDestinationNode");
destination = {};
obj_toString(destination, "AudioDestinationNode");
Object.setPrototypeOf(destination, AudioDestinationNode.prototype);
destination = watch(destination, "destination");

DynamicsCompressorNode = function () {
  debugger;
};
secureNative(DynamicsCompressorNode, "DynamicsCompressorNode");
obj_toString(DynamicsCompressorNode.prototype, "DynamicsCompressorNode");

DynamicsCompressorNode.prototype.connect = function (args) {
  _log("DynamicsCompressor.connect", ...arguments);
  return destination;
};
secureNative(DynamicsCompressorNode.prototype.connect, "connect");

install(DynamicsCompressorNode.prototype, {
  threshold: threshold,
  knee: knee,
  ratio: ratio,
  attack: attack,
  release: release,
  reduction: -20.87890625,
});
DynamicsCompressor = {};
obj_toString(DynamicsCompressor, "DynamicsCompressorNode.prototype");
Object.setPrototypeOf(DynamicsCompressor, DynamicsCompressorNode.prototype);
DynamicsCompressor = watch(DynamicsCompressor, "DynamicsCompressor");

OscillatorNode = function () {
  debugger;
};
secureNative(OscillatorNode, "OscillatorNode");
obj_toString(OscillatorNode.prototype, "OscillatorNode");

OscillatorNode.prototype.connect = function (args) {
  _log("Oscillator.connect", ...arguments);
  return DynamicsCompressor;
};
secureNative(OscillatorNode.prototype.connect, "connect");

OscillatorNode.prototype.start = function (args) {
  _log("Oscillator.start", ...arguments);
};
secureNative(OscillatorNode.prototype.start, "start");

install(OscillatorNode.prototype, {
  frequency: frequency,
});
Oscillator = {};
obj_toString(Oscillator, "OscillatorNode");
Object.setPrototypeOf(Oscillator, OscillatorNode.prototype);
Oscillator = watch(Oscillator, "Oscillator");

OfflineAudioContext = function (args) {
  _log("OfflineAudioContext", ...arguments);
};
secureNative(OfflineAudioContext, "OfflineAudioContext");
obj_toString(OfflineAudioContext.prototype, "OfflineAudioContext");

install(OfflineAudioContext.prototype, {
  destination: destination,
});

OfflineAudioContext.prototype = watch(
  OfflineAudioContext.prototype,
  "OfflineAudioContext.prototype",
);

AudioBuffer = function () {
  debugger;
};
secureNative(AudioBuffer, "AudioBuffer");
obj_toString(AudioBuffer.prototype, "AudioBuffer");
AudioBuffer.prototype.getChannelData = function (channel) {
  let data = new Float32Array(44100);
  for (let i = 0; i < 44100; i++) {
    data[i] = Math.sin(i * 0.01) * 0.00001;
  }
  return data;
};
secureNative(AudioBuffer.prototype.getChannelData, "getChannelData");
Rendering = {};
obj_toString(Rendering, "AudioBuffer");
Object.setPrototypeOf(Rendering, AudioBuffer.prototype);
Rendering = watch(Rendering, "Rendering");

OfflineAudioContext.prototype.startRendering = function (args) {
  _log("OfflineAudioContext.prototype.startRendering", ...arguments);
  return Promise.resolve(Rendering);
};
secureNative(
  OfflineAudioContext.prototype.startRendering,
  "OfflineAudioContext",
);

AnalyserNode = function () {
  debugger;
};
secureNative(AnalyserNode, "AnalyserNode");
obj_toString(AnalyserNode.prototype, "AnalyserNode");
install(AnalyserNode.prototype, {
  frequencyBinCount: 1024,
});

AnalyserNode.prototype.getFloatFrequencyData = function (array) {
  _log("Analyser.getFloatFrequencyData", array);

  for (let i = 0; i < array.length; i++) {
    array[i] = -100 + i * 0.01;
  }
};
secureNative(
  AnalyserNode.prototype.getFloatFrequencyData,
  "getFloatFrequencyData",
);

AnalyserNode.prototype.getFloatTimeDomainData = function (array) {
  _log("Analyser.getFloatTimeDomainData", array);

  for (let i = 0; i < array.length; i++) {
    array[i] = Math.sin(i * 0.01);
  }
};
secureNative(
  AnalyserNode.prototype.getFloatTimeDomainData,
  "getFloatTimeDomainData",
);

Analyser = {};
obj_toString(Analyser, "AnalyserNode");
Object.setPrototypeOf(Analyser, AnalyserNode.prototype);
Analyser = watch(Analyser, "Analyser");

OfflineAudioContext.prototype.createAnalyser = function (args) {
  _log("OfflineAudioContext.prototype.createAnalyser", ...arguments);
  return Analyser;
};
secureNative(OfflineAudioContext.prototype.createAnalyser, "createAnalyser");

AudioBufferSourceNode = function () {
  debugger;
};
secureNative(AudioBufferSourceNode, "AudioBufferSourceNode");
obj_toString(AudioBufferSourceNode.prototype, "AudioBufferSourceNode");

AudioBufferSourceNode.prototype.connect = function (args) {
  _log("AudioBufferSource.connect", ...arguments);
  return Analyser;
};
secureNative(AudioBufferSourceNode.prototype.connect, "connect");

AudioBufferSourceNode.prototype.start = function (args) {
  _log("AudioBufferSource.start", ...arguments);
};
secureNative(AudioBufferSourceNode.prototype.start, "start");

AudioBufferSource = {};
obj_toString(AudioBufferSource, "AudioBufferSourceNode");
Object.setPrototypeOf(AudioBufferSource, AudioBufferSourceNode.prototype);
AudioBufferSource = watch(AudioBufferSource, "AudioBufferSource");

OfflineAudioContext.prototype.createBufferSource = function (args) {
  _log("OfflineAudioContext.prototype.createBufferSource", ...arguments);
  return AudioBufferSource;
};
secureNative(
  OfflineAudioContext.prototype.createBufferSource,
  "createBufferSource",
);

OfflineAudioContext.prototype.createOscillator = function (args) {
  _log("OfflineAudioContext.prototype.createOscillator", ...arguments);
  return Oscillator;
};
secureNative(
  OfflineAudioContext.prototype.createOscillator,
  "OfflineAudioContext",
);

OfflineAudioContext.prototype.createDynamicsCompressor = function (args) {
  _log("OfflineAudioContext.prototype.createDynamicsCompressor", ...arguments);
  return DynamicsCompressor;
};
secureNative(
  OfflineAudioContext.prototype.createDynamicsCompressor,
  "createDynamicsCompressor",
);

AudioContext = function (args) {
  _log("AudioContext", ...arguments);
};
secureNative(AudioContext, "AudioContext");
obj_toString(AudioContext.prototype, "AudioContext");
install(AudioContext.prototype, {
  state: "running",
});
AudioContext.prototype = watch(
  AudioContext.prototype,
  "AudioContext.prototype",
);

AudioContext.prototype.decodeAudioData = function (arrayBuffer) {
  _log("audioContext.decodeAudioData", arrayBuffer);

  // 模拟无效音频
  if (arrayBuffer.byteLength < 100) {
    return Promise.reject(
      new DOMException("Unable to decode audio data", "EncodingError"),
    );
  }
};
secureNative(AudioContext.prototype.decodeAudioData, "decodeAudioData");

AudioContext.prototype.close = function () {
  _log("AudioContext.close", ...arguments);
  return Promise.resolve(undefined);
};

secureNative(AudioContext.prototype.close, "close");

OffscreenCanvas = function (args) {
  _log("OffscreenCanvas", ...arguments);
};
secureNative(OffscreenCanvas, "OffscreenCanvas");
obj_toString(OffscreenCanvas.prototype, "OffscreenCanvas");
OffscreenCanvas.prototype = watch(
  OffscreenCanvas.prototype,
  "OffscreenCanvas.prototype",
);

OffscreenCanvas.prototype.getContext = function (args) {
  _log("offscreenCanvas.getContext", ...arguments);
  if (args === "webgl" || args === "webgl2") {
    return webgl;
  }
};
secureNative(OffscreenCanvas.prototype.getContext, "getContext");

Window = function Window() {};
secureNative(Window, "Window");
Window.prototype.addEventListener = function () {};
secureNative(Window.prototype.addEventListener, "addEventListener");
window = top = self = frames = globalThis;
Object.setPrototypeOf(window, Window.prototype);
obj_toString(Window.prototype, "Window");
obj_toString(window, "Window");
window = watch(window, "window");

eval(code);

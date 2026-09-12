# 逆向补环境框架 - 架构设计文档

## 📋 概述

**逆向补环境框架** (Reverse Environment Supplement Framework) 是一套专门用于浏览器端 JavaScript 逆向工程的环境模拟系统。该框架通过在 Node.js 或纯 JavaScript 运行时中重建浏览器宿主环境，使得混淆/加密的浏览器端 JS 代码能够在非浏览器环境中正确执行，从而产出与真实浏览器一致的结果。

---

## 一、系统总体架构

```
┌─────────────────────────────────────────────────────────────────┐
│                      业务应用层 (Application)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐               │
│  │ Cookie生成   │  │ Token签名   │  │ 参数加密     │  ...         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘               │
└─────────┼─────────────────┼─────────────────┼────────────────────┘
          │                 │                 │
┌─────────▼─────────────────▼─────────────────▼────────────────────┐
│                    框架核心层 (Core Engine)                         │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │              执行引擎 (Execution Engine)                    │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │    │
│  │  │ JS代码载入    │  │ 环境注入      │  │ 结果提取      │   │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │    │
│  └──────────────────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │           AST变换引擎 (AST Transformation)                 │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │    │
│  │  │ 控制流平坦化   │  │ 字符串解密    │  │ 变量还原      │   │    │
│  │  │ 还原          │  │              │  │              │   │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  补环境层 (Environment Emulation)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ BOM模拟      │  │ DOM模拟      │  │ 事件系统模拟  │           │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤           │
│  │  • window    │  │  • document  │  │  • addEvent  │           │
│  │  • navigator │  │  • location  │  │    Listener  │           │
│  │  • screen    │  │  • div       │  │  • timeout   │           │
│  │  • history   │  │  • canvas    │  │  • interval  │           │
│  │  • localStorage│  • body      │  │  • promise   │           │
│  │  • indexedDB │  │  • iframe    │  │  • Mutation  │           │
│  │  • WebGL     │  │  • form      │  │    Observer  │           │
│  │  • crypto    │  │  • style     │  │              │           │
│  │  • fetch/XML │  │  • ...       │  │              │           │
│  │    HttpRequest│  │              │  │              │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  监控/调试层 (Monitor & Debug)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ Proxy代理监控 │  │ 属性访问追踪   │  │ 原型链检测    │           │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤           │
│  │  • get拦截   │  │  • 读取日志   │  │  • 原型方法   │           │
│  │  • set拦截   │  │  • 写入日志   │  │    访问检测   │           │
│  │  • has拦截   │  │  • 函数调用   │  │  • Symbol.   │           │
│  │  • delete    │  │    追踪      │  │    toStringTag│           │
│  │  • ownKeys   │  │  • Getter/   │  │  • define-   │           │
│  │   拦截       │  │    Setter检测 │  │    Property   │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└──────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  工具/配置层 (Tools & Config)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ 配置驱动系统  │  │ 指纹管理     │  │ Native伪装    │           │
│  ├──────────────┤  ├──────────────┤  ├──────────────┤           │
│  │  • JSON配置  │  │  • 浏览器     │  │  • toString  │           │
│  │  • 多目标     │  │    指纹模板   │  │    重写      │           │
│  │  • 插件化     │  │  • Canvas    │  │  • Symbol    │           │
│  │  • 自动化     │  │    指纹      │  │    保护标记  │           │
│  │  • 报告输出   │  │  • Font      │  │  • [native   │           │
│  │              │  │    指纹      │  │    code]伪造 │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└──────────────────────────────────────────────────────────────────┘
```

---

## 二、核心模块详细设计

### 2.1 环境模拟模块 (Environment Module)

#### 2.1.1 Browser Object Model (BOM) 模拟

```
┌─────────────────────────────────────────────────────┐
│                    BOM 模拟体系                         │
├─────────────────────────────────────────────────────┤
│  window (入口点)                                      │
│  ├── Window.prototype → 原型方法/属性                  │
│  │   ├── innerHeight / innerWidth                    │
│  │   ├── addEventListener(type, callback)            │
│  │   ├── open(url)                                   │
│  │   ├── parseFloat(str)                             │
│  │   ├── chrome (Chrome 对象)                         │
│  │   ├── clientInformation → Navigator               │
│  │   ├── indexedDB → IDBFactory                      │
│  │   ├── name (window 名称)                           │
│  │   └── ...                                         │
│  │                                                   │
│  ├── Navigator (浏览器信息)                            │
│  │   ├── userAgent → "Mozilla/5.0 ..."               │
│  │   ├── platform → "MacIntel"                       │
│  │   ├── language → "zh-CN"                          │
│  │   ├── languages → ["zh-CN"]                       │
│  │   ├── hardwareConcurrency → 8                     │
│  │   ├── deviceMemory → 16                           │
│  │   ├── cookieEnabled → true                        │
│  │   ├── webdriver → false                           │
│  │   ├── plugins → [...]                             │
│  │   ├── mimeTypes → [...]                           │
│  │   └── ...                                         │
│  │                                                   │
│  ├── IDBFactory (IndexedDB)                           │
│  │   └── open(dbName) → IDBOpenDBRequest             │
│  │                                                   │
│  └── 反检测属性                                       │
│      ├── callPhantom → undefined                     │
│      ├── callSelenium → undefined                    │
│      ├── webdriver → undefined                       │
│      ├── __webdriver_evaluate → undefined            │
│      ├── __selenium_evaluate → undefined             │
│      ├── __driver_evaluate → undefined               │
│      ├── __fxdriver_evaluate → undefined             │
│      ├── __webdriver_script_fn → undefined           │
│      └── ...                                         │
└─────────────────────────────────────────────────────┘
```

#### 2.1.2 DOM 模拟

```
┌─────────────────────────────────────────────────────┐
│                    DOM 模拟体系                         │
├─────────────────────────────────────────────────────┤
│  Document (文档对象)                                  │
│  ├── createElement(tag) → HTMLElement               │
│  ├── getElementById(id) → Element                   │
│  ├── querySelector(selector) → Element              │
│  ├── documentElement → HTMLHtmlElement              │
│  ├── body → HTMLBodyElement                         │
│  ├── head → HTMLHeadElement                         │
│  ├── cookie → string                                │
│  └── ...                                            │
│                                                     │
│  HTMLElement 继承链                                   │
│  ┌──────────────────────────────────────────┐       │
│  │ EventTarget                               │       │
│  │   └── Node                                │       │
│  │         └── Element                       │       │
│  │               └── HTMLElement             │       │
│  │                     ├── HTMLDivElement    │       │
│  │                     ├── HTMLCanvasElement │       │
│  │                     ├── HTMLScriptElement │       │
│  │                     ├── HTMLStyleElement  │       │
│  │                     ├── HTMLFormElement   │       │
│  │                     ├── HTMLBodyElement   │       │
│  │                     └── ...              │       │
│  └──────────────────────────────────────────┘       │
│                                                     │
│  CSSStyleDeclaration (style 对象)                    │
│  ├── 包含所有 CSS 属性（数百个）                       │
│  ├── 每个属性初始化为空字符串 ""                        │
│  └── 可动态设置/读取                                  │
└─────────────────────────────────────────────────────┘
```

#### 2.1.3 内置对象模拟

需要模拟的关键内置对象：

| 类别 | 对象 | 关键点 |
|------|------|--------|
| **定时器** | `setTimeout`, `setInterval` | 返回ID，不真正执行 |
| **存储** | `localStorage`, `sessionStorage` | 基于内存的KV存储 |
| **网络** | `fetch`, `XMLHttpRequest`, `WebSocket` | 可配置返回mock数据 |
| **加密** | `crypto`, `SubtleCrypto` | `getRandomValues`, `digest` |
| **图形** | `CanvasRenderingContext2D`, `WebGLRenderingContext` | 返回固定指纹数据 |
| **编码** | `TextEncoder`, `TextDecoder`, `btoa`, `atob` | 标准实现 |
| **URL** | `URL`, `URLSearchParams`, `URL.createObjectURL` | 标准实现 |
| **事件** | `Event`, `CustomEvent`, `MouseEvent`, `KeyboardEvent` | 事件对象构造 |
| **Worker** | `Worker`, `SharedWorker`, `MessageChannel` | mock或简单实现 |
| **性能** | `performance`, `PerformanceObserver` | `now()` 返回时间戳 |
| **控制台** | `console` | 代理到 Node.js console |
| **正则** | `RegExp` | 确保 `toString` 正确 |
| **Promise** | `Promise`, `async/await` | 保持原生行为 |
| **代理** | `Proxy`, `Reflect` | 保持原生行为 |

### 2.2 监控/调试模块 (Monitor Module)

#### 2.2.1 Proxy 监控体系

```
┌─────────────────────────────────────────────────────┐
│                Proxy 监控架构                          │
├─────────────────────────────────────────────────────┤
│                                                       │
│  watch(target, name, options) → Proxy                 │
│                                                       │
│  拦截器列表:                                           │
│  ┌────────────┬────────────────────────────────┐     │
│  │ 拦截类型    │ 用途                          │     │
│  ├────────────┼────────────────────────────────┤     │
│  │ get        │ 读取属性时记录，检测原型链访问   │     │
│  │ set        │ 设置属性时记录，跟踪值变化       │     │
│  │ has        │ in 操作符检测，发现属性探测      │     │
│  │ deleteProperty │ 删除属性时记录              │     │
│  │ ownKeys    │ 遍历对象时记录(Object.keys等)   │     │
│  │ defineProperty │ defineProperty调用检测      │     │
│  │ getPrototypeOf │ getPrototypeOf调用检测      │     │
│  │ setPrototypeOf │ setPrototypeOf调用检测      │     │
│  │ apply      │ 函数调用拦截(如果目标是函数)     │     │
│  │ construct  │ new 操作符拦截(如果目标是函数)   │     │
│  └────────────┴────────────────────────────────┘     │
│                                                       │
│  日志格式:                                            │
│  "对象 => window.navigator, 读取属性: userAgent,      │
│   值为: Mozilla/5.0 ..., 类型为: string"              │
│                                                       │
│  特殊检测标记:                                         │
│  - "原型链检测:true (对象: ..., 属性: ...)"            │
│  - "特殊检测: 存在Getter/Setter (对象: ..., 属性: ...)" │
│  - "特殊检测: 只读属性 (对象: ..., 属性: ...)"          │
│  - "特殊检测: 不可配置属性 (对象: ..., 属性: ...)"       │
│                                                       │
│  递归监控:                                             │
│  - 子对象自动包装为 Proxy                              │
│  - 使用 WeakSet 防止循环引用                           │
│                                                       │
└─────────────────────────────────────────────────────┘
```

#### 2.2.2 原型链检测机制

```
┌─────────────────────────────────────────────────────┐
│                 原型链检测机制                          │
├─────────────────────────────────────────────────────┤
│                                                       │
│  场景: JS代码访问 obj.property                         │
│  1. Proxy get 拦截器捕获访问                          │
│  2. 检查 property 是否在 target 自身上                 │
│     ├── Object.prototype.hasOwnProperty.call(...)     │
│     └── true → 自身属性，正常                           │
│  3. 不在自身 → 沿原型链查找                            │
│     while (current) {                                 │
│       if (hasOwnProperty(current, property))          │
│         → 标记 "原型链访问"                            │
│       current = getPrototypeOf(current)               │
│     }                                                 │
│                                                       │
│  用途:                                                │
│  - 检测代码是否通过原型链访问非标准属性                  │
│  - 定位漏补的环境属性                                  │
│  - 分析代码的环境依赖                                  │
│                                                       │
└─────────────────────────────────────────────────────┘
```

### 2.3 Native 伪装模块 (Native Spoofing Module)

#### 2.3.1 Function.prototype.toString 保护

```
┌─────────────────────────────────────────────────────┐
│              Native 伪装系统                           │
├─────────────────────────────────────────────────────┤
│                                                       │
│  JavaScript 反调试常见检测:                             │
│  // 检测函数是否为 native 代码                         │
│  function.prototype.toString.call(fn)                  │
│  // 期望输出: "function XXX() { [native code] }"      │
│                                                       │
│  实现方案:                                             │
│  ┌──────────────────────────────────────────────┐    │
│  │ 1. 保存原始 toString                          │    │
│  │    const originalToString =                    │    │
│  │      Function.prototype.toString              │    │
│  │                                              │    │
│  │ 2. 创建保护的 Symbol 标记                      │    │
│  │    const PROTECT_KEY = Symbol('__isNative__') │    │
│  │                                              │    │
│  │ 3. 重写 Function.prototype.toString          │    │
│  │    Function.prototype.toString = function() {│    │
│  │      if (this?.[PROTECT_KEY]) {              │    │
│  │        return `function ${name}() { [native  │    │
│  │          code] }`                             │    │
│  │      }                                       │    │
│  │      return originalToString.call(this)      │    │
│  │    }                                         │    │
│  │                                              │    │
│  │ 4. protect(fn, name) 工具函数                 │    │
│  │    在函数上设置 Symbol 属性标记               │    │
│  │                                              │    │
│  │ 5. 递归保护 toString 自身                     │    │
│  │    protect(Function.prototype.toString,      │    │
│  │      'toString')                              │    │
│  └──────────────────────────────────────────────┘    │
│                                                       │

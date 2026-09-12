'use strict';

/**
 * 直接执行原始 bundle 的受控环境探针。
 * 该文件只用于记录初始化阶段访问的浏览器对象；所有网络出口均硬阻断，
 * 不调用验证码签名入口，也不生成或提交真实站点可接受的参数。
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const WORKSPACE = path.resolve(__dirname, '../../..');
const SOURCE_PATH = path.join(WORKSPACE, 'source.js');
const OUTPUT_PATH = path.join(WORKSPACE, 'case', 'tmp', 'env-probe.json');
const PAGE_URL = 'https://TARGET.invalid/Register';

function createRecorder() {
  const accesses = [];
  const networkAttempts = [];
  const seen = new Set();

  function access(kind, objectPath, detail = '') {
    const key = `${kind}:${objectPath}:${detail}`;
    if (seen.has(key)) return;
    seen.add(key);
    accesses.push({ kind, path: objectPath, detail });
  }

  function network(api, target = '') {
    networkAttempts.push({ api, target: String(target).slice(0, 240) });
  }

  return { accesses, networkAttempts, access, network };
}

function createUnknownStub(objectPath, recorder) {
  const cache = new Map();
  const target = function unknownBrowserValue() {};

  return new Proxy(target, {
    get(fn, property, receiver) {
      if (['name', 'length', 'prototype', 'arguments', 'caller'].includes(property)) {
        return Reflect.get(fn, property, receiver);
      }
      if (property === 'then') return undefined;
      if (property === Symbol.toPrimitive) {
        return (hint) => (hint === 'number' ? 0 : `[stub ${objectPath}]`);
      }
      if (property === Symbol.toStringTag) return 'Object';
      const propertyName = String(property);
      recorder.access('get', `${objectPath}.${propertyName}`);
      if (!cache.has(propertyName)) {
        cache.set(propertyName, createUnknownStub(`${objectPath}.${propertyName}`, recorder));
      }
      return cache.get(propertyName);
    },
    set(_fn, property, value) {
      recorder.access('set', `${objectPath}.${String(property)}`, typeof value);
      cache.set(String(property), value);
      return true;
    },
    apply(_fn, _thisArg, args) {
      recorder.access('call', objectPath, `argc=${args.length}`);
      return createUnknownStub(`${objectPath}()`, recorder);
    },
    construct(_fn, args) {
      recorder.access('construct', objectPath, `argc=${args.length}`);
      return createUnknownStub(`new ${objectPath}`, recorder);
    },
  });
}

function trackObject(target, objectPath, recorder) {
  const unknown = new Map();
  return new Proxy(target, {
    get(current, property, receiver) {
      const propertyName = String(property);
      recorder.access('get', `${objectPath}.${propertyName}`);
      if (Reflect.has(current, property)) return Reflect.get(current, property, receiver);
      if (!unknown.has(propertyName)) {
        unknown.set(propertyName, createUnknownStub(`${objectPath}.${propertyName}`, recorder));
      }
      return unknown.get(propertyName);
    },
    set(current, property, value, receiver) {
      recorder.access('set', `${objectPath}.${String(property)}`, typeof value);
      return Reflect.set(current, property, value, receiver);
    },
    has(current, property) {
      recorder.access('has', `${objectPath}.${String(property)}`);
      return Reflect.has(current, property);
    },
  });
}

function createElement(tagName, recorder) {
  const upperTag = String(tagName).toUpperCase();
  const attributes = new Map();
  const children = [];
  const style = trackObject(Object.create(null), `document.${upperTag}.style`, recorder);

  const element = {
    tagName: upperTag,
    nodeName: upperTag,
    nodeType: 1,
    style,
    children,
    parentNode: null,
    textContent: '',
    innerHTML: '',
    id: '',
    className: '',
    appendChild(child) {
      recorder.access('call', `document.${upperTag}.appendChild`);
      if (child && child.tagName === 'SCRIPT' && child.src) {
        recorder.network('script.src', child.src);
        throw new Error('NETWORK_BLOCKED: script.src');
      }
      children.push(child);
      if (child && typeof child === 'object') child.parentNode = this;
      return child;
    },
    removeChild(child) {
      const index = children.indexOf(child);
      if (index >= 0) children.splice(index, 1);
      return child;
    },
    setAttribute(name, value) {
      attributes.set(String(name), String(value));
      if (name === 'src') this.src = String(value);
    },
    getAttribute(name) {
      return attributes.has(String(name)) ? attributes.get(String(name)) : null;
    },
    addEventListener(type) {
      recorder.access('call', `document.${upperTag}.addEventListener`, String(type));
    },
    removeEventListener(type) {
      recorder.access('call', `document.${upperTag}.removeEventListener`, String(type));
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getBoundingClientRect() {
      return { x: 0, y: 0, top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
    },
  };

  if (upperTag === 'CANVAS') {
    element.width = 300;
    element.height = 150;
    element.getContext = function getContext(type) {
      recorder.access('call', 'canvas.getContext', String(type));
      return createUnknownStub(`canvas.context.${String(type)}`, recorder);
    };
    element.toDataURL = function toDataURL() {
      recorder.access('call', 'canvas.toDataURL');
      return 'data:image/png;base64,';
    };
  }

  return trackObject(element, `document.${upperTag}`, recorder);
}

function createDocument(recorder) {
  const documentElement = createElement('html', recorder);
  const head = createElement('head', recorder);
  const body = createElement('body', recorder);
  documentElement.appendChild(head);
  documentElement.appendChild(body);

  return trackObject({
    nodeType: 9,
    URL: PAGE_URL,
    referrer: '',
    readyState: 'complete',
    visibilityState: 'visible',
    hidden: false,
    documentElement,
    head,
    body,
    cookie: '',
    createElement(tagName) {
      recorder.access('call', 'document.createElement', String(tagName));
      return createElement(tagName, recorder);
    },
    createElementNS(_namespace, tagName) {
      recorder.access('call', 'document.createElementNS', String(tagName));
      return createElement(tagName, recorder);
    },
    querySelector() {
      return null;
    },
    querySelectorAll() {
      return [];
    },
    getElementById() {
      return null;
    },
    addEventListener(type) {
      recorder.access('call', 'document.addEventListener', String(type));
    },
    removeEventListener(type) {
      recorder.access('call', 'document.removeEventListener', String(type));
    },
  }, 'document', recorder);
}

function createStorage(areaName, recorder) {
  const values = new Map();
  return trackObject({
    get length() {
      return values.size;
    },
    key(index) {
      return [...values.keys()][index] ?? null;
    },
    getItem(key) {
      recorder.access('call', `${areaName}.getItem`, String(key));
      return values.has(String(key)) ? values.get(String(key)) : null;
    },
    setItem(key, value) {
      recorder.access('call', `${areaName}.setItem`, String(key));
      values.set(String(key), String(value));
    },
    removeItem(key) {
      values.delete(String(key));
    },
    clear() {
      values.clear();
    },
  }, areaName, recorder);
}

function createBlockedNetwork(recorder) {
  function fetch(input) {
    recorder.network('fetch', input && input.url ? input.url : input);
    throw new Error('NETWORK_BLOCKED: fetch');
  }

  class XMLHttpRequest {
    open(method, url) {
      this.method = method;
      this.url = url;
      recorder.network('XMLHttpRequest.open', `${method} ${url}`);
    }

    setRequestHeader() {}

    send() {
      recorder.network('XMLHttpRequest.send', `${this.method || ''} ${this.url || ''}`);
      throw new Error('NETWORK_BLOCKED: XMLHttpRequest');
    }
  }

  class WebSocket {
    constructor(url) {
      recorder.network('WebSocket', url);
      throw new Error('NETWORK_BLOCKED: WebSocket');
    }
  }

  return { fetch, XMLHttpRequest, WebSocket };
}

function createSandbox(recorder) {
  const url = new URL(PAGE_URL);
  const document = createDocument(recorder);
  const navigator = trackObject({
    userAgent: 'Mozilla/5.0 LAB_BROWSER',
    language: 'zh-CN',
    languages: ['zh-CN', 'zh'],
    platform: 'LAB_PLATFORM',
    hardwareConcurrency: 4,
    deviceMemory: 8,
    cookieEnabled: true,
    plugins: [],
    mimeTypes: [],
  }, 'navigator', recorder);
  const location = trackObject({
    href: url.href,
    origin: url.origin,
    protocol: url.protocol,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    pathname: url.pathname,
    search: url.search,
    hash: url.hash,
  }, 'location', recorder);
  const screen = trackObject({
    width: 1280,
    height: 720,
    availWidth: 1280,
    availHeight: 680,
    colorDepth: 24,
    pixelDepth: 24,
  }, 'screen', recorder);
  const performance = trackObject({
    timeOrigin: 1700000000000,
    now() {
      return 123.456;
    },
  }, 'performance', recorder);
  const crypto = trackObject({
    getRandomValues(view) {
      recorder.access('call', 'crypto.getRandomValues', view && view.constructor.name);
      for (let index = 0; index < view.length; index += 1) view[index] = 0x42;
      return view;
    },
  }, 'crypto', recorder);
  const blockedNetwork = createBlockedNetwork(recorder);

  const sandbox = {
    _ᖉᕵᖉᕶ: {},
    console: { log() {}, info() {}, warn() {}, error() {}, debug() {} },
    document,
    navigator,
    location,
    screen,
    performance,
    crypto,
    localStorage: createStorage('localStorage', recorder),
    sessionStorage: createStorage('sessionStorage', recorder),
    fetch: blockedNetwork.fetch,
    XMLHttpRequest: blockedNetwork.XMLHttpRequest,
    WebSocket: blockedNetwork.WebSocket,
    Image: function Image() {
      return createElement('img', recorder);
    },
    XMLSerializer: function XMLSerializer() {
      this.serializeToString = () => '';
    },
    MutationObserver: function MutationObserver() {
      this.observe = () => {};
      this.disconnect = () => {};
    },
    requestAnimationFrame(callback) {
      recorder.access('call', 'requestAnimationFrame');
      return 1;
    },
    cancelAnimationFrame() {},
    setTimeout() {
      recorder.access('call', 'setTimeout');
      return 1;
    },
    clearTimeout() {},
    setInterval() {
      recorder.access('call', 'setInterval');
      return 1;
    },
    clearInterval() {},
    atob(value) {
      return Buffer.from(String(value), 'base64').toString('binary');
    },
    btoa(value) {
      return Buffer.from(String(value), 'binary').toString('base64');
    },
    process: undefined,
    Buffer: undefined,
    require: undefined,
    module: undefined,
    global: undefined,
  };

  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.top = sandbox;
  sandbox.parent = sandbox;
  return sandbox;
}

function compactError(error) {
  if (!error) return null;
  return {
    name: error.name,
    message: String(error.message).slice(0, 500),
    firstStackLine: String(error.stack || '').split('\n')[0],
  };
}

function main() {
  const recorder = createRecorder();
  const sandbox = createSandbox(recorder);
  const source = fs.readFileSync(SOURCE_PATH, 'utf8');
  const sourceHash = require('crypto').createHash('sha256').update(source).digest('hex');
  let error = null;

  vm.createContext(sandbox, {
    name: 'captcha-environment-probe',
    codeGeneration: { strings: false, wasm: false },
  });

  try {
    new vm.Script(source, { filename: 'source.js' }).runInContext(sandbox, { timeout: 5000 });
  } catch (caught) {
    error = compactError(caught);
  }

  const result = {
    mode: 'CONTROLLED_LAB',
    source: { path: SOURCE_PATH, sha256: sourceHash, bytes: Buffer.byteLength(source) },
    networkPolicy: 'blocked',
    status: error ? 'halted' : 'initialized',
    error,
    namespaceExportCount: Object.keys(sandbox._ᖉᕵᖉᕶ).length,
    namespaceExports: Object.keys(sandbox._ᖉᕵᖉᕶ).slice(0, 120),
    accesses: recorder.accesses.slice(0, 1000),
    networkAttempts: recorder.networkAttempts,
    nodeLeakage: {
      process: typeof sandbox.process,
      Buffer: typeof sandbox.Buffer,
      require: typeof sandbox.require,
      module: typeof sandbox.module,
      global: typeof sandbox.global,
    },
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
  process.stdout.write(`${JSON.stringify({
    status: result.status,
    error: result.error,
    accessCount: result.accesses.length,
    networkAttempts: result.networkAttempts.length,
    output: OUTPUT_PATH,
  })}\n`);
}

main();

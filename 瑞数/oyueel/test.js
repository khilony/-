var initCycleTLS = require("cycletls");
var addon = require("./addon.node");
var fontMap = require("./font.json");
// var axios = require("axios");
// var { CycleTLSSession } = require("./CycleTLSSession.js");

var _process = process;
var _Buffer = Buffer;
var filename = __filename;

delete global;
delete process;
delete navigator;
delete setImmediate;
delete clearImmediate;
delete Request;
// delete Buffer;

function atomicReflect(key, recv, argList) {
    return recv ? Reflect[key](...argList, recv) : Reflect[key](...argList);
}

// var fontList = [];

let flag = false;
let gFlag = true;
function watch(obj, name, isReceiver = false) {
    if (typeof obj === "function") {
        var _flag = flag;
        flag = false;
        Object.defineProperty(obj, Symbol.hasInstance, {
            configurable: true,
            value(obj) {
                let result = Function.prototype[Symbol.hasInstance].call(this, obj);
                logger.info("捕捉到 instanceof:", "对象:", obj, "结果:", result);
                if (flag === true) {
                }
                return result;
            }
        })
        flag = _flag;
    }
    return new Proxy(obj, {
        get(target, property, receiver) {
            if (name === "Error_instance" && property === "stack") {
            }
            var recv = isReceiver ? receiver : undefined;
            if (name === "window" && ["setInterval", "clearInterval"].includes(property))
                return atomicReflect("get", recv, [target, property]);
            if (!gFlag || !flag) return atomicReflect("get", recv, [target, property]);
            if (name === "document_appendChild" && property === "call") {
            }
            if (name === "document" && property === "all") {
            }
            if (name === "dbEvent_target" && property === "result") {
            }
            var _flag = flag;
            flag = false;
            console.log(name, "get访问属性:", property, "值:", target[property]);
            flag = _flag;
            return atomicReflect("get", recv, [target, property]);
        },
        set(target, property, value, receiver) {
            // if (name === "span_element_style" && property === "fontFamily") {
            //     fontList.push(value);
            // }
            // if (name === "window" && property === "$bf89a016$") {
            //     return;
            // }
            var recv = isReceiver ? receiver : undefined;
            if (!gFlag || !flag) {
                return atomicReflect("set", recv, [target, property, value]);
            }
            console.log(name, "set设置属性:", property, "值:", value);
            return atomicReflect("set", recv, [target, property, value]);;
        },
        has(target, property, receiver) {
            var recv = isReceiver ? receiver : undefined;
            if (!gFlag || !flag) {
                return atomicReflect("has", recv, [target, property]);
            }
            let result = atomicReflect("has", recv, [target, property]);
            console.log(name, "has检查属性:", property, result);
            return result;
        },
        construct(target, argumentsList, newTarget) {
            var recv = isReceiver ? receiver : undefined;
            if (!gFlag || !flag) {
                return atomicReflect("construct", recv, [target, argumentsList, newTarget]);
            }
            console.log(name, "constructor构造函数:", newTarget, argumentsList);
            let ins = Reflect.construct(target, argumentsList, newTarget);
            return watch(ins, name + "_instance");
            // if (name === "MutationObserver") {
            //     let ins = Reflect.construct(target, argumentsList, newTarget);
            //     return watch(ins, "MutationObserver_instance");
            // }
            // return Reflect.construct(target, argumentsList, newTarget);
        }
    });
}

class NativeProtect {
    #map = new Map();
    #objMap = new Map();
    static #instance = null;

    static getInstance() {
        if (!NativeProtect.#instance) {
            NativeProtect.#instance = new NativeProtect();
            var _toString = Function.prototype.toString;
            var patchedToString = {
                toString() {
                    if (NativeProtect.#instance.#map.has(this)) {
                        var name = NativeProtect.#instance.#map.get(this);
                        return `function ${name || this.name}() { [native code] }`;
                    } else {
                        return _toString.call(this);
                    }
                }
            }.toString;
            Object.defineProperty(Function.prototype, "toString", {
                value: patchedToString,
                writable: true,
                enumerable: false,
                configurable: true,
            })
            this.#instance.#map.set(Function.prototype.toString, "toString");
            // 对象toString保护
            var _objToString = Object.prototype.toString;
            var patchedToString = {
                toString() {
                    if (NativeProtect.#instance.#objMap.has(this)) {
                        var name = NativeProtect.#instance.#objMap.get(this);
                        return `[object ${name}]`
                    } else {
                        return _objToString.call(this);
                    }
                }
            }.toString;
            Object.defineProperty(Object.prototype, "toString", {
                value: patchedToString,
                writable: true,
                enumerable: false,
                configurable: true,
            })
            this.#instance.#map.set(Object.prototype.toString, "toString");
        }
        return NativeProtect.#instance;
    }

    constructor() {
        if (NativeProtect.#instance) {
            throw new Error("NativeProtect类只能实例化一次");
        }
    }

    setNativeFunc(func, name = "") {
        this.#map.set(func, name);
    }
    setObjFunc(func, name = "") {
        this.#objMap.set(func, name);
    }
}

var logger = {
    log: console.log,
    info: function () {
        if (gFlag && flag) {
            flag = false;
            let result = this.log.apply(this, arguments);
            flag = true;
            return result;
        }
    }
}

// var _log = console.log;
// console.log = function log() {
//     if (gFlag) {
//         return _log.apply(this, arguments);
//     }
// };
// NativeProtect.getInstance().setNativeFunc(console.log, "log");

var objKeys = ["getOwnPropertyDescriptor", "getOwnPropertyDescriptors", "getOwnPropertyNames", "getOwnPropertySymbols", "hasOwn", "is", "defineProperties", "defineProperty", "getPrototypeOf", "setPrototypeOf", "keys", "entries", "fromEntries", "values"];
var objMap = new Map();
for (let key of objKeys) {
    if (typeof Object[key] === "function") {
        objMap[key] = Object[key];
        Object[key] = watch(function (arg1, arg2, arg3) {
            let result = objMap[key].apply(this, arguments);
            if (key === "getOwnPropertyDescriptor") {
                logger.info("Object.getOwnPropertyDescriptor 获取属性描述符: ", "对象:", arg1, "属性:", arg2, "描述符:", result);
            } else if (key === "getOwnPropertyNames") {
                logger.info("Object.getOwnPropertyNames 获取属性名: ", "对象:", arg1, "属性名集合:", result);
            } else if (key === "defineProperty") {
                logger.info("Object.defineProperty 定义属性: ", "对象:", arg1, "属性:", arg2, "描述符:", arg3);
            } else if (key === "getPrototypeOf") {
                logger.info("Object.getPrototypeOf 获取对象原型原型: ", "对象:", arg1, "原型:", result);
            } else if (key === "keys") {
                logger.info("Object.keys 获取对象属性名: ", "对象:", arg1, "属性名集合:", result);
            } else if (key === "getOwnPropertyDescriptors") {
                logger.info("Object.getOwnPropertyDescriptors 获取对象属性描述符: ", "对象:", arg1, "属性描述符集合:", result);
            } else if (key === "getOwnPropertySymbols") {
                logger.info("Object.getOwnPropertySymbols 获取对象属性符号: ", "对象:", arg1, "属性符号集合:", result);
            } else if (key === "hasOwn") {
                logger.info("Object hasOwn", arg1, arg2);
            }
            return result;
        }, key);
    }
}

var objProtoKeys = ["hasOwnProperty", "isPrototypeOf", "propertyIsEnumerable", /* "valueOf", */ "__proto__", "toLocaleString"];
var objProtoMap = new Map();
for (let key of objProtoKeys) {
    if (typeof Object.prototype[key] === "function") {
        objProtoMap[key] = Object.prototype[key];
        Object.prototype[key] = watch(function (arg1, arg2, arg3) {
            let result = objProtoMap[key].apply(this, arguments);
            logger.info("Object 对象原型方法:", "对象:", this, "属性:", key, "参数:", arguments, "返回值:", result);
            return result;
        }, key);
    }
}

; (function () {
    // Function("debugger")(); 作为普通函数
    // Function.prototype.constructor("debugger")(); 作为构造函数去调用
    const HookedFunction = new Proxy(Function, {
        apply(target, thisArg, argumentsList) {
            logger.info('Function called args:', argumentsList);
            let result = Reflect.apply(target, thisArg, argumentsList);
            return result;
        },
        construct(target, argumentsList, newTarget) {
            logger.info('Function called as constructor args:', argumentsList);
            return Reflect.construct(target, argumentsList, newTarget);
        }
    });
    NativeProtect.getInstance().setNativeFunc(HookedFunction, "Function");

    globalThis.Function = HookedFunction;
    // Function.prototype.constructor === Function
    Object.defineProperty(Function.prototype, 'constructor', {
        value: HookedFunction,
        writable: true,
        configurable: true,
        enumerable: false
    });
})();

Window = watch(function Window() { }, "Window");
Window.prototype.TEMPORARY = 0;
window = watch(globalThis, "window");
Object.setPrototypeOf(window, Window.prototype);
window.top = window.self = window.window = window;
if (typeof window.name === "undefined") {
    window.name = '';
}
let rfSuccessFunc = null;
window.webkitRequestFileSystem = watch(function webkitRequestFileSystem(_, _, successFunc, errorFunc) {
    console.log("webkitRequestFileSystem args:", arguments);
    rfSuccessFunc = successFunc;
}, "webkitRequestFileSystem");
HTMLAnchorElement = watch(function HTMLAnchorElement() { }, "HTMLAnchorElement");
window.HTMLAnchorElement = HTMLAnchorElement;
window.matchMedia = watch(function matchMedia(mediaQueryString) {
    // gFlag = true;
    console.log("matchMedia args:", arguments);
    switch (mediaQueryString) {
        case '(any-pointer: fine )':
        case '(any-pointer: coarse )':
        case '(any-pointer )':
        case '(any-hover: hover )':
        case '(any-hover )':
        case '(color-gamut: srgb )':
        case '(color-gamut )':
            return watch({
                matches: true,
            }, "mediaQueryList");
        case '(any-pointer: none )':
        case '(any-hover: on-demand )':
        case '(any-hover: none )':
        case '(color-gamut: p3 )':
        case '(color-gamut: rec2020 )':
            return watch({
                matches: false,
            }, "mediaQueryList");
    }
}, "matchMedia");
NativeProtect.getInstance().setNativeFunc(window.matchMedia, "matchMedia");

NativeProtect.getInstance().setNativeFunc(window.matchMedia, "matchMedia");
WebSocket = watch(function WebSocket() { }, "WebSocket");
WebSocket.prototype = watch({}, "WebSocket.prototype", true);
window.WebSocket = WebSocket;

HTMLElement = watch(function HTMLElement() {
    console.log("HTMLElement constructor args:", arguments);
}, "HTMLElement");
Element = watch(function Element() {
    console.log("Element constructor args:", arguments);
}, "Element");
Element.prototype.hasPointerCapture = watch(function hasPointerCapture() {
    console.log("hasPointerCapture args:", arguments);
}, "hasPointerCapture");
Element.prototype.webkitRequestFullScreen = watch(function webkitRequestFullScreen() {
    console.log("webkitRequestFullScreen args:", arguments);
}, "webkitRequestFullScreen");
Object.setPrototypeOf(HTMLElement.prototype, Element.prototype);

window.Path2D = watch(function Path2D() {
    console.log("Path2D constructor args:", arguments);
}, "Path2D");
window.Path2D.prototype = watch({
    addPath: watch(function addPath() { }, "addPath"),
}, "Path2D.prototype", true);
window.SourceBuffer = watch(function SourceBuffer() {
    console.log("SourceBuffer constructor args:", arguments);
}, "SourceBuffer");
window.SourceBuffer.prototype = watch({
    changeType: watch(function changeType() { }, "changeType"),
}, "SourceBuffer.prototype", true);
window.SVGPatternElement = watch(function SVGPatternElement() {
    console.log("SVGPatternElement constructor args:", arguments);
}, "SVGPatternElement");
CDATASection = watch(function CDATASection() {
    console.log("CDATASection constructor args:", arguments);
}, "CDATASection");
CDATASection.prototype = watch({}, "CDATASection.prototype", true);
window.CDATASection = CDATASection;
Text = watch(function Text() {
    console.log("Text constructor args:", arguments);
}, "Text");
CharacterData = watch(function CharacterData() {
    console.log("CharacterData constructor args:", arguments);
}, "CharacterData");
CharacterData.prototype.remove = watch(function remove() {
    console.log("remove args:", arguments);
}, "remove");
Object.setPrototypeOf(CDATASection.prototype, Text.prototype);
Object.setPrototypeOf(Text.prototype, CharacterData.prototype);

window.onmessage = null;
window.CloseEvent = watch(function CloseEvent() {
    console.log("CloseEvent constructor args:", arguments);
}, "CloseEvent");
window.CloseEvent.prototype = watch({}, "CloseEvent.prototype", true);
window.Notification = watch(function Notification() {
    console.log("Notification constructor args:", arguments);
}, "Notification");
window.HTMLFrameSetElement = watch(function HTMLFrameSetElement() {
    console.log("HTMLFrameSetElement constructor args:", arguments);
}, "HTMLFrameSetElement");
window.HTMLFrameSetElement.prototype = watch({}, "HTMLFrameSetElement.prototype", true);
Object.setPrototypeOf(HTMLFrameSetElement.prototype, HTMLElement.prototype);
window.onmouseenter = null;
window.OffscreenCanvasRenderingContext2D = watch(function OffscreenCanvasRenderingContext2D() {
    console.log("OffscreenCanvasRenderingContext2D constructor args:", arguments);
}, "OffscreenCanvasRenderingContext2D");
window.TextTrackList = watch(function TextTrackList() {
    console.log("TextTrackList constructor args:", arguments);
}, "TextTrackList");
window.TextTrackList.prototype = watch({
    getTrackById: watch(function getTrackById() {
        console.log("getTrackById args:", arguments);
    }, "getTrackById"),
}, "TextTrackList.prototype", true);
window.ScreenOrientation = watch(function ScreenOrientation() {
    console.log("ScreenOrientation constructor args:", arguments);
}, "ScreenOrientation");
window.SpeechSynthesisUtterance = watch(function SpeechSynthesisUtterance() {
    console.log("SpeechSynthesisUtterance constructor args:", arguments);
}, "SpeechSynthesisUtterance");
window.onerror = null;
window.PerformancePaintTiming = watch(function PerformancePaintTiming() {
    console.log("PerformancePaintTiming constructor args:", arguments);
}, "PerformancePaintTiming");
window.SVGGraphicsElement = watch(function SVGGraphicsElement() {
    console.log("SVGGraphicsElement constructor args:", arguments);
}, "SVGGraphicsElement");
window.SVGGraphicsElement.prototype = watch({}, "SVGGraphicsElement.prototype", true);
window.MediaEncryptedEvent = watch(function MediaEncryptedEvent() {
    console.log("MediaEncryptedEvent constructor args:", arguments);
}, "MediaEncryptedEvent");
window.BeforeInstallPromptEvent = watch(function BeforeInstallPromptEvent() {
    console.log("BeforeInstallPromptEvent constructor args:", arguments);
}, "BeforeInstallPromptEvent");
window.BeforeInstallPromptEvent.prototype = watch({}, "BeforeInstallPromptEvent.prototype", true);
window.devicePixelRatio = 1;
External = watch(function External() {
    console.log("External constructor args:", arguments);
}, "External");
External.prototype.IsSearchProviderInstalled = watch(function IsSearchProviderInstalled() {
    console.log("IsSearchProviderInstalled args:", arguments);
}, "IsSearchProviderInstalled")
window.external = watch({}, "external");
Object.setPrototypeOf(window.external, External.prototype);

window.locationbar = watch({ visible: true, }, "locationbar");
window.menubar = watch({ visible: true, }, "menubar");
window.personalbar = watch({ visible: true, }, "personalbar");
window.scrollbars = watch({ visible: true, }, "scrollbars");
window.statusbar = watch({
    visible: true,
}, "statusbar");
window.toolbar = watch({
    visible: true,
}, "toolbar");

window.CanvasRenderingContext2D = watch(function CanvasRenderingContext2D() {
    console.log("CanvasRenderingContext2D constructor args:", arguments);
}, "CanvasRenderingContext2D");
window.CanvasRenderingContext2D.prototype = watch({}, "CanvasRenderingContext2D.prototype", true);

IDBFactory = watch(function IDBFactory() {
    console.log("IDBFactory constructor args:", arguments);
}, "IDBFactory");
IDBOpenDBRequest = watch(function IDBOpenDBRequest() {
    console.log("IDBOpenDBRequest constructor args:", arguments);
}, "IDBOpenDBRequest");
window.IDBOpenDBRequest = IDBOpenDBRequest;
var dbs = [];
window.indexedDB = watch({
    open: watch(function open() {
        console.log("openDB args:", arguments);
        var db = watch({}, "IDBOpenDB");
        dbs.push(db);
        return db;
    }, "openDB"),
}, "indexedDB");
window.open = watch(function open() {
    console.log("window open args:", arguments);
}, "open");

var eventObj = {
    "unload": [],
    "load": [],
    "beforeunload": [],
}
var addEventListener = watch(function addEventListener(type, listener, options) {
    console.log("addEventListener args:", type, listener, options);
    if (type in eventObj) {
        eventObj[type].push(listener);
    }
}, "addEventListener");
window.addEventListener = addEventListener;

var _fetch = globalThis.fetch;
window.fetch = watch(function fetch() {
    try {
        console.log("fetch args:", arguments);
    } catch (err) {
        console.log(err);
    }
    return _fetch.apply(this, arguments);
}, "fetch");
window.chrome = watch({
    runtime: watch({
    }, "chrome_runtime"),
    csi: watch(function () {
        console.log("csi args:", arguments);
    }, "csi"),
    app: watch({
        InstallState: watch({}, "InstallState"),
    }, "app"),
}, "chrome");
window.Request = watch(function Request() {
    console.log("Request constructor args:", arguments);
}, "Request");
XMLHttpRequest = watch(function XMLHttpRequest() {
    console.log("XMLHttpRequest constructor args:", arguments);
}, "XMLHttpRequest");
let suffix = ""
XMLHttpRequest.prototype = watch({
    open: watch(function open() {
        console.log("open args:", arguments);
        suffix = arguments[1]
    }, "open"),
    send: watch(function send() {
        console.log("send args:", arguments);
    }, "send"),
}, "XMLHttpRequest_prototype", true);

window.DOMParser = watch(function DOMParser() {
    console.log("DOMParser constructor args:", arguments);
}, "DOMParser");
MutationObserver = watch(function MutationObserver() {
    console.log("MutationObserver constructor args:", arguments);
}, "MutationObserver");
MutationObserver.prototype = watch({}, "MutationObserver_prototype");
MutationObserver.prototype.observe = watch(function observe() {
    console.log("observe args:", arguments);
}, "observe");

window.MutationObserver = MutationObserver;

HTMLDocument = watch(function HTMLDocument() {
    console.log("HTMLDocument constructor args:", arguments);
}, "HTMLDocument");
Document = watch(function Document() {
    console.log("Document constructor args:", arguments);
}, "Document");
Node = watch(function Node() {
    console.log("Node constructor args:", arguments);
}, "Node");
HTMLDivElement = watch(function HTMLDivElement() {
    console.log("HTMLDivElement constructor args:", arguments);
}, "HTMLDivElement");
HTMLAllCollection = watch(function HTMLAllCollection() {
    console.log("HTMLAllCollection constructor args:", arguments);
}, "HTMLAllCollection");
HTMLFormElement = watch(function HTMLFormElement() {
    console.log("HTMLFormElement constructor args:", arguments);
}, "HTMLFormElement");
HTMLFormElement.prototype = watch({
    submit: watch(function submit() {
        console.log("submit args:", arguments);
    }, "submit"),
}, "HTMLFormElement_prototype", true);
window.HTMLFormElement = HTMLFormElement;
var _performance = window.performance;
window.performance = watch({
    now: watch(function now() {
        return _performance.now.apply(_performance, arguments);
    }, "now"),
}, "performance");

var getAttribute = watch(function getAttribute(name) {
    console.log("getAttribute args:", name);
    if (name === "r") {
        return 'm'
    }
    return null;
}, "getAttribute");
var head = watch({
    removeChild: watch(function removeChild() {
        console.log("head removeChild args:", arguments);
    }, "head_removeChild"),
}, "head");

var scriptEles = [
    watch({
        getAttribute,
        parentElement: head
    }, "script1"),
    watch({
        getAttribute,
        parentElement: head,
    }, "script2"),
]

var baseFlag = false;

var metaEles = watch([
    watch({}, "meta1"),
    watch({
        getAttribute,
        parentNode: head,
        content: "<REDACTED_META_CONTENT>"
    }, "meta2"),
], "elements_meta");

var getElementsByTagName = watch(function getElementsByTagName(tagName) {
    console.log("getElementsByTagName args:", tagName);
    if (tagName === "i") {
        return watch([], "elements_i");
    } else if (tagName == "script") {
        return watch(scriptEles, "elements_script");
    } else if (tagName === "meta") {
        return metaEles;
    } else if (tagName === "base") {
        return watch([], "elements_base");
    }
}, "getElementsByTagName");

var appendChild = watch(function appendChild(tagElement) {
    flag = false;
    // form表单特性
    if (this.tagName === 'FORM') {
        if (tagElement.name === "action") {
            this.action = tagElement;
        }
        if (tagElement.name === "textContent") {
            this.textContent = tagElement;
        }
        if (tagElement.name === "id") {
            this.id = tagElement;
        }
        if (tagElement.id === "innerText") {
            this.innerText = tagElement;
        }
    }
    console.log(this.tagName.toLowerCase(), "appendChild args:", arguments);
    if (tagElement.id === "__Zm9ybS5pZAo__") {
        window[tagElement.id] = tagElement;
    }
    flag = true;
}, "appendChild");
var removeChild = watch(function removeChild() {
    console.log("removeChild args:", arguments);
}, "removeChild");

var divElement = watch({
    getElementsByTagName: getElementsByTagName,
    style: watch({}, "div_element_style"),
}, "div_element");

function createCanvas() {
    var canvas = watch({
        getContext: watch(function getContext(type) {
            console.log("getContext args:", type);
            this.type = type;
            if (type === "2d") {
                return watch({
                    fillRect: watch(function fillRect(x, y, width, height) {
                        console.log("fillRect args:", x, y, width, height);
                    }, "fillRect"),
                    fillText: watch(function fillText(text, x, y) {
                        console.log("fillText args:", text, x, y);
                    }, "fillText"),
                }, "ctx2d");
            } else if (type === "webgl") {
                var _gFlag = gFlag;
                gFlag = false;
                let gl = watch({
                    ARRAY_BUFFER: 34962,
                    STATIC_DRAW: 35044,
                    VERTEX_SHADER: 35633,
                    FRAGMENT_SHADER: 35632,
                    FLOAT: 5126,
                    TRIANGLE_STRIP: 5,
                    HIGH_FLOAT: 36338,
                    MEDIUM_FLOAT: 36337,
                    LOW_FLOAT: 36336,
                    HIGH_INT: 36341,
                    MEDIUM_INT: 36340,
                    LOW_INT: 36339,
                    createBuffer: watch(function createBuffer() {
                        console.log("createBuffer args:", arguments);
                        return watch({}, "buffer");
                    }, "createBuffer"),
                    bindBuffer: watch(function bindBuffer(target, buffer) {
                        console.log("bindBuffer args:", target, buffer);
                    }, "bindBuffer"),
                    bufferData: watch(function bufferData(target, usage) {
                        console.log("bufferData args:", ...arguments);
                    }, "bufferData"),
                    createProgram: watch(function createProgram() {
                        console.log("createProgram args:", arguments);
                        return watch({}, "program");
                    }, "createProgram"),
                    createShader: watch(function createShader(type) {
                        console.log("createShader args:", ...arguments);
                        return watch({}, "shader");
                    }, "createShader"),
                    shaderSource: watch(function shaderSource(shader, source) {
                        console.log("shaderSource args:", ...arguments);
                    }, "shaderSource"),
                    compileShader: watch(function compileShader(shader) {
                        console.log("compileShader args:", ...arguments);
                    }, "compileShader"),
                    attachShader: watch(function attachShader(program, shader) {
                        console.log("attachShader args:", ...arguments);
                    }, "attachShader"),
                    linkProgram: watch(function linkProgram(program) {
                        console.log("linkProgram args:", ...arguments);
                    }, "linkProgram"),
                    useProgram: watch(function useProgram(program) {
                        console.log("useProgram args:", ...arguments);
                    }, "useProgram"),
                    getAttribLocation: watch(function getAttribLocation(program, name) {
                        console.log("getAttribLocation args:", ...arguments);
                        if (name === "attrVertex") {
                            return 0;
                        }
                    }, "getAttribLocation"),
                    getUniformLocation: watch(function getUniformLocation(program, name) {
                        console.log("getUniformLocation args:", ...arguments);
                        if (name === "uniformOffset") {
                            return watch({}, "uniformOffsetLocation");
                        }
                    }, "getUniformLocation"),
                    enableVertexAttribArray: watch(function enableVertexAttribArray(index) {
                        console.log("enableVertexAttribArray args:", ...arguments);
                    }, "enableVertexAttribArray"),
                    vertexAttribPointer: watch(function vertexAttribPointer(index, size, type, normalized, stride, offset) {
                        console.log("vertexAttribPointer args:", ...arguments);
                    }, "vertexAttribPointer"),
                    uniform2f: watch(function uniform2f(location, x, y) {
                        console.log("uniform2f args:", ...arguments);
                    }, "uniform2f"),
                    drawArrays: watch(function drawArrays(mode, first, count) {
                        console.log("drawArrays args:", ...arguments);
                    }, "drawArrays"),
                    canvas: canvas,
                    getSupportedExtensions: watch(function getSupportedExtensions() {
                        console.log("getSupportedExtensions args:", arguments);
                        return [
                            "ANGLE_instanced_arrays",
                            "EXT_blend_minmax",
                            "EXT_clip_control",
                            "EXT_color_buffer_half_float",
                            "EXT_depth_clamp",
                            "EXT_disjoint_timer_query",
                            "EXT_float_blend",
                            "EXT_frag_depth",
                            "EXT_polygon_offset_clamp",
                            "EXT_shader_texture_lod",
                            "EXT_texture_compression_bptc",
                            "EXT_texture_compression_rgtc",
                            "EXT_texture_filter_anisotropic",
                            "EXT_texture_mirror_clamp_to_edge",
                            "EXT_sRGB",
                            "KHR_parallel_shader_compile",
                            "OES_element_index_uint",
                            "OES_fbo_render_mipmap",
                            "OES_standard_derivatives",
                            "OES_texture_float",
                            "OES_texture_float_linear",
                            "OES_texture_half_float",
                            "OES_texture_half_float_linear",
                            "OES_vertex_array_object",
                            "WEBGL_blend_func_extended",
                            "WEBGL_color_buffer_float",
                            "WEBGL_compressed_texture_s3tc",
                            "WEBGL_compressed_texture_s3tc_srgb",
                            "WEBGL_debug_renderer_info",
                            "WEBGL_debug_shaders",
                            "WEBGL_depth_texture",
                            "WEBGL_draw_buffers",
                            "WEBGL_lose_context",
                            "WEBGL_multi_draw",
                            "WEBGL_polygon_mode"
                        ];
                    }, "getSupportedExtensions"),
                    getExtension: watch(function getExtension(extension) {
                        flag = false;
                        console.log("getExtension args:", ...arguments);
                        let result = {};
                        let extPropMap = { "ANGLE_instanced_arrays": { "VERTEX_ATTRIB_ARRAY_DIVISOR_ANGLE": 35070, "drawArraysInstancedANGLE": "function", "drawElementsInstancedANGLE": "function", "vertexAttribDivisorANGLE": "function" }, "EXT_blend_minmax": { "MIN_EXT": 32775, "MAX_EXT": 32776 }, "EXT_clip_control": { "LOWER_LEFT_EXT": 36001, "UPPER_LEFT_EXT": 36002, "NEGATIVE_ONE_TO_ONE_EXT": 37726, "ZERO_TO_ONE_EXT": 37727, "CLIP_ORIGIN_EXT": 37724, "CLIP_DEPTH_MODE_EXT": 37725, "clipControlEXT": "function" }, "EXT_color_buffer_half_float": { "RGBA16F_EXT": 34842, "RGB16F_EXT": 34843, "FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE_EXT": 33297, "UNSIGNED_NORMALIZED_EXT": 35863 }, "EXT_depth_clamp": { "DEPTH_CLAMP_EXT": 34383 }, "EXT_disjoint_timer_query": { "QUERY_COUNTER_BITS_EXT": 34916, "CURRENT_QUERY_EXT": 34917, "QUERY_RESULT_EXT": 34918, "QUERY_RESULT_AVAILABLE_EXT": 34919, "TIME_ELAPSED_EXT": 35007, "TIMESTAMP_EXT": 36392, "GPU_DISJOINT_EXT": 36795, "beginQueryEXT": "function", "createQueryEXT": "function", "deleteQueryEXT": "function", "endQueryEXT": "function", "getQueryEXT": "function", "getQueryObjectEXT": "function", "isQueryEXT": "function", "queryCounterEXT": "function" }, "EXT_float_blend": {}, "EXT_frag_depth": {}, "EXT_polygon_offset_clamp": { "POLYGON_OFFSET_CLAMP_EXT": 36379, "polygonOffsetClampEXT": "function" }, "EXT_shader_texture_lod": {}, "EXT_texture_compression_bptc": { "COMPRESSED_RGBA_BPTC_UNORM_EXT": 36492, "COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT": 36493, "COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT": 36494, "COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT": 36495 }, "EXT_texture_compression_rgtc": { "COMPRESSED_RED_RGTC1_EXT": 36283, "COMPRESSED_SIGNED_RED_RGTC1_EXT": 36284, "COMPRESSED_RED_GREEN_RGTC2_EXT": 36285, "COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT": 36286 }, "EXT_texture_filter_anisotropic": { "TEXTURE_MAX_ANISOTROPY_EXT": 34046, "MAX_TEXTURE_MAX_ANISOTROPY_EXT": 34047 }, "EXT_texture_mirror_clamp_to_edge": { "MIRROR_CLAMP_TO_EDGE_EXT": 34627 }, "EXT_sRGB": { "SRGB_EXT": 35904, "SRGB_ALPHA_EXT": 35906, "SRGB8_ALPHA8_EXT": 35907, "FRAMEBUFFER_ATTACHMENT_COLOR_ENCODING_EXT": 33296 }, "KHR_parallel_shader_compile": { "COMPLETION_STATUS_KHR": 37297 }, "OES_element_index_uint": {}, "OES_fbo_render_mipmap": {}, "OES_standard_derivatives": { "FRAGMENT_SHADER_DERIVATIVE_HINT_OES": 35723 }, "OES_texture_float": {}, "OES_texture_float_linear": {}, "OES_texture_half_float": { "HALF_FLOAT_OES": 36193 }, "OES_texture_half_float_linear": {}, "OES_vertex_array_object": { "VERTEX_ARRAY_BINDING_OES": 34229, "bindVertexArrayOES": "function", "createVertexArrayOES": "function", "deleteVertexArrayOES": "function", "isVertexArrayOES": "function" }, "WEBGL_blend_func_extended": { "SRC1_COLOR_WEBGL": 35065, "SRC1_ALPHA_WEBGL": 34185, "ONE_MINUS_SRC1_COLOR_WEBGL": 35066, "ONE_MINUS_SRC1_ALPHA_WEBGL": 35067, "MAX_DUAL_SOURCE_DRAW_BUFFERS_WEBGL": 35068 }, "WEBGL_color_buffer_float": { "RGBA32F_EXT": 34836, "FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE_EXT": 33297, "UNSIGNED_NORMALIZED_EXT": 35863 }, "WEBGL_compressed_texture_s3tc": { "COMPRESSED_RGB_S3TC_DXT1_EXT": 33776, "COMPRESSED_RGBA_S3TC_DXT1_EXT": 33777, "COMPRESSED_RGBA_S3TC_DXT3_EXT": 33778, "COMPRESSED_RGBA_S3TC_DXT5_EXT": 33779 }, "WEBGL_compressed_texture_s3tc_srgb": { "COMPRESSED_SRGB_S3TC_DXT1_EXT": 35916, "COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT": 35917, "COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT": 35918, "COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT": 35919 }, "WEBGL_debug_renderer_info": { "UNMASKED_VENDOR_WEBGL": 37445, "UNMASKED_RENDERER_WEBGL": 37446 }, "WEBGL_debug_shaders": { "getTranslatedShaderSource": "function" }, "WEBGL_depth_texture": { "UNSIGNED_INT_24_8_WEBGL": 34042 }, "WEBGL_draw_buffers": { "COLOR_ATTACHMENT0_WEBGL": 36064, "COLOR_ATTACHMENT1_WEBGL": 36065, "COLOR_ATTACHMENT2_WEBGL": 36066, "COLOR_ATTACHMENT3_WEBGL": 36067, "COLOR_ATTACHMENT4_WEBGL": 36068, "COLOR_ATTACHMENT5_WEBGL": 36069, "COLOR_ATTACHMENT6_WEBGL": 36070, "COLOR_ATTACHMENT7_WEBGL": 36071, "COLOR_ATTACHMENT8_WEBGL": 36072, "COLOR_ATTACHMENT9_WEBGL": 36073, "COLOR_ATTACHMENT10_WEBGL": 36074, "COLOR_ATTACHMENT11_WEBGL": 36075, "COLOR_ATTACHMENT12_WEBGL": 36076, "COLOR_ATTACHMENT13_WEBGL": 36077, "COLOR_ATTACHMENT14_WEBGL": 36078, "COLOR_ATTACHMENT15_WEBGL": 36079, "DRAW_BUFFER0_WEBGL": 34853, "DRAW_BUFFER1_WEBGL": 34854, "DRAW_BUFFER2_WEBGL": 34855, "DRAW_BUFFER3_WEBGL": 34856, "DRAW_BUFFER4_WEBGL": 34857, "DRAW_BUFFER5_WEBGL": 34858, "DRAW_BUFFER6_WEBGL": 34859, "DRAW_BUFFER7_WEBGL": 34860, "DRAW_BUFFER8_WEBGL": 34861, "DRAW_BUFFER9_WEBGL": 34862, "DRAW_BUFFER10_WEBGL": 34863, "DRAW_BUFFER11_WEBGL": 34864, "DRAW_BUFFER12_WEBGL": 34865, "DRAW_BUFFER13_WEBGL": 34866, "DRAW_BUFFER14_WEBGL": 34867, "DRAW_BUFFER15_WEBGL": 34868, "MAX_COLOR_ATTACHMENTS_WEBGL": 36063, "MAX_DRAW_BUFFERS_WEBGL": 34852, "drawBuffersWEBGL": "function" }, "WEBGL_lose_context": { "loseContext": "function", "restoreContext": "function" }, "WEBGL_multi_draw": { "multiDrawArraysInstancedWEBGL": "function", "multiDrawArraysWEBGL": "function", "multiDrawElementsInstancedWEBGL": "function", "multiDrawElementsWEBGL": "function" }, "WEBGL_polygon_mode": { "POLYGON_MODE_WEBGL": 2880, "POLYGON_OFFSET_LINE_WEBGL": 10754, "LINE_WEBGL": 6913, "FILL_WEBGL": 6914, "polygonModeWEBGL": "function" } };
                        var extMap = extPropMap[extension];
                        Object.keys(extMap).forEach(prop => {
                            let pValue = undefined;
                            if (typeof extMap[prop] === "number") {
                                pValue = extMap[prop];
                            }
                            result[prop] = pValue;
                        });
                        flag = true;
                        return watch(result, extension);
                    }, "getExtension"),
                    getShaderPrecisionFormat: watch(function getShaderPrecisionFormat(type, precision) {
                        console.log("getShaderPrecisionFormat args:", ...arguments);
                        var shaderFormatMap = {
                            "35632": {
                                "36336": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36337": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36338": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36339": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                },
                                "36340": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                },
                                "36341": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                }
                            },
                            "35633": {
                                "36336": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36337": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36338": {
                                    "precision": 23,
                                    "rangeMax": 127,
                                    "rangeMin": 127
                                },
                                "36339": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                },
                                "36340": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                },
                                "36341": {
                                    "precision": 0,
                                    "rangeMax": 30,
                                    "rangeMin": 31
                                }
                            }
                        }
                        var format = shaderFormatMap[type + ""][precision];
                        return watch(format, "shader_format");
                    }, "getShaderPrecisionFormat"),
                }, "ctx_webgl");
                var glPropsMap = { "canvas": "object", "drawingBufferWidth": 300, "drawingBufferHeight": 150, "drawingBufferColorSpace": "srgb", "unpackColorSpace": "srgb", "DEPTH_BUFFER_BIT": 256, "STENCIL_BUFFER_BIT": 1024, "COLOR_BUFFER_BIT": 16384, "POINTS": 0, "LINES": 1, "LINE_LOOP": 2, "LINE_STRIP": 3, "TRIANGLES": 4, "TRIANGLE_STRIP": 5, "TRIANGLE_FAN": 6, "ZERO": 0, "ONE": 1, "SRC_COLOR": 768, "ONE_MINUS_SRC_COLOR": 769, "SRC_ALPHA": 770, "ONE_MINUS_SRC_ALPHA": 771, "DST_ALPHA": 772, "ONE_MINUS_DST_ALPHA": 773, "DST_COLOR": 774, "ONE_MINUS_DST_COLOR": 775, "SRC_ALPHA_SATURATE": 776, "FUNC_ADD": 32774, "BLEND_EQUATION": 32777, "BLEND_EQUATION_RGB": 32777, "BLEND_EQUATION_ALPHA": 34877, "FUNC_SUBTRACT": 32778, "FUNC_REVERSE_SUBTRACT": 32779, "BLEND_DST_RGB": 32968, "BLEND_SRC_RGB": 32969, "BLEND_DST_ALPHA": 32970, "BLEND_SRC_ALPHA": 32971, "CONSTANT_COLOR": 32769, "ONE_MINUS_CONSTANT_COLOR": 32770, "CONSTANT_ALPHA": 32771, "ONE_MINUS_CONSTANT_ALPHA": 32772, "BLEND_COLOR": 32773, "ARRAY_BUFFER": 34962, "ELEMENT_ARRAY_BUFFER": 34963, "ARRAY_BUFFER_BINDING": 34964, "ELEMENT_ARRAY_BUFFER_BINDING": 34965, "STREAM_DRAW": 35040, "STATIC_DRAW": 35044, "DYNAMIC_DRAW": 35048, "BUFFER_SIZE": 34660, "BUFFER_USAGE": 34661, "CURRENT_VERTEX_ATTRIB": 34342, "FRONT": 1028, "BACK": 1029, "FRONT_AND_BACK": 1032, "TEXTURE_2D": 3553, "CULL_FACE": 2884, "BLEND": 3042, "DITHER": 3024, "STENCIL_TEST": 2960, "DEPTH_TEST": 2929, "SCISSOR_TEST": 3089, "POLYGON_OFFSET_FILL": 32823, "SAMPLE_ALPHA_TO_COVERAGE": 32926, "SAMPLE_COVERAGE": 32928, "NO_ERROR": 0, "INVALID_ENUM": 1280, "INVALID_VALUE": 1281, "INVALID_OPERATION": 1282, "OUT_OF_MEMORY": 1285, "CW": 2304, "CCW": 2305, "LINE_WIDTH": 2849, "ALIASED_POINT_SIZE_RANGE": 33901, "ALIASED_LINE_WIDTH_RANGE": 33902, "CULL_FACE_MODE": 2885, "FRONT_FACE": 2886, "DEPTH_RANGE": 2928, "DEPTH_WRITEMASK": 2930, "DEPTH_CLEAR_VALUE": 2931, "DEPTH_FUNC": 2932, "STENCIL_CLEAR_VALUE": 2961, "STENCIL_FUNC": 2962, "STENCIL_FAIL": 2964, "STENCIL_PASS_DEPTH_FAIL": 2965, "STENCIL_PASS_DEPTH_PASS": 2966, "STENCIL_REF": 2967, "STENCIL_VALUE_MASK": 2963, "STENCIL_WRITEMASK": 2968, "STENCIL_BACK_FUNC": 34816, "STENCIL_BACK_FAIL": 34817, "STENCIL_BACK_PASS_DEPTH_FAIL": 34818, "STENCIL_BACK_PASS_DEPTH_PASS": 34819, "STENCIL_BACK_REF": 36003, "STENCIL_BACK_VALUE_MASK": 36004, "STENCIL_BACK_WRITEMASK": 36005, "VIEWPORT": 2978, "SCISSOR_BOX": 3088, "COLOR_CLEAR_VALUE": 3106, "COLOR_WRITEMASK": 3107, "UNPACK_ALIGNMENT": 3317, "PACK_ALIGNMENT": 3333, "MAX_TEXTURE_SIZE": 3379, "MAX_VIEWPORT_DIMS": 3386, "SUBPIXEL_BITS": 3408, "RED_BITS": 3410, "GREEN_BITS": 3411, "BLUE_BITS": 3412, "ALPHA_BITS": 3413, "DEPTH_BITS": 3414, "STENCIL_BITS": 3415, "POLYGON_OFFSET_UNITS": 10752, "POLYGON_OFFSET_FACTOR": 32824, "TEXTURE_BINDING_2D": 32873, "SAMPLE_BUFFERS": 32936, "SAMPLES": 32937, "SAMPLE_COVERAGE_VALUE": 32938, "SAMPLE_COVERAGE_INVERT": 32939, "COMPRESSED_TEXTURE_FORMATS": 34467, "DONT_CARE": 4352, "FASTEST": 4353, "NICEST": 4354, "GENERATE_MIPMAP_HINT": 33170, "BYTE": 5120, "UNSIGNED_BYTE": 5121, "SHORT": 5122, "UNSIGNED_SHORT": 5123, "INT": 5124, "UNSIGNED_INT": 5125, "FLOAT": 5126, "DEPTH_COMPONENT": 6402, "ALPHA": 6406, "RGB": 6407, "RGBA": 6408, "LUMINANCE": 6409, "LUMINANCE_ALPHA": 6410, "UNSIGNED_SHORT_4_4_4_4": 32819, "UNSIGNED_SHORT_5_5_5_1": 32820, "UNSIGNED_SHORT_5_6_5": 33635, "FRAGMENT_SHADER": 35632, "VERTEX_SHADER": 35633, "MAX_VERTEX_ATTRIBS": 34921, "MAX_VERTEX_UNIFORM_VECTORS": 36347, "MAX_VARYING_VECTORS": 36348, "MAX_COMBINED_TEXTURE_IMAGE_UNITS": 35661, "MAX_VERTEX_TEXTURE_IMAGE_UNITS": 35660, "MAX_TEXTURE_IMAGE_UNITS": 34930, "MAX_FRAGMENT_UNIFORM_VECTORS": 36349, "SHADER_TYPE": 35663, "DELETE_STATUS": 35712, "LINK_STATUS": 35714, "VALIDATE_STATUS": 35715, "ATTACHED_SHADERS": 35717, "ACTIVE_UNIFORMS": 35718, "ACTIVE_ATTRIBUTES": 35721, "SHADING_LANGUAGE_VERSION": 35724, "CURRENT_PROGRAM": 35725, "NEVER": 512, "LESS": 513, "EQUAL": 514, "LEQUAL": 515, "GREATER": 516, "NOTEQUAL": 517, "GEQUAL": 518, "ALWAYS": 519, "KEEP": 7680, "REPLACE": 7681, "INCR": 7682, "DECR": 7683, "INVERT": 5386, "INCR_WRAP": 34055, "DECR_WRAP": 34056, "VENDOR": 7936, "RENDERER": 7937, "VERSION": 7938, "NEAREST": 9728, "LINEAR": 9729, "NEAREST_MIPMAP_NEAREST": 9984, "LINEAR_MIPMAP_NEAREST": 9985, "NEAREST_MIPMAP_LINEAR": 9986, "LINEAR_MIPMAP_LINEAR": 9987, "TEXTURE_MAG_FILTER": 10240, "TEXTURE_MIN_FILTER": 10241, "TEXTURE_WRAP_S": 10242, "TEXTURE_WRAP_T": 10243, "TEXTURE": 5890, "TEXTURE_CUBE_MAP": 34067, "TEXTURE_BINDING_CUBE_MAP": 34068, "TEXTURE_CUBE_MAP_POSITIVE_X": 34069, "TEXTURE_CUBE_MAP_NEGATIVE_X": 34070, "TEXTURE_CUBE_MAP_POSITIVE_Y": 34071, "TEXTURE_CUBE_MAP_NEGATIVE_Y": 34072, "TEXTURE_CUBE_MAP_POSITIVE_Z": 34073, "TEXTURE_CUBE_MAP_NEGATIVE_Z": 34074, "MAX_CUBE_MAP_TEXTURE_SIZE": 34076, "TEXTURE0": 33984, "TEXTURE1": 33985, "TEXTURE2": 33986, "TEXTURE3": 33987, "TEXTURE4": 33988, "TEXTURE5": 33989, "TEXTURE6": 33990, "TEXTURE7": 33991, "TEXTURE8": 33992, "TEXTURE9": 33993, "TEXTURE10": 33994, "TEXTURE11": 33995, "TEXTURE12": 33996, "TEXTURE13": 33997, "TEXTURE14": 33998, "TEXTURE15": 33999, "TEXTURE16": 34000, "TEXTURE17": 34001, "TEXTURE18": 34002, "TEXTURE19": 34003, "TEXTURE20": 34004, "TEXTURE21": 34005, "TEXTURE22": 34006, "TEXTURE23": 34007, "TEXTURE24": 34008, "TEXTURE25": 34009, "TEXTURE26": 34010, "TEXTURE27": 34011, "TEXTURE28": 34012, "TEXTURE29": 34013, "TEXTURE30": 34014, "TEXTURE31": 34015, "ACTIVE_TEXTURE": 34016, "REPEAT": 10497, "CLAMP_TO_EDGE": 33071, "MIRRORED_REPEAT": 33648, "FLOAT_VEC2": 35664, "FLOAT_VEC3": 35665, "FLOAT_VEC4": 35666, "INT_VEC2": 35667, "INT_VEC3": 35668, "INT_VEC4": 35669, "BOOL": 35670, "BOOL_VEC2": 35671, "BOOL_VEC3": 35672, "BOOL_VEC4": 35673, "FLOAT_MAT2": 35674, "FLOAT_MAT3": 35675, "FLOAT_MAT4": 35676, "SAMPLER_2D": 35678, "SAMPLER_CUBE": 35680, "VERTEX_ATTRIB_ARRAY_ENABLED": 34338, "VERTEX_ATTRIB_ARRAY_SIZE": 34339, "VERTEX_ATTRIB_ARRAY_STRIDE": 34340, "VERTEX_ATTRIB_ARRAY_TYPE": 34341, "VERTEX_ATTRIB_ARRAY_NORMALIZED": 34922, "VERTEX_ATTRIB_ARRAY_POINTER": 34373, "VERTEX_ATTRIB_ARRAY_BUFFER_BINDING": 34975, "IMPLEMENTATION_COLOR_READ_TYPE": 35738, "IMPLEMENTATION_COLOR_READ_FORMAT": 35739, "COMPILE_STATUS": 35713, "LOW_FLOAT": 36336, "MEDIUM_FLOAT": 36337, "HIGH_FLOAT": 36338, "LOW_INT": 36339, "MEDIUM_INT": 36340, "HIGH_INT": 36341, "FRAMEBUFFER": 36160, "RENDERBUFFER": 36161, "RGBA4": 32854, "RGB5_A1": 32855, "RGB565": 36194, "DEPTH_COMPONENT16": 33189, "STENCIL_INDEX8": 36168, "DEPTH_STENCIL": 34041, "RENDERBUFFER_WIDTH": 36162, "RENDERBUFFER_HEIGHT": 36163, "RENDERBUFFER_INTERNAL_FORMAT": 36164, "RENDERBUFFER_RED_SIZE": 36176, "RENDERBUFFER_GREEN_SIZE": 36177, "RENDERBUFFER_BLUE_SIZE": 36178, "RENDERBUFFER_ALPHA_SIZE": 36179, "RENDERBUFFER_DEPTH_SIZE": 36180, "RENDERBUFFER_STENCIL_SIZE": 36181, "FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE": 36048, "FRAMEBUFFER_ATTACHMENT_OBJECT_NAME": 36049, "FRAMEBUFFER_ATTACHMENT_TEXTURE_LEVEL": 36050, "FRAMEBUFFER_ATTACHMENT_TEXTURE_CUBE_MAP_FACE": 36051, "COLOR_ATTACHMENT0": 36064, "DEPTH_ATTACHMENT": 36096, "STENCIL_ATTACHMENT": 36128, "DEPTH_STENCIL_ATTACHMENT": 33306, "NONE": 0, "FRAMEBUFFER_COMPLETE": 36053, "FRAMEBUFFER_INCOMPLETE_ATTACHMENT": 36054, "FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT": 36055, "FRAMEBUFFER_INCOMPLETE_DIMENSIONS": 36057, "FRAMEBUFFER_UNSUPPORTED": 36061, "FRAMEBUFFER_BINDING": 36006, "RENDERBUFFER_BINDING": 36007, "MAX_RENDERBUFFER_SIZE": 34024, "INVALID_FRAMEBUFFER_OPERATION": 1286, "UNPACK_FLIP_Y_WEBGL": 37440, "UNPACK_PREMULTIPLY_ALPHA_WEBGL": 37441, "CONTEXT_LOST_WEBGL": 37442, "UNPACK_COLORSPACE_CONVERSION_WEBGL": 37443, "BROWSER_DEFAULT_WEBGL": 37444, "activeTexture": "function", "attachShader": "function", "bindAttribLocation": "function", "bindRenderbuffer": "function", "blendColor": "function", "blendEquation": "function", "blendEquationSeparate": "function", "blendFunc": "function", "blendFuncSeparate": "function", "bufferData": "function", "bufferSubData": "function", "checkFramebufferStatus": "function", "compileShader": "function", "compressedTexImage2D": "function", "compressedTexSubImage2D": "function", "copyTexImage2D": "function", "copyTexSubImage2D": "function", "createBuffer": "function", "createFramebuffer": "function", "createProgram": "function", "createRenderbuffer": "function", "createShader": "function", "createTexture": "function", "cullFace": "function", "deleteBuffer": "function", "deleteFramebuffer": "function", "deleteProgram": "function", "deleteRenderbuffer": "function", "deleteShader": "function", "deleteTexture": "function", "depthFunc": "function", "depthMask": "function", "depthRange": "function", "detachShader": "function", "disable": "function", "enable": "function", "finish": "function", "flush": "function", "framebufferRenderbuffer": "function", "framebufferTexture2D": "function", "frontFace": "function", "generateMipmap": "function", "getActiveAttrib": "function", "getActiveUniform": "function", "getAttachedShaders": "function", "getAttribLocation": "function", "getBufferParameter": "function", "getContextAttributes": "function", "getError": "function", "getExtension": "function", "getFramebufferAttachmentParameter": "function", "getParameter": "function", "getProgramInfoLog": "function", "getProgramParameter": "function", "getRenderbufferParameter": "function", "getShaderInfoLog": "function", "getShaderParameter": "function", "getShaderPrecisionFormat": "function", "getShaderSource": "function", "getSupportedExtensions": "function", "getTexParameter": "function", "getUniform": "function", "getUniformLocation": "function", "getVertexAttrib": "function", "getVertexAttribOffset": "function", "hint": "function", "isBuffer": "function", "isContextLost": "function", "isEnabled": "function", "isFramebuffer": "function", "isProgram": "function", "isRenderbuffer": "function", "isShader": "function", "isTexture": "function", "lineWidth": "function", "linkProgram": "function", "pixelStorei": "function", "polygonOffset": "function", "readPixels": "function", "renderbufferStorage": "function", "sampleCoverage": "function", "shaderSource": "function", "stencilFunc": "function", "stencilFuncSeparate": "function", "stencilMask": "function", "stencilMaskSeparate": "function", "stencilOp": "function", "stencilOpSeparate": "function", "texImage2D": "function", "texParameterf": "function", "texParameteri": "function", "texSubImage2D": "function", "useProgram": "function", "validateProgram": "function", "bindBuffer": "function", "bindFramebuffer": "function", "bindTexture": "function", "clear": "function", "clearColor": "function", "clearDepth": "function", "clearStencil": "function", "colorMask": "function", "disableVertexAttribArray": "function", "drawArrays": "function", "drawElements": "function", "enableVertexAttribArray": "function", "scissor": "function", "uniform1f": "function", "uniform1fv": "function", "uniform1i": "function", "uniform1iv": "function", "uniform2f": "function", "uniform2fv": "function", "uniform2i": "function", "uniform2iv": "function", "uniform3f": "function", "uniform3fv": "function", "uniform3i": "function", "uniform3iv": "function", "uniform4f": "function", "uniform4fv": "function", "uniform4i": "function", "uniform4iv": "function", "uniformMatrix2fv": "function", "uniformMatrix3fv": "function", "uniformMatrix4fv": "function", "vertexAttrib1f": "function", "vertexAttrib1fv": "function", "vertexAttrib2f": "function", "vertexAttrib2fv": "function", "vertexAttrib3f": "function", "vertexAttrib3fv": "function", "vertexAttrib4f": "function", "vertexAttrib4fv": "function", "vertexAttribPointer": "function", "viewport": "function", "drawingBufferFormat": 32856, "RGB8": 32849, "RGBA8": 32856, "drawingBufferStorage": "function", "makeXRCompatible": "function" };
                for (let key in glPropsMap) {
                    if (!(key in gl)) {
                        if (["string", "boolean", "number"].includes(typeof glPropsMap[key])) {
                            gl[key] = glPropsMap[key];
                        } else if (typeof glPropsMap[key] === "function") {
                            gl[key] = watch(function () { }, "gl_" + key);
                        }
                    }
                }
                gFlag = _gFlag;
                return gl;
            }
        }),
        toDataURL: watch(function toDataURL() {
            console.log("toDataURL args:", arguments);
            if (this.type === "2d") {
                return "data:image/png;base64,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"
            } else if (this.type === "webgl") {
                return "data:image/png;base64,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";
            }
        }, "toDataURL"),
    }, "canvas_element");
    return canvas;
}

var canPlayType = watch(function canPlayType(type) {
    console.log("canPlayType args:", type);
    if (this.tagName === "AUDIO") {
        if (['audio/ogg; codecs="vorbis"', 'audio/wav; codecs="1"', 'audio/mpeg;'].includes(type)) {
            return "probably";
        } else if (type === 'audio/x-m4a;audio/aac;') {
            return ""
        }
    } else if (this.tagName === "VIDEO") {
        if (['video/ogg; codecs="theora"', 'video/mp4; codecs="avc1.42E01E"', 'video/mp4; codecs="mp4v.20.8, mp4a.40.2"', 'video/mp4; codecs="mp4v.20.240, mp4a.40.2"', 'video/x-matroska; codecs="theora, vorbis"'].includes(type)) {
            return "";
        } else if (type === 'video/webm; codecs="vp8, vorbis"') {
            return "probably";
        }
    }
    return "";
}, "canPlayType");
NativeProtect.getInstance().setNativeFunc(canPlayType, "canPlayType");

var HTMLHtmlElement = watch(function HTMLHtmlElement() {
    console.log("HTMLHtmlElement constructor args:", arguments);
}, "HTMLHtmlElement");
HTMLHtmlElement.prototype.onresize = null;

var _Error = globalThis.Error;
Error = watch(function Error() {
    console.log("Error constructor args:", arguments);
    var _flag = flag;
    flag = false;
    let result = new _Error(...arguments);
    var stackDesc = Object.getOwnPropertyDescriptor(result, "stack");
    Object.defineProperty(result, "stack", {
        get: watch(function () {
            var stack = stackDesc.get.call(this, arguments);
            stack = stack.split("\n").filter(line => line.startsWith("Error") || line.includes("anonymous")).join("\n").replaceAll(filename, "https://www.ouyeel.com/vdGfdDb5PQO5/JlwbhPfc3stb.6771a74.js")
            return stack;
        }, "get stack"),
        set: watch(function (value) {
            stackDesc.set.call(this, arguments, value);
        }, "set stack"),
        configurable: true,
        enumerable: false
    });
    flag = _flag;
    return result;
}, "Error");
Error.captureStackTrace = watch(function captureStackTrace() {
    let result = _Error.captureStackTrace.apply(this, arguments);
    console.log("captureStackTrace args:", arguments, "返回值:", result);
    return result;
}, "captureStackTrace");
Error.prototype = watch(_Error.prototype, "Error.prototype", true);

var NotSupportedError = watch(function NotSupportedError() { }, "NotSupportedError");
Object.setPrototypeOf(NotSupportedError.prototype, Error.prototype);

var cookieObj = {};
document = watch({
    createElement: watch(function createElement(tagName) {
        console.log("document createElement args:", tagName);
        if (tagName.toLowerCase() === "div") {
            return divElement;
        } else if (tagName === "form") {
            return watch({
                tagName: 'FORM',
                textContent: "",
            }, "form_element");
        } else if (tagName === "a") {
            flag = false;
            var aTag = watch({
                protocol: "https:",
                hostname: "www.ouyeel.com",
                port: "",
                pathname: '/steel/search',
                search: '',
                hash: "",
            }, "a_element");
            var _href = "";
            Object.defineProperty(aTag, "href", {
                get: function () {
                    return _href;
                },
                set: function (value) {
                    flag = false;
                    if (value.startsWith("http")) {
                        _href = value.replace(":443", "");
                        aTag.pathname = value.replace("https://www.ouyeel.com", "").split("?")[0];
                        var search = value.split("?")[1] || "";
                        aTag.search = search.length > 0 ? "?" + search : "";
                    } else {
                        _href = "https://www.ouyeel.com" + value;
                        aTag.pathname = value.split("?")[0];
                        var search = value.split("?")[1] || "";
                        aTag.search = search.length > 0 ? "?" + search : "";
                    }
                    flag = true;
                }
            });
            flag = true;
            return aTag;
        } else if (tagName === "input") {
            var inputEle = watch({}, "input_element");
            NativeProtect.getInstance().setObjFunc(inputEle, "HTMLInputElement");
            return inputEle;
        } else if (tagName === "canvas") {
            return createCanvas();
        } else if (tagName === "audio") {
            return watch({
                tagName: "AUDIO",
                canPlayType: canPlayType,
            }, "audio_element");
        } else if (tagName === "video") {
            return watch({
                tagName: "VIDEO",
                canPlayType: canPlayType,
            }, "video_element");
        }
    }, "document_createElement"),
    appendChild,
    removeChild,
    getElementsByTagName: getElementsByTagName,
    visibilityState: "visible",
    documentElement: watch({
        style: watch({}, "documentElement_style"),
        getAttribute,
        addEventListener,
    }, "documentElement"),
    getElementById: watch(function getElementById(id) {
        console.log("document getElementById args:", id);
        if (id === "root-hammerhead-shadow-ui") {
            return null;
        }
        return null;
    }, "document_getElementById"),
    addEventListener: addEventListener,
    createExpression: watch(function createExpression(expression) {
        console.log("createExpression args:", expression);
        if (expression === "//html") {
            return watch({}, "xpath_expr");
        }
    }, "createExpression"),
    body: null,
    characterSet: 'UTF-8',
    charset: 'UTF-8',
    createEvent: watch(function createEvent(eventType) {
        console.log("createEvent args:", arguments);
        if (eventType === "TouchEvent") {
            flag = false;
            var error = new NotSupportedError();
            flag = true;
            throw watch(error, "touchEvent_error");
        }
    }, "createEvent"),
    onselectionchange: null,
    scrollingElement: watch({
        style: watch({
            fontVariantNumeric: "",
        }, "scrollingElement_style"),
    }, "scrollingElement"),
    onmousemove: null,
    hidden: false,
}, "document");

Object.defineProperty(document, "cookie", {
    get: function () {
        return Object.keys(cookieObj).map(key => `${key}=${cookieObj[key]}`).join("; ");
    },
    set: function (value) {
        if (value !== "") {
            var cookieParts = value.split(";");
            var [cKey, cValue] = cookieParts[0].split("=");
            var expiresPart = cookieParts.find(item => /^\s*expires\s*=/i.test(item));
            var maxAgePart = cookieParts.find(item => /^\s*max-age\s*=/i.test(item));
            if (maxAgePart) {
                var maxAge = parseInt(maxAgePart.split("=")[1].trim(), 10);
                if (!Number.isNaN(maxAge) && maxAge <= 0) {
                    delete cookieObj[cKey];
                    return;
                }
            }
            if (expiresPart) {
                var expiresText = expiresPart.substring(expiresPart.indexOf("=") + 1).trim();
                var expiresTime = new Date(expiresText).getTime();
                if (!Number.isNaN(expiresTime) && expiresTime <= Date.now()) {
                    delete cookieObj[cKey];
                    return;
                }
            }
            cookieObj[cKey] = cValue;
        }
    }
})

// Object.setPrototypeOf(document.documentElement, HTMLHtmlElement.prototype);
// document.all = addon.createUndetectable(function () {
//     console.log("document.all args:", arguments);
// }, {
//     getter(target, property) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "获取属性:", property, "值:", target[property]);
//     },
//     setter(target, property, value) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "设置属性:", property, "值:", value);
//     },
//     query(target, property) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "属性:", property, "调用了getOwnPropertyDescriptor")
//     },
//     deleter(target, property) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "删除属性:", property);
//     },
//     enumerator(target) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "调用了getOwnPropertyNames");
//     },
//     definer(target, property, descriptor) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "属性:", property, "属性描述符:", descriptor);
//     },
//     descriptor(target, property) {
//         if (!flag) return;
//         console.log("doc_all对象:", target, "属性:", property, "调用了getOwnPropertyDescriptor")
//     }
// })
// document.all.length = 3;

Location = watch(function Location() { }, "Location");
location = watch({
    "ancestorOrigins": {},
    "href": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
    "origin": "https://www.ouyeel.com",
    "protocol": "https:",
    "host": "www.ouyeel.com",
    "hostname": "www.ouyeel.com",
    "port": "",
    "pathname": '/steel/search',
    "search": "?keySearch=SAPH440&pageIndex=0&pageSize=50",
    "hash": "",
    replace: watch(function replace(url) {
        console.log("replace args:", url);
    }, "replace"),
}, "location");
window.location = location;

Navigator = watch(function Navigator() { }, "Navigator");
Navigator.prototype = watch({
}, "Navigator_prototype", true);
var webdriverGetter = watch(function () {
    return false;
}, "get webdriver");
NativeProtect.getInstance().setNativeFunc(webdriverGetter, "get webdriver");
Object.defineProperty(Navigator.prototype, "webdriver", {
    configurable: true,
    enumerable: true,
    get: webdriverGetter,
    set: undefined
})
Object.defineProperty(Navigator.prototype, "getBattery", {
    value: watch(function getBattery() {
        console.log("getBattery args:", arguments);
        return new Promise((resolve) => {
            resolve(watch({
                level: 1,
                charging: true,
                chargingTime: 0,
            }, "battery"));
        })
    }, "getBattery"),
})
var vibrate = watch(function vibrate(pattern) {
    console.log("vibrate args:", pattern);
}, "vibrate")
NativeProtect.getInstance().setNativeFunc(vibrate, "vibrate");

var locks = watch({}, "locks");
NativeProtect.getInstance().setObjFunc(locks, "LockManager");

NetworkInformation = watch(function NetworkInformation() { }, "NetworkInformation");
NetworkInformation.prototype = watch({}, "NetworkInformation_prototype", true);
Object.defineProperty(NetworkInformation.prototype, Symbol.toStringTag, {
    configurable: true,
    value: "NetworkInformation"
});
[
    ["effectiveType", "4g"],
    ["rtt", 200],
    ["downlink", 2.4],
    ["saveData", false],
    ["onchange", null],
    ["type", undefined],
].forEach(([key, val]) => {
    Object.defineProperty(NetworkInformation.prototype, key, {
        configurable: true,
        enumerable: true,
        get: watch(function () {
            return val;
        }, "get_connection_" + key)
    });
});
var connection = watch({}, "connection");
Object.setPrototypeOf(connection, NetworkInformation.prototype);
window.NetworkInformation = NetworkInformation;

navigator = watch({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
    webkitPersistentStorage: watch({}, "webkitPersistentStorage"),
    languages: ['zh-CN'],
    platform: "Win32",
    maxTouchPoints: 10,
    connection: connection,
    appVersion: "5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
    hardwareConcurrency: 12,
    appName: 'Netscape',
    productSub: '20030107',
    product: 'Gecko',
    plugins: watch({
        0: watch({
            name: "PDF Viewer",
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
        }, "navigator_plugins_0"),
        1: watch({
            name: "Chrome PDF Viewer",
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
        }, "navigator_plugins_1"),
        2: watch({
            name: "Chromium PDF Viewer",
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
        }, "navigator_plugins_2"),
        3: watch({
            name: "Microsoft Edge PDF Viewer",
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
        }, "navigator_plugins_3"),
        4: watch({
            name: "WebKit built-in PDF",
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
        }, "navigator_plugins_4"),
        length: 5
    }, "navigator_plugins"),
    mimeTypes: watch({
        0: watch({
            type: "application/pdf",
            suffixes: "pdf",
            description: "Portable Document Format"
        }, "navigator_mimeTypes_0"),
        1: watch({
            type: "text/pdf",
            suffixes: "pdf",
            description: "Portable Document Format"
        }, "navigator_mimeTypes_1"),
        length: 2
    }, "navigator_mimeTypes"),
    doNotTrack: null,
    vibrate: vibrate,
    locks: locks,
    language: "zh-CN",
}, "navigator");
Object.setPrototypeOf(navigator, Navigator.prototype);
window.clientInformation = navigator;

History = watch(function History() { }, "History");
history = watch({}, "history");
Screen = watch(function Screen() { }, "Screen");
screen = watch({
    availHeight: 1032,
    availLeft: 0,
    availTop: 0,
    availWidth: 1920,
    colorDepth: 24,
    height: 1080,
    width: 1920,
    pixelDepth: 24,
}, "screen");

Storage = watch(function Storage() {
}, "Storage");
var lstorage = {
    // "__#classType": "localStorage",
};
var sstorage = {
}
var getItem = watch(function getItem(key) {
    var prefix = "";
    var result = null;
    if (this === localStorage) {
        prefix = "localStorage";
        result = lstorage[key] || null;
    } else if (this === sessionStorage) {
        prefix = "sessionStorage";
        result = sstorage[key] || null;
    }
    console.log(prefix + " getItem key:", key, "结果: ", result);
    return result;
}, "storage_getItem");
var setItem = watch(function setItem(key, value) {
    var prefix = "";
    if (this === localStorage) {
        prefix = "localStorage";
        lstorage[key] = value;
    } else if (this === sessionStorage) {
        prefix = "sessionStorage";
        sstorage[key] = value;
    }
    console.log(prefix + " setItem key:", key, value);
}, "storage_setItem");
var removeItem = watch(function removeItem(key) {
    var prefix = "";
    if (this === localStorage) {
        prefix = "localStorage";
        delete lstorage[key];
    } else if (this === sessionStorage) {
        prefix = "sessionStorage";
        delete sstorage[key];
    }
    console.log(prefix + " removeItem key:", key);
}, "storage_removeItem");

localStorage = watch({
    removeItem: removeItem,
    getItem: getItem,
    setItem: setItem,
}, "localStorage");
sessionStorage = watch({
    getItem,
    setItem,
    removeItem,
}, "sessionStorage");

// vm: eval/function
/* var _eval = globalThis.eval;
var winEval = watch(function (code) {
    logger.info("winEval args:", code);
    if (code === "this.a=1") {
        return 1;
    }
    if (code === '!new function(){eval("this.a=1")}().a') {
        return false;
    }
    return _eval.apply(this, arguments);
}, "eval");
window.eval = winEval;
NativeProtect.getInstance().setNativeFunc(winEval, "eval"); */

var setTimeoutIds = [];
var _setTimeout = globalThis.setTimeout;
var setTimeoutPromises = [];
var setTImeoutDone = [];
var stInd = 0;
setTimeout = watch(function setTimeout(fn, delay) {
    console.log("setTimeout args:", arguments);
    if (delay !== 0) return;
    var sId;
    var p = new Promise((setTimeoutResolve) => {
        sId = _setTimeout(function () {
            console.log("setTimeout sid:", ++stInd);
            fn.apply(this, arguments);
            console.log("setTimeout done sid:", stInd);
            setTImeoutDone.push(true);
            setTimeoutResolve();
        }, delay);
    });
    setTimeoutPromises.push(p);
    setTimeoutIds.push(sId);
    return sId;
}, "setTimeout");

var _clearTimeout = globalThis.clearTimeout;
clearTimeout = watch(function clearTimeout(sId) {
    logger.info("clearTimeout args:", sId);
    _clearTimeout(sId);
}, "clearTimeout");

var setIntervalIds = [];
var _setInterval = globalThis.setInterval;
let isExeSetInterval = false;
setInterval = watch(function setInterval() {
    logger.info("setInterval args:", arguments);
    if (isExeSetInterval) {
        var iId = _setInterval(...arguments);
        setIntervalIds.push(iId);
        return iId;
    }
}, "setInterval");

__filename = undefined;
__dirname = undefined;

var winKeys = ["window", "self", "document", "name", "location", "customElements", "history", "navigation", "locationbar", "menubar", "personalbar", "scrollbars", "statusbar", "toolbar", "status", "closed", "frames", "length", "top", "opener", "parent", "frameElement", "navigator", "origin", "external", "screen", "innerWidth", "innerHeight", "scrollX", "pageXOffset", "scrollY", "pageYOffset", "visualViewport", "screenX", "screenY", "outerWidth", "outerHeight", "devicePixelRatio", "event", "clientInformation", "screenLeft", "screenTop", "styleMedia", "onsearch", "trustedTypes", "performance", "onappinstalled", "onbeforeinstallprompt", "crypto", "indexedDB", "sessionStorage", "localStorage", "onbeforexrselect", "onabort", "onbeforeinput", "onbeforematch", "onbeforetoggle", "onblur", "oncancel", "oncanplay", "oncanplaythrough", "onchange", "onclick", "onclose", "oncontentvisibilityautostatechange", "oncontextlost", "oncontextmenu", "oncontextrestored", "oncuechange", "ondblclick", "ondrag", "ondragend", "ondragenter", "ondragleave", "ondragover", "ondragstart", "ondrop", "ondurationchange", "onemptied", "onended", "onerror", "onfocus", "onformdata", "oninput", "oninvalid", "onkeydown", "onkeypress", "onkeyup", "onload", "onloadeddata", "onloadedmetadata", "onloadstart", "onmousedown", "onmouseenter", "onmouseleave", "onmousemove", "onmouseout", "onmouseover", "onmouseup", "onmousewheel", "onpause", "onplay", "onplaying", "onprogress", "onratechange", "onreset", "onresize", "onscroll", "onsecuritypolicyviolation", "onseeked", "onseeking", "onselect", "onslotchange", "onstalled", "onsubmit", "onsuspend", "ontimeupdate", "ontoggle", "onvolumechange", "onwaiting", "onwebkitanimationend", "onwebkitanimationiteration", "onwebkitanimationstart", "onwebkittransitionend", "onwheel", "onauxclick", "ongotpointercapture", "onlostpointercapture", "onpointerdown", "onpointermove", "onpointerrawupdate", "onpointerup", "onpointercancel", "onpointerover", "onpointerout", "onpointerenter", "onpointerleave", "onselectstart", "onselectionchange", "onanimationend", "onanimationiteration", "onanimationstart", "ontransitionrun", "ontransitionstart", "ontransitionend", "ontransitioncancel", "onafterprint", "onbeforeprint", "onbeforeunload", "onhashchange", "onlanguagechange", "onmessage", "onmessageerror", "onoffline", "ononline", "onpagehide", "onpageshow", "onpopstate", "onrejectionhandled", "onstorage", "onunhandledrejection", "onunload", "isSecureContext", "crossOriginIsolated", "scheduler", "alert", "atob", "blur", "btoa", "cancelAnimationFrame", "cancelIdleCallback", "captureEvents", "clearInterval", "clearTimeout", "close", "confirm", "createImageBitmap", "fetch", "find", "focus", "getComputedStyle", "getSelection", "matchMedia", "moveBy", "moveTo", "open", "postMessage", "print", "prompt", "queueMicrotask", "releaseEvents", "reportError", "requestAnimationFrame", "requestIdleCallback", "resizeBy", "resizeTo", "scroll", "scrollBy", "scrollTo", "setInterval", "setTimeout", "stop", "structuredClone", "webkitCancelAnimationFrame", "webkitRequestAnimationFrame", "chrome", "caches", "cookieStore", "ondevicemotion", "ondeviceorientation", "ondeviceorientationabsolute", "sharedStorage", "documentPictureInPicture", "ai", "fetchLater", "getScreenDetails", "queryLocalFonts", "showDirectoryPicker", "showOpenFilePicker", "showSaveFilePicker", "originAgentCluster", "onpageswap", "onpagereveal", "credentialless", "fence", "launchQueue", "speechSynthesis", "oncommand", "onscrollend", "onscrollsnapchange", "onscrollsnapchanging", "webkitRequestFileSystem", "webkitResolveLocalFileSystemURL", "winKeys", "div", "span", "fontList", "fontMap", "canvas", "ctx", "dataUrl", "glCanvas", "gl", "buffer", "program", "vertexShader", "fragShader", "attrVertexLocation", "uniformOffsetLocation", "extPropMap", "extensions", "extension", "glProps", "glConstMap", "shaderFormatMap", "format", "pluginMap", "plugin", "audio", "audioTypes", "canPlayType", "video", "videoTypes", "mediaList", "mediaMap", "matches", "TEMPORARY", "PERSISTENT", "addEventListener", "dispatchEvent", "removeEventListener", "when"];
for (let key of winKeys) {
    if (!(key in window)) {
        window[key] = undefined;
    }
    if (!(key in globalThis)) {
        globalThis[key] = undefined;
    }
}

var noEnumKeys = ["Window", "HTMLAnchorElement", "HTMLElement", "Element", "Path2D", "SourceBuffer", "SVGPatternElement", "CDATASection", "Text", "CharacterData", "Notification", "HTMLFrameSetElement", "OffscreenCanvasRenderingContext2D", "TextTrackList", "ScreenOrientation", "SpeechSynthesisUtterance", "PerformancePaintTiming", "SVGGraphicsElement", "MediaEncryptedEvent", "BeforeInstallPromptEvent", "External", "CanvasRenderingContext2D", "IDBFactory", "IDBOpenDBRequest", "Request", "XMLHttpRequest", "DOMParser", "MutationObserver", "HTMLDocument", "Document", "Node", "HTMLDivElement", "HTMLAllCollection", "HTMLFormElement", "Location", "NetworkInformation", "History", "Screen"]
noEnumKeys.forEach(key => {
    if (typeof window[key] === "function") {
        Object.defineProperty(window, key, {
            value: window[key],
            enumerable: false,
        })
    }
})

var docKeys = ["location", "implementation", "URL", "documentURI", "compatMode", "characterSet", "charset", "inputEncoding", "contentType", "doctype", "documentElement", "xmlEncoding", "xmlVersion", "xmlStandalone", "domain", "cookie", "lastModified", "readyState", "title", "dir", "body", "head", "images", "embeds", "plugins", "links", "forms", "scripts", "currentScript", "defaultView", "designMode", "onreadystatechange", "anchors", "applets", "fgColor", "linkColor", "vlinkColor", "alinkColor", "bgColor", "all", "scrollingElement", "onpointerlockchange", "onpointerlockerror", "hidden", "visibilityState", "wasDiscarded", "prerendering", "featurePolicy", "webkitVisibilityState", "webkitHidden", "onbeforecopy", "onbeforecut", "onbeforepaste", "onfreeze", "onprerenderingchange", "onresume", "onsearch", "onvisibilitychange", "timeline", "fullscreenEnabled", "fullscreen", "onfullscreenchange", "onfullscreenerror", "webkitIsFullScreen", "webkitCurrentFullScreenElement", "webkitFullscreenEnabled", "webkitFullscreenElement", "onwebkitfullscreenchange", "onwebkitfullscreenerror", "rootElement", "pictureInPictureEnabled", "onbeforexrselect", "onabort", "onbeforeinput", "onbeforematch", "onbeforetoggle", "onblur", "oncancel", "oncanplay", "oncanplaythrough", "onchange", "onclick", "onclose", "oncontentvisibilityautostatechange", "oncontextlost", "oncontextmenu", "oncontextrestored", "oncuechange", "ondblclick", "ondrag", "ondragend", "ondragenter", "ondragleave", "ondragover", "ondragstart", "ondrop", "ondurationchange", "onemptied", "onended", "onerror", "onfocus", "onformdata", "oninput", "oninvalid", "onkeydown", "onkeypress", "onkeyup", "onload", "onloadeddata", "onloadedmetadata", "onloadstart", "onmousedown", "onmouseenter", "onmouseleave", "onmousemove", "onmouseout", "onmouseover", "onmouseup", "onmousewheel", "onpause", "onplay", "onplaying", "onprogress", "onratechange", "onreset", "onresize", "onscroll", "onsecuritypolicyviolation", "onseeked", "onseeking", "onselect", "onslotchange", "onstalled", "onsubmit", "onsuspend", "ontimeupdate", "ontoggle", "onvolumechange", "onwaiting", "onwebkitanimationend", "onwebkitanimationiteration", "onwebkitanimationstart", "onwebkittransitionend", "onwheel", "onauxclick", "ongotpointercapture", "onlostpointercapture", "onpointerdown", "onpointermove", "onpointerrawupdate", "onpointerup", "onpointercancel", "onpointerover", "onpointerout", "onpointerenter", "onpointerleave", "onselectstart", "onselectionchange", "onanimationend", "onanimationiteration", "onanimationstart", "ontransitionrun", "ontransitionstart", "ontransitionend", "ontransitioncancel", "oncopy", "oncut", "onpaste", "children", "firstElementChild", "lastElementChild", "childElementCount", "activeElement", "styleSheets", "pointerLockElement", "fullscreenElement", "adoptedStyleSheets", "pictureInPictureElement", "fonts", "adoptNode", "append", "captureEvents", "caretRangeFromPoint", "clear", "close", "createAttribute", "createAttributeNS", "createCDATASection", "createComment", "createDocumentFragment", "createElement", "createElementNS", "createEvent", "createExpression", "createNSResolver", "createNodeIterator", "createProcessingInstruction", "createRange", "createTextNode", "createTreeWalker", "elementFromPoint", "elementsFromPoint", "evaluate", "execCommand", "exitFullscreen", "exitPictureInPicture", "exitPointerLock", "getAnimations", "getElementById", "getElementsByClassName", "getElementsByName", "getElementsByTagName", "getElementsByTagNameNS", "getSelection", "hasFocus", "hasStorageAccess", "hasUnpartitionedCookieAccess", "importNode", "moveBefore", "open", "prepend", "queryCommandEnabled", "queryCommandIndeterm", "queryCommandState", "queryCommandSupported", "queryCommandValue", "querySelector", "querySelectorAll", "releaseEvents", "replaceChildren", "requestStorageAccess", "requestStorageAccessFor", "startViewTransition", "webkitCancelFullScreen", "webkitExitFullscreen", "write", "writeln", "fragmentDirective", "browsingTopics", "hasPrivateToken", "hasRedemptionRecord", "oncommand", "onscrollend", "onscrollsnapchange", "onscrollsnapchanging", "caretPositionFromPoint", "nodeType", "nodeName", "baseURI", "isConnected", "ownerDocument", "parentNode", "parentElement", "childNodes", "firstChild", "lastChild", "previousSibling", "nextSibling", "nodeValue", "textContent", "ELEMENT_NODE", "ATTRIBUTE_NODE", "TEXT_NODE", "CDATA_SECTION_NODE", "ENTITY_REFERENCE_NODE", "ENTITY_NODE", "PROCESSING_INSTRUCTION_NODE", "COMMENT_NODE", "DOCUMENT_NODE", "DOCUMENT_TYPE_NODE", "DOCUMENT_FRAGMENT_NODE", "NOTATION_NODE", "DOCUMENT_POSITION_DISCONNECTED", "DOCUMENT_POSITION_PRECEDING", "DOCUMENT_POSITION_FOLLOWING", "DOCUMENT_POSITION_CONTAINS", "DOCUMENT_POSITION_CONTAINED_BY", "DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC", "appendChild", "cloneNode", "compareDocumentPosition", "contains", "getRootNode", "hasChildNodes", "insertBefore", "isDefaultNamespace", "isEqualNode", "isSameNode", "lookupNamespaceURI", "lookupPrefix", "normalize", "removeChild", "replaceChild", "addEventListener", "dispatchEvent", "removeEventListener", "when"];
for (let key of docKeys) {
    if (!(key in document)) {
        document[key] = undefined;
    }
}

/* flag = false;

$_ts = window['$_ts'];
if (!$_ts)
    $_ts = {};
$_ts.nsd = 38704;
$_ts.cd = "qo7drrAlEA7qxGWbqqgKxGQiEGAbqGgPqn3CrAGhqc3DxGQimP3mEaGlmc3rkPEcxGAiEGVbqagPrk0qxGlbrGgKcaqbrc3mkf3nr1WxrrVhqcG3cP3kkPEllq3iEGWbrc3mWcWtrrVhqrqlxGVimP3qkPEmxGQiEGAArcWOvAqCWAVlWsiwEGs26lrg08nJz1Y94BxyWsGWHpnLZ0PUzvbHHDWV8UJvqqA0rGQovc0ka2yexsK7KmYwYvEdwe27pTxFYb0unmVTRlA9HYuuwCSNtKfnFdlXMvrNFPzN_Dy7tKzuFCXSMoYNFY7.xFg0AveXJuguSCRaAsx.1l4ZV6rNMvQ2HQR7wK2Ntb2nZKg7F6rjFnBuwCSNtKfnFdlXMvrNF2L.Bu3XFK2UUK4516wYYb2mMzpOVOREM9q2NT2XQD2jtCvLMbaNF6J.F4m7wK2Ntb2nZKg7F6rjFTjSEkYS3D9aHBzkVveqAlza5lNnJDrc3lFdimz.QDN.tdJ6MD9NFox.Z1yXQD2jtCvLMbaNF6J.FZqXEOSLFoesTbzSJ92s3md7RsV.JomTFzLGi2y.QCz.7KSTFK9jFUhSMPS.QDN.tdJ6MD9NFox.ZYZ7x0wLWV19pOpfMvZuAZGCV2TN1oTDuVVPHTyLQbBShbyaFKL.F8fXMc2.QCz.7KSTFK9jFUhSM20Nx0pCsJYX3OrkpD2kyuNbMVyjRss4VblvHTTNQBmXhDzaFb7.Z6w7F12LQbBShbyaFKL.F8fXMmGNxlp6e0NiYYSHKD4nRYpcJDymA5p33VAvHmSN_Dy7tKzuFCXSMoYNF1NNQBmXhDzaFb7.Z6w7FYGjxV6IVbfS309S1.JoRoTXWKrG4vf7R9A9HYuuwCSNtKfnFdlXMvrNFPzN_Dy7tKzuFCXSMoYNFY7.xwRhQoSn1oE60or7FDwnw9UF3YNzJlQ2HQR7wK2Ntb2nZKg7F6rjFnBuwCSNtKfnFdlXMvrNF2L.BTwxVDfJW9vdJUY0Y0EnRwpWwuwt1v32NT2XQD2jtCvLMbaNF6J.F4m7wK2Ntb2nZKg7F6rjFTjSEDylJ6RURWQ48UE.QsJk_KpsY6SSF0Fdimz8UPpRtHe68Kr6tC2G7vr2wbNuwKsghKwGQVfPQJrvQ6R93KxlZvwXQ1QjQ6ULRT0NUPpRtHxXFUJGtCpBdo3BRDm.MbbnQDejFc2G3X2q8VSfxczu46w2Kc2wxYbn3UJ73bG2t52awKr3KnzN_Dy7tKzuFCXSMoYNF1NNQBmXhDzaFbzF71raK92hI0oEKuxBIlxeV8eMW63ZRmeDBufMF6rjFnBuwCSNtKfnFdlXMvrNFPzN_Dy7tKzuFCBqhPxSM6weI5fDRDLCRV3uekYL3lSsYUs7EkN8F6J.F4m7wK2Ntb2nZKg7F6rjFnBuwCSNtKfnFdmIhcwe39rAuYmbR6xhskcLJVSas6rBYwYuEOe8Fox.Z1yXQD2jtCvLMbaNF6J.F4m7wK2Ntb2nZKyw8c2LQbBSUaLm6CedRwyGV0AeHVanZ0TF1UrPHDUAw2RAAlmDHWwGRbRYJUldNbehMTlSUbPNiYATMOwjJ5G6AKJUAuSS5VYb3Vm9W2IWssV5HVTAAIR2AKTfU2w5N9f7QbwXYCo5WUJSRnGSWtLu3sEStDT0N2zPJuwaUVv2sCATQ1GSWtLu3sEStDT0NbYHQlmPAbBdV9YUpkTbVdeo89TAQlxf0C04wsWuw9.IRuxWQCq0Htp3KV2bYTyI4vzfAP7aWkc73uQStCS0HJpXFuTVpmrzuDJg3n7aWkc73uQStCS0ry0cqsVmruVoObN0QUYTHs5XiuQeHs3TJFQCJk3mqklajOJfWGVmWscLqGL0Jsg0JjL4WklTrGWu.s7CrpUoquBX5aAd5KbhyWQhd4VDrf8NjqgUk915SGqqqqqqqqqqr46SnC_pPgsb3gcOe7axNgeG4Mjfe9OjdIsVJF1aLnIhiGExWOWCJu1LWkWnrAQ6ryQuJuEeWuZaNs30r1ydIKUUpvYcQm2e3zYjYKZZYURSd9p_QumtFbHlWVpAVlyuRIJ18OwrV6RpvAEqrklDrO8wquQmrA3ory2wxDQSrGJ3X1R2rAmRECUoqGpFEKecryaaqqQuWAQD.A";
if ($_ts.lcd)
    $_ts.lcd();
require("./html/JlwbhPfc3stb.6771a74.js");

let lastScriptTag = watch({
    nodeType: 1,
    firstChild: watch({}, "last_scripttag_firstChild"),
    nextSibling: null,
    tagName: "SCRIPT",
    getAttribute: getAttribute,
}, "last_scripttag")

HTMLBodyElement = watch(function HTMLBodyElement() {
    console.log("HTMLBodyElement constructor args:", arguments);
}, "HTMLBodyElement");
HTMLBodyElement.prototype.onmouseenter = null;
HTMLElement = watch(function HTMLElement() {
    console.log("HTMLElement constructor args:", arguments);
}, "HTMLElement");
Object.setPrototypeOf(HTMLBodyElement.prototype, HTMLElement.prototype);

document.body = watch({
    tagName: "BODY",
    getAttribute: getAttribute,
    firstChild: watch({
        nodeType: 3,
        firstChild: null,
        nextSibling: lastScriptTag,
    }, "body_firstChild"),
    removeChild: removeChild,
    appendChild: appendChild,
    style: watch({
        lineBreak: "",
        textAlignLast: "",
        minWidth: "",
        backgroundBlendMode: "",
    }, "body_style"),
}, "document_body");
Object.setPrototypeOf(document.body, HTMLBodyElement.prototype);

lastScriptTag.parentElement = document.body;
flag = true;

_$aG();

// MutliableObserve
dbs.forEach((db, i) => {
    var dbEvent = watch({
        target: watch({
            result: watch({
                objectStoreNames: watch({
                    length: 0,
                    contains: watch(function contains(field) {
                        console.log("contains args:", arguments)
                        if (field === 'EkcP') {
                            return false;
                        }
                    }, "contains")
                }, "dbEvent" + i + "_objectStoreNames"),
                close: watch(function close() {
                    console.log("close args:", arguments)
                }, "close")
            }, "dbEvent" + i + "_target_result"),
        }, "dbEvent" + i + "_target"),
    }, "dbEvent" + i);
    db.onsuccess(dbEvent);
})

// indexDB onsuccess
var domFileSystem = watch({}, "domFileSystem")
rfSuccessFunc(domFileSystem);

// window load / unload
setTimeout(() => {
    eventObj["load"].forEach(callback => {
        console.log("window load event trigger");
        flag = false;
        scriptEles = [];
        document.all.length = 4;
        var spanStyle = watch({}, "span_element_style");
        var spanElement = watch({
            offsetWidth: 1320,
            offsetHeight: 165,
            style: spanStyle,
        }, "span_element");
        var _fontFamily = "";
        Object.defineProperty(spanStyle, "fontFamily", {
            get: function () {
                return _fontFamily;
            },
            set: function (value) {
                flag = false;
                _fontFamily = value;
                if (value in fontMap) {
                    spanElement.offsetWidth = fontMap[value].offsetWidth;
                    spanElement.offsetHeight = fontMap[value].offsetHeight;
                }
                flag = true;
                return value;
            }
        })
        divElement.children = watch([spanElement], "div_element_children");
        var event = watch({}, "load_event");
        flag = true;
        callback(event);
    })
});

setTimeout(() => {
    eventObj["beforeunload"].forEach(callback => {
        console.log("window beforeunload event trigger");
        var event = watch({}, "beforeunload_event");
        callback(event);
    })
}, Math.floor(10 + Math.random() * 10));

setTimeout(() => {
    eventObj["unload"].forEach(callback => {
        console.log("window unload event trigger");
        var event = watch({}, "unload_event");
        callback(event);
    })
}, Math.floor(150 + Math.random() * 200)); */

; (async () => {
    flag = false;
    process = _process;
    var cycleTLS = await initCycleTLS();

    var url = "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50";

    // 第一次202请求
    // var preResponse = await cycleTLS.get(url, {
    //     headers: {
    //         "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
    //         "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    //         "Accept-Encoding": "gzip, deflate, br, zstd",
    //         "sec-ch-ua": "\"Chromium\";v=\"137\", \"Not/A)Brand\";v=\"24\"",
    //         "sec-ch-ua-mobile": "?0",
    //         "sec-ch-ua-platform": "\"Windows\"",
    //         "Accept-Language": "zh-CN,zh;q=0.9",
    //         "Upgrade-Insecure-Requests": "1",
    //         "Sec-Fetch-Site": "none",
    //         "Sec-Fetch-Mode": "navigate",
    //         "Sec-Fetch-User": "?1",
    //         "Sec-Fetch-Dest": "document"
    //     },
    //     userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
    //     ja3: "771,4865-4866-4867-49195-49199-49196-49200-52393-52392-49171-49172-156-157-47-53,65037-10-43-0-13-27-65281-23-18-5-11-17613-45-35-16-51,4588-29-23-24,0",
    //     ja4r: "t13d1516h2_002f,0035,009c,009d,1301,1302,1303,c013,c014,c02b,c02c,c02f,c030,cca8,cca9_0005,000a,000b,000d,0012,0017,001b,0023,002b,002d,0033,44cd,fe0d,ff01_0403,0804,0401,0503,0805,0501,0806,0601",
    //     http2Fingerprint: "1:65536;2:0;4:6291456;6:262144|15663105|0|m,a,s,p",
    // });
    const session = new CycleTLSSession(cycleTLS, {
        headers: {
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
            "sec-ch-ua": "\"Chromium\";v=\"137\", \"Not:A-Brand\";v=\"24\"",
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": "\"Windows\"",
            "Accept-Language": "zh-CN,zh;q=0.9",
            'Connection': 'keep-alive',
            "Upgrade-Insecure-Requests": "1",
            "Sec-Fetch-Site": "none",
            "Sec-Fetch-Mode": "navigate",
            "Sec-Fetch-User": "?1",
            "Sec-Fetch-Dest": "document"
        },
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",
        disableRedirect: true,
        enableConnectionReuse: true,
        proxy: "http://127.0.0.1:9000",
        ja3: "771,4865-4866-4867-49195-49199-49196-49200-52393-52392-49171-49172-156-157-47-53,65037-10-43-0-13-27-65281-23-18-5-11-17613-45-35-16-51,4588-29-23-24,0",
        ja4r: "t13d1516h2_002f,0035,009c,009d,1301,1302,1303,c013,c014,c02b,c02c,c02f,c030,cca8,cca9_0005,000a,000b,000d,0012,0017,001b,0023,002b,002d,0033,44cd,fe0d,ff01_0403,0804,0401,0503,0805,0501,0806,0601",
        http2Fingerprint: "1:65536;2:0;4:6291456;6:262144|15663105|0|m,a,s,p",
    });

    var preResponse = await session.get(url, {
        // ja3: "771,4865-4866-4867-49195-49199-49196-49200-52393-52392-49171-49172-156-157-47-53,65037-10-43-0-13-27-65281-23-18-5-11-17613-45-35-16-51,4588-29-23-24,0",
        // ja4r: "t13d1516h2_002f,0035,009c,009d,1301,1302,1303,c013,c014,c02b,c02c,c02f,c030,cca8,cca9_0005,000a,000b,000d,0012,0017,001b,0023,002b,002d,0033,44cd,fe0d,ff01_0403,0804,0401,0503,0805,0501,0806,0601",
        // http2Fingerprint: "1:65536;2:0;4:6291456;6:262144|15663105|0|m,a,s,p",
    });
    var htmlText = await preResponse.text();
    var metaMatch = /<meta\s+content=\"(.*?)\"\s+r=\"m\">/.exec(htmlText);
    var metaContent = metaMatch[1];
    metaEles[1].content = metaContent;
    var contents = [...htmlText.matchAll(/<script\s+type=\"text\/javascript\"\s+r=\'m\'>(.*?)<\/script>/g)].map(arr => arr[1]);
    var scriptUrl = "https://www.ouyeel.com" + /<script\s+type=\"text\/javascript\"\s+charset=\"utf-8\"\s+src=\"(.*?)\"/.exec(htmlText)[1];
    var scriptResponse = await axios.get(scriptUrl, {
        headers: {
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Connection": "keep-alive",
            "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
            "Sec-Fetch-Dest": "document",
            "Sec-Fetch-Mode": "navigate",
            "Sec-Fetch-Site": "same-origin",
            "Upgrade-Insecure-Requests": "1",
            // "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
            "sec-ch-ua": "\"Chromium\";v=\"137\", \"Not:A-Brand\";v=\"24\"",
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": "\"Windows\"",
        },
    });
    // var remoteCode = await scriptResponse.text();
    var remoteCode = scriptResponse.data;

    flag = true;
    delete process;
    eval(contents[0] + "\n" + remoteCode);

    flag = false;
    let lastScriptTag = watch({
        nodeType: 1,
        firstChild: watch({}, "last_scripttag_firstChild"),
        nextSibling: null,
        tagName: "SCRIPT",
        getAttribute: getAttribute,
    }, "last_scripttag")

    HTMLBodyElement = watch(function HTMLBodyElement() {
        console.log("HTMLBodyElement constructor args:", arguments);
    }, "HTMLBodyElement");
    HTMLBodyElement.prototype.onmouseenter = null;
    HTMLElement = watch(function HTMLElement() {
        console.log("HTMLElement constructor args:", arguments);
    }, "HTMLElement");
    Object.setPrototypeOf(HTMLBodyElement.prototype, HTMLElement.prototype);

    document.body = watch({
        tagName: "BODY",
        getAttribute: getAttribute,
        firstChild: watch({
            nodeType: 3,
            firstChild: null,
            nextSibling: lastScriptTag,
        }, "body_firstChild"),
        removeChild: removeChild,
        appendChild: appendChild,
        style: watch({
            lineBreak: "",
            textAlignLast: "",
            minWidth: "",
            backgroundBlendMode: "",
        }, "body_style"),
    }, "document_body");
    Object.setPrototypeOf(document.body, HTMLBodyElement.prototype);

    lastScriptTag.parentElement = document.body;
    flag = true;

    eval(contents[1]);

    // MutliableObserve
    dbs.forEach((db, i) => {
        var dbEvent = watch({
            target: watch({
                result: watch({
                    objectStoreNames: watch({
                        length: 0,
                        contains: watch(function contains(field) {
                            console.log("contains args:", arguments)
                            if (field === 'EkcP') {
                                return false;
                            }
                        }, "contains")
                    }, "dbEvent" + i + "_objectStoreNames"),
                    close: watch(function close() {
                        console.log("close args:", arguments)
                    }, "close")
                }, "dbEvent" + i + "_target_result"),
            }, "dbEvent" + i + "_target"),
        }, "dbEvent" + i);
        db.onsuccess(dbEvent);
    })

    // indexDB onsuccess
    var domFileSystem = watch({}, "domFileSystem")
    rfSuccessFunc(domFileSystem);

    new Promise(resolve => {
        // window load / unload
        var loadPromises = [];
        eventObj["load"].forEach(callback => {
            loadPromises.push(new Promise(loadResolve => {
                console.log("window load event trigger");
                flag = false;
                scriptEles = [];
                document.all.length = 4;
                var spanStyle = watch({}, "span_element_style");
                var spanElement = watch({
                    offsetWidth: 1320,
                    offsetHeight: 165,
                    style: spanStyle,
                }, "span_element");
                var _fontFamily = "";
                Object.defineProperty(spanStyle, "fontFamily", {
                    get: function () {
                        return _fontFamily;
                    },
                    set: function (value) {
                        flag = false;
                        _fontFamily = value;
                        if (value in fontMap) {
                            spanElement.offsetWidth = fontMap[value].offsetWidth;
                            spanElement.offsetHeight = fontMap[value].offsetHeight;
                        }
                        flag = true;
                        return value;
                    }
                })
                divElement.children = watch([spanElement], "div_element_children");
                var event = watch({}, "load_event");
                flag = true;
                callback(event);
                loadResolve();
            }))
        });

        var beforeUnloadPromises = [];
        Promise.all(loadPromises).then(() => {
            eventObj["beforeunload"].forEach(callback => {
                beforeUnloadPromises.push(new Promise(beforeUnloadResolve => {
                    console.log("window beforeunload event trigger");
                    var event = watch({}, "beforeunload_event");
                    callback(event);
                    beforeUnloadResolve();
                }))
            })
        })

        var unloadPromises = [];
        Promise.all(beforeUnloadPromises).then(() => {
            eventObj["unload"].forEach(callback => {
                unloadPromises.push(new Promise(unloadResolve => {
                    console.log("window unload event trigger");
                    var event = watch({}, "unload_event");
                    callback(event);
                    unloadResolve();
                }))
            })
        })

        Promise.all([...unloadPromises, ...setTimeoutPromises]).then(() => {
            resolve();
        });
    }).then(async () => {
        var secondReqCookie = {};
        preResponse.headers["Set-Cookie"].forEach(item => {
            var [key, value] = item.split(";")[0].split("=");
            secondReqCookie[key] = value;
        })
        secondReqCookie["T0k1m0u5AfREP"] = cookieObj["T0k1m0u5AfREP"];
        console.log("cookie长度:", secondReqCookie["T0k1m0u5AfREP"].length);
        console.log("cookieObj before second:", cookieObj);
        var tlsCookies = Object.entries(secondReqCookie).map(([key, value]) => ({ [key]: value }))
        // 第二次200的请求

        await session.setCookie("T0k1m0u5AfREP=" + secondReqCookie["T0k1m0u5AfREP"] + "; Path=/", url);
        process = _process;

        var secondResponse = await session.get(url, {
            headers: {
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
                "Accept-Language": "zh-CN,zh;q=0.9",
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "Pragma": "no-cache",
                "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
                "Sec-Fetch-Dest": "document",
                "Sec-Fetch-Mode": "navigate",
                "Sec-Fetch-Site": "same-origin",
                "Upgrade-Insecure-Requests": "1",
                "sec-ch-ua": "\"Chromium\";v=\"137\", \"Not:A-Brand\";v=\"24\"",
                "sec-ch-ua-mobile": "?0",
                "sec-ch-ua-platform": "\"Windows\"",
            },
            disableRedirect: true,
            enableConnectionReuse: true,
        });
        console.log("second status:", secondResponse.status);
        console.log("second headers:", JSON.stringify(secondResponse.headers));
        //
        console.log("[Req3] response.data type:", typeof secondResponse.data);
        console.log("[Req3] response.data length:", secondResponse.data ? secondResponse.data.length : "null/undefined");
        var secondResponseText = await secondResponse.text();
        console.log("secondResponseText length:", secondResponseText.length);

        metaEles = watch([
            watch({}, "meta1"),
            watch({}, "meta2"),
            watch({
                getAttribute,
                parentNode: head,
                content: "<REDACTED_META_CONTENT>"
            }, "meta3"),
        ], "elements_meta");

        var metaMatch = /<meta\s+content=\"(.*?)\"\s+r=\"m\">/.exec(htmlText);
        var metaContent = metaMatch[1];
        metaEles[2].content = metaContent;
        var contents = [...htmlText.matchAll(/<script\s+type=\"text\/javascript\"\s+r=\'m\'>(.*?)<\/script>/g)].map(arr => arr[1]);
        var scriptUrl = "https://www.ouyeel.com" + /<script\s+type=\"text\/javascript\"\s+charset=\"utf-8\"\s+src=\"(.*?)\"/.exec(htmlText)[1];
        var scriptResponse = await axios.get(scriptUrl, {
            headers: {
                "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
            },
        });
        // var remoteCode = await scriptResponse.text();
        var remoteCode = scriptResponse.data;

        delete process;

        document.body = null;
        document.all.length = 6;
        eventObj = {
            "unload": [],
            "load": [],
            "beforeunload": [],
        }
        flag = true;

        gFlag = true;
        eval(contents[0]);
        eval(remoteCode);

        let m = new XMLHttpRequest;
        m.open("GET", "/noauth/data/isLogin", !0);

        await session.setCookie("T0k1m0u5AfREP=" + cookieObj["T0k1m0u5AfREP"] + "; Path=/", url);
        process = _process;
        var isLoginResponse = await session.get("https://www.ouyeel.com" + suffix, {
            headers: {
                "Accept": "application/json, text/plain, */*",
                "Cache-Control": "no-cache",
                "Content-Type": "application/x-www-form-urlencoded",
                "Origin": "https://www.ouyeel.com",
                "Pragma": "no-cache",
                "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
                "Host": "www.ouyeel.com"
            },
            // responseType: 'json',
            // data: new URLSearchParams({
            //     "criteriaJson": "{\"pageSize\":50,\"industryComponent\":null,\"channel\":null,\"productType\":null,\"sort\":null,\"warehouseCode\":null,\"key_search\":null,\"is_central\":null,\"searchField\":null,\"companyCode\":null,\"inquiryCategory\":null,\"inquirySpec\":null,\"provider\":null,\"shopCode\":null,\"packCodes\":null,\"steelFactory\":null,\"resourceIds\":null,\"providerCode\":null,\"jsonParam\":{\"keywordAnalyseResult\":\"{\\\"originalRequest\\\":\\\"SAPH440\\\",\\\"remianText\\\":\\\"\\\",\\\"rsp\\\":[{\\\"extra\\\":\\\"{\\\\\\\"parseType\\\\\\\":\\\\\\\"colume-search\\\\\\\",\\\\\\\"searchField\\\\\\\":\\\\\\\"shopSign\\\\\\\"}\\\",\\\"intent\\\":\\\"zhpt_buyer_search\\\",\\\"originWord\\\":\\\"SAPH440\\\",\\\"slots\\\":[{\\\"type\\\":\\\"[D:shopSign]\\\",\\\"word\\\":\\\"SAPH440\\\"}]}]}\"},\"excludeShowSoldOut\":null,\"pageIndex\":0,\"maxPage\":50}"
            // }),
        });
        delete process;
        console.log("isLogin status: ", isLoginResponse.status);
        var isLoginText = await isLoginResponse.text();
        console.log("isLogin text: ", isLoginText);

        let queryXHR = new XMLHttpRequest;
        queryXHR.open("POST", "/search-ng/commoditySearch/queryCommodityResult", !0);
        process = _process;
        await session.setCookie("T0k1m0u5AfREP=" + cookieObj["T0k1m0u5AfREP"] + "; Path=/", url);
        var queryResponse = await session.post("https://www.ouyeel.com" + suffix, {
            headers: {
                "Accept": "application/json, text/plain, */*",
                "Cache-Control": "no-cache",
                "Content-Type": "application/x-www-form-urlencoded",
                "Origin": "https://www.ouyeel.com",
                "Pragma": "no-cache",
                "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
                "Host": "www.ouyeel.com"
            },
            body: new URLSearchParams({
                "criteriaJson": "{\"pageSize\":50,\"industryComponent\":null,\"channel\":null,\"productType\":null,\"sort\":null,\"warehouseCode\":null,\"key_search\":null,\"is_central\":null,\"searchField\":null,\"companyCode\":null,\"inquiryCategory\":null,\"inquirySpec\":null,\"provider\":null,\"shopCode\":null,\"packCodes\":null,\"steelFactory\":null,\"resourceIds\":null,\"providerCode\":null,\"jsonParam\":{\"keywordAnalyseResult\":\"{\\\"originalRequest\\\":\\\"SAPH440\\\",\\\"remianText\\\":\\\"\\\",\\\"rsp\\\":[{\\\"extra\\\":\\\"{\\\\\\\"parseType\\\\\\\":\\\\\\\"colume-search\\\\\\\",\\\\\\\"searchField\\\\\\\":\\\\\\\"shopSign\\\\\\\"}\\\",\\\"intent\\\":\\\"zhpt_buyer_search\\\",\\\"originWord\\\":\\\"SAPH440\\\",\\\"slots\\\":[{\\\"type\\\":\\\"[D:shopSign]\\\",\\\"word\\\":\\\"SAPH440\\\"}]}]}\"},\"excludeShowSoldOut\":null,\"pageIndex\":0,\"maxPage\":50}"
            })
        });
        var queryText = await queryResponse.text();
        console.log("query text: ", queryText);
        delete process;

        session.close();
    });

    // '<!doctype html><html lang="zh"><head><title>HTTP状态 404 - 未找到</title><style type="text/css">body {font-family:Tahoma,Arial,sans-serif;} h1, h2, h3, b {color:white;background-color:#525D76;} h1 {font-size:22px;} h2 {font-size:16px;} h3 {font-size:14px;} p {font-size:12px;} a {color:black;} .line {height:1px;background-color:#525D76;border:none;}</style></head><body><h1>HTTP状态 404 - 未找到</h1><hr class="line" /><p><b>类型</b> 状态报告</p><p><b>描述</b> 源服务器未能找到目标资源的表示或者是不愿公开一个已经存在的资源表示。</p><hr class="line" /><h3>Apache Tomcat/9.0.58</h3></body></html>'


    // let m = new XMLHttpRequest;
    // baseFlag = true;

    // Promise.allSettled([promise]).then(async ps => {
    //     process = _process;
    //     var firstResponse = await cycleTLS.get("https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50", {
    //         headers: {
    //             "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    //             "Accept-Language": "zh-CN,zh;q=0.9",
    //             "Cache-Control": "no-cache",
    //             "Connection": "keep-alive",
    //             "Pragma": "no-cache",
    //             "Sec-Fetch-Dest": "document",
    //             "Sec-Fetch-Mode": "navigate",
    //             "Sec-Fetch-Site": "none",
    //             "Sec-Fetch-User": "?1",
    //             "Upgrade-Insecure-Requests": "1",
    //             "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
    //             "sec-ch-ua": "\"Chromium\";v=\"134\", \"Not:A-Brand\";v=\"24\", \"Google Chrome\";v=\"134\"",
    //             "sec-ch-ua-mobile": "?0",
    //             "sec-ch-ua-platform": "\"Windows\""
    //         }
    //     });
    //     var firstCookies = firstResponse.headers["Set-Cookie"].map(cookie => {
    //         return cookie.split(";")[0].split("=");
    //     });

    //     var cookieObj = {};
    //     var { suffix, cookieKey, cookieValue } = ps[0].value;
    //     cookieObj[cookieKey] = cookieValue;
    //     var tlsCookies = Object.entries(cookieObj).concat(firstCookies).map(([key, value]) => ({ [key]: value }))
    //     var response = await cycleTLS.post("https://www.ouyeel.com" + suffix, {
    //         headers: {
    //             "Accept": "application/json, text/plain, */*",
    //             "Accept-Language": "zh-CN,zh;q=0.9",
    //             "Cache-Control": "no-cache",
    //             "Connection": "keep-alive",
    //             "Content-Type": "application/x-www-form-urlencoded",
    //             "Origin": "https://www.ouyeel.com",
    //             "Pragma": "no-cache",
    //             "Referer": "https://www.ouyeel.com/steel/search?keySearch=SAPH440&pageIndex=0&pageSize=50",
    //             "Sec-Fetch-Dest": "empty",
    //             "Sec-Fetch-Mode": "cors",
    //             "Sec-Fetch-Site": "same-origin",
    //             "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
    //             "sec-ch-ua": "\"Chromium\";v=\"134\", \"Not:A-Brand\";v=\"24\", \"Google Chrome\";v=\"134\"",
    //             "sec-ch-ua-mobile": "?0",
    //             "sec-ch-ua-platform": "\"Windows\"",
    //             "Host": "www.ouyeel.com"
    //         },
    //         responseType: 'json',
    //         userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36",
    //         cookies: tlsCookies,
    //         data: new URLSearchParams({
    //             "criteriaJson": "{\"pageSize\":50,\"industryComponent\":null,\"channel\":null,\"productType\":null,\"sort\":null,\"warehouseCode\":null,\"key_search\":null,\"is_central\":null,\"searchField\":null,\"companyCode\":null,\"inquiryCategory\":null,\"inquirySpec\":null,\"provider\":null,\"shopCode\":null,\"packCodes\":null,\"steelFactory\":null,\"resourceIds\":null,\"providerCode\":null,\"jsonParam\":{\"keywordAnalyseResult\":\"{\\\"originalRequest\\\":\\\"SAPH440\\\",\\\"remianText\\\":\\\"\\\",\\\"rsp\\\":[{\\\"extra\\\":\\\"{\\\\\\\"parseType\\\\\\\":\\\\\\\"colume-search\\\\\\\",\\\\\\\"searchField\\\\\\\":\\\\\\\"shopSign\\\\\\\"}\\\",\\\"intent\\\":\\\"zhpt_buyer_search\\\",\\\"originWord\\\":\\\"SAPH440\\\",\\\"slots\\\":[{\\\"type\\\":\\\"[D:shopSign]\\\",\\\"word\\\":\\\"SAPH440\\\"}]}]}\"},\"excludeShowSoldOut\":null,\"pageIndex\":0,\"maxPage\":50}"
    //         }),
    //         ja3: "771,4865-4866-4867-49195-49199-49196-49200-52393-52392-49171-49172-156-157-47-53,65037-10-43-0-13-27-65281-23-18-5-11-17613-45-35-16-51,4588-29-23-24,0",
    //         ja4r: "t13d1516h2_002f,0035,009c,009d,1301,1302,1303,c013,c014,c02b,c02c,c02f,c030,cca8,cca9_0005,000a,000b,000d,0012,0017,001b,0023,002b,002d,0033,44cd,fe0d,ff01_0403,0804,0401,0503,0805,0501,0806,0601",
    //         http2Fingerprint: "1:65536;2:0;4:6291456;6:262144|15663105|0|m,a,s,p",
    //     });
    //     console.log(response);
    // })

    // m.open("POST", "/search-ng/commoditySearch/queryCommodityResult", !0);
})();
delete navigator
delete localStorage
delete __filename
delete __dirname

const crypto = require('crypto');

const watch = (function () {
    // 核心映射：确保 Proxy 和 Raw 对象一一对应，且能随时还原
    const proxyToRaw = new WeakMap();
    const rawToProxy = new WeakMap();

    // 堆栈清理函数：抹除 Node.js 和 Proxy 的痕迹
    const cleanStack = (err) => {
        if (!err || !err.stack) return err;
        const lines = err.stack.split('\n');
        // 过滤掉包含 Proxy、createWatcher 或 Node 内部路径的行
        err.stack = lines[0] + '\n' + lines.slice(1)
            .filter(line => !/Proxy\.|createWatcher|node:internal|vm\.js/i.test(line))
            .join('\n');
        return err;
    };

    function createWatcher(obj, name, visited = new WeakMap()) {
        if (obj === null || typeof obj !== 'object' || visited.has(obj)) {
            return obj;
        }

        const handler = {
            get(target, property, receiver) {
                // 1. 深度伪装 toString，防止通过 .toString.call(proxy) 探测
                if (property === 'toString') {
                    return new Proxy(target.toString, {
                        apply: (t, thisArg) => {
                            const actual = proxyToRaw.get(thisArg) || thisArg;
                            return Reflect.apply(t, actual, []);
                        }
                    });
                }

                // 2. 绕过不可配置属性的 Proxy 限制
                const desc = Object.getOwnPropertyDescriptor(target, property);
                if (desc && !desc.configurable && !desc.writable) {
                    return Reflect.get(target, property, target);
                }

                try {
                    let value = Reflect.get(target, property, target);

                    // 3. 函数代理：补环境最核心的部分
                    if (typeof value === 'function') {
                        const proxyFunc = new Proxy(value, {
                            apply(fn, thisArg, args) {
                                // 【关键】自动还原 context，原生方法永远只接触 raw 对象
                                const context = proxyToRaw.get(thisArg) || thisArg;
                                // 【关键】还原参数，如果参数里有 Proxy 也要还原（递归还原）
                                const realArgs = args.map(arg => proxyToRaw.get(arg) || arg);

                                try {
                                    return Reflect.apply(fn, context, realArgs);
                                } catch (err) {
                                    throw cleanStack(err); // 报错堆栈清洗
                                }
                            },
                            get(fnTarget, fnProp) {
                                // 确保函数的 toString 返回 [native code]
                                if (fnProp === 'toString') return () => `function ${String(property)}() { [native code] }`;
                                return Reflect.get(fnTarget, fnProp);
                            }
                        });
                        return proxyFunc;
                    }

                    // 4. 递归代理
                    if (value !== null && typeof value === 'object') {
                        return createWatcher(value, `${name}.${String(property)}`, visited);
                    }

                    // 日志开关：调试时开启，生成 Token 时关闭以防堆栈溢出
                    // console.log(`[GET] ${name}.${String(property)} -> ${value}`);
                    return value;
                } catch (e) {
                    return target[property];
                }
            },

            // 保持原型链纯净，防止 instanceof 探测失败
            getPrototypeOf(target) {
                return Object.getPrototypeOf(target);
            },

            // 防止通过 setPrototypeOf 探测
            setPrototypeOf(target, proto) {
                return Reflect.setPrototypeOf(target, proto);
            }
        };

        const proxy = new Proxy(obj, handler);
        proxyToRaw.set(proxy, obj);
        rawToProxy.set(obj, proxy);
        visited.set(obj, proxy);
        return proxy;
    }

    return createWatcher;
})();

function obj_toString(obj, name) {
    Object.defineProperty(obj, Symbol.toStringTag, {
        value: name,
        configurable: true,
        writable: true,
        enumerable: true
    });
}

Element = function () {
}
Element.prototype = {};

HTMLAllCollection = function () {
}
all = new HTMLAllCollection()
all = watch(all, "document.all")
obj_toString(all, 'HTMLAllCollection')

HTMLScriptElement = function () {
}
HTMLScriptElement.prototype.parentNode = null
script = new HTMLScriptElement()
script = watch(script, "document.createElement('script')")
obj_toString(script, 'HTMLScriptElement')

WebGLBuffer = function () {
}
buffer = new WebGLBuffer()
buffer = watch(buffer, "document.createElement('canvas').getContext('webgl').createBuffer(undefined)")
obj_toString(buffer, 'WebGLBuffer')

WebGLProgram = function () {
}
program = new WebGLProgram()
program = watch(program, "document.createElement('canvas').getContext('webgl').createProgram(undefined,undefined)")
obj_toString(program, 'WebGLProgram')

WebGLShader = function () {
}
shader = new WebGLShader()
shader = watch(shader, "document.createElement('canvas').getContext('webgl').createShader(35633,undefined)")
obj_toString(shader, 'WebGLShader')

WebGLRenderingContext = function () {
}
WebGLRenderingContext.prototype.ARRAY_BUFFER = 34962
WebGLRenderingContext.prototype.STATIC_DRAW = 35044
WebGLRenderingContext.prototype.VERTEX_SHADER = 35633
Object.defineProperty(WebGLRenderingContext.prototype, "createBuffer", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createBuffer(x) {
        // console.log("document.createElement('canvas').getContext('webgl').createBuffer(" + x + ")")
        if (x === undefined) {
            return buffer
        }
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "useProgram", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function useProgram(x) {
        // console.log("document.createElement('canvas').getContext('webgl').useProgram(" + x + ")")
        if (x === undefined) {
            return undefined
        }
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "linkProgram", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function linkProgram(x) {
        // console.log("document.createElement('canvas').getContext('webgl').linkProgram(" + x + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "attachShader", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function attachShader(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').attachShader(" + x + y + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "bindBuffer", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function bindBuffer(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').bindBuffer(" + x + ", " + y + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "bufferData", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function bufferData(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').bufferData(" + x + ", " + y + ")")
        return undefined
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "createProgram", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createProgram(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').createProgram(" + x + ", " + y + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "shaderSource", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function shaderSource(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').shaderSource(" + x + ", " + y + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "createShader", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createShader(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').createShader(" + x + ", " + y + ")")
        if (x === undefined && y === undefined) {
            return program
        }
        if (x === 35633 && y === undefined) {
            return shader
        }
        if (x === undefined && y === undefined) {
            return null
        }
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "getAttribLocation", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getAttribLocation(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').getAttribLocation(" + x + ", " + y + ")")
    }
})
Object.defineProperty(WebGLRenderingContext.prototype, "compileShader", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function compileShader(x, y) {
        // console.log("document.createElement('canvas').getContext('webgl').compileShader(" + x + ", " + y + ")")
        if (x === undefined && y === undefined) {
            return program
        }
        if (x === 35633 && y === undefined) {
            return shader
        }
    }
})
webgl = new WebGLRenderingContext()
webgl = watch(webgl, "document.createElement('canvas').getContext('webgl')")
obj_toString(webgl, 'WebGLRenderingContext')

CanvasRenderingContext2D = function () {
}
Object.defineProperty(CanvasRenderingContext2D.prototype, "fillRect", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function fillRect(x, y, width, height) {
        // console.log("document.createElement('canvas').getContext('2d').fillRect(" + x + ", " + y + ", " + width + ", " + height + ")")
        if (x === 30 && y === 10 && width === 200 && height === 100) {
            return undefined
        }
    }
})
Object.defineProperty(CanvasRenderingContext2D.prototype, "stroke", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function stroke(x, y, width) {
        // console.log("document.createElement('canvas').getContext('2d').stroke(" + x + ", " + y + ", " + width + ")")
    }
})
Object.defineProperty(CanvasRenderingContext2D.prototype, "fillText", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function fillText(x, y, width) {
        // console.log("document.createElement('canvas').getContext('2d').fillText(" + x + ", " + y + ", " + width + ")")
        if (x === "PR flacks quiz gym: TV DJ box when? ☠" && y === 15 && width === 60) {
            return undefined
        }
        if (x === "No骗" && y === 40 && width === 80) {
            return undefined
        }
    }
})
Object.defineProperty(CanvasRenderingContext2D.prototype, "arc", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function arc(x, y, width, height, z) {
        // console.log("document.createElement('canvas').getContext('2d').arc(" + x + ", " + y + ", " + width + ", " + height + ", " + z + ")")
        if (x === 50 && y === 50 && width === 20 && height === 0 && z === 3.141592653589793) {
            return undefined
        }
    }
})
c_d = new CanvasRenderingContext2D()
c_d = watch(c_d, "document.createElement('canvas').getContext('2d')")
obj_toString(c_d, 'CanvasRenderingContext2D')

HTMLCanvasElement = function () {
}
Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getContext(type) {
        // console.log("document.createElement('canvas').getContext('" + type + "')")
        if (type === '2d') {
            return c_d
        }
        if (type === 'webgl') {
            return webgl
        }
    }
})
Object.defineProperty(HTMLCanvasElement.prototype, "toDataURL", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function toDataURL(type) {
        // console.log("document.createElement('canvas').toDataURL('" + type + "')")
        if (type === 'undefined') {
            return "'data:image/png;base64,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'"
        }
    }
})
canvas = new HTMLCanvasElement()
canvas = watch(canvas, "document.createElement('canvas')")
obj_toString(canvas, 'HTMLCanvasElement')

HTMLHeadElement = function () {
}
HTMLHeadElement.prototype.childElementCount = 52
Object.defineProperty(HTMLHeadElement.prototype, "appendChild", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function appendChild(x) {
        // console.log("document.getElementsByTagName('head')[0].appendChild(" + x + ")")
    }
})
head = new HTMLHeadElement()
head = watch(head, "document.getElementsByTagName('head')[0]")
obj_toString(head, 'HTMLHeadElement')

HTMLCollection = function () {
}
HTMLCollection.prototype[0] = head
head_ = new HTMLCollection()
head_ = watch(head_, "document.getElementsByTagName('head')")
obj_toString(head_, 'HTMLCollection')

HTMLHtmlElement = function () {
}
documentElement = new HTMLHtmlElement()
documentElement = watch(documentElement, "document.documentElement")
obj_toString(documentElement, 'HTMLHtmlElement')

HTMLBodyElement = function () {
}
HTMLBodyElement.prototype.childElementCount = 17
body = new HTMLBodyElement()
body = watch(body, "document.body")
obj_toString(body, 'HTMLBodyElement')

HTMLDocument = function () {
}
HTMLDocument.prototype.documentElement = documentElement
HTMLDocument.prototype.body = body
HTMLDocument.prototype.head = head
HTMLDocument.prototype.all = all
HTMLDocument.prototype.referrer = 'https://passport.jd.com/'
HTMLDocument.prototype.cookie = "<REDACTED_COOKIE>"
Object.defineProperty(HTMLDocument.prototype, "createElement", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createElement(tagName) {
        // console.log("document.createElement('" + tagName + "')")
        if (tagName === 'script') {
            return script
        }
        if (tagName === 'canvas') {
            return canvas
        }
    }
})
Object.defineProperty(HTMLDocument.prototype, "getElementsByTagName", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getElementsByTagName(tagName) {
        // console.log("document.getElementsByTagName('" + tagName + "')")
        if (tagName === 'head') {
            return head_
        }
    }
})
Object.defineProperty(HTMLDocument.prototype, "createEvent", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createEvent(tagName) {
        // console.log("document.createEvent('" + tagName + "')")
    }
})
document = new HTMLDocument()
document = watch(document, "document")
obj_toString(document, 'HTMLDocument')


Navigator = function () {
}
Navigator.prototype = {
    "appCodeName": "Mozilla",
    "appName": "Netscape",
    "appVersion": "5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36",
    "bluetooth": {},
    "clipboard": {
        "onclipboardchange": null
    },
    "connection": {
        "onchange": null,
        "effectiveType": "3g",
        "rtt": 400,
        "downlink": 1.45,
        "saveData": false
    },
    "cookieEnabled": true,
    "credentials": {},
    "deviceMemory": 8,
    "devicePosture": {
        "type": "continuous",
        "onchange": null
    },
    "geolocation": {},
    "gpu": {
        "wgslLanguageFeatures": {}
    },
    "hardwareConcurrency": 8,
    "hid": {
        "onconnect": null,
        "ondisconnect": null
    },
    "ink": {},
    "keyboard": {},
    "language": "zh-CN",
    "languages": ["zh-CN", "zh"],
    "locks": {},
    "login": {},
    "managed": {
        "onmanagedconfigurationchange": null
    },
    "maxTouchPoints": 1,
    "mediaCapabilities": {},
    "mediaDevices": {
        "ondevicechange": null
    },
    "mediaSession": {
        "metadata": null,
        "playbackState": "none"
    },
    "mimeTypes": {
        "0": {
            "type": "application/pdf",
            "suffixes": "pdf",
            "description": "Portable Document Format",
            "enabledPlugin": "Plugin"
        },
        "1": {
            "type": "text/pdf",
            "suffixes": "pdf",
            "description": "Portable Document Format",
            "enabledPlugin": "Plugin"
        },
        "application/pdf": {
            "type": "application/pdf",
            "suffixes": "pdf",
            "description": "Portable Document Format",
            "enabledPlugin": "Plugin"
        },
        "text/pdf": {
            "type": "text/pdf",
            "suffixes": "pdf",
            "description": "Portable Document Format",
            "enabledPlugin": "Plugin"
        },
        "length": 2
    },
    "onLine": true,
    "pdfViewerEnabled": true,
    "permissions": {},
    "platform": "MacIntel",
    "plugins": {
        "0": {
            "name": "PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "1": {
            "name": "Chrome PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "2": {
            "name": "Chromium PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "3": {
            "name": "Microsoft Edge PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "4": {
            "name": "WebKit built-in PDF",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "PDF Viewer": {
            "name": "PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "Chrome PDF Viewer": {
            "name": "Chrome PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "Chromium PDF Viewer": {
            "name": "Chromium PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "Microsoft Edge PDF Viewer": {
            "name": "Microsoft Edge PDF Viewer",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "WebKit built-in PDF": {
            "name": "WebKit built-in PDF",
            "filename": "internal-pdf-viewer",
            "description": "Portable Document Format"
        },
        "length": 5
    },
    "presentation": {
        "defaultRequest": null,
        "receiver": null
    },
    "product": "Gecko",
    "productSub": "20030107",
    "protectedAudience": {},
    "scheduling": {},
    "serial": {
        "onconnect": null,
        "ondisconnect": null
    },
    "serviceWorker": {
        "controller": null,
        "ready": "Promise",
        "oncontrollerchange": null,
        "onmessage": null,
        "onmessageerror": null
    },
    "storage": {},
    "storageBuckets": {},
    "usb": {
        "onconnect": null,
        "ondisconnect": null
    },
    "userActivation": {
        "hasBeenActive": false,
        "isActive": false
    },
    "userAgent": "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36",
    "userAgentData": {
        "brands": [],
        "mobile": true,
        "platform": "Android"
    },
    "vendor": "Google Inc.",
    "virtualKeyboard": {
        "boundingRect": "DOMRect",
        "overlaysContent": false,
        "ongeometrychange": null
    },
    "wakeLock": {},
    "webkitPersistentStorage": {},
    "webkitTemporaryStorage": {},
    "windowControlsOverlay": {
        "visible": false,
        "ongeometrychange": null
    },
    "xr": {
        "ondevicechange": null
    },
    "webdriver": false,
}
Object.defineProperty(Navigator.prototype, "hasOwnProperty", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: function hasOwnProperty(key) {
        // console.log("navigator.hasOwnProperty('" + key + "')")
        if (key === 'webdriver') {
            return false
        }
    }
})
navigator = new Navigator()
navigator = watch(navigator, 'navigator')
obj_toString(navigator, 'Navigator')

Storage = function () {
}
Storage.prototype = {
    "cfjrrval": "cw:yes~cfp:data:image/png;base64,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",
    "timejrrwg": "1773486485520",
    "dra_union_device": "38a2707f-be41-40da-ab9f-5d2a3d9824de",
    "JDst_rac_nfd": "{\"v\":10,\"t\":1773571903447,\"e\":31536000}",
    "hf_time": "1773589907288",
    "__we_m_gl__": "ZnAlM0FmNjQwNTBkOGQ2Mjc2MzZiYzgwMmFmMTJmMjY2NWI5OX52ZW5kb3IlM0FXZWJLaXR+dmVyc2lvbiUzQVdlYkdMJTIwMS4wJTIwKE9wZW5HTCUyMEVTJTIwMi4wJTIwQ2hyb21pdW0pfnVubWFza2VkJTIwdmVuZG9yJTNBR29vZ2xlJTIwSW5jLiUyMChBcHBsZSl+dW5tYXNrZWQlMjByZW5kZXJlciUzQUFOR0xFJTIwKEFwcGxlJTJDJTIwQU5HTEUlMjBNZXRhbCUyMFJlbmRlcmVyJTNBJTIwQXBwbGUlMjBNMiUyQyUyMFVuc3BlY2lmaWVkJTIwVmVyc2lvbik=",
    "WQ_gather_cv1": "{\"v\":\"af7c21fe564a8cf177fcc77ce8847eb0\",\"t\":1773571903181,\"e\":31536000}",
"3AB9D23F7A4B3CSS": "<REDACTED>",
"3AB9D23F7A4B3C9B": "<REDACTED>",
    "cfvalmdjrr": "fbbb41fa08455cbdfa752eae6dc5a1f5",
    "CA1AN5BV0CA8DS2EPC": "377c526ae02bee160f39d67b6f6aa670",
    "__disp_m_gr__": "0",
    "jrrwebglv": "data:image/png;base64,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§extensions:ANGLE_instanced_arrays;EXT_blend_minmax;EXT_clip_control;EXT_color_buffer_half_float;EXT_depth_clamp;EXT_disjoint_timer_query;EXT_float_blend;EXT_frag_depth;EXT_polygon_offset_clamp;EXT_shader_texture_lod;EXT_texture_compression_bptc;EXT_texture_compression_rgtc;EXT_texture_filter_anisotropic;EXT_texture_mirror_clamp_to_edge;EXT_sRGB;KHR_parallel_shader_compile;OES_element_index_uint;OES_fbo_render_mipmap;OES_standard_derivatives;OES_texture_float;OES_texture_float_linear;OES_texture_half_float;OES_texture_half_float_linear;OES_vertex_array_object;WEBGL_blend_func_extended;WEBGL_color_buffer_float;WEBGL_compressed_texture_astc;WEBGL_compressed_texture_etc;WEBGL_compressed_texture_etc1;WEBGL_compressed_texture_pvrtc;WEBGL_compressed_texture_s3tc;WEBGL_compressed_texture_s3tc_srgb;WEBGL_debug_renderer_info;WEBGL_debug_shaders;WEBGL_depth_texture;WEBGL_draw_buffers;WEBGL_lose_context;WEBGL_multi_draw;WEBGL_polygon_mode§w1[1, 1]§w2[1, 511]§w38§w4yes§w58§w624§w78§w816§w932§w1016384§w111024§w1216384§w1316§w1416384§w1530§w1616§w1716§w181024§w19[16384, 16384]§w208§w21WebKit WebGL§w22WebGL GLSL ES 1.0 (OpenGL ES GLSL ES 1.0 Chromium)§w230§w24WebKit§w25WebGL 1.0 (OpenGL ES 2.0 Chromium)§wuv:Google Inc. (Apple)§wur:ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)§w2623§w27127§w28127§w2923§w30127§w31127§w3223§w33127§w34127§w3523§w36127§w37127§w3823§w39127§w40127§w4123§w42127§w43127§w440§w4531§w4630§w470§w4831§w4930§w500§w5131§w5230§w530§w5431§w5530§w560§w5731§w5830§w590§w6031§w6130",
    "WQ_dy1_vk": "{\"5.2\":{\"73806\":{\"e\":31536000,\"v\":\"wmit3z69a6hdj6h1\",\"t\":1767456829015},\"f06cc\":{\"e\":31536000,\"v\":\"zamwgt9m6t00twh2\",\"t\":1767456829243},\"fb5df\":{\"e\":31536000,\"v\":\"i99atw3gmtqt6060\",\"t\":1767456829470},\"f3rdv\":{\"e\":31536000,\"v\":\"t6ma3ttigq0hh0j4\",\"t\":1771561429101}},\"5.3\":{\"73806\":{\"e\":31536000,\"v\":\"5pp7vimyn5n5eej8\",\"t\":1772462601190},\"f06cc\":{\"e\":31536000,\"v\":\"jbizzj5ea1iizbz5\",\"t\":1772462601295},\"fb5df\":{\"e\":31536000,\"v\":\"2bbei5zne255eb29\",\"t\":1772462601366}}}",
    "JDst_rac_last_update": "{\"v\":1773571903171}",
    "WQ_gather_wgl1": "{\"v\":\"c6df6a966cb6ec3d07a612e3be3c6752\",\"t\":1773571903181,\"e\":31536000}",
    "aria": "{\"runtime\":{\"appid\":\"bfeaebea192374ec1f220455f8d5f952\",\"settings\":{\"canRead\":true}},\"road\":\"https://static.360buyimg.com/item/assets/oldman/wza1/\"}",
    "__we_m_ft__": "QW5kYWxlJTIwTW9ubyUyQ0FyaWFsJTJDQXJpYWwlMjBCbGFjayUyQ0FyaWFsJTIwSGVicmV3JTJDQXJpYWwlMjBOYXJyb3clMkNBcmlhbCUyMFJvdW5kZWQlMjBNVCUyMEJvbGQlMkNBcmlhbCUyMFVuaWNvZGUlMjBNUyUyQ0NvbWljJTIwU2FucyUyME1TJTJDQ291cmllciUyQ0NvdXJpZXIlMjBOZXclMkNHZW5ldmElMkNHZW9yZ2lhJTJDSGVsdmV0aWNhJTJDSGVsdmV0aWNhJTIwTmV1ZSUyQ0xVQ0lEQSUyMEdSQU5ERSUyQ01pY3Jvc29mdCUyMFNhbnMlMjBTZXJpZiUyQ01vbmFjbyUyQ1BhbGF0aW5vJTJDVGFob21hJTJDVGltZXMlMkNUaW1lcyUyME5ldyUyMFJvbWFuJTJDVHJlYnVjaGV0JTIwTVMlMkNWZXJkYW5hJTJDV2luZ2RpbmdzJTJDV2luZ2RpbmdzJTIwMiUyQ1dpbmdkaW5ncyUyMDM=",
    "timecfjrr": "1773486485513",
    "__we_m_cv__": "Y2FudmFzJTIwd2luZGluZyUzQXllc35jYW52YXMlMjBmcCUzQTdhOWVjZDBmZDcyMmExNmUyM2VhNDc0YTJiMjM0OWE3",
    "__we_m_ftk__": "NGVmOWJlNjhkZGVjYTRiNmNmY2JiMmU5OTMxNDdjMjE=",
    "areaId": "\"16\"",
    "JDst_behavior_report_flag": "{}",
    "iaeyelrx": "1773486484382",
    "PCA9D23F7A4B3CSS": "8a1d7abda25dd76babb34e8873d9f8b0",
"shshshfpb": "<REDACTED>",
    "JDst_behavior_flag": "[{\"t\":1773572007093,\"e\":3600,\"v\":\"Fq\"}]",
    "webglvmdjrr": "05916a9d2dd751cbe6358b0c9bcf12a4",
    "keyword": "零食",
"shshshfpx": "<REDACTED>",
"shshshfpa": "<REDACTED>",
    "PCTSD23F7A4B3CSS": "1773572646350",
    "WQ_dy1_tk_algo": "{\"jbizzj5ea1iizbz5\":{\"f06cc\":{\"v\":\"N5i3R5jxjEaAfoe0SIKGSImHSVn6dlycOn2CXIS6PFilNWSAS0CkOnmANl_iSEq0ZV2hdoSxT1_JQUL_XmC6U2v2Q1ioaVOKXmCya4KCYnm_SFf7RGaBNWmValmmQ325VGW-jJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZP1Z1OaZkD7WWKIPGTEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481622}},\"2bbei5zne255eb29\":{\"fb5df\":{\"v\":\"N5i3R5jxjEaAfoe0dYX7TImJSVj6dlyFYWmVRkiKekekeUmjgWqSfXW_WImGb3SYSIaTRWaAOEO1WH-zf1j_gUm0U2S5YoW_Y1n1e3aKYX28SEW5gWf1Qkq6XFmdQ0CqY3KijJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZO9WoWlPIKKNmb1OIrEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481632}},\"5pp7vimyn5n5eej8\":{\"73806\":{\"v\":\"N5i3R5jxjEaAfoe0TIT4SYmIflf6dlycY0i6SULzaEKCa1adXkSZOGKaf3b3Y36gbUeJPIeTfl33RYq2VEO4a4OJREWBYnD6ZGOoVlSaPUK3Z3HzfkG-PXuifHeSf1e3gXCdjJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZP7eYWCQna0f1yKWVLEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481713}}}"
}
Object.defineProperty(Storage.prototype, "getItem", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: function getItem(key) {
        // console.log("localStorage.getItem('" + key + "')")
        if (key === "WQ_dy1_vk") {
            return "{\"5.2\":{\"73806\":{\"e\":31536000,\"v\":\"wmit3z69a6hdj6h1\",\"t\":1767456829015},\"f06cc\":{\"e\":31536000,\"v\":\"zamwgt9m6t00twh2\",\"t\":1767456829243},\"fb5df\":{\"e\":31536000,\"v\":\"i99atw3gmtqt6060\",\"t\":1767456829470},\"f3rdv\":{\"e\":31536000,\"v\":\"t6ma3ttigq0hh0j4\",\"t\":1771561429101}},\"5.3\":{\"73806\":{\"e\":31536000,\"v\":\"5pp7vimyn5n5eej8\",\"t\":1772462601190},\"f06cc\":{\"e\":31536000,\"v\":\"jbizzj5ea1iizbz5\",\"t\":1772462601295},\"fb5df\":{\"e\":31536000,\"v\":\"2bbei5zne255eb29\",\"t\":1772462601366}}}"
        }
        if (key === "WQ_dy1_tk_algo") {
            return "{\"jbizzj5ea1iizbz5\":{\"f06cc\":{\"v\":\"N5i3R5jxjEaAfoe0SIKGSImHSVn6dlycOn2CXIS6PFilNWSAS0CkOnmANl_iSEq0ZV2hdoSxT1_JQUL_XmC6U2v2Q1ioaVOKXmCya4KCYnm_SFf7RGaBNWmValmmQ325VGW-jJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZP1Z1OaZkD7WWKIPGTEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481622}},\"2bbei5zne255eb29\":{\"fb5df\":{\"v\":\"N5i3R5jxjEaAfoe0dYX7TImJSVj6dlyFYWmVRkiKekekeUmjgWqSfXW_WImGb3SYSIaTRWaAOEO1WH-zf1j_gUm0U2S5YoW_Y1n1e3aKYX28SEW5gWf1Qkq6XFmdQ0CqY3KijJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZO9WoWlPIKKNmb1OIrEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481632}},\"5pp7vimyn5n5eej8\":{\"73806\":{\"v\":\"N5i3R5jxjEaAfoe0TIT4SYmIflf6dlycY0i6SULzaEKCa1adXkSZOGKaf3b3Y36gbUeJPIeTfl33RYq2VEO4a4OJREWBYnD6ZGOoVlSaPUK3Z3HzfkG-PXuifHeSf1e3gXCdjJ7JTV6EQ5jxjFS2QFe3RVu9jkaGP0bDOl--SEr-Okf-TVH-TV6EQ5GwOFm5jkiHcZP7eYWCQna0f1yKWVLEd0SKPJq4OkjuUpiPjJyIQ1yITUbDOl-CgFe8QFeKOpKFPpH9T1u9T1m3hka4hZyIQ1yITUbDTVHCgFe8QFeKOpK5SpHwPFW3OUi9jlm-S1v9X3KqfIX1hke3PJHwMZiu\",\"e\":86400,\"t\":1773486481713}}}"
        }
        if (key === "JDst_behavior_flag") {
            return '[{"t":1773572007093,"e":3600,"v":"Fq"}]'
        }
        if (key === "WQ_gather_cv1") {
            return "{\"v\":\"af7c21fe564a8cf177fcc77ce8847eb0\",\"t\":1773571903181,\"e\":31536000}"
        }
        if (key === "WQ_gather_wgl1") {
            return "{\"v\":\"c6df6a966cb6ec3d07a612e3be3c6752\",\"t\":1773571903181,\"e\":31536000}"
        }
    }
})
Object.defineProperty(Storage.prototype, "setItem", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: function setItem(key, value) {
        // console.log("localStorage.setItem('" + key + value + "')")
    }
})
localStorage = new Storage()
localStorage = watch(localStorage, 'localStorage')
obj_toString(localStorage, 'Storage')

Screen = function () {
}
Screen.prototype = {
    availHeight: 312,
    availWidth: 1674,
    colorDepth: 30,
    height: 312,
    orientation: {
        angle: 90,
        type: "landscape-primary"
    },
    pixelDepth: 30,
    width: 1674,
    Intl: undefined
};
screen = new Screen()
obj_toString(screen, 'Screen')


window = self = top = this
Window = function () {
}
Window.prototype.document = document
Window.prototype.crypto = {}
Window.prototype.outerHeight = 312
Window.prototype.outerWidth = 1674
Window.prototype.devicePixelRatio = 2
Window.prototype.navigator = navigator
Window.prototype.screen = screen
Window.prototype.localStorage = localStorage
Window.prototype.rawWindow = undefined
Window.prototype.callPhantom = undefined
Window.prototype._phantom = undefined
Window.prototype.Cypress = undefined
Window.prototype.chrome = {
    "app": {
        "isInstalled": false,
        "InstallState": {
            "DISABLED": "disabled",
            "INSTALLED": "installed",
            "NOT_INSTALLED": "not_installed"
        },
        "RunningState": {
            "CANNOT_RUN": "cannot_run",
            "READY_TO_RUN": "ready_to_run",
            "RUNNING": "running"
        }
    }
}
Object.defineProperty(Window.prototype, "XMLHttpRequest", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: function XMLHttpRequest(args) {
        // console.log("window.XMLHttpRequest('" + args + "')")
        if (args === undefined) {
            return undefined
        }
    }
})
Object.setPrototypeOf(window, Window.prototype)
window = watch(window, 'window')
obj_toString(window, 'Window')


require("./source.js")

paramsH5sign = {
    appid: 'search-pc-java',
    functionId: 'pc_search_searchWare',
    client: 'pc',
    clientVersion: '1.0.0',
    t: new Date().getTime(),
}
params = {
    "enc": "utf-8",
    "pvid": "328df1733ea247f9a3f00c46e22e84b6",
    "area": "16_1317_1322_22767",
    "page": 1,
    "mode": null,
    "concise": false,
    "new_interval": true,
    "s": 1
}
paramsH5sign["body"] = crypto.createHash('sha256').update(JSON.stringify(params)).digest('hex');
window.PSign = new window.ParamsSign({
    appId: 'f06cc',
    preRequest: false,
    onSign: (res) => {
        // 签名可用率监控，业务方自行上报
        if (res.code != 0) {
            try {
                window.dra &&
                window.dra.sendCustomEvent &&
                window.dra.sendCustomEvent({
                    name: 'main_search',
                    metrics: {
                        error_code: '751',
                        error_type_txt: '接口加密失败onSign非0',
                    },
                    context: {
                        error_code: res.code,
                    },
                })
            } catch (error) {
                console.log(error)
            }
        }
    },
    onRequestTokenRemotely: (res) => {
        // 算法接口可用率监控，业务方自行上报
        if (res.code != 200) {
            try {
                window.dra &&
                window.dra.sendCustomEvent &&
                window.dra.sendCustomEvent({
                    name: 'main_search',
                    metrics: {
                        error_code: '751',
                        error_type_txt: '接口加密失败onRequestTokenRemotely',
                    },
                    context: {
                        error_msg: res && res.message ? res.message : '接口加密失败',
                    },
                })
            } catch (error) {
                console.log(error)
            }
        }
    },
})
res = window.PSign.sign(paramsH5sign)
console.log(res)

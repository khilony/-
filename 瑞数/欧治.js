var __filename = undefined;
var __dirname = undefined;


// function watch(obj, name, visited = new WeakSet()) {
//     if (obj === null || typeof obj !== 'object' || visited.has(obj)) {
//         return obj;
//     }
//
//     visited.add(obj);
//
//     return new Proxy(obj, {
//         get: function (target, property, receiver) {
//             try {
//                 // 【关键修复 1】解决私有成员访问问题
//                 // 对于 navigator 等内置对象，必须将 receiver 指向 target 本身，而不是 Proxy
//                 // 否则读取 userAgent 等受保护属性时会报 TypeError
//                 let value;
//                 try {
//                     value = Reflect.get(target, property, target); // 注意这里传的是 target
//                 } catch (e) {
//                     // 如果某些属性必须用正确的 receiver，则退回到默认
//                     value = Reflect.get(target, property, receiver);
//                 }
//
//                 if (typeof property === 'symbol' || property === 'constructor' || property === '__proto__') {
//                     return value;
//                 }
//
//                 // 【关键修复 2】函数绑定绑定
//                 // 如果取出来的是函数（如 navigator.getBattery），必须将其 this 绑定回原对象
//                 if (typeof value === 'function') {
//                     console.log(`对象 => ${name}, 读取函数属性: ${String(property)}`);
//                     return value.bind(target);
//                 }
//
//                 // 深度监听嵌套对象
//                 if (typeof value === 'object' && value !== null) {
//                     const nestedName = `${name}.${String(property)}`;
//                     return watch(value, nestedName, visited);
//                 }
//
//                 console.log(`对象 => ${name}, 读取属性: ${String(property)}, 值为: ${value}, 类型为: ${typeof value}`);
//
//                 // 原型链检测逻辑 (保持不变)
//                 if (!Object.prototype.hasOwnProperty.call(target, property)) {
//                     let current = Object.getPrototypeOf(target);
//                     while (current && current !== Object.prototype) {
//                         if (Object.prototype.hasOwnProperty.call(current, property)) {
//                             console.log(`原型链检测: true (对象: ${name}, 属性: ${property})`);
//                             break;
//                         }
//                         current = Object.getPrototypeOf(current);
//                     }
//                 }
//
//                 // 描述符检测 (保持不变)
//                 const descriptor = Object.getOwnPropertyDescriptor(target, property);
//                 if (descriptor) {
//                     if (descriptor.get || descriptor.set) console.log(`特殊检测: Getter/Setter (${name}.${String(property)})`);
//                     if (!descriptor.writable && !descriptor.get) console.log(`特殊检测: 只读 (${name}.${String(property)})`);
//                     if (!descriptor.configurable) console.log(`特殊检测: 不可配置 (${name}.${String(property)})`);
//                 }
//
//                 return value;
//             } catch (e) {
//                 console.error(`Error in get trap for ${name}.${String(property)}:`, e);
//                 return Reflect.get(target, property, receiver);
//             }
//         },
//         // 其他 trap (set, has, ownKeys 等) 保持原样即可
//         set: (target, property, newValue, receiver) => {
//             console.log(`对象 => ${name}, 设置属性: ${String(property)}`);
//             return Reflect.set(target, property, newValue, target); // 建议也改为 target
//         },
//         has: (target, property) => {
//             console.log(`对象 => ${name}, in 检测: ${String(property)}`);
//             return Reflect.has(target, property);
//         },
//         ownKeys: (target) => {
//             console.log(`对象 => ${name}, 获取所有键`);
//             return Reflect.ownKeys(target);
//         }
//     });
// }

function obj_toString(obj, name) {
    Object.defineProperty(obj, Symbol.toStringTag, {
        value: name,
        configurable: true,
        writable: true,
        enumerable: true
    });
}

setTimeout = function () {
}
setInterval = function () {
}
content = 占位符1

Navigator = function () {
}
Navigator.prototype = {
    "appCodeName": "Mozilla",
    "appName": "Netscape",
    "appVersion": "5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36",
    "webdriver": false,
    "userAgent": "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36"
}
Navigator.prototype.battery = undefined
Object.defineProperty(Navigator.prototype, "getBattery", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getBattery() {
        console.log("navigator.getBattery")
    }
})
clientInformation = new Navigator()
// clientInformation = watch(clientInformation, "window.clientInformation")
obj_toString(clientInformation, "Navigator")

IDBOpenDBRequest = function () {
}
EkcP = new IDBOpenDBRequest()
// EkcP = watch(EkcP, "window.indexedDB.open('EkcP')")
obj_toString(EkcP, "IDBOpenDBRequest")

IDBFactory = function () {
}
Object.defineProperty(IDBFactory.prototype, "open", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function open(name) {
        console.log("indexedDB.open('" + name + "')")
        if (name === "EkcP") {
            return EkcP
        }
    }
})
indexedDB = new IDBFactory()
// indexedDB = watch(indexedDB, "window.indexedDB")
obj_toString(indexedDB, "IDBFactory")

Window = function () {
}
XMLHttpRequest = function () {
};
var req_param;

XMLHttpRequest.prototype.open = function (method, url, args) {
    console.info(arguments)
    req_param = arguments[1]
    return {}
};
Window.prototype.XMLHttpRequest = XMLHttpRequest
Window.prototype.attachEvent = undefined
Window.prototype.name = "&$_YWTU=<REDACTED>&$_YVTX=WsE&vdFm="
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
Window.prototype.katalonSendMessage = undefined
Window.prototype.MSPointerEvent = undefined
Window.prototype.katalonRunScript = undefined
Window.prototype.safari = undefined
Window.prototype._phantom = undefined
Window.prototype.ActiveXObject = undefined
Window.prototype.execScript = undefined
Window.prototype.orientation = 90
Window.prototype.indexedDB = indexedDB
Window.prototype.clientInformation = clientInformation
Object.defineProperty(Window.prototype, "addEventListener", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function addEventListener(type) {
        console.log("window.addEventListener('" + type + ")")
        if (type === "driver-evaluate") {
            return ""
        }
        if (type === "selenium-evaluate") {
            return ""
        }
        if (type === "webdriver-evaluate") {
            return ""
        }
    }
})
Object.defineProperty(Window.prototype, "MutationObserver", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function MutationObserver(type) {
        console.log("window.MutationObserver('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "getFrameLocation", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getFrameLocation(type) {
        console.log("window.getFrameLocation('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "PointerEvent", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function PointerEvent(type) {
        console.log("window.PointerEvent('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "webkitRequestFileSystem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function webkitRequestFileSystem(type) {
        console.log("window.webkitRequestFileSystem('" + type + "')")
    }
})
Object.defineProperty(Window.prototype, "HTMLAnchorElement", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function HTMLAnchorElement(type) {
        console.log("window.HTMLAnchorElement('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "open", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function open(type) {
        console.log("window.open('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "eval", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function eval(type) {
        console.log("window.eval('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "Number", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function Number(type) {
        console.log("window.Number('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "decodeURIComponent", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function decodeURIComponent(type) {
        console.log("window.decodeURIComponent('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "isFinite", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function isFinite(type) {
        console.log("window.isFinite('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "RegExp", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function RegExp(type) {
        console.log("window.RegExp('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "clearInterval", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function clearInterval(type) {
        console.log("window.clearInterval('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "DOMParser", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function DOMParser(type) {
        console.log("window.DOMParser('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "parseFloat", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function parseFloat(type) {
        console.log("window.parseFloat('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "unescape", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function unescape(type) {
        console.log("window.unescape('" + type + ")")
    }
})
Object.defineProperty(Window.prototype, "isNaN", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function isNaN(type) {
        console.log("window.isNaN('" + type + ")")
    }
})
window = top = self = globalThis;
Object.setPrototypeOf(window, Window.prototype)
// window = watch(window, "window")
obj_toString(window, "Window")

HTMLCollection = function () {
}
i = new HTMLCollection()
// i = watch(i, "document.createElement('div').getElementsByTagName('i')")
obj_toString(i, "HTMLCollection")

HTMLDivElement = function () {
}
HTMLDivElement.prototype.innerHTML = ""
HTMLDivElement.prototype.style = {
    "accentColor": "",
    "additiveSymbols": "",
    "alignContent": "",
    "alignItems": "",
    "alignSelf": "",
    "alignmentBaseline": "",
    "all": "",
    "anchorName": "",
    "anchorScope": "",
    "animation": "",
    "animationComposition": "",
    "animationDelay": "",
    "animationDirection": "",
    "animationDuration": "",
    "animationFillMode": "",
    "animationIterationCount": "",
    "animationName": "",
    "animationPlayState": "",
    "animationRange": "",
    "animationRangeEnd": "",
    "animationRangeStart": "",
    "animationTimeline": "",
    "animationTimingFunction": "",
    "appRegion": "",
    "appearance": "",
    "ascentOverride": "",
    "aspectRatio": "",
    "backdropFilter": "",
    "backfaceVisibility": "",
    "background": "",
    "backgroundAttachment": "",
    "backgroundBlendMode": "",
    "backgroundClip": "",
    "backgroundColor": "",
    "backgroundImage": "",
    "backgroundOrigin": "",
    "backgroundPosition": "",
    "backgroundPositionX": "",
    "backgroundPositionY": "",
    "backgroundRepeat": "",
    "backgroundSize": "",
    "basePalette": "",
    "baselineShift": "",
    "baselineSource": "",
    "blockSize": "",
    "border": "",
    "borderBlock": "",
    "borderBlockColor": "",
    "borderBlockEnd": "",
    "borderBlockEndColor": "",
    "borderBlockEndStyle": "",
    "borderBlockEndWidth": "",
    "borderBlockStart": "",
    "borderBlockStartColor": "",
    "borderBlockStartStyle": "",
    "borderBlockStartWidth": "",
    "borderBlockStyle": "",
    "borderBlockWidth": "",
    "borderBottom": "",
    "borderBottomColor": "",
    "borderBottomLeftRadius": "",
    "borderBottomRightRadius": "",
    "borderBottomStyle": "",
    "borderBottomWidth": "",
    "borderCollapse": "",
    "borderColor": "",
    "borderEndEndRadius": "",
    "borderEndStartRadius": "",
    "borderImage": "",
    "borderImageOutset": "",
    "borderImageRepeat": "",
    "borderImageSlice": "",
    "borderImageSource": "",
    "borderImageWidth": "",
    "borderInline": "",
    "borderInlineColor": "",
    "borderInlineEnd": "",
    "borderInlineEndColor": "",
    "borderInlineEndStyle": "",
    "borderInlineEndWidth": "",
    "borderInlineStart": "",
    "borderInlineStartColor": "",
    "borderInlineStartStyle": "",
    "borderInlineStartWidth": "",
    "borderInlineStyle": "",
    "borderInlineWidth": "",
    "borderLeft": "",
    "borderLeftColor": "",
    "borderLeftStyle": "",
    "borderLeftWidth": "",
    "borderRadius": "",
    "borderRight": "",
    "borderRightColor": "",
    "borderRightStyle": "",
    "borderRightWidth": "",
    "borderSpacing": "",
    "borderStartEndRadius": "",
    "borderStartStartRadius": "",
    "borderStyle": "",
    "borderTop": "",
    "borderTopColor": "",
    "borderTopLeftRadius": "",
    "borderTopRightRadius": "",
    "borderTopStyle": "",
    "borderTopWidth": "",
    "borderWidth": "",
    "bottom": "",
    "boxDecorationBreak": "",
    "boxShadow": "",
    "boxSizing": "",
    "breakAfter": "",
    "breakBefore": "",
    "breakInside": "",
    "bufferedRendering": "",
    "captionSide": "",
    "caretAnimation": "",
    "caretColor": "",
    "caretShape": "",
    "clear": "",
    "clip": "",
    "clipPath": "",
    "clipRule": "",
    "color": "",
    "colorInterpolation": "",
    "colorInterpolationFilters": "",
    "colorRendering": "",
    "colorScheme": "",
    "columnCount": "",
    "columnFill": "",
    "columnGap": "",
    "columnHeight": "",
    "columnRule": "",
    "columnRuleColor": "",
    "columnRuleStyle": "",
    "columnRuleWidth": "",
    "columnSpan": "",
    "columnWidth": "",
    "columnWrap": "",
    "columns": "",
    "contain": "",
    "containIntrinsicBlockSize": "",
    "containIntrinsicHeight": "",
    "containIntrinsicInlineSize": "",
    "containIntrinsicSize": "",
    "containIntrinsicWidth": "",
    "container": "",
    "containerName": "",
    "containerType": "",
    "content": "",
    "contentVisibility": "",
    "cornerBlockEndShape": "",
    "cornerBlockStartShape": "",
    "cornerBottomLeftShape": "",
    "cornerBottomRightShape": "",
    "cornerBottomShape": "",
    "cornerEndEndShape": "",
    "cornerEndStartShape": "",
    "cornerInlineEndShape": "",
    "cornerInlineStartShape": "",
    "cornerLeftShape": "",
    "cornerRightShape": "",
    "cornerShape": "",
    "cornerStartEndShape": "",
    "cornerStartStartShape": "",
    "cornerTopLeftShape": "",
    "cornerTopRightShape": "",
    "cornerTopShape": "",
    "counterIncrement": "",
    "counterReset": "",
    "counterSet": "",
    "cursor": "",
    "cx": "",
    "cy": "",
    "d": "",
    "descentOverride": "",
    "direction": "",
    "display": "",
    "dominantBaseline": "",
    "dynamicRangeLimit": "",
    "emptyCells": "",
    "fallback": "",
    "fieldSizing": "",
    "fill": "",
    "fillOpacity": "",
    "fillRule": "",
    "filter": "",
    "flex": "",
    "flexBasis": "",
    "flexDirection": "",
    "flexFlow": "",
    "flexGrow": "",
    "flexShrink": "",
    "flexWrap": "",
    "float": "",
    "floodColor": "",
    "floodOpacity": "",
    "font": "",
    "fontDisplay": "",
    "fontFamily": "",
    "fontFeatureSettings": "",
    "fontKerning": "",
    "fontLanguageOverride": "",
    "fontOpticalSizing": "",
    "fontPalette": "",
    "fontSize": "",
    "fontSizeAdjust": "",
    "fontStretch": "",
    "fontStyle": "",
    "fontSynthesis": "",
    "fontSynthesisSmallCaps": "",
    "fontSynthesisStyle": "",
    "fontSynthesisWeight": "",
    "fontVariant": "",
    "fontVariantAlternates": "",
    "fontVariantCaps": "",
    "fontVariantEastAsian": "",
    "fontVariantEmoji": "",
    "fontVariantLigatures": "",
    "fontVariantNumeric": "",
    "fontVariantPosition": "",
    "fontVariationSettings": "",
    "fontWeight": "",
    "forcedColorAdjust": "",
    "gap": "",
    "grid": "",
    "gridArea": "",
    "gridAutoColumns": "",
    "gridAutoFlow": "",
    "gridAutoRows": "",
    "gridColumn": "",
    "gridColumnEnd": "",
    "gridColumnGap": "",
    "gridColumnStart": "",
    "gridGap": "",
    "gridRow": "",
    "gridRowEnd": "",
    "gridRowGap": "",
    "gridRowStart": "",
    "gridTemplate": "",
    "gridTemplateAreas": "",
    "gridTemplateColumns": "",
    "gridTemplateRows": "",
    "height": "",
    "hyphenateCharacter": "",
    "hyphenateLimitChars": "",
    "hyphens": "",
    "imageOrientation": "",
    "imageRendering": "",
    "inherits": "",
    "initialLetter": "",
    "initialValue": "",
    "inlineSize": "",
    "inset": "",
    "insetBlock": "",
    "insetBlockEnd": "",
    "insetBlockStart": "",
    "insetInline": "",
    "insetInlineEnd": "",
    "insetInlineStart": "",
    "interactivity": "",
    "interestDelay": "",
    "interestDelayEnd": "",
    "interestDelayStart": "",
    "interpolateSize": "",
    "isolation": "",
    "justifyContent": "",
    "justifyItems": "",
    "justifySelf": "",
    "left": "",
    "letterSpacing": "",
    "lightingColor": "",
    "lineBreak": "",
    "lineGapOverride": "",
    "lineHeight": "",
    "listStyle": "",
    "listStyleImage": "",
    "listStylePosition": "",
    "listStyleType": "",
    "margin": "",
    "marginBlock": "",
    "marginBlockEnd": "",
    "marginBlockStart": "",
    "marginBottom": "",
    "marginInline": "",
    "marginInlineEnd": "",
    "marginInlineStart": "",
    "marginLeft": "",
    "marginRight": "",
    "marginTop": "",
    "marker": "",
    "markerEnd": "",
    "markerMid": "",
    "markerStart": "",
    "mask": "",
    "maskClip": "",
    "maskComposite": "",
    "maskImage": "",
    "maskMode": "",
    "maskOrigin": "",
    "maskPosition": "",
    "maskRepeat": "",
    "maskSize": "",
    "maskType": "",
    "mathDepth": "",
    "mathShift": "",
    "mathStyle": "",
    "maxBlockSize": "",
    "maxHeight": "",
    "maxInlineSize": "",
    "maxWidth": "",
    "minBlockSize": "",
    "minHeight": "",
    "minInlineSize": "",
    "minWidth": "",
    "mixBlendMode": "",
    "navigation": "",
    "negative": "",
    "objectFit": "",
    "objectPosition": "",
    "objectViewBox": "",
    "offset": "",
    "offsetAnchor": "",
    "offsetDistance": "",
    "offsetPath": "",
    "offsetPosition": "",
    "offsetRotate": "",
    "opacity": "",
    "order": "",
    "orphans": "",
    "outline": "",
    "outlineColor": "",
    "outlineOffset": "",
    "outlineStyle": "",
    "outlineWidth": "",
    "overflow": "",
    "overflowAnchor": "",
    "overflowBlock": "",
    "overflowClipMargin": "",
    "overflowInline": "",
    "overflowWrap": "",
    "overflowX": "",
    "overflowY": "",
    "overlay": "",
    "overrideColors": "",
    "overscrollBehavior": "",
    "overscrollBehaviorBlock": "",
    "overscrollBehaviorInline": "",
    "overscrollBehaviorX": "",
    "overscrollBehaviorY": "",
    "pad": "",
    "padding": "",
    "paddingBlock": "",
    "paddingBlockEnd": "",
    "paddingBlockStart": "",
    "paddingBottom": "",
    "paddingInline": "",
    "paddingInlineEnd": "",
    "paddingInlineStart": "",
    "paddingLeft": "",
    "paddingRight": "",
    "paddingTop": "",
    "page": "",
    "pageBreakAfter": "",
    "pageBreakBefore": "",
    "pageBreakInside": "",
    "pageOrientation": "",
    "paintOrder": "",
    "perspective": "",
    "perspectiveOrigin": "",
    "placeContent": "",
    "placeItems": "",
    "placeSelf": "",
    "pointerEvents": "",
    "position": "",
    "positionAnchor": "",
    "positionArea": "",
    "positionTry": "",
    "positionTryFallbacks": "",
    "positionTryOrder": "",
    "positionVisibility": "",
    "prefix": "",
    "printColorAdjust": "",
    "quotes": "",
    "r": "",
    "range": "",
    "readingFlow": "",
    "readingOrder": "",
    "resize": "",
    "result": "",
    "right": "",
    "rotate": "",
    "rowGap": "",
    "rubyAlign": "",
    "rubyPosition": "",
    "rx": "",
    "ry": "",
    "scale": "",
    "scrollBehavior": "",
    "scrollInitialTarget": "",
    "scrollMargin": "",
    "scrollMarginBlock": "",
    "scrollMarginBlockEnd": "",
    "scrollMarginBlockStart": "",
    "scrollMarginBottom": "",
    "scrollMarginInline": "",
    "scrollMarginInlineEnd": "",
    "scrollMarginInlineStart": "",
    "scrollMarginLeft": "",
    "scrollMarginRight": "",
    "scrollMarginTop": "",
    "scrollMarkerGroup": "",
    "scrollPadding": "",
    "scrollPaddingBlock": "",
    "scrollPaddingBlockEnd": "",
    "scrollPaddingBlockStart": "",
    "scrollPaddingBottom": "",
    "scrollPaddingInline": "",
    "scrollPaddingInlineEnd": "",
    "scrollPaddingInlineStart": "",
    "scrollPaddingLeft": "",
    "scrollPaddingRight": "",
    "scrollPaddingTop": "",
    "scrollSnapAlign": "",
    "scrollSnapStop": "",
    "scrollSnapType": "",
    "scrollTargetGroup": "",
    "scrollTimeline": "",
    "scrollTimelineAxis": "",
    "scrollTimelineName": "",
    "scrollbarColor": "",
    "scrollbarGutter": "",
    "scrollbarWidth": "",
    "shapeImageThreshold": "",
    "shapeMargin": "",
    "shapeOutside": "",
    "shapeRendering": "",
    "size": "",
    "sizeAdjust": "",
    "speak": "",
    "speakAs": "",
    "src": "",
    "stopColor": "",
    "stopOpacity": "",
    "stroke": "",
    "strokeDasharray": "",
    "strokeDashoffset": "",
    "strokeLinecap": "",
    "strokeLinejoin": "",
    "strokeMiterlimit": "",
    "strokeOpacity": "",
    "strokeWidth": "",
    "suffix": "",
    "symbols": "",
    "syntax": "",
    "system": "",
    "tabSize": "",
    "tableLayout": "",
    "textAlign": "",
    "textAlignLast": "",
    "textAnchor": "",
    "textAutospace": "",
    "textBox": "",
    "textBoxEdge": "",
    "textBoxTrim": "",
    "textCombineUpright": "",
    "textDecoration": "",
    "textDecorationColor": "",
    "textDecorationLine": "",
    "textDecorationSkipInk": "",
    "textDecorationStyle": "",
    "textDecorationThickness": "",
    "textEmphasis": "",
    "textEmphasisColor": "",
    "textEmphasisPosition": "",
    "textEmphasisStyle": "",
    "textIndent": "",
    "textJustify": "",
    "textOrientation": "",
    "textOverflow": "",
    "textRendering": "",
    "textShadow": "",
    "textSizeAdjust": "",
    "textSpacingTrim": "",
    "textTransform": "",
    "textUnderlineOffset": "",
    "textUnderlinePosition": "",
    "textWrap": "",
    "textWrapMode": "",
    "textWrapStyle": "",
    "timelineScope": "",
    "top": "",
    "touchAction": "",
    "transform": "",
    "transformBox": "",
    "transformOrigin": "",
    "transformStyle": "",
    "transition": "",
    "transitionBehavior": "",
    "transitionDelay": "",
    "transitionDuration": "",
    "transitionProperty": "",
    "transitionTimingFunction": "",
    "translate": "",
    "types": "",
    "unicodeBidi": "",
    "unicodeRange": "",
    "userSelect": "",
    "vectorEffect": "",
    "verticalAlign": "",
    "viewTimeline": "",
    "viewTimelineAxis": "",
    "viewTimelineInset": "",
    "viewTimelineName": "",
    "viewTransitionClass": "",
    "viewTransitionGroup": "",
    "viewTransitionName": "",
    "visibility": "",
    "webkitAlignContent": "",
    "webkitAlignItems": "",
    "webkitAlignSelf": "",
    "webkitAnimation": "",
    "webkitAnimationDelay": "",
    "webkitAnimationDirection": "",
    "webkitAnimationDuration": "",
    "webkitAnimationFillMode": "",
    "webkitAnimationIterationCount": "",
    "webkitAnimationName": "",
    "webkitAnimationPlayState": "",
    "webkitAnimationTimingFunction": "",
    "webkitAppRegion": "",
    "webkitAppearance": "",
    "webkitBackfaceVisibility": "",
    "webkitBackgroundClip": "",
    "webkitBackgroundOrigin": "",
    "webkitBackgroundSize": "",
    "webkitBorderAfter": "",
    "webkitBorderAfterColor": "",
    "webkitBorderAfterStyle": "",
    "webkitBorderAfterWidth": "",
    "webkitBorderBefore": "",
    "webkitBorderBeforeColor": "",
    "webkitBorderBeforeStyle": "",
    "webkitBorderBeforeWidth": "",
    "webkitBorderBottomLeftRadius": "",
    "webkitBorderBottomRightRadius": "",
    "webkitBorderEnd": "",
    "webkitBorderEndColor": "",
    "webkitBorderEndStyle": "",
    "webkitBorderEndWidth": "",
    "webkitBorderHorizontalSpacing": "",
    "webkitBorderImage": "",
    "webkitBorderRadius": "",
    "webkitBorderStart": "",
    "webkitBorderStartColor": "",
    "webkitBorderStartStyle": "",
    "webkitBorderStartWidth": "",
    "webkitBorderTopLeftRadius": "",
    "webkitBorderTopRightRadius": "",
    "webkitBorderVerticalSpacing": "",
    "webkitBoxAlign": "",
    "webkitBoxDecorationBreak": "",
    "webkitBoxDirection": "",
    "webkitBoxFlex": "",
    "webkitBoxOrdinalGroup": "",
    "webkitBoxOrient": "",
    "webkitBoxPack": "",
    "webkitBoxReflect": "",
    "webkitBoxShadow": "",
    "webkitBoxSizing": "",
    "webkitClipPath": "",
    "webkitColumnBreakAfter": "",
    "webkitColumnBreakBefore": "",
    "webkitColumnBreakInside": "",
    "webkitColumnCount": "",
    "webkitColumnGap": "",
    "webkitColumnRule": "",
    "webkitColumnRuleColor": "",
    "webkitColumnRuleStyle": "",
    "webkitColumnRuleWidth": "",
    "webkitColumnSpan": "",
    "webkitColumnWidth": "",
    "webkitColumns": "",
    "webkitFilter": "",
    "webkitFlex": "",
    "webkitFlexBasis": "",
    "webkitFlexDirection": "",
    "webkitFlexFlow": "",
    "webkitFlexGrow": "",
    "webkitFlexShrink": "",
    "webkitFlexWrap": "",
    "webkitFontFeatureSettings": "",
    "webkitFontSmoothing": "",
    "webkitHyphenateCharacter": "",
    "webkitJustifyContent": "",
    "webkitLineBreak": "",
    "webkitLineClamp": "",
    "webkitLocale": "",
    "webkitLogicalHeight": "",
    "webkitLogicalWidth": "",
    "webkitMarginAfter": "",
    "webkitMarginBefore": "",
    "webkitMarginEnd": "",
    "webkitMarginStart": "",
    "webkitMask": "",
    "webkitMaskBoxImage": "",
    "webkitMaskBoxImageOutset": "",
    "webkitMaskBoxImageRepeat": "",
    "webkitMaskBoxImageSlice": "",
    "webkitMaskBoxImageSource": "",
    "webkitMaskBoxImageWidth": "",
    "webkitMaskClip": "",
    "webkitMaskComposite": "",
    "webkitMaskImage": "",
    "webkitMaskOrigin": "",
    "webkitMaskPosition": "",
    "webkitMaskPositionX": "",
    "webkitMaskPositionY": "",
    "webkitMaskRepeat": "",
    "webkitMaskSize": "",
    "webkitMaxLogicalHeight": "",
    "webkitMaxLogicalWidth": "",
    "webkitMinLogicalHeight": "",
    "webkitMinLogicalWidth": "",
    "webkitOpacity": "",
    "webkitOrder": "",
    "webkitPaddingAfter": "",
    "webkitPaddingBefore": "",
    "webkitPaddingEnd": "",
    "webkitPaddingStart": "",
    "webkitPerspective": "",
    "webkitPerspectiveOrigin": "",
    "webkitPerspectiveOriginX": "",
    "webkitPerspectiveOriginY": "",
    "webkitPrintColorAdjust": "",
    "webkitRtlOrdering": "",
    "webkitRubyPosition": "",
    "webkitShapeImageThreshold": "",
    "webkitShapeMargin": "",
    "webkitShapeOutside": "",
    "webkitTapHighlightColor": "",
    "webkitTextCombine": "",
    "webkitTextDecorationsInEffect": "",
    "webkitTextEmphasis": "",
    "webkitTextEmphasisColor": "",
    "webkitTextEmphasisPosition": "",
    "webkitTextEmphasisStyle": "",
    "webkitTextFillColor": "",
    "webkitTextOrientation": "",
    "webkitTextSecurity": "",
    "webkitTextSizeAdjust": "",
    "webkitTextStroke": "",
    "webkitTextStrokeColor": "",
    "webkitTextStrokeWidth": "",
    "webkitTransform": "",
    "webkitTransformOrigin": "",
    "webkitTransformOriginX": "",
    "webkitTransformOriginY": "",
    "webkitTransformOriginZ": "",
    "webkitTransformStyle": "",
    "webkitTransition": "",
    "webkitTransitionDelay": "",
    "webkitTransitionDuration": "",
    "webkitTransitionProperty": "",
    "webkitTransitionTimingFunction": "",
    "webkitUserDrag": "",
    "webkitUserModify": "",
    "webkitUserSelect": "",
    "webkitWritingMode": "",
    "whiteSpace": "",
    "whiteSpaceCollapse": "",
    "widows": "",
    "width": "",
    "willChange": "",
    "wordBreak": "",
    "wordSpacing": "",
    "wordWrap": "",
    "writingMode": "",
    "x": "",
    "y": "",
    "zIndex": "",
    "zoom": ""
}
Object.defineProperty(HTMLDivElement.prototype, "getElementsByTagName", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getElementsByTagName(tagName) {
        console.log("document.createElement('div').getElementsByTagName('" + tagName + "')")
        if (tagName === "i") {
            return i
        }
    }
})
Object.defineProperty(HTMLDivElement.prototype, "setAttribute", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function setAttribute(tagName, name) {
        console.log("document.createElement('div').setAttribute('" + tagName + name + "')")
        if (tagName === "id" && name === "a") {
            return undefined
        }
    }
})
div = new HTMLDivElement()
// div = watch(div, "document.createElement('div')")
obj_toString(div, "HTMLDivElement")

HTMLHeadElement = function () {
}
Object.defineProperty(HTMLHeadElement.prototype, "removeChild", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function removeChild(child) {
        console.log("document.head.removeChild('" + child + "')")
    }
})
head = new HTMLHeadElement()
// head = watch(head, "document.head")
obj_toString(head, "HTMLHeadElement")

HTMLScriptElement = function () {
}
HTMLScriptElement.prototype.parentElement = head
Object.defineProperty(HTMLScriptElement.prototype, "getAttribute", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getAttribute(attr) {
        console.log("document.getElementsByTagName('script')[2].getAttribute('" + attr + "')")
        if (attr === "r") {
            return "m"
        }
    }
})
script_2 = new HTMLScriptElement()
// script_2 = watch(script_2, "document.getElementsByTagName('script')[2]")
obj_toString(script_2, "HTMLScriptElement")

HTMLScriptElement = function () {
}
HTMLScriptElement.prototype.parentElement = head
Object.defineProperty(HTMLScriptElement.prototype, "getAttribute", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getAttribute(attr) {
        console.log("document.getElementsByTagName('script')[1].getAttribute('" + attr + "')")
        if (attr === "r") {
            return "m"
        }
    }
})
script_1 = new HTMLScriptElement()
// script_1 = watch(script_1, "document.getElementsByTagName('script')[1]")
obj_toString(script_1, "HTMLScriptElement")

HTMLScriptElement = function () {
}
Object.defineProperty(HTMLScriptElement.prototype, "getAttribute", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getAttribute(attr) {
        console.log("document.getElementsByTagName('script')[0].getAttribute('" + attr + "')")
        if (attr === "r") {
            return null
        }
    }
})
HTMLScriptElement.prototype.parentElement = head
script_0 = new HTMLScriptElement()
// script_0 = watch(script_0, "document.getElementsByTagName('script')[0]")
obj_toString(script_0, "HTMLScriptElement")

HTMLCollection = function () {
}
HTMLCollection.prototype.length = 3
HTMLCollection.prototype[2] = script_2
HTMLCollection.prototype[1] = script_1
HTMLCollection.prototype[0] = script_0
script = new HTMLCollection()
// script = watch(script, "document.getElementsByTagName('script')")
obj_toString(script, "HTMLCollection")


HTMLMetaElement = function () {
}
HTMLMetaElement.prototype.parentNode = head
HTMLMetaElement.prototype.content = content
Object.defineProperty(HTMLMetaElement.prototype, "getAttribute", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getAttribute(attr) {
        console.log("document.getElementsByTagName('meta')[1].getAttribute('" + attr + "')")
        if (attr === "r") {
            return "m"
        }
    }
})
meta_1 = new HTMLMetaElement()
// meta_1 = watch(meta_1, "document.getElementsByTagName('meta')[1]")
obj_toString(meta_1, "HTMLMetaElement")

HTMLCollection = function () {
}
HTMLCollection.prototype.length = 2
HTMLCollection.prototype[1] = meta_1
meta = new HTMLCollection()
// meta = watch(meta, "document.getElementsByTagName('meta')")
obj_toString(meta, "HTMLCollection")

HTMLCollection = function () {
}
base = new HTMLCollection()
// base = watch(base, "document.getElementsByTagName('base')")
obj_toString(base, "HTMLCollection")

HTMLFormElement = function () {
}
from = new HTMLFormElement()
// from = watch(from, "document.createElement('form')")
obj_toString(from, "HTMLFormElement")

HTMLInputElement = function () {
}
input = new HTMLInputElement()
// input = watch(input, "document.createElement('input')")
obj_toString(input, "HTMLInputElement")

HTMLAllCollection = function () {
}
all = new HTMLAllCollection()
// all = watch(all, "document.all")
obj_toString(all, "HTMLAllCollection")

HTMLHtmlElement = function () {
}
HTMLHtmlElement.prototype.style = {
    "accentColor": "",
    "additiveSymbols": "",
    "alignContent": "",
    "alignItems": "",
    "alignSelf": "",
    "alignmentBaseline": "",
    "all": "",
    "anchorName": "",
    "anchorScope": "",
    "animation": "",
    "animationComposition": "",
    "animationDelay": "",
    "animationDirection": "",
    "animationDuration": "",
    "animationFillMode": "",
    "animationIterationCount": "",
    "animationName": "",
    "animationPlayState": "",
    "animationRange": "",
    "animationRangeEnd": "",
    "animationRangeStart": "",
    "animationTimeline": "",
    "animationTimingFunction": "",
    "appRegion": "",
    "appearance": "",
    "ascentOverride": "",
    "aspectRatio": "",
    "backdropFilter": "",
    "backfaceVisibility": "",
    "background": "",
    "backgroundAttachment": "",
    "backgroundBlendMode": "",
    "backgroundClip": "",
    "backgroundColor": "",
    "backgroundImage": "",
    "backgroundOrigin": "",
    "backgroundPosition": "",
    "backgroundPositionX": "",
    "backgroundPositionY": "",
    "backgroundRepeat": "",
    "backgroundSize": "",
    "basePalette": "",
    "baselineShift": "",
    "baselineSource": "",
    "blockSize": "",
    "border": "",
    "borderBlock": "",
    "borderBlockColor": "",
    "borderBlockEnd": "",
    "borderBlockEndColor": "",
    "borderBlockEndStyle": "",
    "borderBlockEndWidth": "",
    "borderBlockStart": "",
    "borderBlockStartColor": "",
    "borderBlockStartStyle": "",
    "borderBlockStartWidth": "",
    "borderBlockStyle": "",
    "borderBlockWidth": "",
    "borderBottom": "",
    "borderBottomColor": "",
    "borderBottomLeftRadius": "",
    "borderBottomRightRadius": "",
    "borderBottomStyle": "",
    "borderBottomWidth": "",
    "borderCollapse": "",
    "borderColor": "",
    "borderEndEndRadius": "",
    "borderEndStartRadius": "",
    "borderImage": "",
    "borderImageOutset": "",
    "borderImageRepeat": "",
    "borderImageSlice": "",
    "borderImageSource": "",
    "borderImageWidth": "",
    "borderInline": "",
    "borderInlineColor": "",
    "borderInlineEnd": "",
    "borderInlineEndColor": "",
    "borderInlineEndStyle": "",
    "borderInlineEndWidth": "",
    "borderInlineStart": "",
    "borderInlineStartColor": "",
    "borderInlineStartStyle": "",
    "borderInlineStartWidth": "",
    "borderInlineStyle": "",
    "borderInlineWidth": "",
    "borderLeft": "",
    "borderLeftColor": "",
    "borderLeftStyle": "",
    "borderLeftWidth": "",
    "borderRadius": "",
    "borderRight": "",
    "borderRightColor": "",
    "borderRightStyle": "",
    "borderRightWidth": "",
    "borderSpacing": "",
    "borderStartEndRadius": "",
    "borderStartStartRadius": "",
    "borderStyle": "",
    "borderTop": "",
    "borderTopColor": "",
    "borderTopLeftRadius": "",
    "borderTopRightRadius": "",
    "borderTopStyle": "",
    "borderTopWidth": "",
    "borderWidth": "",
    "bottom": "",
    "boxDecorationBreak": "",
    "boxShadow": "",
    "boxSizing": "",
    "breakAfter": "",
    "breakBefore": "",
    "breakInside": "",
    "bufferedRendering": "",
    "captionSide": "",
    "caretAnimation": "",
    "caretColor": "",
    "caretShape": "",
    "clear": "",
    "clip": "",
    "clipPath": "",
    "clipRule": "",
    "color": "",
    "colorInterpolation": "",
    "colorInterpolationFilters": "",
    "colorRendering": "",
    "colorScheme": "",
    "columnCount": "",
    "columnFill": "",
    "columnGap": "",
    "columnHeight": "",
    "columnRule": "",
    "columnRuleColor": "",
    "columnRuleStyle": "",
    "columnRuleWidth": "",
    "columnSpan": "",
    "columnWidth": "",
    "columnWrap": "",
    "columns": "",
    "contain": "",
    "containIntrinsicBlockSize": "",
    "containIntrinsicHeight": "",
    "containIntrinsicInlineSize": "",
    "containIntrinsicSize": "",
    "containIntrinsicWidth": "",
    "container": "",
    "containerName": "",
    "containerType": "",
    "content": "",
    "contentVisibility": "",
    "cornerBlockEndShape": "",
    "cornerBlockStartShape": "",
    "cornerBottomLeftShape": "",
    "cornerBottomRightShape": "",
    "cornerBottomShape": "",
    "cornerEndEndShape": "",
    "cornerEndStartShape": "",
    "cornerInlineEndShape": "",
    "cornerInlineStartShape": "",
    "cornerLeftShape": "",
    "cornerRightShape": "",
    "cornerShape": "",
    "cornerStartEndShape": "",
    "cornerStartStartShape": "",
    "cornerTopLeftShape": "",
    "cornerTopRightShape": "",
    "cornerTopShape": "",
    "counterIncrement": "",
    "counterReset": "",
    "counterSet": "",
    "cursor": "",
    "cx": "",
    "cy": "",
    "d": "",
    "descentOverride": "",
    "direction": "",
    "display": "",
    "dominantBaseline": "",
    "dynamicRangeLimit": "",
    "emptyCells": "",
    "fallback": "",
    "fieldSizing": "",
    "fill": "",
    "fillOpacity": "",
    "fillRule": "",
    "filter": "",
    "flex": "",
    "flexBasis": "",
    "flexDirection": "",
    "flexFlow": "",
    "flexGrow": "",
    "flexShrink": "",
    "flexWrap": "",
    "float": "",
    "floodColor": "",
    "floodOpacity": "",
    "font": "",
    "fontDisplay": "",
    "fontFamily": "",
    "fontFeatureSettings": "",
    "fontKerning": "",
    "fontLanguageOverride": "",
    "fontOpticalSizing": "",
    "fontPalette": "",
    "fontSize": "",
    "fontSizeAdjust": "",
    "fontStretch": "",
    "fontStyle": "",
    "fontSynthesis": "",
    "fontSynthesisSmallCaps": "",
    "fontSynthesisStyle": "",
    "fontSynthesisWeight": "",
    "fontVariant": "",
    "fontVariantAlternates": "",
    "fontVariantCaps": "",
    "fontVariantEastAsian": "",
    "fontVariantEmoji": "",
    "fontVariantLigatures": "",
    "fontVariantNumeric": "",
    "fontVariantPosition": "",
    "fontVariationSettings": "",
    "fontWeight": "",
    "forcedColorAdjust": "",
    "gap": "",
    "grid": "",
    "gridArea": "",
    "gridAutoColumns": "",
    "gridAutoFlow": "",
    "gridAutoRows": "",
    "gridColumn": "",
    "gridColumnEnd": "",
    "gridColumnGap": "",
    "gridColumnStart": "",
    "gridGap": "",
    "gridRow": "",
    "gridRowEnd": "",
    "gridRowGap": "",
    "gridRowStart": "",
    "gridTemplate": "",
    "gridTemplateAreas": "",
    "gridTemplateColumns": "",
    "gridTemplateRows": "",
    "height": "",
    "hyphenateCharacter": "",
    "hyphenateLimitChars": "",
    "hyphens": "",
    "imageOrientation": "",
    "imageRendering": "",
    "inherits": "",
    "initialLetter": "",
    "initialValue": "",
    "inlineSize": "",
    "inset": "",
    "insetBlock": "",
    "insetBlockEnd": "",
    "insetBlockStart": "",
    "insetInline": "",
    "insetInlineEnd": "",
    "insetInlineStart": "",
    "interactivity": "",
    "interestDelay": "",
    "interestDelayEnd": "",
    "interestDelayStart": "",
    "interpolateSize": "",
    "isolation": "",
    "justifyContent": "",
    "justifyItems": "",
    "justifySelf": "",
    "left": "",
    "letterSpacing": "",
    "lightingColor": "",
    "lineBreak": "",
    "lineGapOverride": "",
    "lineHeight": "",
    "listStyle": "",
    "listStyleImage": "",
    "listStylePosition": "",
    "listStyleType": "",
    "margin": "",
    "marginBlock": "",
    "marginBlockEnd": "",
    "marginBlockStart": "",
    "marginBottom": "",
    "marginInline": "",
    "marginInlineEnd": "",
    "marginInlineStart": "",
    "marginLeft": "",
    "marginRight": "",
    "marginTop": "",
    "marker": "",
    "markerEnd": "",
    "markerMid": "",
    "markerStart": "",
    "mask": "",
    "maskClip": "",
    "maskComposite": "",
    "maskImage": "",
    "maskMode": "",
    "maskOrigin": "",
    "maskPosition": "",
    "maskRepeat": "",
    "maskSize": "",
    "maskType": "",
    "mathDepth": "",
    "mathShift": "",
    "mathStyle": "",
    "maxBlockSize": "",
    "maxHeight": "",
    "maxInlineSize": "",
    "maxWidth": "",
    "minBlockSize": "",
    "minHeight": "",
    "minInlineSize": "",
    "minWidth": "",
    "mixBlendMode": "",
    "navigation": "",
    "negative": "",
    "objectFit": "",
    "objectPosition": "",
    "objectViewBox": "",
    "offset": "",
    "offsetAnchor": "",
    "offsetDistance": "",
    "offsetPath": "",
    "offsetPosition": "",
    "offsetRotate": "",
    "opacity": "",
    "order": "",
    "orphans": "",
    "outline": "",
    "outlineColor": "",
    "outlineOffset": "",
    "outlineStyle": "",
    "outlineWidth": "",
    "overflow": "",
    "overflowAnchor": "",
    "overflowBlock": "",
    "overflowClipMargin": "",
    "overflowInline": "",
    "overflowWrap": "",
    "overflowX": "",
    "overflowY": "",
    "overlay": "",
    "overrideColors": "",
    "overscrollBehavior": "",
    "overscrollBehaviorBlock": "",
    "overscrollBehaviorInline": "",
    "overscrollBehaviorX": "",
    "overscrollBehaviorY": "",
    "pad": "",
    "padding": "",
    "paddingBlock": "",
    "paddingBlockEnd": "",
    "paddingBlockStart": "",
    "paddingBottom": "",
    "paddingInline": "",
    "paddingInlineEnd": "",
    "paddingInlineStart": "",
    "paddingLeft": "",
    "paddingRight": "",
    "paddingTop": "",
    "page": "",
    "pageBreakAfter": "",
    "pageBreakBefore": "",
    "pageBreakInside": "",
    "pageOrientation": "",
    "paintOrder": "",
    "perspective": "",
    "perspectiveOrigin": "",
    "placeContent": "",
    "placeItems": "",
    "placeSelf": "",
    "pointerEvents": "",
    "position": "",
    "positionAnchor": "",
    "positionArea": "",
    "positionTry": "",
    "positionTryFallbacks": "",
    "positionTryOrder": "",
    "positionVisibility": "",
    "prefix": "",
    "printColorAdjust": "",
    "quotes": "",
    "r": "",
    "range": "",
    "readingFlow": "",
    "readingOrder": "",
    "resize": "",
    "result": "",
    "right": "",
    "rotate": "",
    "rowGap": "",
    "rubyAlign": "",
    "rubyPosition": "",
    "rx": "",
    "ry": "",
    "scale": "",
    "scrollBehavior": "",
    "scrollInitialTarget": "",
    "scrollMargin": "",
    "scrollMarginBlock": "",
    "scrollMarginBlockEnd": "",
    "scrollMarginBlockStart": "",
    "scrollMarginBottom": "",
    "scrollMarginInline": "",
    "scrollMarginInlineEnd": "",
    "scrollMarginInlineStart": "",
    "scrollMarginLeft": "",
    "scrollMarginRight": "",
    "scrollMarginTop": "",
    "scrollMarkerGroup": "",
    "scrollPadding": "",
    "scrollPaddingBlock": "",
    "scrollPaddingBlockEnd": "",
    "scrollPaddingBlockStart": "",
    "scrollPaddingBottom": "",
    "scrollPaddingInline": "",
    "scrollPaddingInlineEnd": "",
    "scrollPaddingInlineStart": "",
    "scrollPaddingLeft": "",
    "scrollPaddingRight": "",
    "scrollPaddingTop": "",
    "scrollSnapAlign": "",
    "scrollSnapStop": "",
    "scrollSnapType": "",
    "scrollTargetGroup": "",
    "scrollTimeline": "",
    "scrollTimelineAxis": "",
    "scrollTimelineName": "",
    "scrollbarColor": "",
    "scrollbarGutter": "",
    "scrollbarWidth": "",
    "shapeImageThreshold": "",
    "shapeMargin": "",
    "shapeOutside": "",
    "shapeRendering": "",
    "size": "",
    "sizeAdjust": "",
    "speak": "",
    "speakAs": "",
    "src": "",
    "stopColor": "",
    "stopOpacity": "",
    "stroke": "",
    "strokeDasharray": "",
    "strokeDashoffset": "",
    "strokeLinecap": "",
    "strokeLinejoin": "",
    "strokeMiterlimit": "",
    "strokeOpacity": "",
    "strokeWidth": "",
    "suffix": "",
    "symbols": "",
    "syntax": "",
    "system": "",
    "tabSize": "",
    "tableLayout": "",
    "textAlign": "",
    "textAlignLast": "",
    "textAnchor": "",
    "textAutospace": "",
    "textBox": "",
    "textBoxEdge": "",
    "textBoxTrim": "",
    "textCombineUpright": "",
    "textDecoration": "",
    "textDecorationColor": "",
    "textDecorationLine": "",
    "textDecorationSkipInk": "",
    "textDecorationStyle": "",
    "textDecorationThickness": "",
    "textEmphasis": "",
    "textEmphasisColor": "",
    "textEmphasisPosition": "",
    "textEmphasisStyle": "",
    "textIndent": "",
    "textJustify": "",
    "textOrientation": "",
    "textOverflow": "",
    "textRendering": "",
    "textShadow": "",
    "textSizeAdjust": "",
    "textSpacingTrim": "",
    "textTransform": "",
    "textUnderlineOffset": "",
    "textUnderlinePosition": "",
    "textWrap": "",
    "textWrapMode": "",
    "textWrapStyle": "",
    "timelineScope": "",
    "top": "",
    "touchAction": "",
    "transform": "",
    "transformBox": "",
    "transformOrigin": "",
    "transformStyle": "",
    "transition": "",
    "transitionBehavior": "",
    "transitionDelay": "",
    "transitionDuration": "",
    "transitionProperty": "",
    "transitionTimingFunction": "",
    "translate": "",
    "types": "",
    "unicodeBidi": "",
    "unicodeRange": "",
    "userSelect": "",
    "vectorEffect": "",
    "verticalAlign": "",
    "viewTimeline": "",
    "viewTimelineAxis": "",
    "viewTimelineInset": "",
    "viewTimelineName": "",
    "viewTransitionClass": "",
    "viewTransitionGroup": "",
    "viewTransitionName": "",
    "visibility": "",
    "webkitAlignContent": "",
    "webkitAlignItems": "",
    "webkitAlignSelf": "",
    "webkitAnimation": "",
    "webkitAnimationDelay": "",
    "webkitAnimationDirection": "",
    "webkitAnimationDuration": "",
    "webkitAnimationFillMode": "",
    "webkitAnimationIterationCount": "",
    "webkitAnimationName": "",
    "webkitAnimationPlayState": "",
    "webkitAnimationTimingFunction": "",
    "webkitAppRegion": "",
    "webkitAppearance": "",
    "webkitBackfaceVisibility": "",
    "webkitBackgroundClip": "",
    "webkitBackgroundOrigin": "",
    "webkitBackgroundSize": "",
    "webkitBorderAfter": "",
    "webkitBorderAfterColor": "",
    "webkitBorderAfterStyle": "",
    "webkitBorderAfterWidth": "",
    "webkitBorderBefore": "",
    "webkitBorderBeforeColor": "",
    "webkitBorderBeforeStyle": "",
    "webkitBorderBeforeWidth": "",
    "webkitBorderBottomLeftRadius": "",
    "webkitBorderBottomRightRadius": "",
    "webkitBorderEnd": "",
    "webkitBorderEndColor": "",
    "webkitBorderEndStyle": "",
    "webkitBorderEndWidth": "",
    "webkitBorderHorizontalSpacing": "",
    "webkitBorderImage": "",
    "webkitBorderRadius": "",
    "webkitBorderStart": "",
    "webkitBorderStartColor": "",
    "webkitBorderStartStyle": "",
    "webkitBorderStartWidth": "",
    "webkitBorderTopLeftRadius": "",
    "webkitBorderTopRightRadius": "",
    "webkitBorderVerticalSpacing": "",
    "webkitBoxAlign": "",
    "webkitBoxDecorationBreak": "",
    "webkitBoxDirection": "",
    "webkitBoxFlex": "",
    "webkitBoxOrdinalGroup": "",
    "webkitBoxOrient": "",
    "webkitBoxPack": "",
    "webkitBoxReflect": "",
    "webkitBoxShadow": "",
    "webkitBoxSizing": "",
    "webkitClipPath": "",
    "webkitColumnBreakAfter": "",
    "webkitColumnBreakBefore": "",
    "webkitColumnBreakInside": "",
    "webkitColumnCount": "",
    "webkitColumnGap": "",
    "webkitColumnRule": "",
    "webkitColumnRuleColor": "",
    "webkitColumnRuleStyle": "",
    "webkitColumnRuleWidth": "",
    "webkitColumnSpan": "",
    "webkitColumnWidth": "",
    "webkitColumns": "",
    "webkitFilter": "",
    "webkitFlex": "",
    "webkitFlexBasis": "",
    "webkitFlexDirection": "",
    "webkitFlexFlow": "",
    "webkitFlexGrow": "",
    "webkitFlexShrink": "",
    "webkitFlexWrap": "",
    "webkitFontFeatureSettings": "",
    "webkitFontSmoothing": "",
    "webkitHyphenateCharacter": "",
    "webkitJustifyContent": "",
    "webkitLineBreak": "",
    "webkitLineClamp": "",
    "webkitLocale": "",
    "webkitLogicalHeight": "",
    "webkitLogicalWidth": "",
    "webkitMarginAfter": "",
    "webkitMarginBefore": "",
    "webkitMarginEnd": "",
    "webkitMarginStart": "",
    "webkitMask": "",
    "webkitMaskBoxImage": "",
    "webkitMaskBoxImageOutset": "",
    "webkitMaskBoxImageRepeat": "",
    "webkitMaskBoxImageSlice": "",
    "webkitMaskBoxImageSource": "",
    "webkitMaskBoxImageWidth": "",
    "webkitMaskClip": "",
    "webkitMaskComposite": "",
    "webkitMaskImage": "",
    "webkitMaskOrigin": "",
    "webkitMaskPosition": "",
    "webkitMaskPositionX": "",
    "webkitMaskPositionY": "",
    "webkitMaskRepeat": "",
    "webkitMaskSize": "",
    "webkitMaxLogicalHeight": "",
    "webkitMaxLogicalWidth": "",
    "webkitMinLogicalHeight": "",
    "webkitMinLogicalWidth": "",
    "webkitOpacity": "",
    "webkitOrder": "",
    "webkitPaddingAfter": "",
    "webkitPaddingBefore": "",
    "webkitPaddingEnd": "",
    "webkitPaddingStart": "",
    "webkitPerspective": "",
    "webkitPerspectiveOrigin": "",
    "webkitPerspectiveOriginX": "",
    "webkitPerspectiveOriginY": "",
    "webkitPrintColorAdjust": "",
    "webkitRtlOrdering": "",
    "webkitRubyPosition": "",
    "webkitShapeImageThreshold": "",
    "webkitShapeMargin": "",
    "webkitShapeOutside": "",
    "webkitTapHighlightColor": "",
    "webkitTextCombine": "",
    "webkitTextDecorationsInEffect": "",
    "webkitTextEmphasis": "",
    "webkitTextEmphasisColor": "",
    "webkitTextEmphasisPosition": "",
    "webkitTextEmphasisStyle": "",
    "webkitTextFillColor": "",
    "webkitTextOrientation": "",
    "webkitTextSecurity": "",
    "webkitTextSizeAdjust": "",
    "webkitTextStroke": "",
    "webkitTextStrokeColor": "",
    "webkitTextStrokeWidth": "",
    "webkitTransform": "",
    "webkitTransformOrigin": "",
    "webkitTransformOriginX": "",
    "webkitTransformOriginY": "",
    "webkitTransformOriginZ": "",
    "webkitTransformStyle": "",
    "webkitTransition": "",
    "webkitTransitionDelay": "",
    "webkitTransitionDuration": "",
    "webkitTransitionProperty": "",
    "webkitTransitionTimingFunction": "",
    "webkitUserDrag": "",
    "webkitUserModify": "",
    "webkitUserSelect": "",
    "webkitWritingMode": "",
    "whiteSpace": "",
    "whiteSpaceCollapse": "",
    "widows": "",
    "width": "",
    "willChange": "",
    "wordBreak": "",
    "wordSpacing": "",
    "wordWrap": "",
    "writingMode": "",
    "x": "",
    "y": "",
    "zIndex": "",
    "zoom": ""
}
documentElement = new HTMLHtmlElement()
// documentElement = watch(documentElement, "document.documentElement")
obj_toString(documentElement, "HTMLHtmlElement")

HTMLDocument = function () {
}
HTMLDocument.prototype.visibilityState = "visible"
HTMLDocument.prototype.body = null
HTMLDocument.prototype.all = all
HTMLDocument.prototype.documentElement = documentElement
HTMLDocument.prototype.cookie = "<REDACTED_COOKIE>"
Object.defineProperty(HTMLDocument.prototype, "removeChild", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function removeChild(tagName) {
        console.log("document.removeChild('" + tagName + "')")
    }
})
Object.defineProperty(HTMLDocument.prototype, "appendChild", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function appendChild(tagName) {
        console.log("document.appendChild('" + tagName + "')")
    }
})
Object.defineProperty(HTMLDocument.prototype, "createExpression", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createExpression(tagName) {
        console.log("document.createExpression('" + tagName + "')")
        if (tagName === "//html") {
            return {}
        }
    }
})
Object.defineProperty(HTMLDocument.prototype, "addEventListener", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function addEventListener(tagName) {
        console.log("document.addEventListener('" + tagName + "')")
    }
})
Object.defineProperty(HTMLDocument.prototype, "getElementById", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getElementById(tagName) {
        console.log("document.getElementById('" + tagName + "')")
        if (tagName === "root-hammerhead-shadow-ui") {
            return null
        }
        if (tagName === "a") {
            return null
        }
    }
})
Object.defineProperty(HTMLDocument.prototype, "getElementsByTagName", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getElementsByTagName(tagName) {
        console.log("document.getElementsByTagName('" + tagName + "')")
        if (tagName === "script") {
            return script
        }
        if (tagName === "meta") {
            return meta
        }
        if (tagName === "base") {
            return base
        }
    }
})
Object.defineProperty(HTMLDocument.prototype, "createElement", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function createElement(tagName) {
        console.log("document.createElement('" + tagName + "')")
        if (tagName === "div") {
            return div
        }
        if (tagName === "form") {
            return from
        }
        if (tagName === "input") {
            return input
        }
    }
})
document = new HTMLDocument()
// document = watch(document, "document")
obj_toString(document, "HTMLDocument")

Location = function () {
}
Object.assign(Location.prototype, {
    "ancestorOrigins": {},
    "href": "https://www.ouyeel.com/intl/#/mall?code=MENU_A",
    "origin": "https://www.ouyeel.com",
    "protocol": "https:",
    "host": "www.ouyeel.com",
    "hostname": "www.ouyeel.com",
    "port": "",
    "pathname": "/intl/",
    "search": "",
    "hash": "#/mall?code=MENU_A"
})
// Location.prototype = {
//     "ancestorOrigins": {},
//     "href": "https://www.ouyeel.com/intl/#/mall?code=MENU_A",
//     "origin": "https://www.ouyeel.com",
//     "protocol": "https:",
//     "host": "www.ouyeel.com",
//     "hostname": "www.ouyeel.com",
//     "port": "",
//     "pathname": "/intl/",
//     "search": "",
//     "hash": "#/mall?code=MENU_A"
// }
location = new Location()
// location = watch(location, "location")
obj_toString(location, "Location")

Storage = function () {
}
Object.assign(Storage.prototype, {
    "_$rc": "<REDACTED_LOCAL_STORAGE_TOKEN>",
    "__ETAG__CNA__ID__": "<REDACTED_ETAG>",
    "__#classType": "localStorage",
    "imprint": "<REDACTED_IMPRINT>",
    "$_YWTU": "<REDACTED>",
    "$_YVTX": "WsE"
})
// Storage.prototype = {
//     "_$rc": "<REDACTED_LOCAL_STORAGE_TOKEN>",
//     "__ETAG__CNA__ID__": "<REDACTED_ETAG>",
//     "__#classType": "localStorage",
//     "imprint": "<REDACTED_IMPRINT>",
//     "$_YWTU": "<REDACTED>",
//     "$_YVTX": "WsE"
// }
Object.defineProperty(Storage.prototype, "removeItem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function removeItem(tagName) {
        console.log("localStorage.removeItem('" + tagName + "')")
    }
})
Object.defineProperty(Storage.prototype, "getItem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getItem(tagName) {
        console.log("localStorage.getItem('" + tagName + "')")
    }
})
Object.defineProperty(Storage.prototype, "setItem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function setItem(tagName) {
        console.log("localStorage.setItem('" + tagName + "')")
    }
})
localStorage = new Storage()
// localStorage = watch(localStorage, "localStorage")
obj_toString(localStorage, "Storage")

Storage = function () {
}
// Storage.prototype = {
//     "$_YWTU": "<REDACTED>",
//     "$_YVTX": "WsE"
// }
Object.assign(Storage.prototype, {
    "$_YWTU": "<REDACTED>",
    "$_YVTX": "WsE"
})
Object.defineProperty(Storage.prototype, "getItem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function getItem(tagName) {
        console.log("sessionStorage.getItem('" + tagName + "')")
    }
})
Object.defineProperty(Storage.prototype, "setItem", {
    writable: true,
    enumerable: true,
    configurable: true,
    value: function setItem(tagName) {
        console.log("sessionStorage.setItem('" + tagName + "')")
    }
})
sessionStorage = new Storage()
// sessionStorage = watch(sessionStorage, "sessionStorage")
obj_toString(sessionStorage, "Storage")

Screen = function () {
}
Screen.prototype = {
    "availHeight": 768,
    "availWidth": 1024,
    "colorDepth": 24,
    "height": 768,
    "pixelDepth": 24,
    "width": 1024
}
screen = new Screen()
// screen = watch(screen, "screen")
obj_toString(screen, "Screen")


占位符2
// require("./ts")

require("./ts_")


function get_cookie() {
    return document.cookie
}


function get_curr() {
    var g = new XMLHttpRequest();
    g.open("POST", "/search-ng/commoditySearch/queryCommodityResult", true);
    return req_param;
}






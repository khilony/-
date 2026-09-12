const { resolve } = require("path");

var __filename = undefined;
var __dirname = undefined;
delete navigator;
delete localStorage;
delete sessionStorage;
delete global;
delete process;
delete buffer;
const font_map = require("./font.json");

function obj_toString(obj, name) {
  Object.defineProperty(obj, Symbol.toStringTag, {
    value: name,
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

function watch(obj, name) {
  return new Proxy(obj, {
    get: function (target, property, receiver) {
      var value = Reflect.get(target, property, receiver);
      console.log(
        "Get ||",
        "对象==>",
        name,
        "|| 属性==>",
        property,
        "|| 值==>",
        value,
      );
      return value;
    },
    set: function (target, property, value, receiver) {
      console.log(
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
      console.log(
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

      console.log(
        "GetPrototypeOf ||",
        "对象==>",
        name,
        "|| 原型对象==>",
        proto,
      );

      return proto;
    },
    // ownKeys: function (target) {
    //   var keys = Reflect.ownKeys(target);

    //   console.log("OwnKeys ||", "对象==>", name, "|| 所有键名==>", keys);

    //   return keys;
    // },
    construct: function (target, argumentsList, newTarget) {
      var instance = Reflect.construct(target, argumentsList, newTarget);

      console.log(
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

      console.log(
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
Storage = function () {};
secureNative(Storage, "Storage");
Storage.prototype.removeItem = function (args) {
  console.log("removeItem", ...arguments);
};
secureNative(Storage.prototype.removeItem, "removeItem");

Storage.prototype.getItem = function (args) {
  console.log("getItem", ...arguments);
};
secureNative(Storage.prototype.getItem, "getItem");

Storage.prototype.setItem = function (args) {
  console.log("setItem", ...arguments);
};
secureNative(Storage.prototype.setItem, "setItem");

localStorage = {};
Object.setPrototypeOf(localStorage, Storage.prototype);
obj_toString(localStorage, "Storage");
localStorage = watch(localStorage, "localStorage");

sessionStorage = {};
Object.setPrototypeOf(sessionStorage, Storage.prototype);
obj_toString(sessionStorage, "Storage");
sessionStorage = watch(sessionStorage, "sessionStorage");

Navigator = function () {};
secureNative(Navigator, "Navigator");
Object.defineProperty(Navigator.prototype, "getBattery", {
  value: function getBattery(args) {
    console.log("getBattery", ...arguments);
    return new Promise((resolve) => {
      const battery = watch(
        {
          chargingTime: 0,
          dischargingTime: Infinity,
          level: 1,
          charging: true,
          then: watch(function (onFulfilled, onRejected) {
            console.log("BatteryManager.then called");
            if (typeof onFulfilled === "function") {
              onFulfilled({
                chargingTime: 0,
                dischargingTime: Infinity,
                level: 1,
                charging: true,
              });
            }
          }, "BatteryManager.then"),
        },
        "BatteryManager",
      );
      resolve(battery);
    });
  },
});
Object.assign(Navigator.prototype, {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
  webkitPersistentStorage: watch({}, "navigator.webkitPersistentStorage"),
  mimeTypes: watch({}, "navigator.mimeTypes"),
  languages: ["zh-CN"],
  webdriver: false,
  connection: watch({}, "navigator.connection"),
  platform: "MacIntel",
});
navigator = {};
Object.setPrototypeOf(navigator, Navigator.prototype);
obj_toString(navigator, "Navigator");
navigator = watch(navigator, "navigator");

Location = function () {};
secureNative(Location, "Location");
location = {
  ancestorOrigins: {},
  href: "https://www.ouyeel.com/steel/search?pageIndex=0&pageSize=50&channel=RJ",
  origin: "https://www.ouyeel.com",
  protocol: "https:",
  host: "www.ouyeel.com",
  hostname: "www.ouyeel.com",
  port: "",
  pathname: "/steel/search",
  search: "?pageIndex=0&pageSize=50&channel=RJ",
  hash: "",
};
location.replace = function replace(args) {};
secureNative(location.replace, "replace");
obj_toString(location, "Location");
Object.setPrototypeOf(location, Location.prototype);
location = watch(location, "location");

style_ = watch({}, "span.style");
HTMLSpanElement = watch(function HTMLSpanElement() {}, "HTMLSpanElement");
secureNative(HTMLSpanElement, "HTMLSpanElement");
span = {
  style: style_,
  offsetWidth: 1213,
  offsetHeight: 160,
};
obj_toString(span, "HTMLSpanElement");
Object.setPrototypeOf(span, HTMLSpanElement.prototype);
span = watch(span, "document.createElement('div').children[0]");

var _fontFamily;
Object.defineProperty(style_, "fontFamily", {
  configurable: true,
  enumerable: true,
  get: function () {
    return _fontFamily || "";
  },
  set: function (val) {
    _fontFamily = val;
    if (font_map[val]) {
      span.offsetWidth = font_map[val].offsetWidth;
      span.offsetHeight = font_map[val].offsetHeight;
    }
  },
});

HTMLDivElement = watch(function HTMLDivElement() {}, "HTMLDivElement");
secureNative(HTMLDivElement, "HTMLDivElement");
Object.defineProperty(HTMLDivElement.prototype, "getElementsByTagName", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getElementsByTagName(args) {
    console.log("div.getElementsByTagName", ...arguments);
    if (args === "i") {
      return watch([], "i");
    }
  },
});
div = {
  style: {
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
  },
  children: watch([span], "document.createElement('div').children"),
};
Object.setPrototypeOf(div, HTMLDivElement.prototype);
obj_toString(div, "HTMLDivElement");
div = watch(div, "document.createElement('div')");

HTMLHeadElement = function () {};
secureNative(HTMLHeadElement, "HTMLHeadElement");
Object.defineProperty(HTMLHeadElement.prototype, "removeChild", {
  value: function removeChild(args) {
    console.log("document.head.removeChild", ...arguments);
  },
});
secureNative(HTMLHeadElement.prototype.removeChild, "removeChild");
head = {};
obj_toString(head, "HTMLHeadElement");
Object.setPrototypeOf(head, HTMLHeadElement.prototype);
head = watch(head, "document.head");

HTMLScriptElement = function () {};
secureNative(HTMLScriptElement, "HTMLScriptElement");
Object.defineProperty(HTMLScriptElement.prototype, "getAttribute", {
  value: function getAttribute(args) {
    console.log("getAttribute", ...arguments);
    if (args === "r") {
      return "m";
    }
  },
});
secureNative(HTMLScriptElement.prototype.getAttribute, "getAttribute");

script0 = {
  parentElement: head,
};
Object.setPrototypeOf(script0, HTMLScriptElement.prototype);
obj_toString(script0, "HTMLScriptElement");
script0 = watch(script0, "script0");

script1 = {
  parentElement: head,
};
Object.setPrototypeOf(script1, HTMLScriptElement.prototype);
obj_toString(script1, "HTMLScriptElement");
script1 = watch(script1, "script1");

HTMLMetaElement = function () {};
secureNative(HTMLMetaElement, "HTMLMetaElement");
Object.defineProperty(HTMLMetaElement.prototype, "getAttribute", {
  value: function getAttribute(args) {
    console.log("getAttribute", ...arguments);
    if (args === "r") {
      return "m";
    }
  },
});
secureNative(HTMLMetaElement.prototype.getAttribute, "getAttribute");

meta0 = {};
Object.setPrototypeOf(meta0, HTMLMetaElement.prototype);
obj_toString(meta0, "HTMLMetaElement");
meta0 = watch(meta0, "meta0");

meta1 = {
  parentNode: head,
  content:
    "uFv1JVC9kQLoI4ACmwdlEli8xv860AU_DzpwuFzcJs_53tJFeyaue_32jdnfeuwU_JeQh2V6.T8EPWfd8U4.oS3I4Q7_V.0NBoI5.vswWAgvoIOAzwTmIr3D51Y7glArpolRFe_lGPOGJZcOEz2A8bD_SNHKNvus4pmv9z6_G007RmfGjhUYLweVJCC6TY5ALZmVkHiLO1MQ_YmibrXhHE0D2.BN8GQRZA_4Cd7SYu7",
};
Object.setPrototypeOf(meta1, HTMLMetaElement.prototype);
obj_toString(meta1, "HTMLMetaElement");
meta1 = watch(meta1, "meta1");

HTMLHtmlElement = function () {};
secureNative(HTMLHtmlElement, "HTMLHtmlElement");
Object.defineProperty(HTMLHtmlElement.prototype, "getAttribute", {
  value: function getAttribute(args) {
    console.log("getAttribute", ...arguments);
    return null;
  },
});
Object.defineProperty(HTMLHtmlElement.prototype, "addEventListener", {
  value: function addEventListener(args) {
    console.log("addEventListener", ...arguments);
  },
});
html = {};
html.style = {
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
};
Object.setPrototypeOf(html, HTMLHtmlElement.prototype);
obj_toString(html, "HTMLHtmlElement");
html = watch(html, "documentElement");

HTMLAllCollection = function () {};
secureNative(HTMLAllCollection, "HTMLAllCollection");
all = {};
all.length = 3;
Object.setPrototypeOf(all, HTMLAllCollection.prototype);
obj_toString(all, "HTMLAllCollection");
all = watch(all, "document.all");

HTMLFormElement = function () {};
secureNative(HTMLFormElement, "HTMLFormElement");
form = {};
Object.setPrototypeOf(form, HTMLFormElement.prototype);
obj_toString(form, "HTMLFormElement");
form = watch(form, "form");

HTMLInputElement = function () {};
secureNative(HTMLInputElement, "HTMLInputElement");
input = {};
Object.setPrototypeOf(input, HTMLInputElement.prototype);
obj_toString(input, "HTMLInputElement");
input = watch(input, "input");

HTMLAnchorElement = function () {};
secureNative(HTMLAnchorElement, "HTMLAnchorElement");
a = {};
Object.assign(a, {
  protocol: "https:",
  hostname: "www.ouyeel.com",
  port: "",
  pathname: "/search-ng/commoditySearch/queryCommodityResult",
  hash: "",
  search: "",
});
Object.setPrototypeOf(a, HTMLAnchorElement.prototype);
obj_toString(a, "HTMLAnchorElement");
a = watch(a, "a");

XPathExpression = function () {};
secureNative(XPathExpression, "XPathExpression");
xp = {};
Object.setPrototypeOf(xp, XPathExpression.prototype);
obj_toString(xp, "XPathExpression");
xp = watch(xp, "xp");

Document = function () {
};
secureNative(Document, "Document");
Object.defineProperty(Document.prototype, "removeChild", {
  value: function removeChild(args) {
    console.log("document.appendChild", ...arguments);
  },
});
secureNative(Document.prototype.removeChild, "removeChild");
Object.defineProperty(Document.prototype, "appendChild", {
  value: function appendChild(args) {
    console.log("document.appendChild", ...arguments);
  },
});
secureNative(Document.prototype.appendChild, "appendChild");

Object.defineProperty(Document.prototype, "getElementById", {
  value: function getElementById(args) {
    console.log("document.getElementById('" + args + "')");
  },
});
secureNative(Document.prototype.getElementById, "getElementById");

Object.defineProperty(Document.prototype, "addEventListener", {
  value: function addEventListener(args) {
    console.log("document.addEventListener('" + args + "')");
  },
});
secureNative(Document.prototype.addEventListener, "addEventListener");

Object.defineProperty(Document.prototype, "createExpression", {
  value: function createExpression(args) {
    console.log("document.createExpression('" + args + "')");
    if (args === "//html") {
      return xp;
    }
  },
});
secureNative(Document.prototype.createExpression, "createExpression");

Object.defineProperty(Document.prototype, "getElementsByTagName", {
  value: function appendChild(args) {
    console.log("document.getElementsByTagName('" + args + "')");
    if (args === "script") {
      return [script0, script1];
    }
    if (args === "meta") {
      return [meta0, meta1];
    }
    if (args === "base") {
      return [];
    }
  },
});
secureNative(Document.prototype.getElementsByTagName, "getElementsByTagName");

Object.defineProperty(Document.prototype, "createElement", {
  value: function createElement(args) {
    console.log('document.createElement("' + args + '")');
    if (args === "div") {
      return div;
    }
    if (args === "form") {
      return form;
    }
    if (args === "input") {
      return input;
    }
    if (args === "a") {
      return a;
    }
    if (args === "canvas") {
    }
  },
});
secureNative(Document.prototype.createElement, "createElement");
HTMLDocument = function () {};
secureNative(HTMLDocument, "HTMLDocument");
Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
document = {
  documentElement: html,
  visibilityState: "visible",
  all: all,
  body: null,
  characterSet: "UTF-8",
  charset: "UTF-8",
};
Object.setPrototypeOf(document, HTMLDocument.prototype);
obj_toString(document, "HTMLDocument");
document = watch(document, "document");

Window = function () {};
secureNative(Window, "Window");

var eventObj = {
  load: [],
  beforeunload: [],
  unload: [],
};
Object.defineProperty(Window.prototype, "addEventListener", {
  value: function addEventListener(args) {
    console.log("window.addEventListener", ...arguments);
    if (args in eventObj) {
      eventObj[args].push(arguments[1]);
    }
  },
});
window = top = self = globalThis;
window.DOMParser = function DOMParser(args) {
};
secureNative(window.DOMParser, "DOMParser");
window.open = function open(args) {
};
secureNative(window.open, "open");

MutationObserver = function (args) {
  console.log(arguments);
};
secureNative(MutationObserver, "MutationObserver");
MutationObserver.prototype = watch(
  {
    observe: function observe(args) {
      console.log("observe", args);
    },
  },
  "MutationObserver.prototype",
);
window.MutationObserver = MutationObserver;

XMLHttpRequest = function XMLHttpRequest() {};
secureNative(XMLHttpRequest, "XMLHttpRequest");
XMLHttpRequest.prototype.open = function open(args) {
  res = arguments[1];
};
secureNative(XMLHttpRequest.prototype.send, "send");
window.XMLHttpRequest = XMLHttpRequest;

IDBFactory = function IDBFactory(args) {
  console.log("IDBFactory", ...arguments);
};
secureNative(IDBFactory, "IDBFactory");
indexedDB = {};
indexedDB.open = function open(args) {};
secureNative(indexedDB.open, "open");
Object.setPrototypeOf(indexedDB, IDBFactory.prototype);
obj_toString(indexedDB, "IDBFactory");
indexedDB = watch(indexedDB, "indexedDB");

window.indexedDB = indexedDB;
window.chrome = watch(
  {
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
  },
  "window.chrome",
);
window.clientInformation = navigator;
window.name =
  "&$_YWTU=<REDACTED>&$_YVTX=Wq&vdFm=";
Object.setPrototypeOf(window, Window.prototype);
obj_toString(window, "Window");
window = watch(window, "window");

require("./ts");
require("./ts_");

HTMLBodyElement = function () {};
secureNative(HTMLBodyElement, "HTMLBodyElement");
body = {
  tagName: "BODY",
  firstChild: watch(
    {
      nodeType: 3,
      firstChild: null,
      nextSibling: watch(
        {
          nodeType: 1,
          firstChild: watch(
            {
              nodeType: 3,
              firstChild: null,
              nextSibling: null,
            },
            "body.firstChild.nextSibling.firstChild",
          ),
          nextSibling: null,
          tagName: "SCRIPT",
          getAttribute: function getAttribute(args) {
            console.log(
              "body.firstChild.nextSibling.getAttribute",
              ...arguments,
            );
            if (args === "r") {
              return "m";
            }
          },
        },
        "body.firstChild.nextSibling",
      ),
    },
    "body.firstChild",
  ),
};
body.getAttribute = function getAttribute(args) {
  console.log("body.getAttribute", ...arguments);
  return null;
};
secureNative(body.getAttribute, "getAttribute");

body.removeChild = function removeChild(args) {
  console.log("body.removeChild", ...arguments);
};
secureNative(body.removeChild, "removeChild");

body.appendChild = function appendChild(args) {
  console.log("body.appendChild", ...arguments);
};
secureNative(body.appendChild, "appendChild");

Object.setPrototypeOf(body, HTMLBodyElement.prototype);
obj_toString(body, "HTMLBodyElement");
body = watch(body, "document.body");
body.firstChild.nextSibling.parentElement = body;

document.body = body;

_$gC();

function triggerEventAsync(type) {
  var callbacks = eventObj[type] || [];
  var p = Promise.resolve();
  callbacks.forEach(function (callback) {
    p = p.then(function () {
      console.log("触发 " + type + " 事件");
      callback({ type: type, target: window });
    });
  });
  return p;
}

var types = ["load", "beforeunload", "unload"];
var p = Promise.resolve();
types.forEach(function (type) {
  p = p.then(function () {
    return triggerEventAsync(type);
  });
});
p.then(function () {
  console.log("所有事件触发完成");
  if (document.cookie.length > 400) {
    console.log(document.cookie);
  }
});

console.log(document.cookie);

var h = new XMLHttpRequest();
h.open("POST", "/search-ng/commoditySearch/queryCommodityResult", !0);
console.log(res);

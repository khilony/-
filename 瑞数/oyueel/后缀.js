/**
 * ═══════════════════════════════════════════════════════════
 *  watch() 的 onGet/onSet 回调用法说明:
 *
 *  回调接收的是一个 info 对象，里面包含访问的详细信息：
 *    { target, property, value, name, descriptor, receiver }
 *
 *  ✅ 正确写法（解构）:
 *    watch(obj, "name", {
 *      onGet: ({ target, property, value }) => {
 *      },
 *    });
 *
 *  ✅ 正确写法（info 对象）:
 *    watch(obj, "name", {
 *      onGet: (info) => {
 *      },
 *    });
 *
 *  ❌ 错误写法（property 不是字符串，是整个 info 对象）:
 *    watch(obj, "name", {
 *      onGet: (property) => {
 *        if (property === "xxx") { ... }  // 永远不会触发！
 *      },
 *    });
 * ═══════════════════════════════════════════════════════════
 */
const _process = process; // 先备份（后续可能需要）

const {
  watch, // watch(obj, name, options?)              Proxy 监控器，15种trap
  watchAll, // watchAll(obj, name, options?)           递归批量包装对象树
  watchWithReporter, // watchWithReporter(obj, name, options?)  监控+自动生成缺失报告
  protectFunction, // protectFunction(fn, 'name')             fn.toString() → [native code]
  protectObject, // protectObject(obj, 'ClassName', mode?)  Object.prototype.toString.call → [object ClassName]
  protectAllToString, // protectAllToString()                   一键保护所有内置对象
  secureNative, // protectFunction 的别名
  hideProxyConstructor, // hideProxyConstructor()                 全局隐藏Proxy
} = require("env-framework");
const font_map = require("./font.json");

delete navigator;
delete global;
delete process;
delete localStorage;
delete module;
delete exports;
delete setImmediate;
delete clearImmediate;
var __filename = undefined;
var __dirname = undefined;

var li = [];
// ════════════════════════════════════════════════════════════
// Storage - localStorage / sessionStorage
// ════════════════════════════════════════════════════════════
Storage = watch(function Storage() {}, "Storage");
protectFunction(Storage, "Storage");
Object.defineProperty(Storage.prototype, "getItem", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getItem(args) {
    console.log("getItem", ...arguments);
  },
});
Object.defineProperty(Storage.prototype, "setItem", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function setItem(args) {
    console.log("setItem", ...arguments);
  },
});
Object.defineProperty(Storage.prototype, "removeItem", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function removeItem(args) {
    console.log("removeItem", ...arguments);
  },
});

localStorage = {};
Object.setPrototypeOf(localStorage, Storage.prototype);
protectObject(localStorage, "Storage");
localStorage = watch(localStorage, "localStorage");

sessionStorage = {};
Object.setPrototypeOf(sessionStorage, Storage.prototype);
protectObject(sessionStorage, "Storage");
sessionStorage = watch(sessionStorage, "sessionStorage");

// ════════════════════════════════════════════════════════════
// Screen - 屏幕信息
// ════════════════════════════════════════════════════════════
Screen = watch(function Screen() {}, "Screen");
protectFunction(Screen, "Screen");
Object.assign(Screen.prototype, {
  availHeight: 983,
  availLeft: 0,
  availTop: 34,
  availWidth: 1710,
  colorDepth: 30,
  pixelDepth: 30,
  height: 1107,
  width: 1710,
  onchange: null,
  isExtended: false,
});
screen = {};
Object.setPrototypeOf(screen, Screen.prototype);
protectObject(screen, "Screen");
screen = watch(screen, "screen");

// ════════════════════════════════════════════════════════════
// Location - URL 信息（需要补全 href / protocol / host 等）
// ════════════════════════════════════════════════════════════
Location = watch(function Location() {}, "Location");
protectFunction(Location, "Location");
Object.defineProperty(Location.prototype, "replace", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function replace(args) {
    console.log("location.replace", ...arguments);
  },
});
location = {};
Object.assign(location, {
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
});
Object.assign(location, {});
Object.setPrototypeOf(location, Location.prototype);
protectObject(location, "Location");
location = watch(location, "location");

// ════════════════════════════════════════════════════════════
// Navigator - 浏览器信息（需要补全 plugins / mimeTypes）
// ════════════════════════════════════════════════════════════
DeprecatedStorageQuota = watch(
  function DeprecatedStorageQuota() {},
  "DeprecatedStorageQuota",
);
protectFunction(DeprecatedStorageQuota, "DeprecatedStorageQuota");
webkitPersistentStorage = {};
protectObject(webkitPersistentStorage, "DeprecatedStorageQuota");
Object.setPrototypeOf(
  webkitPersistentStorage,
  DeprecatedStorageQuota.prototype,
);
webkitPersistentStorage = watch(
  webkitPersistentStorage,
  "navigator.webkitPersistentStorage",
);

NetworkInformation = watch(
  function NetworkInformation() {},
  "NetworkInformation",
);
protectFunction(NetworkInformation, "NetworkInformation");
connection = {};
protectObject(connection, "NetworkInformation");
Object.setPrototypeOf(connection, NetworkInformation.prototype);
connection = watch(connection, "navigator.NetworkInformation");

LockManager = watch(function LockManager() {}, "LockManager");
protectFunction(LockManager, "LockManager");
locks = {};
protectObject(locks, "LockManager");
Object.setPrototypeOf(locks, LockManager.prototype);
locks = watch(locks, "navigator.locks");

Navigator = watch(function Navigator() {}, "Navigator");
protectFunction(Navigator, "Navigator");
Object.assign(Navigator.prototype, {
  appCodeName: "Mozilla",
  appName: "Netscape",
  appVersion:
    "5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
  language: "zh-CN",
  languages: ["zh-CN"],
  platform: "MacIntel",
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
  vendor: "Google Inc.",
  hardwareConcurrency: 8,
  deviceMemory: 16,
  webkitPersistentStorage: webkitPersistentStorage,
  connection: connection,
  productSub: "20030107",
  doNotTrack: null,
  product: "Gecko",
  maxTouchPoints: 0,
  locks: locks,
});
Object.defineProperty(Navigator.prototype, "webdriver", {
  configurable: true,
  enumerable: true,
  get: function () {
    return false;
  },
  set: undefined,
});
Object.defineProperty(Navigator.prototype, "plugins", {
  configurable: true,
  enumerable: true,
  get: function () {
    return watch(
      {
        length: 5,
        0: watch(
          {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "PDF Viewer",
          },
          "navigator.plugins[0]",
        ),
        1: watch(
          {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "Chrome PDF Viewer",
          },
          "navigator.plugins[1]",
        ),
        2: watch(
          {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "Chromium PDF Viewer",
          },
          "navigator.plugins[2]",
        ),
        3: watch(
          {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "Microsoft Edge PDF Viewer",
          },
          "navigator.plugins[3]",
        ),
        4: watch(
          {
            description: "Portable Document Format",
            filename: "internal-pdf-viewer",
            name: "WebKit built-in PDF",
          },
          "navigator.plugins[4]",
        ),
      },
      "navigator.plugins",
    );
  },
  set: undefined,
});
Object.defineProperty(Navigator.prototype, "mimeTypes", {
  configurable: true,
  enumerable: true,
  get: function () {
    return watch(
      {
        length: 2,
        0: watch(
          {
            description: "Portable Document Format",
            suffixes: "pdf",
            type: "application/pdf",
          },
          "navigator.mimeTypes[0]",
        ),
        1: watch(
          {
            description: "Portable Document Format",
            suffixes: "pdf",
            type: "application/pdf",
          },
          "navigator.mimeTypes[1]",
        ),
      },
      "navigator.mimeTypes",
    );
  },
  set: undefined,
});
Object.defineProperty(Navigator.prototype, "getBattery", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function getBattery() {
    console.log("navigator.getBattery", ...arguments);
    return new Promise((resolve) => {
      const battery = watch(
        {
          chargingTime: 0,
          dischargingTime: Infinity,
          level: 1,
          charging: true,
          then: watch(function (onFulfilled, onRejected) {
            console.log("BatteryManager.then called");
            // ✅ 关键：执行回调！Promise 机制需要这步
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
  }, "navigator.getBattery"),
});
Object.defineProperty(Navigator.prototype, "vibrate", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function vibrate() {
    console.log("navigator.vibrate", ...arguments);
  }, "navigator.vibrate"),
});
protectFunction(Navigator.prototype.vibrate, "vibrate");
navigator = {};
Object.setPrototypeOf(navigator, Navigator.prototype);
protectObject(navigator, "Navigator");
navigator = watch(navigator, "navigator");
// navigator = watch(navigator, "navigator", {
//   onGet: ({ target, property }) => {
//     if (target[property] === undefined && !li.includes(property)) {
//       li.push(property);
//       console.log("navigator.getproperty", property);
//     }
//   },
// });

// ════════════════════════════════════════════════════════════
// Document - DOM 文档对象（需要补全 cookie / createElement 等）
// ════════════════════════════════════════════════════════════
HTMLHeadElement = watch(function HTMLHeadElement() {}, "HTMLHeadElement");
protectFunction(HTMLHeadElement, "HTMLHeadElement");
Object.defineProperty(HTMLHeadElement.prototype, "removeChild", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function removeChild(args) {
    console.log("document.head.removeChild", ...arguments);
  },
});
head = {};
Object.setPrototypeOf(head, HTMLHeadElement.prototype);
protectObject(head, "HTMLHeadElement");
head = watch(head, "document.head");

CSSStyleDeclaration = watch(
  function CSSStyleDeclaration() {},
  "CSSStyleDeclaration",
);
protectFunction(CSSStyleDeclaration, "CSSStyleDeclaration");
style = {};
Object.assign(style, {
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
  columnRuleColor: "",
  columnRuleStyle: "",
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
  rubyAlign: "",
  rubyPosition: "",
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
});
protectObject(style, "CSSStyleDeclaration");
Object.setPrototypeOf(style, CSSStyleDeclaration.prototype);
style = watch(style, "style");

style_ = watch({}, "span.style");
HTMLSpanElement = watch(function HTMLSpanElement() {}, "HTMLSpanElement");
protectFunction(HTMLSpanElement, "HTMLSpanElement");
span = {
  style: style_,
  offsetWidth: 1213,
  offsetHeight: 160,
};
protectObject(span, "HTMLSpanElement");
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
protectFunction(HTMLDivElement, "HTMLDivElement");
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
  style: style,
  children: watch([span], "document.createElement('div').children"),
};
Object.setPrototypeOf(div, HTMLDivElement.prototype);
protectObject(div, "HTMLDivElement");
div = watch(div, "document.createElement('div')");

HTMLScriptElement = watch(function HTMLScriptElement() {}, "HTMLScriptElement");
protectFunction(HTMLScriptElement, "HTMLScriptElement");
Object.defineProperty(HTMLScriptElement.prototype, "getAttribute", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getAttribute(args) {
    console.log("getAttribute", ...arguments);
    if (args === "r") {
      return "m";
    }
  },
});

script0 = {
  parentElement: head,
};
Object.setPrototypeOf(script0, HTMLScriptElement.prototype);
protectObject(script0, "HTMLScriptElement");
script0 = watch(script0, "document.getElementsByTagName('script')[0]");

script1 = {
  parentElement: head,
};
Object.setPrototypeOf(script1, HTMLScriptElement.prototype);
protectObject(script1, "HTMLScriptElement");
script1 = watch(script1, "document.getElementsByTagName('script')[1]");

HTMLMetaElement = watch(function HTMLMetaElement() {}, "HTMLMetaElement");
protectFunction(HTMLMetaElement, "HTMLMetaElement");
Object.defineProperty(HTMLMetaElement.prototype, "getAttribute", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getAttribute(args) {
    console.log("getAttribute", ...arguments);
    if (args === "r") {
      return "m";
    }
  },
});
meta0 = {};
Object.setPrototypeOf(meta0, HTMLMetaElement.prototype);
protectObject(meta0, "HTMLMetaElement");
meta0 = watch(meta0, "document.getElementsByTagName('meta')[0]");

meta1 = {
  parentNode: head,
  content:
    ".bKxqOnV2tNLZ8MbuA6wNgktOSi8MvVvnEQjE0idJLUD7Wsr90yAa3LgFjEIuTVLo5YnN3KWwfy_2kwFdbk.gmvvXpUYD0ZRg.4GuwfEyBfxGQMQisT86DdVib6AsZutdCD9clRImyS35i_X6iXdzdW7heaOgDQzGtXfnsYyXS1j2ED.MA2WFlG.YmeJ3zGqfECXNGalI9BdkHrI5bAgpaIfr7jPcgX0JLg_MNAWi1Z",
};
Object.setPrototypeOf(meta1, HTMLMetaElement.prototype);
protectObject(meta1, "HTMLMetaElement");
meta0 = watch(meta1, "document.getElementsByTagName('meta')[1]");

XPathExpression = watch(function XPathExpression() {}, "XPathExpression");
protectFunction(XPathExpression, "XPathExpression");
xpath = {};
Object.setPrototypeOf(xpath, XPathExpression.prototype);
protectObject(xpath, "XPathExpression");
xpath = watch(xpath, "xpath");

HTMLHtmlElement = watch(function HTMLHtmlElement() {}, "HTMLHtmlElement");
protectFunction(HTMLHtmlElement, "HTMLHtmlElement");
Object.defineProperty(HTMLHtmlElement.prototype, "getAttribute", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getAttribute(args) {
    console.log("document.documentElement.getAttribute", ...arguments);
    return null;
  },
});
Object.defineProperty(HTMLHtmlElement.prototype, "addEventListener", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function addEventListener(args) {
    console.log("document.documentElement.addEventListener", ...arguments);
    return null;
  },
});
html = {
  style: style,
};
protectObject(html, "HTMLHtmlElement");
Object.setPrototypeOf(html, HTMLHtmlElement.prototype);
html = watch(html, "document.documentElement");

HTMLFormElement = watch(function HTMLFormElement() {}, "HTMLFormElement");
protectFunction(HTMLFormElement, "HTMLFormElement");
form = {};
Object.setPrototypeOf(form, HTMLFormElement.prototype);
protectObject(form, "HTMLFormElement");
form = watch(form, "document.createElement('form')");

HTMLInputElement = watch(function HTMLInputElement() {}, "HTMLInputElement");
protectFunction(HTMLInputElement, "HTMLInputElement");
input = {};
Object.setPrototypeOf(input, HTMLInputElement.prototype);
protectObject(input, "HTMLInputElement");
input = watch(input, "document.createElement('input')");

HTMLAnchorElement = watch(function HTMLAnchorElement() {}, "HTMLAnchorElement");
protectFunction(HTMLAnchorElement, "HTMLAnchorElement");
a = {};
Object.assign(a, {
  protocol: "https:",
  hostname: "www.ouyeel.com",
  port: "",
  pathname: "/search-ng/commoditySearch/queryCommodityResult",
  search: "",
  hash: "",
});
Object.setPrototypeOf(a, HTMLAnchorElement.prototype);
protectObject(a, "HTMLAnchorElement");
a = watch(a, "document.createElement('a')");

CanvasRenderingContext2D = watch(
  function CanvasRenderingContext2D() {},
  "CanvasRenderingContext2D",
);
protectFunction(CanvasRenderingContext2D, "CanvasRenderingContext2D");
Object.defineProperty(CanvasRenderingContext2D.prototype, "fillRect", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function fillRect(args) {
    console.log(
      "document.createElement('canvas').getContext('2d').fillRect",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(CanvasRenderingContext2D.prototype, "fillText", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function fillText(args) {
    console.log(
      "document.createElement('canvas').getContext('2d').fillText",
      ...arguments,
    );
    return undefined;
  },
});
ctx = {};
Object.setPrototypeOf(ctx, CanvasRenderingContext2D.prototype);
protectObject(ctx, "CanvasRenderingContext2D");
ctx = watch(ctx, "document.createElement('canvas').getContext('2d')");

WebGLBuffer = watch(function WebGLBuffer() {}, "WebGLBuffer");
protectFunction(WebGLBuffer, "WebGLBuffer");
buffer = {};
Object.setPrototypeOf(buffer, WebGLBuffer.prototype);
protectObject(buffer, "WebGLBuffer");
buffer = watch(
  buffer,
  "document.createElement('canvas').getContext('webgl').createBuffer()",
);

WebGLProgram = watch(function WebGLProgram() {}, "WebGLProgram");
protectFunction(WebGLProgram, "WebGLProgram");
program = {};
Object.setPrototypeOf(program, WebGLProgram.prototype);
protectObject(program, "WebGLProgram");
program = watch(
  program,
  "document.createElement('canvas').getContext('webgl').createProgram()",
);

WebGLShader = watch(function WebGLShader() {}, "WebGLShader");
protectFunction(WebGLShader, "WebGLShader");
shader = {};
Object.setPrototypeOf(shader, WebGLShader.prototype);
protectObject(shader, "WebGLShader");
shader = watch(
  shader,
  "document.createElement('canvas').getContext('webgl').createShader('35633')",
);

WebGLRenderingContext = watch(
  function WebGLRenderingContext() {},
  "WebGLRenderingContext",
);
protectFunction(WebGLRenderingContext, "WebGLRenderingContext");
Object.defineProperty(WebGLRenderingContext.prototype, "createBuffer", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createBuffer(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').createBuffer",
      ...arguments,
    );
    return buffer;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "bindBuffer", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function bindBuffer(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').bindBuffer",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "bufferData", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function bufferData(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').bufferData",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "createProgram", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createProgram(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').createProgram",
      ...arguments,
    );
    return program;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "createShader", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createShader(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').createShader",
      ...arguments,
    );
    return shader;
  },
});
Object.assign(WebGLRenderingContext.prototype, {
  ARRAY_BUFFER: 34963,
  STATIC_DRAW: 35044,
  VERTEX_SHADER: 35633,
});
Object.defineProperty(WebGLRenderingContext.prototype, "shaderSource", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function shaderSource(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').shaderSource",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "compileShader", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function compileShader(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').compileShader",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "attachShader", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function attachShader(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').attachShader",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "linkProgram", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function linkProgram(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').linkProgram",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "useProgram", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function useProgram(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').useProgram",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "getAttribLocation", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getAttribLocation(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').getAttribLocation",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "getUniformLocation", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getUniformLocation(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').getUniformLocation",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "vertexAttribPointer", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function vertexAttribPointer(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').vertexAttribPointer",
      ...arguments,
    );
    return undefined;
  },
});
Object.defineProperty(WebGLRenderingContext.prototype, "uniform2f", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function uniform2f(args) {
    console.log(
      "document.createElement('canvas').getContext('webgl').uniform2f",
      ...arguments,
    );
    return undefined;
  },
});
Object.assign(WebGLRenderingContext.prototype, {
  FLOAT: 5126,
});
Object.defineProperty(
  WebGLRenderingContext.prototype,
  "enableVertexAttribArray",
  {
    configurable: true,
    enumerable: true,
    writable: true,
    value: function enableVertexAttribArray(args) {
      console.log(
        "document.createElement('canvas').getContext('webgl').enableVertexAttribArray",
        ...arguments,
      );
      return undefined;
    },
  },
);
gl = {};
Object.setPrototypeOf(gl, WebGLRenderingContext.prototype);
protectObject(gl, "WebGLRenderingContext");
gl = watch(gl, "document.createElement('canvas').getContext('webgl')");

HTMLCanvasElement = watch(function HTMLCanvasElement() {}, "HTMLCanvasElement");
protectFunction(HTMLCanvasElement, "HTMLCanvasElement");
Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getContext(args) {
    console.log("document.createElement('canvas').getContext", ...arguments);
    if (args === "2d") {
      return ctx;
    } else if (args === "webgl" || args === "experimental-webgl") {
      return gl;
    }
  },
});
Object.defineProperty(HTMLCanvasElement.prototype, "toDataURL", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function toDataURL(args) {
    console.log("document.createElement('canvas').toDataURL", ...arguments);
    return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAAyCAYAAAAZUZThAAABmUlEQVR4AezTSW7DMBBFQSH3P3S2hAwTsMAW8ZuVlR0lHKr1/i4/BAh8FRDIVxoPCFyXQLwFBCYCApngeERAIN4BAhOBwkAmu3pEIERAICGDcsw9AgLZ427XEAGBhAzKMfcICGSPu11DBDIDCcF1zHwBgeTP0A0KBQRSiGvpfAGB5M/QDQoFBFKIa+l8AYHcZugrgVFAIKOGzwRuAgK5gfhKYBQQyKjhM4GbgEBuIL4SGAUEMmrUfrZ6oIBAAofmyO8JCOQ9azsFCggkcGiO/J6AQN6ztlOggEACh/Z5ZL+pEhBIlax1WwgIpMUYXaJKQCBVstZtISCQFmN0iSoBgVTJdln38HsI5PAXwPXnAgKZ+3h6uIBADn8BXH8uIJC5j6eHCwjk8Bdg5/UT9hZIwpSccZuAQLbR2zhBQCAJU3LGbQIC2UZv4wQBgSRMyRl/FVj29wJZRmmhjgIC6ThVd1omIJBllBbqKCCQjlN1p2UCAllGaaGOAp+BdLylOxF4KCCQh3D+7QwBgZwxZ7d8KCCQh3D+7QyBfwAAAP//CuBwpAAAAAZJREFUAwDI+QBlglZwDwAAAABJRU5ErkJggg==";
  },
});
canvas = {};
Object.setPrototypeOf(canvas, HTMLCanvasElement.prototype);
protectObject(canvas, "HTMLCanvasElement");
canvas = watch(canvas, "document.createElement('canvas')");

Document = watch(function Document() {}, "Document");
protectFunction(Document, "Document");
Object.defineProperty(Document.prototype, "createElement", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createElement(args) {
    console.log("document.createElement", ...arguments);
    if (args === "div") {
      return div;
    } else if (args === "form") {
      return form;
    } else if (args === "a") {
      return a;
    } else if (args === "input") {
      return input;
    } else if (args === "canvas") {
      return canvas;
    }
  },
});
Object.defineProperty(Document.prototype, "removeChild", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function removeChild(args) {
    console.log("document.removeChild", ...arguments);
  },
});
Object.defineProperty(Document.prototype, "addEventListener", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function addEventListener(args) {
    console.log("document.addEventListener", ...arguments);
  },
});
Object.defineProperty(Document.prototype, "createExpression", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createExpression(args) {
    console.log("document.createExpression", ...arguments);
    return xpath;
  },
});
Object.defineProperty(Document.prototype, "appendChild", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function appendChild(args) {
    console.log("document.appendChild", ...arguments);
  },
});
Object.defineProperty(Document.prototype, "getElementsByTagName", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getElementsByTagName(args) {
    console.log("document.getElementsByTagName", ...arguments);
    if (args === "script") {
      return watch(
        [script0, script1],
        "document.getElementsByTagName('script')",
      );
    } else if (args === "meta") {
      return watch([meta0, meta1], "document.getElementsByTagName('meta')");
    } else if (args === "base") {
      return watch([], "document.getElementsByTagName('base')");
    }
  },
});
Object.defineProperty(Document.prototype, "getElementById", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getElementById(args) {
    console.log("document.getElementById", ...arguments);
    return null;
  },
});
Object.defineProperty(Document.prototype, "createEvent", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function createEvent(args) {
    console.log("document.createEvent", ...arguments);
    if (args === "TouchEvent") {
      var error = new DOMException(
        "Failed to execute 'createEvent' on 'Document': The provided event type ('TouchEvent') is invalid.",
        "NotSupportedError",
      );
      Error.captureStackTrace(error);
      throw watch(error, "enent_error");
    }
  },
});
HTMLDocument = watch(function HTMLDocument() {}, "HTMLDocument");
protectFunction(HTMLDocument, "HTMLDocument");
Object.setPrototypeOf(HTMLDocument.prototype, Document.prototype);
// ════════════════════════════════════════════════════════════
Object.defineProperty(HTMLDocument.prototype, "all", {
  get: function () {
    return undefined;
  },
  configurable: true,
  enumerable: false, // 浏览器中不可枚举
});

document = {};
Object.assign(document, {
  visibilityState: "visible",
  documentElement: html,
  body: null,
  characterSet: "UTF-8",
  charset: "UTF-8",
  onselectionchang: null,
  scrollingElement: html,
  onmousemove: false,
  hidden: false,
  webkitHidden: false,
});
Object.setPrototypeOf(document, HTMLDocument.prototype);
protectObject(document, "HTMLDocument");
document = watch(document, "document");
// document = watch(document, "document", {
//   onGet: ({ target, property }) => {
//     if (target[property] === undefined && !li.includes(property)) {
//       li.push(property);
//       console.log('docuemnt.get',property)
//     }
//   },
// });

// ════════════════════════════════════════════════════════════
// Window - 全局 window 对象
// ════════════════════════════════════════════════════════════

IDBOpenDBRequest = watch(function IDBOpenDBRequest() {}, "IDBOpenDBRequest");
protectFunction(IDBOpenDBRequest, "IDBOpenDBRequest");
idreq = {};
Object.setPrototypeOf(idreq, IDBOpenDBRequest.prototype);
idreq = watch(idreq, "indexedDB.open('EkcP',1)");

IDBFactory = watch(function IDBFactory() {}, "IDBFactory");
protectFunction(IDBFactory, "IDBFactory");
Object.defineProperty(IDBFactory.prototype, "open", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function open(args) {
    console.log("indexedDB.open", ...arguments);
    return idreq;
  },
});
indexedDB = {};
Object.setPrototypeOf(indexedDB, IDBFactory.prototype);
protectObject(indexedDB, "IDBFactory");
indexedDB = watch(indexedDB, "window.indexedDB");

Window = watch(function Window() {}, "Window");
protectFunction(Window, "Window");
var eventObj = {
  load: [],
  beforeunload: [],
  unload: [],
};
Object.defineProperty(Window.prototype, "addEventListener", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function addEventListener(args) {
    console.log("window.addEventListener", ...arguments);
    if (args in eventObj) {
      eventObj[args].push(arguments[1]);
    }
  },
});
Object.assign(Window.prototype, {
  TEMPORARY: 0,
});
window = self = top = globalThis; // top可能不等于window后期修改
var res;
XMLHttpRequest = watch(function XMLHttpRequest() {}, "XMLHttpRequest");
protectFunction(XMLHttpRequest, "XMLHttpRequest");
XMLHttpRequest.prototype.open = watch(function open(args) {
  res = arguments[1];
}, "open");
window.XMLHttpRequest = XMLHttpRequest;

Object.defineProperty(window, "DOMParser", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function DOMParser(args) {
    console.log("window.DOMParser", ...arguments);
  },
});

Object.defineProperty(window, "open", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function open(args) {
    console.log("window.open", ...arguments);
  },
});

Object.defineProperty(window, "webkitRequestFileSystem", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function webkitRequestFileSystem(args) {
    console.log("window.webkitRequestFileSystem", ...arguments);
  },
});

observe = watch(function observe(args) {
  console.log("observe", ...arguments);
}, "observe");
protectFunction(observe, "observe");

MutationObserver = watch(function MutationObserver(args) {
  console.log("window.MutationObserver", ...arguments);
});
protectFunction(MutationObserver, "MutationObserver");
MutationObserver.prototype = watch(
  {
    observe: observe,
  },
  "MutationObserver.prototype",
);
window.MutationObserver = MutationObserver;
window.clientInformation = navigator;
window.name =
  "&$_YWTU=<REDACTED>&$_YVTX=Wq&vdFm=";
window.devicePixelRatio = 2;
window.indexedDB = indexedDB;

Object.defineProperty(window, "matchMedia", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function matchMedia(args) {
    console.log("window.matchMedia('" + args + "')");
    switch (args) {
      case "(any-pointer: fine )":
        return { matches: true };
      case "(any-pointer: coarse )":
        return { matches: false };
      case "(any-pointer: none )":
        return { matches: false };
      case "(any-pointer )":
        return { matches: true };
      case "(any-hover: hover )":
        return { matches: true };
      case "(any-hover: on-demand )":
        return { matches: false };
      case "(any-hover: none )":
        return { matches: false };
      case "(any-hover )":
        return { matches: true };
      case "(color-gamut: srgb )":
        return { matches: true };
      case "(color-gamut: p3 )":
        return { matches: true };
      case "(color-gamut: rec2020 )":
        return { matches: false };
      case "(color-gamut )":
        return { matches: true };
    }
  }, "matchMedia"),
});
protectFunction(window.matchMedia, "matchMedia");

Object.defineProperty(window, "Path2D", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function Path2D(args) {
    console.log("window.Path2D", ...arguments);
  }, "Path2D"),
});
protectFunction(window.Path2D, "Path2D");

Object.defineProperty(window, "SourceBuffer", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function SourceBuffer(args) {
    console.log("window.SourceBuffer", ...arguments);
  }, "SourceBuffer"),
});
protectFunction(window.SourceBuffer, "SourceBuffer");

Object.defineProperty(window, "SVGPatternElement", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function SVGPatternElement(args) {
    console.log("window.SVGPatternElement", ...arguments);
  }, "SVGPatternElement"),
});
protectFunction(window.SVGPatternElement, "SVGPatternElement");

Object.defineProperty(window, "CanvasRenderingContext2D", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function CanvasRenderingContext2D(args) {
    console.log("window.CanvasRenderingContext2D", ...arguments);
  }, "CanvasRenderingContext2D"),
});
protectFunction(window.CanvasRenderingContext2D, "CanvasRenderingContext2D");

Object.defineProperty(window, "CDATASection", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function CDATASection(args) {
    console.log("window.CDATASection", ...arguments);
  }, "CDATASection"),
});
protectFunction(window.CDATASection, "CDATASection");

Object.defineProperty(window, "Notification", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function Notification(args) {
    console.log("window.Notification", ...arguments);
  }, "Notification"),
});
protectFunction(window.Notification, "Notification");

Object.defineProperty(window, "HTMLFrameSetElement", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function HTMLFrameSetElement(args) {
    console.log("window.HTMLFrameSetElement", ...arguments);
  }, "HTMLFrameSetElement"),
});
protectFunction(window.HTMLFrameSetElement, "HTMLFrameSetElement");

Object.defineProperty(window, "OffscreenCanvasRenderingContext2D", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function OffscreenCanvasRenderingContext2D(args) {
    console.log("window.OffscreenCanvasRenderingContext2D", ...arguments);
  }, "OffscreenCanvasRenderingContext2D"),
});
protectFunction(
  window.OffscreenCanvasRenderingContext2D,
  "OffscreenCanvasRenderingContext2D",
);

Object.defineProperty(window, "TextTrackList", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function TextTrackList(args) {
    console.log("window.TextTrackList", ...arguments);
  }, "TextTrackList"),
});
protectFunction(window.TextTrackList, "TextTrackList");

Object.defineProperty(window, "ScreenOrientation", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function ScreenOrientation(args) {
    console.log("window.ScreenOrientation", ...arguments);
  }, "ScreenOrientation"),
});
protectFunction(window.ScreenOrientation, "ScreenOrientation");

Object.defineProperty(window, "SpeechSynthesisUtterance", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function SpeechSynthesisUtterance(args) {
    console.log("window.SpeechSynthesisUtterance", ...arguments);
  }, "SpeechSynthesisUtterance"),
});
protectFunction(window.SpeechSynthesisUtterance, "SpeechSynthesisUtterance");

Object.defineProperty(window, "PerformancePaintTiming", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function PerformancePaintTiming(args) {
    console.log("window.PerformancePaintTiming", ...arguments);
  }, "PerformancePaintTiming"),
});
protectFunction(window.PerformancePaintTiming, "PerformancePaintTiming");

Object.defineProperty(window, "SVGGraphicsElement", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function SVGGraphicsElement(args) {
    console.log("window.SVGGraphicsElement", ...arguments);
  }, "SVGGraphicsElement"),
});
protectFunction(window.SVGGraphicsElement, "SVGGraphicsElement");

Object.defineProperty(window, "MediaEncryptedEvent", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function MediaEncryptedEvent(args) {
    console.log("window.MediaEncryptedEvent", ...arguments);
  }, "MediaEncryptedEvent"),
});
protectFunction(window.MediaEncryptedEvent, "MediaEncryptedEvent");

Object.defineProperty(window, "BeforeInstallPromptEvent", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: watch(function BeforeInstallPromptEvent(args) {
    console.log("window.BeforeInstallPromptEvent", ...arguments);
  }, "BeforeInstallPromptEvent"),
});
protectFunction(window.BeforeInstallPromptEvent, "BeforeInstallPromptEvent");

csi = watch(function csi(){},'csi')
protectFunction(csi,'csi')

window.locationbar = { visible: true };
window.menubar = { visible: true };
window.personalbar = { visible: true };
window.scrollbars = { visible: true };
window.statusbar = { visible: true };
window.toolbar = { visible: true };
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
    csi: csi,
  },
  "window.chrome",
);
Object.setPrototypeOf(window, Window.prototype);
protectObject(window, "Window");
// window = watch(window, "window", {
//   onGet: ({ target, property }) => {
//     if (target[property] === undefined && !li.includes(property)) {
//       li.push(property);
//     }
//   },
// });
window = watch(window, "window");

// 过滤 Error stack，防止 Node.js 文件路径泄露
var __stackDesc = Object.getOwnPropertyDescriptor(Error.prototype, "stack");
if (__stackDesc) {
  Object.defineProperty(Error.prototype, "stack", {
    configurable: true,
    enumerable: false,
    get: function () {
      var stack = __stackDesc.get.call(this);
      stack = stack.replace(/\(file:\/\/\/.*?\)/g, "(unknown)");
      stack = stack.replace(/at file:\/\/\//g, "at ");
      stack = stack.replace(/\/Users\/.*?\.js:\d+:\d+/g, "unknown:1:1");
      return stack;
    },
  });
}

require("./ts");
require("./ts_");

next = {
  nodeType: 1,
  nextSibling: null,
  firstChild: watch({}, "document.body.firstChild.nextSibling.nextSibling"),
  tagName: "SCRIPT",
};
Object.setPrototypeOf(next, HTMLScriptElement.prototype);
protectObject(next, "HTMLScriptElement");
script = watch(next, "document.body.firstChild.nextSibling");

Text = watch(function Text() {}, "Text");
protectFunction(Text, "Text");
text = {
  nodeType: 3,
  firstChild: null,
  nextSibling: next,
};
Object.setPrototypeOf(text, Text.prototype);
protectObject(text, "Text");
text = watch(text, "document.body.firstChild");

HTMLBodyElement = watch(function HTMLBodyElement() {}, "HTMLBodyElement");
protectFunction(HTMLBodyElement, "HTMLBodyElement");
Object.defineProperty(HTMLBodyElement.prototype, "getAttribute", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function getAttribute(args) {
    console.log("document.body.getAttribute", ...arguments);
    return null;
  },
});
Object.defineProperty(HTMLBodyElement.prototype, "appendChild", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function appendChild(args) {
    console.log("document.body.appendChild", ...arguments);
  },
});
Object.defineProperty(HTMLBodyElement.prototype, "removeChild", {
  configurable: true,
  enumerable: true,
  writable: true,
  value: function removeChild(args) {
    console.log("document.body.removeChild", ...arguments);
  },
});
body = {};
Object.assign(body, {
  tagName: "BODY",
  style: style,
  onmouseenter: null,
  firstChild: text,
});
Object.setPrototypeOf(body, HTMLBodyElement.prototype);
protectObject(body, "HTMLBodyElement");
body = watch(body, "document.body");
next.parentElement = body;

document.body = body;

_$_V();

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
let h = new XMLHttpRequest();
h.open("POST", "/search-ng/commoditySearch/queryCommodityResult", !0);
console.log(res);

// m = [
//   "standalone",
//   "application/x-shockwave-flash",
//   "battery",
//   "type",
//   "cpuClass",
//   "oscpu",
//   "productSub",
//   "product",
//   "version",
//   "maxTouchPoints",
//   "msMaxTouchPoints",
//   "doNotTrack",
//   "msDoNotTrack",
//   "brave",
//   "vibrate",
//   "locks"
// ];
// for (let i of m) {
//   if (i in navigator) {
//     console.log(i, navigator[i], navigator.hasOwnProperty(i));
//   }
// }

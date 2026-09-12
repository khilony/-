// 在 Radisson 搜索结果页的浏览器开发者工具 Console 中执行一次。
// 只读取公开的环境 API，不读取 Cookie、Storage、账号信息，也不发送网络请求。
(async function collectRadissonFingerprintBaseline() {
  function descriptorShape(target, property) {
    var descriptor = Object.getOwnPropertyDescriptor(target, property);
    if (!descriptor) return null;
    return {
      configurable: descriptor.configurable,
      enumerable: descriptor.enumerable,
      writable: Object.prototype.hasOwnProperty.call(descriptor, "writable")
        ? descriptor.writable
        : null,
      hasGetter: typeof descriptor.get === "function",
      hasSetter: typeof descriptor.set === "function",
      getterSource: typeof descriptor.get === "function"
        ? Function.prototype.toString.call(descriptor.get)
        : null,
    };
  }

  function canvasSample() {
    var canvas = document.createElement("canvas");
    canvas.width = 280;
    canvas.height = 60;
    var context = canvas.getContext("2d");
    context.fillStyle = "#f60";
    context.fillRect(125, 1, 62, 20);
    context.fillStyle = "#069";
    context.font = "11pt Arial";
    context.fillText("Akamai fingerprint", 2, 15);
    context.fillStyle = "rgba(102, 204, 0, 0.7)";
    context.font = "18pt Arial";
    context.fillText("Akamai fingerprint", 4, 45);
    context.globalCompositeOperation = "multiply";
    context.fillStyle = "rgb(255,0,255)";
    context.beginPath();
    context.arc(50, 50, 50, 0, Math.PI * 2, true);
    context.closePath();
    context.fill();
    context.fillStyle = "rgb(0,255,255)";
    context.beginPath();
    context.arc(100, 50, 50, 0, Math.PI * 2, true);
    context.closePath();
    context.fill();
    return {
      width: canvas.width,
      height: canvas.height,
      dataUrl: canvas.toDataURL(),
      measureTextWidth: context.measureText("Akamai fingerprint").width,
    };
  }

  function webglSample() {
    var canvas = document.createElement("canvas");
    var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return null;
    var debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      version: gl.getParameter(gl.VERSION),
      shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      vendor: gl.getParameter(gl.VENDOR),
      renderer: gl.getParameter(gl.RENDERER),
      unmaskedVendor: debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
        : null,
      unmaskedRenderer: debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : null,
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      maxCubeMapTextureSize: gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE),
      maxRenderbufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
      maxViewportDims: Array.from(gl.getParameter(gl.MAX_VIEWPORT_DIMS)),
      extensions: gl.getSupportedExtensions(),
      contextAttributes: gl.getContextAttributes(),
    };
  }

  var plugins = Array.from(navigator.plugins || []).map(function (plugin) {
    return {
      name: plugin.name,
      filename: plugin.filename,
      description: plugin.description,
      mimeTypes: Array.from(plugin).map(function (mimeType) {
        return {
          type: mimeType.type,
          suffixes: mimeType.suffixes,
          description: mimeType.description,
        };
      }),
    };
  });

  var fixture = {
    baselineId: "radisson-" + Date.now(),
    capturedAt: new Date().toISOString(),
    source: "manual browser console",
    page: location.href,
    navigator: {
      userAgent: navigator.userAgent,
      appVersion: navigator.appVersion,
      platform: navigator.platform,
      language: navigator.language,
      languages: Array.from(navigator.languages || []),
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: navigator.deviceMemory ?? null,
      maxTouchPoints: navigator.maxTouchPoints,
      cookieEnabled: navigator.cookieEnabled,
      vendor: navigator.vendor,
      productSub: navigator.productSub,
      webdriver: navigator.webdriver,
      plugins: plugins,
    },
    screen: {
      width: screen.width,
      height: screen.height,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      availLeft: screen.availLeft,
      availTop: screen.availTop,
      colorDepth: screen.colorDepth,
      pixelDepth: screen.pixelDepth,
      orientation: screen.orientation
        ? { type: screen.orientation.type, angle: screen.orientation.angle }
        : null,
    },
    viewport: {
      innerWidth: innerWidth,
      innerHeight: innerHeight,
      outerWidth: outerWidth,
      outerHeight: outerHeight,
      devicePixelRatio: devicePixelRatio,
      documentClientWidth: document.documentElement.clientWidth,
      documentClientHeight: document.documentElement.clientHeight,
    },
    locale: {
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      epochDate: new Date(0).toString(),
    },
    descriptors: {
      iframeContentWindow: descriptorShape(
        HTMLIFrameElement.prototype,
        "contentWindow",
      ),
      iframeContentDocument: descriptorShape(
        HTMLIFrameElement.prototype,
        "contentDocument",
      ),
      navigatorUserAgent: descriptorShape(Navigator.prototype, "userAgent"),
      screenWidth: descriptorShape(Screen.prototype, "width"),
    },
    canvas: canvasSample(),
    webgl: webglSample(),
  };

  console.log(JSON.stringify(fixture, null, 2));
})();

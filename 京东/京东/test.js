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

delete navigator;
delete global;
delete localStorage;
var __filename = undefined;
var __dirname = undefined;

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

Navigator = function () {};
protectFunction(Navigator, "Navigator");
Navigator.prototype = {
  userAgent:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
  hardwareConcurrency: 8,
  platform: "MacIntel",
  languages: ["zh-CN", "zh"],
  plugins: watch(
    {
      length: 5,
    },
    "navigator.plugins",
  ),
};
Object.defineProperty(Navigator.prototype, "webdriver", {
  value: false,
  writable: false,
  configurable: true,
  enumerable: false,
});
navigator = {};
Object.setPrototypeOf(navigator, Navigator.prototype);
protectObject(navigator, "Navigator");
navigator = watch(navigator, "navigator");

Storage = function () {};
protectFunction(Storage, "Storage");
localStorage = {};
Object.setPrototypeOf(localStorage, Storage.prototype);
protectObject(localStorage, "Storage");
localStorage = watch(localStorage, "localStorage");

HTMLBodyElement = function () {};
protectFunction(HTMLBodyElement, "HTMLBodyElement");
body = {
  childElementCount: 30,
};
Object.setPrototypeOf(body, HTMLBodyElement.prototype);
protectObject(body, "HTMLBodyElement");
body = watch(body, "document.body");

HTMLAllCollection = function () {};
protectFunction(HTMLAllCollection, "HTMLAllCollection");
__documentAll = {};
Object.setPrototypeOf(__documentAll, HTMLAllCollection.prototype);
protectObject(__documentAll, "HTMLAllCollection");
__documentAll = watch(__documentAll, "document.all");

HTMLDocument = function () {};
protectFunction(HTMLDocument, "HTMLDocument");
document = {};
document.body = body;
Object.defineProperty(document, "all", {
  get: function () {
    return __documentAll;
  },
  configurable: true,
  enumerable: false,
});
Object.setPrototypeOf(document, HTMLDocument.prototype);
protectObject(document, "HTMLDocument");
document = watch(document, "document");

Window = function () {};
protectFunction(Window, "Window");
window = top = self = globalThis;
Object.setPrototypeOf(window, Window.prototype);
protectObject(window, "Window");
window = watch(window, "window");

Element = function () {};
protectFunction(Element, "Element");

require("./source.js");

function SHA256(s) {
  var chrsz = 8;
  var hexcase = 0;

  function safe_add(x, y) {
    var lsw = (x & 0xffff) + (y & 0xffff);
    var msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  }

  function S(X, n) {
    return (X >>> n) | (X << (32 - n));
  }

  function R(X, n) {
    return X >>> n;
  }

  function Ch(x, y, z) {
    return (x & y) ^ (~x & z);
  }

  function Maj(x, y, z) {
    return (x & y) ^ (x & z) ^ (y & z);
  }

  function Sigma0256(x) {
    return S(x, 2) ^ S(x, 13) ^ S(x, 22);
  }

  function Sigma1256(x) {
    return S(x, 6) ^ S(x, 11) ^ S(x, 25);
  }

  function Gamma0256(x) {
    return S(x, 7) ^ S(x, 18) ^ R(x, 3);
  }

  function Gamma1256(x) {
    return S(x, 17) ^ S(x, 19) ^ R(x, 10);
  }

  function core_sha256(m, l) {
    var K = new Array(
      0x428a2f98,
      0x71374491,
      0xb5c0fbcf,
      0xe9b5dba5,
      0x3956c25b,
      0x59f111f1,
      0x923f82a4,
      0xab1c5ed5,
      0xd807aa98,
      0x12835b01,
      0x243185be,
      0x550c7dc3,
      0x72be5d74,
      0x80deb1fe,
      0x9bdc06a7,
      0xc19bf174,
      0xe49b69c1,
      0xefbe4786,
      0xfc19dc6,
      0x240ca1cc,
      0x2de92c6f,
      0x4a7484aa,
      0x5cb0a9dc,
      0x76f988da,
      0x983e5152,
      0xa831c66d,
      0xb00327c8,
      0xbf597fc7,
      0xc6e00bf3,
      0xd5a79147,
      0x6ca6351,
      0x14292967,
      0x27b70a85,
      0x2e1b2138,
      0x4d2c6dfc,
      0x53380d13,
      0x650a7354,
      0x766a0abb,
      0x81c2c92e,
      0x92722c85,
      0xa2bfe8a1,
      0xa81a664b,
      0xc24b8b70,
      0xc76c51a3,
      0xd192e819,
      0xd6990624,
      0xf40e3585,
      0x106aa070,
      0x19a4c116,
      0x1e376c08,
      0x2748774c,
      0x34b0bcb5,
      0x391c0cb3,
      0x4ed8aa4a,
      0x5b9cca4f,
      0x682e6ff3,
      0x748f82ee,
      0x78a5636f,
      0x84c87814,
      0x8cc70208,
      0x90befffa,
      0xa4506ceb,
      0xbef9a3f7,
      0xc67178f2,
    );
    var HASH = new Array(
      0x6a09e667,
      0xbb67ae85,
      0x3c6ef372,
      0xa54ff53a,
      0x510e527f,
      0x9b05688c,
      0x1f83d9ab,
      0x5be0cd19,
    );
    var W = new Array(64);
    var a, b, c, d, e, f, g, h, i, j;
    var T1, T2;
    m[l >> 5] |= 0x80 << (24 - (l % 32));
    m[(((l + 64) >> 9) << 4) + 15] = l;
    for (var i = 0; i < m.length; i += 16) {
      a = HASH[0];
      b = HASH[1];
      c = HASH[2];
      d = HASH[3];
      e = HASH[4];
      f = HASH[5];
      g = HASH[6];
      h = HASH[7];
      for (var j = 0; j < 64; j++) {
        if (j < 16) W[j] = m[j + i];
        else
          W[j] = safe_add(
            safe_add(
              safe_add(Gamma1256(W[j - 2]), W[j - 7]),
              Gamma0256(W[j - 15]),
            ),
            W[j - 16],
          );
        T1 = safe_add(
          safe_add(safe_add(safe_add(h, Sigma1256(e)), Ch(e, f, g)), K[j]),
          W[j],
        );
        T2 = safe_add(Sigma0256(a), Maj(a, b, c));
        h = g;
        g = f;
        f = e;
        e = safe_add(d, T1);
        d = c;
        c = b;
        b = a;
        a = safe_add(T1, T2);
      }
      HASH[0] = safe_add(a, HASH[0]);
      HASH[1] = safe_add(b, HASH[1]);
      HASH[2] = safe_add(c, HASH[2]);
      HASH[3] = safe_add(d, HASH[3]);
      HASH[4] = safe_add(e, HASH[4]);
      HASH[5] = safe_add(f, HASH[5]);
      HASH[6] = safe_add(g, HASH[6]);
      HASH[7] = safe_add(h, HASH[7]);
    }
    return HASH;
  }

  function str2binb(str) {
    var bin = Array();
    var mask = (1 << chrsz) - 1;
    for (var i = 0; i < str.length * chrsz; i += chrsz) {
      bin[i >> 5] |= (str.charCodeAt(i / chrsz) & mask) << (24 - (i % 32));
    }
    return bin;
  }

  function Utf8Encode(string) {
    string = string.replace(/\r\n/g, "\n");
    var utftext = "";
    for (var n = 0; n < string.length; n++) {
      var c = string.charCodeAt(n);
      if (c < 128) {
        utftext += String.fromCharCode(c);
      } else if (c > 127 && c < 2048) {
        utftext += String.fromCharCode((c >> 6) | 192);
        utftext += String.fromCharCode((c & 63) | 128);
      } else {
        utftext += String.fromCharCode((c >> 12) | 224);
        utftext += String.fromCharCode(((c >> 6) & 63) | 128);
        utftext += String.fromCharCode((c & 63) | 128);
      }
    }
    return utftext;
  }

  function binb2hex(binarray) {
    var hex_tab = hexcase ? "0123456789ABCDEF" : "0123456789abcdef";
    var str = "";
    for (var i = 0; i < binarray.length * 4; i++) {
      str +=
        hex_tab.charAt((binarray[i >> 2] >> ((3 - (i % 4)) * 8 + 4)) & 0xf) +
        hex_tab.charAt((binarray[i >> 2] >> ((3 - (i % 4)) * 8)) & 0xf);
    }
    return str;
  }

  s = Utf8Encode(s);
  return binb2hex(core_sha256(str2binb(s), s.length * chrsz));
}

async function aaa(i) {
  // 1. 定义 body
  let bodyObj = {
    page: Number(i),
    pagesize: 25,
    area: "16_1317_0_0",
    source: "pc-home",
    kuangjia: 1,
    notJsonp: true,
  };

  // 2. 获取当前时间戳 (关键：必须导出给 Python 使用)
  const timestamp = Date.now();

  // 3. 构造签名对象
  let A = {
    functionId: "pc_home_feed",
    appid: "www-jd-com",
    body: SHA256(JSON.stringify(bodyObj)),
    client: "pc",
    clientVersion: "1.0.0",
    t: timestamp,
  };

  window.PSign =
    window.ParamsSign &&
    new window.ParamsSign({
      appId: "b5216",
      preRequest: !1,
      onSign: function onSign(e) {
        0 != e.code &&
          y.colorApi.postDraData(
            704,
            "ParamsSign签名不可用",
            "ParamsSign",
            "code != 0",
            "",
            "",
          );
      },
      onRequestTokenRemotely: function onRequestTokenRemotely(e) {
        (e.code, e.message);
      },
      onRequestToken: function onRequestToken(e) {
        (e.code, e.message);
      },
    });

  const result = await window.PSign.sign(A);

  // 返回签名 + 使用的时间戳
  return {
    h5st: result.h5st,
    t: timestamp,
  };
}

(async () => {
  try {
    // 修正：process.argv[2] 才是你传入的页码
    let page = process.argv[2] || 1;
    let res = await aaa(page);
    process.stdout.write(JSON.stringify(res));
    process.exit(0);
  } catch (e) {
    process.stdout.write(JSON.stringify({ error: e.message }));
    process.exit(1);
  }
})();

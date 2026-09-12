const fs = require("fs");
const path = require("path");
const parse = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const types = require("@babel/types");
const { ref } = require("process");
const generator = require("@babel/generator").default;

const js_code = fs.readFileSync(path.join(__dirname, "e.js"), {
  encoding: "utf-8",
});
ast = parse.parse(js_code);

var _0x341b = [
  "KiPMi",
  "KYOYJ",
  "svzrL",
  "__proto__",
  "plHoS",
  "UirlK",
  "IΙΙ",
  "MAyQD",
  "bind",
  "zIGrU",
  "wTuGj",
  "tQwMy",
  "dUvxg",
  "WqSCh",
  "aXYbU",
  "aIQKs",
  "apply",
  "iOiXN",
  "tFvfX",
  "IΙI",
  "eXlMM",
  "setPrototypeOf",
  "KbRfp",
  "2869054COIcFt",
  "XoaJp",
  "mqyXD",
  "AXkMd",
  "dIdJF",
  "XlZRv",
  "fAeaR",
  "bHvwZ",
  "Invalid\x20attempt\x20to\x20spread\x20non-iterable\x20instance",
  "DXZKe",
  "rgFDo",
  "_BHjFmfUMEtxhI",
  "KPLCP",
  "yEAPv",
  "PdIZI",
  "AwEzy",
  "dZaEW",
  "xJHdx",
  "294533hdASDc",
  "zrQSt",
  "call",
  "cJrwQ",
  "MDvWl",
  "OTZka",
  "Bleng",
  "push",
  "jWQXv",
  "sIMvk",
  "1vTWnSs",
  "WxAuS",
  "sviut",
  "HNQkb",
  "cTBAW",
  "oBcBw",
  "XdTry",
  "kzApx",
  "PRwfO",
  "loVEd",
  "AtNza",
  "nSGde",
  "ΙII",
  "BTTtl",
  "atVyM",
  "TzzAb",
  "IvKhR",
  "hTIwL",
  "79911NVrkuN",
  "jyqld",
  "BBDch",
  "isArray",
  "LNVYP",
  "aCSui",
  "CBSFl",
  "uVyAn",
  "gupAu",
  "ofhwr",
  "fMfaC",
  "ICGTz",
  "pvqDD",
  "uPGcu",
  "LlDCn",
  "slYgQ",
  "932536dXUvUS",
  "RxzgE",
  "__bc",
  "cMdEZ",
  "CqOfp",
  "LSDRe",
  "MtyaU",
  "eVPjZ",
  "ZZNlu",
  "kquzW",
  "undefined",
  "hKIgv",
  "keys",
  "ommCb",
  "ylKBf",
  "hiQXs",
  "pvpCQ",
  "uUlAP",
  "873536DjYRMR",
  "abQbd",
  "1076712GOYPEM",
  "nHyri",
  "hngMp",
  "tVDgk",
  "pSREd",
  "weyvc",
  "fPUfS",
  "3|5|0|4|1|2",
  "fSfrD",
  "OnyPT",
  "zuJjJ",
  "ajGpD",
  "err-209e10:\x20+\x20",
  "ayOqy",
  "GThbn",
  "MUCjn",
  "MrTDA",
  "paGTj",
  "VTKBBQFM",
  "bTyoe",
  "err:d93135:",
  "KdWmZ",
  "fromCharCode",
  "XLvWZ",
  "CUTnP",
  "toString",
  "slice",
  "construct",
  "LGFLa",
  "UYPHZ",
  "34387YtEtXF",
  "zinis",
  "cxrrV",
  "MSuvz",
  "KzcqC",
  "zTTUP",
  "URXWH",
  "prototype",
  "ApSrn",
  "HvpCN",
  "nYhRA",
  "CyKDv",
  "xIVze",
  "FqPQn",
  "NmoLf",
  "from",
  "IIΙ",
  "rnTPg",
  "kPxvY",
  "1IFHsMj",
  "PXCGU",
  "uNrco",
  "cYmRx",
  "29KuFTNg",
  "VZKCL",
  "KyIdf",
  "ΙIΙ",
  "QGNbn",
  "RCdRI",
  "1uhbJdU",
  "XPgam",
  "dLuvX",
  "sxqRa",
  "bJUso",
  "wcuqI",
  "MAppL",
  "vdkHm",
  "tIwIM",
  "uTAMz",
  "length",
  "URMgD",
  "QeRPY",
  "EZsnz",
  "ImHDp",
  "lvXja",
  "pcEyU",
  "vUaLA",
  "[object\x20Arguments]",
  "function",
  "XPOoS",
  "QDacf",
  "hmLJb",
  "tKFOd",
  "mJRqp",
  "hhvHC",
  "GSrQM",
  "VbBue",
  "nEhmX",
  "jmbqG",
];
var _0x1769 = function (_0x1e6d9f, _0x341be1) {
  _0x1e6d9f = _0x1e6d9f - 0x0;
  var _0x1769e7 = _0x341b[_0x1e6d9f];
  return _0x1769e7;
};
var _0x12372b = _0x1769;
(function (_0x231545, _0x13bcf8) {
  var _0x799b3c = _0x1769;
  while (!![]) {
    try {
      var _0x510799 =
        parseInt(_0x799b3c(0x4b)) * -parseInt(_0x799b3c(0xbc)) +
        parseInt(_0x799b3c(0x77)) * -parseInt(_0x799b3c(0x55)) +
        -parseInt(_0x799b3c(0x8b)) +
        parseInt(_0x799b3c(0xc0)) * parseInt(_0x799b3c(0xa9)) +
        -parseInt(_0x799b3c(0x4)) * -parseInt(_0x799b3c(0x67)) +
        -parseInt(_0x799b3c(0x89)) +
        parseInt(_0x799b3c(0x39));
      if (_0x510799 === _0x13bcf8) break;
      else _0x231545["push"](_0x231545["shift"]());
    } catch (_0x2fa719) {
      _0x231545["push"](_0x231545["shift"]());
    }
  }
})(_0x341b, 0xbbb67);

traverse(ast, {
  VariableDeclaration(path) {
    let { node } = path;
    if (node.declarations.length > 1) {
      let res = node.declarations.map((refnode) =>
        types.variableDeclaration(node.kind, [refnode]),
      );
      path.replaceWithMultiple(res);
    }
  },
});

ast = parse.parse(generator(ast).code);

const aliasSet = new Set(["_0x1769"]);

let changed = true;

while (changed) {
  changed = false;

  traverse(ast, {
    VariableDeclarator(path) {
      const { node } = path;

      if (
        types.isIdentifier(node.id) &&
        types.isIdentifier(node.init) &&
        aliasSet.has(node.init.name)
      ) {
        if (!aliasSet.has(node.id.name)) {
          aliasSet.add(node.id.name);
          changed = true;
        }
      }
    },
  });
}
traverse(ast, {
  CallExpression(path) {
    const { node } = path;

    if (!types.isIdentifier(node.callee)) {
      return;
    }

    if (!aliasSet.has(node.callee.name)) {
      return;
    }

    if (node.arguments.length !== 1) {
      return;
    }

    const arg = node.arguments[0];

    if (!types.isNumericLiteral(arg) && !types.isStringLiteral(arg)) {
      return;
    }

    const value = arg.value;

    const res = _0x1769(value);

    path.replaceWith(types.valueToNode(res));
  },
});

ast = parse.parse(generator(ast).code);

// for (let i = 0; i < 5; i++) {
//   var str_map = {};
//   traverse(ast, {
//     ObjectProperty: {
//       exit(path) {
//         const { node } = path;

//         if (
//           !types.isStringLiteral(node.key) ||
//           !types.isStringLiteral(node.value)
//         ) {
//           return;
//         }

//         const objectExpression = path.parentPath;

//         if (!types.isObjectExpression(objectExpression.node)) {
//           return;
//         }

//         const variableDeclarator = objectExpression.parentPath;

//         if (!types.isVariableDeclarator(variableDeclarator.node)) {
//           return;
//         }

//         if (!types.isIdentifier(variableDeclarator.node.id)) {
//           return;
//         }

//         const obj_name = variableDeclarator.node.id.name;

//         const key = node.key.value;
//         const value = node.value.value;

//         if (!str_map[obj_name]) {
//           str_map[obj_name] = {};
//         }

//         str_map[obj_name][key] = value;
//       },
//     },
//   });

//   traverse(ast, {
//     MemberExpression: {
//       exit(path) {
//         let { node } = path;
//         let objname = node.object.name;
//         let key = node.property.value;
//         if (str_map[objname] && str_map[objname][key]) {
//           let res = str_map[objname][key];
//           path.replaceWith(types.stringLiteral(res));
//         }
//       },
//     },
//   });

//   var binary_map = {};

//   traverse(ast, {
//     ObjectProperty: {
//       exit(path) {
//         const { node } = path;

//         // key 必须是字符串
//         if (!types.isStringLiteral(node.key)) {
//           return;
//         }

//         // value 必须是 function
//         if (!types.isFunctionExpression(node.value)) {
//           return;
//         }

//         // 必须是：
//         // ObjectProperty
//         //     ↓
//         // ObjectExpression
//         //     ↓
//         // VariableDeclarator
//         const objectExpression = path.parentPath;

//         if (!types.isObjectExpression(objectExpression.node)) {
//           return;
//         }

//         const declarator = objectExpression.parentPath;

//         if (!types.isVariableDeclarator(declarator.node)) {
//           return;
//         }

//         if (!types.isIdentifier(declarator.node.id)) {
//           return;
//         }

//         const objname = declarator.node.id.name;
//         const key = node.key.value;

//         // 找 return
//         const returnStmt = node.value.body.body.find((stmt) =>
//           types.isReturnStatement(stmt),
//         );

//         if (!returnStmt) {
//           return;
//         }

//         // return 必须是二元表达式
//         if (!types.isBinaryExpression(returnStmt.argument)) {
//           return;
//         }

//         const ope = returnStmt.argument.operator;

//         if (!binary_map[objname]) {
//           binary_map[objname] = {};
//         }

//         binary_map[objname][key] = ope;
//       },
//     },
//   });

//   traverse(ast, {
//     CallExpression: {
//       exit(path) {
//         let { node } = path;

//         if (
//           types.isMemberExpression(node.callee) &&
//           node.arguments.length === 2
//         ) {
//           let objname = node.callee.object.name;

//           let key = node.callee.property.value;

//           let args0 = node.arguments[0];

//           let args1 = node.arguments[1];

//           if (binary_map[objname] && binary_map[objname][key]) {
//             let ope = binary_map[objname][key];

//             path.replaceWith(types.binaryExpression(ope, args0, args1));
//           }
//         }
//       },
//     },
//   });

//   var callee_map = {};

//   traverse(ast, {
//     ObjectProperty: {
//       exit(path) {
//         const { node } = path;

//         if (!types.isStringLiteral(node.key)) return;
//         if (!types.isFunctionExpression(node.value)) return;

//         const objectExpression = path.parentPath;
//         if (!types.isObjectExpression(objectExpression.node)) return;

//         const declarator = objectExpression.parentPath;
//         if (!types.isVariableDeclarator(declarator.node)) return;
//         if (!types.isIdentifier(declarator.node.id)) return;

//         const objname = declarator.node.id.name;
//         const key = node.key.value;

//         // 找 return
//         const returnStmt = node.value.body.body.find((stmt) =>
//           types.isReturnStatement(stmt),
//         );

//         if (!returnStmt) return;

//         const returnCall = returnStmt.argument;

//         if (!types.isCallExpression(returnCall)) return;

//         const params = node.value.params;

//         // return a(...)
//         if (!types.isIdentifier(returnCall.callee)) return;

//         // 找 callee 对应的是第几个参数
//         const calleeIndex = params.findIndex(
//           (param) =>
//             types.isIdentifier(param) && param.name === returnCall.callee.name,
//         );

//         // 如果 callee 不是参数，则不处理
//         if (calleeIndex === -1) return;

//         const argIndexes = [];

//         for (const arg of returnCall.arguments) {
//           if (!types.isIdentifier(arg)) return;

//           const index = params.findIndex(
//             (param) => types.isIdentifier(param) && param.name === arg.name,
//           );

//           if (index === -1) return;

//           argIndexes.push(index);
//         }

//         if (!callee_map[objname]) {
//           callee_map[objname] = {};
//         }

//         callee_map[objname][key] = {
//           callee: calleeIndex,
//           args: argIndexes,
//         };
//       },
//     },
//   });

//   traverse(ast, {
//     CallExpression: {
//       exit(path) {
//         const { node } = path;

//         if (!types.isMemberExpression(node.callee)) return;
//         if (!types.isIdentifier(node.callee.object)) return;

//         const objname = node.callee.object.name;

//         let key;

//         if (node.callee.computed) {
//           if (!types.isStringLiteral(node.callee.property)) return;
//           key = node.callee.property.value;
//         } else {
//           if (!types.isIdentifier(node.callee.property)) return;
//           key = node.callee.property.name;
//         }

//         const info = callee_map[objname]?.[key];

//         if (!info) return;

//         // 实际调用中不存在 callee 参数
//         const calleeArg = node.arguments[info.callee];

//         if (!calleeArg) return;

//         const newArgs = [];

//         for (const index of info.args) {
//           const arg = node.arguments[index];

//           if (!arg) return;

//           newArgs.push(arg);
//         }

//         path.replaceWith(types.callExpression(calleeArg, newArgs));
//       },
//     },
//   });
//   ast = parse.parse(generator(ast).code);
// }

// ========== 第5步：生成代码 ==========

let changes = true;
let round = 0;

while (changes) {
  changes = false;
  round++;

  // =========================
  // str_map
  // =========================

  var str_map = {};

  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        const { node } = path;

        if (
          !types.isStringLiteral(node.key) ||
          !types.isStringLiteral(node.value)
        ) {
          return;
        }

        const objectExpression = path.parentPath;

        if (!types.isObjectExpression(objectExpression.node)) {
          return;
        }

        const variableDeclarator = objectExpression.parentPath;

        if (!types.isVariableDeclarator(variableDeclarator.node)) {
          return;
        }

        if (!types.isIdentifier(variableDeclarator.node.id)) {
          return;
        }

        const obj_name = variableDeclarator.node.id.name;
        const key = node.key.value;
        const value = node.value.value;

        if (!str_map[obj_name]) {
          str_map[obj_name] = {};
        }

        str_map[obj_name][key] = value;
      },
    },
  });

  traverse(ast, {
    MemberExpression: {
      exit(path) {
        const { node } = path;

        if (!types.isIdentifier(node.object)) return;
        if (!node.computed) return;
        if (!types.isStringLiteral(node.property)) return;

        const objname = node.object.name;
        const key = node.property.value;

        if (
          str_map[objname] &&
          Object.prototype.hasOwnProperty.call(str_map[objname], key)
        ) {
          const res = str_map[objname][key];

          path.replaceWith(types.stringLiteral(res));

          changes = true;
        }
      },
    },
  });

  // =========================
  // binary_map
  // =========================

  var binary_map = {};

  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        const { node } = path;

        if (!types.isStringLiteral(node.key)) return;
        if (!types.isFunctionExpression(node.value)) return;

        const objectExpression = path.parentPath;

        if (!types.isObjectExpression(objectExpression.node)) {
          return;
        }

        const declarator = objectExpression.parentPath;

        if (!types.isVariableDeclarator(declarator.node)) {
          return;
        }

        if (!types.isIdentifier(declarator.node.id)) {
          return;
        }

        const objname = declarator.node.id.name;
        const key = node.key.value;

        const returnStmt = node.value.body.body.find((stmt) =>
          types.isReturnStatement(stmt),
        );

        if (!returnStmt) return;

        if (!types.isBinaryExpression(returnStmt.argument)) {
          return;
        }

        const ope = returnStmt.argument.operator;

        if (!binary_map[objname]) {
          binary_map[objname] = {};
        }

        binary_map[objname][key] = ope;
      },
    },
  });

  traverse(ast, {
    CallExpression: {
      exit(path) {
        const { node } = path;

        if (!types.isMemberExpression(node.callee)) {
          return;
        }

        if (node.arguments.length !== 2) {
          return;
        }

        if (!types.isIdentifier(node.callee.object)) {
          return;
        }

        let key;

        if (node.callee.computed) {
          if (!types.isStringLiteral(node.callee.property)) {
            return;
          }

          key = node.callee.property.value;
        } else {
          if (!types.isIdentifier(node.callee.property)) {
            return;
          }

          key = node.callee.property.name;
        }

        const objname = node.callee.object.name;

        if (binary_map[objname] && binary_map[objname][key]) {
          const ope = binary_map[objname][key];

          path.replaceWith(
            types.binaryExpression(ope, node.arguments[0], node.arguments[1]),
          );

          changes = true;
        }
      },
    },
  });

  // =========================
  // callee_map
  // =========================

  var callee_map = {};

  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        const { node } = path;

        if (!types.isStringLiteral(node.key)) return;
        if (!types.isFunctionExpression(node.value)) return;

        const objectExpression = path.parentPath;

        if (!types.isObjectExpression(objectExpression.node)) {
          return;
        }

        const declarator = objectExpression.parentPath;

        if (!types.isVariableDeclarator(declarator.node)) {
          return;
        }

        if (!types.isIdentifier(declarator.node.id)) {
          return;
        }

        const objname = declarator.node.id.name;
        const key = node.key.value;

        const returnStmt = node.value.body.body.find((stmt) =>
          types.isReturnStatement(stmt),
        );

        if (!returnStmt) return;

        const returnCall = returnStmt.argument;

        if (!types.isCallExpression(returnCall)) {
          return;
        }

        const params = node.value.params;

        if (!types.isIdentifier(returnCall.callee)) {
          return;
        }

        const calleeIndex = params.findIndex(
          (param) =>
            types.isIdentifier(param) && param.name === returnCall.callee.name,
        );

        if (calleeIndex === -1) return;

        const argIndexes = [];

        for (const arg of returnCall.arguments) {
          if (!types.isIdentifier(arg)) return;

          const index = params.findIndex(
            (param) => types.isIdentifier(param) && param.name === arg.name,
          );

          if (index === -1) return;

          argIndexes.push(index);
        }

        if (!callee_map[objname]) {
          callee_map[objname] = {};
        }

        callee_map[objname][key] = {
          callee: calleeIndex,
          args: argIndexes,
        };
      },
    },
  });

  traverse(ast, {
    CallExpression: {
      exit(path) {
        const { node } = path;

        if (!types.isMemberExpression(node.callee)) {
          return;
        }

        if (!types.isIdentifier(node.callee.object)) {
          return;
        }

        const objname = node.callee.object.name;

        let key;

        if (node.callee.computed) {
          if (!types.isStringLiteral(node.callee.property)) {
            return;
          }

          key = node.callee.property.value;
        } else {
          if (!types.isIdentifier(node.callee.property)) {
            return;
          }

          key = node.callee.property.name;
        }

        const info = callee_map[objname]?.[key];

        if (!info) return;

        const calleeArg = node.arguments[info.callee];

        if (!calleeArg) return;

        const newArgs = [];

        for (const index of info.args) {
          const arg = node.arguments[index];

          if (!arg) return;

          newArgs.push(arg);
        }

        path.replaceWith(types.callExpression(calleeArg, newArgs));

        changes = true;
      },
    },
  });

  // 重新解析，让下一轮基于最新 AST
  if (changes) {
    ast = parse.parse(generator(ast).code);
  }
}

traverse(ast, {
  IfStatement: {
    exit(path) {
      const { node } = path;

      const result = path.get("test").evaluate();

      if (!result.confident) {
        return;
      }

      const selected = result.value ? node.consequent : node.alternate;

      // false && 没有 else
      if (!selected) {
        path.remove();
        return;
      }

      // if (true) { ... }
      if (types.isBlockStatement(selected)) {
        path.replaceWithMultiple(selected.body);
      } else {
        path.replaceWith(selected);
      }
    },
  },
});

traverse(ast, {
  SequenceExpression: {
    exit(path) {
      const { node } = path;
      const parentPath = path.parentPath;
      const parent = parentPath.node;

      let canExtract = false;

      // if (a, b, c)
      if (types.isIfStatement(parent) && parent.test === node) {
        canExtract = true;
      }

      // return (a, b, c)
      if (types.isReturnStatement(parent) && parent.argument === node) {
        canExtract = true;
      }

      if (!canExtract) {
        return;
      }

      if (node.expressions.length <= 1) {
        return;
      }

      const value = node.expressions[node.expressions.length - 1];

      const before = node.expressions.slice(0, -1);

      const statements = before.map((expr) => types.expressionStatement(expr));

      path.replaceWith(value);

      parentPath.insertBefore(statements);
    },
  },
});

traverse(ast, {
  ConditionalExpression: {
    exit(path) {
      const { node } = path;
      const parentPath = path.parentPath;
      const parent = parentPath.node;

      // =====================================================
      // 1. a ? b : c;
      // =====================================================
      if (types.isExpressionStatement(parent)) {
        const ifNode = types.ifStatement(
          types.cloneNode(node.test, true),

          types.blockStatement([
            types.expressionStatement(types.cloneNode(node.consequent, true)),
          ]),

          types.blockStatement([
            types.expressionStatement(types.cloneNode(node.alternate, true)),
          ]),
        );

        parentPath.replaceWith(ifNode);
        return;
      }

      // =====================================================
      // 2. x = a ? b : c;
      // =====================================================
      if (
        types.isAssignmentExpression(parent) &&
        types.isExpressionStatement(parentPath.parentPath.node)
      ) {
        const left = types.cloneNode(parent.left, true);
        const operator = parent.operator;

        const ifNode = types.ifStatement(
          types.cloneNode(node.test, true),

          types.blockStatement([
            types.expressionStatement(
              types.assignmentExpression(
                operator,
                types.cloneNode(left, true),
                types.cloneNode(node.consequent, true),
              ),
            ),
          ]),

          types.blockStatement([
            types.expressionStatement(
              types.assignmentExpression(
                operator,
                types.cloneNode(left, true),
                types.cloneNode(node.alternate, true),
              ),
            ),
          ]),
        );

        parentPath.parentPath.replaceWith(ifNode);
        return;
      }

      // =====================================================
      // 3. for (a ? b : c; test; update)
      // =====================================================
      if (types.isForStatement(parent) && parent.init === node) {
        const ifNode = types.ifStatement(
          types.cloneNode(node.test, true),

          types.blockStatement([
            types.expressionStatement(types.cloneNode(node.consequent, true)),
          ]),

          types.blockStatement([
            types.expressionStatement(types.cloneNode(node.alternate, true)),
          ]),
        );

        parent.init = null;

        parentPath.insertBefore(ifNode);
        return;
      }

      // =====================================================
      // 4. for (x = a ? b : c; test; update)
      // =====================================================
      if (
        types.isAssignmentExpression(parent) &&
        types.isForStatement(parentPath.parentPath.node) &&
        parentPath.parentPath.node.init === parent
      ) {
        const forPath = parentPath.parentPath;
        const forNode = forPath.node;

        const left = types.cloneNode(parent.left, true);
        const operator = parent.operator;

        const ifNode = types.ifStatement(
          types.cloneNode(node.test, true),

          types.blockStatement([
            types.expressionStatement(
              types.assignmentExpression(
                operator,
                types.cloneNode(left, true),
                types.cloneNode(node.consequent, true),
              ),
            ),
          ]),

          types.blockStatement([
            types.expressionStatement(
              types.assignmentExpression(
                operator,
                types.cloneNode(left, true),
                types.cloneNode(node.alternate, true),
              ),
            ),
          ]),
        );

        forNode.init = null;

        forPath.insertBefore(ifNode);
        return;
      }
    },
  },
});

traverse(ast, {
  ConditionalExpression(path) {
    const { node } = path;
    const parentPath = path.parentPath;
    const parent = parentPath.node;

    // =====================================================
    // 1. a ? b : c;
    // =====================================================
    if (types.isExpressionStatement(parent)) {
      parentPath.replaceWith(
        types.ifStatement(
          node.test,
          types.blockStatement([types.expressionStatement(node.consequent)]),
          types.blockStatement([types.expressionStatement(node.alternate)]),
        ),
      );

      return;
    }

    // =====================================================
    // 2. x = a ? b : c;
    // =====================================================
    if (
      types.isAssignmentExpression(parent) &&
      types.isExpressionStatement(parentPath.parentPath.node)
    ) {
      const left = types.cloneNode(parent.left, true);
      const operator = parent.operator;

      const ifNode = types.ifStatement(
        node.test,

        types.blockStatement([
          types.expressionStatement(
            types.assignmentExpression(
              operator,
              types.cloneNode(left, true),
              node.consequent,
            ),
          ),
        ]),

        types.blockStatement([
          types.expressionStatement(
            types.assignmentExpression(
              operator,
              types.cloneNode(left, true),
              node.alternate,
            ),
          ),
        ]),
      );

      parentPath.parentPath.replaceWith(ifNode);

      return;
    }

    // =====================================================
    // 3. for (a ? b : c; test; update)
    // =====================================================
    if (types.isForStatement(parent) && parent.init === node) {
      const ifNode = types.ifStatement(
        node.test,

        types.blockStatement([types.expressionStatement(node.consequent)]),

        types.blockStatement([types.expressionStatement(node.alternate)]),
      );

      // 清空 for init
      parent.init = null;

      // 插入到 for 前面
      parentPath.insertBefore(ifNode);

      return;
    }

    // =====================================================
    // 4. for (x = a ? b : c; test; update)
    // =====================================================
    if (
      types.isAssignmentExpression(parent) &&
      types.isForStatement(parentPath.parentPath.node) &&
      parentPath.parentPath.node.init === parent
    ) {
      const forPath = parentPath.parentPath;
      const forNode = forPath.node;

      const left = types.cloneNode(parent.left, true);
      const operator = parent.operator;

      const ifNode = types.ifStatement(
        node.test,

        types.blockStatement([
          types.expressionStatement(
            types.assignmentExpression(
              operator,
              types.cloneNode(left, true),
              node.consequent,
            ),
          ),
        ]),

        types.blockStatement([
          types.expressionStatement(
            types.assignmentExpression(
              operator,
              types.cloneNode(left, true),
              node.alternate,
            ),
          ),
        ]),
      );

      // for 的 init 清空
      forNode.init = null;

      // if 放到 for 前面
      forPath.insertBefore(ifNode);

      return;
    }
  },
});

traverse(ast, {
  IfStatement(path) {
    const { node } = path;

    // consequent
    if (!types.isBlockStatement(node.consequent)) {
      node.consequent = types.blockStatement([node.consequent]);
    }

    // alternate
    if (
      node.alternate &&
      !types.isBlockStatement(node.alternate) &&
      !types.isIfStatement(node.alternate)
    ) {
      node.alternate = types.blockStatement([node.alternate]);
    }
  },

  ForStatement(path) {
    const { node } = path;

    if (!types.isBlockStatement(node.body)) {
      node.body = types.blockStatement([node.body]);
    }
  },
});

const map = {};
const SWITCH_VAR = "_0x5338fb";
const SWITCH_START = 56;

// =====================================================
// 第一遍：只收集真正匹配的 if
// =====================================================
traverse(ast, {
  IfStatement(path) {
    const node = path.node;

    if (
      !types.isBinaryExpression(node.test) ||
      !["===", "!=="].includes(node.test.operator) ||
      !types.isNumericLiteral(node.test.left) ||
      !types.isIdentifier(node.test.right) ||
      node.test.right.name !== SWITCH_VAR
    ) {
      return;
    }

    const value = node.test.left.value;

    const body = types.isBlockStatement(node.consequent)
      ? node.consequent.body
      : [node.consequent];

    // === 分支
    if (node.test.operator === "===") {
      map[value] = body.map((stmt) => types.cloneNode(stmt, true));
    }

    // !== 只记录 default
    else if (node.test.operator === "!==") {
      map.default = body.map((stmt) => types.cloneNode(stmt, true));

      // ❌ 这里不要再把后面的 for 等语句放进来
      map[value] = path.parentPath.node.body.slice(1);
    }
  },
});

// =====================================================
// 第二遍：只转换真正的起始 if
// =====================================================
traverse(ast, {
  IfStatement(path) {
    const node = path.node;

    if (
      !types.isBinaryExpression(node.test) ||
      node.test.operator !== "===" ||
      !types.isNumericLiteral(node.test.left) ||
      !types.isIdentifier(node.test.right) ||
      node.test.right.name !== SWITCH_VAR ||
      node.test.left.value !== SWITCH_START
    ) {
      return;
    }

    // -----------------------------------------------
    // 构造 cases
    // -----------------------------------------------

    const cases = [];

    const keys = Object.keys(map)
      .filter((key) => key !== "default")
      .map(Number)
      .sort((a, b) => a - b);

    for (const value of keys) {
      const body = map[value].map((stmt) => types.cloneNode(stmt, true));

      // =================================================
      // 关键：每个 case 末尾增加 continue
      // 防止 case 穿透到下一个 case
      // =================================================
      body.push(types.continueStatement());

      cases.push(types.switchCase(types.numericLiteral(value), body));
    }

    // -----------------------------------------------
    // default
    // -----------------------------------------------

    if (map.default) {
      cases.push(
        types.switchCase(
          null,
          map.default.map((stmt) => types.cloneNode(stmt, true)),
        ),
      );
    }

    // -----------------------------------------------
    // 创建 switch
    // -----------------------------------------------

    const switchNode = types.switchStatement(
      types.identifier(SWITCH_VAR),
      cases,
    );

    path.replaceWith(switchNode);
    path.skip();
  },
});

var while_map = {};
traverse(ast, {
  WhileStatement(path) {
    let { node } = path;
    if (
      types.isUnaryExpression(node.test) &&
      types.isSwitchStatement(node.body.body[0])
    ) {
      let list = eval(path.parentPath.get("body.1").toString().split("= ")[1]);
      let cases = node.body.body[0].cases;
      cases.forEach((refnode) => {
        let key = refnode.test.value;
        let body = refnode.consequent.filter(
          (node) => !types.isContinueStatement(node),
        );
        while_map[key] = body;
      });
      let res = [];

      list.forEach((num) => {
        let body = while_map[num];
        if (!body) {
          return;
        }
        res.push(...body);
      });

      path.replaceWithMultiple(res);
    }
  },
});

function expressionToStatements(node) {
  // ============================================
  // SequenceExpression
  // ============================================

  if (types.isSequenceExpression(node)) {
    const result = [];

    for (const expr of node.expressions) {
      result.push(...expressionToStatements(expr));
    }

    return result;
  }

  // ============================================
  // a && b
  // ============================================

  if (types.isLogicalExpression(node) && node.operator === "&&") {
    const body = expressionToStatements(node.right);

    return [
      types.ifStatement(
        types.cloneNode(node.left, true),
        types.blockStatement(body),
      ),
    ];
  }

  // ============================================
  // 普通表达式
  // ============================================

  return [types.expressionStatement(types.cloneNode(node, true))];
}

traverse(ast, {
  ExpressionStatement(path) {
    const expr = path.node.expression;

    if (!types.isSequenceExpression(expr)) {
      return;
    }

    const statements = expressionToStatements(expr);

    path.replaceWithMultiple(statements);
  },
});

traverse(ast, {
  ForStatement(path) {
    const { node } = path;

    // for 的 init 存在，并且是逗号表达式
    if (node.init && types.isSequenceExpression(node.init)) {
      const expressions = node.init.expressions;

      // 最后一个表达式仍然不能直接塞进去，
      // 因为我们的目标是把整个 init 全部搬出去
      const statements = expressions.map((expr) =>
        types.expressionStatement(expr),
      );

      // 清空 for 初始化
      node.init = null;

      // for 前面插入这些语句
      path.insertBefore(statements);
    }
  },
});

traverse(ast, {
  ForStatement: {
    exit(path) {
      const { node } = path;

      // 有 init，并且没有 update
      if (node.init && !node.update) {
        const init = node.init;

        node.init = null;

        const initNode = types.isVariableDeclaration(init)
          ? init
          : types.expressionStatement(init);

        path.insertBefore(initNode);
      }
    },
  },
});

function findParentPath(path, typeCheck) {
  let current = path.parentPath;

  while (current) {
    if (typeCheck(current.node)) {
      return current;
    }

    current = current.parentPath;
  }

  return null;
}

traverse(ast, {
  AssignmentExpression: {
    exit(path) {
      let { node } = path;
      let switchCasePath = findParentPath(path, types.isSwitchCase);
      if (!switchCasePath) return;
      if (!types.isExpressionStatement(path.parent)) return;
      if (types.isFunctionExpression(node.right)) return;
      let value = types.NumericLiteral(switchCasePath.node.test.value);
      if (
        types.isIdentifier(node.left) ||
        (types.isMemberExpression(node.left) &&
          types.isIdentifier(node.left.object) &&
          (types.isIdentifier(node.left.property) ||
            types.isStringLiteral(node.left.property)))
      ) {
        let res = node.left;
        if (types.isCallExpression(node.right)) {
          if (
            types.isIdentifier(node.right.callee) ||
            types.isMemberExpression(node.right.callee)
          ) {
            let arguments = node.right.arguments;
            let argsNode = types.arrayExpression(
              arguments.map((arg) => types.cloneNode(arg, true)),
            );
            let func = node.right.callee;
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("函数==>"),
                func,
                types.stringLiteral("参数列表==>"),
                argsNode,
                types.stringLiteral("ass赋值运算==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            );
            path.insertAfter(lognode);
            path.skip();
          }
        } else if (
          types.isBinaryExpression(node.right) ||
          types.isLogicalExpression(node.right)
        ) {
          let res = node.right
          let ope = types.stringLiteral(node.right.operator);
          let left = node.right.left;
          let right = node.right.right;
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("左侧==>"),
                left,
                types.stringLiteral("右侧==>"),
                right,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertBefore(lognode);
          path.skip();
        } else if (types.isMemberExpression(node.right)) {
          if (
            types.isIdentifier(node.right.object) &&
            types.isIdentifier(node.right.property)
          ) {
            let obj = node.right.object;
            let key = node.right.property;
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("对象==>"),
                obj,
                types.stringLiteral("键==>"),
                key,
                types.stringLiteral("ass赋值运算==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            );
            path.insertAfter(lognode);
            path.skip();
          } else if (
            types.isIdentifier(node.right.object) &&
            types.isUpdateExpression(node.right.property)
          ) {
            let ass_ope = types.stringLiteral(node.operator);
            let obj = node.right.object;
            let key = types.binaryExpression(
              "+",
              node.right.property.argument,
              types.numericLiteral(1),
              true,
            );
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("对象==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          } else {
            let ass_ope = types.stringLiteral(node.operator);
            let obj = node.right.object;
            let key = node.right.property;
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("对象==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          }
        } else if (
          types.isNumericLiteral(node.right) ||
          types.isStringLiteral(node.right) ||
          types.isIdentifier(node.right)
        ) {
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else if (types.isUnaryExpression(node.right)) {
          if (node.right.operator === "delete") return;
          let ope = types.stringLiteral(node.right.operator);
          let key = node.right.argument;
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("对象==>"),
                key,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else if (types.isUpdateExpression(node.right)) {
          let ope = types.stringLiteral(node.right.operator);
          let key = node.right.argument;
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("对象==>"),
                key,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else {
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        }
      } else if (
        types.isMemberExpression(node.left) &&
        types.isUpdateExpression(node.left.property) &&
        types.isIdentifier(node.left.object)
      ) {
        let res = types.memberExpression(
          node.left.object,
          node.left.property.argument,
          true,
        );
        if (types.isCallExpression(node.right)) {
          if (
            types.isIdentifier(node.right.callee) ||
            types.isMemberExpression(node.right.callee)
          ) {
            let arguments = node.right.arguments;
            let argsNode = types.arrayExpression(
              arguments.map((arg) => types.cloneNode(arg, true)),
            );
            let func = node.right.callee;
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("函数==>"),
                func,
                types.stringLiteral("参数列表==>"),
                argsNode,
                types.stringLiteral("ass赋值运算==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            );
            path.insertAfter(lognode);
            path.skip();
          }
        } else if (
          types.isBinaryExpression(node.right) ||
          types.isLogicalExpression(node.right)
        ) {
          let res = node.right
          let ope = types.stringLiteral(node.right.operator);
          let left = node.right.left;
          let right = node.right.right;
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("左侧==>"),
                left,
                types.stringLiteral("右侧==>"),
                right,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertBefore(lognode);
          path.skip();
        } else if (types.isMemberExpression(node.right)) {
          if (
            types.isIdentifier(node.right.object) &&
            types.isIdentifier(node.right.property)
          ) {
            let obj = node.right.object;
            let key = node.right.property;
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("对象==>"),
                obj,
                types.stringLiteral("键==>"),
                key,
                types.stringLiteral("ass赋值运算==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            );
            path.insertAfter(lognode);
            path.skip();
          } else if (
            types.isIdentifier(node.right.object) &&
            types.isUpdateExpression(node.right.property)
          ) {
            let ass_ope = types.stringLiteral(node.operator);
            let obj = node.right.object;
            let key = types.binaryExpression(
              "+",
              node.right.property.argument,
              types.numericLiteral(1),
              true,
            );
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("对象==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          } else {
            let ass_ope = types.stringLiteral(node.operator);
            let obj = node.right.object;
            let key = node.right.property;
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("对象==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          }
        } else if (
          types.isNumericLiteral(node.right) ||
          types.isStringLiteral(node.right) ||
          types.isIdentifier(node.right)
        ) {
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else if (types.isUnaryExpression(node.right)) {
          if (node.right.operator === "delete") return;
          let ope = types.stringLiteral(node.right.operator);
          let key = node.right.argument;
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("对象==>"),
                key,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else if (types.isUpdateExpression(node.right)) {
          let ope = types.stringLiteral(node.right.operator);
          let key = node.right.argument;
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("运算符==>"),
                ope,
                types.stringLiteral("对象==>"),
                key,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        } else {
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        }
      } else if (
        types.isMemberExpression(node.left) &&
        types.isMemberExpression(node.left.object) &&
        types.isIdentifier(node.left.property)
      ) {
        if (types.isUpdateExpression(node.left.object.property)) {
          let res = types.memberExpression(
            types.memberExpression(
              types.identifier("_0x47fda0"),
              types.binaryExpression(
                "+",
                types.identifier("_0x4cd76e"),
                types.numericLiteral(1),
              ),
              true,
            ),
            types.identifier("_0x4cd76e"),
            true,
          );
          if (types.isMemberExpression(node.right)) {
            let obj = node.right.object;
            let key = types.binaryExpression(
              "-",
              node.right.property.argument,
              types.numericLiteral(1),
            );
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("对象==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          } else {
            let ass_ope = types.stringLiteral(node.operator);
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("赋值运算符==>"),
                  ass_ope,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              ),
            );
            path.insertAfter(lognode);
            path.skip();
          }
        } else {
          let res = node.right;
          let obj = node.right.object;
          let key = node.right.property;
          let ass_ope = types.stringLiteral(node.operator);
          let lognode = types.expressionStatement(
            types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("赋值运算符==>"),
                ass_ope,
                types.stringLiteral("对象==>"),
                obj,
                types.stringLiteral("键==>"),
                key,
                types.stringLiteral("结果==>"),
                res,
              ],
            ),
          );
          path.insertAfter(lognode);
          path.skip();
        }
      } else {
      }
    },
  },
});

var log_code = parse.parse(`window.flag = false;
var _log = console.log;
var logger = {
  info: function () {
    if (flag) {
      return _log.apply(this, arguments);
    }
  },
};`);

traverse(ast, {
  VariableDeclarator: {
    exit(path) {
      let { node } = path;
      if (node.id.name === "_0x341b") {
        path.parentPath.insertBefore(log_code);
      }
    },
  },
});

let code = generator(ast, {
  compact: false,
  comments: false,
  jsescOptions: { minimal: true },
}).code;

// const code = generator(ast, {
//   compact: true,
//   comments: false,
//   jsescOption: {
//     minimal: true,
//   },
// }).code;

fs.writeFile(path.join(__dirname, "d.js"), code, "utf8", (err) => {
  if (err) {
    console.error("写入文件失败:", err);
  } else {
    console.log("文件已成功写入");
  }
});

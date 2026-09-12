const fs = require("fs");
const path = require("path");
const parse = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const types = require("@babel/types");
const { ref } = require("process");
const generator = require("@babel/generator").default;

const js_code = fs.readFileSync(path.join(__dirname, "encode.js"), {
  encoding: "utf-8",
});
ast = parse.parse(js_code);

var log_code = parse.parse(`window.flag = false;
var _log = console.log;
var logger = {
  info: function () {
    if (flag) {
      return _log.apply(this, arguments);
    }
  },
};`);

var _0x5ae8 = [
  "doeZk",
  "vSuEv",
  "FSUSO",
  "KJsij",
  "VKZwl",
  "gLhoC",
  "bqKGa",
  "53AKPQqb",
  "apply",
  "YtgsB",
  "InVQr",
  "Kflqa",
  "WdDoR",
  "Ugwuv",
  "jCige",
  "XGHvj",
  "aSnkx",
  "xfErY",
  "52357YtaAHd",
  "tdkhs",
  "UZckc",
  "Invalid\x20attempt\x20to\x20spread\x20non-iterable\x20instance",
  "length",
  "IbOzx",
  "WlFoP",
  "JCbQi",
  "izLCS",
  "sSXsC",
  "fromCharCode",
  "fdYUw",
  "SrJMK",
  "kXLly",
  "332372DdcVlf",
  "KJdXI",
  "qPfAz",
  "UEIUF",
  "yrWjB",
  "PYkCh",
  "nuick",
  "citXm",
  "HXEih",
  "err-209e10:\x20+\x20",
  "AuGva",
  "sTpAk",
  "pgkVb",
  "JFnpo",
  "qPANX",
  "chCyW",
  "pgJyt",
  "yVkHc",
  "imfZx",
  "iterator",
  "kGpcN",
  "AFLrR",
  "NLysR",
  "UGNYn",
  "572574ioDCYH",
  "uBenb",
  "push",
  "keys",
  "bjkvk",
  "nGJnh",
  "zlPMg",
  "SOXLr",
  "groZr",
  "zpOHj",
  "jBUhx",
  "GoWMj",
  "mXGYq",
  "11rWIuqb",
  "PvVtA",
  "BtWZV",
  "InyEW",
  "Boucg",
  "tNJLU",
  "BXMIG",
  "vRpSs",
  "fERHc",
  "EpDnJ",
  "BtmRk",
  "YjLzE",
  "iNwfl",
  "fRrsl",
  "undefined",
  "VTKBBQFM",
  "Gtvqq",
  "545256nTyExn",
  "HxySF",
  "maHia",
  "DXikq",
  "iwOoF",
  "sham",
  "YRSnF",
  "hLdrW",
  "237587sDpwlm",
  "597955RrkRVa",
  "TgMuX",
  "jVhLy",
  "yzeqA",
  "RGDIM",
  "lAFyN",
  "ZUPmV",
  "NzwZs",
  "IΙΙ",
  "wkQGH",
  "4246rIVDwE",
  "kdyKv",
  "NqAYU",
  "call",
  "NXRQc",
  "slice",
  "bKMPA",
  "bwjac",
  "split",
  "rAEPN",
  "rvXkg",
  "3|1|2|0|4|5",
  "dKrEI",
  "isArray",
  "Ekuwk",
  "prototype",
  "fItCD",
  "hebvi",
  "lozUe",
  "fdFQs",
  "bind",
  "ftlPE",
  "ZudTd",
  "qslCI",
  "jbBZX",
  "DcmVx",
  "AHSrQ",
  "iCnEA",
  "XrKsV",
  "jfovZ",
  "TtreC",
  "eGrNK",
  "NfLgF",
  "HDmHO",
  "JqfUq",
  "ΙII",
  "rRzSB",
  "Inpeh",
  "toString",
  "BcDJM",
  "ΙIΙ",
  "VuHgG",
  "eOgLv",
  "IΙI",
  "from",
  "ZLSds",
  "oqOHe",
  "MlexD",
  "mgzwQ",
  "WgGhk",
  "kAxGT",
  "XXTZG",
  "__bc",
  "yZXjE",
  "pYmTe",
  "SAKxE",
  "yqYHf",
  "VBIsX",
  "RZPyb",
  "__proto__",
  "function",
  "HEyoi",
  "iMTDG",
  "REYQL",
  "[object\x20Arguments]",
  "WlOyD",
  "wyfNO",
  "_AUuXfEG27Xa3x",
  "VVZtH",
  "lPzeZ",
  "construct",
  "WXVvH",
  "YvIAX",
  "iKrvZ",
  "lRkKH",
  "IIΙ",
  "ZjnHT",
  "KOClE",
  "aGDop",
];
var _0xc8b2 = function (_0x1a35aa, _0x5ae836) {
  _0x1a35aa = _0x1a35aa - 0x0;
  var _0xc8b2c3 = _0x5ae8[_0x1a35aa];
  return _0xc8b2c3;
};
var _0xe762c0 = _0xc8b2;
(function (_0x2b3d19, _0x48653a) {
  var _0x53ba32 = _0xc8b2;
  while (!![]) {
    try {
      var _0x14a3aa =
        parseInt(_0x53ba32(0x9f)) +
        -parseInt(_0x53ba32(0x30)) * -parseInt(_0x53ba32(0x86)) +
        -parseInt(_0x53ba32(0x26)) +
        -parseInt(_0x53ba32(0x1d)) +
        parseInt(_0x53ba32(0xc)) * parseInt(_0x53ba32(0x91)) +
        -parseInt(_0x53ba32(0x25)) +
        parseInt(_0x53ba32(0xb7));
      if (_0x14a3aa === _0x48653a) break;
      else _0x2b3d19["push"](_0x2b3d19["shift"]());
    } catch (_0x492037) {
      _0x2b3d19["push"](_0x2b3d19["shift"]());
    }
  }
})(_0x5ae8, 0x4f5f9);

traverse(ast, {
  VariableDeclaration(path) {
    let { node } = path;
    if (node.declarations.length > 1) {
      res = node.declarations.map((refnode) => {
        return types.variableDeclaration(node.kind, [refnode]);
      });
      path.replaceWithMultiple(res);
    }
  },
});

var list = ["_0xc8b2"];
traverse(ast, {
  VariableDeclarator: {
    exit(path) {
      let { node, scope } = path;
      if (
        types.isIdentifier(node.id) &&
        types.isIdentifier(node.init) &&
        list.includes(node.init.name)
      ) {
        list.push(node.id.name);
        let binding = scope.getBinding(node.id.name);
        binding.referencePaths.forEach((refpath) => {
          if (
            types.isCallExpression(refpath.parentPath.node) &&
            refpath.parentPath.node.arguments.length === 1
          ) {
            let value = refpath.parentPath.node.arguments[0].value;
            let res = _0xe762c0(value);
            refpath.parentPath.replaceWith(types.stringLiteral(res));
          }
        });
      }
    },
  },
});

ast = parse.parse(generator(ast).code);

for (let i = 0; i < 5; i++) {
  var string_map = {};
  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        let { node } = path;
        if (
          types.isStringLiteral(node.value) &&
          types.isStringLiteral(node.key)
        ) {
          let objname = path.parentPath.parentPath.node.id.name;
          let key = node.key.value;
          let value = node.value.value;
          if (!string_map[objname]) {
            string_map[objname] = {};
          }
          string_map[objname][key] = value;
        }
      },
    },
  });

  traverse(ast, {
    MemberExpression: {
      exit(path) {
        let { node } = path;
        let objname = node.object.name;
        let key = node.property.value;
        if (string_map[objname] && string_map[objname][key]) {
          let res = string_map[objname][key];
          path.replaceWith(types.stringLiteral(res));
        }
      },
    },
  });

  var binary_map = {};
  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        let { node } = path;
        if (
          types.isFunctionExpression(node.value) &&
          types.isStringLiteral(node.key) &&
          types.isBinaryExpression(node.value.body.body[0].argument)
        ) {
          let ope = node.value.body.body[0].argument.operator;
          let objname = path.parentPath.parentPath.node.id.name;
          let key = node.key.value;
          if (!binary_map[objname]) {
            binary_map[objname] = {};
          }
          binary_map[objname][key] = ope;
        }
      },
    },
  });

  traverse(ast, {
    CallExpression: {
      exit(path) {
        let { node } = path;
        if (
          types.isMemberExpression(node.callee) &&
          node.arguments.length === 2
        ) {
          let objname = node.callee.object.name;
          let key = node.callee.property.value;
          let args0 = node.arguments[0];
          let args1 = node.arguments[1];
          if (binary_map[objname] && binary_map[objname][key]) {
            let ope = binary_map[objname][key];
            path.replaceWith(types.binaryExpression(ope, args0, args1));
          }
        }
      },
    },
  });

  var callee_map = {};
  traverse(ast, {
    ObjectProperty: {
      exit(path) {
        let { node } = path;
        if (
          types.isFunctionExpression(node.value) &&
          types.isStringLiteral(node.key) &&
          types.isCallExpression(node.value.body.body[0].argument)
        ) {
          let objname = path.parentPath.parentPath.node.id.name;
          let key = node.key.value;
          if (!callee_map[objname]) {
            callee_map[objname] = {};
          }
          callee_map[objname][key] = true;
        }
      },
    },
  });

  traverse(ast, {
    CallExpression: {
      exit(path) {
        let { node } = path;
        if (
          types.isMemberExpression(node.callee) &&
          node.arguments.length > 0
        ) {
          let objname = node.callee.object.name;
          let key = node.callee.property.value;
          let name = node.arguments[0].name;
          let value = node.arguments.slice(1);
          if (callee_map[objname] && callee_map[objname][key]) {
            path.replaceWith(
              types.callExpression(types.identifier(name), value),
            );
          }
        }
      },
    },
  });

  ast = parse.parse(generator(ast).code);
}

traverse(ast, {
  SequenceExpression: {
    exit(path) {
      let { node } = path;
      if (
        types.isIfStatement(path.parentPath.node) ||
        types.isForStatement(path.parentPath.node) ||
        types.isReturnStatement(path.parentPath.node)
      ) {
        let value = node.expressions[node.expressions.length - 1];
        let before = node.expressions.slice(0, -1);
        path.replaceWith(value);
        let statements = before.map((expr) => types.expressionStatement(expr));
        path.parentPath.insertBefore(statements);
      }
    },
  },
});

traverse(ast, {
  IfStatement: {
    exit(path) {
      let { node } = path;
      let { confident, value } = path.get("test").evaluate();
      if (confident) {
        if (value) {
          if (types.isBlockStatement(node.consequent)) {
            path.replaceWithMultiple(node.consequent.body);
          } else {
            path.replaceWith(node.consequent);
          }
        } else {
          if (node.alternate) {
            if (types.isBlockStatement(node.alternate)) {
              path.replaceWithMultiple(node.alternate.body);
            } else {
              path.replaceWith(node.alternate);
            }
          } else {
            path.remove();
          }
        }
      }
    },
  },
});

var map = {};
traverse(ast, {
  IfStatement: {
    exit(path) {
      let { node } = path;
      if (
        types.isBinaryExpression(node.test) &&
        types.isNumericLiteral(node.test.left) &&
        types.isIdentifier(node.test.right) &&
        node.test.right.name === "_0x4ac770"
      ) {
        if (node.test.operator === "===") {
          let value = node.test.left.value;
          if (types.isBlockStatement(node.consequent)) {
            let exp = node.consequent.body;
            map[value] = exp;
          } else {
            map[value] = [node.consequent];
          }
        } else if (node.test.operator === "!==") {
          if (types.isBlockStatement(node.consequent)) {
            let exp = node.consequent.body;
            map["default"] = exp;
          } else {
            map["default"] = [node.consequent];
          }
          let value = node.test.left.value;
          let body = path.parentPath.node.body.slice(1);
          map[value] = body;
        }
      }
    },
  },
});

traverse(ast, {
  IfStatement(path) {
    let { node } = path;
    if (
      types.isBinaryExpression(node.test) &&
      types.isNumericLiteral(node.test.left) &&
      types.isIdentifier(node.test.right) &&
      node.test.right.name === "_0x4ac770" &&
      node.test.left.value === 59
    ) {
      let cases = Object.keys(map).map((num) => {
        if (num === "default") {
          return types.switchCase(null, map[num]);
        } else {
          if (
            !types.isBreakStatement(map[num][map[num].length - 1]) &&
            !types.isContinueStatement(map[num][map[num].length - 1])
          ) {
            map[num].push(types.continueStatement());
          }
          return types.switchCase(types.numericLiteral(Number(num)), map[num]);
        }
      });
      let res = types.switchStatement(types.identifier("_0x4ac770"), cases);
      path.replaceWith(res);
    }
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

traverse(ast, {
  ConditionalExpression(path) {
    const { node } = path;

    if (!types.isBinaryExpression(node.test)) {
      return;
    }

    // IfStatement 只能替换 Statement 位置
    if (types.isForStatement(path.parent) && path.key === "init") {
      return;
    }

    const ifNode = types.ifStatement(
      node.test,
      types.blockStatement([types.expressionStatement(node.consequent)]),
      types.blockStatement([types.expressionStatement(node.alternate)]),
    );

    path.replaceWith(ifNode);
    path.skip();
  },
});

let name = "_0x4ac770";
traverse(ast, {
  AssignmentExpression: {
    exit(path) {
      let { node, scope } = path;
      if (types.isIdentifier(node.left) && node.left.name === name) {
        let binding = scope.getBinding(name);
        binding.referencePaths.forEach((refpath) => {
          if (
            types.isBinaryExpression(refpath.parentPath.node) &&
            refpath.parentPath.node.operator === ">"
          ) {
            if (types.isForStatement(refpath.parentPath.parentPath.node)) {
              let init = refpath.parentPath.parentPath.node.init;
              if (init) {
                refpath.parentPath.parentPath.replaceWith(init);
              } else {
                refpath.parentPath.parentPath.remove();
              }
            }
          }
        });
      }
    },
  },
});

traverse(ast, {
  ConditionalExpression: {
    exit(path) {
      const { node } = path;

      if (!types.isExpressionStatement(path.parentPath.node)) {
        return;
      }

      const parentPath = path.parentPath;

      const test = types.cloneNode(node.test, true);
      const consequent = types.cloneNode(node.consequent, true);
      const alternate = types.cloneNode(node.alternate, true);

      const resnode = types.ifStatement(
        test,
        types.blockStatement([types.expressionStatement(consequent)]),
        types.blockStatement([types.expressionStatement(alternate)]),
      );

      parentPath.replaceWith(resnode);
      path.skip();
    },
  },
});

traverse(ast, {
  ForStatement: {
    exit(path) {
      let { node } = path;
      if (types.isExpressionStatement(node.body)) {
        path.get("body").replaceWith(types.blockStatement([node.body]));
      }
    },
  },
});

traverse(ast, {
  SequenceExpression: {
    exit(path) {
      const { node } = path;

      if (!types.isExpressionStatement(path.parentPath.node)) {
        return;
      }

      const expressions = node.expressions;

      if (expressions.length <= 1) {
        return;
      }

      const statements = expressions.map((expr) =>
        types.expressionStatement(types.cloneNode(expr, true)),
      );

      path.parentPath.replaceWithMultiple(statements);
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
      if (types.isExpressionStatement(path.parentPath)) {
        if (types.isIdentifier(node.left)) {
          if (types.isMemberExpression(node.right)) {
            if (
              types.isIdentifier(node.right.object) &&
              types.isIdentifier(node.right.property)
            ) {
              let res = node.left;
              let obj = node.right.object;
              let key = node.right.property;
              let ass_ope = types.stringLiteral(node.operator);
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = types.NumericLiteral(switchCasePath.node.test.value);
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
              if (!node.right.property.prefix) {
                let res = node.left;
                let obj = node.right.object;
                let ass_ope = types.stringLiteral(node.operator);
                let key = types.binaryExpression(
                  "+",
                  node.right.property.argument,
                  types.numericLiteral(1),
                );
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = types.NumericLiteral(
                  switchCasePath.node.test.value,
                );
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
              } else {
                console.log(path + "");
              }
            } else {
              let res = node.left;
              let ass_ope = types.stringLiteral(node.operator);
              let obj = node.right.object;
              let key = node.right.property;
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = types.NumericLiteral(switchCasePath.node.test.value);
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
            }
          } else if (types.isCallExpression(node.right)) {
            if (types.isIdentifier(node.right.callee)) {
              let res = node.left;
              let ass_ope = types.stringLiteral(node.operator);
              let func = node.right.callee;
              let arguments = node.right.arguments;
              let argsNode = types.arrayExpression(
                arguments.map((arg) => types.cloneNode(arg, true)),
              );
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = types.NumericLiteral(switchCasePath.node.test.value);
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
            } else if (types.isMemberExpression(node.right.callee)) {
              if (node.right.arguments.length === 1) {
                let arg0 = node.right.arguments[0];
                if (types.isBinaryExpression(arg0)) {
                  let left = arg0.left;
                  let right = arg0.right;
                  let ope = types.stringLiteral(arg0.operator);
                  let res = node.left;
                  let ass_ope = types.stringLiteral(node.operator);
                  let func = node.right.callee;
                  let arguments = node.right.arguments;
                  let argsNode = types.arrayExpression(
                    arguments.map((arg) => types.cloneNode(arg, true)),
                  );
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = types.NumericLiteral(
                    switchCasePath.node.test.value,
                  );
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
                      types.stringLiteral("参数左侧==>"),
                      left,
                      types.stringLiteral("参数右侧==>"),
                      right,
                      types.stringLiteral("参数运算符==>"),
                      ope,
                      types.stringLiteral("ass赋值运算==>"),
                      ass_ope,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                } else {
                  let res = node.left;
                  let ass_ope = types.stringLiteral(node.operator);
                  let func = node.right.callee;
                  let arguments = node.right.arguments;
                  let argsNode = types.arrayExpression(
                    arguments.map((arg) => types.cloneNode(arg, true)),
                  );
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = types.NumericLiteral(
                    switchCasePath.node.test.value,
                  );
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
              }
            }
          } else if (types.isNewExpression(node.right)) {
            let res = node.left;
            let func = node.right.callee;
            let key = node.right.arguments[0];
            let switchCasePath = findParentPath(path, types.isSwitchCase);
            if (!switchCasePath) {
              return;
            }
            let value = switchCasePath.node.test.value;
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                types.NumericLiteral(value),
                types.stringLiteral("函数==>"),
                obj,
                types.stringLiteral("键==>"),
                key,
                types.stringLiteral("new 结果==>"),
                res,
              ],
            );
            path.insertAfter(lognode);
            path.skip();
          } else if (
            types.isUnaryExpression(node.right) &&
            node.right.operator === "delete"
          ) {
            let res = types.memberExpression(
              types.memberExpression(
                node.right.argument.object.object,
                types.binaryExpression(
                  "+",
                  node.right.argument.object.property.argument,
                  types.numericLiteral(1),
                ),
                true,
              ),
              node.right.argument.property,
              true,
            );
            let ass_ope = types.stringLiteral(node.operator);

            let switchCasePath = findParentPath(path, types.isSwitchCase);

            if (!switchCasePath) {
              return;
            }

            let value = types.numericLiteral(switchCasePath.node.test.value);

            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
                types.stringLiteral("删除对象==>"),
                res,
                types.stringLiteral("参数列表==>"),
                ass_ope,
              ],
            );

            path.insertAfter(types.expressionStatement(lognode));

            path.skip();
          } else if (
            types.isBinaryExpression(node.right) ||
            types.isLogicalExpression(node.right)
          ) {
            // 结果
            let res = node.right;
            // 运算符
            let ope = types.stringLiteral(node.right.operator);
            // 左侧
            let left = node.right.left;
            // 右侧
            let right = node.right.right;
            // 匹配case
            let switchCasePath = findParentPath(path, types.isSwitchCase);
            if (!switchCasePath) {
              return;
            }
            let value = switchCasePath.node.test.value;
            // 构造log
            let lognode = types.expressionStatement(
              types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  types.numericLiteral(value),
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
          } else {
            let res = node.left;
            let ass_ope = types.stringLiteral(node.operator);
            let arguments = node.right.arguments;
            let switchCasePath = findParentPath(path, types.isSwitchCase);
            if (!switchCasePath) {
              return;
            }
            let value = types.NumericLiteral(switchCasePath.node.test.value);
            let lognode = types.callExpression(
              types.memberExpression(
                types.identifier("logger"),
                types.identifier("info"),
              ),
              [
                types.stringLiteral("case节点==>"),
                value,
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
          types.isMemberExpression(node.left) &&
          types.isIdentifier(node.left.object)
        ) {
          if (types.isIdentifier(node.left.property)) {
            if (types.isMemberExpression(node.right)) {
              if (
                types.isIdentifier(node.right.object) &&
                types.isIdentifier(node.right.property)
              ) {
                let res = node.left;
                let obj = node.right.object;
                let key = node.right.property;
                let ass_ope = types.stringLiteral(node.operator);
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = types.NumericLiteral(
                  switchCasePath.node.test.value,
                );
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
                if (!node.right.property.prefix) {
                  let res = node.left;
                  let obj = node.right.object;
                  let ass_ope = types.stringLiteral(node.operator);
                  let key = types.binaryExpression(
                    "+",
                    node.right.property.argument,
                    types.numericLiteral(1),
                  );
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = types.NumericLiteral(
                    switchCasePath.node.test.value,
                  );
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
                } else {
                  console.log(path + "");
                }
              } else {
                let res = node.left;
                let ass_ope = types.stringLiteral(node.operator);
                let obj = node.right.object;
                let key = node.right.property;
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = types.NumericLiteral(
                  switchCasePath.node.test.value,
                );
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
              }
            } else if (types.isCallExpression(node.right)) {
              if (types.isIdentifier(node.right.callee)) {
                let res = node.left;
                let ass_ope = types.stringLiteral(node.operator);
                let func = node.right.callee;
                let arguments = node.right.arguments;
                let argsNode = types.arrayExpression(
                  arguments.map((arg) => types.cloneNode(arg, true)),
                );
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = types.NumericLiteral(
                  switchCasePath.node.test.value,
                );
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
              } else if (types.isMemberExpression(node.right.callee)) {
                if (node.right.arguments.length === 1) {
                  let arg0 = node.right.arguments[0];
                  if (types.isBinaryExpression(arg0)) {
                    let left = arg0.left;
                    let right = arg0.right;
                    let ope = types.stringLiteral(arg0.operator);
                    let res = node.left;
                    let ass_ope = types.stringLiteral(node.operator);
                    let func = node.right.callee;
                    let arguments = node.right.arguments;
                    let argsNode = types.arrayExpression(
                      arguments.map((arg) => types.cloneNode(arg, true)),
                    );
                    let switchCasePath = findParentPath(
                      path,
                      types.isSwitchCase,
                    );
                    if (!switchCasePath) {
                      return;
                    }
                    let value = types.NumericLiteral(
                      switchCasePath.node.test.value,
                    );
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
                        types.stringLiteral("参数左侧==>"),
                        left,
                        types.stringLiteral("参数右侧==>"),
                        right,
                        types.stringLiteral("参数运算符==>"),
                        ope,
                        types.stringLiteral("ass赋值运算==>"),
                        ass_ope,
                        types.stringLiteral("结果==>"),
                        res,
                      ],
                    );
                    path.insertAfter(lognode);
                    path.skip();
                  } else {
                    let res = node.left;
                    let ass_ope = types.stringLiteral(node.operator);
                    let func = node.right.callee;
                    let arguments = node.right.arguments;
                    let argsNode = types.arrayExpression(
                      arguments.map((arg) => types.cloneNode(arg, true)),
                    );
                    let switchCasePath = findParentPath(
                      path,
                      types.isSwitchCase,
                    );
                    if (!switchCasePath) {
                      return;
                    }
                    let value = types.NumericLiteral(
                      switchCasePath.node.test.value,
                    );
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
                }
              }
            } else if (types.isNewExpression(node.right)) {
              let res = node.left;
              let func = node.right.callee;
              let key = node.right.arguments[0];
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = switchCasePath.node.test.value;
              let lognode = types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  types.NumericLiteral(value),
                  types.stringLiteral("函数==>"),
                  obj,
                  types.stringLiteral("键==>"),
                  key,
                  types.stringLiteral("new 结果==>"),
                  res,
                ],
              );
              path.insertAfter(lognode);
              path.skip();
            } else if (
              types.isUnaryExpression(node.right) &&
              node.right.operator === "delete"
            ) {
              let res = types.memberExpression(
                types.memberExpression(
                  node.right.argument.object.object,
                  types.binaryExpression(
                    "+",
                    node.right.argument.object.property.argument,
                    types.numericLiteral(1),
                  ),
                  true,
                ),
                node.right.argument.property,
                true,
              );
              let ass_ope = types.stringLiteral(node.operator);

              let switchCasePath = findParentPath(path, types.isSwitchCase);

              if (!switchCasePath) {
                return;
              }

              let value = types.numericLiteral(switchCasePath.node.test.value);

              let lognode = types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("删除对象==>"),
                  res,
                  types.stringLiteral("参数列表==>"),
                  ass_ope,
                ],
              );

              path.insertAfter(types.expressionStatement(lognode));

              path.skip();
            } else if (
              types.isBinaryExpression(node.right) ||
              types.isLogicalExpression(node.right)
            ) {
              // 结果
              let res = node.right;
              // 运算符
              let ope = types.stringLiteral(node.right.operator);
              // 左侧
              let left = node.right.left;
              // 右侧
              let right = node.right.right;
              // 匹配case
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = switchCasePath.node.test.value;
              // 构造log
              let lognode = types.expressionStatement(
                types.callExpression(
                  types.memberExpression(
                    types.identifier("logger"),
                    types.identifier("info"),
                  ),
                  [
                    types.stringLiteral("case节点==>"),
                    types.numericLiteral(value),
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
            } else {
              let res = node.left;
              let ass_ope = types.stringLiteral(node.operator);
              let arguments = node.right.arguments;
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = types.NumericLiteral(switchCasePath.node.test.value);
              let lognode = types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  value,
                  types.stringLiteral("ass赋值运算==>"),
                  ass_ope,
                  types.stringLiteral("结果==>"),
                  res,
                ],
              );
              path.insertAfter(lognode);
              path.skip();
            }
          } else if (types.isUpdateExpression(node.left.property)) {
            if (node.left.property.prefix) {
              if (types.isFunctionExpression(node.right)) {
                return;
              }
              if (types.isMemberExpression(node.right)) {
                // 情况1:_0xfd8a61 = _0x5d7e17[_0x425731]
                if (
                  types.isIdentifier(node.right.object) &&
                  types.isIdentifier(node.right.property)
                ) {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  );
                  // 对象
                  let obj = node.right.object;
                  // 键
                  let key = node.right.property;
                  // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("对象==>"),
                      obj,
                      types.stringLiteral("键==>"),
                      key,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                } else if (
                  types.isIdentifier(node.right.object) &&
                  types.isUpdateExpression(node.right.property) &&
                  !node.right.property.prefix
                ) {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  ); // 对象
                  let obj = node.right.object;
                  // 键
                  let key = node.right.property.argument;
                  // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("对象==>"),
                      obj,
                      types.stringLiteral("键==>"),
                      key,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                } else {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  ); // 对象
                  let obj = node.right.object;
                  // 键
                  let key = node.right.property;
                  // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("对象==>"),
                      obj,
                      types.stringLiteral("键==>"),
                      key,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                }
              } else if (types.isCallExpression(node.right)) {
                if (types.isIdentifier(node.right.callee)) {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  ); // 函数
                  let func = node.right.callee;
                  // 函数参数
                  let arguments = node.right.arguments;
                  let argsNode = types.arrayExpression(
                    arguments.map((arg) => types.cloneNode(arg, true)),
                  );
                  // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("函数==>"),
                      func,
                      types.stringLiteral("函数参数==>"),
                      argsNode,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                } else {
                  if (types.isIdentifier(node.right.arguments[0])) {
                    // 结果
                    let res = types.memberExpression(
                      node.left.object,
                      node.left.property.argument,
                      true,
                    ); // 函数
                    let func = node.right.callee.object;
                    // 函数参数
                    let arguments = node.right.arguments;
                    let argsNode = types.arrayExpression(
                      arguments.map((arg) => types.cloneNode(arg, true)),
                    );
                    // 赋值过程
                    // 匹配case
                    let switchCasePath = findParentPath(
                      path,
                      types.isSwitchCase,
                    );
                    if (!switchCasePath) {
                      return;
                    }
                    let value = switchCasePath.node.test.value;
                    // 构造log
                    let lognode = types.callExpression(
                      types.memberExpression(
                        types.identifier("logger"),
                        types.identifier("info"),
                      ),
                      [
                        types.stringLiteral("case节点==>"),
                        types.NumericLiteral(value),

                        types.stringLiteral("函数==>"),
                        func,
                        types.stringLiteral("函数参数==>"),
                        argsNode,
                        types.stringLiteral("结果==>"),
                        res,
                      ],
                    );
                    path.insertAfter(lognode);
                    path.skip();
                  } else {
                    // 结果
                    let res = types.memberExpression(
                      node.left.object,
                      node.left.property.argument,
                      true,
                    ); // 函数
                    let func = node.right.callee;
                    // 函数参数
                    let arguments = node.right.arguments;
                    let argsNode = types.arrayExpression(
                      arguments.map((arg) => types.cloneNode(arg, true)),
                    );
                    // 赋值过程
                    // 匹配case
                    let switchCasePath = findParentPath(
                      path,
                      types.isSwitchCase,
                    );
                    if (!switchCasePath) {
                      return;
                    }
                    let argleft = arguments[0].left;
                    let argright = arguments[0].right;
                    let value = switchCasePath.node.test.value;
                    // 构造log
                    let lognode = types.callExpression(
                      types.memberExpression(
                        types.identifier("logger"),
                        types.identifier("info"),
                      ),
                      [
                        types.stringLiteral("case节点==>"),
                        types.NumericLiteral(value),

                        types.stringLiteral("参数左侧==>"),
                        argleft,
                        types.stringLiteral("参数右侧==>"),
                        argright,
                        types.stringLiteral("函数==>"),
                        func,
                        types.stringLiteral("函数参数==>"),
                        argsNode,
                        types.stringLiteral("结果==>"),
                        res,
                      ],
                    );
                    path.insertAfter(lognode);
                    path.skip();
                  }
                }
              } else if (types.isNewExpression(node.right)) {
                // 结果
                let res = types.memberExpression(
                  node.left.object,
                  node.left.property.argument,
                  true,
                ); // 对象
                let obj = node.right.callee;
                // 键
                let key = node.right.arguments[0];
                // 赋值过程
                // 匹配case
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = switchCasePath.node.test.value;
                // 构造log
                let lognode = types.callExpression(
                  types.memberExpression(
                    types.identifier("logger"),
                    types.identifier("info"),
                  ),
                  [
                    types.stringLiteral("case节点==>"),
                    types.NumericLiteral(value),

                    types.stringLiteral("对象==>"),
                    obj,
                    types.stringLiteral("键==>"),
                    key,
                    types.stringLiteral("结果==>"),
                    res,
                  ],
                );
                path.insertAfter(lognode);
                path.skip();
              } else if (
                types.isBinaryExpression(node.right) ||
                types.isLogicalExpression(node.right)
              ) {
                console.log(path + "");
                // 结果
                let res = types.memberExpression(
                  node.left.object,
                  node.left.property.argument,
                  true,
                ); // 运算符
                let ope = types.stringLiteral(node.right.operator);
                // 左侧
                let left = node.right.left;
                // 右侧
                let right = node.right.right;
                // 赋值过程
                // 匹配case
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = switchCasePath.node.test.value;
                // 构造log
                let lognode = types.callExpression(
                  types.memberExpression(
                    types.identifier("logger"),
                    types.identifier("info"),
                  ),
                  [
                    types.stringLiteral("case节点==>"),
                    types.NumericLiteral(value),

                    types.stringLiteral("运算符==>"),
                    ope,
                    types.stringLiteral("左侧==>"),
                    left,
                    types.stringLiteral("右侧==>"),
                    right,
                    types.stringLiteral("结果==>"),
                    res,
                  ],
                );
                path.insertAfter(lognode);
                path.skip();
              } else if (types.isUnaryExpression(node.right)) {
                if (
                  types.isMemberExpression(node.right.argument) &&
                  node.right.operator === "delete"
                ) {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  ); // 对象
                  let obj = types.memberExpression(
                    node.right.argument.object.object,
                    types.binaryExpression(
                      "+",
                      node.right.argument.object.property.argument,
                      types.numericLiteral(1),
                    ),
                    true,
                  );
                  // 键
                  let key = node.right.argument.property;
                  // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("对象==>"),
                      obj,
                      types.stringLiteral("键==>"),
                      key,
                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                } else {
                  // 结果
                  let res = types.memberExpression(
                    node.left.object,
                    node.left.property.argument,
                    true,
                  ); // 赋值过程
                  // 匹配case
                  let switchCasePath = findParentPath(path, types.isSwitchCase);
                  if (!switchCasePath) {
                    return;
                  }
                  let value = switchCasePath.node.test.value;
                  // 构造log
                  let lognode = types.callExpression(
                    types.memberExpression(
                      types.identifier("logger"),
                      types.identifier("info"),
                    ),
                    [
                      types.stringLiteral("case节点==>"),
                      types.NumericLiteral(value),

                      types.stringLiteral("结果==>"),
                      res,
                    ],
                  );
                  path.insertAfter(lognode);
                  path.skip();
                }
              } else {
                // 结果
                let res = types.memberExpression(
                  node.left.object,
                  node.left.property.argument,
                  true,
                ); // 赋值过程
                // 匹配case
                let switchCasePath = findParentPath(path, types.isSwitchCase);
                if (!switchCasePath) {
                  return;
                }
                let value = switchCasePath.node.test.value;
                // 构造log
                let lognode = types.callExpression(
                  types.memberExpression(
                    types.identifier("logger"),
                    types.identifier("info"),
                  ),
                  [
                    types.stringLiteral("case节点==>"),
                    types.NumericLiteral(value),

                    types.stringLiteral("结果==>"),
                    res,
                  ],
                );
                path.insertAfter(lognode);
                path.skip();
              }
            } else {
              let res = node.right;
              // 赋值过程

              // 匹配case
              let switchCasePath = findParentPath(path, types.isSwitchCase);
              if (!switchCasePath) {
                return;
              }
              let value = switchCasePath.node.test.value;
              // 构造log
              let lognode = types.callExpression(
                types.memberExpression(
                  types.identifier("logger"),
                  types.identifier("info"),
                ),
                [
                  types.stringLiteral("case节点==>"),
                  types.NumericLiteral(value),

                  types.stringLiteral("结果==>"),
                  res,
                ],
              );
              path.insertAfter(lognode);
              path.skip();
            }
          }
        } else {
          // 结果
          let res = node.right;
          // 匹配case
          let switchCasePath = findParentPath(path, types.isSwitchCase);
          if (!switchCasePath) {
            return;
          }
          let value = switchCasePath.node.test.value;
          // 构造log
          let lognode = types.callExpression(
            types.memberExpression(
              types.identifier("logger"),
              types.identifier("info"),
            ),
            [
              types.stringLiteral("case节点==>"),
              types.NumericLiteral(value),
              types.stringLiteral("结果==>"),
              res,
            ],
          );
          path.insertAfter(lognode);
          path.skip();
        }
      }
    },
  },
});

traverse(ast, {
  VariableDeclarator: {
    exit(path) {
      let { node } = path;
      if (node.id.name === "_0x5ae8") {
        path.parentPath.insertBefore(log_code);
      }
    },
  },
});

// ========== 第5步：生成代码 ==========
// let code = generator(ast, {
//   compact: false,
//   comments: false,
//   jsescOptions: { minimal: true },
// }).code;

const code = generator(ast, {
  compact: true,
  comments: false,
  jsescOption: {
    minimal: true,
  },
}).code;

fs.writeFile(path.join(__dirname, "decode.js"), code, "utf8", (err) => {
  if (err) {
    console.error("写入文件失败:", err);
  } else {
    console.log("文件已成功写入");
  }
});

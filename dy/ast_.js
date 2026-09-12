const fs = require("fs");
const path = require("path");
const parse = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const types = require("@babel/types");
const { scope } = require("@babel/traverse/lib/cache");
const generator = require("@babel/generator").default;

const js_code = fs.readFileSync(path.join(__dirname, "encode.js"), {
  encoding: "utf-8",
});
let ast = parse.parse(js_code);

// 2. 遍历 AST 进行还原
traverse(ast, {
  VariableDeclaration(path) {
    var { node } = path;
    if (node.declarations.length > 1) {
      var res = node.declarations.map((fucl) => {
        return types.variableDeclaration(node.kind, [fucl]);
      });
      path.replaceWithMultiple(res);
    }
  },
});

traverse(ast, {
  ConditionalExpression(path) {
    const { node } = path;

    if (types.isAssignmentExpression(path.parent)) {
      const parent = path.parent;

      const left = parent.left;
      const operator = parent.operator;

      const consequent = types.assignmentExpression(
        operator,
        types.cloneNode(left),
        node.consequent,
      );

      const alternate = types.assignmentExpression(
        operator,
        types.cloneNode(left),
        node.alternate,
      );

      const ifnode = types.ifStatement(
        node.test,
        types.blockStatement([types.expressionStatement(consequent)]),
        types.blockStatement([types.expressionStatement(alternate)]),
      );

      // 后面还需要把原来的赋值表达式替换掉
      path.parentPath.replaceWith(ifnode);
    }
  },
});


// 统一格式
traverse(ast, {
  ConditionalExpression(path) {
    const { node, parentPath } = path;
    if (
      parentPath.isExpressionStatement() &&
      types.isBinaryExpression(node.test) &&
      (types.isIdentifier(node.test.left, { name: "t" }) ||
        types.isIdentifier(node.test.right, { name: "t" }))
    ) {
      const conStmt = types.expressionStatement(node.consequent);
      const altStmt = types.expressionStatement(node.alternate);

      const ifNode = types.ifStatement(
        node.test,
        types.blockStatement([conStmt]),
        types.blockStatement([altStmt]),
      );

      // 3. 用 IfStatement 替换掉原来的整个 ExpressionStatement
      parentPath.replaceWith(ifNode);
    }
  },
});

ast = parse.parse(generator(ast).code);

traverse(ast, {
  IfStatement(path) {
    var { node } = path;
    if (!types.isBlockStatement(node.consequent)) {
      path
        .get("consequent")
        .replaceWith(types.blockStatement([node.consequent]));
    }
    if (node.alternate !== null && !types.isBlockStatement(node.alternate)) {
      path.get("alternate").replaceWith(types.blockStatement([node.alternate]));
    }
  },
});
ast = parse.parse(generator(ast).code);
traverse(ast, {
  IfStatement(path) {
    var { node } = path;

    function findBranch(bodies) {
      return bodies.findIndex((item) => {
        if (!types.isIfStatement(item)) return false;
        if (
          types.isBinaryExpression(item.test) &&
          ((types.isIdentifier(item.test.left) &&
            types.isNumericLiteral(item.test.right)) ||
            (types.isIdentifier(item.test.right) &&
              types.isNumericLiteral(item.test.left)))
        ) {
          return true;
        }
        return false;
      });
    }

    function replaceBranch(branch) {
      if (branch === null) return;
      var index = findBranch(branch.body);
      if (index !== -1 && branch.body.length > 1) {
        var targetIfStmt = branch.body[0];
        var ifStmt = types.ifStatement(
          targetIfStmt.test,
          targetIfStmt.consequent,
          types.blockStatement(branch.body.slice(1)),
        );
        branch.body.length = 0;
        branch.body.push(ifStmt);
      }
    }

    replaceBranch(node.consequent);
    replaceBranch(node.alternate);
  },
});
ast = parse.parse(generator(ast).code);

// 判断是否是(x<y)or(x=y)
function isNeedTest(test) {
  return (
    types.isBinaryExpression(test) &&
    ((types.isIdentifier(test.left) && types.isNumericLiteral(test.right)) ||
      (types.isIdentifier(test.right) && types.isNumericLiteral(test.left)))
  );
}

// 根据规律收集映射
var targetTestId = "t";
var switchCaseMap = {};

traverse(ast, {
  IfStatement: {
    exit(path) {
      var { node } = path;
      if (types.isBinaryExpression(node.test)) {
        // 找===的地方
        if (types.isIdentifier(node.left) && node.left.name === targetTestId)
          if (!types.isNumericLiteral(node.test.left)) return;
        if (node.test.operator === "===") {
          var key = node.test.left.value + "";
          switchCaseMap[key] = node.consequent.body;
          if (node.alternate === null) return;
          var pPath = path.parentPath.parentPath;
          var pKey = path.parentPath.key;
          if (
            pPath.isIfStatement() &&
            pPath.get("test").isBinaryExpression() &&
            pPath.get("test").node.operator === "<"
          ) {
            if (!pPath.get("test.left").isIdentifier({ name: targetTestId }))
              return;
            if (!pPath.get("test.right").isNumericLiteral()) return;
            var prVal = pPath.get("test.right").node.value;
            if (pKey === "consequent") {
              var key = prVal - 1;
              switchCaseMap[key] = node.alternate.body;
              var stmt = pPath.node.alternate.body[0];
              if (types.isIfStatement(stmt) && isNeedTest(stmt.test)) return;
              var pKey = pPath.node.test.right.value;
              switchCaseMap[pKey] = pPath.node.alternate.body;
            } else {
              var key = prVal + 1;
              switchCaseMap[key] = node.alternate.body;
              var stmt = pPath.node.consequent.body[0];
              if (types.isIfStatement(stmt) && isNeedTest(stmt.test)) return;
              var pKey = pPath.node.test.right.value - 1;
              switchCaseMap[pKey] = pPath.node.consequent.body;
            }
          }
        } else if (
          node.test.operator === "!==" &&
          types.isIdentifier(node.test.right, { name: targetTestId })
        ) {
          switchCaseMap["default"] = node.consequent.body;
          if (node.alternate === null) return;
          var key = node.test.left.value;
          switchCaseMap[key] = node.alternate.body;
          var pPath = path.parentPath.parentPath;
          var pKey = path.parentPath.key;
          if (
            pPath.isIfStatement() &&
            pPath.get("test").isBinaryExpression() &&
            pPath.get("test").node.operator === "<"
          ) {
            if (!pPath.get("test.left").isIdentifier({ name: targetTestId }))
              return;
            if (!pPath.get("test.right").isNumericLiteral()) return;
            var prVal = pPath.get("test.right").node.value;
            if (pKey === "consequent") {
              var stmt = pPath.node.alternate.body[0];
              if (types.isIfStatement(stmt) && isNeedTest(stmt.test)) return;
              var pKey = pPath.node.test.right.value;
              switchCaseMap[pKey] = pPath.node.alternate.body;
            } else {
              var stmt = pPath.node.consequent.body[0];
              if (types.isIfStatement(stmt) && isNeedTest(stmt.test)) return;
              var pKey = pPath.node.test.right.value - 1;
              switchCaseMap[pKey] = pPath.node.consequent.body;
            }
          }
        }
      }
    },
  },
});

// 替换还原为switch case

traverse(ast, {
  ForStatement(path) {
    var { node } = path;
    if (node.init === null && node.update === null && node.test === null) {
      var repIfStmt = path
        .get("body.body")
        .find((item) => item.isIfStatement());
      if (repIfStmt) {
        var cases = Object.keys(switchCaseMap).map((key) => {
          var value = switchCaseMap[key];
          types.isReturnStatement(value[value.length - 1])
            ? undefined
            : value.push(types.breakStatement());
          return types.switchCase(
            key === "default" ? null : types.numericLiteral(parseInt(key)),
            value,
          );
        });
        var switchStmt = types.switchStatement(
          types.identifier(targetTestId),
          cases,
        );
        repIfStmt.replaceWith(switchStmt);
      }
    }
  },
});

// ========== 第5步：生成代码 ==========
let code = generator(ast, {
  compact: false,
  comments: false,
  jsescOptions: { minimal: true },
}).code;
fs.writeFile(path.join(__dirname, "decode.js"), code, (err) => {
  if (err) {
    console.error("写入文件失败:", err);
  } else {
    console.log("文件已成功写入:", path.join(__dirname, "decode.js"));
  }
});

const fs = require("fs")
const path = require("path")
const parse = require("@babel/parser")
const traverse = require("@babel/traverse").default
const types = require("@babel/types")
const {scope} = require("@babel/traverse/lib/cache");
const generator = require("@babel/generator").default

const js_code = fs.readFileSync(path.join(__dirname, "encode.js"), {encoding: "utf-8"})
let ast = parse.parse(js_code)

a = [];
b = [
    [1, 2, 10, 3, 11, 0, 4, 9, 6, 8, 7, 5],
    [
        19, 50, 42, 0, 56, 82, 84, 69, 85, 4, 62, 33, 72, 70, 55, 88, 49, 18, 11,
        71, 15, 27, 9, 3, 81, 25, 51, 66, 65, 53, 78, 2, 32, 87, 80, 24, 8, 63, 16,
        29, 68, 20, 86, 20, 52, 77, 47, 37, 6, 4, 36, 40, 43, 30, 91, 93, 67, 83,
        12, 31, 13, 48, 22, 79, 1, 14, 34, 67, 83, 12, 54, 46, 5, 48, 59, 74, 64,
        92, 23, 61, 41, 7, 45, 67, 58, 26, 90, 10, 35, 75, 76, 28, 89, 20, 73, 90,
        20, 39, 17, 60, 44, 21, 38, 57, 20,
    ],
    [
        23, 38, 52, 30, 22, 49, 32, 37, 40, 55, 47, 53, 29, 12, 10, 33, 26, 27, 28,
        36, 7, 13, 47, 17, 29, 6, 41, 33, 11, 43, 2, 16, 21, 0, 47, 58, 29, 51, 10,
        33, 44, 56, 8, 50, 24, 34, 24, 5, 20, 48, 23, 1, 57, 14, 54, 39, 15, 42, 24,
        19, 59, 9, 45, 3, 31, 35, 25, 46, 4, 18, 24,
    ],
    [
        28, 33, 22, 27, 30, 40, 26, 38, 0, 6, 36, 21, 10, 31, 2, 11, 7, 4, 41, 35,
        5, 27, 42, 14, 29, 23, 3, 12, 20, 13, 1, 6, 8, 19, 34, 17, 32, 9, 16, 18,
        39, 24, 37, 34, 15, 25,
    ],
];

traverse(ast, {
    VariableDeclaration(path) {
        var {node} = path;
        if (node.declarations.length > 1) {
            var res = node.declarations.map((refnode) => {
                return types.variableDeclaration(node.kind, [refnode]);
            });
            path.replaceWithMultiple(res);
        }
    },
});

var temp = [];
traverse(ast, {
    AssignmentExpression: {
        exit(path) {
            var {node} = path;
            if (
                types.isIdentifier(node.left) &&
                types.isMemberExpression(node.right) &&
                types.isIdentifier(node.right.object) &&
                (types.isUpdateExpression(node.right.property) ||
                    types.isCallExpression(node.right.property)) &&
                types.isWhileStatement(path.parentPath.parentPath.parentPath.node) &&
                types.isLiteral(path.parentPath.parentPath.parentPath.node.test)
            ) {
                var name = node.left.name;
                temp.push(name);
            }
        },
    },
});


var cases_ = {};
traverse(ast, {
    BinaryExpression: {
        exit(path) {
            var {node} = path;
            if (
                types.isIdentifier(node.left) &&
                types.isLiteral(node.right) &&
                temp.includes(node.left.name) &&
                node.operator === "==="
            ) {
                var value = node.right.value;
                var pNode = path.parentPath.node;
                if (types.isIfStatement(pNode)) {
                    if (Array.isArray(pNode.consequent.body)) {
                        var body_ = pNode.consequent.body;
                    } else {
                        body_ = pNode.consequent;
                    }
                    if (!cases_[node.left.name]) {
                        cases_[node.left.name] = {};
                    }
                    cases_[node.left.name][value] = body_;
                    if (types.isBlockStatement(pNode.alternate)) {
                        if (Array.isArray(pNode.alternate.body)) {
                            var body_ = pNode.alternate.body;
                        } else {
                            body_ = pNode.alternate;
                        }
                        if (!cases_[node.left.name]) {
                            cases_[node.left.name] = {};
                        }
                        cases_[node.left.name][value + 1] = body_;
                    }
                }
            }
        },
    },
});


traverse(ast, {
    IfStatement(path) {
        const {node} = path;
        const prevPath = path.getPrevSibling();

        // 1. 安全检查：确保上一个节点存在，且父级是 While 结构
        if (
            prevPath.node &&
            prevPath.isExpressionStatement() &&
            types.isBlockStatement(path.parentPath.node) &&
            types.isWhileStatement(path.parentPath.parentPath.node) &&
            types.isAssignmentExpression(prevPath.node.expression)
        ) {
            // 获取状态变量名，例如 'state'
            const name = prevPath.node.expression.left.name;

            // 2. 检查该变量名是否在收集到的 cases_ 映射表中
            if (cases_[name]) {
                const switchCases = Object.keys(cases_[name]).map((key) => {
                    const body_ = cases_[name][key];

                    // 核心修复 1：确保 consequent 是一个一维语句数组，并且深度克隆节点
                    // 使用 cloneNode 能够避免多个 Case 引用同一个节点对象导致的报错
                    let consequent = Array.isArray(body_)
                        ? body_.map((s) => types.cloneNode(s))
                        : [types.cloneNode(body_)];

                    // 核心修复 2：为每个 case 块末尾添加 breakStatement
                    consequent.push(types.breakStatement());

                    // 核心修复 3：使用 types.valueToNode 将字符串/数字 key 转为 Literal 节点
                    // switchCase(test, [statements])
                    return types.switchCase(
                        types.valueToNode(isNaN(key) ? key : Number(key)),
                        consequent,
                    );
                });

                // 3. 构造 Switch 语句节点
                const switchNode = types.switchStatement(
                    types.identifier(name),
                    switchCases,
                );

                // 4. 替换当前的 IfStatement
                // 这样就把原本嵌套的 if-else 逻辑替换成了扁平的 switch
                path.replaceWith(switchNode);
            }
        }
    },
});

// 4. 生成新代码并保存
const {code: newCode} = generator(ast, {
    jsescOptions: {minimal: true},
});
fs.writeFileSync("./decode.js", newCode);

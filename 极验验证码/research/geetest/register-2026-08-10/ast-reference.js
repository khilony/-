// AST标准模板
const fs = require("fs");
const path = require("path");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const generator = require("@babel/generator").default;
const types = require("@babel/types");

// 读取输入代码
const inputCode = fs.readFileSync(path.join(__dirname, "./gcaptcha4.js"), { encoding: "utf-8" });

// 将js代码转换成抽象语法树
var ast = parser.parse(inputCode);

// AST代码
var { decryptStr1, decryptStr2 } = require("./decryptStr.js");

var decryptStr1Name = "_ᖚᕾᖄᖄ.$_CK";
var decryptStr2Name = "_ᖚᕾᖄᖄ.$_DZ";

traverse(ast, {
    VariableDeclaration(path) {
        if (path.node.declarations.length === 3) {
            var init = path.node.declarations[0].init;
            if (init !== null && types.isIdentifier(init.object) && init.object.name === "_ᖚᕾᖄᖄ" && types.isIdentifier(init.property) && init.property.name === "$_CK") {
                // console.log(path + "");
                var deStr1 = path.node.declarations[0].id.name;
                var deStr2 = path.node.declarations[2].id.name;
                var binding1 = path.scope.getBinding(deStr1);
                var binding2 = path.scope.getBinding(deStr2);

                if (binding1 && binding1.constant) {
                    binding1.referencePaths.forEach(refPath => {
                        var refPPath = refPath.parentPath;
                        if (types.isCallExpression(refPPath.node) && refPPath.node.arguments.length === 1 && types.isNumericLiteral(refPPath.node.arguments[0])) {
                            var result = decryptStr1(refPPath.node.arguments[0].value);
                            refPPath.replaceWith(types.stringLiteral(result));
                        }
                    })
                }
                if (binding2 && binding2.constant) {
                    binding2.referencePaths.forEach(refPath => {
                        var refPPath = refPath.parentPath;
                        if (types.isCallExpression(refPPath.node) && refPPath.node.arguments.length === 1 && types.isNumericLiteral(refPPath.node.arguments[0])) {
                            var result = decryptStr1(refPPath.node.arguments[0].value);
                            refPPath.replaceWith(types.stringLiteral(result));
                        }
                    })
                }
            }
        }
    }
})


// 生成代码
const outputCode = generator(ast, {
    "compact": false,  // 是否压缩代码
}).code;

// 写入输出文件
fs.writeFile(path.join(__dirname, "./decode.js"), outputCode, (err) => {
    if (err) {
        console.error("写入文件时出错: ", err);
    } else {
        console.log("代码成功写入 outputCode.js");
    }
});
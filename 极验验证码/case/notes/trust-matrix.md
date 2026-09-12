# 证据可信度矩阵

| 项目 | 当前值 / 结论 | 来源 | 等级 A/B/C/D | 待验证 |
|---|---|---|---|---|
| 目标 API | https://gcaptcha4.geetest.com/verify | 用户输入 | B |  |
| 目标参数 | w | 用户输入 | B |  |
| 加密入口 | globalThis.__GEETEST_BUILD_W__ | 用户输入 / 待验证 | C |  |
| JS 文件 | source.js | 用户输入 / 待验证 | C |  |
| Cookie / token | 仅记录键名和脱敏摘要 | fixture | A/B |  |

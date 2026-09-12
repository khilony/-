# 极验注册页成功验证码取证

## 结论

这是一轮真实手工完成的极验 4 代图标点选成功样本。最终 writer 已经被 HAR 证明为 `GET https://gcaptcha4.geetest.com/verify`。请求返回 HTTP 200，发起栈和后续页面行为表明验证码运行时走到了成功分支；它不是仅仅加载了一个同名脚本。

## 已证明的链路

```text
Register page
  -> initGeetest4({captchaId, product, language})
  -> load/challenge (本 HAR 未保留)
  -> gcaptcha4.js v1.9.6
  -> 手工图标点击与运行时环境采集
  -> $_BBFB
  -> verify query writer
  -> handleResult -> success -> lock_success -> close/emit
  -> Register.onSuccess -> getValidate() -> getCode telemetry
```

## Writer

本轮请求字段顺序为：

```text
callback
captcha_id
client_type
lot_number
payload
process_token
payload_protocol
pt
w
```

关键长度：`lot_number=32`、`payload=942`、`process_token=64`、`w=1216`。`payload` 保持 `AgF...` 前缀，`w` 为十六进制字符。完整长值只存在于用户导出的 HAR，不复制进研究工件。

## Builder / source

HAR initiator 的顶层关键帧是：

```text
gcaptcha4.js: $_BBFB
```

源码附近的逻辑会组合 `lot_number`、挑战下发的 `payload/process_token`、`pt/payload_protocol`、设备与行为相关数据，并在需要时合并 PoW 与 `GeeToken` 信息，最后生成 `w`。因此 `w` 不是对一个简单坐标的摘要。

## 成功证据

HAR 中 verify 响应为 HTTP 200，且其发起栈的父调用链出现：

```text
handleResult -> success -> lock_success -> close -> emit
```

随后注册页 bundle 的 `onSuccess` 路径调用 `getValidate()`，并产生 sensors 事件 `getCode`。这证明了“验证码成功回调”已经发生。由于 HAR 没有保留 verify response body，也没有保留 `getValidate()` 返回对象，不能从本样本进一步声称服务端返回字段的具体名称。

## 仍缺的检查点

1. 同一轮 `/load` 的返回对象，特别是 `challenge`、`lot_number`、`payload`、`process_token`。
2. `$_BBFB` 进入前的 builder 输入对象。
3. JSON/字符串序列化后的原始 payload。
4. `w` 编码前的中间字节或数组。
5. `getValidate()` 的返回对象。
6. 原始点击坐标、点击顺序和时间轨迹。

## 下一轮动态调试位置

建议只在下列位置打点：

1. `gcaptcha4.js` 的 `$_BBFB` 函数入口：保存参数对象的键集合和字段长度。
2. `w` 赋值或最终参数对象创建处：保存 `w` 生成前输入。
3. JSONP `load` 回调：保存完整配置对象，但对外报告只保留摘要。
4. `getValidate()` 返回点：保存返回对象的键集合。
5. `handleResult` 的 success 分支：保存 verify 响应的脱敏状态和字段集合。

不要直接在整份混淆 bundle 上做全局重命名；先围绕 `$_BBFB` 做局部字符串表恢复和 guarded-switch 展开。

## 风险与边界

- `lot_number`、`process_token`、`payload`、`w` 都是一次性或强时效值，不适合跨会话复用。
- 本报告不包含可重放的完整验证码凭据。
- 没有执行请求重放、坐标伪造或服务端绕过。

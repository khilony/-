# 配置文件逆向专用 - 使用指南

## 📋 概述

这是一套完整的配置文件驱动的逆向工程解决方案，允许您通过修改配置文件来管理多个逆向目标，而无需修改代码。

## 📁 文件说明

### 1. `reverse.config.json` - 配置文件
主配置文件，包含所有逆向目标和参数配置。

**主要配置项：**
- `targets`: 逆向目标列表
  - `name`: 目标名称
  - `enabled`: 是否启用
  - `url`: 目标URL
  - `headers`: 请求头配置
  - `extractors`: 数据提取器配置（XPath选择器）
  - `jsFile`: 要执行的JavaScript文件
  - `jsFunction`: JavaScript函数配置

- `proxy`: 代理配置
  - `enabled`: 是否启用
  - `protocol`: 协议（http/https）
  - `host`: 代理主机
  - `port`: 代理端口

- `request`: 请求配置
  - `timeout`: 超时时间（秒）
  - `maxRetries`: 最大重试次数
  - `followRedirects`: 是否跟随重定向

- `output`: 输出配置
  - `format`: 输出格式（json）
  - `saveToFile`: 是否保存到文件
  - `outputDir`: 输出目录

- `logging`: 日志配置
  - `enabled`: 是否启用
  - `level`: 日志级别（DEBUG/INFO/WARNING/ERROR）
  - `file`: 日志文件

### 2. `reverse_config.py` - 配置管理类
负责加载和管理配置文件。

**主要方法：**
```python
config = ReverseConfig('reverse.config.json')

# 获取特定目标
target = config.get_target('ouyeel')

# 获取所有启用的目标
targets = config.get_all_targets()

# 获取目标的请求头
headers = config.get_headers('ouyeel')

# 获取代理配置
proxy = config.get_proxy()

# 保存结果
config.save_result(data, 'ouyeel')
```

### 3. `reverse_engineer.py` - 逆向工程执行类
核心逆向工程模块。

**主要方法：**
```python
engineer = ReverseEngineer('reverse.config.json')

# 处理单个目标
result = engineer.process_target('ouyeel')

# 处理所有目标
results = engineer.process_all()
```

**处理流程：**
1. 获取页面 (`fetch_page`)
2. 提取数据 (`extract_data`) - 使用XPath
3. 执行JavaScript (`execute_js`) - 替换占位符后执行
4. 保存结果 (`save_result`)

## 🚀 快速开始

### 1. 添加新的逆向目标

编辑 `reverse.config.json`，在 `targets` 数组中添加新项：

```json
{
  "name": "new_target",
  "enabled": true,
  "url": "https://example.com",
  "method": "GET",
  "timeout": 30,
  "headers": {
    "User-Agent": "Mozilla/5.0..."
  },
  "extractors": [
    {
      "name": "data_key",
      "type": "xpath",
      "selector": "//div[@class='target']/@data-value",
      "placeholder": "占位符1"
    }
  ],
  "jsFile": "your_script.js",
  "jsFunction": {
    "main": "your_function_name"
  }
}
```

### 2. 运行逆向工程

```python
from reverse_engineer import ReverseEngineer

# 初始化
engineer = ReverseEngineer()

# 处理单个目标
result = engineer.process_target('new_target')

# 或处理所有启用的目标
results = engineer.process_all()
```

### 3. 使用代理

在 `reverse.config.json` 中启用代理：

```json
"proxy": {
  "enabled": true,
  "protocol": "http",
  "host": "127.0.0.1",
  "port": 8080
}
```

## 📊 配置示例

### 示例1：简单的数据提取

```json
{
  "name": "simple_extract",
  "url": "https://example.com",
  "extractors": [
    {
      "name": "title",
      "type": "xpath",
      "selector": "//h1/text()"
    }
  ]
}
```

### 示例2：带JavaScript执行

```json
{
  "name": "js_execution",
  "url": "https://example.com",
  "extractors": [
    {
      "name": "encrypted_data",
      "type": "xpath",
      "selector": "//script[@data-config]/text()",
      "placeholder": "占位符1"
    }
  ],
  "jsFile": "decrypt.js",
  "jsFunction": {
    "main": "decrypt",
    "secondary": "validate"
  }
}
```

## 🔧 常用操作

### 查看所有目标
```python
config = ReverseConfig()
targets = config.get_all_targets()
for target in targets:
    print(f"目标: {target['name']} - {target['url']}")
```

### 修改代理设置
编辑 `reverse.config.json` 的 `proxy` 部分，或动态修改：
```python
config.config['proxy']['enabled'] = True
config.config['proxy']['host'] = '10.0.0.1'
```

### 查看日志
日志默认输出到控制台和 `reverse.log` 文件。

## ⚙️ 高级配置

### 自定义解析器
修改 `parsing` 部分：
```json
"parsing": {
  "encoding": "utf-8",
  "htmlParser": "lxml",
  "jsonParser": "json"
}
```

### 启用响应缓存
```json
"advanced": {
  "cacheResponses": true,
  "cacheDir": "./cache"
}
```

## 🛠️ 故障排除

### 问题1：XPath选择器无法匹配
- 使用浏览器开发者工具检查实际的HTML结构
- 验证选择器是否正确
- 检查页面是否动态加载内容

### 问题2：JavaScript执行失败
- 确保JS文件存在且语法正确
- 验证占位符名称与配置匹配
- 检查函数名称是否正确

### 问题3：请求被拒绝
- 更新 `User-Agent` 请求头
- 启用代理
- 调整 `timeout` 值
- 检查目标网站是否需要登录

## 📝 日志级别

- `DEBUG`: 详细的调试信息
- `INFO`: 一般信息（默认）
- `WARNING`: 警告信息
- `ERROR`: 错误信息

修改 `reverse.config.json` 中的 `logging.level` 来改变日志级别。

## 🎯 最佳实践

1. **模块化配置**: 为每个逆向目标创建独立的配置项
2. **版本控制**: 使用Git跟踪配置文件变化
3. **代理轮换**: 配合代理池使用
4. **错误处理**: 启用日志，记录所有错误
5. **频率控制**: 添加适当的延迟，避免被封IP

## 📄 许可证

MIT License

---

**需要帮助？** 检查日志文件 `reverse.log` 获取详细的错误信息。

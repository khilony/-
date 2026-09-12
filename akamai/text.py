from curl_cffi import requests
from lxml import html as lh

session = requests.Session(impersonate='chrome136')

url = "https://www.radissonhotels.com/zh-cn/"

headers = {
    "accept-language": "zh-CN,zh;q=0.9",
}


response = session.get(url, headers=headers)

cookie_str = "; ".join(f"{k}={v}" for k, v in response.cookies.get_dict().items())


# print(response.text)
html_text = response.text

tree = lh.fromstring(html_text)
scripts = tree.xpath("//script/@src")

src = scripts[-2]
# print(src)

url_ = 'https://www.radissonhotels.com' + src

source = session.get(url_,headers=headers).text
# print(source)
import json
import subprocess
import tempfile
import os

# ====== 替换 env_.js 三个占位符并用 node 执行 ======
env_js_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "env_.js")

with open(env_js_path, encoding="utf-8") as f:
    content = f.read()

# 1. var _url = url;  →  src（路径形式）
content = content.replace("var _url = url;", "var _url = " + json.dumps(src) + ";", 1)
# 2. var cookie = cookiestr;  →  cookie_str（第一次请求的 cookie）
content = content.replace("var cookie = cookiestr;", "var cookie = " + json.dumps(cookie_str) + ";", 1)
# 3. var code = js_code;  →  source（JSON 字符串注入，eval 执行）
content = content.replace("var code = js_code", "var code = " + json.dumps(source), 1)

with tempfile.NamedTemporaryFile(mode="w", suffix=".js", delete=False, encoding="utf-8") as f:
    f.write(content)
    tmp = f.name
try:
    r = subprocess.run(["node", tmp], capture_output=True, text=True, timeout=60)
finally:
    os.unlink(tmp)

data = r.stdout.strip()
# print(data)

res = session.post(url_,data=data,headers=headers)

print(res.json)

html = session.get(url,headers=headers)
print(html.text)
print(html.status_code)


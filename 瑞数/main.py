import requests
from lxml import etree
import execjs
import json


session = requests.session()
headers = {
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
    "Accept-Language": "zh-CN,zh;q=0.9",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "Pragma": "no-cache",
    "Referer": "https://www.ouyeel.com/intl/",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "same-origin",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
    "User-Agent": "Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Mobile Safari/537.36",
    "sec-ch-ua": "\"Not:A-Brand\";v=\"99\", \"Google Chrome\";v=\"145\", \"Chromium\";v=\"145\"",
    "sec-ch-ua-mobile": "?1",
    "sec-ch-ua-platform": "\"Android\""
}
url = "https://www.ouyeel.com/intl/"
response = session.get(url, headers=headers).text

# print(response)

html = etree.HTML(response)
content = html.xpath('//meta[@r="m"]/@content')[0]
code = html.xpath('//script[@r="m"]/text()')[0]
content_meta = str(content)
content_ts = str(code)

with open("欧治.js", "r", encoding="utf-8") as f:
    js = f.read()

js = js.replace("占位符1", f"{json.dumps(content_meta)}").replace("占位符2", content_ts)
ctx = execjs.compile(js)
result = ctx.call("get_cookie")
result1 = ctx.call("get_curr")
print(result1)

res = result.split(";")[0]
# print(res)
name = res.split("=")[0]
value = res.split("=")[1]
# print(name, value)


url_ = "https://www.ouyeel.com/iscbo-intl-web/resourceQuery/queryResourceSearchFromMenu"
params = {
    "K5nOZLud": "3_qs5GlqEc6e8ynzKB0iN2eYEkolrqTrLSQa5YU0Cfs2v_Y7xrfPAmItzd9z.GbOUxp_.GLjlaKsRKklyJtzII_CImbSo1AipFQ7SybliNskisHThmMtxSnwySWkV6oXVy4YTadILaG"
}

rep = session.get(url_, headers=headers, cookies={name: value}, params=params).text
# print(rep)


import requests
import execjs
from lxml import etree
import json
import os


def get_payload(page_index):
    # 1. 原始的 criteria 结构（建议直接定义为字典，方便修改）
    criteria = {
        "pageSize": 50,
        "industryComponent": None,
        "channel": None,
        "productType": None,
        "sort": None,
        "warehouseCode": None,
        "key_search": None,
        "is_central": None,
        "searchField": None,
        "companyCode": None,
        "inquiryCategory": None,
        "inquirySpec": None,
        "provider": None,
        "shopCode": None,
        "packCodes": None,
        "steelFactory": None,
        "resourceIds": None,
        "providerCode": None,
        "jsonParam": {
            "channel": "LJ",
            "keywordAnalyseResult": None
        },
        "excludeShowSoldOut": None,
        "pageIndex": page_index,  # 这里变成动态参数
        "maxPage": 50
    }

    # 2. 将字典转换为字符串，放入外层的 data 字典中
    data = {
        "criteriaJson": json.dumps(criteria, separators=(',', ':'))
    }
    return data


# 获取当前脚本所在目录，使用绝对路径避免工作目录不同导致的问题
script_dir = os.path.dirname(os.path.abspath(__file__))

session = requests.Session()
with open(os.path.join(script_dir, "环境.js"), "r", encoding="UTF-8") as f:
    jscode = f.read()


for i in range(100):
    headers = {
        "Host": "www.ouyeel.com",
        "Connection": "keep-alive",
        "Pragma": "no-cache",
        "Cache-Control": "no-cache",
        "sec-ch-ua-platform": '"macOS"',
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36",
        "Accept": "application/json, text/plain, */*",
        "sec-ch-ua": '"Chromium";v="148", "Google Chrome";v="148", "Not/A)Brand";v="99"',
        "Content-Type": "application/x-www-form-urlencoded",
        "sec-ch-ua-mobile": "?0",
        "Origin": "https://www.ouyeel.com",
        "Sec-Fetch-Site": "same-origin",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Dest": "empty",
        "Referer": f"https://www.ouyeel.com/steel/search?pageIndex={0 if i in (0, 1) else i - 1}&pageSize=50&channel=RJ",
        "Accept-Encoding": "gzip, deflate, br, zstd",
        "Accept-Language": "zh-CN,zh;q=0.9",
    }
    url = "https://www.ouyeel.com/steel/search"
    params = {
        "pageIndex": "0",
        "pageSize": "50",
        "channel": "RJ"
    }
    response = session.get(url, headers=headers, params=params).text

    tree = etree.HTML(response)
    content = tree.xpath("//meta[@r='m']/@content")[0]
    code = tree.xpath("//script/text()")[0]
    src = 'https://www.ouyeel.com' + tree.xpath('//script[@charset="utf-8"]/@src')[0]
    js_ = session.get(src, headers=headers).text
    # print(content)

    jscode = jscode.replace("占位符1", content)
    jscode = jscode.replace("占位符2", code)
    jscode = jscode.replace("占位符3", js_)
    res = execjs.compile(jscode)
    cookies = res.call("get_cookie").split(";")[0]
    cookies_name = cookies.split("=")[0]
    cookies_value = cookies.split("=")[1]

    url = "https://www.ouyeel.com/search-ng/commoditySearch/queryCommodityResult"

    params = {
        "K5nOZLud": res.call('get_h')
    }

    response = session.post(url, headers=headers, cookies={cookies_name: cookies_value}, data=get_payload(i),
                            params=params).json()
    print(response)




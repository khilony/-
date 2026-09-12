from curl_cffi import requests
import subprocess
import json, csv, os

url = "https://api.m.jd.com/"

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))


def generate_h5st_params(page):
    # 调用 node 执行 sign.js
    result = subprocess.run(
        ['node', os.path.join(SCRIPT_DIR, '环境.js'), str(page)],
        capture_output=True,
        text=True
    )
    if result.returncode != 0 or not result.stdout:
        raise RuntimeError(f"Node script failed: {result.stderr}")
    data = json.loads(result.stdout)
    h5st = data.get("h5st")
    t = data.get("t")
    return h5st, t


session = requests.Session(impersonate="chrome")

session.headers.update({
    "accept": "application/json, text/plain, */*",
    "accept-language": "zh-CN,zh;q=0.9",
    "cache-control": "no-cache",
    "origin": "https://www.jd.com",
    "pragma": "no-cache",
    "priority": "u=1, i",
    "referer": "https://www.jd.com/",
    "sec-ch-ua": "\"Google Chrome\";v=\"147\", \"Not.A/Brand\";v=\"8\", \"Chromium\";v=\"147\"",
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": "\"macOS\"",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-site",
    "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Safari/537.36",
    "x-referer-page": "https://www.jd.com/",
    "x-rp-client": "h5_1.0.0"
})

cookie_string = os.environ.get("JD_COOKIE", "").strip()
if cookie_string:
    session.cookies.update(dict(item.strip().split("=", 1) for item in cookie_string.split(";") if "=" in item))

# --- 执行演示 ---
if __name__ == "__main__":
    with open("data.csv", "w", encoding="utf-8",newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["标题", "价格"])
        for p in range(1, 100):
            body = {
                "page": p,
                "pagesize": 25,
                "area": "16_1317_0_0",
                "source": "pc-home",
                "kuangjia": 1,
                "notJsonp": True
            }
            h5st, t = generate_h5st_params(p)
            params = {
                "appid": "www-jd-com",
                "client": "pc",
                "clientVersion": "1.0.0",
                "t": str(t),
                "uuid": "<REDACTED_UUID>",
                "body": json.dumps(body, separators=(',', ':')),
                "functionId": "pc_home_feed",
                "h5st": h5st,
                "x-api-eid-token": "<REDACTED>",
                "loginType": "3"
            }
            resp = session.get(url, params=params, impersonate="chrome")
            try:
                response = resp.json()
            except json.JSONDecodeError:
                print(f"Page {p}: API returned non-JSON response, skipping")
                continue
            if "data" not in response or "data" not in response.get("data", {}):
                print(f"Page {p}: No data in response, skipping")
                continue
            for i in range(len(response["data"]["data"])):
                title = response["data"]["data"][i]["t"]
                jp = response["data"]["data"][i]["jp"]
                print(title,jp)
                writer.writerow([title,jp])

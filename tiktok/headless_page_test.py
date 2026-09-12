from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--disable-blink-features=AutomationControlled"])
    ctx = browser.new_context(
        user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36",
        viewport={"width": 1710, "height": 1107},
    )
    page = ctx.new_page()
    page.goto(
        "https://www.tiktok.com/@0z3rn/video/7664152454983847175",
        wait_until="domcontentloaded",
        timeout=45000,
    )
    page.wait_for_timeout(10000)
    # 页面内自己发起评论请求（让页面 webmssdk 签名），看 headless 会话是否被风控
    result = page.evaluate(
        """async () => {
      const url = "https://www.tiktok.com/api/comment/list/?WebIdLastTime=1786207027&aid=1988&app_language=zh-Hans&app_name=tiktok_web&aweme_id=7664152454983847175&browser_language=zh-CN&browser_name=Mozilla&browser_online=true&browser_platform=MacIntel&browser_version=5.0%20(58&channel=tiktok_web&cookie_enabled=true&count=20&cursor=20&data_collection_enabled=true&device_id=7671700755330303506&device_platform=web_pc&focus_state=true&from_page=video&history_len=4&is_fullscreen=false&is_page_visible=true&odinId=7671700684904072200&os=mac&priority_region=&referer=https%3A%2F%2Fwww.google.com%2F&region=JP&root_referer=https%3A%2F%2Fwww.google.com%2F&screen_height=1107&screen_width=1710&tz_name=Asia%2FShanghai&user_is_login=false&webcast_language=zh-Hans"
      try {
        const r = await fetch(url);
        const t = await r.text();
        return { status: r.status, len: t.length, hasComments: t.includes("comments") };
      } catch(e) { return { error: String(e) }; }
    }"""
    )
    print("headless 页内请求:", result)
    ms = [c for c in ctx.cookies() if c["name"] == "msToken"]
    print("headless msToken:", ms[0]["value"][:40] if ms else "NONE")
    browser.close()

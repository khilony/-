# TikTok research project (sanitized)

This is a sanitized copy prepared for public version control. The original
project directory is not modified.

Real TikTok cookies and session tokens are intentionally excluded. Provide a
current cookie only through the process environment when running locally:

```bash
FIXED_TIKTOK_COOKIE='your-cookie-here' python3 fixed_cookie_request.py --offline
```

Do not commit cookies, access tokens, API keys, or other session credentials.

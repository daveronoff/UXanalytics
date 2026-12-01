from __future__ import annotations

from urllib.parse import urlsplit

SEARCH = ("google.", "bing.", "duckduckgo.", "ecosia.", "yahoo.", "baidu.", "yandex.", "qwant.")
SOCIAL = ("linkedin.", "lnkd.in", "twitter.", "x.com", "t.co", "facebook.", "instagram.", "reddit.",
          "youtube.", "xing.", "mastodon", "threads.net")
AI = ("chatgpt.", "openai.", "perplexity.", "claude.ai", "gemini.google", "copilot.microsoft")
DEV = ("github.", "stackoverflow.", "gitlab.", "dev.to", "news.ycombinator", "npmjs.", "pypi.")


def referrer_domain(referrer: str) -> str | None:
    if not referrer:
        return None
    host = urlsplit(referrer if "//" in referrer else f"//{referrer}").hostname
    return host.removeprefix("www.") if host else None


def classify_channel(referrer: str, utm: dict[str, str], own_domain: str | None = None) -> str:
    medium = (utm.get("utm_medium") or "").lower()
    if medium in {"cpc", "ppc", "paid", "paidsearch", "display", "paid_social"}:
        return "paid"
    if medium in {"email", "newsletter"}:
        return "email"
    dom = referrer_domain(referrer)
    if not dom or (own_domain and dom.endswith(own_domain)):
        return "direct"
    if any(s in dom for s in AI):
        return "ai_assistant"
    if any(s in dom for s in SEARCH):
        return "organic"
    if any(s in dom for s in SOCIAL):
        return "social"
    if any(s in dom for s in DEV):
        return "developer_community"
    return "referral"

"""One way for every AI feature to call Claude: key, budget, usage log and errors in one place.

* The key comes from uxa/ai_key.py (saved by an admin in Connectors, else ANTHROPIC_API_KEY).
* Every call is logged in the default site's database (table ai_usage): when, which site, which feature,
  which model, how many tokens and what it cost in USD. Nothing of the prompt or the answer is logged.
* Each site has a monthly budget in USD (default UXA_AI_BUDGET_USD, else 20). Once a site has spent its
  budget in a calendar month (UTC), its calls stop with AIUnavailable("budget") until the next month or
  until an admin raises the budget in Studio & Admin › Connectors.
* Errors never raise anything but AIUnavailable, so a feature can fall back (rules, an empty state).

Prices are Anthropic's list prices in USD per million tokens (platform.claude.com/docs/en/about-claude/pricing,
checked 2026-12-21). They only drive the cost shown in the app; Anthropic's invoice is what counts.
"""
from __future__ import annotations

import json
import logging
import os
import threading
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Optional

from . import ai_key

log = logging.getLogger(__name__)

OPUS = "claude-opus-5-5"
SONNET = "claude-sonnet-5-5"
HAIKU = "claude-haiku-5-5"

# USD per million tokens: input, output, cache write (5 min), cache read
PRICES: dict[str, tuple[float, float, float, float]] = {
    "claude-fable-5-2": (8.00, 40.00, 10.00, 0.20),
    OPUS: (4.00, 20.00, 5.00, 0.20),
    "claude-opus-5": (5.00, 25.00, 6.25, 0.50),
    "claude-opus-4-8": (5.00, 25.00, 6.25, 0.50),
    SONNET: (2.00, 10.00, 2.50, 0.10),
    "claude-sonnet-5": (2.00, 10.00, 2.50, 0.20),
    HAIKU: (0.10, 0.50, 0.125, 0.01),
}

MODEL_NAMES = {OPUS: "Claude Opus 5.5", SONNET: "Claude Sonnet 5.5", HAIKU: "Claude Haiku 5.5"}

FEATURES = {"persona_draft": "Persona drafts", "weekly_briefing": "Weekly briefing", "user_story": "User stories"}

BUDGET_KV = "ai_budget"


def default_budget() -> float:
    try:
        return max(0.0, float(os.environ.get("UXA_AI_BUDGET_USD", "20")))
    except ValueError:
        return 20.0


def cost_usd(model: str, input_tokens: int, output_tokens: int, cache_read: int = 0, cache_write: int = 0) -> float:
    i, o, cw, cr = PRICES.get(model) or PRICES[OPUS]
    return round((input_tokens * i + output_tokens * o + cache_write * cw + cache_read * cr) / 1_000_000, 6)


class AIUnavailable(Exception):
    """A call that didn't happen or didn't work. `reason`: off | budget | missing_package | auth |
    rate_limited | unreachable | failed | refused | truncated | bad_output."""

    def __init__(self, reason: str, message: str):
        super().__init__(message)
        self.reason, self.message = reason, message


@dataclass
class Result:
    data: Any                 # the parsed JSON (with a schema) or the text
    model: str
    cost_usd: float
    input_tokens: int
    output_tokens: int


def _month_start(now: datetime) -> str:
    return now.astimezone(timezone.utc).replace(day=1, hour=0, minute=0, second=0, microsecond=0).isoformat()


class AIService:
    """`store`: where usage and budgets live (the default site's store, shared by all sites). Without a
    store (an engine used on its own, e.g. in tests or the CLI) calls work but nothing is logged or capped."""

    def __init__(self, store=None, clock=None):
        self.store = store
        self.clock = clock or (lambda: datetime.now(timezone.utc))
        self._lock = threading.Lock()

    # ------------------------------------------------------------------ state
    def on(self) -> bool:
        return ai_key.drafting_on()

    def budgets(self) -> dict:
        saved = (self.store.get_kv(BUDGET_KV, {}) if self.store else {}) or {}
        return {"default_usd": float(saved.get("default_usd", default_budget())),
                "sites": {k: float(v) for k, v in (saved.get("sites") or {}).items()}}

    def budget(self, site: str) -> float:
        b = self.budgets()
        return b["sites"].get(site, b["default_usd"])

    def set_budget(self, usd: float, site: Optional[str] = None) -> dict:
        if not self.store:
            raise RuntimeError("no store")
        usd = round(max(0.0, min(float(usd), 100_000.0)), 2)
        b = self.budgets()
        if site:
            b["sites"][site] = usd
        else:
            b["default_usd"] = usd
        self.store.set_kv(BUDGET_KV, b)
        self.store.audit("ai_budget_set", {"site": site or "all sites", "usd": usd})
        return b

    def spent(self, site: Optional[str] = None) -> float:
        if not self.store:
            return 0.0
        rows = self.store.ai_usage(_month_start(self.clock()))
        return round(sum(r["cost_usd"] for r in rows if site is None or r["site"] == site), 6)

    def usage(self, sites: Optional[list[dict]] = None) -> dict:
        """This month's spend per site and feature, budgets, and the last 20 calls (for admins)."""
        rows = self.store.ai_usage(_month_start(self.clock())) if self.store else []
        names = {s["id"]: s["name"] for s in (sites or [])}
        by_site: dict[str, dict] = {}
        for r in rows:
            s = by_site.setdefault(r["site"], {"site": r["site"], "name": names.get(r["site"], r["site"]), "calls": 0,
                                               "cost_usd": 0.0, "features": {}})
            s["calls"] += 1
            s["cost_usd"] += r["cost_usd"]
            f = s["features"].setdefault(r["feature"], {"feature": r["feature"], "label": FEATURES.get(r["feature"], r["feature"]),
                                                        "calls": 0, "cost_usd": 0.0})
            f["calls"] += 1
            f["cost_usd"] += r["cost_usd"]
        for sid in names:
            by_site.setdefault(sid, {"site": sid, "name": names[sid], "calls": 0, "cost_usd": 0.0, "features": {}})
        out = []
        for s in by_site.values():
            s["cost_usd"] = round(s["cost_usd"], 4)
            s["budget_usd"] = self.budget(s["site"])
            s["features"] = [{**f, "cost_usd": round(f["cost_usd"], 4)} for f in s["features"].values()]
            out.append(s)
        out.sort(key=lambda s: (-s["cost_usd"], s["name"]))
        return {"month": self.clock().strftime("%Y-%m"), "total_usd": round(sum(s["cost_usd"] for s in out), 4),
                "calls": len(rows), "budgets": self.budgets(), "sites": out,
                "recent": [{**r, "label": FEATURES.get(r["feature"], r["feature"]), "model_name": MODEL_NAMES.get(r["model"], r["model"])}
                           for r in rows[:20]]}

    # ------------------------------------------------------------------ the call
    def _log(self, site: str, feature: str, model: str, usage: Any, ok: bool, note: str = "") -> float:
        get = (lambda k: int(getattr(usage, k, 0) or 0)) if usage is not None else (lambda k: 0)
        tin, tout = get("input_tokens"), get("output_tokens")
        cr, cw = get("cache_read_input_tokens"), get("cache_creation_input_tokens")
        cost = cost_usd(model, tin, tout, cr, cw)
        if self.store:
            try:
                self.store.add_ai_usage({"ts": self.clock().astimezone(timezone.utc).isoformat(timespec="seconds"),
                                         "site": site, "feature": feature, "model": model, "input_tokens": tin,
                                         "output_tokens": tout, "cache_read_tokens": cr, "cache_write_tokens": cw,
                                         "cost_usd": cost, "ok": ok, "note": note[:200]})
            except Exception as e:      # logging must never break a feature
                log.warning("AI usage could not be logged: %s", e)
        return cost

    def call(self, *, feature: str, site: str, model: str, system: str, prompt: str,
             schema: Optional[dict] = None, max_tokens: int = 8000, effort: str = "medium",
             timeout: float = 120.0) -> Result:
        if not self.on():
            raise AIUnavailable("off", "AI is off. An admin can add a Claude API key in Studio & Admin › Connectors.")
        spent, budget = self.spent(site), self.budget(site)
        if self.store and spent >= budget:
            raise AIUnavailable("budget", f"This site has used its AI budget for this month (${spent:.2f} of ${budget:.2f}). "
                                          "An admin can raise it in Studio & Admin › Connectors.")
        try:
            import anthropic
        except ImportError:
            raise AIUnavailable("missing_package", "The server is missing the anthropic package.")
        output_config: dict = {"effort": effort}
        if schema:
            output_config["format"] = {"type": "json_schema", "schema": schema}
        try:
            key = ai_key.api_key()      # the admin's key, else ANTHROPIC_API_KEY, else the SDK's own lookup
            client = anthropic.Anthropic(**({"api_key": key} if key else {}), timeout=timeout, max_retries=2)
            response = client.beta.messages.create(
                model=model,
                max_tokens=max_tokens,
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",                     # retried on another model if declined
                system=system,
                output_config=output_config,
                messages=[{"role": "user", "content": prompt}],
            )
        except anthropic.AuthenticationError:
            raise AIUnavailable("auth", "Anthropic doesn't accept the Claude API key. An admin can check it in Connectors.")
        except anthropic.RateLimitError:
            raise AIUnavailable("rate_limited", "Claude is rate limited right now. Try again in a minute.")
        except anthropic.APIStatusError as e:
            raise AIUnavailable("failed", f"Claude answered with HTTP {getattr(e, 'status_code', '?')}. Try again later.")
        except anthropic.APIConnectionError:
            raise AIUnavailable("unreachable", "The server could not reach the Anthropic API.")
        except Exception as e:          # e.g. no credential at all (the SDK raises TypeError): never break the caller
            log.warning("Claude call failed: %s", type(e).__name__)
            raise AIUnavailable("failed", "Claude could not be called. An admin can check the API key in Connectors.")
        used = getattr(response, "model", None) or model
        stop = getattr(response, "stop_reason", None)
        cost = self._log(site, feature, used, getattr(response, "usage", None), ok=stop not in ("refusal", "max_tokens"),
                         note=stop or "")
        if stop == "refusal":
            raise AIUnavailable("refused", "Claude declined this request.")
        if stop == "max_tokens":
            raise AIUnavailable("truncated", "Claude's answer was cut off. Try again.")
        text = "".join(b.text for b in getattr(response, "content", []) if getattr(b, "type", "") == "text")
        data: Any = text
        if schema:
            try:
                data = json.loads(text)
            except json.JSONDecodeError:
                raise AIUnavailable("bad_output", "Claude's answer could not be read.")
        u = getattr(response, "usage", None)
        return Result(data=data, model=used, cost_usd=cost,
                      input_tokens=int(getattr(u, "input_tokens", 0) or 0), output_tokens=int(getattr(u, "output_tokens", 0) or 0))


# the app's one instance (create_app sets it); without it, calls run uncapped and unlogged
_current: Optional[AIService] = None
_fallback = AIService()


def use(service: Optional[AIService]) -> None:
    global _current
    _current = service


def current() -> AIService:
    return _current or _fallback

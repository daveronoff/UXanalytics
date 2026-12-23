"""Alerts: after the daily sync, the app compares the last 7 days with the 7 days before and tells the
team when something needs a look, by e-mail and/or in a Microsoft Teams channel.

Three rules, each switchable in Setup › Alerts:
  new_pain      a pain that wasn't there the week before (at least k visitors)
  task_drop     a task's success fell by at least `task_drop_points` percentage points
  broken_page   404s or errors appear on a page, or at least double

An alert is sent once; the same finding is not repeated within 7 days. Secrets stay in the server's
variables, never in the database: UXA_SMTP_HOST, UXA_SMTP_PORT, UXA_SMTP_USER, UXA_SMTP_PASSWORD,
UXA_SMTP_FROM for e-mail, UXA_TEAMS_WEBHOOK for Teams (a Workflows "post to a channel when a webhook
request is received" URL). Alerts carry cohort-level numbers only, like everything else in the app.
"""
from __future__ import annotations

import os
import smtplib
import ssl
from datetime import date, datetime, timedelta, timezone
from email.message import EmailMessage
from typing import Any, Callable, Optional

RULES = {
    "new_pain": "A new pain appears",
    "task_drop": "A job's success drops",
    "broken_page": "A page breaks (404s or errors)",
}
DEFAULTS = {"enabled": False, "rules": {k: True for k in RULES}, "task_drop_points": 10, "recipients": [],
            "teams": True}
REPEAT_DAYS = 7
KV_SETTINGS, KV_LOG = "alert_settings", "alert_log"


class AlertError(ValueError):
    pass


def clean_settings(body: dict) -> dict:
    out = {**DEFAULTS, **{k: v for k, v in (body or {}).items() if k in DEFAULTS}}
    out["enabled"] = bool(out["enabled"])
    out["teams"] = bool(out["teams"])
    out["rules"] = {k: bool((out.get("rules") or {}).get(k, True)) for k in RULES}
    try:
        pts = float(out["task_drop_points"])
    except (TypeError, ValueError):
        raise AlertError("Give the job success drop in percentage points, for example 10.")
    if not 1 <= pts <= 50:
        raise AlertError("The job success drop must be between 1 and 50 points.")
    out["task_drop_points"] = pts
    rec = out["recipients"]
    if isinstance(rec, str):
        rec = [x for x in rec.replace(";", ",").replace("\n", ",").split(",")]
    rec = [str(x).strip().lower() for x in rec or [] if str(x).strip()]
    from .auth import EMAIL
    bad = [x for x in rec if not EMAIL.match(x)]
    if bad:
        raise AlertError(f"Not an e-mail address: {bad[0]}")
    out["recipients"] = sorted(set(rec))[:30]
    return out


def channels() -> dict:
    """Which delivery channels the server is set up for (never their secrets)."""
    return {"email": bool(os.environ.get("UXA_SMTP_HOST") and os.environ.get("UXA_SMTP_FROM")),
            "teams": bool(os.environ.get("UXA_TEAMS_WEBHOOK"))}


# ---------------------------------------------------------------------------------------- finding

def find(r: dict, settings: dict) -> list[dict]:
    """Findings in one analysis of the last 7 days (whose trends compare with the 7 days before)."""
    out: list[dict] = []
    rules = settings.get("rules") or {}
    current = {(p["signal"], p["where"]): p for p in r.get("pains", [])}
    for t in r.get("trends", {}).get("pains", []):
        key = (t["signal"], t["where"])
        p = current.get(key)
        if p is None:                                    # below k visitors this week: never alert on it
            continue
        broken = t["signal"] in ("not_found", "error") and (t["direction"] == "new" or (t.get("change") or 0) >= 1.0)
        if broken and rules.get("broken_page", True):
            out.append({"rule": "broken_page", "key": f"broken_page:{p['id']}", "pain_id": p["id"],
                        "title": f"{'New' if t['direction'] == 'new' else 'More'} {p['signal_label'].split(' (')[0].lower()} on {p.get('path') or p['where']}",
                        "text": f"{p['statement']} {p['visitors']} visitors in the last 7 days"
                                + ("." if t["direction"] == "new" else f", {round(100 * t['change'])}% more than the week before."),
                        "tab": "pains"})
        elif t["direction"] == "new" and rules.get("new_pain", True):
            out.append({"rule": "new_pain", "key": f"new_pain:{p['id']}", "pain_id": p["id"],
                        "title": f"New pain: {p['signal_label'].split(' (')[0]}",
                        "text": f"{p['statement']} {p['visitors']} visitors ({round(100 * p['share'], 1)}%) in the last 7 days, none the week before.",
                        "tab": "pains"})
    if rules.get("task_drop", True):
        limit = float(settings.get("task_drop_points", 10)) / 100
        started = {t["id"]: t.get("visitors", 0) for t in r.get("tasks", [])}
        for t in r.get("trends", {}).get("tasks", []):
            if t.get("change_points") is not None and t["change_points"] <= -limit and started.get(t["id"], 0) >= 20:
                out.append({"rule": "task_drop", "key": f"task_drop:{t['id']}", "task_id": t["id"],
                            "title": f"Fewer people succeed at “{t['label']}”",
                            "text": f"Success fell from {round(100 * t['previous'])}% to {round(100 * t['current'])}% "
                                    f"({round(100 * t['change_points'])} points) in the last 7 days.",
                            "tab": f"jobs/{t['id']}"})
    return out


def fresh(findings: list[dict], log: list[dict], today: date) -> list[dict]:
    """Leave out findings already sent within REPEAT_DAYS."""
    recent = {a["key"] for a in log if a.get("sent") and date.fromisoformat(a["day"]) > today - timedelta(days=REPEAT_DAYS)}
    return [f for f in findings if f["key"] not in recent]


# ---------------------------------------------------------------------------------------- sending

def _email(to: list[str], subject: str, text: str, html: str) -> None:
    host, sender = os.environ.get("UXA_SMTP_HOST"), os.environ.get("UXA_SMTP_FROM")
    if not host or not sender:
        raise AlertError("E-mail is not set up: set UXA_SMTP_HOST and UXA_SMTP_FROM on the server.")
    port = int(os.environ.get("UXA_SMTP_PORT", "587"))
    msg = EmailMessage()
    msg["Subject"], msg["From"], msg["To"] = subject, sender, ", ".join(to)
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    ctx = ssl.create_default_context()
    if port == 465:
        server: Any = smtplib.SMTP_SSL(host, port, context=ctx, timeout=20)
    else:
        server = smtplib.SMTP(host, port, timeout=20)
        server.starttls(context=ctx)
    with server:
        if os.environ.get("UXA_SMTP_USER"):
            server.login(os.environ["UXA_SMTP_USER"], os.environ.get("UXA_SMTP_PASSWORD", ""))
        server.send_message(msg)


def _teams(title: str, items: list[dict], link: str, post: Optional[Callable] = None) -> None:
    url = os.environ.get("UXA_TEAMS_WEBHOOK")
    if not url:
        raise AlertError("Teams is not set up: set UXA_TEAMS_WEBHOOK on the server.")
    body: list[dict] = [{"type": "TextBlock", "text": title, "weight": "Bolder", "size": "Medium", "wrap": True}]
    for a in items:
        body += [{"type": "TextBlock", "text": a["title"], "weight": "Bolder", "wrap": True, "spacing": "Medium"},
                 {"type": "TextBlock", "text": a["text"], "wrap": True, "spacing": "None"}]
    card = {"type": "AdaptiveCard", "$schema": "http://adaptivecards.io/schemas/adaptive-card.json", "version": "1.4",
            "body": body, "actions": [{"type": "Action.OpenUrl", "title": "Open UX Analytics", "url": link}] if link else []}
    payload = {"type": "message", "attachments": [{"contentType": "application/vnd.microsoft.card.adaptive", "content": card}]}
    if post is None:
        import httpx
        r = httpx.post(url, json=payload, timeout=20)
        if r.status_code >= 300:
            raise AlertError(f"Teams answered {r.status_code}. Check UXA_TEAMS_WEBHOOK.")
    else:
        post(url, payload)


def deliver(items: list[dict], settings: dict, site: str, base_url: str = "", post: Optional[Callable] = None,
            send_mail: Optional[Callable] = None) -> dict:
    """Send the findings by every channel that is set up. Returns {channel: "sent" | error text}."""
    ch, result = channels(), {}
    title = f"UX Analytics, {site}: {len(items)} thing{'s' if len(items) != 1 else ''} to look at"
    link = base_url.rstrip("/") + "/pains" if base_url else ""
    if ch["email"] and settings.get("recipients"):
        text = title + "\n\n" + "\n\n".join(f"{a['title']}\n{a['text']}" for a in items) + (f"\n\nOpen the app: {link}" if link else "")
        html = (f"<h2 style='font:500 18px sans-serif'>{_esc(title)}</h2>"
                + "".join(f"<p style='font:14px sans-serif'><strong>{_esc(a['title'])}</strong><br>{_esc(a['text'])}</p>" for a in items)
                + (f"<p style='font:14px sans-serif'><a href='{_esc(link)}'>Open UX Analytics</a></p>" if link else ""))
        try:
            (send_mail or _email)(settings["recipients"], title, text, html)
            result["email"] = "sent"
        except Exception as e:                         # one broken channel must not stop the other
            result["email"] = f"{type(e).__name__}: {str(e)[:200]}"
    if ch["teams"] and settings.get("teams", True):
        try:
            _teams(title, items, link, post)
            result["teams"] = "sent"
        except Exception as e:
            result["teams"] = f"{type(e).__name__}: {str(e)[:200]}"
    return result


def _esc(s: str) -> str:
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("'", "&#39;")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


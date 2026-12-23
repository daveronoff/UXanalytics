"""Site settings, goals/pages/tasks, releases, pains, page explorer, alerts, and sedcard methods for Engine."""
from __future__ import annotations

import os
import re
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

from . import goals as goalcfg, jobs_setup, jtbd, site_settings
from .analysis.hypotheses import load_hypotheses
from .analysis.trends import period_bounds
from .engine_helpers import _public_url
from .taxonomy import Taxonomy


GOALS_BACKUP = "site_settings_before_goals"


class EngineSettingsMixin:

    # ------------------------------------------------------------------ site settings (Goals, Page mapping)

    def site_overrides(self) -> dict:
        return self.store.get_kv(site_settings.KEY) or {}

    def reload_site(self, taxonomy_path: Optional[str] = None) -> None:
        """Read the site's files again after its setup file changed (Setup › Sites). Setup changes made in
        the app stay; if they no longer fit the new file, the file alone is used until they are fixed."""
        if taxonomy_path:
            self.settings.taxonomy_path = taxonomy_path
        base = site_settings.load_base(self.settings.taxonomy_path)
        try:
            tax = site_settings.build(base, self.store.get_kv(site_settings.KEY))
        except site_settings.SettingsError:
            tax = Taxonomy(base)
        with self._lock:
            self.base_taxonomy, self.taxonomy = base, tax
            self.base_hypotheses = load_hypotheses(self.settings.site_dir)
            self.pipeline.own_domain = tax.site.get("domain")
            self._cache = None

    def update_site_settings(self, changes: dict) -> dict:
        """Apply changes from the settings pages; a key set to None goes back to taxonomy.yaml."""
        cur_ov = self.site_overrides()
        if isinstance(changes.get("tasks"), list):
            changes = {**changes, "tasks": jtbd.keep_job_fields(changes["tasks"], self.taxonomy)}
        cleaned = site_settings.clean({k: v for k, v in changes.items() if v is not None})
        goal_keys = {"goals", *goalcfg.LEGACY} & set(changes)
        if goal_keys and "tasks" not in changes:
            self._rename_goals(cur_ov, cleaned, changes)
        if cleaned.get("tasks") is not None and "jobs" not in changes and cur_ov.get("jobs"):
            cleaned["jobs"] = jtbd.sync_jobs_from_tasks(cur_ov["jobs"], cleaned["tasks"])
        ov = {**cur_ov, **cleaned}
        for key, v in changes.items():
            if v is None:
                ov.pop(key, None)
        if goal_keys:
            goalcfg.retire(ov, goal_keys)
        jtbd.reconcile_deletions(self.base_taxonomy, cur_ov, ov, changes)
        tax = site_settings.build(self.base_taxonomy, ov)   # raises SettingsError before anything is stored
        with self._lock:
            if goal_keys and any(k in cur_ov for k in goalcfg.LEGACY) and not self.store.get_kv(GOALS_BACKUP):
                self.store.set_kv(GOALS_BACKUP, cur_ov)      # the settings as they were before the new goal format
            self.store.set_kv(site_settings.KEY, ov)
            self.taxonomy = tax
            self._cache = None
        self.store.audit("site_settings", {"changed": sorted(changes)})
        return ov

    def _rename_goals(self, cur_ov: dict, cleaned: dict, changes: dict) -> None:
        """Tasks that count a goal as success follow its new name; if it is removed they keep what it measured."""
        new_ov = {**{k: v for k, v in cur_ov.items() if k not in changes}, **{k: v for k, v in cleaned.items() if v is not None}}
        goalcfg.retire(new_ov, set(changes))
        before, after = (site_settings.merge(self.base_taxonomy, o) for o in (cur_ov, new_ov))
        tasks = [goalcfg.adopt(t, before["goals"]) for t in
                 (cur_ov["tasks"] if cur_ov.get("tasks") is not None else self.base_taxonomy.get("tasks") or [])]
        moved = goalcfg.follow_goals(before["goals"], after["goals"], tasks)
        if moved is not None:
            cleaned["tasks"] = site_settings.clean({"tasks": moved})["tasks"]

    def goals_settings(self) -> dict:
        return site_settings.goals_view(self._iter_sessions(), self.taxonomy, self.base_taxonomy,
                                        self.site_overrides(), self.settings.k_anon)

    def pages_settings(self) -> dict:
        return site_settings.pages_view(self._iter_sessions(), self.taxonomy, self.site_overrides(),
                                        self.settings.k_anon)

    def tasks_settings(self) -> dict:
        return site_settings.tasks_view(self.taxonomy, self.base_taxonomy, self.site_overrides(),
                                        self.analyze()["tasks"], self.settings.k_anon)

    def jtbd_settings(self) -> dict:
        r = self.analyze()
        return jtbd.jtbd_view(self.taxonomy, self.base_taxonomy, self.site_overrides(),
                              r["jobs"], r["tasks"], self.settings.k_anon)

    def jobs_settings(self) -> dict:
        r = self.analyze()
        return jobs_setup.view(self.taxonomy, self.base_taxonomy, self.site_overrides(), r["jobs"], r["tasks"],
                               self.settings.k_anon)

    def save_jobs(self, body: dict) -> None:
        goals = self.goals_settings()["goals"] if body.get("new_goals") else []
        todo = jobs_setup.changes(body, self.taxonomy, self.base_taxonomy, self.site_overrides(), goals)
        if todo:
            self.update_site_settings(todo)

    def catalog_settings(self) -> dict:
        from . import discovery
        return discovery.catalog_view(self.store, self.taxonomy, self.settings.site_dir, self.settings.k_anon)

    def task_detail(self, task_id: str, persona: Optional[str] = None, start: Optional[date] = None,
                    end: Optional[date] = None) -> Optional[dict]:
        """One task in depth, for all visitors or one persona's members, in the chosen period.
        None if the task is unknown."""
        from .analysis.task_detail import task_detail
        r = self.analyze(start, end)
        t = self.taxonomy.task(task_id)
        if t is None:      # a job measured by exactly one task opens that task's page
            job = next((j for j in getattr(self.taxonomy, "jobs", ()) if j.id == task_id and len(j.task_ids) == 1), None)
            t = self.taxonomy.task(job.task_ids[0]) if job else None
        if t is None:
            return None
        internals = self._period_internals(start, end)
        profiles, members = internals["profiles"], internals["members"]
        scope = list(profiles.values())
        if persona and persona != "all":
            if persona not in members:
                return None
            scope = [profiles[v] for v in members[persona] if v in profiles]
        site = ((self.store.get_kv("mouseflow_sync", {}) or {}).get("website") or {}).get("id")
        out = task_detail(t, scope, r["personas"], members, self.taxonomy, self.settings.k_anon, site)
        out["period"] = r["period"]
        return out

    # ------------------------------------------------------------------ logged events (campaigns, releases)

    EVENT_KINDS = ("campaign", "release", "other")

    def logged_events(self) -> list[dict]:
        """Every logged event; the ones logged in the app carry editable=True. What an event is meant
        to change (its targets: tasks and pages) can be set for any event, also one from a data source."""
        app_ids = {a["id"] for a in self.store.get_kv("app_events", []) or []}
        return [{**a, "editable": a["id"] in app_ids} for a in self._annotations()]

    def _annotations(self) -> list[dict]:
        """Logged events with the targets the team set in the app laid over the ones they came with."""
        own = self.store.get_kv("event_targets", {}) or {}
        return [{**a, "targets": own[a["id"]]} if a["id"] in own else a for a in self.store.annotations()]

    def set_event_targets(self, event_id: str, tasks: list, pages: list) -> dict:
        """What a release or campaign is meant to change: tasks by id, pages by path (or the start of one)."""
        if event_id not in {a["id"] for a in self.store.annotations()}:
            raise ValueError("No such event.")
        known = {t.id for t in self.taxonomy.tasks}
        bad = [t for t in tasks or [] if t not in known]
        if bad:
            raise ValueError(f"Unknown task: {bad[0]}.")
        clean_pages = []
        for raw in pages or []:
            pth = str(raw or "").strip()
            if not pth:
                continue
            if not pth.startswith("/"):
                raise ValueError(f"“{pth[:60]}”: a page starts with /, such as /shop/cart.")
            clean_pages.append((self.taxonomy.normalize(pth).rstrip("/") or "/")[:200])
        own = self.store.get_kv("event_targets", {}) or {}
        own[event_id] = {"tasks": list(dict.fromkeys(tasks or []))[:10], "pages": list(dict.fromkeys(clean_pages))[:10]}
        self.store.set_kv("event_targets", own)
        self.store.audit("event_targets", {"event": event_id, **own[event_id]})
        self._cache = None
        return own[event_id]

    def release_impacts(self) -> list[dict]:
        """Before/after numbers for every logged event, newest first (cached with the analysis)."""
        from .analysis.impact import event_impact
        self.analyze()
        with self._lock:
            cache = self._cache
            if "impact" not in cache:
                base = cache["base"]
                all_sessions = sorted((s for p in base["profiles"].values() for s in p.sessions), key=lambda s: s.started_at)
                cache["impact"] = sorted((event_impact(a, all_sessions, self.taxonomy, self.settings.k_anon,
                                                       base["first_day"], base["last_day"]) for a in base["annotations"]),
                                         key=lambda r: r["start"], reverse=True)
            return cache["impact"]

    def save_events(self, items: list[dict]) -> list[dict]:
        """Replace the events logged in the app (events from a data source are left alone)."""
        clean = []
        for i, a in enumerate(items or []):
            label = str(a.get("label") or "").strip()[:120]
            if not label:
                raise ValueError(f"Event {i + 1}: give it a name, such as “Spring promotion”.")
            kind = a.get("kind") if a.get("kind") in self.EVENT_KINDS else "other"
            try:
                start = date.fromisoformat(str(a.get("start")))
                end = date.fromisoformat(str(a["end"])) if a.get("end") else None
            except ValueError:
                raise ValueError(f"“{label}”: dates must look like 2026-11-30.")
            if end and end < start:
                raise ValueError(f"“{label}”: the end comes before the start.")
            eid = str(a.get("id") or "").strip() or f"app_{start.isoformat()}_{i}_{abs(hash(label)) % 10_000}"
            clean.append({"id": eid[:80], "label": label, "kind": kind, "start": start.isoformat(),
                          "end": end.isoformat() if end else None})
        if len(clean) > 200:
            raise ValueError("At most 200 events.")
        self.store.set_annotations("app", clean)
        self.store.set_kv("app_events", clean)
        self.store.audit("events_saved", {"count": len(clean)})
        self._cache = None
        return self.logged_events()

    # ------------------------------------------------------------------ pains: status and "why"

    PAIN_STATUSES = ("open", "in_progress", "fixed", "verified")

    def pain_statuses(self) -> dict:
        return self.store.get_kv("pain_status", {}) or {}

    def set_pain_status(self, pain_id: str, status: str, note: str = "") -> dict:
        """The team's status for a pain: open, in progress, fixed or verified (fixed and confirmed by
        the data). Kept apart from the analysis, so it stays when the period changes."""
        if status not in self.PAIN_STATUSES:
            raise ValueError("Choose open, in progress, fixed or verified.")
        if not re.match(r"^[a-z_]+-[0-9a-f]{10}$", pain_id or ""):
            raise ValueError("No such pain.")
        return self.update_pain(pain_id, {"status": status, "note": note})

    EFFORTS = ("", "S", "M", "L")

    def update_pain(self, pain_id: str, patch: dict) -> dict:
        """The team's backlog fields for a pain: status, note, owner, effort (S, M, L) and the link to its
        ticket. Kept apart from the analysis, so they stay when the period changes. Only fields in `patch` change."""
        if not re.match(r"^[a-z_]+-[0-9a-f]{10}$", pain_id or ""):
            raise ValueError("No such pain.")
        from . import auth
        who = (auth.current_user.get() or {}).get("name")
        all_ = self.pain_statuses()
        cur = dict(all_.get(pain_id) or {"status": "open"})
        if "status" in patch:
            if patch["status"] not in self.PAIN_STATUSES:
                raise ValueError("Choose open, in progress, fixed or verified.")
            if patch["status"] != cur.get("status"):
                cur.update(status=patch["status"], since=self.clock().date().isoformat(), by=who)
        if "note" in patch:
            cur["note"] = str(patch.get("note") or "")[:300]
        if "owner" in patch:
            cur["owner"] = str(patch.get("owner") or "").strip()[:60]
        if "effort" in patch:
            if (patch.get("effort") or "") not in self.EFFORTS:
                raise ValueError("Effort is S, M or L.")
            cur["effort"] = patch.get("effort") or ""
        if "ticket" in patch:
            t = str(patch.get("ticket") or "").strip()
            if t and not re.match(r"^https://\S+$", t):
                raise ValueError("The ticket link must start with https://")
            cur["ticket"] = t[:300]
        if cur.get("status", "open") == "open" and not any(cur.get(f) for f in ("note", "owner", "effort", "ticket")):
            all_.pop(pain_id, None)
        else:
            all_[pain_id] = cur
        self.store.set_kv("pain_status", all_)
        self.store.audit("pain_updated", {"pain": pain_id, **{f: patch[f] for f in ("status", "owner", "effort", "ticket") if f in patch}})
        return all_

    # ------------------------------------------------------------------ issue tracker (backlog links)

    TRACKERS = ("", "jira", "azure")

    def tracker(self) -> dict:
        return self.store.get_kv("issue_tracker", {}) or {"tool": ""}

    def set_tracker(self, body: dict) -> dict:
        """Where "Create issue" opens a pre-filled ticket. No token is stored: the browser opens the
        tracker's own create form, signed in as the person who clicked."""
        tool = body.get("tool") or ""
        if tool not in self.TRACKERS:
            raise ValueError("Choose Jira or Azure DevOps.")
        if not tool:
            self.store.set_kv("issue_tracker", {"tool": ""})
            return self.tracker()
        url = str(body.get("url") or "").strip().rstrip("/")
        if not re.match(r"^https://[\w.-]+(:\d+)?(/[\w.~%-]+)*$", url):
            raise ValueError("Give the address as https://…, such as https://yourcompany.atlassian.net or https://dev.azure.com/yourorg.")
        project, itype = str(body.get("project") or "").strip()[:80], str(body.get("issue_type") or "").strip()[:60]
        if tool == "jira" and not (project.isdigit() and itype.isdigit()):
            raise ValueError("For Jira, enter the project's ID and the issue type's ID (numbers, see the help below).")
        if tool == "azure" and not (project and itype):
            raise ValueError("For Azure DevOps, enter the project name and the work item type, such as Bug.")
        cfg = {"tool": tool, "url": url, "project": project, "issue_type": itype}
        self.store.set_kv("issue_tracker", cfg)
        self.store.audit("tracker_saved", {"tool": tool})
        return cfg

    def pain_recordings(self, pain_id: str, start: Optional[date] = None, end: Optional[date] = None,
                        connector=None) -> dict:
        """Mouseflow recordings that show a pain, fetched live when someone asks "why" in the app.
        Nothing is stored: the links go straight to the browser."""
        from .connectors.mouseflow import TAGS_OF, MouseflowConnector, MouseflowError
        r = self.analyze(start, end)
        pain = next((p for p in r["pains"] if p.get("id") == pain_id), None)
        if pain is None:
            for p in r["personas"]:
                pain = next((x for x in p.get("pains", []) if x.get("id") == pain_id), None)
                if pain:
                    break
        if pain is None:
            raise KeyError(pain_id)
        site = ((self.store.get_kv("mouseflow_sync", {}) or {}).get("website") or {}).get("id")
        out = {"pain": pain_id, "configured": self.mf_configured() or connector is not None,
               "list": f"https://app.mouseflow.com/websites/{site}/recordings" if site else None,
               "path": pain.get("path"), "recordings": []}
        if not out["configured"]:
            return out
        if not pain.get("path"):
            out["note"] = "This pain is about a search, not a page, so there are no recordings to point to."
            return out
        tags = TAGS_OF.get(pain["signal"], []) if pain["signal"] != "task_fail" else []
        tax, path = self.taxonomy, pain["path"]
        _, end_day = self.period(start, end)
        try:
            conn = connector or self.mf_connector()
            out["recordings"] = conn.find_recordings(lambda u: bool(u) and tax.normalize(u) == path, tags, end_day,
                                                     days=int(os.environ.get("MOUSEFLOW_WHY_DAYS", 7)))
            out["tags"] = tags
            if getattr(conn, "website_id", None):
                out["list"] = f"https://app.mouseflow.com/websites/{conn.website_id}/recordings"
            st = self.store.get_kv("mouseflow_sync", {}) or {}
            self._count_calls(st, conn.calls)
            self.store.set_kv("mouseflow_sync", st)
        except MouseflowError as e:
            out["error"] = str(e)
        return out

    # ------------------------------------------------------------------ page explorer

    def pages(self, start: Optional[date] = None, end: Optional[date] = None, persona: Optional[str] = None,
              segment: Optional[dict] = None) -> dict:
        from .analysis.pages import page_stats, segment_options
        r = self.analyze(start, end)
        internals = self._period_internals(start, end)
        profiles, members = internals["profiles"], internals["members"]
        scope = list(profiles.values())
        overlay = internals.get("overlay_profiles")
        if persona and persona != "all":
            if persona not in members:
                raise KeyError(persona)
            scope = [profiles[v] for v in members[persona] if v in profiles]
            overlay = None   # unlinked Mouseflow recordings cannot be scoped to a GA4 persona
        k = self.settings.k_anon
        return {**page_stats(scope, self.taxonomy, k, segment, overlay_profiles=overlay), "options": segment_options(scope, k),
                "period": r["period"], "k_anonymity": k}

    # ------------------------------------------------------------------ alerts

    def alert_settings(self) -> dict:
        from . import alerts
        return {**alerts.DEFAULTS, **(self.store.get_kv(alerts.KV_SETTINGS, {}) or {})}

    def save_alert_settings(self, body: dict) -> dict:
        from . import alerts
        clean = alerts.clean_settings(body)
        self.store.set_kv(alerts.KV_SETTINGS, clean)
        self.store.audit("alert_settings", {"enabled": clean["enabled"], "recipients": len(clean["recipients"])})
        return clean

    def alerts_view(self) -> dict:
        from . import alerts
        return {"settings": self.alert_settings(), "channels": alerts.channels(), "rules": alerts.RULES,
                "log": (self.store.get_kv(alerts.KV_LOG, []) or [])[:30], "schedule": os.environ.get("UXA_SYNC_TIME", "06:30")}

    def check_alerts(self, trigger: str = "manual", send: bool = True, post=None, send_mail=None) -> dict:
        """Compare the last 7 days with the 7 days before; send what is new. Runs after the daily sync."""
        from . import alerts
        settings = self.alert_settings()
        start, end, _ = self.parse_period("7d")
        r = self.analyze(start, end)
        today = self.clock().date()
        log = self.store.get_kv(alerts.KV_LOG, []) or []
        found = alerts.find(r, settings)
        new = alerts.fresh(found, log, today)
        result: dict = {}
        if new and send and settings["enabled"]:
            result = alerts.deliver(new, settings, r["site"].get("name", ""), _public_url(), post=post, send_mail=send_mail)
        sent = any(v == "sent" for v in result.values())
        entries = [{"day": today.isoformat(), "at": alerts.now_iso(), "trigger": trigger, "rule": a["rule"], "key": a["key"],
                    "title": a["title"], "text": a["text"], "tab": a.get("tab"), "sent": sent, "delivery": result} for a in new]
        if entries:                                   # one line per finding and day, however often it is checked
            done = {(a["key"], a["day"]) for a in entries}
            self.store.set_kv(alerts.KV_LOG, (entries + [a for a in log if (a["key"], a["day"]) not in done])[:100])
        self.store.audit("alerts_checked", {"found": len(found), "new": len(new), "sent": sent})
        return {"found": len(found), "new": entries, "delivery": result, "enabled": settings["enabled"]}

    def test_alert(self, post=None, send_mail=None) -> dict:
        from . import alerts
        settings = {**self.alert_settings(), "teams": True}
        ch = alerts.channels()
        if not ch["email"] and not ch["teams"]:
            raise ValueError("No channel is set up on the server yet: set UXA_TEAMS_WEBHOOK, or UXA_SMTP_HOST and UXA_SMTP_FROM.")
        if ch["email"] and not settings["recipients"] and not ch["teams"]:
            raise ValueError("Add at least one e-mail address first.")
        item = {"title": "Test alert", "text": "If you can read this, alerts from UX Analytics reach you here."}
        out = alerts.deliver([item], settings, self.analyze()["site"].get("name", ""), _public_url(), post=post, send_mail=send_mail)
        self.store.audit("alert_test", out)
        return out

    def set_cards(self, cards: list[dict]) -> None:
        self.store.set_kv("persona_cards", cards)
        self.store.audit("persona_cards", {"count": len(cards)})
        self._cache = None

"""Google Analytics 4.

Two complementary paths:

1. **BigQuery export** (`GA4BigQueryConnector`) - event-level data, needed for journeys,
   tasks and personas. Enable "BigQuery linking" in GA4 admin. Uses
   `privacy_info.analytics_storage` from Consent Mode as the consent gate.
2. **Data API** (`GA4DemographicsConnector`) - Google's own *aggregated and thresholded*
   demographics/interest reports (requires Google Signals). These are cohort-level by
   construction and are the only place gender/age come from besides self-declaration.

GA4 never exports IP addresses, so organisation enrichment is not possible from GA4 data;
use the first-party collector (`POST /api/collect`) for that.
"""
from __future__ import annotations

import base64
import json
import os
from collections import defaultdict
from datetime import datetime, timezone
from typing import Iterable

from ..model import Consent, Event, RawSession
from .base import device_from

EVENT_MAP = {
    "page_view": "pageview",
    "scroll": "scroll",
    "click": "click",
    "file_download": "download",
    "download": "download",          # custom download event used by some sites (e.g. Miltenyi)
    "javascript_error": "error",     # custom error event (Miltenyi)
    "view_search_results": "search",
    "search": "search",
    "form_start": "form_start",
    "form_submit": "form_submit",
    "video_start": "video_play",
    "user_engagement": "engagement",
    # Typical conversion events - extend with your own key events:
    "sign_up": "conversion", "generate_lead": "conversion", "purchase": "conversion",
    "book_demo": "conversion", "begin_checkout": "conversion", "click_begin_checkout": "conversion",
}

QUERY = """
SELECT
  user_pseudo_id,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'ga_session_id') AS session_id,
  TIMESTAMP_MICROS(event_timestamp) AS ts,
  event_name,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_location') AS page_location,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_title') AS page_title,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'file_name') AS file_name,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'engagement_time_msec') AS engagement_time_msec,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_referrer') AS page_referrer,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'search_term') AS search_term,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'percent_scrolled') AS percent_scrolled,
  traffic_source.source AS utm_source, traffic_source.medium AS utm_medium, traffic_source.name AS utm_campaign,
  device.category AS device, device.language AS language, geo.country AS country,
  privacy_info.analytics_storage AS analytics_storage
FROM `{project}.{dataset}.events_*`
WHERE _TABLE_SUFFIX BETWEEN @start AND @end
  AND user_pseudo_id IS NOT NULL
ORDER BY user_pseudo_id, session_id, ts
"""


def credentials_info() -> dict | None:
    """Service account key from `GA4_BQ_CREDENTIALS_JSON` (the key file's JSON, or that JSON
    base64-encoded), for hosts like Railway that only take variables, not files. None means: use
    Google's default credentials (`GOOGLE_APPLICATION_CREDENTIALS` or `gcloud auth`)."""
    raw = (os.environ.get("GA4_BQ_CREDENTIALS_JSON") or "").strip()
    if not raw:
        return None
    if not raw.startswith("{"):
        try:
            raw = base64.b64decode(raw).decode("utf-8")
        except ValueError as e:
            raise ValueError("GA4_BQ_CREDENTIALS_JSON is neither JSON nor base64-encoded JSON.") from e
    info = json.loads(raw)
    if info.get("type") != "service_account":
        raise ValueError("GA4_BQ_CREDENTIALS_JSON must be a service account key (type service_account).")
    return info


class GA4BigQueryConnector:
    name = "ga4"

    def __init__(self, project: str, dataset: str, key_events: Iterable[str] = ()):
        self.project, self.dataset = project, dataset
        self.key_events = set(key_events)

    def fetch(self, since: datetime, until: datetime) -> Iterable[RawSession]:
        from google.cloud import bigquery  # optional dependency

        info = credentials_info()
        if info:
            from google.oauth2 import service_account
            creds = service_account.Credentials.from_service_account_info(
                info, scopes=["https://www.googleapis.com/auth/bigquery"])
            # Query jobs run (and are billed) in the export project unless GA4_BQ_JOB_PROJECT says otherwise
            client = bigquery.Client(project=os.environ.get("GA4_BQ_JOB_PROJECT") or self.project, credentials=creds)
        else:
            client = bigquery.Client(project=os.environ.get("GA4_BQ_JOB_PROJECT") or self.project)
        job = client.query(
            QUERY.format(project=self.project, dataset=self.dataset),
            job_config=bigquery.QueryJobConfig(query_parameters=[
                bigquery.ScalarQueryParameter("start", "STRING", since.strftime("%Y%m%d")),
                bigquery.ScalarQueryParameter("end", "STRING", until.strftime("%Y%m%d")),
            ]))
        yield from self.rows_to_sessions((dict(r) for r in job.result()), key_events=self.key_events)

    @staticmethod
    def rows_to_sessions(rows: Iterable[dict], key_events: Iterable[str] = ()) -> Iterable[RawSession]:
        """Group export rows into visits. `key_events` are the events marked as key events
        (conversions) in GA4 admin, including custom ones."""
        key_events = set(key_events)
        groups: dict[tuple, list[dict]] = defaultdict(list)
        for r in rows:
            groups[(r["user_pseudo_id"], r.get("session_id"))].append(r)
        for (uid, sid), evs in groups.items():
            evs.sort(key=lambda r: r["ts"])
            events = []
            for r in evs:
                t = "conversion" if r["event_name"] in key_events else EVENT_MAP.get(r["event_name"])
                if not t:
                    continue
                props = {}
                if t == "pageview" and r.get("page_title"):
                    props = {"title": r["page_title"]}
                elif t == "search":
                    props = {"query": r.get("search_term") or ""}      # GA4 does not know the result count
                elif t == "scroll":
                    props = {"depth": r.get("percent_scrolled")}
                elif t == "download":
                    props = {"file": r.get("file_name") or ""}
                elif t == "engagement":
                    props = {"seconds": round((r.get("engagement_time_msec") or 0) / 1000)}
                elif t == "conversion":
                    props = {"goal": r["event_name"]}
                ts = r["ts"] if r["ts"].tzinfo else r["ts"].replace(tzinfo=timezone.utc)
                events.append(Event(ts=ts, type=t, url=r.get("page_location") or "", props=props))
            # A slim export sums the visit's engagement time into one column on its first row
            total = next((r["session_engagement_msec"] for r in evs if r.get("session_engagement_msec") not in (None, "")), None)
            if total is not None and events:
                events.append(Event(ts=events[-1].ts, type="engagement", url=events[-1].url,
                                    props={"seconds": round(int(float(total)) / 1000)}))
            if not events:
                continue
            # Session fields from the first event that has them: a slim export fills them on the
            # first event of a visit only.
            first = {k: next((r[k] for r in evs if r.get(k) not in (None, "")), None)
                     for k in ("analytics_storage", "page_referrer", "utm_source", "utm_medium", "utm_campaign",
                               "device", "country", "language")}
            yield RawSession(
                source="ga4", raw_session_id=f"{uid}.{sid}", raw_visitor_id=uid,
                started_at=events[0].ts, events=events,
                consent=Consent(analytics=(first.get("analytics_storage") or "").lower() == "yes"),
                referrer=first.get("page_referrer") or "",
                utm={k: v for k, v in {"utm_source": first.get("utm_source"), "utm_medium": first.get("utm_medium"),
                                       "utm_campaign": first.get("utm_campaign")}.items()
                     if v and v not in {"(direct)", "(none)", "(not set)"}},
                device=device_from(first.get("device")), country=first.get("country"),
                language=first.get("language"))


class GA4DemographicsConnector:
    """Aggregated demographics via the GA4 Data API (google-analytics-data package)."""

    DIMENSIONS = ["userGender", "userAgeBracket", "brandingInterest", "country", "language"]

    def __init__(self, property_id: str):
        self.property_id = property_id

    def fetch_aggregate(self, since: datetime, until: datetime) -> dict[str, dict[str, int]]:
        from google.analytics.data_v1beta import BetaAnalyticsDataClient
        from google.analytics.data_v1beta.types import DateRange, Dimension, Metric, RunReportRequest

        client = BetaAnalyticsDataClient()
        out: dict[str, dict[str, int]] = {}
        for dim in self.DIMENSIONS:
            resp = client.run_report(RunReportRequest(
                property=f"properties/{self.property_id}",
                dimensions=[Dimension(name=dim)], metrics=[Metric(name="activeUsers")],
                date_ranges=[DateRange(start_date=since.date().isoformat(), end_date=until.date().isoformat())]))
            out[dim] = {row.dimension_values[0].value: int(row.metric_values[0].value) for row in resp.rows
                        if row.dimension_values[0].value not in {"unknown", "(other)"}}
        return out

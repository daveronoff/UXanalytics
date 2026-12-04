-- Slim GA4 BigQuery export for a one-time upload to UX Analytics.
--
-- Only what the app reads: the events it maps, consented visits, URL paths instead of full URLs,
-- session fields (source, device, country, referrer) on the first event of a visit only, and a
-- random sample of visitors sized to TARGET sessions. 30,000 sessions are roughly 30 MB of CSV
-- and fit a small server; raise the target if the server has more memory.
--
-- Replace PROJECT.analytics_123456789 and the two dates below (literal dates keep the scan small), run it, then
-- "Save results" -> "CSV (Google Drive)" and upload the file under Connectors -> GA4.

WITH params AS (
  SELECT 30000 AS target_sessions          -- about how many visits to keep
),

events AS (
  SELECT
    e.user_pseudo_id,
    (SELECT value.int_value FROM UNNEST(e.event_params) WHERE key = 'ga_session_id') AS session_id,
    e.event_timestamp,
    e.event_name,
    REGEXP_EXTRACT((SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_location'),
                   r'^(?:https?://[^/]+)?([^?#]*)') AS page_path,
    IF(e.event_name = 'page_view',
       (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_title'), NULL) AS page_title,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'file_name') AS file_name,
    (SELECT value.int_value FROM UNNEST(e.event_params) WHERE key = 'engagement_time_msec') AS engagement_time_msec,
    REGEXP_EXTRACT((SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_referrer'),
                   r'^https?://([^/?#]+)') AS referrer_host,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'search_term') AS search_term,
    (SELECT value.int_value FROM UNNEST(e.event_params) WHERE key = 'percent_scrolled') AS percent_scrolled,
    e.traffic_source.source AS utm_source,
    e.traffic_source.medium AS utm_medium,
    e.traffic_source.name AS utm_campaign,
    e.device.category AS device,
    e.device.language AS language,
    e.geo.country AS country
  FROM `PROJECT.analytics_123456789.events_*` AS e
  WHERE _TABLE_SUFFIX BETWEEN '20261101' AND '20261130'   -- first and last day (YYYYMMDD)
    AND e.user_pseudo_id IS NOT NULL
    AND e.privacy_info.analytics_storage = 'Yes'          -- the app keeps consented visits only
    AND e.event_name IN (
      'page_view', 'scroll', 'click', 'file_download', 'view_search_results', 'search',
      'form_start', 'form_submit', 'video_start', 'user_engagement',
      -- key events (conversions); add your own custom key events here:
      'purchase', 'generate_lead', 'begin_checkout', 'sign_up', 'book_demo',
      'po_upload', 'training_registration', 'event_registration', 'job_application',
      'faq_helpful', 'support_request')
),

rate AS (                                  -- share of visitors to keep so about target_sessions remain
  SELECT LEAST(1.0, ANY_VALUE(p.target_sessions)
               / COUNT(DISTINCT CONCAT(ev.user_pseudo_id, '.', CAST(ev.session_id AS STRING)))) AS keep
  FROM events AS ev, params AS p
),

sampled AS (                               -- whole visitors, so returning visits stay together
  SELECT ev.*,
         ROW_NUMBER() OVER (PARTITION BY ev.user_pseudo_id, ev.session_id ORDER BY ev.event_timestamp) = 1 AS is_first
  FROM events AS ev
  WHERE ABS(MOD(FARM_FINGERPRINT(ev.user_pseudo_id), 10000)) < (SELECT keep FROM rate) * 10000
)

SELECT
  user_pseudo_id,
  session_id,
  FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%E3SZ', TIMESTAMP_MICROS(event_timestamp)) AS ts,
  event_name,
  page_path AS page_location,
  page_title,
  file_name,
  engagement_time_msec,
  IF(is_first, referrer_host, NULL) AS page_referrer,
  search_term,
  percent_scrolled,
  IF(is_first, utm_source, NULL) AS utm_source,
  IF(is_first, utm_medium, NULL) AS utm_medium,
  IF(is_first, utm_campaign, NULL) AS utm_campaign,
  IF(is_first, device, NULL) AS device,
  IF(is_first, language, NULL) AS language,
  IF(is_first, country, NULL) AS country,
  IF(is_first, 'Yes', NULL) AS analytics_storage
FROM sampled

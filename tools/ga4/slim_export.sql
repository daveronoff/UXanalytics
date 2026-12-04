-- Slim GA4 BigQuery export for a one-time import into UX Analytics. No sampling: every consented
-- visit is kept, only the parts the app reads are exported.
--
--  * only the events the app uses, named as on miltenyibiotec.com (page views, site search, downloads
--    with document category/label, SKU & product identifier copies, catalog/job filters, Product
--    Finder steps & matches, teaser CTA clicks, JavaScript errors, checkout and orders, plus your key
--    events); session_start, first_visit, user_engagement, copy_text, teaser click_box and generic
--    click tracking (link, navigation, cta, ...) are dropped
--  * engagement time is summed per visit (session_engagement_msec on the visit's first row), instead
--    of one user_engagement row per page
--  * URL path only (no domain, no query string), page title without the " | Miltenyi Biotec ..." suffix,
--    title only on page views, referrer as host only
--  * source, medium, campaign, device, language, country and consent on the visit's first row only
--
-- Replace PROJECT.analytics_123456789 and the two dates (literal dates keep the scan small), run it,
-- then "Save results" -> "CSV (Google Drive)" and import the Drive link under Connectors -> GA4.

WITH raw AS (
  SELECT
    e.user_pseudo_id,
    (SELECT value.int_value FROM UNNEST(e.event_params) WHERE key = 'ga_session_id') AS session_id,
    e.event_timestamp,
    e.event_name,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_location') AS page_location,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_title') AS page_title,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'file_name') AS file_name,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'action') AS action,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'label') AS label,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'filter_group') AS filter_group,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'product_finder_step') AS product_finder_step,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'variant') AS variant,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'title') AS title,
    (SELECT value.int_value FROM UNNEST(e.event_params) WHERE key = 'engagement_time_msec') AS engagement_time_msec,
    (SELECT value.string_value FROM UNNEST(e.event_params) WHERE key = 'page_referrer') AS page_referrer,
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
    AND e.privacy_info.analytics_storage = 'Yes'           -- the app keeps consented visits only
),

visits AS (                                -- engagement time per visit, from all its events
  SELECT user_pseudo_id, session_id, SUM(IFNULL(engagement_time_msec, 0)) AS session_engagement_msec
  FROM raw
  GROUP BY user_pseudo_id, session_id
),

kept AS (
  SELECT r.*,
         ROW_NUMBER() OVER (PARTITION BY r.user_pseudo_id, r.session_id ORDER BY r.event_timestamp) = 1 AS is_first
  FROM raw AS r
  WHERE (
    r.event_name IN (
      -- events verified in the miltenyibiotec.com BigQuery export:
      'page_view',                 -- pages and titles: journeys, tasks, personas
      'view_search_results',       -- site search with search_term
      'download',                  -- downloads with action (Data sheets, COA, SDS, Protocols, ...) and label
      'copy_sku',                  -- SKU copied (strong offline/ERP purchasing intent)
      'copy_product_identifier',   -- product name copied (high reagent/ordering intent)
      'filter',                    -- catalog & career filters (action, filter_group, label) -> roles & filter friction
      'product_finder',            -- Product Finder steps & matching results (action, product_finder_step, label)
      'javascript_error',          -- errors: a friction signal
      'click_begin_checkout',      -- checkout started (shop funnel)
      'purchase'                   -- order placed (standard GA4 e-commerce event)
      -- add your own key events (form sent, quote requested, ...) here, e.g. , 'form_submit'
    )
    OR (r.event_name = 'teaser' AND r.action = 'click_cta')  -- teaser CTA clicks only (drops generic click_box)
  )
  -- Dropped to stay slim and GDPR-clean: session_start, first_visit, user_engagement (summed above),
  -- copy_text (free text), teaser click_box, and generic click tracking (link, navigation, cta, Anchors, ...).
)

SELECT
  k.user_pseudo_id,
  k.session_id,
  FORMAT_TIMESTAMP('%Y-%m-%dT%H:%M:%E3SZ', TIMESTAMP_MICROS(k.event_timestamp)) AS ts,
  k.event_name,
  REGEXP_EXTRACT(k.page_location, r'^(?:https?://[^/]+)?([^?#]*)') AS page_location,
  IF(k.event_name = 'page_view', REGEXP_REPLACE(k.page_title, r'\s*\|.*$', ''), NULL) AS page_title,
  k.file_name,
  k.action,
  k.label,
  k.filter_group,
  k.product_finder_step,
  k.variant,
  IF(k.event_name = 'teaser', k.title, NULL) AS title,
  IF(k.is_first, NULLIF(v.session_engagement_msec, 0), NULL) AS session_engagement_msec,
  IF(k.is_first, REGEXP_EXTRACT(k.page_referrer, r'^https?://([^/?#]+)'), NULL) AS page_referrer,
  k.search_term,
  k.percent_scrolled,
  IF(k.is_first, k.utm_source, NULL) AS utm_source,
  IF(k.is_first, k.utm_medium, NULL) AS utm_medium,
  IF(k.is_first, k.utm_campaign, NULL) AS utm_campaign,
  IF(k.is_first, k.device, NULL) AS device,
  IF(k.is_first, k.language, NULL) AS language,
  IF(k.is_first, k.country, NULL) AS country,
  IF(k.is_first, 'Yes', NULL) AS analytics_storage
FROM kept AS k
JOIN visits AS v
  ON v.user_pseudo_id = k.user_pseudo_id AND IFNULL(v.session_id, -1) = IFNULL(k.session_id, -1)

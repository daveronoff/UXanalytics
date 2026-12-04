-- Which GA4 events does the site send, and how often? Run this first to check the event list in
-- slim_export.sql: add your key events (e.g. a form sent or a quote request) there.
SELECT
  event_name,
  COUNT(*) AS events,
  COUNT(DISTINCT user_pseudo_id) AS users
FROM `PROJECT.analytics_123456789.events_*`
WHERE _TABLE_SUFFIX BETWEEN '20261101' AND '20261107'
GROUP BY event_name
ORDER BY events DESC

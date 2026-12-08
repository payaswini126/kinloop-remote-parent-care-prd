-- North Star: covered parent-days per week, plus its input metrics.
-- A parent-day is "covered" when (checked in OR escalation resolved within 120 min)
-- AND every scheduled dose that day was confirmed.
SELECT
  c.pilot_week                                                     AS week,
  COUNT(*)                                                         AS parent_days,
  SUM(CASE WHEN (c.checked_in = 1 OR (c.escalated = 1 AND c.resolved_mins <= 120))
            AND d.confirmed >= d.scheduled THEN 1 ELSE 0 END)      AS covered_days,
  ROUND(100.0 * SUM(c.checked_in) / COUNT(*), 1)                   AS checkin_rate_pct,
  ROUND(100.0 * SUM(CASE WHEN c.escalated = 1 AND c.resolved_mins <= 120 THEN 1 ELSE 0 END)
        / NULLIF(SUM(c.escalated), 0), 1)                          AS resolved_2h_pct,
  ROUND(100.0 * SUM(d.confirmed) / SUM(d.scheduled), 1)            AS dose_rate_pct
FROM checkins c
JOIN dose_events d ON d.family_id = c.family_id AND d.pilot_day = c.pilot_day
GROUP BY c.pilot_week
ORDER BY c.pilot_week;

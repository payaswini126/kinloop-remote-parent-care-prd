-- Experiment readout: voice prompts (KL-4) vs tap-only, check-in and dose rates over the pilot.
SELECT
  f.cohort,
  COUNT(DISTINCT f.family_id)                                AS families,
  ROUND(100.0 * SUM(c.checked_in) / COUNT(*), 1)             AS checkin_rate_pct,
  ROUND(100.0 * SUM(d.confirmed) / SUM(d.scheduled), 1)      AS dose_rate_pct
FROM families f
JOIN checkins c    ON c.family_id = f.family_id
JOIN dose_events d ON d.family_id = c.family_id AND d.pilot_day = c.pilot_day
GROUP BY f.cohort
ORDER BY f.cohort DESC;

-- KinLoop pilot analytics schema (ANSI SQL; runs on MySQL 8 and on SQLite for the local demo)
DROP TABLE IF EXISTS dose_events;
DROP TABLE IF EXISTS checkins;
DROP TABLE IF EXISTS families;

CREATE TABLE families (
  family_id      INTEGER PRIMARY KEY,
  cohort         VARCHAR(20) NOT NULL,      -- 'voice' (KL-4 on) or 'tap_only'
  parent_city    VARCHAR(40) NOT NULL,
  circle_size    INTEGER     NOT NULL,      -- people in the care circle incl. the child
  joined_week    INTEGER     NOT NULL
);

-- one row per family per pilot day
CREATE TABLE checkins (
  family_id      INTEGER NOT NULL,
  pilot_week     INTEGER NOT NULL,
  pilot_day      INTEGER NOT NULL,
  checked_in     INTEGER NOT NULL,          -- 1 = parent tapped / gave missed call before cut-off
  escalated      INTEGER NOT NULL,          -- 1 = ladder triggered
  resolved_mins  INTEGER,                   -- minutes until someone confirmed the parent is OK
  PRIMARY KEY (family_id, pilot_day)
);

CREATE TABLE dose_events (
  family_id      INTEGER NOT NULL,
  pilot_day      INTEGER NOT NULL,
  scheduled      INTEGER NOT NULL,
  confirmed      INTEGER NOT NULL,
  PRIMARY KEY (family_id, pilot_day)
);

"""Simulate an 8-week KinLoop pilot (SYNTHETIC) and compute the North Star with SQL.

The event log is generated with a fixed seed, loaded into an in-memory SQLite
database using analysis/sql/schema.sql, and queried with north_star.sql and
cohort_compare.sql (both plain ANSI SQL, MySQL-compatible). Results are written
to site/data/pilot.json for the Power BI-style dashboard on the PRD page.
"""
from __future__ import annotations

import json
import math
import random
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SQL = ROOT / "analysis" / "sql"
SEED = 20261208
FAMILIES, WEEKS = 300, 8
CITIES = ["Udupi", "Mangaluru", "Mysuru", "Hubballi", "Shivamogga", "Kundapura"]


def simulate(con: sqlite3.Connection) -> None:
    rng = random.Random(SEED)
    fams, chk, dose = [], [], []
    for f in range(1, FAMILIES + 1):
        cohort = "voice" if f % 2 == 0 else "tap_only"
        circle = rng.choice([1, 2, 2, 3, 3, 4])
        fams.append((f, cohort, rng.choice(CITIES), circle, 1))
        habit = rng.uniform(0.45, 0.8) + (0.08 if cohort == "voice" else 0)
        for day in range(1, WEEKS * 7 + 1):
            week = (day - 1) // 7 + 1
            # habit forms over the first weeks, plateaus (logistic curve)
            p = min(0.97, habit + 0.18 / (1 + math.exp(-(week - 3))))
            ok = rng.random() < p
            esc = 0 if ok else 1
            mins = None
            if esc:
                base = 50 if circle >= 3 else 85
                mins = int(rng.expovariate(1 / (base - 4 * week)))
            sched = rng.choice([2, 2, 3, 3, 4])
            pd = min(0.99, p + 0.04)
            conf = sum(rng.random() < pd for _ in range(sched))
            chk.append((f, week, day, int(ok), esc, mins))
            dose.append((f, day, sched, conf))
    con.executemany("INSERT INTO families VALUES (?,?,?,?,?)", fams)
    con.executemany("INSERT INTO checkins VALUES (?,?,?,?,?,?)", chk)
    con.executemany("INSERT INTO dose_events VALUES (?,?,?,?)", dose)


def rows(con: sqlite3.Connection, file: str) -> list[dict]:
    cur = con.execute((SQL / file).read_text())
    cols = [c[0] for c in cur.description]
    return [dict(zip(cols, r)) for r in cur.fetchall()]


def main() -> dict:
    con = sqlite3.connect(":memory:")
    con.executescript((SQL / "schema.sql").read_text())
    simulate(con)
    weekly = rows(con, "north_star.sql")
    for w in weekly:
        w["covered_pct"] = round(100 * w["covered_days"] / w["parent_days"], 1)
    out = {
        "label": "SYNTHETIC - simulated 8-week pilot of 300 families (seeded), for illustration only",
        "families": FAMILIES,
        "weeks": WEEKS,
        "weekly": weekly,
        "cohorts": rows(con, "cohort_compare.sql"),
    }
    (ROOT / "site" / "data" / "pilot.json").write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    return out


if __name__ == "__main__":
    o = main()
    for w in o["weekly"]:
        print(w)
    print(o["cohorts"])

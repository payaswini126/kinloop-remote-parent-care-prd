"""KinLoop PRD data generator.

Builds every number shown on the showcase site from one seeded script so the
PRD is reproducible:

  * a SYNTHETIC discovery survey (n=240) of adult children who live 200+ km
    from their parents - clearly labelled synthetic, used to illustrate how the
    research would be analysed, not as real findings;
  * RICE + MoSCoW prioritisation of the feature backlog;
  * the roadmap and the success-metric tree;
  * exports for the tools a PM hands off: an Excel RICE sheet and a
    Jira-importable backlog CSV.

Real public statistics (UNFPA, LASI) live in site/data/sources.json and are
never mixed with the synthetic numbers.

Run:  python analysis/generate_data.py   (then python analysis/run_sql.py)
"""
from __future__ import annotations

import csv
import json
import random
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "site" / "data"
DOCS = ROOT / "docs"
SEED = 20261208


def dump(name: str, obj) -> None:
    DATA.mkdir(parents=True, exist_ok=True)
    (DATA / name).write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


# --------------------------------------------------------------------------
# 1. Synthetic discovery survey
# --------------------------------------------------------------------------
TOOLS = ["Daily phone call", "Family WhatsApp group", "Neighbour / relative", "Paid attendant / maid",
         "Pharmacy home delivery", "Spreadsheet / notes app", "Nothing structured"]
PAINS = ["Not knowing if they are OK today", "Medicines missed or run out", "No one local in an emergency",
         "Siblings not sharing the load", "Hospital reports scattered", "Parents hide problems to not worry me"]
WTP = ["₹0", "₹1-199", "₹200-499", "₹500-999", "₹1,000+"]
DIST = ["200-500 km", "500-1,500 km", "1,500+ km (other state)", "Abroad"]


def survey(n: int = 240) -> dict:
    rng = random.Random(SEED)
    rows = []
    for i in range(n):
        sole = rng.random() < 0.58
        dist = rng.choices(DIST, weights=[38, 34, 20, 8])[0]
        alone = rng.random() < (0.42 if sole else 0.30)
        worry = min(5, max(1, round(rng.gauss(3.9 if sole else 3.4, 0.8))))
        hours = max(0.5, round(rng.gauss(4.6 if sole else 3.1, 1.6), 1))
        tools = [t for t, p in zip(TOOLS, [.86, .71, .44, .27, .33, .09, .12]) if rng.random() < p]
        weights = [30, 22, 20, 10 + (8 if not sole else 0), 9, 13]
        top_pain = rng.choices(PAINS, weights=weights)[0]
        missed = rng.choices([0, 1, 2, 3], weights=[38, 31, 19, 12])[0]
        wtp = rng.choices(WTP, weights=[14, 22, 33, 21, 10] if sole else [22, 28, 30, 14, 6])[0]
        rows.append(dict(id=i + 1, sole_earner=sole, distance=dist, parent_lives_alone=alone,
                         worry=worry, hours_per_week=hours, tools=tools, top_pain=top_pain,
                         missed_med_incidents_3m=missed, willingness_to_pay=wtp))

    def pct(c, total=n):
        return round(100 * c / total, 1)

    sole_rows = [r for r in rows if r["sole_earner"]]
    tool_counts = Counter(t for r in rows for t in r["tools"])
    out = {
        "label": "SYNTHETIC - seeded simulation of a discovery survey, for illustration only",
        "seed": SEED,
        "n": n,
        "screener": "Adult children aged 22-40 living 200+ km from at least one parent aged 60+",
        "headline": {
            "worried_daily_pct": pct(sum(r["worry"] >= 4 for r in rows)),
            "avg_hours_coordinating": round(sum(r["hours_per_week"] for r in rows) / n, 1),
            "avg_hours_sole_earner": round(sum(r["hours_per_week"] for r in sole_rows) / len(sole_rows), 1),
            "had_missed_med_pct": pct(sum(r["missed_med_incidents_3m"] > 0 for r in rows)),
            "would_pay_200_plus_pct": pct(sum(r["willingness_to_pay"] in WTP[2:] for r in rows)),
            "sole_earner_pct": pct(len(sole_rows)),
        },
        "tools": [{"label": t, "pct": pct(tool_counts[t])} for t in TOOLS],
        "top_pain": [{"label": p, "pct": pct(sum(r["top_pain"] == p for r in rows))} for p in PAINS],
        "wtp": [{"label": w, "pct": pct(sum(r["willingness_to_pay"] == w for r in rows))} for w in WTP],
        "distance": [{"label": d, "pct": pct(sum(r["distance"] == d for r in rows))} for d in DIST],
        "worry_scale": [{"label": str(k), "pct": pct(sum(r["worry"] == k for r in rows))} for k in range(1, 6)],
    }
    out["top_pain"].sort(key=lambda x: -x["pct"])
    out["tools"].sort(key=lambda x: -x["pct"])
    with (DOCS / "synthetic-survey-responses.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        for r in rows:
            w.writerow({**r, "tools": "; ".join(r["tools"])})
    return out


# --------------------------------------------------------------------------
# 2. Backlog with RICE + MoSCoW
# --------------------------------------------------------------------------
# reach = families per quarter (pilot funnel of 10,000 sign-ups); impact 0.25-3;
# confidence 0-1; effort = person-weeks (2 devs + 1 designer pod).
FEATURES = [
    ("KL-1", "One-tap 'I'm OK' daily check-in", "Parent taps one big button (or gives a missed call) before 10 am; the child sees a green tick.", 9000, 3, .9, 3, "Must"),
    ("KL-2", "Missed check-in escalation ladder", "No check-in by the cut-off → nudge parent → call neighbour → alert child → book local attendant.", 8200, 3, .8, 5, "Must"),
    ("KL-3", "Medicine schedule + dose confirm", "Doses from the prescription; parent confirms with one tap or voice; the child sees adherence.", 7400, 2, .8, 4, "Must"),
    ("KL-4", "Kannada / Hindi voice prompts", "Every parent-side prompt is read aloud in the parent's language; no typing needed.", 6500, 2, .7, 4, "Must"),
    ("KL-5", "Refill predictor + pharmacy reorder", "Counts pills left, warns 5 days before run-out and pre-fills a reorder link.", 6200, 2, .7, 3, "Should"),
    ("KL-6", "Care circle with shared tasks", "Siblings, neighbours and helpers join with roles; tasks are assigned, not lost in chat.", 5200, 1, .8, 3, "Should"),
    ("KL-7", "Weekly care digest on WhatsApp", "Sunday summary: check-ins, doses, upcoming appointments, open tasks.", 7800, 1, .9, 1.5, "Should"),
    ("KL-8", "Report & appointment vault", "Photos of reports and prescriptions, tagged by doctor and date.", 4100, 1, .7, 3, "Could"),
    ("KL-9", "BP / sugar log with trends", "Parent or helper logs readings; out-of-range values flag the circle.", 3800, 1, .6, 3, "Could"),
    ("KL-10", "Verified local attendant visits", "Book a background-checked attendant for a 2-hour visit; OTP check-in at the door.", 2600, 2, .5, 8, "Could"),
    ("KL-11", "Sibling expense split", "Track who paid for medicines, attendants and tests; settle monthly.", 2100, .5, .6, 2, "Won't (now)"),
    ("KL-12", "Smartwatch fall detection", "Auto-escalate on a detected fall from a paired watch.", 900, 3, .3, 10, "Won't (now)"),
    ("KL-13", "In-app teleconsult", "Book a video consult with a geriatrician.", 1800, 1, .4, 8, "Won't (now)"),
]


def rice() -> list[dict]:
    items = []
    for key, name, desc, r, i, c, e, moscow in FEATURES:
        score = round(r * i * c / e)
        items.append(dict(key=key, name=name, desc=desc, reach=r, impact=i, confidence=c,
                          effort=e, score=score, moscow=moscow))
    items.sort(key=lambda x: -x["score"])
    for rank, it in enumerate(items, 1):
        it["rank"] = rank
    return items


ROADMAP = [
    {"phase": "Now", "window": "Dec 2026 - Feb 2027", "theme": "Know they're OK today",
     "items": ["KL-1", "KL-2", "KL-3", "KL-4"],
     "goal": "Pilot: 300 families, Bengaluru ↔ coastal & south Karnataka", "exit": "≥70% check-in completion for 4 straight weeks"},
    {"phase": "Next", "window": "Mar - May 2027", "theme": "Share the load",
     "items": ["KL-5", "KL-6", "KL-7"],
     "goal": "Scale to 3,000 families; siblings and neighbours invited", "exit": "≥40% circles with 2+ active members"},
    {"phase": "Later", "window": "Jun - Sep 2027", "theme": "Help on the ground",
     "items": ["KL-8", "KL-9", "KL-10"],
     "goal": "Paid tier with attendant visits in 3 cities", "exit": "₹299/mo plan: ≥8% free→paid conversion"},
    {"phase": "Explore", "window": "Parked", "theme": "Bets we're not making yet",
     "items": ["KL-11", "KL-12", "KL-13"],
     "goal": "Revisit after the paid tier proves retention", "exit": "Evidence from 2 user-research rounds"},
]

METRICS = {
    "north_star": {
        "name": "Covered parent-days per week",
        "definition": "Parent-days where the parent checked in (or a missed check-in was resolved by the circle within 2 hours) AND every scheduled dose was confirmed.",
        "why": "It counts the outcome the child actually wants - a day they did not need to worry about - instead of app opens.",
    },
    "inputs": [
        {"name": "Check-in completion", "target": "≥ 75%", "formula": "check-ins ÷ parent-days"},
        {"name": "Missed check-in resolved < 2 h", "target": "≥ 90%", "formula": "resolved escalations ÷ escalations"},
        {"name": "Dose confirmation rate", "target": "≥ 80%", "formula": "confirmed doses ÷ scheduled doses"},
        {"name": "Active care circles (2+ members)", "target": "≥ 40%", "formula": "circles with 2+ weekly active ÷ circles"},
    ],
    "guardrails": [
        {"name": "Parent opt-out rate", "target": "< 5% / month"},
        {"name": "False-alarm escalations", "target": "< 1 per family / week"},
        {"name": "Notifications per parent", "target": "≤ 3 / day"},
    ],
    "business": [
        {"name": "W8 family retention", "target": "≥ 55%"},
        {"name": "Free → paid (Later phase)", "target": "≥ 8%"},
    ],
}


def excel(items: list[dict]) -> None:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill

    wb = Workbook()
    ws = wb.active
    ws.title = "RICE"
    head = ["Rank", "Key", "Feature", "Reach (families/qtr)", "Impact (0.25-3)", "Confidence", "Effort (person-wks)", "RICE score", "MoSCoW"]
    ws.append(head)
    for c in ws[1]:
        c.font = Font(bold=True)
        c.fill = PatternFill("solid", fgColor="A99BF0")
    for n, it in enumerate(items, start=2):
        ws.append([it["rank"], it["key"], it["name"], it["reach"], it["impact"], it["confidence"], it["effort"], None, it["moscow"]])
        ws.cell(row=n, column=8, value=f"=ROUND(D{n}*E{n}*F{n}/G{n},0)")  # live formula
        ws.cell(row=n, column=6).number_format = "0%"
    for col, w in zip("ABCDEFGHI", [6, 7, 38, 18, 14, 12, 17, 11, 12]):
        ws.column_dimensions[col].width = w
    ws2 = wb.create_sheet("Roadmap")
    ws2.append(["Phase", "Window", "Theme", "Feature keys", "Goal", "Exit criteria"])
    for r in ROADMAP:
        ws2.append([r["phase"], r["window"], r["theme"], ", ".join(r["items"]), r["goal"], r["exit"]])
    wb.save(DOCS / "kinloop-rice-prioritisation.xlsx")


def jira(items: list[dict]) -> None:
    phase_of = {k: r["phase"] for r in ROADMAP for k in r["items"]}
    epic = {"Now": "Daily reassurance MVP", "Next": "Shared care load", "Later": "On-ground help", "Explore": "Parking lot"}
    with (DOCS / "jira-backlog.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["Issue Type", "Summary", "Description", "Epic Name", "Priority", "Labels", "Story Points"])
        for it in sorted(items, key=lambda x: x["rank"]):
            pri = {"Must": "Highest", "Should": "High", "Could": "Medium"}.get(it["moscow"], "Low")
            pts = max(1, round(it["effort"] * 2))
            w.writerow(["Story", f"[{it['key']}] {it['name']}",
                        f"{it['desc']} RICE={it['score']} (R {it['reach']}, I {it['impact']}, C {int(it['confidence']*100)}%, E {it['effort']} pw)",
                        epic[phase_of[it["key"]]], pri, f"kinloop {phase_of[it['key']].lower()}", pts])


def main() -> None:
    DOCS.mkdir(exist_ok=True)
    items = rice()
    dump("survey.json", survey())
    dump("rice.json", items)
    dump("roadmap.json", ROADMAP)
    dump("metrics.json", METRICS)
    excel(items)
    jira(items)
    print("RICE order:", ", ".join(f"{i['key']}={i['score']}" for i in items))


if __name__ == "__main__":
    main()

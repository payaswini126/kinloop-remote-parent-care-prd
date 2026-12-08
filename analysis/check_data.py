"""Sanity checks for the exported site data (run after generate_data.py and run_sql.py)."""
import json
from pathlib import Path

D = Path(__file__).resolve().parents[1] / "site" / "data"
load = lambda n: json.loads((D / f"{n}.json").read_text(encoding="utf-8"))

rice = load("rice")
for it in rice:
    assert it["score"] == round(it["reach"] * it["impact"] * it["confidence"] / it["effort"]), it["key"]
assert [i["rank"] for i in rice] == list(range(1, len(rice) + 1))
assert {i["moscow"] for i in rice} <= {"Must", "Should", "Could", "Won't (now)"}
for name in ("survey", "pilot", "research"):
    assert "SYNTHETIC" in load(name)["label"], f"{name} must be labelled synthetic"
keys = {i["key"] for i in rice}
assert {k for p in load("roadmap") for k in p["items"]} == keys, "every backlog item sits on the roadmap once"
assert all(f["url"].startswith("https://") for f in load("sources")["facts"])
print(f"ok: {len(rice)} RICE items, synthetic labels present, roadmap covers backlog")

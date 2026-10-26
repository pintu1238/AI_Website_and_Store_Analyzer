#!/usr/bin/env python3
import json
from pathlib import Path

r = json.loads(Path("reports/eval_report.json").read_text(encoding="utf-8"))
for variant in ("base", "lora"):
    rows = r["predictions"][variant]
    nonempty = sum(1 for x in rows if x.get("prediction"))
    errs = sum(1 for x in rows if x.get("error"))
    empty = sum(1 for x in rows if x["scores"].get("empty_prediction"))
    print(variant, "n", len(rows), "nonempty", nonempty, "errs", errs, "empty_flag", empty)
    fails = [x for x in rows if not x["scores"].get("passed")]
    print(" fails", len(fails))
    for x in fails[:4]:
        pred = (x.get("prediction") or "")[:180].replace("\n", " ")
        print("  FAIL", x["id"], "banned", x["scores"].get("invents_banned_metrics"), "refuse", x["scores"].get("refuse_ok"), "code", x["scores"].get("mentions_checklist_code"))
        print("   ", pred)

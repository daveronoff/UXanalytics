"""Turn the numbers into a short list of plain-language findings."""
from __future__ import annotations


def headline_insights(overview: dict) -> list[dict]:
    out: list[dict] = []
    tasks = overview["tasks"]
    if tasks:
        t = tasks[0]
        out.append({"kind": "opportunity",
                    "text": f"Biggest opportunity: “{t['label']}”. {t['visitors']} visitors try it, "
                            f"only {round(100 * t['success_rate'])}% succeed (opportunity score {t['opportunity']}).",
                    })
    if overview["pains"]:
        p = overview["pains"][0]
        out.append({"kind": "pain", "text": f"Top pain ({round(100 * p['share'])}% of visitors): {p['statement']}"})
    gaps = overview["needs"]["content_gaps"]
    if gaps:
        out.append({"kind": "gap", "text": "Unmet needs: people search for "
                    + ", ".join(f"“{g['query']}”" for g in gaps[:3]) + " and get no results."})
    personas = overview["personas"]
    if personas:
        worst = min(personas, key=lambda p: p["metrics"]["conversion_rate"])
        best = max(personas, key=lambda p: p["metrics"]["conversion_rate"])
        if worst is not best:
            out.append({"kind": "persona",
                        "text": f"{best['alias']} ({best['name']}) converts at "
                                f"{round(100 * best['metrics']['conversion_rate'])}%, "
                                f"{worst['alias']} ({worst['name']}) at only "
                                f"{round(100 * worst['metrics']['conversion_rate'])}%. "
                                f"Look at what blocks {worst['alias']}: {worst['pains'][0]['signal_label'].lower() if worst['pains'] else 'n/a'}."})
    orgs = overview["organizations"]["organizations"]
    hot = [o for o in orgs if not o["converted"] and o["furthest_stage"] == "decision" and o["committee_breadth"] >= 2]
    if hot:
        out.append({"kind": "account",
                    "text": f"{len(hot)} organisations have a multi-role buying committee in the decision stage "
                            f"but haven't converted (e.g. {', '.join(o['name'] for o in hot[:3])})."})
    return out

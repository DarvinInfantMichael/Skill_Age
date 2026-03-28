import argparse
import asyncio
import csv
import json
import random
from pathlib import Path
from typing import Dict, List

import httpx


def load_jsonl(path: Path) -> List[dict]:
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            rows.append(json.loads(line))
    return rows


def baseline_rule_recommendation(student_data: Dict, query: str) -> str:
    profile = student_data.get("profile", {})
    records = student_data.get("academicRecords", [])
    projects = student_data.get("skillProjects", [])
    drives = student_data.get("placementDrives", [])

    cgpa = records[0].get("cgpa", 0) if records else 0
    skills = [s.lower() for s in profile.get("skills", [])]

    required = set()
    for d in drives:
        for s in d.get("requiredSkills", []):
            required.add(s)
    gaps = [s for s in required if s.lower() not in skills]

    lines = [
        f"Query: {query}",
        "Rule-based eligibility recommendations:",
    ]

    if cgpa < 7.5:
        lines.append(f"- Improve CGPA from {cgpa} to at least 7.5 for more eligibility.")
    else:
        lines.append(f"- CGPA {cgpa} is good for many drives.")

    if len(projects) < 3:
        lines.append(f"- Build at least {3 - len(projects)} more projects.")
    else:
        lines.append("- Project count is adequate.")

    if gaps:
        lines.append("- Learn priority missing skills: " + ", ".join(gaps[:4]))
    else:
        lines.append("- Skill match with listed drives is acceptable.")

    lines.append("- Apply to active drives weekly and track application outcomes.")
    return "\n".join(lines)


async def call_ai_recommendation(ai_url: str, row: dict) -> str:
    payload = {
        "user_id": row.get("user_id", "eval-user"),
        "query": row["query"],
        "student_data": row["student_data"],
        "messages": [],
        "user_role": "student",
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(f"{ai_url}/placement-guidance", json=payload)
        resp.raise_for_status()
        data = resp.json()
        if not data.get("success"):
            raise RuntimeError(f"AI call failed for case {row.get('case_id')}")
        return data.get("guidance", "")


async def run(cases_path: Path, ai_url: str, out_path: Path, rating_sheet: Path) -> None:
    cases = load_jsonl(cases_path)
    outputs = []

    for row in cases:
        case_id = row["case_id"]
        ai_text = await call_ai_recommendation(ai_url, row)
        baseline_text = baseline_rule_recommendation(row["student_data"], row["query"])

        outputs.append({
            "case_id": case_id,
            "query": row["query"],
            "ai_guidance": ai_text,
            "rule_based": baseline_text,
        })

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        for row in outputs:
            f.write(json.dumps(row) + "\n")

    rating_sheet.parent.mkdir(parents=True, exist_ok=True)
    with rating_sheet.open("w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "case_id",
            "system",
            "relevance_score_1_to_5",
            "notes",
        ])

        randomized = []
        for row in outputs:
            pair = [
                ("ai_guidance", row["ai_guidance"]),
                ("rule_based", row["rule_based"]),
            ]
            random.shuffle(pair)
            randomized.append((row["case_id"], pair))

        blind_map_path = rating_sheet.with_suffix(".blind_map.json")
        blind_map = {}

        for case_id, pair in randomized:
            for idx, (system_name, text) in enumerate(pair, start=1):
                blind_system = f"response_{idx}"
                blind_map[f"{case_id}:{blind_system}"] = system_name
                writer.writerow([case_id, blind_system, "", text.replace("\n", " ")])

        blind_map_path.write_text(json.dumps(blind_map, indent=2), encoding="utf-8")

    print("Recommendation evaluation data generated")
    print(json.dumps({
        "cases": len(cases),
        "outputs": str(out_path),
        "rating_sheet": str(rating_sheet),
        "blind_map": str(rating_sheet.with_suffix('.blind_map.json')),
    }, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate recommendation relevance evaluation sheet")
    parser.add_argument("--cases", required=True, help="Path to cases JSONL")
    parser.add_argument("--ai-url", default="http://localhost:8000", help="AI service base URL")
    parser.add_argument("--out", required=True, help="Path for combined outputs JSONL")
    parser.add_argument("--rating-sheet", required=True, help="CSV path for human rating")
    args = parser.parse_args()

    asyncio.run(run(Path(args.cases), args.ai_url, Path(args.out), Path(args.rating_sheet)))


if __name__ == "__main__":
    main()
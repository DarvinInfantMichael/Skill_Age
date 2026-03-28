import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path


def load_blind_map(ratings_path: Path) -> dict:
    blind_map_path = ratings_path.with_suffix(".blind_map.json")
    if not blind_map_path.exists():
        raise FileNotFoundError(
            f"Blind map not found: {blind_map_path}. Run run_reco_eval.py first."
        )
    return json.loads(blind_map_path.read_text(encoding="utf-8"))


def aggregate(ratings_path: Path) -> dict:
    blind_map = load_blind_map(ratings_path)
    scores_by_system = defaultdict(list)

    with ratings_path.open("r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            raw = (row.get("relevance_score_1_to_5") or "").strip()
            if not raw:
                continue
            score = float(raw)
            if score < 1 or score > 5:
                continue

            key = f"{row['case_id']}:{row['system']}"
            actual_system = blind_map.get(key)
            if not actual_system:
                continue

            scores_by_system[actual_system].append(score)

    summary = {}
    for system, scores in scores_by_system.items():
        if not scores:
            continue
        summary[system] = {
            "mean_relevance": round(sum(scores) / len(scores), 4),
            "count": len(scores),
            "min": min(scores),
            "max": max(scores),
        }

    if "ai_guidance" in summary and "rule_based" in summary:
        summary["delta_ai_minus_rule"] = round(
            summary["ai_guidance"]["mean_relevance"] - summary["rule_based"]["mean_relevance"],
            4,
        )

    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Aggregate recommendation relevance ratings")
    parser.add_argument("--ratings", required=True, help="CSV ratings file path")
    args = parser.parse_args()

    summary = aggregate(Path(args.ratings))
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
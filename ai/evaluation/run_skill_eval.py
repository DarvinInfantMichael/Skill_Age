import argparse
import asyncio
import json
import math
from collections import Counter
from pathlib import Path
from typing import Dict, List, Set, Tuple

import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from app.services.skills.extractor import extract_skills  # noqa: E402


SKILL_VOCAB = [
    "python", "javascript", "react", "html", "css", "nodejs", "express",
    "mongodb", "postgresql", "sql", "java", "c++", "c#", "aws", "docker",
    "kubernetes", "machine learning", "data science", "nlp"
]


def normalize_skill(s: str) -> str:
    s = s.strip().lower()
    alias = {
        "node.js": "nodejs",
        "node": "nodejs",
        "js": "javascript",
        "ml": "machine learning",
    }
    return alias.get(s, s)


def load_jsonl(path: Path) -> List[dict]:
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            rows.append(json.loads(line))
    return rows


def tfidf_baseline_predict(text: str, idf_map: Dict[str, float], threshold: float = 0.8) -> List[str]:
    text_l = text.lower()
    predictions = []
    for skill in SKILL_VOCAB:
        tf = text_l.count(skill)
        score = tf * idf_map.get(skill, 1.0)
        if score >= threshold:
            predictions.append(skill)
    return predictions


def build_idf_map(samples: List[dict]) -> Dict[str, float]:
    n = len(samples)
    df = Counter()
    for row in samples:
        text_l = row["text"].lower()
        for skill in SKILL_VOCAB:
            if skill in text_l:
                df[skill] += 1
    idf = {}
    for skill in SKILL_VOCAB:
        idf[skill] = math.log((n + 1) / (df[skill] + 1)) + 1
    return idf


def prf(tp: int, fp: int, fn: int) -> Tuple[float, float, float]:
    p = tp / (tp + fp) if (tp + fp) else 0.0
    r = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * p * r / (p + r)) if (p + r) else 0.0
    return p, r, f1


def evaluate_rows(golds: List[Set[str]], preds: List[Set[str]]) -> Dict[str, float]:
    tp = fp = fn = 0
    macro_p = macro_r = macro_f1 = 0.0
    n = len(golds)

    for g, p in zip(golds, preds):
        row_tp = len(g.intersection(p))
        row_fp = len(p - g)
        row_fn = len(g - p)
        tp += row_tp
        fp += row_fp
        fn += row_fn

        rp, rr, rf1 = prf(row_tp, row_fp, row_fn)
        macro_p += rp
        macro_r += rr
        macro_f1 += rf1

    micro_p, micro_r, micro_f1 = prf(tp, fp, fn)
    return {
        "micro_precision": round(micro_p, 4),
        "micro_recall": round(micro_r, 4),
        "micro_f1": round(micro_f1, 4),
        "macro_precision": round(macro_p / n, 4) if n else 0.0,
        "macro_recall": round(macro_r / n, 4) if n else 0.0,
        "macro_f1": round(macro_f1 / n, 4) if n else 0.0,
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "samples": n,
    }


async def evaluate(dataset_path: Path, out_path: Path) -> None:
    samples = load_jsonl(dataset_path)
    idf_map = build_idf_map(samples)

    gold_sets: List[Set[str]] = []
    current_sets: List[Set[str]] = []
    tfidf_sets: List[Set[str]] = []

    detailed = []

    for row in samples:
        text = row["text"]
        gold = {normalize_skill(s) for s in row["gold_skills"]}
        current_pred = {normalize_skill(s) for s in await extract_skills(text)}
        tfidf_pred = {normalize_skill(s) for s in tfidf_baseline_predict(text, idf_map)}

        gold_sets.append(gold)
        current_sets.append(current_pred)
        tfidf_sets.append(tfidf_pred)

        detailed.append({
            "id": row.get("id"),
            "gold_skills": sorted(gold),
            "current_pred": sorted(current_pred),
            "tfidf_pred": sorted(tfidf_pred),
        })

    current_metrics = evaluate_rows(gold_sets, current_sets)
    tfidf_metrics = evaluate_rows(gold_sets, tfidf_sets)

    result = {
        "dataset": str(dataset_path),
        "current_extractor": current_metrics,
        "tfidf_baseline": tfidf_metrics,
        "delta_micro_f1": round(current_metrics["micro_f1"] - tfidf_metrics["micro_f1"], 4),
        "details": detailed,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")

    print("Skill Extraction Evaluation Complete")
    print(json.dumps({
        "current_micro_f1": current_metrics["micro_f1"],
        "tfidf_micro_f1": tfidf_metrics["micro_f1"],
        "delta_micro_f1": result["delta_micro_f1"],
        "output": str(out_path),
    }, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate skill extraction F1")
    parser.add_argument("--dataset", required=True, help="Path to labeled JSONL dataset")
    parser.add_argument("--out", required=True, help="Path to output JSON report")
    args = parser.parse_args()

    asyncio.run(evaluate(Path(args.dataset), Path(args.out)))


if __name__ == "__main__":
    main()
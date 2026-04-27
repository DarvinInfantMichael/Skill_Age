import argparse
import asyncio
import json
import statistics
import time
from pathlib import Path
from typing import List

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


def percentile(sorted_values: List[float], p: float) -> float:
    if not sorted_values:
        return 0.0
    idx = int(round((p / 100) * (len(sorted_values) - 1)))
    return sorted_values[idx]


async def measure_endpoint(client: httpx.AsyncClient, url: str, payload: dict) -> float:
    start = time.perf_counter()
    resp = await client.post(url, json=payload)
    resp.raise_for_status()
    _ = resp.json()
    end = time.perf_counter()
    return end - start


async def run(cases_path: Path, ai_url: str, runs: int, out_path: Path) -> None:
    cases = load_jsonl(cases_path)
    all_times = []

    async with httpx.AsyncClient(timeout=90.0) as client:
        for _ in range(runs):
            if concurrent:
            for row in cases:
                payload = {
                    "user_id": row.get("user_id", "eval-user"),
                    "query": row["query"],
                    "student_data": row["student_data"],
                    "messages": [],
                    "user_role": "student",
                }
                t = await measure_endpoint(client, f"{ai_url}/placement-guidance", payload)
                all_times.append(t)

    sorted_times = sorted(all_times)
    p50 = percentile(sorted_times, 50)
    p95 = percentile(sorted_times, 95)
    mean = statistics.mean(sorted_times) if sorted_times else 0.0

    result = {
        "runs": runs,
        "cases": len(cases),
        "samples": len(all_times),
        "mean_seconds": round(mean, 4),
        "mean_milliseconds": round(mean * 1000, 2),
        "p50_seconds": round(p50, 4),
        "p50_milliseconds": round(p50 * 1000, 2),
        "p95_seconds": round(p95, 4),
        "p95_milliseconds": round(p95 * 1000, 2),
        "min_seconds": round(min(sorted_times), 4) if sorted_times else 0.0,
        "max_seconds": round(max(sorted_times), 4) if sorted_times else 0.0,
        "range_seconds": (
            f"{round(min(sorted_times), 4)}-{round(max(sorted_times), 4)}"
            if sorted_times
            else "0-0"
        ),
        "range_milliseconds": (
            f"{round(min(sorted_times) * 1000, 2)}-{round(max(sorted_times) * 1000, 2)}"
            if sorted_times
            else "0-0"
        ),
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(result, indent=2), encoding="utf-8")

    print("Latency evaluation complete")
    print(json.dumps(result, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate endpoint latency")
    parser.add_argument("--cases", required=True, help="Path to cases JSONL")
    parser.add_argument("--ai-url", default="http://localhost:8000", help="AI service URL")
    parser.add_argument("--runs", type=int, default=3, help="How many rounds over all cases")
    parser.add_argument("--out", required=True, help="Output JSON path")
    args = parser.parse_args()

    asyncio.run(run(Path(args.cases), args.ai_url, args.runs, Path(args.out)))


if __name__ == "__main__":
    main()
import argparse
import asyncio
import json
import re
import statistics
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple

import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))


def load_jsonl(path: Path) -> List[dict]:
    rows = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            rows.append(json.loads(line))
    return rows


def _contains_any(text: str, phrases: List[str]) -> bool:
    text_l = (text or "").lower()
    return any(p.lower() in text_l for p in phrases)


def _extract_case_expectations(student_data: Dict[str, Any]) -> Dict[str, Any]:
    profile = student_data.get("profile", {}) or {}
    records = student_data.get("academicRecords", []) or []
    projects = student_data.get("skillProjects", []) or []
    drives = student_data.get("placementDrives", []) or []

    student_skills = {str(s).strip().lower() for s in profile.get("skills", []) if str(s).strip()}
    required_skills = {
        str(s).strip().lower()
        for d in drives
        for s in (d.get("requiredSkills", []) or [])
        if str(s).strip()
    }
    gaps = sorted(required_skills - student_skills)

    cgpa = None
    if records:
        cgpa = records[0].get("cgpa")
        try:
            cgpa = float(cgpa)
        except Exception:
            cgpa = None

    return {
        "name": str(profile.get("name", "")).strip(),
        "career_goal": str(profile.get("careerGoals", "")).strip(),
        "student_skills": sorted(student_skills),
        "missing_skills": gaps,
        "cgpa": cgpa,
        "project_count": len(projects),
    }


def _score_response(guidance: str, expectations: Dict[str, Any]) -> Tuple[float, Dict[str, bool]]:
    text = guidance or ""
    checks: Dict[str, bool] = {}

    # Always required signals
    checks["has_actionable_steps"] = _contains_any(
        text,
        [
            "recommend", "should", "next step", "apply", "learn",
            "build", "practice", "focus", "plan", "improve",
            "next step 1", "next step 2",  # v2 prompt enforces these labels
        ],
    )
    checks["is_personalized"] = (
        _contains_any(text, [expectations.get("name", "")])
        or _contains_any(text, expectations.get("student_skills", [])[:5])
        or _contains_any(text, [expectations.get("career_goal", "")])
    )
    # v2: check that analytics numbers appear in response
    checks["uses_data_numbers"] = bool(re.search(r"\b\d+(\.\d+)?\b", text))

    # Conditional quality checks
    cgpa = expectations.get("cgpa")
    if isinstance(cgpa, (int, float)) and cgpa < 7.5:
        checks["addresses_low_cgpa"] = _contains_any(
            text,
            ["cgpa", "academic", "semester", "grade", "eligibility", "gpa"],
        )

    if expectations.get("project_count", 0) < 3:
        checks["addresses_project_gap"] = _contains_any(
            text,
            ["project", "portfolio", "github", "build", "resume"],
        )

    missing_skills = expectations.get("missing_skills", [])
    if missing_skills:
        checks["addresses_skill_gaps"] = _contains_any(
            text,
            missing_skills[:6] + ["skill gap", "missing skills", "learn", "bridge"],
        )

    passed = sum(1 for ok in checks.values() if ok)
    total = max(len(checks), 1)
    score = (passed / total) * 100.0
    return score, checks


async def _run_direct(cases: List[dict]) -> Dict[str, Any]:
    from app.services.guidance.rag import generate_guidance

    per_case = []
    timings_ms = []

    for row in cases:
        case_id = row.get("case_id", "unknown")
        query = row.get("query", "")
        student_data = row.get("student_data", {})

        start = time.perf_counter()
        guidance = await generate_guidance(
            user_id=row.get("user_id", "eval-user"),
            query=query,
            student_data=student_data,
            messages=[],
            user_role="student",
        )
        elapsed_ms = (time.perf_counter() - start) * 1000

        expectations = _extract_case_expectations(student_data)
        score, checks = _score_response(guidance, expectations)

        per_case.append(
            {
                "case_id": case_id,
                "query": query,
                "score": round(score, 2),
                "checks": checks,
                "latency_ms": round(elapsed_ms, 2),
            }
        )
        timings_ms.append(elapsed_ms)

    overall = statistics.mean(item["score"] for item in per_case) if per_case else 0.0
    return {
        "mode": "direct",
        "cases": len(per_case),
        "rag_accuracy_score": round(overall, 2),
        "latency": {
            "mean_ms": round(statistics.mean(timings_ms), 2) if timings_ms else 0.0,
            "p50_ms": round(statistics.median(timings_ms), 2) if timings_ms else 0.0,
            "max_ms": round(max(timings_ms), 2) if timings_ms else 0.0,
        },
        "per_case": per_case,
    }


async def _run_http(cases: List[dict], ai_url: str) -> Dict[str, Any]:
    import httpx

    per_case = []
    timings_ms = []

    async with httpx.AsyncClient(timeout=90.0) as client:
        for row in cases:
            case_id = row.get("case_id", "unknown")
            query = row.get("query", "")
            student_data = row.get("student_data", {})

            payload = {
                "user_id": row.get("user_id", "eval-user"),
                "query": query,
                "student_data": student_data,
                "messages": [],
                "user_role": "student",
            }

            start = time.perf_counter()
            resp = await client.post(f"{ai_url}/placement-guidance", json=payload)
            resp.raise_for_status()
            data = resp.json()
            guidance = data.get("guidance", "") if data.get("success") else ""
            elapsed_ms = (time.perf_counter() - start) * 1000

            expectations = _extract_case_expectations(student_data)
            score, checks = _score_response(guidance, expectations)

            per_case.append(
                {
                    "case_id": case_id,
                    "query": query,
                    "score": round(score, 2),
                    "checks": checks,
                    "latency_ms": round(elapsed_ms, 2),
                }
            )
            timings_ms.append(elapsed_ms)

    overall = statistics.mean(item["score"] for item in per_case) if per_case else 0.0
    return {
        "mode": "http",
        "cases": len(per_case),
        "rag_accuracy_score": round(overall, 2),
        "latency": {
            "mean_ms": round(statistics.mean(timings_ms), 2) if timings_ms else 0.0,
            "p50_ms": round(statistics.median(timings_ms), 2) if timings_ms else 0.0,
            "max_ms": round(max(timings_ms), 2) if timings_ms else 0.0,
        },
        "per_case": per_case,
    }


async def run(dataset: Path, out: Path, mode: str, ai_url: str) -> None:
    cases = load_jsonl(dataset)

    if mode == "http":
        result = await _run_http(cases, ai_url)
    else:
        result = await _run_direct(cases)

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, indent=2), encoding="utf-8")

    print("RAG Performance Evaluation Complete")
    print(json.dumps(
        {
            "mode": result["mode"],
            "cases": result["cases"],
            "rag_accuracy_score": result["rag_accuracy_score"],
            "latency": result["latency"],
            "output": str(out),
        },
        indent=2,
    ))


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluate RAG guidance quality score")
    parser.add_argument(
        "--dataset",
        default="evaluation/data/reco_eval_cases.jsonl",
        help="Path to evaluation cases JSONL",
    )
    parser.add_argument(
        "--out",
        default="evaluation/results_rag_performance.json",
        help="Path to output JSON report",
    )
    parser.add_argument(
        "--mode",
        choices=["direct", "http"],
        default="direct",
        help="direct: call pipeline function directly, http: call running API endpoint",
    )
    parser.add_argument(
        "--ai-url",
        default="http://localhost:8000",
        help="AI service URL when mode=http",
    )
    args = parser.parse_args()

    asyncio.run(run(Path(args.dataset), Path(args.out), args.mode, args.ai_url))


if __name__ == "__main__":
    main()
